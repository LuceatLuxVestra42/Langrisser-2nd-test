import { lianaFetterInput } from './lance-fetter-gold.mjs';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const E='evidence/source/bonds/hero15-heart-fetter-raw-details.v1.json',C='canonical/hero-heart-fetter-raw-details.v1.json';
const SOURCE='be61dd6fb14662d70335e833c4c857dda5105f74',SOURCE_HASH='7a150f7fd0658ffc9b05d68b8131a677290ab67710f97a22c4e4c4d78ea42b8a';
const E_DIGEST='52ee4e47d363a68fd8e731ada77e6fecf5e6e49a5932e81dd56dfad3dde9c1bd',C_DIGEST='97b08ea508c274a30d1e9a7c28e83d37100d4e5b468a529a30ebcbd2bb5fe492';
const FIELDS=['MaxLevel','UnlockConditions','HeroHeartFetterSkills','LevelUpMaterials','LevelUpGold','ShownSkillCount'];
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex'),check=(x,m)=>{if(!x)throw new Error(m)},exact=(a,b,m)=>check(JSON.stringify(a)===JSON.stringify(b),m);
export function validateHero15HeartFetterRawDetailsData({evidence,canonical,references,conditions}){
 check(evidence.schemaVersion===1&&evidence.claimType==='hero15-heart-fetter-raw-details'&&evidence.evidenceClass==='A','Heart Fetter detail evidence contract drift');
 exact(evidence.scope,{heroId:15,heartFetterId:15,sourceFields:FIELDS.map(x=>`ConfigDataHeroHeartFetterInfo.${x}`)},'Heart Fetter detail scope drift');
 check(evidence.source.repository==='LuceatLuxVestra42/langrisser-future-guide'&&evidence.source.commit==='6475e63ee23d18adf733756c26a14fa9e3ed662c'&&evidence.source.tree==='08e1e6c2773730e60b258940e31494f68d65f86a'&&evidence.source.path==='data/configdata/ConfigDataHeroHeartFetterInfo.json'&&evidence.source.blobSha1===SOURCE&&evidence.source.sha256===SOURCE_HASH&&evidence.source.recordCount===286,'Heart Fetter source pin drift');
 const rows=evidence.selection?.records;check(Array.isArray(rows)&&sha(rows)===E_DIGEST,'Heart Fetter evidence raw projection changed');
 check(rows.length===1&&rows[0].recordId===15&&rows[0].recordIndex===13&&rows[0].recordLocator==='ConfigDataHeroHeartFetterInfo#ID=15','Heart Fetter record locator drift');
 exact(Object.keys(rows[0].fields),FIELDS,'Heart Fetter raw fields');for(const f of FIELDS){check(rows[0].fieldStates[f]?.state==='PRESENT','Heart Fetter field presence drift');const v=rows[0].fields[f],t=Array.isArray(v)?'array':typeof v;check(rows[0].fieldStates[f].jsonType===t,`Heart Fetter ${f} type drift`);}
 check(evidence.selection.contextOnlyFields?.includes('UnlockSkills_ID')&&evidence.transformation?.sourceBytesCopied===false,'Heart Fetter duplicate-condition boundary drift');
 check(canonical.schemaVersion===1&&canonical.records?.length===1&&sha(canonical.records)===C_DIGEST,'Heart Fetter canonical population or values drift');
 const r=canonical.records[0],s=rows[0];check(r.detailKind==='HEART_FETTER_RAW_DETAIL'&&r.heroId===15&&r.endpointId===15&&r.endpointNamespace==='ConfigDataHeroHeartFetterInfo.ID'&&r.sourceRecordLocator===s.recordLocator&&r.provenance===`${E}#selection/records/0`,'Heart Fetter canonical endpoint/provenance drift');exact(r.fields,s.fields,'Heart Fetter canonical field parity drift');exact(r.fieldStates,s.fieldStates,'Heart Fetter field state parity drift');
 check(references.records?.length===6&&references.records[5].heartFetterId===15,'Existing Fetter references changed');
 check(conditions.records?.length===4&&conditions.records.map(x=>x.skillId).join(',')==='70421,70422,70423,70424','Existing Heart raw condition rows changed');
 check(evidence.limitations.some(x=>x.includes('MANUAL_REVIEW'))&&evidence.limitations.some(x=>x.includes('No ConditionType=7')),'Heart Fetter runtime boundary missing');
 return {endpoints:1,fields:FIELDS.length,existingRawConditionRows:4,conditionType7Meaning:'MANUAL_REVIEW',publication:false};
}
export async function validateHero15HeartFetterRawDetails(root=process.cwd()){const read=async p=>lianaFetterInput(p, JSON.parse(await readFile(resolve(root,p),'utf8')), root);const [evidence,canonical,references,conditions]=await Promise.all([read(E),read(C),read('canonical/hero-fetter-references.v1.json'),read('canonical/hero-heart-fetter-raw-conditions.v1.json')]);const out=validateHero15HeartFetterRawDetailsData({evidence,canonical,references,conditions});process.stdout.write('Hero 15 Heart Fetter raw details: PASS (ID 15; six non-duplicate raw fields; Type 7 remains MANUAL_REVIEW)\n');return out;}

// Only the native CLI reads the unprojected owner and the internal gold claims.
const goldPath = 'evidence/source/bonds/hero3-4-5-7-9-heart-fetter-levelup-gold-raw.v1.json';
const fkPath = 'evidence/source/bonds/hero3-4-5-7-9-fetter-1-3-levelup-materials-raw.v1.json';
const projection = 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json';
const namespace = 'ConfigDataHeroHeartFetterInfo.ID';
const field = 'ConfigDataHeroHeartFetterInfo.LevelUpGold';
const hashBytes = bytes => createHash('sha256').update(bytes).digest('hex');
// Hero ID, HeroInfo row, actual FK, HeroInformation row, Heart ID, Heart row.
const approved = [
  [3, 2, 3, 2, 3, 1],
  [4, 3, 4, 3, 4, 2],
  [5, 4, 5, 4, 5, 3],
  [7, 6, 7, 6, 7, 5],
  [9, 8, 9, 8, 9, 7],
];
const orderedGold = [10000,15000,23000,35000,53000,74000,100000,140000,200000];

async function validateInternalHeartGold() {
  const [ownerBytes, proofBytes, fkBytes, registryBytes, projectedBytes] = await Promise.all(
    [C, goldPath, fkPath, 'canonical/hero-identities.v1.json', projection].map(path => readFile(path)));
  const {internalLevelUpGold: section, ...legacy} = JSON.parse(ownerBytes);
  const {records: claims, ...header} = JSON.parse(proofBytes);
  const fk = JSON.parse(fkBytes);
  const registry = JSON.parse(registryBytes).records;
  const projected = JSON.parse(projectedBytes).records;
  const rows = section?.records;
  check(section?.schemaVersion === 1 && Array.isArray(rows), 'Heart Fetter LevelUpGold section mismatch');
  exact(Object.keys(section), ['schemaVersion','records'], 'Heart Fetter LevelUpGold section keys mismatch');
  const expected = approved.map(([hero, , info, , id]) => [hero, info, id]);
  for (const list of [rows, claims]) {
    check(Array.isArray(list), 'Heart Fetter LevelUpGold records missing');
    exact(list.map(r => [r?.heroId, r?.heroInformationId, r?.endpointId]), expected,
      'Heart Fetter LevelUpGold endpoint set or order mismatch');
  }
  exact(header, {
    schemaVersion:1, repository:fk.repository, commit:fk.commit, sourceDirectory:fk.sourceDirectory,
    sourceFiles:{
      'ConfigDataHeroInfo.json':fk.sourceFiles['ConfigDataHeroInfo.json'],
      'ConfigDataHeroInformationInfo.json':fk.sourceFiles['ConfigDataHeroInformationInfo.json'],
      'ConfigDataHeroHeartFetterInfo.json':{records:286, gitBlobSha1:SOURCE, sha256:SOURCE_HASH},
    },
  }, 'Heart Fetter LevelUpGold source pins mismatch');

  const tuples = [];
  for (const [i, [heroId, hr, heroInformationId, ir, endpointId, physical]] of approved.entries()) {
    const label = 'Hero ' + heroId + ' Heart Fetter ' + endpointId + ' LevelUpGold ';
    const row = rows[i], claim = claims[i];
    const loc = 'data/configdata/ConfigDataHeroHeartFetterInfo.json#/' + physical;
    exact(registry.filter(r => r.heroId === heroId), [{heroId, provenance:projection+'#ID='+heroId}],
      label+'registration mismatch');
    exact(projected[hr], {ID:heroId, Useable:true}, label+'HeroInfo projection mismatch');
    exact(fk.heroInfo[i], {ID:heroId, recordIndex:hr, HeroInformation_ID:heroInformationId,
      foreignKeySourceLocator:'data/configdata/ConfigDataHeroInfo.json#/'+hr+'/HeroInformation_ID'},
      label+'HeroInfo FK mismatch');
    const info = fk.heroInformation[i];
    exact([info.ID, info.recordIndex, info.sourceRecordLocator, claim.heroInfoProvenance],
      [heroInformationId, ir, 'data/configdata/ConfigDataHeroInformationInfo.json#/'+ir, fkPath+'#/heroInfo/'+i],
      label+'HeroInformation attribution mismatch');
    const reference = {sourceLocator:info.sourceRecordLocator+'/HeroHeartFetterId', rawValue:endpointId};
    exact([claim.heroInformationRecordIndex, claim.heartFetterReference], [ir, reference],
      label+'HeroHeartFetterId attribution mismatch');
    check(row.endpointNamespace === namespace && claim.endpointNamespace === namespace,
      label+'endpoint namespace mismatch');
    check(row.sourceRecordLocator === loc && claim.sourceRecordLocator === loc, label+'frozen physical row mismatch');
    const identity = {heroId, heroInformationId, endpointId, endpointNamespace:namespace,
      sourceRecordLocator:loc, sourceField:field};
    exact(row, {...identity, provenance:goldPath+'#/records/'+i, LevelUpGold:row.LevelUpGold},
      label+'owner attribution mismatch');
    exact(row.LevelUpGold, orderedGold, label+'ordered source values mismatch');
    const values = row.LevelUpGold.map((rawGold, j) => {
      tuples.push([heroId, heroInformationId, ir, endpointId, physical, j, rawGold]);
      return {sourceArrayIndex:j, targetLevel:j+2, sourceLocator:loc+'/LevelUpGold/'+j, rawGold};
    });
    exact(claim, {...identity, heroInfoProvenance:fkPath+'#/heroInfo/'+i, heroInformationRecordIndex:ir,
      heartFetterReference:reference, values}, label+'source claim mismatch');
  }
  check(Buffer.byteLength(JSON.stringify(tuples)) === 916 &&
    sha(tuples) === 'd9ee7c957a25aeedcba5d87a4fb9daff871996b53b3116232a1de67aae36f45a',
    'Heart Fetter LevelUpGold ordered tuple mismatch');
  const restored = JSON.stringify(legacy, null, 2) + '\n';
  check(Buffer.byteLength(restored) === 4796 &&
    hashBytes(restored) === 'b50c2cda2723860cb3d8a12d3e9f93b97a71d08d2387932de159220947230ea4',
    'Heart Fetter legacy owner bytes mismatch');
  check(hashBytes(fkBytes) === '62d0113e18a9944396e2af752539449f041bea92c66e041dba5676207e35ee57',
    'Heart Fetter LevelUpGold FK evidence bytes mismatch');
  check(hashBytes(proofBytes) === 'd080055a0150767ab848f7cf47cc1339561294d1bc0b8c202c4ad0256a62a436',
    'Heart Fetter LevelUpGold evidence bytes mismatch');
  check(hashBytes(ownerBytes) === '44e45ca2ab9d43aea95e4afea264334f95c9f8b27113b0e9da646ff16d47cf98',
    'Heart Fetter LevelUpGold owner bytes mismatch');
  console.log('Heroes 3/4/5/7/9 Heart Fetter internal LevelUpGold: PASS (5 Heart Fetter endpoints; 45 ordered raw values; no publication)');
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  try {
    await validateHero15HeartFetterRawDetails();
    await validateInternalHeartGold();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
