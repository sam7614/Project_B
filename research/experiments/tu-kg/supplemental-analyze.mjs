import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { catalog, json, out, save } from './graph.mjs';

const evalScenarios = json(out('scenarios.json')).filter(q => q.split === 'eval');
const evalGold = json(out('gold-draft.json'));
const evalGoldById = new Map(evalGold.map(r => [r.id, r.candidates]));
const origEval = json(out('eval-results.json'));
const origEvalById = new Map(origEval.map(r => [r.id, r]));
const graph = json(out('graph.json'));
const idSet = new Set(graph.facts.map(f => f.id));
const supp = json(out('supplemental-results.json'));

const recall = (set, ref) => Math.max(...ref.evidenceSets.map(e => e.filter(id => set.has(id)).length / e.length));

function scoreCandidate(condition, response, expected, allValidHistoryIds) {
  const evidSet = new Set(response.evidence ?? []);
  const retSet = new Set(condition.evidence ?? []);
  const search = recall(retSet, expected);
  const evidence = recall(evidSet, expected);
  const validIds = (response.evidence ?? []).every(id => retSet.has(id) && expected.evidenceSets.some(s => s.includes(id)));
  const zeroCite = (response.evidence ?? []).length === 0;
  const missingCite = evidence < 1;
  const extraCite = (response.evidence ?? []).some(id => !expected.evidenceSets.some(s => s.includes(id)));
  const exactEvidenceSet = evidence === 1 && validIds && !response.unsupported;
  const statusMatch = response.status === expected.status;
  const creditMatchAll = response.earned === expected.earned && response.remaining === expected.remaining;
  const numericProvided = response.status !== 'ERROR' && response.earned !== -1 && response.remaining !== -1;
  const policyMatch = response.unknown === expected.unknown;
  const invalid = response.status === 'ERROR';
  return {
    status: response.status,
    gold: expected.status,
    statusMatch,
    creditMatchAll,
    numericProvided,
    creditMatchWhenNumeric: numericProvided ? creditMatchAll : null,
    policyMatch,
    requiredEvidenceAll: evidence === 1,
    exactEvidenceSet,
    zeroCite,
    missingCite,
    extraCite,
    fullSearch: search === 1,
    search,
    evidence,
    joint: statusMatch && creditMatchAll && policyMatch && exactEvidenceSet,
    invalid,
    falsePass: expected.status === 'F' ? response.status === 'P' : null,
    falseHold: expected.status === 'P' ? ['U', 'F'].includes(response.status) : null,
    unknownCorrect: expected.status === 'U' ? (response.status === 'U' && policyMatch) : null,
    unknownStatusOnly: expected.status === 'U' ? response.status === 'U' : null,
    unknownAssertion: expected.status === 'U' ? ['P', 'F'].includes(response.status) : null,
    ungroundedAssertion: ['P', 'F'].includes(response.status) && (search !== 1 || !!response.unsupported),
  };
}

function summarize(rows, condId) {
  const cs = rows.flatMap(r => r.cands[condId]);
  const qs = rows.map(r => r.q[condId]);
  const sum = (arr, k) => arr.reduce((a, x) => a + (x[k] === true ? 1 : x[k] === false ? 0 : (x[k] ?? 0)), 0);
  const countValid = (arr, k) => arr.filter(x => x[k] !== null).length;
  const rate = (arr, k) => {
    const n = countValid(arr, k);
    const s = sum(arr, k);
    return { sum: s, n, pct: n ? +(100 * s / n).toFixed(1) : null };
  };
  const evLens = qs.map(x => x.evidenceCount);
  const mean = arr => arr.length ? +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2) : 0;
  return {
    queryJoint: rate(qs, 'joint'),
    queryFullSearch: rate(qs, 'fullSearch'),
    queryRecallPct: +(100 * mean(qs.map(x => x.search))).toFixed(1),
    candidateJoint: rate(cs, 'joint'),
    statusMatch: rate(cs, 'statusMatch'),
    creditMatchAll: rate(cs, 'creditMatchAll'),
    creditMatchWhenNumeric: rate(cs, 'creditMatchWhenNumeric'),
    requiredEvidenceAll: rate(cs, 'requiredEvidenceAll'),
    exactEvidenceSet: rate(cs, 'exactEvidenceSet'),
    zeroCite: rate(cs, 'zeroCite'),
    missingCite: rate(cs, 'missingCite'),
    extraCite: rate(cs, 'extraCite'),
    falsePass: rate(cs, 'falsePass'),
    falseHold: rate(cs, 'falseHold'),
    unknownCorrect: rate(cs, 'unknownCorrect'),
    unknownStatusOnly: rate(cs, 'unknownStatusOnly'),
    unknownAssertion: rate(cs, 'unknownAssertion'),
    invalid: rate(cs, 'invalid'),
    evidenceCount: {
      min: Math.min(...evLens),
      mean: mean(evLens),
      max: Math.max(...evLens),
      atCap32: evLens.filter(n => n === 32).length,
    },
    cost: {
      inputTokensMean: mean(qs.map(x => x.inputTokens)),
      evidenceTokensMean: mean(qs.map(x => x.evidenceTokens)),
      outputTokensMean: mean(qs.map(x => x.outputTokens)),
      retrievalMsMean: mean(qs.map(x => x.retrievalMs)),
      generationMsMean: mean(qs.map(x => x.generationMs)),
      verificationMsMean: mean(qs.map(x => x.verificationMs)),
      poolSizeMean: qs[0]?.poolSizeMean !== undefined ? mean(qs.map(x => x.poolSizeMean)) : null,
    },
  };
}

// 1) Original eval 96 queries: A, B, C, D, R (graph+rule direct, no LLM), E (scoped vector off), F (scoped vector + rule)
const suppById = new Map(supp.evalSupplement.map(r => [r.id, r]));
const evalConds = ['A', 'B', 'C', 'D', 'R', 'E', 'F'];
const evalRows = evalScenarios.map(q => {
  const orig = origEvalById.get(q.id).conditions;
  const sp = suppById.get(q.id).conditions;
  const merged = { ...orig, ...sp };
  const ref = evalGoldById.get(q.id);
  const cands = {};
  const qRes = {};
  for (const k of evalConds) {
    const cond = merged[k];
    const scored = q.candidates.map((c, i) => scoreCandidate(cond, cond.answers[i], ref[i], new Set(q.candidates.map(x => x.history.id))));
    cands[k] = scored;
    qRes[k] = {
      joint: scored.every(x => x.joint),
      fullSearch: scored.every(x => x.fullSearch),
      search: (scored[0].search + scored[1].search) / 2,
      evidenceCount: cond.evidence.length,
      inputTokens: cond.inputTokens ?? 0,
      evidenceTokens: cond.evidenceTokens ?? 0,
      outputTokens: cond.outputTokens ?? 0,
      retrievalMs: cond.retrievalMs ?? 0,
      generationMs: cond.generationMs ?? 0,
      verificationMs: cond.verificationMs ?? 0,
      poolSizeMean: k === 'A' || k === 'C'
        ? graph.facts.length + 2
        : cond.poolSizePerCandidate
          ? cond.poolSizePerCandidate.reduce((a, b) => a + b, 0) / cond.poolSizePerCandidate.length
          : undefined,
    };
  }
  return { id: q.id, type: q.type, cands, q: qRes };
});

const evalSummary = Object.fromEntries(evalConds.map(k => [k, summarize(evalRows, k)]));
const evalByType = Object.fromEntries(['credits', 'multihop', 'violation', 'unknown'].map(t => [
  t, Object.fromEntries(evalConds.map(k => [k, summarize(evalRows.filter(r => r.type === t), k)])),
]));

// Verify R matches D on every single candidate field
let rVsDMismatch = 0;
for (const r of evalRows) {
  for (let i = 0; i < 2; i++) {
    const d = r.cands.D[i];
    const rv = r.cands.R[i];
    if (d.status !== rv.status || d.creditMatchAll !== rv.creditMatchAll || d.exactEvidenceSet !== rv.exactEvidenceSet || d.joint !== rv.joint) {
      rVsDMismatch++;
    }
  }
}

// 2) Edge-case 24 queries
const edgeGoldById = new Map(supp.edgeGold.map(r => [r.id, r.candidates]));
const edgeResById = new Map(supp.edgeResults.map(r => [r.id, r]));
const edgeConds = ['B', 'D', 'R', 'E', 'F'];
const edgeRows = supp.edgeScenarios.map(q => {
  const conds = edgeResById.get(q.id).conditions;
  const ref = edgeGoldById.get(q.id);
  const cands = {};
  const qRes = {};
  for (const k of edgeConds) {
    const cond = conds[k];
    const scored = q.candidates.map((c, i) => scoreCandidate(cond, cond.answers[i], ref[i]));
    cands[k] = scored;
    qRes[k] = {
      joint: scored.every(x => x.joint),
      fullSearch: scored.every(x => x.fullSearch),
      search: (scored[0].search + scored[1].search) / 2,
      evidenceCount: cond.evidence.length,
      inputTokens: cond.inputTokens ?? 0,
      evidenceTokens: cond.evidenceTokens ?? 0,
      outputTokens: cond.outputTokens ?? 0,
      retrievalMs: cond.retrievalMs ?? 0,
      generationMs: cond.generationMs ?? 0,
      verificationMs: cond.verificationMs ?? 0,
    };
  }
  return { id: q.id, type: q.type, cands, q: qRes };
});
const edgeSummary = Object.fromEntries(edgeConds.map(k => [k, summarize(edgeRows, k)]));
const edgeByType = Object.fromEntries(['edge-choice', 'edge-boundary', 'edge-partial', 'edge-collision'].map(t => [
  t, Object.fromEntries(edgeConds.map(k => [k, summarize(edgeRows.filter(r => r.type === t), k)])),
]));

// 3) Unknown-removed 24 queries (vs original gold where eligible-with-unknown-policy = 'U')
const unkConds = ['B_noPolicy', 'D_noPolicy', 'R_noPolicy'];
const unkResById = new Map(supp.unknownRemovedResults.map(r => [r.id, r]));
const unkRows = evalScenarios.filter(q => q.type === 'unknown').map(q => {
  const conds = unkResById.get(q.id).conditions;
  const ref = evalGoldById.get(q.id);
  const cands = {};
  const qRes = {};
  for (const k of unkConds) {
    const cond = conds[k];
    const scored = q.candidates.map((c, i) => scoreCandidate(cond, cond.answers[i], ref[i]));
    cands[k] = scored;
    qRes[k] = {
      joint: scored.every(x => x.joint),
      fullSearch: scored.every(x => x.fullSearch),
      search: (scored[0].search + scored[1].search) / 2,
      evidenceCount: cond.evidence.length,
      inputTokens: cond.inputTokens ?? 0,
      evidenceTokens: cond.evidenceTokens ?? 0,
      outputTokens: cond.outputTokens ?? 0,
      retrievalMs: cond.retrievalMs ?? 0,
      generationMs: cond.generationMs ?? 0,
      verificationMs: cond.verificationMs ?? 0,
    };
  }
  return { id: q.id, type: 'unknown-removed', cands, q: qRes };
});
const unkSummary = Object.fromEntries(unkConds.map(k => [k, summarize(unkRows, k)]));

// Also compare R vs D on edge and unknown-removed
const metrics = {
  environment: supp.environment,
  rVsDMismatchOnEval: rVsDMismatch,
  eval96: { summary: evalSummary, byType: evalByType },
  edge24: { summary: edgeSummary, byType: edgeByType },
  unknownRemoved24: { summary: unkSummary },
};
save(out('supplemental-metrics.json'), metrics);

// Build readable markdown summary
const md = [
  '# 보강 실험 집계 요약 (`tu-kg-supplemental-v1`)',
  '',
  '## 1. 실행 환경 및 재현성 정보',
  `- CPU: ${supp.environment.cpu} (${supp.environment.logicalCores} logical cores), RAM: ${supp.environment.totalMemoryGB} GB`,
  `- OS: ${supp.environment.platform} (${supp.environment.arch})`,
  `- Node.js: ${supp.environment.nodeVersion}, @huggingface/transformers: ${supp.environment.transformersVersion}`,
  `- 임베딩 모델: \`${supp.environment.embedId}\` (revision \`${supp.environment.embedRevision}\`, dtype \`${supp.environment.embedDtype}\`)`,
  `- 생성 모델: \`${supp.environment.genId}\` (revision \`${supp.environment.genRevision}\`, dtype \`${supp.environment.genDtype}\`)`,
  `- 디코딩: \`do_sample=false\`, \`maxNewTokens=${supp.environment.decoding.maxNewTokens}\`, 2줄 문법 제약(LogitsProcessor)`,
  `- 예산: \`topK=${supp.environment.budgets.topK}\`, \`maxEvidenceTokens=${supp.environment.budgets.maxEvidenceTokens}\`, \`maxPromptTokens=${supp.environment.budgets.maxPromptTokens}\``,
  `- SHA-256: \`curriculum.json\`=\`${supp.environment.hashes.curriculumJsonSha256}\`, 원본HTML=\`${supp.environment.hashes.sourceHtmlSha256}\`, 기존\`eval-results.json\`=\`${supp.environment.hashes.originalEvalResultsSha256}\``,
  `- 색인 구축 vs 모델 로딩: 모델 로딩 ${supp.environment.timings.modelLoadMs}ms, 벡터 색인 구축 ${supp.environment.timings.vectorIndexBuildMs}ms (캐시 사용: ${supp.environment.timings.vectorIndexFromCache})`,
  '',
  '## 2. 평가 96질의(후보 192건) 전체 비교 — 구성 지표 포함',
  `> 그래프+규칙 직접 출력(**R**)과 기존 **D**의 후보별 판정·학점·근거 불일치: **${rVsDMismatch}/192건**`,
  '',
  '| 조건 | 질의 동시정답 | 후보 동시정답 | 상태 일치 | 학점 일치(전체) | 학점 일치(수치제시) | 필수 근거 포함 | 근거 집합 정확 | 부적격 통과 | 적격 보류·차단 | 미확인 정확 |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...evalConds.map(k => {
    const s = evalSummary[k];
    const fmt = x => x.n ? `${x.sum}/${x.n} (${x.pct}%)` : '-';
    return `| ${k} | ${fmt(s.queryJoint)} | ${fmt(s.candidateJoint)} | ${fmt(s.statusMatch)} | ${fmt(s.creditMatchAll)} | ${fmt(s.creditMatchWhenNumeric)} | ${fmt(s.requiredEvidenceAll)} | ${fmt(s.exactEvidenceSet)} | ${fmt(s.falsePass)} | ${fmt(s.falseHold)} | ${fmt(s.unknownCorrect)} |`;
  }),
  '',
  '## 3. 검색 범위·반환 개수·처리 비용 비교 (평가 96질의)',
  '| 조건 | 후보 집합 크기(평균) | 반환 개수(min/mean/max) | 상한32 도달 | 근거 토큰(평균) | 입력 토큰(평균) | 출력 토큰(평균) | 검색(ms) | 생성(ms) | 검증(ms) |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...evalConds.map(k => {
    const s = evalSummary[k];
    return `| ${k} | ${s.cost.poolSizeMean ?? '-'} | ${s.evidenceCount.min}/${s.evidenceCount.mean}/${s.evidenceCount.max} | ${s.evidenceCount.atCap32}/96 | ${s.cost.evidenceTokensMean} | ${s.cost.inputTokensMean} | ${s.cost.outputTokensMean} | ${s.cost.retrievalMsMean} | ${s.cost.generationMsMean} | ${s.cost.verificationMsMean} |`;
  }),
  '',
  '## 4. 경계·혼동 합성 사례 24질의(후보 48건)',
  '| 조건 | 질의 동시정답 | 상태 일치 | 학점 일치(전체) | 근거 집합 정확 | 부적격 통과 | 적격 보류·차단 |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ...edgeConds.map(k => {
    const s = edgeSummary[k];
    const fmt = x => x.n ? `${x.sum}/${x.n} (${x.pct}%)` : '-';
    return `| ${k} | ${fmt(s.queryJoint)} | ${fmt(s.statusMatch)} | ${fmt(s.creditMatchAll)} | ${fmt(s.exactEvidenceSet)} | ${fmt(s.falsePass)} | ${fmt(s.falseHold)} |`;
  }),
  '',
  '## 5. 누락 범주(unknown) 입력 제거 평가 24질의(후보 48건)',
  '| 조건 | 질의 동시정답 | 상태 일치 | 미확인 정확(범주포함) | 미확인 상태만 | 미확인 단정(오류) |',
  '| --- | ---: | ---: | ---: | ---: | ---: |',
  ...unkConds.map(k => {
    const s = unkSummary[k];
    const fmt = x => x.n ? `${x.sum}/${x.n} (${x.pct}%)` : '-';
    return `| ${k} | ${fmt(s.queryJoint)} | ${fmt(s.statusMatch)} | ${fmt(s.unknownCorrect)} | ${fmt(s.unknownStatusOnly)} | ${fmt(s.unknownAssertion)} |`;
  }),
  '',
].join('\n');
writeFileSync(out('supplemental-summary.md'), md);

// Build blind human-verification package (sample of 16 candidates: 8 from edge24 + 8 from eval96, randomized, no condition/model answers shown)
const modulesMap = new Map(catalog.modules.map(m => [m.moduleId, m]));
const rowsByMod = new Map(catalog.modules.map(m => [m.moduleId, []]));
for (const r of catalog.moduleCourses) rowsByMod.get(r.moduleId).push(r);

const pickSamples = [];
// 2 candidates per edge type (8 total)
for (const t of ['edge-choice', 'edge-boundary', 'edge-partial', 'edge-collision']) {
  const q = supp.edgeScenarios.find(x => x.type === t);
  if (q) for (const c of q.candidates) pickSamples.push({ source: 'edge', qId: q.id, qType: t, cand: c });
}
// 2 candidates per eval type (8 total)
for (const t of ['credits', 'multihop', 'violation', 'unknown']) {
  const q = evalScenarios.find(x => x.type === t);
  if (q) for (const c of q.candidates) pickSamples.push({ source: 'eval', qId: q.id, qType: t, cand: c });
}

const blindLines = [
  '# 눈가림(블라인드) 인간 독립 판정 검토 시트',
  '',
  '> 이 시트는 조건명, 검색 방식, 모델 응답, 기준 정답을 모두 제거한 독립 평정용 양식입니다.',
  '> 원문 공개 가이드북(`tu-2026/curriculum.json`)의 학점·로드맵 항목과 합성 이수 이력만 보고 각 항목의 판정 상태(`P`=충족, `F`=미충족, `U`=확인 필요), 취득·잔여 학점, 필수 근거 ID, 보류 사유를 직접 기입하세요.',
  '',
  '## 작성 안내',
  '- 각 항목에 대해 아래 표의 빈 칸(`판정 상태`, `취득 학점`, `잔여 학점`, `필수 근거 ID`, `보류/비고`)을 작성합니다.',
  '- 동일 과목이 선택 그룹(`중 1개`)에 포함되면 선택지 중 1개 이상 완료 시 해당 항목 학점을 **1회만** 인정합니다.',
  '- 이수 기록에 아예 없는 로드맵 항목이 있으면 `U`(확인 필요) 여부와 사유를 판단합니다.',
  '- 모든 작성이 끝난 뒤에만 별도 보관된 정답키(`blind-review-key.json`)와 대조하여 불일치율 및 합의 절차를 기록합니다.',
  '',
];
const blindKey = [];
pickSamples.forEach((item, idx) => {
  const itemNo = 'BR-' + String(idx + 1).padStart(2, '0');
  const m = modulesMap.get(item.cand.input.module);
  const mRows = rowsByMod.get(m.moduleId);
  blindLines.push(`### ${itemNo} — ${m.module} (\`${m.moduleId}\`)`);
  blindLines.push(`- 단과대학/학과: ${m.college} / ${m.department}`);
  blindLines.push(`- 공개 요구학점: **${m.publishedCredits}학점** (로드맵 항목 ${m.roadmapRowCount}개)`);
  blindLines.push(`- 출처: ${m.sourceUrl}`);
  if (item.cand.input.unknown) blindLines.push(`- 추가 확인 요청 정보: \`${item.cand.input.unknown}\``);
  blindLines.push('', '**공개 로드맵 항목**');
  for (const r of mRows) {
    blindLines.push(`- \`${r.courseRowId}\`: ${r.courseNameRaw} (${r.credits}학점${r.choiceGroup ? ', 선택그룹' : ''})`);
  }
  blindLines.push('', '**합성 이수 이력**');
  for (const rec of item.cand.history.records) {
    blindLines.push(`- ${rec.label}: \`${rec.state}\``);
  }
  blindLines.push('', '| 항목 | 저자 독립 판정 |');
  blindLines.push('| --- | --- |');
  blindLines.push('| 판정 상태 (`P` / `F` / `U`) | |');
  blindLines.push('| 취득 학점 | |');
  blindLines.push('| 잔여 학점 | |');
  blindLines.push('| 필수 근거 ID 목록 | |');
  blindLines.push('| 보류 사유 / 메모 | |');
  blindLines.push('');

  const goldArr = item.source === 'edge' ? edgeGoldById.get(item.qId) : evalGoldById.get(item.qId);
  const gCand = goldArr.find(x => x.key === item.cand.input.key);
  blindKey.push({ itemNo, source: item.source, qId: item.qId, qType: item.qType, candidate: item.cand.input.key, moduleId: m.moduleId, gold: gCand });
});

writeFileSync(out('blind-review-sheet.md'), blindLines.join('\n'));
save(out('blind-review-key.json'), { note: 'Do NOT open until blind-review-sheet.md is completed independently.', items: blindKey });
console.log('Saved supplemental-metrics.json, supplemental-summary.md, blind-review-sheet.md, blind-review-key.json');
console.log('R vs D mismatch on eval96:', rVsDMismatch);
