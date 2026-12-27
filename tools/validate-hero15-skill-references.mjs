import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const evidencePath='evidence/source/jobs/hero15-job-skill-references.v1.json';
const identityEvidencePath='evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json';
const centralEvidencePath='evidence/source/configdata/hero-15-central-discipline-skill.v1.json';
const canonicalPath='canonical/hero-skill-references.v1.json';
const check=(v,code,msg)=>{if(!v)throw new Error(`Hero 15 Skill reference validation failed [${code}]: ${msg}`)};
const exact=(v,keys,label)=>check(v&&typeof v==='object'&&!Array.isArray(v)&&isDeepStrictEqual(Object.keys(v).sort(),[...keys].sort()),'SCHEMA',`${label} fields drift`);
const read=async(root,path)=>JSON.parse(await readFile(resolve(root,path),'utf8'));
const jobRefs=[
 [150,802,1502,10816,569], [151,803,1512,10805,574], [152,806,1522,10707,579], [153,703,1532,10705,584],
 [154,811,1541,10804,588], [154,811,1543,10807,590], [155,707,1551,6009,593], [155,707,1553,11786,595],
];
const connections=[[150,802,[1501,1502,1503]],[151,803,[1511,1512,1513,1514]],[152,806,[1521,1522,1523,1524]],[153,703,[1531,1532,1533,1534]],[154,811,[1541,1542,1543,1544,1545]],[155,707,[1551,1552,1553,1554,1555]]];
const skills=[10801,10816,10805,10707,10705,10804,10807,6009,11786];

export const lanceCentralEvidence = 'evidence/source/configdata/hero-16-central-discipline-skill.v1.json';
export const lanceDescDigest = '51dfe79791536a5903dd527027c97dc855ad2c9c15c8795a905380482009dc34';
const directPilotScope = "Hero 15: direct HeroInfo Skills_ID, JobLevelInfo GotSkill_ID, and HeroInfo CastingLawSkill_ID references; Hero 16: CastingLawSkill_ID reference only; NORMAL direct HeroInfo Skills_ID pilot: Heroes 4, 14, 18, 22, 24. No equipping, unlock condition, combat effect, or publication claim.";
const singletonContinuationScope = "Hero 15 historical direct HeroInfo Skills_ID, JobLevelInfo GotSkill_ID, and HeroInfo CastingLawSkill_ID references; Hero 16 historical CastingLawSkill_ID reference; NORMAL direct HeroInfo Skills_ID pilot: Heroes 4, 14, 18, 22, 24; NORMAL singleton direct HeroInfo Skills_ID continuation: 29 selected-endpoint references, including Hero 16 Skill 10403. No equipping, unlock condition, combat effect, or publication claim.";
const multiSlotPilotScope = "Hero 15 historical direct HeroInfo Skills_ID, JobLevelInfo GotSkill_ID, and HeroInfo CastingLawSkill_ID references; Hero 16 historical CastingLawSkill_ID reference; NORMAL direct HeroInfo Skills_ID pilot: Heroes 4, 14, 18, 22, 24; NORMAL singleton direct HeroInfo Skills_ID continuation: 29 selected-endpoint references, including Hero 16 Skill 10403; NORMAL multi-slot HeroInfo Skills_ID pilot: six selected-endpoint edges for five Heroes. No equipping, unlock condition, combat effect, or publication claim.";
export const sharedSkillReferenceScope = "Hero 15 historical direct HeroInfo Skills_ID, JobLevelInfo GotSkill_ID, and HeroInfo CastingLawSkill_ID references; Hero 16 historical CastingLawSkill_ID reference; NORMAL direct HeroInfo Skills_ID pilot: Heroes 4, 14, 18, 22, 24; NORMAL singleton direct HeroInfo Skills_ID continuation: 29 selected-endpoint references, including Hero 16 Skill 10403; NORMAL multi-slot HeroInfo Skills_ID pilot: six selected-endpoint edges for five Heroes; NORMAL multi-slot HeroInfo Skills_ID completion: one final selected-endpoint edge for one Hero. No equipping, unlock condition, combat effect, or publication claim.";

export function lanceCentralSource(evidence) {
  const { source, heroInfo, skillInfo } = evidence;
  if (evidence.schemaVersion !== 1 || source.repository !== 'LuceatLuxVestra42/langrisser-future-guide'
      || source.commit !== '6475e63ee23d18adf733756c26a14fa9e3ed662c'
      || source.tree !== '08e1e6c2773730e60b258940e31494f68d65f86a'
      || heroInfo.sha256 !== '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b'
      || skillInfo.sha256 !== '2ff6d67e8c010037597928bccd2dc7b4b9abc0d2a78c9705d816c8218df3e741'
      || heroInfo.path !== 'data/configdata/ConfigDataHeroInfo.json' || heroInfo.locator !== '#/15'
      || heroInfo.gitBlobSha1 !== '728daab3370f0c7779449663ea02e638677944d4'
      || skillInfo.path !== 'data/configdata/ConfigDataSkillInfo.json' || skillInfo.locator !== '#/20260'
      || skillInfo.gitBlobSha1 !== 'dbd7f8f94702bb43d2ceb0091e9755c9aebaed19') throw new Error('Lance central source locator mismatch');
  if (!isDeepStrictEqual(heroInfo.rawRecord, { ID: 16, CastingLawSkill_ID: 90092 })) throw new Error('Lance central source FK mismatch');
  const { ID, Name, Desc } = skillInfo.rawRecord;
  if (!isDeepStrictEqual(Object.keys(skillInfo.rawRecord).sort(), ['Desc', 'ID', 'Name'])
      || ID !== heroInfo.rawRecord.CastingLawSkill_ID || Name !== '长驰锐骑'
      || createHash('sha256').update(Desc).digest('hex') !== lanceDescDigest) throw new Error('Lance central source identity mismatch');
  const locator = lanceCentralEvidence + '#skillInfo/rawRecord';
  return {
    reference: {
      heroId: heroInfo.rawRecord.ID, skillId: ID, referenceKind: 'HERO_CENTRAL_DISCIPLINE_SKILL_REFERENCE',
      sourceField: 'ConfigDataHeroInfo.CastingLawSkill_ID', endpointNamespace: 'ConfigDataSkillInfo.ID',
      provenance: { reference: lanceCentralEvidence + '#heroInfo/rawRecord/CastingLawSkill_ID', endpoint: 'canonical/skills.v1.json#skillId=' + ID },
    },
    identity: { skillId: ID, nameCn: Name, descriptionCn: Desc,
      provenance: { identity: locator + '/ID', name: locator + '/Name', description: locator + '/Desc' } },
  };
}

export function expectedLianaSkillReferences() {
 const expectedCanonical=[];
 expectedCanonical.push({referenceKind:'HERO_DIRECT_SKILL_REFERENCE',heroId:15,skillId:10801,sourceField:'ConfigDataHeroInfo.Skills_ID',endpointNamespace:'ConfigDataSkillInfo.ID',provenance:{reference:`${evidencePath}#references/0`,endpoint:'canonical/skills.v1.json#skillId=10801'}});
 for(let i=0;i<jobRefs.length;i++){
  const [cid,jid,lid,sid]=jobRefs[i];
  expectedCanonical.push({referenceKind:'JOB_LEVEL_SKILL_ACQUISITION',heroId:15,jobConnectionId:cid,jobId:jid,jobLevelId:lid,skillId:sid,sourceField:'ConfigDataJobLevelInfo.GotSkill_ID',endpointNamespace:'ConfigDataSkillInfo.ID',provenance:{reference:`${evidencePath}#references/${i+1}`,endpoint:`canonical/skills.v1.json#skillId=${sid}`}});
 }
 expectedCanonical.push({
  referenceKind:'HERO_CENTRAL_DISCIPLINE_SKILL_REFERENCE',heroId:15,skillId:90089,
  sourceField:'ConfigDataHeroInfo.CastingLawSkill_ID',endpointNamespace:'ConfigDataSkillInfo.ID',
  provenance:{reference:`${centralEvidencePath}#heroInfo/rawRecord/CastingLawSkill_ID`,endpoint:`canonical/skills.v1.json#skillId=90089`}
 });
 return expectedCanonical;
}

export async function validateHero15SkillReferences(root=process.cwd()){
 const [e,idEvidence,canonicalBytes,skillsCanon,heroJobs,rawStats,advancement,talent,centralEvidence,heroIdentities]=await Promise.all([
  read(root,evidencePath),read(root,identityEvidencePath),readFile(resolve(root,canonicalPath)),read(root,'canonical/skills.v1.json'),read(root,'canonical/hero-job-relations.v1.json'),read(root,'canonical/hero-job-level-raw-stats.v1.json'),read(root,'canonical/hero-job-advancement-relations.v1.json'),read(root,'canonical/hero-talent-star-skills.v1.json'),
  read(root,centralEvidencePath),read(root,'canonical/hero-identities.v1.json')
 ]);
 const canonical=JSON.parse(canonicalBytes);
 exact(e,['schemaVersion','responsibility','scope','sourceSnapshot','protobufFieldContract','meaningEvidence','heroInfoSource','jobConnectionEndpointSource','jobLevelSource','references','endpointNamespace','endpointEvidencePath','claimEvidence','canonical','generated','publicationApproval','productionRuntimeDependency'],'Evidence');
 check(e.schemaVersion===1&&e.responsibility==='hero15-skill-source-references','EVIDENCE','Evidence owner/scope drift');
 check(e.scope?.heroId===15&&e.scope?.claim==='Direct HeroInfo Skill_ID reference plus JobLevelInfo GotSkill_ID references for explicitly related Hero 15 JobConnections 150–155.','SCOPE','Hero reference scope drift');
 check(isDeepStrictEqual(e.sourceSnapshot,{commit:'6475e63ee23d18adf733756c26a14fa9e3ed662c',tree:'08e1e6c2773730e60b258940e31494f68d65f86a'}),'SOURCE_PIN','Pinned source snapshot changed');
 check(e.protobufFieldContract?.path==='data/metadata/dump.cs'&&e.protobufFieldContract.gitBlobSha1==='201bc8004792d13c52a26afc79f73e5ed8d1c2ac'
  &&e.protobufFieldContract.sha256==='15f2030df8a0d3f9363adfe67113b01065eb70166c13a08f04a96d5e5edb2e31'
  &&e.protobufFieldContract.heroInfoSkillsIdFieldNumber===19&&e.protobufFieldContract.jobLevelGotSkillIdFieldNumber===28&&e.protobufFieldContract.skillInfoIdFieldNumber===2,
  'FIELD_CONTRACT','Protobuf field namespace/number pin changed');
 check(e.meaningEvidence?.predecessorContract?.path==='data/hero-skill-acquisition-stage4-4.v1.json'
  &&e.meaningEvidence.predecessorContract.gitBlobSha1==='afdabed9f82a401f50ed344e5ee4877bbc024f9c'
  &&e.meaningEvidence.predecessorContract.status==='validated-review','MEANING','Source meaning contract changed');
 const hp=e.heroInfoSource;
 check(hp?.repository==='LuceatLuxVestra42/langrisser-future-guide'&&hp.commit===e.sourceSnapshot.commit&&hp.tree===e.sourceSnapshot.tree
  &&hp.path==='data/configdata/ConfigDataHeroInfo.json'&&hp.gitBlobSha1==='728daab3370f0c7779449663ea02e638677944d4'
  &&hp.sha256==='2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b'
  &&hp.sourceRecordIndex===14&&hp.recordLocator.endsWith('#ID=15')
  &&isDeepStrictEqual(hp.selectedFields,{ID:15,Skills_ID:[10801]}),'HERO_SOURCE','Hero direct reference source changed');
 const connEvidence=e.jobConnectionEndpointSource;
 check(connEvidence?.evidencePath==='evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-15-job-level-raw-stats.v1.json'
  &&connEvidence.source?.gitBlobSha1==='cdad8d6fda6edd30c92fbcda53e0f63af1903139','CONNECTION_ENDPOINT','JobConnection source pin changed');
 check(Array.isArray(connEvidence.records)&&isDeepStrictEqual(connEvidence.records.map(r=>[r.ID,r.Job_ID,r.JobLevels_ID]),connections),'CONNECTION_ENDPOINT','Hero 15 Connection→Job/Level endpoints changed');
 const levelSource=e.jobLevelSource;
 check(levelSource?.repository==='LuceatLuxVestra42/langrisser-future-guide'&&levelSource.commit===e.sourceSnapshot.commit&&levelSource.tree===e.sourceSnapshot.tree
  &&levelSource.path==='data/configdata/ConfigDataJobLevelInfo.json'&&levelSource.gitBlobSha1==='e9c978f78a96372db6e7b142512b69a8d0ab3182'
  &&levelSource.sha256==='0f02531a2b4244683b6a56f7d7b8ce607bf454f324a45312f20569983d2ed948'
  &&levelSource.fieldNumber===28,'JOBLEVEL_SOURCE','JobLevel source pin changed');
 check(Array.isArray(levelSource.selectedRecords)&&levelSource.selectedRecords.length===8,'JOBLEVEL_RECORDS','Expected exactly eight nonzero GotSkill_ID records');
 check(Array.isArray(e.references)&&e.references.length===9,'REFERENCE_COUNT','Expected one HeroInfo and eight JobLevel references');
 const heroRef=e.references[0];
 check(isDeepStrictEqual(heroRef,{referenceKind:'HERO_DIRECT_SKILL_REFERENCE',heroId:15,skillId:10801,sourceRecordLocator:'data/configdata/ConfigDataHeroInfo.json#ID=15',fieldLocator:'data/configdata/ConfigDataHeroInfo.json#arrayIndex=14/Skills_ID[0]',fieldNumber:19}),'HERO_REFERENCE','Direct Hero reference changed');
 for(let i=0;i<jobRefs.length;i++){
  const [cid,jid,lid,sid,index]=jobRefs[i], row=e.references[i+1], selected=levelSource.selectedRecords[i];
  check(row.referenceKind===undefined,'REFERENCE_SCHEMA','Job reference unexpectedly contains unrecognized fields');
  exact(row,['heroId','jobConnectionId','jobId','jobLevelId','skillId','sourceRecordIndex','sourceRecordLocator','fieldLocator'],'Job reference evidence');
  check(row.heroId===15&&row.jobConnectionId===cid&&row.jobId===jid&&row.jobLevelId===lid&&row.skillId===sid&&row.sourceRecordIndex===index
   &&row.sourceRecordLocator===`data/configdata/ConfigDataJobLevelInfo.json#ID=${lid}`
   &&row.fieldLocator===`data/configdata/ConfigDataJobLevelInfo.json#arrayIndex=${index}/GotSkill_ID`
   &&selected.sourceRecordIndex===index&&selected.sourceRecordLocator===row.sourceRecordLocator
   &&isDeepStrictEqual(selected.rawRecord,{ID:lid,GotSkill_ID:sid})&&selected.fieldLocator===row.fieldLocator,
   'JOBLEVEL_REFERENCE',`JobLevel reference ${lid} differs from exact Source projection`);
  check(connections.find(c=>c[0]===cid)[2].includes(lid),'JOBLEVEL_CONTEXT',`JobLevel ${lid} is not included by Connection ${cid}`);
 }
 check(e.endpointNamespace==='ConfigDataSkillInfo.ID'&&e.endpointEvidencePath===identityEvidencePath,'SKILL_NAMESPACE','Skill endpoint namespace changed');
 check(e.canonical===false&&e.generated===false&&e.publicationApproval===false&&e.productionRuntimeDependency===false,'BOUNDARY','Evidence cannot approve/publicize or runtime-depend');
 const idRows=new Map(idEvidence.records.map(r=>[r.rawRecord.ID,r.rawRecord]));
 const skillRows=new Map(skillsCanon.records.map(r=>[r.skillId,r]));
 check(skillsCanon.records.length>=51&&skills.length===9,'SKILL_ENDPOINT','Skill Identity endpoints for the nine existing Hero 15 references are unavailable');
 check(heroJobs.records.filter(r=>r.heroId===15).length===6&&isDeepStrictEqual(heroJobs.records.filter(r=>r.heroId===15).map(r=>r.jobId),[802,803,806,703,811,707]),'HERO_JOB_PARITY','Hero 15 Job membership changed');
 const stats15=rawStats.records.filter(r=>r.heroId===15);
 check(stats15.length===25,'JOBLEVEL_BASELINE','Hero 15 existing JobLevel raw-stat population changed');
 const statsIds=new Set(stats15.map(r=>r.jobLevelId));
 check(advancement.records.filter(r=>r.heroId===15).length===5,'ADVANCEMENT_BASELINE','Hero 15 direct advancement population changed');
 check(talent.records.filter(r=>[6,8,15].includes(r.heroId)).length===12,'TALENT_BASELINE','Existing Talent reference population changed');
 exact(centralEvidence,['schemaVersion','source','heroInfo','skillInfo','fieldContract','predecessorResolver','claimEvidence','transformation','scope','limitation','productionRuntimeDependency'],'Central Discipline Evidence');
 const { heroInfo, skillInfo, fieldContract, predecessorResolver } = centralEvidence;
 check(centralEvidence.schemaVersion===1
  && isDeepStrictEqual(centralEvidence.source,{repository:hp.repository,commit:hp.commit,tree:hp.tree,snapshotDate:'2026-09-02T01:45:21Z'})
  && isDeepStrictEqual(heroInfo,{
   path:hp.path,gitBlobSha1:hp.gitBlobSha1,sha256:hp.sha256,sourceRecordIndex:14,recordLocator:hp.recordLocator,
   fieldLocator:`${hp.recordLocator}/CastingLawSkill_ID`,rawRecord:{ID:15,CastingLawSkill_ID:90089}
  }),'CENTRAL_SOURCE','HeroInfo CastingLawSkill_ID evidence or source pin changed');
 check(isDeepStrictEqual(fieldContract,{
  path:e.protobufFieldContract.path,gitBlobSha1:e.protobufFieldContract.gitBlobSha1,sha256:e.protobufFieldContract.sha256,
  heroInfoCastingLawSkillIdFieldNumber:39,skillInfoIdFieldNumber:e.protobufFieldContract.skillInfoIdFieldNumber
 }) && isDeepStrictEqual(predecessorResolver,{
  commit:'57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff',path:'scripts/build_hero_stage5_2_exclusive_central.cjs',
  gitBlobSha1:'6b2937145f44e10a36435572be0385d76bae0c8d',locator:'centralDiscipline.resolver',
  namespace:'ConfigDataHeroInfo.CastingLawSkill_ID -> ConfigDataSkillInfo.ID'
 }) && isDeepStrictEqual(centralEvidence.claimEvidence,{sourceFields:'A',endpointNamespace:'B'})
  && centralEvidence.productionRuntimeDependency===false,'CENTRAL_NAMESPACE','Field or resolver contract changed');
 const { ID: heroId, CastingLawSkill_ID: centralSkillId } = heroInfo.rawRecord;
 check(heroIdentities.records.filter((row)=>row.heroId===heroId).length===1
  && skillInfo.rawRecord.ID===centralSkillId
  && skillsCanon.records.filter((row)=>row.skillId===centralSkillId).length===1,
  'CENTRAL_ENDPOINT','Hero or Skill Identity endpoint missing, duplicated, or mismatched');
 const expectedCanonical = expectedLianaSkillReferences();
 const lance = lanceCentralSource(await read(root, lanceCentralEvidence));
 check(heroIdentities.records.filter(row => row.heroId === lance.reference.heroId).length === 1 && skillRows.has(lance.reference.skillId), 'CENTRAL_ENDPOINT', 'Lance central discipline endpoint missing');
 expectedCanonical.push(lance.reference);
 exact(canonical,['schemaVersion','scope','records'],'Canonical');
 check(canonical.schemaVersion===1&&canonical.scope===sharedSkillReferenceScope
  &&Array.isArray(canonical.records)&&isDeepStrictEqual(canonical.records.slice(0,expectedCanonical.length),expectedCanonical),
  'CANONICAL',canonicalMismatch);
 for(const id of skills){check(idRows.has(id)&&skillRows.has(id),'SKILL_ENDPOINT',`SkillInfo endpoint ${id} missing`)}
 for(const r of expectedCanonical){
  if(r.referenceKind==='JOB_LEVEL_SKILL_ACQUISITION'){
   check(statsIds.has(r.jobLevelId),'JOBLEVEL_ENDPOINT',`JobLevel endpoint ${r.jobLevelId} missing from existing admitted set`);
   const s=stats15.find(x=>x.jobLevelId===r.jobLevelId);
   check(s?.jobConnectionId===r.jobConnectionId&&s?.jobId===r.jobId,'JOBLEVEL_CONTEXT',`JobLevel ${r.jobLevelId} maps to wrong Hero/Connection/Job context`);
  }
 }
 console.log('Hero 15 Skill reference validation: PASS (references=11; HeroDirect=1; JobLevelGotSkill=8; CentralDiscipline=2; no publication)');
 const pilotView = { ...canonical, scope: directPilotScope, records: canonical.records.slice(0, 16) };
 await validateDirectBatch(root, pilotView, Buffer.from(JSON.stringify(pilotView, null, 2) + '\n'), expectedCanonical,
   heroIdentities, skillsCanon, idEvidence, directPilot, pilotProofPath, pilotCheck,
   'c91f965542599f9929e179cea177c44dd6ee1c43747ae4e3ee2d7128b88a3646', '605e250050ac693b73ea52ea35ffabf9fb3a567c724a97d18ecfcecaca34c963');
 // The first 16 exact rows are verified before loading the continuation proof.
 const singletonView = { ...canonical, scope: singletonContinuationScope, records: canonical.records.slice(0, 45) };
 await validateDirectBatch(root, singletonView, Buffer.from(JSON.stringify(singletonView, null, 2) + '\n'), pilotView.records,
   heroIdentities, skillsCanon, idEvidence, directContinuation, continuationProofPath, continuationCheck,
   '2d6014fed321750f1f59cf0fa21725c660785c15d893e33725662c257691677c', 'aac55ba198cb2c9fb73f4de67830ce8e151a5f0ee1a9eb9289c062d7fb201a0e');
 const multiSlotView = { ...canonical, scope: multiSlotPilotScope, records: canonical.records.slice(0, 51) };
 await validateDirectBatch(root, multiSlotView, Buffer.from(JSON.stringify(multiSlotView, null, 2) + '\n'), singletonView.records,
   heroIdentities, skillsCanon, idEvidence, multiSlotPilot, multiSlotProofPath, multiSlotCheck,
   '2363a00ff33613662f91058b9703902a8d30200bdb6e334390aeee0469754d3c', '02d66a2df9fa66d13a485c40954b6908410176e33456bb034ad62a3f6dafd924', true);
 await validateDirectBatch(root, canonical, canonicalBytes, multiSlotView.records,
   heroIdentities, skillsCanon, idEvidence, multiSlotFinal, multiSlotFinalProofPath, multiSlotFinalCheck,
   '72fa25bec0c12d650ebd83baf740f3e0c1cda57415b67da7e7cc166901d894ac', '9caf7fcd3fe5ec93c51be6378f82d5b666b2d98a476b7900a41c7319062a2736', true);
 console.log('NORMAL direct Skill reference pilot: PASS (five Heroes; five references; existing selected endpoints)');
 console.log('NORMAL direct Skill reference continuation: PASS (29 Heroes; 29 references; existing selected endpoints)');
 console.log('NORMAL direct Skill multi-slot pilot: PASS (five Heroes; six references; existing selected endpoints)');
 console.log('NORMAL direct Skill multi-slot completion: PASS (one Hero; one reference; existing selected endpoint)');
}

const canonicalMismatch = 'Canonical references differ from independently pinned source references';
const pilotProofPath = 'evidence/source/configdata/hero-direct-skill-references-normal-pilot-4-14-18-22-24.v1.json';
const lanceOrdinaryPath = 'evidence/source/configdata/hero-16-ordinary-skills.v1.json';
const pilotHeroSource = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
  path: 'data/configdata/ConfigDataHeroInfo.json',
  bytes: 16894185,
  sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b',
  gitBlob: '728daab3370f0c7779449663ea02e638677944d4',
};

// The two physical source indices are independent of the existing evidence ordinal.
const directPilot = [
  { heroId: 4,  heroIndex: 3,  skillId: 10801, skillIndex: 1913, evidence: identityEvidencePath, ordinal: 0 },
  { heroId: 14, heroIndex: 13, skillId: 10401, skillIndex: 1862, evidence: lanceOrdinaryPath,    ordinal: 0 },
  { heroId: 18, heroIndex: 17, skillId: 10705, skillIndex: 1894, evidence: identityEvidencePath, ordinal: 4 },
  { heroId: 22, heroIndex: 21, skillId: 10707, skillIndex: 1896, evidence: identityEvidencePath, ordinal: 3 },
  { heroId: 24, heroIndex: 23, skillId: 10311, skillIndex: 1852, evidence: lanceOrdinaryPath,    ordinal: 1 },
];

function pilotCheck(condition, code, message) {
  if (!condition) throw new Error(`NORMAL direct Skill reference pilot failed [${code}]: ${message}`);
}

const continuationProofPath = 'evidence/source/configdata/hero-direct-skill-references-normal-selected-singleton29.v1.json';
const directContinuation = [
  {"heroId":16,"heroIndex":15,"skillId":10403,"skillIndex":1864,"ordinal":2,"evidence":"evidence/source/configdata/hero-16-ordinary-skills.v1.json"},
  {"heroId":29,"heroIndex":28,"skillId":10801,"skillIndex":1913,"ordinal":0,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":30,"heroIndex":29,"skillId":10707,"skillIndex":1896,"ordinal":3,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":31,"heroIndex":30,"skillId":10801,"skillIndex":1913,"ordinal":0,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":43,"heroIndex":42,"skillId":10801,"skillIndex":1913,"ordinal":0,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":52,"heroIndex":51,"skillId":10401,"skillIndex":1862,"ordinal":0,"evidence":"evidence/source/configdata/hero-16-ordinary-skills.v1.json"},
  {"heroId":61,"heroIndex":60,"skillId":10707,"skillIndex":1896,"ordinal":3,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":66,"heroIndex":65,"skillId":10403,"skillIndex":1864,"ordinal":2,"evidence":"evidence/source/configdata/hero-16-ordinary-skills.v1.json"},
  {"heroId":74,"heroIndex":72,"skillId":10801,"skillIndex":1913,"ordinal":0,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":75,"heroIndex":73,"skillId":10707,"skillIndex":1896,"ordinal":3,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":81,"heroIndex":79,"skillId":10801,"skillIndex":1913,"ordinal":0,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":84,"heroIndex":82,"skillId":10707,"skillIndex":1896,"ordinal":3,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":96,"heroIndex":93,"skillId":10801,"skillIndex":1913,"ordinal":0,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":100,"heroIndex":97,"skillId":10705,"skillIndex":1894,"ordinal":4,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":105,"heroIndex":102,"skillId":10705,"skillIndex":1894,"ordinal":4,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":109,"heroIndex":105,"skillId":10801,"skillIndex":1913,"ordinal":0,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":111,"heroIndex":107,"skillId":10705,"skillIndex":1894,"ordinal":4,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":120,"heroIndex":115,"skillId":10801,"skillIndex":1913,"ordinal":0,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":127,"heroIndex":122,"skillId":10401,"skillIndex":1862,"ordinal":0,"evidence":"evidence/source/configdata/hero-16-ordinary-skills.v1.json"},
  {"heroId":99165,"heroIndex":147,"skillId":10707,"skillIndex":1896,"ordinal":3,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":99168,"heroIndex":150,"skillId":10801,"skillIndex":1913,"ordinal":0,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":99171,"heroIndex":153,"skillId":10705,"skillIndex":1894,"ordinal":4,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":99196,"heroIndex":178,"skillId":10707,"skillIndex":1896,"ordinal":3,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":99199,"heroIndex":181,"skillId":10707,"skillIndex":1896,"ordinal":3,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":99203,"heroIndex":185,"skillId":10705,"skillIndex":1894,"ordinal":4,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":99220,"heroIndex":202,"skillId":10707,"skillIndex":1896,"ordinal":3,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":99229,"heroIndex":211,"skillId":10801,"skillIndex":1913,"ordinal":0,"evidence":"evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json"},
  {"heroId":99254,"heroIndex":236,"skillId":10401,"skillIndex":1862,"ordinal":0,"evidence":"evidence/source/configdata/hero-16-ordinary-skills.v1.json"},
  {"heroId":99282,"heroIndex":264,"skillId":10401,"skillIndex":1862,"ordinal":0,"evidence":"evidence/source/configdata/hero-16-ordinary-skills.v1.json"},
];

function continuationCheck(condition, code, message) {
  // Retain the legacy owner's first byte diagnostic for raw owner-only mutations.
  if (code === 'BYTES' && message === 'Canonical references bytes differ') return pilotCheck(condition, code, message);
  if (!condition) throw new Error(`NORMAL direct Skill reference continuation failed [${code}]: ${message}`);
}

const multiSlotProofPath = 'evidence/source/configdata/hero-direct-skill-references-normal-selected-multislot-pilot.v1.json';
const multiSlotPilot = [{"heroId": 99222, "heroIndex": 204, "skillId": 6009, "skillIndex": 1805, "evidence": "evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json", "ordinal": 7, "sourceSkillSlot": 1, "rawSkills": [10803, 6009, 10717]}, {"heroId": 99232, "heroIndex": 214, "skillId": 10801, "skillIndex": 1913, "evidence": "evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json", "ordinal": 0, "sourceSkillSlot": 0, "rawSkills": [10801, 12668]}, {"heroId": 99246, "heroIndex": 228, "skillId": 10401, "skillIndex": 1862, "evidence": "evidence/source/configdata/hero-16-ordinary-skills.v1.json", "ordinal": 0, "sourceSkillSlot": 1, "rawSkills": [13003, 10401, 10418]}, {"heroId": 99246, "heroIndex": 228, "skillId": 10418, "skillIndex": 1876, "evidence": "evidence/source/configdata/hero-16-ordinary-skills.v1.json", "ordinal": 8, "sourceSkillSlot": 2, "rawSkills": [13003, 10401, 10418]}, {"heroId": 99277, "heroIndex": 259, "skillId": 10105, "skillIndex": 1810, "evidence": "evidence/source/configdata/hero-16-ordinary-skills.v1.json", "ordinal": 6, "sourceSkillSlot": 2, "rawSkills": [10208, 5024, 10105]}, {"heroId": 99285, "heroIndex": 267, "skillId": 10804, "skillIndex": 1916, "evidence": "evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json", "ordinal": 5, "sourceSkillSlot": 1, "rawSkills": [13169, 10804, 10704]}];
function multiSlotCheck(condition, code, message) {
  if (code === 'BYTES' && message === 'Canonical references bytes differ') return pilotCheck(condition, code, message);
  if (!condition) throw new Error(`NORMAL direct Skill multi-slot pilot failed [${code}]: ${message}`);
}

const multiSlotFinalProofPath = 'evidence/source/configdata/hero-direct-skill-references-normal-selected-multislot-final1.v1.json';
const multiSlotFinal = [{"heroId": 99286, "heroIndex": 268, "skillId": 10403, "skillIndex": 1864, "evidence": "evidence/source/configdata/hero-16-ordinary-skills.v1.json", "ordinal": 2, "sourceSkillSlot": 2, "rawSkills": [10208, 13178, 10403]}];
function multiSlotFinalCheck(condition, code, message) {
  if (code === 'BYTES' && message === 'Canonical references bytes differ') return pilotCheck(condition, code, message);
  if (!condition) throw new Error(`NORMAL direct Skill multi-slot completion failed [${code}]: ${message}`);
}

async function validateDirectBatch(root, canonical, canonicalBytes, historical, heroes, catalog, liana, selection, proofPath, guard, proofDigest, ownerDigest, multiSlot = false) {
  const proofBytes = await readFile(resolve(root, proofPath)).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    guard(false, 'LOAD', 'Pilot proof missing');
  });
  let proof;
  try {
    proof = JSON.parse(proofBytes);
  } catch {
    guard(false, 'LOAD', 'Pilot proof JSON invalid');
  }
  const fields = (object, keys) => object && typeof object === 'object' && !Array.isArray(object)
    && isDeepStrictEqual(Object.keys(object).sort(), keys.sort());
  guard(fields(proof, ['schemaVersion', 'source', 'records']) && proof.schemaVersion === 1
    && fields(proof.source, Object.keys(pilotHeroSource)) && Array.isArray(proof.records)
    && proof.records.every(row => fields(row, multiSlot ? ['heroSourceRecordIndex', 'sourceSkillSlot', 'fieldLocator', 'rawRecord'] : ['heroSourceRecordIndex', 'fieldLocator', 'rawRecord'])
      && fields(row.rawRecord, ['ID', 'Skills_ID']) && Array.isArray(row.rawRecord.Skills_ID)),
    'SCHEMA', 'Pilot proof fields differ');
  guard(isDeepStrictEqual(proof.source, pilotHeroSource), 'SOURCE', 'HeroInfo source pin differs');
  guard(isDeepStrictEqual(proof.records.map(row => row.rawRecord),
    selection.map(({ heroId, skillId, rawSkills }) => ({ ID: heroId, Skills_ID: multiSlot ? rawSkills : [skillId] }))),
    'SET', 'Ordered Hero and Skill pairs differ');
  for (const [i, { heroId, heroIndex, sourceSkillSlot, skillId }] of selection.entries()) {
    const row = proof.records[i];
    const slot = multiSlot ? sourceSkillSlot : 0;
    guard(row.heroSourceRecordIndex === heroIndex && row.fieldLocator === `/${heroIndex}/Skills_ID/${slot}`
      && (!multiSlot || (Number.isInteger(row.sourceSkillSlot) && row.sourceSkillSlot === slot
        && row.rawRecord.Skills_ID[slot] === skillId)),
      'LOCATOR', `HeroInfo physical locator differs for Hero ${heroId}`);
  }

  const lance = await read(root, lanceOrdinaryPath).catch(() => null);
  const skillPath = 'data/configdata/ConfigDataSkillInfo.json';
  const skillBlob = 'dbd7f8f94702bb43d2ceb0091e9755c9aebaed19';
  const frozen = source => source?.repository === pilotHeroSource.repository && source.commit === pilotHeroSource.commit;
  const lianaPinned = frozen(liana.source) && liana.source.path === skillPath && liana.source.gitBlobSha1 === skillBlob;
  const lancePinned = frozen(lance) && lance.files?.Skill?.path === skillPath && lance.files.Skill.blob === skillBlob
    && Array.isArray(lance.skills);
  for (const { heroId, skillId, skillIndex, evidence, ordinal } of selection) {
    const selectedHeroes = heroes.records.filter(row => row.heroId === heroId);
    guard(selectedHeroes.length === 1 && selectedHeroes[0].provenance ===
      `evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=${heroId}`,
      'ENDPOINT', `Hero identity differs for Hero ${heroId}`);
    const selectedSkills = catalog.records.filter(row => row.skillId === skillId);
    const fromLance = evidence === lanceOrdinaryPath;
    const identity = fromLance ? `${evidence}#/skills/${ordinal}/ID` : `${evidence}#ID=${skillId}`;
    guard(selectedSkills.length === 1 && selectedSkills[0].provenance?.identity === identity,
      'ENDPOINT', `Selected Skill identity differs for Hero ${heroId}`);
    const origin = fromLance ? lance?.skills?.[ordinal] : liana.records[ordinal];
    guard(fromLance
      ? lancePinned && origin?.ID === skillId && origin.index === skillIndex
      : lianaPinned && origin?.rawRecord.ID === skillId && origin.sourceRecordIndex === skillIndex
        && origin.sourceRecordLocator === `${skillPath}#ID=${skillId}`,
      'ENDPOINT', `Selected Skill source origin differs for Hero ${heroId}`);
  }
  const suffix = selection.map(({ heroId, skillId, sourceSkillSlot }, i) => ({
    referenceKind: 'HERO_DIRECT_SKILL_REFERENCE', heroId, skillId,
    sourceField: 'ConfigDataHeroInfo.Skills_ID', endpointNamespace: 'ConfigDataSkillInfo.ID',
    provenance: {
      reference: `${proofPath}#/records/${i}/rawRecord/Skills_ID/${multiSlot ? sourceSkillSlot : 0}`,
      endpoint: `canonical/skills.v1.json#skillId=${skillId}`,
    },
  }));
  check(isDeepStrictEqual(canonical.records, [...historical, ...suffix]), 'CANONICAL', canonicalMismatch);
  const digest = bytes => createHash('sha256').update(bytes).digest('hex');
  guard(digest(proofBytes) === proofDigest,
    'BYTES', 'Pilot proof bytes differ');
  guard(digest(canonicalBytes) === ownerDigest,
    'BYTES', 'Canonical references bytes differ');
}

// The CLI also checks the internal Normal JobLevel references in the approved evidence packets.
const acquisitionCanonical = 'canonical/hero-job-level-skill-acquisition-references-internal.v1.json';
const acquisitionEvidence = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-3-7.v1.json';
const internalStatsEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-3-4-5-7-9.v1.json';
const fourthStatsEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-54-84.v1.json';
const matthewStatsEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-matthew.v1.json';
const eighthStatsEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-99251-99287.v1.json';
const seventhStatsEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-99201-99250.v1.json';
const sixthStatsEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-139-99200.v1.json';
const fifthStatsEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-85-138.v1.json';
const thirdStatsEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-22-53.v1.json';
const nextStatsEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-10-11-12-13-14-17-18-19-20-21.v1.json';
const primaryStatsLevels = 'evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-6-8-raw-stats.v1.json';
const primaryStatsConnections = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-5-6-8.json';
const acquisitionScope = 'Internal raw GotSkill_ID references from the Normal JobLevel slots of Heroes 1, 3–14, 17–45, 47–49, 51–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99287 to ConfigDataSkillInfo.ID.';
const acquisitionSource = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  files: [
    { path: 'data/configdata/ConfigDataHeroInfo.json', blob: '728daab3370f0c7779449663ea02e638677944d4', sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b' },
    { path: 'data/configdata/ConfigDataJobConnectionInfo.json', blob: 'cdad8d6fda6edd30c92fbcda53e0f63af1903139', sha256: '990009e6d751920173a7ec5aea47a8c89954aa7dacb7ef13c9ab40bbc6b6bb3a' },
    { path: 'data/configdata/ConfigDataJobLevelInfo.json', blob: 'e9c978f78a96372db6e7b142512b69a8d0ab3182', sha256: '0f02531a2b4244683b6a56f7d7b8ce607bf454f324a45312f20569983d2ed948' },
    { path: 'data/configdata/ConfigDataSkillInfo.json', blob: 'dbd7f8f94702bb43d2ceb0091e9755c9aebaed19', sha256: '2ff6d67e8c010037597928bccd2dc7b4b9abc0d2a78c9705d816c8218df3e741' },
  ],
};
const acquisitionField = {
  path: 'data/metadata/dump.cs', blob: '201bc8004792d13c52a26afc79f73e5ed8d1c2ac',
  sha256: '15f2030df8a0d3f9363adfe67113b01065eb70166c13a08f04a96d5e5edb2e31',
  field: 'ConfigDataJobLevelInfo.GotSkill_ID', fieldNumber: 28, resolver: 'm_gotSkillInfo',
  endpoint: 'ConfigDataSkillInfo.ID', endpointFieldNumber: 2,
  meaningSource: { path: 'data/hero-skill-acquisition-stage4-4.v1.json', blob: 'afdabed9f82a401f50ed344e5ee4877bbc024f9c', status: 'validated-review' },
};
// Positive source slots: [JobLevel ID, Skill ID, physical SkillInfo row].
const pilotPacket = {
  path: acquisitionEvidence,
  heroes: [3, 4, 5, 6, 7],
  positiveSlots: [
    [312, 10113, 1816], [322, 10301, 1841], [332, 10102, 1807], [342, 5015, 1779],
    [351, 11817, 3286], [353, 10207, 1828], [361, 12047, 2090], [363, 11749, 1991],
    [412, 6004, 1800], [422, 6009, 1805], [432, 10811, 1926], [442, 6005, 1801],
    [451, 10708, 1897], [453, 10840, 1948], [461, 10802, 1914], [463, 12046, 2089],
    [502, 6003, 1799], [512, 10804, 1916], [522, 10838, 1947], [532, 5023, 1786],
    [541, 10808, 1923], [543, 10815, 1931], [551, 6006, 1802], [553, 10803, 1915],
    [602, 5020, 1783], [612, 10324, 1857], [622, 5003, 1768], [632, 5007, 1772],
    [641, 10314, 1853], [643, 10328, 1860], [651, 11807, 3281], [653, 10302, 1843],
    [702, 10204, 1824], [712, 5093, 1792], [722, 10206, 1826], [732, 10225, 1840],
    [741, 11811, 3282], [743, 10211, 1832], [751, 10224, 1839], [753, 10209, 1830],
  ],
  hashes: {
    heroInfo: '6520fc9e5c7251a81ee3813ea68f86e5dbdfa116834bfaaf0ad07fc8aedf71ba',
    connections: '69c2739f67a13af34fc607d9de49fd567ae8ef2ad4eb37884af2e8d280343157',
    levelPositions: '4020e32f58a9370be113d92049876b62afd71be149d4d68891f8177f9f53bca0',
    levels: '9e39e6c141f11fa293f22f58b9e763ea25e4c6e38a8e98fabfdc65d18efad2b0',
    skills: '18d93c71a06ef064f350b1e5f9930cba03e69a86e81efd53210293b742c10fb0',
    relations: '0d9b418090c4e4f54d0a533a50638f3c6797e6487bc8cab56ee042ba6ac9a720',
    records: '7fbe046d0ce274204f25822382b0f080db02bdadd65b49130a69f3ecf8b0edbd',
  },
};

const nextPacket = {
  path: 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-8-19.v1.json',
  heroes: [8, 9, 10, 11, 12, 13, 14, 17, 18, 19],
  positiveSlots: [
    [802, 10705, 1894], [812, 10703, 1892], [822, 10706, 1895], [832, 20001, 3301],
    [841, 10841, 1949], [843, 10813, 1929], [851, 10109, 1814], [853, 10717, 1907],
    [902, 10701, 1890], [912, 10716, 1905], [922, 10712, 1901], [932, 20001, 3301],
    [941, 11813, 3283], [943, 10709, 1898], [951, 10719, 1910], [953, 10717, 1907],
    [1002, 10207, 1828], [1012, 10102, 1807], [1022, 10216, 1834], [1032, 10837, 1946],
    [1041, 11802, 3278], [1043, 10202, 1822], [1051, 10809, 1924], [1053, 10829, 1942],
    [1102, 10603, 1886], [1112, 5021, 1784], [1122, 10601, 1884], [1132, 10406, 1867],
    [1141, 5013, 1777], [1143, 10602, 1885], [1151, 5016, 1780], [1153, 10408, 1869],
    [1202, 10203, 1823], [1212, 5007, 1772], [1222, 10223, 1838], [1232, 5004, 1769],
    [1241, 11804, 3279], [1243, 10218, 1835], [1251, 10106, 1811], [1253, 10103, 1808],
    [1302, 10703, 1892], [1312, 10841, 1949], [1322, 10718, 1908], [1332, 6003, 1799],
    [1341, 10704, 1893], [1343, 10702, 1891], [1351, 6005, 1801], [1353, 10714, 1903],
    [1402, 5020, 1783], [1412, 5025, 1788], [1422, 5024, 1787], [1432, 11706, 1956],
    [1441, 10403, 1864], [1443, 10402, 1863], [1451, 11701, 1951], [1453, 11708, 1958],
    [1702, 10701, 1890], [1712, 10710, 1899], [1722, 10715, 1904], [1732, 5024, 1787],
    [1741, 10714, 1903], [1743, 10716, 1905], [1751, 10703, 1892], [1753, 11785, 2027],
    [1802, 10803, 1915], [1812, 10818, 1934], [1822, 10706, 1895], [1832, 10203, 1823],
    [1841, 10802, 1914], [1843, 10704, 1893], [1851, 10825, 1939], [1853, 6006, 1802],
    [1902, 10503, 1881], [1912, 10306, 1847], [1922, 5009, 1774], [1932, 10324, 1857],
    [1941, 10504, 1882], [1943, 5025, 1788],
  ],
  hashes: {
    heroInfo: '68675c2ae2f5dae6d6584c043d20b232973afe6c62643ead4c1f3c8ca7c4b250',
    connections: 'b1bd4acd6dac5dc21bb840427d7ca581a42e543faf4afc29ea3d6ecccce1cf77',
    levelPositions: '7dec763e2fd7404ea11da35955262a872252a29a8c799d426d29658ac757954a',
    levels: '282e47ef665eac24b92e8fe02d717109832b52924d0216553de413617a2dc875',
    skills: '576f19b01ba3a80fa86954c87da149d5c5dabcf7d0891a0f0149a56fab706983',
    relations: 'b6fb512744b8b7d6cd8519dc80773a3ef8e0dd9daaa5e6008ea94a663b3a7eb3',
    records: 'e5a355d9f29d5bda0eb42b79c50499a83d75caa034bd212d7ca2f62eb85cbb0c',
  },
};

const thirdPacket = {
  path: 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-20-51.v1.json',
  heroes: [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 47, 48, 49, 51],
  positiveSlots: [
    [2002, 10314, 1853], [2012, 10804, 1916], [2022, 10301, 1841], [2032, 5028, 1791],
    [2041, 5009, 1774], [2043, 10326, 1859], [2051, 5003, 1768], [2053, 6007, 1803],
    [2102, 5021, 1784], [2112, 10304, 1845], [2122, 10107, 1812], [2132, 10101, 1806],
    [2141, 10209, 1830], [2143, 5016, 1780], [2151, 10210, 1831], [2153, 10113, 1816],
    [2202, 10718, 1908], [2212, 6004, 1800], [2222, 10802, 1914], [2232, 10708, 1897],
    [2241, 5023, 1786], [2243, 10702, 1891], [2302, 11708, 1958], [2312, 10210, 1831],
    [2322, 5028, 1791], [2332, 5012, 1776], [2341, 5013, 1777], [2343, 11705, 1955],
    [2402, 10303, 1844], [2412, 10314, 1853], [2422, 10301, 1841], [2432, 10102, 1807],
    [2441, 10306, 1847], [2443, 10803, 1915], [2502, 5024, 1787], [2512, 10104, 1809],
    [2522, 10224, 1839], [2532, 5014, 1778], [2541, 10405, 1866], [2543, 10404, 1865],
    [2551, 11816, 3285], [2553, 10114, 1817], [2602, 10420, 1878], [2612, 10306, 1847],
    [2622, 10410, 1871], [2632, 10819, 1935], [2641, 10601, 1884], [2643, 10104, 1809],
    [2651, 11815, 3284], [2653, 10405, 1866], [2702, 10306, 1847], [2712, 10309, 1850],
    [2722, 11710, 1959], [2732, 10203, 1823], [2741, 5095, 1793], [2743, 10302, 1843],
    [2751, 11805, 3280], [2753, 11719, 1963], [2802, 5009, 1774], [2812, 11723, 1965],
    [2822, 11708, 1958], [2841, 11701, 1951], [2843, 11703, 1953], [2851, 11821, 3290],
    [2853, 11731, 1973], [2902, 6004, 1800], [2912, 5021, 1784], [2922, 10802, 1914],
    [2932, 10819, 1935], [2941, 10832, 1944], [2943, 10806, 1919], [2951, 10701, 1890],
    [2953, 11781, 2023], [3002, 5023, 1786], [3012, 10708, 1897], [3022, 10703, 1892],
    [3032, 10603, 1886], [3041, 6005, 1801], [3043, 11762, 2004], [3051, 6007, 1803],
    [3053, 10713, 1902], [3102, 6003, 1799], [3112, 10819, 1935], [3122, 10802, 1914],
    [3132, 10704, 1893], [3141, 10817, 1933], [3143, 10825, 1939], [3151, 5021, 1784],
    [3153, 10811, 1926], [3202, 10311, 1852], [3212, 5004, 1769], [3222, 10306, 1847],
    [3232, 10105, 1810], [3241, 10303, 1844], [3243, 10326, 1859], [3251, 10209, 1830],
    [3253, 10224, 1839], [3302, 10108, 1813], [3312, 10116, 1818], [3322, 10102, 1807],
    [3332, 10804, 1916], [3341, 11818, 3287], [3343, 10209, 1830], [3351, 11729, 1970],
    [3353, 10829, 1942], [3402, 10201, 1821], [3412, 11710, 1959], [3422, 10223, 1838],
    [3432, 10604, 1887], [3441, 5100, 1795], [3443, 5013, 1777], [3451, 11711, 1960],
    [3453, 5012, 1776], [3502, 11789, 2031], [3512, 10803, 1915], [3522, 10707, 1896],
    [3532, 5003, 1768], [3541, 10802, 1914], [3543, 12220, 2301], [3551, 11831, 3297],
    [3553, 11780, 2022], [3602, 11710, 1959], [3612, 10203, 1823], [3622, 11711, 1960],
    [3632, 11703, 1953], [3641, 5003, 1768], [3643, 11713, 1961], [3651, 10604, 1887],
    [3653, 5025, 1788], [3702, 10105, 1810], [3712, 5025, 1788], [3722, 11732, 1974],
    [3732, 10210, 1831], [3741, 11822, 3291], [3743, 11736, 1978], [3751, 5015, 1779],
    [3753, 11733, 1975], [3761, 11734, 1976], [3763, 10406, 1867], [3802, 10306, 1847],
    [3812, 11737, 1979], [3822, 11738, 1980], [3831, 10324, 1857], [3833, 10305, 1846],
    [3841, 10811, 1926], [3843, 6009, 1805], [3902, 5024, 1787], [3912, 11703, 1953],
    [3922, 11726, 1968], [3932, 10109, 1814], [3941, 5008, 1773], [3943, 10604, 1887],
    [3951, 11708, 1958], [3953, 10304, 1845], [4002, 10203, 1823], [4012, 10108, 1813],
    [4022, 10210, 1831], [4032, 10314, 1853], [4041, 10104, 1809], [4043, 10208, 1829],
    [4102, 6004, 1800], [4112, 5022, 1785], [4122, 5012, 1776], [4132, 11704, 1954],
    [4141, 10504, 1882], [4143, 10501, 1879], [4202, 5003, 1768], [4212, 10501, 1879],
    [4222, 10604, 1887], [4232, 10326, 1859], [4241, 5005, 1770], [4243, 10603, 1886],
    [4302, 10825, 1939], [4312, 6003, 1799], [4322, 10804, 1916], [4332, 20002, 3302],
    [4341, 6006, 1802], [4343, 10819, 1935], [4402, 10301, 1841], [4412, 10324, 1857],
    [4422, 5004, 1769], [4432, 5007, 1772], [4441, 5015, 1779], [4443, 10302, 1843],
    [4502, 10418, 1876], [4512, 10501, 1879], [4522, 10401, 1862], [4532, 10303, 1844],
    [4541, 5014, 1778], [4543, 10403, 1864], [4702, 10306, 1847], [4712, 10418, 1876],
    [4722, 10321, 1855], [4732, 5021, 1784], [4741, 10303, 1844], [4743, 10408, 1869],
    [4802, 10116, 1818], [4812, 10206, 1826], [4822, 10113, 1816], [4832, 10203, 1823],
    [4841, 5024, 1787], [4843, 10101, 1806], [4902, 10803, 1915], [4912, 10603, 1886],
    [4922, 10410, 1871], [4932, 5024, 1787], [4941, 6008, 1804], [4943, 10604, 1887],
    [4951, 5014, 1778], [4953, 10403, 1864], [5102, 5005, 1770], [5112, 10710, 1899],
    [5122, 11728, 1969], [5132, 5022, 1785], [5141, 5024, 1787], [5143, 6007, 1803],
    [5151, 11820, 3289], [5153, 10813, 1929],
  ],
  hashes: {
    heroInfo: 'b8fe2055ad828162832ddeec88868b7f941a75a21761624c5f9724547ec9b5b0',
    connections: 'c01a5d5432fcf3734f8e1cab434c3847430f2690e90d4092a353118e70026565',
    levelPositions: '4c0bd69cf1547e66406883200f3971364477527cd570137a16d8336b851b2732',
    levels: 'a4f798a4b1f04f31f319eb7ac299602414519796c633423a8a914f75f2c1be66',
    skills: 'd8e3408ab9f4ebe135280102270f36f99ade2898847dd095350942f20f313bc4',
    relations: 'a3f7f001fe1293323315af85bae928b3b7c8375e86c7f71f90b56f53751f7932',
    records: '6286966af4dec27850500e711e7a1a443498f6979dbf588f66d1fedcd2325d90',
  },
};

const fourthPacket = {
  path: 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-52-103.v1.json',
  heroes: [52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103],
  positiveSlots: [
    [5202, 11730, 1971], [5212, 10504, 1882], [5222, 10305, 1846], [5232, 6008, 1804],
    [5241, 11725, 1967], [5243, 10304, 1845], [5251, 10311, 1852], [5253, 10404, 1865],
    [5302, 10314, 1853], [5312, 10223, 1838], [5322, 5014, 1778], [5332, 5004, 1769],
    [5341, 5098, 1794], [5343, 11740, 1982], [5351, 11823, 3292], [5353, 10328, 1860],
    [5402, 11746, 1988], [5412, 11745, 1987], [5422, 10715, 1904], [5432, 10719, 1910],
    [5441, 11744, 1986], [5443, 11741, 1983], [5451, 5016, 1780], [5453, 11743, 1985],
    [5502, 10306, 1847], [5512, 10102, 1807], [5522, 11748, 1990], [5532, 10208, 1829],
    [5541, 11749, 1991], [5543, 11720, 1964], [5551, 11824, 3293], [5553, 11747, 1989],
    [5602, 10811, 1926], [5612, 10716, 1905], [5622, 11728, 1969], [5632, 6009, 1805],
    [5641, 5023, 1786], [5643, 11750, 1992], [5651, 10829, 1942], [5653, 10805, 1917],
    [5702, 6003, 1799], [5712, 5014, 1778], [5722, 10802, 1914], [5732, 11793, 2035],
    [5741, 6008, 1804], [5743, 11792, 2034], [5751, 5016, 1780], [5753, 10803, 1915],
    [5802, 11788, 2030], [5812, 10206, 1826], [5822, 10107, 1812], [5832, 10311, 1852],
    [5841, 5022, 1785], [5843, 12013, 2055], [5851, 10106, 1811], [5853, 6007, 1803],
    [5902, 10703, 1892], [5912, 6005, 1801], [5922, 10704, 1893], [5932, 10701, 1890],
    [5941, 11827, 3296], [5943, 11791, 2033], [5951, 10714, 1903], [5953, 11790, 2032],
    [6002, 11776, 2018], [6012, 11779, 2021], [6022, 10606, 1889], [6032, 11706, 1956],
    [6041, 11826, 3295], [6043, 5003, 1768], [6051, 5012, 1776], [6053, 11777, 2019],
    [6102, 10708, 1897], [6112, 10705, 1894], [6122, 11783, 2025], [6132, 11781, 2023],
    [6141, 6004, 1800], [6143, 10704, 1893], [6151, 11780, 2022], [6153, 11782, 2024],
    [6202, 5016, 1780], [6212, 10214, 2099], [6222, 6008, 1804], [6232, 5007, 1772],
    [6241, 6004, 1800], [6243, 12095, 2144], [6251, 5025, 1788], [6253, 12053, 2096],
    [6302, 11703, 1953], [6312, 10201, 1821], [6322, 11713, 1961], [6332, 5020, 1783],
    [6341, 5013, 1777], [6343, 12055, 2098], [6351, 12009, 2051], [6353, 12051, 2094],
    [6402, 5003, 1768], [6412, 10101, 1806], [6422, 10306, 1847], [6432, 11706, 1956],
    [6441, 5022, 1785], [6443, 10103, 1808], [6451, 10309, 1850], [6453, 12080, 2128],
    [6502, 10501, 1879], [6512, 5003, 1768], [6522, 5016, 1780], [6532, 12068, 2112],
    [6541, 12048, 2091], [6543, 10104, 1809], [6551, 10223, 1838], [6553, 5015, 1779],
    [6602, 5025, 1788], [6612, 12010, 2052], [6622, 10223, 1838], [6632, 10314, 1853],
    [6641, 5007, 1772], [6643, 12011, 2053], [6651, 12001, 2043], [6653, 12009, 2051],
    [6702, 5013, 1777], [6712, 12001, 2043], [6722, 12018, 2061], [6732, 10105, 1810],
    [6741, 5015, 1779], [6743, 12019, 2062], [6751, 11708, 1958], [6753, 12017, 2059],
    [6902, 11761, 2003], [6912, 11758, 2000], [6922, 11756, 1998], [6931, 10209, 1830],
    [6933, 10101, 1806], [6941, 10203, 1823], [6943, 11757, 1999], [7002, 11713, 1961],
    [7012, 5028, 1791], [7022, 11754, 1996], [7031, 11825, 3294], [7033, 11752, 1994],
    [7041, 11706, 1956], [7043, 11751, 1993], [7102, 10705, 1894], [7112, 11765, 2007],
    [7122, 11768, 2010], [7131, 10701, 1890], [7133, 10712, 1901], [7141, 10707, 1896],
    [7143, 11766, 2008], [7202, 10201, 1821], [7212, 10203, 1823], [7222, 10208, 1829],
    [7231, 11769, 2011], [7233, 11771, 2013], [7241, 5012, 1776], [7243, 11770, 2012],
    [7302, 11773, 2015], [7312, 10601, 1884], [7322, 6007, 1803], [7331, 5008, 1773],
    [7333, 11774, 2016], [7341, 5004, 1769], [7343, 11772, 2014], [7402, 11737, 1979],
    [7412, 10842, 1950], [7422, 10802, 1914], [7431, 10838, 1947], [7433, 11759, 2001],
    [7441, 10706, 1895], [7443, 11760, 2002], [7502, 10805, 1917], [7512, 12093, 2142],
    [7522, 5005, 1770], [7531, 5016, 1780], [7533, 12091, 2140], [7541, 12090, 2139],
    [7543, 12092, 2141], [7602, 10314, 1853], [7612, 5024, 1787], [7622, 10324, 1857],
    [7631, 10404, 1865], [7633, 12100, 2149], [7641, 5003, 1768], [7643, 12099, 2148],
    [7702, 5014, 1778], [7712, 10223, 1838], [7722, 12094, 2143], [7731, 10204, 1824],
    [7733, 12081, 2129], [7741, 10311, 1852], [7743, 10326, 1859], [7802, 11708, 1958],
    [7812, 10305, 1846], [7822, 11704, 1954], [7831, 5021, 1784], [7833, 12097, 2146],
    [7841, 11703, 1953], [7843, 12096, 2145], [7902, 10223, 1838], [7912, 10324, 1857],
    [7922, 12003, 2045], [7931, 5014, 1778], [7933, 12004, 2046], [7941, 10204, 1824],
    [7943, 5009, 1774], [8002, 11748, 1990], [8012, 10309, 1850], [8022, 12005, 2047],
    [8031, 5015, 1779], [8033, 12006, 2048], [8041, 10101, 1806], [8043, 11749, 1991],
    [8102, 6004, 1800], [8112, 12007, 2049], [8122, 10819, 1935], [8131, 10802, 1914],
    [8133, 10406, 1867], [8141, 5016, 1780], [8143, 12008, 2050], [8202, 12021, 2064],
    [8212, 11788, 2030], [8222, 12023, 2066], [8231, 10809, 1924], [8233, 5009, 1774],
    [8241, 12025, 2068], [8243, 10104, 1809], [8302, 11706, 1956], [8312, 10304, 1845],
    [8322, 12026, 2069], [8331, 10203, 1823], [8333, 12030, 2073], [8341, 12001, 2043],
    [8343, 11723, 1965], [8402, 12034, 2077], [8412, 12031, 2074], [8422, 6005, 1801],
    [8431, 5016, 1780], [8433, 10713, 1902], [8441, 5021, 1784], [8443, 12032, 2075],
    [8502, 10314, 1853], [8512, 10105, 1810], [8522, 12037, 2080], [8531, 5008, 1773],
    [8533, 12038, 2081], [8541, 10321, 1855], [8543, 5015, 1779], [8602, 5012, 1776],
    [8612, 10205, 1825], [8622, 12040, 2083], [8631, 6007, 1803], [8633, 12041, 2084],
    [8641, 5014, 1778], [8643, 10209, 1830], [8702, 11748, 1990], [8712, 10225, 1840],
    [8722, 10214, 2099], [8732, 12048, 2091], [8741, 10216, 1834], [8743, 11749, 1991],
    [8751, 11788, 2030], [8753, 12049, 2092], [8802, 5014, 1778], [8812, 12016, 2058],
    [8822, 12009, 2051], [8831, 10321, 1855], [8833, 10606, 1889], [8841, 5021, 1784],
    [8843, 12012, 2054], [8902, 5005, 1770], [8912, 10116, 1818], [8922, 10838, 1947],
    [8931, 10829, 1942], [8933, 12014, 2056], [8941, 5014, 1778], [8943, 12015, 2057],
    [9102, 12060, 2104], [9112, 12059, 2103], [9122, 6008, 1804], [9132, 5023, 1786],
    [9141, 11749, 1991], [9143, 12062, 2106], [9151, 10829, 1942], [9153, 12063, 2107],
    [9202, 6003, 1799], [9212, 10802, 1914], [9222, 10841, 1949], [9232, 10819, 1935],
    [9241, 12057, 2100], [9243, 12058, 2102], [9251, 5022, 1785], [9253, 10702, 1891],
    [9302, 12070, 2114], [9312, 10714, 1903], [9322, 10703, 1892], [9331, 6004, 1800],
    [9333, 12071, 2115], [9341, 12059, 2103], [9343, 12069, 2113], [9402, 12072, 2116],
    [9412, 12074, 2118], [9422, 12073, 2117], [9431, 6005, 1801], [9433, 12075, 2122],
    [9441, 12081, 2129], [9443, 11739, 1981], [9502, 11706, 1956], [9512, 5028, 1791],
    [9522, 10306, 1847], [9531, 5025, 1788], [9533, 11711, 1960], [9541, 12049, 2092],
    [9543, 12018, 2061], [9602, 6004, 1800], [9612, 10705, 1894], [9622, 10841, 1949],
    [9631, 10819, 1935], [9633, 10706, 1895], [9641, 12179, 2247], [9643, 10805, 1917],
    [9702, 12112, 2167], [9712, 10209, 1830], [9722, 10503, 1881], [9731, 10116, 1818],
    [9733, 12049, 2092], [9741, 12052, 2095], [9743, 12116, 2171], [9802, 10418, 1876],
    [9812, 10311, 1852], [9822, 10403, 1864], [9831, 12252, 2350], [9833, 10203, 1823],
    [9841, 10304, 1845], [9843, 12251, 2348], [9902, 5005, 1770], [9912, 12199, 2272],
    [9922, 12198, 2271], [9931, 12200, 2273], [9933, 10205, 1825], [9941, 12210, 2290],
    [9943, 10702, 1891], [10002, 5005, 1770], [10012, 12195, 2266], [10022, 6008, 1804],
    [10031, 12196, 2268], [10033, 10806, 1919], [10041, 12197, 2270], [10043, 12102, 2154],
    [10102, 12166, 2232], [10112, 10311, 1852], [10122, 10326, 1859], [10131, 10314, 1853],
    [10133, 12167, 2234], [10141, 5003, 1768], [10143, 10328, 1860], [10202, 5022, 1785],
    [10212, 12164, 2230], [10222, 10841, 1949], [10231, 12163, 2229], [10233, 11790, 2032],
    [10241, 11720, 1964], [10243, 12162, 2228], [10302, 12113, 2168], [10312, 10601, 1884],
    [10322, 6003, 1799], [10331, 5012, 1776], [10333, 12114, 2169], [10341, 5004, 1769],
    [10343, 12115, 2170],
  ],
  hashes: {
    heroInfo: '10b1987727d1ee31f0ad6a1bfee19f5dff579a7145c6a19fe334254c9bdb4e15',
    connections: '5ffcca0b7e872319e1a54bc93b77aeea197f59494682967f99c99881c91e096a',
    levelPositions: 'a7a5acdce9aca87bc5e25fef079cc77b6422a26e7869bef4554e636cfdae6ccf',
    levels: 'c4de6ced743a9e87912a9be7d541038f302a17a28bdd55634b42623c5f348076',
    skills: '22ff6790e6fc0bd9bbe3056d940b04eef3b2278e5821f095f367d8aed65a6c46',
    relations: '2542da8e865655745ab1633112ab089c46821c9c32b8efe86d1531267ed3d228',
    records: 'fa65dd96567ff5dde3271c812d4e4f7e361e3a27918addd2d5da95e7bce61aa4',
  },
};

const fifthPacket = {
  path: 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-104-99168.v1.json',
  heroes: [104, 105, 106, 108, 109, 110, 111, 112, 113, 114, 115, 116, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 99161, 99162, 99163, 99164, 99165, 99166, 99167, 99168],
  positiveSlots: [
    [10402, 5024, 1787], [10412, 10223, 1838], [10422, 12339, 2479], [10431, 10224, 1839],
    [10433, 12338, 2476], [10441, 12337, 2475], [10443, 10103, 1808], [10502, 12318, 2446],
    [10512, 10811, 1926], [10522, 10707, 1896], [10531, 12319, 2447], [10533, 12321, 2449],
    [10541, 10708, 1897], [10543, 12320, 2448], [10602, 10201, 1821], [10612, 11779, 2021],
    [10622, 12090, 2139], [10631, 12311, 2437], [10633, 12313, 2439], [10641, 12314, 2440],
    [10643, 10208, 1829], [10802, 10714, 1903], [10812, 10713, 1902], [10822, 10716, 1905],
    [10831, 12260, 2365], [10833, 10717, 1907], [10841, 12261, 2366], [10843, 11791, 2033],
    [10902, 12280, 2403], [10912, 10802, 1914], [10922, 10811, 1926], [10931, 5015, 1779],
    [10933, 12281, 2404], [10941, 10803, 1915], [10943, 12282, 2405], [11002, 10204, 1824],
    [11012, 12104, 2156], [11022, 5024, 1787], [11032, 6005, 1801], [11041, 10403, 1864],
    [11043, 10401, 1862], [11051, 12103, 2155], [11053, 12105, 2157], [11102, 5005, 1770],
    [11112, 10841, 1949], [11122, 10712, 1901], [11132, 11706, 1956], [11141, 12059, 2103],
    [11143, 11781, 2023], [11151, 12106, 2158], [11153, 12102, 2154], [11202, 12266, 2380],
    [11212, 12095, 2144], [11222, 12009, 2051], [11232, 10405, 1866], [11241, 10214, 2099],
    [11243, 11779, 2021], [11251, 6007, 1803], [11253, 12267, 2381], [11302, 10705, 1894],
    [11312, 10703, 1892], [11322, 6003, 1799], [11332, 12215, 2295], [11341, 10718, 1908],
    [11343, 10702, 1891], [11351, 12216, 2296], [11353, 12046, 2089], [11402, 5008, 1773],
    [11412, 10803, 1915], [11422, 10305, 1846], [11432, 12217, 2297], [11441, 10829, 1942],
    [11443, 6007, 1803], [11451, 12218, 2298], [11453, 12219, 2299], [11502, 10314, 1853],
    [11512, 12147, 2209], [11522, 10328, 1860], [11532, 5008, 1773], [11541, 12148, 2210],
    [11543, 12149, 2211], [11551, 5014, 1778], [11553, 10302, 1843], [11602, 10109, 1814],
    [11612, 10705, 1894], [11622, 10841, 1949], [11632, 12152, 2214], [11641, 12150, 2212],
    [11643, 12153, 2216], [11651, 12090, 2139], [11653, 12151, 2213], [11802, 12305, 2431],
    [11812, 10206, 1826], [11822, 5093, 1792], [11832, 10225, 1840], [11841, 10224, 1839],
    [11843, 12303, 2429], [11851, 12304, 2430], [11853, 10214, 2099], [11902, 10705, 1894],
    [11912, 10841, 1949], [11922, 12307, 2433], [11932, 12306, 2432], [11941, 10803, 1915],
    [11943, 10813, 1929], [11951, 12308, 2434], [11953, 10717, 1907], [12002, 6004, 1800],
    [12012, 5014, 1778], [12022, 10803, 1915], [12032, 12173, 2241], [12041, 12081, 2129],
    [12043, 12174, 2242], [12051, 10819, 1935], [12053, 12172, 2240], [12102, 11723, 1965],
    [12112, 10105, 1810], [12122, 11708, 1958], [12132, 10604, 1887], [12141, 12176, 2244],
    [12143, 12177, 2245], [12151, 12096, 2145], [12153, 5028, 1791], [12202, 10311, 1852],
    [12212, 10102, 1807], [12222, 12224, 2308], [12232, 12062, 2106], [12241, 10209, 1830],
    [12243, 12225, 2309], [12251, 12226, 2310], [12253, 12223, 2307], [12302, 10311, 1852],
    [12312, 10301, 1841], [12322, 5015, 1779], [12332, 10203, 1823], [12341, 12227, 2311],
    [12343, 12228, 2312], [12351, 10321, 1855], [12353, 10408, 1869], [12402, 12059, 2103],
    [12412, 5003, 1768], [12422, 12061, 2105], [12432, 12326, 2459], [12441, 10406, 1867],
    [12443, 12324, 2454], [12451, 10104, 1809], [12453, 12325, 2458], [12502, 10802, 1914],
    [12512, 12123, 2178], [12522, 10815, 1931], [12532, 10819, 1935], [12541, 12124, 2180],
    [12543, 11791, 2033], [12551, 12059, 2103], [12553, 10804, 1916], [12602, 10715, 1904],
    [12612, 10703, 1892], [12622, 10109, 1814], [12632, 12270, 2387], [12641, 10716, 1905],
    [12643, 12269, 2385], [12651, 12271, 2388], [12653, 10714, 1903], [12702, 12001, 2043],
    [12712, 11779, 2021], [12722, 12125, 2181], [12732, 5025, 1788], [12741, 10304, 1845],
    [12743, 5016, 1780], [12751, 12127, 2183], [12753, 12126, 2182], [12902, 10704, 1893],
    [12912, 5014, 1778], [12922, 10705, 1894], [12932, 10703, 1892], [12941, 20001, 3301],
    [12943, 10717, 1907], [12951, 10819, 1935], [12953, 12410, 2562], [13002, 10101, 1806],
    [13012, 5024, 1787], [13022, 10116, 1818], [13032, 10207, 1828], [13041, 12412, 2564],
    [13043, 11749, 1991], [13051, 10223, 1838], [13053, 12411, 2563], [13102, 6004, 1800],
    [13112, 10841, 1949], [13122, 12133, 2189], [13131, 5015, 1779], [13133, 10819, 1935],
    [13141, 5024, 1787], [13143, 12134, 2190], [13202, 10101, 1806], [13212, 5093, 1792],
    [13222, 12060, 2104], [13231, 12136, 2192], [13233, 12001, 2043], [13241, 12137, 2193],
    [13243, 10809, 1924], [13302, 10223, 1838], [13312, 12140, 2197], [13322, 5100, 1795],
    [13331, 10216, 1834], [13333, 12138, 2194], [13341, 5098, 1794], [13343, 12139, 2195],
    [13402, 12187, 2255], [13412, 12188, 2256], [13422, 12186, 2254], [13431, 12189, 2257],
    [13433, 10716, 1905], [13441, 5023, 1786], [13443, 10717, 1907], [13502, 10207, 1828],
    [13512, 10304, 1845], [13522, 12181, 2249], [13531, 10116, 1818], [13533, 12182, 2250],
    [13541, 10210, 1831], [13543, 12180, 2248], [13602, 12090, 2139], [13612, 12049, 2092],
    [13622, 10101, 1806], [13631, 6007, 1803], [13633, 12183, 2251], [13641, 5024, 1787],
    [13643, 12185, 2253], [13702, 5003, 1768], [13712, 10305, 1846], [13722, 12250, 2347],
    [13731, 12238, 2334], [13733, 10218, 1835], [13741, 12240, 2336], [13743, 12239, 2335],
    [13802, 11710, 1959], [13812, 11704, 1954], [13822, 11711, 1960], [13831, 12242, 2338],
    [13833, 12249, 2346], [13841, 11706, 1956], [13843, 12241, 2337], [13902, 12081, 2129],
    [13912, 5098, 1794], [13922, 10101, 1806], [13931, 10208, 1829], [13933, 12244, 2340],
    [13941, 10210, 1831], [13943, 12245, 2341], [14002, 5004, 1769], [14012, 10208, 1829],
    [14022, 12001, 2043], [14031, 6007, 1803], [14033, 12291, 2417], [14041, 12292, 2418],
    [14043, 12293, 2419], [14102, 11706, 1956], [14112, 12289, 2415], [14122, 10838, 1947],
    [14131, 12288, 2413], [14133, 12290, 2416], [14141, 10805, 1917], [14143, 10808, 1923],
    [14202, 10606, 1889], [14212, 10604, 1887], [14222, 5024, 1787], [14231, 12294, 2420],
    [14233, 12295, 2421], [14241, 5014, 1778], [14243, 12009, 2051], [14302, 5007, 1772],
    [14312, 12355, 2497], [14322, 12352, 2494], [14331, 12354, 2496], [14333, 10218, 1835],
    [14341, 5100, 1795], [14343, 10305, 1846], [14402, 5003, 1768], [14412, 12356, 2498],
    [14422, 12357, 2499], [14431, 5014, 1778], [14433, 10103, 1808], [14441, 5021, 1784],
    [14443, 12358, 2500], [14502, 5008, 1773], [14512, 10225, 1840], [14522, 5025, 1788],
    [14531, 12359, 2501], [14533, 10208, 1829], [14541, 10829, 1942], [14543, 12360, 2502],
    [14602, 11706, 1956], [14612, 10201, 1821], [14622, 10601, 1884], [14631, 12424, 2577],
    [14633, 10203, 1823], [14641, 10604, 1887], [14643, 12423, 2576], [14702, 5004, 1769],
    [14712, 11706, 1956], [14722, 12001, 2043], [14731, 12427, 2583], [14733, 12090, 2139],
    [14741, 12426, 2582], [14743, 6007, 1803], [14802, 10604, 1887], [14812, 5003, 1768],
    [14822, 10311, 1852], [14831, 10804, 1916], [14833, 12430, 2587], [14841, 10104, 1809],
    [14843, 10102, 1807], [9916102, 10203, 1823], [9916112, 10712, 1901], [9916122, 10815, 1931],
    [9916131, 12279, 2400], [9916133, 10717, 1907], [9916141, 6003, 1799], [9916143, 12278, 2399],
    [9916202, 12331, 2465], [9916212, 11711, 1960], [9916222, 12330, 2463], [9916232, 10605, 1888],
    [9916241, 10203, 1823], [9916243, 11713, 1961], [9916251, 12049, 2092], [9916253, 12332, 2466],
    [9916302, 5016, 1780], [9916312, 6003, 1799], [9916322, 11781, 2023], [9916331, 12340, 2480],
    [9916333, 11791, 2033], [9916341, 12341, 2481], [9916343, 12342, 2482], [9916402, 10204, 1824],
    [9916412, 11710, 1959], [9916422, 11779, 2021], [9916431, 12369, 2512], [9916433, 12009, 2051],
    [9916441, 12368, 2511], [9916443, 12095, 2144], [9916502, 12379, 2522], [9916512, 10109, 1814],
    [9916522, 12378, 2521], [9916531, 12380, 2523], [9916533, 11782, 2024], [9916541, 12381, 2524],
    [9916543, 12046, 2089], [9916602, 5007, 1772], [9916612, 10401, 1862], [9916622, 10305, 1846],
    [9916631, 10418, 1876], [9916633, 12366, 2509], [9916641, 12364, 2507], [9916643, 12365, 2508],
    [9916702, 11711, 1960], [9916712, 11710, 1959], [9916722, 10605, 1888], [9916731, 12217, 2297],
    [9916733, 11704, 1954], [9916741, 5025, 1788], [9916743, 6007, 1803], [9916802, 12387, 2530],
    [9916812, 10811, 1926], [9916822, 10802, 1914], [9916832, 10842, 1950], [9916841, 6009, 1805],
    [9916843, 12388, 2531], [9916851, 12046, 2089], [9916853, 10406, 1867],
  ],
  hashes: {
    heroInfo: '7f0e7e08e20dc194bddf9730bf0222714ae85afb7760ebd7e6858b8b21c19db7',
    connections: '0de493edc980c7bdbdd1980da068b178f84ed315928638282f2a08586f1cbc45',
    levelPositions: 'e78f89a174f201c9c116badaf8b26b308873bbb86c668bbd546e878b035dfe95',
    levels: '493ece9466895308b74ea62d1d1942c3131cee8c1b0fe1294d79b2259f877cf3',
    skills: '0fd05b32b33c079385a45c0627901c137d4cc71d8605f88c99ea9ac5e19f757d',
    relations: '270f3908e6e44ef78962ef999114824ac396f36e78fb6e00b459e72060230f0c',
    records: 'c80453f10df69bbd94b99c1b9695b0f7d55bfc2d285ac898b1b36fe920d147a6',
  },
};

const sixthPacket = {
  path: 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99169-99218.v1.json',
  heroes: [99169, 99170, 99171, 99172, 99173, 99174, 99175, 99176, 99177, 99178, 99179, 99180, 99181, 99182, 99183, 99184, 99185, 99186, 99187, 99188, 99189, 99190, 99191, 99192, 99193, 99194, 99195, 99196, 99197, 99198, 99199, 99200, 99201, 99202, 99203, 99204, 99205, 99206, 99207, 99208, 99209, 99210, 99211, 99212, 99213, 99214, 99215, 99216, 99217, 99218],
  positiveSlots: [
    [9916902, 12383, 2526], [9916912, 10712, 1901], [9916922, 5005, 1770], [9916932, 5024, 1787],
    [9916941, 10719, 1910], [9916943, 12384, 2527], [9916951, 10704, 1893], [9916953, 12385, 2528],
    [9917002, 11720, 1964], [9917012, 10205, 1825], [9917022, 12399, 2545], [9917031, 12401, 2547],
    [9917033, 10218, 1835], [9917041, 12400, 2546], [9917043, 10314, 1853], [9917102, 12402, 2548],
    [9917112, 10716, 1905], [9917122, 10711, 1900], [9917131, 10714, 1903], [9917133, 10713, 1902],
    [9917141, 12403, 2551], [9917143, 10717, 1907], [9917202, 12068, 2112], [9917212, 10208, 1829],
    [9917222, 10504, 1882], [9917231, 12417, 2569], [9917233, 10501, 1879], [9917241, 5004, 1769],
    [9917243, 10104, 1809], [9917302, 5005, 1770], [9917312, 10116, 1818], [9917322, 10842, 1950],
    [9917331, 12419, 2571], [9917333, 6008, 1804], [9917341, 10803, 1915], [9917343, 10829, 1942],
    [9917402, 10838, 1947], [9917412, 6004, 1800], [9917422, 10311, 1852], [9917431, 10842, 1950],
    [9917433, 12437, 2596], [9917441, 12059, 2103], [9917443, 10809, 1924], [9917502, 10403, 1864],
    [9917512, 5024, 1787], [9917522, 12439, 2601], [9917531, 10101, 1806], [9917533, 11749, 1991],
    [9917541, 5012, 1776], [9917543, 10404, 1865], [9917602, 10311, 1852], [9917612, 12445, 2617],
    [9917622, 10314, 1853], [9917631, 12444, 2616], [9917633, 10301, 1841], [9917641, 11739, 1981],
    [9917643, 10302, 1843], [9917702, 12443, 2615], [9917712, 10701, 1890], [9917722, 10841, 1949],
    [9917731, 11750, 1992], [9917733, 10717, 1907], [9917741, 6008, 1804], [9917743, 10813, 1929],
    [9917802, 10705, 1894], [9917812, 5005, 1770], [9917822, 11728, 1969], [9917831, 10701, 1890],
    [9917833, 12102, 2154], [9917841, 6003, 1799], [9917843, 12448, 2620], [9917902, 10204, 1824],
    [9917912, 10208, 1829], [9917922, 12450, 2622], [9917931, 5012, 1776], [9917933, 10223, 1838],
    [9917941, 11711, 1960], [9917943, 12451, 2623], [9918002, 12454, 2626], [9918012, 5024, 1787],
    [9918022, 5025, 1788], [9918031, 10105, 1810], [9918033, 12455, 2627], [9918041, 10401, 1862],
    [9918043, 10418, 1876], [9918102, 11704, 1954], [9918112, 11708, 1958], [9918122, 10604, 1887],
    [9918131, 12009, 2051], [9918133, 12457, 2629], [9918141, 10605, 1888], [9918143, 12456, 2628],
    [9918202, 10203, 1823], [9918212, 10311, 1852], [9918222, 10210, 1831], [9918232, 10101, 1806],
    [9918241, 12465, 2638], [9918243, 6007, 1803], [9918251, 10103, 1808], [9918253, 10102, 1807],
    [9918302, 12462, 2634], [9918312, 10204, 1824], [9918322, 12068, 2112], [9918332, 11701, 1951],
    [9918341, 12001, 2043], [9918343, 12463, 2635], [9918351, 11703, 1953], [9918353, 5016, 1780],
    [9918402, 12469, 2642], [9918412, 12468, 2641], [9918422, 5023, 1786], [9918431, 10815, 1931],
    [9918433, 10819, 1935], [9918441, 6003, 1799], [9918443, 12470, 2643], [9918502, 12472, 2645],
    [9918512, 10819, 1935], [9918522, 10701, 1890], [9918531, 12473, 2646], [9918533, 11780, 2022],
    [9918541, 10707, 1896], [9918543, 10717, 1907], [9918602, 5016, 1780], [9918612, 10201, 1821],
    [9918622, 12476, 2650], [9918631, 6007, 1803], [9918633, 10218, 1835], [9918641, 5009, 1774],
    [9918643, 12477, 2651], [9918702, 10819, 1935], [9918712, 10716, 1905], [9918722, 10707, 1896],
    [9918731, 10406, 1867], [9918733, 12481, 2657], [9918741, 10109, 1814], [9918743, 10813, 1929],
    [9918802, 12483, 2673], [9918812, 10406, 1867], [9918822, 10719, 1910], [9918831, 10716, 1905],
    [9918833, 10717, 1907], [9918841, 11785, 2027], [9918843, 12484, 2674], [9918902, 5003, 1768],
    [9918912, 12486, 2676], [9918922, 11778, 2020], [9918931, 11710, 1959], [9918933, 12487, 2677],
    [9918941, 5025, 1788], [9918943, 10601, 1884], [9919002, 5016, 1780], [9919012, 10102, 1807],
    [9919022, 11720, 1964], [9919032, 10223, 1838], [9919041, 12492, 2684], [9919043, 12490, 2681],
    [9919051, 12489, 2680], [9919053, 10326, 1859], [9919102, 10811, 1926], [9919112, 6003, 1799],
    [9919122, 12215, 2295], [9919132, 5023, 1786], [9919141, 10807, 1921], [9919143, 10804, 1916],
    [9919151, 12493, 2685], [9919153, 12046, 2089], [9919202, 12496, 2688], [9919212, 10225, 1840],
    [9919222, 5015, 1779], [9919231, 12497, 2689], [9919233, 10103, 1808], [9919241, 10401, 1862],
    [9919243, 10403, 1864], [9919302, 5003, 1768], [9919312, 10605, 1888], [9919322, 12500, 2693],
    [9919332, 11706, 1956], [9919341, 12090, 2139], [9919343, 10604, 1887], [9919351, 10406, 1867],
    [9919353, 10606, 1889], [9919402, 10204, 1824], [9919412, 12009, 2051], [9919422, 12511, 2705],
    [9919431, 5098, 1794], [9919433, 12510, 2704], [9919441, 12001, 2043], [9919443, 12522, 2706],
    [9919502, 12506, 2700], [9919512, 10205, 1825], [9919522, 12001, 2043], [9919531, 12507, 2701],
    [9919533, 10223, 1838], [9919541, 12508, 2702], [9919543, 5004, 1769], [9919602, 12524, 2708],
    [9919612, 10819, 1935], [9919622, 10811, 1926], [9919631, 10813, 1929], [9919633, 10804, 1916],
    [9919641, 11781, 2023], [9919643, 12525, 2709], [9919702, 10703, 1892], [9919712, 10718, 1908],
    [9919722, 10701, 1890], [9919731, 12069, 2113], [9919733, 12529, 2713], [9919741, 11791, 2033],
    [9919743, 10717, 1907], [9919802, 10108, 1813], [9919812, 12536, 2724], [9919822, 10324, 1857],
    [9919831, 10114, 1817], [9919833, 11739, 1981], [9919841, 12537, 2727], [9919843, 10301, 1841],
    [9919902, 12532, 2718], [9919912, 10708, 1897], [9919922, 10811, 1926], [9919931, 12534, 2722],
    [9919933, 10712, 1901], [9919941, 5005, 1770], [9919943, 10406, 1867], [9920002, 12550, 2744],
    [9920012, 6003, 1799], [9920022, 11778, 2020], [9920031, 12551, 2745], [9920033, 6005, 1801],
    [9920041, 10604, 1887], [9920043, 5004, 1769], [9920102, 10204, 1824], [9920112, 12544, 2736],
    [9920122, 10206, 1826], [9920131, 5003, 1768], [9920133, 10104, 1809], [9920141, 10103, 1808],
    [9920143, 12543, 2735], [9920202, 10105, 1810], [9920212, 12548, 2740], [9920222, 12547, 2739],
    [9920231, 12001, 2043], [9920233, 11739, 1981], [9920241, 10415, 1874], [9920243, 10403, 1864],
    [9920302, 12556, 2750], [9920312, 10811, 1926], [9920322, 5005, 1770], [9920331, 12557, 2751],
    [9920333, 10804, 1916], [9920341, 5023, 1786], [9920343, 12558, 2752], [9920402, 12554, 2748],
    [9920412, 11708, 1958], [9920422, 10604, 1887], [9920431, 12009, 2051], [9920433, 12553, 2747],
    [9920441, 11703, 1953], [9920443, 11719, 1963], [9920502, 10707, 1896], [9920512, 11728, 1969],
    [9920522, 10841, 1949], [9920531, 12561, 2755], [9920533, 10109, 1814], [9920541, 10804, 1916],
    [9920543, 10813, 1929], [9920602, 10314, 1853], [9920612, 11739, 1981], [9920622, 5004, 1769],
    [9920631, 12564, 2760], [9920633, 10302, 1843], [9920641, 10105, 1810], [9920643, 12563, 2759],
    [9920702, 12566, 2762], [9920712, 12567, 2763], [9920722, 11781, 2023], [9920731, 10838, 1947],
    [9920733, 11728, 1969], [9920741, 5005, 1770], [9920743, 10305, 1846], [9920802, 10204, 1824],
    [9920812, 12570, 2770], [9920822, 12569, 2769], [9920831, 5007, 1772], [9920833, 12492, 2684],
    [9920841, 6007, 1803], [9920843, 10103, 1808], [9920902, 10716, 1905], [9920912, 12574, 2774],
    [9920922, 5005, 1770], [9920931, 10803, 1915], [9920933, 11750, 1992], [9920941, 10717, 1907],
    [9920943, 12573, 2773], [9921002, 12576, 2776], [9921012, 10706, 1895], [9921022, 12577, 2777],
    [9921031, 10804, 1916], [9921033, 10709, 1898], [9921041, 12081, 2129], [9921043, 12210, 2290],
    [9921102, 10116, 1818], [9921112, 12009, 2051], [9921122, 10201, 1821], [9921131, 5004, 1769],
    [9921133, 10218, 1835], [9921141, 12579, 2779], [9921143, 10205, 1825], [9921202, 5003, 1768],
    [9921212, 12090, 2139], [9921222, 10401, 1862], [9921231, 10223, 1838], [9921233, 12583, 2783],
    [9921241, 10403, 1864], [9921243, 12584, 2784], [9921302, 5003, 1768], [9921312, 12052, 2095],
    [9921322, 10504, 1882], [9921331, 12588, 2792], [9921333, 10305, 1846], [9921341, 5015, 1779],
    [9921343, 12589, 2793], [9921402, 10603, 1886], [9921412, 5004, 1769], [9921422, 11778, 2020],
    [9921431, 6007, 1803], [9921433, 12592, 2797], [9921441, 12591, 2796], [9921443, 10605, 1888],
    [9921502, 10314, 1853], [9921512, 12594, 2799], [9921522, 11739, 1981], [9921531, 10326, 1859],
    [9921533, 10302, 1843], [9921541, 5012, 1776], [9921543, 12595, 2800], [9921602, 12597, 2802],
    [9921612, 10208, 1829], [9921622, 10415, 1874], [9921631, 12001, 2043], [9921633, 10218, 1835],
    [9921641, 5014, 1778], [9921643, 12598, 2803], [9921702, 12602, 2810], [9921712, 10201, 1821],
    [9921722, 12492, 2684], [9921731, 10103, 1808], [9921733, 10205, 1825], [9921741, 5014, 1778],
    [9921743, 12603, 2811], [9921802, 12608, 2819], [9921812, 10404, 1865], [9921822, 10201, 1821],
    [9921831, 5007, 1772], [9921833, 12609, 2820], [9921841, 5004, 1769], [9921843, 10305, 1846],
  ],
  hashes: {
    heroInfo: '2074a6d6824bea9f146844ede3c2f00a0ccd0e39110c4a368b07600ec2a59de0',
    connections: 'faf6effe61ea959b19e99e31cef6eba28d58500ae1046c167f63064b56e474c7',
    levelPositions: '8394c432b42932daac9fc50a92a35ca9df92ec77fc0ab9bb5f24e2aa6ae7fb31',
    levels: 'eea6a9153ac8b6317b2f9b83d90897f3d20acbd0d96a6f6c75927c46ebe70877',
    skills: 'd13bf5b7c7418c6c7fc51ccea325dce9da827165ea0a7b0ce46e301d20ef0f39',
    relations: '7fbd2b744549b45f8dff4c9ea9bb9c11a15c5a03cdf8acd57a3f284295ec7cff',
    records: '9ad5440318c9f88655e5e3eece5152ad454030722a33273ad07a7fca22be12f6',
  },
};

const seventhPacket = {
  path: 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99219-99268.v1.json',
  heroes: [99219, 99220, 99221, 99222, 99223, 99224, 99225, 99226, 99227, 99228, 99229, 99230, 99231, 99232, 99233, 99234, 99235, 99236, 99237, 99238, 99239, 99240, 99241, 99242, 99243, 99244, 99245, 99246, 99247, 99248, 99249, 99250, 99251, 99252, 99253, 99254, 99255, 99256, 99257, 99258, 99259, 99260, 99261, 99262, 99263, 99264, 99265, 99266, 99267, 99268],
  positiveSlots: [
    [9921902, 10718, 1908], [9921912, 10702, 1891], [9921922, 10841, 1949], [9921931, 10109, 1814],
    [9921933, 12606, 2816], [9921941, 12605, 2815], [9921943, 10813, 1929], [9922002, 10713, 1902],
    [9922012, 12616, 2834], [9922022, 10701, 1890], [9922031, 10819, 1935], [9922033, 10702, 1891],
    [9922041, 10708, 1897], [9922043, 12615, 2833], [9922102, 5004, 1769], [9922112, 10223, 1838],
    [9922122, 10208, 1829], [9922131, 12611, 2828], [9922133, 6007, 1803], [9922141, 12001, 2043],
    [9922143, 12613, 2831], [9922201, 12625, 2846], [9922202, 12626, 2847], [9922212, 10716, 1905],
    [9922221, 12624, 2845], [9922223, 12627, 2848], [9922301, 11788, 2030], [9922302, 10208, 1829],
    [9922312, 12619, 2841], [9922321, 10105, 1810], [9922323, 12618, 2838], [9922401, 10305, 1846],
    [9922402, 12629, 2851], [9922412, 5100, 1795], [9922421, 12090, 2139], [9922423, 12630, 2852],
    [9922502, 10705, 1894], [9922512, 10819, 1935], [9922522, 12633, 2855], [9922531, 10707, 1896],
    [9922533, 10813, 1929], [9922541, 10406, 1867], [9922543, 12102, 2154], [9922602, 12639, 2863],
    [9922612, 12641, 2865], [9922622, 10401, 1862], [9922631, 10204, 1824], [9922633, 10209, 1830],
    [9922641, 5016, 1780], [9922643, 12640, 2864], [9922702, 12644, 2868], [9922712, 10415, 1874],
    [9922722, 10201, 1821], [9922731, 10418, 1876], [9922733, 10401, 1862], [9922741, 10204, 1824],
    [9922743, 12645, 2869], [9922802, 10223, 1838], [9922812, 10206, 1826], [9922822, 10225, 1840],
    [9922831, 5009, 1774], [9922833, 10304, 1845], [9922841, 10829, 1942], [9922843, 12651, 2876],
    [9922902, 10707, 1896], [9922912, 12102, 2154], [9922922, 10802, 1914], [9922931, 12647, 2872],
    [9922933, 10819, 1935], [9922941, 6003, 1799], [9922943, 12648, 2873], [9923002, 12656, 2881],
    [9923012, 5100, 1795], [9923022, 11711, 1960], [9923031, 5098, 1794], [9923033, 12657, 2882],
    [9923041, 5013, 1777], [9923043, 11723, 1965], [9923102, 6003, 1799], [9923112, 10716, 1905],
    [9923122, 10707, 1896], [9923131, 10709, 1898], [9923133, 10703, 1892], [9923141, 10813, 1929],
    [9923143, 12653, 2878], [9923202, 10838, 1947], [9923211, 12659, 2884], [9923221, 12659, 2884],
    [9923231, 10802, 1914], [9923233, 12669, 2904], [9923241, 12661, 2891], [9923243, 12046, 2089],
    [9923302, 5004, 1769], [9923312, 10223, 1838], [9923322, 12670, 2905], [9923331, 12672, 2908],
    [9923333, 10218, 1835], [9923341, 10302, 1843], [9923343, 10314, 1853], [9923402, 12674, 2911],
    [9923412, 10103, 1808], [9923422, 5008, 1773], [9923431, 10116, 1818], [9923433, 12492, 2684],
    [9923441, 12675, 2912], [9923443, 11706, 1956], [9923502, 10223, 1838], [9923512, 12679, 2920],
    [9923522, 12678, 2919], [9923531, 12068, 2112], [9923533, 10304, 1845], [9923541, 12081, 2129],
    [9923543, 11720, 1964], [9923602, 12681, 2922], [9923612, 11711, 1960], [9923622, 12682, 2923],
    [9923631, 12683, 2925], [9923633, 11723, 1965], [9923641, 11706, 1956], [9923643, 11704, 1954],
    [9923702, 10841, 1949], [9923712, 10802, 1914], [9923722, 12685, 2927], [9923731, 12687, 2929],
    [9923733, 10819, 1935], [9923741, 11728, 1969], [9923743, 12688, 2931], [9923802, 12694, 2938],
    [9923812, 10705, 1894], [9923822, 10838, 1947], [9923831, 10406, 1867], [9923833, 10813, 1929],
    [9923841, 12695, 2942], [9923843, 10811, 1926], [9923902, 12692, 2935], [9923912, 10707, 1896],
    [9923922, 12691, 2934], [9923931, 10803, 1915], [9923933, 10705, 1894], [9923941, 10841, 1949],
    [9923943, 10811, 1926], [9924002, 10708, 1897], [9924012, 12980, 2955], [9924022, 12978, 2952],
    [9924031, 10704, 1893], [9924033, 10706, 1895], [9924041, 10819, 1935], [9924043, 10803, 1915],
    [9924102, 12697, 2947], [9924112, 5100, 1795], [9924122, 12698, 2948], [9924131, 5007, 1772],
    [9924133, 10218, 1835], [9924141, 12492, 2684], [9924143, 10501, 1879], [9924202, 10101, 1806],
    [9924212, 12983, 2958], [9924222, 10415, 1874], [9924231, 10210, 1831], [9924233, 10304, 1845],
    [9924241, 12982, 2957], [9924243, 10404, 1865], [9924302, 10604, 1887], [9924312, 12987, 2965],
    [9924322, 12986, 2964], [9924331, 12048, 2091], [9924333, 10602, 1885], [9924341, 11723, 1965],
    [9924343, 11719, 1963], [9924402, 12991, 2973], [9924412, 10717, 1907], [9924422, 12989, 2967],
    [9924431, 10716, 1905], [9924433, 11791, 2033], [9924441, 10406, 1867], [9924443, 10711, 1900],
    [9924501, 12998, 2980], [9924502, 12999, 2982], [9924512, 10304, 1845], [9924521, 13000, 2983],
    [9924523, 13001, 2984], [9924601, 13005, 2989], [9924602, 12010, 2052], [9924612, 13004, 2988],
    [9924621, 10415, 1874], [9924623, 10403, 1864], [9924701, 11701, 1951], [9924702, 12995, 2977],
    [9924712, 11711, 1960], [9924721, 12996, 2978], [9924723, 5028, 1791], [9924802, 13009, 2993],
    [9924812, 10701, 1890], [9924822, 10703, 1892], [9924831, 13012, 2997], [9924833, 13010, 2994],
    [9924841, 10717, 1907], [9924843, 13011, 2996], [9924902, 11723, 1965], [9924912, 13021, 3008],
    [9924922, 13020, 3007], [9924931, 6007, 1803], [9924933, 11704, 1954], [9924941, 12217, 2297],
    [9924943, 10803, 1915], [9925002, 13014, 3001], [9925012, 13015, 3002], [9925022, 10223, 1838],
    [9925031, 10214, 2099], [9925033, 10218, 1835], [9925041, 13016, 3003], [9925043, 5007, 1772],
    [9925102, 13023, 3012], [9925112, 11706, 1956], [9925122, 13024, 3014], [9925131, 13025, 3023],
    [9925133, 5008, 1773], [9925141, 11723, 1965], [9925143, 11701, 1951], [9925202, 13033, 3034],
    [9925212, 13032, 3033], [9925222, 5003, 1768], [9925231, 5013, 1777], [9925233, 10218, 1835],
    [9925241, 12492, 2684], [9925243, 6008, 1804], [9925302, 13029, 3030], [9925312, 11720, 1964],
    [9925322, 5004, 1769], [9925331, 10208, 1829], [9925333, 5007, 1772], [9925341, 13030, 3031],
    [9925343, 10223, 1838], [9925402, 13035, 3036], [9925412, 10410, 1871], [9925422, 13036, 3037],
    [9925431, 10403, 1864], [9925433, 10415, 1874], [9925441, 5024, 1787], [9925443, 10201, 1821],
    [9925502, 13040, 3041], [9925512, 10208, 1829], [9925522, 13041, 3042], [9925531, 10210, 1831],
    [9925533, 10218, 1835], [9925541, 5003, 1768], [9925543, 10415, 1874], [9925601, 10208, 1829],
    [9925602, 10210, 1831], [9925612, 13054, 3075], [9925621, 13055, 3076], [9925623, 10218, 1835],
    [9925701, 10707, 1896], [9925702, 11728, 1969], [9925712, 13049, 3067], [9925721, 10709, 1898],
    [9925723, 11750, 1992], [9925801, 10208, 1829], [9925802, 13043, 3044], [9925812, 10415, 1874],
    [9925821, 13044, 3045], [9925823, 10218, 1835], [9925902, 13060, 3081], [9925912, 10223, 1838],
    [9925922, 13061, 3082], [9925931, 5007, 1772], [9925933, 10218, 1835], [9925941, 10328, 1860],
    [9925943, 10301, 1841], [9926002, 13064, 3085], [9926012, 13063, 3084], [9926022, 10311, 1852],
    [9926031, 10203, 1823], [9926033, 11719, 1963], [9926041, 5020, 1783], [9926043, 11739, 1981],
    [9926102, 13067, 3089], [9926112, 13069, 3093], [9926122, 13068, 3091], [9926131, 5005, 1770],
    [9926133, 10717, 1907], [9926141, 10406, 1867], [9926143, 10711, 1900], [9926202, 13071, 3099],
    [9926212, 5016, 1780], [9926222, 13073, 3101], [9926231, 13072, 3100], [9926233, 10103, 1808],
    [9926241, 5020, 1783], [9926243, 10326, 1859], [9926302, 13075, 3104], [9926312, 10208, 1829],
    [9926322, 10303, 1844], [9926331, 10203, 1823], [9926333, 10305, 1846], [9926341, 13076, 3105],
    [9926343, 10302, 1843], [9926402, 5007, 1772], [9926412, 13081, 3110], [9926422, 13080, 3109],
    [9926431, 5020, 1783], [9926433, 6007, 1803], [9926441, 10301, 1841], [9926443, 10302, 1843],
    [9926502, 10223, 1838], [9926512, 12068, 2112], [9926522, 13091, 3128], [9926531, 11720, 1964],
    [9926533, 10326, 1859], [9926541, 10321, 1855], [9926543, 10208, 1829], [9926602, 13086, 3121],
    [9926612, 10208, 1829], [9926622, 13087, 3123], [9926631, 10210, 1831], [9926633, 10218, 1835],
    [9926641, 10105, 1810], [9926643, 10326, 1859], [9926701, 10708, 1897], [9926702, 10706, 1895],
    [9926712, 10704, 1893], [9926721, 13102, 3149], [9926723, 10713, 1902], [9926801, 13104, 3151],
    [9926802, 11701, 1951], [9926812, 10604, 1887], [9926821, 11706, 1956], [9926823, 11719, 1963],
  ],
  hashes: {
    heroInfo: '367afe1f8621d3c8b754b87ff7fc65a1f026d3a4d40999201726e70f1f3aaf33',
    connections: 'b36cb5a67af4d3c124ce46e8fd3e3dc0f1823985116a8a5b351611f937c3e23f',
    levelPositions: 'fa1b122e202c8e68d93f0e0e77bc865b7559531d392340f1b700daf8e9d30a7c',
    levels: '27df34302f87a4f05ad8603d98b5e83c6d00a17fa2e9a96af00f30a272305490',
    skills: 'fd3ec7538f2fcdedfbd867f80532459fdfc663bd3577dd54bf8269624fd0dc45',
    relations: '107b236a4866ce94357a6698b8cb8ba58b7e151ca9e7dd4e736c5e7f9d5b6601',
    records: '4309c7774232971ae88d68bf1eee002f96eff1c92d831a43ef6d416339894387',
  },
};

const eighthPacket = {
  path: 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99269-99287.v1.json',
  heroes: [99269, 99270, 99271, 99272, 99273, 99274, 99275, 99276, 99277, 99278, 99279, 99280, 99281, 99282, 99283, 99284, 99285, 99286, 99287],
  positiveSlots: [
    [9926901, 13096, 3138], [9926902, 10819, 1935], [9926912, 10842, 1950], [9926921, 10601, 1884],
    [9926923, 6008, 1804], [9927002, 13112, 3162], [9927012, 5098, 1794], [9927022, 11723, 1965],
    [9927031, 13114, 3167], [9927033, 10218, 1835], [9927041, 13113, 3166], [9927043, 11719, 1963],
    [9927102, 10703, 1892], [9927112, 11728, 1969], [9927122, 10838, 1947], [9927131, 13110, 3160],
    [9927133, 10803, 1915], [9927141, 13108, 3157], [9927143, 10811, 1926], [9927202, 13122, 3178],
    [9927212, 5007, 1772], [9927222, 10604, 1887], [9927231, 13124, 3181], [9927233, 10218, 1835],
    [9927241, 11723, 1965], [9927243, 13123, 3180], [9927302, 13117, 3171], [9927312, 5004, 1769],
    [9927322, 13116, 3170], [9927331, 10223, 1838], [9927333, 10218, 1835], [9927341, 10301, 1841],
    [9927343, 10302, 1843], [9927402, 13129, 3190], [9927412, 10707, 1896], [9927422, 13130, 3193],
    [9927431, 10802, 1914], [9927433, 10813, 1929], [9927441, 10819, 1935], [9927443, 11750, 1992],
    [9927502, 10223, 1838], [9927512, 10208, 1829], [9927522, 10314, 1853], [9927531, 10214, 2099],
    [9927533, 6007, 1803], [9927541, 10302, 1843], [9927543, 13127, 3186], [9927601, 11701, 1951],
    [9927602, 11723, 1965], [9927612, 13133, 3197], [9927621, 11703, 1953], [9927623, 11719, 1963],
    [9927701, 10223, 1838], [9927702, 5004, 1769], [9927712, 13136, 3202], [9927721, 13135, 3200],
    [9927723, 10415, 1874], [9927801, 13140, 3208], [9927802, 10223, 1838], [9927812, 5007, 1772],
    [9927821, 13139, 3207], [9927823, 10103, 1808], [9927902, 13147, 3222], [9927912, 10205, 1825],
    [9927922, 13148, 3223], [9927931, 10214, 2099], [9927933, 10223, 1838], [9927941, 10105, 1810],
    [9927943, 10103, 1808], [9928002, 12979, 2954], [9928012, 5005, 1770], [9928022, 10716, 1905],
    [9928031, 10842, 1950], [9928033, 11746, 1988], [9928041, 13145, 3220], [9928043, 10711, 1900],
    [9928102, 10501, 1879], [9928112, 13153, 3229], [9928122, 13154, 3230], [9928131, 5020, 1783],
    [9928133, 10305, 1846], [9928141, 13156, 3232], [9928143, 10404, 1865], [9928202, 13162, 3240],
    [9928212, 13164, 3242], [9928222, 5004, 1769], [9928231, 12010, 2052], [9928233, 10415, 1874],
    [9928241, 13163, 3241], [9928243, 10103, 1808], [9928302, 13159, 3236], [9928312, 10802, 1914],
    [9928322, 13160, 3237], [9928331, 10841, 1949], [9928333, 10813, 1929], [9928341, 10819, 1935],
    [9928343, 11750, 1992], [9928401, 10208, 1829], [9928402, 13167, 3245], [9928412, 10223, 1838],
    [9928421, 5004, 1769], [9928423, 10218, 1835], [9928501, 13170, 3249], [9928502, 12046, 2089],
    [9928512, 10715, 1904], [9928521, 10808, 1923], [9928523, 10104, 1809], [9928601, 10201, 1821],
    [9928602, 5004, 1769], [9928612, 13179, 3271], [9928621, 5024, 1787], [9928623, 10401, 1862],
    [9928702, 10716, 1905], [9928712, 10803, 1915], [9928722, 13173, 3262], [9928731, 5005, 1770],
    [9928733, 11750, 1992], [9928741, 12090, 2139], [9928743, 10717, 1907],
  ],
  hashes: {
    heroInfo: 'f587ddb62531f6de0fed5dfb8ce6b2c9e2fc8f8137d84a11554f8b25f6dbb9a9',
    connections: '8faf9413fba88116f15d3b1471d5fceb0de4b8ff504be37776bcf80b8d90237b',
    levelPositions: '79bec8b2e882ef68007e4da12e897b42baba4100f9c6e71e54c79653e33b9049',
    levels: 'ed914bf6ad49c4d5c0f2a625750e004265e46fc9bfdb98e984a1d2151e906453',
    skills: '73b06e8bfc86f52d26874cc0404f80b447fbe5740c4f7f09026329490eb09ff3',
    relations: 'a5468c3922145f8c6ceb402e821213db13b4e804269747f86eefa66f92950615',
    records: '49060df1a06023c414f830921c82cfd150037d327c4c7ad8df1cac5f7d2a19b8',
  },
};

const matthewPacket = {
  path: 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-matthew.v1.json',
  heroes: [1],
  positiveSlots: [
    [112, 10204, 1824], [122, 10301, 1841], [132, 10305, 1846], [142, 10403, 1864],
    [152, 11701, 1951], [162, 10601, 1884], [171, 10306, 1847], [173, 10309, 1850],
    [181, 11800, 3277], [183, 10205, 1825], [191, 10405, 1866], [193, 10408, 1869],
    [201, 11706, 1956], [203, 5028, 1791], [211, 10606, 1889], [213, 5012, 1776],
  ],
  hashes: {
    heroInfo: '575b340bca74946bb70c902c4f76928d77a4fc6b4892b78bfe60ec55cde397a5',
    connections: '889007424aacb8629259b271126aae533c0c80e682d5763aad18355e9902d1bf',
    levelPositions: 'd4dd81cd6085f264dc468c6ec248ba6a7a3d7d8a89f668acbfde0aa97fd523c9',
    levels: '817e8d7fd0ea6405af3518433b5275c029f4140fd8945723d9d70a855d67f439',
    skills: 'b99eb8673caec3b54622413a4d5704dbb9835d76a11c793b2c102efe7a0a4751',
    relations: 'b16994badc52be080b2b06b1bbb82268ed9ca0134f8e4062d3b6ff8173e268de',
    records: '6ed354ef92b7ffef84e87bc0504b9f28f7ea0bd4e1f4a4c642557e19a84ecd61',
  },
};

const acquisitionPackets = [pilotPacket, nextPacket, thirdPacket, fourthPacket, fifthPacket, sixthPacket, seventhPacket, eighthPacket, matthewPacket];
const projectionHash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

function validateAcquisitionPacket(packet, evidence, registry, relations, statsSources) {
  exact(evidence, ['schemaVersion', 'source', 'fieldContract', 'heroInfo', 'connections', 'levels', 'skills'], 'Internal acquisition evidence');
  check(evidence.schemaVersion === 1
    && isDeepStrictEqual(evidence.source, acquisitionSource) && isDeepStrictEqual(evidence.fieldContract, acquisitionField),
    'ACQUISITION_SOURCE', 'Internal GotSkill source or scope mismatch');
  const { heroInfo, connections, levels, skills } = evidence;
  check(isDeepStrictEqual(heroInfo.map(row => row.ID), packet.heroes) &&
    isDeepStrictEqual(registry.records.filter(row => packet.heroes.includes(row.heroId)).map(row => row.heroId), packet.heroes),
    'ACQUISITION_HERO', 'Unexpected Normal Hero selection');
  check(projectionHash(heroInfo) === packet.hashes.heroInfo, 'ACQUISITION_HERO', 'Normal HeroInfo excerpts changed');

  const providers = new Map([
    [1, 'hero-job-connection-presentation-1-3-10-25'],
    [3, 'hero-job-connection-presentation-1-3-10-25'], [4, 'hero-job-connection-presentation-hero-4'],
    [5, 'hero-job-connection-slice'], [6, 'hero-job-connection-slice'], [7, 'hero-job-connection-presentation-hero-7'],
    [8, 'hero-job-connection-slice'], [9, 'hero-job-connection-presentation-batch-5'], [10, 'hero-job-connection-presentation-1-3-10-25'],
    [11, 'hero-job-connection-presentation-hero-11'], [12, 'hero-job-connection-presentation-batch-2'],
    [13, 'hero-job-connection-presentation-hero-13'], [14, 'hero-job-connection-presentation-hero-14'],
    [17, 'hero-job-connection-normal-17-21'], [18, 'hero-job-connection-normal-17-21'], [19, 'hero-job-connection-normal-17-21'],
    [20, 'hero-job-connection-normal-17-21'],
    [21, 'hero-job-connection-normal-17-21'],
    [22, 'hero-job-connection-normal-22-24-30-31-34-36-38-39'],
    [23, 'hero-job-connection-normal-22-24-30-31-34-36-38-39'],
    [24, 'hero-job-connection-normal-22-24-30-31-34-36-38-39'],
    [25, 'hero-job-connection-presentation-1-3-10-25'],
    [26, 'hero-job-connection-presentation-hero-26'],
    [27, 'hero-job-connection-presentation-heroes-27-67'],
    [28, 'hero-job-connection-expansion'],
    [29, 'hero-job-connection-presentation-batch-5'],
    [30, 'hero-job-connection-normal-22-24-30-31-34-36-38-39'],
    [31, 'hero-job-connection-normal-22-24-30-31-34-36-38-39'],
    [32, 'hero-job-connection-expansion'],
    [33, 'hero-job-connection-presentation-batch-5'],
    [34, 'hero-job-connection-normal-22-24-30-31-34-36-38-39'],
    [35, 'hero-job-connection-normal-22-24-30-31-34-36-38-39'],
    [36, 'hero-job-connection-normal-22-24-30-31-34-36-38-39'],
    [37, 'hero-job-connection-presentation-batch-5'],
    [38, 'hero-job-connection-normal-22-24-30-31-34-36-38-39'],
    [39, 'hero-job-connection-normal-22-24-30-31-34-36-38-39'],
    [40, 'hero-job-connection-presentation-batch-5'],
    [41, 'hero-job-connection-normal-41-79'],
    [42, 'hero-job-connection-normal-41-79'],
    [43, 'hero-job-connection-normal-41-79'],
    [44, 'hero-job-connection-normal-41-79'],
    [45, 'hero-job-connection-normal-41-79'],
    [47, 'hero-job-connection-normal-41-79'],
    [48, 'hero-job-connection-normal-41-79'],
    [49, 'hero-job-connection-normal-41-79'],
    [51, 'hero-job-connection-normal-41-79'],
    [52, 'hero-job-connection-expansion'],
    [53, 'hero-job-connection-expansion'],
    [54, 'hero-job-connection-normal-41-79'],
    [55, 'hero-job-connection-presentation-batch-2'],
    [56, 'hero-job-connection-presentation-batch-5'],
    [57, 'hero-job-connection-normal-41-79'],
    [58, 'hero-job-connection-normal-41-79'],
    [59, 'hero-job-connection-normal-41-79'],
    [60, 'hero-job-connection-presentation-hero-60'],
    [61, 'hero-job-connection-normal-41-79'],
    [62, 'hero-job-connection-normal-41-79'],
    [63, 'hero-job-connection-normal-41-79'],
    [64, 'hero-job-connection-normal-41-79'],
    [65, 'hero-job-connection-normal-41-79'],
    [66, 'hero-job-connection-normal-41-79'],
    [67, 'hero-job-connection-presentation-heroes-27-67'],
    [69, 'hero-job-connection-normal-41-79'],
    [70, 'hero-job-connection-normal-41-79'],
    [71, 'hero-job-connection-normal-41-79'],
    [72, 'hero-job-connection-normal-41-79'],
    [73, 'hero-job-connection-normal-41-79'],
    [74, 'hero-job-connection-normal-41-79'],
    [75, 'hero-job-connection-normal-41-79'],
    [76, 'hero-job-connection-normal-41-79'],
    [77, 'hero-job-connection-normal-41-79'],
    [78, 'hero-job-connection-normal-41-79'],
    [79, 'hero-job-connection-normal-41-79'],
    [80, 'hero-job-connection-normal-80-112'],
    [81, 'hero-job-connection-normal-80-112'],
    [82, 'hero-job-connection-normal-80-112'],
    [83, 'hero-job-connection-normal-80-112'],
    [84, 'hero-job-connection-normal-80-112'],
    [85, 'hero-job-connection-normal-80-112'],
    [86, 'hero-job-connection-normal-80-112'],
    [87, 'hero-job-connection-normal-80-112'],
    [88, 'hero-job-connection-normal-80-112'],
    [89, 'hero-job-connection-presentation-batch-5'],
    [91, 'hero-job-connection-normal-80-112'],
    [92, 'hero-job-connection-normal-80-112'],
    [93, 'hero-job-connection-normal-80-112'],
    [94, 'hero-job-connection-normal-80-112'],
    [95, 'hero-job-connection-normal-80-112'],
    [96, 'hero-job-connection-normal-80-112'],
    [97, 'hero-job-connection-normal-80-112'],
    [98, 'hero-job-connection-normal-80-112'],
    [99, 'hero-job-connection-normal-80-112'],
    [100, 'hero-job-connection-normal-80-112'],
    [101, 'hero-job-connection-normal-80-112'],
    [102, 'hero-job-connection-normal-80-112'],
    [103, 'hero-job-connection-normal-80-112'],
    [104, 'hero-job-connection-normal-80-112'],
    [105, 'hero-job-connection-normal-80-112'],
    [106, 'hero-job-connection-normal-80-112'],
    [108, 'hero-job-connection-normal-80-112'],
    [109, 'hero-job-connection-normal-80-112'],
    [110, 'hero-job-connection-normal-80-112'],
    [111, 'hero-job-connection-normal-80-112'],
    [112, 'hero-job-connection-normal-80-112'],
    [113, 'hero-job-connection-normal-113-144'],
    [114, 'hero-job-connection-normal-113-144'],
    [115, 'hero-job-connection-normal-113-144'],
    [116, 'hero-job-connection-normal-113-144'],
    [118, 'hero-job-connection-normal-113-144'],
    [119, 'hero-job-connection-normal-113-144'],
    [120, 'hero-job-connection-normal-113-144'],
    [121, 'hero-job-connection-normal-113-144'],
    [122, 'hero-job-connection-normal-113-144'],
    [123, 'hero-job-connection-normal-113-144'],
    [124, 'hero-job-connection-normal-113-144'],
    [125, 'hero-job-connection-normal-113-144'],
    [126, 'hero-job-connection-normal-113-144'],
    [127, 'hero-job-connection-normal-113-144'],
    [129, 'hero-job-connection-normal-113-144'],
    [130, 'hero-job-connection-normal-113-144'],
    [131, 'hero-job-connection-normal-113-144'],
    [132, 'hero-job-connection-normal-113-144'],
    [133, 'hero-job-connection-normal-113-144'],
    [134, 'hero-job-connection-normal-113-144'],
    [135, 'hero-job-connection-normal-113-144'],
    [136, 'hero-job-connection-normal-113-144'],
    [137, 'hero-job-connection-normal-113-144'],
    [138, 'hero-job-connection-normal-113-144'],
    [139, 'hero-job-connection-normal-113-144'],
    [140, 'hero-job-connection-normal-113-144'],
    [141, 'hero-job-connection-normal-113-144'],
    [142, 'hero-job-connection-normal-113-144'],
    [143, 'hero-job-connection-normal-113-144'],
    [144, 'hero-job-connection-normal-113-144'],
    [145, 'hero-job-connection-normal-145-99186'],
    [146, 'hero-job-connection-normal-145-99186'],
    [147, 'hero-job-connection-normal-145-99186'],
    [148, 'hero-job-connection-normal-145-99186'],
    [99161, 'hero-job-connection-normal-145-99186'],
    [99162, 'hero-job-connection-normal-145-99186'],
    [99163, 'hero-job-connection-normal-145-99186'],
    [99164, 'hero-job-connection-normal-145-99186'],
    [99165, 'hero-job-connection-normal-145-99186'],
    [99166, 'hero-job-connection-normal-145-99186'],
    [99167, 'hero-job-connection-normal-145-99186'],
    [99168, 'hero-job-connection-normal-145-99186'],
    [99169, 'hero-job-connection-normal-145-99186'],
    [99170, 'hero-job-connection-normal-145-99186'],
    [99171, 'hero-job-connection-normal-145-99186'],
    [99172, 'hero-job-connection-normal-145-99186'],
    [99173, 'hero-job-connection-normal-145-99186'],
    [99174, 'hero-job-connection-normal-145-99186'],
    [99175, 'hero-job-connection-normal-145-99186'],
    [99176, 'hero-job-connection-normal-145-99186'],
    [99177, 'hero-job-connection-normal-145-99186'],
    [99178, 'hero-job-connection-normal-145-99186'],
    [99179, 'hero-job-connection-normal-145-99186'],
    [99180, 'hero-job-connection-normal-145-99186'],
    [99181, 'hero-job-connection-normal-145-99186'],
    [99182, 'hero-job-connection-normal-145-99186'],
    [99183, 'hero-job-connection-normal-145-99186'],
    [99184, 'hero-job-connection-normal-145-99186'],
    [99185, 'hero-job-connection-normal-145-99186'],
    [99186, 'hero-job-connection-normal-145-99186'],
    [99187, 'hero-job-connection-normal-99187-99216'],
    [99188, 'hero-job-connection-normal-99187-99216'],
    [99189, 'hero-job-connection-normal-99187-99216'],
    [99190, 'hero-job-connection-normal-99187-99216'],
    [99191, 'hero-job-connection-normal-99187-99216'],
    [99192, 'hero-job-connection-normal-99187-99216'],
    [99193, 'hero-job-connection-normal-99187-99216'],
    [99194, 'hero-job-connection-normal-99187-99216'],
    [99195, 'hero-job-connection-normal-99187-99216'],
    [99196, 'hero-job-connection-normal-99187-99216'],
    [99197, 'hero-job-connection-normal-99187-99216'],
    [99198, 'hero-job-connection-normal-99187-99216'],
    [99199, 'hero-job-connection-normal-99187-99216'],
    [99200, 'hero-job-connection-normal-99187-99216'],
    [99201, 'hero-job-connection-normal-99187-99216'],
    [99202, 'hero-job-connection-normal-99187-99216'],
    [99203, 'hero-job-connection-normal-99187-99216'],
    [99204, 'hero-job-connection-normal-99187-99216'],
    [99205, 'hero-job-connection-normal-99187-99216'],
    [99206, 'hero-job-connection-normal-99187-99216'],
    [99207, 'hero-job-connection-normal-99187-99216'],
    [99208, 'hero-job-connection-normal-99187-99216'],
    [99209, 'hero-job-connection-normal-99187-99216'],
    [99210, 'hero-job-connection-normal-99187-99216'],
    [99211, 'hero-job-connection-normal-99187-99216'],
    [99212, 'hero-job-connection-normal-99187-99216'],
    [99213, 'hero-job-connection-normal-99187-99216'],
    [99214, 'hero-job-connection-normal-99187-99216'],
    [99215, 'hero-job-connection-normal-99187-99216'],
    [99216, 'hero-job-connection-normal-99187-99216'],
    [99217, 'hero-job-connection-normal-99217-99246'],
    [99218, 'hero-job-connection-normal-99217-99246'],
    [99219, 'hero-job-connection-normal-99217-99246'],
    [99220, 'hero-job-connection-normal-99217-99246'],
    [99221, 'hero-job-connection-normal-99217-99246'],
    [99222, 'hero-job-connection-normal-99217-99246'],
    [99223, 'hero-job-connection-normal-99217-99246'],
    [99224, 'hero-job-connection-normal-99217-99246'],
    [99225, 'hero-job-connection-normal-99217-99246'],
    [99226, 'hero-job-connection-normal-99217-99246'],
    [99227, 'hero-job-connection-normal-99217-99246'],
    [99228, 'hero-job-connection-normal-99217-99246'],
    [99229, 'hero-job-connection-normal-99217-99246'],
    [99230, 'hero-job-connection-normal-99217-99246'],
    [99231, 'hero-job-connection-normal-99217-99246'],
    [99232, 'hero-job-connection-normal-99217-99246'],
    [99233, 'hero-job-connection-normal-99217-99246'],
    [99234, 'hero-job-connection-normal-99217-99246'],
    [99235, 'hero-job-connection-normal-99217-99246'],
    [99236, 'hero-job-connection-normal-99217-99246'],
    [99237, 'hero-job-connection-normal-99217-99246'],
    [99238, 'hero-job-connection-normal-99217-99246'],
    [99239, 'hero-job-connection-normal-99217-99246'],
    [99240, 'hero-job-connection-normal-99217-99246'],
    [99241, 'hero-job-connection-normal-99217-99246'],
    [99242, 'hero-job-connection-normal-99217-99246'],
    [99243, 'hero-job-connection-normal-99217-99246'],
    [99244, 'hero-job-connection-normal-99217-99246'],
    [99245, 'hero-job-connection-normal-99217-99246'],
    [99246, 'hero-job-connection-normal-99217-99246'],
    [99247, 'hero-job-connection-normal-99247-99276'],
    [99248, 'hero-job-connection-normal-99247-99276'],
    [99249, 'hero-job-connection-normal-99247-99276'],
    [99250, 'hero-job-connection-normal-99247-99276'],
    [99251, 'hero-job-connection-normal-99247-99276'],
    [99252, 'hero-job-connection-normal-99247-99276'],
    [99253, 'hero-job-connection-normal-99247-99276'],
    [99254, 'hero-job-connection-normal-99247-99276'],
    [99255, 'hero-job-connection-normal-99247-99276'],
    [99256, 'hero-job-connection-normal-99247-99276'],
    [99257, 'hero-job-connection-normal-99247-99276'],
    [99258, 'hero-job-connection-normal-99247-99276'],
    [99259, 'hero-job-connection-normal-99247-99276'],
    [99260, 'hero-job-connection-normal-99247-99276'],
    [99261, 'hero-job-connection-normal-99247-99276'],
    [99262, 'hero-job-connection-normal-99247-99276'],
    [99263, 'hero-job-connection-normal-99247-99276'],
    [99264, 'hero-job-connection-normal-99247-99276'],
    [99265, 'hero-job-connection-normal-99247-99276'],
    [99266, 'hero-job-connection-normal-99247-99276'],
    [99267, 'hero-job-connection-normal-99247-99276'],
    [99268, 'hero-job-connection-normal-99247-99276'],
    [99269, 'hero-job-connection-normal-99247-99276'],
    [99270, 'hero-job-connection-normal-99247-99276'],
    [99271, 'hero-job-connection-normal-99247-99276'],
    [99272, 'hero-job-connection-normal-99247-99276'],
    [99273, 'hero-job-connection-normal-99247-99276'],
    [99274, 'hero-job-connection-normal-99247-99276'],
    [99275, 'hero-job-connection-normal-99247-99276'],
    [99276, 'hero-job-connection-normal-99247-99276'],
    [99277, 'hero-job-connection-normal-99277-99287'],
    [99278, 'hero-job-connection-normal-99277-99287'],
    [99279, 'hero-job-connection-normal-99277-99287'],
    [99280, 'hero-job-connection-normal-99277-99287'],
    [99281, 'hero-job-connection-normal-99277-99287'],
    [99282, 'hero-job-connection-normal-99277-99287'],
    [99283, 'hero-job-connection-normal-99277-99287'],
    [99284, 'hero-job-connection-normal-99277-99287'],
    [99285, 'hero-job-connection-normal-99277-99287'],
    [99286, 'hero-job-connection-normal-99277-99287'],
    [99287, 'hero-job-connection-normal-99277-99287'],
  ]);
  const admittedConnections = [];
  const admittedSlots = [];
  const relationLocators = [];
  for (const hero of heroInfo) {
    const inputs = statsSources.get(hero.ID);
    check(inputs, 'ACQUISITION_CONTEXT', 'No approved raw-stat source for Hero ' + hero.ID);
    const isPrimary = inputs.levelPath === primaryStatsLevels;
    const initialSlots = admittedSlots.length;
    for (const id of [hero.JobConnection_ID, ...hero.UseableJobConnections_ID]) {
      const connectionIndex = admittedConnections.length;
      const connection = connections[connectionIndex];
      const rawConnection = inputs.connections.get(id);
      check(connection?.ID === id && connection.IsJobOpen === true && rawConnection?.row.IsJobOpen === true
        && connection.Job_ID === rawConnection.row.Job_ID && (isPrimary || connection.recordIndex === rawConnection.row.recordIndex),
        'ACQUISITION_CONTEXT', 'Normal JobConnection differs for ' + id);
      const jobId = connection.Job_ID;
      const matches = relations.records.filter(row => row.heroId === hero.ID && row.jobId === jobId);
      const locator = 'evidence/source/jobs/' + providers.get(hero.ID) + '.v1.json#heroId=' + hero.ID + '&connectionId=' + id;
      check(matches.length === 1 && matches[0].provenance === locator, 'ACQUISITION_CONTEXT', 'Normal Job attribution differs for ' + id);

      relationLocators.push(matches[0].provenance);
      const connectionLocator = isPrimary ? primaryStatsConnections + '#ID=' + id : inputs.connectionPath + '#/connections/' + rawConnection.index;
      const sourceSlots = rawConnection.row.JobLevels_ID;
      admittedConnections.push({ connection, sourceSlots });
      for (const [slot, levelId] of sourceSlots.entries()) {
        const rawLevel = inputs.levels.get(levelId);
        check(rawLevel, 'ACQUISITION_CONTEXT', 'Raw-stat JobLevel evidence missing for ' + levelId);
        const levelLocator = isPrimary ? primaryStatsLevels + '#ID=' + levelId : inputs.levelPath + '#/levels/' + rawLevel.index;
        const stats = inputs.stats.get(levelId);
        check(stats?.heroId === hero.ID && stats.jobConnectionId === id && stats.jobId === jobId
          && stats.provenance.jobLevel === levelLocator && stats.provenance.jobConnection === connectionLocator,
          'ACQUISITION_CONTEXT', 'Raw-stat JobLevel attribution differs for ' + levelId);
        admittedSlots.push({ heroId: hero.ID, jobId, connectionId: id, connectionIndex, slot, levelId, isPrimary, rawPhysicalIndex: rawLevel.row.recordIndex });
      }
    }
    check(admittedSlots.length - initialSlots === inputs.stats.size, 'ACQUISITION_CONTEXT', 'Raw-stat JobLevel population differs for Hero ' + hero.ID);
  }
  check(projectionHash(relationLocators) === packet.hashes.relations, 'ACQUISITION_CONTEXT', 'Ordered Normal relation provenance differs');
  check(admittedConnections.length === connections.length && admittedSlots.length === levels.length,
    'ACQUISITION_SLOTS', 'Normal Connection and JobLevel populations differ');
  for (const { connection, sourceSlots } of admittedConnections) {
    check(isDeepStrictEqual(connection.JobLevels_ID, sourceSlots), 'ACQUISITION_SLOTS', 'Source slots differ for ' + connection.ID);
  }
  check(projectionHash(connections) === packet.hashes.connections, 'ACQUISITION_SLOTS', 'Physical Connection excerpts differ');
  for (const [index, { isPrimary, levelId, rawPhysicalIndex }] of admittedSlots.entries()) {
    check(levels[index]?.ID === levelId && (isPrimary || levels[index].recordIndex === rawPhysicalIndex), 'ACQUISITION_SLOTS', 'Missing or misplaced explicit JobLevel ' + levelId);
  }
  // The primary raw-stat owner supplies ID locators. Pin every physical position independently of GotSkill_ID.
  check(projectionHash(levels.map(row => [row.ID, row.recordIndex])) === packet.hashes.levelPositions,
    'ACQUISITION_SLOTS', 'Physical JobLevel positions differ from the source slots');

  const byLevel = new Map(packet.positiveSlots.map(([levelId, skillId]) => [levelId, skillId]));
  for (const level of levels) {
    check(Object.hasOwn(level, 'GotSkill_ID') === byLevel.has(level.ID) && level.GotSkill_ID === byLevel.get(level.ID),
      'ACQUISITION_FIELD', 'Source GotSkill_ID differs at JobLevel ' + level.ID);
  }
  check(projectionHash(levels) === packet.hashes.levels, 'ACQUISITION_FIELD', 'JobLevel source fields differ');

  const endpoints = sourceIndex(skills);
  for (const [, skillId, physicalIndex] of packet.positiveSlots) {
    check(endpoints.get(skillId)?.row.recordIndex === physicalIndex, 'ACQUISITION_ENDPOINT', 'Physical SkillInfo row differs for ' + skillId);
  }
  check(projectionHash(skills) === packet.hashes.skills, 'ACQUISITION_ENDPOINT', 'SkillInfo source excerpts differ');

  const expected = [];
  for (const [levelIndex, context] of admittedSlots.entries()) {
    const { heroId, jobId, connectionId, connectionIndex, slot, levelId } = context;
    const level = levels[levelIndex];
    if (!Object.hasOwn(level, 'GotSkill_ID')) continue;
    const skillId = level.GotSkill_ID;
    expected.push({
      referenceKind: 'JOB_LEVEL_SKILL_ACQUISITION', heroId, jobConnectionId: connectionId, jobId,
      jobLevelIndex: slot, jobLevelId: levelId, skillId, sourceField: acquisitionField.field, endpointNamespace: acquisitionField.endpoint,
      provenance: {
        connection: packet.path + '#/connections/' + connectionIndex,
        reference: packet.path + '#/levels/' + levelIndex + '/GotSkill_ID',
        endpoint: packet.path + '#/skills/' + endpoints.get(skillId).index + '/ID',
      },
    });
  }
  check(projectionHash(expected) === packet.hashes.records, 'ACQUISITION_CANONICAL', 'Ordered source references differ for ' + packet.path);
  return expected;
}

const sourceIndex = records => new Map(records.map((row, index) => [row.ID, { row, index }]));

async function validateInternalAcquisitions(root) {
  const [canonical, registry, relations, primary, internal, primaryLevels, primaryConnections, rawPilot, rawNext, rawThird, rawFourth, rawFifth, rawSixth, rawSeventh, rawEighth, rawMatthew] =
    await Promise.all([acquisitionCanonical, 'canonical/hero-identities.v1.json', 'canonical/hero-job-relations.v1.json',
      'canonical/hero-job-level-raw-stats.v1.json', 'canonical/hero-job-level-raw-stats-internal.v1.json',
      primaryStatsLevels, primaryStatsConnections, internalStatsEvidence, nextStatsEvidence, thirdStatsEvidence, fourthStatsEvidence, fifthStatsEvidence, sixthStatsEvidence, seventhStatsEvidence, eighthStatsEvidence, matthewStatsEvidence].map(path => read(root, path)));
  exact(canonical, ['schemaVersion', 'scope', 'records'], 'Internal acquisition canonical');
  check(canonical.schemaVersion === 1 && canonical.scope === acquisitionScope, 'ACQUISITION_SOURCE', 'Internal GotSkill scope mismatch');

  // Raw evidence and locator formats are authorized per Hero, independently of acquisition packet boundaries.
  const statsSources = new Map();
  for (const [heroes, owner, connectionPath, levelPath, connections, levels] of [
    [[6, 8], primary, primaryStatsConnections, primaryStatsLevels, primaryConnections, primaryLevels.records],
    [[3, 4, 5, 7, 9], internal, internalStatsEvidence, internalStatsEvidence, rawPilot.connections, rawPilot.levels],
    [[10, 11, 12, 13, 14, 17, 18, 19, 20, 21], internal, nextStatsEvidence, nextStatsEvidence, rawNext.connections, rawNext.levels],
    [[22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 47, 48, 49, 51, 52, 53], internal, thirdStatsEvidence, thirdStatsEvidence, rawThird.connections, rawThird.levels],
    [[54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84], internal, fourthStatsEvidence, fourthStatsEvidence, rawFourth.connections, rawFourth.levels],
    [[85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 108, 109, 110, 111, 112, 113, 114, 115, 116, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138], internal, fifthStatsEvidence, fifthStatsEvidence, rawFifth.connections, rawFifth.levels],
    [[139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 99161, 99162, 99163, 99164, 99165, 99166, 99167, 99168, 99169, 99170, 99171, 99172, 99173, 99174, 99175, 99176, 99177, 99178, 99179, 99180, 99181, 99182, 99183, 99184, 99185, 99186, 99187, 99188, 99189, 99190, 99191, 99192, 99193, 99194, 99195, 99196, 99197, 99198, 99199, 99200], internal, sixthStatsEvidence, sixthStatsEvidence, rawSixth.connections, rawSixth.levels],
    [[99201, 99202, 99203, 99204, 99205, 99206, 99207, 99208, 99209, 99210, 99211, 99212, 99213, 99214, 99215, 99216, 99217, 99218, 99219, 99220, 99221, 99222, 99223, 99224, 99225, 99226, 99227, 99228, 99229, 99230, 99231, 99232, 99233, 99234, 99235, 99236, 99237, 99238, 99239, 99240, 99241, 99242, 99243, 99244, 99245, 99246, 99247, 99248, 99249, 99250], internal, seventhStatsEvidence, seventhStatsEvidence, rawSeventh.connections, rawSeventh.levels],
    [[1], internal, matthewStatsEvidence, matthewStatsEvidence, rawMatthew.connections, rawMatthew.levels],
    [[99251, 99252, 99253, 99254, 99255, 99256, 99257, 99258, 99259, 99260, 99261, 99262, 99263, 99264, 99265, 99266, 99267, 99268, 99269, 99270, 99271, 99272, 99273, 99274, 99275, 99276, 99277, 99278, 99279, 99280, 99281, 99282, 99283, 99284, 99285, 99286, 99287], internal, eighthStatsEvidence, eighthStatsEvidence, rawEighth.connections, rawEighth.levels],
  ]) {
    const inputs = { connectionPath, levelPath, connections: sourceIndex(connections), levels: sourceIndex(levels) };
    for (const heroId of heroes) {
      const rows = owner.records.filter(row => row.heroId === heroId);
      const stats = new Map(rows.map(row => [row.jobLevelId, row]));
      check(stats.size === rows.length, 'ACQUISITION_CONTEXT', 'Duplicate raw-stat JobLevel for Hero ' + heroId);
      statsSources.set(heroId, { ...inputs, stats });
    }
  }

  const expected = [];
  const counts = { heroes: 0, connections: 0, slots: 0 };
  for (const packet of acquisitionPackets) {
    const evidence = await read(root, packet.path);
    expected.push(...validateAcquisitionPacket(packet, evidence, registry, relations, statsSources));
    counts.heroes += evidence.heroInfo.length;
    counts.connections += evidence.connections.length;
    counts.slots += evidence.levels.length;
  }
  check(JSON.stringify(canonical.records) === JSON.stringify(expected),
    'ACQUISITION_CANONICAL', 'Ordered internal canonical differs from GotSkill source references');
  return { ...counts, references: expected.length };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('tools/validate-hero15-skill-references.mjs')) {
  await validateHero15SkillReferences();
  const result = await validateInternalAcquisitions(process.cwd());
  console.log(`Internal GotSkill references: PASS (Heroes=${result.heroes}, Connections=${result.connections}, slots=${result.slots}, references=${result.references})`);
}
