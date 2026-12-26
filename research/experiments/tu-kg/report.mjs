import { existsSync } from 'node:fs';
import { writeFileSync } from 'node:fs';
import { json, out } from './graph.mjs';

const evalData=json(out('eval-metrics.json'));
const dev=json(out('dev-metrics.json'));
const graph=json(out('graph.json'));
const join=existsSync(out('join-reference.json'))?json(out('join-reference.json')):null;
const raw=json(out('eval-results.json'));
const ref=json(out('gold-draft.json'));
const pct=v=>v===null?'—':(100*v).toFixed(1)+'%';
const rate=m=>pct(m.mean)+' ('+m.sum+'/'+m.n+')';
const pp=v=>(v>0?'+':'')+(v*100).toFixed(1);
const measures=evalData.measures;
const names={A:'벡터',B:'그래프',C:'벡터 + 규칙',D:'그래프 + 규칙'};
const types={credits:'단일 요건',multihop:'다중 관계',violation:'요건 위반',unknown:'정보 부족'};
const metrics=[
  '| 조건 | 질의 동시 정답 | 후보 동시 정답 | 부적격 통과 | 적격 보류·차단 | 미확인 정보 정확 처리 | 미확인 단정 | 후보 출력 오류 |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
];
const retrieval=[
  '| 질의 유형 | 질의 수 | 벡터 완전 검색 | 그래프 완전 검색 | 벡터 재현율 | 그래프 재현율 |',
  '| --- | ---: | ---: | ---: | ---: | ---: |',
];
const costs=[
  '| 조건 | 검색 ms | 최초 생성 ms | 검증 ms | 입력 토큰 | 근거 토큰 추정 | 생성 토큰 |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
];
for(const [k,m] of Object.entries(measures)) {
  const c=m.candidates;
  metrics.push('| '+[k+' '+names[k],rate(m.queries.joint),rate(c.joint),rate(c.falsePass),
    rate(c.falseHold),rate(c.unknownCorrect),rate(c.unknownAssertion),rate(c.invalid)].join(' | ')+' |');
  costs.push('| '+[k+' '+names[k],...['retrievalMs','generationMs','verificationMs','inputTokens','evidenceTokens','outputTokens']
    .map(key=>m.queries[key].mean.toFixed(1))].join(' | ')+' |');
}
for(const [key,label] of Object.entries(types)) {
  const {A,B}=evalData.perType[key];
  retrieval.push('| '+[label,A.queries.fullSearch.n,rate(A.queries.fullSearch),rate(B.queries.fullSearch),
    pct(A.queries.search.mean),pct(B.queries.search.mean)].join(' | ')+' |');
}
const labels=['다중 관계 완전 검색 B − A','다중 관계 근거 재현율 B − A','부적격 통과 C − A',
  '부적격 통과 D − B','적격 보류·차단 C − A','적격 보류·차단 D − B',
  '질의 동시 정답 D − A','규칙 적용 상호작용 (D − B) − (C − A)'];
const effects=['| 짝비교 | 차이 (%p) | 95% 신뢰구간 (%p) |','| --- | ---: | ---: |',
  ...evalData.effects.map((e,i)=>'| '+labels[i]+' | '+pp(e.delta)+' | '+e.CI95.map(pp).join(' ~ ')+' |')];
const examples=[];
const exampleKeys=new Set();
const actions={confirmed:'검증 일치',corrected:'교정','insufficient-retrieved-evidence':'검색 근거 부족'};
for(const [title,pick] of [
  ['벡터 검색 근거 누락',r=>!r.A.fullSearch&&r.D.joint],
  ['규칙 검증으로 판정 교정',r=>!r.B.joint&&r.D.joint&&r.B.falsePass],
  ['그래프 검색 조건의 생성 형식 오류',r=>r.B.invalid&&r.D.joint],
  ['정보 부족 판단',r=>r.gold==='U'&&r.D.unknownCorrect],
]) {
  const row=evalData.candidateRows.find(r=>pick(r)&&!exampleKeys.has(r.id+'/'+r.key));
  if(!row) continue;
  exampleKeys.add(row.id+'/'+row.key);
  const run=raw.find(r=>r.id===row.id);
  const target=ref.find(r=>r.id===row.id).candidates.find(c=>c.key===row.key);
  const missing=target.evidenceSets[0].filter(id=>!run.conditions.A.evidence.includes(id));
  const lines=Object.entries(run.conditions).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>{
    const a=v.answers.find(x=>x.key===row.key);
    return k+' '+a.status+(a.action?' ('+actions[a.action]+')':'');
  });
  examples.push('- '+title+' · `'+row.id+' / '+row.key+'` · 정답 '+row.gold+' · '+lines.join(', ')+
    (missing.length?' · A에서 빠진 필수 ID '+missing.map(s=>'`'+s+'`').join(', '):'')+'.');
}
const statusCounts=Object.entries(evalData.statusCounts).map(([k,v])=>k+' '+[v.P,v.F,v.U,v.ERROR].join(' / ')).join(', ');
const devTune=dev.settings.tuning.map(t=>t.top+'개 '+pct(t.fullEvidence)).join(', ');
const s=evalData.settings;
const paragraphs=[
  '# 공개 모듈 지식그래프 및 이수 판정 비교 예비실험',
  '공개 카탈로그 4개 단과대학·24개 학과의 모듈 234개와 로드맵 항목 907개를 구조화했다. 공개 그래프는 노드 '+graph.nodes.length.toLocaleString('ko')+'개, 관계 '+graph.edges.length.toLocaleString('ko')+'개, 근거 레코드 '+graph.facts.length.toLocaleString('ko')+'개다. 교과목 명칭 노드 849개의 식별자는 학과 단위 연구용 키다. 공식 원문에서 모듈 앵커 234개와 선택 그룹 네 행의 표기를 대조했다. 원자료 대조, 데이터 구조 및 재실행은 [재현 문서](../experiments/tu-kg/README.md)에 기록했다.',
  '## 설계와 실행',
  '개발용 '+dev.n.families+'묶음 '+dev.n.queries+'질의와 평가용 '+evalData.n.families+'묶음 '+evalData.n.queries+'질의를 모듈 단위로 분리했다. 평가 질의마다 두 후보를 검토하고 A–D 네 조건에서 '+(evalData.n.queries*4)+'개 질의별 결과와 '+(evalData.n.candidates*4)+'개 후보별 결과를 기록했다. 기준 생성에 `'+s.genId+'` Q4, 벡터 검색에 `'+s.embedId+'` Q8을 사용했다. 개발 단계에서 응답 형식을 점검한 뒤 합성 예시를 포함한 프롬프트와 응답 문법 제약을 네 조건에 공통 적용했다. 문법 제약은 상태·수치·인용 번호의 형식에만 적용했다.',
  '개발용 공통 레코드 상한 후보별 평균 완전 검색률은 '+devTune+'였다. 평가에서 최대 '+s.top+'개 레코드, 근거 '+s.maxEvidenceTokens+'토큰, 입력 '+s.maxPromptTokens+'토큰, 생성 '+s.maxNew+'토큰을 적용했다. 그래프와 벡터의 규칙 적용 조건은 각각 같은 검색 결과와 최초 생성 응답을 사용했다.',
  '## 판정과 근거',
  ...metrics,
  '질의 동시 정답은 두 후보의 판정, 취득·잔여 학점, 미확인 범주 및 필수 근거가 모두 정확할 때 집계했다. 부적격 통과율은 확인된 위반 후보 가운데 충족 응답의 비율이다. 적격 보류·차단율은 적격 후보 가운데 확인 필요 또는 미충족 응답의 비율이다. 형식 실패는 별도 열로 보고했고 전체 동시 정답에서 실패로 처리했다.',
  '출력 분포는 충족 / 미충족 / 확인 필요 / 오류 순으로 '+statusCounts+'건이다.',
  '## 생성 전 근거 검색',
  ...retrieval,
  '두 후보의 필수 근거를 모두 확보해야 질의 단위 완전 검색이다. 재현율은 두 후보의 필수 ID 재현율을 질의별로 평균했다.',
  '## 짝비교와 처리 비용',
  ...effects,
  '유형별로 시나리오 묶음을 복원추출하고 각 묶음의 질의 2개와 두 후보를 함께 유지했다. 5,000회 짝비교 부트스트랩의 백분위 구간을 제시한다. 통계적 비교는 신뢰구간 보고로 한정했다.',
  ...costs,
  '표는 평가 질의당 평균이다. 검색 시간은 인덱스 구축을 제외한 질의별 순위 계산 시간이다. 근거 토큰은 개별 표시 행을 기준으로 계산한 예산 산정값이다. 생성 비용은 규칙 조건에서 같은 최초 생성 결과의 비용으로 표시했다.',
  ...(join?['## 관계형 조인 참조','SQLite에서 모듈·로드맵·교과목 명칭·합성 이력을 조인하고 동일 순서로 정리했을 때, 그래프가 노출한 근거 ID 순서와 '+join.identical+'/'+join.queries+'질의에서 일치했다. 이 비교는 검색 결과의 일치 여부를 측정했다. [조인 대조 원장](../experiments/tu-kg/artifacts/join-reference.json)']:[]),
  '## 사례',
  ...examples,
  '## 해석 범위',
  '평가용 자료는 합성 이력과 카탈로그에서 구성한 시나리오다. 규칙 조건과 정답 초안은 같은 공개 학점 기준을 사용한다. 규칙 조건의 높은 점수는 이 범위에서 검색과 계산이 정답 명세에 부합하는 정도로 해석한다. 생성 결과는 고정한 0.5B 양자화 모델과 프롬프트에 한정한다. 별도 코드로 모든 정답 학점과 그래프 경로를 대조했다. 독립 수작업 정답 및 조건을 가린 별도 검토자 평정은 아직 없으므로 논문의 확증 실험 전에 보완해야 한다. 질의 입력에 후보 모듈 식별자와 추가 확인 범주를 제공했다. 검색 성능은 이 구조화된 질의와 적용한 예산에서 관찰된 값이다. 그래프와 벡터는 근거 형식과 예산을 공유하지만 탐색 범위와 순위 방식이 다르므로 그래프 저장 기술 자체의 효과는 이 비교의 분석 범위 밖이다. 판단 범위는 공개 학점 기준과 합성 이력이다. 학생 행동과 교육 효과는 후속 연구 범위다.',
  '[평가 집계](../experiments/tu-kg/artifacts/eval-metrics.json) · [평가 원장](../experiments/tu-kg/artifacts/eval-results.json) · [재현 문서](../experiments/tu-kg/README.md)',
];
const md=paragraphs.reduce((text,line,i)=>text+(i&&((line.startsWith('|')&&paragraphs[i-1].startsWith('|'))||
  (line.startsWith('- ')&&paragraphs[i-1].startsWith('- ')))?'\n':i?'\n\n':'')+line,'')+'\n';
writeFileSync(new URL('../../03-results/tu-kg-comparison.md',import.meta.url),md);
