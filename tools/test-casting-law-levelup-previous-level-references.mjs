import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lianaCastingInput } from './liana-casting-input.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { findUniqueLevelUpEndpoint, validateCastingLawLevelUpPreviousLevelReferencesData } from './validate-casting-law-levelup-previous-level-references.mjs';

const read=async path=>lianaCastingInput(path, JSON.parse(await readFile(path,'utf8')));
const original={
 evidence:await read('evidence/source/jobs/casting-law-levelup-previous-level-references.v1.json'),
 canonical:await read('canonical/casting-law-levelup-previous-level-references.v1.json'),
 references:await read('canonical/casting-law-template-level-references.v1.json'),
 rawDetails:await read('canonical/casting-law-levelup-raw-details.v1.json'),
 materials:await read('canonical/casting-law-levelup-material-references.v1.json'),
};
const fresh=()=>structuredClone(original);
const cases=[
 ['selected observation missing',d=>{d.evidence.observations.pop();}],
 ['wrong selected identity',d=>{d.evidence.observations[1].levelUpInfoId=99999;}],
 ['Previous-Level raw value mutation',d=>{d.evidence.observations[1].rawValue=99999;}],
 ['field presence falsified',d=>{d.evidence.observations[1].fieldState='ABSENT';}],
 ['ABSENT value fabricated',d=>{d.evidence.observations[0].rawValue=65;}],
 ['source value type changed',d=>{d.evidence.observations[1].sourceType='string';}],
 ['source commit pin',d=>{d.evidence.sourceSnapshot.commit='0'.repeat(40);}],
 ['source SHA-256 pin',d=>{d.evidence.source.sha256='0'.repeat(64);}],
 ['selected source index',d=>{d.evidence.observations[1].sourceArrayIndex+=1;}],
 ['field locator',d=>{d.evidence.observations[1].fieldLocator='wrong';}],
 ['endpoint ID mismatch',d=>{d.evidence.endpointEvidence[0].endpointId+=1;}],
 ['endpoint namespace',d=>{d.evidence.endpointEvidence[0].endpointNamespace='Other.ID';}],
 ['endpoint index',d=>{d.evidence.endpointEvidence[0].endpointSourceArrayIndex+=1;}],
 ['endpoint locator',d=>{d.evidence.endpointEvidence[0].endpointRecordLocator='wrong';}],
 ['missing endpoint',d=>{d.evidence.endpointEvidence[0].endpointMatchCount=0;}],
 ['index-only endpoint bypass',d=>{d.evidence.endpointEvidence[0].directSourceRecordVerified=false;}],
 ['duplicate endpoint is ambiguous',d=>{d.evidence.endpointEvidence[0].endpointMatchCount=2;}],
 ['relation missing',d=>{d.canonical.records.pop();d.evidence.endpointEvidence.pop();}],
 ['duplicate relation',d=>{d.canonical.records.push(structuredClone(d.canonical.records[0]));}],
 ['source order changed',d=>{d.canonical.records.reverse();}],
 ['canonical and evidence joint corruption',d=>{d.evidence.endpointEvidence[0].previousLevelUpInfoId=65;d.canonical.records[0].previousLevelUpInfoId=65;}],
 ['runtime prerequisite added',d=>{d.canonical.records[0].runtimePrerequisite=true;}],
 ['gold consumption meaning added',d=>{d.canonical.records[0].goldCost=1;}],
 ['Property semantics added',d=>{d.canonical.records[0].propertyEffects=[];}],
 ['publication added',d=>{d.canonical.records[0].published=true;}],
 ['full Source auto-admitted',d=>{d.canonical.records.push({levelUpInfoId:999,sourceField:'PreCastingLawLevelID'});}],
 ['template reference damaged',d=>{d.references.records.pop();}],
 ['LevelUp raw detail damaged',d=>{d.rawDetails.records.pop();}],
 ['material rows damaged',d=>{d.materials.records.pop();}],
 ['ItemInfo endpoint set damaged',d=>{d.materials.itemEndpoints.pop();}],
];
validateCastingLawLevelUpPreviousLevelReferencesData(original);
for(const [label,mutate] of cases){const data=fresh();mutate(data);assert.throws(()=>validateCastingLawLevelUpPreviousLevelReferencesData(data),undefined,`must reject ${label}`);}

// Endpoint lookup covers the complete supplied source table; membership in the
// selected 50 is intentionally irrelevant to identity resolution.
const selectedIds=new Set([10,11]);
const fullSource=[{ID:10},{ID:700}];
assert.equal(selectedIds.has(700),false);
const outside=findUniqueLevelUpEndpoint(fullSource,700);
assert.equal(outside.status,'UNIQUE');
assert.equal(outside.matches[0].index,1);
assert.equal(findUniqueLevelUpEndpoint(fullSource,999).status,'MISSING');
assert.equal(findUniqueLevelUpEndpoint([...fullSource,{ID:700}],700).status,'AMBIGUOUS');
assert.equal(findUniqueLevelUpEndpoint(fullSource,'700').status,'INVALID_ID');
console.log(`Casting Law LevelUp Previous-Level negative controls: PASS (${cases.length} mutations; full-population endpoint lookup cases=4)`);

const replacement = structuredClone(original);
const sharedLevels = JSON.parse(await readFile('canonical/casting-law-template-level-references.v1.json', 'utf8'));
replacement.references.records[0] = sharedLevels.records.find(row => row.templateId === 1 && row.sourceArrayIndex === 0);
assert.equal(replacement.references.records[0].levelUpInfoId, 1);
assert.equal(replacement.references.records.length, 50);
assert.throws(() => validateCastingLawLevelUpPreviousLevelReferencesData(replacement), /SELECTION/);

const cli = fileURLToPath(new URL('./validate-casting-law-levelup-previous-level-references.mjs', import.meta.url));
const file = 'casting-law-levelup-previous-level-references.v1.json';
const ownerPath = 'canonical/' + file;
const batchPath = 'evidence/source/jobs/casting-law-remaining20-templates-previous-level-references.v1.json';
const fixtures = [ownerPath, batchPath, 'evidence/source/jobs/' + file,
  'canonical/casting-law-template-level-references.v1.json',
  'canonical/casting-law-levelup-raw-details.v1.json',
  'canonical/casting-law-levelup-material-references.v1.json'];
const controls = [
  ['SOURCE_BINDING', (c, e) => {
    // Exchange the complete targets of two valid cross-block references.
    for (const [id, before, after, row] of [[10226,230,250,249], [10246,250,230,229]]) {
      const at = item => item.levelUpInfoId === id;
      const obs = e.observations.find(at), ep = e.endpointEvidence.find(at), relation = c.records.find(at);
      assert.equal(obs.rawValue, before);
      assert.equal(ep.endpointId, before);
      assert.equal(relation.previousLevelUpInfoId, before);
      obs.rawValue = after;
      ep.endpointId = after;
      ep.endpointSourceArrayIndex = row;
      for (const item of [ep, relation]) {
        item.previousLevelUpInfoId = after;
        item.endpointRecordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=' + after;
      }
    }
    assert.equal(new Set(c.records.map(x => x.previousLevelUpInfoId)).size, 225);
  }],
  ['FIELD_STATE', (_, e) => {
    const root = e.observations.find(o => o.levelUpInfoId === 226);
    assert.equal(root.fieldState, 'ABSENT');
    Object.assign(root, {fieldState:'PRESENT', sourceType:'number', rawValue:225, decision:'ADMITTED'});
  }],
  ['ENDPOINT_LOCATOR', (_, e) => {
    const ep = e.endpointEvidence.find(x => x.levelUpInfoId === 10226);
    assert.equal(ep.endpointSourceArrayIndex, 229);
    ep.endpointSourceArrayIndex = 249;
  }],
  ['SOURCE_LOCATOR', (_, e) => { e.observations[0].slotLocator = e.observations[1].slotLocator; }],
  ['ORDER', c => { c.selectedLevelUpIds[51] = c.selectedLevelUpIds[52]; }],
  ['ORDER', c => { c.records[45] = c.records[46]; c.sourceOrder[45] = c.sourceOrder[46]; }],
  ['ORDER', c => { for (const list of [c.records, c.sourceOrder]) [list[45],list[46]] = [list[46],list[45]]; }],
  ['POPULATION', c => { c.selectedLevelUpIds.pop(); }],
  ['POPULATION', c => { c.records.pop(); c.sourceOrder.pop(); }],
  ['EVIDENCE_PIN', (_, e) => { e.admission.relationCount++; }],
];
const cwd = await mkdtemp(join(tmpdir(), 'previous-level-'));
try {
  for (const path of fixtures) {
    await mkdir(dirname(join(cwd, path)), {recursive:true});
    await copyFile(path, join(cwd, path));
  }
  const run = () => spawnSync(process.execPath, [cli], {cwd, encoding:'utf8'});
  const clean = run();
  assert.equal(clean.status, 0, clean.stderr);
  assert.equal(clean.stderr, '');
  assert.equal(clean.stdout,
    'Casting Law LevelUp Previous-Level references: PASS (selected=50; PRESENT=45; ABSENT=5; directly verified endpoints=45; admitted relations=45; no runtime progression semantics)\n' +
    'Casting Law remaining 20 templates Previous-Level references: PASS (200 selected; 180 source-present references; 20 absent; internal only)\n');
  const base = await Promise.all([ownerPath, batchPath].map(async path => JSON.parse(await readFile(path, 'utf8'))));
  for (const [code, mutate] of controls) {
    const [c, e] = structuredClone(base);
    mutate(c, e);
    for (const [path, doc] of [[ownerPath,c], [batchPath,e]]) {
      await writeFile(join(cwd, path), JSON.stringify(doc, null, 2) + '\n');
    }
    const result = run();
    assert.equal(result.status, 1, result.stderr);
    assert.equal(result.stdout, '');
    assert.ok(result.stderr.startsWith('Casting Law LevelUp Previous-Level reference validation failed [B20_PREVIOUS_' + code + ']:'), result.stderr);
  }
} finally {
  await rm(cwd, {recursive:true, force:true});
}
console.log('Casting Law remaining 20 templates Previous-Level CLI: PASS (' + controls.length + ' isolated negative controls)');
