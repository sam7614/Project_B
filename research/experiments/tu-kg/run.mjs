import assert from 'node:assert/strict';
import { mkdirSync, existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { graph, modules, rows, out, save, json, sha } from './graph.mjs';
import { makeCases, unknownKinds } from './cases.mjs';
import { createGenerator, genId, genRevision } from './generate.mjs';

const g = graph();
const cases = makeCases();
const which = process.argv[2] ?? 'build';
mkdirSync(out('.'), {recursive:true});
save(out('graph.json'), g);
save(out('scenarios.json'), cases.map(({candidates,...q}) =>
  ({...q, candidates: candidates.map(c => ({input:c.input, history:c.history}))})));
save(out('gold-draft.json'), cases.map(q => ({id:q.id, candidates:q.candidates.map(c=>c.gold)})));
const courses = new Map(g.nodes.filter(n=>n.type==='courseLabel').map((n,i)=>[n.id,'c'+(i+1)]));
const compact = t => t.replace(/N-[a-f0-9]{14}/gu, id => courses.get(id));
const compactFacts = new Map(g.facts.map(f=>{
  const slot = f.type === 'roadmapSlot' ? rows.get(f.id.split('-')[0]).find(r=>r.courseRowId===f.id) : null;
  const module = slot?.moduleId ?? f.id;
  const m = modules.get(module);
  const text = f.type==='creditTarget' ? m.moduleId+' '+m.module+' TARGET '+m.publishedCredits+' SLOTS '+m.roadmapRowCount :
    slot ? module+' SLOT '+slot.credits+' '+slot.options.map(o=>courses.get(o.id)).join('|')+' '+slot.courseNameRaw : f.text;
  return [f.id, {...f, text, embed:compact(f.text),
    module, credits:slot?.credits ?? m?.publishedCredits, count:m?.roadmapRowCount,
    options:slot?.options.map(o=>o.id)}];
}));
const historyFor = (q,c) => ({id:c.history.id, type:'history', module:c.input.module, key:c.input.key,
  records:c.history.records, sourceId:'SYN-'+q.id,
  text:c.input.module+' HISTORY '+c.input.key+' '+c.history.records
    .map(r=>courses.get(r.course)+(r.state==='completed'?'+':'-')).join(' '),
  embed:c.input.module+' '+c.input.label+' synthetic completion history 이수 이력 '+c.history.records.map(r=>r.label).join(' ')});
const histories = new Map(cases.map(q=>[q.id,q.candidates.map(c=>historyFor(q,c))]));
save(out('synthetic-graph.json'), cases.map(q=>({
  id:q.id,
  nodes:[{id:'SYN-'+q.id,type:'syntheticSource',version:'synthetic-tu-kg-v1'},
    ...histories.get(q.id).map(h=>({id:h.id,type:'syntheticHistory',candidate:h.key}))],
  edges:histories.get(q.id).flatMap(h=>[
    {from:h.id,relation:'documentedBy',to:h.sourceId,evidenceId:h.id},
    ...h.records.map(r=>({from:r.course,relation:'hasSyntheticStatus',to:h.id,state:r.state,evidenceId:h.id})),
  ]),
})));
for (const q of cases) for (const c of q.candidates) {
  assert.equal(new Set(c.history.records.map(r=>r.course)).size,c.history.records.length,q.id);
}

if (which === 'build') {
  console.log({nodes:g.nodes.length, edges:g.edges.length, facts:g.facts.length,
    families:60, dev:24, eval:96});
  process.exit(0);
}
assert(['dev','eval'].includes(which));
const runtime = resolve(process.env.TU_KG_RUNTIME ?? '.');
const {pipeline,env} = createRequire(resolve(runtime,'package.json'))('@huggingface/transformers');
env.cacheDir = resolve(runtime,'models');
const embedId = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';

const embedRevision = '2c4055b12046f11709e9df2c122e59ffbdc2f900';

const options = {device:'cpu',session_options:{intraOpNumThreads:6,interOpNumThreads:1}};
const embedding = await pipeline('feature-extraction',embedId,{...options,dtype:'q8',revision:embedRevision});
const generator = await createGenerator(runtime);
const { tokenCount } = generator;
const selected = cases.filter(q=>q.split===which);
const maxEvidenceTokens = 1100;
const maxPromptTokens = 1500;
const maxNew = 96;
const facts = [...compactFacts.values()];
const cache = resolve(runtime,'vectors-'+sha(JSON.stringify(facts.map(f=>f.embed))+embedRevision)+'.f32');
let vectors;
const embed = async inputs => (await embedding(inputs,{pooling:'mean',normalize:true})).data;
if (existsSync(cache)) {
  const data=readFileSync(cache);
  vectors=new Float32Array(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength));
} else {
  vectors=new Float32Array(facts.length*384);
  for(let i=0;i<facts.length;i+=24) vectors.set(await embed(facts.slice(i,i+24).map(f=>f.embed)),i*384);
  const {writeFileSync}=await import('node:fs');
  writeFileSync(cache,Buffer.from(vectors.buffer));
}
const dot = (a,b,offset) => a.reduce((n,v,i)=>n+v*b[offset+i],0);
const lookup = new Map();
for (const e of g.edges) {
  if (!lookup.has(e.from)) lookup.set(e.from,[]);
  lookup.get(e.from).push(e);
}
function graphRank(q) {
  const historiesByCourse = new Map();
  for (const h of histories.get(q.id)) for(const r of h.records) {
    if(!historiesByCourse.has(r.course)) historiesByCourse.set(r.course,[]);
    historiesByCourse.get(r.course).push(h);
  }
  return interleave(q.candidates.map(({input})=>{
    const root = lookup.get(input.module);
    const target = root.find(e=>e.relation==='hasPublishedCreditTarget');
    const slots = root.filter(e=>e.relation==='listsSlot');
    const focus = s=>lookup.get(s.to).some(e=>e.to===input.focus?.id);
    slots.sort((a,b)=>Number(focus(b))-Number(focus(a)));
    const expanded = slots.flatMap(s=>lookup.get(s.to)
      .filter(e=>['listsCourse','listsOption'].includes(e.relation))
      .flatMap(e=>historiesByCourse.get(e.to)??[])
      .filter(h=>h.key===input.key));
    return [compactFacts.get(target.evidenceId), ...expanded.slice(0,1),
      ...slots.map(s=>compactFacts.get(s.evidenceId))];
  }));
}
function interleave(lists) {
  const unique = new Map();
  for(let i=0;i<Math.max(...lists.map(a=>a.length));i++)
    for(const a of lists) if(a[i]&&!unique.has(a[i].id)) unique.set(a[i].id,a[i]);
  return [...unique.values()];
}
async function vectorRank(q) {
  const local = histories.get(q.id);
  const descriptions = q.candidates.map(({input:c})=>
    [c.module,c.label,'모듈 요구 학점 교과목 이수 이력',c.focus?.label,c.unknown].filter(Boolean).join(' '));
  const data = await embed([...descriptions,...local.map(f=>f.embed)]);
  return interleave(descriptions.map((_,i)=>{
    const v=data.subarray(i*384,(i+1)*384);
    const scored=facts.map((f,j)=>({f,value:dot(v,vectors,j*384),j}));
    scored.push(...local.map((f,j)=>({f,value:dot(v,data,(j+2)*384),j:j+facts.length})));
    return scored.sort((a,b)=>b.value-a.value||a.j-b.j).slice(0,48).map(x=>x.f);
  }));
}
function packet(rank, top) {
  const chosen = [];
  let tokens = 0;
  for (const f of rank) {
    if (chosen.length === top) break;
    const delta = tokenCount((chosen.length+1)+' '+f.text+'\n');
    if (tokens+delta>maxEvidenceTokens) break;
    chosen.push(f);
    tokens+=delta;
  }
  return {chosen,tokens};
}
const recall = (ids,gold) => Math.max(...gold.evidenceSets.map(s=>s.filter(i=>ids.has(i)).length/s.length));
const rankings = [];
for(const q of selected) {
  const start=performance.now();
  const v=await vectorRank(q);
  const mid=performance.now();
  const g=graphRank(q);
  rankings.push({q, v, g, time:{vector:mid-start,graph:performance.now()-mid}});
}
const tuning = (which === 'dev' ? [16,24,32] : []).map(top=>{
  const values = rankings.flatMap(({q,v,g})=>[v,g].flatMap(rank=>{
    const ids=new Set(packet(rank,top).chosen.map(f=>f.id));
    return q.candidates.map(c=>recall(ids,c.gold)===1);
  }));
  return {top, fullEvidence:values.filter(Boolean).length/values.length};
});
const configId=sha(['run.mjs','graph.mjs','cases.mjs','generate.mjs'].map(n=>readFileSync(new URL(n,import.meta.url),'utf8')).join('\n')+g.inputHash);
if(which==='dev') save(out('settings.json'),{configId,top:[...tuning].sort((a,b)=>b.fullEvidence-a.fullEvidence||a.top-b.top)[0].top,tuning,
  maxEvidenceTokens,maxPromptTokens,maxNew,embedId,embedRevision,genId,genRevision,backend:generator.backend});
const settings=json(out('settings.json'));
assert.equal(settings.configId,configId,'Implementation changed. Freeze settings again with dev.');

const system = 'Audit two synthetic module plans. TARGET is the required credits; SLOTS is the expected slot count. SLOT gives its credits then allowed course IDs (one is enough). HISTORY gives completed (+) and planned (-) courses. Count each slot once. Missing records mean unknown. PASS=meets scoped requirements; FAIL=known credit shortfall; HOLD=unverified. If TARGET or HISTORY or any required SLOT is missing, choose HOLD and report -1 for both numbers. When all facts are present, compare earned with TARGET. If earned is below TARGET, choose FAIL even for a nonzero policy. If earned meets TARGET and the policy number is nonzero, choose HOLD. Otherwise choose PASS. Always copy the policy number. Cite evidence line numbers for target, history and each relevant slot. Reply only with two lines in this format: P status earned remaining policy citation-list; Q status earned remaining policy citation-list. The initial P or Q is candidate ID. Use -1 for unknown numbers, 0 for no policy, comma-separated citations without brackets, or 0 for no citations.';
function prompt(q,records) {
  const user = q.candidates.map(({input:c})=>[
    c.key,c.module,c.label,'unresolved policy '+(c.unknown?unknownKinds.indexOf(c.unknown)+1:0),
    c.focus?'trace '+courses.get(c.focus.id)+' '+c.focus.label:'',
  ].join(' ')).join('\n')+
    '\nCompare current P and alternative Q '+(q.variant?'after a history change':'as given')+'.\n'+
    records.map((f,i)=>(i+1)+' '+f.text).join('\n');
  return [{role:'system',content:system}, {role:'user',content:'Example. P X unresolved policy 0. Q Y unresolved policy 1.\n1 X TARGET 3 SLOTS 1\n2 X SLOT 3 c2\n3 X HISTORY P c2+\n4 Y TARGET 2 SLOTS 1\n5 Y SLOT 2 c8\n6 Y HISTORY Q c8-'}, {role:'assistant',content:'P PASS 3 0 0 1,2,3\nQ FAIL 0 2 1 4,5,6'}, {role:'user',content:user}];
}
function parse(raw,records) {
  const byKey=new Map();
  for(const line of raw.trim().split(/\r?\n/u)) {
    const match=line.trim().match(/^([PQ]) (PASS|FAIL|HOLD) (-1|\d+) (-1|\d+) ([0-4]) (\d+(?:,\d+)*)$/u);
    if(!match || byKey.has(match[1])) continue;
    const [,key,status,earned,remaining,policy,citations]=match;
    const indices=citations.split(',').map(Number);
    const evidence=indices.filter(i=>i>0&&i<=records.length).map(i=>records[i-1].id);
    byKey.set(key,{key,status:{PASS:'P',FAIL:'F',HOLD:'U'}[status],earned:Number(earned),remaining:Number(remaining),
      unknown:unknownKinds[Number(policy)-1]??null,evidence,
      unsupported:indices.some(i=>i>records.length)});
  }
  return ['P','Q'].map(key=>byKey.get(key)??{key,status:'ERROR',evidence:[],error:'format'});
}
function verify(input, records, baseline) {
  const module=records.find(f=>f.type==='creditTarget'&&f.module===input.module);
  const history=records.find(f=>f.type==='history'&&f.key===input.key&&f.module===input.module);
  const slots=records.filter(f=>f.type==='roadmapSlot'&&f.module===input.module);
  const complete=module&&history&&slots.length===module.count&&slots.every(s=>s.options?.length);
  const done=new Set(history?.records.filter(r=>r.state==='completed').map(r=>r.course));
  const earned=complete?slots.reduce((n,r)=>n+(r.options.some(o=>done.has(o))?r.credits:0),0):-1;
  const remaining=complete?module.credits-earned:-1;
  const status=complete&&remaining>0?'F':!complete||input.unknown?'U':'P';
  const evidence=[module,history,...slots].filter(Boolean).map(f=>f.id);
  const same=baseline.status===status&&baseline.earned===earned&&baseline.remaining===remaining&&
    baseline.unknown===input.unknown&&!baseline.unsupported&&evidence.every(id=>baseline.evidence.includes(id));
  return {key:input.key,status,earned,remaining,evidence,unknown:input.unknown,
    action:same?'confirmed':complete?'corrected':'insufficient-retrieved-evidence',
    paths:slots.flatMap(s=>s.options.filter(o=>history?.records.some(r=>r.course===o))
      .map(o=>[input.module,s.id,o,history.id,s.sourceId]))};
}
const results=[];
for(const {q,v,g,time} of rankings) {
  const result={id:q.id,family:q.family,type:q.type,conditions:{}};
  for(const [mode, rank, plain, checked] of [['vector',v,'A','C'],['graph',g,'B','D']]) {
    const {chosen,tokens}=packet(rank,settings.top);
    const messages=prompt(q,chosen);
    const encoded=generator.promptTokens(messages);
    const inputTokens=tokenCount(encoded);
    assert(inputTokens<=maxPromptTokens,{id:q.id,inputTokens});
    const beg=performance.now();
    let raw='', error=null, scores;
    try {
      raw=await generator.generate(encoded,maxNew);
      scores=parse(raw,chosen);
    } catch(e) {
      error=String(e);
      scores=['P','Q'].map(key=>({key,status:'ERROR',evidence:[],error:'generation'}));
    }
    const generationMs=performance.now()-beg;
    const checkTime=performance.now();
    const verified=q.candidates.map((c,i)=>verify(c.input,chosen,scores[i]));
    const verificationMs=performance.now()-checkTime;
    const common={evidence:chosen.map(f=>f.id),inputTokens,evidenceTokens:tokens,outputTokens:raw?tokenCount(raw):0,
      retrievalMs:time[mode],generationMs};
    result.conditions[plain]={...common,raw,error,answers:scores};
    result.conditions[checked]={...common,verificationMs,answers:verified};
  }
  results.push(result);
  save(out(which+'-results.json'),results);
  console.log(which, results.length+'/'+selected.length,q.id);
}

await generator.dispose();
