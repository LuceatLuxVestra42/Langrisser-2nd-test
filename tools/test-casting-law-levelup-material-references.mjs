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
const { template9Lower, template46Lower, ...throughTemplate46UpperEvidence } = full.evidence;
const { template9Upper, template46Upper, ...throughTemplate50Evidence } = throughTemplate46UpperEvidence;
const { template50Lower, ...throughTemplate50UpperEvidence } = throughTemplate50Evidence;
const { template50Upper, ...throughTemplate10Evidence } = throughTemplate50UpperEvidence;
const { template10Lower, ...throughTemplate10UpperEvidence } = throughTemplate10Evidence;
const { template10Upper, ...throughTemplate19Evidence } = throughTemplate10UpperEvidence;
const { template19Lower, ...throughTemplate19UpperEvidence } = throughTemplate19Evidence;
const { template19Upper, ...throughTemplate38Evidence } = throughTemplate19UpperEvidence;
const { template38Lower, ...throughTemplate38UpperEvidence } = throughTemplate38Evidence;
const { template9Lower: template9LowerCanonical, template46Lower: template46LowerCanonical, ...throughTemplate46UpperCanonical } = full.canonical;
const { template9Upper: template9Canonical, template46Upper: template46Canonical, ...throughTemplate50Canonical } = throughTemplate46UpperCanonical;
const { template50Lower: template50LowerCanonical, ...throughTemplate50UpperCanonical } = throughTemplate50Canonical;
const { template50Upper: template50Canonical, ...throughTemplate10Canonical } = throughTemplate50UpperCanonical;
const { template10Lower: template10LowerCanonical, ...throughTemplate10UpperCanonical } = throughTemplate10Canonical;
const { template10Upper: template10Canonical, ...throughTemplate19Canonical } = throughTemplate10UpperCanonical;
const { template19Lower: template19LowerCanonical, ...throughTemplate19UpperCanonical } = throughTemplate19Canonical;
const { template19Upper: template19Canonical, ...throughTemplate38Canonical } = throughTemplate19UpperCanonical;
const { template38Lower: template38LowerCanonical, ...throughTemplate38UpperCanonical } = throughTemplate38Canonical;
const { template38Upper, ...throughTemplate35Evidence } = throughTemplate38UpperEvidence;
const { template38Upper: template38Canonical, ...throughTemplate35Canonical } = throughTemplate38UpperCanonical;
const { template35Lower, ...throughTemplate35UpperEvidence } = throughTemplate35Evidence;
const { template35Lower: template35LowerCanonical, ...throughTemplate35UpperCanonical } = throughTemplate35Canonical;
const { template35Upper, ...throughTemplate39Evidence } = throughTemplate35UpperEvidence;
const { template35Upper: template35Canonical, ...throughTemplate39Canonical } = throughTemplate35UpperCanonical;
const { template39Lower, ...throughTemplate39UpperEvidence } = throughTemplate39Evidence;
const { template39Lower: template39LowerCanonical, ...throughTemplate39UpperCanonical } = throughTemplate39Canonical;
const { template39Upper, ...throughTemplate36Evidence } = throughTemplate39UpperEvidence;
const { template39Upper: template39Canonical, ...throughTemplate36Canonical } = throughTemplate39UpperCanonical;
const { template36Lower, ...throughTemplate36UpperEvidence } = throughTemplate36Evidence;
const { template36Lower: template36LowerCanonical, ...throughTemplate36UpperCanonical } = throughTemplate36Canonical;
const { template36Upper, ...throughTemplate28Evidence } = throughTemplate36UpperEvidence;
const { template36Upper: template36Canonical, ...throughTemplate28Canonical } = throughTemplate36UpperCanonical;
const { template28Lower, ...throughTemplate28UpperEvidence } = throughTemplate28Evidence;
const { template28Lower: template28LowerCanonical, ...throughTemplate28UpperCanonical } = throughTemplate28Canonical;
const { template28Upper, ...throughTemplate6Evidence } = throughTemplate28UpperEvidence;
const { template28Upper: template28Canonical, ...throughTemplate6Canonical } = throughTemplate28UpperCanonical;
const { template6Lower, ...throughTemplate6UpperEvidence } = throughTemplate6Evidence;
const { template6Lower: template6LowerCanonical, ...throughTemplate6UpperCanonical } = throughTemplate6Canonical;
const { template6Upper, ...throughTemplate5Evidence } = throughTemplate6UpperEvidence;
const { template6Upper: template6Canonical, ...throughTemplate5Canonical } = throughTemplate6UpperCanonical;
const { template5Lower, ...throughTemplate5UpperEvidence } = throughTemplate5Evidence;
const { template5Lower: template5LowerCanonical, ...throughTemplate5UpperCanonical } = throughTemplate5Canonical;
const { template5Upper, ...throughTemplate4Evidence } = throughTemplate5UpperEvidence;
const { template5Upper: template5Canonical, ...throughTemplate4Canonical } = throughTemplate5UpperCanonical;
const { template4Lower, ...throughTemplate4UpperEvidence } = throughTemplate4Evidence;
const { template4Lower: template4LowerCanonical, ...throughTemplate4UpperCanonical } = throughTemplate4Canonical;
const { template4Upper, ...throughTemplate3Evidence } = throughTemplate4UpperEvidence;
const { template4Upper: template4Canonical, ...throughTemplate3Canonical } = throughTemplate4UpperCanonical;
const { template3Lower, ...throughTemplate3UpperEvidence } = throughTemplate3Evidence;
const { template3Lower: template3LowerCanonical, ...throughTemplate3UpperCanonical } = throughTemplate3Canonical;
const { template3Upper, ...throughTemplate32Evidence } = throughTemplate3UpperEvidence;
const { template3Upper: template3Canonical, ...throughTemplate32Canonical } = throughTemplate3UpperCanonical;
const { template32Lower, ...throughTemplate32UpperEvidence } = throughTemplate32Evidence;
const { template32Lower: template32LowerCanonical, ...throughTemplate32UpperCanonical } = throughTemplate32Canonical;
const { template32Upper, ...throughTemplate29Evidence } = throughTemplate32UpperEvidence;
const { template32Upper: template32Canonical, ...throughTemplate29Canonical } = throughTemplate32UpperCanonical;
const { template29Lower, ...throughTemplate29UpperEvidence } = throughTemplate29Evidence;
const { template29Lower: template29LowerCanonical, ...throughTemplate29UpperCanonical } = throughTemplate29Canonical;
const { template29Upper, ...throughTemplate33Evidence } = throughTemplate29UpperEvidence;
const { template29Upper: template29Canonical, ...throughTemplate33Canonical } = throughTemplate29UpperCanonical;
const { template33Lower, ...throughTemplate33UpperEvidence } = throughTemplate33Evidence;
const { template33Upper, ...throughTemplate30Evidence } = throughTemplate33UpperEvidence;
const { template1Upper, template1Lower, template2Upper, template2Lower, template30Upper, template30Lower, ...evidence } = throughTemplate30Evidence;
const base = {
  evidence,
  canonical: lianaCastingInput(materialPath, throughTemplate33Canonical),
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
assert.equal(full.evidence.template38Lower.levelRecords.length, 5);
assert.equal(full.canonical.template38Lower.records.length, 12);
assert.deepEqual(Object.keys(full.evidence.template38Lower), ['levelRecords']);
assert.deepEqual(Object.keys(full.canonical.template38Lower), ['records']);
assert.equal(full.evidence.template35Lower.levelRecords.length, 5);
assert.equal(full.canonical.template35Lower.records.length, 12);
assert.deepEqual(Object.keys(full.evidence.template35Lower), ['levelRecords']);
assert.deepEqual(Object.keys(full.canonical.template35Lower), ['records']);
assert.equal(full.evidence.template39Lower.levelRecords.length, 5);
assert.equal(full.canonical.template39Lower.records.length, 12);
assert.deepEqual(Object.keys(full.evidence.template39Lower), ['levelRecords']);
assert.deepEqual(Object.keys(full.canonical.template39Lower), ['records']);
assert.equal(full.evidence.template36Lower.levelRecords.length, 5);
assert.equal(full.canonical.template36Lower.records.length, 12);
assert.deepEqual(Object.keys(full.evidence.template36Lower), ['levelRecords']);
assert.deepEqual(Object.keys(full.canonical.template36Lower), ['records']);
assert.equal(full.evidence.template28Lower.levelRecords.length, 5);
assert.equal(full.canonical.template28Lower.records.length, 12);
assert.deepEqual(Object.keys(full.evidence.template28Lower), ['levelRecords']);
assert.deepEqual(Object.keys(full.canonical.template28Lower), ['records']);
assert.equal(full.evidence.template6Lower.levelRecords.length, 5);
assert.equal(full.canonical.template6Lower.records.length, 12);
assert.equal(full.evidence.template6Lower.itemEndpoints.length, 3);
assert.equal(full.evidence.template5Lower.levelRecords.length, 5);
assert.equal(full.canonical.template5Lower.records.length, 12);
assert.deepEqual(Object.keys(full.evidence.template5Lower), ['levelRecords']);
assert.deepEqual(Object.keys(full.canonical.template5Lower), ['records']);
assert.equal(base.templateLevelReferences.records.length, 50);
assert.equal(full.evidence.template4Lower.levelRecords.length, 5);
assert.equal(full.canonical.template4Lower.records.length, 12);
assert.equal(full.evidence.template4Lower.itemEndpoints.length, 3);
assert.equal(full.evidence.template3Lower.levelRecords.length, 5);
assert.equal(full.canonical.template3Lower.records.length, 12);
assert.equal(full.evidence.template3Lower.itemEndpoints.length, 3);
assert.equal(full.evidence.template32Lower.levelRecords.length, 5);
assert.equal(full.canonical.template32Lower.records.length, 12);
assert.equal(full.evidence.template32Lower.itemEndpoints.length, 3);

function rejectsChange(section, label, code, mutate) {
  const sample = clone(full);
  mutate(sample, sample.evidence[section].levelRecords, sample.canonical[section].records);
  assert.throws(() => validateFullMaterialReferences(sample),
    error => error.message.startsWith('Casting Law LevelUp material reference validation failed [' + code + ']:'),
    label);
}

rejectsChange('template1Upper', 'forged field on 10001', 'T1_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template1Upper', '10001 attributed to an identical material array on 10066', 'T1_LEVEL_LOCATOR', (sample, levels, rows) => {
  const other = sample.evidence.levelRecords.find(row => row.levelUpInfoId === 10066);
  assert.deepEqual(levels[0].rawValue, other.rawValue);
  levels[0].sourceArrayIndex = rows[0].levelUpSourceArrayIndex = other.sourceArrayIndex;
  levels[0].recordLocator = rows[0].levelUpRecordLocator = other.recordLocator;
});
rejectsChange('template1Upper', '10002 material and canonical order reversed', 'T1_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template1Upper', 'substitution of another verified ItemInfo endpoint', 'T1_SOURCE_PROJECTION', (_, levels, rows) => {
  Object.assign(levels[0].rawValue[0], { Id: 3309, Count: 9 });
  Object.assign(rows[0].rawMaterial, { Id: 3309, Count: 9 });
});
rejectsChange('template1Upper', 'lower Template 1 level in the last upper slot', 'T1_SCOPE', (sample, levels, rows) => {
  const lower = sample.templateLevelReferences.records.find(row => row.templateId === 1 && row.sourceArrayIndex === 4);
  Object.assign(levels[4], { templateSourceArrayIndex: lower.sourceArrayIndex, levelUpInfoId: lower.levelUpInfoId,
    sourceArrayIndex: lower.levelUpSourceArrayIndex, recordLocator: lower.levelUpRecordLocator });
  for (const row of rows.filter(row => row.levelUpInfoId === 10005)) {
    Object.assign(row, { levelUpInfoId: lower.levelUpInfoId, levelUpSourceArrayIndex: lower.levelUpSourceArrayIndex,
      levelUpRecordLocator: lower.levelUpRecordLocator });
  }
});
rejectsChange('template1Upper', 'projected material canonical in the full validator', 'T1_EXTENSION', sample => {
  sample.canonical = lianaCastingInput(materialPath, sample.canonical);
});
process.stdout.write('Template 1 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

rejectsChange('template1Lower', 'prior documents without the lower sections', 'T1_LOWER_EXTENSION', sample => {
  delete sample.evidence.template1Lower;
  delete sample.canonical.template1Lower;
});
rejectsChange('template1Lower', 'upper level in the last lower slot', 'T1_LOWER_SCOPE', (sample, levels, rows) => {
  const upper = sample.evidence.template1Upper.levelRecords[4];
  Object.assign(levels[4], { templateSourceArrayIndex: upper.templateSourceArrayIndex, levelUpInfoId: upper.levelUpInfoId,
    sourceArrayIndex: upper.sourceArrayIndex, recordLocator: upper.recordLocator });
  for (const row of rows.filter(row => row.levelUpInfoId === 5)) {
    Object.assign(row, { levelUpInfoId: upper.levelUpInfoId, levelUpSourceArrayIndex: upper.sourceArrayIndex,
      levelUpRecordLocator: upper.recordLocator });
  }
});
rejectsChange('template1Lower', 'forged field on level 1', 'T1_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template1Lower', 'first level points at the second physical row', 'T1_LOWER_LEVEL_LOCATOR', (_, levels, rows) => {
  levels[0].sourceArrayIndex = 1;
  rows[0].levelUpSourceArrayIndex = 1;
});
rejectsChange('template1Lower', 'level 2 raw and canonical order reversed', 'T1_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template1Lower', 'Item 3261 attributed to row 466', 'T1_LOWER_ITEM_ENDPOINT', sample => {
  sample.evidence.template1Lower.itemEndpoints[0].sourceArrayIndex = 466;
});
process.stdout.write('Template 1 lower material references: PASS (5 levels, 12 rows, 3 endpoints, 6 rejection cases)\n');

rejectsChange('template2Upper', 'missing Template 2 upper sections', 'T2_EXTENSION', sample => {
  delete sample.evidence.template2Upper;
  delete sample.canonical.template2Upper;
});
rejectsChange('template2Upper', '10006 attributed to Template 1 level 10001', 'T2_SCOPE', (sample, levels, rows) => {
  const other = sample.evidence.template1Upper.levelRecords[0];
  assert.deepEqual(levels[0].rawValue, other.rawValue);
  Object.assign(levels[0], { templateId: other.templateId, templateSourceArrayIndex: other.templateSourceArrayIndex,
    levelUpInfoId: other.levelUpInfoId, sourceArrayIndex: other.sourceArrayIndex, recordLocator: other.recordLocator });
  Object.assign(rows[0], { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.sourceArrayIndex,
    levelUpRecordLocator: other.recordLocator });
});
rejectsChange('template2Upper', 'forged field on 10006', 'T2_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template2Upper', '10006 points to the physical row and locator for 10001', 'T2_LEVEL_LOCATOR', (sample, levels, rows) => {
  const other = sample.evidence.template1Upper.levelRecords[0];
  levels[0].sourceArrayIndex = rows[0].levelUpSourceArrayIndex = other.sourceArrayIndex;
  levels[0].recordLocator = rows[0].levelUpRecordLocator = other.recordLocator;
});
rejectsChange('template2Upper', '10007 raw and canonical order reversed', 'T2_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template2Upper', '10007 canonical material slot duplicated', 'T2_CANONICAL', (_, levels, rows) => {
  rows[2].sourceArrayIndex = 0;
});
process.stdout.write('Template 2 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

const lower2 = full.evidence.template2Lower;
assert.equal(lower2.levelRecords.length, 5);
assert.equal(full.canonical.template2Lower.records.length, 12);
assert.equal(lower2.itemEndpoints.length, 3);
rejectsChange('template2Lower', 'missing Template 2 lower sections', 'T2_LOWER_EXTENSION', sample => {
  delete sample.evidence.template2Lower;
  delete sample.canonical.template2Lower;
});
rejectsChange('template2Lower', 'upper level 10006 in the first lower slot', 'T2_LOWER_SCOPE', (sample, levels, rows) => {
  const upper = sample.evidence.template2Upper.levelRecords[0];
  Object.assign(levels[0], { templateSourceArrayIndex: upper.templateSourceArrayIndex, levelUpInfoId: upper.levelUpInfoId,
    sourceArrayIndex: upper.sourceArrayIndex, recordLocator: upper.recordLocator });
  Object.assign(rows[0], { levelUpInfoId: upper.levelUpInfoId, levelUpSourceArrayIndex: upper.sourceArrayIndex,
    levelUpRecordLocator: upper.recordLocator });
});
rejectsChange('template2Lower', 'forged field on level 6', 'T2_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template2Lower', 'level 6 points to the physical row and locator for 7', 'T2_LOWER_LEVEL_LOCATOR', (_, levels, rows) => {
  levels[0].sourceArrayIndex = rows[0].levelUpSourceArrayIndex = levels[1].sourceArrayIndex;
  levels[0].recordLocator = rows[0].levelUpRecordLocator = levels[1].recordLocator;
});
rejectsChange('template2Lower', 'level 7 raw and canonical order reversed', 'T2_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template2Lower', 'Item 3262 attributed to row 467', 'T2_LOWER_ITEM_ENDPOINT', sample => {
  sample.evidence.template2Lower.itemEndpoints[0].sourceArrayIndex = 467;
});
process.stdout.write('Template 2 lower material references: PASS (5 levels, 12 rows, 3 endpoints, 6 rejection cases)\n');

assert.deepEqual(Object.keys(full.evidence.template30Upper), ['levelRecords']);
assert.equal(full.evidence.template30Upper.levelRecords.length, 5);
assert.equal(full.canonical.template30Upper.records.length, 11);
rejectsChange('template30Upper', 'missing Template 30 upper sections', 'T30_EXTENSION', sample => {
  delete sample.evidence.template30Upper;
  delete sample.canonical.template30Upper;
});
rejectsChange('template30Upper', '10146 attributed to Template 2 level 10006', 'T30_SCOPE', (sample, levels, rows) => {
  const other = sample.evidence.template2Upper.levelRecords[0];
  assert.deepEqual(levels[0].rawValue, other.rawValue);
  Object.assign(levels[0], { templateId: other.templateId, templateSourceArrayIndex: other.templateSourceArrayIndex,
    levelUpInfoId: other.levelUpInfoId, sourceArrayIndex: other.sourceArrayIndex, recordLocator: other.recordLocator });
  Object.assign(rows[0], { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.sourceArrayIndex,
    levelUpRecordLocator: other.recordLocator });
});
rejectsChange('template30Upper', 'forged field on 10146', 'T30_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template30Upper', '10146 points to the physical row and locator for 10006', 'T30_LEVEL_LOCATOR', (sample, levels, rows) => {
  const other = sample.evidence.template2Upper.levelRecords[0];
  levels[0].sourceArrayIndex = rows[0].levelUpSourceArrayIndex = other.sourceArrayIndex;
  levels[0].recordLocator = rows[0].levelUpRecordLocator = other.recordLocator;
});
rejectsChange('template30Upper', '10147 raw and canonical order reversed', 'T30_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template30Upper', '10147 canonical material slot duplicated', 'T30_CANONICAL', (_, levels, rows) => {
  rows[2].sourceArrayIndex = 0;
});
process.stdout.write('Template 30 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

const lower30 = full.evidence.template30Lower;
assert.equal(lower30.levelRecords.length, 5);
assert.equal(full.canonical.template30Lower.records.length, 12);
assert.equal(lower30.itemEndpoints.length, 3);
rejectsChange('template30Lower', 'missing Template 30 lower sections', 'T30_LOWER_EXTENSION', sample => {
  delete sample.evidence.template30Lower;
  delete sample.canonical.template30Lower;
});
rejectsChange('template30Lower', 'upper level 10146 in the first lower slot', 'T30_LOWER_SCOPE', (sample, levels, rows) => {
  const upper = sample.evidence.template30Upper.levelRecords[0];
  Object.assign(levels[0], { templateSourceArrayIndex: upper.templateSourceArrayIndex, levelUpInfoId: upper.levelUpInfoId,
    sourceArrayIndex: upper.sourceArrayIndex, recordLocator: upper.recordLocator });
  Object.assign(rows[0], { levelUpInfoId: upper.levelUpInfoId, levelUpSourceArrayIndex: upper.sourceArrayIndex,
    levelUpRecordLocator: upper.recordLocator });
});
rejectsChange('template30Lower', 'forged field on level 146', 'T30_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template30Lower', 'level 146 points to the physical row and locator for 147', 'T30_LOWER_LEVEL_LOCATOR', (_, levels, rows) => {
  levels[0].sourceArrayIndex = rows[0].levelUpSourceArrayIndex = levels[1].sourceArrayIndex;
  levels[0].recordLocator = rows[0].levelUpRecordLocator = levels[1].recordLocator;
});
rejectsChange('template30Lower', 'level 147 raw and canonical order reversed', 'T30_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template30Lower', 'Item 3269 attributed to row 474', 'T30_LOWER_ITEM_ENDPOINT', sample => {
  sample.evidence.template30Lower.itemEndpoints[0].sourceArrayIndex = 474;
});
process.stdout.write('Template 30 lower material references: PASS (5 levels, 12 rows, 3 endpoints, 6 rejection cases)\n');

assert.deepEqual(Object.keys(full.evidence.template33Upper), ['levelRecords']);
assert.equal(full.evidence.template33Upper.levelRecords.length, 5);
assert.equal(full.canonical.template33Upper.records.length, 11);
rejectsChange('template33Upper', 'missing Template 33 upper sections', 'T33_EXTENSION', sample => {
  delete sample.evidence.template33Upper;
  delete sample.canonical.template33Upper;
});
rejectsChange('template33Upper', '10161 attributed to Template 30 level 10146', 'T33_SCOPE', (sample, levels, rows) => {
  const other = sample.evidence.template30Upper.levelRecords[0];
  assert.deepEqual(levels[0].rawValue, other.rawValue);
  Object.assign(levels[0], { templateId: other.templateId, templateSourceArrayIndex: other.templateSourceArrayIndex,
    levelUpInfoId: other.levelUpInfoId, sourceArrayIndex: other.sourceArrayIndex, recordLocator: other.recordLocator });
  Object.assign(rows[0], { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.sourceArrayIndex,
    levelUpRecordLocator: other.recordLocator });
});
rejectsChange('template33Upper', 'forged field on 10161', 'T33_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template33Upper', '10161 points to the physical row and locator for 10006', 'T33_LEVEL_LOCATOR', (sample, levels, rows) => {
  const other = sample.evidence.template2Upper.levelRecords[0];
  levels[0].sourceArrayIndex = rows[0].levelUpSourceArrayIndex = other.sourceArrayIndex;
  levels[0].recordLocator = rows[0].levelUpRecordLocator = other.recordLocator;
});
rejectsChange('template33Upper', '10162 raw and canonical order reversed', 'T33_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template33Upper', '10162 canonical material slot duplicated', 'T33_CANONICAL', (_, levels, rows) => {
  rows[2].sourceArrayIndex = 0;
});
process.stdout.write('Template 33 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

const lower33 = full.evidence.template33Lower;
assert.equal(lower33.levelRecords.length, 5);
assert.equal(full.canonical.template33Lower.records.length, 12);
assert.equal(lower33.itemEndpoints.length, 3);
rejectsChange('template33Lower', 'missing Template 33 lower sections', 'T33_LOWER_EXTENSION', sample => {
  delete sample.evidence.template33Lower;
  delete sample.canonical.template33Lower;
});
rejectsChange('template33Lower', 'upper level 10161 in the first lower slot', 'T33_LOWER_SCOPE', (sample, levels, rows) => {
  const upper = sample.evidence.template33Upper.levelRecords[0];
  Object.assign(levels[0], { templateSourceArrayIndex: upper.templateSourceArrayIndex, levelUpInfoId: upper.levelUpInfoId,
    sourceArrayIndex: upper.sourceArrayIndex, recordLocator: upper.recordLocator });
  Object.assign(rows[0], { levelUpInfoId: upper.levelUpInfoId, levelUpSourceArrayIndex: upper.sourceArrayIndex,
    levelUpRecordLocator: upper.recordLocator });
});
rejectsChange('template33Lower', 'forged field on level 161', 'T33_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template33Lower', 'level 161 points to the physical row and locator for 162', 'T33_LOWER_LEVEL_LOCATOR', (_, levels, rows) => {
  levels[0].sourceArrayIndex = rows[0].levelUpSourceArrayIndex = levels[1].sourceArrayIndex;
  levels[0].recordLocator = rows[0].levelUpRecordLocator = levels[1].recordLocator;
});
rejectsChange('template33Lower', 'level 162 raw and canonical order reversed', 'T33_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template33Lower', 'Item 3272 attributed to row 477', 'T33_LOWER_ITEM_ENDPOINT', sample => {
  sample.evidence.template33Lower.itemEndpoints[0].sourceArrayIndex = 477;
});
rejectsChange('template33Lower', 'level 162 canonical material slot duplicated', 'T33_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 162 && row.sourceArrayIndex === 1);
  assert.ok(row);
  const raw = levels.find(level => level.levelUpInfoId === row.levelUpInfoId).rawValue[row.sourceArrayIndex];
  assert.deepEqual(raw, { GoodsType: 6, Id: 3272, Count: 25 });
  assert.deepEqual(row.rawMaterial, raw);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 33 lower material references: PASS (5 levels, 12 rows, 3 endpoints, 7 rejection cases)\n');

assert.deepEqual(Object.keys(full.evidence.template29Upper), ['levelRecords']);
assert.equal(full.evidence.template29Upper.levelRecords.length, 5);
assert.equal(full.canonical.template29Upper.records.length, 11);
rejectsChange('template29Upper', 'missing Template 29 upper sections', 'T29_EXTENSION', sample => {
  delete sample.evidence.template29Upper;
  delete sample.canonical.template29Upper;
});
rejectsChange('template29Upper', '10141 attributed to Template 33 level 10161', 'T29_SCOPE', (sample, levels, rows) => {
  const other = sample.evidence.template33Upper.levelRecords[0];
  assert.deepEqual(levels[0].rawValue, other.rawValue);
  Object.assign(levels[0], { templateId: other.templateId, templateSourceArrayIndex: other.templateSourceArrayIndex,
    levelUpInfoId: other.levelUpInfoId, sourceArrayIndex: other.sourceArrayIndex, recordLocator: other.recordLocator });
  Object.assign(rows[0], { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.sourceArrayIndex,
    levelUpRecordLocator: other.recordLocator });
});
rejectsChange('template29Upper', 'forged field on 10141', 'T29_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template29Upper', '10141 points to the physical row and locator for 10161', 'T29_LEVEL_LOCATOR', (sample, levels, rows) => {
  const other = sample.evidence.template33Upper.levelRecords[0];
  levels[0].sourceArrayIndex = rows[0].levelUpSourceArrayIndex = other.sourceArrayIndex;
  levels[0].recordLocator = rows[0].levelUpRecordLocator = other.recordLocator;
});
rejectsChange('template29Upper', '10142 raw and canonical order reversed', 'T29_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template29Upper', '10142 canonical material slot duplicated', 'T29_CANONICAL', (_, levels, rows) => {
  rows[2].sourceArrayIndex = 0;
});
process.stdout.write('Template 29 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

const lower29 = full.evidence.template29Lower;
assert.equal(lower29.levelRecords.length, 5);
assert.equal(full.canonical.template29Lower.records.length, 12);
assert.equal(lower29.itemEndpoints.length, 3);
rejectsChange('template29Lower', 'missing Template 29 lower sections', 'T29_LOWER_EXTENSION', sample => {
  delete sample.evidence.template29Lower;
  delete sample.canonical.template29Lower;
});
rejectsChange('template29Lower', 'upper level 10141 in the first lower slot', 'T29_LOWER_SCOPE', (sample, levels, rows) => {
  const upper = sample.evidence.template29Upper.levelRecords[0];
  Object.assign(levels[0], { templateSourceArrayIndex: upper.templateSourceArrayIndex, levelUpInfoId: upper.levelUpInfoId,
    sourceArrayIndex: upper.sourceArrayIndex, recordLocator: upper.recordLocator });
  Object.assign(rows[0], { levelUpInfoId: upper.levelUpInfoId, levelUpSourceArrayIndex: upper.sourceArrayIndex,
    levelUpRecordLocator: upper.recordLocator });
});
rejectsChange('template29Lower', 'forged field on level 141', 'T29_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template29Lower', 'level 141 points to the physical row and locator for 142', 'T29_LOWER_LEVEL_LOCATOR', (_, levels, rows) => {
  levels[0].sourceArrayIndex = rows[0].levelUpSourceArrayIndex = levels[1].sourceArrayIndex;
  levels[0].recordLocator = rows[0].levelUpRecordLocator = levels[1].recordLocator;
});
rejectsChange('template29Lower', 'level 142 raw and canonical order reversed', 'T29_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template29Lower', 'Item 3268 attributed to row 473', 'T29_LOWER_ITEM_ENDPOINT', sample => {
  sample.evidence.template29Lower.itemEndpoints[0].sourceArrayIndex = 473;
});
rejectsChange('template29Lower', 'level 142 canonical material slot duplicated', 'T29_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 142 && row.sourceArrayIndex === 1);
  assert.ok(row);
  const raw = levels.find(level => level.levelUpInfoId === row.levelUpInfoId).rawValue[row.sourceArrayIndex];
  assert.deepEqual(raw, { GoodsType: 6, Id: 3268, Count: 25 });
  assert.deepEqual(row.rawMaterial, raw);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 29 lower material references: PASS (5 levels, 12 rows, 3 endpoints, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template32Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template32Canonical), ['records']);
assert.equal(template32Upper.levelRecords.length, 5);
assert.equal(template32Canonical.records.length, 11);
rejectsChange('template32Upper', 'missing Template 32 upper sections', 'T32_EXTENSION', sample => {
  delete sample.evidence.template32Upper;
  delete sample.canonical.template32Upper;
});
rejectsChange('template32Upper', 'Template 32 parent points to 10141 with identical materials', 'T32_SCOPE', (sample, levels) => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 32 && row.sourceArrayIndex === 5);
  const other = sample.evidence.template29Upper.levelRecords[0];
  assert.equal(other.levelUpInfoId, 10141);
  assert.deepEqual(levels[0].rawValue, other.rawValue);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.sourceArrayIndex,
    levelUpRecordLocator: other.recordLocator });
});
rejectsChange('template32Upper', 'forged field on 10156', 'T32_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template32Upper', '10156 points to the row and locator for 10141', 'T32_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 390;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=10141';
});
rejectsChange('template32Upper', '10157 raw and canonical material order reversed', 'T32_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template32Upper', '10157 canonical material slot duplicated', 'T32_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 10157 && row.sourceArrayIndex === 1);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 32 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

rejectsChange('template32Lower', 'missing Template 32 lower sections', 'T32_LOWER_EXTENSION', sample => {
  delete sample.evidence.template32Lower;
  delete sample.canonical.template32Lower;
});
rejectsChange('template32Lower', 'upper level 10156 in the first lower slot', 'T32_LOWER_SCOPE', (_, levels) => {
  levels[0].levelUpInfoId = 10156;
});
rejectsChange('template32Lower', 'forged field on level 156', 'T32_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template32Lower', 'level 156 points to the row and locator for 157', 'T32_LOWER_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 156;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=157';
});
rejectsChange('template32Lower', '157 raw and canonical material order reversed', 'T32_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template32Lower', 'Item 3271 attributed to row 476', 'T32_LOWER_ITEM_ENDPOINT', sample => {
  const item = sample.evidence.template32Lower.itemEndpoints.find(row => row.itemId === 3271);
  assert.equal(item.sourceArrayIndex, 462);
  item.sourceArrayIndex = 476;
});
rejectsChange('template32Lower', '157 canonical material slot duplicated', 'T32_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 157 && row.sourceArrayIndex === 1);
  assert.deepEqual(row.rawMaterial, { GoodsType: 6, Id: 3271, Count: 25 });
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 32 lower material references: PASS (5 levels, 12 rows, 3 endpoints, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template3Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template3Canonical), ['records']);
assert.equal(template3Upper.levelRecords.length, 5);
assert.equal(template3Canonical.records.length, 11);
const template3UpperParents = full.templateLevelReferences.records.filter(row => row.templateId === 3 && row.sourceArrayIndex >= 5);
assert.deepEqual(template3UpperParents.map(row => [row.sourceArrayIndex, row.levelUpInfoId, row.levelUpSourceArrayIndex]),
  [[5, 10011, 260], [6, 10012, 261], [7, 10013, 262], [8, 10014, 263], [9, 10015, 264]]);
rejectsChange('template3Upper', 'missing Template 3 upper sections', 'T3_EXTENSION', sample => {
  delete sample.evidence.template3Upper;
  delete sample.canonical.template3Upper;
});
rejectsChange('template3Upper', 'Template 3 parent points to 10156 with identical materials', 'T3_SCOPE', (sample, levels) => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 3 && row.sourceArrayIndex === 5);
  const other = sample.evidence.template32Upper.levelRecords[0];
  assert.equal(other.levelUpInfoId, 10156);
  assert.deepEqual(levels[0].rawValue, other.rawValue);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.sourceArrayIndex,
    levelUpRecordLocator: other.recordLocator });
});
rejectsChange('template3Upper', 'forged field on 10011', 'T3_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template3Upper', '10011 points to the row and locator for 10156', 'T3_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 405;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=10156';
});
rejectsChange('template3Upper', '10012 raw and canonical material order reversed', 'T3_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template3Upper', '10012 canonical material slot duplicated', 'T3_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 10012 && row.sourceArrayIndex === 1);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 3 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

rejectsChange('template3Lower', 'missing Template 3 lower sections', 'T3_LOWER_EXTENSION', sample => {
  delete sample.evidence.template3Lower;
  delete sample.canonical.template3Lower;
});
rejectsChange('template3Lower', 'upper level 10011 in the first lower slot', 'T3_LOWER_SCOPE', (_, levels) => {
  levels[0].levelUpInfoId = 10011;
});
rejectsChange('template3Lower', 'forged field on level 11', 'T3_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template3Lower', 'level 11 points to the row and locator for 12', 'T3_LOWER_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 11;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=12';
});
rejectsChange('template3Lower', '12 raw and canonical material order reversed', 'T3_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template3Lower', 'Item 3263 attributed to row 468', 'T3_LOWER_ITEM_ENDPOINT', sample => {
  const item = sample.evidence.template3Lower.itemEndpoints.find(row => row.itemId === 3263);
  assert.equal(item.sourceArrayIndex, 454);
  item.sourceArrayIndex = 468;
});
rejectsChange('template3Lower', '12 canonical material slot duplicated', 'T3_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 12 && row.sourceArrayIndex === 1);
  assert.deepEqual(row.rawMaterial, { GoodsType: 6, Id: 3263, Count: 25 });
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 3 lower material references: PASS (5 levels, 12 rows, 3 endpoints, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template4Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template4Canonical), ['records']);
assert.equal(template4Upper.levelRecords.length, 5);
assert.equal(template4Canonical.records.length, 11);
const template4UpperParents = full.templateLevelReferences.records.filter(row => row.templateId === 4 && row.sourceArrayIndex >= 5);
assert.deepEqual(template4UpperParents.map(row => [row.sourceArrayIndex, row.levelUpInfoId, row.levelUpSourceArrayIndex]),
  [[5, 10016, 265], [6, 10017, 266], [7, 10018, 267], [8, 10019, 268], [9, 10020, 269]]);
rejectsChange('template4Upper', 'missing Template 4 upper sections', 'T4_EXTENSION', sample => {
  delete sample.evidence.template4Upper;
  delete sample.canonical.template4Upper;
});
rejectsChange('template4Upper', 'Template 4 parent points to 10011 with identical materials', 'T4_SCOPE', (sample, levels) => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 4 && row.sourceArrayIndex === 5);
  const other = sample.evidence.template3Upper.levelRecords[0];
  assert.equal(other.levelUpInfoId, 10011);
  assert.deepEqual(levels[0].rawValue, other.rawValue);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.sourceArrayIndex,
    levelUpRecordLocator: other.recordLocator });
});
rejectsChange('template4Upper', 'forged field on 10016', 'T4_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template4Upper', '10016 points to the row and locator for 10011', 'T4_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 260;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=10011';
});
rejectsChange('template4Upper', '10017 raw and canonical material order reversed', 'T4_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template4Upper', '10017 canonical material slot duplicated', 'T4_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 10017 && row.sourceArrayIndex === 1);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 4 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

rejectsChange('template4Lower', 'missing Template 4 lower sections', 'T4_LOWER_EXTENSION', sample => {
  delete sample.evidence.template4Lower;
  delete sample.canonical.template4Lower;
});
rejectsChange('template4Lower', 'upper level 10016 in the first lower slot', 'T4_LOWER_SCOPE', (_, levels) => {
  levels[0].levelUpInfoId = 10016;
});
rejectsChange('template4Lower', 'forged field on level 16', 'T4_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template4Lower', 'level 16 points to the row and locator for 17', 'T4_LOWER_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 16;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=17';
});
rejectsChange('template4Lower', '17 raw and canonical material order reversed', 'T4_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template4Lower', 'Item 3264 attributed to row 469', 'T4_LOWER_ITEM_ENDPOINT', sample => {
  const item = sample.evidence.template4Lower.itemEndpoints.find(row => row.itemId === 3264);
  assert.equal(item.sourceArrayIndex, 455);
  item.sourceArrayIndex = 469;
});
rejectsChange('template4Lower', '17 canonical material slot duplicated', 'T4_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 17 && row.sourceArrayIndex === 1);
  assert.deepEqual(row.rawMaterial, { GoodsType: 6, Id: 3264, Count: 25 });
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 4 lower material references: PASS (5 levels, 12 rows, 3 endpoints, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template5Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template5Canonical), ['records']);
assert.equal(template5Upper.levelRecords.length, 5);
assert.equal(template5Canonical.records.length, 11);
const template5UpperParents = full.templateLevelReferences.records.filter(row => row.templateId === 5 && row.sourceArrayIndex >= 5);
assert.deepEqual(template5UpperParents.map(row => [row.sourceArrayIndex, row.levelUpInfoId, row.levelUpSourceArrayIndex]),
  [[5, 10021, 270], [6, 10022, 271], [7, 10023, 272], [8, 10024, 273], [9, 10025, 274]]);
rejectsChange('template5Upper', 'missing Template 5 upper sections', 'T5_EXTENSION', sample => {
  delete sample.evidence.template5Upper;
  delete sample.canonical.template5Upper;
});
rejectsChange('template5Upper', 'Template 5 parent points to 10016 with identical materials', 'T5_SCOPE', (sample, levels) => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 5 && row.sourceArrayIndex === 5);
  const other = sample.evidence.template4Upper.levelRecords[0];
  assert.equal(other.levelUpInfoId, 10016);
  assert.deepEqual(levels[0].rawValue, other.rawValue);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.sourceArrayIndex,
    levelUpRecordLocator: other.recordLocator });
});
rejectsChange('template5Upper', 'forged field on 10021', 'T5_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template5Upper', '10021 points to the row and locator for 10016', 'T5_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 265;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=10016';
});
rejectsChange('template5Upper', '10022 raw and canonical material order reversed', 'T5_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template5Upper', '10022 canonical material slot duplicated', 'T5_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 10022 && row.sourceArrayIndex === 1);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 5 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

rejectsChange('template5Lower', 'missing Template 5 lower sections', 'T5_LOWER_EXTENSION', sample => {
  delete sample.evidence.template5Lower;
  delete sample.canonical.template5Lower;
});
rejectsChange('template5Lower', 'first parent points to Template 4 level 16', 'T5_LOWER_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 5 && row.sourceArrayIndex === 0);
  Object.assign(parent, { levelUpInfoId: 16, levelUpSourceArrayIndex: 15, levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=16' });
});
rejectsChange('template5Lower', 'wrong field for level 21', 'T5_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template5Lower', 'level 21 points to level 22', 'T5_LOWER_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 21;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=22';
});
rejectsChange('template5Lower', 'coordinated material reorder for level 22', 'T5_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template5Lower', 'missing historical ItemInfo 3265', 'ITEM_ENDPOINT', sample => {
  sample.evidence.itemEndpoints = sample.evidence.itemEndpoints.filter(row => row.itemId !== 3265);
});
rejectsChange('template5Lower', 'duplicate material slot for level 22', 'T5_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 22 && row.sourceArrayIndex === 1);
  assert.deepEqual(row.rawMaterial, { GoodsType: 6, Id: 3265, Count: 25 });
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 5 lower material references: PASS (5 levels, 12 rows, 3 reused endpoints, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template6Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template6Canonical), ['records']);
assert.equal(template6Upper.levelRecords.length, 5);
assert.equal(template6Canonical.records.length, 11);
const template6UpperParents = full.templateLevelReferences.records.filter(row => row.templateId === 6 && row.sourceArrayIndex >= 5);
assert.deepEqual(template6UpperParents.map(row => [row.sourceArrayIndex, row.levelUpInfoId, row.levelUpSourceArrayIndex]),
  [[5, 10026, 275], [6, 10027, 276], [7, 10028, 277], [8, 10029, 278], [9, 10030, 279]]);
rejectsChange('template6Upper', 'missing Template 6 upper sections', 'T6_EXTENSION', sample => {
  delete sample.evidence.template6Upper;
  delete sample.canonical.template6Upper;
});
rejectsChange('template6Upper', 'Template 6 parent points to 10021 with identical materials', 'T6_SCOPE', (sample, levels) => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 6 && row.sourceArrayIndex === 5);
  const other = sample.evidence.template5Upper.levelRecords[0];
  assert.equal(other.levelUpInfoId, 10021);
  assert.deepEqual(levels[0].rawValue, other.rawValue);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.sourceArrayIndex,
    levelUpRecordLocator: other.recordLocator });
});
rejectsChange('template6Upper', 'forged field on 10026', 'T6_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template6Upper', '10026 points to the row and locator for 10021', 'T6_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 270;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=10021';
});
rejectsChange('template6Upper', '10027 raw and canonical material order reversed', 'T6_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template6Upper', '10027 canonical material slot duplicated', 'T6_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 10027 && row.sourceArrayIndex === 1);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 6 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

rejectsChange('template6Lower', 'missing Template 6 lower sections', 'T6_LOWER_EXTENSION', sample => {
  delete sample.evidence.template6Lower;
  delete sample.canonical.template6Lower;
});
rejectsChange('template6Lower', 'first parent points to Template 5 level 21', 'T6_LOWER_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 6 && row.sourceArrayIndex === 0);
  Object.assign(parent, { levelUpInfoId: 21, levelUpSourceArrayIndex: 20, levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=21' });
});
rejectsChange('template6Lower', 'forged field on level 26', 'T6_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template6Lower', 'level 26 points to the row and locator for 27', 'T6_LOWER_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 26;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=27';
});
rejectsChange('template6Lower', '27 raw and canonical material order reversed', 'T6_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template6Lower', 'Item 3266 attributed to row 471', 'T6_LOWER_ITEM_ENDPOINT', sample => {
  const item = sample.evidence.template6Lower.itemEndpoints.find(row => row.itemId === 3266);
  assert.equal(item.sourceArrayIndex, 457);
  item.sourceArrayIndex = 471;
});
rejectsChange('template6Lower', '27 canonical material slot duplicated', 'T6_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 27 && row.sourceArrayIndex === 1);
  assert.deepEqual(row.rawMaterial, { GoodsType: 6, Id: 3266, Count: 25 });
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 6 lower material references: PASS (5 levels, 12 rows, 3 endpoints, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template28Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template28Canonical), ['records']);
assert.equal(template28Upper.levelRecords.length, 5);
assert.equal(template28Canonical.records.length, 11);
const template28UpperParents = full.templateLevelReferences.records.filter(row => row.templateId === 28 && row.sourceArrayIndex >= 5);
assert.deepEqual(template28UpperParents.map(row => [row.sourceArrayIndex, row.levelUpInfoId, row.levelUpSourceArrayIndex]),
  [[5, 10136, 385], [6, 10137, 386], [7, 10138, 387], [8, 10139, 388], [9, 10140, 389]]);
rejectsChange('template28Upper', 'missing Template 28 upper sections', 'T28_EXTENSION', sample => {
  delete sample.evidence.template28Upper;
  delete sample.canonical.template28Upper;
});
rejectsChange('template28Upper', 'Template 28 parent points to 10026 in the bow template', 'T28_SCOPE', (sample, levels) => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 28 && row.sourceArrayIndex === 5);
  const other = sample.evidence.template6Upper.levelRecords[0];
  assert.equal(other.levelUpInfoId, 10026);
  assert.deepEqual(levels[0].rawValue, [{ GoodsType: 6, Id: 3308, Count: 16 }]);
  assert.deepEqual(other.rawValue, [{ GoodsType: 6, Id: 3308, Count: 8 }]);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.sourceArrayIndex,
    levelUpRecordLocator: other.recordLocator });
});
rejectsChange('template28Upper', 'forged field on 10136', 'T28_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template28Upper', '10136 points to the row and locator for 10026', 'T28_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 275;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=10026';
});
rejectsChange('template28Upper', '10137 raw and canonical material order reversed', 'T28_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template28Upper', '10137 canonical material slot duplicated', 'T28_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 10137 && row.sourceArrayIndex === 1);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 28 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

rejectsChange('template28Lower', 'missing Template 28 lower sections', 'T28_LOWER_EXTENSION', sample => {
  delete sample.evidence.template28Lower;
  delete sample.canonical.template28Lower;
});
rejectsChange('template28Lower', 'first parent points to Template 29 level 141', 'T28_LOWER_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 28 && row.sourceArrayIndex === 0);
  Object.assign(parent, { levelUpInfoId: 141, levelUpSourceArrayIndex: 140, levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=141' });
});
rejectsChange('template28Lower', 'forged field on level 136', 'T28_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template28Lower', 'level 136 points to the row and locator for 137', 'T28_LOWER_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 136;
  levels[0].recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=137';
});
rejectsChange('template28Lower', '137 raw and canonical material order reversed', 'T28_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template28Lower', 'missing historical ItemInfo 3267', 'ITEM_ENDPOINT', sample => {
  const endpoints = sample.evidence.itemEndpoints;
  const index = endpoints.findIndex(row => row.itemId === 3267);
  assert.ok(index >= 0);
  endpoints.splice(index, 1);
});
rejectsChange('template28Lower', '137 canonical material slot duplicated', 'T28_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 137 && row.sourceArrayIndex === 1);
  assert.deepEqual(row.rawMaterial, { GoodsType: 6, Id: 3267, Count: 50 });
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 28 lower material references: PASS (5 levels, 12 rows, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template36Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template36Canonical), ['records']);
assert.equal(template36Upper.levelRecords.length, 5);
assert.equal(template36Canonical.records.length, 11);
assert.deepEqual(full.canonical.itemEndpoints, full.evidence.itemEndpoints);
assert.equal(full.evidence.itemEndpoints.length, 18);
const materialRowCount = Object.entries(full.canonical)
  .filter(([key]) => key.startsWith('template'))
  .reduce((total, [, section]) => total + section.records.length, full.canonical.records.length);
assert.equal(materialRowCount, 575);
const template36UpperParents = full.templateLevelReferences.records.filter(row => row.templateId === 36 && row.sourceArrayIndex >= 5);
assert.deepEqual(template36UpperParents.map(row => [row.sourceArrayIndex, row.levelUpInfoId, row.levelUpSourceArrayIndex]),
  [[5, 10176, 425], [6, 10177, 426], [7, 10178, 427], [8, 10179, 428], [9, 10180, 429]]);
rejectsChange('template36Upper', 'missing Template 36 upper sections', 'T36_EXTENSION', sample => {
  delete sample.evidence.template36Upper;
  delete sample.canonical.template36Upper;
});
rejectsChange('template36Upper', 'Template 36 parent points to 10146 in Template 30', 'T36_SCOPE', (sample, levels) => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 36 && row.sourceArrayIndex === 5);
  const other = sample.templateLevelReferences.records.find(row => row.templateId === 30 && row.sourceArrayIndex === 5);
  assert.equal(other.levelUpInfoId, 10146);
  assert.deepEqual(levels[0].rawValue, sample.evidence.template30Upper.levelRecords[0].rawValue);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.levelUpSourceArrayIndex,
    levelUpRecordLocator: other.levelUpRecordLocator });
});
rejectsChange('template36Upper', 'forged field on 10176', 'T36_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template36Upper', '10176 points to the physical row for 10146', 'T36_LEVEL_LOCATOR', (_, levels) => {
  levels[0].sourceArrayIndex = 395;
});
rejectsChange('template36Upper', '10177 raw and canonical material order reversed', 'T36_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template36Upper', '10177 canonical material slot duplicated', 'T36_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 10177 && row.sourceArrayIndex === 1);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 36 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

rejectsChange('template36Lower', 'missing Template 36 lower sections', 'T36_LOWER_EXTENSION', sample => {
  delete sample.evidence.template36Lower;
  delete sample.canonical.template36Lower;
});
rejectsChange('template36Lower', 'first parent points to Template 30 level 146', 'T36_LOWER_SCOPE', sample => {
  const parents = sample.templateLevelReferences.records;
  const parent = parents.find(row => row.templateId === 36 && row.sourceArrayIndex === 0);
  const other = parents.find(row => row.templateId === 30 && row.sourceArrayIndex === 0);
  assert.deepEqual([other.levelUpInfoId, other.levelUpSourceArrayIndex, other.levelUpRecordLocator],
    [146, 145, 'ConfigDataCastingLawLevelUpInfo#ID=146']);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.levelUpSourceArrayIndex,
    levelUpRecordLocator: other.levelUpRecordLocator });
});
rejectsChange('template36Lower', 'forged field on level 176', 'T36_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template36Lower', 'parent of level 176 points to the physical row of 146', 'T36_LOWER_LEVEL_LOCATOR', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 36 && row.sourceArrayIndex === 0);
  parent.levelUpSourceArrayIndex = 145;
});
rejectsChange('template36Lower', '177 raw and canonical material order reversed', 'T36_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template36Lower', '177 canonical material slot duplicated', 'T36_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 177 && row.sourceArrayIndex === 1);
  assert.deepEqual(row.rawMaterial, { GoodsType: 6, Id: 3269, Count: 25 });
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 36 lower material references: PASS (5 levels, 12 rows, 6 rejection cases)\n');

assert.deepEqual(Object.keys(template39Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template39Canonical), ['records']);
assert.equal(template39Upper.levelRecords.length, 5);
assert.equal(template39Canonical.records.length, 11);
const template39UpperParents = full.templateLevelReferences.records.filter(row => row.templateId === 39 && row.sourceArrayIndex >= 5);
assert.deepEqual(template39UpperParents.map(row => [row.sourceArrayIndex, row.levelUpInfoId, row.levelUpSourceArrayIndex]),
  [[5, 10191, 440], [6, 10192, 441], [7, 10193, 442], [8, 10194, 443], [9, 10195, 444]]);
rejectsChange('template39Upper', 'missing Template 39 upper sections', 'T39_EXTENSION', sample => {
  delete sample.evidence.template39Upper;
  delete sample.canonical.template39Upper;
});
rejectsChange('template39Upper', 'Template 39 parent points to 10161 in Template 33', 'T39_SCOPE', (sample, levels) => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 39 && row.sourceArrayIndex === 5);
  const other = sample.templateLevelReferences.records.find(row => row.templateId === 33 && row.sourceArrayIndex === 5);
  assert.equal(other.levelUpInfoId, 10161);
  assert.deepEqual(levels[0].rawValue, sample.evidence.template33Upper.levelRecords[0].rawValue);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.levelUpSourceArrayIndex,
    levelUpRecordLocator: other.levelUpRecordLocator });
});
rejectsChange('template39Upper', 'forged field on 10191', 'T39_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template39Upper', '10191 parent locator points to 10161', 'T39_LEVEL_LOCATOR', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 39 && row.sourceArrayIndex === 5);
  parent.levelUpRecordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=10161';
});
rejectsChange('template39Upper', '10192 raw and canonical material order reversed', 'T39_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template39Upper', '10192 canonical material slot duplicated', 'T39_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 10192 && row.sourceArrayIndex === 1);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 39 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

rejectsChange('template39Lower', 'missing Template 39 lower sections', 'T39_LOWER_EXTENSION', sample => {
  delete sample.evidence.template39Lower;
  delete sample.canonical.template39Lower;
});
rejectsChange('template39Lower', 'first parent points to Template 33 level 161', 'T39_LOWER_SCOPE', sample => {
  const parents = sample.templateLevelReferences.records;
  const parent = parents.find(row => row.templateId === 39 && row.sourceArrayIndex === 0);
  const other = parents.find(row => row.templateId === 33 && row.sourceArrayIndex === 0);
  assert.deepEqual(sample.evidence.template39Lower.levelRecords[0].rawValue, sample.evidence.template33Lower.levelRecords[0].rawValue);
  assert.deepEqual([other.levelUpInfoId, other.levelUpSourceArrayIndex, other.levelUpRecordLocator],
    [161, 160, 'ConfigDataCastingLawLevelUpInfo#ID=161']);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.levelUpSourceArrayIndex,
    levelUpRecordLocator: other.levelUpRecordLocator });
});
rejectsChange('template39Lower', 'forged field on level 191', 'T39_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template39Lower', 'parent of level 191 points to the physical row of 161', 'T39_LOWER_LEVEL_LOCATOR', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 39 && row.sourceArrayIndex === 0);
  parent.levelUpSourceArrayIndex = 160;
});
rejectsChange('template39Lower', '192 raw and canonical material order reversed', 'T39_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template39Lower', '192 canonical material slot duplicated', 'T39_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 192 && row.sourceArrayIndex === 1);
  assert.deepEqual(row.rawMaterial, { GoodsType: 6, Id: 3272, Count: 25 });
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 39 lower material references: PASS (5 levels, 12 rows, 6 rejection cases)\n');

assert.deepEqual(Object.keys(template35Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template35Canonical), ['records']);
assert.equal(template35Upper.levelRecords.length, 5);
assert.equal(template35Canonical.records.length, 11);
const template35UpperParents = full.templateLevelReferences.records.filter(row => row.templateId === 35 && row.sourceArrayIndex >= 5);
assert.deepEqual(template35UpperParents.map(row => [row.sourceArrayIndex, row.levelUpInfoId, row.levelUpSourceArrayIndex]),
  [[5, 10171, 420], [6, 10172, 421], [7, 10173, 422], [8, 10174, 423], [9, 10175, 424]]);
rejectsChange('template35Upper', 'missing Template 35 upper sections', 'T35_EXTENSION', sample => {
  delete sample.evidence.template35Upper;
  delete sample.canonical.template35Upper;
});
rejectsChange('template35Upper', 'Template 35 parent points to 10141 in Template 29', 'T35_SCOPE', (sample, levels) => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 35 && row.sourceArrayIndex === 5);
  const other = sample.templateLevelReferences.records.find(row => row.templateId === 29 && row.sourceArrayIndex === 5);
  assert.deepEqual([other.levelUpInfoId, other.levelUpSourceArrayIndex, other.levelUpRecordLocator],
    [10141, 390, 'ConfigDataCastingLawLevelUpInfo#ID=10141']);
  assert.deepEqual(levels[0].rawValue, sample.evidence.template29Upper.levelRecords[0].rawValue);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.levelUpSourceArrayIndex,
    levelUpRecordLocator: other.levelUpRecordLocator });
});
rejectsChange('template35Upper', 'forged field on 10171', 'T35_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template35Upper', '10171 parent locator points to 10141', 'T35_LEVEL_LOCATOR', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 35 && row.sourceArrayIndex === 5);
  parent.levelUpRecordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=10141';
});
rejectsChange('template35Upper', '10172 raw and canonical material order reversed', 'T35_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template35Upper', '10172 canonical material slot duplicated', 'T35_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 10172 && row.sourceArrayIndex === 1);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 35 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

rejectsChange('template35Lower', 'missing Template 35 lower sections', 'T35_LOWER_EXTENSION', sample => {
  delete sample.evidence.template35Lower;
  delete sample.canonical.template35Lower;
});
rejectsChange('template35Lower', 'first parent points to Template 29 level 141', 'T35_LOWER_SCOPE', sample => {
  const parents = sample.templateLevelReferences.records;
  const parent = parents.find(row => row.templateId === 35 && row.sourceArrayIndex === 0);
  const other = parents.find(row => row.templateId === 29 && row.sourceArrayIndex === 0);
  assert.deepEqual(sample.evidence.template35Lower.levelRecords[0].rawValue, sample.evidence.template29Lower.levelRecords[0].rawValue);
  assert.deepEqual([other.levelUpInfoId, other.levelUpSourceArrayIndex, other.levelUpRecordLocator],
    [141, 140, 'ConfigDataCastingLawLevelUpInfo#ID=141']);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.levelUpSourceArrayIndex,
    levelUpRecordLocator: other.levelUpRecordLocator });
});
rejectsChange('template35Lower', 'forged field on level 171', 'T35_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template35Lower', 'parent of level 171 points to the physical row of 141', 'T35_LOWER_LEVEL_LOCATOR', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 35 && row.sourceArrayIndex === 0);
  parent.levelUpSourceArrayIndex = 140;
});
rejectsChange('template35Lower', '172 raw and canonical material order reversed', 'T35_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template35Lower', '172 canonical material slot duplicated', 'T35_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 172 && row.sourceArrayIndex === 1);
  assert.deepEqual(row.rawMaterial, { GoodsType: 6, Id: 3268, Count: 25 });
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 35 lower material references: PASS (5 levels, 12 rows, 6 rejection cases)\n');

assert.deepEqual(Object.keys(template38Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template38Canonical), ['records']);
assert.equal(template38Upper.levelRecords.length, 5);
assert.equal(template38Canonical.records.length, 11);
const template38UpperParents = full.templateLevelReferences.records.filter(row => row.templateId === 38 && row.sourceArrayIndex >= 5);
assert.deepEqual(template38UpperParents.map(row => [row.sourceArrayIndex, row.levelUpInfoId, row.levelUpSourceArrayIndex]),
  [[5, 10186, 435], [6, 10187, 436], [7, 10188, 437], [8, 10189, 438], [9, 10190, 439]]);
rejectsChange('template38Upper', 'missing Template 38 upper sections', 'T38_EXTENSION', sample => {
  delete sample.evidence.template38Upper;
  delete sample.canonical.template38Upper;
});
rejectsChange('template38Upper', 'Template 38 parent points to 10156 in Template 32', 'T38_SCOPE', (sample, levels) => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 38 && row.sourceArrayIndex === 5);
  const other = sample.templateLevelReferences.records.find(row => row.templateId === 32 && row.sourceArrayIndex === 5);
  assert.deepEqual([other.levelUpInfoId, other.levelUpSourceArrayIndex, other.levelUpRecordLocator],
    [10156, 405, 'ConfigDataCastingLawLevelUpInfo#ID=10156']);
  assert.deepEqual(levels[0].rawValue, sample.evidence.template32Upper.levelRecords[0].rawValue);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.levelUpSourceArrayIndex,
    levelUpRecordLocator: other.levelUpRecordLocator });
});
rejectsChange('template38Upper', 'forged field on 10186', 'T38_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template38Upper', '10186 parent locator points to 10156', 'T38_LEVEL_LOCATOR', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 38 && row.sourceArrayIndex === 5);
  parent.levelUpRecordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=10156';
});
rejectsChange('template38Upper', '10187 raw and canonical material order reversed', 'T38_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template38Upper', '10187 canonical material slot duplicated', 'T38_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 10187 && row.sourceArrayIndex === 1);
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 38 upper material references: PASS (5 levels, 11 rows, 6 rejection cases)\n');

rejectsChange('template38Lower', 'missing Template 38 lower sections', 'T38_LOWER_EXTENSION', sample => {
  delete sample.evidence.template38Lower;
  delete sample.canonical.template38Lower;
});
rejectsChange('template38Lower', 'first parent points to Template 32 level 156', 'T38_LOWER_SCOPE', sample => {
  const parents = sample.templateLevelReferences.records;
  const parent = parents.find(row => row.templateId === 38 && row.sourceArrayIndex === 0);
  const other = parents.find(row => row.templateId === 32 && row.sourceArrayIndex === 0);
  assert.deepEqual(sample.evidence.template38Lower.levelRecords[0].rawValue, sample.evidence.template32Lower.levelRecords[0].rawValue);
  assert.deepEqual([other.levelUpInfoId, other.levelUpSourceArrayIndex, other.levelUpRecordLocator],
    [156, 155, 'ConfigDataCastingLawLevelUpInfo#ID=156']);
  Object.assign(parent, { levelUpInfoId: other.levelUpInfoId, levelUpSourceArrayIndex: other.levelUpSourceArrayIndex,
    levelUpRecordLocator: other.levelUpRecordLocator });
});
rejectsChange('template38Lower', 'forged field on level 186', 'T38_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template38Lower', 'parent of level 186 points to the physical row of 156', 'T38_LOWER_LEVEL_LOCATOR', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 38 && row.sourceArrayIndex === 0);
  parent.levelUpSourceArrayIndex = 155;
});
rejectsChange('template38Lower', '187 raw and canonical material order reversed', 'T38_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template38Lower', '187 canonical material slot duplicated', 'T38_LOWER_CANONICAL', (_, levels, rows) => {
  const row = rows.find(row => row.levelUpInfoId === 187 && row.sourceArrayIndex === 1);
  assert.deepEqual(row.rawMaterial, { GoodsType: 6, Id: 3271, Count: 25 });
  row.sourceArrayIndex = 0;
});
process.stdout.write('Template 38 lower material references: PASS (5 levels, 12 rows, 6 rejection cases)\n');

assert.deepEqual(Object.keys(template19Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template19Canonical), ['records']);
assert.equal(template19Upper.levelRecords.length, 5);
assert.equal(template19Canonical.records.length, 11);
rejectsChange('template19Upper', 'missing sections', 'T19_EXTENSION', sample => {
  delete sample.evidence.template19Upper;
  delete sample.canonical.template19Upper;
});
rejectsChange('template19Upper', 'parent points to pinned Template 26 child', 'T19_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 19 && row.sourceArrayIndex === 5);
  Object.assign(parent, { levelUpInfoId: 10126, levelUpSourceArrayIndex: 375,
    levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=10126' });
});
rejectsChange('template19Upper', 'wrong parent physical row', 'T19_LEVEL_LOCATOR', sample => {
  sample.templateLevelReferences.records.find(row => row.templateId === 19 && row.sourceArrayIndex === 5).levelUpSourceArrayIndex = 375;
});
rejectsChange('template19Upper', 'wrong source field', 'T19_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template19Upper', 'Template 5 quantity', 'T19_SOURCE_PROJECTION', (_, levels, rows) => {
  assert.equal(levels[0].rawValue[0].Count, 16);
  levels[0].rawValue[0].Count = 8;
  rows[0].rawMaterial.Count = 8;
});
rejectsChange('template19Upper', 'reversed material order', 'T19_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template19Upper', 'duplicate material slot', 'T19_CANONICAL', (_, levels, rows) => {
  rows.find(row => row.levelUpInfoId === 10092 && row.sourceArrayIndex === 1).sourceArrayIndex = 0;
});
process.stdout.write('Template 19 upper material references: PASS (5 levels, 11 rows, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template19Lower), ['levelRecords']);
assert.deepEqual(Object.keys(template19LowerCanonical), ['records']);
assert.equal(template19Lower.levelRecords.length, 5);
assert.equal(template19LowerCanonical.records.length, 12);
rejectsChange('template19Lower', 'missing sections', 'T19_LOWER_EXTENSION', sample => {
  delete sample.evidence.template19Lower;
  delete sample.canonical.template19Lower;
});
rejectsChange('template19Lower', 'parent points to pinned Template 26 child', 'T19_LOWER_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 19 && row.sourceArrayIndex === 0);
  Object.assign(parent, { levelUpInfoId: 126, levelUpSourceArrayIndex: 125,
    levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=126' });
});
rejectsChange('template19Lower', 'wrong parent physical row', 'T19_LOWER_LEVEL_LOCATOR', sample => {
  sample.templateLevelReferences.records.find(row => row.templateId === 19 && row.sourceArrayIndex === 0).levelUpSourceArrayIndex = 125;
});
rejectsChange('template19Lower', 'wrong source field', 'T19_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template19Lower', 'Template 5 quantity', 'T19_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  assert.equal(levels[0].rawValue[0].Count, 40);
  levels[0].rawValue[0].Count = 20;
  rows[0].rawMaterial.Count = 20;
});
rejectsChange('template19Lower', 'reversed material order', 'T19_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template19Lower', 'duplicate material slot', 'T19_LOWER_CANONICAL', (_, levels, rows) => {
  rows.find(row => row.levelUpInfoId === 92 && row.sourceArrayIndex === 1).sourceArrayIndex = 0;
});
process.stdout.write('Template 19 lower material references: PASS (5 levels, 12 rows, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template10Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template10Canonical), ['records']);
assert.equal(template10Upper.levelRecords.length, 5);
assert.equal(template10Canonical.records.length, 11);
rejectsChange('template10Upper', 'missing sections', 'T10_EXTENSION', sample => {
  delete sample.evidence.template10Upper;
  delete sample.canonical.template10Upper;
});
rejectsChange('template10Upper', 'parent points to pinned Template 3 child', 'T10_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 10 && row.sourceArrayIndex === 5);
  Object.assign(parent, { levelUpInfoId: 10011, levelUpSourceArrayIndex: 260,
    levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=10011' });
});
rejectsChange('template10Upper', 'wrong parent physical row', 'T10_LEVEL_LOCATOR', sample => {
  sample.templateLevelReferences.records.find(row => row.templateId === 10 && row.sourceArrayIndex === 5).levelUpSourceArrayIndex = 260;
});
rejectsChange('template10Upper', 'wrong source field', 'T10_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template10Upper', 'Template 19 quantity', 'T10_SOURCE_PROJECTION', (_, levels, rows) => {
  assert.equal(levels[0].rawValue[0].Count, 8);
  levels[0].rawValue[0].Count = 16;
  rows[0].rawMaterial.Count = 16;
});
rejectsChange('template10Upper', 'reversed material order', 'T10_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template10Upper', 'duplicate material slot', 'T10_CANONICAL', (_, levels, rows) => {
  rows.find(row => row.levelUpInfoId === 10047 && row.sourceArrayIndex === 1).sourceArrayIndex = 0;
});
process.stdout.write('Template 10 upper material references: PASS (5 levels, 11 rows, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template10Lower), ['levelRecords']);
assert.deepEqual(Object.keys(template10LowerCanonical), ['records']);
assert.equal(template10Lower.levelRecords.length, 5);
assert.equal(template10LowerCanonical.records.length, 12);
rejectsChange('template10Lower', 'missing sections', 'T10_LOWER_EXTENSION', sample => {
  delete sample.evidence.template10Lower;
  delete sample.canonical.template10Lower;
});
rejectsChange('template10Lower', 'parent points to pinned Template 3 child', 'T10_LOWER_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 10 && row.sourceArrayIndex === 0);
  Object.assign(parent, { levelUpInfoId: 11, levelUpSourceArrayIndex: 10,
    levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=11' });
});
rejectsChange('template10Lower', 'wrong parent physical row', 'T10_LOWER_LEVEL_LOCATOR', sample => {
  sample.templateLevelReferences.records.find(row => row.templateId === 10 && row.sourceArrayIndex === 0).levelUpSourceArrayIndex = 10;
});
rejectsChange('template10Lower', 'wrong source field', 'T10_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template10Lower', 'Template 19 quantity', 'T10_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  assert.equal(levels[0].rawValue[0].Count, 20);
  levels[0].rawValue[0].Count = 40;
  rows[0].rawMaterial.Count = 40;
});
rejectsChange('template10Lower', 'reversed material order', 'T10_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template10Lower', 'duplicate material slot', 'T10_LOWER_CANONICAL', (_, levels, rows) => {
  rows.find(row => row.levelUpInfoId === 47 && row.sourceArrayIndex === 1).sourceArrayIndex = 0;
});
process.stdout.write('Template 10 lower material references: PASS (5 levels, 12 rows, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template50Upper), ['levelRecords']);
assert.deepEqual(Object.keys(template50Canonical), ['records']);
assert.equal(template50Upper.levelRecords.length, 5);
assert.equal(template50Canonical.records.length, 11);
rejectsChange('template50Upper', 'missing sections', 'T50_EXTENSION', sample => {
  delete sample.evidence.template50Upper;
  delete sample.canonical.template50Upper;
});
rejectsChange('template50Upper', 'parent points to pinned Template 28 child', 'T50_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 50 && row.sourceArrayIndex === 5);
  Object.assign(parent, { levelUpInfoId: 10136, levelUpSourceArrayIndex: 385,
    levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=10136' });
});
rejectsChange('template50Upper', 'wrong parent physical row', 'T50_LEVEL_LOCATOR', sample => {
  sample.templateLevelReferences.records.find(row => row.templateId === 50 && row.sourceArrayIndex === 5).levelUpSourceArrayIndex = 385;
});
rejectsChange('template50Upper', 'wrong source field', 'T50_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template50Upper', 'Template 10 quantity', 'T50_SOURCE_PROJECTION', (_, levels, rows) => {
  assert.equal(levels[0].rawValue[0].Count, 16);
  levels[0].rawValue[0].Count = 8;
  rows[0].rawMaterial.Count = 8;
});
rejectsChange('template50Upper', 'reversed material order', 'T50_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template50Upper', 'duplicate material slot', 'T50_CANONICAL', (_, levels, rows) => {
  rows.find(row => row.levelUpInfoId === 10247 && row.sourceArrayIndex === 1).sourceArrayIndex = 0;
});
process.stdout.write('Template 50 upper material references: PASS (5 levels, 11 rows, 7 rejection cases)\n');

assert.deepEqual(Object.keys(template50Lower), ['levelRecords']);
assert.deepEqual(Object.keys(template50LowerCanonical), ['records']);
assert.equal(template50Lower.levelRecords.length, 5);
assert.equal(template50LowerCanonical.records.length, 12);
rejectsChange('template50Lower', 'missing sections', 'T50_LOWER_EXTENSION', sample => {
  delete sample.evidence.template50Lower;
  delete sample.canonical.template50Lower;
});
rejectsChange('template50Lower', 'parent points to pinned Template 28 child', 'T50_LOWER_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 50 && row.sourceArrayIndex === 0);
  Object.assign(parent, { levelUpInfoId: 136, levelUpSourceArrayIndex: 135,
    levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=136' });
});
rejectsChange('template50Lower', 'wrong parent physical row', 'T50_LOWER_LEVEL_LOCATOR', sample => {
  sample.templateLevelReferences.records.find(row => row.templateId === 50 && row.sourceArrayIndex === 0).levelUpSourceArrayIndex = 135;
});
rejectsChange('template50Lower', 'wrong source field', 'T50_LOWER_LEVEL_FIELD', (_, levels) => {
  levels[0].field = 'LevelUpGoldCost';
});
rejectsChange('template50Lower', 'historical quantity', 'T50_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  assert.equal(levels[0].rawValue[0].Count, 40);
  levels[0].rawValue[0].Count = 20;
  rows[0].rawMaterial.Count = 20;
});
rejectsChange('template50Lower', 'reversed material order', 'T50_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template50Lower', 'duplicate material slot', 'T50_LOWER_CANONICAL', (_, levels, rows) => {
  rows.find(row => row.levelUpInfoId === 247 && row.sourceArrayIndex === 1).sourceArrayIndex = 0;
});
process.stdout.write('Template 50 lower material references: PASS (5 levels, 12 rows, 7 rejection cases)\n');

for (const [evidence, canonical] of [[template9Upper, template9Canonical], [template46Upper, template46Canonical]]) {
  assert.deepEqual(Object.keys(evidence), ['levelRecords']);
  assert.deepEqual(Object.keys(canonical), ['records']);
  assert.equal(evidence.levelRecords.length, 5);
  assert.equal(canonical.records.length, 11);
}
rejectsChange('template46Upper', 'missing Template 46', 'T46_EXTENSION', sample => {
  delete sample.evidence.template46Upper;
  delete sample.canonical.template46Upper;
});
rejectsChange('template9Upper', 'Template 2 child alias', 'T9_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 9 && row.sourceArrayIndex === 5);
  Object.assign(parent, { levelUpInfoId: 10006, levelUpSourceArrayIndex: 255, levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=10006' });
});
rejectsChange('template46Upper', 'Template 28 child alias', 'T46_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 46 && row.sourceArrayIndex === 5);
  Object.assign(parent, { levelUpInfoId: 10136, levelUpSourceArrayIndex: 385, levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=10136' });
});
rejectsChange('template46Upper', 'wrong physical row', 'T46_LEVEL_LOCATOR', sample => {
  sample.templateLevelReferences.records.find(row => row.templateId === 46 && row.sourceArrayIndex === 5).levelUpSourceArrayIndex = 385;
});
rejectsChange('template9Upper', 'wrong quantity', 'T9_SOURCE_PROJECTION', (_, levels, rows) => {
  assert.equal(levels[0].rawValue[0].Count, 8);
  levels[0].rawValue[0].Count = 16;
  rows[0].rawMaterial.Count = 16;
});
rejectsChange('template46Upper', 'reversed material order', 'T46_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template46Upper', 'duplicate material slot', 'T46_CANONICAL', (_, levels, rows) => {
  rows.find(row => row.levelUpInfoId === 10227 && row.sourceArrayIndex === 1).sourceArrayIndex = 0;
});
process.stdout.write('Templates 9 and 46 upper material references: PASS (10 levels, 22 rows, 7 rejection cases)\n');

for (const [evidence, canonical] of [[template9Lower, template9LowerCanonical], [template46Lower, template46LowerCanonical]]) {
  assert.deepEqual(Object.keys(evidence), ['levelRecords']);
  assert.deepEqual(Object.keys(canonical), ['records']);
  assert.equal(evidence.levelRecords.length, 5);
  assert.equal(canonical.records.length, 12);
}
rejectsChange('template46Lower', 'missing Template 46 lower', 'T46_LOWER_EXTENSION', sample => {
  delete sample.evidence.template46Lower;
  delete sample.canonical.template46Lower;
});
rejectsChange('template9Lower', 'Template 2 child alias', 'T9_LOWER_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 9 && row.sourceArrayIndex === 0);
  Object.assign(parent, { levelUpInfoId: 6, levelUpSourceArrayIndex: 5, levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=6' });
});
rejectsChange('template46Lower', 'Template 17 child alias', 'T46_LOWER_SCOPE', sample => {
  const parent = sample.templateLevelReferences.records.find(row => row.templateId === 46 && row.sourceArrayIndex === 0);
  Object.assign(parent, { levelUpInfoId: 81, levelUpSourceArrayIndex: 80, levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=81' });
});
rejectsChange('template46Lower', 'wrong physical row', 'T46_LOWER_LEVEL_LOCATOR', sample => {
  sample.templateLevelReferences.records.find(row => row.templateId === 46 && row.sourceArrayIndex === 0).levelUpSourceArrayIndex = 80;
});
rejectsChange('template46Lower', 'wrong quantity', 'T46_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  assert.equal(levels[0].rawValue[0].Count, 40);
  levels[0].rawValue[0].Count = 20;
  rows[0].rawMaterial.Count = 20;
});
rejectsChange('template9Lower', 'reversed material order', 'T9_LOWER_SOURCE_PROJECTION', (_, levels, rows) => {
  levels[1].rawValue.reverse();
  [rows[1], rows[2]] = [rows[2], rows[1]];
  rows[1].sourceArrayIndex = 0;
  rows[2].sourceArrayIndex = 1;
});
rejectsChange('template46Lower', 'duplicate material slot', 'T46_LOWER_CANONICAL', (_, levels, rows) => {
  rows.find(row => row.levelUpInfoId === 227 && row.sourceArrayIndex === 1).sourceArrayIndex = 0;
});
process.stdout.write('Templates 9 and 46 lower material references: PASS (10 levels, 24 rows, 7 rejection cases)\n');
