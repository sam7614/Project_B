import assert from 'node:assert/strict';
import { modules, rows } from './graph.mjs';

export const types = ['credits', 'multihop', 'violation', 'unknown'];
export const unknownKinds = ['offering', 'prerequisite', 'substitution', 'double-counting'];
const order = [...modules.values()].sort((a,b) => a.moduleId.localeCompare(b.moduleId, 'en'));
const used = new Set();
const available = m => !used.has(m.moduleId) && rows.get(m.moduleId).length >= 2
  && rows.get(m.moduleId).every(r => r.options.length);
const entries = m => rows.get(m.moduleId);
const common = (p,q) => entries(p).flatMap(r => r.options)
  .find(o => entries(q).some(r => r.options.some(x => x.id === o.id)));

export function makeCases() {
  used.clear();
  const families = [];
  for (const type of ['multihop', 'violation', 'credits', 'unknown']) {
    for (let i = 0; i < 15; i++) {
      const colleges = [...new Set(order.map(m => m.collegeId))];
      const college = colleges[i % colleges.length];
      const choices = order.filter(m => m.collegeId === college && available(m));
      const preferred = type === 'violation' ? choices.filter(m => entries(m).some(r => r.choiceGroup)) : [];
      let pair;
      for (const p of [...preferred, ...choices, ...order.filter(available)]) {
        const q = [...choices, ...order.filter(available)].find(m => m.moduleId !== p.moduleId &&
          (type !== 'multihop' || common(p,m)));
        if (q) { pair = [p,q]; break; }
      }
      assert(pair, type + i);
      pair.forEach(m => used.add(m.moduleId));
      const family = type + '-' + String(i + 1).padStart(2, '0');
      const split = [1,6,11].includes(i) ? 'dev' : 'eval';
      const focus = type === 'multihop' ? common(...pair) : null;
      for (let variant = 0; variant < 2; variant++) {
        const id = family + '-q' + (variant + 1);
        const candidates = pair.map((m,j) => {
          const key = 'PQ'[j];
          const slots = entries(m);
          const other = (j + i) % 2;
          const incomplete = type === 'violation' ? (variant === 0 || other === 0)
            : type === 'unknown' ? (variant === 1 && other === 0) : other === variant;
          const slotForFocus = slots.find(r => r.options.some(o => o.id === focus?.id));
          const drop = incomplete && (slots.find(r => r.choiceGroup && r !== slotForFocus) ??
            slots.find(r => r !== slotForFocus));
          const records = slots.map(r => {
            const option = r.options.find(o => o.id === focus?.id) ?? r.options[(variant + j) % r.options.length];
            return {course: option.id, label: option.label, state: r === drop ? 'planned' : 'completed'};
          });
          const unknown = type === 'unknown' ? unknownKinds[i % unknownKinds.length] : null;
          const historyId = id + '-' + key + '-history';
          const earned = m.publishedCredits - (drop ? drop.credits : 0);
          const evidence = [m.moduleId, historyId, ...slots.map(r => r.courseRowId)];
          const focusRow = slotForFocus?.courseRowId ?? null;
          return {
            input: {key, module: m.moduleId, label: m.module, historyId, unknown, focus},
            history: {id: historyId, version: 'synthetic-tu-kg-v1', candidate: key, module: m.moduleId, records},
            gold: {key, status: drop ? 'F' : unknown ? 'U' : 'P', earned, remaining: m.publishedCredits - earned,
              unknown, evidenceSets: [evidence], focusRow,
              paths: slots.map(r => [m.moduleId, r.courseRowId,
                (r.options.find(o => o.id === focus?.id) ?? r.options[(variant+j) % r.options.length]).id,
                historyId, 'SRC-' + m.moduleId])},
          };
        });
        families.push({id, family, split, type, variant, candidates});
      }
    }
  }
  assert.equal(used.size, 120);
  assert.equal(families.filter(q => q.split === 'dev').length, 24);
  assert.equal(families.filter(q => q.split === 'eval').length, 96);
  return families;
}
