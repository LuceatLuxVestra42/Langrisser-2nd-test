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

async function validateInternalHeartGold() {
  const [ownerBytes, proofBytes, fkBytes, registryBytes, projectedBytes] = await Promise.all(
    [C, goldPath, fkPath, 'canonical/hero-identities.v1.json', projection].map(path => readFile(path)));
  const {internalLevelUpGold: section, ...legacy} = JSON.parse(ownerBytes);
  const {records: claims, ...header} = JSON.parse(proofBytes);
  const fk = JSON.parse(fkBytes);
  const registry = JSON.parse(registryBytes).records;
  const projected = JSON.parse(projectedBytes).records;
  const rows = section?.records?.slice(0,5);
  const nextRows = section?.records?.slice(5);
  check(section?.schemaVersion === 1 && Array.isArray(rows) && section.records.length === 55, 'Heart Fetter LevelUpGold section mismatch');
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
  check(hashBytes(ownerBytes) === 'e0d41ea6447d35334c01938c2b05a8a8a7878df43ca4099ee311d43e5f586de9', 'First 50 Heart Fetter owner bytes mismatch');
  console.log('Heroes 3/4/5/7/9 Heart Fetter internal LevelUpGold: PASS (5 Heart Fetter endpoints; 45 ordered raw values; no publication)');
  console.log('Heroes 6/8/10–14/17–36/38–45/47–49/51–62 Heart Fetter internal LevelUpGold: PASS (50 Heart Fetter endpoints; 450 ordered raw values; no publication)');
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
