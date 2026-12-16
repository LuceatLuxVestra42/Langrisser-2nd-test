import { lianaCastingInput } from './liana-casting-input.mjs';
import assert from 'node:assert/strict';
import { readFile, writeFile, copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { readLanceGoldSource } from './hero-16-integrated-publication-contract.mjs';
import { historicalLanceLevelReferences } from './validate-casting-law-template-level-references.mjs';
import { validateCastingLawLevelUpRawDetailsData } from './validate-casting-law-levelup-raw-details.mjs';

const read = async (path) => lianaCastingInput(path, JSON.parse(await readFile(path, 'utf8')));
const original = {
  evidence: await read('evidence/source/jobs/casting-law-levelup-raw-details.v1.json'),
  canonical: await read('canonical/casting-law-levelup-raw-details.v1.json'),
  references: await read('canonical/casting-law-template-level-references.v1.json'),
  materials: await read('canonical/casting-law-levelup-material-references.v1.json'),
};
const fresh = () => structuredClone(original);
const cases = [
  ['LevelUp ID missing', d => { d.evidence.records.pop(); d.canonical.records.pop(); d.canonical.sourceOrder.pop(); }],
  ['unexpected ID', d => { d.evidence.records[0].levelUpInfoId = 99999; }],
  ['duplicate ID', d => { d.evidence.records[1].levelUpInfoId = d.evidence.records[0].levelUpInfoId; }],
  ['Name mutation', d => { d.evidence.records[0].rawFields.Name += '改'; }],
  ['GoldCost mutation', d => { d.evidence.records[0].rawFields.LevelUpGoldCost += 1; }],
  ['GoldCost type', d => { d.evidence.records[0].rawFields.LevelUpGoldCost = String(d.evidence.records[0].rawFields.LevelUpGoldCost); }],
  ['source commit pin', d => { d.evidence.sourceSnapshot.commit = '0'.repeat(40); }],
  ['source blob pin', d => { d.evidence.source.blobSha1 = '0'.repeat(40); }],
  ['source SHA-256 pin', d => { d.evidence.source.sha256 = '0'.repeat(64); }],
  ['record index', d => { d.evidence.records[0].sourceArrayIndex += 1; }],
  ['record locator', d => { d.evidence.records[0].recordLocator = 'wrong'; }],
  ['source ordering', d => { d.evidence.records.reverse(); }],
  ['canonical ordering', d => { d.canonical.records.reverse(); }],
  ['canonical and evidence joint corruption', d => { d.evidence.records[0].rawFields.Name = 'same wrong value'; d.canonical.records[0].rawFields.Name = 'same wrong value'; }],
  ['Property field auto-admission', d => { d.canonical.records[0].Property1_ID = 1; }],
  ['previous-Level relation promotion', d => { d.canonical.records[0].preCastingLawLevelId = 65; }],
  ['runtime gold consumption claim', d => { d.canonical.records[0].goldConsumed = true; }],
  ['publication flag', d => { d.canonical.records[0].published = true; }],
  ['Template-LevelUp relation damaged', d => { d.references.records.pop(); }],
  ['material rows damaged', d => { d.materials.records.pop(); }],
  ['ItemInfo endpoint population damaged', d => { d.materials.itemEndpoints.pop(); }],
  ['non-admitted inventory marked admitted', d => { d.evidence.records[0].fieldInventory.find(f => f.field === 'Property1_ID').admitted = true; }],
  ['field state falsified', d => { d.evidence.records[0].fieldInventory.find(f => f.field === 'PreCastingLawLevelID').state = 'PRESENT'; }],
];
validateCastingLawLevelUpRawDetailsData(original);
for (const [label, mutate] of cases) {
  const data = fresh();
  mutate(data);
  assert.throws(() => validateCastingLawLevelUpRawDetailsData(data), undefined, `must reject ${label}`);
}
console.log(`Casting Law LevelUp raw-detail negative controls: PASS (${cases.length})`);

const ownerPath = 'canonical/casting-law-levelup-raw-details.v1.json';
const claimPath = 'evidence/source/jobs/casting-law-template10-levelup-gold.v1.json';
const referencesPath = 'canonical/casting-law-template-level-references.v1.json';
const parse = async path => JSON.parse(await readFile(path, 'utf8'));
const owner = await parse(ownerPath);
const evidence = await parse(claimPath);
const cli = resolve('tools/validate-casting-law-levelup-raw-details.mjs');
const success = [
  'Casting Law LevelUp raw details: PASS (records=50; reference rows=50; existing material rows=115; ItemInfo endpoints=18; raw values only)',
  'Casting Law Template 10 LevelUpGoldCost: PASS (10 existing endpoints; 2 existing Hero references; internal only)',
  'Casting Law remaining 15 templates LevelUpGoldCost: PASS (150 existing endpoints; 477 existing Hero references; internal only)',
  '',
].join('\n');
const mutations = [
  ['T10_TEMPLATE_LOCATOR', (_, e) => { e.templateLocator = e.templateSource.path + '#/2'; }],
  ['T10_TEMPLATE_LOCATOR', (_, e) => { e.records[0].slotLocator = e.templateLocator + '/CastingLawLevelUpInfoList/1'; }],
  ['T10_LEVEL_LOCATOR', (_, e) => { e.records[0].valueLocator = e.levelSource.path + '#/10/LevelUpGoldCost'; }],
  ['T10_HERO_ATTRIBUTION', (_, e) => { e.heroReferences[0].evidenceProvenance = e.heroReferences[1].evidenceProvenance; }],
  ['T10_SOURCE_PROJECTION', (d, e) => { d.records[90].rawFields.LevelUpGoldCost++; e.records[0].LevelUpGoldCost++; }],
  ['T10_OWNER_ORDER', d => {
    for (const list of [d.sourceOrder, d.records]) [list[90], list[91]] = [list[91], list[90]];
  }],
  ['T10_OWNER_ORDER', d => {
    d.sourceOrder[91] = d.sourceOrder[90];
    d.records[91] = structuredClone(d.records[90]);
  }],
  ['T10_OWNER_ORDER', d => { d.records[90].provenance = d.records[91].provenance; }],
  ['T10_POPULATION', d => { d.records.splice(99, 1); d.sourceOrder.splice(99, 1); }],
  ['T10_POPULATION', d => { d.records.splice(100, 0, d.records[90]); d.sourceOrder.splice(100, 0, 46); }],
  ['T10_FIELD_SET', d => { d.records[90].rawFields.Name = '智力剑LV 1'; }],
  ['T10_FIELD_SET', d => { d.records[90].rawFields.LevelupMaterialsCost = []; }],
  ['T10_PRIOR_OWNER', d => { d.records[89].rawFields.LevelUpGoldCost++; }],
  ['T10_EVIDENCE_BYTES', (_, e) => { e.extra = true; }],
];
const batchPath = 'evidence/source/jobs/casting-law-remaining15-levelup-gold.v1.json';
const batch = await parse(batchPath);
const replaceId = (d, index, id) => {
  d.sourceOrder[index] = d.records[index].levelUpInfoId = d.records[index].rawFields.ID = id;
};
const partial = d => { d.records.pop(); d.sourceOrder.pop(); };
const extra = d => {
  d.records.push(structuredClone(d.records[100]));
  d.sourceOrder.push(31);
  replaceId(d, 250, 31);
};
const hero20 = (e, id, slot) => {
  const path = 'evidence/source/jobs/hero-casting-law-template-references-17-18-20-21-30.v1.json';
  const hit = e.templates.find(t => t.templateId === id).heroReferences.find(
    r => r.evidenceProvenance === path + '#/heroRecords/2/fields/CastingLawTemplates_ID/' + slot);
  assert.ok(hit);
  return hit;
};
const batchCases = [
  ['B15_TEMPLATE_LOCATOR', (_, e) => { e.templates[0].templateLocator = e.templateSource.path + '#/9'; }],
  ['B15_TEMPLATE_LOCATOR', (_, e) => { e.records[0].slotLocator = e.records[1].slotLocator; }],
  ['B15_LEVEL_LOCATOR', (_, e) => { e.records[0].valueLocator = e.levelSource.path + '#/45/LevelUpGoldCost'; }],
  ['B15_OWNER_ORDER', d => replaceId(d, 100, 46)],
  ['B15_OWNER_ORDER', d => replaceId(d, 101, 11)],
  ['B15_OWNER_ORDER', d => replaceId(d, 100, 31)],
  ['B15_OWNER_ORDER', d => {
    for (const list of [d.sourceOrder, d.records]) [list[100], list[101]] = [list[101], list[100]];
  }],
  ['B15_POPULATION', partial],
  ['B15_POPULATION', extra],
  ['B15_POPULATION', d => { d.sourceOrder.length = d.records.length = 100; }],
  ['B15_HERO_ATTRIBUTION', (_, e) => {
    hero20(e, 3, 0).evidenceProvenance = evidence.heroReferences[0].evidenceProvenance;
  }],
  ['B15_HERO_ATTRIBUTION', (_, e) => {
    const a = hero20(e, 29, 2), b = hero20(e, 32, 3);
    [a.evidenceProvenance, b.evidenceProvenance] = [b.evidenceProvenance, a.evidenceProvenance];
  }],
  ['B15_SOURCE_PROJECTION', (d, e) => { d.records[100].rawFields.LevelUpGoldCost++; e.records[0].LevelUpGoldCost++; }],
  ['B15_FIELD_SET', d => { d.records[249].rawFields.Name = 'extra'; }],
  ['B15_EVIDENCE_BYTES', (_, e) => { e.extra = true; }],
];
const cwd = await mkdtemp(join(tmpdir(), 'casting-law-t10-'));
const invoke = () => spawnSync(process.execPath, [cli], { cwd, encoding:'utf8' });
try {
  const heroSources = new Set(batch.templates.flatMap(t =>
    t.heroReferences.map(r => r.evidenceProvenance.split('#')[0])));
  assert.equal(heroSources.size, 8);
  for (const path of [ownerPath, claimPath, referencesPath, batchPath, ...heroSources,
    'canonical/hero-casting-law-template-references.v1.json',
    'canonical/casting-law-levelup-material-references.v1.json',
    'evidence/source/jobs/casting-law-levelup-raw-details.v1.json',
    'canonical/hero-identities.v1.json']) {
    await mkdir(dirname(join(cwd, path)), { recursive:true });
    await copyFile(path, join(cwd, path));
  }
  const clean = invoke();
  assert.deepEqual([clean.status, clean.stdout, clean.stderr], [0, success, '']);
  for (const [code, mutate] of [...mutations, ...batchCases]) {
    const d = structuredClone(owner), e = structuredClone(evidence);
    const b = structuredClone(batch);
    mutate(d, code.startsWith('B15_') ? b : e);
    await writeFile(join(cwd, batchPath), JSON.stringify(b, null, 2) + '\n');
    await writeFile(join(cwd, ownerPath), JSON.stringify(d, null, 2) + '\n');
    await writeFile(join(cwd, claimPath), JSON.stringify(e, null, 2) + '\n');
    const result = invoke();
    assert.equal(result.status, 1, code);
    assert.equal(result.stdout, '', code);
    assert.ok(result.stderr.startsWith('Casting Law LevelUp raw-detail validation failed [' + code + ']: '), result.stderr);
  }
} finally {
  await rm(cwd, {recursive:true, force:true});
}

const pastReferences = historicalLanceLevelReferences(await parse(referencesPath));
const reader = (costs, historical = false) => path => {
  if (path === ownerPath) return costs;
  if (historical && path === referencesPath) return pastReferences;
  return parse(path);
};
const past = { ...owner, sourceOrder:owner.sourceOrder.slice(0,90), records:owner.records.slice(0,90) };
const slots = await readLanceGoldSource(reader(owner));
assert.deepEqual(await readLanceGoldSource(reader(past, true), 'historical'), slots);
assert.deepEqual(await readLanceGoldSource(reader(owner, true), 'historical'), slots);
await assert.rejects(() => readLanceGoldSource(reader(past)), {message:'Lance gold cost population mismatch'});
const wrong = structuredClone(owner);
assert.ok(!owner.sourceOrder.includes(31));
replaceId(wrong, 90, 31);
const swapped = structuredClone(owner);
const [a,b] = swapped.records.slice(50,52).map(row => row.rawFields);
assert.notEqual(a.LevelUpGoldCost, b.LevelUpGoldCost);
[a.LevelUpGoldCost,b.LevelUpGoldCost] = [b.LevelUpGoldCost,a.LevelUpGoldCost];
for (const mode of ['historical', 'production']) {
  await assert.rejects(() => readLanceGoldSource(reader(wrong, mode === 'historical'), mode),
    {message:'Lance gold Template 10 cost suffix mismatch'});
  await assert.rejects(() => readLanceGoldSource(reader(swapped, mode === 'historical'), mode),
    {message:'Lance gold level cost mismatch'});
}
console.log(`Casting Law Template 10: PASS (${mutations.length} CLI mutations; historical and production Lance costs)`);

const base = { ...owner, sourceOrder:owner.sourceOrder.slice(0,100), records:owner.records.slice(0,100) };
assert.deepEqual(await readLanceGoldSource(reader(base, true), 'historical'), slots);
await assert.rejects(() => readLanceGoldSource(reader(base)), {message:'Lance gold cost population mismatch'});
for (const mode of ['historical', 'production']) {
  for (const [code, mutate] of [
    ['cost population', partial],
    ['cost population', extra],
    ['cost population', d => replaceId(d, 100, 46)],
    ['cost population', d => { d.records.length = d.sourceOrder.length = 99; }],
    ['remaining 15 cost suffix', d => replaceId(d, 100, 31)],
    ['remaining 15 cost suffix', d => { d.records[249].provenance = d.records[248].provenance; }],
    ['remaining 15 cost suffix', d => { d.records[249].rawFields.LevelUpGoldCost++; }],
  ]) {
    const changed = structuredClone(owner);
    mutate(changed);
    await assert.rejects(() => readLanceGoldSource(reader(changed, mode === 'historical'), mode),
      {message:'Lance gold ' + code + ' mismatch'});
  }
}
console.log(`Casting Law remaining 15: PASS (${batchCases.length} CLI mutations; historical 90/100/250 and production 250)`);
