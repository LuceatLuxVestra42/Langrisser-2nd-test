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

export function validateNormalHeartFetterRawConditionsData({ proof, internal, historical, relations, mobility }) {
  rawCheck(rawKeys(proof, ['schemaVersion','conditionType7Meaning','source','claims'])
    && proof.schemaVersion === 1 && Array.isArray(proof.claims), 'SCHEMA', 'proof shape');
  rawCheck(proof.conditionType7Meaning === 'MANUAL_REVIEW'
    && internal?.conditionType7Meaning === 'MANUAL_REVIEW'
    && !hasForbiddenSemantic(proof) && !hasForbiddenSemantic(internal), 'SEMANTIC', 'MANUAL_REVIEW raw fields only');
  equal(proof.source, normalPins, 'NORMAL frozen source file pins');
  rawCheck(proof.claims.length === normalRows.length && proof.claims.every(row =>
    rawKeys(row, ['heroId','heartFetterId','heartFetterLevel','skillId','passiveBuffIds','conditions','sourceProvenance','normalFinalDisplayWitness'])),
  'SCHEMA', 'exact claim fields and population');
  const existing = new Set(historical.records.map(r => `${r.heroId}/${r.heartFetterLevel}/${r.skillId}`));
  const expected = normalRows.map(([h,level,job,skill,si,bi,slot,info,fetter,connectionId], i) => {
    const row = proof.claims[i];
    const key = `${h}/${level}/${skill}`;
    rawCheck(!existing.has(key), 'OWNER', `duplicate historical claim ${key}`);
    rawCheck(row.heroId === h && row.heartFetterId === h && row.heartFetterLevel === level && row.skillId === skill,
      'SCOPE', `ordered NORMAL Lv4/Lv7 claim ${key}`);
    const sourceProvenance = { heroInfoRecordIndex:info, heroInformationRecordIndex:info, heartFetterRecordIndex:fetter,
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
      sourceField:'ConfigDataBuffInfo.ConditionType+ConditionParam',provenance:`${NORMAL_PROOF_PATH}#/claims/${i}`};
  });
  rawCheck(rawKeys(internal, ['schemaVersion','conditionType7Meaning','records']) && internal.schemaVersion === 1
    && JSON.stringify(internal.records) === JSON.stringify(expected), 'OWNER', 'exact ordered internal claims');
}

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
  validateNormalHeartFetterRawConditionsData({ proof: JSON.parse(normalBytes), internal, historical, relations, mobility });
  rawCheck(hash(normalBytes) === normalProofSha256 && hash(canonicalBytes) === extendedCanonicalSha256,
    'BYTES', 'NORMAL proof and owner pins');
  process.stdout.write('NORMAL Heart Fetter raw conditions: PASS (5 Heroes; 20 claims; MANUAL_REVIEW)\n');
  process.stdout.write('Hero 15 Heart Fetter raw conditions: PASS (4 claims; runtime meaning remains MANUAL_REVIEW; no publication)\n');
  return result;
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await validateHero15HeartFetterRawConditions();
