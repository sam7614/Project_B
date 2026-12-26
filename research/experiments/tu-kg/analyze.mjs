import assert from 'node:assert/strict';
import { catalog, json, out, save } from './graph.mjs';

const split=process.argv[2]??'eval';
const scenarios=json(out('scenarios.json')).filter(q=>q.split===split);
const gold=json(out('gold-draft.json'));
const results=json(out(split+'-results.json'));
const graph=json(out('graph.json'));
const overlays=json(out('synthetic-graph.json'));
assert.equal(results.length,scenarios.length,'Wait until all queries have completed.');
const byId=new Map(results.map(r=>[r.id,r]));
const goldMap=new Map(gold.map(r=>[r.id,r.candidates]));
const idSet=new Set(graph.facts.map(f=>f.id));
const allEdges=new Set(graph.edges.map(e=>[e.from,e.relation,e.to].join('/')));
const recall=(set,ref)=>Math.max(...ref.evidenceSets.map(e=>e.filter(id=>set.has(id)).length/e.length));
const conditionIds=['A','B','C','D'];
const families=new Map();
const candidates=[];
const queryRows=[];
const audit=[];
const settings=json(out('settings.json'));
for(const q of scenarios) {
  const result=byId.get(q.id);
  const ref=goldMap.get(q.id);
  const overlay=overlays.find(o=>o.id===q.id);
  const marks={};
  for(const [i,c] of q.candidates.entries()) {
    const expected=ref[i];
    const rows=catalog.moduleCourses.filter(r=>r.moduleId===c.input.module);
    const module=catalog.modules.find(m=>m.moduleId===c.input.module);
    const completed=new Set(c.history.records.filter(r=>r.state==='completed').map(r=>r.label));
    const knownCredits=rows.filter(r=>{
      const labels=r.choiceGroup?r.courseNameRaw.split(/\s+중\s+/u)[0].split('·'):[r.courseNameRaw];
      return labels.some(label=>completed.has(label));
    }).reduce((a,r)=>a+r.credits,0);
    assert.equal(expected.earned,knownCredits,q.id);
    assert.equal(expected.remaining,module.publishedCredits-knownCredits,q.id);
    assert.equal(expected.status,knownCredits<module.publishedCredits?'F':c.input.unknown?'U':'P',q.id);
    assert.equal(expected.unknown,c.input.unknown);
    for(const [mid,slot,label,history,src] of expected.paths) {
      assert(allEdges.has([mid,'listsSlot',slot].join('/')));
      assert(allEdges.has([slot,'listsCourse',label].join('/')) || allEdges.has([slot,'listsOption',label].join('/')));
      assert(allEdges.has([slot,'documentedBy',src].join('/')));
      assert(overlay.edges.some(e=>e.from===label&&e.to===history&&e.relation==='hasSyntheticStatus'));
    }
    if(expected.focusRow) assert(expected.paths.some(p=>p[1]===expected.focusRow&&p[2]===c.input.focus.id));
    audit.push({id:q.id,key:c.input.key,creditCheck:true,evidencePathCheck:true});
    const row={id:q.id,family:q.family,type:q.type,key:c.input.key,gold:expected.status};
    for(const k of conditionIds) {
      const condition=result.conditions[k];
      const response=condition.answers[i];
      assert.equal(response.key,c.input.key);
      assert(condition.evidence.length<=settings.top);
      assert(condition.inputTokens<=settings.maxPromptTokens);
      assert(condition.evidence.every(id=>idSet.has(id)||q.candidates.some(c=>c.history.id===id)));
      const search=recall(new Set(condition.evidence),expected);
      const evidence=recall(new Set(response.evidence),expected);
      const validIds=response.evidence.every(id=>condition.evidence.includes(id)&&
        expected.evidenceSets.some(s=>s.includes(id)));
      const correctStatus=response.status===expected.status;
      const creditOK=response.earned===expected.earned&&response.remaining===expected.remaining;
      const policyOK=response.unknown===expected.unknown;
      const invalid=response.status==='ERROR';
      row[k]={status:response.status,search,evidence,fullSearch:search===1,
        joint:correctStatus&&creditOK&&policyOK&&evidence===1&&validIds&&!response.unsupported,
        invalid,wrongCredit:!invalid&&!creditOK,wrongEvidence:!invalid&&(evidence!==1||!validIds||!!response.unsupported),
        falsePass:expected.status==='F'?response.status==='P':null,
        falseHold:expected.status==='P'?['U','F'].includes(response.status):null,
        unknownCorrect:expected.status==='U'?response.status==='U'&&policyOK:null,
        unknownAssertion:expected.status==='U'?['P','F'].includes(response.status):null,
        ungroundedAssertion:['P','F'].includes(response.status)&&(search!==1||!!response.unsupported),
      };
    }
    candidates.push(row);
  }
  const two=candidates.slice(-2);
  for(const k of conditionIds) {
    const data=result.conditions[k];
    marks[k]={joint:two.every(r=>r[k].joint),fullSearch:two.every(r=>r[k].fullSearch),
      search:two.reduce((sum,r)=>sum+r[k].search,0)/2,
      inputTokens:data.inputTokens,outputTokens:data.outputTokens,evidenceTokens:data.evidenceTokens,
      retrievalMs:data.retrievalMs,generationMs:data.generationMs,verificationMs:data.verificationMs??0};
  }
  assert.deepEqual(result.conditions.A.evidence,result.conditions.C.evidence);
  assert.deepEqual(result.conditions.B.evidence,result.conditions.D.evidence);
  const record={id:q.id,type:q.type,family:q.family,...marks};
  queryRows.push(record);
  if(!families.has(q.family)) families.set(q.family,{type:q.type,queries:[],candidates:[]});
  const family=families.get(q.family);
  family.queries.push(record);
  family.candidates.push(...two);
}
const candidateMetrics=['joint','fullSearch','search','falsePass','falseHold','unknownCorrect','unknownAssertion',
  'invalid','wrongCredit','wrongEvidence','ungroundedAssertion'];
const queryMetrics=['joint','fullSearch','search','inputTokens','outputTokens','evidenceTokens','retrievalMs','generationMs','verificationMs'];
function summary(rows,k,metric) {
  const values=rows.map(r=>r[k][metric]).filter(v=>v!==null);
  const sum=values.reduce((n,v)=>n+Number(v),0);
  return {sum,n:values.length,mean:values.length?sum/values.length:null};
}
function report(queries,pairs) {
  return Object.fromEntries(conditionIds.map(k=>[k,{
    queries:Object.fromEntries(queryMetrics.map(m=>[m,summary(queries,k,m)])),
    candidates:Object.fromEntries(candidateMetrics.map(m=>[m,summary(pairs,k,m)])),
  }]));
}
const strata=[...new Set(scenarios.map(q=>q.type))].map(type=>[...families.values()].filter(f=>f.type===type));
let seed=20261225;
function random(n) {
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return Math.floor(seed*n/2**32);
}
function paired(name,terms,metric,unit,type=null) {
  const fs=type?strata.filter(s=>s[0].type===type):strata;
  const diff=sample=>{
    const rows=sample.flatMap(f=>f[unit]);
    return terms.reduce((sum,[condition,sign])=>sum+sign*summary(rows,condition,metric).mean,0);
  };
  const deltas=Array.from({length:5000},()=>diff(fs.flatMap(s=>s.map(()=>s[random(s.length)])))).sort((a,b)=>a-b);
  return {name,metric,unit,type,delta:diff(fs.flat()),CI95:[deltas[125],deltas[4874]]};
}
const effects=[
  paired('RQ1 B-A full search',[['B',1],['A',-1]],'fullSearch','queries','multihop'),
  paired('RQ1 B-A recall',[['B',1],['A',-1]],'search','queries','multihop'),
  paired('RQ2 C-A',[['C',1],['A',-1]],'falsePass','candidates'),
  paired('RQ2 D-B',[['D',1],['B',-1]],'falsePass','candidates'),
  paired('RQ2 C-A false hold',[['C',1],['A',-1]],'falseHold','candidates'),
  paired('RQ2 D-B false hold',[['D',1],['B',-1]],'falseHold','candidates'),
  paired('RQ3 D-A',[['D',1],['A',-1]],'joint','queries'),
  paired('RQ3 interaction',[['D',1],['B',-1],['C',-1],['A',1]],'joint','queries'),
];
const measures=report(queryRows,candidates);
const statusCounts=Object.fromEntries(conditionIds.map(k=>[k,Object.fromEntries(['P','F','U','ERROR'].map(status=>[status,candidates.filter(r=>r[k].status===status).length]))]));
const perType=Object.fromEntries(strata.map(s=>[s[0].type,report(s.flatMap(f=>f.queries),s.flatMap(f=>f.candidates))]));
save(out(split+'-metrics.json'),{split,settings,n:{families:families.size,queries:queryRows.length,candidates:candidates.length},
  measures,perType,effects,statusCounts,audit,candidateRows:candidates});
console.table(Object.fromEntries(conditionIds.map(k=>[k,{
  queryJoint:measures[k].queries.joint.mean,
  candidateJoint:measures[k].candidates.joint.mean,
  falsePass:measures[k].candidates.falsePass.mean,
  falseHold:measures[k].candidates.falseHold.mean,
  unknownCorrect:measures[k].candidates.unknownCorrect.mean,
  invalid:measures[k].candidates.invalid.mean,
}])));
console.table(effects);
