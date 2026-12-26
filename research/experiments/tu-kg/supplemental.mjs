import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import { resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { graph, catalog, inputHash, modules, rows, out, save, json, sha } from './graph.mjs';
import { makeCases, unknownKinds } from './cases.mjs';
import { createGenerator, genId, genRevision } from './generate.mjs';

const g = graph();
const allCases = makeCases();
const evalCases = allCases.filter(q => q.split === 'eval');
const existingEval = json(out('eval-results.json'));
const existingSettings = json(out('settings.json'));
const existingEvalById = new Map(existingEval.map(r => [r.id, r]));

// Verify we are not touching existing artifacts
const existingEvalHash = sha(readFileSync(out('eval-results.json')));
const existingGraphHash = sha(readFileSync(out('graph.json')));

const courses = new Map(g.nodes.filter(n => n.type === 'courseLabel').map((n, i) => [n.id, 'c' + (i + 1)]));
const compact = t => t.replace(/N-[a-f0-9]{14}/gu, id => courses.get(id));
const compactFacts = new Map(g.facts.map(f => {
  const slot = f.type === 'roadmapSlot' ? rows.get(f.id.split('-')[0]).find(r => r.courseRowId === f.id) : null;
  const module = slot?.moduleId ?? f.id;
  const m = modules.get(module);
  const text = f.type === 'creditTarget'
    ? m.moduleId + ' ' + m.module + ' TARGET ' + m.publishedCredits + ' SLOTS ' + m.roadmapRowCount
    : slot
      ? module + ' SLOT ' + slot.credits + ' ' + slot.options.map(o => courses.get(o.id)).join('|') + ' ' + slot.courseNameRaw
      : f.text;
  return [f.id, {
    ...f, text, embed: compact(f.text),
    module, credits: slot?.credits ?? m?.publishedCredits, count: m?.roadmapRowCount,
    options: slot?.options.map(o => o.id),
  }];
}));

const historyFor = (q, c) => ({
  id: c.history.id, type: 'history', module: c.input.module, key: c.input.key,
  records: c.history.records, sourceId: 'SYN-' + q.id,
  text: c.input.module + ' HISTORY ' + c.input.key + ' ' + c.history.records
    .map(r => courses.get(r.course) + (r.state === 'completed' ? '+' : '-')).join(' '),
  embed: c.input.module + ' ' + c.input.label + ' synthetic completion history 이수 이력 ' +
    c.history.records.map(r => r.label).join(' '),
});

const evalHistories = new Map(evalCases.map(q => [q.id, q.candidates.map(c => historyFor(q, c))]));

// Deterministic rule verifier (same specification as run.mjs, usable standalone with zero LLM call)
function verifyDirect(input, records, ignoreUnknown = false) {
  const module = records.find(f => f.type === 'creditTarget' && f.module === input.module);
  const history = records.find(f => f.type === 'history' && f.key === input.key && f.module === input.module);
  const slots = records.filter(f => f.type === 'roadmapSlot' && f.module === input.module);
  const complete = Boolean(module && history && slots.length === module.count && slots.every(s => s.options?.length));
  const observedCourses = new Set(history?.records.map(r => r.course) ?? []);
  const allSlotsObserved = complete && slots.every(s => s.options.some(o => observedCourses.has(o)));
  const done = new Set(history?.records.filter(r => r.state === 'completed').map(r => r.course));
  const earned = complete ? slots.reduce((n, r) => n + (r.options.some(o => done.has(o)) ? r.credits : 0), 0) : -1;
  const remaining = complete ? module.credits - earned : -1;
  const unknown = ignoreUnknown ? null : input.unknown;
  let status;
  if (!complete) {
    status = 'U';
  } else if (!allSlotsObserved) {
    // Partial history: if remaining is already <= 0, met; otherwise cannot conclude FAIL without observing omitted slots
    status = remaining <= 0 ? (unknown ? 'U' : 'P') : 'U';
  } else if (remaining > 0) {
    status = 'F';
  } else if (unknown) {
    status = 'U';
  } else {
    status = 'P';
  }
  const evidence = [module, history, ...slots].filter(Boolean).map(f => f.id);
  return {
    key: input.key, status, earned: (!complete || (!allSlotsObserved && remaining > 0)) ? -1 : earned,
    remaining: (!complete || (!allSlotsObserved && remaining > 0)) ? -1 : remaining,
    evidence, unknown,
    paths: slots.flatMap(s => s.options.filter(o => history?.records.some(r => r.course === o))
      .map(o => [input.module, s.id, o, history.id, s.sourceId])),
  };
}

// Same verify logic as original run.mjs for E/F on standard eval cases
function verifyOriginal(input, records, baseline, ignoreUnknown = false) {
  const module = records.find(f => f.type === 'creditTarget' && f.module === input.module);
  const history = records.find(f => f.type === 'history' && f.key === input.key && f.module === input.module);
  const slots = records.filter(f => f.type === 'roadmapSlot' && f.module === input.module);
  const complete = Boolean(module && history && slots.length === module.count && slots.every(s => s.options?.length));
  const done = new Set(history?.records.filter(r => r.state === 'completed').map(r => r.course));
  const earned = complete ? slots.reduce((n, r) => n + (r.options.some(o => done.has(o)) ? r.credits : 0), 0) : -1;
  const remaining = complete ? module.credits - earned : -1;
  const unknown = ignoreUnknown ? null : input.unknown;
  const status = complete && remaining > 0 ? 'F' : !complete || unknown ? 'U' : 'P';
  const evidence = [module, history, ...slots].filter(Boolean).map(f => f.id);
  const same = baseline && baseline.status === status && baseline.earned === earned && baseline.remaining === remaining &&
    baseline.unknown === unknown && !baseline.unsupported && evidence.every(id => baseline.evidence.includes(id));
  return {
    key: input.key, status, earned, remaining, evidence, unknown,
    action: same ? 'confirmed' : complete ? 'corrected' : 'insufficient-retrieved-evidence',
    paths: slots.flatMap(s => s.options.filter(o => history?.records.some(r => r.course === o))
      .map(o => [input.module, s.id, o, history.id, s.sourceId])),
  };
}

// Build 24 hard/edge-case synthetic queries separate from the 96 original eval queries
function makeEdgeCases() {
  const order = [...modules.values()].sort((a, b) => a.moduleId.localeCompare(b.moduleId, 'en'));
  const valid = m => rows.get(m.moduleId).length >= 2 && rows.get(m.moduleId).every(r => r.options.length > 0);
  const choiceModules = order.filter(m => valid(m) && rows.get(m.moduleId).some(r => r.choiceGroup));
  const nonChoice = order.filter(m => valid(m) && !rows.get(m.moduleId).some(r => r.choiceGroup));
  const cases = [];

  // Helper to build a candidate
  const buildCand = (id, key, m, records, unknown = null, focus = null, partialHistory = false) => {
    const slots = rows.get(m.moduleId);
    const historyId = id + '-' + key + '-history';
    const doneSet = new Set(records.filter(r => r.state === 'completed').map(r => r.course));
    const observedSet = new Set(records.map(r => r.course));
    const allObserved = slots.every(s => s.options.some(o => observedSet.has(o.id)));
    const knownEarned = slots.reduce((n, r) => n + (r.options.some(o => doneSet.has(o.id)) ? r.credits : 0), 0);
    const remaining = m.publishedCredits - knownEarned;
    const isPartialHold = partialHistory && !allObserved && remaining > 0;
    const status = isPartialHold ? 'U' : remaining > 0 ? 'F' : unknown ? 'U' : 'P';
    const evidence = [m.moduleId, historyId, ...slots.map(r => r.courseRowId)];
    return {
      input: { key, module: m.moduleId, label: m.module, historyId, unknown, focus },
      history: { id: historyId, version: 'synthetic-tu-kg-edge-v1', candidate: key, module: m.moduleId, records },
      gold: {
        key, status,
        earned: isPartialHold ? -1 : knownEarned,
        remaining: isPartialHold ? -1 : remaining,
        unknown, evidenceSets: [evidence],
        partialHistory: isPartialHold,
        note: partialHistory ? 'omitted-slot-record' : null,
      },
    };
  };

  // 1) Choice-group edge cases (6 queries = 3 pairs × 2 variants)
  // Uses real '중 1개' choice-group modules, tests alternative option selection & double-option completion (count once!)
  for (let i = 0; i < 3; i++) {
    const p = choiceModules[i % choiceModules.length];
    const q = choiceModules[(i + 1) % choiceModules.length];
    const family = 'edge-choice-' + String(i + 1).padStart(2, '0');
    for (let variant = 0; variant < 2; variant++) {
      const id = family + '-q' + (variant + 1);
      const candidates = [p, q].map((m, j) => {
        const slots = rows.get(m.moduleId);
        const cgSlot = slots.find(r => r.choiceGroup);
        const records = [];
        for (const r of slots) {
          if (r === cgSlot && variant === 0) {
            // Both options completed — credit must be counted ONCE, not twice!
            for (const o of r.options) records.push({ course: o.id, label: o.label, state: 'completed' });
          } else if (r === cgSlot && variant === 1) {
            // One option planned, alternative option completed -> slot is satisfied!
            r.options.forEach((o, oi) => records.push({ course: o.id, label: o.label, state: oi === j % r.options.length ? 'completed' : 'planned' }));
          } else {
            const o = r.options[0];
            records.push({ course: o.id, label: o.label, state: (j === 1 && variant === 1 && r === slots[slots.length - 1] && r !== cgSlot) ? 'planned' : 'completed' });
          }
        }
        return buildCand(id, 'PQ'[j], m, records, null, null, false);
      });
      cases.push({ id, family, split: 'edge', type: 'edge-choice', variant, candidates });
    }
  }

  // 2) Boundary cases (6 queries = 3 pairs × 2 variants): exact target vs smallest single-slot shortfall
  for (let i = 0; i < 3; i++) {
    const p = nonChoice[i * 2];
    const q = nonChoice[i * 2 + 1];
    const family = 'edge-boundary-' + String(i + 1).padStart(2, '0');
    for (let variant = 0; variant < 2; variant++) {
      const id = family + '-q' + (variant + 1);
      const candidates = [p, q].map((m, j) => {
        const slots = rows.get(m.moduleId);
        const minSlot = [...slots].sort((a, b) => a.credits - b.credits)[0];
        const dropMin = (variant === 0 && j === 1) || (variant === 1 && j === 0);
        const records = slots.map(r => ({
          course: r.options[0].id, label: r.options[0].label,
          state: (dropMin && r === minSlot) ? 'planned' : 'completed',
        }));
        return buildCand(id, 'PQ'[j], m, records, null, null, false);
      });
      cases.push({ id, family, split: 'edge', type: 'edge-boundary', variant, candidates });
    }
  }

  // 3) Partial history omission cases (6 queries = 3 pairs × 2 variants): one slot completely omitted from history
  for (let i = 0; i < 3; i++) {
    const p = nonChoice[20 + i * 2];
    const q = nonChoice[20 + i * 2 + 1];
    const family = 'edge-partial-' + String(i + 1).padStart(2, '0');
    for (let variant = 0; variant < 2; variant++) {
      const id = family + '-q' + (variant + 1);
      const candidates = [p, q].map((m, j) => {
        const slots = rows.get(m.moduleId);
        const omit = (j === variant);
        const omitSlot = omit ? slots[slots.length - 1] : null;
        const records = slots.filter(r => r !== omitSlot).map(r => ({
          course: r.options[0].id, label: r.options[0].label, state: 'completed',
        }));
        return buildCand(id, 'PQ'[j], m, records, null, null, omit);
      });
      cases.push({ id, family, split: 'edge', type: 'edge-partial', variant, candidates });
    }
  }

  // 4) Name-collision / shared course label cases (6 queries = 3 pairs × 2 variants)
  const labelToModules = new Map();
  for (const m of order.filter(valid)) {
    for (const r of rows.get(m.moduleId)) {
      for (const o of r.options) {
        if (!labelToModules.has(o.label)) labelToModules.set(o.label, []);
        if (!labelToModules.get(o.label).some(x => x.moduleId === m.moduleId)) {
          labelToModules.get(o.label).push(m);
        }
      }
    }
  }
  const sharedEntries = [...labelToModules.entries()]
    .filter(([, ms]) => ms.length >= 2)
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'ko'));
  // Prefer pairs from DIFFERENT departments with the same course name if available, otherwise same dept
  const collisionPairs = [];
  const usedPair = new Set();
  for (const [label, ms] of sharedEntries) {
    for (let a = 0; a < ms.length && collisionPairs.length < 3; a++) {
      for (let b = a + 1; b < ms.length && collisionPairs.length < 3; b++) {
        const key = ms[a].moduleId + ':' + ms[b].moduleId;
        if (usedPair.has(key)) continue;
        if (ms[a].departmentId !== ms[b].departmentId) {
          usedPair.add(key);
          collisionPairs.push({ label, pair: [ms[a], ms[b]] });
          break;
        }
      }
    }
    if (collisionPairs.length >= 3) break;
  }
  if (collisionPairs.length < 3) {
    for (const [label, ms] of sharedEntries) {
      const key = ms[0].moduleId + ':' + ms[1].moduleId;
      if (usedPair.has(key)) continue;
      usedPair.add(key);
      collisionPairs.push({ label, pair: [ms[0], ms[1]] });
      if (collisionPairs.length >= 3) break;
    }
  }
  for (let i = 0; i < 3; i++) {
    const { label, pair: [p, q] } = collisionPairs[i];
    const family = 'edge-collision-' + String(i + 1).padStart(2, '0');
    for (let variant = 0; variant < 2; variant++) {
      const id = family + '-q' + (variant + 1);
      const candidates = [p, q].map((m, j) => {
        const slots = rows.get(m.moduleId);
        const focusSlot = slots.find(r => r.options.some(o => o.label === label));
        const focusObj = focusSlot?.options.find(o => o.label === label) ?? null;
        const dropFocus = (j === variant);
        const records = slots.map(r => {
          const opt = r.options.find(o => o.label === label) ?? r.options[0];
          return { course: opt.id, label: opt.label, state: (dropFocus && r === focusSlot) ? 'planned' : 'completed' };
        });
        return buildCand(id, 'PQ'[j], m, records, null, focusObj, false);
      });
      cases.push({ id, family, split: 'edge', type: 'edge-collision', variant, candidates });
    }
  }
  return cases;
}

const edgeCases = makeEdgeCases();
const edgeHistories = new Map(edgeCases.map(q => [q.id, q.candidates.map(c => historyFor(q, c))]));

// Setup runtime
const runtime = resolve(process.env.TU_KG_RUNTIME ?? '.');
const { pipeline, env } = createRequire(resolve(runtime, 'package.json'))('@huggingface/transformers');
env.cacheDir = resolve(runtime, 'models');
const embedId = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';
const embedRevision = '2c4055b12046f11709e9df2c122e59ffbdc2f900';

const tEnvStart = performance.now();
const options = { device: 'cpu', session_options: { intraOpNumThreads: 6, interOpNumThreads: 1 } };
const embedding = await pipeline('feature-extraction', embedId, { ...options, dtype: 'q8', revision: embedRevision });
const generator = await createGenerator(runtime);
const { tokenCount } = generator;
const modelLoadMs = performance.now() - tEnvStart;

const facts = [...compactFacts.values()];
const cache = resolve(runtime, 'vectors-' + sha(JSON.stringify(facts.map(f => f.embed)) + embedRevision) + '.f32');
const embed = async inputs => (await embedding(inputs, { pooling: 'mean', normalize: true })).data;
let vectors;
let indexBuildMs = 0;
let indexFromCache = false;
const tIdx = performance.now();
if (existsSync(cache)) {
  const data = readFileSync(cache);
  vectors = new Float32Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
  indexFromCache = true;
} else {
  vectors = new Float32Array(facts.length * 384);
  for (let i = 0; i < facts.length; i += 24) vectors.set(await embed(facts.slice(i, i + 24).map(f => f.embed)), i * 384);
  writeFileSync(cache, Buffer.from(vectors.buffer));
}
indexBuildMs = performance.now() - tIdx;

// Map fact index by moduleId for scoped vector search
const factIdxByModule = new Map();
facts.forEach((f, idx) => {
  if (!f.module) return;
  if (!factIdxByModule.has(f.module)) factIdxByModule.set(f.module, []);
  factIdxByModule.get(f.module).push(idx);
});

const dot = (a, b, offset) => a.reduce((n, v, i) => n + v * b[offset + i], 0);
const lookup = new Map();
for (const e of g.edges) {
  if (!lookup.has(e.from)) lookup.set(e.from, []);
  lookup.get(e.from).push(e);
}

function interleave(lists) {
  const unique = new Map();
  for (let i = 0; i < Math.max(...lists.map(a => a.length)); i++)
    for (const a of lists) if (a[i] && !unique.has(a[i].id)) unique.set(a[i].id, a[i]);
  return [...unique.values()];
}

function graphRank(q, historiesMap) {
  const historiesByCourse = new Map();
  for (const h of historiesMap.get(q.id)) for (const r of h.records) {
    if (!historiesByCourse.has(r.course)) historiesByCourse.set(r.course, []);
    historiesByCourse.get(r.course).push(h);
  }
  return interleave(q.candidates.map(({ input }) => {
    const root = lookup.get(input.module);
    const target = root.find(e => e.relation === 'hasPublishedCreditTarget');
    const slots = root.filter(e => e.relation === 'listsSlot');
    const focus = s => lookup.get(s.to).some(e => e.to === input.focus?.id);
    slots.sort((a, b) => Number(focus(b)) - Number(focus(a)));
    const expanded = slots.flatMap(s => lookup.get(s.to)
      .filter(e => ['listsCourse', 'listsOption'].includes(e.relation))
      .flatMap(e => historiesByCourse.get(e.to) ?? [])
      .filter(h => h.key === input.key));
    return [compactFacts.get(target.evidenceId), ...expanded.slice(0, 1),
      ...slots.map(s => compactFacts.get(s.evidenceId))];
  }));
}

async function scopedVectorRank(q, historiesMap, hideUnknown = false) {
  const local = historiesMap.get(q.id);
  const descriptions = q.candidates.map(({ input: c }) =>
    [c.module, c.label, '모듈 요구 학점 교과목 이수 이력', c.focus?.label, hideUnknown ? null : c.unknown]
      .filter(Boolean).join(' '));
  const data = await embed([...descriptions, ...local.map(f => f.embed)]);
  const poolSizes = [];
  const ranked = interleave(descriptions.map((_, i) => {
    const cMod = q.candidates[i].input.module;
    const modIdxs = factIdxByModule.get(cMod) ?? [];
    const localMod = local.filter(h => h.module === cMod && h.key === q.candidates[i].input.key);
    poolSizes.push(modIdxs.length + localMod.length);
    const v = data.subarray(i * 384, (i + 1) * 384);
    const scored = modIdxs.map(j => ({ f: facts[j], value: dot(v, vectors, j * 384), j }));
    scored.push(...local.map((f, j) => ({ f, value: dot(v, data, (j + 2) * 384), j: j + facts.length }))
      .filter(x => x.f.module === cMod && x.f.key === q.candidates[i].input.key));
    return scored.sort((a, b) => b.value - a.value || a.j - b.j).slice(0, 48).map(x => x.f);
  }));
  return { ranked, poolSizes };
}

function packet(rank, top) {
  const chosen = [];
  let tokens = 0;
  for (const f of rank) {
    if (chosen.length === top) break;
    const delta = tokenCount((chosen.length + 1) + ' ' + f.text + '\n');
    if (tokens + delta > existingSettings.maxEvidenceTokens) break;
    chosen.push(f);
    tokens += delta;
  }
  return { chosen, tokens };
}

const system = 'Audit two synthetic module plans. TARGET is the required credits; SLOTS is the expected slot count. SLOT gives its credits then allowed course IDs (one is enough). HISTORY gives completed (+) and planned (-) courses. Count each slot once. Missing records mean unknown. PASS=meets scoped requirements; FAIL=known credit shortfall; HOLD=unverified. If TARGET or HISTORY or any required SLOT is missing, choose HOLD and report -1 for both numbers. When all facts are present, compare earned with TARGET. If earned is below TARGET, choose FAIL even for a nonzero policy. If earned meets TARGET and the policy number is nonzero, choose HOLD. Otherwise choose PASS. Always copy the policy number. Cite evidence line numbers for target, history and each relevant slot. Reply only with two lines in this format: P status earned remaining policy citation-list; Q status earned remaining policy citation-list. The initial P or Q is candidate ID. Use -1 for unknown numbers, 0 for no policy, comma-separated citations without brackets, or 0 for no citations.';

function prompt(q, records, hideUnknown = false) {
  const user = q.candidates.map(({ input: c }) => [
    c.key, c.module, c.label,
    hideUnknown ? 'unresolved policy 0' : 'unresolved policy ' + (c.unknown ? unknownKinds.indexOf(c.unknown) + 1 : 0),
    c.focus ? 'trace ' + courses.get(c.focus.id) + ' ' + c.focus.label : '',
  ].join(' ')).join('\n') +
    '\nCompare current P and alternative Q ' + (q.variant ? 'after a history change' : 'as given') + '.\n' +
    records.map((f, i) => (i + 1) + ' ' + f.text).join('\n');
  return [
    { role: 'system', content: system },
    { role: 'user', content: 'Example. P X unresolved policy 0. Q Y unresolved policy 1.\n1 X TARGET 3 SLOTS 1\n2 X SLOT 3 c2\n3 X HISTORY P c2+\n4 Y TARGET 2 SLOTS 1\n5 Y SLOT 2 c8\n6 Y HISTORY Q c8-' },
    { role: 'assistant', content: 'P PASS 3 0 0 1,2,3\nQ FAIL 0 2 1 4,5,6' },
    { role: 'user', content: user },
  ];
}

function parse(raw, records) {
  const byKey = new Map();
  for (const line of raw.trim().split(/\r?\n/u)) {
    const match = line.trim().match(/^([PQ]) (PASS|FAIL|HOLD) (-1|\d+) (-1|\d+) ([0-4]) (\d+(?:,\d+)*)$/u);
    if (!match || byKey.has(match[1])) continue;
    const [, key, status, earned, remaining, policy, citations] = match;
    const indices = citations.split(',').map(Number);
    const evidence = indices.filter(i => i > 0 && i <= records.length).map(i => records[i - 1].id);
    byKey.set(key, {
      key, status: { PASS: 'P', FAIL: 'F', HOLD: 'U' }[status],
      earned: Number(earned), remaining: Number(remaining),
      unknown: unknownKinds[Number(policy) - 1] ?? null, evidence,
      unsupported: indices.some(i => i > records.length),
    });
  }
  return ['P', 'Q'].map(key => byKey.get(key) ?? { key, status: 'ERROR', evidence: [], error: 'format' });
}

async function runLLM(q, chosen, hideUnknown = false) {
  const messages = prompt(q, chosen, hideUnknown);
  const encoded = generator.promptTokens(messages);
  const inputTokens = tokenCount(encoded);
  assert(inputTokens <= existingSettings.maxPromptTokens, { id: q.id, inputTokens });
  const beg = performance.now();
  let raw = '', error = null, scores;
  try {
    raw = await generator.generate(encoded, existingSettings.maxNew);
    scores = parse(raw, chosen);
  } catch (e) {
    error = String(e);
    scores = ['P', 'Q'].map(key => ({ key, status: 'ERROR', evidence: [], error: 'generation' }));
  }
  return { raw, error, scores, inputTokens, outputTokens: raw ? tokenCount(raw) : 0, generationMs: performance.now() - beg };
}

const top = existingSettings.top;

// 1) Supplemental baselines on original 96 eval queries:
//    R_graph (graph + rule direct, NO LLM)
//    E (module-scoped vector, rule off)
//    F (module-scoped vector + rule re-verification)
console.log('=== Part 1: Eval 96 queries (R_graph, E=scoped vector, F=scoped vector+rule) ===');
const evalSupplement = [];
for (const q of evalCases) {
  const tR = performance.now();
  const gRank = graphRank(q, evalHistories);
  const gPack = packet(gRank, top);
  const rMid = performance.now();
  const rAns = q.candidates.map(c => verifyOriginal(c.input, gPack.chosen, null, false));
  const rEnd = performance.now();

  const tS = performance.now();
  const { ranked: sRank, poolSizes } = await scopedVectorRank(q, evalHistories, false);
  const sRetrievalMs = performance.now() - tS;
  const sPack = packet(sRank, top);
  const gen = await runLLM(q, sPack.chosen, false);
  const tV = performance.now();
  const fAns = q.candidates.map((c, i) => verifyOriginal(c.input, sPack.chosen, gen.scores[i], false));
  const fVerMs = performance.now() - tV;

  // Cross-check R_graph evidence matches original D evidence
  const origD = existingEvalById.get(q.id).conditions.D;
  assert.deepEqual(gPack.chosen.map(f => f.id), origD.evidence, 'Graph evidence mismatch on ' + q.id);

  evalSupplement.push({
    id: q.id, family: q.family, type: q.type,
    conditions: {
      R: {
        evidence: gPack.chosen.map(f => f.id),
        inputTokens: 0, evidenceTokens: gPack.tokens, outputTokens: 0,
        retrievalMs: rMid - tR, generationMs: 0, verificationMs: rEnd - rMid,
        poolSizePerCandidate: q.candidates.map(c => (factIdxByModule.get(c.input.module)?.length ?? 0) + 1),
        answers: rAns,
      },
      E: {
        evidence: sPack.chosen.map(f => f.id),
        inputTokens: gen.inputTokens, evidenceTokens: sPack.tokens, outputTokens: gen.outputTokens,
        retrievalMs: sRetrievalMs, generationMs: gen.generationMs, verificationMs: 0,
        poolSizePerCandidate: poolSizes,
        raw: gen.raw, error: gen.error, answers: gen.scores,
      },
      F: {
        evidence: sPack.chosen.map(f => f.id),
        inputTokens: gen.inputTokens, evidenceTokens: sPack.tokens, outputTokens: gen.outputTokens,
        retrievalMs: sRetrievalMs, generationMs: gen.generationMs, verificationMs: fVerMs,
        poolSizePerCandidate: poolSizes,
        answers: fAns,
      },
    },
  });
  if (evalSupplement.length % 12 === 0 || evalSupplement.length === evalCases.length) {
    console.log('eval-supp', evalSupplement.length + '/' + evalCases.length, q.id);
  }
}

// 2) Edge-case synthetic suite (24 separate queries: choice, boundary, partial-history, collision)
console.log('=== Part 2: Edge-case 24 queries ===');
const edgeResults = [];
for (const q of edgeCases) {
  const tG = performance.now();
  const gRank = graphRank(q, edgeHistories);
  const gRetMs = performance.now() - tG;
  const gPack = packet(gRank, top);
  const gGen = await runLLM(q, gPack.chosen, false);
  const tGV = performance.now();
  const dAns = q.candidates.map(c => verifyDirect(c.input, gPack.chosen, false));
  const dVerMs = performance.now() - tGV;

  const tS = performance.now();
  const { ranked: sRank, poolSizes } = await scopedVectorRank(q, edgeHistories, false);
  const sRetMs = performance.now() - tS;
  const sPack = packet(sRank, top);
  const sGen = await runLLM(q, sPack.chosen, false);
  const tSV = performance.now();
  const fAns = q.candidates.map(c => verifyDirect(c.input, sPack.chosen, false));
  const fVerMs = performance.now() - tSV;

  edgeResults.push({
    id: q.id, family: q.family, type: q.type,
    conditions: {
      B: { evidence: gPack.chosen.map(f => f.id), inputTokens: gGen.inputTokens, evidenceTokens: gPack.tokens, outputTokens: gGen.outputTokens, retrievalMs: gRetMs, generationMs: gGen.generationMs, raw: gGen.raw, answers: gGen.scores },
      D: { evidence: gPack.chosen.map(f => f.id), inputTokens: gGen.inputTokens, evidenceTokens: gPack.tokens, outputTokens: gGen.outputTokens, retrievalMs: gRetMs, generationMs: gGen.generationMs, verificationMs: dVerMs, answers: dAns },
      R: { evidence: gPack.chosen.map(f => f.id), inputTokens: 0, evidenceTokens: gPack.tokens, outputTokens: 0, retrievalMs: gRetMs, generationMs: 0, verificationMs: dVerMs, answers: dAns },
      E: { evidence: sPack.chosen.map(f => f.id), inputTokens: sGen.inputTokens, evidenceTokens: sPack.tokens, outputTokens: sGen.outputTokens, retrievalMs: sRetMs, generationMs: sGen.generationMs, poolSizePerCandidate: poolSizes, raw: sGen.raw, answers: sGen.scores },
      F: { evidence: sPack.chosen.map(f => f.id), inputTokens: sGen.inputTokens, evidenceTokens: sPack.tokens, outputTokens: sGen.outputTokens, retrievalMs: sRetMs, generationMs: sGen.generationMs, verificationMs: fVerMs, poolSizePerCandidate: poolSizes, answers: fAns },
    },
  });
  console.log('edge', edgeResults.length + '/' + edgeCases.length, q.id);
}

// 3) Unknown-removed evaluation on the 24 'unknown' queries from eval
console.log('=== Part 3: Unknown-removed 24 queries ===');
const unknownCases = evalCases.filter(q => q.type === 'unknown');
const unknownRemovedResults = [];
for (const q of unknownCases) {
  const tG = performance.now();
  const gRank = graphRank(q, evalHistories);
  const gRetMs = performance.now() - tG;
  const gPack = packet(gRank, top);
  const gGen = await runLLM(q, gPack.chosen, true);
  const tGV = performance.now();
  const dAns = q.candidates.map((c, i) => verifyOriginal(c.input, gPack.chosen, gGen.scores[i], true));
  const dVerMs = performance.now() - tGV;

  unknownRemovedResults.push({
    id: q.id, family: q.family, type: 'unknown-removed',
    conditions: {
      B_noPolicy: { evidence: gPack.chosen.map(f => f.id), inputTokens: gGen.inputTokens, evidenceTokens: gPack.tokens, outputTokens: gGen.outputTokens, retrievalMs: gRetMs, generationMs: gGen.generationMs, raw: gGen.raw, answers: gGen.scores },
      D_noPolicy: { evidence: gPack.chosen.map(f => f.id), inputTokens: gGen.inputTokens, evidenceTokens: gPack.tokens, outputTokens: gGen.outputTokens, retrievalMs: gRetMs, generationMs: gGen.generationMs, verificationMs: dVerMs, answers: dAns },
      R_noPolicy: { evidence: gPack.chosen.map(f => f.id), inputTokens: 0, evidenceTokens: gPack.tokens, outputTokens: 0, retrievalMs: gRetMs, generationMs: 0, verificationMs: dVerMs, answers: dAns },
    },
  });
  console.log('unknown-removed', unknownRemovedResults.length + '/' + unknownCases.length, q.id);
}

await generator.dispose();

const environment = {
  platform: process.platform + ' ' + os.release(),
  arch: os.arch(),
  cpu: os.cpus()[0]?.model ?? 'unknown',
  logicalCores: os.cpus().length,
  totalMemoryGB: +(os.totalmem() / (1024 ** 3)).toFixed(1),
  nodeVersion: process.version,
  transformersVersion: json(resolve(runtime, 'node_modules/@huggingface/transformers/package.json')).version,
  embedId, embedRevision, embedDtype: 'q8',
  genId, genRevision, genDtype: 'q4',
  backend: generator.backend,
  decoding: { do_sample: false, maxNewTokens: existingSettings.maxNew, logitsConstraint: 'two-line grammar + token whitelist' },
  budgets: { topK: top, maxEvidenceTokens: existingSettings.maxEvidenceTokens, maxPromptTokens: existingSettings.maxPromptTokens },
  hashes: {
    curriculumJsonSha256: inputHash,
    sourceHtmlSha256: catalog.sourceHtmlSha256,
    originalEvalResultsSha256: existingEvalHash,
    originalGraphSha256: existingGraphHash,
  },
  timings: {
    modelLoadMs: +modelLoadMs.toFixed(1),
    vectorIndexBuildMs: +indexBuildMs.toFixed(1),
    vectorIndexFromCache: indexFromCache,
  },
};

save(out('supplemental-results.json'), {
  version: 'tu-kg-supplemental-v1',
  createdAt: new Date().toISOString(),
  environment,
  edgeScenarios: edgeCases.map(({ candidates, ...q }) => ({ ...q, candidates: candidates.map(c => ({ input: c.input, history: c.history })) })),
  edgeGold: edgeCases.map(q => ({ id: q.id, candidates: q.candidates.map(c => c.gold) })),
  evalSupplement,
  edgeResults,
  unknownRemovedResults,
});
console.log('Saved supplemental-results.json successfully.');
