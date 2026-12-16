import { lianaCastingInput } from './liana-casting-input.mjs';
import assert from 'node:assert/strict';
import { readFile, writeFile, copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { validateCastingLawLevelUpPropertyRawDetailsData } from './validate-casting-law-levelup-property-raw-details.mjs';

const read = async path => lianaCastingInput(path, JSON.parse(await readFile(path, 'utf8')));
const original = {
  evidence: await read('evidence/source/jobs/casting-law-levelup-property-raw-details.v1.json'),
  canonical: await read('canonical/casting-law-levelup-property-raw-details.v1.json'),
  references: await read('canonical/casting-law-template-level-references.v1.json'),
  templates: await read('canonical/casting-law-template-raw-details.v1.json'),
  rawDetails: await read('canonical/casting-law-levelup-raw-details.v1.json'),
  rawEvidence: await read('evidence/source/jobs/casting-law-levelup-raw-details.v1.json'),
  previous: await read('canonical/casting-law-levelup-previous-level-references.v1.json'),
  materials: await read('canonical/casting-law-levelup-material-references.v1.json'),
};
const fresh = () => structuredClone(original);
const observation = (data, recordIndex, field) => data.evidence.sourceFieldInventory.records[recordIndex].propertyObservations.find(x => x.field === field);
const canonicalProperty = (data, recordIndex, field) => data.canonical.records[recordIndex].properties.find(x => x.field === field);
const cases = [
  ['selected record missing', d => { d.evidence.sourceFieldInventory.records.pop(); }],
  ['unselected identity substituted', d => { d.evidence.sourceFieldInventory.records[0].levelUpInfoId = 99999; }],
  ['duplicate selected identity', d => { d.evidence.sourceFieldInventory.records[1].levelUpInfoId = d.evidence.sourceFieldInventory.records[0].levelUpInfoId; }],
  ['source index altered', d => { d.evidence.sourceFieldInventory.records[0].sourceArrayIndex += 1; }],
  ['record locator altered', d => { d.evidence.sourceFieldInventory.records[0].recordLocator = 'wrong'; }],
  ['source commit pin altered', d => { d.evidence.sourceSnapshot.commit = '0'.repeat(40); }],
  ['Source blob pin altered', d => { d.evidence.source.blobSha1 = '0'.repeat(40); }],
  ['Source SHA-256 altered', d => { d.evidence.source.sha256 = '0'.repeat(64); }],
  ['Property field name altered', d => { observation(d,0,'Property1_ID').field = 'Property2_ID'; }],
  ['Property ID and Value exchanged', d => { observation(d,0,'Property1_ID').rawValue = observation(d,0,'Property1_Value').rawValue; }],
  ['present raw value altered', d => { observation(d,0,'Property1_Value').rawValue += 1; }],
  ['raw value type altered', d => { observation(d,0,'Property1_Value').rawValue = String(observation(d,0,'Property1_Value').rawValue); }],
  ['present key falsely marked absent', d => { const x=observation(d,0,'Property1_ID');x.keyPresent=false;x.state='ABSENT';x.sourceType='absent';delete x.rawValue; }],
  ['ABSENT Value fabricated', d => { observation(d,10,'Property2_Value').rawValue=0; }],
  ['ABSENT converted to ZERO', d => { const x=observation(d,10,'Property2_Value');x.keyPresent=true;x.state='ZERO';x.sourceType='number';x.rawValue=0; }],
  ['ZERO recorded as ordinary PRESENT', d => { const x=observation(d,0,'Property1_ID');x.state='ZERO'; }],
  ['ABSENT converted to NULL', d => { const x=observation(d,10,'Property2_Value');x.keyPresent=true;x.state='NULL';x.sourceType='null';x.rawValue=null; }],
  ['field locator altered', d => { observation(d,0,'Property1_ID').fieldLocator='wrong'; }],
  ['field order changed', d => { d.evidence.sourceFieldInventory.records[0].propertyObservations.reverse(); }],
  ['Source Selection order changed', d => { d.canonical.sourceOrder.reverse(); }],
  ['canonical omits ID-only raw observation', d => { delete canonicalProperty(d,10,'Property2_Value').keyPresent; }],
  ['canonical invents missing paired Value', d => { const x=canonicalProperty(d,10,'Property2_Value');x.keyPresent=true;x.state='ZERO';x.sourceType='number';x.rawValue=0; }],
  ['canonical original value mutation', d => { canonicalProperty(d,0,'Property1_Value').rawValue += 1; }],
  ['Evidence and Canonical simultaneous corruption', d => { observation(d,0,'Property1_Value').rawValue=999;canonicalProperty(d,0,'Property1_Value').rawValue=999; }],
  ['key-present count confused with state count', d => { d.evidence.sourceFieldInventory.fieldSummary[3].stateCounts.PRESENT += 1; }],
  ['key-absent summary altered', d => { d.evidence.sourceFieldInventory.fieldSummary[5].keyAbsentCount -= 1; }],
  ['state count forced to match older summary', d => { d.evidence.sourceFieldInventory.fieldSummary[6].stateCounts.PRESENT = 50;d.evidence.sourceFieldInventory.fieldSummary[6].stateCounts.ABSENT = 0; }],
  ['ID-only pair omitted from pair summary', d => { d.evidence.sourceFieldInventory.pairSummary[3].idOnly=0; }],
  ['Property meaning admitted', d => { d.canonical.records[0].properties[0].meaning='Attack'; }],
  ['external Property JOIN added', d => { d.canonical.records[0].properties[0].propertyIdentityId=1; }],
  ['unit or scale admitted', d => { d.canonical.records[0].properties[1].unit='percent'; }],
  ['runtime formula added', d => { d.canonical.records[0].properties[1].formula='value*100'; }],
  ['publication field added', d => { d.canonical.records[0].properties[0].published=true; }],
  ['Template Raw Detail regression', d => { d.templates.records.pop(); }],
  ['Template-LevelUp reference regression', d => { d.references.records.pop(); }],
  ['LevelUp Raw Detail regression', d => { d.rawDetails.records.pop(); }],
  ['Previous-Level reference regression', d => { d.previous.records.pop(); }],
  ['material row regression', d => { d.materials.records.pop(); }],
  ['ItemInfo endpoint regression', d => { d.materials.itemEndpoints.pop(); }],
  ['prior inventory state mismatch', d => { d.rawEvidence.records[0].fieldInventory.find(x=>x.field==='Property1_ID').state='ZERO'; }],
];

validateCastingLawLevelUpPropertyRawDetailsData(original);
for (const [label, mutate] of cases) {
  const data=fresh(); mutate(data);
  assert.throws(() => validateCastingLawLevelUpPropertyRawDetailsData(data), undefined, `must reject ${label}`);
}
console.log(`Casting Law LevelUp Property raw-detail negative controls: PASS (${cases.length} mutation cases; key-presence/state/value/type and regression boundaries)`);

const replacement = structuredClone(original);
const sharedLevels = JSON.parse(await readFile('canonical/casting-law-template-level-references.v1.json', 'utf8'));
replacement.references.records[0] = sharedLevels.records.find(row => row.templateId === 1 && row.sourceArrayIndex === 0);
assert.equal(replacement.references.records[0].levelUpInfoId, 1);
assert.equal(replacement.references.records.length, 50);
assert.throws(() => validateCastingLawLevelUpPropertyRawDetailsData(replacement), /SELECTION/);

// Run the actual CLI against complete, isolated inputs. The original data
// validator above intentionally sees only Liana's 50-record selection.
const ownerPath = 'canonical/casting-law-levelup-property-raw-details.v1.json';
const evidencePath = 'evidence/source/jobs/casting-law-template9-levelup-property-raw-details.v1.json';
const heroPath = 'canonical/hero-casting-law-template-references.v1.json';
const heroSource = 'evidence/source/jobs/hero-casting-law-template-references-99168-through-99217-fifty.v1.json';
const parse = async path => JSON.parse(await readFile(path, 'utf8'));
const owner = await parse(ownerPath), claims = await parse(evidencePath);
assert.deepEqual(original.canonical, {
  ...owner, records: owner.records.slice(0,50), sourceOrder: owner.sourceOrder.slice(0,50),
});
const peer = (await parse(heroPath)).records[919];
assert.deepEqual([peer.heroId, peer.templateId, peer.sourceArrayIndex, peer.evidenceProvenance],
  [99209, 10, 1, heroSource + '#/heroRecords/41/fields/CastingLawTemplates_ID/1']);

const both = (index, patch) => (d, e) => {
  Object.assign(d.records[50].properties[index], patch);
  Object.assign(e.records[0].propertyObservations[index], patch);
};
const mutations = [
  ['T9_PROPERTY_TEMPLATE_LOCATOR', (_, e) => { e.templateLocator = e.templateSource.path + '#/9'; }],
  ['T9_PROPERTY_LEVEL_LOCATOR', (_, e) => { e.records[0].levelLocator = e.levelSource.path + '#/45'; }],
  ['T9_PROPERTY_LEVEL_LOCATOR', d => { d.records[50].sourceArrayIndex = 0; }],
  ['T9_PROPERTY_HERO_ATTRIBUTION', (_, e) => { e.heroReference.evidenceProvenance = peer.evidenceProvenance; }],
  ['T9_PROPERTY_PRESENCE', both(4, {keyPresent:true, state:'ZERO', sourceType:'number', rawValue:0})],
  ['T9_PROPERTY_TYPE', both(1, {sourceType:'string', rawValue:'20'})],
  ['T9_PROPERTY_SOURCE_PROJECTION', both(1, {rawValue:21})],
  ['T9_PROPERTY_ORDER', d => {
    d.records[51] = structuredClone(d.records[50]);
    d.sourceOrder[51] = d.sourceOrder[50];
  }],
  ['T9_PROPERTY_POPULATION', d => { d.records.splice(59, 1); d.sourceOrder.splice(59, 1); }],
  ['T9_PROPERTY_PARITY', d => { d.records[59].properties[11].evidenceProvenance = d.records[59].properties[10].evidenceProvenance; }],
  ['T9_PROPERTY_EVIDENCE_BYTES', (_, e) => { e.extra = true; }],
  ['CANONICAL_PARITY', d => { d.records[0].properties[0].rawValue++; }],
];
const batchPath = 'evidence/source/jobs/casting-law-remaining19-levelup-property-raw-details.v1.json';
const batch = await parse(batchPath);
const referencePath = 'canonical/casting-law-template-level-references.v1.json';
const t46 = 170, t50 = 180;
assert.deepEqual([batch.records[t46].levelUpInfoId, batch.records[t50].levelUpInfoId], [226, 246]);
const values = row => row.propertyObservations.map(({fieldLocator, ...observation}) => observation);
assert.deepEqual(values(batch.records[t46]), values(batch.records[t50]));
assert.equal(batch.records[t46].propertyObservations[5].rawValue, 8);

const changeBoth = (row, field, change) => (d, _, b) => {
  change(d.records[60+row].properties[field]);
  change(b.records[row].propertyObservations[field]);
};
const additional = [
  ['T9_PROPERTY_POPULATION', (_, e) => { e.records.pop(); }],
  ['B19_PROPERTY_TEMPLATE_LOCATOR', (_, e, b) => {
    b.records[t46].templateLocator = b.records[t50].templateLocator;
  }],
  ['B19_PROPERTY_LEVEL_LOCATOR', (_, e, b) => {
    b.records[t46].levelLocator = b.records[t50].levelLocator;
  }],
  ['B19_PROPERTY_PRESENCE', changeBoth(0, 4, p => {
    Object.assign(p, {keyPresent:true, state:'ZERO', sourceType:'number', rawValue:0});
  })],
  ['B19_PROPERTY_PRESENCE', changeBoth(t46, 5, p => {
    Object.assign(p, {keyPresent:false, state:'ABSENT', sourceType:'absent'});
    delete p.rawValue;
  })],
  ['B19_PROPERTY_TYPE', changeBoth(t46, 5, p => { p.sourceType = 'string'; p.rawValue = '8'; })],
  ['B19_PROPERTY_SOURCE_PROJECTION', changeBoth(t46, 5, p => { p.rawValue = 9; })],
  ['B19_PROPERTY_ORDER', d => {
    d.records[60] = structuredClone(d.records[59]);
    d.sourceOrder[60] = d.sourceOrder[59];
  }],
  ['B19_PROPERTY_ORDER', d => {
    for (const list of [d.records, d.sourceOrder]) [list[60], list[61]] = [list[61], list[60]];
  }],
  ['B19_PROPERTY_POPULATION', d => { d.records.pop(); d.sourceOrder.pop(); }],
  ['B19_PROPERTY_POPULATION', d => { d.records.push(d.records[60]); d.sourceOrder.push(d.sourceOrder[60]); }],
  ['B19_PROPERTY_POPULATION', (_, e, b) => { b.records.pop(); }],
  ['B19_PROPERTY_REFERENCE', (_, e, b, ref) => {
    // Move both complete T46/T50 groups together with their sourceOrder entries.
    const {sourceOrder, records} = ref;
    assert.deepEqual([sourceOrder[24], sourceOrder[22]], [46,50]);
    [sourceOrder[24], sourceOrder[22]] = [sourceOrder[22], sourceOrder[24]];
    for (let i = 0; i < 10; i++) [records[240+i], records[220+i]] = [records[220+i], records[240+i]];
  }],
  ['B19_PROPERTY_REFERENCE', (_, e, b, ref) => {
    [ref.records[240], ref.records[220]] = [ref.records[220], ref.records[240]];
  }],
  ['B19_PROPERTY_PROVENANCE', d => {
    d.records[60+t46].properties[5].evidenceProvenance = d.records[60+t50].properties[5].evidenceProvenance;
  }],
  ['B19_PROPERTY_EVIDENCE_BYTES', (_, e, b) => { b.extra = true; }],
];
const cli = resolve('tools/validate-casting-law-levelup-property-raw-details.mjs');
const cwd = await mkdtemp(join(tmpdir(), 'casting-law-property-'));
const invoke = () => spawnSync(process.execPath, [cli], {cwd, encoding:'utf8'});
try {
  for (const path of [
    ownerPath, evidencePath, batchPath, heroPath, heroSource, 'canonical/hero-identities.v1.json',
    'evidence/source/jobs/casting-law-levelup-property-raw-details.v1.json',
    'canonical/casting-law-template-level-references.v1.json',
    'canonical/casting-law-template-raw-details.v1.json',
    'canonical/casting-law-levelup-raw-details.v1.json',
    'evidence/source/jobs/casting-law-levelup-raw-details.v1.json',
    'canonical/casting-law-levelup-previous-level-references.v1.json',
    'canonical/casting-law-levelup-material-references.v1.json',
  ]) {
    await mkdir(dirname(join(cwd, path)), {recursive:true});
    await copyFile(path, join(cwd, path));
  }
  const result = invoke();
  const success = [
    'Casting Law LevelUp Property raw details: PASS (selected=50; property fields=12; ID-only property pairs=7; existing claims preserved; no Property meaning/runtime/publication admitted)',
    'Casting Law Template 9 LevelUp Property raw details: PASS (10 endpoints; 40 present; 80 absent; internal only)',
    'Casting Law remaining 19 templates LevelUp Property raw details: PASS (190 endpoints; 960 present; 1320 absent; internal only)',
    '',
  ].join('\n');
  assert.deepEqual([result.status, result.stderr, result.stdout], [0, '', success]);
  for (const [code, mutate] of [...mutations, ...additional]) {
    const d = structuredClone(owner), e = structuredClone(claims);
    const b = structuredClone(batch), ref = structuredClone(sharedLevels);
    mutate(d, e, b, ref);
    await writeFile(join(cwd, batchPath), JSON.stringify(b, null, 2) + '\n');
    await writeFile(join(cwd, referencePath), JSON.stringify(ref, null, 2) + '\n');
    await writeFile(join(cwd, ownerPath), JSON.stringify(d, null, 2) + '\n');
    await writeFile(join(cwd, evidencePath), JSON.stringify(e, null, 2) + '\n');
    const failure = invoke();
    assert.equal(failure.status, 1, code);
    assert.equal(failure.stdout, '', code);
    assert.ok(failure.stderr.startsWith('Casting Law LevelUp Property raw-detail validation failed [' + code + ']: '),
      code + ' received ' + failure.stderr);
  }
} finally {
  await rm(cwd, {recursive:true, force:true});
}
console.log(`Casting Law Template 9 Property: PASS (${mutations.length} CLI mutations; original selection preserved)`);
console.log(`Casting Law Property additional controls: PASS (${additional.length} CLI mutations including Template 9 evidence population)`);
