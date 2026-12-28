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

function validateNormalRawBatch({ proof, internal, historical, relations, mobility }, rows, proofPath) {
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
  const expected = rows.map(([h,level,job,skill,si,bi,slot,info,fetter,connectionId,heroIndex = info], i) => {
    const row = proof.claims[i];
    const key = `${h}/${level}/${skill}`;
    rawCheck(!existing.has(key), 'OWNER', `duplicate historical claim ${key}`);
    rawCheck(row.heroId === h && row.heartFetterId === h && row.heartFetterLevel === level && row.skillId === skill,
      'SCOPE', `ordered NORMAL Lv4/Lv7 claim ${key}`);
    const sourceProvenance = { heroInfoRecordIndex:heroIndex, heroInformationRecordIndex:info, heartFetterRecordIndex:fetter,
      unlockSkillArrayIndex:slot, skillRecordIndex:si, buffRecordIndices:[bi] };
    rawCheck(JSON.stringify(row.sourceProvenance) === JSON.stringify(sourceProvenance),
      'LOCATOR', `physical source positions ${key}`);
    rawCheck(Array.isArray(row.passiveBuffIds) && row.passiveBuffIds.length === 1 && row.passiveBuffIds[0] === skill,
      'PASSIVE', `ordered passive Buff IDs ${key}`);
    const conditions = [{ conditionType:7, conditionParams:[job] }];
    rawCheck(JSON.stringify(row.conditions) === JSON.stringify(conditions), 'CONDITION', `literal Buff conditions ${key}`);
    rawCheck(JSON.stringify(row.normalFinalDisplayWitness) === JSON.stringify({connectionId,jobId:job})
      && relations.records.filter(r => r.heroId === h && r.jobId === job).length === 1
      && mobility.records.filter(r => r.heroId === h && r.jobId === job && r.connectionId === connectionId).length === 1,
    'RELATION', `NORMAL final display witness ${key}`);
    return {heroId:h,heartFetterId:h,heartFetterLevel:level,skillId:skill,passiveBuffIds:[skill],conditions,sourceProvenance,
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
    internal: { ...internal, records: allRecords.slice(112) }, historical: allPrior, relations, mobility });
  rawCheck(hash(first65Bytes) === divergentFirst65ProofSha256 && hash(canonicalBytes) === divergentFirst65OwnerSha256,
    'BYTES', 'NORMAL divergent first65 proof and owner pins');
  process.stdout.write('NORMAL Heart Fetter divergent first65 raw conditions: PASS (65 Heroes; 254 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter divergent5 raw conditions: PASS (5 Heroes; 14 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter first21 raw conditions: PASS (21 Heroes; 78 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter raw conditions: PASS (5 Heroes; 20 claims; MANUAL_REVIEW)\n');
  process.stdout.write('Hero 15 Heart Fetter raw conditions: PASS (4 claims; runtime meaning remains MANUAL_REVIEW; no publication)\n');
  return result;
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await validateHero15HeartFetterRawConditions();
