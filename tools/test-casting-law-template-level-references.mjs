import assert from 'node:assert/strict';
import { readLanceGoldDisplay, readLanceGoldSource } from './hero-16-integrated-publication-contract.mjs';
import { lianaCastingInput } from './liana-casting-input.mjs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { validateCastingLawTemplateLevelReferencesData, validateFullTemplateLevelReferences } from './validate-casting-law-template-level-references.mjs';
const relationsPath = 'canonical/casting-law-template-level-references.v1.json';
const templatePath = 'canonical/casting-law-template-raw-details.v1.json';
const parse = async path => JSON.parse(await readFile(resolve(path), 'utf8'));
const full = {
  evidence: await parse('evidence/source/jobs/casting-law-template-level-references.v1.json'),
  canonical: await parse(relationsPath),
  templateEvidence: await parse('evidence/source/jobs/casting-law-template-raw-details.v1.json'),
  templateCanonical: await parse(templatePath),
};
const { template46, template9, ...through50Evidence } = full.evidence;
const { template50, ...through10Evidence } = through50Evidence;
const { template10, ...through19Evidence } = through10Evidence;
const { template19, ...through38Evidence } = through19Evidence;
const { template38, ...through35Evidence } = through38Evidence;
const { template35, ...through39Evidence } = through35Evidence;
const { template39, ...through36Evidence } = through39Evidence;
const { template36, ...through28Evidence } = through36Evidence;
const { template28, ...through6Evidence } = through28Evidence;
const { template6, ...through5Evidence } = through6Evidence;
const { template5, ...through4Evidence } = through5Evidence;
const { template4, ...through3Evidence } = through4Evidence;
const { template3, ...through32Evidence } = through3Evidence;
const { template32, ...through29Evidence } = through32Evidence;
const { template29, ...historicalEvidence } = through29Evidence;
const base = {
  ...full, evidence: historicalEvidence, canonical: lianaCastingInput(relationsPath, full.canonical),
  templateCanonical: lianaCastingInput(templatePath, full.templateCanonical),
};
const clone = x => structuredClone(x);
const tests = [
 ['wrong template identity',x=>{x.canonical.records[0].templateId=15;}],
 ['wrong level endpoint',x=>{x.canonical.records[0].levelUpInfoId=999;}],
 ['wrong endpoint namespace',x=>{x.canonical.records[0].levelUpEndpointNamespace='ConfigDataSkillInfo.ID';}],
 ['source field mutation',x=>{x.canonical.records[0].sourceField='ConfigDataCastingLawLevelUpInfo.LevelupMaterialsCost';}],
 ['template array order mutation',x=>{x.evidence.templateRecords[0].rawLevelUpInfoIds.reverse();}],
 ['relation array order mutation',x=>{x.canonical.records.reverse();}],
 ['source array index mutation',x=>{x.canonical.records[1].sourceArrayIndex=0;}],
 ['wrong level source index',x=>{x.canonical.records[0].levelUpSourceArrayIndex+=1;}],
 ['wrong level locator',x=>{x.canonical.records[0].levelUpRecordLocator='ConfigDataCastingLawLevelUpInfo#ID=67';}],
 ['duplicate relation',x=>{x.canonical.records[1]=clone(x.canonical.records[0]);}],
 ['missing relation',x=>{x.canonical.records.pop();}],
 ['wrong source commit',x=>{x.evidence.sourceSnapshot.commit='0'.repeat(40);}],
 ['wrong source tree',x=>{x.evidence.sourceSnapshot.tree='0'.repeat(40);}],
 ['wrong blob pin',x=>{x.evidence.levelUpSource.blobSha1='0'.repeat(40);}],
 ['missing shared template endpoint',x=>{x.templateCanonical.records.pop();}],
 ['hero relation mixed into identity',x=>{x.canonical.records[0].heroId=15;}],
 ['runtime meaning added',x=>{x.canonical.records[0].unlockCondition=true;}],
 ['material detail mixed into relation',x=>{x.canonical.records[0].materials=[];}],
];
for(const [name,mutate] of tests){const sample=clone(base);mutate(sample);let rejected=false;try{validateCastingLawTemplateLevelReferencesData(sample);}catch{rejected=true;}if(!rejected)throw new Error(`negative control failed: ${name}`);}
validateCastingLawTemplateLevelReferencesData(base);
process.stdout.write(`Casting Law Template-LevelUp negative controls: PASS (${tests.length})\n`);

const readerFor = sample => path => path === relationsPath ? sample.canonical : parse(path);
assert.deepEqual(validateFullTemplateLevelReferences(full), { templateCount: 25, relationCount: 250 });
assert.deepEqual(full.canonical.sourceOrder, [14, 12, 37, 40, 41, 1, 2, 30, 33, 29, 32, 3, 4, 5, 6, 28, 36, 39, 35, 38, 19, 10, 50, 9, 46]);
const productionSlots = await readLanceGoldSource(readerFor(full));
const display = await readLanceGoldDisplay(readerFor(full));
assert.equal(productionSlots.length, 5);
assert.equal(display.length, 6);

const missing = clone(full);
missing.canonical.sourceOrder.splice(9);
delete missing.evidence.template32;
missing.canonical.records.splice(90);
delete missing.evidence.template29;
const historicalReader = readerFor(missing);
assert.throws(() => validateFullTemplateLevelReferences(missing), /\[T29_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(historicalReader), /\[T29_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(historicalReader), /\[T29_SCOPE\]/);
assert.deepEqual(await readLanceGoldSource(historicalReader, 'historical'), productionSlots);

const damagedHistory = clone(missing);
damagedHistory.canonical.records.find(row => row.templateId === 1 && row.sourceArrayIndex === 0).levelUpSourceArrayIndex++;
await assert.rejects(() => readLanceGoldDisplay(readerFor(damagedHistory)), { message: 'Lance gold level locator mismatch' });
await assert.rejects(() => readLanceGoldSource(readerFor(damagedHistory), 'historical'), { message: 'Lance gold level locator mismatch' });

const reversed = clone(full);
const excerpt = reversed.evidence.template29;
[excerpt.rawLevelUpInfoIds[0], excerpt.rawLevelUpInfoIds[1]] = [excerpt.rawLevelUpInfoIds[1], excerpt.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt.references, 0], [reversed.canonical.records, 90]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed), /\[T29_SOURCE_ORDER\]/);

const wrongLocator = clone(full);
const second = wrongLocator.evidence.template29.references[1];
for (const row of [wrongLocator.evidence.template29.references[0], wrongLocator.canonical.records[90]]) {
  row.levelUpSourceArrayIndex = second.levelUpSourceArrayIndex;
  row.levelUpRecordLocator = second.levelUpRecordLocator;
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator), /\[T29_LEVEL_LOCATOR\]/);

const duplicate = clone(full);
duplicate.canonical.records[99].sourceArrayIndex = 8;
assert.throws(() => validateFullTemplateLevelReferences(duplicate), /\[T29_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate)), /\[T29_CANONICAL\]/);
console.log('Template 29 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing32 = clone(full);
missing32.canonical.sourceOrder.splice(10);
missing32.canonical.records.splice(100);
delete missing32.evidence.template32;
assert.throws(() => validateFullTemplateLevelReferences(missing32), /\[T32_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing32)), /\[T32_SCOPE\]/);

const wrongTemplate = clone(full);
wrongTemplate.canonical.sourceOrder[10] = 29;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate), /\[T32_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate)), /\[T32_SCOPE\]/);

const reversed32 = clone(full);
const excerpt32 = reversed32.evidence.template32;
[excerpt32.rawLevelUpInfoIds[0], excerpt32.rawLevelUpInfoIds[1]] = [excerpt32.rawLevelUpInfoIds[1], excerpt32.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt32.references, 0], [reversed32.canonical.records, 100]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed32), /\[T32_SOURCE_ORDER\]/);

const wrongLocator32 = clone(full);
for (const row of [wrongLocator32.evidence.template32.references[0], wrongLocator32.canonical.records[100]]) {
  row.levelUpSourceArrayIndex = 156;
  row.levelUpRecordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=157';
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator32), /\[T32_LEVEL_LOCATOR\]/);

const duplicate32 = clone(full);
duplicate32.canonical.records[109].sourceArrayIndex = 8;
assert.throws(() => validateFullTemplateLevelReferences(duplicate32), /\[T32_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate32)), /\[T32_CANONICAL\]/);
console.log('Template 32 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing3 = clone(full);
missing3.canonical.sourceOrder.splice(11);
missing3.canonical.records.splice(110);
delete missing3.evidence.template3;
assert.throws(() => validateFullTemplateLevelReferences(missing3), /\[T3_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing3)), /\[T3_SCOPE\]/);

const wrongTemplate3 = clone(full);
wrongTemplate3.canonical.sourceOrder[11] = 32;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate3), /\[T3_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate3)), /\[T3_SCOPE\]/);

const reversed3 = clone(full);
const excerpt3 = reversed3.evidence.template3;
[excerpt3.rawLevelUpInfoIds[0], excerpt3.rawLevelUpInfoIds[1]] = [excerpt3.rawLevelUpInfoIds[1], excerpt3.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt3.references, 0], [reversed3.canonical.records, 110]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed3), /\[T3_SOURCE_ORDER\]/);

const wrongLocator3 = clone(full);
for (const row of [wrongLocator3.evidence.template3.references[0], wrongLocator3.canonical.records[110]]) {
  row.levelUpSourceArrayIndex = 11;
  row.levelUpRecordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=12';
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator3), /\[T3_LEVEL_LOCATOR\]/);

const duplicate3 = clone(full);
duplicate3.canonical.records[111] = clone(duplicate3.canonical.records[110]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate3), /\[T3_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate3)), /\[T3_CANONICAL\]/);
console.log('Template 3 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing4 = clone(full);
missing4.canonical.sourceOrder.splice(12);
missing4.canonical.records.splice(120);
delete missing4.evidence.template4;
assert.throws(() => validateFullTemplateLevelReferences(missing4), /\[T4_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing4)), /\[T4_SCOPE\]/);

const wrongTemplate4 = clone(full);
wrongTemplate4.canonical.sourceOrder[12] = 6;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate4), /\[T4_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate4)), /\[T4_SCOPE\]/);

const reversed4 = clone(full);
const excerpt4 = reversed4.evidence.template4;
[excerpt4.rawLevelUpInfoIds[0], excerpt4.rawLevelUpInfoIds[1]] = [excerpt4.rawLevelUpInfoIds[1], excerpt4.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt4.references, 0], [reversed4.canonical.records, 120]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed4), /\[T4_SOURCE_ORDER\]/);

const wrongLocator4 = clone(full);
for (const row of [wrongLocator4.evidence.template4.references[0], wrongLocator4.canonical.records[120]]) {
  row.levelUpSourceArrayIndex = 16;
  row.levelUpRecordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=17';
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator4), /\[T4_LEVEL_LOCATOR\]/);

const duplicate4 = clone(full);
duplicate4.canonical.records[121] = clone(duplicate4.canonical.records[120]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate4), /\[T4_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate4)), /\[T4_CANONICAL\]/);
console.log('Template 4 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing5 = clone(full);
missing5.canonical.sourceOrder.splice(13);
missing5.canonical.records.splice(130);
delete missing5.evidence.template5;
assert.equal(missing5.canonical.sourceOrder.length, 13);
assert.equal(missing5.canonical.records.length, 130);
assert.throws(() => validateFullTemplateLevelReferences(missing5), /\[T5_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing5)), /\[T5_SCOPE\]/);

const wrongTemplate5 = clone(full);
wrongTemplate5.canonical.sourceOrder[13] = 6;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate5), /\[T5_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate5)), /\[T5_SCOPE\]/);

const reversed5 = clone(full);
const excerpt5 = reversed5.evidence.template5;
[excerpt5.rawLevelUpInfoIds[0], excerpt5.rawLevelUpInfoIds[1]] = [excerpt5.rawLevelUpInfoIds[1], excerpt5.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt5.references, 0], [reversed5.canonical.records, 130]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed5), /\[T5_SOURCE_ORDER\]/);

const wrongLocator5 = clone(full);
for (const row of [wrongLocator5.evidence.template5.references[0], wrongLocator5.canonical.records[130]]) {
  row.levelUpSourceArrayIndex = 21;
  row.levelUpRecordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=22';
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator5), /\[T5_LEVEL_LOCATOR\]/);

const duplicate5 = clone(full);
duplicate5.canonical.records[131] = clone(duplicate5.canonical.records[130]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate5), /\[T5_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate5)), /\[T5_CANONICAL\]/);
console.log('Template 5 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing6 = clone(full);
missing6.canonical.sourceOrder.splice(14);
missing6.canonical.records.splice(140);
delete missing6.evidence.template6;
assert.equal(missing6.canonical.sourceOrder.length, 14);
assert.equal(missing6.canonical.records.length, 140);
assert.throws(() => validateFullTemplateLevelReferences(missing6), /\[T6_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing6)), /\[T6_SCOPE\]/);

const wrongTemplate6 = clone(full);
wrongTemplate6.canonical.sourceOrder[14] = 7;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate6), /\[T6_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate6)), /\[T6_SCOPE\]/);

const wrongTemplateRow6 = clone(full);
wrongTemplateRow6.evidence.template6.templateSourceArrayIndex = 4;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplateRow6), /\[T6_SCOPE\]/);

const reversed6 = clone(full);
const excerpt6 = reversed6.evidence.template6;
[excerpt6.rawLevelUpInfoIds[0], excerpt6.rawLevelUpInfoIds[1]] = [excerpt6.rawLevelUpInfoIds[1], excerpt6.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt6.references, 0], [reversed6.canonical.records, 140]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed6), /\[T6_SOURCE_ORDER\]/);

const wrongLocator6 = clone(full);
for (const row of [wrongLocator6.evidence.template6.references[0], wrongLocator6.canonical.records[140]]) {
  row.levelUpSourceArrayIndex = 26;
  row.levelUpRecordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=27';
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator6), /\[T6_LEVEL_LOCATOR\]/);

const duplicate6 = clone(full);
duplicate6.canonical.records[141] = clone(duplicate6.canonical.records[140]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate6), /\[T6_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate6)), /\[T6_CANONICAL\]/);
console.log('Template 6 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing28 = clone(full);
missing28.canonical.sourceOrder.splice(15);
missing28.canonical.records.splice(150);
delete missing28.evidence.template28;
assert.equal(missing28.canonical.sourceOrder.length, 15);
assert.equal(missing28.canonical.records.length, 150);
assert.throws(() => validateFullTemplateLevelReferences(missing28), /\[T28_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing28)), /\[T28_SCOPE\]/);

const wrongTemplate28 = clone(full);
wrongTemplate28.canonical.sourceOrder[15] = 7;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate28), /\[T28_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate28)), /\[T28_SCOPE\]/);

const wrongTemplateRow28 = clone(full);
wrongTemplateRow28.evidence.template28.templateSourceArrayIndex = 6;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplateRow28), /\[T28_SCOPE\]/);

const reversed28 = clone(full);
const excerpt28 = reversed28.evidence.template28;
[excerpt28.rawLevelUpInfoIds[0], excerpt28.rawLevelUpInfoIds[1]] = [excerpt28.rawLevelUpInfoIds[1], excerpt28.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt28.references, 0], [reversed28.canonical.records, 150]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed28), /\[T28_SOURCE_ORDER\]/);

const wrongLocator28 = clone(full);
for (const row of [wrongLocator28.evidence.template28.references[0], wrongLocator28.canonical.records[150]]) {
  row.levelUpSourceArrayIndex = 136;
  row.levelUpRecordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=137';
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator28), /\[T28_LEVEL_LOCATOR\]/);

const duplicate28 = clone(full);
duplicate28.canonical.records[151] = clone(duplicate28.canonical.records[150]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate28), /\[T28_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate28)), /\[T28_CANONICAL\]/);
console.log('Template 28 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing36 = clone(full);
missing36.canonical.sourceOrder.splice(16);
missing36.canonical.records.splice(160);
delete missing36.evidence.template36;
assert.equal(missing36.canonical.sourceOrder.length, 16);
assert.equal(missing36.canonical.records.length, 160);
assert.throws(() => validateFullTemplateLevelReferences(missing36), /\[T36_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing36)), /\[T36_SCOPE\]/);

const wrongTemplate36 = clone(full);
wrongTemplate36.canonical.sourceOrder[16] = 30;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate36), /\[T36_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate36)), /\[T36_SCOPE\]/);

const wrongTemplateRow36 = clone(full);
wrongTemplateRow36.evidence.template36.templateSourceArrayIndex = 29;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplateRow36), /\[T36_SCOPE\]/);

const reversed36 = clone(full);
const excerpt36 = reversed36.evidence.template36;
[excerpt36.rawLevelUpInfoIds[0], excerpt36.rawLevelUpInfoIds[1]] = [excerpt36.rawLevelUpInfoIds[1], excerpt36.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt36.references, 0], [reversed36.canonical.records, 160]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed36), /\[T36_SOURCE_ORDER\]/);

const wrongLocator36 = clone(full);
for (const row of [wrongLocator36.evidence.template36.references[0], wrongLocator36.canonical.records[160]]) {
  row.levelUpSourceArrayIndex = 145;
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator36), /\[T36_LEVEL_LOCATOR\]/);

const duplicate36 = clone(full);
duplicate36.canonical.records[161] = clone(duplicate36.canonical.records[160]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate36), /\[T36_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate36)), /\[T36_CANONICAL\]/);
console.log('Template 36 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing39 = clone(full);
missing39.canonical.sourceOrder.splice(17);
missing39.canonical.records.splice(170);
delete missing39.evidence.template39;
assert.equal(missing39.canonical.sourceOrder.length, 17);
assert.equal(missing39.canonical.records.length, 170);
assert.throws(() => validateFullTemplateLevelReferences(missing39), /\[T39_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing39)), /\[T39_SCOPE\]/);

const wrongTemplate39 = clone(full);
wrongTemplate39.canonical.sourceOrder[17] = 33;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate39), /\[T39_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate39)), /\[T39_SCOPE\]/);

const wrongTemplateRow39 = clone(full);
wrongTemplateRow39.evidence.template39.templateSourceArrayIndex = 32;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplateRow39), /\[T39_SCOPE\]/);

const reversed39 = clone(full);
const excerpt39 = reversed39.evidence.template39;
[excerpt39.rawLevelUpInfoIds[0], excerpt39.rawLevelUpInfoIds[1]] = [excerpt39.rawLevelUpInfoIds[1], excerpt39.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt39.references, 0], [reversed39.canonical.records, 170]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed39), /\[T39_SOURCE_ORDER\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(reversed39)), /\[T39_CANONICAL\]/);

const wrongLocator39 = clone(full);
for (const row of [wrongLocator39.evidence.template39.references[0], wrongLocator39.canonical.records[170]]) {
  row.levelUpSourceArrayIndex = 160;
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator39), /\[T39_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(wrongLocator39)), /\[T39_CANONICAL\]/);

const duplicate39 = clone(full);
duplicate39.canonical.records[171] = clone(duplicate39.canonical.records[170]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate39), /\[T39_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate39)), /\[T39_CANONICAL\]/);
console.log('Template 39 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing35 = clone(full);
missing35.canonical.sourceOrder.splice(18);
missing35.canonical.records.splice(180);
delete missing35.evidence.template35;
assert.equal(missing35.canonical.sourceOrder.length, 18);
assert.equal(missing35.canonical.records.length, 180);
assert.throws(() => validateFullTemplateLevelReferences(missing35), /\[T35_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing35)), /\[T35_SCOPE\]/);

const wrongTemplate35 = clone(full);
wrongTemplate35.canonical.sourceOrder[18] = 29;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate35), /\[T35_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate35)), /\[T35_SCOPE\]/);

const wrongTemplateRow35 = clone(full);
wrongTemplateRow35.evidence.template35.templateSourceArrayIndex = 28;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplateRow35), /\[T35_SCOPE\]/);

const extraKey35 = clone(full);
extraKey35.evidence.template35.extra = true;
assert.throws(() => validateFullTemplateLevelReferences(extraKey35), /\[SCHEMA\]/);

const aliased35 = clone(full);
const parent29 = aliased35.canonical.records.find(row => row.templateId === 29 && row.sourceArrayIndex === 0);
assert.deepEqual([parent29.levelUpInfoId, parent29.levelUpSourceArrayIndex, parent29.levelUpRecordLocator],
  [141, 140, 'ConfigDataCastingLawLevelUpInfo#ID=141']);
for (const row of [aliased35.evidence.template35.references[0], aliased35.canonical.records[180]]) {
  row.levelUpInfoId = parent29.levelUpInfoId;
  row.levelUpSourceArrayIndex = parent29.levelUpSourceArrayIndex;
  row.levelUpRecordLocator = parent29.levelUpRecordLocator;
}
assert.throws(() => validateFullTemplateLevelReferences(aliased35), /\[T35_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(aliased35)), /\[T35_CANONICAL\]/);

const reversed35 = clone(full);
const excerpt35 = reversed35.evidence.template35;
[excerpt35.rawLevelUpInfoIds[0], excerpt35.rawLevelUpInfoIds[1]] = [excerpt35.rawLevelUpInfoIds[1], excerpt35.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt35.references, 0], [reversed35.canonical.records, 180]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed35), /\[T35_SOURCE_ORDER\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(reversed35)), /\[T35_CANONICAL\]/);

const wrongLocator35 = clone(full);
for (const row of [wrongLocator35.evidence.template35.references[0], wrongLocator35.canonical.records[180]]) {
  row.levelUpSourceArrayIndex = 140;
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator35), /\[T35_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(wrongLocator35)), /\[T35_CANONICAL\]/);

const duplicate35 = clone(full);
duplicate35.canonical.records[181] = clone(duplicate35.canonical.records[180]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate35), /\[T35_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate35)), /\[T35_CANONICAL\]/);
console.log('Template 35 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing38 = clone(full);
missing38.canonical.sourceOrder.splice(19);
missing38.canonical.records.splice(190);
delete missing38.evidence.template38;
assert.equal(missing38.canonical.sourceOrder.length, 19);
assert.equal(missing38.canonical.records.length, 190);
assert.throws(() => validateFullTemplateLevelReferences(missing38), /\[T38_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing38)), /\[T38_SCOPE\]/);

const wrongTemplate38 = clone(full);
wrongTemplate38.canonical.sourceOrder[19] = 32;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate38), /\[T38_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate38)), /\[T38_SCOPE\]/);

const wrongTemplateRow38 = clone(full);
wrongTemplateRow38.evidence.template38.templateSourceArrayIndex = 31;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplateRow38), /\[T38_SCOPE\]/);

const extraKey38 = clone(full);
extraKey38.evidence.template38.extra = true;
assert.throws(() => validateFullTemplateLevelReferences(extraKey38), /\[SCHEMA\]/);

const aliased38 = clone(full);
const parent32 = aliased38.canonical.records.find(row => row.templateId === 32 && row.sourceArrayIndex === 0);
assert.deepEqual([parent32.levelUpInfoId, parent32.levelUpSourceArrayIndex, parent32.levelUpRecordLocator],
  [156, 155, 'ConfigDataCastingLawLevelUpInfo#ID=156']);
for (const row of [aliased38.evidence.template38.references[0], aliased38.canonical.records[190]]) {
  row.levelUpInfoId = parent32.levelUpInfoId;
  row.levelUpSourceArrayIndex = parent32.levelUpSourceArrayIndex;
  row.levelUpRecordLocator = parent32.levelUpRecordLocator;
}
assert.throws(() => validateFullTemplateLevelReferences(aliased38), /\[T38_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(aliased38)), /\[T38_CANONICAL\]/);

const reversed38 = clone(full);
const excerpt38 = reversed38.evidence.template38;
[excerpt38.rawLevelUpInfoIds[0], excerpt38.rawLevelUpInfoIds[1]] = [excerpt38.rawLevelUpInfoIds[1], excerpt38.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt38.references, 0], [reversed38.canonical.records, 190]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed38), /\[T38_SOURCE_ORDER\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(reversed38)), /\[T38_CANONICAL\]/);

const wrongLocator38 = clone(full);
for (const row of [wrongLocator38.evidence.template38.references[0], wrongLocator38.canonical.records[190]]) {
  row.levelUpSourceArrayIndex = 155;
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator38), /\[T38_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(wrongLocator38)), /\[T38_CANONICAL\]/);

const duplicate38 = clone(full);
duplicate38.canonical.records[191] = clone(duplicate38.canonical.records[190]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate38), /\[T38_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate38)), /\[T38_CANONICAL\]/);
console.log('Template 38 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing19 = clone(full);
missing19.canonical.sourceOrder.splice(20);
missing19.canonical.records.splice(200);
delete missing19.evidence.template19;
assert.equal(missing19.canonical.sourceOrder.length, 20);
assert.equal(missing19.canonical.records.length, 200);
assert.throws(() => validateFullTemplateLevelReferences(missing19), /\[T19_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing19)), /\[T19_SCOPE\]/);

const wrongTemplate19 = clone(full);
wrongTemplate19.canonical.sourceOrder[20] = 26;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate19), /\[T19_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate19)), /\[T19_SCOPE\]/);

const wrongTemplateRow19 = clone(full);
wrongTemplateRow19.evidence.template19.templateSourceArrayIndex = 25;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplateRow19), /\[T19_SCOPE\]/);

const extraKey19 = clone(full);
extraKey19.evidence.template19.extra = true;
assert.throws(() => validateFullTemplateLevelReferences(extraKey19), /\[SCHEMA\]/);

const aliased19 = clone(full);
const parent26 = { levelUpInfoId: 126, levelUpSourceArrayIndex: 125, levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=126' };
assert.deepEqual([parent26.levelUpInfoId, parent26.levelUpSourceArrayIndex, parent26.levelUpRecordLocator],
  [126, 125, 'ConfigDataCastingLawLevelUpInfo#ID=126']);
for (const row of [aliased19.evidence.template19.references[0], aliased19.canonical.records[200]]) {
  row.levelUpInfoId = parent26.levelUpInfoId;
  row.levelUpSourceArrayIndex = parent26.levelUpSourceArrayIndex;
  row.levelUpRecordLocator = parent26.levelUpRecordLocator;
}
assert.throws(() => validateFullTemplateLevelReferences(aliased19), /\[T19_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(aliased19)), /\[T19_CANONICAL\]/);

const reversed19 = clone(full);
const excerpt19 = reversed19.evidence.template19;
[excerpt19.rawLevelUpInfoIds[0], excerpt19.rawLevelUpInfoIds[1]] = [excerpt19.rawLevelUpInfoIds[1], excerpt19.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt19.references, 0], [reversed19.canonical.records, 200]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed19), /\[T19_SOURCE_ORDER\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(reversed19)), /\[T19_CANONICAL\]/);

const wrongLocator19 = clone(full);
for (const row of [wrongLocator19.evidence.template19.references[0], wrongLocator19.canonical.records[200]]) {
  row.levelUpSourceArrayIndex = 125;
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator19), /\[T19_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(wrongLocator19)), /\[T19_CANONICAL\]/);

const duplicate19 = clone(full);
duplicate19.canonical.records[201] = clone(duplicate19.canonical.records[200]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate19), /\[T19_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate19)), /\[T19_CANONICAL\]/);
console.log('Template 19 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing10 = clone(full);
missing10.canonical.sourceOrder.splice(21);
missing10.canonical.records.splice(210);
delete missing10.evidence.template10;
assert.throws(() => validateFullTemplateLevelReferences(missing10), /\[T10_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing10)), /\[T10_SCOPE\]/);

const wrongTemplate10 = clone(full);
wrongTemplate10.canonical.sourceOrder[21] = 3;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate10), /\[T10_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate10)), /\[T10_SCOPE\]/);

const wrongTemplateRow10 = clone(full);
wrongTemplateRow10.evidence.template10.templateSourceArrayIndex = 2;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplateRow10), /\[T10_SCOPE\]/);

const extraKey10 = clone(full);
extraKey10.evidence.template10.extra = true;
assert.throws(() => validateFullTemplateLevelReferences(extraKey10), /\[SCHEMA\]/);

const aliased10 = clone(full);
const parent3 = aliased10.canonical.records.find(row => row.templateId === 3 && row.sourceArrayIndex === 0);
assert.deepEqual([parent3.levelUpInfoId, parent3.levelUpSourceArrayIndex, parent3.levelUpRecordLocator],
  [11, 10, 'ConfigDataCastingLawLevelUpInfo#ID=11']);
for (const row of [aliased10.evidence.template10.references[0], aliased10.canonical.records[210]]) {
  row.levelUpInfoId = parent3.levelUpInfoId;
  row.levelUpSourceArrayIndex = parent3.levelUpSourceArrayIndex;
  row.levelUpRecordLocator = parent3.levelUpRecordLocator;
}
assert.throws(() => validateFullTemplateLevelReferences(aliased10), /\[T10_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(aliased10)), /\[T10_CANONICAL\]/);

const wrongLocator10 = clone(full);
for (const row of [wrongLocator10.evidence.template10.references[0], wrongLocator10.canonical.records[210]]) {
  row.levelUpSourceArrayIndex = 10;
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator10), /\[T10_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(wrongLocator10)), /\[T10_CANONICAL\]/);

const reversed10 = clone(full);
const excerpt10 = reversed10.evidence.template10;
[excerpt10.rawLevelUpInfoIds[0], excerpt10.rawLevelUpInfoIds[1]] = [excerpt10.rawLevelUpInfoIds[1], excerpt10.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt10.references, 0], [reversed10.canonical.records, 210]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed10), /\[T10_SOURCE_ORDER\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(reversed10)), /\[T10_CANONICAL\]/);

const duplicate10 = clone(full);
duplicate10.canonical.records[211] = clone(duplicate10.canonical.records[210]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate10), /\[T10_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate10)), /\[T10_CANONICAL\]/);
console.log('Template 10 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missing50 = clone(full);
missing50.canonical.sourceOrder.splice(22);
missing50.canonical.records.splice(220);
delete missing50.evidence.template50;
assert.throws(() => validateFullTemplateLevelReferences(missing50), /\[T50_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing50)), /\[T50_SCOPE\]/);

const wrongTemplate50 = clone(full);
wrongTemplate50.canonical.sourceOrder[22] = 28;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplate50), /\[T50_SCOPE\]/);
await assert.rejects(() => readLanceGoldSource(readerFor(wrongTemplate50)), /\[T50_SCOPE\]/);

const wrongTemplateRow50 = clone(full);
wrongTemplateRow50.evidence.template50.templateSourceArrayIndex = 27;
assert.throws(() => validateFullTemplateLevelReferences(wrongTemplateRow50), /\[T50_SCOPE\]/);

const extraKey50 = clone(full);
extraKey50.evidence.template50.extra = true;
assert.throws(() => validateFullTemplateLevelReferences(extraKey50), /\[SCHEMA\]/);

const aliased50 = clone(full);
const parent28 = aliased50.canonical.records.find(row => row.templateId === 28 && row.sourceArrayIndex === 0);
assert.deepEqual([parent28.levelUpInfoId, parent28.levelUpSourceArrayIndex, parent28.levelUpRecordLocator],
  [136, 135, 'ConfigDataCastingLawLevelUpInfo#ID=136']);
for (const row of [aliased50.evidence.template50.references[0], aliased50.canonical.records[220]]) {
  row.levelUpInfoId = parent28.levelUpInfoId;
  row.levelUpSourceArrayIndex = parent28.levelUpSourceArrayIndex;
  row.levelUpRecordLocator = parent28.levelUpRecordLocator;
}
assert.throws(() => validateFullTemplateLevelReferences(aliased50), /\[T50_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(aliased50)), /\[T50_CANONICAL\]/);

const wrongLocator50 = clone(full);
for (const row of [wrongLocator50.evidence.template50.references[0], wrongLocator50.canonical.records[220]]) {
  row.levelUpSourceArrayIndex = 135;
}
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator50), /\[T50_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(wrongLocator50)), /\[T50_CANONICAL\]/);

const reversed50 = clone(full);
const excerpt50 = reversed50.evidence.template50;
[excerpt50.rawLevelUpInfoIds[0], excerpt50.rawLevelUpInfoIds[1]] = [excerpt50.rawLevelUpInfoIds[1], excerpt50.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt50.references, 0], [reversed50.canonical.records, 220]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed50), /\[T50_SOURCE_ORDER\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(reversed50)), /\[T50_CANONICAL\]/);

const duplicate50 = clone(full);
duplicate50.canonical.records[221] = clone(duplicate50.canonical.records[220]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate50), /\[T50_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate50)), /\[T50_CANONICAL\]/);
console.log('Template 50 LevelUp references: PASS (10 ordered slots, full owner and production display)');

const missingBoth = clone(full);
missingBoth.canonical.sourceOrder.splice(23);
missingBoth.canonical.records.splice(230);
delete missingBoth.evidence.template9;
delete missingBoth.evidence.template46;
assert.throws(() => validateFullTemplateLevelReferences(missingBoth), /\[T9_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missingBoth)), /\[T9_SCOPE\]/);

const missing46 = clone(full);
missing46.canonical.sourceOrder.splice(24);
missing46.canonical.records.splice(240);
delete missing46.evidence.template46;
assert.throws(() => validateFullTemplateLevelReferences(missing46), /\[T46_SCOPE\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(missing46)), /\[T46_SCOPE\]/);

const swappedChildren = clone(full);
for (const [first, second] of [[swappedChildren.evidence.template9.references[0], swappedChildren.evidence.template46.references[0]],
  [swappedChildren.canonical.records[230], swappedChildren.canonical.records[240]]]) {
  for (const key of ['levelUpInfoId', 'levelUpSourceArrayIndex', 'levelUpRecordLocator']) [first[key], second[key]] = [second[key], first[key]];
}
assert.throws(() => validateFullTemplateLevelReferences(swappedChildren), /\[T9_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(swappedChildren)), /\[T9_CANONICAL\]/);

const wrongLocator46 = clone(full);
for (const row of [wrongLocator46.evidence.template46.references[0], wrongLocator46.canonical.records[240]]) row.levelUpSourceArrayIndex = 40;
assert.throws(() => validateFullTemplateLevelReferences(wrongLocator46), /\[T46_LEVEL_LOCATOR\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(wrongLocator46)), /\[T46_CANONICAL\]/);

const reversed46 = clone(full);
const excerpt46 = reversed46.evidence.template46;
[excerpt46.rawLevelUpInfoIds[0], excerpt46.rawLevelUpInfoIds[1]] = [excerpt46.rawLevelUpInfoIds[1], excerpt46.rawLevelUpInfoIds[0]];
for (const [rows, start] of [[excerpt46.references, 0], [reversed46.canonical.records, 240]]) {
  [rows[start], rows[start + 1]] = [rows[start + 1], rows[start]];
  rows[start].sourceArrayIndex = 0;
  rows[start + 1].sourceArrayIndex = 1;
}
assert.throws(() => validateFullTemplateLevelReferences(reversed46), /\[T46_SOURCE_ORDER\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(reversed46)), /\[T46_CANONICAL\]/);

const duplicate46 = clone(full);
duplicate46.canonical.records[241] = clone(duplicate46.canonical.records[240]);
assert.throws(() => validateFullTemplateLevelReferences(duplicate46), /\[T46_CANONICAL\]/);
await assert.rejects(() => readLanceGoldDisplay(readerFor(duplicate46)), /\[T46_CANONICAL\]/);
console.log('Templates 9 and 46 LevelUp references: PASS (20 ordered slots, full owner and production display)');
