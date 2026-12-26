import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { analyzeRows, parseCsv } from './analyze-needs-survey-2027.mjs';

const makeRow = (overrides = {}) => ({
  instrument_version: 'needs-1.0-proposal',
  collection_wave: '2027-01-mock',
  reference_period: '2026-2학기',
  submitted_at: '2027-01-05T10:00:00+09:00',
  respondent_id: 'MOCK-S-001',
  role: 'student',
  item_id: 'R01',
  importance: '5',
  current: '2',
  importance_missing_reason: '',
  current_missing_reason: '',
  p01_selected: 'true',
  synthetic: 'true',
  ...overrides,
});

// 1) Mock fixture end-to-end & strict role separation
const csvPath = resolve('research/experiments/needs-survey-20270107/mock-survey-responses.csv');
const rows = parseCsv(readFileSync(csvPath, 'utf8'));
const st = analyzeRows(rows, { mode: 'mock', targetRole: 'student' });
const fa = analyzeRows(rows, { mode: 'mock', targetRole: 'faculty' });
assert.equal(st.unique_respondents, 4);
assert.equal(fa.unique_respondents, 3);
assert.equal(st.empirical_result, false);
const r03 = st.items.find(i => i.item_id === 'R03');
assert.equal(r03.n_paired, 2);
assert.equal(r03.excluded_missing_pairs, 2);
assert.equal(st.items.find(i => i.item_id === 'R10').cross_role_comparison, 'prohibited');
assert.equal(st.items.find(i => i.item_id === 'R12').cross_role_comparison, 'prohibited');
assert.equal(st.items.find(i => i.item_id === 'R10').paired_t, null);

// 2) Duplicate reject & latest-by-timestamp
const dupRows = [
  makeRow({ respondent_id: 'MOCK-S-001', importance: '3', current: '2', submitted_at: '2027-01-05T10:00:00+09:00' }),
  makeRow({ respondent_id: 'MOCK-S-001', importance: '5', current: '1', submitted_at: '2027-01-05T11:00:00+09:00' }),
  makeRow({ respondent_id: 'MOCK-S-002', importance: '4', current: '2', submitted_at: '2027-01-05T10:05:00+09:00' }),
];
assert.throws(() => analyzeRows(dupRows, { mode: 'mock', targetRole: 'student', dedupPolicy: 'reject' }));
const deduped = analyzeRows(dupRows, { mode: 'mock', targetRole: 'student', dedupPolicy: 'latest-by-timestamp' });
assert.equal(deduped.duplicates_dropped, 1);
assert.equal(deduped.items[0].mean_importance_paired, 4.5);

// 3) Scale & missing validation
for (const bad of [
  makeRow({ importance: '6' }),
  makeRow({ importance: '2.5' }),
  makeRow({ importance: 'DK', importance_missing_reason: '' }),
  makeRow({ importance: '', importance_missing_reason: 'UNKNOWN' }),
  makeRow({ current: 'NaN' }),
]) {
  assert.throws(() => analyzeRows([bad], { mode: 'mock', targetRole: 'student' }));
}

// 4) PII & mode guards
for (const badId of ['user@tu.ac.kr', '010-1234-5678', '20231234']) {
  assert.throws(() => analyzeRows([makeRow({ respondent_id: badId })], { mode: 'mock', targetRole: 'student' }));
}
assert.throws(() => analyzeRows([makeRow({ synthetic: 'true' })], { mode: 'real', targetRole: 'student', irbRef: 'IRB-001' }));
assert.throws(() => analyzeRows([makeRow({ respondent_id: 'S-001', synthetic: 'false' })], { mode: 'real', targetRole: 'student', irbRef: null }));

console.log('ALL 4 TEST GROUPS PASSED (mock separation, dedup, scale/missing, PII/mode guards)');
