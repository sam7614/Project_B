import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  parseCsv,
  runPipeline,
  studentTTwoTailedP,
  studentTCrit95,
  wilcoxonSignedRank,
} from './needs-survey-pipeline.mjs';

function makeWideFixture(role, rowsSpec, extraHeaders = []) {
  const itemIds = Object.keys(rowsSpec[0].items);
  const headers = [
    'respondent_id', 'role', 'data_mode', 'instrument_version', 'reference_period', 'collection_wave',
    'consent', 'eligible', 'B01', 'B02', ...itemIds.flatMap((id) => [`${id}_I`, `${id}_C`]), 'P01', ...extraHeaders,
  ];
  const prefix = role === 'faculty' ? 'SYN-F-' : 'SYN-S-';
  const records = rowsSpec.map((r, idx) => {
    const obj = {
      __rowNum: idx + 2,
      respondent_id: r.id ?? `${prefix}${String(idx + 1).padStart(3, '0')}`,
      role: r.role ?? role,
      data_mode: r.data_mode ?? 'mock-fixture',
      instrument_version: 'needs-1.0-proposal',
      reference_period: '2026-2',
      collection_wave: 'mock-test',
      consent: r.consent ?? 'Y',
      eligible: r.eligible ?? 'Y',
      B01: r.B01 ?? 'grpA',
      B02: r.B02 ?? 'ICT',
      P01: r.P01 ?? '',
    };
    for (const [id, [iVal, cVal]] of Object.entries(r.items)) {
      obj[`${id}_I`] = String(iVal);
      obj[`${id}_C`] = String(cVal);
    }
    return obj;
  });
  return { headers, records };
}

test('Published Borich worked example (MWDS = 3.52) and exact Student-t / CI math', () => {
  const pairs = [[4, 3], [5, 4], [5, 4], [3, 4], [5, 3]];
  const { headers, records } = makeWideFixture(
    'faculty',
    pairs.map(([i, c]) => ({ items: { R01: [i, c] } }))
  );
  const res = runPipeline({ headers, records, expectedRole: 'faculty' });
  const r01 = res.education_paired_items[0];
  assert.equal(r01.borich_mwds, 3.52);
  assert.equal(r01.lf_boundary, true);
  assert.equal(res.meta.real_participants, 0);
  // Check exact t quantile for df=4 (~2.7764) and p-value for t=2.7764 (~0.05)
  const tc = studentTCrit95(4);
  assert.ok(Math.abs(tc - 2.776445) < 1e-4);
  assert.ok(Math.abs(studentTTwoTailedP(tc, 4) - 0.05) < 1e-5);
});

test('Independent arithmetic: paired t = sqrt(15), Borich = 11.25, LF quadrants, zero-variance handling', () => {
  const rows = [
    { items: { R01: [5, 1], R02: [3, 2], R03: [2, 3] } },
    { items: { R01: [5, 2], R02: [3, 2], R03: [2, 3] } },
    { items: { R01: [4, 2], R02: [3, 2], R03: [2, 3] } },
    { items: { R01: [4, 3], R02: [3, 2], R03: [2, 3] } },
  ];
  const { headers, records } = makeWideFixture('faculty', rows);
  const res = runPipeline({ headers, records, expectedRole: 'faculty' });
  const [r1, r2, r3] = res.education_paired_items;
  assert.equal(r1.borich_mwds, 11.25);
  assert.ok(Math.abs(r1.paired_t - Math.sqrt(15)) < 1e-4);
  assert.equal(r1.lf_quadrant, 'HH');
  assert.equal(r1.candidate_overlap, true);
  assert.equal(r2.paired_t, null);
  assert.equal(r2.status_note, 'zero_difference_variance');
  assert.equal(r2.lf_quadrant, 'LH');
  assert.equal(r3.lf_quadrant, 'LL');
});

test('Within-respondent pairing excludes unpaired DK/NE/RF/blank without imputation', () => {
  const rows = [
    { items: { R01: [5, 'DK'], R02: [4, 2] } },
    { items: { R01: ['NE', 2], R02: [5, 2] } },
    { items: { R01: [4, 2], R02: ['RF', ''] } },
    { items: { R01: [5, 3], R02: [4, 1] } },
  ];
  const { headers, records } = makeWideFixture('student', rows);
  const res = runPipeline({ headers, records, expectedRole: 'student' });
  const r1 = res.education_paired_items[0];
  const r2 = res.education_paired_items[1];
  assert.equal(r1.n_complete_pairs, 2);
  assert.equal(r1.excluded_missing_pairs, 2);
  assert.equal(r1.missing_c_reasons.DK, 1);
  assert.equal(r1.missing_i_reasons.NE, 1);
  assert.equal(r2.n_complete_pairs, 3);
  assert.equal(r2.missing_both, 1);
  assert.equal(r2.missing_i_reasons.RF, 1);
  assert.equal(r2.missing_c_reasons.BLANK, 1);
});

test('Forbidden PII columns, duplicate IDs, mixed roles, invalid scores, and unflagged empirical data are rejected', () => {
  // PII rejection
  const pii = makeWideFixture('faculty', [{ items: { R01: [5, 2] } }, { items: { R01: [4, 2] } }], ['email']);
  assert.throws(() => runPipeline(pii), /Forbidden PII column/);

  // Duplicate ID rejection
  const dup = makeWideFixture('faculty', [
    { id: 'SYN-F-001', items: { R01: [5, 2] } },
    { id: 'SYN-F-001', items: { R01: [4, 2] } },
  ]);
  assert.throws(() => runPipeline(dup), /Duplicate respondent_id/);

  // Mixed role rejection
  const mix = makeWideFixture('faculty', [
    { role: 'faculty', items: { R01: [5, 2] } },
    { role: 'student', id: 'SYN-S-002', items: { R01: [4, 2] } },
  ]);
  assert.throws(() => runPipeline(mix), /exactly one role/);

  // Out-of-range score rejection
  const badScore = makeWideFixture('faculty', [
    { items: { R01: [6, 2] } },
    { items: { R01: [4, 2] } },
  ]);
  assert.throws(() => runPipeline(badScore), /Invalid score/);

  // Empirical guard without --allow-empirical
  const emp = makeWideFixture('faculty', [
    { id: 'RES-F-001', data_mode: 'empirical', items: { R01: [5, 2] } },
    { id: 'RES-F-002', data_mode: 'empirical', items: { R01: [4, 2] } },
  ]);
  assert.throws(() => runPipeline(emp), /--allow-empirical/);
});

test('Non-consent, ineligible, and all-missing respondents are excluded and logged in QC', () => {
  const rows = [
    { consent: 'N', items: { R01: [5, 1] } },
    { eligible: 'N', items: { R01: [5, 1] } },
    { items: { R01: ['DK', 'NE'] } },
    { items: { R01: [5, 2] } },
    { items: { R01: [4, 2] } },
  ];
  const { headers, records } = makeWideFixture('faculty', rows);
  const res = runPipeline({ headers, records, expectedRole: 'faculty' });
  assert.equal(res.qc.excluded_non_consent, 1);
  assert.equal(res.qc.excluded_ineligible, 1);
  assert.equal(res.qc.excluded_all_core_missing, 1);
  assert.equal(res.qc.included_respondents, 2);
});

test('Wilcoxon signed-rank sensitivity handles ties and zero differences', () => {
  const w = wilcoxonSignedRank([2, 2, 1, 0, 3, 2, 1, 2, 3, 1]);
  assert.equal(w.n_nonzero, 9);
  assert.equal(w.w_stat, 0);
  assert.ok(w.p_two_tailed < 0.01);
});

test('End-to-end mock dry-run fixtures (faculty & student) execute cleanly with separated boundaries', () => {
  const prepDir = path.resolve('research/needs-survey-prep');
  for (const [file, role] of [['mock-faculty-wide.csv', 'faculty'], ['mock-student-wide.csv', 'student']]) {
    const raw = fs.readFileSync(path.join(prepDir, file), 'utf8');
    const { headers, records } = parseCsv(raw);
    const res = runPipeline({ headers, records, expectedRole: role });
    assert.equal(res.meta.real_participants, 0);
    assert.equal(res.meta.data_mode, 'mock-fixture');
    assert.equal(res.education_paired_items.length, 12);
    assert.equal(res.engineering_requirement_bridge.length, 8);
    assert.ok(res.engineering_requirement_bridge.every((b) => b.evidentiary_boundary === 'demand_prioritization_only_not_system_performance_verification'));
    assert.deepEqual(res.meta.do_not_directly_compare_across_roles, ['R10', 'R12']);
  }
});
