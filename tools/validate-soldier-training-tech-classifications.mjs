import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OWNER_PATH = 'canonical/soldier-training-tech-classifications.v1.json';
const EVIDENCE_PATH = 'evidence/source/configdata/soldier-training-tech-classification-lancer-stat-pilot5.v1.json';
const EVIDENCE_SHA256 = 'bc2f2836ca483de97ed77e72ec9ed7291e9023077cd05791f7a325ec84f6648f';
const EXPECTED_TECH_IDS = [201, 202, 203, 204, 209];
const FOLLOWUP_PATH = 'evidence/source/configdata/soldier-training-tech-classification-lancer-stat-followup9.v1.json';
const FOLLOWUP_SHA256 = '6f324f238b4c57f1f1571684fa32e566664531d152af88b158351fce209fc30b';
const FOLLOWUP_TECH_IDS = [210, 211, 217, 218, 219, 220, 225, 226, 227];
const CROSS_ARMY_PATH = 'evidence/source/configdata/soldier-training-tech-classification-cross-army-common-stat-pilot5.v1.json';
const CROSS_ARMY_SHA256 = 'b6c9bd12c0d0b614f55d81585faadfc9474bd28a2b9d181f016023f337e073fd';
const CROSS_ARMY_EXPECTED = new Map([
  [101, [2]],
  [303, [3]],
  [412, [4, 5]],
  [527, [6, 11]],
  [602, [8, 9, 7]],
]);
const CROSS_ARMY_TECH_IDS = [...CROSS_ARMY_EXPECTED.keys()];
const RESIDUAL_PATH = 'evidence/source/configdata/soldier-training-tech-classification-cross-army-common-stat-residual65.v1.json';
const RESIDUAL_SHA256 = '16e021c00f775a8b5d9148a44591ec51892ad370abbd418c880fc42e1c583c59';
const RESIDUAL_EXPECTED = new Map([
  [102, [2]],
  [103, [2]],
  [104, [2]],
  [109, [2]],
  [110, [2]],
  [111, [2]],
  [118, [2]],
  [119, [2]],
  [120, [2]],
  [121, [2]],
  [127, [2]],
  [128, [2]],
  [129, [2]],
  [301, [3]],
  [302, [3]],
  [304, [3]],
  [309, [3]],
  [310, [3]],
  [311, [3]],
  [317, [3]],
  [318, [3]],
  [319, [3]],
  [320, [3]],
  [326, [3]],
  [327, [3]],
  [328, [3]],
  [401, [4, 5]],
  [402, [4, 5]],
  [403, [4, 5]],
  [404, [4, 5]],
  [411, [4, 5]],
  [413, [4, 5]],
  [420, [4, 5]],
  [421, [4, 5]],
  [422, [4, 5]],
  [423, [4, 5]],
  [430, [4, 5]],
  [431, [4, 5]],
  [432, [4, 5]],
  [501, [6, 11]],
  [502, [6, 11]],
  [503, [6, 11]],
  [504, [6, 11]],
  [509, [6, 11]],
  [510, [6, 11]],
  [517, [6, 11]],
  [518, [6, 11]],
  [525, [6, 11]],
  [526, [6, 11]],
  [533, [6, 11]],
  [534, [6, 11]],
  [535, [6, 11]],
  [601, [8, 9, 7]],
  [603, [8, 9, 7]],
  [604, [8, 9, 7]],
  [610, [8, 9, 7]],
  [611, [8, 9, 7]],
  [618, [8, 9, 7]],
  [619, [8, 9, 7]],
  [626, [8, 9, 7]],
  [627, [8, 9, 7]],
  [628, [8, 9, 7]],
  [635, [8, 9, 7]],
  [636, [8, 9, 7]],
  [637, [8, 9, 7]],
]);
const RESIDUAL_TECH_IDS = [...RESIDUAL_EXPECTED.keys()];
const LABEL = 'COMMON_STAT';

function assertKeys(value, expected, diagnostic) {
  assert.ok(value && typeof value === 'object' && !Array.isArray(value), diagnostic);
  assert.deepEqual(Object.keys(value).sort(), [...expected].sort(), diagnostic);
}

export function parseClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, EVIDENCE_SHA256);
}

export function parseFollowupClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, FOLLOWUP_SHA256);
}

export function parseCrossArmyClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, CROSS_ARMY_SHA256);
}

export function parseResidualClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, RESIDUAL_SHA256);
}

function parsePinnedClassificationEvidence(bytes, expectedSha256) {
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  assert.equal(sha256, expectedSha256, 'classification evidence digest');
  return JSON.parse(bytes);
}

export function validateTrainingTechClassifications(owner, evidence) {
  validateCohort(owner, evidence, EXPECTED_TECH_IDS, EVIDENCE_PATH);
}

export function validateTrainingTechClassificationCohorts(owner, pilot, followup) {
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  assert.deepEqual(owner.records.map(record => record?.techId), [...EXPECTED_TECH_IDS, ...FOLLOWUP_TECH_IDS],
    'classification admission complete ordered IDs');
  validateTrainingTechClassifications({ ...owner, records: owner.records.slice(0, EXPECTED_TECH_IDS.length) }, pilot);
  validateCohort({ ...owner, records: owner.records.slice(EXPECTED_TECH_IDS.length) },
    followup, FOLLOWUP_TECH_IDS, FOLLOWUP_PATH);
}

export function validateTrainingTechClassificationAdmission(owner, pilot, followup, crossArmy) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  const historicalIds = [...EXPECTED_TECH_IDS, ...FOLLOWUP_TECH_IDS];
  assert.deepEqual(owner.records.map(record => record?.techId), [...historicalIds, ...CROSS_ARMY_TECH_IDS],
    'classification admission complete ordered IDs');
  validateTrainingTechClassificationCohorts(
    { ...owner, records: owner.records.slice(0, historicalIds.length) }, pilot, followup);
  validateCohort({ ...owner, records: owner.records.slice(historicalIds.length) },
    crossArmy, CROSS_ARMY_TECH_IDS, CROSS_ARMY_PATH, CROSS_ARMY_EXPECTED);
}

export function validateTrainingTechClassificationFullAdmission(owner, pilot, followup, crossArmy, residual) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  const previouslyAdmitted = [...EXPECTED_TECH_IDS, ...FOLLOWUP_TECH_IDS, ...CROSS_ARMY_TECH_IDS];
  assert.deepEqual(owner.records.map(record => record?.techId), [...previouslyAdmitted, ...RESIDUAL_TECH_IDS],
    'classification full admission complete ordered IDs');
  validateTrainingTechClassificationAdmission(
    { ...owner, records: owner.records.slice(0, previouslyAdmitted.length) }, pilot, followup, crossArmy);
  validateCohort({ ...owner, records: owner.records.slice(previouslyAdmitted.length) },
    residual, RESIDUAL_TECH_IDS, RESIDUAL_PATH, RESIDUAL_EXPECTED);
}

function validateCohort(owner, evidence, ids, path, expectedArmyById) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.equal(owner.schemaVersion, 1, 'classification owner schema');
  assert.equal(owner.scope, 'INTERNAL_SOURCE_CLASSIFICATION_ONLY', 'classification owner scope');
  assert.ok(Array.isArray(owner.records), 'classification owner records');
  assert.deepEqual(owner.records.map(record => record?.techId), ids,
    'classification admission ordered IDs');
  assert.ok(Array.isArray(evidence.records), 'classification proof records');
  assert.deepEqual(evidence.records.map(record => record?.techId), ids,
    'classification proof ordered IDs');

  for (const [index, record] of owner.records.entries()) {
    const source = evidence.records[index];
    assertKeys(record, ['techId', 'armyIds', 'classification', 'provenance'], 'classification record fields');
    assert.equal(source.techType, 1, 'classification proof TechType');
    assert.equal(source.label, LABEL, 'classification proof label');
    const expectedArmy = expectedArmyById === undefined ? [1] : expectedArmyById.get(record.techId);
    assert.ok(Array.isArray(expectedArmy), 'classification proof Army admission');
    assert.deepEqual(source.armyIds, expectedArmy, 'classification proof Army');
    assert.deepEqual(record.armyIds, source.armyIds, 'classification owner Army');
    assert.equal(record.classification, source.label, 'classification owner label');
    assert.equal(record.provenance, `${path}#techId=${record.techId}`, 'classification source link');
  }
}

function load(relativePath) {
  return readFileSync(new URL(`../${relativePath}`, import.meta.url));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const owner = JSON.parse(load(OWNER_PATH));
  const pilot = parseClassificationEvidence(load(EVIDENCE_PATH));
  const followup = parseFollowupClassificationEvidence(load(FOLLOWUP_PATH));
  const crossArmy = parseCrossArmyClassificationEvidence(load(CROSS_ARMY_PATH));
  const residual = parseResidualClassificationEvidence(load(RESIDUAL_PATH));
  validateTrainingTechClassificationFullAdmission(owner, pilot, followup, crossArmy, residual);
  console.log('TrainingTech classification admission validated (84 internal records)');
}
