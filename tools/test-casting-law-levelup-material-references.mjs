import assert from 'node:assert/strict';
import { lianaCastingInput } from './liana-casting-input.mjs';
import { readFile } from 'node:fs/promises';import { resolve } from 'node:path';
import { validateCastingLawLevelUpMaterialReferencesData, validateFullMaterialReferences } from './validate-casting-law-levelup-material-references.mjs';
const materialPath = 'canonical/casting-law-levelup-material-references.v1.json';
const relationPath = 'canonical/casting-law-template-level-references.v1.json';
const parse = async path => JSON.parse(await readFile(resolve(path), 'utf8'));
const full = {
  evidence: await parse('evidence/source/jobs/casting-law-levelup-material-references.v1.json'),
  canonical: await parse(materialPath),
  templateLevelReferences: await parse(relationPath),
};
const { template1Upper, ...evidence } = full.evidence;
const base = {
  evidence,
  canonical: lianaCastingInput(materialPath, full.canonical),
  templateLevelReferences: lianaCastingInput(relationPath, full.templateLevelReferences),
};
const clone=x=>structuredClone(x);
const tests=[
 ['wrong LevelUp endpoint',x=>{x.canonical.records[0].levelUpInfoId=999;}],
 ['wrong source material field',x=>{x.evidence.levelRecords[0].field='LevelUpGoldCost';}],
 ['field value mutation',x=>{x.evidence.levelRecords[0].rawValue[0].Count+=1;}],
 ['array order mutation',x=>{x.evidence.levelRecords[1].rawValue.reverse();}],
 ['array row removal',x=>{x.canonical.records.pop();}],
 ['array duplicate removal',x=>{x.evidence.materialRecords.splice(1,1);}],
 ['GoodsType namespace mutation',x=>{x.canonical.records[0].rawMaterial.GoodsType=5;}],
 ['Item ID mismatch',x=>{x.canonical.records[0].rawMaterial.Id=999;}],
 ['Count type mutation',x=>{x.evidence.materialRecords[0].rawMaterial.Count='20';}],
 ['wrong ItemInfo endpoint',x=>{x.evidence.itemEndpoints[0].fields.ID=777;}],
 ['missing ItemInfo endpoint',x=>{x.evidence.itemEndpoints.pop();}],
 ['source commit mutation',x=>{x.evidence.sourceSnapshot.commit='0'.repeat(40);}],
 ['LevelUp blob mutation',x=>{x.evidence.levelUpSource.blobSha1='0'.repeat(40);}],
 ['ItemInfo blob mutation',x=>{x.evidence.itemSource.blobSha1='0'.repeat(40);}],
 ['Hero relation mixed in',x=>{x.canonical.records[0].heroId=15;}],
 ['payment semantics added',x=>{x.canonical.records[0].paid=true;}],
 ['consumption rule added',x=>{x.canonical.records[0].consumed=true;}],
 ['runtime unlock added',x=>{x.canonical.records[0].unlockCondition=true;}],
 ['wrong legacy relation rule',x=>{x.evidence.legacyContract.relationRule='guess';}],
];
for(const [name,mutate] of tests){const sample=clone(base);mutate(sample);let rejected=false;try{validateCastingLawLevelUpMaterialReferencesData(sample);}catch{rejected=true;}if(!rejected)throw new Error(`negative control failed: ${name}`);}
validateCastingLawLevelUpMaterialReferencesData(base);process.stdout.write(`Casting Law LevelUp material-reference negative controls: PASS (${tests.length})\n`);

const replacement = structuredClone(base);
const sharedLevels = full.templateLevelReferences;
replacement.templateLevelReferences.records[0] = sharedLevels.records.find(row => row.templateId === 1 && row.sourceArrayIndex === 0);
assert.equal(replacement.templateLevelReferences.records[0].levelUpInfoId, 1);
assert.equal(replacement.templateLevelReferences.records.length, 50);
assert.throws(() => validateCastingLawLevelUpMaterialReferencesData(replacement), /LEVEL_ROWS/);

assert.deepEqual(validateFullMaterialReferences(full), validateCastingLawLevelUpMaterialReferencesData(base));

function rejectsUpperChange(label, code, mutate) {
  const sample = clone(full);
  mutate(sample, sample.evidence.template1Upper.levelRecords, sample.canonical.template1Upper.records);
  assert.throws(() => validateFullMaterialReferences(sample),
    error => error.message.startsWith('Casting Law LevelUp material reference validation failed [' + code + ']:'),
    label);
}

rejectsUpperChange('forged field on 10001', 'T1_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsUpperChange('10001 attributed to an identical material array on 10066', 'T1_LEVEL_LOCATOR', (sample, levels, rows) => {
  const other = sample.evidence.levelRecords.find(row => row.levelUpInfoId === 10066);
  assert.deepEqual(levels[0].rawValue, other.rawValue);
  levels[0].sourceArrayIndex = rows[0].levelUpSourceArrayIndex = other.sourceArrayIndex;
  levels[0].recordLocator = rows[0].levelUpRecordLocator = other.recordLocator;
});
rejectsUpperChange('10002 material and canonical order reversed', 'T1_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsUpperChange('substitution of another verified ItemInfo endpoint', 'T1_SOURCE_PROJECTION', (_, levels, rows) => {
  Object.assign(levels[0].rawValue[0], { Id: 3309, Count: 9 });
  Object.assign(rows[0].rawMaterial, { Id: 3309, Count: 9 });
});
rejectsUpperChange('lower Template 1 level in the last upper slot', 'T1_SCOPE', (sample, levels, rows) => {
  const lower = sample.templateLevelReferences.records.find(row => row.templateId === 1 && row.sourceArrayIndex === 4);
  Object.assign(levels[4], { templateSourceArrayIndex: lower.sourceArrayIndex, levelUpInfoId: lower.levelUpInfoId,
    sourceArrayIndex: lower.levelUpSourceArrayIndex, recordLocator: lower.levelUpRecordLocator });
  for (const row of rows.filter(row => row.levelUpInfoId === 10005)) {
    Object.assign(row, { levelUpInfoId: lower.levelUpInfoId, levelUpSourceArrayIndex: lower.levelUpSourceArrayIndex,
      levelUpRecordLocator: lower.levelUpRecordLocator });
  }
});
rejectsUpperChange('projected material canonical in the full validator', 'T1_EXTENSION', sample => {
  sample.canonical = lianaCastingInput(materialPath, sample.canonical);
});
process.stdout.write('Template 1 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');
