import { lianaFetterInput } from './lance-fetter-gold.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export const EVIDENCE_PATH = 'evidence/source/bonds/hero15-heart-fetter-raw-conditions.v1.json';
export const CANONICAL_PATH = 'canonical/hero-heart-fetter-raw-conditions.v1.json';
const PIN = { repository: 'LuceatLuxVestra42/langrisser-future-guide', commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c', tree: '08e1e6c2773730e60b258940e31494f68d65f86a' };
const expected = [
  [4,70421,[70421],7,[[811]],16612,[32857]],
  [4,70422,[70422],7,[[707]],16613,[32858]],
  [7,70423,[70423],7,[[811]],16614,[32859]],
  [7,70424,[70424,9970424],7,[[707],[707]],16615,[32860,32861]],
];
const check = (v,m) => assert.ok(v,m);
const exactKeys = (o, keys, m) => equal(Object.keys(o).sort(), [...keys].sort(), m);
const equal = (a,b,m) => assert.deepEqual(a,b,m);
const hasForbiddenSemantic = (x) => {
  if (!x || typeof x !== 'object') return false;
  if (Array.isArray(x)) return x.some(hasForbiddenSemantic);
  const forbidden = /^(applicableJobIds|jobRestricted|unlockJobIds|activeWhenJob|jobSpecificEffect|finalStatBonus|unlockCondition|reward|battleEffect|combatEffect|gameplayMeaning)$/i;
  return Object.entries(x).some(([k,v]) => forbidden.test(k) || hasForbiddenSemantic(v));
};
export function validateHero15HeartFetterRawConditionsData({ evidence, canonical, references }) {
  exactKeys(evidence,['schemaVersion','claimType','evidenceClass','scope','source','extraction','legacyValidation','claims','limitations'],'evidence schema');
  check(evidence.schemaVersion === 1 && evidence.claimType === 'hero-15-heart-fetter-raw-conditions' && evidence.evidenceClass === 'A', 'evidence contract drift');
  equal(evidence.source && {repository:evidence.source.repository,commit:evidence.source.commit,tree:evidence.source.tree}, PIN, 'pinned source drift');
  equal(evidence.scope, {heroId:15,heartFetterId:15,levels:[4,7],recordCount:4,conditionType7Meaning:'MANUAL_REVIEW'}, 'scope drift');
  check(evidence.extraction?.kind === 'claim-scoped-record-field-projection' && evidence.extraction.sourceBytesCopied === false, 'extraction contract drift');
  check(evidence.extraction.sha256RecomputedFromPinnedBytes.join(',') === 'heroInformation,heartFetter,skillInfo,buffInfo', 'hash verification declaration drift');
  const sources = evidence.source;
  const pins = [
    [sources.heroInformation,'data/configdata/ConfigDataHeroInformationInfo.json','49aef6be8ea1a65d5725c16a05dab94fffa73f92','ee9f81f161f79939e771b16db97329bfaa45872edad0ecbf9dd9285587ebad7e',291],
    [sources.heartFetter,'data/configdata/ConfigDataHeroHeartFetterInfo.json','be61dd6fb14662d70335e833c4c857dda5105f74','7a150f7fd0658ffc9b05d68b8131a677290ab67710f97a22c4e4c4d78ea42b8a',286],
    [sources.skillInfo,'data/configdata/ConfigDataSkillInfo.json','dbd7f8f94702bb43d2ceb0091e9755c9aebaed19','2ff6d67e8c010037597928bccd2dc7b4b9abc0d2a78c9705d816c8218df3e741',27198],
    [sources.buffInfo,'data/configdata/ConfigDataBuffInfo.json','bc7d5c7e5b4ac68b5192955a76cd21b810f36982','ce84692846e4306dc15270ad959d9a258b5e599df5aaef352bc35992f5095225',74054],
  ];
  for (const [s,path,blob,sha,count] of pins) check(s.path===path && s.blobSha1===blob && s.sha256===sha && s.recordCount===count, `source pin drift: ${path}`);
  check(sources.heroInformation.recordIndex===14 && sources.heroInformation.fields.ID===15 && sources.heroInformation.fields.HeroHeartFetterId===15, 'HeroInformation endpoint drift');
  check(sources.heartFetter.recordIndex===13 && sources.heartFetter.fields.ID===15, 'Heart Fetter endpoint drift');
  equal(sources.heartFetter.fields.UnlockSkills_ID, [
    {SkillId:70421,HeartFetterLevel:4},{SkillId:70422,HeartFetterLevel:4},{SkillId:70423,HeartFetterLevel:7},{SkillId:70424,HeartFetterLevel:7},{SkillId:70110,HeartFetterLevel:10}
  ], 'source unlock skill projection drift');
  for (const claim of evidence.claims) exactKeys(claim,['heroId','heartFetterId','heartFetterLevel','skillId','passiveBuffIds','conditions','sourceProvenance'],'evidence claim schema');
  equal(evidence.claims.map(c=>[c.heartFetterLevel,c.skillId,c.passiveBuffIds,c.conditions[0].conditionType,c.conditions.map(x=>x.conditionParams),c.sourceProvenance.skillSourceIndex,c.sourceProvenance.passiveBuffSourceIndices]), expected, 'raw condition claims drift');
  equal(sources.skillInfo.records.map(r=>[r.recordIndex,r.fields.ID,r.fields.PassiveBuffs_ID]), expected.map(x=>[x[5],x[1],x[2]]), 'SkillInfo projections drift');
  equal(sources.buffInfo.records.map(r=>[r.recordIndex,r.fields.ID,r.fields.ConditionType,r.fields.ConditionParam]), [[32857,70421,7,[811]],[32858,70422,7,[707]],[32859,70423,7,[811]],[32860,70424,7,[707]],[32861,9970424,7,[707]]], 'BuffInfo projections drift');
  check(evidence.legacyValidation.repository==='LuceatLuxVestra42/langrisser-future-guide' && evidence.legacyValidation.ref==='57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff' && evidence.legacyValidation.rawConditionContractBlobSha1==='42a815952dc468be59b40f34592a91c70c148654' && evidence.legacyValidation.admissionArtifactBlobSha1==='766c6dcce95c83ca83d30aaa8d341771df9af9b3' && evidence.legacyValidation.publicationArtifactBlobSha1==='94dd23d78c8e45659605c673630911c7531e5730', 'Legacy validation artifact provenance drift');
  check(evidence.legacyValidation.admissionStatus==='PASS' && evidence.legacyValidation.publicationStatus==='PASS', 'legacy validation provenance drift');
  check(evidence.legacyValidation.scope.includes('1,066 raw rows') && evidence.legacyValidation.scope.includes('not as Target Canonical'), 'legacy scope overreach');
  check(evidence.scope.conditionType7Meaning==='MANUAL_REVIEW' && evidence.limitations.some(x=>x.includes('No applicableJobIds')), 'semantic boundary missing');
  equal(references.records.filter(r=>r.referenceKind==='HERO_HEART_FETTER_ID_REFERENCE').map(r=>r.heartFetterId), [15], 'existing Heart Fetter reference missing');
  check(canonical.schemaVersion===1 && canonical.scope==='Hero 15 Heart Fetter Lv4/Lv7 raw source condition fields only; ConditionType and ConditionParam runtime meaning remains MANUAL_REVIEW; no unlock, reward, job-restriction, stat, effect, or publication admission.', 'canonical scope drift');
  equal(canonical.records.length,4,'canonical population drift');
  for (const row of canonical.records) exactKeys(row,['heroId','heartFetterId','heartFetterLevel','skillId','passiveBuffIds','conditions','sourceProvenance','sourceField','provenance'],'canonical record schema');
  equal(canonical.records.map(r=>[r.heroId,r.heartFetterId,r.heartFetterLevel,r.skillId,r.passiveBuffIds,r.conditions,r.sourceField,r.provenance]), evidence.claims.map(c=>[c.heroId,c.heartFetterId,c.heartFetterLevel,c.skillId,c.passiveBuffIds,c.conditions,'ConfigDataBuffInfo.ConditionType+ConditionParam',`${EVIDENCE_PATH}#claims[skillId=${c.skillId}]`]), 'canonical/evidence parity drift');
  check(!hasForbiddenSemantic(canonical), 'unadmitted gameplay meaning found in canonical');
  check(canonical.records.every(r=>r.heroId===15&&r.heartFetterId===15), 'wrong Hero or endpoint');
  check(references.records.length===6, 'existing six Fetter references changed');
  return {records:4, rawConditions:5, conditionType7Meaning:'MANUAL_REVIEW', publication:false};
}
export const NORMAL_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-3-7.v1.json";
const normalPins = {"HeroInfo": {"path": "data/configdata/ConfigDataHeroInfo.json", "ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c", "bytes": 16894185, "sha256": "2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b", "gitBlob": "728daab3370f0c7779449663ea02e638677944d4"}, "HeroInformationInfo": {"ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c", "path": "data/configdata/ConfigDataHeroInformationInfo.json", "bytes": 313302, "sha256": "ee9f81f161f79939e771b16db97329bfaa45872edad0ecbf9dd9285587ebad7e", "gitBlob": "49aef6be8ea1a65d5725c16a05dab94fffa73f92"}, "HeroHeartFetterInfo": {"ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c", "path": "data/configdata/ConfigDataHeroHeartFetterInfo.json", "bytes": 813547, "sha256": "7a150f7fd0658ffc9b05d68b8131a677290ab67710f97a22c4e4c4d78ea42b8a", "gitBlob": "be61dd6fb14662d70335e833c4c857dda5105f74"}, "SkillInfo": {"ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c", "path": "data/configdata/ConfigDataSkillInfo.json", "bytes": 20948140, "sha256": "2ff6d67e8c010037597928bccd2dc7b4b9abc0d2a78c9705d816c8218df3e741", "gitBlob": "dbd7f8f94702bb43d2ceb0091e9755c9aebaed19"}, "BuffInfo": {"ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c", "path": "data/configdata/ConfigDataBuffInfo.json", "bytes": 31986726, "sha256": "ce84692846e4306dc15270ad959d9a258b5e599df5aaef352bc35992f5095225", "gitBlob": "bc7d5c7e5b4ac68b5192955a76cd21b810f36982"}};
const normalRows = [
  [3, 4, 104, 70127, 16318, 32550, 0, 2, 1, 35],
  [3, 4, 605, 70128, 16319, 32551, 1, 2, 1, 36],
  [3, 7, 104, 70129, 16320, 32552, 3, 2, 1, 35],
  [3, 7, 605, 70130, 16321, 32553, 4, 2, 1, 36],
  [4, 4, 808, 70340, 16531, 32773, 1, 3, 2, 46],
  [4, 4, 810, 70339, 16530, 32772, 0, 3, 2, 45],
  [4, 7, 808, 70342, 16533, 32775, 4, 3, 2, 46],
  [4, 7, 810, 70341, 16532, 32774, 3, 3, 2, 45],
  [5, 4, 812, 70425, 16616, 32862, 0, 4, 3, 54],
  [5, 4, 813, 70426, 16617, 32863, 1, 4, 3, 55],
  [5, 7, 812, 70427, 16618, 32864, 2, 4, 3, 54],
  [5, 7, 813, 70428, 16619, 32865, 3, 4, 3, 55],
  [6, 4, 306, 70314, 16505, 32745, 1, 5, 4, 65],
  [6, 4, 307, 70313, 16504, 32744, 0, 5, 4, 64],
  [6, 7, 306, 70316, 16507, 32747, 4, 5, 4, 65],
  [6, 7, 307, 70315, 16506, 32746, 3, 5, 4, 64],
  [7, 4, 205, 70112, 16303, 32535, 1, 6, 5, 74],
  [7, 4, 208, 70111, 16302, 32534, 0, 6, 5, 75],
  [7, 7, 205, 70114, 16305, 32537, 4, 6, 5, 74],
  [7, 7, 208, 70113, 16304, 32536, 3, 6, 5, 75],
];
const legacyCanonicalSha256 = "0929ff54e9f8e7fb17ca580dccefaf188c71433a515b08379244ce8953f4f46f";
const normalProofSha256 = "00fb9f634c14b7b8b3c88914051e6cc08fbb9e05e6938ba8eed8ffa1ffb9d319";
const extendedCanonicalSha256 = "6702eb8a98f29c7c464c562e39b0236f4b1f158c541b9429653237672bb8f5df";

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
function rawCheck(ok, code, message) {
  if (!ok) throw new Error(`NORMAL Heart Fetter raw conditions [${code}]: ${message}`);
}
const rawKeys = (o, keys) => o !== null && typeof o === 'object' && !Array.isArray(o)
  && Object.keys(o).sort().join(',') === [...keys].sort().join(',');

export function validateNormalHeartFetterRawConditionsData(input) {
  return validateNormalRawBatch(input, normalRows, NORMAL_PROOF_PATH);
}

export function validateNormalHeartFetterFirst21Data(input) {
  return validateNormalRawBatch(input, first21Rows, FIRST21_PROOF_PATH);
}

export function validateNormalHeartFetterDivergent5Data(input) {
  return validateNormalRawBatch(input, divergent5Rows, DIVERGENT5_PROOF_PATH);
}

export function validateNormalHeartFetterDivergentFirst65Data(input) {
  return validateNormalRawBatch(input, divergentFirst65Rows, DIVERGENT_FIRST65_PROOF_PATH);
}

export function validateNormalHeartFetterDivergentSecond65Data(input) {
  return validateNormalRawBatch(input, divergentSecond65Rows, DIVERGENT_SECOND65_PROOF_PATH);
}

export function validateNormalHeartFetterDivergentFinal61Data(input) {
  return validateNormalRawBatch(input, divergentFinal61Rows, DIVERGENT_FINAL61_PROOF_PATH);
}

export function validateNormalHeartFetterMixedRowPilot5Data(input) {
  return validateNormalRawBatch(input, mixedRowPilot5Rows, MIXED_ROW_PILOT5_PROOF_PATH);
}

export function validateNormalHeartFetterMixedRowFirst26Data(input) {
  return validateNormalRawBatch(input, mixedRowFirst26Rows, MIXED_ROW_FIRST26_PROOF_PATH);
}

export function validateNormalHeartFetterMixedRowEqualPilot5Data(input) {
  return validateNormalRawBatch(input, mixedRowEqualPilot5Rows, MIXED_ROW_EQUAL_PILOT5_PROOF_PATH);
}

export function validateNormalHeartFetterOrderedTwoPassiveEqualPilot5Data(input) {
  return validateNormalRawBatch(input, orderedTwoPassiveEqualPilot5Rows, ORDERED_TWO_PASSIVE_EQUAL_PILOT5_PROOF_PATH, 2);
}

export function validateNormalHeartFetterOrderedTwoPassiveDivergentPilot5Data(input) {
  return validateNormalRawBatch(input, orderedTwoPassiveDivergentPilot5Rows, ORDERED_TWO_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH, 2);
}

export function validateNormalHeartFetterOrderedTwoPassiveDivergentFinal17Data(input) {
  return validateNormalRawBatch(input, orderedTwoPassiveDivergentFinal17Rows, ORDERED_TWO_PASSIVE_DIVERGENT_FINAL17_PROOF_PATH, 2);
}

export function validateNormalHeartFetterOrderedThreePassiveDivergentPilot5Data(input) {
  return validateNormalRawBatch(input, orderedThreePassiveDivergentPilot5Rows, ORDERED_THREE_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH, 3);
}

export function validateNormalHeartFetterOrderedFourPassiveDivergentPilot5Data(input) {
  return validateNormalRawBatch(input, orderedFourPassiveDivergentPilot5Rows, ORDERED_FOUR_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH, 4);
}

export function validateNormalHeartFetterOrderedFourPassiveDivergentFinal1Data(input) {
  return validateNormalRawBatch(input, orderedFourPassiveDivergentFinal1Rows, ORDERED_FOUR_PASSIVE_DIVERGENT_FINAL1_PROOF_PATH, 4);
}

export function validateNormalHeartFetterOrderedFourPassiveEqualPilot1Data(input) {
  return validateNormalRawBatch(input, orderedFourPassiveEqualPilot1Rows, ORDERED_FOUR_PASSIVE_EQUAL_PILOT1_PROOF_PATH, 4);
}

export function validateNormalHeartFetterSinglePassiveThreeNormalJobsEqualPilot1Data(input) {
  validateNormalRawBatch(input, singlePassiveThreeNormalJobsEqualPilot1Rows, SINGLE_PASSIVE_THREE_NORMAL_JOBS_EQUAL_PILOT1_PROOF_PATH);
  const mobility = input.mobility.records.filter(row => row.heroId === 37)
    .map(row => [row.jobId, row.connectionId]).sort((a, b) => a[0] - b[0]);
  rawCheck(JSON.stringify(mobility) === JSON.stringify([[1205,374],[1206,375],[1207,376]]),
    'RELATION', 'exact three NORMAL final mobility jobs for Hero37');
  rawCheck(!input.historical.records.some(row => row.heroId === 37),
    'OWNER', 'Hero37 has no earlier raw-condition ownership');
}

export function validateNormalHeartFetterThreePassiveOneNormalJobMixedPilot2Data(input) {
  validateNormalRawBatch(input, threePassiveOneNormalJobMixedPilot2Rows, THREE_PASSIVE_ONE_NORMAL_JOB_MIXED_PILOT2_PROOF_PATH, 3);
  for (const [heroId, connectionId] of [[19,194],[41,414]]) {
    const mobility = input.mobility.records.filter(row => row.heroId === heroId);
    rawCheck(mobility.length === 1 && mobility[0].jobId === 503 && mobility[0].connectionId === connectionId,
      'RELATION', `exact single NORMAL final mobility job for Hero${heroId}`);
    rawCheck(!input.historical.records.some(row => row.heroId === heroId),
      'OWNER', `Hero${heroId} has no earlier raw-condition ownership`);
  }
}

export function validateNormalHeartFetterMixedTwoFourOneNormalJobDivergentPilot2Data(input) {
  validateNormalRawBatch(input, mixedTwoFourOneNormalJobDivergentPilot2Rows, MIXED_TWO_FOUR_ONE_NORMAL_JOB_DIVERGENT_PILOT2_PROOF_PATH,
    mixedTwoFourOneNormalJobDivergentPilot2Counts);
  for (const [heroId, connectionId] of [[44,444],[47,474]]) {
    const mobility = input.mobility.records.filter(row => row.heroId === heroId);
    rawCheck(mobility.length === 1 && mobility[0].jobId === 304 && mobility[0].connectionId === connectionId,
      'RELATION', `exact single NORMAL final mobility job for Hero${heroId}`);
    rawCheck(!input.historical.records.some(row => row.heroId === heroId),
      'OWNER', `Hero${heroId} has no earlier raw-condition ownership`);
  }
}

export function validateNormalHeartFetterCrossedSinglePassiveTwoNormalJobsDivergentPilot1Data(input) {
  validateNormalRawBatch(input, crossedSinglePassiveTwoNormalJobsDivergentPilot1Rows, CROSSED_SINGLE_PASSIVE_TWO_NORMAL_JOBS_DIVERGENT_PILOT1_PROOF_PATH);
  const mobility = input.mobility.records.filter(row => row.heroId === 99174)
    .map(row => [row.jobId, row.connectionId]).sort((a, b) => a[0] - b[0]);
  rawCheck(JSON.stringify(mobility) === JSON.stringify([[871,991743],[873,991744]]),
    'RELATION', 'exact two NORMAL final mobility jobs for Hero99174');
  rawCheck(!input.historical.records.some(row => row.heroId === 99174),
    'OWNER', 'Hero99174 has no earlier raw-condition ownership');
}

function validateNormalRawBatch({ proof, internal, historical, relations, mobility }, rows, proofPath, passiveCount = 1) {
  const mixed = passiveCount === mixedTwoFourOneNormalJobDivergentPilot2Counts
    && rows === mixedTwoFourOneNormalJobDivergentPilot2Rows;
  rawCheck(passiveCount === 1 || passiveCount === 2 || passiveCount === 3 || passiveCount === 4 || mixed,
    'SCHEMA', 'fixed NORMAL raw passive count');
  rawCheck(rawKeys(proof, ['schemaVersion','conditionType7Meaning','source','claims'])
    && proof.schemaVersion === 1 && Array.isArray(proof.claims), 'SCHEMA', 'proof shape');
  rawCheck(proof.conditionType7Meaning === 'MANUAL_REVIEW'
    && internal?.conditionType7Meaning === 'MANUAL_REVIEW'
    && !hasForbiddenSemantic(proof) && !hasForbiddenSemantic(internal), 'SEMANTIC', 'MANUAL_REVIEW raw fields only');
  equal(proof.source, normalPins, 'NORMAL frozen source file pins');
  rawCheck(proof.claims.length === rows.length && proof.claims.every(row =>
    rawKeys(row, ['heroId','heartFetterId','heartFetterLevel','skillId','passiveBuffIds','conditions','sourceProvenance','normalFinalDisplayWitness'])),
  'SCHEMA', 'exact claim fields and population');
  const existing = new Set(historical.records.map(r => `${r.heroId}/${r.heartFetterLevel}/${r.skillId}`));
  const expected = rows.map(([h,level,job,skill,si,bi,slot,info,fetter,connectionId,heroIndex = info,orderedBuffIds], i) => {
    const count = mixed ? passiveCount[i] : passiveCount;
    const orderedTwoPassive = count === 2;
    const orderedThreePassive = count === 3;
    const orderedFourPassive = count === 4;
    const row = proof.claims[i];
    const key = `${h}/${level}/${skill}`;
    rawCheck(!existing.has(key), 'OWNER', `duplicate historical claim ${key}`);
    rawCheck(row.heroId === h && row.heartFetterId === h && row.heartFetterLevel === level && row.skillId === skill,
      'SCOPE', `ordered NORMAL Lv4/Lv7 claim ${key}`);
    const sourceProvenance = { heroInfoRecordIndex:heroIndex, heroInformationRecordIndex:info, heartFetterRecordIndex:fetter,
      unlockSkillArrayIndex:slot, skillRecordIndex:si, buffRecordIndices:count === 1 ? [bi] : bi };
    rawCheck(JSON.stringify(row.sourceProvenance) === JSON.stringify(sourceProvenance),
      'LOCATOR', `physical source positions ${key}`);
    const sourceBoundSingleton = count === 1 && rows === crossedSinglePassiveTwoNormalJobsDivergentPilot1Rows;
    const passiveBuffIds = count === 1 ? [sourceBoundSingleton ? orderedBuffIds[0] : skill] : orderedBuffIds;
    rawCheck(Array.isArray(row.passiveBuffIds) && (orderedFourPassive
      ? row.passiveBuffIds.length === 4 && row.passiveBuffIds[0] === skill
        && new Set(row.passiveBuffIds).size === 4
        && row.passiveBuffIds[1] === passiveBuffIds[1] && row.passiveBuffIds[2] === passiveBuffIds[2]
        && row.passiveBuffIds[3] === passiveBuffIds[3]
      : orderedThreePassive
      ? row.passiveBuffIds.length === 3 && row.passiveBuffIds[0] === skill
        && row.passiveBuffIds[1] !== skill && row.passiveBuffIds[2] !== skill
        && row.passiveBuffIds[1] !== row.passiveBuffIds[2]
        && row.passiveBuffIds[1] === passiveBuffIds[1] && row.passiveBuffIds[2] === passiveBuffIds[2]
      : orderedTwoPassive
      ? row.passiveBuffIds.length === 2 && row.passiveBuffIds[0] === skill
        && row.passiveBuffIds[0] !== row.passiveBuffIds[1] && row.passiveBuffIds[1] === passiveBuffIds[1]
      : row.passiveBuffIds.length === 1 && row.passiveBuffIds[0] === passiveBuffIds[0]),
      'PASSIVE', `ordered passive Buff IDs ${key}`);
    const conditions = passiveBuffIds.map(() => ({ conditionType:7, conditionParams:[job] }));
    rawCheck(JSON.stringify(row.conditions) === JSON.stringify(conditions), 'CONDITION', `literal Buff conditions ${key}`);
    rawCheck(JSON.stringify(row.normalFinalDisplayWitness) === JSON.stringify({connectionId,jobId:job})
      && relations.records.filter(r => r.heroId === h && r.jobId === job).length === 1
      && mobility.records.filter(r => r.heroId === h && r.jobId === job && r.connectionId === connectionId).length === 1,
    'RELATION', `NORMAL final display witness ${key}`);
    return {heroId:h,heartFetterId:h,heartFetterLevel:level,skillId:skill,passiveBuffIds,conditions,sourceProvenance,
      sourceField:'ConfigDataBuffInfo.ConditionType+ConditionParam',provenance:`${proofPath}#/claims/${i}`};
  });
  rawCheck(rawKeys(internal, ['schemaVersion','conditionType7Meaning','records']) && internal.schemaVersion === 1
    && JSON.stringify(internal.records) === JSON.stringify(expected), 'OWNER', 'exact ordered internal claims');
}

export const FIRST21_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-first21.v1.json";
const first21Rows = [
  [10, 4, 209, 70116, 16307, 32539, 1, 9, 8, 104],
  [10, 4, 809, 70115, 16306, 32538, 0, 9, 8, 105],
  [10, 7, 209, 70118, 16309, 32541, 4, 9, 8, 104],
  [10, 7, 809, 70117, 16308, 32540, 3, 9, 8, 105],
  [11, 4, 406, 70528, 16719, 32968, 1, 10, 9, 115],
  [11, 4, 604, 70527, 16718, 32967, 0, 10, 9, 114],
  [11, 7, 406, 70530, 16721, 32970, 4, 10, 9, 115],
  [11, 7, 604, 70529, 16720, 32969, 3, 10, 9, 114],
  [12, 4, 104, 70210, 16401, 32635, 1, 11, 10, 125],
  [12, 4, 206, 70209, 16400, 32634, 0, 11, 10, 124],
  [12, 7, 104, 70212, 16403, 32637, 4, 11, 10, 125],
  [12, 7, 206, 70211, 16402, 32636, 3, 11, 10, 124],
  [13, 4, 704, 70625, 16816, 33069, 0, 12, 11, 134],
  [13, 4, 810, 70626, 16817, 33070, 1, 12, 11, 135],
  [13, 7, 704, 70627, 16818, 33071, 3, 12, 11, 134],
  [13, 7, 810, 70628, 16819, 33072, 4, 12, 11, 135],
  [14, 4, 405, 70321, 16512, 32754, 0, 13, 12, 144],
  [14, 4, 1105, 70322, 16513, 32755, 1, 13, 12, 145],
  [14, 7, 405, 70323, 16514, 32756, 3, 13, 12, 144],
  [14, 7, 1105, 70324, 16515, 32757, 4, 13, 12, 145],
  [17, 4, 707, 70532, 16723, 32972, 1, 16, 15, 175],
  [17, 4, 708, 70531, 16722, 32971, 0, 16, 15, 174],
  [17, 7, 707, 70534, 16725, 32974, 3, 16, 15, 175],
  [17, 7, 708, 70533, 16724, 32973, 2, 16, 15, 174],
  [18, 4, 705, 70429, 16620, 32866, 0, 17, 16, 184],
  [18, 4, 808, 70430, 16621, 32867, 1, 17, 16, 185],
  [18, 7, 705, 70431, 16622, 32868, 2, 17, 16, 184],
  [18, 7, 808, 70432, 16623, 32869, 3, 17, 16, 185],
  [21, 4, 105, 70123, 16314, 32546, 0, 20, 19, 214],
  [21, 4, 208, 70124, 16315, 32547, 1, 20, 19, 215],
  [21, 7, 105, 70125, 16316, 32548, 2, 20, 19, 214],
  [21, 7, 208, 70126, 16317, 32549, 3, 20, 19, 215],
  [22, 4, 704, 70771, 16962, 33219, 0, 21, 20, 224],
  [22, 7, 704, 70773, 16964, 33221, 1, 21, 20, 224],
  [23, 4, 1105, 70951, 17142, 33411, 0, 22, 21, 234],
  [23, 7, 1105, 70953, 17144, 33413, 1, 22, 21, 234],
  [24, 4, 304, 70847, 17038, 33295, 0, 23, 22, 244],
  [24, 7, 304, 70849, 17040, 33297, 1, 23, 22, 244],
  [25, 4, 104, 70218, 16409, 32644, 1, 24, 23, 255],
  [25, 4, 405, 70217, 16408, 32643, 0, 24, 23, 254],
  [25, 7, 104, 70220, 16411, 32646, 4, 24, 23, 255],
  [25, 7, 405, 70219, 16410, 32645, 3, 24, 23, 254],
  [26, 4, 406, 70135, 16326, 32560, 0, 25, 24, 265],
  [26, 4, 605, 70136, 16327, 32561, 1, 25, 24, 264],
  [26, 7, 406, 70137, 16328, 32562, 3, 25, 24, 265],
  [26, 7, 605, 70138, 16329, 32563, 4, 25, 24, 264],
  [27, 4, 306, 70213, 16404, 32638, 0, 26, 25, 274],
  [27, 4, 1105, 70214, 16405, 32639, 1, 26, 25, 275],
  [27, 7, 306, 70215, 16406, 32641, 3, 26, 25, 274],
  [27, 7, 1105, 70216, 16407, 32642, 4, 26, 25, 275],
  [30, 4, 704, 70687, 16878, 33131, 0, 29, 28, 305],
  [30, 4, 707, 70688, 16879, 33132, 1, 29, 28, 304],
  [30, 7, 704, 70689, 16880, 33133, 2, 29, 28, 305],
  [30, 7, 707, 70690, 16881, 33134, 3, 29, 28, 304],
  [31, 4, 810, 70434, 16625, 32871, 1, 30, 29, 315],
  [31, 4, 811, 70433, 16624, 32870, 0, 30, 29, 314],
  [31, 7, 810, 70436, 16627, 32873, 3, 30, 29, 315],
  [31, 7, 811, 70435, 16626, 32872, 2, 30, 29, 314],
  [32, 4, 104, 70332, 16523, 32765, 1, 31, 30, 325],
  [32, 4, 304, 70331, 16522, 32764, 0, 31, 30, 324],
  [32, 7, 104, 70334, 16525, 32767, 3, 31, 30, 325],
  [32, 7, 304, 70333, 16524, 32766, 2, 31, 30, 324],
  [33, 4, 105, 70119, 16310, 32542, 0, 32, 31, 334],
  [33, 4, 812, 70120, 16311, 32543, 1, 32, 31, 335],
  [33, 7, 105, 70121, 16312, 32544, 3, 32, 31, 334],
  [33, 7, 812, 70122, 16313, 32545, 4, 32, 31, 335],
  [34, 4, 207, 70221, 16412, 32647, 0, 33, 32, 344],
  [34, 4, 1104, 70222, 16413, 32648, 1, 33, 32, 345],
  [34, 7, 207, 70223, 16414, 32650, 2, 33, 32, 344],
  [34, 7, 1104, 70224, 16415, 32651, 3, 33, 32, 345],
  [35, 4, 709, 971015, 17206, 33475, 0, 34, 33, 355],
  [35, 4, 808, 971016, 17207, 33476, 1, 34, 33, 354],
  [35, 7, 709, 971017, 17208, 33477, 2, 34, 33, 355],
  [35, 7, 808, 971018, 17209, 33478, 3, 34, 33, 354],
  [36, 4, 604, 70336, 16527, 32769, 1, 35, 34, 365],
  [36, 4, 1104, 70335, 16526, 32768, 0, 35, 34, 364],
  [36, 7, 604, 70338, 16529, 32771, 3, 35, 34, 365],
  [36, 7, 1104, 70337, 16528, 32770, 2, 35, 34, 364],
];
const first21ProofSha256 = "27d31ddb55c7004c6c9c6376e66e77bfd311b772d519283b8f0657d759e716e0";
const first21OwnerSha256 = "6f7ccd6d32cce6d54b59b7c9835922a0afbe80be4a45883342ca8aa12037179a";

export const DIVERGENT5_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-divergent5.v1.json";
const divergent5Rows = [
  [1, 4, 206, 70233, 16424, 32664, 0, 0, 0, 18, 1],
  [1, 7, 206, 70238, 16429, 32669, 6, 0, 0, 18, 1],
  [38, 4, 353, 70679, 16870, 33123, 0, 38, 36, 383, 37],
  [38, 4, 819, 70680, 16871, 33124, 1, 38, 36, 384, 37],
  [38, 7, 353, 70681, 16872, 33125, 2, 38, 36, 383, 37],
  [38, 7, 819, 70682, 16873, 33126, 3, 38, 36, 384, 37],
  [39, 4, 1010, 70683, 16874, 33127, 0, 39, 37, 395, 38],
  [39, 4, 1108, 70684, 16875, 33128, 1, 39, 37, 394, 38],
  [39, 7, 1010, 70685, 16876, 33129, 2, 39, 37, 395, 38],
  [39, 7, 1108, 70686, 16877, 33130, 3, 39, 37, 394, 38],
  [40, 4, 204, 70763, 16954, 33207, 0, 40, 38, 404, 39],
  [40, 7, 204, 70765, 16956, 33209, 2, 40, 38, 404, 39],
  [42, 4, 605, 971031, 17222, 33491, 0, 42, 40, 424, 41],
  [42, 7, 605, 971033, 17224, 33493, 1, 42, 40, 424, 41],
];
const divergent5ProofSha256 = "d03a608cd139f92e75c6a4fd1edcd36771b90343b84bd5b4da543369e50db73c";
const divergent5OwnerSha256 = "2545c1b8250f835fd0869b0716d42eba21346ea09138a3f27f4a5844d8b36ed8";

export const DIVERGENT_FIRST65_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-divergent-first65.v1.json";
const divergentFirst65Rows = [
  [43, 4, 808, 70775, 16966, 33223, 0, 43, 41, 434, 42],
  [43, 7, 808, 70777, 16968, 33225, 1, 43, 41, 434, 42],
  [45, 4, 405, 971027, 17218, 33487, 0, 45, 43, 454, 44],
  [45, 7, 405, 971029, 17220, 33489, 1, 45, 43, 454, 44],
  [48, 4, 104, 70947, 17138, 33407, 0, 48, 46, 484, 47],
  [48, 7, 104, 70949, 17140, 33409, 1, 48, 46, 484, 47],
  [49, 4, 405, 70536, 16727, 32976, 1, 49, 47, 495, 48],
  [49, 4, 604, 70535, 16726, 32975, 0, 49, 47, 494, 48],
  [49, 7, 405, 70538, 16729, 32978, 3, 49, 47, 495, 48],
  [49, 7, 604, 70537, 16728, 32977, 2, 49, 47, 494, 48],
  [51, 4, 704, 70438, 16629, 32875, 1, 51, 49, 514, 50],
  [51, 4, 818, 70437, 16628, 32874, 0, 51, 49, 515, 50],
  [51, 7, 704, 70440, 16631, 32877, 3, 51, 49, 514, 50],
  [51, 7, 818, 70439, 16630, 32876, 2, 51, 49, 515, 50],
  [54, 4, 1014, 70524, 16715, 32964, 1, 54, 52, 544, 53],
  [54, 4, 1015, 70523, 16714, 32963, 0, 54, 52, 545, 53],
  [54, 7, 1014, 70526, 16717, 32966, 3, 54, 52, 544, 53],
  [54, 7, 1015, 70525, 16716, 32965, 2, 54, 52, 545, 53],
  [55, 4, 104, 70511, 16702, 32948, 0, 55, 53, 554, 54],
  [55, 4, 306, 70512, 16703, 32949, 1, 55, 53, 555, 54],
  [55, 7, 104, 70513, 16704, 32950, 3, 55, 53, 554, 54],
  [55, 7, 306, 70514, 16705, 32951, 4, 55, 53, 555, 54],
  [56, 4, 712, 70515, 16706, 32952, 0, 56, 54, 564, 55],
  [56, 4, 808, 70516, 16707, 32953, 1, 56, 54, 565, 55],
  [56, 7, 712, 70517, 16708, 32954, 3, 56, 54, 564, 55],
  [56, 7, 808, 70518, 16709, 32955, 4, 56, 54, 565, 55],
  [57, 4, 811, 70864, 17055, 33320, 1, 57, 55, 575, 56],
  [57, 4, 826, 70863, 17054, 33319, 0, 57, 55, 574, 56],
  [57, 7, 811, 70866, 17057, 33322, 3, 57, 55, 575, 56],
  [57, 7, 826, 70865, 17056, 33321, 2, 57, 55, 574, 56],
  [58, 4, 105, 70859, 17050, 33315, 0, 58, 56, 585, 57],
  [58, 4, 215, 70860, 17051, 33316, 1, 58, 56, 584, 57],
  [58, 7, 105, 70861, 17052, 33317, 2, 58, 56, 585, 57],
  [58, 7, 215, 70862, 17053, 33318, 3, 58, 56, 584, 57],
  [59, 4, 714, 70867, 17058, 33323, 0, 59, 57, 594, 58],
  [59, 4, 716, 70868, 17059, 33324, 1, 59, 57, 595, 58],
  [59, 7, 714, 70869, 17060, 33325, 2, 59, 57, 594, 58],
  [59, 7, 716, 70870, 17061, 33326, 3, 59, 57, 595, 58],
  [60, 4, 214, 70779, 16970, 33227, 0, 60, 58, 604, 59],
  [60, 4, 604, 70780, 16971, 33228, 1, 60, 58, 605, 59],
  [60, 7, 214, 70781, 16972, 33229, 3, 60, 58, 604, 59],
  [60, 7, 604, 70782, 16973, 33230, 4, 60, 58, 605, 59],
  [61, 4, 704, 70784, 16975, 33232, 1, 61, 59, 614, 60],
  [61, 4, 823, 70783, 16974, 33231, 0, 61, 59, 615, 60],
  [61, 7, 704, 70786, 16977, 33234, 3, 61, 59, 614, 60],
  [61, 7, 823, 70785, 16976, 33233, 2, 61, 59, 615, 60],
  [63, 4, 207, 971183, 17374, 33644, 0, 63, 61, 634, 62],
  [63, 4, 1114, 971184, 17375, 33645, 1, 63, 61, 635, 62],
  [63, 7, 207, 971185, 17376, 33646, 2, 63, 61, 634, 62],
  [63, 7, 1114, 971186, 17377, 33647, 3, 63, 61, 635, 62],
  [64, 4, 117, 971281, 17472, 33746, 0, 64, 62, 644, 63],
  [64, 4, 306, 971282, 17473, 33747, 1, 64, 62, 645, 63],
  [64, 7, 117, 971283, 17474, 33748, 2, 64, 62, 644, 63],
  [64, 7, 306, 971284, 17475, 33749, 3, 64, 62, 645, 63],
  [65, 4, 204, 971254, 17445, 33719, 1, 65, 63, 655, 64],
  [65, 4, 505, 971253, 17444, 33718, 0, 65, 63, 654, 64],
  [65, 7, 204, 971256, 17447, 33721, 3, 65, 63, 655, 64],
  [65, 7, 505, 971255, 17446, 33720, 2, 65, 63, 654, 64],
  [66, 4, 218, 971024, 17215, 33484, 1, 66, 64, 665, 65],
  [66, 4, 405, 971023, 17214, 33483, 0, 66, 64, 664, 65],
  [66, 7, 218, 971026, 17217, 33486, 3, 66, 64, 665, 65],
  [66, 7, 405, 971025, 17216, 33485, 2, 66, 64, 664, 65],
  [69, 4, 107, 70609, 16800, 33049, 0, 69, 67, 693, 67],
  [69, 4, 108, 70610, 16801, 33050, 1, 69, 67, 694, 67],
  [69, 7, 107, 70611, 16802, 33051, 2, 69, 67, 693, 67],
  [69, 7, 108, 70612, 16803, 33052, 3, 69, 67, 694, 67],
  [70, 4, 1104, 70614, 16805, 33054, 1, 70, 68, 704, 68],
  [70, 4, 1106, 70613, 16804, 33053, 0, 70, 68, 703, 68],
  [70, 7, 1104, 70616, 16807, 33056, 3, 70, 68, 704, 68],
  [70, 7, 1106, 70615, 16806, 33055, 2, 70, 68, 703, 68],
  [71, 4, 704, 70691, 16882, 33135, 0, 71, 69, 713, 69],
  [71, 4, 1017, 70692, 16883, 33136, 1, 71, 69, 714, 69],
  [71, 7, 704, 70693, 16884, 33137, 2, 71, 69, 713, 69],
  [71, 7, 1017, 70694, 16885, 33138, 3, 71, 69, 714, 69],
  [72, 4, 211, 70696, 16887, 33140, 1, 72, 70, 724, 70],
  [72, 4, 212, 70695, 16886, 33139, 0, 72, 70, 723, 70],
  [72, 7, 211, 70698, 16889, 33142, 3, 72, 70, 724, 70],
  [72, 7, 212, 70697, 16888, 33141, 2, 72, 70, 723, 70],
  [73, 4, 609, 70700, 16891, 33144, 1, 73, 71, 733, 71],
  [73, 4, 610, 70699, 16890, 33143, 0, 73, 71, 734, 71],
  [73, 7, 609, 70702, 16893, 33146, 3, 73, 71, 733, 71],
  [73, 7, 610, 70701, 16892, 33145, 2, 73, 71, 734, 71],
  [74, 4, 812, 70618, 16809, 33058, 1, 74, 72, 743, 72],
  [74, 4, 821, 70617, 16808, 33057, 0, 74, 72, 744, 72],
  [74, 7, 812, 70620, 16811, 33060, 3, 74, 72, 743, 72],
  [74, 7, 821, 70619, 16810, 33059, 2, 74, 72, 744, 72],
  [75, 4, 229, 971323, 17514, 33788, 0, 75, 73, 753, 73],
  [75, 4, 725, 971324, 17515, 33789, 1, 75, 73, 754, 73],
  [75, 7, 229, 971325, 17516, 33790, 2, 75, 73, 753, 73],
  [75, 7, 725, 971326, 17517, 33791, 3, 75, 73, 754, 73],
  [76, 4, 306, 971332, 17523, 33797, 1, 76, 74, 764, 74],
  [76, 4, 405, 971331, 17522, 33796, 0, 76, 74, 763, 74],
  [76, 7, 306, 971334, 17525, 33799, 3, 76, 74, 764, 74],
  [76, 7, 405, 971333, 17524, 33798, 2, 76, 74, 763, 74],
  [78, 4, 604, 971328, 17519, 33793, 1, 78, 76, 783, 76],
  [78, 4, 1118, 971327, 17518, 33792, 0, 78, 76, 784, 76],
  [78, 7, 604, 971330, 17521, 33795, 3, 78, 76, 783, 76],
  [78, 7, 1118, 971329, 17520, 33794, 2, 78, 76, 784, 76],
  [79, 4, 217, 70931, 17122, 33387, 0, 79, 77, 794, 77],
  [79, 4, 355, 70932, 17123, 33388, 1, 79, 77, 793, 77],
  [79, 7, 217, 70933, 17124, 33389, 2, 79, 77, 794, 77],
  [79, 7, 355, 70934, 17125, 33390, 3, 79, 77, 793, 77],
  [80, 4, 110, 70935, 17126, 33391, 0, 80, 78, 804, 78],
  [80, 4, 357, 70936, 17127, 33392, 1, 80, 78, 803, 78],
  [80, 7, 110, 70937, 17128, 33393, 2, 80, 78, 804, 78],
  [80, 7, 357, 70938, 17129, 33394, 3, 80, 78, 803, 78],
  [81, 4, 359, 70940, 17131, 33396, 1, 81, 79, 814, 79],
  [81, 4, 828, 70939, 17130, 33395, 0, 81, 79, 813, 79],
  [81, 7, 359, 70942, 17133, 33398, 3, 81, 79, 814, 79],
  [81, 7, 828, 70941, 17132, 33397, 2, 81, 79, 813, 79],
  [82, 4, 832, 971113, 17304, 33574, 0, 82, 80, 823, 80],
  [82, 4, 1019, 971114, 17305, 33575, 1, 82, 80, 824, 80],
  [82, 7, 832, 971115, 17306, 33576, 2, 82, 80, 823, 80],
  [82, 7, 1019, 971116, 17307, 33577, 3, 82, 80, 824, 80],
  [83, 4, 1021, 971118, 17309, 33579, 1, 83, 81, 834, 81],
  [83, 4, 1111, 971117, 17308, 33578, 0, 83, 81, 833, 81],
  [83, 7, 1021, 971120, 17311, 33581, 3, 83, 81, 834, 81],
  [83, 7, 1111, 971119, 17310, 33580, 2, 83, 81, 833, 81],
  [84, 4, 718, 971122, 17313, 33583, 1, 84, 82, 844, 82],
  [84, 4, 1024, 971121, 17312, 33582, 0, 84, 82, 843, 82],
  [84, 7, 718, 971124, 17315, 33585, 3, 84, 82, 844, 82],
  [84, 7, 1024, 971123, 17314, 33584, 2, 84, 82, 843, 82],
  [85, 4, 362, 971126, 17317, 33587, 1, 85, 83, 854, 83],
  [85, 4, 1026, 971125, 17316, 33586, 0, 85, 83, 853, 83],
  [85, 7, 362, 971128, 17319, 33589, 3, 85, 83, 854, 83],
  [85, 7, 1026, 971127, 17318, 33588, 2, 85, 83, 853, 83],
  [86, 4, 112, 971130, 17321, 33591, 1, 86, 84, 864, 84],
  [86, 4, 224, 971129, 17320, 33590, 0, 86, 84, 863, 84],
  [86, 7, 112, 971132, 17323, 33593, 3, 86, 84, 864, 84],
  [86, 7, 224, 971131, 17322, 33592, 2, 86, 84, 863, 84],
  [87, 4, 204, 971187, 17378, 33648, 0, 87, 85, 875, 85],
  [87, 4, 226, 971188, 17379, 33649, 1, 87, 85, 874, 85],
  [87, 7, 204, 971189, 17380, 33650, 2, 87, 85, 875, 85],
  [87, 7, 226, 971190, 17381, 33651, 3, 87, 85, 874, 85],
  [88, 4, 604, 971020, 17211, 33480, 1, 88, 86, 884, 86],
  [88, 4, 613, 971019, 17210, 33479, 0, 88, 86, 883, 86],
  [88, 7, 604, 971022, 17213, 33482, 3, 88, 86, 884, 86],
  [88, 7, 613, 971021, 17212, 33481, 2, 88, 86, 883, 86],
  [89, 4, 221, 971089, 17280, 33550, 0, 89, 87, 893, 87],
  [89, 4, 830, 971090, 17281, 33551, 1, 89, 87, 894, 87],
  [89, 7, 221, 971091, 17282, 33552, 3, 89, 87, 893, 87],
  [89, 7, 830, 971092, 17283, 33553, 4, 89, 87, 894, 87],
  [91, 4, 115, 971229, 17420, 33694, 0, 91, 89, 914, 88],
  [91, 4, 809, 971230, 17421, 33695, 1, 91, 89, 915, 88],
  [91, 7, 115, 971231, 17422, 33696, 2, 91, 89, 914, 88],
  [91, 7, 809, 971232, 17423, 33697, 3, 91, 89, 915, 88],
  [92, 4, 704, 971226, 17417, 33691, 1, 92, 90, 925, 89],
  [92, 4, 810, 971225, 17416, 33690, 0, 92, 90, 924, 89],
  [92, 7, 704, 971228, 17419, 33693, 3, 92, 90, 925, 89],
  [92, 7, 810, 971227, 17418, 33692, 2, 92, 90, 924, 89],
  [93, 4, 352, 971258, 17449, 33723, 1, 93, 91, 934, 90],
  [93, 4, 365, 971257, 17448, 33722, 0, 93, 91, 933, 90],
  [93, 7, 352, 971260, 17451, 33725, 3, 93, 91, 934, 90],
  [93, 7, 365, 971259, 17450, 33724, 2, 93, 91, 933, 90],
  [94, 4, 367, 971285, 17476, 33750, 0, 94, 92, 944, 91],
  [94, 4, 722, 971286, 17477, 33751, 1, 94, 92, 943, 91],
  [94, 7, 367, 971287, 17478, 33752, 2, 94, 92, 944, 91],
  [94, 7, 722, 971288, 17479, 33753, 3, 94, 92, 943, 91],
  [95, 4, 1105, 971290, 17481, 33755, 1, 95, 93, 953, 92],
  [95, 4, 1116, 971289, 17480, 33754, 0, 95, 93, 954, 92],
  [95, 7, 1105, 971292, 17483, 33757, 3, 95, 93, 953, 92],
  [95, 7, 1116, 971291, 17482, 33756, 2, 95, 93, 954, 92],
  [96, 4, 704, 971590, 17781, 34067, 1, 96, 94, 963, 93],
  [96, 4, 813, 971589, 17780, 34066, 0, 96, 94, 964, 93],
  [96, 7, 704, 971592, 17783, 34069, 3, 96, 94, 963, 93],
  [96, 7, 813, 971591, 17782, 34068, 2, 96, 94, 964, 93],
  [98, 4, 411, 971780, 17971, 34261, 1, 98, 96, 984, 95],
  [98, 4, 1037, 971779, 17970, 34260, 0, 98, 96, 983, 95],
  [98, 7, 411, 971782, 17973, 34263, 3, 98, 96, 984, 95],
  [98, 7, 1037, 971781, 17972, 34262, 2, 98, 96, 983, 95],
  [99, 4, 236, 971649, 17840, 34129, 0, 99, 97, 993, 96],
  [99, 4, 719, 971650, 17841, 34130, 1, 99, 97, 994, 96],
  [99, 7, 236, 971651, 17842, 34131, 2, 99, 97, 993, 96],
  [99, 7, 719, 971652, 17843, 34132, 3, 99, 97, 994, 96],
  [100, 4, 735, 971646, 17837, 34126, 1, 100, 98, 1004, 97],
  [100, 4, 843, 971645, 17836, 34125, 0, 100, 98, 1003, 97],
  [100, 7, 735, 971648, 17839, 34128, 3, 100, 98, 1004, 97],
  [100, 7, 843, 971647, 17838, 34127, 2, 100, 98, 1003, 97],
  [101, 4, 306, 971538, 17729, 34015, 1, 101, 99, 1014, 98],
  [101, 4, 307, 971537, 17728, 34014, 0, 101, 99, 1013, 98],
  [101, 7, 306, 971540, 17731, 34017, 3, 101, 99, 1014, 98],
  [101, 7, 307, 971539, 17730, 34016, 2, 101, 99, 1013, 98],
  [102, 4, 704, 971533, 17724, 34010, 0, 102, 100, 1023, 99],
  [102, 4, 840, 971534, 17725, 34011, 1, 102, 100, 1024, 99],
  [102, 7, 704, 971535, 17726, 34012, 2, 102, 100, 1023, 99],
  [102, 7, 840, 971536, 17727, 34013, 3, 102, 100, 1024, 99],
  [103, 4, 207, 971408, 17599, 33876, 1, 103, 101, 1034, 100],
  [103, 4, 615, 971407, 17598, 33875, 0, 103, 101, 1033, 100],
  [103, 7, 207, 971410, 17601, 33878, 3, 103, 101, 1034, 100],
  [103, 7, 615, 971409, 17600, 33877, 2, 103, 101, 1033, 100],
  [104, 4, 123, 800001, 18186, 34486, 0, 104, 102, 1044, 101],
  [104, 4, 204, 800002, 18187, 34487, 1, 104, 102, 1043, 101],
  [104, 7, 123, 800003, 18188, 34488, 2, 104, 102, 1044, 101],
  [104, 7, 204, 800004, 18189, 34489, 3, 104, 102, 1043, 101],
  [105, 4, 704, 971942, 18133, 34429, 1, 105, 103, 1054, 102],
  [105, 4, 823, 971941, 18132, 34428, 0, 105, 103, 1053, 102],
  [105, 7, 704, 971944, 18135, 34433, 3, 105, 103, 1054, 102],
  [105, 7, 823, 971943, 18134, 34432, 2, 105, 103, 1053, 102],
  [108, 4, 743, 971783, 17974, 34264, 0, 108, 106, 1083, 104],
  [108, 4, 1040, 971784, 17975, 34265, 1, 108, 106, 1084, 104],
  [108, 7, 743, 971785, 17976, 34266, 2, 108, 106, 1083, 104],
  [108, 7, 1040, 971786, 17977, 34267, 3, 108, 106, 1084, 104],
  [109, 4, 707, 971840, 18031, 34321, 1, 109, 107, 1094, 105],
  [109, 4, 826, 971839, 18030, 34320, 0, 109, 107, 1093, 105],
  [109, 7, 707, 971842, 18033, 34323, 3, 109, 107, 1094, 105],
  [109, 7, 826, 971841, 18032, 34322, 2, 109, 107, 1093, 105],
  [110, 4, 205, 971380, 17571, 33848, 1, 111, 108, 1105, 106],
  [110, 4, 405, 971379, 17570, 33847, 0, 111, 108, 1104, 106],
  [110, 7, 205, 971382, 17573, 33850, 3, 111, 108, 1105, 106],
  [110, 7, 405, 971381, 17572, 33849, 2, 111, 108, 1104, 106],
  [111, 4, 727, 971384, 17575, 33852, 1, 112, 109, 1115, 107],
  [111, 4, 810, 971383, 17574, 33851, 0, 112, 109, 1114, 107],
  [111, 7, 727, 971386, 17577, 33854, 3, 112, 109, 1115, 107],
  [111, 7, 810, 971385, 17576, 33853, 2, 112, 109, 1114, 107],
  [112, 4, 240, 971807, 17998, 34288, 0, 113, 110, 1124, 108],
  [112, 4, 412, 971808, 17999, 34289, 1, 113, 110, 1125, 108],
  [112, 7, 240, 971809, 18000, 34290, 2, 113, 110, 1124, 108],
  [112, 7, 412, 971810, 18001, 34291, 3, 113, 110, 1125, 108],
  [113, 4, 741, 971677, 17868, 34157, 0, 114, 111, 1134, 109],
  [113, 4, 810, 971678, 17869, 34158, 1, 114, 111, 1135, 109],
  [113, 7, 741, 971679, 17870, 34159, 2, 114, 111, 1134, 109],
  [113, 7, 810, 971680, 17871, 34160, 3, 114, 111, 1135, 109],
  [114, 4, 846, 971681, 17872, 34161, 0, 115, 112, 1144, 110],
  [114, 4, 848, 971682, 17873, 34162, 1, 115, 112, 1145, 110],
  [114, 7, 846, 971683, 17874, 34163, 2, 115, 112, 1144, 110],
  [114, 7, 848, 971684, 17875, 34164, 3, 115, 112, 1145, 110],
  [115, 4, 306, 971506, 17697, 33981, 1, 116, 113, 1155, 111],
  [115, 4, 839, 971505, 17696, 33980, 0, 116, 113, 1154, 111],
  [115, 7, 306, 971508, 17699, 33983, 3, 116, 113, 1155, 111],
  [115, 7, 839, 971507, 17698, 33982, 2, 116, 113, 1154, 111],
  [119, 4, 707, 971912, 18103, 34397, 1, 120, 117, 1195, 114],
  [119, 4, 857, 971911, 18102, 34396, 0, 120, 117, 1194, 114],
  [119, 7, 707, 971914, 18105, 34399, 3, 120, 117, 1195, 114],
  [119, 7, 857, 971913, 18104, 34398, 2, 120, 117, 1194, 114],
  [120, 4, 731, 971562, 17753, 34039, 1, 121, 118, 1205, 115],
  [120, 4, 826, 971561, 17752, 34038, 0, 121, 118, 1204, 115],
  [120, 7, 731, 971564, 17755, 34041, 3, 121, 118, 1205, 115],
  [120, 7, 826, 971563, 17754, 34040, 2, 121, 118, 1204, 115],
  [121, 4, 604, 971566, 17757, 34043, 1, 122, 119, 1215, 116],
  [121, 4, 1104, 971565, 17756, 34042, 0, 122, 119, 1214, 116],
  [121, 7, 604, 971568, 17759, 34045, 3, 122, 119, 1215, 116],
  [121, 7, 1104, 971567, 17758, 34044, 2, 122, 119, 1214, 116],
  [122, 4, 104, 971705, 17896, 34185, 0, 123, 120, 1224, 117],
  [122, 4, 306, 971706, 17897, 34186, 1, 123, 120, 1225, 117],
  [122, 7, 104, 971707, 17898, 34187, 2, 123, 120, 1224, 117],
  [122, 7, 306, 971708, 17899, 34188, 3, 123, 120, 1225, 117],
  [124, 4, 248, 971967, 18158, 34458, 0, 125, 122, 1245, 119],
  [124, 4, 306, 971968, 18159, 34459, 1, 125, 122, 1244, 119],
  [124, 7, 248, 971969, 18160, 34460, 2, 125, 122, 1245, 119],
  [124, 7, 306, 971970, 18161, 34461, 3, 125, 122, 1244, 119],
  [126, 4, 1043, 971811, 18002, 34292, 0, 127, 124, 1264, 121],
  [126, 4, 1126, 971812, 18003, 34293, 1, 127, 124, 1265, 121],
  [126, 7, 1043, 971813, 18004, 34294, 2, 127, 124, 1264, 121],
  [126, 7, 1126, 971814, 18005, 34295, 3, 127, 124, 1265, 121],
];
const divergentFirst65ProofSha256 = "0991ad1a31e2d01810515ea53f89c4fd6e2ceecd1cc33ec05f90afee32dfc4cb";
const divergentFirst65OwnerSha256 = "7e59a8125bdbc826bb42ee0b7a7483594809e2f9e22b28c4359729c310c05221";

export const DIVERGENT_SECOND65_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-divergent-second65.v1.json";
const divergentSecond65Rows = [
  [127, 4, 117, 971435, 17626, 33905, 0, 128, 125, 1274, 122],
  [127, 4, 1210, 971436, 17627, 33906, 1, 128, 125, 1275, 122],
  [127, 7, 117, 971437, 17628, 33907, 2, 128, 125, 1274, 122],
  [127, 7, 1210, 971438, 17629, 33908, 3, 128, 125, 1275, 122],
  [129, 4, 704, 800178, 18363, 34668, 1, 130, 127, 1295, 123],
  [129, 4, 1058, 800177, 18362, 34667, 0, 130, 127, 1294, 123],
  [129, 7, 704, 800180, 18365, 34670, 3, 130, 127, 1295, 123],
  [129, 7, 1058, 800179, 18364, 34669, 2, 130, 127, 1294, 123],
  [130, 4, 131, 800173, 18358, 34663, 0, 131, 128, 1304, 124],
  [130, 4, 214, 800174, 18359, 34664, 1, 131, 128, 1305, 124],
  [130, 7, 131, 800175, 18360, 34665, 2, 131, 128, 1304, 124],
  [130, 7, 214, 800176, 18361, 34666, 3, 131, 128, 1305, 124],
  [132, 4, 118, 971467, 17658, 33939, 0, 133, 130, 1323, 126],
  [132, 4, 837, 971468, 17659, 33940, 1, 133, 130, 1324, 126],
  [132, 7, 118, 971469, 17660, 33941, 2, 133, 130, 1323, 126],
  [132, 7, 837, 971470, 17661, 33942, 3, 133, 130, 1324, 126],
  [133, 4, 207, 971463, 17654, 33935, 0, 134, 131, 1333, 127],
  [133, 4, 231, 971464, 17655, 33936, 1, 134, 131, 1334, 127],
  [133, 7, 207, 971465, 17656, 33937, 2, 134, 131, 1333, 127],
  [133, 7, 231, 971466, 17657, 33938, 3, 134, 131, 1334, 127],
  [135, 4, 234, 971593, 17784, 34070, 0, 136, 133, 1354, 129],
  [135, 4, 1035, 971594, 17785, 34071, 1, 136, 133, 1353, 129],
  [135, 7, 234, 971595, 17786, 34072, 2, 136, 133, 1354, 129],
  [135, 7, 1035, 971596, 17787, 34073, 3, 136, 133, 1353, 129],
  [137, 4, 206, 971735, 17926, 34216, 0, 138, 135, 1373, 131],
  [137, 4, 238, 971736, 17927, 34217, 1, 138, 135, 1374, 131],
  [137, 7, 206, 971737, 17928, 34218, 2, 138, 135, 1373, 131],
  [137, 7, 238, 971738, 17929, 34219, 3, 138, 135, 1374, 131],
  [138, 4, 1123, 971739, 17930, 34220, 0, 139, 136, 1383, 132],
  [138, 4, 1124, 971740, 17931, 34221, 1, 139, 136, 1384, 132],
  [138, 7, 1123, 971741, 17932, 34222, 2, 139, 136, 1383, 132],
  [138, 7, 1124, 971742, 17933, 34223, 3, 139, 136, 1384, 132],
  [139, 4, 122, 971744, 17935, 34225, 1, 140, 137, 1394, 133],
  [139, 4, 207, 971743, 17934, 34224, 0, 140, 137, 1393, 133],
  [139, 7, 122, 971746, 17937, 34227, 3, 140, 137, 1394, 133],
  [139, 7, 207, 971745, 17936, 34226, 2, 140, 137, 1393, 133],
  [140, 4, 246, 971865, 18056, 34346, 0, 141, 138, 1403, 134],
  [140, 4, 852, 971866, 18057, 34347, 1, 141, 138, 1404, 134],
  [140, 7, 246, 971867, 18058, 34348, 2, 141, 138, 1403, 134],
  [140, 7, 852, 971868, 18059, 34349, 3, 141, 138, 1404, 134],
  [141, 4, 856, 971870, 18061, 34351, 1, 142, 139, 1414, 135],
  [141, 4, 1129, 971869, 18060, 34350, 0, 142, 139, 1413, 135],
  [141, 7, 856, 971872, 18063, 34353, 3, 142, 139, 1414, 135],
  [141, 7, 1129, 971871, 18062, 34352, 2, 142, 139, 1413, 135],
  [142, 4, 618, 971873, 18064, 34354, 0, 143, 140, 1423, 136],
  [142, 4, 854, 971874, 18065, 34355, 1, 143, 140, 1424, 136],
  [142, 7, 618, 971875, 18066, 34356, 2, 143, 140, 1423, 136],
  [142, 7, 854, 971876, 18067, 34357, 3, 143, 140, 1424, 136],
  [144, 4, 126, 800033, 18218, 34522, 0, 145, 142, 1443, 138],
  [144, 7, 307, 800036, 18221, 34525, 3, 145, 142, 1444, 138],
  [145, 4, 207, 800038, 18223, 34527, 1, 146, 143, 1453, 139],
  [145, 4, 863, 800037, 18222, 34526, 0, 146, 143, 1454, 139],
  [145, 7, 207, 800040, 18225, 34529, 3, 146, 143, 1453, 139],
  [145, 7, 863, 800039, 18224, 34528, 2, 146, 143, 1454, 139],
  [146, 4, 256, 800245, 18430, 34737, 0, 147, 144, 1463, 140],
  [146, 4, 625, 800246, 18431, 34738, 1, 147, 144, 1464, 140],
  [146, 7, 256, 800247, 18432, 34739, 2, 147, 144, 1463, 140],
  [146, 7, 625, 800248, 18433, 34740, 3, 147, 144, 1464, 140],
  [147, 4, 628, 800249, 18434, 34741, 0, 148, 145, 1473, 141],
  [147, 4, 630, 800250, 18435, 34742, 1, 148, 145, 1474, 141],
  [147, 7, 628, 800251, 18436, 34743, 2, 148, 145, 1473, 141],
  [147, 7, 630, 800252, 18437, 34744, 3, 148, 145, 1474, 141],
  [148, 4, 375, 800254, 18439, 34746, 1, 149, 146, 1484, 142],
  [148, 4, 632, 800253, 18438, 34745, 0, 149, 146, 1483, 142],
  [148, 7, 375, 800256, 18441, 34748, 3, 149, 146, 1484, 142],
  [148, 7, 632, 800255, 18440, 34747, 2, 149, 146, 1483, 142],
  [99161, 4, 243, 971835, 18026, 34316, 0, 162, 159, 991613, 143],
  [99161, 4, 850, 971836, 18027, 34317, 1, 162, 159, 991614, 143],
  [99161, 7, 243, 971837, 18028, 34318, 2, 162, 159, 991613, 143],
  [99161, 7, 850, 971838, 18029, 34319, 3, 162, 159, 991614, 143],
  [99162, 4, 621, 971971, 18162, 34462, 0, 163, 160, 991625, 144],
  [99162, 4, 1105, 971972, 18163, 34463, 1, 163, 160, 991624, 144],
  [99162, 7, 621, 971973, 18164, 34464, 2, 163, 160, 991625, 144],
  [99162, 7, 1105, 971974, 18165, 34465, 3, 163, 160, 991624, 144],
  [99163, 4, 861, 800005, 18190, 34490, 0, 164, 161, 991634, 145],
  [99163, 4, 1048, 800006, 18191, 34491, 1, 164, 161, 991633, 145],
  [99163, 7, 861, 800007, 18192, 34492, 2, 164, 161, 991634, 145],
  [99163, 7, 1048, 800008, 18193, 34493, 3, 164, 161, 991633, 145],
  [99164, 4, 206, 800073, 18258, 34562, 0, 165, 162, 991644, 146],
  [99164, 4, 1131, 800074, 18259, 34563, 1, 165, 162, 991643, 146],
  [99164, 7, 206, 800075, 18260, 34564, 2, 165, 162, 991644, 146],
  [99164, 7, 1131, 800076, 18261, 34565, 3, 165, 162, 991643, 146],
  [99166, 4, 416, 800082, 18267, 34572, 1, 167, 164, 991663, 148],
  [99166, 4, 1051, 800081, 18266, 34571, 0, 167, 164, 991664, 148],
  [99166, 7, 416, 800084, 18269, 34574, 3, 167, 164, 991663, 148],
  [99166, 7, 1051, 800083, 18268, 34573, 2, 167, 164, 991664, 148],
  [99167, 4, 604, 800184, 18369, 34674, 1, 168, 165, 991674, 149],
  [99167, 4, 1134, 800183, 18368, 34673, 0, 168, 165, 991673, 149],
  [99167, 7, 604, 800186, 18371, 34676, 3, 168, 165, 991674, 149],
  [99167, 7, 1134, 800185, 18370, 34675, 2, 168, 165, 991673, 149],
  [99168, 4, 808, 800120, 18305, 34610, 1, 169, 166, 991685, 150],
  [99168, 4, 810, 800119, 18304, 34609, 0, 169, 166, 991684, 150],
  [99168, 7, 808, 800122, 18307, 34612, 3, 169, 166, 991685, 150],
  [99168, 7, 810, 800121, 18306, 34611, 2, 169, 166, 991684, 150],
  [99169, 4, 704, 800116, 18301, 34606, 1, 170, 167, 991695, 151],
  [99169, 4, 1053, 800115, 18300, 34605, 0, 170, 167, 991694, 151],
  [99169, 7, 704, 800118, 18303, 34608, 3, 170, 167, 991695, 151],
  [99169, 7, 1053, 800117, 18302, 34607, 2, 170, 167, 991694, 151],
  [99170, 4, 205, 800166, 18351, 34656, 1, 171, 168, 991703, 152],
  [99170, 4, 372, 800165, 18350, 34655, 0, 171, 168, 991704, 152],
  [99170, 7, 205, 800168, 18353, 34658, 3, 171, 168, 991703, 152],
  [99170, 7, 372, 800167, 18352, 34657, 2, 171, 168, 991704, 152],
  [99171, 4, 704, 800169, 18354, 34659, 0, 172, 169, 991713, 153],
  [99171, 4, 1055, 800170, 18355, 34660, 1, 172, 169, 991714, 153],
  [99171, 7, 704, 800171, 18356, 34661, 2, 172, 169, 991713, 153],
  [99171, 7, 1055, 800172, 18357, 34662, 3, 172, 169, 991714, 153],
  [99172, 4, 505, 800217, 18402, 34707, 0, 173, 170, 991723, 154],
  [99172, 4, 509, 800218, 18403, 34708, 1, 173, 170, 991724, 154],
  [99172, 7, 505, 800219, 18404, 34709, 2, 173, 170, 991723, 154],
  [99172, 7, 509, 800220, 18405, 34710, 3, 173, 170, 991724, 154],
  [99175, 4, 117, 800293, 18478, 34785, 0, 176, 173, 991753, 157],
  [99175, 4, 1213, 800294, 18479, 34786, 1, 176, 173, 991754, 157],
  [99175, 7, 117, 800295, 18480, 34787, 2, 176, 173, 991753, 157],
  [99175, 7, 1213, 800296, 18481, 34788, 3, 176, 173, 991754, 157],
  [99176, 4, 307, 800322, 18507, 34814, 1, 177, 174, 991764, 158],
  [99176, 4, 376, 800321, 18506, 34813, 0, 177, 174, 991763, 158],
  [99176, 7, 307, 800324, 18509, 34816, 3, 177, 174, 991764, 158],
  [99176, 7, 376, 800323, 18508, 34815, 2, 177, 174, 991763, 158],
  [99177, 4, 749, 800317, 18502, 34809, 0, 178, 175, 991773, 159],
  [99177, 4, 875, 800318, 18503, 34810, 1, 178, 175, 991774, 159],
  [99177, 7, 749, 800319, 18504, 34811, 2, 178, 175, 991773, 159],
  [99177, 7, 875, 800320, 18505, 34812, 3, 178, 175, 991774, 159],
  [99178, 4, 705, 800345, 18530, 34837, 0, 179, 176, 991783, 160],
  [99178, 4, 877, 800346, 18531, 34838, 1, 179, 176, 991784, 160],
  [99178, 7, 705, 800347, 18532, 34839, 2, 179, 176, 991783, 160],
  [99178, 7, 877, 800348, 18533, 34840, 3, 179, 176, 991784, 160],
  [99179, 4, 257, 800349, 18534, 34841, 0, 180, 177, 991793, 161],
  [99179, 4, 1136, 800350, 18535, 34842, 1, 180, 177, 991794, 161],
  [99179, 7, 257, 800351, 18536, 34843, 2, 180, 177, 991793, 161],
  [99179, 7, 1136, 800352, 18537, 34844, 3, 180, 177, 991794, 161],
  [99180, 4, 117, 800373, 18558, 34865, 0, 181, 178, 991803, 162],
  [99180, 4, 405, 800374, 18559, 34866, 1, 181, 178, 991804, 162],
  [99180, 7, 117, 800375, 18560, 34867, 2, 181, 178, 991803, 162],
  [99180, 7, 405, 800376, 18561, 34868, 3, 181, 178, 991804, 162],
  [99181, 4, 634, 800378, 18563, 34870, 1, 182, 179, 991814, 163],
  [99181, 4, 1105, 800377, 18562, 34869, 0, 182, 179, 991813, 163],
  [99181, 7, 634, 800380, 18565, 34872, 3, 182, 179, 991814, 163],
  [99181, 7, 1105, 800379, 18564, 34871, 2, 182, 179, 991813, 163],
  [99182, 4, 104, 800408, 18593, 34900, 1, 183, 180, 991825, 164],
  [99182, 4, 206, 800407, 18592, 34899, 0, 183, 180, 991824, 164],
  [99182, 7, 104, 800410, 18595, 34902, 3, 183, 180, 991825, 164],
  [99182, 7, 206, 800409, 18594, 34901, 2, 183, 180, 991824, 164],
  [99183, 4, 503, 800403, 18588, 34895, 0, 184, 181, 991834, 165],
  [99183, 4, 1138, 800404, 18589, 34896, 1, 184, 181, 991835, 165],
  [99183, 7, 503, 800405, 18590, 34897, 2, 184, 181, 991834, 165],
  [99183, 7, 1138, 800406, 18591, 34898, 3, 184, 181, 991835, 165],
  [99184, 4, 259, 800436, 18621, 34930, 1, 185, 182, 991844, 166],
  [99184, 4, 881, 800435, 18620, 34929, 0, 185, 182, 991843, 166],
  [99184, 7, 259, 800438, 18623, 34932, 3, 185, 182, 991844, 166],
  [99184, 7, 881, 800437, 18622, 34931, 2, 185, 182, 991843, 166],
  [99187, 4, 704, 800466, 18651, 34962, 1, 188, 185, 991874, 169],
  [99187, 4, 754, 800465, 18650, 34961, 0, 188, 185, 991873, 169],
  [99187, 7, 704, 800468, 18653, 34964, 3, 188, 185, 991874, 169],
  [99187, 7, 754, 800467, 18652, 34963, 2, 188, 185, 991873, 169],
  [99188, 4, 704, 800493, 18678, 34989, 0, 189, 186, 991883, 170],
  [99188, 4, 1062, 800494, 18679, 34990, 1, 189, 186, 991884, 170],
  [99188, 7, 704, 800495, 18680, 34991, 2, 189, 186, 991883, 170],
  [99188, 7, 1062, 800496, 18681, 34992, 3, 189, 186, 991884, 170],
  [99189, 4, 634, 800490, 18675, 34986, 1, 190, 187, 991894, 171],
  [99189, 4, 1140, 800489, 18674, 34985, 0, 190, 187, 991893, 171],
  [99189, 7, 634, 800492, 18677, 34988, 3, 190, 187, 991894, 171],
  [99189, 7, 1140, 800491, 18676, 34987, 2, 190, 187, 991893, 171],
  [99190, 4, 117, 800517, 18702, 35013, 0, 191, 188, 991904, 172],
  [99190, 4, 883, 800518, 18703, 35014, 1, 191, 188, 991905, 172],
  [99190, 7, 117, 800519, 18704, 35015, 2, 191, 188, 991904, 172],
  [99190, 7, 883, 800520, 18705, 35016, 3, 191, 188, 991905, 172],
  [99191, 4, 707, 800522, 18707, 35018, 1, 192, 189, 991915, 173],
  [99191, 4, 810, 800521, 18706, 35017, 0, 192, 189, 991914, 173],
  [99191, 7, 707, 800524, 18709, 35020, 3, 192, 189, 991915, 173],
  [99191, 7, 810, 800523, 18708, 35019, 2, 192, 189, 991914, 173],
  [99192, 4, 265, 800545, 18730, 35041, 0, 193, 190, 991923, 174],
  [99192, 4, 417, 800546, 18731, 35042, 1, 193, 190, 991924, 174],
  [99192, 7, 265, 800547, 18732, 35043, 2, 193, 190, 991923, 174],
  [99192, 7, 417, 800548, 18733, 35044, 3, 193, 190, 991924, 174],
  [99193, 4, 637, 800549, 18734, 35045, 0, 194, 191, 991934, 175],
  [99193, 4, 638, 800550, 18735, 35046, 1, 194, 191, 991935, 175],
  [99193, 7, 637, 800551, 18736, 35047, 2, 194, 191, 991934, 175],
  [99193, 7, 638, 800552, 18737, 35048, 3, 194, 191, 991935, 175],
  [99194, 4, 207, 800577, 18762, 35073, 0, 195, 192, 991943, 176],
  [99194, 4, 270, 800578, 18763, 35074, 1, 195, 192, 991944, 176],
  [99194, 7, 207, 800579, 18764, 35075, 2, 195, 192, 991943, 176],
  [99194, 7, 270, 800580, 18765, 35076, 3, 195, 192, 991944, 176],
  [99195, 4, 267, 800573, 18758, 35069, 0, 196, 193, 991953, 177],
  [99195, 4, 1064, 800574, 18759, 35070, 1, 196, 193, 991954, 177],
  [99195, 7, 267, 800575, 18760, 35071, 2, 196, 193, 991953, 177],
  [99195, 7, 1064, 800576, 18761, 35072, 3, 196, 193, 991954, 177],
  [99196, 4, 756, 800582, 18767, 35078, 1, 197, 194, 991964, 178],
  [99196, 4, 810, 800581, 18766, 35077, 0, 197, 194, 991963, 178],
  [99196, 7, 756, 800584, 18769, 35080, 3, 197, 194, 991964, 178],
  [99196, 7, 810, 800583, 18768, 35079, 2, 197, 194, 991963, 178],
  [99198, 4, 380, 800631, 18816, 35128, 0, 199, 196, 991983, 180],
  [99198, 4, 382, 800632, 18817, 35129, 1, 199, 196, 991984, 180],
  [99198, 7, 380, 800633, 18818, 35130, 2, 199, 196, 991983, 180],
  [99198, 7, 382, 800634, 18819, 35131, 3, 199, 196, 991984, 180],
  [99200, 4, 641, 800663, 18848, 35161, 0, 201, 198, 992003, 182],
  [99200, 4, 643, 800664, 18849, 35162, 1, 201, 198, 992004, 182],
  [99200, 7, 641, 800665, 18850, 35163, 2, 201, 198, 992003, 182],
  [99200, 7, 643, 800666, 18851, 35164, 3, 201, 198, 992004, 182],
  [99201, 4, 206, 800659, 18844, 35157, 0, 202, 199, 992014, 183],
  [99201, 4, 273, 800660, 18845, 35158, 1, 202, 199, 992013, 183],
  [99201, 7, 206, 800661, 18846, 35159, 2, 202, 199, 992014, 183],
  [99201, 7, 273, 800662, 18847, 35160, 3, 202, 199, 992013, 183],
  [99202, 4, 134, 800667, 18852, 35165, 0, 203, 200, 992023, 184],
  [99202, 4, 419, 800668, 18853, 35166, 1, 203, 200, 992024, 184],
  [99202, 7, 134, 800669, 18854, 35167, 2, 203, 200, 992023, 184],
  [99202, 7, 419, 800670, 18855, 35168, 3, 203, 200, 992024, 184],
  [99204, 4, 1142, 800705, 18890, 35205, 0, 205, 202, 992043, 186],
  [99204, 4, 1144, 800706, 18891, 35206, 1, 205, 202, 992044, 186],
  [99204, 7, 1142, 800707, 18892, 35207, 2, 205, 202, 992043, 186],
  [99204, 7, 1144, 800708, 18893, 35208, 3, 205, 202, 992044, 186],
  [99205, 4, 766, 800729, 18914, 35229, 0, 206, 203, 992053, 187],
  [99205, 4, 885, 800730, 18915, 35230, 1, 206, 203, 992054, 187],
  [99205, 7, 766, 800731, 18916, 35231, 2, 206, 203, 992053, 187],
  [99205, 7, 885, 800732, 18917, 35232, 3, 206, 203, 992054, 187],
  [99206, 4, 385, 800733, 18918, 35233, 0, 207, 204, 992063, 188],
  [99206, 4, 887, 800734, 18919, 35234, 1, 207, 204, 992064, 188],
  [99206, 7, 385, 800735, 18920, 35235, 2, 207, 204, 992063, 188],
  [99206, 7, 887, 800736, 18921, 35236, 3, 207, 204, 992064, 188],
  [99207, 4, 707, 800758, 18943, 35258, 1, 208, 205, 992074, 189],
  [99207, 4, 890, 800757, 18942, 35257, 0, 208, 205, 992073, 189],
  [99207, 7, 707, 800760, 18945, 35260, 3, 208, 205, 992074, 189],
  [99207, 7, 890, 800759, 18944, 35259, 2, 208, 205, 992073, 189],
  [99209, 4, 275, 800785, 18970, 35286, 0, 210, 207, 992094, 191],
  [99209, 4, 767, 800786, 18971, 35287, 1, 210, 207, 992093, 191],
  [99209, 7, 275, 800787, 18972, 35288, 2, 210, 207, 992094, 191],
  [99209, 7, 767, 800788, 18973, 35289, 3, 210, 207, 992093, 191],
  [99210, 4, 277, 800789, 18974, 35290, 0, 211, 208, 992104, 192],
  [99210, 4, 768, 800790, 18975, 35291, 1, 211, 208, 992103, 192],
  [99210, 7, 277, 800791, 18976, 35292, 2, 211, 208, 992104, 192],
  [99210, 7, 768, 800792, 18977, 35293, 3, 211, 208, 992103, 192],
  [99211, 4, 206, 800793, 18978, 35294, 0, 212, 209, 992114, 193],
  [99211, 4, 280, 800794, 18979, 35295, 1, 212, 209, 992113, 193],
  [99211, 7, 206, 800795, 18980, 35296, 2, 212, 209, 992114, 193],
  [99211, 7, 280, 800796, 18981, 35297, 3, 212, 209, 992113, 193],
  [99212, 4, 421, 800830, 19015, 35331, 1, 213, 210, 992124, 194],
  [99212, 4, 1069, 800829, 19014, 35330, 0, 213, 210, 992123, 194],
  [99212, 7, 421, 800832, 19017, 35333, 3, 213, 210, 992124, 194],
  [99212, 7, 1069, 800831, 19016, 35332, 2, 213, 210, 992123, 194],
  [99214, 4, 604, 800857, 19042, 35359, 0, 215, 212, 992143, 196],
  [99214, 4, 645, 800858, 19043, 35360, 1, 215, 212, 992144, 196],
  [99214, 7, 604, 800859, 19044, 35361, 2, 215, 212, 992143, 196],
  [99214, 7, 645, 800860, 19045, 35362, 3, 215, 212, 992144, 196],
  [99215, 4, 307, 800861, 19046, 35363, 0, 216, 213, 992153, 197],
  [99215, 4, 387, 800862, 19047, 35364, 1, 216, 213, 992154, 197],
  [99215, 7, 307, 800863, 19048, 35365, 2, 216, 213, 992153, 197],
  [99215, 7, 387, 800864, 19049, 35366, 3, 216, 213, 992154, 197],
  [99216, 4, 283, 800887, 19072, 35389, 0, 217, 214, 992163, 198],
  [99216, 4, 423, 800888, 19073, 35390, 1, 217, 214, 992164, 198],
  [99216, 7, 283, 800889, 19074, 35391, 2, 217, 214, 992163, 198],
  [99216, 7, 423, 800890, 19075, 35392, 3, 217, 214, 992164, 198],
  [99217, 4, 137, 800892, 19077, 35394, 1, 218, 215, 992174, 199],
  [99217, 4, 215, 800891, 19076, 35393, 0, 218, 215, 992173, 199],
  [99217, 7, 137, 800894, 19079, 35396, 3, 218, 215, 992174, 199],
  [99217, 7, 215, 800893, 19078, 35395, 2, 218, 215, 992173, 199],
  [99218, 4, 285, 800916, 19101, 35418, 1, 219, 216, 992184, 200],
  [99218, 4, 1217, 800915, 19100, 35417, 0, 219, 216, 992183, 200],
  [99218, 7, 285, 800918, 19103, 35420, 3, 219, 216, 992184, 200],
  [99218, 7, 1217, 800917, 19102, 35419, 2, 219, 216, 992183, 200],
];
const divergentSecond65ProofSha256 = "a4307d2d66dd8d19d0cc3362cd4fc70a95f58128d48e1db9223a2f65adb51a58";
const divergentSecond65OwnerSha256 = "5b8df115deef667ebae068c4770a90e229c50aa55fb8227a383e8c2b3ca7b6f2";

export const DIVERGENT_FINAL61_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-divergent-final61.v1.json";
const divergentFinal61Rows = [
  [99219, 4, 704, 800919, 19104, 35421, 0, 220, 217, 992193, 201],
  [99219, 4, 810, 800920, 19105, 35422, 1, 220, 217, 992194, 201],
  [99219, 7, 704, 800921, 19106, 35423, 2, 220, 217, 992193, 201],
  [99219, 7, 810, 800922, 19107, 35424, 3, 220, 217, 992194, 201],
  [99220, 4, 704, 800943, 19128, 35445, 0, 221, 218, 992203, 202],
  [99220, 4, 771, 800944, 19129, 35446, 1, 221, 218, 992204, 202],
  [99220, 7, 704, 800945, 19130, 35447, 2, 221, 218, 992203, 202],
  [99220, 7, 771, 800946, 19131, 35448, 3, 221, 218, 992204, 202],
  [99221, 4, 287, 800948, 19133, 35450, 1, 222, 219, 992214, 203],
  [99221, 4, 1072, 800947, 19132, 35449, 0, 222, 219, 992213, 203],
  [99221, 7, 287, 800950, 19135, 35452, 3, 222, 219, 992214, 203],
  [99221, 7, 1072, 800949, 19134, 35451, 2, 222, 219, 992213, 203],
  [99222, 4, 1075, 800971, 19156, 35473, 0, 223, 220, 992222, 204],
  [99222, 7, 1075, 800972, 19157, 35474, 1, 223, 220, 992222, 204],
  [99223, 4, 290, 800973, 19158, 35475, 0, 224, 221, 992232, 205],
  [99223, 7, 290, 800974, 19159, 35476, 1, 224, 221, 992232, 205],
  [99224, 4, 293, 800975, 19160, 35477, 0, 225, 222, 992242, 206],
  [99224, 7, 293, 800976, 19161, 35478, 1, 225, 222, 992242, 206],
  [99225, 4, 389, 801007, 19192, 35509, 0, 226, 223, 992253, 207],
  [99225, 4, 425, 801008, 19193, 35510, 1, 226, 223, 992254, 207],
  [99225, 7, 389, 801009, 19194, 35511, 2, 226, 223, 992253, 207],
  [99225, 7, 425, 801010, 19195, 35512, 3, 226, 223, 992254, 207],
  [99226, 4, 296, 801023, 19208, 35525, 0, 227, 224, 992263, 208],
  [99226, 4, 428, 801024, 19209, 35526, 1, 227, 224, 992264, 208],
  [99226, 7, 296, 801025, 19210, 35527, 2, 227, 224, 992263, 208],
  [99226, 7, 428, 801026, 19211, 35528, 3, 227, 224, 992264, 208],
  [99227, 4, 214, 801028, 19213, 35530, 1, 228, 225, 992274, 209],
  [99227, 4, 431, 801027, 19212, 35529, 0, 228, 225, 992273, 209],
  [99227, 7, 214, 801030, 19215, 35532, 3, 228, 225, 992274, 209],
  [99227, 7, 431, 801029, 19214, 35531, 2, 228, 225, 992273, 209],
  [99228, 4, 894, 801052, 19237, 35554, 1, 229, 226, 992284, 210],
  [99228, 4, 1078, 801051, 19236, 35553, 0, 229, 226, 992283, 210],
  [99228, 7, 894, 801054, 19239, 35556, 3, 229, 226, 992284, 210],
  [99228, 7, 1078, 801053, 19238, 35555, 2, 229, 226, 992283, 210],
  [99230, 4, 204, 801079, 19264, 35582, 0, 232, 228, 992303, 212],
  [99230, 4, 1146, 801080, 19265, 35583, 1, 232, 228, 992304, 212],
  [99230, 7, 204, 801081, 19266, 35584, 2, 232, 228, 992303, 212],
  [99230, 7, 1146, 801082, 19267, 35585, 3, 232, 228, 992304, 212],
  [99232, 4, 781, 801108, 19293, 35612, 1, 234, 230, 992324, 214],
  [99232, 4, 20801, 801107, 19292, 35611, 0, 234, 230, 992323, 214],
  [99232, 7, 781, 801110, 19295, 35614, 3, 234, 230, 992324, 214],
  [99232, 7, 20801, 801109, 19294, 35613, 2, 234, 230, 992323, 214],
  [99233, 4, 204, 801121, 19306, 35625, 0, 235, 231, 992333, 215],
  [99233, 4, 304, 801122, 19307, 35626, 1, 235, 231, 992334, 215],
  [99233, 7, 204, 801123, 19308, 35627, 2, 235, 231, 992333, 215],
  [99233, 7, 304, 801124, 19309, 35628, 3, 235, 231, 992334, 215],
  [99234, 4, 105, 801135, 19320, 35639, 0, 236, 232, 992343, 216],
  [99234, 4, 1148, 801136, 19321, 35640, 1, 236, 232, 992344, 216],
  [99234, 7, 105, 801137, 19322, 35641, 2, 236, 232, 992343, 216],
  [99234, 7, 1148, 801138, 19323, 35642, 3, 236, 232, 992344, 216],
  [99235, 4, 20204, 801150, 19335, 35654, 1, 237, 233, 992353, 217],
  [99235, 4, 20205, 801149, 19334, 35653, 0, 237, 233, 992354, 217],
  [99235, 7, 20204, 801152, 19337, 35656, 3, 237, 233, 992353, 217],
  [99235, 7, 20205, 801151, 19336, 35655, 2, 237, 233, 992354, 217],
  [99236, 4, 1152, 801164, 19349, 35668, 1, 238, 234, 992363, 218],
  [99236, 4, 1153, 801163, 19348, 35667, 0, 238, 234, 992364, 218],
  [99236, 7, 1152, 801166, 19351, 35670, 3, 238, 234, 992363, 218],
  [99236, 7, 1153, 801165, 19350, 35669, 2, 238, 234, 992364, 218],
  [99237, 4, 783, 801178, 19363, 35682, 1, 239, 235, 992374, 219],
  [99237, 4, 20804, 801177, 19362, 35681, 0, 239, 235, 992373, 219],
  [99237, 7, 783, 801180, 19365, 35684, 3, 239, 235, 992374, 219],
  [99237, 7, 20804, 801179, 19364, 35683, 2, 239, 235, 992373, 219],
  [99238, 4, 810, 801191, 19376, 35695, 0, 240, 236, 992383, 220],
  [99238, 4, 20806, 801192, 19377, 35696, 1, 240, 236, 992384, 220],
  [99238, 7, 810, 801193, 19378, 35697, 2, 240, 236, 992383, 220],
  [99238, 7, 20806, 801194, 19379, 35698, 3, 240, 236, 992384, 220],
  [99239, 4, 704, 801205, 19390, 35709, 0, 241, 237, 992393, 221],
  [99239, 4, 20808, 801206, 19391, 35710, 1, 241, 237, 992394, 221],
  [99239, 7, 704, 801207, 19392, 35711, 2, 241, 237, 992393, 221],
  [99239, 7, 20808, 801208, 19393, 35712, 3, 241, 237, 992394, 221],
  [99240, 4, 786, 801219, 19404, 35723, 0, 242, 238, 992403, 222],
  [99240, 4, 20810, 801220, 19405, 35724, 1, 242, 238, 992404, 222],
  [99240, 7, 786, 801221, 19406, 35725, 2, 242, 238, 992403, 222],
  [99240, 7, 20810, 801222, 19407, 35726, 3, 242, 238, 992404, 222],
  [99242, 4, 433, 801248, 19433, 35756, 1, 244, 240, 992424, 224],
  [99242, 4, 1081, 801247, 19432, 35755, 0, 244, 240, 992423, 224],
  [99242, 7, 433, 801250, 19435, 35758, 3, 244, 240, 992424, 224],
  [99242, 7, 1081, 801249, 19434, 35757, 2, 244, 240, 992423, 224],
  [99243, 4, 648, 801261, 19446, 35769, 0, 245, 241, 992433, 225],
  [99243, 4, 1155, 801262, 19447, 35770, 1, 245, 241, 992434, 225],
  [99243, 7, 648, 801263, 19448, 35771, 2, 245, 241, 992433, 225],
  [99243, 7, 1155, 801264, 19449, 35772, 3, 245, 241, 992434, 225],
  [99245, 4, 20211, 801291, 19476, 35801, 0, 247, 243, 992452, 227],
  [99245, 7, 20211, 801292, 19477, 35802, 1, 247, 243, 992452, 227],
  [99246, 4, 436, 801303, 19488, 35813, 0, 248, 244, 992462, 228],
  [99246, 7, 436, 801304, 19489, 35814, 1, 248, 244, 992462, 228],
  [99247, 4, 1158, 801315, 19500, 35825, 0, 249, 245, 992472, 229],
  [99247, 7, 1158, 801316, 19501, 35826, 1, 249, 245, 992472, 229],
  [99248, 4, 791, 801328, 19513, 35838, 1, 250, 246, 992484, 230],
  [99248, 4, 1086, 801327, 19512, 35837, 0, 250, 246, 992483, 230],
  [99248, 7, 791, 801330, 19515, 35840, 3, 250, 246, 992484, 230],
  [99248, 7, 1086, 801329, 19514, 35839, 2, 250, 246, 992483, 230],
  [99249, 4, 1161, 801343, 19528, 35853, 0, 252, 247, 992493, 231],
  [99249, 4, 20813, 801344, 19529, 35854, 1, 252, 247, 992494, 231],
  [99249, 7, 1161, 801345, 19530, 35855, 2, 252, 247, 992493, 231],
  [99249, 7, 20813, 801346, 19531, 35856, 3, 252, 247, 992494, 231],
  [99250, 4, 1088, 801358, 19543, 35868, 1, 253, 248, 992504, 232],
  [99250, 4, 20214, 801357, 19542, 35867, 0, 253, 248, 992503, 232],
  [99250, 7, 1088, 801360, 19545, 35870, 3, 253, 248, 992504, 232],
  [99250, 7, 20214, 801359, 19544, 35869, 2, 253, 248, 992503, 232],
  [99251, 4, 1091, 801371, 19556, 35881, 0, 254, 249, 992513, 233],
  [99251, 4, 1163, 801372, 19557, 35882, 1, 254, 249, 992514, 233],
  [99251, 7, 1091, 801373, 19558, 35883, 2, 254, 249, 992513, 233],
  [99251, 7, 1163, 801374, 19559, 35884, 3, 254, 249, 992514, 233],
  [99252, 4, 140, 801386, 19571, 35896, 1, 255, 250, 992524, 234],
  [99252, 4, 20217, 801385, 19570, 35895, 0, 255, 250, 992523, 234],
  [99252, 7, 140, 801388, 19573, 35898, 3, 255, 250, 992524, 234],
  [99252, 7, 20217, 801387, 19572, 35897, 2, 255, 250, 992523, 234],
  [99253, 4, 214, 801399, 19584, 35909, 0, 256, 251, 992533, 235],
  [99253, 4, 1093, 801400, 19585, 35910, 1, 256, 251, 992534, 235],
  [99253, 7, 214, 801401, 19586, 35911, 2, 256, 251, 992533, 235],
  [99253, 7, 1093, 801402, 19587, 35912, 3, 256, 251, 992534, 235],
  [99255, 4, 442, 801430, 19615, 35941, 1, 258, 253, 992554, 237],
  [99255, 4, 1096, 801429, 19614, 35940, 0, 258, 253, 992553, 237],
  [99255, 7, 442, 801432, 19617, 35943, 3, 258, 253, 992554, 237],
  [99255, 7, 1096, 801431, 19616, 35942, 2, 258, 253, 992553, 237],
  [99256, 4, 20222, 801443, 19628, 35954, 0, 259, 254, 992562, 238],
  [99256, 7, 20222, 801444, 19629, 35955, 1, 259, 254, 992562, 238],
  [99257, 4, 794, 801455, 19640, 35966, 0, 260, 255, 992572, 239],
  [99257, 7, 794, 801456, 19641, 35967, 1, 260, 255, 992572, 239],
  [99258, 4, 1219, 801467, 19652, 35978, 0, 261, 256, 992582, 240],
  [99258, 7, 1219, 801468, 19653, 35979, 1, 261, 256, 992582, 240],
  [99259, 4, 392, 801480, 19665, 35991, 1, 262, 257, 992594, 241],
  [99259, 4, 20225, 801479, 19664, 35990, 0, 262, 257, 992593, 241],
  [99259, 7, 392, 801482, 19667, 35993, 3, 262, 257, 992594, 241],
  [99259, 7, 20225, 801481, 19666, 35992, 2, 262, 257, 992593, 241],
  [99260, 4, 394, 801494, 19679, 36005, 1, 263, 258, 992604, 242],
  [99260, 4, 1167, 801493, 19678, 36004, 0, 263, 258, 992603, 242],
  [99260, 7, 394, 801496, 19681, 36007, 3, 263, 258, 992604, 242],
  [99260, 7, 1167, 801495, 19680, 36006, 2, 263, 258, 992603, 242],
  [99261, 4, 797, 801509, 19694, 36020, 0, 264, 259, 992613, 243],
  [99261, 4, 1099, 801510, 19695, 36021, 1, 264, 259, 992614, 243],
  [99261, 7, 797, 801511, 19696, 36022, 2, 264, 259, 992613, 243],
  [99261, 7, 1099, 801512, 19697, 36023, 3, 264, 259, 992614, 243],
  [99262, 4, 143, 801523, 19708, 36034, 0, 265, 260, 992623, 244],
  [99262, 4, 396, 801524, 19709, 36035, 1, 265, 260, 992624, 244],
  [99262, 7, 143, 801525, 19710, 36036, 2, 265, 260, 992623, 244],
  [99262, 7, 396, 801526, 19711, 36037, 3, 265, 260, 992624, 244],
  [99263, 4, 398, 801538, 19723, 36049, 1, 266, 261, 992634, 245],
  [99263, 4, 20228, 801537, 19722, 36048, 0, 266, 261, 992633, 245],
  [99263, 7, 398, 801540, 19725, 36051, 3, 266, 261, 992634, 245],
  [99263, 7, 20228, 801539, 19724, 36050, 2, 266, 261, 992633, 245],
  [99265, 4, 20817, 801565, 19750, 36077, 0, 268, 263, 992653, 247],
  [99265, 4, 201005, 801566, 19751, 36078, 1, 268, 263, 992654, 247],
  [99265, 7, 20817, 801567, 19752, 36079, 2, 268, 263, 992653, 247],
  [99265, 7, 201005, 801568, 19753, 36080, 3, 268, 263, 992654, 247],
  [99266, 4, 20819, 801580, 19765, 36092, 1, 269, 264, 992664, 248],
  [99266, 4, 201008, 801579, 19764, 36091, 0, 269, 264, 992663, 248],
  [99266, 7, 20819, 801582, 19767, 36094, 3, 269, 264, 992664, 248],
  [99266, 7, 201008, 801581, 19766, 36093, 2, 269, 264, 992663, 248],
  [99267, 4, 20703, 801595, 19780, 36107, 0, 270, 265, 992672, 249],
  [99267, 7, 20703, 801596, 19781, 36108, 1, 270, 265, 992672, 249],
  [99268, 4, 1170, 801607, 19792, 36119, 0, 271, 266, 992682, 250],
  [99268, 7, 1170, 801608, 19793, 36120, 1, 271, 266, 992682, 250],
  [99269, 4, 651, 801619, 19804, 36131, 0, 272, 267, 992692, 251],
  [99269, 7, 651, 801620, 19805, 36132, 1, 272, 267, 992692, 251],
  [99270, 4, 1172, 801632, 19817, 36144, 1, 273, 268, 992704, 252],
  [99270, 4, 20232, 801631, 19816, 36143, 0, 273, 268, 992703, 252],
  [99270, 7, 1172, 801634, 19819, 36146, 3, 273, 268, 992704, 252],
  [99270, 7, 20232, 801633, 19818, 36145, 2, 273, 268, 992703, 252],
  [99272, 4, 1174, 801662, 19847, 36175, 1, 275, 270, 992724, 254],
  [99272, 4, 20235, 801661, 19846, 36174, 0, 275, 270, 992723, 254],
  [99272, 7, 1174, 801664, 19849, 36177, 3, 275, 270, 992724, 254],
  [99272, 7, 20235, 801663, 19848, 36176, 2, 275, 270, 992723, 254],
  [99273, 4, 20238, 801675, 19860, 36188, 0, 276, 271, 992733, 255],
  [99273, 4, 20304, 801676, 19861, 36189, 1, 276, 271, 992734, 255],
  [99273, 7, 20238, 801677, 19862, 36190, 2, 276, 271, 992733, 255],
  [99273, 7, 20304, 801678, 19863, 36191, 3, 276, 271, 992734, 255],
  [99274, 4, 20709, 801690, 19875, 36203, 1, 277, 272, 992744, 256],
  [99274, 4, 20824, 801689, 19874, 36202, 0, 277, 272, 992743, 256],
  [99274, 7, 20709, 801692, 19877, 36205, 3, 277, 272, 992744, 256],
  [99274, 7, 20824, 801691, 19876, 36204, 2, 277, 272, 992743, 256],
  [99275, 4, 20306, 801704, 19889, 36217, 1, 278, 273, 992754, 257],
  [99275, 4, 201011, 801703, 19888, 36216, 0, 278, 273, 992753, 257],
  [99275, 7, 20306, 801706, 19891, 36219, 3, 278, 273, 992754, 257],
  [99275, 7, 201011, 801705, 19890, 36218, 2, 278, 273, 992753, 257],
  [99276, 4, 1177, 801717, 19902, 36230, 0, 279, 274, 992762, 258],
  [99276, 7, 1177, 801718, 19903, 36231, 1, 279, 274, 992762, 258],
  [99277, 4, 445, 801729, 19914, 36242, 0, 280, 275, 992772, 259],
  [99277, 7, 445, 801730, 19915, 36243, 1, 280, 275, 992772, 259],
  [99278, 4, 201014, 801741, 19926, 36254, 0, 281, 276, 992782, 260],
  [99278, 7, 201014, 801742, 19927, 36255, 1, 281, 276, 992782, 260],
  [99279, 4, 20242, 801753, 19938, 36266, 0, 282, 277, 992793, 261],
  [99279, 4, 201016, 801754, 19939, 36267, 1, 282, 277, 992794, 261],
  [99279, 7, 20242, 801755, 19940, 36268, 2, 282, 277, 992793, 261],
  [99279, 7, 201016, 801756, 19941, 36269, 3, 282, 277, 992794, 261],
  [99280, 4, 20712, 801767, 19952, 36280, 0, 283, 278, 992803, 262],
  [99280, 4, 201018, 801768, 19953, 36281, 1, 283, 278, 992804, 262],
  [99280, 7, 20712, 801769, 19954, 36282, 2, 283, 278, 992803, 262],
  [99280, 7, 201018, 801770, 19955, 36283, 3, 283, 278, 992804, 262],
  [99282, 4, 145, 801798, 19983, 36313, 1, 285, 280, 992824, 264],
  [99282, 4, 450, 801797, 19982, 36312, 0, 285, 280, 992823, 264],
  [99282, 7, 145, 801800, 19985, 36315, 3, 285, 280, 992824, 264],
  [99282, 7, 450, 801799, 19984, 36314, 2, 285, 280, 992823, 264],
  [99283, 4, 20714, 801811, 19996, 36326, 0, 286, 281, 992834, 265],
  [99283, 4, 20827, 801812, 19997, 36327, 1, 286, 281, 992833, 265],
  [99283, 7, 20714, 801813, 19998, 36328, 2, 286, 281, 992834, 265],
  [99283, 7, 20827, 801814, 19999, 36329, 3, 286, 281, 992833, 265],
  [99284, 4, 20246, 801825, 20010, 36340, 0, 287, 282, 992842, 266],
  [99284, 7, 20246, 801826, 20011, 36341, 1, 287, 282, 992842, 266],
  [99285, 4, 20830, 801837, 20022, 36352, 0, 288, 283, 992852, 267],
  [99285, 7, 20830, 801838, 20023, 36353, 1, 288, 283, 992852, 267],
  [99286, 4, 452, 801849, 20034, 36364, 0, 289, 284, 992862, 268],
  [99286, 7, 452, 801850, 20035, 36365, 1, 289, 284, 992862, 268],
  [99287, 4, 20717, 801863, 20048, 36378, 0, 290, 285, 992873, 269],
  [99287, 4, 201020, 801864, 20049, 36379, 1, 290, 285, 992874, 269],
  [99287, 7, 20717, 801865, 20050, 36380, 2, 290, 285, 992873, 269],
  [99287, 7, 201020, 801866, 20051, 36381, 3, 290, 285, 992874, 269],
];
const divergentFinal61ProofSha256 = "7852b0e4afcc7bef244870ea6b9ab75ddf1906208cb154066aebe9fcc9163e47";
const divergentFinal61OwnerSha256 = "5eac6025c1e9e3555a6fc714165f517df8de3d9b5048a0511a24f5e47cc78392";

export const MIXED_ROW_PILOT5_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-mixed-row-pilot5.v1.json";
const mixedRowPilot5Rows = [
  [52, 4, 405, 70230, 16421, 32659, 1, 52, 50, 525, 51],
  [52, 7, 405, 70232, 16423, 32663, 3, 52, 50, 525, 51],
  [53, 4, 207, 70519, 16710, 32956, 0, 53, 51, 534, 52],
  [53, 7, 207, 70521, 16712, 32961, 3, 53, 51, 534, 52],
  [53, 7, 304, 70522, 16713, 32962, 4, 53, 51, 535, 52],
  [62, 4, 204, 971192, 17383, 33655, 1, 62, 60, 624, 61],
  [62, 7, 204, 971194, 17385, 33659, 3, 62, 60, 624, 61],
  [67, 4, 604, 971086, 17277, 33546, 1, 67, 65, 674, 66],
  [67, 4, 1105, 971085, 17276, 33545, 0, 67, 65, 675, 66],
  [67, 7, 604, 971088, 17279, 33549, 4, 67, 65, 674, 66],
  [77, 4, 307, 971336, 17527, 33804, 1, 77, 75, 774, 75],
  [77, 7, 206, 971337, 17528, 33805, 2, 77, 75, 773, 75],
  [77, 7, 307, 971338, 17529, 33806, 3, 77, 75, 774, 75],
];
const mixedRowPilot5ProofSha256 = "9bb3d562eb5e9189d15da16849260c0c7a8419424ca4bf28e27f6ce6babbe1dc";
const mixedRowPilot5OwnerSha256 = "82cb9f99768db6be5f74ec5d57afab19d16f3112e09096674bf9ddee589ffb0a";

export const MIXED_ROW_FIRST26_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-mixed-row-first26.v1.json";
const mixedRowFirst26Rows = [
  [97, 4, 105, 971411, 17602, 33879, 0, 97, 95, 973, 94],
  [97, 4, 503, 971412, 17603, 33880, 1, 97, 95, 974, 94],
  [97, 7, 105, 971413, 17604, 33881, 2, 97, 95, 973, 94],
  [106, 4, 214, 971937, 18128, 34423, 0, 106, 104, 1063, 103],
  [106, 4, 1046, 971938, 18129, 34424, 1, 106, 104, 1064, 103],
  [106, 7, 214, 971939, 18130, 34425, 2, 106, 104, 1063, 103],
  [116, 4, 704, 971510, 17701, 33985, 1, 117, 114, 1165, 112],
  [116, 4, 730, 971509, 17700, 33984, 0, 117, 114, 1164, 112],
  [118, 4, 247, 971907, 18098, 34388, 0, 119, 116, 1184, 113],
  [118, 7, 247, 971909, 18100, 34393, 2, 119, 116, 1184, 113],
  [123, 4, 306, 971710, 17901, 34190, 1, 124, 121, 1235, 118],
  [123, 4, 370, 971709, 17900, 34189, 0, 124, 121, 1234, 118],
  [123, 7, 370, 971711, 17902, 34191, 2, 124, 121, 1234, 118],
  [125, 4, 835, 971440, 17631, 33910, 1, 126, 123, 1255, 120],
  [125, 4, 1028, 971439, 17630, 33909, 0, 126, 123, 1254, 120],
  [131, 4, 704, 971471, 17662, 33943, 0, 132, 129, 1313, 125],
  [131, 7, 408, 971474, 17665, 33949, 3, 132, 129, 1314, 125],
  [131, 7, 704, 971473, 17664, 33948, 2, 132, 129, 1313, 125],
  [136, 4, 120, 971598, 17789, 34078, 1, 137, 134, 1364, 130],
  [136, 7, 120, 971600, 17791, 34080, 3, 137, 134, 1364, 130],
  [136, 7, 1033, 971599, 17790, 34079, 2, 137, 134, 1363, 130],
  [143, 4, 207, 800030, 18215, 34518, 1, 144, 141, 1434, 137],
  [143, 7, 207, 800032, 18217, 34521, 3, 144, 141, 1434, 137],
  [99165, 4, 746, 800077, 18262, 34566, 0, 166, 163, 991653, 147],
  [99165, 4, 866, 800078, 18263, 34567, 1, 166, 163, 991654, 147],
  [99165, 7, 866, 800080, 18265, 34570, 3, 166, 163, 991654, 147],
  [99173, 4, 254, 800221, 18406, 34711, 0, 174, 171, 991733, 155],
  [99173, 4, 868, 800222, 18407, 34712, 1, 174, 171, 991734, 155],
  [99185, 4, 751, 800432, 18617, 34924, 1, 186, 183, 991854, 167],
  [99185, 4, 808, 800431, 18616, 34923, 0, 186, 183, 991853, 167],
  [99186, 4, 261, 800461, 18646, 34955, 0, 187, 184, 991863, 168],
  [99186, 4, 1060, 800462, 18647, 34956, 1, 187, 184, 991864, 168],
  [99197, 4, 760, 800615, 18800, 35111, 0, 198, 195, 991973, 179],
  [99197, 4, 1066, 800616, 18801, 35112, 1, 198, 195, 991974, 179],
  [99197, 7, 1066, 800618, 18803, 35115, 3, 198, 195, 991974, 179],
  [99199, 4, 763, 800635, 18820, 35132, 0, 200, 197, 991993, 181],
  [99199, 4, 811, 800636, 18821, 35133, 1, 200, 197, 991994, 181],
  [99199, 7, 811, 800638, 18823, 35136, 3, 200, 197, 991994, 181],
  [99203, 4, 512, 800701, 18886, 35199, 0, 204, 201, 992033, 185],
  [99203, 4, 514, 800702, 18887, 35200, 1, 204, 201, 992034, 185],
  [99208, 4, 117, 800761, 18946, 35261, 0, 209, 206, 992083, 190],
  [99208, 4, 892, 800762, 18947, 35262, 1, 209, 206, 992084, 190],
  [99208, 7, 892, 800764, 18949, 35265, 3, 209, 206, 992084, 190],
  [99213, 4, 214, 800833, 19018, 35334, 0, 214, 211, 992133, 195],
  [99213, 4, 516, 800834, 19019, 35335, 1, 214, 211, 992134, 195],
  [99213, 7, 516, 800836, 19021, 35338, 3, 214, 211, 992134, 195],
  [99229, 4, 774, 801055, 19240, 35557, 0, 231, 227, 992293, 211],
  [99229, 4, 896, 801056, 19241, 35558, 1, 231, 227, 992294, 211],
  [99229, 7, 774, 801057, 19242, 35559, 2, 231, 227, 992293, 211],
  [99231, 4, 777, 801083, 19268, 35586, 0, 233, 229, 992313, 213],
  [99231, 4, 779, 801084, 19269, 35587, 1, 233, 229, 992314, 213],
  [99231, 7, 777, 801085, 19270, 35588, 2, 233, 229, 992313, 213],
  [99241, 4, 20208, 801233, 19418, 35737, 0, 243, 239, 992413, 223],
  [99241, 7, 518, 801236, 19421, 35744, 3, 243, 239, 992414, 223],
  [99244, 4, 789, 801275, 19460, 35783, 0, 246, 242, 992443, 226],
  [99244, 4, 1083, 801276, 19461, 35784, 1, 246, 242, 992444, 226],
  [99254, 4, 440, 801415, 19600, 35925, 0, 257, 252, 992543, 236],
  [99254, 4, 20219, 801416, 19601, 35926, 1, 257, 252, 992544, 236],
  [99254, 7, 20219, 801418, 19603, 35929, 3, 257, 252, 992544, 236],
  [99264, 4, 20302, 801552, 19737, 36063, 1, 267, 262, 992644, 246],
  [99264, 4, 201003, 801551, 19736, 36062, 0, 267, 262, 992643, 246],
  [99264, 7, 201003, 801553, 19738, 36064, 2, 267, 262, 992643, 246],
  [99271, 4, 20706, 801645, 19830, 36157, 0, 274, 269, 992713, 253],
  [99271, 4, 20821, 801646, 19831, 36158, 1, 274, 269, 992714, 253],
  [99271, 7, 20706, 801647, 19832, 36159, 2, 274, 269, 992713, 253],
  [99281, 4, 447, 801784, 19969, 36299, 1, 284, 279, 992814, 263],
  [99281, 7, 447, 801786, 19971, 36301, 3, 284, 279, 992814, 263],
  [99281, 7, 521, 801785, 19970, 36300, 2, 284, 279, 992813, 263],
];
const mixedRowFirst26ProofSha256 = "183bb8af83908079ea3a2ce626406e23705596fad69f80279bb23205f31540cd";
const mixedRowFirst26OwnerSha256 = "d6badd929e6ff9334b81b54693c2e74f19758570518dce2219397d2284d864d2";

export const MIXED_ROW_EQUAL_PILOT5_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-mixed-row-equal-pilot5.v1.json";
const mixedRowEqualPilot5Rows = [
  [8, 4, 706, 70318, 16509, 32749, 1, 7, 6, 85, 7],
  [8, 4, 810, 70317, 16508, 32748, 0, 7, 6, 84, 7],
  [9, 4, 903, 70131, 16322, 32554, 0, 8, 7, 94, 8],
  [9, 4, 1003, 70132, 16323, 32555, 1, 8, 7, 95, 8],
  [20, 4, 352, 70622, 16813, 33065, 1, 19, 18, 205, 19],
  [20, 7, 352, 70624, 16815, 33068, 3, 19, 18, 205, 19],
  [28, 4, 1007, 70413, 16604, 32846, 0, 27, 26, 285, 27],
  [28, 4, 1104, 70414, 16605, 32847, 1, 27, 26, 284, 27],
  [29, 4, 352, 70418, 16609, 32853, 1, 28, 27, 295, 28],
  [29, 4, 814, 70417, 16608, 32852, 0, 28, 27, 294, 28],
  [29, 7, 814, 70419, 16610, 32854, 3, 28, 27, 294, 28],
];
const mixedRowEqualPilot5ProofSha256 = "575f671c39eeb7132dba71eb9c81ad7ed639e1aee7bc77a47f286e2c3db49fd4";
const mixedRowEqualPilot5OwnerSha256 = "7497f7311f6e9adc3faa95399f984cc1b6b05d8e791967f3e0a9f99374580f00";

export const ORDERED_TWO_PASSIVE_EQUAL_PILOT5_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-two-passive-ordered-equal-pilot5.v1.json";
const orderedTwoPassiveEqualPilot5Rows = [
  [8, 7, 706, 70320, 16511, [32752, 32753], 4, 7, 6, 85, 7, [70320, 9970320]],
  [8, 7, 810, 70319, 16510, [32750, 32751], 3, 7, 6, 84, 7, [70319, 9970319]],
  [9, 7, 903, 70133, 16324, [32556, 32557], 3, 8, 7, 94, 8, [70133, 9970133]],
  [9, 7, 1003, 70134, 16325, [32558, 32559], 4, 8, 7, 95, 8, [70134, 9970134]],
  [20, 7, 305, 70623, 16814, [33066, 33067], 2, 19, 18, 204, 19, [70623, 9970623]],
  [28, 7, 1007, 70415, 16606, [32848, 32849], 2, 27, 26, 285, 27, [70415, 9970415]],
  [28, 7, 1104, 70416, 16607, [32850, 32851], 3, 27, 26, 284, 27, [70416, 9970416]],
  [29, 7, 352, 70420, 16611, [32855, 32856], 4, 28, 27, 295, 28, [70420, 9970420]],
];
const orderedTwoPassiveEqualPilot5ProofSha256 = "3bdff330dadc06e99e3f558c199683e0a7e397b0011ec147e4db1b9924b9d0a1";
const orderedTwoPassiveEqualPilot5OwnerSha256 = "ed05ec3e63837855954455f3f3210f5b7792bed13d7cf048046948c9a1600ae1";

export const ORDERED_TWO_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-two-passive-ordered-divergent-pilot5.v1.json";
const orderedTwoPassiveDivergentPilot5Rows = [
  [67, 7, 1105, 971087, 17278, [33547, 33548], 3, 67, 65, 675, 66, [971087, 99971087]],
  [116, 7, 704, 971512, 17703, [33988, 33989], 3, 117, 114, 1165, 112, [971512, 99971512]],
  [116, 7, 730, 971511, 17702, [33986, 33987], 2, 117, 114, 1164, 112, [971511, 99971511]],
  [118, 7, 205, 971910, 18101, [34394, 34395], 3, 119, 116, 1185, 113, [971910, 99971910]],
  [143, 7, 251, 800031, 18216, [34519, 34520], 2, 144, 141, 1433, 137, [800031, 99800031]],
  [99264, 7, 20302, 801554, 19739, [36065, 36066], 3, 267, 262, 992644, 246, [801554, 99801554]],
];
const orderedTwoPassiveDivergentPilot5ProofSha256 = "3cbab80a4ed6d5cc2dee7139247d33d5e0cad296370248a7900d666d532c1e9c";
const orderedTwoPassiveDivergentPilot5OwnerSha256 = "a8645901f59b8b8c94ea5f36e2662eaf37be4919e296bc768e0f5c647bf9bfb9";

export const ORDERED_TWO_PASSIVE_DIVERGENT_FINAL17_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-two-passive-ordered-divergent-final17.v1.json";
const orderedTwoPassiveDivergentFinal17Rows = [
  [106, 7, 1046, 971940, 18131, [34426, 34427], 3, 106, 104, 1064, 103, [971940, 99971940]],
  [123, 7, 306, 971712, 17903, [34192, 34193], 3, 124, 121, 1235, 118, [971712, 99971712]],
  [125, 7, 835, 971442, 17633, [33913, 33914], 3, 126, 123, 1255, 120, [971442, 99971442]],
  [125, 7, 1028, 971441, 17632, [33911, 33912], 2, 126, 123, 1254, 120, [971441, 99971441]],
  [99165, 7, 746, 800079, 18264, [34568, 34569], 2, 166, 163, 991653, 147, [800079, 99800079]],
  [99173, 7, 254, 800223, 18408, [34713, 34714], 2, 174, 171, 991733, 155, [800223, 99800223]],
  [99173, 7, 868, 800224, 18409, [34715, 34716], 3, 174, 171, 991734, 155, [800224, 99800224]],
  [99185, 7, 751, 800434, 18619, [34927, 34928], 3, 186, 183, 991854, 167, [800434, 99800434]],
  [99185, 7, 808, 800433, 18618, [34925, 34926], 2, 186, 183, 991853, 167, [800433, 99800433]],
  [99186, 7, 261, 800463, 18648, [34957, 34958], 2, 187, 184, 991863, 168, [800463, 99800463]],
  [99186, 7, 1060, 800464, 18649, [34959, 34960], 3, 187, 184, 991864, 168, [800464, 99800464]],
  [99197, 7, 760, 800617, 18802, [35113, 35114], 2, 198, 195, 991973, 179, [800617, 99800617]],
  [99199, 7, 763, 800637, 18822, [35134, 35135], 2, 200, 197, 991993, 181, [800637, 99800637]],
  [99203, 7, 512, 800703, 18888, [35201, 35202], 2, 204, 201, 992033, 185, [800703, 99800703]],
  [99203, 7, 514, 800704, 18889, [35203, 35204], 3, 204, 201, 992034, 185, [800704, 99800704]],
  [99208, 7, 117, 800763, 18948, [35263, 35264], 2, 209, 206, 992083, 190, [800763, 99800763]],
  [99213, 7, 214, 800835, 19020, [35336, 35337], 2, 214, 211, 992133, 195, [800835, 99800835]],
  [99229, 7, 896, 801058, 19243, [35560, 35561], 3, 231, 227, 992294, 211, [801058, 99801058]],
  [99231, 7, 779, 801086, 19271, [35589, 35590], 3, 233, 229, 992314, 213, [801086, 99801086]],
  [99244, 7, 789, 801277, 19462, [35785, 35786], 2, 246, 242, 992443, 226, [801277, 99801277]],
  [99244, 7, 1083, 801278, 19463, [35787, 35788], 3, 246, 242, 992444, 226, [801278, 99801278]],
  [99254, 7, 440, 801417, 19602, [35927, 35928], 2, 257, 252, 992543, 236, [801417, 99801417]],
  [99271, 7, 20821, 801648, 19833, [36160, 36161], 3, 274, 269, 992714, 253, [801648, 99801648]],
];
const orderedTwoPassiveDivergentFinal17ProofSha256 = "3aef936da576fec28662e68d3da5b953381a2f77bedad2920b09243756637a3e";
const orderedTwoPassiveDivergentFinal17OwnerSha256 = "e77b1ed7c2e0b54b68532698de29557014905340d1323671c6dc6f00601d4f4d";

export const ORDERED_THREE_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-three-passive-ordered-divergent-pilot5.v1.json";
const orderedThreePassiveDivergentPilot5Rows = [
  [52, 4, 503, 70229, 16420, [32656, 32657, 32658], 0, 52, 50, 524, 51, [70229, 9970229, 9870229]],
  [52, 7, 503, 70231, 16422, [32660, 32661, 32662], 2, 52, 50, 524, 51, [70231, 9970231, 9870231]],
  [62, 4, 503, 971191, 17382, [33652, 33653, 33654], 0, 62, 60, 625, 61, [971191, 99971191, 98971191]],
  [62, 7, 503, 971193, 17384, [33656, 33657, 33658], 2, 62, 60, 625, 61, [971193, 99971193, 98971193]],
  [97, 7, 503, 971414, 17605, [33882, 33883, 33884], 3, 97, 95, 974, 94, [971414, 99971414, 98971414]],
  [99241, 4, 518, 801234, 19419, [35738, 35739, 35740], 1, 243, 239, 992414, 223, [801234, 99801234, 98801234]],
  [99241, 7, 20208, 801235, 19420, [35743, 35741, 35742], 2, 243, 239, 992413, 223, [801235, 99801235, 98801235]],
  [99281, 4, 521, 801783, 19968, [36296, 36297, 36298], 0, 284, 279, 992813, 263, [801783, 99801783, 98801783]],
];
const orderedThreePassiveDivergentPilot5ProofSha256 = "5a9c855ab3c1f7dbcb1947ccea1760b9d1d77d647a28b96c81c5b48467078f30";
const orderedThreePassiveDivergentPilot5OwnerSha256 = "fa0e20f828b9d9667173278270ac1d85fceb19c1ee607d9eb04d794dd0a51ba6";

export const ORDERED_FOUR_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-four-passive-ordered-divergent-pilot5.v1.json";
const orderedFourPassiveDivergentPilot5Rows = [
  [53, 4, 304, 70520, 16711, [32957, 32958, 32959, 32960], 1, 53, 51, 535, 52, [70520, 9970520, 9870520, 9770520]],
  [77, 4, 206, 971335, 17526, [33800, 33801, 33802, 33803], 0, 77, 75, 773, 75, [971335, 99971335, 98971335, 97971335]],
  [118, 4, 205, 971908, 18099, [34389, 34390, 34391, 34392], 1, 119, 116, 1185, 113, [971908, 99971908, 98971908, 97971908]],
  [131, 4, 408, 971472, 17663, [33944, 33945, 33946, 33947], 1, 132, 129, 1314, 125, [971472, 99971472, 98971472, 97971472]],
  [136, 4, 1033, 971597, 17788, [34074, 34075, 34076, 34077], 0, 137, 134, 1363, 130, [971597, 99971597, 98971597, 97971597]],
];
const orderedFourPassiveDivergentPilot5ProofSha256 = "992a9e3d8a541fd30e61d5f247bbdec566a71235ca2ae525804c147b609f4e8c";
const orderedFourPassiveDivergentPilot5OwnerSha256 = "dbed3344eabe722333239d3cebc29d01211ea8872e20be71f85780b17b43e463";

export const ORDERED_FOUR_PASSIVE_DIVERGENT_FINAL1_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-four-passive-ordered-divergent-final1.v1.json";
const orderedFourPassiveDivergentFinal1Rows = [
  [143, 4, 251, 800029, 18214, [34514, 34515, 34516, 34517], 0, 144, 141, 1433, 137, [800029, 99800029, 98800029, 97800029]],
];
const orderedFourPassiveDivergentFinal1ProofSha256 = "bf276156aedc6462cd7eda1c92048565f5dae18241bd9c85eaca2ad8634ae7fc";
const orderedFourPassiveDivergentFinal1OwnerSha256 = "536899bc8abb12fcf602f9da32d19b5ea9f12bf4d72038203db569e0d677df35";

export const ORDERED_FOUR_PASSIVE_EQUAL_PILOT1_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-four-passive-ordered-equal-pilot1.v1.json";
const orderedFourPassiveEqualPilot1Rows = [
  [20, 4, 305, 70621, 16812, [33061, 33062, 33063, 33064], 0, 19, 18, 204, 19, [70621, 9970621, 9870621, 9770621]],
];
const orderedFourPassiveEqualPilot1ProofSha256 = "f18876bdb9d68fbc82e3c21b9e354dac9550f469c4169bcbe65a195ceb17b450";
const orderedFourPassiveEqualPilot1OwnerSha256 = "46bdb34a73a516d53b3cc3ef285987544e75f0eb644b058716d17fe1bff2a5bc";

export const SINGLE_PASSIVE_THREE_NORMAL_JOBS_EQUAL_PILOT1_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-single-passive-three-normal-final-jobs-equal-pilot1.v1.json";
const singlePassiveThreeNormalJobsEqualPilot1Rows = [
  [37, 4, 1205, 70325, 16516, 32758, 0, 36, 35, 374, 36],
  [37, 4, 1206, 70326, 16517, 32759, 1, 36, 35, 375, 36],
  [37, 4, 1207, 70327, 16518, 32760, 2, 36, 35, 376, 36],
  [37, 7, 1205, 70328, 16519, 32761, 4, 36, 35, 374, 36],
  [37, 7, 1206, 70329, 16520, 32762, 5, 36, 35, 375, 36],
  [37, 7, 1207, 70330, 16521, 32763, 6, 36, 35, 376, 36],
];
const singlePassiveThreeNormalJobsEqualPilot1ProofSha256 = "f5dacb986533a732ecc461090ccf51cf94fdab3dfc8b6b66d7aaad2b343bb585";
const singlePassiveThreeNormalJobsEqualPilot1OwnerSha256 = "881afc336874a354fdc9e055942193d9230fe355841c020bd5bba3d076085dae";

export const THREE_PASSIVE_ONE_NORMAL_JOB_MIXED_PILOT2_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-three-passive-one-normal-final-job-mixed-index-pilot2.v1.json";
const threePassiveOneNormalJobMixedPilot2Rows = [
  [19, 4, 503, 70855, 17046, [33307, 33308, 33309], 0, 18, 17, 194, 18, [70855, 9970855, 9870855]],
  [19, 7, 503, 70857, 17048, [33311, 33312, 33313], 1, 18, 17, 194, 18, [70857, 9970857, 9870857]],
  [41, 4, 503, 70943, 17134, [33399, 33400, 33401], 0, 41, 39, 414, 40, [70943, 9970943, 9870943]],
  [41, 7, 503, 70945, 17136, [33403, 33404, 33405], 1, 41, 39, 414, 40, [70945, 9970945, 9870945]],
];
const threePassiveOneNormalJobMixedPilot2ProofSha256 = "3e653cd26c0a319abf2f32513d3a3b622df3edc5b1661d3fcbc24317224dc10d";
const threePassiveOneNormalJobMixedPilot2OwnerSha256 = "26407d758c5220c5d8b160389ca37d068045e167e305714b3e76bdeeb06a2e6e";

export const MIXED_TWO_FOUR_ONE_NORMAL_JOB_DIVERGENT_PILOT2_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-mixed-two-four-passive-one-final-job-divergent-pilot2.v1.json";
const mixedTwoFourOneNormalJobDivergentPilot2Rows = [
  [44, 4, 304, 70851, 17042, [33299, 33300, 33301, 33302], 0, 44, 42, 444, 43, [70851, 9970851, 9870851, 9770851]],
  [44, 7, 304, 70853, 17044, [33304, 33305], 1, 44, 42, 444, 43, [70853, 9970853]],
  [47, 4, 304, 70767, 16958, [33211, 33212, 33213, 33214], 0, 47, 45, 474, 46, [70767, 9970767, 9870767, 9770767]],
  [47, 7, 304, 70769, 16960, [33216, 33217], 1, 47, 45, 474, 46, [70769, 9970769]],
];
const mixedTwoFourOneNormalJobDivergentPilot2Counts = Object.freeze([4, 2, 4, 2]);
const mixedTwoFourOneNormalJobDivergentPilot2ProofSha256 = "133aaf10704941a07834e5a1087353b509b1157ba0342e51b92a69c0c34f9490";
const mixedTwoFourOneNormalJobDivergentPilot2OwnerSha256 = "91721967bd49e782954fcc13c0fe81c4a8a1b0366f94eee2499ca362bf5ba4f7";

export const CROSSED_SINGLE_PASSIVE_TWO_NORMAL_JOBS_DIVERGENT_PILOT1_PROOF_PATH = "evidence/source/bonds/heart-fetter-raw-conditions-normal-crossed-single-passive-two-final-jobs-divergent-pilot1.v1.json";
const crossedSinglePassiveTwoNormalJobsDivergentPilot1Rows = [
  [99174, 4, 871, 800289, 18474, 34782, 0, 175, 172, 991743, 156, [800290]],
  [99174, 4, 873, 800290, 18475, 34781, 1, 175, 172, 991744, 156, [800289]],
  [99174, 7, 871, 800291, 18476, 34783, 2, 175, 172, 991743, 156, [800291]],
  [99174, 7, 873, 800292, 18477, 34784, 3, 175, 172, 991744, 156, [800292]],
];
const crossedSinglePassiveTwoNormalJobsDivergentPilot1ProofSha256 = "fcbed1521fc88df853a3d8bdc09099ce8086784eb8e51cbda429a53288290649";
const crossedSinglePassiveTwoNormalJobsDivergentPilot1OwnerSha256 = "317013a2140480fa8020026cc5cdb75428b6a4e54123df11102560c494abb6b1";

export async function validateHero15HeartFetterRawConditions(root=process.cwd()) {
  const read = async p=>lianaFetterInput(p, JSON.parse(await readFile(resolve(root,p),'utf8')), root);
  const canonicalBytes = await readFile(resolve(root, CANONICAL_PATH));
  const document = JSON.parse(canonicalBytes);
  const canonical = lianaFetterInput(CANONICAL_PATH, document, root);
  const [evidence,references] = await Promise.all([read(EVIDENCE_PATH),read('canonical/hero-fetter-references.v1.json')]);
  const result=validateHero15HeartFetterRawConditionsData({evidence,canonical,references});
  const { internalNormalFinalJobRawConditions: internal, ...historical } = document;
  rawCheck(hash(JSON.stringify(historical, null, 2) + '\n') === legacyCanonicalSha256, 'PRIOR', 'historical eight-row bytes');
  const normalBytes = await readFile(resolve(root, NORMAL_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL proof missing');
    throw error;
  });
  const [relations,mobility] = await Promise.all([
    read('canonical/hero-job-relations.v1.json'), read('canonical/hero-final-job-base-mobility.v1.json'),
  ]);
  const allRecords = internal?.records;
  const pilot = { ...internal, records: Array.isArray(allRecords) ? allRecords.slice(0, 20) : allRecords };
  validateNormalHeartFetterRawConditionsData({ proof: JSON.parse(normalBytes), internal: pilot, historical, relations, mobility });
  const pilotDocument = { ...historical, internalNormalFinalJobRawConditions: pilot };
  rawCheck(hash(normalBytes) === normalProofSha256
    && hash(JSON.stringify(pilotDocument, null, 2) + '\n') === extendedCanonicalSha256,
  'BYTES', 'NORMAL proof and owner pins');
  const first21Bytes = await readFile(resolve(root, FIRST21_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL first21 proof missing');
    throw error;
  });
  const extension = { ...internal, records: allRecords.slice(20, 98) };
  const previouslyOwned = { ...historical, records: [...historical.records, ...pilot.records] };
  validateNormalHeartFetterFirst21Data({
    proof: JSON.parse(first21Bytes), internal: extension, historical: previouslyOwned, relations, mobility,
  });
  const first21Document = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 98) } };
  rawCheck(hash(first21Bytes) === first21ProofSha256
    && hash(JSON.stringify(first21Document, null, 2) + '\n') === first21OwnerSha256,
  'BYTES', 'NORMAL first21 proof and owner pins');
  const divergentBytes = await readFile(resolve(root, DIVERGENT5_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL divergent5 proof missing');
    throw error;
  });
  const priorBatches = { ...historical, records: [...historical.records, ...allRecords.slice(0, 98)] };
  validateNormalHeartFetterDivergent5Data({ proof: JSON.parse(divergentBytes),
    internal: { ...internal, records: allRecords.slice(98, 112) }, historical: priorBatches, relations, mobility });
  const divergent5Document = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 112) } };
  rawCheck(hash(divergentBytes) === divergent5ProofSha256
    && hash(JSON.stringify(divergent5Document, null, 2) + '\n') === divergent5OwnerSha256,
  'BYTES', 'NORMAL divergent5 proof and owner pins');
  const first65Bytes = await readFile(resolve(root, DIVERGENT_FIRST65_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL divergent first65 proof missing');
    throw error;
  });
  const allPrior = { ...historical, records: [...historical.records, ...allRecords.slice(0, 112)] };
  validateNormalHeartFetterDivergentFirst65Data({ proof: JSON.parse(first65Bytes),
    internal: { ...internal, records: allRecords.slice(112, 366) }, historical: allPrior, relations, mobility });
  const first65Document = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 366) } };
  rawCheck(hash(first65Bytes) === divergentFirst65ProofSha256
    && hash(JSON.stringify(first65Document, null, 2) + '\n') === divergentFirst65OwnerSha256,
  'BYTES', 'NORMAL divergent first65 proof and owner pins');
  const second65Bytes = await readFile(resolve(root, DIVERGENT_SECOND65_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL divergent second65 proof missing');
    throw error;
  });
  const priorWithFirst65 = { ...historical, records: [...historical.records, ...allRecords.slice(0, 366)] };
  validateNormalHeartFetterDivergentSecond65Data({ proof: JSON.parse(second65Bytes),
    internal: { ...internal, records: allRecords.slice(366, 624) }, historical: priorWithFirst65, relations, mobility });
  const second65Document = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 624) } };
  rawCheck(hash(second65Bytes) === divergentSecond65ProofSha256
    && hash(JSON.stringify(second65Document, null, 2) + '\n') === divergentSecond65OwnerSha256,
  'BYTES', 'NORMAL divergent second65 proof and owner pins');
  const final61Bytes = await readFile(resolve(root, DIVERGENT_FINAL61_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL divergent final61 proof missing');
    throw error;
  });
  const priorWithSecond65 = { ...historical, records: [...historical.records, ...allRecords.slice(0, 624)] };
  validateNormalHeartFetterDivergentFinal61Data({ proof: JSON.parse(final61Bytes),
    internal: { ...internal, records: allRecords.slice(624, 832) }, historical: priorWithSecond65, relations, mobility });
  const final61Document = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 832) } };
  rawCheck(hash(final61Bytes) === divergentFinal61ProofSha256
    && hash(JSON.stringify(final61Document, null, 2) + '\n') === divergentFinal61OwnerSha256,
  'BYTES', 'NORMAL divergent final61 proof and owner pins');
  const mixedBytes = await readFile(resolve(root, MIXED_ROW_PILOT5_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL mixed row pilot5 proof missing');
    throw error;
  });
  const priorWithFinal61 = { ...historical, records: [...historical.records, ...allRecords.slice(0, 832)] };
  validateNormalHeartFetterMixedRowPilot5Data({ proof: JSON.parse(mixedBytes),
    internal: { ...internal, records: allRecords.slice(832, 845) }, historical: priorWithFinal61, relations, mobility });
  const mixedPilotDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 845) } };
  rawCheck(hash(mixedBytes) === mixedRowPilot5ProofSha256
    && hash(JSON.stringify(mixedPilotDocument, null, 2) + '\n') === mixedRowPilot5OwnerSha256,
  'BYTES', 'NORMAL mixed row pilot5 proof and owner pins');
  const first26Bytes = await readFile(resolve(root, MIXED_ROW_FIRST26_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL mixed row first26 proof missing');
    throw error;
  });
  const priorWithMixedPilot = { ...historical, records: [...historical.records, ...allRecords.slice(0, 845)] };
  validateNormalHeartFetterMixedRowFirst26Data({ proof: JSON.parse(first26Bytes),
    internal: { ...internal, records: allRecords.slice(845, 913) }, historical: priorWithMixedPilot, relations, mobility });
  const mixedFirst26Document = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 913) } };
  rawCheck(hash(first26Bytes) === mixedRowFirst26ProofSha256
    && hash(JSON.stringify(mixedFirst26Document, null, 2) + '\n') === mixedRowFirst26OwnerSha256,
  'BYTES', 'NORMAL mixed row first26 proof and owner pins');
  const equalBytes = await readFile(resolve(root, MIXED_ROW_EQUAL_PILOT5_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL mixed row equal pilot5 proof missing');
    throw error;
  });
  const priorWithFirst26 = { ...historical, records: [...historical.records, ...allRecords.slice(0, 913)] };
  validateNormalHeartFetterMixedRowEqualPilot5Data({ proof: JSON.parse(equalBytes),
    internal: { ...internal, records: allRecords.slice(913, 924) }, historical: priorWithFirst26, relations, mobility });
  const mixedEqualPilotDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 924) } };
  rawCheck(hash(equalBytes) === mixedRowEqualPilot5ProofSha256
    && hash(JSON.stringify(mixedEqualPilotDocument, null, 2) + '\n') === mixedRowEqualPilot5OwnerSha256,
    'BYTES', 'NORMAL mixed row equal pilot5 proof and owner pins');
  const twoPassiveBytes = await readFile(resolve(root, ORDERED_TWO_PASSIVE_EQUAL_PILOT5_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL ordered two-passive equal pilot5 proof missing');
    throw error;
  });
  const priorWithEqualPilot = { ...historical, records: [...historical.records, ...allRecords.slice(0, 924)] };
  validateNormalHeartFetterOrderedTwoPassiveEqualPilot5Data({ proof: JSON.parse(twoPassiveBytes),
    internal: { ...internal, records: allRecords.slice(924, 932) }, historical: priorWithEqualPilot, relations, mobility });
  const orderedTwoPassiveEqualPilotDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 932) } };
  rawCheck(hash(twoPassiveBytes) === orderedTwoPassiveEqualPilot5ProofSha256
    && hash(JSON.stringify(orderedTwoPassiveEqualPilotDocument, null, 2) + '\n') === orderedTwoPassiveEqualPilot5OwnerSha256,
    'BYTES', 'NORMAL ordered two-passive equal pilot5 proof and owner pins');
  const twoPassiveDivergentBytes = await readFile(resolve(root, ORDERED_TWO_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL ordered two-passive divergent pilot5 proof missing');
    throw error;
  });
  const priorWithOrderedTwoPassiveEqual = { ...historical, records: [...historical.records, ...allRecords.slice(0, 932)] };
  validateNormalHeartFetterOrderedTwoPassiveDivergentPilot5Data({ proof: JSON.parse(twoPassiveDivergentBytes),
    internal: { ...internal, records: allRecords.slice(932, 938) }, historical: priorWithOrderedTwoPassiveEqual, relations, mobility });
  const orderedTwoPassiveDivergentPilotDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 938) } };
  rawCheck(hash(twoPassiveDivergentBytes) === orderedTwoPassiveDivergentPilot5ProofSha256
    && hash(JSON.stringify(orderedTwoPassiveDivergentPilotDocument, null, 2) + '\n') === orderedTwoPassiveDivergentPilot5OwnerSha256,
    'BYTES', 'NORMAL ordered two-passive divergent pilot5 proof and owner pins');
  const twoPassiveDivergentFinalBytes = await readFile(resolve(root, ORDERED_TWO_PASSIVE_DIVERGENT_FINAL17_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL ordered two-passive divergent final17 proof missing');
    throw error;
  });
  const priorWithOrderedTwoPassiveDivergentPilot = { ...historical, records: [...historical.records, ...allRecords.slice(0, 938)] };
  validateNormalHeartFetterOrderedTwoPassiveDivergentFinal17Data({ proof: JSON.parse(twoPassiveDivergentFinalBytes),
    internal: { ...internal, records: allRecords.slice(938, 961) }, historical: priorWithOrderedTwoPassiveDivergentPilot, relations, mobility });
  const orderedTwoPassiveDivergentFinalDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 961) } };
  rawCheck(hash(twoPassiveDivergentFinalBytes) === orderedTwoPassiveDivergentFinal17ProofSha256
    && hash(JSON.stringify(orderedTwoPassiveDivergentFinalDocument, null, 2) + '\n') === orderedTwoPassiveDivergentFinal17OwnerSha256,
    'BYTES', 'NORMAL ordered two-passive divergent final17 proof and owner pins');
  const threePassiveDivergentBytes = await readFile(resolve(root, ORDERED_THREE_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL ordered three-passive divergent pilot5 proof missing');
    throw error;
  });
  const priorWithOrderedTwoPassiveDivergentFinal = { ...historical, records: [...historical.records, ...allRecords.slice(0, 961)] };
  validateNormalHeartFetterOrderedThreePassiveDivergentPilot5Data({ proof: JSON.parse(threePassiveDivergentBytes),
    internal: { ...internal, records: allRecords.slice(961, 969) }, historical: priorWithOrderedTwoPassiveDivergentFinal, relations, mobility });
  const orderedThreePassiveDivergentPilotDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 969) } };
  rawCheck(hash(threePassiveDivergentBytes) === orderedThreePassiveDivergentPilot5ProofSha256
    && hash(JSON.stringify(orderedThreePassiveDivergentPilotDocument, null, 2) + '\n') === orderedThreePassiveDivergentPilot5OwnerSha256,
    'BYTES', 'NORMAL ordered three-passive divergent pilot5 proof and owner pins');
  const fourPassiveDivergentBytes = await readFile(resolve(root, ORDERED_FOUR_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL ordered four-passive divergent pilot5 proof missing');
    throw error;
  });
  const priorWithOrderedThreePassiveDivergentPilot = { ...historical, records: [...historical.records, ...allRecords.slice(0, 969)] };
  validateNormalHeartFetterOrderedFourPassiveDivergentPilot5Data({ proof: JSON.parse(fourPassiveDivergentBytes),
    internal: { ...internal, records: allRecords.slice(969, 974) }, historical: priorWithOrderedThreePassiveDivergentPilot, relations, mobility });
  const orderedFourPassiveDivergentPilotDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 974) } };
  rawCheck(hash(fourPassiveDivergentBytes) === orderedFourPassiveDivergentPilot5ProofSha256
    && hash(JSON.stringify(orderedFourPassiveDivergentPilotDocument, null, 2) + '\n') === orderedFourPassiveDivergentPilot5OwnerSha256,
    'BYTES', 'NORMAL ordered four-passive divergent pilot5 proof and owner pins');
  const fourPassiveDivergentFinalBytes = await readFile(resolve(root, ORDERED_FOUR_PASSIVE_DIVERGENT_FINAL1_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL ordered four-passive divergent final1 proof missing');
    throw error;
  });
  const priorWithOrderedFourPassiveDivergentPilot = { ...historical, records: [...historical.records, ...allRecords.slice(0, 974)] };
  validateNormalHeartFetterOrderedFourPassiveDivergentFinal1Data({ proof: JSON.parse(fourPassiveDivergentFinalBytes),
    internal: { ...internal, records: allRecords.slice(974, 975) }, historical: priorWithOrderedFourPassiveDivergentPilot, relations, mobility });
  const orderedFourPassiveDivergentFinalDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 975) } };
  rawCheck(hash(fourPassiveDivergentFinalBytes) === orderedFourPassiveDivergentFinal1ProofSha256
    && hash(JSON.stringify(orderedFourPassiveDivergentFinalDocument, null, 2) + '\n') === orderedFourPassiveDivergentFinal1OwnerSha256,
    'BYTES', 'NORMAL ordered four-passive divergent final1 proof and owner pins');
  const fourPassiveEqualPilotBytes = await readFile(resolve(root, ORDERED_FOUR_PASSIVE_EQUAL_PILOT1_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL ordered four-passive equal pilot1 proof missing');
    throw error;
  });
  const priorWithOrderedFourPassiveDivergentFinal = { ...historical, records: [...historical.records, ...allRecords.slice(0, 975)] };
  validateNormalHeartFetterOrderedFourPassiveEqualPilot1Data({ proof: JSON.parse(fourPassiveEqualPilotBytes),
    internal: { ...internal, records: allRecords.slice(975, 976) }, historical: priorWithOrderedFourPassiveDivergentFinal, relations, mobility });
  const orderedFourPassiveEqualPilotDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 976) } };
  rawCheck(hash(fourPassiveEqualPilotBytes) === orderedFourPassiveEqualPilot1ProofSha256
    && hash(JSON.stringify(orderedFourPassiveEqualPilotDocument, null, 2) + '\n') === orderedFourPassiveEqualPilot1OwnerSha256,
    'BYTES', 'NORMAL ordered four-passive equal pilot1 proof and owner pins');
  const singlePassiveThreeNormalJobsEqualPilotBytes = await readFile(resolve(root, SINGLE_PASSIVE_THREE_NORMAL_JOBS_EQUAL_PILOT1_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL single-passive three-job equal pilot1 proof missing');
    throw error;
  });
  const priorWithOrderedFourPassiveEqualPilot = { ...historical, records: [...historical.records, ...allRecords.slice(0, 976)] };
  validateNormalHeartFetterSinglePassiveThreeNormalJobsEqualPilot1Data({ proof: JSON.parse(singlePassiveThreeNormalJobsEqualPilotBytes),
    internal: { ...internal, records: allRecords.slice(976, 982) }, historical: priorWithOrderedFourPassiveEqualPilot, relations, mobility });
  const singlePassiveThreeNormalJobsEqualPilotDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 982) } };
  rawCheck(hash(singlePassiveThreeNormalJobsEqualPilotBytes) === singlePassiveThreeNormalJobsEqualPilot1ProofSha256
    && hash(JSON.stringify(singlePassiveThreeNormalJobsEqualPilotDocument, null, 2) + '\n') === singlePassiveThreeNormalJobsEqualPilot1OwnerSha256,
    'BYTES', 'NORMAL single-passive three-job equal pilot1 proof and owner pins');
  const threePassiveOneNormalJobMixedPilotBytes = await readFile(resolve(root, THREE_PASSIVE_ONE_NORMAL_JOB_MIXED_PILOT2_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL ordered three-passive one-job mixed-index pilot2 proof missing');
    throw error;
  });
  const priorWithSinglePassiveThreeNormalJobsEqualPilot = { ...historical, records: [...historical.records, ...allRecords.slice(0, 982)] };
  validateNormalHeartFetterThreePassiveOneNormalJobMixedPilot2Data({ proof: JSON.parse(threePassiveOneNormalJobMixedPilotBytes),
    internal: { ...internal, records: allRecords.slice(982, 986) }, historical: priorWithSinglePassiveThreeNormalJobsEqualPilot, relations, mobility });
  const threePassiveOneNormalJobMixedPilotDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 986) } };
  rawCheck(hash(threePassiveOneNormalJobMixedPilotBytes) === threePassiveOneNormalJobMixedPilot2ProofSha256
    && hash(JSON.stringify(threePassiveOneNormalJobMixedPilotDocument, null, 2) + '\n') === threePassiveOneNormalJobMixedPilot2OwnerSha256,
    'BYTES', 'NORMAL ordered three-passive one-job mixed-index pilot2 proof and owner pins');
  const mixedTwoFourOneNormalJobDivergentPilotBytes = await readFile(resolve(root, MIXED_TWO_FOUR_ONE_NORMAL_JOB_DIVERGENT_PILOT2_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL mixed two/four-passive one-job divergent pilot2 proof missing');
    throw error;
  });
  const priorWithThreePassiveOneNormalJobMixedPilot = { ...historical, records: [...historical.records, ...allRecords.slice(0, 986)] };
  validateNormalHeartFetterMixedTwoFourOneNormalJobDivergentPilot2Data({ proof: JSON.parse(mixedTwoFourOneNormalJobDivergentPilotBytes),
    internal: { ...internal, records: allRecords.slice(986, 990) }, historical: priorWithThreePassiveOneNormalJobMixedPilot, relations, mobility });
  const mixedTwoFourOneNormalJobDivergentPilotDocument = { ...historical, internalNormalFinalJobRawConditions: { ...internal, records: allRecords.slice(0, 990) } };
  rawCheck(hash(mixedTwoFourOneNormalJobDivergentPilotBytes) === mixedTwoFourOneNormalJobDivergentPilot2ProofSha256
    && hash(JSON.stringify(mixedTwoFourOneNormalJobDivergentPilotDocument, null, 2) + '\n') === mixedTwoFourOneNormalJobDivergentPilot2OwnerSha256,
    'BYTES', 'NORMAL mixed two/four-passive one-job divergent pilot2 proof and owner pins');
  const crossedSinglePassiveTwoNormalJobsDivergentPilotBytes = await readFile(resolve(root, CROSSED_SINGLE_PASSIVE_TWO_NORMAL_JOBS_DIVERGENT_PILOT1_PROOF_PATH)).catch(error => {
    if (error.code === 'ENOENT') rawCheck(false, 'LOAD', 'NORMAL crossed-single-passive two-job divergent pilot1 proof missing');
    throw error;
  });
  const priorWithMixedTwoFourOneNormalJobDivergentPilot = { ...historical, records: [...historical.records, ...allRecords.slice(0, 990)] };
  validateNormalHeartFetterCrossedSinglePassiveTwoNormalJobsDivergentPilot1Data({ proof: JSON.parse(crossedSinglePassiveTwoNormalJobsDivergentPilotBytes),
    internal: { ...internal, records: allRecords.slice(990) }, historical: priorWithMixedTwoFourOneNormalJobDivergentPilot, relations, mobility });
  rawCheck(hash(crossedSinglePassiveTwoNormalJobsDivergentPilotBytes) === crossedSinglePassiveTwoNormalJobsDivergentPilot1ProofSha256 && hash(canonicalBytes) === crossedSinglePassiveTwoNormalJobsDivergentPilot1OwnerSha256,
    'BYTES', 'NORMAL crossed-single-passive two-job divergent pilot1 proof and owner pins');
  process.stdout.write('NORMAL Heart Fetter crossed-single-passive two-job divergent pilot1 raw conditions: PASS (1 Hero; 4 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter mixed two/four-passive one-job divergent pilot2 raw conditions: PASS (2 Heroes; 4 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter ordered three-passive one-job mixed-index pilot2 raw conditions: PASS (2 Heroes; 4 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter single-passive three-job equal pilot1 raw conditions: PASS (1 Hero; 6 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter ordered four-passive equal pilot1 raw conditions: PASS (1 Hero; 1 claim; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter ordered four-passive divergent final1 raw conditions: PASS (1 Hero; 1 claim; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter ordered four-passive divergent pilot5 raw conditions: PASS (5 Heroes; 5 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter ordered three-passive divergent pilot5 raw conditions: PASS (5 Heroes; 8 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter ordered two-passive divergent final17 raw conditions: PASS (17 Heroes; 23 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter ordered two-passive divergent pilot5 raw conditions: PASS (5 Heroes; 6 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter ordered two-passive equal pilot5 raw conditions: PASS (5 Heroes; 8 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter mixed row equal pilot5 raw conditions: PASS (5 Heroes; 11 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter mixed row first26 raw conditions: PASS (26 Heroes; 68 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter mixed row pilot5 raw conditions: PASS (5 Heroes; 13 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter divergent final61 raw conditions: PASS (61 Heroes; 208 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter divergent second65 raw conditions: PASS (65 Heroes; 258 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter divergent first65 raw conditions: PASS (65 Heroes; 254 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter divergent5 raw conditions: PASS (5 Heroes; 14 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter first21 raw conditions: PASS (21 Heroes; 78 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter raw conditions: PASS (5 Heroes; 20 claims; MANUAL_REVIEW)\n');
  process.stdout.write('Hero 15 Heart Fetter raw conditions: PASS (4 claims; runtime meaning remains MANUAL_REVIEW; no publication)\n');
  return result;
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await validateHero15HeartFetterRawConditions();
