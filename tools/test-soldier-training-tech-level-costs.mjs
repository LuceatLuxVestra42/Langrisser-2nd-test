import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { COST_EVIDENCE_PATH, COST_CANONICAL_PATH, PILOT_PATH, validateSoldierTrainingTechLevelCosts } from './validate-soldier-training-tech-level-costs.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = relativePath => JSON.parse(fs.readFileSync(path.resolve(root, relativePath), 'utf8'));
const fixture = {
  evidence: read('evidence/source/configdata/soldier-training-tech-223-level-costs.v1.json'),
  canonical: read('canonical/soldier-training-tech-level-costs.v1.json'),
  soldiers: read('canonical/soldiers.v1.json'),
  spRelations: read('canonical/sp-soldier-normal-relations.v1.json'),
  descriptions: read('canonical/soldier-training-tech-descriptions.v1.json'),
};
// Exercise the original ten-row contract against the restored prefix.
fixture.canonical.scope = {
  "sourceScope": "Pinned CN ConfigData at 6475e63ee23d18adf733756c26a14fa9e3ed662c",
  "claim": "Preserve the two raw cost fields for the ten LevelInfo IDs explicitly referenced by TrainingTech 223.",
  "excluded": [
    "Actual game level mapping",
    "NORMAL/SP application costs",
    "SP slot/application stage",
    "Prerequisite or unlock interpretation",
    "Skill reference semantics",
    "Material item identity",
    "Cumulative costs",
    "Other TrainingTech records"
  ]
};
fixture.canonical.records = fixture.canonical.records.slice(0, 10);
const clone = value => structuredClone(value);
let checks = 0;
function rejects(label, mutate) {
  const value = clone(fixture);
  mutate(value);
  assert.throws(() => validateSoldierTrainingTechLevelCosts(value), undefined, label);
  checks++;
}
function accepts(label, mutate) {
  const value = clone(fixture);
  mutate(value);
  assert.equal(validateSoldierTrainingTechLevelCosts(value).recordCount, 10, label);
  checks++;
}
assert.equal(validateSoldierTrainingTechLevelCosts(fixture).recordCount, 10);
checks++;
rejects('wrong TrainingTech ID', x => { x.evidence.selection.trainingTechId = 224; });
rejects('wrong explicit LevelInfo link', x => { x.evidence.selection.trainingTechRecord.TechLevelupInfoList[0] = 2231; });
rejects('missing source row', x => { x.evidence.rawLevelInfoCostRecords.pop(); });
rejects('duplicate source row', x => { x.evidence.rawLevelInfoCostRecords[1].ID = 2230; });
rejects('extra canonical row', x => { x.canonical.records.push(clone(x.canonical.records[0])); });
rejects('gold value mutation', x => { x.canonical.records[0].levelupGoldCost += 1; });
rejects('gold JSON type mutation', x => { x.canonical.records[0].levelupGoldCost = String(x.canonical.records[0].levelupGoldCost); });
rejects('materials quantity mutation', x => { x.canonical.records[0].levelupMaterialsCost[0].Count += 1; });
rejects('material array reorder', x => { x.canonical.records[0].levelupMaterialsCost.reverse(); });
rejects('source evidence field removed', x => { delete x.evidence.rawLevelInfoCostRecords[0].LevelupGoldCost; });
rejects('missing field disguised as zero', x => { x.evidence.rawLevelInfoCostRecords[0].LevelupGoldCost = 0; });
rejects('null state mistaken for missing', x => { x.evidence.rawLevelInfoCostRecords[0].sourceFieldStates.LevelupGoldCost.jsonType = 'null'; });
rejects('empty array substituted for source materials', x => { x.evidence.rawLevelInfoCostRecords[0].LevelupMaterialsCost = []; });
rejects('material item field absent', x => { delete x.evidence.rawLevelInfoCostRecords[0].LevelupMaterialsCost[0].Count; });
rejects('material item field substituted', x => { x.canonical.records[0].levelupMaterialsCost[0].GoodsType = 7; });
rejects('incorrect provenance', x => { x.canonical.records[0].provenance.sourceCostRecord = 'wrong'; });
rejects('game-level semantics leaked into canonical', x => { x.canonical.records[0].level = 1; });
rejects('identity endpoint removed', x => { x.soldiers.records = x.soldiers.records.filter(r => !(r.variant === 'NORMAL' && r.id === 115)); });
rejects('SP relation endpoint changed', x => { x.spRelations.records = x.spRelations.records.filter(r => r.spSoldierId !== 5115); });
rejects('identity endpoint duplicated', x => { x.soldiers.records.push(clone(x.soldiers.records.find(r => r.id === 115))); });
rejects('identity endpoint variant changed', x => { x.soldiers.records.find(r => r.id === 115).variant = 'SP'; });
rejects('conflicting SP correspondence added', x => { x.spRelations.records.push({ spSoldierId: 5115, normalSoldierId: 118 }); });
// Description validation remains in its own validator/test; costs consume no description fields.
accepts('independent description owner not required', x => { delete x.descriptions; });
// These extra records are memory-only consumer probes, not game entity admissions.
accepts('unrelated description added', x => { x.descriptions.records.push({ ...clone(x.descriptions.records[0]), trainingTechId: 224, levelInfoId: 2240 }); });
accepts('unrelated Soldier identity added', x => { x.soldiers.records.push({ entity: 'Soldier', id: 999999, variant: 'NORMAL' }); });
accepts('unrelated SP correspondence added', x => { x.spRelations.records.push({ spSoldierId: 999999, normalSoldierId: 999998 }); });
process.stdout.write('Soldier TrainingTech 223 raw cost negative tests: PASS (' + checks + ' checks)\\n');


assert.equal(checks, 27);
const paths = {
  old: COST_EVIDENCE_PATH, owner: COST_CANONICAL_PATH, pilot: PILOT_PATH,
  soldiers: 'canonical/soldiers.v1.json', relations: 'canonical/sp-soldier-normal-relations.v1.json',
};
const pristine = Object.fromEntries(Object.entries(paths).map(([key, file]) => [key, fs.readFileSync(path.join(root, file), 'utf8')]));
const entry = path.join(root, 'tools/validate-soldier-training-tech-level-costs.mjs');
const prefix = 'Soldier NORMAL T3 TrainingTech raw cost validation failed: ';
const previous = 'Soldier TrainingTech 223 raw cost validation failed: ';
let cases = 0;
function runCase(reason, mutate = () => {}, legacy = false) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'training-tech-cost-'));
  try {
    const files = {...pristine};
    const change = (key, fn) => {
      const obj = JSON.parse(files[key]);
      fn(obj);
      files[key] = JSON.stringify(obj, null, 2) + '\n';
    };
    mutate(files, change);
    for (const [key, text] of Object.entries(files)) {
      const file = path.join(cwd, paths[key]);
      fs.mkdirSync(path.dirname(file), {recursive:true});
      fs.writeFileSync(file, text);
    }
    const result = spawnSync(process.execPath, [entry], {cwd, encoding:'utf8'});
    assert.ifError(result.error);
    assert.equal(result.stderr, reason ? (legacy ? previous : prefix) + reason + '\n' : '');
    assert.equal(result.status, reason ? 1 : 0);
    assert.equal(result.stdout, reason ? '' :
      'Soldier TrainingTech 223 raw costs: PASS (10 records; source field types, values, order, provenance and scope)\\n\n' +
      'Soldier NORMAL T3 TrainingTech raw costs: PASS (50 records; 60 total)\n');
    cases++;
  } finally {
    fs.rmSync(cwd, {recursive:true, force:true});
  }
}
const pilot = (reason, fn) => runCase(reason, (_, change) => change('pilot', fn));
const owner = (reason, fn, legacy) => runCase(reason, (_, change) => change('owner', fn), legacy);
const swap = (rows, a, b) => { [rows[a], rows[b]] = [rows[b], rows[a]]; };
const moveKey = (row, key) => { const value = row[key]; delete row[key]; row[key] = value; };
runCase();
runCase('raw LevelInfo source ID/order mismatch at 2230', (files, change) => {
  change('old', x => { x.rawLevelInfoCostRecords[0].ID = 2070; });
  delete files.pilot;
}, true);
runCase('existing explicit SP-to-NORMAL endpoint context is missing/ambiguous', (files, change) => {
  change('relations', x => { x.records = x.records.filter(r => r.spSoldierId !== 5115); });
  delete files.pilot;
}, true);
runCase('223 proof bytes mismatch', f => { f.old += '\n'; delete f.pilot; });
runCase('223 owner restore bytes mismatch', (files, change) => {
  change('owner', x => moveKey(x.records[0], 'trainingTechId'));
  delete files.pilot;
});
owner('canonical pilot scope mismatch', x => { x.scope = fixture.canonical.scope; });
owner('canonical owner/schema/scope mismatch', x => { x.scope.claim = 'other'; }, true);
for (const value of ['null','[]']) runCase('cost canonical must be an object', f => { f.owner = value; }, true);
owner('canonical must contain exactly ten cost rows', x => { x.records = {}; }, true);
runCase('pilot proof file missing', f => { delete f.pilot; });
runCase('pilot proof JSON invalid', f => { f.pilot = '{'; });
pilot('pilot proof schema mismatch', x => { x.schemaVersion++; });
pilot('pilot proof source pin mismatch', x => { x.sources.soldier.gitBlob = ''; });
for (const fn of [
  a => { a[1] = a[0]; }, a => swap(a, 0, 1), a => a.pop(), a => a.push(a[0]),
  ...[5118,136,1039,100].map(id => a => { a[4].soldier.ID = id; }),
]) pilot('pilot Tech selection set or order mismatch', x => fn(x.selections));
for (const fn of [
  (a, i) => a.splice(i, 1), (a, i) => { a[i].variant = 'SP'; }, (a, i) => a.push(a[i]),
]) runCase('NORMAL Soldier identity mismatch for ID=118', (_, change) =>
  change('soldiers', x => fn(x.records, x.records.findIndex(r => r.id === 118))));
for (const fn of [
  x => { x.soldier.Rank = 2; }, x => { x.soldier.Useable = false; }, x => { x.soldierLocator = '/5'; },
]) pilot('Soldier source binding mismatch for ID=102', x => fn(x.selections[0]));
pilot('TrainingTech source binding mismatch for ID=207', x => { x.selections[0].trainingTechLocator = '/47'; });
pilot('TrainingTech source binding mismatch for ID=207', x => swap(x.selections[0].trainingTech.TechLevelupInfoList, 0, 1));
pilot('TrainingTech source binding mismatch for ID=224', x => x.selections[4].trainingTech.SoldierIDRelated.pop());
pilot('pilot selection digest mismatch', x => moveKey(x.selections[0], 'soldierLocator'));
pilot('LevelInfo physical locator mismatch for ID=2080', x => { x.rawLevelInfoCostRecords[20].recordLocator = '/550'; });
pilot('LevelInfo physical locator mismatch for ID=2070', x => { x.rawLevelInfoCostRecords[0].recordLocator = '/655'; });
for (const fn of [
  a => { a[0].rawFields.ID = 2230; }, a => swap(a, 0, 1), a => a.pop(), a => { a[1] = a[0]; },
]) pilot('LevelInfo ID set or order mismatch', x => fn(x.rawLevelInfoCostRecords));
for (const joint of [false, true]) runCase('raw cost projection digest mismatch', (_, change) => {
  change('pilot', x => {
    const a = x.rawLevelInfoCostRecords;
    a[0].rawFields.LevelupMaterialsCost = a[10].rawFields.LevelupMaterialsCost;
  });
  if (joint) change('owner', x => { x.records[10].levelupMaterialsCost = x.records[20].levelupMaterialsCost; });
});
const fields = (reason, fn) => pilot(reason, x => fn(x.rawLevelInfoCostRecords[0].rawFields));
fields('LevelInfo schema mismatch for ID=2070', x => { delete x.LevelupGoldCost; });
for (const v of [null, '8000']) fields('gold source integer mismatch for ID=2070', x => { x.LevelupGoldCost = v; });
fields('materials source array mismatch for ID=2070', x => { x.LevelupMaterialsCost = null; });
fields('material source integer mismatch for ID=2070/0/Count', x => { x.LevelupMaterialsCost[0].Count = '3'; });
fields('material source schema mismatch for ID=2070/0', x => { delete x.LevelupMaterialsCost[0].Id; });
fields('material source schema mismatch for ID=2070/0', x => { x.LevelupMaterialsCost[0].extra = 0; });
owner('canonical pilot row count mismatch', x => x.records.push(x.records[10]));
owner('canonical pilot row count mismatch', x => x.records.pop());
owner('canonical pilot key set or order mismatch', x => { x.records[10] = x.records[0]; });
owner('canonical pilot key set or order mismatch', x => swap(x.records, 10, 11));
owner('canonical pilot cost mismatch for ID=2070', x => { x.records[10].levelupGoldCost++; });
owner('canonical pilot cost mismatch for ID=2070', x => x.records[10].levelupMaterialsCost.reverse());
for (const key of ['sourceCostRecord','trainingTechLink']) {
  owner('canonical pilot provenance mismatch for ID=2070', x => { x.records[10].provenance[key] = x.records[11].provenance[key]; });
}
owner('canonical pilot row schema mismatch for ID=2070', x => { x.records[10].level = 1; });
runCase('pilot proof bytes mismatch', f => { f.pilot += '\n'; f.owner += '\n'; });
runCase('full owner bytes mismatch', f => { f.owner += '\n'; });
process.stdout.write('\nSoldier NORMAL T3 TrainingTech raw cost CLI: PASS (' + cases + ' cases)\n');
