import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { catalog,json,out,save } from './graph.mjs';

const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE modules(id TEXT PRIMARY KEY); CREATE TABLE slots(id TEXT PRIMARY KEY, module TEXT, ordinal INTEGER); CREATE TABLE options(slot TEXT, course TEXT); CREATE TABLE history(query TEXT, candidate TEXT, course TEXT, id TEXT);');
const graph=json(out('graph.json'));
const scenarios=json(out('scenarios.json')).filter(s=>s.split==='eval');
const moduleRow=db.prepare('INSERT INTO modules VALUES (?)');
const slotRow=db.prepare('INSERT INTO slots VALUES (?, ?, ?)');
const optionRow=db.prepare('INSERT INTO options VALUES (?, ?)');
const historyRow=db.prepare('INSERT INTO history VALUES (?, ?, ?, ?)');
for(const m of catalog.modules) moduleRow.run(m.moduleId);
for(const [index,r] of catalog.moduleCourses.entries()) slotRow.run(r.courseRowId,r.moduleId,index);
for(const e of graph.edges.filter(e=>['listsCourse','listsOption'].includes(e.relation))) optionRow.run(e.from,e.to);
for(const q of scenarios) for(const c of q.candidates) for(const record of c.history.records)
  historyRow.run(q.id,c.input.key,record.course,c.history.id);
const target=db.prepare('SELECT id FROM modules WHERE id = ?');
const slots=db.prepare('SELECT id FROM slots WHERE module = ? ORDER BY EXISTS (SELECT 1 FROM options WHERE slot = slots.id AND course = ?) DESC, ordinal');
const history=db.prepare('SELECT DISTINCT history.id FROM history JOIN options USING(course) JOIN slots ON slots.id = options.slot WHERE query = ? AND candidate = ? AND module = ?');
const results=json(out('eval-results.json'));
assert.equal(results.length,scenarios.length);
const comparison=scenarios.map((q,i)=>{
  const rankings=q.candidates.map(({input:c})=>[
    target.get(c.module).id,
    history.get(q.id,c.key,c.module)?.id,
    ...slots.all(c.module,c.focus?.id??null).map(s=>s.id),
  ]);
  const merged=new Set();
  for(let n=0;n<Math.max(...rankings.map(r=>r.length));n++)
    for(const rank of rankings) if(rank[n]) merged.add(rank[n]);
  assert.equal(results[i].id,q.id);
  const evidence=results[i].conditions.B.evidence;
  const join=[...merged].slice(0,evidence.length);
  return {id:q.id,identical:join.length===evidence.length&&join.every((e,j)=>e===evidence[j]),join};
});
const identical=comparison.filter(c=>c.identical).length;
save(out('join-reference.json'),{queries:comparison.length,identical,comparison});
console.log({queries:comparison.length,identical});
