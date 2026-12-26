#!/usr/bin/env node
/**
 * Reproducible Needs-Survey Preparation & Analysis Pipeline (Node.js, zero dependencies)
 * - Enforces de-identification (PII header rejection), single-role separation, duplicate rejection,
 *   within-respondent complete-pair requirement, and non-imputation of DK/NE/RF/blank codes.
 * - Separates Education paired analysis (paired t, Holm p, 95% CI, Cohen's dz, Wilcoxon, Borich, LF)
 *   from Engineering requirement-priority bridge (explicitly separated from system performance verification).
 * - Default mode accepts ONLY mock-fixture data (real_participants = 0). Pass --allow-empirical only
 *   after 2027-01-07 de-identified real data receipt.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const ITEM_METADATA = [
  { id: 'R01', label: '모듈 이수 현황', principles: ['P1', 'P4'], reqs: ['REQ-M01', 'REQ-M07'], task: 'T01', comparison: 'conceptually_aligned_unvalidated' },
  { id: 'R02', label: '남은 이수 항목', principles: ['P1'], reqs: ['REQ-M01'], task: 'T02', comparison: 'conceptually_aligned_unvalidated' },
  { id: 'R03', label: '이수 기준의 출처', principles: ['P1'], reqs: ['REQ-M01', 'REQ-M05'], task: 'T03', comparison: 'conceptually_aligned_unvalidated' },
  { id: 'R04', label: '학업·진로 목표 기록', principles: ['P3'], reqs: ['REQ-M03'], task: 'T04', comparison: 'conceptually_aligned_unvalidated' },
  { id: 'R05', label: '설계 변경 사유', principles: ['P3'], reqs: ['REQ-M03'], task: 'T04', comparison: 'conceptually_aligned_unvalidated' },
  { id: 'R06', label: '학생 성찰 기록', principles: ['P3'], reqs: ['REQ-M03'], task: 'T04', comparison: 'conceptually_aligned_unvalidated' },
  { id: 'R07', label: '교수자 피드백 재조회', principles: ['P2'], reqs: ['REQ-M02', 'REQ-M07'], task: 'T05', comparison: 'conceptually_aligned_unvalidated' },
  { id: 'R08', label: '후속 과제 점검', principles: ['P2'], reqs: ['REQ-M02'], task: 'T05', comparison: 'conceptually_aligned_unvalidated' },
  { id: 'R09', label: '선택 제안의 근거', principles: ['P2'], reqs: ['REQ-M04'], task: 'T06', comparison: 'conceptually_aligned_unvalidated' },
  { id: 'R10', label: '교수자 최종 판단 기록/확인', principles: ['P2'], reqs: ['REQ-M04'], task: 'T06', comparison: 'role_specific_do_not_compare_directly' },
  { id: 'R11', label: '자료 오류 안내', principles: ['P4'], reqs: ['REQ-M05', 'REQ-M07'], task: 'T07', comparison: 'conceptually_aligned_unvalidated' },
  { id: 'R12', label: '정보 접근 범위', principles: ['P4'], reqs: ['REQ-M06'], task: 'T08', comparison: 'role_specific_do_not_compare_directly' },
];

export const REQ_TO_ITEMS = {
  'REQ-M01': { items: ['R01', 'R02', 'R03'], tasks: ['T01', 'T02', 'T03'], current_impl: 'single_module_catalog_and_ui_built' },
  'REQ-M02': { items: ['R07', 'R08'], tasks: ['T05'], current_impl: 'ui_form_only_persistence_unimplemented' },
  'REQ-M03': { items: ['R04', 'R05', 'R06'], tasks: ['T04'], current_impl: 'model_only_persistence_unimplemented' },
  'REQ-M04': { items: ['R09', 'R10'], tasks: ['T06'], current_impl: 'rule_briefing_only_ai_review_log_unimplemented' },
  'REQ-M05': { items: ['R03', 'R11'], tasks: ['T03', 'T07'], current_impl: 'implemented_and_isolated_t07_verified' },
  'REQ-M06': { items: ['R12'], tasks: ['T08'], current_impl: 'auth_rbac_unimplemented_in_public_demo' },
  'REQ-M07': { items: ['R01', 'R07', 'R11'], tasks: ['T01', 'T05', 'T07'], current_impl: 'responsive_ui_and_id_ref_sync_built' },
  'REQ-M08': { items: ['R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10', 'R11', 'R12'], tasks: ['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07', 'T08'], current_impl: 'document_validator_8_of_8_passed' },
};

const FORBIDDEN_PII_HEADERS = new Set([
  'name', '성명', '이름', 'student_id', '학번', 'employee_id', '교직원번호',
  'email', '이메일', 'phone', '전화번호', '연락처', 'ip', 'ip_address', 'timestamp_raw',
]);

const MISSING_CODES = new Set(['DK', 'NE', 'RF']);

// --- RFC-4180 CSV parser (handles quoted commas & newlines) ---
export function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field); field = '';
    } else if (ch === '\n') {
      row.push(field); field = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.some((c) => c.trim() !== '')) rows.push(row);
  }
  if (rows.length < 1) throw new Error('Empty CSV file');
  const headers = rows[0].map((h) => h.trim());
  const records = rows.slice(1).map((cols, idx) => {
    const obj = { __rowNum: idx + 2 };
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = (cols[c] ?? '').trim();
    }
    return obj;
  });
  return { headers, records };
}

function csvEscape(v) {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(headers, objects) {
  const lines = [headers.join(',')];
  for (const obj of objects) {
    lines.push(headers.map((h) => csvEscape(obj[h])).join(','));
  }
  return '\uFEFF' + lines.join('\n') + '\n';
}

// --- Exact Math: Regularized Incomplete Beta, Student's t p-value & quantile, Normal erfc ---
function logGamma(z) {
  const g = 7;
  const p = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  z -= 1;
  let x = p[0];
  for (let i = 1; i < g + 2; i++) x += p[i] / (z + i);
  const t = z + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}

function betacf(a, b, x) {
  const maxIter = 200;
  const eps = 3e-12;
  const fpmin = 1e-30;
  let qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - (qab * x) / qap;
  if (Math.abs(d) < fpmin) d = fpmin;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= maxIter; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < fpmin) d = fpmin;
    c = 1 + aa / c; if (Math.abs(c) < fpmin) c = fpmin;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < fpmin) d = fpmin;
    c = 1 + aa / c; if (Math.abs(c) < fpmin) c = fpmin;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < eps) break;
  }
  return h;
}

function regIncBeta(a, b, x) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  if (x < (a + 1) / (a + b + 2)) return (bt * betacf(a, b, x)) / a;
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

export function studentTTwoTailedP(tAbs, df) {
  if (!Number.isFinite(tAbs) || df <= 0) return null;
  if (tAbs === 0) return 1;
  const x = df / (df + tAbs * tAbs);
  return Math.min(1, Math.max(0, regIncBeta(df / 2, 0.5, x)));
}

export function studentTCrit95(df) {
  if (df <= 0) return null;
  let lo = 0, hi = 100;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const p = studentTTwoTailedP(mid, df);
    if (p > 0.05) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function erfcApprox(x) {
  const z = Math.abs(x);
  const t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(
    -z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
    t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
    t * (-0.82215223 + t * 0.17087277))))))))
  );
  return x >= 0 ? r : 2 - r;
}

export function wilcoxonSignedRank(diffs) {
  const nonZero = diffs.filter((d) => d !== 0).map((d) => ({ sign: d > 0 ? 1 : -1, abs: Math.abs(d) }));
  const nr = nonZero.length;
  if (nr === 0) {
    return { n_nonzero: 0, w_pos: 0, w_neg: 0, w_stat: 0, z: null, p_two_tailed: 1, note: 'all_zero_differences' };
  }
  nonZero.sort((a, b) => a.abs - b.abs);
  let wPos = 0, wNeg = 0, tieCorr = 0;
  let i = 0;
  while (i < nr) {
    let j = i;
    while (j + 1 < nr && nonZero[j + 1].abs === nonZero[i].abs) j++;
    const count = j - i + 1;
    const avgRank = (i + 1 + (j + 1)) / 2;
    if (count > 1) tieCorr += (count * count * count - count) / 48;
    for (let k = i; k <= j; k++) {
      if (nonZero[k].sign > 0) wPos += avgRank;
      else wNeg += avgRank;
    }
    i = j + 1;
  }
  const wStat = Math.min(wPos, wNeg);
  const meanW = (nr * (nr + 1)) / 4;
  const varW = (nr * (nr + 1) * (2 * nr + 1)) / 24 - tieCorr;
  if (varW <= 0) {
    return { n_nonzero: nr, w_pos: wPos, w_neg: wNeg, w_stat: wStat, z: null, p_two_tailed: null, note: 'zero_rank_variance' };
  }
  const sdW = Math.sqrt(varW);
  // Continuity-corrected normal approximation
  const zAbs = Math.max(0, Math.abs(wStat - meanW) - 0.5) / sdW;
  const p = Math.min(1, Math.max(0, erfcApprox(zAbs / Math.SQRT2)));
  return { n_nonzero: nr, w_pos: wPos, w_neg: wNeg, w_stat: wStat, z: Number(zAbs.toFixed(4)), p_two_tailed: Number(p.toFixed(6)), note: nr < 10 ? 'small_n_normal_approx_caution' : 'normal_approx_tie_and_cc_corrected' };
}

function parseScoreCell(raw, ctx) {
  if (raw === '' || raw === undefined || raw === null) {
    return { score: null, missingReason: 'BLANK' };
  }
  const up = String(raw).trim().toUpperCase();
  if (MISSING_CODES.has(up)) {
    return { score: null, missingReason: up };
  }
  if (!/^[1-5]$/.test(up)) {
    throw new Error(`Invalid score "${raw}" at ${ctx}. Allowed: integer 1..5, DK, NE, RF, or blank.`);
  }
  return { score: Number(up), missingReason: '' };
}

function mean(arr) {
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function sampleSd(arr) {
  if (arr.length < 2) return null;
  const m = mean(arr);
  const ss = arr.reduce((acc, v) => acc + (v - m) * (v - m), 0);
  return Math.sqrt(ss / (arr.length - 1));
}

function round(v, d = 4) {
  return v === null || v === undefined || !Number.isFinite(v) ? null : Number(v.toFixed(d));
}

export function runPipeline({ headers, records, expectedRole = null, allowEmpirical = false, itemList = null }) {
  // 1. Check forbidden PII headers
  for (const h of headers) {
    if (FORBIDDEN_PII_HEADERS.has(h.toLowerCase())) {
      throw new Error(`Forbidden PII column detected: "${h}". Remove PII before running analysis.`);
    }
  }

  const requiredMeta = ['respondent_id', 'role', 'data_mode', 'instrument_version', 'reference_period', 'collection_wave', 'consent', 'eligible'];
  for (const req of requiredMeta) {
    if (!headers.includes(req)) throw new Error(`Missing required header: "${req}"`);
  }

  const activeItems = itemList
    ? itemList
    : ITEM_METADATA.filter((m) => headers.includes(`${m.id}_I`) && headers.includes(`${m.id}_C`));

  if (activeItems.length === 0) {
    throw new Error('No valid Rxx_I / Rxx_C paired columns found in CSV.');
  }

  const seenIds = new Set();
  const seenRoles = new Set();
  const seenModes = new Set();
  const patternMap = new Map();

  const qc = {
    total_rows_received: records.length,
    excluded_non_consent: 0,
    excluded_ineligible: 0,
    excluded_all_core_missing: 0,
    included_respondents: 0,
    straight_lining_respondent_ids: [],
    potential_identical_pattern_groups: [],
  };

  const longRows = [];
  const p01Counts = Object.fromEntries(activeItems.map((it) => [it.id, 0]));
  let p01DkCount = 0;
  let p01RespondedCount = 0;

  // Per-item accumulators
  const itemStats = new Map();
  for (const it of activeItems) {
    itemStats.set(it.id, {
      meta: it,
      pairs: [],
      iOnlyScores: [],
      cOnlyScores: [],
      missingI: { DK: 0, NE: 0, RF: 0, BLANK: 0 },
      missingC: { DK: 0, NE: 0, RF: 0, BLANK: 0 },
      missingPairBreakdown: { missing_importance_only: 0, missing_current_only: 0, missing_both: 0 },
    });
  }

  for (const r of records) {
    const rid = r.respondent_id;
    const role = r.role;
    const mode = r.data_mode;
    if (!rid) throw new Error(`Empty respondent_id at row ${r.__rowNum}`);
    if (seenIds.has(rid)) throw new Error(`Duplicate respondent_id "${rid}" at row ${r.__rowNum}`);
    seenIds.add(rid);

    if (role !== 'faculty' && role !== 'student') {
      throw new Error(`Invalid role "${role}" at row ${r.__rowNum}. Allowed: faculty, student.`);
    }
    if (expectedRole && role !== expectedRole) {
      throw new Error(`Role mismatch at row ${r.__rowNum}: expected "${expectedRole}", got "${role}".`);
    }
    seenRoles.add(role);

    if (mode !== 'mock-fixture' && mode !== 'empirical') {
      throw new Error(`Invalid data_mode "${mode}" at row ${r.__rowNum}. Allowed: mock-fixture, empirical.`);
    }
    if (mode === 'empirical' && !allowEmpirical) {
      throw new Error('Empirical data rejected without explicit --allow-empirical flag.');
    }
    if (mode === 'mock-fixture' && !/^SYN-[FS]-/.test(rid)) {
      throw new Error(`Mock fixture respondent_id "${rid}" must start with SYN-F- or SYN-S-`);
    }
    if (mode === 'empirical' && !/^RES-[FS]-/.test(rid)) {
      throw new Error(`Empirical respondent_id "${rid}" must use de-identified key RES-F- or RES-S-`);
    }
    seenModes.add(mode);

    if (r.consent.toUpperCase() !== 'Y') {
      qc.excluded_non_consent++;
      continue;
    }
    if (r.eligible.toUpperCase() !== 'Y') {
      qc.excluded_ineligible++;
      continue;
    }

    // Parse all core I/C pairs for this respondent
    const parsedPairs = [];
    const allNumericVals = [];
    const signatureParts = [];
    for (const it of activeItems) {
      const iCell = parseScoreCell(r[`${it.id}_I`], `row ${r.__rowNum} ${it.id}_I`);
      const cCell = parseScoreCell(r[`${it.id}_C`], `row ${r.__rowNum} ${it.id}_C`);
      signatureParts.push(`${iCell.score ?? iCell.missingReason}|${cCell.score ?? cCell.missingReason}`);
      if (iCell.score !== null) allNumericVals.push(iCell.score);
      if (cCell.score !== null) allNumericVals.push(cCell.score);
      parsedPairs.push({ it, iCell, cCell });
    }

    if (allNumericVals.length === 0) {
      qc.excluded_all_core_missing++;
      continue;
    }

    qc.included_respondents++;

    // Straight-lining flag (only flagged, not auto-deleted)
    if (allNumericVals.length >= 6 && new Set(allNumericVals).size === 1) {
      qc.straight_lining_respondent_ids.push(rid);
    }

    // Potential identical response pattern detection (flagged only, not auto-deleted)
    const sig = `${r.B01 || ''}|${r.B02 || ''}|${signatureParts.join(',')}`;
    if (!patternMap.has(sig)) patternMap.set(sig, []);
    patternMap.get(sig).push(rid);

    // P01 top-3 auxiliary counts
    if (headers.includes('P01') && r.P01) {
      const pRaw = r.P01.trim();
      if (pRaw.toUpperCase() === 'DK') {
        p01DkCount++;
      } else {
        const chosen = [...new Set(pRaw.split(';').map((x) => x.trim().toUpperCase()).filter(Boolean))];
        if (chosen.length > 3) {
          throw new Error(`P01 exceeds maximum 3 selections for ${rid} at row ${r.__rowNum}`);
        }
        p01RespondedCount++;
        for (const cid of chosen) {
          if (!(cid in p01Counts)) throw new Error(`Unknown item "${cid}" in P01 at row ${r.__rowNum}`);
          p01Counts[cid]++;
        }
      }
    }

    // Populate long rows and item accumulators
    for (const { it, iCell, cCell } of parsedPairs) {
      const st = itemStats.get(it.id);
      let pairStatus;
      if (iCell.score !== null && cCell.score !== null) {
        pairStatus = 'complete_pair';
        st.pairs.push([iCell.score, cCell.score]);
      } else if (iCell.score === null && cCell.score !== null) {
        pairStatus = 'missing_importance_only';
        st.cOnlyScores.push(cCell.score);
        st.missingI[iCell.missingReason]++;
        st.missingPairBreakdown.missing_importance_only++;
      } else if (iCell.score !== null && cCell.score === null) {
        pairStatus = 'missing_current_only';
        st.iOnlyScores.push(iCell.score);
        st.missingC[cCell.missingReason]++;
        st.missingPairBreakdown.missing_current_only++;
      } else {
        pairStatus = 'missing_both';
        st.missingI[iCell.missingReason]++;
        st.missingC[cCell.missingReason]++;
        st.missingPairBreakdown.missing_both++;
      }

      longRows.push({
        respondent_id: rid,
        role,
        data_mode: mode,
        instrument_version: r.instrument_version,
        reference_period: r.reference_period,
        collection_wave: r.collection_wave,
        item_id: it.id,
        importance: iCell.score ?? '',
        current: cCell.score ?? '',
        importance_missing_reason: iCell.missingReason,
        current_missing_reason: cCell.missingReason,
        pair_status: pairStatus,
      });
    }
  }

  if (seenRoles.size !== 1) throw new Error('Input must contain exactly one role (do not pool faculty and student).');
  if (seenModes.size !== 1) throw new Error('Input cannot mix mock-fixture and empirical rows.');
  if (qc.included_respondents === 0) throw new Error('No eligible consenting respondents with numeric core data.');

  for (const [, ids] of patternMap.entries()) {
    if (ids.length > 1) qc.potential_identical_pattern_groups.push(ids);
  }

  const role = [...seenRoles][0];
  const dataMode = [...seenModes][0];

  // 2. Education Paired Analysis (strictly within-respondent complete pairs!)
  const itemResults = [];
  for (const it of activeItems) {
    const st = itemStats.get(it.id);
    const n = st.pairs.length;
    const excludedPairs =
      st.missingPairBreakdown.missing_importance_only +
      st.missingPairBreakdown.missing_current_only +
      st.missingPairBreakdown.missing_both;
    const validRate = qc.included_respondents > 0 ? n / qc.included_respondents : 0;

    let meanI = null, sdI = null, meanC = null, sdC = null, meanD = null, sdD = null;
    let pairedT = null, df = null, pRaw = null, ciLow = null, ciHigh = null, cohenDz = null;
    let wilcoxon = null, borichMwds = null, statusNote = 'ok';

    if (n >= 2) {
      const iVals = st.pairs.map(([a]) => a);
      const cVals = st.pairs.map(([, b]) => b);
      const dVals = st.pairs.map(([a, b]) => a - b);
      meanI = mean(iVals); sdI = sampleSd(iVals);
      meanC = mean(cVals); sdC = sampleSd(cVals);
      meanD = mean(dVals); sdD = sampleSd(dVals);
      borichMwds = meanI * meanD;
      df = n - 1;
      if (sdD > 0) {
        const se = sdD / Math.sqrt(n);
        pairedT = meanD / se;
        pRaw = studentTTwoTailedP(Math.abs(pairedT), df);
        const tCrit = studentTCrit95(df);
        ciLow = meanD - tCrit * se;
        ciHigh = meanD + tCrit * se;
        cohenDz = meanD / sdD;
      } else {
        statusNote = 'zero_difference_variance';
      }
      wilcoxon = wilcoxonSignedRank(dVals);
    } else {
      statusNote = 'insufficient_complete_pairs_n_lt_2';
    }

    itemResults.push({
      item_id: it.id,
      label: it.label,
      principles: it.principles.join(','),
      reqs: it.reqs.join(','),
      task: it.task,
      cross_role_comparison_rule: it.comparison,
      n_complete_pairs: n,
      valid_pair_rate: round(validRate, 4),
      excluded_missing_pairs: excludedPairs,
      missing_i_only: st.missingPairBreakdown.missing_importance_only,
      missing_c_only: st.missingPairBreakdown.missing_current_only,
      missing_both: st.missingPairBreakdown.missing_both,
      missing_i_reasons: st.missingI,
      missing_c_reasons: st.missingC,
      high_missing_or_low_n_flag: validRate < 0.7 || n < 10,
      mean_importance: round(meanI, 4),
      sd_importance: round(sdI, 4),
      mean_current: round(meanC, 4),
      sd_current: round(sdC, 4),
      mean_gap: round(meanD, 4),
      sd_gap: round(sdD, 4),
      ci95_low: round(ciLow, 4),
      ci95_high: round(ciHigh, 4),
      paired_t: round(pairedT, 4),
      df,
      p_two_tailed: round(pRaw, 6),
      p_holm: null,
      cohen_dz: round(cohenDz, 4),
      wilcoxon_p: wilcoxon ? wilcoxon.p_two_tailed : null,
      wilcoxon_n_nonzero: wilcoxon ? wilcoxon.n_nonzero : 0,
      borich_mwds: round(borichMwds, 4),
      borich_rank: null,
      lf_quadrant: null,
      lf_boundary: null,
      candidate_overlap: false,
      p01_top3_count: p01Counts[it.id] ?? 0,
      p01_top3_rate: p01RespondedCount > 0 ? round((p01Counts[it.id] ?? 0) / p01RespondedCount, 4) : 0,
      status_note: statusNote,
    });
  }

  // Holm-Bonferroni adjustment across items with finite p_two_tailed
  const testable = itemResults.filter((x) => x.p_two_tailed !== null).sort((a, b) => a.p_two_tailed - b.p_two_tailed);
  const mTests = testable.length;
  let runningMax = 0;
  for (let i = 0; i < mTests; i++) {
    const adj = Math.min(1, testable[i].p_two_tailed * (mTests - i));
    runningMax = Math.max(runningMax, adj);
    testable[i].p_holm = round(runningMax, 6);
  }

  // Borich rank & LF thresholds across items with valid MWDS
  const validItems = itemResults.filter((x) => x.borich_mwds !== null);
  let lfX = null, lfY = null, hhCount = 0, borichCutoff = null;
  if (validItems.length > 0) {
    lfX = mean(validItems.map((x) => x.mean_importance));
    lfY = mean(validItems.map((x) => x.mean_gap));
    for (const it of validItems) {
      it.borich_rank = 1 + validItems.filter((o) => o.borich_mwds > it.borich_mwds + 1e-12).length;
      it.lf_boundary = Math.abs(it.mean_importance - lfX) < 1e-10 || Math.abs(it.mean_gap - lfY) < 1e-10;
      it.lf_quadrant = (it.mean_importance > lfX ? 'H' : 'L') + (it.mean_gap > lfY ? 'H' : 'L');
    }
    hhCount = validItems.filter((it) => it.lf_quadrant === 'HH' && !it.lf_boundary).length;
    if (hhCount > 0) {
      const sortedMwds = validItems.map((it) => it.borich_mwds).sort((a, b) => b - a);
      borichCutoff = sortedMwds[hhCount - 1];
      for (const it of validItems) {
        it.candidate_overlap = it.lf_quadrant === 'HH' && !it.lf_boundary && it.borich_mwds >= borichCutoff - 1e-12;
      }
    }
  }

  // 3. Engineering Requirement Priority Bridge (explicitly separated from system performance verification!)
  const byId = Object.fromEntries(itemResults.map((x) => [x.item_id, x]));
  const engineeringBridge = Object.entries(REQ_TO_ITEMS).map(([reqId, spec]) => {
    const linked = spec.items.map((id) => byId[id]).filter(Boolean);
    const mwdsVals = linked.map((x) => x.borich_mwds).filter((v) => v !== null);
    const overlapItems = linked.filter((x) => x.candidate_overlap).map((x) => x.item_id);
    const maxMwds = mwdsVals.length ? Math.max(...mwdsVals) : null;
    const avgMwds = mwdsVals.length ? mean(mwdsVals) : null;
    const p01Sum = linked.reduce((acc, x) => acc + x.p01_top3_count, 0);
    return {
      req_id: reqId,
      linked_items: spec.items.join(','),
      linked_tasks: spec.tasks.join(','),
      current_prototype_status: spec.current_impl,
      overlap_priority_items: overlapItems.join(','),
      max_borich_mwds: round(maxMwds, 4),
      mean_borich_mwds: round(avgMwds, 4),
      sum_p01_top3_votes: p01Sum,
      demand_signal_tier: overlapItems.length > 0 ? 'primary_demand_candidate' : 'secondary_or_contextual_candidate',
      evidentiary_boundary: 'demand_prioritization_only_not_system_performance_verification',
    };
  });

  return {
    meta: {
      pipeline_version: 'needs-prep-v2.0',
      data_mode: dataMode,
      real_participants: dataMode === 'empirical' ? qc.included_respondents : 0,
      role,
      within_respondent_pairing_enforced: true,
      imputation_applied: false,
      cross_role_pooling: false,
      do_not_directly_compare_across_roles: ['R10', 'R12'],
      lf_thresholds: { mean_importance: round(lfX, 4), mean_gap: round(lfY, 4), hh_count: hhCount, borich_cutoff: round(borichCutoff, 4) },
      p01_summary: { responded_n: p01RespondedCount, dk_count: p01DkCount },
    },
    qc,
    education_paired_items: itemResults,
    engineering_requirement_bridge: engineeringBridge,
    long_rows: longRows,
  };
}

// --- CLI Entrypoint ---
function main() {
  const args = process.argv.slice(2);
  if (args.length < 1 || args.includes('--help')) {
    console.log('Usage: node scripts/needs-survey-pipeline.mjs <wide.csv> [--role faculty|student] [--allow-empirical] [--out <dir>]');
    process.exit(0);
  }
  const csvPath = path.resolve(args[0]);
  const roleIdx = args.indexOf('--role');
  const expectedRole = roleIdx >= 0 ? args[roleIdx + 1] : null;
  const allowEmpirical = args.includes('--allow-empirical');
  const outIdx = args.indexOf('--out');
  const outDir = path.resolve(outIdx >= 0 ? args[outIdx + 1] : '.synthetic-data/needs-prep-dryrun');

  const buf = fs.readFileSync(csvPath);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const { headers, records } = parseCsv(buf.toString('utf8'));
  const result = runPipeline({ headers, records, expectedRole, allowEmpirical });
  result.meta.source_file = path.basename(csvPath);
  result.meta.source_sha256 = sha256;

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'qc-report.json'), JSON.stringify({ meta: result.meta, qc: result.qc }, null, 2) + '\n', 'utf8');
  fs.writeFileSync(
    path.join(outDir, 'education-paired-summary.json'),
    JSON.stringify({ meta: result.meta, items: result.education_paired_items }, null, 2) + '\n',
    'utf8'
  );
  fs.writeFileSync(
    path.join(outDir, 'engineering-priority-bridge.json'),
    JSON.stringify({ meta: result.meta, requirements: result.engineering_requirement_bridge }, null, 2) + '\n',
    'utf8'
  );

  // Flatten education CSV
  const eduCsvHeaders = [
    'item_id', 'label', 'principles', 'reqs', 'task', 'cross_role_comparison_rule',
    'n_complete_pairs', 'valid_pair_rate', 'excluded_missing_pairs', 'missing_i_only', 'missing_c_only', 'missing_both',
    'high_missing_or_low_n_flag', 'mean_importance', 'sd_importance', 'mean_current', 'sd_current',
    'mean_gap', 'sd_gap', 'ci95_low', 'ci95_high', 'paired_t', 'df', 'p_two_tailed', 'p_holm',
    'cohen_dz', 'wilcoxon_p', 'borich_mwds', 'borich_rank', 'lf_quadrant', 'lf_boundary', 'candidate_overlap',
    'p01_top3_count', 'p01_top3_rate', 'status_note',
  ];
  fs.writeFileSync(path.join(outDir, 'education-paired-summary.csv'), toCsv(eduCsvHeaders, result.education_paired_items), 'utf8');

  const engCsvHeaders = [
    'req_id', 'linked_items', 'linked_tasks', 'current_prototype_status',
    'overlap_priority_items', 'max_borich_mwds', 'mean_borich_mwds', 'sum_p01_top3_votes',
    'demand_signal_tier', 'evidentiary_boundary',
  ];
  fs.writeFileSync(path.join(outDir, 'engineering-priority-bridge.csv'), toCsv(engCsvHeaders, result.engineering_requirement_bridge), 'utf8');

  const longHeaders = [
    'respondent_id', 'role', 'data_mode', 'instrument_version', 'reference_period', 'collection_wave',
    'item_id', 'importance', 'current', 'importance_missing_reason', 'current_missing_reason', 'pair_status',
  ];
  fs.writeFileSync(path.join(outDir, 'long-deidentified.csv'), toCsv(longHeaders, result.long_rows), 'utf8');

  console.log(JSON.stringify({
    ok: true,
    data_mode: result.meta.data_mode,
    role: result.meta.role,
    real_participants: result.meta.real_participants,
    included_respondents: result.qc.included_respondents,
    items_analyzed: result.education_paired_items.length,
    hh_overlap_items: result.education_paired_items.filter((x) => x.candidate_overlap).map((x) => x.item_id),
    output_dir: outDir,
  }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
