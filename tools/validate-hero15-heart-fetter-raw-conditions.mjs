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
    internal: { ...internal, records: allRecords.slice(98) }, historical: priorBatches, relations, mobility });
  rawCheck(hash(divergentBytes) === divergent5ProofSha256 && hash(canonicalBytes) === divergent5OwnerSha256,
    'BYTES', 'NORMAL divergent5 proof and owner pins');
  process.stdout.write('NORMAL Heart Fetter divergent5 raw conditions: PASS (5 Heroes; 14 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter first21 raw conditions: PASS (21 Heroes; 78 claims; MANUAL_REVIEW)\n');
  process.stdout.write('NORMAL Heart Fetter raw conditions: PASS (5 Heroes; 20 claims; MANUAL_REVIEW)\n');
  process.stdout.write('Hero 15 Heart Fetter raw conditions: PASS (4 claims; runtime meaning remains MANUAL_REVIEW; no publication)\n');
  return result;
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await validateHero15HeartFetterRawConditions();
