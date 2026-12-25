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
  final: 'evidence/source/configdata/soldier-training-tech-normal-t3-final56-level-costs.v1.json', old: COST_EVIDENCE_PATH, owner: COST_CANONICAL_PATH, pilot: PILOT_PATH, first: 'evidence/source/configdata/soldier-training-tech-normal-t3-first65-level-costs.v1.json',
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
      'Soldier NORMAL T3 TrainingTech raw costs: PASS (50 records; 1270 total)\n' +
      'Soldier NORMAL T3 first65 TrainingTech raw costs: PASS (650 records; 1270 total)\n' +
      'Soldier NORMAL T3 final56 TrainingTech raw costs: PASS (560 records; 1270 total)\n');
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
owner('canonical pilot row count mismatch', x => { x.scope = JSON.parse(pristine.owner).scope; x.records = x.records.slice(0,59); });
owner('canonical pilot row count mismatch', x => { x.scope = {sourceScope:fixture.canonical.scope.sourceScope,claim:'Preserve the two raw cost fields for explicit TrainingTech 223 and five admitted NORMAL T3 source reference lists.',excluded:[...fixture.canonical.scope.excluded.slice(0,-1),'TrainingTech records outside the admitted cost slices']}; x.records = x.records.slice(0,61); });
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
assert.equal(cases, 58);
const initialCases=cases;
const first=(reason,fn)=>runCase(reason,(_,change)=>change('first',fn));
runCase('canonical first65 scope mismatch',(_,change)=>change('owner',x=>{x.scope=JSON.parse(fs.readFileSync(path.join(root,PILOT_PATH),'utf8')).scope || {sourceScope:fixture.canonical.scope.sourceScope,claim:'Preserve the two raw cost fields for explicit TrainingTech 223 and five admitted NORMAL T3 source reference lists.',excluded:[...fixture.canonical.scope.excluded.slice(0,-1),'TrainingTech records outside the admitted cost slices']};x.records=x.records.slice(0,60);}));
runCase('first65 proof file missing',f=>{delete f.first;});
runCase('first65 proof JSON invalid',f=>{f.first='{';});
first('first65 proof schema mismatch',x=>{x.schemaVersion++;});
first('first65 proof source pin mismatch',x=>{x.sources.soldier.gitBlob='bad';});
first('first65 Tech selection set or order mismatch',x=>swap(x.selections,0,1));
first('first65 selection digest mismatch',x=>moveKey(x.selections[0],'soldierLocator'));
first('first65 Soldier source binding mismatch for ID=202',x=>{x.selections[0].soldier.Rank=2;});
first('first65 TrainingTech source binding mismatch for ID=107',x=>{x.selections[0].trainingTechLocator='/24';});
first('first65 LevelInfo physical locator mismatch for ID=1070',x=>{x.rawLevelInfoCostRecords[0].recordLocator='/255';});
first('first65 LevelInfo ID set or order mismatch',x=>swap(x.rawLevelInfoCostRecords,0,1));
first('first65 LevelInfo schema mismatch for ID=1070',x=>{delete x.rawLevelInfoCostRecords[0].rawFields.LevelupGoldCost;});
first('first65 gold source integer mismatch for ID=1070',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupGoldCost=null;});
first('first65 materials source array mismatch for ID=1070',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupMaterialsCost=null;});
first('first65 material source schema mismatch for ID=1070/0',x=>{delete x.rawLevelInfoCostRecords[0].rawFields.LevelupMaterialsCost[0].Id;});
first('first65 raw cost projection digest mismatch',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupGoldCost++;});
owner('canonical first65 row count mismatch',x=>{x.scope={"sourceScope": "Pinned CN ConfigData at 6475e63ee23d18adf733756c26a14fa9e3ed662c", "claim": "Preserve the two raw cost fields for explicit TrainingTech 223 and admitted NORMAL T3 pilot and first batch source reference lists.", "excluded": ["Actual game level mapping", "NORMAL/SP application costs", "SP slot/application stage", "Prerequisite or unlock interpretation", "Skill reference semantics", "Material item identity", "Cumulative costs", "TrainingTech records outside the admitted cost slices"]};x.records=x.records.slice(0,709);});
owner('canonical first65 row count mismatch',x=>{x.scope={"sourceScope": "Pinned CN ConfigData at 6475e63ee23d18adf733756c26a14fa9e3ed662c", "claim": "Preserve the two raw cost fields for explicit TrainingTech 223 and admitted NORMAL T3 pilot and first batch source reference lists.", "excluded": ["Actual game level mapping", "NORMAL/SP application costs", "SP slot/application stage", "Prerequisite or unlock interpretation", "Skill reference semantics", "Material item identity", "Cumulative costs", "TrainingTech records outside the admitted cost slices"]};x.records=x.records.slice(0,711);});
owner('canonical first65 key set or order mismatch',x=>swap(x.records,60,61));
owner('canonical first65 cost mismatch for ID=1070',x=>{x.records[60].levelupGoldCost++;});
owner('canonical first65 provenance mismatch for ID=1070',x=>{x.records[60].provenance.sourceCostRecord='bad';});
owner('canonical first65 row schema mismatch for ID=1070',x=>{x.records[60].extra=true;});
runCase('first65 proof bytes mismatch',f=>{f.first+='\n';});
runCase('first65 proof file missing',(f,change)=>{change('owner',x=>x.records.push(x.records[60]));delete f.first;});
process.stdout.write('Soldier NORMAL T3 first65 CLI: PASS ('+(cases-initialCases)+' cases)\n');
for(const id of [136,1039,5118]) first('first65 Tech selection set or order mismatch',x=>{x.selections[0].soldier.ID=id;});
for(const fn of [a=>a.pop(),a=>a.push(a[0]),a=>{a[1]=a[0];}]) first('first65 Tech selection set or order mismatch',x=>fn(x.selections));
for(const fn of [(a,i)=>a.splice(i,1),(a,i)=>a.push(a[i]),(a,i)=>{a[i].variant='SP';}]) runCase('first65 NORMAL Soldier identity mismatch for ID=202',(_,change)=>change('soldiers',x=>fn(x.records,x.records.findIndex(r=>r.id===202))));
first('first65 material source integer mismatch for ID=1070/0/Count',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupMaterialsCost[0].Count='3';});
first('first65 material source schema mismatch for ID=1070/0',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupMaterialsCost[0].extra=0;});
runCase('first65 raw cost projection digest mismatch',(_,change)=>{change('first',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupGoldCost++;});change('owner',x=>{x.records[60].levelupGoldCost++;});});
runCase('pilot owner restore bytes mismatch',(f,change)=>{change('owner',x=>moveKey(x.records[10],'trainingTechId'));delete f.first;});
runCase('pilot proof bytes mismatch',f=>{f.pilot+='\n';delete f.first;});
runCase('LevelInfo physical locator mismatch for ID=2070',(f,change)=>{change('pilot',x=>{x.rawLevelInfoCostRecords[0].recordLocator='/655';});delete f.first;});
process.stdout.write('First65 additional boundaries: PASS (15 cases)\n');
const beforeFinal=cases;
const final=(reason,fn)=>runCase(reason,(_,change)=>change('final',fn));
runCase('final56 proof file missing',f=>{delete f.final;});
runCase('final56 proof JSON invalid',f=>{f.final='{';});
final('final56 proof schema mismatch',x=>{x.schemaVersion++;});
final('final56 proof source pin mismatch',x=>{x.sources.soldier.gitBlob='bad';});
final('final56 Tech selection set or order mismatch',x=>swap(x.selections,0,1));
final('final56 selection digest mismatch',x=>moveKey(x.selections[0],'soldierLocator'));
final('final56 Soldier source binding mismatch for ID=602',x=>{x.selections[0].soldier.Rank=2;});
final('final56 TrainingTech source binding mismatch for ID=508',x=>{x.selections[0].trainingTechLocator='/174';});
final('final56 LevelInfo physical locator mismatch for ID=5080',x=>{x.rawLevelInfoCostRecords[0].recordLocator='/0';});
final('final56 LevelInfo ID set or order mismatch',x=>swap(x.rawLevelInfoCostRecords,0,1));
final('final56 LevelInfo schema mismatch for ID=5080',x=>{delete x.rawLevelInfoCostRecords[0].rawFields.LevelupGoldCost;});
final('final56 gold source integer mismatch for ID=5080',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupGoldCost=null;});
final('final56 materials source array mismatch for ID=5080',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupMaterialsCost=null;});
final('final56 material source schema mismatch for ID=5080/0',x=>{delete x.rawLevelInfoCostRecords[0].rawFields.LevelupMaterialsCost[0].Id;});
final('final56 raw cost projection digest mismatch',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupGoldCost++;});
owner('canonical final56 row count mismatch',x=>x.records.pop());
owner('canonical final56 row count mismatch',x=>x.records.push(x.records[710]));
owner('canonical final56 key set or order mismatch',x=>swap(x.records,710,711));
owner('canonical final56 cost mismatch for ID=5080',x=>{x.records[710].levelupGoldCost++;});
owner('canonical final56 provenance mismatch for ID=5080',x=>{x.records[710].provenance.sourceCostRecord='bad';});
owner('canonical final56 row schema mismatch for ID=5080',x=>{x.records[710].extra=true;});
runCase('final56 proof bytes mismatch',f=>{f.final+='\n';});
runCase('final56 proof file missing',(f,change)=>{change('owner',x=>x.records.push(x.records[710]));delete f.final;});
runCase('first65 proof bytes mismatch',f=>{f.first+='\n';delete f.final;});
runCase('first65 owner restore bytes mismatch',(f,change)=>{change('owner',x=>moveKey(x.records[60],'trainingTechId'));delete f.final;});
process.stdout.write('Final56 CLI: PASS ('+(cases-beforeFinal)+' cases)\n');
for(const id of [136,1039,5602]) final('final56 Tech selection set or order mismatch',x=>{x.selections[0].soldier.ID=id;});
for(const fn of [a=>a.pop(),a=>a.push(a[0]),a=>{a[1]=a[0];}]) final('final56 Tech selection set or order mismatch',x=>fn(x.selections));
for(const fn of [(a,i)=>a.splice(i,1),(a,i)=>a.push(a[i]),(a,i)=>{a[i].variant='SP';}]) runCase('final56 NORMAL Soldier identity mismatch for ID=602',(_,change)=>change('soldiers',x=>fn(x.records,x.records.findIndex(r=>r.id===602))));
final('final56 material source integer mismatch for ID=5080/0/Count',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupMaterialsCost[0].Count='3';});
final('final56 material source schema mismatch for ID=5080/0',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupMaterialsCost[0].extra=0;});
runCase('final56 raw cost projection digest mismatch',(_,change)=>{change('final',x=>{x.rawLevelInfoCostRecords[0].rawFields.LevelupGoldCost++;});change('owner',x=>{x.records[710].levelupGoldCost++;});});
runCase('first65 LevelInfo physical locator mismatch for ID=1070',(f,change)=>{change('first',x=>{x.rawLevelInfoCostRecords[0].recordLocator='/255';});delete f.final;});
final('final56 LevelInfo physical locator mismatch for ID=5300',x=>{x.rawLevelInfoCostRecords.find(a=>a.rawFields.ID===5300).recordLocator='/2130';});
runCase('full owner bytes mismatch',f=>{f.owner+='\n';});
process.stdout.write('Final56 additional boundaries: PASS (15 cases)\n');
final('final56 Tech selection set or order mismatch',x=>{const a=structuredClone(x.selections[0]);a.soldier.ID=134;a.trainingTech.ID=405;x.selections.push(a);});
runCase('first65 Tech selection set or order mismatch',(f,change)=>{change('first',x=>{x.selections.find(a=>a.trainingTech.ID===237).trainingTech.ID=405;});delete f.final;});
runCase('canonical final56 scope mismatch',(_,change)=>change('owner',x=>{x.scope=JSON.parse(fs.readFileSync(path.join(root,COST_CANONICAL_PATH),'utf8')).scope;x.scope.claim='Preserve the two raw cost fields for explicit TrainingTech 223 and admitted NORMAL T3 pilot and first batch source reference lists.';x.records=x.records.slice(0,710);}));
process.stdout.write('Passive exclusions and previous scope: PASS (3 cases)\n');
