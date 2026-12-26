"""2027-01-07 empirical needs survey adapter (engineering paper).

- Supports `--mode mock` (synthetic verification only; requires synthetic=true)
- Supports `--mode real` (requires synthetic=false and explicit --irb-ref)
- Keeps student and faculty strictly separated; never pools roles.
- Applies paired metrics (D=I-C, Borich MWDS, LF quadrant, paired t) ONLY
  to complete integer 1..5 pairs from the same respondent_id & item_id.
- Preserves missing reasons (DK/NE/RF/NA) without imputation.
- Rejects PII patterns in respondent_id (email, phone, student-ID-like digits).
- Separates needs prioritization from KG/RAG/rule performance verification.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import math
import re
import statistics
from collections import Counter, defaultdict
from pathlib import Path

REQUIRED_HEADERS = {
    "instrument_version",
    "collection_wave",
    "reference_period",
    "respondent_id",
    "role",
    "item_id",
    "importance",
    "current",
    "importance_missing_reason",
    "current_missing_reason",
    "synthetic",
}
VALID_ROLES = {"student", "faculty"}
VALID_ITEMS = {f"R{i:02d}" for i in range(1, 13)}
VALID_MISSING = {"DK", "NE", "RF", "NA", ""}
CROSS_ROLE_PROHIBITED_ITEMS = {"R10", "R12"}
ITEM_TO_FR = {f"R{i:02d}": f"FR-{i:02d}" for i in range(1, 13)}

EMAIL_RE = re.compile(r"@")
PHONE_RE = re.compile(r"01[016789]-?\d{3,4}-?\d{4}")
STUDENT_ID_RE = re.compile(r"^\d{7,10}$")


def check_deidentified_id(rid: str, row_num: int) -> None:
    if not rid or not rid.strip():
        raise ValueError(f"Row {row_num}: empty respondent_id")
    if EMAIL_RE.search(rid) or PHONE_RE.search(rid) or STUDENT_ID_RE.match(rid.strip()):
        raise ValueError(f"Row {row_num}: potential PII detected in respondent_id '{rid}'")


def parse_score(raw: str, reason: str, field: str, row_num: int) -> tuple[int | None, str]:
    raw = (raw or "").strip()
    reason = (reason or "").strip().upper()
    if reason not in VALID_MISSING:
        raise ValueError(f"Row {row_num}: invalid {field}_missing_reason '{reason}'")
    if raw == "":
        return None, (reason if reason else "NA")
    # Strict integer 1..5 check (reject decimals, NaN, out-of-range)
    if raw.upper() in {"DK", "NE", "RF", "NA"}:
        raise ValueError(f"Row {row_num}: put missing code '{raw}' in {field}_missing_reason, not {field}")
    try:
        val = float(raw)
    except ValueError as exc:
        raise ValueError(f"Row {row_num}: non-numeric {field}='{raw}'") from exc
    if not math.isfinite(val) or not val.is_integer() or not (1 <= int(val) <= 5):
        raise ValueError(f"Row {row_num}: {field} must be integer 1..5, got '{raw}'")
    return int(val), ""


def analyze_rows(
    rows: list[dict[str, str]],
    *,
    mode: str,
    target_role: str,
    dedup_policy: str = "reject",
    irb_ref: str | None = None,
) -> dict:
    if mode not in {"mock", "real"}:
        raise ValueError("mode must be 'mock' or 'real'")
    if target_role not in VALID_ROLES:
        raise ValueError(f"role must be one of {sorted(VALID_ROLES)}")
    if mode == "real" and not (irb_ref and irb_ref.strip()):
        raise ValueError("--irb-ref is required when --mode real")
    if dedup_policy not in {"reject", "latest-by-timestamp"}:
        raise ValueError("dedup_policy must be 'reject' or 'latest-by-timestamp'")

    if not rows:
        raise ValueError("Empty input CSV")
    missing_headers = REQUIRED_HEADERS - set(rows[0].keys())
    if missing_headers:
        raise ValueError(f"Missing required CSV headers: {sorted(missing_headers)}")

    # Validate rows and filter strictly to target_role
    deduped: dict[tuple[str, str, str, str], tuple[str, int, dict]] = {}
    duplicate_log: list[dict] = []
    other_role_rows = 0
    seen_versions: set[str] = set()
    seen_waves: set[str] = set()
    seen_periods: set[str] = set()

    for idx, r in enumerate(rows, start=2):
        syn_raw = (r.get("synthetic") or "").strip().lower()
        if syn_raw not in {"true", "false"}:
            raise ValueError(f"Row {idx}: synthetic must be 'true' or 'false'")
        is_syn = syn_raw == "true"
        if mode == "mock" and not is_syn:
            raise ValueError(f"Row {idx}: --mode mock accepts synthetic=true only")
        if mode == "real" and is_syn:
            raise ValueError(f"Row {idx}: --mode real rejects synthetic=true rows")

        role = (r.get("role") or "").strip()
        if role not in VALID_ROLES:
            raise ValueError(f"Row {idx}: unknown role '{role}'")
        if role != target_role:
            other_role_rows += 1
            continue

        rid = (r.get("respondent_id") or "").strip()
        check_deidentified_id(rid, idx)
        if mode == "mock" and not rid.startswith("MOCK-"):
            raise ValueError(f"Row {idx}: mock respondent_id must start with 'MOCK-'")
        if mode == "real" and (rid.startswith("MOCK-") or rid.startswith("SYN-")):
            raise ValueError(f"Row {idx}: real mode rejects mock/synthetic ID '{rid}'")

        item_id = (r.get("item_id") or "").strip().upper()
        if item_id not in VALID_ITEMS:
            raise ValueError(f"Row {idx}: invalid item_id '{item_id}' (expected R01..R12)")

        wave = (r.get("collection_wave") or "").strip()
        ver = (r.get("instrument_version") or "").strip()
        period = (r.get("reference_period") or "").strip()
        if not wave or not ver or not period:
            raise ValueError(f"Row {idx}: empty instrument_version/collection_wave/reference_period")

        imp, imp_reason = parse_score(r.get("importance", ""), r.get("importance_missing_reason", ""), "importance", idx)
        cur, cur_reason = parse_score(r.get("current", ""), r.get("current_missing_reason", ""), "current", idx)
        p01_raw = (r.get("p01_selected") or "").strip().lower()
        if p01_raw not in {"", "true", "false"}:
            raise ValueError(f"Row {idx}: p01_selected must be true/false/empty")
        p01 = True if p01_raw == "true" else (False if p01_raw == "false" else None)

        seen_versions.add(ver)
        seen_waves.add(wave)
        seen_periods.add(period)

        key = (rid, role, item_id, wave)
        rec = {
            "respondent_id": rid,
            "role": role,
            "item_id": item_id,
            "importance": imp,
            "current": cur,
            "importance_missing_reason": imp_reason,
            "current_missing_reason": cur_reason,
            "p01_selected": p01,
            "submitted_at": (r.get("submitted_at") or "").strip(),
        }
        if key in deduped:
            if dedup_policy == "reject":
                raise ValueError(f"Row {idx}: duplicate key {key}")
            prev_ts, prev_row, _ = deduped[key]
            cur_ts = rec["submitted_at"]
            if not prev_ts or not cur_ts:
                raise ValueError(f"Row {idx}: latest-by-timestamp requires submitted_at on duplicate rows")
            if cur_ts >= prev_ts:
                duplicate_log.append({"key": list(key), "dropped_row": prev_row, "kept_row": idx, "policy": dedup_policy})
                deduped[key] = (cur_ts, idx, rec)
            else:
                duplicate_log.append({"key": list(key), "dropped_row": idx, "kept_row": prev_row, "policy": dedup_policy})
        else:
            deduped[key] = (rec["submitted_at"], idx, rec)

    if not deduped:
        raise ValueError(f"No rows found for role='{target_role}'")

    # Aggregate per item
    by_item: dict[str, list[dict]] = defaultdict(list)
    unique_respondents: set[str] = set()
    missing_counts = Counter()
    for _, _, rec in deduped.values():
        by_item[rec["item_id"]].append(rec)
        unique_respondents.add(rec["respondent_id"])
        if rec["importance"] is None:
            missing_counts[f"I:{rec['importance_missing_reason']}"] += 1
        if rec["current"] is None:
            missing_counts[f"C:{rec['current_missing_reason']}"] += 1

    items_out = []
    missing_rows = []
    for item_id in sorted(by_item):
        recs = by_item[item_id]
        pairs = [(x["importance"], x["current"]) for x in recs if x["importance"] is not None and x["current"] is not None]
        imp_only = [x["importance"] for x in recs if x["importance"] is not None]
        cur_only = [x["current"] for x in recs if x["current"] is not None]
        n_paired = len(pairs)
        excluded = len(recs) - n_paired

        i_miss = Counter(x["importance_missing_reason"] for x in recs if x["importance"] is None)
        c_miss = Counter(x["current_missing_reason"] for x in recs if x["current"] is None)
        p01_yes = sum(1 for x in recs if x["p01_selected"] is True)
        p01_resp = sum(1 for x in recs if x["p01_selected"] is not None)

        if n_paired >= 2:
            m_imp = statistics.mean(a for a, _ in pairs)
            m_cur = statistics.mean(b for _, b in pairs)
            diffs = [a - b for a, b in pairs]
            m_gap = statistics.mean(diffs)
            sd_gap = statistics.stdev(diffs)
            borich = m_imp * m_gap
            paired_t = (m_gap / (sd_gap / math.sqrt(n_paired))) if sd_gap > 0 else None
            t_status = "computed" if sd_gap > 0 else "zero-variance-no-finite-t"
        elif n_paired == 1:
            m_imp = float(pairs[0][0])
            m_cur = float(pairs[0][1])
            m_gap = float(pairs[0][0] - pairs[0][1])
            sd_gap = None
            borich = m_imp * m_gap
            paired_t = None
            t_status = "insufficient-pairs-n<2"
        else:
            m_imp = m_cur = m_gap = sd_gap = borich = paired_t = None
            t_status = "no-complete-pairs"

        items_out.append({
            "item_id": item_id,
            "fr_id": ITEM_TO_FR[item_id],
            "role": target_role,
            "cross_role_comparison": "prohibited" if item_id in CROSS_ROLE_PROHIBITED_ITEMS else "conceptual-alignment-only",
            "total_rows": len(recs),
            "n_paired": n_paired,
            "excluded_missing_pairs": excluded,
            "n_importance_numeric": len(imp_only),
            "n_current_numeric": len(cur_only),
            "mean_importance_paired": round(m_imp, 4) if m_imp is not None else None,
            "mean_current_paired": round(m_cur, 4) if m_cur is not None else None,
            "mean_gap_paired": round(m_gap, 4) if m_gap is not None else None,
            "sd_diff_paired": round(sd_gap, 4) if sd_gap is not None else None,
            "paired_t": round(paired_t, 4) if paired_t is not None else None,
            "df": (n_paired - 1) if n_paired >= 2 else None,
            "p_value": None,
            "t_status": t_status,
            "borich_mwds": round(borich, 4) if borich is not None else None,
            "p01_selected_count": p01_yes,
            "p01_responded_count": p01_resp,
        })
        missing_rows.append({
            "item_id": item_id,
            "total_rows": len(recs),
            "n_paired": n_paired,
            "I_DK": i_miss["DK"], "I_NE": i_miss["NE"], "I_RF": i_miss["RF"], "I_NA": i_miss["NA"],
            "C_DK": c_miss["DK"], "C_NE": c_miss["NE"], "C_RF": c_miss["RF"], "C_NA": c_miss["NA"],
        })

    # LF quadrants & Borich ranks over items with valid paired stats
    valid_lf = [i for i in items_out if i["mean_importance_paired"] is not None and i["mean_gap_paired"] is not None]
    if valid_lf:
        x_cut = statistics.mean(i["mean_importance_paired"] for i in valid_lf)
        y_cut = statistics.mean(i["mean_gap_paired"] for i in valid_lf)
        for i in items_out:
            if i["mean_importance_paired"] is None:
                i["lf_quadrant"] = None
                i["lf_boundary"] = None
                i["borich_rank"] = None
                i["candidate_overlap"] = False
                continue
            xi, yi = i["mean_importance_paired"], i["mean_gap_paired"]
            i["lf_quadrant"] = ("H" if xi > x_cut else "L") + ("H" if yi > y_cut else "L")
            i["lf_boundary"] = math.isclose(xi, x_cut, abs_tol=1e-10) or math.isclose(yi, y_cut, abs_tol=1e-10)
            i["borich_rank"] = 1 + sum(j["borich_mwds"] > i["borich_mwds"] for j in valid_lf)
        hh_n = sum(1 for i in valid_lf if i["lf_quadrant"] == "HH" and not i["lf_boundary"])
        cutoff = sorted((i["borich_mwds"] for i in valid_lf), reverse=True)[hh_n - 1] if hh_n else None
        for i in items_out:
            i["candidate_overlap"] = bool(
                hh_n and i["lf_quadrant"] == "HH" and not i["lf_boundary"] and i["borich_mwds"] >= cutoff
            )
    else:
        x_cut = y_cut = cutoff = None
        hh_n = 0

    return {
        "schema_version": "needs-2027-01-v1",
        "mode": mode,
        "empirical_result": mode == "real",
        "irb_ref": irb_ref if mode == "real" else "not-applicable-mock",
        "role": target_role,
        "unique_respondents": len(unique_respondents),
        "total_role_rows": len(deduped),
        "other_role_rows_skipped": other_role_rows,
        "duplicates_dropped": len(duplicate_log),
        "duplicate_log": duplicate_log,
        "instrument_versions": sorted(seen_versions),
        "collection_waves": sorted(seen_waves),
        "reference_periods": sorted(seen_periods),
        "missing_reason_totals": dict(sorted(missing_counts.items())),
        "lf_thresholds": {"mean_importance": round(x_cut, 4) if x_cut is not None else None, "mean_gap": round(y_cut, 4) if y_cut is not None else None},
        "hh_count": hh_n,
        "borich_overlap_cutoff": cutoff,
        "p_value_note": "not computed in stdlib script; confirm inferential p/CI/effect-size/multiplicity separately",
        "separation_note": "needs prioritization only; do NOT mix with KG/RAG/rule performance metrics",
        "items": items_out,
        "missing_by_item": missing_rows,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Analyze de-identified 2027-01-07 needs survey CSV.")
    parser.add_argument("csv_path")
    parser.add_argument("--mode", choices=["mock", "real"], default="mock")
    parser.add_argument("--role", choices=sorted(VALID_ROLES), required=True)
    parser.add_argument("--dedup-policy", choices=["reject", "latest-by-timestamp"], default="reject")
    parser.add_argument("--irb-ref", default=None)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    src = Path(args.csv_path)
    raw_bytes = src.read_bytes()
    rows = list(csv.DictReader(raw_bytes.decode("utf-8-sig").splitlines()))
    result = analyze_rows(rows, mode=args.mode, target_role=args.role, dedup_policy=args.dedup_policy, irb_ref=args.irb_ref)
    result["source_file"] = str(src)
    result["source_sha256"] = hashlib.sha256(raw_bytes).hexdigest()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "summary.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (out_dir / "data_quality_report.json").write_text(
        json.dumps(
            {
                "mode": result["mode"],
                "role": result["role"],
                "source_sha256": result["source_sha256"],
                "unique_respondents": result["unique_respondents"],
                "total_role_rows": result["total_role_rows"],
                "other_role_rows_skipped": result["other_role_rows_skipped"],
                "duplicates_dropped": result["duplicates_dropped"],
                "duplicate_log": result["duplicate_log"],
                "missing_reason_totals": result["missing_reason_totals"],
            },
            ensure_ascii=False,
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )
    with (out_dir / "items_paired.csv").open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(result["items"][0].keys()))
        w.writeheader()
        w.writerows(result["items"])
    with (out_dir / "missing_reasons.csv").open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(result["missing_by_item"][0].keys()))
        w.writeheader()
        w.writerows(result["missing_by_item"])

    print(
        json.dumps(
            {
                "mode": result["mode"],
                "empirical_result": result["empirical_result"],
                "role": result["role"],
                "unique_respondents": result["unique_respondents"],
                "items": len(result["items"]),
                "missing_reason_totals": result["missing_reason_totals"],
                "out": str(out_dir),
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
