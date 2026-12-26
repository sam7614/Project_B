import csv
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("needs2027", Path(__file__).with_name("analyze-needs-survey-2027.py"))
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)


def make_row(rid="MOCK-S-001", role="student", item="R01", imp="5", cur="2", imr="", cmr="", p01="true", syn="true", ts="2027-01-05T10:00:00+09:00"):
    return {
        "instrument_version": "needs-1.0-proposal",
        "collection_wave": "2027-01-mock",
        "reference_period": "2026-2학기",
        "submitted_at": ts,
        "respondent_id": rid,
        "role": role,
        "item_id": item,
        "importance": imp,
        "current": cur,
        "importance_missing_reason": imr,
        "current_missing_reason": cmr,
        "p01_selected": p01,
        "synthetic": syn,
    }


class TestNeedsSurvey2027(unittest.TestCase):
    def test_mock_fixture_runs_and_separates_roles(self):
        p = Path(__file__).resolve().parents[1] / "research/experiments/needs-survey-20270107/mock-survey-responses.csv"
        rows = list(csv.DictReader(p.read_text(encoding="utf-8-sig").splitlines()))
        st = m.analyze_rows(rows, mode="mock", target_role="student")
        fa = m.analyze_rows(rows, mode="mock", target_role="faculty")
        self.assertEqual(st["unique_respondents"], 4)
        self.assertEqual(fa["unique_respondents"], 3)
        self.assertFalse(st["empirical_result"])
        # R03 in student mock has 2 missing pairs (DK/NE and RF)
        r03 = next(i for i in st["items"] if i["item_id"] == "R03")
        self.assertEqual(r03["n_paired"], 2)
        self.assertEqual(r03["excluded_missing_pairs"], 2)
        # R10 and R12 flagged prohibited for cross-role comparison
        r10 = next(i for i in st["items"] if i["item_id"] == "R10")
        r12 = next(i for i in st["items"] if i["item_id"] == "R12")
        self.assertEqual(r10["cross_role_comparison"], "prohibited")
        self.assertEqual(r12["cross_role_comparison"], "prohibited")
        # Zero diff variance on student R10 (all 3 vs 3) -> paired_t is None
        self.assertIsNone(r10["paired_t"])

    def test_duplicate_reject_and_latest_policy(self):
        rows = [
            make_row(rid="MOCK-S-001", imp="3", cur="2", ts="2027-01-05T10:00:00+09:00"),
            make_row(rid="MOCK-S-001", imp="5", cur="1", ts="2027-01-05T11:00:00+09:00"),
            make_row(rid="MOCK-S-002", imp="4", cur="2", ts="2027-01-05T10:05:00+09:00"),
        ]
        self.assertRaises(ValueError, m.analyze_rows, rows, mode="mock", target_role="student", dedup_policy="reject")
        res = m.analyze_rows(rows, mode="mock", target_role="student", dedup_policy="latest-by-timestamp")
        self.assertEqual(res["duplicates_dropped"], 1)
        self.assertEqual(res["items"][0]["mean_importance_paired"], 4.5)

    def test_scale_and_missing_validation(self):
        for bad in [
            make_row(imp="6"),
            make_row(imp="2.5"),
            make_row(imp="DK", imr=""),
            make_row(imp="", imr="UNKNOWN"),
            make_row(cur="NaN"),
        ]:
            self.assertRaises(ValueError, m.analyze_rows, [bad], mode="mock", target_role="student")

    def test_pii_and_mode_guards(self):
        for bad_id in ["user@tu.ac.kr", "010-1234-5678", "20231234"]:
            self.assertRaises(ValueError, m.analyze_rows, [make_row(rid=bad_id)], mode="mock", target_role="student")
        # real mode rejects synthetic=true and missing irb-ref
        self.assertRaises(ValueError, m.analyze_rows, [make_row(syn="true")], mode="real", target_role="student", irb_ref="IRB-001")
        self.assertRaises(ValueError, m.analyze_rows, [make_row(rid="S-001", syn="false")], mode="real", target_role="student", irb_ref=None)


if __name__ == "__main__":
    unittest.main()
