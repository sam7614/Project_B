import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const REQUIRED_HEADERS = [
  'instrument_version',
  'collection_wave',
  'reference_period',
  'respondent_id',
  'role',
  'item_id',
  'importance',
  'current',
  'importance_missing_reason',
  'current_missing_reason',
  'synthetic',
];
const VALID_ROLES = new Set(['student', 'faculty']);
const VALID_ITEMS = new Set(Array.from({ length: 12 }, (_, i) => 'R' + String(i + 1).padStart(2, '0')));
const VALID_MISSING = new Set(['DK', 'NE', 'RF', 'NA', '']);
const CROSS_ROLE_PROHIBITED = new Set(['R10', 'R12']);

const EMAIL_RE = /@/;
const PHONE_RE = /01[016789]-?\d{3,4}-?\d{4}/;
const STUDENT_ID_RE = /^\d{7,10}$/;

export function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/).filter(l => l.trim().length > 0);
  if (lines.length === 0) return [];
  const headers = lines[0].split(',').map(h => h.trim());
  return lines.slice(1).map(line => {
    const vals = line.split(',');
    const row = {};
    headers.forEach((h, i) => { row[h] = (vals[i] ?? '').trim(); });
    return row;
  });
}

function checkDeidentifiedId(rid, rowNum) {
  if (!rid) throw new Error(`Row ${rowNum}: empty respondent_id`);
  if (EMAIL_RE.test(rid) || PHONE_RE.test(rid) || STUDENT_ID_RE.test(rid)) {
    throw new Error(`Row ${rowNum}: potential PII detected in respondent_id '${rid}'`);
  }
}

function parseScore(raw, reason, field, rowNum) {
  const v = (raw ?? '').trim();
  const rs = (reason ?? '').trim().toUpperCase();
  if (!VALID_MISSING.has(rs)) throw new Error(`Row ${rowNum}: invalid ${field}_missing_reason '${rs}'`);
  if (v === '') return [null, rs || 'NA'];
  if (['DK', 'NE', 'RF', 'NA'].includes(v.toUpperCase())) {
    throw new Error(`Row ${rowNum}: put missing code '${v}' in ${field}_missing_reason, not ${field}`);
  }
  const num = Number(v);
  if (!Number.isFinite(num) || !Number.isInteger(num) || num < 1 || num > 5) {
    throw new Error(`Row ${rowNum}: ${field} must be integer 1..5, got '${v}'`);
  }
  return [num, ''];
}

const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
const stdev = xs => {
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
};
const round4 = x => (x === null || x === undefined) ? null : Number(x.toFixed(4));

export function analyzeRows(rows, { mode = 'mock', targetRole, dedupPolicy = 'reject', irbRef = null } = {}) {
  assert(mode === 'mock' || mode === 'real', "mode must be 'mock' or 'real'");
  assert(VALID_ROLES.has(targetRole), 'role must be student or faculty');
  if (mode === 'real' && !(irbRef && irbRef.trim())) {
    throw new Error('--irb-ref is required when --mode real');
  }
  assert(dedupPolicy === 'reject' || dedupPolicy === 'latest-by-timestamp', 'invalid dedupPolicy');
  if (!rows.length) throw new Error('Empty input CSV');
  for (const h of REQUIRED_HEADERS) {
    if (!(h in rows[0])) throw new Error(`Missing required CSV header: ${h}`);
  }

  const deduped = new Map();
  const duplicateLog = [];
  let otherRoleRows = 0;
  const seenVersions = new Set();
  const seenWaves = new Set();
  const seenPeriods = new Set();

  rows.forEach((r, idx0) => {
    const rowNum = idx0 + 2;
    const synRaw = (r.synthetic ?? '').toLowerCase();
    if (synRaw !== 'true' && synRaw !== 'false') throw new Error(`Row ${rowNum}: synthetic must be true/false`);
    const isSyn = synRaw === 'true';
    if (mode === 'mock' && !isSyn) throw new Error(`Row ${rowNum}: --mode mock accepts synthetic=true only`);
    if (mode === 'real' && isSyn) throw new Error(`Row ${rowNum}: --mode real rejects synthetic=true rows`);

    const role = (r.role ?? '').trim();
    if (!VALID_ROLES.has(role)) throw new Error(`Row ${rowNum}: unknown role '${role}'`);
    if (role !== targetRole) { otherRoleRows++; return; }

    const rid = (r.respondent_id ?? '').trim();
    checkDeidentifiedId(rid, rowNum);
    if (mode === 'mock' && !rid.startsWith('MOCK-')) throw new Error(`Row ${rowNum}: mock respondent_id must start with 'MOCK-'`);
    if (mode === 'real' && (rid.startsWith('MOCK-') || rid.startsWith('SYN-'))) {
      throw new Error(`Row ${rowNum}: real mode rejects mock/synthetic ID '${rid}'`);
    }

    const itemId = (r.item_id ?? '').trim().toUpperCase();
    if (!VALID_ITEMS.has(itemId)) throw new Error(`Row ${rowNum}: invalid item_id '${itemId}'`);

    const wave = (r.collection_wave ?? '').trim();
    const ver = (r.instrument_version ?? '').trim();
    const period = (r.reference_period ?? '').trim();
    if (!wave || !ver || !period) throw new Error(`Row ${rowNum}: empty instrument_version/collection_wave/reference_period`);

    const [imp, impReason] = parseScore(r.importance, r.importance_missing_reason, 'importance', rowNum);
    const [cur, curReason] = parseScore(r.current, r.current_missing_reason, 'current', rowNum);
    const p01Raw = (r.p01_selected ?? '').trim().toLowerCase();
    if (!['', 'true', 'false'].includes(p01Raw)) throw new Error(`Row ${rowNum}: p01_selected must be true/false/empty`);
    const p01 = p01Raw === 'true' ? true : p01Raw === 'false' ? false : null;

    seenVersions.add(ver);
    seenWaves.add(wave);
    seenPeriods.add(period);

    const key = [rid, role, itemId, wave].join('|');
    const rec = {
      respondent_id: rid, role, item_id: itemId,
      importance: imp, current: cur,
      importance_missing_reason: impReason, current_missing_reason: curReason,
      p01_selected: p01, submitted_at: (r.submitted_at ?? '').trim(),
    };
    if (deduped.has(key)) {
      if (dedupPolicy === 'reject') throw new Error(`Row ${rowNum}: duplicate key ${key}`);
      const prev = deduped.get(key);
      if (!prev.ts || !rec.submitted_at) throw new Error(`Row ${rowNum}: latest-by-timestamp requires submitted_at`);
      if (rec.submitted_at >= prev.ts) {
        duplicateLog.push({ key, dropped_row: prev.rowNum, kept_row: rowNum, policy: dedupPolicy });
        deduped.set(key, { ts: rec.submitted_at, rowNum, rec });
      } else {
        duplicateLog.push({ key, dropped_row: rowNum, kept_row: prev.rowNum, policy: dedupPolicy });
      }
    } else {
      deduped.set(key, { ts: rec.submitted_at, rowNum, rec });
    }
  });

  if (deduped.size === 0) throw new Error(`No rows found for role='${targetRole}'`);

  const byItem = new Map();
  const uniqueRespondents = new Set();
  const missingTotals = {};
  for (const { rec } of deduped.values()) {
    if (!byItem.has(rec.item_id)) byItem.set(rec.item_id, []);
    byItem.get(rec.item_id).push(rec);
    uniqueRespondents.add(rec.respondent_id);
    if (rec.importance === null) {
      const k = 'I:' + rec.importance_missing_reason;
      missingTotals[k] = (missingTotals[k] ?? 0) + 1;
    }
    if (rec.current === null) {
      const k = 'C:' + rec.current_missing_reason;
      missingTotals[k] = (missingTotals[k] ?? 0) + 1;
    }
  }

  const items = [];
  const missingByItem = [];
  for (const itemId of [...byItem.keys()].sort()) {
    const recs = byItem.get(itemId);
    const pairs = recs.filter(x => x.importance !== null && x.current !== null).map(x => [x.importance, x.current]);
    const nImp = recs.filter(x => x.importance !== null).length;
    const nCur = recs.filter(x => x.current !== null).length;
    const nPaired = pairs.length;
    const excluded = recs.length - nPaired;

    const countMiss = (field, code) => recs.filter(x => x[field] === null && x[field + '_missing_reason'] === code).length;
    const p01Yes = recs.filter(x => x.p01_selected === true).length;
    const p01Resp = recs.filter(x => x.p01_selected !== null).length;

    let mImp = null, mCur = null, mGap = null, sdGap = null, borich = null, pairedT = null, tStatus = 'no-complete-pairs';
    if (nPaired >= 2) {
      mImp = mean(pairs.map(p => p[0]));
      mCur = mean(pairs.map(p => p[1]));
      const diffs = pairs.map(p => p[0] - p[1]);
      mGap = mean(diffs);
      sdGap = stdev(diffs);
      borich = mImp * mGap;
      if (sdGap > 0) {
        pairedT = mGap / (sdGap / Math.sqrt(nPaired));
        tStatus = 'computed';
      } else {
        tStatus = 'zero-variance-no-finite-t';
      }
    } else if (nPaired === 1) {
      [mImp, mCur] = pairs[0];
      mGap = mImp - mCur;
      borich = mImp * mGap;
      tStatus = 'insufficient-pairs-n<2';
    }

    items.push({
      item_id: itemId,
      fr_id: 'FR-' + itemId.slice(1),
      role: targetRole,
      cross_role_comparison: CROSS_ROLE_PROHIBITED.has(itemId) ? 'prohibited' : 'conceptual-alignment-only',
      total_rows: recs.length,
      n_paired: nPaired,
      excluded_missing_pairs: excluded,
      n_importance_numeric: nImp,
      n_current_numeric: nCur,
      mean_importance_paired: round4(mImp),
      mean_current_paired: round4(mCur),
      mean_gap_paired: round4(mGap),
      sd_diff_paired: round4(sdGap),
      paired_t: round4(pairedT),
      df: nPaired >= 2 ? nPaired - 1 : null,
      p_value: null,
      t_status: tStatus,
      borich_mwds: round4(borich),
      p01_selected_count: p01Yes,
      p01_responded_count: p01Resp,
    });
    missingByItem.push({
      item_id: itemId,
      total_rows: recs.length,
      n_paired: nPaired,
      I_DK: countMiss('importance', 'DK'), I_NE: countMiss('importance', 'NE'),
      I_RF: countMiss('importance', 'RF'), I_NA: countMiss('importance', 'NA'),
      C_DK: countMiss('current', 'DK'), C_NE: countMiss('current', 'NE'),
      C_RF: countMiss('current', 'RF'), C_NA: countMiss('current', 'NA'),
    });
  }

  const validLf = items.filter(i => i.mean_importance_paired !== null && i.mean_gap_paired !== null);
  let xCut = null, yCut = null, hhCount = 0, borichCutoff = null;
  if (validLf.length) {
    xCut = mean(validLf.map(i => i.mean_importance_paired));
    yCut = mean(validLf.map(i => i.mean_gap_paired));
    for (const i of items) {
      if (i.mean_importance_paired === null) {
        i.lf_quadrant = null; i.lf_boundary = null; i.borich_rank = null; i.candidate_overlap = false; continue;
      }
      i.lf_quadrant = (i.mean_importance_paired > xCut ? 'H' : 'L') + (i.mean_gap_paired > yCut ? 'H' : 'L');
      i.lf_boundary = Math.abs(i.mean_importance_paired - xCut) < 1e-10 || Math.abs(i.mean_gap_paired - yCut) < 1e-10;
      i.borich_rank = 1 + validLf.filter(j => j.borich_mwds > i.borich_mwds).length;
    }
    hhCount = validLf.filter(i => i.lf_quadrant === 'HH' && !i.lf_boundary).length;
    borichCutoff = hhCount ? [...validLf.map(i => i.borich_mwds)].sort((a, b) => b - a)[hhCount - 1] : null;
    for (const i of items) {
      i.candidate_overlap = Boolean(hhCount && i.lf_quadrant === 'HH' && !i.lf_boundary && i.borich_mwds >= borichCutoff);
    }
  }

  return {
    schema_version: 'needs-2027-01-v1',
    mode,
    empirical_result: mode === 'real',
    irb_ref: mode === 'real' ? irbRef : 'not-applicable-mock',
    role: targetRole,
    unique_respondents: uniqueRespondents.size,
    total_role_rows: deduped.size,
    other_role_rows_skipped: otherRoleRows,
    duplicates_dropped: duplicateLog.length,
    duplicate_log: duplicateLog,
    instrument_versions: [...seenVersions].sort(),
    collection_waves: [...seenWaves].sort(),
    reference_periods: [...seenPeriods].sort(),
    missing_reason_totals: Object.fromEntries(Object.entries(missingTotals).sort()),
    lf_thresholds: { mean_importance: round4(xCut), mean_gap: round4(yCut) },
    hh_count: hhCount,
    borich_overlap_cutoff: borichCutoff,
    p_value_note: 'not computed in stdlib script; confirm inferential p/CI/effect-size/multiplicity separately',
    separation_note: 'needs prioritization only; do NOT mix with KG/RAG/rule performance metrics',
    items,
    missing_by_item: missingByItem,
  };
}

function toCsv(objs) {
  if (!objs.length) return '';
  const keys = Object.keys(objs[0]);
  return [keys.join(','), ...objs.map(o => keys.map(k => o[k] ?? '').join(','))].join('\n') + '\n';
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const csvPath = args[0];
  const opt = (flag, fallback = null) => {
    const idx = args.indexOf(flag);
    return idx >= 0 ? args[idx + 1] : fallback;
  };
  const mode = opt('--mode', 'mock');
  const targetRole = opt('--role');
  const dedupPolicy = opt('--dedup-policy', 'reject');
  const irbRef = opt('--irb-ref', null);
  const outDir = opt('--out');
  assert(csvPath && targetRole && outDir, 'Usage: node analyze-needs-survey-2027.mjs <csv> --mode mock|real --role student|faculty --out <dir>');

  const buf = readFileSync(csvPath);
  const rows = parseCsv(buf.toString('utf8'));
  const result = analyzeRows(rows, { mode, targetRole, dedupPolicy, irbRef });
  result.source_file = csvPath;
  result.source_sha256 = createHash('sha256').update(buf).digest('hex');

  mkdirSync(outDir, { recursive: true });
  writeFileSync(resolve(outDir, 'summary.json'), JSON.stringify(result, null, 2) + '\n', 'utf8');
  writeFileSync(resolve(outDir, 'data_quality_report.json'), JSON.stringify({
    mode: result.mode,
    role: result.role,
    source_sha256: result.source_sha256,
    unique_respondents: result.unique_respondents,
    total_role_rows: result.total_role_rows,
    other_role_rows_skipped: result.other_role_rows_skipped,
    duplicates_dropped: result.duplicates_dropped,
    duplicate_log: result.duplicate_log,
    missing_reason_totals: result.missing_reason_totals,
  }, null, 2) + '\n', 'utf8');
  writeFileSync(resolve(outDir, 'items_paired.csv'), '\uFEFF' + toCsv(result.items), 'utf8');
  writeFileSync(resolve(outDir, 'missing_reasons.csv'), '\uFEFF' + toCsv(result.missing_by_item), 'utf8');
  console.log(JSON.stringify({
    mode: result.mode,
    empirical_result: result.empirical_result,
    role: result.role,
    unique_respondents: result.unique_respondents,
    items: result.items.length,
    missing_reason_totals: result.missing_reason_totals,
    out: outDir,
  }));
}
