import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

export const sha = data => createHash('sha256').update(data).digest('hex');
export const json = url => JSON.parse(readFileSync(url, 'utf8'));
export const save = (url, data) => writeFileSync(url, JSON.stringify(data, null, 2) + '\n');
export const out = name => new URL('./artifacts/' + name, import.meta.url);
const input = new URL('../../data/tu-2026/curriculum.json', import.meta.url);
export const catalog = json(input);
export const inputHash = sha(readFileSync(input));
export const modules = new Map(catalog.modules.map(m => [m.moduleId, m]));
export const rows = new Map(catalog.modules.map(m => [m.moduleId, []]));
const course = (dep, label) => 'N-' + sha(dep + '\0' + label.normalize('NFC').trim()).slice(0, 14);

export function graph() {
  const nodes = new Map();
  const edges = [];
  const facts = [];
  function node(id, type, data = {}) {
    if (!nodes.has(id)) nodes.set(id, {id, type, ...data});
  }
  function edge(from, relation, to, evidenceId) {
    assert(nodes.has(from) && nodes.has(to), from + ' ' + to);
    edges.push({from, relation, to, evidenceId});
  }
  function source(url) {
    const id = 'SRC-' + (url.split('#')[1] ?? 'GUIDE');
    node(id, 'source', {url, version: catalog.version, retrievedOn: catalog.retrievedOn,
      htmlSha256: catalog.sourceHtmlSha256});
    return id;
  }
  function fact(id, type, text, sourceId, location) {
    facts.push({id, type, text, sourceId, location});
  }
  const guide = source(catalog.sourceUrl);
  for (const c of catalog.colleges) {
    node(c.collegeId, 'college', {label: c.college});
    fact(c.collegeId, 'college', c.college, guide, c.college);
    edge(c.collegeId, 'documentedBy', guide, c.collegeId);
  }
  for (const d of catalog.departments) {
    node(d.departmentId, 'department', {label: d.department});
    fact(d.departmentId, 'department', d.college + ' ' + d.department, guide, d.department);
    edge(d.collegeId, 'containsDepartment', d.departmentId, d.departmentId);
    edge(d.departmentId, 'documentedBy', guide, d.departmentId);
  }
  for (const m of catalog.modules) {
    const id = m.moduleId;
    const src = source(m.sourceUrl);
    node(id, 'module', {label: m.module});
    node('C-' + id, 'publishedCreditTarget', {credits: m.publishedCredits});
    fact(id, 'creditTarget', [id, m.department, m.module, 'TARGET', m.publishedCredits].join(' '), src, 'hero .stats');
    edge(m.departmentId, 'containsModule', id, id);
    edge(id, 'hasPublishedCreditTarget', 'C-' + id, id);
    edge('C-' + id, 'documentedBy', src, id);
  }
  for (const r of catalog.moduleCourses) {
    const id = r.courseRowId;
    const choice = r.choiceGroup && r.courseNameRaw.match(/^(.+?)\s+중\s*1개(?:\s+교과목)?$/u);
    const labels = !r.choiceGroup ? [r.courseNameRaw] : choice ? choice[1].split('·') : [];
    const options = labels.map(label => ({label, id: course(r.departmentId, label)}));
    rows.get(r.moduleId).push({...r, options});
    node(id, 'roadmapSlot', {credits: r.credits, sourceLabel: r.courseNameRaw,
      selection: choice ? 'one-of' : r.choiceGroup ? 'unconfirmed' : 'listed-course',
      recommendedYear: r.year, recommendedSemester: r.semester});
    fact(id, 'roadmapSlot', [
      id, r.moduleId, r.department, r.module, 'SLOT', r.credits, r.courseNameRaw,
      options.map(o => o.id).join('|'),
    ].join(' '), source(r.sourceUrl), 'timeline / ' + r.yearRaw + ' / ' + r.semester + ' / ' + id);
    edge(r.moduleId, 'listsSlot', id, id);
    for (const o of options) {
      node(o.id, 'courseLabel', {label: o.label, departmentScope: r.departmentId,
        identity: 'exact scoped label, official code unconfirmed'});
      edge(id, r.choiceGroup ? 'listsOption' : 'listsCourse', o.id, id);
    }
    edge(id, 'documentedBy', source(r.sourceUrl), id);
  }
  const ids = new Set(facts.map(f => f.id));
  assert.equal(ids.size, facts.length);
  assert(edges.every(e => ids.has(e.evidenceId)));
  for (const m of modules.values()) {
    const slots = rows.get(m.moduleId);
    assert.equal(slots.length, m.roadmapRowCount);
    assert.equal(slots.reduce((sum, r) => sum + r.credits, 0), m.publishedCredits);
  }
  return {catalogVersion: catalog.version, inputHash, nodes: [...nodes.values()], edges, facts};
}
