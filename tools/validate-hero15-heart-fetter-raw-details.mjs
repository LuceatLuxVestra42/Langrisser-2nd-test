import { lanceFetterEvidence, lianaFetterInput } from './lance-fetter-gold.mjs';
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


const first50Table = [[6,5,6,5,6,4,"evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json",0,{"ID":6,"recordIndex":5,"HeroInformation_ID":6,"excerptLocator":"evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/1"}],[8,7,8,7,8,6,"evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json",1,{"ID":8,"recordIndex":7,"HeroInformation_ID":8,"excerptLocator":"evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/2"}],[10,9,10,9,10,8,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",1,{"ID":10,"recordIndex":9,"HeroInformation_ID":10,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/9/HeroInformation_ID"}],[11,10,11,10,11,9,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",2,{"ID":11,"recordIndex":10,"HeroInformation_ID":11,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/10/HeroInformation_ID"}],[12,11,12,11,12,10,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",3,{"ID":12,"recordIndex":11,"HeroInformation_ID":12,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/11/HeroInformation_ID"}],[13,12,13,12,13,11,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",4,{"ID":13,"recordIndex":12,"HeroInformation_ID":13,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/12/HeroInformation_ID"}],[14,13,14,13,14,12,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",5,{"ID":14,"recordIndex":13,"HeroInformation_ID":14,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/13/HeroInformation_ID"}],[17,16,17,16,17,15,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",6,{"ID":17,"recordIndex":16,"HeroInformation_ID":17,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/16/HeroInformation_ID"}],[18,17,18,17,18,16,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",7,{"ID":18,"recordIndex":17,"HeroInformation_ID":18,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/17/HeroInformation_ID"}],[19,18,19,18,19,17,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",8,{"ID":19,"recordIndex":18,"HeroInformation_ID":19,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/18/HeroInformation_ID"}],[20,19,20,19,20,18,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",9,{"ID":20,"recordIndex":19,"HeroInformation_ID":20,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/19/HeroInformation_ID"}],[21,20,21,20,21,19,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",0,{"ID":21,"recordIndex":20,"HeroInformation_ID":21,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/20/HeroInformation_ID"}],[22,21,22,21,22,20,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",1,{"ID":22,"recordIndex":21,"HeroInformation_ID":22,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/21/HeroInformation_ID"}],[23,22,23,22,23,21,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",2,{"ID":23,"recordIndex":22,"HeroInformation_ID":23,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/22/HeroInformation_ID"}],[24,23,24,23,24,22,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",3,{"ID":24,"recordIndex":23,"HeroInformation_ID":24,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/23/HeroInformation_ID"}],[25,24,25,24,25,23,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",4,{"ID":25,"recordIndex":24,"HeroInformation_ID":25,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/24/HeroInformation_ID"}],[26,25,26,25,26,24,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",5,{"ID":26,"recordIndex":25,"HeroInformation_ID":26,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/25/HeroInformation_ID"}],[27,26,27,26,27,25,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",6,{"ID":27,"recordIndex":26,"HeroInformation_ID":27,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/26/HeroInformation_ID"}],[28,27,28,27,28,26,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",7,{"ID":28,"recordIndex":27,"HeroInformation_ID":28,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/27/HeroInformation_ID"}],[29,28,29,28,29,27,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",8,{"ID":29,"recordIndex":28,"HeroInformation_ID":29,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/28/HeroInformation_ID"}],[30,29,30,29,30,28,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",9,{"ID":30,"recordIndex":29,"HeroInformation_ID":30,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/29/HeroInformation_ID"}],[31,30,31,30,31,29,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",10,{"ID":31,"recordIndex":30,"HeroInformation_ID":31,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/30/HeroInformation_ID"}],[32,31,32,31,32,30,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",11,{"ID":32,"recordIndex":31,"HeroInformation_ID":32,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/31/HeroInformation_ID"}],[33,32,33,32,33,31,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",12,{"ID":33,"recordIndex":32,"HeroInformation_ID":33,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/32/HeroInformation_ID"}],[34,33,34,33,34,32,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",13,{"ID":34,"recordIndex":33,"HeroInformation_ID":34,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/33/HeroInformation_ID"}],[35,34,35,34,35,33,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",14,{"ID":35,"recordIndex":34,"HeroInformation_ID":35,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/34/HeroInformation_ID"}],[36,35,36,35,36,34,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",15,{"ID":36,"recordIndex":35,"HeroInformation_ID":36,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/35/HeroInformation_ID"}],[38,37,38,38,38,36,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",17,{"ID":38,"recordIndex":37,"HeroInformation_ID":38,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/37/HeroInformation_ID"}],[39,38,39,39,39,37,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",18,{"ID":39,"recordIndex":38,"HeroInformation_ID":39,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/38/HeroInformation_ID"}],[40,39,40,40,40,38,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",19,{"ID":40,"recordIndex":39,"HeroInformation_ID":40,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/39/HeroInformation_ID"}],[41,40,41,41,41,39,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",20,{"ID":41,"recordIndex":40,"HeroInformation_ID":41,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/40/HeroInformation_ID"}],[42,41,42,42,42,40,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",21,{"ID":42,"recordIndex":41,"HeroInformation_ID":42,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/41/HeroInformation_ID"}],[43,42,43,43,43,41,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",22,{"ID":43,"recordIndex":42,"HeroInformation_ID":43,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/42/HeroInformation_ID"}],[44,43,44,44,44,42,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",23,{"ID":44,"recordIndex":43,"HeroInformation_ID":44,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/43/HeroInformation_ID"}],[45,44,45,45,45,43,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",24,{"ID":45,"recordIndex":44,"HeroInformation_ID":45,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/44/HeroInformation_ID"}],[47,46,47,47,47,45,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",25,{"ID":47,"recordIndex":46,"HeroInformation_ID":47,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/46/HeroInformation_ID"}],[48,47,48,48,48,46,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",26,{"ID":48,"recordIndex":47,"HeroInformation_ID":48,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/47/HeroInformation_ID"}],[49,48,49,49,49,47,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",27,{"ID":49,"recordIndex":48,"HeroInformation_ID":49,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/48/HeroInformation_ID"}],[51,50,51,51,51,49,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",28,{"ID":51,"recordIndex":50,"HeroInformation_ID":51,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/50/HeroInformation_ID"}],[52,51,52,52,52,50,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",29,{"ID":52,"recordIndex":51,"HeroInformation_ID":52,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/51/HeroInformation_ID"}],[53,52,53,53,53,51,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",0,{"ID":53,"recordIndex":52,"HeroInformation_ID":53,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/52/HeroInformation_ID"}],[54,53,54,54,54,52,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",1,{"ID":54,"recordIndex":53,"HeroInformation_ID":54,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/53/HeroInformation_ID"}],[55,54,55,55,55,53,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",2,{"ID":55,"recordIndex":54,"HeroInformation_ID":55,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/54/HeroInformation_ID"}],[56,55,56,56,56,54,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",3,{"ID":56,"recordIndex":55,"HeroInformation_ID":56,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/55/HeroInformation_ID"}],[57,56,57,57,57,55,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",4,{"ID":57,"recordIndex":56,"HeroInformation_ID":57,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/56/HeroInformation_ID"}],[58,57,58,58,58,56,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",5,{"ID":58,"recordIndex":57,"HeroInformation_ID":58,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/57/HeroInformation_ID"}],[59,58,59,59,59,57,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",6,{"ID":59,"recordIndex":58,"HeroInformation_ID":59,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/58/HeroInformation_ID"}],[60,59,60,60,60,58,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",7,{"ID":60,"recordIndex":59,"HeroInformation_ID":60,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/59/HeroInformation_ID"}],[61,60,61,61,61,59,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",8,{"ID":61,"recordIndex":60,"HeroInformation_ID":61,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/60/HeroInformation_ID"}],[62,61,62,62,62,60,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",9,{"ID":62,"recordIndex":61,"HeroInformation_ID":62,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/61/HeroInformation_ID"}]];
const first50Pins = {"evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json":"51e9111802b85cc206fe1e9697d18fd0a016fc091ad706009281ec8eee9a9c55","evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json":"6507f88df02fe53a9715c4a7b6e853777ffd6b6c8d817a8bfdc7ca934180cbbb","evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json":"315653904457aca60d0ac810eefdec19de32632ff00703028cef7528e07fd7a1","evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json":"6553c5172af77c75c582cbe720037fa9f0c987276a480debe1610b6b015a0c4b"};
const first50Path = 'evidence/source/bonds/hero6-to-62-selected50-heart-fetter-levelup-gold-raw.v1.json';
async function validateFirst50(rows, registry, projected, previousHeader) {
 const bytes=await readFile(first50Path), {records:claims,...header}=JSON.parse(bytes);
 exact(header,previousHeader,'First 50 Heart Fetter source pins mismatch');
 const expected=first50Table.map(([h,,info,,id])=>[h,info,id]);
 for(const list of [rows,claims]) exact(list?.map(r=>[r?.heroId,r?.heroInformationId,r?.endpointId]),expected,'First 50 Heart Fetter LevelUpGold endpoint set or order mismatch');
 const files={};for(const path of Object.keys(first50Pins)) files[path]=await readFile(path);
 const excerptBytes=await readFile('evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json'), excerpt=JSON.parse(excerptBytes);
 const tuples=[];
 for(const [i,[heroId,hr,info,ir,id,physical,path,fi,fk]] of first50Table.entries()) {
  const row=rows[i],claim=claims[i],label='Hero '+heroId+' Heart Fetter '+id+' LevelUpGold ',loc='data/configdata/ConfigDataHeroHeartFetterInfo.json#/'+physical;
  exact(registry.filter(r=>r.heroId===heroId),[{heroId,provenance:projection+'#ID='+heroId}],label+'registration mismatch');
  exact(projected[hr],{ID:heroId,Useable:true},label+'HeroInfo projection mismatch');
  const source=JSON.parse(files[path]);exact(source.heroInfo[fi],fk,label+'HeroInfo FK mismatch');
  if(heroId===6||heroId===8) {const j=heroId===6?1:2;exact(fk.excerptLocator,'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/'+j,label+'FK locator mismatch');exact([excerpt[j].ID,excerpt[j].HeroInformation_ID,excerpt[j].Useable],[heroId,info,true],label+'FK excerpt mismatch');}
  else exact(fk.foreignKeySourceLocator,'data/configdata/ConfigDataHeroInfo.json#/'+hr+'/HeroInformation_ID',label+'FK locator mismatch');
  exact([claim.heroInformationRecordIndex,claim.heroInfoProvenance],[ir,path+'#/heroInfo/'+fi],label+'HeroInformation attribution mismatch');
  const reference={sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/'+ir+'/HeroHeartFetterId',rawValue:id};
  exact(claim.heartFetterReference,reference,label+'HeroHeartFetterId attribution mismatch');
  check(row.endpointNamespace===namespace&&claim.endpointNamespace===namespace,label+'endpoint namespace mismatch');
  check(row.sourceRecordLocator===loc&&claim.sourceRecordLocator===loc,label+'frozen physical row mismatch');
  const identity={heroId,heroInformationId:info,endpointId:id,endpointNamespace:namespace,sourceRecordLocator:loc,sourceField:field};
  exact(row,{...identity,provenance:first50Path+'#/records/'+i,LevelUpGold:row.LevelUpGold},label+'owner attribution mismatch');
  exact(row.LevelUpGold,orderedGold,label+'ordered source values mismatch');
  const values=row.LevelUpGold.map((rawGold,j)=>{tuples.push([heroId,info,ir,id,physical,j,rawGold]);return {sourceArrayIndex:j,targetLevel:j+2,sourceLocator:loc+'/LevelUpGold/'+j,rawGold};});
  exact(claim,{...identity,heroInfoProvenance:path+'#/heroInfo/'+fi,heroInformationRecordIndex:ir,heartFetterReference:reference,values},label+'source claim mismatch');
 }
 check(Buffer.byteLength(JSON.stringify(tuples))===11284&&sha(tuples)==='4f625ad6a7859a0faddf9eb2b6fb0832bba75f0ffc25e3a5d454e62054427d57','First 50 Heart Fetter tuple mismatch');
 for(const [path,pin] of Object.entries(first50Pins))check(hashBytes(files[path])===pin,path+' bytes mismatch');
 check(hashBytes(excerptBytes)==='ed43541bb4a9265f9b05c73b39bcc1afa03c1c1f8e063d231822f7755a421999','Heart Fetter excerpt bytes mismatch');
 check(hashBytes(bytes)==='3599251f89d4ad4f5579cb4b9a5c55ce1c7bb9d8363273096541471e7750c4ff','First 50 Heart Fetter evidence bytes mismatch');
}

const second50Table = [[63,62,63,63,63,61,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",10,{"ID":63,"recordIndex":62,"HeroInformation_ID":63,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/62/HeroInformation_ID"}],[64,63,64,64,64,62,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",11,{"ID":64,"recordIndex":63,"HeroInformation_ID":64,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/63/HeroInformation_ID"}],[65,64,65,65,65,63,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",12,{"ID":65,"recordIndex":64,"HeroInformation_ID":65,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/64/HeroInformation_ID"}],[66,65,66,66,66,64,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",13,{"ID":66,"recordIndex":65,"HeroInformation_ID":66,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/65/HeroInformation_ID"}],[67,66,67,67,67,65,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",14,{"ID":67,"recordIndex":66,"HeroInformation_ID":67,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/66/HeroInformation_ID"}],[69,67,69,69,69,67,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",15,{"ID":69,"recordIndex":67,"HeroInformation_ID":69,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/67/HeroInformation_ID"}],[70,68,70,70,70,68,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",16,{"ID":70,"recordIndex":68,"HeroInformation_ID":70,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/68/HeroInformation_ID"}],[71,69,71,71,71,69,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",17,{"ID":71,"recordIndex":69,"HeroInformation_ID":71,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/69/HeroInformation_ID"}],[72,70,72,72,72,70,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",18,{"ID":72,"recordIndex":70,"HeroInformation_ID":72,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/70/HeroInformation_ID"}],[73,71,73,73,73,71,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",19,{"ID":73,"recordIndex":71,"HeroInformation_ID":73,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/71/HeroInformation_ID"}],[74,72,74,74,74,72,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",20,{"ID":74,"recordIndex":72,"HeroInformation_ID":74,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/72/HeroInformation_ID"}],[75,73,75,75,75,73,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",21,{"ID":75,"recordIndex":73,"HeroInformation_ID":75,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/73/HeroInformation_ID"}],[76,74,76,76,76,74,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",22,{"ID":76,"recordIndex":74,"HeroInformation_ID":76,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/74/HeroInformation_ID"}],[77,75,77,77,77,75,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",23,{"ID":77,"recordIndex":75,"HeroInformation_ID":77,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/75/HeroInformation_ID"}],[78,76,78,78,78,76,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",24,{"ID":78,"recordIndex":76,"HeroInformation_ID":78,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/76/HeroInformation_ID"}],[79,77,79,79,79,77,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",25,{"ID":79,"recordIndex":77,"HeroInformation_ID":79,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/77/HeroInformation_ID"}],[80,78,80,80,80,78,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",26,{"ID":80,"recordIndex":78,"HeroInformation_ID":80,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/78/HeroInformation_ID"}],[81,79,81,81,81,79,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",27,{"ID":81,"recordIndex":79,"HeroInformation_ID":81,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/79/HeroInformation_ID"}],[82,80,82,82,82,80,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",28,{"ID":82,"recordIndex":80,"HeroInformation_ID":82,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/80/HeroInformation_ID"}],[83,81,83,83,83,81,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",29,{"ID":83,"recordIndex":81,"HeroInformation_ID":83,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/81/HeroInformation_ID"}],[85,83,85,85,85,83,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",31,{"ID":85,"recordIndex":83,"HeroInformation_ID":85,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/83/HeroInformation_ID"}],[86,84,86,86,86,84,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",32,{"ID":86,"recordIndex":84,"HeroInformation_ID":86,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/84/HeroInformation_ID"}],[87,85,87,87,87,85,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",33,{"ID":87,"recordIndex":85,"HeroInformation_ID":87,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/85/HeroInformation_ID"}],[88,86,88,88,88,86,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",34,{"ID":88,"recordIndex":86,"HeroInformation_ID":88,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/86/HeroInformation_ID"}],[91,88,91,91,91,89,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",36,{"ID":91,"recordIndex":88,"HeroInformation_ID":91,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/88/HeroInformation_ID"}],[92,89,92,92,92,90,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",37,{"ID":92,"recordIndex":89,"HeroInformation_ID":92,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/89/HeroInformation_ID"}],[93,90,93,93,93,91,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",38,{"ID":93,"recordIndex":90,"HeroInformation_ID":93,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/90/HeroInformation_ID"}],[94,91,94,94,94,92,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",39,{"ID":94,"recordIndex":91,"HeroInformation_ID":94,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/91/HeroInformation_ID"}],[95,92,95,95,95,93,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",40,{"ID":95,"recordIndex":92,"HeroInformation_ID":95,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/92/HeroInformation_ID"}],[96,93,96,96,96,94,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",41,{"ID":96,"recordIndex":93,"HeroInformation_ID":96,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/93/HeroInformation_ID"}],[97,94,97,97,97,95,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",42,{"ID":97,"recordIndex":94,"HeroInformation_ID":97,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/94/HeroInformation_ID"}],[98,95,98,98,98,96,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",43,{"ID":98,"recordIndex":95,"HeroInformation_ID":98,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/95/HeroInformation_ID"}],[99,96,99,99,99,97,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",44,{"ID":99,"recordIndex":96,"HeroInformation_ID":99,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/96/HeroInformation_ID"}],[100,97,100,100,100,98,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",45,{"ID":100,"recordIndex":97,"HeroInformation_ID":100,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/97/HeroInformation_ID"}],[101,98,101,101,101,99,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",46,{"ID":101,"recordIndex":98,"HeroInformation_ID":101,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/98/HeroInformation_ID"}],[102,99,102,102,102,100,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",47,{"ID":102,"recordIndex":99,"HeroInformation_ID":102,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/99/HeroInformation_ID"}],[103,100,103,103,103,101,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",48,{"ID":103,"recordIndex":100,"HeroInformation_ID":103,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/100/HeroInformation_ID"}],[104,101,104,104,104,102,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",49,{"ID":104,"recordIndex":101,"HeroInformation_ID":104,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/101/HeroInformation_ID"}],[105,102,105,105,105,103,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",0,{"ID":105,"recordIndex":102,"HeroInformation_ID":105,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/102/HeroInformation_ID"}],[106,103,106,106,106,104,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",1,{"ID":106,"recordIndex":103,"HeroInformation_ID":106,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/103/HeroInformation_ID"}],[108,104,108,108,108,106,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",2,{"ID":108,"recordIndex":104,"HeroInformation_ID":108,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/104/HeroInformation_ID"}],[109,105,109,109,109,107,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",3,{"ID":109,"recordIndex":105,"HeroInformation_ID":109,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/105/HeroInformation_ID"}],[110,106,110,111,110,108,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",4,{"ID":110,"recordIndex":106,"HeroInformation_ID":110,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/106/HeroInformation_ID"}],[111,107,111,112,111,109,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",5,{"ID":111,"recordIndex":107,"HeroInformation_ID":111,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/107/HeroInformation_ID"}],[112,108,112,113,112,110,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",6,{"ID":112,"recordIndex":108,"HeroInformation_ID":112,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/108/HeroInformation_ID"}],[113,109,113,114,113,111,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",7,{"ID":113,"recordIndex":109,"HeroInformation_ID":113,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/109/HeroInformation_ID"}],[114,110,114,115,114,112,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",8,{"ID":114,"recordIndex":110,"HeroInformation_ID":114,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/110/HeroInformation_ID"}],[115,111,115,116,115,113,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",9,{"ID":115,"recordIndex":111,"HeroInformation_ID":115,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/111/HeroInformation_ID"}],[116,112,116,117,116,114,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",10,{"ID":116,"recordIndex":112,"HeroInformation_ID":116,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/112/HeroInformation_ID"}],[118,113,118,119,118,116,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",11,{"ID":118,"recordIndex":113,"HeroInformation_ID":118,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/113/HeroInformation_ID"}]];
const second50Pins = {"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json":"6553c5172af77c75c582cbe720037fa9f0c987276a480debe1610b6b015a0c4b","evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json":"80c8f6428ebf27e133e1a0ba1590af82f0a1dcfaea21753dfc28a1a8caf08935"};
const second50Path = 'evidence/source/bonds/hero63-to-118-selected50-heart-fetter-levelup-gold-raw.v1.json';
async function validateSecond50(rows, registry, projected, previousHeader) {
 const bytes=await readFile(second50Path), {records:claims,...header}=JSON.parse(bytes);
 exact(header,previousHeader,'Second 50 Heart Fetter source pins mismatch');
 const expected=second50Table.map(([h,,info,,id])=>[h,info,id]);
 for(const list of [rows,claims]) exact(list?.map(r=>[r?.heroId,r?.heroInformationId,r?.endpointId]),expected,'Second 50 Heart Fetter LevelUpGold endpoint set or order mismatch');
 const files={};for(const path of Object.keys(second50Pins)) files[path]=await readFile(path);
 const excerptBytes=await readFile('evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json'), excerpt=JSON.parse(excerptBytes);
 const tuples=[];
 for(const [i,[heroId,hr,info,ir,id,physical,path,fi,fk]] of second50Table.entries()) {
  const row=rows[i],claim=claims[i],label='Hero '+heroId+' Heart Fetter '+id+' LevelUpGold ',loc='data/configdata/ConfigDataHeroHeartFetterInfo.json#/'+physical;
  exact(registry.filter(r=>r.heroId===heroId),[{heroId,provenance:projection+'#ID='+heroId}],label+'registration mismatch');
  exact(projected[hr],{ID:heroId,Useable:true},label+'HeroInfo projection mismatch');
  const source=JSON.parse(files[path]);exact(source.heroInfo[fi],fk,label+'HeroInfo FK mismatch');
  if(heroId===6||heroId===8) {const j=heroId===6?1:2;exact(fk.excerptLocator,'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/'+j,label+'FK locator mismatch');exact([excerpt[j].ID,excerpt[j].HeroInformation_ID,excerpt[j].Useable],[heroId,info,true],label+'FK excerpt mismatch');}
  else exact(fk.foreignKeySourceLocator,'data/configdata/ConfigDataHeroInfo.json#/'+hr+'/HeroInformation_ID',label+'FK locator mismatch');
  exact(claim.heroInfoProvenance,path+'#/heroInfo/'+fi,label+'HeroInformation attribution mismatch');
  const reference={sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/'+ir+'/HeroHeartFetterId',rawValue:id};
  exact([claim.heroInformationRecordIndex,claim.heartFetterReference],[ir,reference],label+'HeroHeartFetterId attribution mismatch');
  check(row.endpointNamespace===namespace&&claim.endpointNamespace===namespace,label+'endpoint namespace mismatch');
  check(row.sourceRecordLocator===loc&&claim.sourceRecordLocator===loc,label+'frozen physical row mismatch');
  const identity={heroId,heroInformationId:info,endpointId:id,endpointNamespace:namespace,sourceRecordLocator:loc,sourceField:field};
  exact(row,{...identity,provenance:second50Path+'#/records/'+i,LevelUpGold:row.LevelUpGold},label+'owner attribution mismatch');
  exact(row.LevelUpGold,orderedGold,label+'ordered source values mismatch');
  const values=row.LevelUpGold.map((rawGold,j)=>{tuples.push([heroId,info,ir,id,physical,j,rawGold]);return {sourceArrayIndex:j,targetLevel:j+2,sourceLocator:loc+'/LevelUpGold/'+j,rawGold};});
  exact(claim,{...identity,heroInfoProvenance:path+'#/heroInfo/'+fi,heroInformationRecordIndex:ir,heartFetterReference:reference,values},label+'source claim mismatch');
 }
 check(Buffer.byteLength(JSON.stringify(tuples))===12148&&sha(tuples)==='cadd7e839da5b0090e7532ce9b4149f09af294407f971bc74e37e623671cc3a5','Second 50 Heart Fetter tuple mismatch');
 for(const [path,pin] of Object.entries(second50Pins))check(hashBytes(files[path])===pin,path+' bytes mismatch');
 check(hashBytes(excerptBytes)==='ed43541bb4a9265f9b05c73b39bcc1afa03c1c1f8e063d231822f7755a421999','Heart Fetter excerpt bytes mismatch');
 check(hashBytes(bytes)==='ddc10d4df0e1a62e37637f74425f7f4d12f08f3cca1bf858010dcf620c05684e','Second 50 Heart Fetter evidence bytes mismatch');
}


const third50Table = [[119,114,119,120,119,117,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",12,{"ID":119,"recordIndex":114,"HeroInformation_ID":119,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/114/HeroInformation_ID"}],[120,115,120,121,120,118,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",13,{"ID":120,"recordIndex":115,"HeroInformation_ID":120,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/115/HeroInformation_ID"}],[121,116,121,122,121,119,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",14,{"ID":121,"recordIndex":116,"HeroInformation_ID":121,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/116/HeroInformation_ID"}],[122,117,122,123,122,120,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",15,{"ID":122,"recordIndex":117,"HeroInformation_ID":122,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/117/HeroInformation_ID"}],[123,118,123,124,123,121,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",16,{"ID":123,"recordIndex":118,"HeroInformation_ID":123,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/118/HeroInformation_ID"}],[124,119,124,125,124,122,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",17,{"ID":124,"recordIndex":119,"HeroInformation_ID":124,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/119/HeroInformation_ID"}],[125,120,125,126,125,123,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",18,{"ID":125,"recordIndex":120,"HeroInformation_ID":125,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/120/HeroInformation_ID"}],[126,121,126,127,126,124,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",19,{"ID":126,"recordIndex":121,"HeroInformation_ID":126,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/121/HeroInformation_ID"}],[127,122,127,128,127,125,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",20,{"ID":127,"recordIndex":122,"HeroInformation_ID":127,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/122/HeroInformation_ID"}],[129,123,129,130,129,127,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",21,{"ID":129,"recordIndex":123,"HeroInformation_ID":129,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/123/HeroInformation_ID"}],[130,124,130,131,130,128,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",22,{"ID":130,"recordIndex":124,"HeroInformation_ID":130,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/124/HeroInformation_ID"}],[131,125,131,132,131,129,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",23,{"ID":131,"recordIndex":125,"HeroInformation_ID":131,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/125/HeroInformation_ID"}],[132,126,132,133,132,130,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",24,{"ID":132,"recordIndex":126,"HeroInformation_ID":132,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/126/HeroInformation_ID"}],[133,127,133,134,133,131,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",25,{"ID":133,"recordIndex":127,"HeroInformation_ID":133,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/127/HeroInformation_ID"}],[134,128,134,135,134,132,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",26,{"ID":134,"recordIndex":128,"HeroInformation_ID":134,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/128/HeroInformation_ID"}],[135,129,135,136,135,133,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",27,{"ID":135,"recordIndex":129,"HeroInformation_ID":135,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/129/HeroInformation_ID"}],[136,130,136,137,136,134,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",28,{"ID":136,"recordIndex":130,"HeroInformation_ID":136,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/130/HeroInformation_ID"}],[137,131,137,138,137,135,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",29,{"ID":137,"recordIndex":131,"HeroInformation_ID":137,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/131/HeroInformation_ID"}],[138,132,138,139,138,136,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",30,{"ID":138,"recordIndex":132,"HeroInformation_ID":138,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/132/HeroInformation_ID"}],[139,133,139,140,139,137,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",31,{"ID":139,"recordIndex":133,"HeroInformation_ID":139,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/133/HeroInformation_ID"}],[140,134,140,141,140,138,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",32,{"ID":140,"recordIndex":134,"HeroInformation_ID":140,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/134/HeroInformation_ID"}],[141,135,141,142,141,139,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",33,{"ID":141,"recordIndex":135,"HeroInformation_ID":141,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/135/HeroInformation_ID"}],[142,136,142,143,142,140,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",34,{"ID":142,"recordIndex":136,"HeroInformation_ID":142,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/136/HeroInformation_ID"}],[143,137,143,144,143,141,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",35,{"ID":143,"recordIndex":137,"HeroInformation_ID":143,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/137/HeroInformation_ID"}],[144,138,144,145,144,142,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",36,{"ID":144,"recordIndex":138,"HeroInformation_ID":144,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/138/HeroInformation_ID"}],[145,139,145,146,145,143,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",37,{"ID":145,"recordIndex":139,"HeroInformation_ID":145,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/139/HeroInformation_ID"}],[146,140,146,147,146,144,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",38,{"ID":146,"recordIndex":140,"HeroInformation_ID":146,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/140/HeroInformation_ID"}],[147,141,147,148,147,145,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",39,{"ID":147,"recordIndex":141,"HeroInformation_ID":147,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/141/HeroInformation_ID"}],[148,142,148,149,148,146,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",40,{"ID":148,"recordIndex":142,"HeroInformation_ID":148,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/142/HeroInformation_ID"}],[99161,143,99161,162,99161,159,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",41,{"ID":99161,"recordIndex":143,"HeroInformation_ID":99161,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/143/HeroInformation_ID"}],[99162,144,99162,163,99162,160,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",42,{"ID":99162,"recordIndex":144,"HeroInformation_ID":99162,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/144/HeroInformation_ID"}],[99163,145,99163,164,99163,161,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",43,{"ID":99163,"recordIndex":145,"HeroInformation_ID":99163,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/145/HeroInformation_ID"}],[99164,146,99164,165,99164,162,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",44,{"ID":99164,"recordIndex":146,"HeroInformation_ID":99164,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/146/HeroInformation_ID"}],[99165,147,99165,166,99165,163,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",45,{"ID":99165,"recordIndex":147,"HeroInformation_ID":99165,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/147/HeroInformation_ID"}],[99166,148,99166,167,99166,164,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",46,{"ID":99166,"recordIndex":148,"HeroInformation_ID":99166,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/148/HeroInformation_ID"}],[99167,149,99167,168,99167,165,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",47,{"ID":99167,"recordIndex":149,"HeroInformation_ID":99167,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/149/HeroInformation_ID"}],[99168,150,99168,169,99168,166,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",48,{"ID":99168,"recordIndex":150,"HeroInformation_ID":99168,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/150/HeroInformation_ID"}],[99169,151,99169,170,99169,167,"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json",49,{"ID":99169,"recordIndex":151,"HeroInformation_ID":99169,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/151/HeroInformation_ID"}],[99170,152,99170,171,99170,168,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",0,{"ID":99170,"recordIndex":152,"HeroInformation_ID":99170,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/152/HeroInformation_ID"}],[99171,153,99171,172,99171,169,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",1,{"ID":99171,"recordIndex":153,"HeroInformation_ID":99171,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/153/HeroInformation_ID"}],[99172,154,99172,173,99172,170,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",2,{"ID":99172,"recordIndex":154,"HeroInformation_ID":99172,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/154/HeroInformation_ID"}],[99173,155,99173,174,99173,171,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",3,{"ID":99173,"recordIndex":155,"HeroInformation_ID":99173,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/155/HeroInformation_ID"}],[99174,156,99174,175,99174,172,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",4,{"ID":99174,"recordIndex":156,"HeroInformation_ID":99174,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/156/HeroInformation_ID"}],[99175,157,99175,176,99175,173,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",5,{"ID":99175,"recordIndex":157,"HeroInformation_ID":99175,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/157/HeroInformation_ID"}],[99176,158,99176,177,99176,174,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",6,{"ID":99176,"recordIndex":158,"HeroInformation_ID":99176,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/158/HeroInformation_ID"}],[99177,159,99177,178,99177,175,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",7,{"ID":99177,"recordIndex":159,"HeroInformation_ID":99177,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/159/HeroInformation_ID"}],[99178,160,99178,179,99178,176,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",8,{"ID":99178,"recordIndex":160,"HeroInformation_ID":99178,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/160/HeroInformation_ID"}],[99179,161,99179,180,99179,177,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",9,{"ID":99179,"recordIndex":161,"HeroInformation_ID":99179,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/161/HeroInformation_ID"}],[99180,162,99180,181,99180,178,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",10,{"ID":99180,"recordIndex":162,"HeroInformation_ID":99180,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/162/HeroInformation_ID"}],[99181,163,99181,182,99181,179,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",11,{"ID":99181,"recordIndex":163,"HeroInformation_ID":99181,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/163/HeroInformation_ID"}]];
const third50Pins = {"evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json":"80c8f6428ebf27e133e1a0ba1590af82f0a1dcfaea21753dfc28a1a8caf08935","evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json":"9d6d13075dcae8891f0d0006c6bd09c7b4991671d7a9b87c8981b34871167f60"};
const third50Path = 'evidence/source/bonds/hero119-to-99181-selected50-heart-fetter-levelup-gold-raw.v1.json';
async function validateThird50(rows, registry, projected, previousHeader) {
 const bytes=await readFile(third50Path), {records:claims,...header}=JSON.parse(bytes);
 exact(header,previousHeader,'Third 50 Heart Fetter source pins mismatch');
 const expected=third50Table.map(([h,,info,,id])=>[h,info,id]);
 for(const list of [rows,claims]) exact(list?.map(r=>[r?.heroId,r?.heroInformationId,r?.endpointId]),expected,'Third 50 Heart Fetter LevelUpGold endpoint set or order mismatch');
 const files={};for(const path of Object.keys(third50Pins)) files[path]=await readFile(path);
 const excerptBytes=await readFile('evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json'), excerpt=JSON.parse(excerptBytes);
 const tuples=[];
 for(const [i,[heroId,hr,info,ir,id,physical,path,fi,fk]] of third50Table.entries()) {
  const row=rows[i],claim=claims[i],label='Hero '+heroId+' Heart Fetter '+id+' LevelUpGold ',loc='data/configdata/ConfigDataHeroHeartFetterInfo.json#/'+physical;
  exact(registry.filter(r=>r.heroId===heroId),[{heroId,provenance:projection+'#ID='+heroId}],label+'registration mismatch');
  exact(projected[hr],{ID:heroId,Useable:true},label+'HeroInfo projection mismatch');
  const source=JSON.parse(files[path]);exact(source.heroInfo[fi],fk,label+'HeroInfo FK mismatch');
  if(heroId===6||heroId===8) {const j=heroId===6?1:2;exact(fk.excerptLocator,'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/'+j,label+'FK locator mismatch');exact([excerpt[j].ID,excerpt[j].HeroInformation_ID,excerpt[j].Useable],[heroId,info,true],label+'FK excerpt mismatch');}
  else exact(fk.foreignKeySourceLocator,'data/configdata/ConfigDataHeroInfo.json#/'+hr+'/HeroInformation_ID',label+'FK locator mismatch');
  exact(claim.heroInfoProvenance,path+'#/heroInfo/'+fi,label+'HeroInformation attribution mismatch');
  const reference={sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/'+ir+'/HeroHeartFetterId',rawValue:id};
  exact([claim.heroInformationRecordIndex,claim.heartFetterReference],[ir,reference],label+'HeroHeartFetterId attribution mismatch');
  check(row.endpointNamespace===namespace&&claim.endpointNamespace===namespace,label+'endpoint namespace mismatch');
  check(row.sourceRecordLocator===loc&&claim.sourceRecordLocator===loc,label+'frozen physical row mismatch');
  const identity={heroId,heroInformationId:info,endpointId:id,endpointNamespace:namespace,sourceRecordLocator:loc,sourceField:field};
  exact(row,{...identity,provenance:third50Path+'#/records/'+i,LevelUpGold:row.LevelUpGold},label+'owner attribution mismatch');
  exact(row.LevelUpGold,orderedGold,label+'ordered source values mismatch');
  const values=row.LevelUpGold.map((rawGold,j)=>{tuples.push([heroId,info,ir,id,physical,j,rawGold]);return {sourceArrayIndex:j,targetLevel:j+2,sourceLocator:loc+'/LevelUpGold/'+j,rawGold};});
  exact(claim,{...identity,heroInfoProvenance:path+'#/heroInfo/'+fi,heroInformationRecordIndex:ir,heartFetterReference:reference,values},label+'source claim mismatch');
 }
 check(Buffer.byteLength(JSON.stringify(tuples))===14785&&sha(tuples)==='9355b570b9d82a1ecc531c7a184a9e962d1d43f2f5ee6ee7b88f7205c1344011','Third 50 Heart Fetter tuple mismatch');
 for(const [path,pin] of Object.entries(third50Pins))check(hashBytes(files[path])===pin,path+' bytes mismatch');
 check(hashBytes(excerptBytes)==='ed43541bb4a9265f9b05c73b39bcc1afa03c1c1f8e063d231822f7755a421999','Heart Fetter excerpt bytes mismatch');
 check(hashBytes(bytes)==='6c062ed8f8160893b1e84f6523281f65d5c3214d800f4e8984d6b38cf3573b88','Third 50 Heart Fetter evidence bytes mismatch');
}



const fourth50Table = [[99182,164,99182,183,99182,180,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",12,{"ID":99182,"recordIndex":164,"HeroInformation_ID":99182,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/164/HeroInformation_ID"}],[99183,165,99183,184,99183,181,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",13,{"ID":99183,"recordIndex":165,"HeroInformation_ID":99183,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/165/HeroInformation_ID"}],[99184,166,99184,185,99184,182,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",14,{"ID":99184,"recordIndex":166,"HeroInformation_ID":99184,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/166/HeroInformation_ID"}],[99185,167,99185,186,99185,183,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",15,{"ID":99185,"recordIndex":167,"HeroInformation_ID":99185,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/167/HeroInformation_ID"}],[99186,168,99186,187,99186,184,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",16,{"ID":99186,"recordIndex":168,"HeroInformation_ID":99186,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/168/HeroInformation_ID"}],[99187,169,99187,188,99187,185,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",17,{"ID":99187,"recordIndex":169,"HeroInformation_ID":99187,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/169/HeroInformation_ID"}],[99188,170,99188,189,99188,186,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",18,{"ID":99188,"recordIndex":170,"HeroInformation_ID":99188,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/170/HeroInformation_ID"}],[99189,171,99189,190,99189,187,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",19,{"ID":99189,"recordIndex":171,"HeroInformation_ID":99189,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/171/HeroInformation_ID"}],[99190,172,99190,191,99190,188,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",20,{"ID":99190,"recordIndex":172,"HeroInformation_ID":99190,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/172/HeroInformation_ID"}],[99191,173,99191,192,99191,189,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",21,{"ID":99191,"recordIndex":173,"HeroInformation_ID":99191,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/173/HeroInformation_ID"}],[99192,174,99192,193,99192,190,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",22,{"ID":99192,"recordIndex":174,"HeroInformation_ID":99192,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/174/HeroInformation_ID"}],[99193,175,99193,194,99193,191,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",23,{"ID":99193,"recordIndex":175,"HeroInformation_ID":99193,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/175/HeroInformation_ID"}],[99194,176,99194,195,99194,192,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",24,{"ID":99194,"recordIndex":176,"HeroInformation_ID":99194,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/176/HeroInformation_ID"}],[99195,177,99195,196,99195,193,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",25,{"ID":99195,"recordIndex":177,"HeroInformation_ID":99195,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/177/HeroInformation_ID"}],[99196,178,99196,197,99196,194,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",26,{"ID":99196,"recordIndex":178,"HeroInformation_ID":99196,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/178/HeroInformation_ID"}],[99197,179,99197,198,99197,195,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",27,{"ID":99197,"recordIndex":179,"HeroInformation_ID":99197,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/179/HeroInformation_ID"}],[99198,180,99198,199,99198,196,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",28,{"ID":99198,"recordIndex":180,"HeroInformation_ID":99198,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/180/HeroInformation_ID"}],[99199,181,99199,200,99199,197,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",29,{"ID":99199,"recordIndex":181,"HeroInformation_ID":99199,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/181/HeroInformation_ID"}],[99200,182,99200,201,99200,198,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",30,{"ID":99200,"recordIndex":182,"HeroInformation_ID":99200,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/182/HeroInformation_ID"}],[99201,183,99201,202,99201,199,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",31,{"ID":99201,"recordIndex":183,"HeroInformation_ID":99201,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/183/HeroInformation_ID"}],[99202,184,99202,203,99202,200,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",32,{"ID":99202,"recordIndex":184,"HeroInformation_ID":99202,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/184/HeroInformation_ID"}],[99203,185,99203,204,99203,201,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",33,{"ID":99203,"recordIndex":185,"HeroInformation_ID":99203,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/185/HeroInformation_ID"}],[99204,186,99204,205,99204,202,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",34,{"ID":99204,"recordIndex":186,"HeroInformation_ID":99204,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/186/HeroInformation_ID"}],[99205,187,99205,206,99205,203,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",35,{"ID":99205,"recordIndex":187,"HeroInformation_ID":99205,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/187/HeroInformation_ID"}],[99206,188,99206,207,99206,204,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",36,{"ID":99206,"recordIndex":188,"HeroInformation_ID":99206,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/188/HeroInformation_ID"}],[99207,189,99207,208,99207,205,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",37,{"ID":99207,"recordIndex":189,"HeroInformation_ID":99207,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/189/HeroInformation_ID"}],[99208,190,99208,209,99208,206,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",38,{"ID":99208,"recordIndex":190,"HeroInformation_ID":99208,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/190/HeroInformation_ID"}],[99209,191,99209,210,99209,207,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",39,{"ID":99209,"recordIndex":191,"HeroInformation_ID":99209,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/191/HeroInformation_ID"}],[99210,192,99210,211,99210,208,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",40,{"ID":99210,"recordIndex":192,"HeroInformation_ID":99210,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/192/HeroInformation_ID"}],[99211,193,99211,212,99211,209,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",41,{"ID":99211,"recordIndex":193,"HeroInformation_ID":99211,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/193/HeroInformation_ID"}],[99212,194,99212,213,99212,210,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",42,{"ID":99212,"recordIndex":194,"HeroInformation_ID":99212,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/194/HeroInformation_ID"}],[99213,195,99213,214,99213,211,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",43,{"ID":99213,"recordIndex":195,"HeroInformation_ID":99213,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/195/HeroInformation_ID"}],[99214,196,99214,215,99214,212,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",44,{"ID":99214,"recordIndex":196,"HeroInformation_ID":99214,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/196/HeroInformation_ID"}],[99215,197,99215,216,99215,213,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",45,{"ID":99215,"recordIndex":197,"HeroInformation_ID":99215,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/197/HeroInformation_ID"}],[99216,198,99216,217,99216,214,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",46,{"ID":99216,"recordIndex":198,"HeroInformation_ID":99216,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/198/HeroInformation_ID"}],[99217,199,99217,218,99217,215,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",47,{"ID":99217,"recordIndex":199,"HeroInformation_ID":99217,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/199/HeroInformation_ID"}],[99218,200,99218,219,99218,216,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",48,{"ID":99218,"recordIndex":200,"HeroInformation_ID":99218,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/200/HeroInformation_ID"}],[99219,201,99219,220,99219,217,"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json",49,{"ID":99219,"recordIndex":201,"HeroInformation_ID":99219,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/201/HeroInformation_ID"}],[99220,202,99220,221,99220,218,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",0,{"ID":99220,"recordIndex":202,"HeroInformation_ID":99220,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/202/HeroInformation_ID"}],[99221,203,99221,222,99221,219,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",1,{"ID":99221,"recordIndex":203,"HeroInformation_ID":99221,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/203/HeroInformation_ID"}],[99222,204,99222,223,99222,220,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",2,{"ID":99222,"recordIndex":204,"HeroInformation_ID":99222,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/204/HeroInformation_ID"}],[99223,205,99223,224,99223,221,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",3,{"ID":99223,"recordIndex":205,"HeroInformation_ID":99223,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/205/HeroInformation_ID"}],[99224,206,99224,225,99224,222,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",4,{"ID":99224,"recordIndex":206,"HeroInformation_ID":99224,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/206/HeroInformation_ID"}],[99225,207,99225,226,99225,223,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",5,{"ID":99225,"recordIndex":207,"HeroInformation_ID":99225,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/207/HeroInformation_ID"}],[99226,208,99226,227,99226,224,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",6,{"ID":99226,"recordIndex":208,"HeroInformation_ID":99226,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/208/HeroInformation_ID"}],[99227,209,99227,228,99227,225,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",7,{"ID":99227,"recordIndex":209,"HeroInformation_ID":99227,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/209/HeroInformation_ID"}],[99229,211,99229,231,99229,227,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",9,{"ID":99229,"recordIndex":211,"HeroInformation_ID":99229,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/211/HeroInformation_ID"}],[99230,212,99230,232,99230,228,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",10,{"ID":99230,"recordIndex":212,"HeroInformation_ID":99230,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/212/HeroInformation_ID"}],[99231,213,99231,233,99231,229,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",11,{"ID":99231,"recordIndex":213,"HeroInformation_ID":99231,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/213/HeroInformation_ID"}],[99232,214,99232,234,99232,230,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",12,{"ID":99232,"recordIndex":214,"HeroInformation_ID":99232,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/214/HeroInformation_ID"}]];
const fourth50Pins = {"evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json":"9d6d13075dcae8891f0d0006c6bd09c7b4991671d7a9b87c8981b34871167f60","evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json":"90926c29bab3ed7ebebbfa7a3014de3e6ae87f2a9b510d4662420df63c5a377a"};
const fourth50Path = 'evidence/source/bonds/hero99182-to-99232-selected50-heart-fetter-levelup-gold-raw.v1.json';
async function validateFourth50(rows, registry, projected, previousHeader) {
 const bytes=await readFile(fourth50Path), {records:claims,...header}=JSON.parse(bytes);
 exact(header,previousHeader,'Fourth 50 Heart Fetter source pins mismatch');
 const expected=fourth50Table.map(([h,,info,,id])=>[h,info,id]);
 for(const list of [rows,claims]) exact(list?.map(r=>[r?.heroId,r?.heroInformationId,r?.endpointId]),expected,'Fourth 50 Heart Fetter LevelUpGold endpoint set or order mismatch');
 const files={};for(const path of Object.keys(fourth50Pins)) files[path]=await readFile(path);
 const excerptBytes=await readFile('evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json'), excerpt=JSON.parse(excerptBytes);
 const tuples=[];
 for(const [i,[heroId,hr,info,ir,id,physical,path,fi,fk]] of fourth50Table.entries()) {
  const row=rows[i],claim=claims[i],label='Hero '+heroId+' Heart Fetter '+id+' LevelUpGold ',loc='data/configdata/ConfigDataHeroHeartFetterInfo.json#/'+physical;
  exact(registry.filter(r=>r.heroId===heroId),[{heroId,provenance:projection+'#ID='+heroId}],label+'registration mismatch');
  exact(projected[hr],{ID:heroId,Useable:true},label+'HeroInfo projection mismatch');
  const source=JSON.parse(files[path]);exact(source.heroInfo[fi],fk,label+'HeroInfo FK mismatch');
  if(heroId===6||heroId===8) {const j=heroId===6?1:2;exact(fk.excerptLocator,'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/'+j,label+'FK locator mismatch');exact([excerpt[j].ID,excerpt[j].HeroInformation_ID,excerpt[j].Useable],[heroId,info,true],label+'FK excerpt mismatch');}
  else exact(fk.foreignKeySourceLocator,'data/configdata/ConfigDataHeroInfo.json#/'+hr+'/HeroInformation_ID',label+'FK locator mismatch');
  exact(claim.heroInfoProvenance,path+'#/heroInfo/'+fi,label+'HeroInformation attribution mismatch');
  const reference={sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/'+ir+'/HeroHeartFetterId',rawValue:id};
  exact([claim.heroInformationRecordIndex,claim.heartFetterReference],[ir,reference],label+'HeroHeartFetterId attribution mismatch');
  check(row.endpointNamespace===namespace&&claim.endpointNamespace===namespace,label+'endpoint namespace mismatch');
  check(row.sourceRecordLocator===loc&&claim.sourceRecordLocator===loc,label+'frozen physical row mismatch');
  const identity={heroId,heroInformationId:info,endpointId:id,endpointNamespace:namespace,sourceRecordLocator:loc,sourceField:field};
  exact(row,{...identity,provenance:fourth50Path+'#/records/'+i,LevelUpGold:row.LevelUpGold},label+'owner attribution mismatch');
  exact(row.LevelUpGold,orderedGold,label+'ordered source values mismatch');
  const values=row.LevelUpGold.map((rawGold,j)=>{tuples.push([heroId,info,ir,id,physical,j,rawGold]);return {sourceArrayIndex:j,targetLevel:j+2,sourceLocator:loc+'/LevelUpGold/'+j,rawGold};});
  exact(claim,{...identity,heroInfoProvenance:path+'#/heroInfo/'+fi,heroInformationRecordIndex:ir,heartFetterReference:reference,values},label+'source claim mismatch');
 }
 check(Buffer.byteLength(JSON.stringify(tuples))===16351&&sha(tuples)==='59c9602b6e791eefeedb41a8404af04b0b80e47c71545544048e5ab4e2931bdc','Fourth 50 Heart Fetter tuple mismatch');
 for(const [path,pin] of Object.entries(fourth50Pins))check(hashBytes(files[path])===pin,path+' bytes mismatch');
 check(hashBytes(excerptBytes)==='ed43541bb4a9265f9b05c73b39bcc1afa03c1c1f8e063d231822f7755a421999','Heart Fetter excerpt bytes mismatch');
 check(hashBytes(bytes)==='cebd0ef418f8fe21392ae8fcfa78d49cb6aa93b6fe7a1c8a6b25baee48e0a1e0','Fourth 50 Heart Fetter evidence bytes mismatch');
}




const fifth50Table = [[99233,215,99233,235,99233,231,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",13,{"ID":99233,"recordIndex":215,"HeroInformation_ID":99233,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/215/HeroInformation_ID"}],[99234,216,99234,236,99234,232,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",14,{"ID":99234,"recordIndex":216,"HeroInformation_ID":99234,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/216/HeroInformation_ID"}],[99235,217,99235,237,99235,233,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",15,{"ID":99235,"recordIndex":217,"HeroInformation_ID":99235,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/217/HeroInformation_ID"}],[99236,218,99236,238,99236,234,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",16,{"ID":99236,"recordIndex":218,"HeroInformation_ID":99236,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/218/HeroInformation_ID"}],[99237,219,99237,239,99237,235,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",17,{"ID":99237,"recordIndex":219,"HeroInformation_ID":99237,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/219/HeroInformation_ID"}],[99238,220,99238,240,99238,236,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",18,{"ID":99238,"recordIndex":220,"HeroInformation_ID":99238,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/220/HeroInformation_ID"}],[99239,221,99239,241,99239,237,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",19,{"ID":99239,"recordIndex":221,"HeroInformation_ID":99239,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/221/HeroInformation_ID"}],[99240,222,99240,242,99240,238,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",20,{"ID":99240,"recordIndex":222,"HeroInformation_ID":99240,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/222/HeroInformation_ID"}],[99241,223,99241,243,99241,239,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",21,{"ID":99241,"recordIndex":223,"HeroInformation_ID":99241,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/223/HeroInformation_ID"}],[99242,224,99242,244,99242,240,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",22,{"ID":99242,"recordIndex":224,"HeroInformation_ID":99242,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/224/HeroInformation_ID"}],[99243,225,99243,245,99243,241,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",23,{"ID":99243,"recordIndex":225,"HeroInformation_ID":99243,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/225/HeroInformation_ID"}],[99244,226,99244,246,99244,242,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",24,{"ID":99244,"recordIndex":226,"HeroInformation_ID":99244,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/226/HeroInformation_ID"}],[99245,227,99245,247,99245,243,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",25,{"ID":99245,"recordIndex":227,"HeroInformation_ID":99245,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/227/HeroInformation_ID"}],[99246,228,99246,248,99246,244,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",26,{"ID":99246,"recordIndex":228,"HeroInformation_ID":99246,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/228/HeroInformation_ID"}],[99247,229,99247,249,99247,245,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",27,{"ID":99247,"recordIndex":229,"HeroInformation_ID":99247,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/229/HeroInformation_ID"}],[99249,231,99249,252,99249,247,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",29,{"ID":99249,"recordIndex":231,"HeroInformation_ID":99249,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/231/HeroInformation_ID"}],[99250,232,99250,253,99250,248,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",30,{"ID":99250,"recordIndex":232,"HeroInformation_ID":99250,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/232/HeroInformation_ID"}],[99251,233,99251,254,99251,249,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",31,{"ID":99251,"recordIndex":233,"HeroInformation_ID":99251,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/233/HeroInformation_ID"}],[99252,234,99252,255,99252,250,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",32,{"ID":99252,"recordIndex":234,"HeroInformation_ID":99252,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/234/HeroInformation_ID"}],[99253,235,99253,256,99253,251,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",33,{"ID":99253,"recordIndex":235,"HeroInformation_ID":99253,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/235/HeroInformation_ID"}],[99254,236,99254,257,99254,252,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",34,{"ID":99254,"recordIndex":236,"HeroInformation_ID":99254,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/236/HeroInformation_ID"}],[99255,237,99255,258,99255,253,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",35,{"ID":99255,"recordIndex":237,"HeroInformation_ID":99255,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/237/HeroInformation_ID"}],[99256,238,99256,259,99256,254,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",36,{"ID":99256,"recordIndex":238,"HeroInformation_ID":99256,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/238/HeroInformation_ID"}],[99257,239,99257,260,99257,255,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",37,{"ID":99257,"recordIndex":239,"HeroInformation_ID":99257,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/239/HeroInformation_ID"}],[99258,240,99258,261,99258,256,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",38,{"ID":99258,"recordIndex":240,"HeroInformation_ID":99258,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/240/HeroInformation_ID"}],[99259,241,99259,262,99259,257,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",39,{"ID":99259,"recordIndex":241,"HeroInformation_ID":99259,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/241/HeroInformation_ID"}],[99260,242,99260,263,99260,258,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",40,{"ID":99260,"recordIndex":242,"HeroInformation_ID":99260,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/242/HeroInformation_ID"}],[99261,243,99261,264,99261,259,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",41,{"ID":99261,"recordIndex":243,"HeroInformation_ID":99261,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/243/HeroInformation_ID"}],[99262,244,99262,265,99262,260,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",42,{"ID":99262,"recordIndex":244,"HeroInformation_ID":99262,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/244/HeroInformation_ID"}],[99263,245,99263,266,99263,261,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",43,{"ID":99263,"recordIndex":245,"HeroInformation_ID":99263,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/245/HeroInformation_ID"}],[99264,246,99264,267,99264,262,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",44,{"ID":99264,"recordIndex":246,"HeroInformation_ID":99264,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/246/HeroInformation_ID"}],[99265,247,99265,268,99265,263,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",45,{"ID":99265,"recordIndex":247,"HeroInformation_ID":99265,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/247/HeroInformation_ID"}],[99266,248,99266,269,99266,264,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",46,{"ID":99266,"recordIndex":248,"HeroInformation_ID":99266,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/248/HeroInformation_ID"}],[99267,249,99267,270,99267,265,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",47,{"ID":99267,"recordIndex":249,"HeroInformation_ID":99267,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/249/HeroInformation_ID"}],[99268,250,99268,271,99268,266,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",48,{"ID":99268,"recordIndex":250,"HeroInformation_ID":99268,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/250/HeroInformation_ID"}],[99269,251,99269,272,99269,267,"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json",49,{"ID":99269,"recordIndex":251,"HeroInformation_ID":99269,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/251/HeroInformation_ID"}],[99270,252,99270,273,99270,268,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",0,{"ID":99270,"recordIndex":252,"HeroInformation_ID":99270,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/252/HeroInformation_ID"}],[99271,253,99271,274,99271,269,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",1,{"ID":99271,"recordIndex":253,"HeroInformation_ID":99271,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/253/HeroInformation_ID"}],[99272,254,99272,275,99272,270,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",2,{"ID":99272,"recordIndex":254,"HeroInformation_ID":99272,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/254/HeroInformation_ID"}],[99273,255,99273,276,99273,271,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",3,{"ID":99273,"recordIndex":255,"HeroInformation_ID":99273,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/255/HeroInformation_ID"}],[99274,256,99274,277,99274,272,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",4,{"ID":99274,"recordIndex":256,"HeroInformation_ID":99274,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/256/HeroInformation_ID"}],[99275,257,99275,278,99275,273,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",5,{"ID":99275,"recordIndex":257,"HeroInformation_ID":99275,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/257/HeroInformation_ID"}],[99276,258,99276,279,99276,274,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",6,{"ID":99276,"recordIndex":258,"HeroInformation_ID":99276,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/258/HeroInformation_ID"}],[99277,259,99277,280,99277,275,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",7,{"ID":99277,"recordIndex":259,"HeroInformation_ID":99277,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/259/HeroInformation_ID"}],[99278,260,99278,281,99278,276,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",8,{"ID":99278,"recordIndex":260,"HeroInformation_ID":99278,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/260/HeroInformation_ID"}],[99279,261,99279,282,99279,277,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",9,{"ID":99279,"recordIndex":261,"HeroInformation_ID":99279,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/261/HeroInformation_ID"}],[99280,262,99280,283,99280,278,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",10,{"ID":99280,"recordIndex":262,"HeroInformation_ID":99280,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/262/HeroInformation_ID"}],[99281,263,99281,284,99281,279,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",11,{"ID":99281,"recordIndex":263,"HeroInformation_ID":99281,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/263/HeroInformation_ID"}],[99282,264,99282,285,99282,280,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",12,{"ID":99282,"recordIndex":264,"HeroInformation_ID":99282,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/264/HeroInformation_ID"}],[99283,265,99283,286,99283,281,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",13,{"ID":99283,"recordIndex":265,"HeroInformation_ID":99283,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/265/HeroInformation_ID"}]];
const fifth50Pins = {"evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json":"90926c29bab3ed7ebebbfa7a3014de3e6ae87f2a9b510d4662420df63c5a377a","evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json":"e53ecde6744f195519df98c89d3b2d1b9ab3d4da86944416149e75e6851a3055"};
const fifth50Path = 'evidence/source/bonds/hero99233-to-99283-selected50-heart-fetter-levelup-gold-raw.v1.json';
async function validateFifth50(rows, registry, projected, previousHeader) {
 const bytes=await readFile(fifth50Path), {records:claims,...header}=JSON.parse(bytes);
 exact(header,previousHeader,'Fifth 50 Heart Fetter source pins mismatch');
 const expected=fifth50Table.map(([h,,info,,id])=>[h,info,id]);
 for(const list of [rows,claims]) exact(list?.map(r=>[r?.heroId,r?.heroInformationId,r?.endpointId]),expected,'Fifth 50 Heart Fetter LevelUpGold endpoint set or order mismatch');
 const files={};for(const path of Object.keys(fifth50Pins)) files[path]=await readFile(path);
 const excerptBytes=await readFile('evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json'), excerpt=JSON.parse(excerptBytes);
 const tuples=[];
 for(const [i,[heroId,hr,info,ir,id,physical,path,fi,fk]] of fifth50Table.entries()) {
  const row=rows[i],claim=claims[i],label='Hero '+heroId+' Heart Fetter '+id+' LevelUpGold ',loc='data/configdata/ConfigDataHeroHeartFetterInfo.json#/'+physical;
  exact(registry.filter(r=>r.heroId===heroId),[{heroId,provenance:projection+'#ID='+heroId}],label+'registration mismatch');
  exact(projected[hr],{ID:heroId,Useable:true},label+'HeroInfo projection mismatch');
  const source=JSON.parse(files[path]);exact(source.heroInfo[fi],fk,label+'HeroInfo FK mismatch');
  if(heroId===6||heroId===8) {const j=heroId===6?1:2;exact(fk.excerptLocator,'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/'+j,label+'FK locator mismatch');exact([excerpt[j].ID,excerpt[j].HeroInformation_ID,excerpt[j].Useable],[heroId,info,true],label+'FK excerpt mismatch');}
  else exact(fk.foreignKeySourceLocator,'data/configdata/ConfigDataHeroInfo.json#/'+hr+'/HeroInformation_ID',label+'FK locator mismatch');
  exact(claim.heroInfoProvenance,path+'#/heroInfo/'+fi,label+'HeroInformation attribution mismatch');
  const reference={sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/'+ir+'/HeroHeartFetterId',rawValue:id};
  exact([claim.heroInformationRecordIndex,claim.heartFetterReference],[ir,reference],label+'HeroHeartFetterId attribution mismatch');
  check(row.endpointNamespace===namespace&&claim.endpointNamespace===namespace,label+'endpoint namespace mismatch');
  check(row.sourceRecordLocator===loc&&claim.sourceRecordLocator===loc,label+'frozen physical row mismatch');
  const identity={heroId,heroInformationId:info,endpointId:id,endpointNamespace:namespace,sourceRecordLocator:loc,sourceField:field};
  exact(row,{...identity,provenance:fifth50Path+'#/records/'+i,LevelUpGold:row.LevelUpGold},label+'owner attribution mismatch');
  exact(row.LevelUpGold,orderedGold,label+'ordered source values mismatch');
  const values=row.LevelUpGold.map((rawGold,j)=>{tuples.push([heroId,info,ir,id,physical,j,rawGold]);return {sourceArrayIndex:j,targetLevel:j+2,sourceLocator:loc+'/LevelUpGold/'+j,rawGold};});
  exact(claim,{...identity,heroInfoProvenance:path+'#/heroInfo/'+fi,heroInformationRecordIndex:ir,heartFetterReference:reference,values},label+'source claim mismatch');
 }
 check(Buffer.byteLength(JSON.stringify(tuples))===16351&&sha(tuples)==='eb27b4450e36ca1e33219984603e85a269d0a9747c014ad0556438064ffcbc41','Fifth 50 Heart Fetter tuple mismatch');
 for(const [path,pin] of Object.entries(fifth50Pins))check(hashBytes(files[path])===pin,path+' bytes mismatch');
 check(hashBytes(excerptBytes)==='ed43541bb4a9265f9b05c73b39bcc1afa03c1c1f8e063d231822f7755a421999','Heart Fetter excerpt bytes mismatch');
 check(hashBytes(bytes)==='5791745b6912aa626744533fec3c32a54c6cb31dc24ab4c1b467d847c4868458','Fifth 50 Heart Fetter evidence bytes mismatch');
}





const final4Table = [[99284,266,99284,287,99284,282,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",14,{"ID":99284,"recordIndex":266,"HeroInformation_ID":99284,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/266/HeroInformation_ID"}],[99285,267,99285,288,99285,283,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",15,{"ID":99285,"recordIndex":267,"HeroInformation_ID":99285,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/267/HeroInformation_ID"}],[99286,268,99286,289,99286,284,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",16,{"ID":99286,"recordIndex":268,"HeroInformation_ID":99286,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/268/HeroInformation_ID"}],[99287,269,99287,290,99287,285,"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json",17,{"ID":99287,"recordIndex":269,"HeroInformation_ID":99287,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/269/HeroInformation_ID"}]];
const final4Pins = {"evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json":"e53ecde6744f195519df98c89d3b2d1b9ab3d4da86944416149e75e6851a3055"};
const final4Path = 'evidence/source/bonds/hero99284-99287-heart-fetter-levelup-gold-raw.v1.json';
async function validateFinal4(rows, registry, projected, previousHeader) {
 const bytes=await readFile(final4Path), {records:claims,...header}=JSON.parse(bytes);
 exact(header,previousHeader,'Final 4 Heart Fetter source pins mismatch');
 const expected=final4Table.map(([h,,info,,id])=>[h,info,id]);
 for(const list of [rows,claims]) exact(list?.map(r=>[r?.heroId,r?.heroInformationId,r?.endpointId]),expected,'Final 4 Heart Fetter LevelUpGold endpoint set or order mismatch');
 const files={};for(const path of Object.keys(final4Pins)) files[path]=await readFile(path);
 const excerptBytes=await readFile('evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json'), excerpt=JSON.parse(excerptBytes);
 const tuples=[];
 for(const [i,[heroId,hr,info,ir,id,physical,path,fi,fk]] of final4Table.entries()) {
  const row=rows[i],claim=claims[i],label='Hero '+heroId+' Heart Fetter '+id+' LevelUpGold ',loc='data/configdata/ConfigDataHeroHeartFetterInfo.json#/'+physical;
  exact(registry.filter(r=>r.heroId===heroId),[{heroId,provenance:projection+'#ID='+heroId}],label+'registration mismatch');
  exact(projected[hr],{ID:heroId,Useable:true},label+'HeroInfo projection mismatch');
  const source=JSON.parse(files[path]);exact(source.heroInfo[fi],fk,label+'HeroInfo FK mismatch');
  if(heroId===6||heroId===8) {const j=heroId===6?1:2;exact(fk.excerptLocator,'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/'+j,label+'FK locator mismatch');exact([excerpt[j].ID,excerpt[j].HeroInformation_ID,excerpt[j].Useable],[heroId,info,true],label+'FK excerpt mismatch');}
  else exact(fk.foreignKeySourceLocator,'data/configdata/ConfigDataHeroInfo.json#/'+hr+'/HeroInformation_ID',label+'FK locator mismatch');
  exact(claim.heroInfoProvenance,path+'#/heroInfo/'+fi,label+'HeroInformation attribution mismatch');
  const reference={sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/'+ir+'/HeroHeartFetterId',rawValue:id};
  exact([claim.heroInformationRecordIndex,claim.heartFetterReference],[ir,reference],label+'HeroHeartFetterId attribution mismatch');
  check(row.endpointNamespace===namespace&&claim.endpointNamespace===namespace,label+'endpoint namespace mismatch');
  check(row.sourceRecordLocator===loc&&claim.sourceRecordLocator===loc,label+'frozen physical row mismatch');
  const identity={heroId,heroInformationId:info,endpointId:id,endpointNamespace:namespace,sourceRecordLocator:loc,sourceField:field};
  exact(row,{...identity,provenance:final4Path+'#/records/'+i,LevelUpGold:row.LevelUpGold},label+'owner attribution mismatch');
  exact(row.LevelUpGold,orderedGold,label+'ordered source values mismatch');
  const values=row.LevelUpGold.map((rawGold,j)=>{tuples.push([heroId,info,ir,id,physical,j,rawGold]);return {sourceArrayIndex:j,targetLevel:j+2,sourceLocator:loc+'/LevelUpGold/'+j,rawGold};});
  exact(claim,{...identity,heroInfoProvenance:path+'#/heroInfo/'+fi,heroInformationRecordIndex:ir,heartFetterReference:reference,values},label+'source claim mismatch');
 }
 check(Buffer.byteLength(JSON.stringify(tuples))===1309&&sha(tuples)==='5bbe7e416406e51d30abe8cf8f2dce82700aca09f03c067484859e0f614731e3','Final 4 Heart Fetter tuple mismatch');
 for(const [path,pin] of Object.entries(final4Pins))check(hashBytes(files[path])===pin,path+' bytes mismatch');
 check(hashBytes(excerptBytes)==='ed43541bb4a9265f9b05c73b39bcc1afa03c1c1f8e063d231822f7755a421999','Heart Fetter excerpt bytes mismatch');
 check(hashBytes(bytes)==='d0670ec33f78934cc9599c2ddeb0e387a9e4c3ee3e9a3f1fc46439cd1589e25e','Final 4 Heart Fetter evidence bytes mismatch');
}






const sharedGoldPath = 'evidence/source/bonds/hero1-to-99248-shared6-heart-fetter-levelup-gold-raw.v1.json';
const sharedFkPath = 'evidence/source/bonds/hero1-to-99248-shared7-fetter-4-5-levelup-materials-raw.v1.json';
// Frozen HeroInfo ID/row, primary ID/row, peer ID/row, Heart ID/row, FK evidence index.
// Hero 28 (FK index 1) has only one Heart reference and stays in the first 50.
const sharedSources = [
  [1, 1, 1, 0, 1012, 1, 1, 0, 0],
  [37, 36, 37, 36, 2004, 37, 37, 35, 2],
  [84, 82, 84, 84, 2084, 110, 84, 82, 3],
  [89, 87, 89, 89, 90, 90, 89, 87, 4],
  [99228, 210, 99228, 229, 812, 230, 99228, 226, 5],
  [99248, 230, 99248, 250, 2005, 251, 99248, 246, 6],
];

async function validateSharedHeartGold(rows, registry, projected, expectedHeader) {
  const [bytes, fkBytes] = await Promise.all([readFile(sharedGoldPath), readFile(sharedFkPath)]);
  const {records: claims, ...header} = JSON.parse(bytes);
  const {heroInfo} = JSON.parse(fkBytes);
  const heroes = sharedSources.map(([id]) => id);
  for (const list of [rows, claims]) {
    exact(Array.isArray(list) && list.map(r => r?.heroId), heroes,
      'Shared 6 Heart Fetter LevelUpGold endpoint set or order mismatch');
  }
  exact(header, expectedHeader, 'Shared 6 Heart Fetter source pins mismatch');
  const locator = index => 'data/configdata/ConfigDataHeroInformationInfo.json#/' + index + '/HeroHeartFetterId';
  const tuples = [];
  for (const [i, source] of sharedSources.entries()) {
    const [heroId, hr, heroInformationId, ir, peerId, pr, endpointId, physical, fkIndex] = source;
    const label = 'Hero ' + heroId + ' Heart Fetter ' + endpointId + ' LevelUpGold ';
    const row = rows[i], claim = claims[i], peer = claim.peer;
    exact(registry.filter(r => r.heroId === heroId), [{heroId, provenance:projection+'#ID='+heroId}],
      label+'registration mismatch');
    exact(projected[hr], {ID:heroId, Useable:true}, label+'HeroInfo projection mismatch');
    exact(heroInfo?.[fkIndex], {ID:heroId, recordIndex:hr, HeroInformation_ID:heroInformationId,
      foreignKeySourceLocator:'data/configdata/ConfigDataHeroInfo.json#/'+hr+'/HeroInformation_ID'},
      label+'HeroInfo FK mismatch');
    const heroInfoProvenance = sharedFkPath+'#/heroInfo/'+fkIndex;
    exact([claim.heroInfoProvenance, row.heroInformationId, claim.heroInformationId,
      claim.heroInformationRecordIndex, claim.heartFetterReference?.sourceLocator],
      [heroInfoProvenance, heroInformationId, heroInformationId, ir, locator(ir)],
      label+'primary HeroInformation attribution mismatch');
    const heartFetterReference = {sourceLocator:locator(ir), rawValue:endpointId};
    exact(claim.heartFetterReference, heartFetterReference, label+'HeroHeartFetterId attribution mismatch');
    exact([peer?.heroInformationId, peer?.heroInformationRecordIndex, peer?.heartFetterReference?.sourceLocator],
      [peerId, pr, locator(pr)], label+'peer HeroInformation attribution mismatch');
    const expectedPeer = {heroInformationId:peerId, heroInformationRecordIndex:pr,
      heartFetterReference:{sourceLocator:locator(pr), rawValue:endpointId}};
    exact(peer, expectedPeer, label+'peer HeroHeartFetterId attribution mismatch');
    const loc = 'data/configdata/ConfigDataHeroHeartFetterInfo.json#/'+physical;
    for (const entry of [row, claim]) {
      check(entry.endpointId === endpointId, label+'endpoint mismatch');
      check(entry.endpointNamespace === namespace, label+'endpoint namespace mismatch');
      check(entry.sourceRecordLocator === loc, label+'frozen physical row mismatch');
    }
    const identity = {heroId, heroInformationId, endpointId, endpointNamespace:namespace,
      sourceRecordLocator:loc, sourceField:field};
    exact(row, {...identity, provenance:sharedGoldPath+'#/records/'+i, LevelUpGold:row.LevelUpGold},
      label+'owner attribution mismatch');
    exact(claim, {...identity, heroInfoProvenance, heroInformationRecordIndex:ir,
      heartFetterReference, peer:expectedPeer, values:claim.values}, label+'source claim mismatch');
    exact(row.LevelUpGold, orderedGold, label+'ordered source values mismatch');
    const values = row.LevelUpGold.map((rawGold, j) => {
      tuples.push([heroId, heroInformationId, ir, endpointId, physical, j, rawGold]);
      return {sourceArrayIndex:j, targetLevel:j+2, sourceLocator:loc+'/LevelUpGold/'+j, rawGold};
    });
    exact(claim.values, values, label+'ordered source values mismatch');
  }
  check(Buffer.byteLength(JSON.stringify(tuples)) === 1522 &&
    sha(tuples) === '0da691a2ca76023b00c131598044b8599f5611dc4951796c69a49fa105974704',
    'Shared 6 Heart Fetter ordered tuple mismatch');
  check(hashBytes(fkBytes) === '3185d50d3a7a4ebfa728668b383444d036e87d0996321e67915cb07609340914',
    'Shared 6 Heart Fetter FK evidence bytes mismatch');
  check(hashBytes(bytes) === 'f203e439d7fd5c294bd53d411034ac065ae72d10a5d8d68490d38c3d37df474b',
    'Shared 6 Heart Fetter evidence bytes mismatch');
}

async function validateInternalHeartGold() {
  const [ownerBytes, proofBytes, fkBytes, registryBytes, projectedBytes] = await Promise.all(
    [C, goldPath, fkPath, 'canonical/hero-identities.v1.json', projection].map(path => readFile(path)));
  const {internalHeroHeartFetterSkills, internalHeaderFields, ...goldOwner} = JSON.parse(ownerBytes);
  const {internalLevelUpGold: section, ...legacy} = goldOwner;
  const {records: claims, ...header} = JSON.parse(proofBytes);
  const fk = JSON.parse(fkBytes);
  const registry = JSON.parse(registryBytes).records;
  const projected = JSON.parse(projectedBytes).records;
  const rows = section?.records?.slice(0,5);
  const nextRows = section?.records?.slice(5,55);
  const secondRows = section?.records?.slice(55,105);
  const thirdRows = section?.records?.slice(105,155);
  const fourthRows = section?.records?.slice(155,205);
  const fifthRows = section?.records?.slice(205,255);
  const finalRows = section?.records?.slice(255,259);
  check(section?.schemaVersion === 1 && Array.isArray(rows) && section.records.length === 265, 'Heart Fetter LevelUpGold section mismatch');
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
  const prefix=JSON.stringify({...legacy,internalLevelUpGold:{schemaVersion:1,records:rows}},null,2)+'\n';
  check(Buffer.byteLength(prefix)===7954 && hashBytes(prefix) === '44e45ca2ab9d43aea95e4afea264334f95c9f8b27113b0e9da646ff16d47cf98',
    'Heart Fetter LevelUpGold owner bytes mismatch');
  await validateFirst50(nextRows, registry, projected, header);
  const previous=JSON.stringify({...legacy,internalLevelUpGold:{schemaVersion:1,records:section.records.slice(0,55)}},null,2)+'\n';
  check(Buffer.byteLength(previous)===39434 && hashBytes(previous)==='e0d41ea6447d35334c01938c2b05a8a8a7878df43ca4099ee311d43e5f586de9','First 50 Heart Fetter owner bytes mismatch');
  await validateSecond50(secondRows, registry, projected, header);
  const priorSecond=JSON.stringify({...legacy,internalLevelUpGold:{schemaVersion:1,records:section.records.slice(0,105)}},null,2)+'\n';
  check(Buffer.byteLength(priorSecond)===71090 && hashBytes(priorSecond)==='6578f6b58860e049c4b640e422c150cc19ce29ea1b2bb989e49288a31782ff4f','Second 50 Heart Fetter owner bytes mismatch');
  await validateThird50(thirdRows, registry, projected, header);
  const priorThird=JSON.stringify({...legacy,internalLevelUpGold:{schemaVersion:1,records:section.records.slice(0,155)}},null,2)+'\n';
  check(Buffer.byteLength(priorThird)===103156 && hashBytes(priorThird)==='5f17539d9c7e1c32e381475beae05cd7800a9b44eaccf9506f460e1e6605a7c7','Third 50 Heart Fetter owner bytes mismatch');
  await validateFourth50(fourthRows, registry, projected, header);
  const priorFourth=JSON.stringify({...legacy,internalLevelUpGold:{schemaVersion:1,records:section.records.slice(0,205)}},null,2)+'\n';
  check(Buffer.byteLength(priorFourth)===135496 && hashBytes(priorFourth)==='28ffb05e12ad50ebf3b5bcffbd8d4beff9ddddac2a5e246838652ef3d2e890dd','Fourth 50 Heart Fetter owner bytes mismatch');
  await validateFifth50(fifthRows, registry, projected, header);
  const priorFifth=JSON.stringify({...legacy,internalLevelUpGold:{schemaVersion:1,records:section.records.slice(0,255)}},null,2)+'\n';
  check(Buffer.byteLength(priorFifth)===167836 && hashBytes(priorFifth)==='b8201083c67c038f87b82bbc23fe62118e6766336ee2caa604526bbf2dc1e6bb','Fifth 50 Heart Fetter owner bytes mismatch');
  await validateFinal4(finalRows, registry, projected, header);
  const priorFinal = JSON.stringify({...legacy, internalLevelUpGold:{schemaVersion:1,
    records:section.records.slice(0,259)}}, null, 2) + '\n';
  check(Buffer.byteLength(priorFinal) === 170364 && hashBytes(priorFinal) === 'fd9e5d517a2524f4bdee576ef4f47aa7b95bcb19def5ccd808bf72c66f2a59c3', 'Final 4 Heart Fetter owner bytes mismatch');
  await validateSharedHeartGold(section.records.slice(259), registry, projected, header);
  const restoredGold = JSON.stringify(goldOwner,null,2) + '\n';
  check(Buffer.byteLength(restoredGold) === 174154 && hashBytes(restoredGold) === 'f5e164741bf43eeec97cedba5cf03ce3d475b98b22122590b4a0db4c802a72c6',
    'Shared 6 Heart Fetter owner bytes mismatch');
  console.log('Heroes 3/4/5/7/9 Heart Fetter internal LevelUpGold: PASS (5 Heart Fetter endpoints; 45 ordered raw values; no publication)');
  console.log('Heroes 6/8/10–14/17–36/38–45/47–49/51–62 Heart Fetter internal LevelUpGold: PASS (50 Heart Fetter endpoints; 450 ordered raw values; no publication)');
  console.log('Heroes 63–67/69–83/85–88/91–106/108–116/118 Heart Fetter internal LevelUpGold: PASS (50 Heart Fetter endpoints; 450 ordered raw values; no publication)');
  console.log('Heroes 119–127/129–148/99161–99181 Heart Fetter internal LevelUpGold: PASS (50 Heart Fetter endpoints; 450 ordered raw values; no publication)');
  console.log('Heroes 99182–99227/99229–99232 Heart Fetter internal LevelUpGold: PASS (50 Heart Fetter endpoints; 450 ordered raw values; no publication)');
  console.log('Heroes 99233–99247/99249–99283 Heart Fetter internal LevelUpGold: PASS (50 Heart Fetter endpoints; 450 ordered raw values; no publication)');
  console.log('Heroes 99284/99285/99286/99287 Heart Fetter internal LevelUpGold: PASS (4 Heart Fetter endpoints; 36 ordered raw values; no publication)');
  console.log('Heroes 1/37/84/89/99228/99248 Heart Fetter internal LevelUpGold: PASS (6 Heart Fetter endpoints; 54 ordered raw values; no publication)');
}

// These expectations come from the frozen Heart arrays, independently of both new files.
const materialsPath = 'canonical/hero-heart-fetter-levelup-materials-raw-internal.v1.json';
const materialsProof = 'evidence/source/bonds/hero3-4-5-7-9-heart-fetter-levelup-materials-raw.v1.json';
const firstMaterialsProof = 'evidence/source/bonds/hero6-to-62-selected50-heart-fetter-levelup-materials-raw.v1.json';
const secondMaterialsProof = 'evidence/source/bonds/hero63-to-118-selected50-heart-fetter-levelup-materials-raw.v1.json';
const thirdMaterialsProof = 'evidence/source/bonds/hero119-to-99181-selected50-heart-fetter-levelup-materials-raw.v1.json';
const fourthMaterialsProof = 'evidence/source/bonds/hero99182-to-99232-selected50-heart-fetter-levelup-materials-raw.v1.json';
const fifthMaterialsProof = 'evidence/source/bonds/hero99233-to-99283-selected50-heart-fetter-levelup-materials-raw.v1.json';
const lanceMaterialsProof = 'evidence/source/bonds/hero16-heart-fetter-levelup-materials-raw.v1.json';
const sharedMaterialsProof = 'evidence/source/bonds/hero1-to-99248-shared6-heart-fetter-levelup-materials-raw.v1.json';
const finalMaterialsProof = 'evidence/source/bonds/hero99284-99287-heart-fetter-levelup-materials-raw.v1.json';
const pilotScope = 'Internal Heart Fetter LevelUpMaterials for Heroes 3, 4, 5, 7, and 9.';
const firstMaterialsScope = pilotScope+' Includes Heroes 6, 8, 10–14, 17–36, 38–45, 47–49, and 51–62.';
const secondMaterialsScope = firstMaterialsScope+' Includes Heroes 63–67, 69–83, 85–88, 91–106, 108–116, and 118.';
const thirdMaterialsScope = secondMaterialsScope+' Includes Heroes 119–127, 129–148, and 99161–99181.';
const fourthMaterialsScope = thirdMaterialsScope+' Includes Heroes 99182–99227 and 99229–99232.';
const fifthMaterialsScope = fourthMaterialsScope+' Includes Heroes 99233–99247 and 99249–99283.';
const finalMaterialsScope = fifthMaterialsScope+' Includes Heroes 99284–99287.';
const sharedMaterialsScope = finalMaterialsScope+' Includes Heroes 1, 37, 84, 89, 99228, and 99248.';
const lanceMaterialsScope = sharedMaterialsScope+' Includes Hero 16.';
const relationPath = 'canonical/hero-fetter-material-relations.v1.json';
const ordinaryPath = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json';
const itemSources = [
  'evidence/source/bonds/hero15-fetter-material-relations.v1.json',
  'evidence/source/bonds/hero16-fetter-74-75-levelup-materials-raw.v1.json',
  'evidence/source/bonds/hero3-7-10-12-21-fetter-4-5-levelup-materials-raw.v1.json',
  'evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json',
  'evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json',
  'evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json',
];
const materialItems = {
  3: [3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],
  4: [3237,3206,3236,3206,3235,3218,3234,3218,3237,3241,3236,3240,3235,3239,3234,3238,3246,3224],
  5: [3234,3206,3235,3206,3236,3218,3237,3218,3234,3238,3235,3239,3236,3240,3237,3241,3246,3224],
  7: [3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],
  9: [3234,3204,3235,3204,3236,3216,3237,3216,3234,3238,3235,3239,3236,3240,3237,3241,3246,3222],
};
const firstMaterialItems = {
  6: [3236,3205,3234,3205,3237,3217,3235,3217,3236,3240,3234,3238,3237,3241,3235,3239,3246,3223],
  8: [3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],
  10: [3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],
  11: [3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],
  12: [3237,3208,3236,3208,3235,3220,3234,3220,3237,3241,3236,3240,3235,3239,3234,3238,3246,3226],
  13: [3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],
  14: [3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],
  17: [3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],
  18: [3236,3207,3234,3207,3237,3219,3235,3219,3236,3240,3234,3238,3237,3241,3235,3239,3246,3225],
  19: [3235,3204,3237,3204,3234,3216,3236,3216,3235,3239,3237,3241,3234,3238,3236,3240,3246,3222],
  20: [3237,3205,3236,3205,3235,3217,3234,3217,3237,3241,3236,3240,3235,3239,3234,3238,3246,3223],
  21: [3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],
  22: [3236,3207,3234,3207,3237,3219,3235,3219,3236,3240,3234,3238,3237,3241,3235,3239,3246,3225],
  23: [3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],
  24: [3237,3205,3236,3205,3235,3217,3234,3217,3237,3241,3236,3240,3235,3239,3234,3238,3246,3223],
  25: [3234,3204,3235,3204,3236,3216,3237,3216,3234,3238,3235,3239,3236,3240,3237,3241,3246,3222],
  26: [3236,3204,3234,3204,3237,3216,3235,3216,3236,3240,3234,3238,3237,3241,3235,3239,3246,3222],
  27: [3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],
  28: [3237,3209,3236,3209,3235,3221,3234,3221,3237,3241,3236,3240,3235,3239,3234,3238,3246,3227],
  29: [3234,3206,3235,3206,3236,3218,3237,3218,3234,3238,3235,3239,3236,3240,3237,3241,3246,3224],
  30: [3236,3207,3234,3207,3237,3219,3235,3219,3236,3240,3234,3238,3237,3241,3235,3239,3246,3225],
  31: [3235,3206,3237,3206,3234,3218,3236,3218,3235,3239,3237,3241,3234,3238,3236,3240,3246,3224],
  32: [3237,3205,3236,3205,3235,3217,3234,3217,3237,3241,3236,3240,3235,3239,3234,3238,3246,3223],
  33: [3234,3209,3235,3209,3236,3221,3237,3221,3234,3238,3235,3239,3236,3240,3237,3241,3246,3227],
  34: [3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],
  35: [3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],
  36: [3237,3209,3236,3209,3235,3221,3234,3221,3237,3241,3236,3240,3235,3239,3234,3238,3246,3227],
  38: [3236,3205,3234,3205,3237,3217,3235,3217,3236,3240,3234,3238,3237,3241,3235,3239,3246,3223],
  39: [3235,3204,3237,3204,3234,3216,3236,3216,3235,3239,3237,3241,3234,3238,3236,3240,3246,3222],
  40: [3237,3208,3236,3208,3235,3220,3234,3220,3237,3241,3236,3240,3235,3239,3234,3238,3246,3226],
  41: [3234,3204,3235,3204,3236,3216,3237,3216,3234,3238,3235,3239,3236,3240,3237,3241,3246,3222],
  42: [3236,3205,3234,3205,3237,3217,3235,3217,3236,3240,3234,3238,3237,3241,3235,3239,3246,3223],
  43: [3235,3206,3237,3206,3234,3218,3236,3218,3235,3239,3237,3241,3234,3238,3236,3240,3246,3224],
  44: [3237,3205,3236,3205,3235,3217,3234,3217,3237,3241,3236,3240,3235,3239,3234,3238,3246,3223],
  45: [3234,3204,3235,3204,3236,3216,3237,3216,3234,3238,3235,3239,3236,3240,3237,3241,3246,3222],
  47: [3235,3205,3237,3205,3234,3217,3236,3217,3235,3239,3237,3241,3234,3238,3236,3240,3246,3223],
  48: [3237,3208,3236,3208,3235,3220,3234,3220,3237,3241,3236,3240,3235,3239,3234,3238,3246,3226],
  49: [3234,3209,3235,3209,3236,3221,3237,3221,3234,3238,3235,3239,3236,3240,3237,3241,3246,3227],
  51: [3235,3206,3237,3206,3234,3218,3236,3218,3235,3239,3237,3241,3234,3238,3236,3240,3246,3224],
  52: [3237,3204,3236,3204,3235,3216,3234,3216,3237,3241,3236,3240,3235,3239,3234,3238,3246,3222],
  53: [3234,3205,3235,3205,3236,3217,3237,3217,3234,3238,3235,3239,3236,3240,3237,3241,3246,3223],
  54: [3236,3206,3234,3206,3237,3218,3235,3218,3236,3240,3234,3238,3237,3241,3235,3239,3246,3224],
  55: [3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],
  56: [3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],
  57: [3234,3206,3235,3206,3236,3218,3237,3218,3234,3238,3235,3239,3236,3240,3237,3241,3246,3224],
  58: [3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],
  59: [3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],
  60: [3237,3208,3236,3208,3235,3220,3234,3220,3237,3241,3236,3240,3235,3239,3234,3238,3246,3226],
  61: [3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],
  62: [3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],
};
const secondMaterialItems = {"63":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"64":[3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],"65":[3234,3205,3235,3205,3236,3217,3237,3217,3234,3238,3235,3239,3236,3240,3237,3241,3246,3223],"66":[3236,3204,3234,3204,3237,3216,3235,3216,3236,3240,3234,3238,3237,3241,3235,3239,3246,3222],"67":[3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],"69":[3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],"70":[3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],"71":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"72":[3237,3205,3236,3205,3235,3217,3234,3217,3237,3241,3236,3240,3235,3239,3234,3238,3246,3223],"73":[3234,3209,3235,3209,3236,3221,3237,3221,3234,3238,3235,3239,3236,3240,3237,3241,3246,3227],"74":[3236,3206,3234,3206,3237,3218,3235,3218,3236,3240,3234,3238,3237,3241,3235,3239,3246,3224],"75":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"76":[3237,3204,3236,3204,3235,3216,3234,3216,3237,3241,3236,3240,3235,3239,3234,3238,3246,3222],"77":[3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],"78":[3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],"79":[3235,3205,3237,3205,3234,3217,3236,3217,3235,3239,3237,3241,3234,3238,3236,3240,3246,3223],"80":[3237,3205,3236,3205,3235,3217,3234,3217,3237,3241,3236,3240,3235,3239,3234,3238,3246,3223],"81":[3234,3206,3235,3206,3236,3218,3237,3218,3234,3238,3235,3239,3236,3240,3237,3241,3246,3224],"82":[3236,3207,3234,3207,3237,3219,3235,3219,3236,3240,3234,3238,3237,3241,3235,3239,3246,3225],"83":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"85":[3234,3205,3235,3205,3236,3217,3237,3217,3234,3238,3235,3239,3236,3240,3237,3241,3246,3223],"86":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"87":[3235,3204,3237,3204,3234,3216,3236,3216,3235,3239,3237,3241,3234,3238,3236,3240,3246,3222],"88":[3237,3209,3236,3209,3235,3221,3234,3221,3237,3241,3236,3240,3235,3239,3234,3238,3246,3227],"91":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"92":[3237,3206,3236,3206,3235,3218,3234,3218,3237,3241,3236,3240,3235,3239,3234,3238,3246,3224],"93":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"94":[3236,3207,3234,3207,3237,3219,3235,3219,3236,3240,3234,3238,3237,3241,3235,3239,3246,3225],"95":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"96":[3237,3206,3236,3206,3235,3218,3234,3218,3237,3241,3236,3240,3235,3239,3234,3238,3246,3224],"97":[3234,3204,3235,3204,3236,3216,3237,3216,3234,3238,3235,3239,3236,3240,3237,3241,3246,3222],"98":[3236,3204,3234,3204,3237,3216,3235,3216,3236,3240,3234,3238,3237,3241,3235,3239,3246,3222],"99":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"100":[3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],"101":[3234,3205,3235,3205,3236,3217,3237,3217,3234,3238,3235,3239,3236,3240,3237,3241,3246,3223],"102":[3236,3207,3234,3207,3237,3219,3235,3219,3236,3240,3234,3238,3237,3241,3235,3239,3246,3225],"103":[3235,3204,3237,3204,3234,3216,3236,3216,3235,3239,3237,3241,3234,3238,3236,3240,3246,3222],"104":[3237,3206,3236,3206,3235,3218,3234,3218,3237,3241,3236,3240,3235,3239,3234,3238,3246,3224],"105":[3234,3209,3235,3209,3236,3221,3237,3221,3234,3238,3235,3239,3236,3240,3237,3241,3246,3227],"106":[3236,3205,3234,3205,3237,3217,3235,3217,3236,3240,3234,3238,3237,3241,3235,3239,3246,3223],"108":[3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],"109":[3234,3206,3235,3206,3236,3218,3237,3218,3234,3238,3235,3239,3236,3240,3237,3241,3246,3224],"110":[3236,3204,3234,3204,3237,3216,3235,3216,3236,3240,3234,3238,3237,3241,3235,3239,3246,3222],"111":[3235,3206,3237,3206,3234,3218,3236,3218,3235,3239,3237,3241,3234,3238,3236,3240,3246,3224],"112":[3237,3204,3236,3204,3235,3216,3234,3216,3237,3241,3236,3240,3235,3239,3234,3238,3246,3222],"113":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"114":[3236,3206,3234,3206,3237,3218,3235,3218,3236,3240,3234,3238,3237,3241,3235,3239,3246,3224],"115":[3235,3205,3237,3205,3234,3217,3236,3217,3235,3239,3237,3241,3234,3238,3236,3240,3246,3223],"116":[3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],"118":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226]};
const thirdMaterialItems = {"119":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"120":[3237,3206,3236,3206,3235,3218,3234,3218,3237,3241,3236,3240,3235,3239,3234,3238,3246,3224],"121":[3234,3209,3235,3209,3236,3221,3237,3221,3234,3238,3235,3239,3236,3240,3237,3241,3246,3227],"122":[3236,3205,3234,3205,3237,3217,3235,3217,3236,3240,3234,3238,3237,3241,3235,3239,3246,3223],"123":[3235,3205,3237,3205,3234,3217,3236,3217,3235,3239,3237,3241,3234,3238,3236,3240,3246,3223],"124":[3237,3208,3236,3208,3235,3220,3234,3220,3237,3241,3236,3240,3235,3239,3234,3238,3246,3226],"125":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"126":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"127":[3235,3204,3237,3204,3234,3216,3236,3216,3235,3239,3237,3241,3234,3238,3236,3240,3246,3222],"129":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"130":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"131":[3235,3204,3237,3204,3234,3216,3236,3216,3235,3239,3237,3241,3234,3238,3236,3240,3246,3222],"132":[3237,3206,3236,3206,3235,3218,3234,3218,3237,3241,3236,3240,3235,3239,3234,3238,3246,3224],"133":[3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],"134":[3236,3207,3234,3207,3237,3219,3235,3219,3236,3240,3234,3238,3237,3241,3235,3239,3246,3225],"135":[3235,3205,3237,3205,3234,3217,3236,3217,3235,3239,3237,3241,3234,3238,3236,3240,3246,3223],"136":[3237,3209,3236,3209,3235,3221,3234,3221,3237,3241,3236,3240,3235,3239,3234,3238,3246,3227],"137":[3234,3205,3235,3205,3236,3217,3237,3217,3234,3238,3235,3239,3236,3240,3237,3241,3246,3223],"138":[3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],"139":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"140":[3237,3208,3236,3208,3235,3220,3234,3220,3237,3241,3236,3240,3235,3239,3234,3238,3246,3226],"141":[3234,3209,3235,3209,3236,3221,3237,3221,3234,3238,3235,3239,3236,3240,3237,3241,3246,3227],"142":[3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],"143":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"144":[3237,3205,3236,3205,3235,3217,3234,3217,3237,3241,3236,3240,3235,3239,3234,3238,3246,3223],"145":[3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],"146":[3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],"147":[3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],"148":[3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],"99161":[3236,3207,3234,3207,3237,3219,3235,3219,3236,3240,3234,3238,3237,3241,3235,3239,3246,3225],"99162":[3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],"99163":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"99164":[3237,3209,3236,3209,3235,3221,3234,3221,3237,3241,3236,3240,3235,3239,3234,3238,3246,3227],"99165":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"99166":[3236,3204,3234,3204,3237,3216,3235,3216,3236,3240,3234,3238,3237,3241,3235,3239,3246,3222],"99167":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"99168":[3237,3206,3236,3206,3235,3218,3234,3218,3237,3241,3236,3240,3235,3239,3234,3238,3246,3224],"99169":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"99170":[3236,3205,3234,3205,3237,3217,3235,3217,3236,3240,3234,3238,3237,3241,3235,3239,3246,3223],"99171":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"99172":[3237,3204,3236,3204,3235,3216,3234,3216,3237,3241,3236,3240,3235,3239,3234,3238,3246,3222],"99173":[3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],"99174":[3236,3206,3234,3206,3237,3218,3235,3218,3236,3240,3234,3238,3237,3241,3235,3239,3246,3224],"99175":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"99176":[3237,3205,3236,3205,3235,3217,3234,3217,3237,3241,3236,3240,3235,3239,3234,3238,3246,3223],"99177":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"99178":[3236,3206,3234,3206,3237,3218,3235,3218,3236,3240,3234,3238,3237,3241,3235,3239,3246,3224],"99179":[3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],"99180":[3237,3204,3236,3204,3235,3216,3234,3216,3237,3241,3236,3240,3235,3239,3234,3238,3246,3222],"99181":[3234,3209,3235,3209,3236,3221,3237,3221,3234,3238,3235,3239,3236,3240,3237,3241,3246,3227]};
const fourthMaterialItems = {"99182":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"99183":[3235,3205,3237,3205,3234,3217,3236,3217,3235,3239,3237,3241,3234,3238,3236,3240,3246,3223],"99184":[3237,3208,3236,3208,3235,3220,3234,3220,3237,3241,3236,3240,3235,3239,3234,3238,3246,3226],"99185":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"99186":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"99187":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"99188":[3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],"99189":[3234,3209,3235,3209,3236,3221,3237,3221,3234,3238,3235,3239,3236,3240,3237,3241,3246,3227],"99190":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"99191":[3235,3206,3237,3206,3234,3218,3236,3218,3235,3239,3237,3241,3234,3238,3236,3240,3246,3224],"99192":[3237,3204,3236,3204,3235,3216,3234,3216,3237,3241,3236,3240,3235,3239,3234,3238,3246,3222],"99193":[3234,3209,3235,3209,3236,3221,3237,3221,3234,3238,3235,3239,3236,3240,3237,3241,3246,3227],"99194":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"99195":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"99196":[3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],"99197":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"99198":[3236,3205,3234,3205,3237,3217,3235,3217,3236,3240,3234,3238,3237,3241,3235,3239,3246,3223],"99199":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"99200":[3237,3209,3236,3209,3235,3221,3234,3221,3237,3241,3236,3240,3235,3239,3234,3238,3246,3227],"99201":[3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],"99202":[3236,3204,3234,3204,3237,3216,3235,3216,3236,3240,3234,3238,3237,3241,3235,3239,3246,3222],"99203":[3235,3204,3237,3204,3234,3216,3236,3216,3235,3239,3237,3241,3234,3238,3236,3240,3246,3222],"99204":[3237,3209,3236,3209,3235,3221,3234,3221,3237,3241,3236,3240,3235,3239,3234,3238,3246,3227],"99205":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"99206":[3236,3205,3234,3205,3237,3217,3235,3217,3236,3240,3234,3238,3237,3241,3235,3239,3246,3223],"99207":[3235,3206,3237,3206,3234,3218,3236,3218,3235,3239,3237,3241,3234,3238,3236,3240,3246,3224],"99208":[3237,3208,3236,3208,3235,3220,3234,3220,3237,3241,3236,3240,3235,3239,3234,3238,3246,3226],"99209":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"99210":[3236,3207,3234,3207,3237,3219,3235,3219,3236,3240,3234,3238,3237,3241,3235,3239,3246,3225],"99211":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"99212":[3237,3204,3236,3204,3235,3216,3234,3216,3237,3241,3236,3240,3235,3239,3234,3238,3246,3222],"99213":[3234,3204,3235,3204,3236,3216,3237,3216,3234,3238,3235,3239,3236,3240,3237,3241,3246,3222],"99214":[3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],"99215":[3235,3205,3237,3205,3234,3217,3236,3217,3235,3239,3237,3241,3234,3238,3236,3240,3246,3223],"99216":[3237,3204,3236,3204,3235,3216,3234,3216,3237,3241,3236,3240,3235,3239,3234,3238,3246,3222],"99217":[3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],"99218":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"99219":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"99220":[3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],"99221":[3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],"99222":[3236,3207,3234,3207,3237,3219,3235,3219,3236,3240,3234,3238,3237,3241,3235,3239,3246,3225],"99223":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"99224":[3237,3208,3236,3208,3235,3220,3234,3220,3237,3241,3236,3240,3235,3239,3234,3238,3246,3226],"99225":[3234,3205,3235,3205,3236,3217,3237,3217,3234,3238,3235,3239,3236,3240,3237,3241,3246,3223],"99226":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"99227":[3235,3204,3237,3204,3234,3216,3236,3216,3235,3239,3237,3241,3234,3238,3236,3240,3246,3222],"99229":[3234,3206,3235,3206,3236,3218,3237,3218,3234,3238,3235,3239,3236,3240,3237,3241,3246,3224],"99230":[3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],"99231":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"99232":[3237,3206,3236,3206,3235,3218,3234,3218,3237,3241,3236,3240,3235,3239,3234,3238,3246,3224]};
const fifthMaterialItems = {"99233":[3234,3205,3235,3205,3236,3217,3237,3217,3234,3238,3235,3239,3236,3240,3237,3241,3246,3223],"99234":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"99235":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"99236":[3237,3209,3236,3209,3235,3221,3234,3221,3237,3241,3236,3240,3235,3239,3234,3238,3246,3227],"99237":[3234,3206,3235,3206,3236,3218,3237,3218,3234,3238,3235,3239,3236,3240,3237,3241,3246,3224],"99238":[3236,3206,3234,3206,3237,3218,3235,3218,3236,3240,3234,3238,3237,3241,3235,3239,3246,3224],"99239":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"99240":[3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],"99241":[3234,3204,3235,3204,3236,3216,3237,3216,3234,3238,3235,3239,3236,3240,3237,3241,3246,3222],"99242":[3236,3204,3234,3204,3237,3216,3235,3216,3236,3240,3234,3238,3237,3241,3235,3239,3246,3222],"99243":[3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],"99244":[3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],"99245":[3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],"99246":[3236,3204,3234,3204,3237,3216,3235,3216,3236,3240,3234,3238,3237,3241,3235,3239,3246,3222],"99247":[3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],"99249":[3234,3209,3235,3209,3236,3221,3237,3221,3234,3238,3235,3239,3236,3240,3237,3241,3246,3227],"99250":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"99251":[3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],"99252":[3237,3208,3236,3208,3235,3220,3234,3220,3237,3241,3236,3240,3235,3239,3234,3238,3246,3226],"99253":[3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],"99254":[3236,3204,3234,3204,3237,3216,3235,3216,3236,3240,3234,3238,3237,3241,3235,3239,3246,3222],"99255":[3235,3204,3237,3204,3234,3216,3236,3216,3235,3239,3237,3241,3234,3238,3236,3240,3246,3222],"99256":[3237,3208,3236,3208,3235,3220,3234,3220,3237,3241,3236,3240,3235,3239,3234,3238,3246,3226],"99257":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"99258":[3236,3206,3234,3206,3237,3218,3235,3218,3236,3240,3234,3238,3237,3241,3235,3239,3246,3224],"99259":[3235,3205,3237,3205,3234,3217,3236,3217,3235,3239,3237,3241,3234,3238,3236,3240,3246,3223],"99260":[3237,3205,3236,3205,3235,3217,3234,3217,3237,3241,3236,3240,3235,3239,3234,3238,3246,3223],"99261":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"99262":[3236,3205,3234,3205,3237,3217,3235,3217,3236,3240,3234,3238,3237,3241,3235,3239,3246,3223],"99263":[3235,3208,3237,3208,3234,3220,3236,3220,3235,3239,3237,3241,3234,3238,3236,3240,3246,3226],"99264":[3237,3205,3236,3205,3235,3217,3234,3217,3237,3241,3236,3240,3235,3239,3234,3238,3246,3223],"99265":[3234,3208,3235,3208,3236,3220,3237,3220,3234,3238,3235,3239,3236,3240,3237,3241,3246,3226],"99266":[3236,3208,3234,3208,3237,3220,3235,3220,3236,3240,3234,3238,3237,3241,3235,3239,3246,3226],"99267":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"99268":[3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],"99269":[3236,3209,3234,3209,3237,3221,3235,3221,3236,3240,3234,3238,3237,3241,3235,3239,3246,3227],"99270":[3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],"99271":[3235,3207,3237,3207,3234,3219,3236,3219,3235,3239,3237,3241,3234,3238,3236,3240,3246,3225],"99272":[3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],"99273":[3236,3205,3234,3205,3237,3217,3235,3217,3236,3240,3234,3238,3237,3241,3235,3239,3246,3223],"99274":[3234,3207,3235,3207,3236,3219,3237,3219,3234,3238,3235,3239,3236,3240,3237,3241,3246,3225],"99275":[3237,3204,3236,3204,3235,3216,3234,3216,3237,3241,3236,3240,3235,3239,3234,3238,3246,3222],"99276":[3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],"99277":[3237,3204,3236,3204,3235,3216,3234,3216,3237,3241,3236,3240,3235,3239,3234,3238,3246,3222],"99278":[3236,3204,3234,3204,3237,3216,3235,3216,3236,3240,3234,3238,3237,3241,3235,3239,3246,3222],"99279":[3234,3206,3235,3206,3236,3218,3237,3218,3234,3238,3235,3239,3236,3240,3237,3241,3246,3224],"99280":[3237,3207,3236,3207,3235,3219,3234,3219,3237,3241,3236,3240,3235,3239,3234,3238,3246,3225],"99281":[3235,3209,3237,3209,3234,3221,3236,3221,3235,3239,3237,3241,3234,3238,3236,3240,3246,3227],"99282":[3236,3205,3234,3205,3237,3217,3235,3217,3236,3240,3234,3238,3237,3241,3235,3239,3246,3223],"99283":[3237,3206,3236,3206,3235,3218,3234,3218,3237,3241,3236,3240,3235,3239,3234,3238,3246,3224]};
const finalMaterialItems = {"99284":[3234,3205,3235,3205,3236,3217,3237,3217,3234,3238,3235,3239,3236,3240,3237,3241,3246,3223],"99285":[3236,3207,3234,3207,3237,3219,3235,3219,3236,3240,3234,3238,3237,3241,3235,3239,3246,3225],"99286":[3235,3205,3237,3205,3234,3217,3236,3217,3235,3239,3237,3241,3234,3238,3236,3240,3246,3223],"99287":[3237,3204,3236,3204,3235,3216,3234,3216,3237,3241,3236,3240,3235,3239,3234,3238,3246,3222]};
const materialCounts = [8,10,12,15,16,10,20,15,20,8,20,12,24,16,24,24,12,10];

// Resolve the declared item against its existing definition before checking the slot.
function materialEndpoints(relations, ordinary, sources) {
  const endpoints = new Map();
  const endpointNamespace = 'ConfigDataItemInfo.ID';
  const error = 'Heart Fetter LevelUpMaterials ItemInfo definition mismatch';
  // Item ID, frozen physical row, canonical endpoint index, evidence file and index.
  for (const [itemId, physical, index, file = 0, sourceIndex = index] of [
    [3206,397,4], [3218,409,6], [3224,415,7], [3234,425,9], [3235,426,10],
    [3236,427,11], [3237,428,12], [3238,429,13], [3239,430,14], [3240,431,15],
    [3241,432,16], [3246,437,17],
    [3204,395,0,1], [3208,399,5,2,0], [3216,407,2,1], [3220,411,7,2,2],
    [3222,413,3,1], [3226,417,8,2,3],
    [3205,396,10,3,0], [3217,408,12,3,2], [3223,414,13,3,3],
    [3207,398,15,4,0], [3219,410,17,4,2], [3225,416,18,4,3],
    [3209,400,20,5,0], [3221,412,22,5,2], [3227,418,23,5,3],
  ]) {
    const identity = {itemType:6, itemId, endpointNamespace};
    if (file === 0) {
      const sourceRecordLocator = 'ConfigDataItemInfo#ID='+itemId;
      exact(relations.itemEndpoints[index], {...identity, sourceRecordLocator,
        evidenceProvenance:itemSources[file]+'#claims/itemEndpoints/'+sourceIndex}, error);
      const claim = sources[file].claims.itemEndpoints[sourceIndex];
      exact([claim.itemId, claim.recordIndex, claim.recordLocator, claim.fields.ID],
        [itemId, physical, sourceRecordLocator, itemId], error);
    } else {
      exact(ordinary.itemEndpoints[index], {...identity,
        sourceRecordLocator:'data/configdata/ConfigDataItemInfo.json#/'+physical,
        provenance:itemSources[file]+'#/itemEndpoints/'+sourceIndex}, error);
      exact(sources[file].itemEndpoints[sourceIndex], {...identity, sourceRecordIndex:physical}, error);
    }
    const ref = (file === 0 ? relationPath : ordinaryPath)+'#/itemEndpoints/'+index;
    endpoints.set(itemId, {physical, ref});
  }
  return endpoints;
}

async function requiredMaterialsFile(path) {
  try {
    return await readFile(path);
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('Heart Fetter LevelUpMaterials missing '+path);
    throw error;
  }
}

// Lance's existing Gold evidence stores two named objects instead of a heroInfo array.
const lanceProvenance = {
  heroInfoProvenance:lanceFetterEvidence+'#/hero',
  heroInformationProvenance:lanceFetterEvidence+'#/information',
};
const lanceMaterialItems = {16:[3237, 3204, 3236, 3204, 3235, 3216, 3234, 3216, 3237, 3241, 3236, 3240, 3235, 3239, 3234, 3238, 3246, 3222]};

function checkLanceSource(row, claim, gold) {
  const label = 'Hero 16 Heart Fetter 16 LevelUpMaterials ';
  const {hero, information} = gold;
  exact({heroInfoProvenance:claim.heroInfoProvenance, heroInformationProvenance:claim.heroInformationProvenance},
    lanceProvenance, label+'Gold evidence pointer mismatch');
  exact(hero, {locator:'#/15', fields:{ID:16, HeroInformation_ID:16}}, label+'HeroInfo FK attribution mismatch');
  exact([row.heroInformationId, claim.heroInformationId, information?.fields?.ID],
    [16, hero.fields.HeroInformation_ID, 16], label+'HeroInfo FK attribution mismatch');
  exact([information.locator, information.fields.HeroHeartFetterId, claim.heroInformationRecordIndex,
    claim.heartFetterReference], ['#/15', 16, 15, {
      sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/15/HeroHeartFetterId', rawValue:16,
    }], label+'HeroHeartFetterId attribution mismatch');
}

function materialTuples(rows, claims, endpoints, table, items, proofPath, prefix, lanceGold) {
  for (const list of [rows, claims]) {
    exact(Array.isArray(list) && list.map(r => r?.heroId), table.map(([h]) => h),
      prefix+'Heart Fetter LevelUpMaterials endpoint set or order mismatch');
  }

  // The regular and shared FK tables have already passed the native gold check.
  const slots = [];
  for (const [i, [heroId, , heroInformationId, ir, endpointId, physical, sourcePath, sourceIndex]] of table.entries()) {
    const label = 'Hero '+heroId+' Heart Fetter '+endpointId+' LevelUpMaterials ';
    const row = rows[i], claim = claims[i];
    if (proofPath === lanceMaterialsProof) checkLanceSource(row, claim, lanceGold);
    const loc = 'data/configdata/ConfigDataHeroHeartFetterInfo.json#/'+physical;
    check(row.sourceRecordLocator === loc && claim.sourceRecordLocator === loc, label+'frozen physical row mismatch');
    const identity = {heroId, heroInformationId, endpointId, endpointNamespace:namespace,
      sourceRecordLocator:loc, sourceField:'ConfigDataHeroHeartFetterInfo.LevelUpMaterials'};
    exact(row, {...identity, provenance:proofPath+'#/records/'+i, LevelUpMaterials:row.LevelUpMaterials},
      label+'owner attribution mismatch');
    const provenance = proofPath === lanceMaterialsProof ? lanceProvenance :
      {heroInfoProvenance:sourcePath+'#/heroInfo/'+sourceIndex};
    exact(claim, {...identity, ...provenance, heroInformationRecordIndex:ir,
      heartFetterReference:{sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/'+ir+'/HeroHeartFetterId',
        rawValue:endpointId}, LevelUpMaterials:claim.LevelUpMaterials}, label+'source attribution mismatch');
    for (const list of [row.LevelUpMaterials, claim.LevelUpMaterials]) {
      check(Array.isArray(list) && list.length === materialCounts.length, label+'array length mismatch');
    }
    for (const [j, entry] of row.LevelUpMaterials.entries()) {
      const source = claim.LevelUpMaterials[j];
      check(entry?.sourceArrayIndex === j && source?.sourceArrayIndex === j &&
        source.sourceLocator === loc+'/LevelUpMaterials/'+j, label+'source position mismatch');
      const target = endpoints.get(entry.ItemId);
      check(target && entry.itemEndpointRef === target.ref &&
        source.itemRecordIndex === endpoints.get(source.ItemId)?.physical &&
        Number.isInteger(source.itemRecordIndex), label+'ItemInfo owner attribution mismatch');
      slots.push({label, entry, source, tuple:[heroId, heroInformationId, ir, endpointId, physical, j],
        expected:[2+Math.floor(j/2), 6, items[heroId][j]], itemRow:target.physical});
    }
  }
  for (const {label, entry, source, expected} of slots) {
    for (const item of [entry, source]) {
      exact([item.Level, item.ItemType, item.ItemId], expected, label+'ordered source item mismatch');
    }
  }
  const tuples = slots.map(({label, entry, source, tuple, itemRow}) => {
    check(entry.Count === materialCounts[entry.sourceArrayIndex] && source.Count === entry.Count,
      label+'source count mismatch');
    return [...tuple, entry.Level, entry.ItemType, entry.ItemId, entry.Count, itemRow];
  });
  return tuples;
}

const sharedMaterialItems = {
  1: [3234, 3208, 3235, 3208, 3236, 3220, 3237, 3220, 3234, 3238, 3235, 3239, 3236, 3240, 3237, 3241, 3246, 3226],
  37: [3234, 3204, 3235, 3204, 3236, 3216, 3237, 3216, 3234, 3238, 3235, 3239, 3236, 3240, 3237, 3241, 3246, 3222],
  84: [3237, 3207, 3236, 3207, 3235, 3219, 3234, 3219, 3237, 3241, 3236, 3240, 3235, 3239, 3234, 3238, 3246, 3225],
  89: [3234, 3206, 3235, 3206, 3236, 3218, 3237, 3218, 3234, 3238, 3235, 3239, 3236, 3240, 3237, 3241, 3246, 3224],
  99228: [3237, 3208, 3236, 3208, 3235, 3220, 3234, 3220, 3237, 3241, 3236, 3240, 3235, 3239, 3234, 3238, 3246, 3226],
  99248: [3237, 3207, 3236, 3207, 3235, 3219, 3234, 3219, 3237, 3241, 3236, 3240, 3235, 3239, 3234, 3238, 3246, 3225],
};

// sharedSources is checked against the registered HeroInfo FK and the gold proof above.
// Only the primary owns materials. Both Information rows must point to the approved Heart.
function sharedMaterialTuples(rows, claims, endpoints) {
  const heroes = sharedSources.map(([id]) => id);
  for (const list of [rows, claims]) {
    exact(Array.isArray(list) && list.map(r => r?.heroId), heroes,
      'Shared 6 Heart Fetter LevelUpMaterials endpoint set or order mismatch');
  }
  const reference = (index, rawValue) => ({
    sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/'+index+'/HeroHeartFetterId',
    rawValue,
  });
  const primaryClaims = [];
  const table = sharedSources.map(([hero, hr, info, ir, peerId, pr, id, physical, fkIndex], i) => {
    const label = 'Hero '+hero+' Heart Fetter '+id+' LevelUpMaterials ';
    const {peer, ...claim} = claims[i];
    exact([claim.heroInfoProvenance, rows[i].heroInformationId, claim.heroInformationId,
      claim.heroInformationRecordIndex, claim.heartFetterReference],
      [sharedFkPath+'#/heroInfo/'+fkIndex, info, info, ir, reference(ir, id)],
      label+'primary HeroInformation attribution mismatch');
    exact(peer, {heroInformationId:peerId, heroInformationRecordIndex:pr,
      heartFetterReference:reference(pr, id)}, label+'peer HeroInformation attribution mismatch');
    primaryClaims.push(claim);
    return [hero, hr, info, ir, id, physical, sharedFkPath, fkIndex];
  });
  return materialTuples(rows, primaryClaims, endpoints, table, sharedMaterialItems, sharedMaterialsProof, 'Shared 6 ');
}

function checkMaterialHeader(header) {
  check(header.sourceFiles?.['ConfigDataHeroHeartFetterInfo.json']?.sha256 === SOURCE_HASH &&
    header.sourceFiles?.['ConfigDataItemInfo.json']?.sha256 === '99a037c766aeb9f1342f8033897d6786b88060126495fd201c0db1fcac761683',
    'Heart Fetter LevelUpMaterials source pins mismatch');
}

async function validateInternalHeartMaterials() {
  const ownerBytes = await requiredMaterialsFile(materialsPath);
  const proofBytes = await requiredMaterialsFile(materialsProof);
  const [relationBytes, ordinaryBytes, ...sources] = await Promise.all(
    [relationPath, ordinaryPath, ...itemSources].map(path => readFile(path)));
  const endpoints = materialEndpoints(JSON.parse(relationBytes), JSON.parse(ordinaryBytes),
    sources.map(bytes => JSON.parse(bytes)));
  const {records:rows, ...scope} = JSON.parse(ownerBytes);
  const {records:claims, ...header} = JSON.parse(proofBytes);
  const firstBytes = await requiredMaterialsFile(firstMaterialsProof);
  const {records:firstClaims, ...firstHeader} = JSON.parse(firstBytes);
  const secondBytes = await requiredMaterialsFile(secondMaterialsProof);
  const {records:secondClaims, ...secondHeader} = JSON.parse(secondBytes);
  const thirdBytes = await requiredMaterialsFile(thirdMaterialsProof);
  const {records:thirdClaims, ...thirdHeader} = JSON.parse(thirdBytes);
  const fourthBytes = await requiredMaterialsFile(fourthMaterialsProof);
  const {records:fourthClaims, ...fourthHeader} = JSON.parse(fourthBytes);
  const fifthBytes = await requiredMaterialsFile(fifthMaterialsProof);
  const {records:fifthClaims, ...fifthHeader} = JSON.parse(fifthBytes);
  const finalBytes = await requiredMaterialsFile(finalMaterialsProof);
  const {records:finalClaims, ...finalHeader} = JSON.parse(finalBytes);
  const sharedBytes = await requiredMaterialsFile(sharedMaterialsProof);
  const {records:sharedClaims, ...sharedHeader} = JSON.parse(sharedBytes);
  const lanceBytes = await requiredMaterialsFile(lanceMaterialsProof);
  const lanceGoldBytes = await requiredMaterialsFile(lanceFetterEvidence);
  const {records:lanceClaims, ...lanceHeader} = JSON.parse(lanceBytes);
  exact(scope, {schemaVersion:1, scope:lanceMaterialsScope}, 'Heart Fetter LevelUpMaterials scope mismatch');
  check(Array.isArray(rows), 'Heart Fetter LevelUpMaterials endpoint set or order mismatch');

  const pilot = rows.slice(0,5);
  const pilotTable = approved.map((entry, i) => [...entry, fkPath, i]);
  const tuples = materialTuples(pilot, claims, endpoints, pilotTable, materialItems, materialsProof, '');
  const first = materialTuples(rows.slice(5,55), firstClaims, endpoints, first50Table,
    firstMaterialItems, firstMaterialsProof, 'First 50 ');
  const second = materialTuples(rows.slice(55,105), secondClaims, endpoints, second50Table, secondMaterialItems, secondMaterialsProof, 'Second 50 ');
  const third = materialTuples(rows.slice(105,155), thirdClaims, endpoints, third50Table, thirdMaterialItems, thirdMaterialsProof, 'Third 50 ');
  const fourth = materialTuples(rows.slice(155,205), fourthClaims, endpoints, fourth50Table, fourthMaterialItems, fourthMaterialsProof, 'Fourth 50 ');
  const fifth = materialTuples(rows.slice(205,255), fifthClaims, endpoints, fifth50Table, fifthMaterialItems, fifthMaterialsProof, 'Fifth 50 ');
  const final = materialTuples(rows.slice(255,259), finalClaims, endpoints, final4Table, finalMaterialItems, finalMaterialsProof, 'Final 4 ');
  const shared = sharedMaterialTuples(rows.slice(259,265), sharedClaims, endpoints);
  const lance = materialTuples(rows.slice(265), lanceClaims, endpoints, [[16, 15, 16, 15, 16, 14]],
    lanceMaterialItems, lanceMaterialsProof, 'Lance ', JSON.parse(lanceGoldBytes));
  check(new Set(rows.map(row => row.heroId)).size === rows.length,
    'First 50 Heart Fetter LevelUpMaterials endpoint set or order mismatch');
  check(new Set(tuples.map(tuple => tuple[8])).size === 18 &&
    new Set(first.map(tuple => tuple[8])).size === endpoints.size && endpoints.size === 27,
    'Heart Fetter LevelUpMaterials item set mismatch');
  check(tuples.length === 90 && Buffer.byteLength(JSON.stringify(tuples)) === 2741 &&
    sha(tuples) === '4fc1266caff4d5cf92434b6355b14b1a848259f038d7d4aa93b611beecad321e',
    'Heart Fetter LevelUpMaterials ordered tuple mismatch');
  check(first.length === 900 && Buffer.byteLength(JSON.stringify(first)) === 31667 &&
    sha(first) === '2c5daaf31f332b80905a10e421560a63a7c66a8253bd657be8d70951d3709aea',
    'First 50 Heart Fetter LevelUpMaterials ordered tuple mismatch');
  check(second.length === 900 && Buffer.byteLength(JSON.stringify(second)) === 33395 && sha(second) === 'd5730e56252f9ac0b49e15af4f4d077c14a648d93366a76d805161bd6126e99a', 'Second 50 Heart Fetter LevelUpMaterials ordered tuple mismatch');
  check(third.length === 900 && Buffer.byteLength(JSON.stringify(third)) === 38669 && sha(third) === '27dea8ec196e1fdeda3362b511f07b5006e7509b2626fa3dc62f7367e81dffd0', 'Third 50 Heart Fetter LevelUpMaterials ordered tuple mismatch');
  check(fourth.length === 900 && Buffer.byteLength(JSON.stringify(fourth)) === 41801 && sha(fourth) === '58a876d596dce9c5365ab7e27f03026d48338e1add189b768e9956df4643059e', 'Fourth 50 Heart Fetter LevelUpMaterials ordered tuple mismatch');
  check(fifth.length === 900 && Buffer.byteLength(JSON.stringify(fifth)) === 41801 && sha(fifth) === 'c201441c69209ac1f696390fd5dd30a117d5f8c87b6c284971acca7cd0187cf6', 'Fifth 50 Heart Fetter LevelUpMaterials ordered tuple mismatch');
  check(final.length === 72 && Buffer.byteLength(JSON.stringify(final)) === 3345 && sha(final) === '817476f11a07d7a0f4e8d2767d8e1b67772adbbded2ed1c9d9005e20971ef83d' && new Set(final.map(t => t[8])).size === 18, 'Final 4 Heart Fetter LevelUpMaterials ordered tuple mismatch');
  check(shared.length === 108 && Buffer.byteLength(JSON.stringify(shared)) === 4135 &&
    sha(shared) === '8594c384d4f8540734087283cd9b492af35ab75cfb99097990c6b2a65d3dc883' &&
    new Set(shared.map(t => t[8])).size === 21, 'Shared 6 Heart Fetter LevelUpMaterials ordered tuple mismatch');
  check(lance.length === 18 && Buffer.byteLength(JSON.stringify(lance)) === 639 &&
    sha(lance) === '3c54df5ebd7db3d34f1a73ccd9f2b05f7dbfd75d40b4f8178bfbe7b80afbb95e' &&
    new Set(lance.map(t => t[8])).size === 12, 'Lance Heart Fetter LevelUpMaterials ordered tuple mismatch');
  checkMaterialHeader(header);
  exact(lanceHeader, header, 'Lance Heart Fetter LevelUpMaterials source pins mismatch');
  exact(sharedHeader, header, 'Shared 6 Heart Fetter LevelUpMaterials source pins mismatch');
  exact(finalHeader, header, 'Final 4 Heart Fetter LevelUpMaterials source pins mismatch');
  exact(fifthHeader, header, 'Fifth 50 Heart Fetter LevelUpMaterials source pins mismatch');
  exact(fourthHeader, header, 'Fourth 50 Heart Fetter LevelUpMaterials source pins mismatch');
  exact(thirdHeader, header, 'Third 50 Heart Fetter LevelUpMaterials source pins mismatch');
  exact(secondHeader, header, 'Second 50 Heart Fetter LevelUpMaterials source pins mismatch');
  exact(firstHeader, header, 'First 50 Heart Fetter LevelUpMaterials source pins mismatch');
  const extraPins = [
    '17e40cfe10b5aea9ab57411ca26faa372fb45e3a401e3dab593553ffd30001a7',
    '302fda652cabb1606b7540bf56b1d2b6b14d0beda0a1c4af0e1c0d287236a503',
    '692358b52210b0bb133d305122637f1edef6aa72ab290eb0ed425ac401601acd',
  ];
  exact(sources.slice(3).map(hashBytes), extraPins, 'First 50 Heart Fetter ItemInfo evidence bytes mismatch');
  check(hashBytes(relationBytes) === 'd41733f8445e98c113f836ca27fba3b65b96ab4ed0854ed16e48b470fcaf9d8c' &&
    hashBytes(ordinaryBytes) === 'ff5906d92e9bd78277435342afd640e6a231d18f12e41357fda1cf9f0e8e4640',
    'Heart Fetter LevelUpMaterials ItemInfo authority bytes mismatch');
  check(hashBytes(proofBytes) === '937feee1bdd70639a65b0ed073ec62dece2bab16e6d530a46e2f6226c85b5228',
    'Heart Fetter LevelUpMaterials evidence bytes mismatch');
  const restored = JSON.stringify({schemaVersion:1, scope:pilotScope, records:pilot}, null, 2)+'\n';
  check(Buffer.byteLength(restored) === 24897 &&
    hashBytes(restored) === 'd9bbfe3100f8d053502c73fb29ccaf2395cb80d66c93727ee5c64a6205999f8d',
    'Heart Fetter LevelUpMaterials owner bytes mismatch');
  check(hashBytes(firstBytes) === 'd6e4bb78f29a21acc20c0bde43913a5f0a23e39e934adfe124a51b6967a18672',
    'First 50 Heart Fetter LevelUpMaterials evidence bytes mismatch');
  const firstRestored = JSON.stringify({schemaVersion:1, scope:firstMaterialsScope, records:rows.slice(0,55)}, null, 2)+'\n';
  check(Buffer.byteLength(firstRestored) === 274328 && hashBytes(firstRestored) === '27426f31962e09e25eb59a8964fafe9f2ab3f920ff102e60c3de5b35e2bd10c0',
    'First 50 Heart Fetter LevelUpMaterials owner bytes mismatch');
  check(hashBytes(secondBytes) === '213d80e7c95809fe3a5dff453a4efa72e42551bae033bfe3c5e7b3c18bcc1a98', 'Second 50 Heart Fetter LevelUpMaterials evidence bytes mismatch');
  const secondRestored = JSON.stringify({schemaVersion:1, scope:secondMaterialsScope, records:rows.slice(0,105)}, null, 2)+'\n';
  check(Buffer.byteLength(secondRestored) === 523807 && hashBytes(secondRestored) === '98edead49fb416bd8d66902249894766ff11b875da9012cc0deb67d31fc5b849', 'Second 50 Heart Fetter LevelUpMaterials owner bytes mismatch');
  check(hashBytes(thirdBytes) === 'e25f5db2cec9e5512b6676cac9d23c526209c08a6543e481da2e337d43596453', 'Third 50 Heart Fetter LevelUpMaterials evidence bytes mismatch');
  const thirdRestored = JSON.stringify({schemaVersion:1, scope:thirdMaterialsScope, records:rows.slice(0,155)}, null, 2)+'\n';
  check(Buffer.byteLength(thirdRestored) === 773880 && hashBytes(thirdRestored) === '3cd6ad9f52719f28407d36038f3dcc6612410aaa72cf84cd302682bf0781f619', 'Third 50 Heart Fetter LevelUpMaterials owner bytes mismatch');
  check(hashBytes(fourthBytes) === '7131aaf8fea9ce993ed099118cddcfa089abaaa510c39e2eaf6a4ab2f75d1613', 'Fourth 50 Heart Fetter LevelUpMaterials evidence bytes mismatch');
  const fourthRestored = JSON.stringify({schemaVersion:1, scope:fourthMaterialsScope, records:rows.slice(0,205)}, null, 2)+'\n';
  check(Buffer.byteLength(fourthRestored) === 1024249 && hashBytes(fourthRestored) === '9b66c25a63620e1471f1b54600d245eddeb0f7cc87ad9708710e3ac58076ca41', 'Fourth 50 Heart Fetter LevelUpMaterials owner bytes mismatch');
  check(hashBytes(fifthBytes) === '79317e1ac0437a8a22254f7bd79de4e2e9e6308a0ad958ccfc403c7194c17364', 'Fifth 50 Heart Fetter LevelUpMaterials evidence bytes mismatch');
  const fifthRestored = JSON.stringify({schemaVersion:1, scope:fifthMaterialsScope, records:rows.slice(0,255)}, null, 2)+'\n';
  check(Buffer.byteLength(fifthRestored) === 1274573 && hashBytes(fifthRestored) === 'c415162a764b4bda0e94d48bc262df2bd977f26e926100445f307de4a67e3fa9', 'Fifth 50 Heart Fetter LevelUpMaterials owner bytes mismatch');
  check(hashBytes(finalBytes) === '11b84461268b5a674bb47e67f810519296ce6a0d650c03bf52459d0fe7579d0f', 'Final 4 Heart Fetter LevelUpMaterials evidence bytes mismatch');
  const finalRestored = JSON.stringify({schemaVersion:1, scope:finalMaterialsScope, records:rows.slice(0,259)}, null, 2)+'\n';
  check(Buffer.byteLength(finalRestored) === 1294595 &&
    hashBytes(finalRestored) === 'bb0dae0d00f1a6398e205a920faf7f8d0df669d262e9c8765ef5c7db27d9f9e0', 'Final 4 Heart Fetter LevelUpMaterials owner bytes mismatch');
  check(hashBytes(sharedBytes) === '39c5381d06a2addac6bf624e876e00cdfa53d216ae2494bbd420c173406e593b',
    'Shared 6 Heart Fetter LevelUpMaterials evidence bytes mismatch');
  const sharedRestored = JSON.stringify({schemaVersion:1, scope:sharedMaterialsScope, records:rows.slice(0,265)}, null, 2)+'\n';
  check(Buffer.byteLength(sharedRestored) === 1324556 &&
    hashBytes(sharedRestored) === '2b9aaf88ea29ec39edcf254318c15edbf2af69a7d4259b4862e983e258f84d2c',
    'Shared 6 Heart Fetter LevelUpMaterials owner bytes mismatch');
  check(hashBytes(lanceGoldBytes) === 'c397b22fdec64a9b46ba366cf50449a8a8f67f45d6585c3736505612e2e1472b',
    'Lance Gold evidence bytes mismatch');
  check(hashBytes(lanceBytes) === 'ef46e85cf273883342f493fd632938a29b89d37132a75f6a34c6dd2a00e10368',
    'Lance Heart Fetter LevelUpMaterials evidence bytes mismatch');
  check(hashBytes(ownerBytes) === '77f248f72c616d8e838558678c62dd51859a9a67b33aa3af5013ec8453baa70b',
    'Lance Heart Fetter LevelUpMaterials owner bytes mismatch');
  console.log('Heroes 3/4/5/7/9 Heart Fetter internal LevelUpMaterials: PASS (5 Heart Fetter endpoints; 90 ordered raw tuples; 18 reused ItemInfo endpoints; no publication)');
  console.log('Heroes 6/8/10–14/17–36/38–45/47–49/51–62 Heart Fetter internal LevelUpMaterials: PASS (50 Heart Fetter endpoints; 900 ordered raw tuples; 27 reused ItemInfo endpoints; no publication)');
  console.log('Heroes 63–67/69–83/85–88/91–106/108–116/118 Heart Fetter internal LevelUpMaterials: PASS (50 Heart Fetter endpoints; 900 ordered raw tuples; 27 reused ItemInfo endpoints; no publication)');
  console.log('Heroes 119–127/129–148/99161–99181 Heart Fetter internal LevelUpMaterials: PASS (50 Heart Fetter endpoints; 900 ordered raw tuples; 27 reused ItemInfo endpoints; no publication)');
  console.log('Heroes 99182–99227/99229–99232 Heart Fetter internal LevelUpMaterials: PASS (50 Heart Fetter endpoints; 900 ordered raw tuples; 27 reused ItemInfo endpoints; no publication)');
  console.log('Heroes 99233–99247/99249–99283 Heart Fetter internal LevelUpMaterials: PASS (50 Heart Fetter endpoints; 900 ordered raw tuples; 27 reused ItemInfo endpoints; no publication)');
  console.log('Heroes 99284/99285/99286/99287 Heart Fetter internal LevelUpMaterials: PASS (4 Heart Fetter endpoints; 72 ordered raw tuples; 18 reused ItemInfo endpoints; no publication)');
  console.log('Heroes 1/37/84/89/99228/99248 Heart Fetter internal LevelUpMaterials: PASS (6 Heart Fetter endpoints; 108 ordered raw tuples; 21 reused ItemInfo endpoints; no publication)');
  console.log('Hero 16 Heart Fetter internal LevelUpMaterials: PASS (1 Heart Fetter endpoint; 18 ordered raw tuples; 12 reused ItemInfo endpoints; no publication)');
}

// Frozen rows: hero, HeroInfo row, FK, HeroInformation row, Heart ID, Heart row,
// ShownSkillCount and index into the separately validated gold owner.
const headerProof = 'evidence/source/bonds/hero3-5-19-40-99222-heart-fetter-header-fields-raw.v1.json';
const headerRows = [
  [3, 2, 3, 2, 3, 1, 3, 0],
  [5, 4, 5, 4, 5, 3, 2, 2],
  [19, 18, 19, 18, 19, 17, 2, 14],
  [40, 39, 40, 40, 40, 38, 3, 34],
  [99222, 204, 99222, 223, 99222, 220, 1, 195],
  [4, 3, 4, 3, 4, 2, 3, 1],
  [6, 5, 6, 5, 6, 4, 3, 5],
  [7, 6, 7, 6, 7, 5, 3, 3],
  [8, 7, 8, 7, 8, 6, 3, 6],
  [9, 8, 9, 8, 9, 7, 3, 4],
  [10, 9, 10, 9, 10, 8, 3, 7],
  [11, 10, 11, 10, 11, 9, 3, 8],
  [12, 11, 12, 11, 12, 10, 3, 9],
  [13, 12, 13, 12, 13, 11, 3, 10],
  [14, 13, 14, 13, 14, 12, 3, 11],
  [17, 16, 17, 16, 17, 15, 2, 12],
  [18, 17, 18, 17, 18, 16, 2, 13],
  [20, 19, 20, 19, 20, 18, 2, 15],
  [21, 20, 21, 20, 21, 19, 2, 16],
  [22, 21, 22, 21, 22, 20, 2, 17],
  [23, 22, 23, 22, 23, 21, 2, 18],
  [24, 23, 24, 23, 24, 22, 2, 19],
  [25, 24, 25, 24, 25, 23, 3, 20],
  [26, 25, 26, 25, 26, 24, 3, 21],
  [27, 26, 27, 26, 27, 25, 3, 22],
  [28, 27, 28, 27, 28, 26, 2, 23],
  [29, 28, 29, 28, 29, 27, 3, 24],
  [30, 29, 30, 29, 30, 28, 2, 25],
  [31, 30, 31, 30, 31, 29, 2, 26],
  [32, 31, 32, 31, 32, 30, 2, 27],
  [33, 32, 33, 32, 33, 31, 3, 28],
  [34, 33, 34, 33, 34, 32, 2, 29],
  [35, 34, 35, 34, 35, 33, 2, 30],
  [36, 35, 36, 35, 36, 34, 2, 31],
  [38, 37, 38, 38, 38, 36, 2, 32],
  [39, 38, 39, 39, 39, 37, 2, 33],
  [41, 40, 41, 41, 41, 39, 2, 35],
  [42, 41, 42, 42, 42, 40, 2, 36],
  [43, 42, 43, 43, 43, 41, 2, 37],
  [44, 43, 44, 44, 44, 42, 2, 38],
  [45, 44, 45, 45, 45, 43, 2, 39],
  [47, 46, 47, 47, 47, 45, 2, 40],
  [48, 47, 48, 48, 48, 46, 2, 41],
  [49, 48, 49, 49, 49, 47, 2, 42],
  [51, 50, 51, 51, 51, 49, 2, 43],
  [52, 51, 52, 52, 52, 50, 2, 44],
  [53, 52, 53, 53, 53, 51, 3, 45],
  [54, 53, 54, 54, 54, 52, 2, 46],
  [55, 54, 55, 55, 55, 53, 3, 47],
  [56, 55, 56, 56, 56, 54, 3, 48],
  [57, 56, 57, 57, 57, 55, 2, 49],
  [58, 57, 58, 58, 58, 56, 2, 50],
  [59, 58, 59, 59, 59, 57, 2, 51],
  [60, 59, 60, 60, 60, 58, 3, 52],
  [61, 60, 61, 61, 61, 59, 2, 53],
  [62, 61, 62, 62, 62, 60, 2, 54],
  [63, 62, 63, 63, 63, 61, 2, 55],
  [64, 63, 64, 64, 64, 62, 2, 56],
  [65, 64, 65, 65, 65, 63, 2, 57],
  [66, 65, 66, 66, 66, 64, 2, 58],
  [67, 66, 67, 67, 67, 65, 3, 59],
  [69, 67, 69, 69, 69, 67, 2, 60],
  [70, 68, 70, 70, 70, 68, 2, 61],
  [71, 69, 71, 71, 71, 69, 2, 62],
  [72, 70, 72, 72, 72, 70, 2, 63],
  [73, 71, 73, 73, 73, 71, 2, 64],
  [74, 72, 74, 74, 74, 72, 2, 65],
  [75, 73, 75, 75, 75, 73, 2, 66],
  [76, 74, 76, 76, 76, 74, 2, 67],
  [77, 75, 77, 77, 77, 75, 2, 68],
  [78, 76, 78, 78, 78, 76, 2, 69],
  [79, 77, 79, 79, 79, 77, 2, 70],
  [80, 78, 80, 80, 80, 78, 2, 71],
  [81, 79, 81, 81, 81, 79, 2, 72],
  [82, 80, 82, 82, 82, 80, 2, 73],
  [83, 81, 83, 83, 83, 81, 2, 74],
  [85, 83, 85, 85, 85, 83, 2, 75],
  [86, 84, 86, 86, 86, 84, 2, 76],
  [87, 85, 87, 87, 87, 85, 2, 77],
  [88, 86, 88, 88, 88, 86, 2, 78],
  [91, 88, 91, 91, 91, 89, 2, 79],
  [92, 89, 92, 92, 92, 90, 2, 80],
  [93, 90, 93, 93, 93, 91, 2, 81],
  [94, 91, 94, 94, 94, 92, 2, 82],
  [95, 92, 95, 95, 95, 93, 2, 83],
  [96, 93, 96, 96, 96, 94, 2, 84],
  [97, 94, 97, 97, 97, 95, 2, 85],
  [98, 95, 98, 98, 98, 96, 2, 86],
  [99, 96, 99, 99, 99, 97, 2, 87],
  [100, 97, 100, 100, 100, 98, 2, 88],
  [101, 98, 101, 101, 101, 99, 2, 89],
  [102, 99, 102, 102, 102, 100, 2, 90],
  [103, 100, 103, 103, 103, 101, 2, 91],
  [104, 101, 104, 104, 104, 102, 2, 92],
  [105, 102, 105, 105, 105, 103, 2, 93],
  [106, 103, 106, 106, 106, 104, 2, 94],
  [108, 104, 108, 108, 108, 106, 2, 95],
  [109, 105, 109, 109, 109, 107, 2, 96],
  [110, 106, 110, 111, 110, 108, 2, 97],
  [111, 107, 111, 112, 111, 109, 2, 98],
  [112, 108, 112, 113, 112, 110, 2, 99],
  [113, 109, 113, 114, 113, 111, 2, 100],
  [114, 110, 114, 115, 114, 112, 2, 101],
  [115, 111, 115, 116, 115, 113, 2, 102],
  [116, 112, 116, 117, 116, 114, 2, 103],
  [118, 113, 118, 119, 118, 116, 2, 104],
  [119, 114, 119, 120, 119, 117, 2, 105],
  [120, 115, 120, 121, 120, 118, 2, 106],
  [121, 116, 121, 122, 121, 119, 2, 107],
  [122, 117, 122, 123, 122, 120, 2, 108],
  [123, 118, 123, 124, 123, 121, 2, 109],
  [124, 119, 124, 125, 124, 122, 2, 110],
  [125, 120, 125, 126, 125, 123, 2, 111],
  [126, 121, 126, 127, 126, 124, 2, 112],
  [127, 122, 127, 128, 127, 125, 2, 113],
  [129, 123, 129, 130, 129, 127, 2, 114],
  [130, 124, 130, 131, 130, 128, 2, 115],
  [131, 125, 131, 132, 131, 129, 2, 116],
  [132, 126, 132, 133, 132, 130, 2, 117],
  [133, 127, 133, 134, 133, 131, 2, 118],
  [134, 128, 134, 135, 134, 132, 2, 119],
  [135, 129, 135, 136, 135, 133, 2, 120],
  [136, 130, 136, 137, 136, 134, 2, 121],
  [137, 131, 137, 138, 137, 135, 2, 122],
  [138, 132, 138, 139, 138, 136, 2, 123],
  [139, 133, 139, 140, 139, 137, 2, 124],
  [140, 134, 140, 141, 140, 138, 2, 125],
  [141, 135, 141, 142, 141, 139, 2, 126],
  [142, 136, 142, 143, 142, 140, 2, 127],
  [143, 137, 143, 144, 143, 141, 2, 128],
  [144, 138, 144, 145, 144, 142, 2, 129],
  [145, 139, 145, 146, 145, 143, 2, 130],
  [146, 140, 146, 147, 146, 144, 2, 131],
  [147, 141, 147, 148, 147, 145, 2, 132],
  [148, 142, 148, 149, 148, 146, 2, 133],
  [99161, 143, 99161, 162, 99161, 159, 2, 134],
  [99162, 144, 99162, 163, 99162, 160, 2, 135],
  [99163, 145, 99163, 164, 99163, 161, 2, 136],
  [99164, 146, 99164, 165, 99164, 162, 2, 137],
  [99165, 147, 99165, 166, 99165, 163, 2, 138],
  [99166, 148, 99166, 167, 99166, 164, 2, 139],
  [99167, 149, 99167, 168, 99167, 165, 2, 140],
  [99168, 150, 99168, 169, 99168, 166, 2, 141],
  [99169, 151, 99169, 170, 99169, 167, 2, 142],
  [99170, 152, 99170, 171, 99170, 168, 2, 143],
  [99171, 153, 99171, 172, 99171, 169, 2, 144],
  [99172, 154, 99172, 173, 99172, 170, 2, 145],
  [99173, 155, 99173, 174, 99173, 171, 2, 146],
  [99174, 156, 99174, 175, 99174, 172, 2, 147],
  [99175, 157, 99175, 176, 99175, 173, 2, 148],
  [99176, 158, 99176, 177, 99176, 174, 2, 149],
  [99177, 159, 99177, 178, 99177, 175, 2, 150],
  [99178, 160, 99178, 179, 99178, 176, 2, 151],
  [99179, 161, 99179, 180, 99179, 177, 2, 152],
  [99180, 162, 99180, 181, 99180, 178, 2, 153],
  [99181, 163, 99181, 182, 99181, 179, 2, 154],
  [99182, 164, 99182, 183, 99182, 180, 2, 155],
  [99183, 165, 99183, 184, 99183, 181, 2, 156],
  [99184, 166, 99184, 185, 99184, 182, 2, 157],
  [99185, 167, 99185, 186, 99185, 183, 2, 158],
  [99186, 168, 99186, 187, 99186, 184, 2, 159],
  [99187, 169, 99187, 188, 99187, 185, 2, 160],
  [99188, 170, 99188, 189, 99188, 186, 2, 161],
  [99189, 171, 99189, 190, 99189, 187, 2, 162],
  [99190, 172, 99190, 191, 99190, 188, 2, 163],
  [99191, 173, 99191, 192, 99191, 189, 2, 164],
  [99192, 174, 99192, 193, 99192, 190, 2, 165],
  [99193, 175, 99193, 194, 99193, 191, 2, 166],
  [99194, 176, 99194, 195, 99194, 192, 2, 167],
  [99195, 177, 99195, 196, 99195, 193, 2, 168],
  [99196, 178, 99196, 197, 99196, 194, 2, 169],
  [99197, 179, 99197, 198, 99197, 195, 2, 170],
  [99198, 180, 99198, 199, 99198, 196, 2, 171],
  [99199, 181, 99199, 200, 99199, 197, 2, 172],
  [99200, 182, 99200, 201, 99200, 198, 2, 173],
  [99201, 183, 99201, 202, 99201, 199, 2, 174],
  [99202, 184, 99202, 203, 99202, 200, 2, 175],
  [99203, 185, 99203, 204, 99203, 201, 2, 176],
  [99204, 186, 99204, 205, 99204, 202, 2, 177],
  [99205, 187, 99205, 206, 99205, 203, 2, 178],
  [99206, 188, 99206, 207, 99206, 204, 2, 179],
  [99207, 189, 99207, 208, 99207, 205, 2, 180],
  [99208, 190, 99208, 209, 99208, 206, 2, 181],
  [99209, 191, 99209, 210, 99209, 207, 2, 182],
  [99210, 192, 99210, 211, 99210, 208, 2, 183],
  [99211, 193, 99211, 212, 99211, 209, 2, 184],
  [99212, 194, 99212, 213, 99212, 210, 2, 185],
  [99213, 195, 99213, 214, 99213, 211, 2, 186],
  [99214, 196, 99214, 215, 99214, 212, 2, 187],
  [99215, 197, 99215, 216, 99215, 213, 2, 188],
  [99216, 198, 99216, 217, 99216, 214, 2, 189],
  [99217, 199, 99217, 218, 99217, 215, 2, 190],
  [99218, 200, 99218, 219, 99218, 216, 2, 191],
  [99219, 201, 99219, 220, 99219, 217, 2, 192],
  [99220, 202, 99220, 221, 99220, 218, 2, 193],
  [99221, 203, 99221, 222, 99221, 219, 2, 194],
  [99223, 205, 99223, 224, 99223, 221, 1, 196],
  [99224, 206, 99224, 225, 99224, 222, 1, 197],
  [99225, 207, 99225, 226, 99225, 223, 2, 198],
  [99226, 208, 99226, 227, 99226, 224, 2, 199],
  [99227,209,99227,228,99227,225,2,200],
  [99229,211,99229,231,99229,227,2,201],
  [99230,212,99230,232,99230,228,2,202],
  [99231,213,99231,233,99231,229,2,203],
  [99232,214,99232,234,99232,230,2,204],
  [99233,215,99233,235,99233,231,2,205],
  [99234,216,99234,236,99234,232,2,206],
  [99235,217,99235,237,99235,233,2,207],
  [99236,218,99236,238,99236,234,2,208],
  [99237,219,99237,239,99237,235,2,209],
  [99238,220,99238,240,99238,236,2,210],
  [99239,221,99239,241,99239,237,2,211],
  [99240,222,99240,242,99240,238,2,212],
  [99241,223,99241,243,99241,239,2,213],
  [99242,224,99242,244,99242,240,2,214],
  [99243,225,99243,245,99243,241,2,215],
  [99244,226,99244,246,99244,242,2,216],
  [99245,227,99245,247,99245,243,2,217],
  [99246,228,99246,248,99246,244,2,218],
  [99247,229,99247,249,99247,245,2,219],
  [99249,231,99249,252,99249,247,2,220],
  [99250,232,99250,253,99250,248,2,221],
  [99251,233,99251,254,99251,249,2,222],
  [99252,234,99252,255,99252,250,2,223],
  [99253,235,99253,256,99253,251,2,224],
  [99254,236,99254,257,99254,252,2,225],
  [99255,237,99255,258,99255,253,2,226],
  [99256,238,99256,259,99256,254,1,227],
  [99257,239,99257,260,99257,255,1,228],
  [99258,240,99258,261,99258,256,1,229],
  [99259,241,99259,262,99259,257,2,230],
  [99260,242,99260,263,99260,258,2,231],
  [99261,243,99261,264,99261,259,2,232],
  [99262,244,99262,265,99262,260,2,233],
  [99263,245,99263,266,99263,261,2,234],
  [99264,246,99264,267,99264,262,2,235],
  [99265,247,99265,268,99265,263,2,236],
  [99266,248,99266,269,99266,264,2,237],
  [99267,249,99267,270,99267,265,1,238],
  [99268,250,99268,271,99268,266,1,239],
  [99269,251,99269,272,99269,267,1,240],
  [99270,252,99270,273,99270,268,2,241],
  [99271,253,99271,274,99271,269,2,242],
  [99272,254,99272,275,99272,270,2,243],
  [99273,255,99273,276,99273,271,2,244],
  [99274,256,99274,277,99274,272,2,245],
  [99275,257,99275,278,99275,273,2,246],
  [99276,258,99276,279,99276,274,1,247],
  [99277,259,99277,280,99277,275,1,248],
  [99278,260,99278,281,99278,276,1,249],
  [99279,261,99279,282,99279,277,2,250],
  [99280,262,99280,283,99280,278,2,251],
  [99281,263,99281,284,99281,279,2,252],
  [99282,264,99282,285,99282,280,2,253],
  [99283,265,99283,286,99283,281,2,254],
  [99284,266,99284,287,99284,282,1,255],
  [99285,267,99285,288,99285,283,1,256],
  [99286,268,99286,289,99286,284,1,257],
  [99287,269,99287,290,99287,285,2,258],
  [1,1,1,0,1,0,3,259],
  [37,36,37,36,37,35,4,260],
  [84,82,84,84,84,82,2,261],
  [89,87,89,89,89,87,3,262],
  [99228,210,99228,229,99228,226,2,263],
  [99248,230,99248,250,99248,246,2,264],
  [16,15,16,15,16,14,2,-1],
];
async function validateInternalHeaderFields(owner) {
  const bytes = JSON.stringify(owner,null,2)+'\n';
  const section = owner.internalHeaderFields;
  const label = 'Heart Fetter internalHeaderFields ';
  check(section?.schemaVersion === 1 && Array.isArray(section.records), label+'section missing or invalid');
  exact(Object.keys(section), ['schemaVersion','records'], label+'section keys mismatch');
  const proofBytes = await readFile(headerProof).catch(error => {
    if (error.code === 'ENOENT') throw new Error(label+'proof missing');
    throw error;
  });
  const {records:claims, ...header} = JSON.parse(proofBytes);
  const cache = new Map();
  async function load(path) {
    if (!cache.has(path)) cache.set(path, JSON.parse(await readFile(path)));
    return cache.get(path);
  }
  const {records:ignored, ...source} = await load(goldPath);
  exact(header, source, label+'frozen source pins mismatch');
  const identities = headerRows.map(([hero,,,,id]) => [hero,id]);
  for (const group of [section.records, claims]) {
    check(Array.isArray(group), label+'records missing');
    exact(group.map(r => [r?.heroId,r?.endpointId]), identities, label+'endpoint set or order mismatch');
  }
  for (const [i,[heroId,hr,info,ir,endpointId,physical,shown,index]] of headerRows.entries()) {
    const row = section.records[i], claim = claims[i];
    const prefix = 'Hero '+heroId+' Heart Fetter '+endpointId+' header ';
    let gold, approved, fk, fkIndex;
    if (heroId === 16) {
      gold = owner.records[1];
      const evidence = await load(lanceFetterEvidence);
      exact(evidence.hero, {locator:'#/15',fields:{ID:16,HeroInformation_ID:16}}, prefix+'Lance HeroInfo FK attribution mismatch');
      exact([evidence.information?.locator,evidence.information?.fields?.ID,evidence.information?.fields?.HeroHeartFetterId],
        ['#/15',16,16],prefix+'Lance HeroInformation attribution mismatch');
      exact([gold?.heroId,gold?.endpointId,gold?.sourceRecordLocator,gold?.provenance],
        [16,16,'data/configdata/ConfigDataHeroHeartFetterInfo.json#/14',lanceFetterEvidence+'#/endpoints/5'],prefix+'Lance Gold attribution mismatch');
      exact((await load('canonical/hero-identities.v1.json')).records.filter(r => r.heroId === 16),
        [{heroId:16,provenance:projection+'#ID=16'}],prefix+'registration mismatch');
      exact((await load(projection)).records[15], {ID:16,Useable:true}, prefix+'HeroInfo eligibility mismatch');
      exact([claim.heroInfoProvenance,claim.heroInformationProvenance],
        [lanceProvenance.heroInfoProvenance,lanceProvenance.heroInformationProvenance],prefix+'Lance Gold evidence pointer mismatch');
      const material=(await load(lanceMaterialsProof)).records[0];
      exact([material.heroId,material.heroInfoProvenance,material.heroInformationProvenance,material.heroInformationRecordIndex,material.heartFetterReference],
        [16,lanceProvenance.heroInfoProvenance,lanceProvenance.heroInformationProvenance,15,
          {sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/15/HeroHeartFetterId',rawValue:16}],prefix+'Lance materials attribution mismatch');
      fk={ID:evidence.hero.fields.ID,recordIndex:15,HeroInformation_ID:evidence.hero.fields.HeroInformation_ID};
      approved={heroInfoProvenance:lanceProvenance.heroInfoProvenance,heartFetterReference:material.heartFetterReference};
    } else {
      gold = owner.internalLevelUpGold.records[index];
      const [file, pointer] = gold.provenance.split('#/records/');
      approved = (await load(file)).records[pointer];
      const [fkFile, fi] = approved.heroInfoProvenance.split('#/heroInfo/');
      fkIndex=fi;
      fk = (await load(fkFile)).heroInfo[fkIndex];
    }
    const fkLocator = 'data/configdata/ConfigDataHeroInfo.json#/'+hr+'/HeroInformation_ID';
    // Gold validation also authenticates the excerpt for Heroes 6 and 8.
    exact([gold.heroId, gold.endpointId, fk.ID, fk.recordIndex, fk.HeroInformation_ID,
      claim.heroInfoProvenance, claim.heroInformationId, claim.heroInformationReference],
      [heroId, endpointId, heroId, hr, info, approved.heroInfoProvenance, info,
        {sourceLocator:fkLocator,rawValue:info}], prefix+'HeroInfo FK mismatch');
    const reference = {sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/'+ir+'/HeroHeartFetterId',rawValue:endpointId};
    exact([claim.heroInformationRecordIndex,claim.heartFetterReference,approved.heartFetterReference],
      [ir,reference,reference], prefix+'HeroInformation attribution mismatch');
    if (i >= 259 && heroId !== 16) {
      const shared = sharedSources[i-259];
      const [sid,shr,sinfo,sir,peerId,pr,send,sphysical,sfk] = shared;
      exact([heroId,hr,info,ir,endpointId,physical,fkIndex], [sid,shr,sinfo,sir,send,sphysical,String(sfk)], prefix+'shared source mismatch');
      const peer = {heroInformationId:peerId, heroInformationRecordIndex:pr,
        heartFetterReference:{sourceLocator:'data/configdata/ConfigDataHeroInformationInfo.json#/'+pr+'/HeroHeartFetterId',rawValue:endpointId}};
      const material = (await load(sharedMaterialsProof)).records[i-259];
      exact([claim.peer,approved.peer,material.peer], [peer,peer,peer], prefix+'peer HeroInformation attribution mismatch');
      exact([material.heroId,material.heroInformationId,material.heroInformationRecordIndex,material.heartFetterReference],
        [heroId,info,ir,reference], prefix+'shared materials attribution mismatch');
    }
    const loc = 'data/configdata/ConfigDataHeroHeartFetterInfo.json#/'+physical;
    const expected = {MaxLevel:10, UnlockConditions:[{ConditionType:1,Parm1:35},{ConditionType:2,Parm1:55}], ShownSkillCount:shown};
    for (const entry of [row,claim]) {
      check(entry.endpointNamespace === 'ConfigDataHeroHeartFetterInfo.ID',prefix+'endpoint namespace mismatch');
      check(entry.sourceRecordLocator === loc, prefix+'frozen physical row mismatch');
    }
    check(row.provenance === headerProof+'#/records/'+i, prefix+'owner attribution mismatch');
    exact(claim.fieldLocators, Object.fromEntries(Object.keys(expected).map(key => [key,loc+'/'+key])),
      prefix+'field locator mismatch');
    const common = ['heroId','endpointId','endpointNamespace','sourceRecordLocator'];
    exact(Object.keys(row), [...common,'provenance','fields'],prefix+'owner keys mismatch');
    exact(Object.keys(claim), [...common,'heroInfoProvenance','heroInformationId','heroInformationRecordIndex',
      'heroInformationReference','heartFetterReference',...(heroId===16?['heroInformationProvenance']:(i>=259?['peer']:[])),'fieldLocators','fields'],prefix+'proof keys mismatch');
    for (const entry of [row,claim]) {
      for (const [key,value] of Object.entries(expected)) {
        exact(entry.fields?.[key],value,prefix+key+' frozen value or type mismatch');
      }
      exact(Object.keys(entry.fields),Object.keys(expected),prefix+'field keys mismatch');
    }
  }
  const pilotOwner = {...owner,internalHeaderFields:{schemaVersion:1,records:section.records.slice(0,5)}};
  const pilotProof = {...header,records:claims.slice(0,5)};
  check(hashBytes(JSON.stringify(pilotOwner,null,2)+'\n') === '03470aa15fd17b945918a653fb0ba1a03e946045e60bfc6781751f03ed9119fe',label+'pilot owner bytes mismatch');
  check(hashBytes(JSON.stringify(pilotProof,null,2)+'\n') === 'b17a9cc35f9e6d7a95b4efc777f1f243e0c1e9a401f48f4d586e955be71f1960',label+'pilot proof bytes mismatch');
  const previousOwner = {...owner,internalHeaderFields:{schemaVersion:1,records:section.records.slice(0,70)}};
  const previousProof = {...header,records:claims.slice(0,70)};
  check(hashBytes(JSON.stringify(previousOwner,null,2)+'\n') === '1af01bfe063e7fbdcb7c2637db7966cbd5bdbbc944fafc4d924cdd8d59766197',label+'previous owner bytes mismatch');
  check(hashBytes(JSON.stringify(previousProof,null,2)+'\n') === 'a414a298ae22490546a2acec01e86f13cbe2b1d7b458c83ead9211392f26adaa',label+'previous proof bytes mismatch');
  const secondOwner = {...owner,internalHeaderFields:{schemaVersion:1,records:section.records.slice(0,135)}};
  const secondProof = {...header,records:claims.slice(0,135)};
  check(hashBytes(JSON.stringify(secondOwner,null,2)+'\n') === 'f2da68a3282e54074d1a11fe24304284bbf504225de38dd31f673c9ed7170178',label+'second owner bytes mismatch');
  check(hashBytes(JSON.stringify(secondProof,null,2)+'\n') === '8adb1b53a99ecfb575f09e8c6f984297ce4690a87c68437e10e5f1991ade5a96',label+'second proof bytes mismatch');
  check(hashBytes(JSON.stringify({...header,records:claims.slice(0,200)},null,2)+'\n') === 'edaf692ecf4a763e13995081d0e35703389d443d3685f0a6dd6eeb3884fcc445',label+'third proof bytes mismatch');
  check(hashBytes(JSON.stringify({...owner,internalHeaderFields:{schemaVersion:1,records:section.records.slice(0,200)}},null,2)+'\n') === 'c082dd20edd057d883517a6e8bc3dbb304b986fbac47115f2ae363d402c53358',label+'third owner bytes mismatch');
  check(hashBytes(JSON.stringify({...header,records:claims.slice(0,259)},null,2)+'\n') === 'aa51edd9777912ceb19c4cd43776bbaf17d5206cc8bb5e73efe057a6d9cdfaa7',label+'final single-reference proof bytes mismatch');
  check(hashBytes(JSON.stringify({...owner,internalHeaderFields:{schemaVersion:1,records:section.records.slice(0,259)}},null,2)+'\n') === '3688f428b792ecaa4f66363359d08fb196dd70bcd563309ca125613ddc99b065',label+'final single-reference owner bytes mismatch');
  check(hashBytes(JSON.stringify({...header,records:claims.slice(0,264)},null,2)+'\n') === '8cc2e9bd6c9786be14e967cc19a769339e476377772558938c1999c486907030',label+'shared pilot proof bytes mismatch');
  check(hashBytes(JSON.stringify({...owner,internalHeaderFields:{schemaVersion:1,records:section.records.slice(0,264)}},null,2)+'\n') === '561e5b384b0ac027b2bc6dea29be1a2417d350f10f16ec8b33dc63f587f1cd50',label+'shared pilot owner bytes mismatch');
  check(hashBytes(JSON.stringify({...header,records:claims.slice(0,265)},null,2)+'\n') === '42bf02132f7233c937dfdb59b2b8f8251458846455b0c930014c6ecc8043092a',label+'shared final proof bytes mismatch');
  check(hashBytes(JSON.stringify({...owner,internalHeaderFields:{schemaVersion:1,records:section.records.slice(0,265)}},null,2)+'\n') === '41abe90084be23ccc5db5bfb7b58ac996c12c80552379c8f72302635935de5b5',label+'shared final owner bytes mismatch');
  check(hashBytes(proofBytes) === '7ff91c90c4c4551882f181b124949ad711d3113c5861963545bcfa2da117bc4b',label+'proof bytes mismatch');
  check(hashBytes(bytes) === 'daffcc9669ec3f6354742d09078938c75142a26b4e0b761fea0f64e607a95886',label+'owner bytes mismatch');
  console.log('Heart Fetter internalHeaderFields pilot: PASS (5 heroes; 15 frozen fields; no publication)');
  console.log('Heart Fetter internalHeaderFields single-reference batch: PASS (65 heroes; 195 frozen fields; no publication)');
  console.log('Heart Fetter internalHeaderFields second single-reference batch: PASS (65 heroes; 195 frozen fields; no publication)');
  console.log('Heart Fetter internalHeaderFields third single-reference batch: PASS (65 heroes; 195 frozen fields; no publication)');
  console.log('Heart Fetter internalHeaderFields final single-reference batch: PASS (59 heroes; 177 frozen fields; no publication)');
  console.log('Heart Fetter internalHeaderFields shared pilot: PASS (5 heroes; 15 frozen fields; no publication)');
  console.log('Heart Fetter internalHeaderFields shared final: PASS (1 hero; 3 frozen fields; no publication)');
  console.log('Heart Fetter internalHeaderFields Lance: PASS (1 hero; 3 frozen fields; no publication)');
  return {source,claims};
}

// Scan keys before parsing the document so even escaped duplicates are rejected.
function readUniqueJson(text, label) {
  const objects = [];
  for (const [token] of text.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)) {
    if (token === '{') objects.push(new Set());
    else if (token === '}') objects.pop();
    else if (token.endsWith(':')) {
      const key = JSON.parse(token.slice(0,-1));
      const keys = objects.at(-1);
      check(keys && !keys.has(key), label+' duplicate JSON key '+key);
      keys.add(key);
    }
  }
  return JSON.parse(text);
}

const skillsProof = 'evidence/source/bonds/hero3-5-19-40-99222-heart-fetter-skills-raw.v1.json';
// Hero ID and frozen raw values by source index. No SkillInfo admission.
const skillRows = [
  [3, [70179,70180,70181,70182,70183,70184,70185,70186,70187,70188]],
  [5, [70471,70472,70473,70474,70475,70476,70477,70478,70479,70480]],
  [19, [70891,70892,70893,70894,70895,70896,70897,70898,70899,70900]],
  [40, [70787,70788,70789,70790,70791,70792,70793,70794,70795,70796]],
  [99222, [800977,800978,800979,800980,800981,800982,800983,800984,800985,800986]],
];

const nextSkillRows = [[4,[70403,70404,70405,70406,70407,70408,70409,70410,70411,70412]],[6,[70343,70344,70345,70346,70347,70348,70349,70350,70351,70352]],[7,[70139,70140,70141,70142,70143,70144,70145,70146,70147,70148]],[8,[70353,70354,70355,70356,70357,70358,70359,70360,70361,70362]],[9,[70189,70190,70191,70192,70193,70194,70195,70196,70197,70198]],[10,[70149,70150,70151,70152,70153,70154,70155,70156,70157,70158]],[11,[70579,70580,70581,70582,70583,70584,70585,70586,70587,70588]],[12,[70243,70244,70245,70246,70247,70248,70249,70250,70251,70252]],[13,[70669,70670,70671,70672,70673,70674,70675,70676,70677,70678]],[14,[70363,70364,70365,70366,70367,70368,70369,70370,70371,70372]],[17,[70589,70590,70591,70592,70593,70594,70595,70596,70597,70598]],[18,[70481,70482,70483,70484,70485,70486,70487,70488,70489,70490]],[20,[70659,70660,70661,70662,70663,70664,70665,70666,70667,70668]],[21,[70169,70170,70171,70172,70173,70174,70175,70176,70177,70178]],[22,[70807,70808,70809,70810,70811,70812,70813,70814,70815,70816]],[23,[971005,971006,971007,971008,971009,971010,971011,971012,971013,971014]],[24,[70871,70872,70873,70874,70875,70876,70877,70878,70879,70880]],[25,[70263,70264,70265,70266,70267,70268,70269,70270,70271,70272]],[26,[70199,70200,70201,70202,70203,70204,70205,70206,70207,70208]],[27,[70253,70254,70255,70256,70257,70258,70259,70260,70261,70262]],[28,[70441,70442,70443,70444,70445,70446,70447,70448,70449,70450]],[29,[70451,70452,70453,70454,70455,70456,70457,70458,70459,70460]],[30,[70723,70724,70725,70726,70727,70728,70729,70730,70731,70732]],[31,[70491,70492,70493,70494,70495,70496,70497,70498,70499,70500]],[32,[70383,70384,70385,70386,70387,70388,70389,70390,70391,70392]],[33,[70159,70160,70161,70162,70163,70164,70165,70166,70167,70168]],[34,[70273,70274,70275,70276,70277,70278,70279,70280,70281,70282]],[35,[971035,971036,971037,971038,971039,971040,971041,971042,971043,971044]],[36,[70393,70394,70395,70396,70397,70398,70399,70400,70401,70402]],[38,[70703,70704,70705,70706,70707,70708,70709,70710,70711,70712]],[39,[70713,70714,70715,70716,70717,70718,70719,70720,70721,70722]],[41,[70985,70986,70987,70988,70989,70990,70991,70992,70993,70994]],[42,[971075,971076,971077,971078,971079,971080,971081,971082,971083,971084]],[43,[70817,70818,70819,70820,70821,70822,70823,70824,70825,70826]],[44,[70881,70882,70883,70884,70885,70886,70887,70888,70889,70890]],[45,[971065,971066,971067,971068,971069,971070,971071,971072,971073,971074]],[47,[70797,70798,70799,70800,70801,70802,70803,70804,70805,70806]],[48,[70995,70996,70997,70998,70999,971000,971001,971002,971003,971004]],[49,[70599,70600,70601,70602,70603,70604,70605,70606,70607,70608]],[51,[70501,70502,70503,70504,70505,70506,70507,70508,70509,70510]],[52,[70293,70294,70295,70296,70297,70298,70299,70300,70301,70302]],[53,[70559,70560,70561,70562,70563,70564,70565,70566,70567,70568]],[54,[70569,70570,70571,70572,70573,70574,70575,70576,70577,70578]],[55,[70539,70540,70541,70542,70543,70544,70545,70546,70547,70548]],[56,[70549,70550,70551,70552,70553,70554,70555,70556,70557,70558]],[57,[70911,70912,70913,70914,70915,70916,70917,70918,70919,70920]],[58,[70901,70902,70903,70904,70905,70906,70907,70908,70909,70910]],[59,[70921,70922,70923,70924,70925,70926,70927,70928,70929,70930]],[60,[70827,70828,70829,70830,70831,70832,70833,70834,70835,70836]],[61,[70837,70838,70839,70840,70841,70842,70843,70844,70845,70846]],[62,[971215,971216,971217,971218,971219,971220,971221,971222,971223,971224]],[63,[971195,971196,971197,971198,971199,971200,971201,971202,971203,971204]],[64,[971293,971294,971295,971296,971297,971298,971299,971300,971301,971302]],[65,[971261,971262,971263,971264,971265,971266,971267,971268,971269,971270]],[66,[971055,971056,971057,971058,971059,971060,971061,971062,971063,971064]],[67,[971093,971094,971095,971096,971097,971098,971099,971100,971101,971102]],[69,[70629,70630,70631,70632,70633,70634,70635,70636,70637,70638]],[70,[70639,70640,70641,70642,70643,70644,70645,70646,70647,70648]],[71,[70733,70734,70735,70736,70737,70738,70739,70740,70741,70742]],[72,[70743,70744,70745,70746,70747,70748,70749,70750,70751,70752]],[73,[70753,70754,70755,70756,70757,70758,70759,70760,70761,70762]],[74,[70649,70650,70651,70652,70653,70654,70655,70656,70657,70658]],[75,[971339,971340,971341,971342,971343,971344,971345,971346,971347,971348]],[76,[971349,971350,971351,971352,971353,971354,971355,971356,971357,971358]],[77,[971359,971360,971361,971362,971363,971364,971365,971366,971367,971368]]];

const thirdSkillRows = [[78,[971369,971370,971371,971372,971373,971374,971375,971376,971377,971378]],[79,[70955,70956,70957,70958,70959,70960,70961,70962,70963,70964]],[80,[70965,70966,70967,70968,70969,70970,70971,70972,70973,70974]],[81,[70975,70976,70977,70978,70979,70980,70981,70982,70983,70984]],[82,[971133,971134,971135,971136,971137,971138,971139,971140,971141,971142]],[83,[971143,971144,971145,971146,971147,971148,971149,971150,971151,971152]],[85,[971163,971164,971165,971166,971167,971168,971169,971170,971171,971172]],[86,[971173,971174,971175,971176,971177,971178,971179,971180,971181,971182]],[87,[971205,971206,971207,971208,971209,971210,971211,971212,971213,971214]],[88,[971045,971046,971047,971048,971049,971050,971051,971052,971053,971054]],[91,[971243,971244,971245,971246,971247,971248,971249,971250,971251,971252]],[92,[971233,971234,971235,971236,971237,971238,971239,971240,971241,971242]],[93,[971271,971272,971273,971274,971275,971276,971277,971278,971279,971280]],[94,[971303,971304,971305,971306,971307,971308,971309,971310,971311,971312]],[95,[971313,971314,971315,971316,971317,971318,971319,971320,971321,971322]],[96,[971605,971606,971607,971608,971609,971610,971611,971612,971613,971614]],[97,[971425,971426,971427,971428,971429,971430,971431,971432,971433,971434]],[98,[971787,971788,971789,971790,971791,971792,971793,971794,971795,971796]],[99,[971663,971664,971665,971666,971667,971668,971669,971670,971671,971672]],[100,[971653,971654,971655,971656,971657,971658,971659,971660,971661,971662]],[101,[971551,971552,971553,971554,971555,971556,971557,971558,971559,971560]],[102,[971541,971542,971543,971544,971545,971546,971547,971548,971549,971550]],[103,[971415,971416,971417,971418,971419,971420,971421,971422,971423,971424]],[104,[800009,800010,800011,800012,800013,800014,800015,800016,800017,800018]],[105,[971955,971956,971957,971958,971959,971960,971961,971962,971963,971964]],[106,[971945,971946,971947,971948,971949,971950,971951,971952,971953,971954]],[108,[971797,971798,971799,971800,971801,971802,971803,971804,971805,971806]],[109,[971855,971856,971857,971858,971859,971860,971861,971862,971863,971864]],[110,[971387,971388,971389,971390,971391,971392,971393,971394,971395,971396]],[111,[971397,971398,971399,971400,971401,971402,971403,971404,971405,971406]],[112,[971815,971816,971817,971818,971819,971820,971821,971822,971823,971824]],[113,[971685,971686,971687,971688,971689,971690,971691,971692,971693,971694]],[114,[971695,971696,971697,971698,971699,971700,971701,971702,971703,971704]],[115,[971513,971514,971515,971516,971517,971518,971519,971520,971521,971522]],[116,[971523,971524,971525,971526,971527,971528,971529,971530,971531,971532]],[118,[971917,971918,971919,971920,971921,971922,971923,971924,971925,971926]],[119,[971927,971928,971929,971930,971931,971932,971933,971934,971935,971936]],[120,[971569,971570,971571,971572,971573,971574,971575,971576,971577,971578]],[121,[971579,971580,971581,971582,971583,971584,971585,971586,971587,971588]],[122,[971713,971714,971715,971716,971717,971718,971719,971720,971721,971722]],[123,[971723,971724,971725,971726,971727,971728,971729,971730,971731,971732]],[124,[971975,971976,971977,971978,971979,971980,971981,971982,971983,971984]],[125,[971453,971454,971455,971456,971457,971458,971459,971460,971461,971462]],[126,[971825,971826,971827,971828,971829,971830,971831,971832,971833,971834]],[127,[971443,971444,971445,971446,971447,971448,971449,971450,971451,971452]],[129,[800197,800198,800199,800200,800201,800202,800203,800204,800205,800206]],[130,[800187,800188,800189,800190,800191,800192,800193,800194,800195,800196]],[131,[971495,971496,971497,971498,971499,971500,971501,971502,971503,971504]],[132,[971485,971486,971487,971488,971489,971490,971491,971492,971493,971494]],[133,[971475,971476,971477,971478,971479,971480,971481,971482,971483,971484]],[134,[971635,971636,971637,971638,971639,971640,971641,971642,971643,971644]],[135,[971615,971616,971617,971618,971619,971620,971621,971622,971623,971624]],[136,[971625,971626,971627,971628,971629,971630,971631,971632,971633,971634]],[137,[971747,971748,971749,971750,971751,971752,971753,971754,971755,971756]],[138,[971757,971758,971759,971760,971761,971762,971763,971764,971765,971766]],[139,[971767,971768,971769,971770,971771,971772,971773,971774,971775,971776]],[140,[971877,971878,971879,971880,971881,971882,971883,971884,971885,971886]],[141,[971887,971888,971889,971890,971891,971892,971893,971894,971895,971896]],[142,[971897,971898,971899,971900,971901,971902,971903,971904,971905,971906]],[143,[800043,800044,800045,800046,800047,800048,800049,800050,800051,800052]],[144,[800053,800054,800055,800056,800057,800058,800059,800060,800061,800062]],[145,[800063,800064,800065,800066,800067,800068,800069,800070,800071,800072]],[146,[800259,800260,800261,800262,800263,800264,800265,800266,800267,800268]],[147,[800269,800270,800271,800272,800273,800274,800275,800276,800277,800278]],[148,[800279,800280,800281,800282,800283,800284,800285,800286,800287,800288]]];

const fourthSkillRows = [[99161,[971845,971846,971847,971848,971849,971850,971851,971852,971853,971854]],[99162,[971985,971986,971987,971988,971989,971990,971991,971992,971993,971994]],[99163,[800019,800020,800021,800022,800023,800024,800025,800026,800027,800028]],[99164,[800085,800086,800087,800088,800089,800090,800091,800092,800093,800094]],[99165,[800095,800096,800097,800098,800099,800100,800101,800102,800103,800104]],[99166,[800105,800106,800107,800108,800109,800110,800111,800112,800113,800114]],[99167,[800207,800208,800209,800210,800211,800212,800213,800214,800215,800216]],[99168,[800125,800126,800127,800128,800129,800130,800131,800132,800133,800134]],[99169,[800135,800136,800137,800138,800139,800140,800141,800142,800143,800144]],[99170,[800145,800146,800147,800148,800149,800150,800151,800152,800153,800154]],[99171,[800155,800156,800157,800158,800159,800160,800161,800162,800163,800164]],[99172,[800225,800226,800227,800228,800229,800230,800231,800232,800233,800234]],[99173,[800235,800236,800237,800238,800239,800240,800241,800242,800243,800244]],[99174,[800297,800298,800299,800300,800301,800302,800303,800304,800305,800306]],[99175,[800307,800308,800309,800310,800311,800312,800313,800314,800315,800316]],[99176,[800335,800336,800337,800338,800339,800340,800341,800342,800343,800344]],[99177,[800325,800326,800327,800328,800329,800330,800331,800332,800333,800334]],[99178,[800353,800354,800355,800356,800357,800358,800359,800360,800361,800362]],[99179,[800363,800364,800365,800366,800367,800368,800369,800370,800371,800372]],[99180,[800381,800382,800383,800384,800385,800386,800387,800388,800389,800390]],[99181,[800391,800392,800393,800394,800395,800396,800397,800398,800399,800400]],[99182,[800411,800412,800413,800414,800415,800416,800417,800418,800419,800420]],[99183,[800421,800422,800423,800424,800425,800426,800427,800428,800429,800430]],[99184,[800449,800450,800451,800452,800453,800454,800455,800456,800457,800458]],[99185,[800439,800440,800441,800442,800443,800444,800445,800446,800447,800448]],[99186,[800469,800470,800471,800472,800473,800474,800475,800476,800477,800478]],[99187,[800479,800480,800481,800482,800483,800484,800485,800486,800487,800488]],[99188,[800507,800508,800509,800510,800511,800512,800513,800514,800515,800516]],[99189,[800497,800498,800499,800500,800501,800502,800503,800504,800505,800506]],[99190,[800525,800526,800527,800528,800529,800530,800531,800532,800533,800534]],[99191,[800535,800536,800537,800538,800539,800540,800541,800542,800543,800544]],[99192,[800553,800554,800555,800556,800557,800558,800559,800560,800561,800562]],[99193,[800563,800564,800565,800566,800567,800568,800569,800570,800571,800572]],[99194,[800595,800596,800597,800598,800599,800600,800601,800602,800603,800604]],[99195,[800585,800586,800587,800588,800589,800590,800591,800592,800593,800594]],[99196,[800605,800606,800607,800608,800609,800610,800611,800612,800613,800614]],[99197,[800621,800622,800623,800624,800625,800626,800627,800628,800629,800630]],[99198,[800639,800640,800641,800642,800643,800644,800645,800646,800647,800648]],[99199,[800649,800650,800651,800652,800653,800654,800655,800656,800657,800658]],[99200,[800681,800682,800683,800684,800685,800686,800687,800688,800689,800690]],[99201,[800671,800672,800673,800674,800675,800676,800677,800678,800679,800680]],[99202,[800691,800692,800693,800694,800695,800696,800697,800698,800699,800700]],[99203,[800709,800710,800711,800712,800713,800714,800715,800716,800717,800718]],[99204,[800719,800720,800721,800722,800723,800724,800725,800726,800727,800728]],[99205,[800737,800738,800739,800740,800741,800742,800743,800744,800745,800746]],[99206,[800747,800748,800749,800750,800751,800752,800753,800754,800755,800756]],[99207,[800765,800766,800767,800768,800769,800770,800771,800772,800773,800774]],[99208,[800775,800776,800777,800778,800779,800780,800781,800782,800783,800784]],[99209,[800797,800798,800799,800800,800801,800802,800803,800804,800805,800806]],[99210,[800807,800808,800809,800810,800811,800812,800813,800814,800815,800816]],[99211,[800817,800818,800819,800820,800821,800822,800823,800824,800825,800826]],[99212,[800837,800838,800839,800840,800841,800842,800843,800844,800845,800846]],[99213,[800847,800848,800849,800850,800851,800852,800853,800854,800855,800856]],[99214,[800865,800866,800867,800868,800869,800870,800871,800872,800873,800874]],[99215,[800875,800876,800877,800878,800879,800880,800881,800882,800883,800884]],[99216,[800895,800896,800897,800898,800899,800900,800901,800902,800903,800904]],[99217,[800905,800906,800907,800908,800909,800910,800911,800912,800913,800914]],[99218,[800923,800924,800925,800926,800927,800928,800929,800930,800931,800932]],[99219,[800933,800934,800935,800936,800937,800938,800939,800940,800941,800942]],[99220,[800951,800952,800953,800954,800955,800956,800957,800958,800959,800960]],[99221,[800961,800962,800963,800964,800965,800966,800967,800968,800969,800970]],[99223,[800987,800988,800989,800990,800991,800992,800993,800994,800995,800996]],[99224,[800997,800998,800999,801000,801001,801002,801003,801004,801005,801006]],[99225,[801011,801012,801013,801014,801015,801016,801017,801018,801019,801020]],[99226,[801031,801032,801033,801034,801035,801036,801037,801038,801039,801040]]];

const fifthSkillRows = [[99227,[801041,801042,801043,801044,801045,801046,801047,801048,801049,801050]],[99229,[801069,801070,801071,801072,801073,801074,801075,801076,801077,801078]],[99230,[801087,801088,801089,801090,801091,801092,801093,801094,801095,801096]],[99231,[801097,801098,801099,801100,801101,801102,801103,801104,801105,801106]],[99232,[801111,801112,801113,801114,801115,801116,801117,801118,801119,801120]],[99233,[801125,801126,801127,801128,801129,801130,801131,801132,801133,801134]],[99234,[801139,801140,801141,801142,801143,801144,801145,801146,801147,801148]],[99235,[801153,801154,801155,801156,801157,801158,801159,801160,801161,801162]],[99236,[801167,801168,801169,801170,801171,801172,801173,801174,801175,801176]],[99237,[801181,801182,801183,801184,801185,801186,801187,801188,801189,801190]],[99238,[801195,801196,801197,801198,801199,801200,801201,801202,801203,801204]],[99239,[801209,801210,801211,801212,801213,801214,801215,801216,801217,801218]],[99240,[801223,801224,801225,801226,801227,801228,801229,801230,801231,801232]],[99241,[801237,801238,801239,801240,801241,801242,801243,801244,801245,801246]],[99242,[801251,801252,801253,801254,801255,801256,801257,801258,801259,801260]],[99243,[801265,801266,801267,801268,801269,801270,801271,801272,801273,801274]],[99244,[801279,801280,801281,801282,801283,801284,801285,801286,801287,801288]],[99245,[801293,801294,801295,801296,801297,801298,801299,801300,801301,801302]],[99246,[801305,801306,801307,801308,801309,801310,801311,801312,801313,801314]],[99247,[801317,801318,801319,801320,801321,801322,801323,801324,801325,801326]],[99249,[801347,801348,801349,801350,801351,801352,801353,801354,801355,801356]],[99250,[801361,801362,801363,801364,801365,801366,801367,801368,801369,801370]],[99251,[801375,801376,801377,801378,801379,801380,801381,801382,801383,801384]],[99252,[801389,801390,801391,801392,801393,801394,801395,801396,801397,801398]],[99253,[801403,801404,801405,801406,801407,801408,801409,801410,801411,801412]],[99254,[801419,801420,801421,801422,801423,801424,801425,801426,801427,801428]],[99255,[801433,801434,801435,801436,801437,801438,801439,801440,801441,801442]],[99256,[801445,801446,801447,801448,801449,801450,801451,801452,801453,801454]],[99257,[801457,801458,801459,801460,801461,801462,801463,801464,801465,801466]],[99258,[801469,801470,801471,801472,801473,801474,801475,801476,801477,801478]],[99259,[801483,801484,801485,801486,801487,801488,801489,801490,801491,801492]],[99260,[801497,801498,801499,801500,801501,801502,801503,801504,801505,801506]],[99261,[801513,801514,801515,801516,801517,801518,801519,801520,801521,801522]],[99262,[801527,801528,801529,801530,801531,801532,801533,801534,801535,801536]],[99263,[801541,801542,801543,801544,801545,801546,801547,801548,801549,801550]],[99264,[801555,801556,801557,801558,801559,801560,801561,801562,801563,801564]],[99265,[801569,801570,801571,801572,801573,801574,801575,801576,801577,801578]],[99266,[801583,801584,801585,801586,801587,801588,801589,801590,801591,801592]],[99267,[801597,801598,801599,801600,801601,801602,801603,801604,801605,801606]],[99268,[801609,801610,801611,801612,801613,801614,801615,801616,801617,801618]],[99269,[801621,801622,801623,801624,801625,801626,801627,801628,801629,801630]],[99270,[801635,801636,801637,801638,801639,801640,801641,801642,801643,801644]],[99271,[801649,801650,801651,801652,801653,801654,801655,801656,801657,801658]],[99272,[801665,801666,801667,801668,801669,801670,801671,801672,801673,801674]],[99273,[801679,801680,801681,801682,801683,801684,801685,801686,801687,801688]],[99274,[801693,801694,801695,801696,801697,801698,801699,801700,801701,801702]],[99275,[801707,801708,801709,801710,801711,801712,801713,801714,801715,801716]],[99276,[801719,801720,801721,801722,801723,801724,801725,801726,801727,801728]],[99277,[801731,801732,801733,801734,801735,801736,801737,801738,801739,801740]],[99278,[801743,801744,801745,801746,801747,801748,801749,801750,801751,801752]],[99279,[801757,801758,801759,801760,801761,801762,801763,801764,801765,801766]],[99280,[801771,801772,801773,801774,801775,801776,801777,801778,801779,801780]],[99281,[801787,801788,801789,801790,801791,801792,801793,801794,801795,801796]],[99282,[801801,801802,801803,801804,801805,801806,801807,801808,801809,801810]],[99283,[801815,801816,801817,801818,801819,801820,801821,801822,801823,801824]],[99284,[801827,801828,801829,801830,801831,801832,801833,801834,801835,801836]],[99285,[801839,801840,801841,801842,801843,801844,801845,801846,801847,801848]],[99286,[801851,801852,801853,801854,801855,801856,801857,801858,801859,801860]],[99287,[801867,801868,801869,801870,801871,801872,801873,801874,801875,801876]]];

const sharedPilotSkillRows = [[1,[70303,70304,70305,70306,70307,70308,70309,70310,70311,70312]],[37,[70373,70374,70375,70376,70377,70378,70379,70380,70381,70382]],[84,[971153,971154,971155,971156,971157,971158,971159,971160,971161,971162]],[89,[971103,971104,971105,971106,971107,971108,971109,971110,971111,971112]],[99228,[801059,801060,801061,801062,801063,801064,801065,801066,801067,801068]]];

const sharedFinalSkillRows = [[99248,[801331,801332,801333,801334,801335,801336,801337,801338,801339,801340]]];

const lanceSkillRows = [[16,[70283,70284,70285,70286,70287,70288,70289,70290,70291,70292]]];

async function validateInternalSkills(section, bytes, headers) {
  const label = 'Heart Fetter internalHeroHeartFetterSkills ';
  check(section?.schemaVersion === 1 && Array.isArray(section.records), label+'section missing or invalid');
  exact(Object.keys(section), ['schemaVersion','records'], label+'section keys mismatch');
  const text = await readFile(skillsProof,'utf8').catch(error => {
    if (error.code === 'ENOENT') throw new Error(label+'proof missing');
    throw error;
  });
  const {records:claims, ...source} = readUniqueJson(text, 'Heart Fetter skills proof');
  exact(source, headers.source, label+'frozen source pins mismatch');
  for (const group of [section.records, claims]) {
    check(Array.isArray(group), label+'records missing');
    exact(group.map(row => row?.heroId), [...skillRows,...nextSkillRows,...thirdSkillRows,...fourthSkillRows,...fifthSkillRows,...sharedPilotSkillRows,...sharedFinalSkillRows,...lanceSkillRows].map(([id]) => id), label+'hero set or order mismatch');
  }
  for (const [i,[heroId,expected]] of [...skillRows,...nextSkillRows,...thirdSkillRows,...fourthSkillRows,...fifthSkillRows,...sharedPilotSkillRows,...sharedFinalSkillRows,...lanceSkillRows].entries()) {
    // The validated header proof follows the actual HeroInfo FK for these same heroes.
    const header = headers.claims.find(entry => entry.heroId === heroId), row = section.records[i], claim = claims[i];
    const prefix = 'Hero '+heroId+' Heart Fetter skills ';
    check(header.heroId === heroId, prefix+'header identity mismatch');
    exact([claim.heroInfoProvenance,claim.heroInformationId,claim.heroInformationReference],
      [header.heroInfoProvenance,header.heroInformationId,header.heroInformationReference], prefix+'HeroInfo FK mismatch');
    exact([claim.heroInformationRecordIndex,claim.heartFetterReference],
      [header.heroInformationRecordIndex,header.heartFetterReference], prefix+'HeroInformation attribution mismatch');
    if (heroId === 16) exact(claim.heroInformationProvenance,header.heroInformationProvenance,prefix+'Lance Gold evidence pointer mismatch');
    else if (i >= 259) exact(claim.peer,header.peer,prefix+'peer HeroInformation attribution mismatch');
    for (const entry of [row,claim]) {
      check(entry.endpointId === header.endpointId && entry.endpointNamespace === namespace, prefix+'endpoint mismatch');
      check(entry.sourceRecordLocator === header.sourceRecordLocator, prefix+'frozen physical row mismatch');
    }
    check(row.provenance === skillsProof+'#/records/'+i, prefix+'owner attribution mismatch');
    const common = ['heroId','endpointId','endpointNamespace','sourceRecordLocator'];
    exact(Object.keys(row), [...common,'provenance','HeroHeartFetterSkills'],prefix+'owner keys mismatch');
    exact(Object.keys(claim), [...common,'heroInfoProvenance','heroInformationId','heroInformationRecordIndex',
      'heroInformationReference','heartFetterReference',...(heroId===16?['heroInformationProvenance']:(i>=259?['peer']:[])),'values'],prefix+'proof keys mismatch');
    for (const values of [row.HeroHeartFetterSkills,claim.values]) {
      check(Array.isArray(values) && values.length === expected.length, prefix+'array length mismatch');
    }
    for (const [index,value] of expected.entries()) {
      const item = claim.values[index];
      const locator = header.sourceRecordLocator+'/HeroHeartFetterSkills/'+index;
      check(item?.sourceArrayIndex === index && item.sourceLocator === locator, prefix+'source index mismatch at '+index);
      exact(Object.keys(item), ['sourceArrayIndex','sourceLocator','rawValue'],prefix+'value keys mismatch');
      check(item.rawValue === value && row.HeroHeartFetterSkills[index] === value, prefix+'ordered value mismatch at '+index);
    }
  }
  const pilotProof = JSON.stringify({...source,records:claims.slice(0,5)},null,2)+'\n';
  check(hashBytes(pilotProof) === '0f11c96600fbeb42f07a46d876cd9da39420ad26806639c5abdb42e89cf113ff',label+'pilot proof bytes mismatch');
  check(hashBytes(JSON.stringify({...source,records:claims.slice(0,70)},null,2)+'\n') === '9fe35c543ed8e5ac10cbc11aeee111e818a3fdf21da3e14f2ab2cc6c7771c4d0',label+'first batch proof bytes mismatch');
  check(hashBytes(JSON.stringify({...source,records:claims.slice(0,135)},null,2)+'\n') === 'bd374bf39487ca71880477cad08b00b3d560f71d9eb45294872c6f708c582dfa',label+'second batch proof bytes mismatch');
  check(hashBytes(JSON.stringify({...source,records:claims.slice(0,200)},null,2)+'\n') === '8ab4ef3d63e5e19bc1874cd2eb4a1401209ec603c877b05d019c8ceafa7a0975',label+'third batch proof bytes mismatch');
  check(hashBytes(JSON.stringify({...source,records:claims.slice(0,259)},null,2)+'\n') === '22148286c9dc48e4cf1154b432cdd26f4395525c025fbdea017e5f994a614eac',label+'final single-reference proof bytes mismatch');
  check(hashBytes(JSON.stringify({...source,records:claims.slice(0,264)},null,2)+'\n') === 'b81ace9deeba646c512c6cd51ec7bc38946a615918ba1341c1ad54a5e80362ba',label+'shared pilot proof bytes mismatch');
  check(hashBytes(JSON.stringify({...source,records:claims.slice(0,265)},null,2)+'\n') === '257185b8e28b924371c7b8fbf03aa48ec3d9acda060d2a93cb9e02d4c4818b05',label+'shared final proof bytes mismatch');
  check(hashBytes(text) === '584166d0a52e06392514421afec0a159f8b744852e52fa5c581cfcb9454f1ee7',label+'proof bytes mismatch');
  const document=JSON.parse(bytes);
  const priorDocument={...document,internalHeaderFields:{schemaVersion:1,records:document.internalHeaderFields.records.slice(0,200)}};
  const prior={...priorDocument,internalHeroHeartFetterSkills:{schemaVersion:1,records:section.records.slice(0,5)}};
  check(hashBytes(JSON.stringify(prior,null,2)+'\n') === 'bd4555b5a745a3c504ccd12740d2c444fdb9081c1bd0b0b8a326887d8567c0c7',label+'pilot owner bytes mismatch');
  const first={...priorDocument,internalHeroHeartFetterSkills:{schemaVersion:1,records:section.records.slice(0,70)}};
  check(hashBytes(JSON.stringify(first,null,2)+'\n') === 'fe185cac892a3de159c9f41a4b880559ad9a61f88a21f78818eb7225ef298b6a',label+'first batch owner bytes mismatch');
  const second={...priorDocument,internalHeroHeartFetterSkills:{schemaVersion:1,records:section.records.slice(0,135)}};
  check(hashBytes(JSON.stringify(second,null,2)+'\n') === '82148e661e789e596d27fc943be4d91c9ad3905c2fd216f8fba897f67cb80c6d',label+'second batch owner bytes mismatch');
  check(hashBytes(JSON.stringify({...priorDocument,internalHeroHeartFetterSkills:{schemaVersion:1,records:section.records.slice(0,200)}},null,2)+'\n') === 'c97637ff791e7bbb07315f5d98b09c1fb2bce7c8143d8c0b026c5ab786b81d1a',label+'third batch owner bytes mismatch');
  check(hashBytes(JSON.stringify({...document,internalHeaderFields:{schemaVersion:1,records:document.internalHeaderFields.records.slice(0,259)},internalHeroHeartFetterSkills:{schemaVersion:1,records:section.records.slice(0,259)}},null,2)+'\n') === '5cde86bceed1415f617fd70a547efbb018ca99136b92e38278a74244e686c96b',label+'final single-reference owner bytes mismatch');
  check(hashBytes(JSON.stringify({...document,internalHeaderFields:{schemaVersion:1,records:document.internalHeaderFields.records.slice(0,264)},internalHeroHeartFetterSkills:{schemaVersion:1,records:section.records.slice(0,264)}},null,2)+'\n') === '0e71246a804b4a4f2c9c83e75a46a758b60160717452581e810603535d7a8ce3',label+'shared pilot owner bytes mismatch');
  check(hashBytes(JSON.stringify({...document,internalHeaderFields:{schemaVersion:1,records:document.internalHeaderFields.records.slice(0,265)},internalHeroHeartFetterSkills:{schemaVersion:1,records:section.records.slice(0,265)}},null,2)+'\n') === 'c3b765a63beea4f78de2571b2f34ccf5e65ea56dcb948e32c577cf35ca492a8b',label+'shared final owner bytes mismatch');
  check(hashBytes(bytes) === 'c405cfa5b7a012fc44f35a0c3797136d33eaa7f2329191b93e68edd84f74d031',label+'owner bytes mismatch');
  console.log('Heart Fetter internalHeroHeartFetterSkills pilot: PASS (5 arrays; 50 ordered raw values; no publication)');
  console.log('Heart Fetter internalHeroHeartFetterSkills batch: PASS (65 arrays; 650 ordered raw values; no publication)');
  console.log('Heart Fetter internalHeroHeartFetterSkills second batch: PASS (65 arrays; 650 ordered raw values; no publication)');
  console.log('Heart Fetter internalHeroHeartFetterSkills third batch: PASS (65 arrays; 650 ordered raw values; no publication)');
  console.log('Heart Fetter internalHeroHeartFetterSkills final batch: PASS (59 arrays; 590 ordered raw values; no publication)');
  console.log('Heart Fetter internalHeroHeartFetterSkills shared pilot: PASS (5 arrays; 50 ordered raw values; no publication)');
  console.log('Heart Fetter internalHeroHeartFetterSkills shared final: PASS (1 array; 10 ordered raw values; no publication)');
  console.log('Heart Fetter internalHeroHeartFetterSkills Lance: PASS (1 array; 10 ordered raw values; no publication)');
}


if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  try {
    const bytes = await readFile(C);
    const doc = readUniqueJson(bytes.toString('utf8'), 'Heart Fetter owner');
    const allowed = ['schemaVersion','scope','records','internalLevelUpGold','internalHeaderFields','internalHeroHeartFetterSkills'];
    for (const key of Object.keys(doc)) check(allowed.includes(key), 'Heart Fetter owner unknown key '+key);
    const {internalHeroHeartFetterSkills, ...headerOwner} = doc;
    await validateHero15HeartFetterRawDetails();
    await validateInternalHeartGold();
    await validateInternalHeartMaterials();
    const headers = await validateInternalHeaderFields(headerOwner);
    await validateInternalSkills(internalHeroHeartFetterSkills, bytes, headers);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
