import { lianaFetterInput } from './lance-fetter-gold.mjs';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const E='evidence/source/bonds/hero15-fetter-raw-details.v1.json';
const C='canonical/hero-fetter-raw-details.v1.json';
const SOURCE='1beec024e3d82e57923e59c70048c5abefd92d06';
const SOURCE_HASH='1c058ddd7ad2fd038e8fae73391aafa85b3dea4fe49868a2c834a490497172a6';
const E_DIGEST='caa691236af991731186903b32eb74f36186f59cb63c6d29b3ae208bec714e73';
const C_DIGEST='3c366be2ae33a31e7cc32a452cbc7a7ffa0eed5bac26438773b57224749a0e2f';
const FIELDS=['MaxLevel','CompletionConditions','Reward','GotSkills_ID','LevelUpMaterials','LevelUpGold'];
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const check=(x,m)=>{if(!x)throw new Error(m)};
const exact=(a,b,m)=>check(JSON.stringify(a)===JSON.stringify(b),m);
export function validateHero15FetterRawDetailsData({evidence,canonical,references}){
 check(evidence.schemaVersion===1&&evidence.claimType==='hero15-fetter-raw-details'&&evidence.evidenceClass==='A','Fetter detail evidence contract drift');
 exact(evidence.scope,{heroId:15,fetterIds:[66,67,68,69,70],sourceFields:FIELDS.map(x=>`ConfigDataHeroFetterInfo.${x}`)},'Fetter detail scope drift');
 check(evidence.source.repository==='LuceatLuxVestra42/langrisser-future-guide'&&evidence.source.commit==='6475e63ee23d18adf733756c26a14fa9e3ed662c'&&evidence.source.tree==='08e1e6c2773730e60b258940e31494f68d65f86a'&&evidence.source.path==='data/configdata/ConfigDataHeroFetterInfo.json'&&evidence.source.blobSha1===SOURCE&&evidence.source.sha256===SOURCE_HASH&&evidence.source.recordCount===1430,'Fetter detail source pin drift');
 const rows=evidence.selection?.records;check(Array.isArray(rows)&&sha(rows)===E_DIGEST,'Fetter evidence raw projection changed');
 check(JSON.stringify(rows.map(x=>[x.recordId,x.recordIndex,x.recordLocator]))===JSON.stringify([[66,65,'ConfigDataHeroFetterInfo#ID=66'],[67,66,'ConfigDataHeroFetterInfo#ID=67'],[68,67,'ConfigDataHeroFetterInfo#ID=68'],[69,68,'ConfigDataHeroFetterInfo#ID=69'],[70,69,'ConfigDataHeroFetterInfo#ID=70']]),'Fetter record locator set drift');
 for(const r of rows){exact(Object.keys(r.fields),FIELDS,`Fetter ${r.recordId} raw fields`);for(const f of FIELDS){check(r.fieldStates[f]?.state==='PRESENT','Fetter source field presence drift');const v=r.fields[f],t=Array.isArray(v)?'array':typeof v;check(r.fieldStates[f].jsonType===t,`Fetter ${r.recordId}.${f} JSON type drift`);}}
 check(evidence.transformation?.sourceBytesCopied===false&&evidence.transformation.kind==='claim-scoped-raw-field-projection','Fetter transformation drift');
 check(canonical.schemaVersion===1&&canonical.records?.length===5&&sha(canonical.records)===C_DIGEST,'Fetter canonical population or values drift');
 for(let i=0;i<rows.length;i++){const r=canonical.records[i];check(r.detailKind==='FETTER_RAW_DETAIL'&&r.heroId===15&&r.endpointId===rows[i].recordId&&r.endpointNamespace==='ConfigDataHeroFetterInfo.ID'&&r.sourceRecordLocator===rows[i].recordLocator&&r.provenance===`${E}#selection/records/${i}`,'Fetter canonical endpoint/provenance drift');exact(r.fields,rows[i].fields,'Fetter canonical field parity drift');exact(r.fieldStates,rows[i].fieldStates,'Fetter canonical field state parity drift');}
 check(references.records?.length===6&&references.records.filter(x=>x.referenceKind==='HERO_FETTER_ID_REFERENCE').map(x=>x.fetterId).join(',')==='66,67,68,69,70','Existing six Fetter references changed');
 check(evidence.limitations.some(x=>x.includes('no completion'))&&evidence.limitations.some(x=>x.includes('No Fetter UI')),'Fetter semantic/publication boundary missing');
 return {endpoints:5,fieldsPerEndpoint:6,sourcePin:SOURCE,gameplayRules:'NOT_ADMITTED',publication:false};
}
export async function validateHero15FetterRawDetails(root=process.cwd()){const read=async p=>lianaFetterInput(p, JSON.parse(await readFile(resolve(root,p),'utf8')));const [evidence,canonical,references]=await Promise.all([read(E),read(C),read('canonical/hero-fetter-references.v1.json')]);const out=validateHero15FetterRawDetailsData({evidence,canonical,references});process.stdout.write('Hero 15 Fetter raw details: PASS (5 endpoints; six raw fields each; no gameplay rules/publication)\n');return out;}

// Native CLI only. The published reader above still consumes the five-row Liana projection.
const bonds = 'evidence/source/bonds/';
const goldFile = bonds + 'hero3-4-5-7-9-fetter-4-5-levelup-gold-raw.v1.json';
const fkFile = bonds + 'hero3-4-5-7-9-fetter-1-3-levelup-materials-raw.v1.json';
const materialFile = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json';
const relationFile = 'canonical/hero-fetter-material-relations.v1.json';
const projection = 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json';
const namespace = 'ConfigDataHeroFetterInfo.ID';
const field = 'ConfigDataHeroFetterInfo.LevelUpGold';
const hashBytes = bytes => createHash('sha256').update(bytes).digest('hex');
const pretty = value => JSON.stringify(value, null, 2) + '\n';
const pilot = [
  // Hero, HeroInfo row, HeroInformation ID and row, [Fetter ID, row] for each slot,
  // first material owner index, prior evidence group and first claim.
  [3, 2, 3, 2, [[9,8],[10,9]], 917, '3-7-10-12-21', 0],
  [4, 3, 4, 3, [[14,13],[15,14]], 863, '4', 0],
  [5, 4, 5, 4, [[19,18],[20,19]], 865, '5-29-31-43-51', 0],
  [7, 6, 7, 6, [[29,28],[30,29]], 919, '3-7-10-12-21', 2],
  [9, 8, 9, 8, [[39,38],[40,39]], 797, '9', 0],
];

function ownership(row, sourceField) {
  return JSON.stringify([row.heroId, row.endpointNamespace, row.endpointId, sourceField]);
}

function checkOwnership(rows, details, heart, relations, materials) {
  const existing = new Set();
  for (const row of [...details, ...heart]) {
    for (const key of Object.keys(row.fields)) {
      existing.add(ownership(row, row.endpointNamespace.slice(0, -3) + '.' + key));
    }
  }
  for (const row of [...relations.goldLocators, ...materials]) {
    existing.add(ownership(row, row.endpointNamespace.slice(0, -3) + '.' + row.sourceField));
  }
  const seen = new Set();
  for (const row of rows) {
    const key = ownership(row, row.sourceField);
    check(!existing.has(key), 'LevelUpGold overlaps existing ownership');
    check(!seen.has(key), 'Duplicate internal LevelUpGold ownership');
    seen.add(key);
  }
}

const nextFile = 'evidence/source/bonds/hero6-to-63-selected50-fetter-4-5-levelup-gold-raw.v1.json';
const nextRows = [[6,4,5,6,5,[24,23,1017],[25,24,1018],"M8","M8:0","M8:1"],[8,6,7,8,7,[34,33,1083],[35,34,1084],"M9","M9:0","M9:1"],[10,8,9,10,9,[44,43,921],[45,44,922],"F1","M3:4","M3:5"],[11,9,10,11,10,[49,48,1173],[50,49,1174],"F1","M1:0","M1:1"],[12,10,11,12,11,[54,53,923],[55,54,924],"F1","M3:6","M3:7"],[13,11,12,13,12,[59,58,1085],[60,59,1086],"F1","M9:2","M9:3"],[14,12,13,14,13,[64,63,1175],[65,64,1176],"F1","M1:2","M1:3"],[17,15,16,17,16,[79,78,1087],[80,79,1088],"F1","M9:4","M9:5"],[18,16,17,18,17,[84,83,1089],[85,84,1090],"F1","M9:6","M9:7"],[19,17,18,19,18,[89,88,799],[90,89,800],"F1","M2:0","M2:1"],[20,18,19,20,19,[94,93,1019],[95,94,1020],"F1","M8:2","M8:3"],[21,19,20,21,20,[99,98,925],[100,99,926],"F2","M3:8","M3:9"],[22,20,21,22,21,[104,103,1091],[105,104,1092],"F2","M9:8","M9:9"],[23,21,22,23,22,[109,108,1177],[110,109,1178],"F2","M1:4","M1:5"],[24,22,23,24,23,[114,113,1021],[115,114,1022],"F2","M8:4","M8:5"],[25,23,24,25,24,[119,118,801],[120,119,802],"F2","M2:2","M2:3"],[26,24,25,26,25,[124,123,803],[125,124,804],"F2","M2:4","M2:5"],[27,25,26,27,26,[129,128,1179],[130,129,1180],"F2","M1:6","M1:7"],[29,27,28,29,28,[139,138,867],[140,139,868],"F2","M6:2","M6:3"],[30,28,29,30,29,[144,143,1093],[145,144,1094],"F2","M9:10","M9:11"],[31,29,30,31,30,[149,148,869],[150,149,870],"F2","M6:4","M6:5"],[32,30,31,32,31,[154,153,1023],[155,154,1024],"F2","M8:6","M8:7"],[33,31,32,33,32,[159,158,1181],[160,159,1182],"F2","M1:8","M1:9"],[34,32,33,34,33,[164,163,927],[165,164,928],"F2","M4:0","M4:1"],[35,33,34,35,34,[169,168,1095],[170,169,1096],"F2","M9:12","M9:13"],[36,34,35,36,35,[174,173,1183],[175,174,1184],"F2","M1:10","M1:11"],[38,36,37,38,38,[184,183,1025],[185,184,1026],"F2","M8:8","M8:9"],[39,37,38,39,39,[189,188,805],[190,189,806],"F2","M2:6","M2:7"],[40,38,39,40,40,[194,193,929],[195,194,930],"F2","M4:2","M4:3"],[41,39,40,41,41,[199,198,807],[200,199,808],"F2","M2:8","M2:9"],[42,40,41,42,42,[204,203,1027],[205,204,1028],"F2","M8:10","M8:11"],[43,41,42,43,43,[209,208,871],[210,209,872],"F2","M6:6","M6:7"],[44,42,43,44,44,[214,213,1029],[215,214,1030],"F2","M8:12","M8:13"],[45,43,44,45,45,[219,218,809],[220,219,810],"F2","M5:0","M5:1"],[47,44,46,47,47,[229,228,1031],[230,229,1032],"F2","M8:14","M8:15"],[48,45,47,48,48,[234,233,931],[235,234,932],"F2","M4:4","M4:5"],[49,46,48,49,49,[239,238,1185],[240,239,1186],"F2","M1:12","M1:13"],[51,47,50,51,51,[249,248,873],[250,249,874],"F2","M6:8","M6:9"],[52,48,51,52,52,[254,253,811],[255,254,812],"F2","M5:2","M5:3"],[53,49,52,53,53,[259,258,1033],[260,259,1034],"F3","M8:16","M8:17"],[54,50,53,54,54,[264,263,875],[265,264,876],"F3","M7:0","M7:1"],[55,51,54,55,55,[269,268,1187],[270,269,1188],"F3","M1:14","M1:15"],[56,52,55,56,56,[274,273,1097],[275,274,1098],"F3","M9:14","M9:15"],[57,53,56,57,57,[279,278,877],[280,279,878],"F3","M7:2","M7:3"],[58,54,57,58,58,[284,283,933],[285,284,934],"F3","M4:6","M4:7"],[59,55,58,59,59,[289,288,1099],[290,289,1100],"F3","M9:16","M9:17"],[60,56,59,60,60,[294,293,935],[295,294,936],"F3","M4:8","M4:9"],[61,57,60,61,61,[299,298,1101],[300,299,1102],"F3","M9:18","M9:19"],[62,58,61,62,62,[304,303,937],[305,304,938],"F3","M4:10","M4:11"],[63,59,62,63,63,[309,308,1103],[310,309,1104],"F3","M9:20","M9:21"]];
const approvedEvidence = {"F1":["evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json","6507f88df02fe53a9715c4a7b6e853777ffd6b6c8d817a8bfdc7ca934180cbbb"],"F2":["evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json","315653904457aca60d0ac810eefdec19de32632ff00703028cef7528e07fd7a1"],"F3":["evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json","6553c5172af77c75c582cbe720037fa9f0c987276a480debe1610b6b015a0c4b"],"M1":["evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json","692358b52210b0bb133d305122637f1edef6aa72ab290eb0ed425ac401601acd"],"M2":["evidence/source/bonds/hero19-25-26-39-41-fetter-4-5-levelup-materials-raw.v1.json","219eb2a4064cebe092ddcf730b6e14e978937a60c7ea4a6efdfbcda4e672980f"],"M3":["evidence/source/bonds/hero3-7-10-12-21-fetter-4-5-levelup-materials-raw.v1.json","fafa4787d8dbdb5f0b09ef33d0fd87f7eb2357acf64457867ffb0df523d19710"],"M4":["evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json","ed3e3f1ec6583baa994727e1e51c503bb228d811306eca6fe0196ea685566cc5"],"M5":["evidence/source/bonds/hero45-52-66-76-87-97-98-103-110-112-fetter-4-5-levelup-materials-raw.v1.json","55550119248980a230fbcaddb0950c14c36208fd39c941d8f350434340156917"],"M6":["evidence/source/bonds/hero5-29-31-43-51-fetter-4-5-levelup-materials-raw.v1.json","398db9e2b20276a7d475ae435b2be1e795ad5a30436eeb64207f1981c96e9625"],"M7":["evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json","5867d33c656d108f0dd48fada23db0e75354b936739e185c5b3e755864510e71"],"M8":["evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json","17e40cfe10b5aea9ab57411ca26faa372fb45e3a401e3dab593553ffd30001a7"],"M9":["evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json","302fda652cabb1606b7540bf56b1d2b6b14d0beda0a1c4af0e1c0d287236a503"]};

async function validateNext50(rows, registry, projected, materials) {
  const source = {}, evidenceBytes = {};
  for (const [key, [path, digest]] of Object.entries(approvedEvidence)) {
    const bytes = await readFile(path);
    evidenceBytes[key] = bytes;
    source[key] = JSON.parse(bytes);
  }
  const proofBytes = await readFile(nextFile);
  const {records: claims, ...header} = JSON.parse(proofBytes);
  const {records: ignored, ...oldHeader} = JSON.parse(await readFile(goldFile));
  exact(header, oldHeader, 'Next LevelUpGold source pins mismatch');
  check(rows.length === 100 && claims.length === 100, 'Next LevelUpGold population mismatch');
  const tuples = [];
  for (const [i,[heroId, regIndex, hr, infoId, ir, a, b, fk, ma, mb]] of nextRows.entries()) {
    const label = 'Hero ' + heroId + ' LevelUpGold';
    exact(registry.records[regIndex], {heroId, provenance:projection+'#ID='+heroId}, label + ' registration mismatch');
    exact(projected.records[hr], {ID:heroId, Useable:true}, label + ' HeroInfo projection mismatch');
    const hf = source[fk].heroInfo.filter(x => x.ID === heroId);
    const inf = source[fk].heroInformation.filter(x => x.ID === infoId);
    check(hf.length === 1 && inf.length === 1, label + ' FK evidence uniqueness mismatch');
    exact(hf[0], {ID:heroId, recordIndex:hr, HeroInformation_ID:infoId,
      foreignKeySourceLocator:`data/configdata/ConfigDataHeroInfo.json#/${hr}/HeroInformation_ID`}, label + ' FK mismatch');
    exact([inf[0].ID,inf[0].recordIndex,inf[0].sourceRecordLocator,inf[0].HeroFetters_ID.slice(3)],
      [infoId,ir,`data/configdata/ConfigDataHeroInformationInfo.json#/${ir}`,[a[0],b[0]]], label + ' Fetter slots mismatch');
    for (const [j,[endpointId,physical,ownerIndex]] of [a,b].entries()) {
      const k=2*i+j, heroFetterSlot=3+j, name=label+' Fetter '+endpointId;
      const sourceRecordLocator=`data/configdata/ConfigDataHeroFetterInfo.json#/${physical}`;
      const [which,indexText]=[ma,mb][j].split(':');
      const index=Number(indexText), material=materials[ownerIndex], claim=source[which].records[index];
      exact([material.heroId,material.endpointNamespace,material.endpointId,material.sourceField,material.sourceRecordLocator,material.provenance],
        [heroId,namespace,endpointId,'LevelUpMaterials',sourceRecordLocator,approvedEvidence[which][0]+'#/records/'+index],name+' material attribution mismatch');
      exact([claim.heroId,claim.endpointNamespace,claim.endpointId,claim.sourceField,claim.sourceRecordLocator,claim.heroFetterSlot],
        [heroId,namespace,endpointId,'LevelUpMaterials',sourceRecordLocator,heroFetterSlot],name+' material claim mismatch');
      const row=rows[k];
      check(row.endpointNamespace===namespace,name+' owner namespace mismatch');
      check(row.sourceRecordLocator===sourceRecordLocator,name+' owner locator mismatch');
      check(row.provenance===nextFile+'#/records/'+k,name+' owner provenance mismatch');
      const values=row.LevelUpGold;
      check(Array.isArray(values)&&values.length===9,name+' array length mismatch');
      check(values.every(x=>Number.isSafeInteger(x)&&x>=0),name+' invalid raw value');
      const identity={heroId,heroInformationId:infoId,heroFetterSlot,endpointId,endpointNamespace:namespace,sourceRecordLocator,sourceField:field};
      exact(row,{...identity,provenance:row.provenance,LevelUpGold:values},name+' owner keys or attribution mismatch');
      exact(claims[k],{...identity,values:values.map((rawGold,index)=>({sourceArrayIndex:index,targetLevel:index+2,sourceLocator:sourceRecordLocator+'/LevelUpGold/'+index,rawGold}))},name+' source claim mismatch');
      values.forEach((value,index)=>tuples.push([heroId,infoId,endpointId,physical,heroFetterSlot,index,value]));
    }
  }
  for (const [key, [, digest]] of Object.entries(approvedEvidence)) check(hashBytes(evidenceBytes[key]) === digest, key + ' evidence bytes mismatch');
  check(sha(tuples)==='64e1a15240c00da371a878353c304a9decfba37494c6bd131d7feda435d40ed8','Next LevelUpGold frozen tuple digest mismatch');
  check(hashBytes(proofBytes)==='9f245749852bdbaefa2eb7da47926388f815d052a5e31ebee4ebfe9a781c37b6','Next LevelUpGold evidence bytes mismatch');
}

async function validateInternalGold() {
  const read = async path => JSON.parse(await readFile(path, 'utf8'));
  const ownerBytes = await readFile(C);
  const document = JSON.parse(ownerBytes);
  const {schemaVersion, scope, records, internalLevelUpGold: section} = document;
  check(section, 'Missing internalLevelUpGold');
  exact(Object.keys(section), ['schemaVersion','records'], 'LevelUpGold section keys mismatch');
  check(section.schemaVersion === 1 && Array.isArray(section.records) && section.records.length === (pilot.length + 50) * 2,
    'LevelUpGold section population mismatch');
  const legacy = pretty({schemaVersion, scope, records});
  check(Buffer.byteLength(legacy) === 29088 && hashBytes(legacy) === 'd89c962ac5b805accb1f75dc7a715f90300405ac78bc90420341ef45934bbae9',
    'Legacy Fetter owner projection drift');

  const [fkBytes, materialBytes, relationBytes, heart, registry, projected] = await Promise.all([
    readFile(fkFile), readFile(materialFile), readFile(relationFile), read('canonical/hero-heart-fetter-raw-details.v1.json'),
    read('canonical/hero-identities.v1.json'), read(projection),
  ]);
  check(hashBytes(fkBytes) === '62d0113e18a9944396e2af752539449f041bea92c66e041dba5676207e35ee57', 'LevelUpGold FK evidence drift');
  const fk = JSON.parse(fkBytes);
  const materials = JSON.parse(materialBytes).records;
  checkOwnership(section.records, records, heart.records, JSON.parse(relationBytes), materials);
  const proofBytes = await readFile(goldFile).catch(error => {
    if (error.code === 'ENOENT') throw new Error('Missing LevelUpGold evidence');
    throw error;
  });
  const {records: claims, ...header} = JSON.parse(proofBytes);
  const {['ConfigDataItemInfo.json']: unused, ...sourceFiles} = fk.sourceFiles;
  exact(header, {schemaVersion:1, repository:fk.repository, commit:fk.commit, sourceDirectory:fk.sourceDirectory, sourceFiles},
    'LevelUpGold source pins mismatch');
  check(Array.isArray(claims) && claims.length === pilot.length * 2, 'LevelUpGold evidence population mismatch');

  const tuples = [];
  for (const [i, [heroId, hr, heroInformationId, ir, slots, first, group, claimIndex]] of pilot.entries()) {
    const hero = 'Hero ' + heroId;
    exact(registry.records.filter(row => row.heroId === heroId), [{heroId, provenance:projection+'#ID='+heroId}],
      hero + ' LevelUpGold registration mismatch');
    exact(projected.records[hr], {ID:heroId, Useable:true}, hero + ' LevelUpGold HeroInfo projection mismatch');
    exact(fk.heroInfo[i], {ID:heroId, recordIndex:hr, HeroInformation_ID:heroInformationId,
      foreignKeySourceLocator:`data/configdata/ConfigDataHeroInfo.json#/${hr}/HeroInformation_ID`}, hero + ' LevelUpGold FK mismatch');
    const info = fk.heroInformation[i];
    exact([info.ID, info.recordIndex, info.sourceRecordLocator, info.HeroFetters_ID.slice(3)],
      [heroInformationId, ir, `data/configdata/ConfigDataHeroInformationInfo.json#/${ir}`, slots.map(([id]) => id)],
      hero + ' LevelUpGold Fetter slots mismatch');
    for (const [j, [endpointId, physical]] of slots.entries()) {
      const k = i * 2 + j, heroFetterSlot = j + 3;
      const label = `${hero} Fetter ${endpointId} LevelUpGold`;
      const sourceRecordLocator = `data/configdata/ConfigDataHeroFetterInfo.json#/${physical}`;
      const mat = materials[first + j];
      exact([mat.heroId, mat.endpointNamespace, mat.endpointId, mat.sourceField, mat.sourceRecordLocator, mat.provenance],
        [heroId, namespace, endpointId, 'LevelUpMaterials', sourceRecordLocator,
          `${bonds}hero${group}-fetter-4-5-levelup-materials-raw.v1.json#/records/${claimIndex+j}`],
        label + ' material attribution mismatch');

      const row = section.records[k];
      check(row.endpointNamespace === namespace, label + ' owner namespace mismatch');
      check(row.sourceRecordLocator === sourceRecordLocator, label + ' owner locator mismatch');
      check(row.provenance === `${goldFile}#/records/${k}`, label + ' owner provenance mismatch');
      const values = row.LevelUpGold;
      check(Array.isArray(values) && values.length === 9, label + ' array length mismatch');
      check(values.every(n => Number.isSafeInteger(n) && n >= 0), label + ' invalid raw value');
      const identity = {heroId, heroInformationId, heroFetterSlot, endpointId, endpointNamespace:namespace,
        sourceRecordLocator, sourceField:field};
      exact(row, {...identity, provenance:row.provenance, LevelUpGold:values}, label + ' owner keys or attribution mismatch');
      exact(claims[k], {...identity, values:values.map((rawGold, index) => ({
        sourceArrayIndex:index, targetLevel:index+2, sourceLocator:sourceRecordLocator+'/LevelUpGold/'+index, rawGold,
      }))}, label + ' source claim mismatch');
      values.forEach((value, index) => tuples.push([heroId,heroInformationId,endpointId,physical,heroFetterSlot,index,value]));
    }
  }
  check(sha(tuples) === '827d9e5516df435875a9727e469a539b992c8b6476d6b364d591f1becfcf48de', 'LevelUpGold frozen tuple digest mismatch');
  check(hashBytes(materialBytes) === 'ff5906d92e9bd78277435342afd640e6a231d18f12e41357fda1cf9f0e8e4640', 'LevelUpGold material owner drift');
  check(hashBytes(relationBytes) === 'd41733f8445e98c113f836ca27fba3b65b96ab4ed0854ed16e48b470fcaf9d8c', 'LevelUpGold relation owner drift');
  check(hashBytes(proofBytes) === '6ca45f82130e39d27df90b874ca678e3e14b578ca2a63cd607ccce50cbee98b3', 'LevelUpGold evidence bytes mismatch');
  const previous = {...document, internalLevelUpGold:{schemaVersion:section.schemaVersion, records:section.records.slice(0, 10)}};
  check(Buffer.byteLength(pretty(previous)) === 35478 && hashBytes(pretty(previous)) === '46bab8d5f25d6dc8ffddd846c5553c4c2662950675ffbde7c5c9eb39c3f1759b', 'Previous LevelUpGold owner projection drift');
  await validateNext50(section.records.slice(10), registry, projected, materials);
  check(ownerBytes.equals(Buffer.from(pretty(document))), 'LevelUpGold owner serialization mismatch');
  console.log('Heroes 3/4/5/7/9 Fetter 4–5 internal LevelUpGold: PASS (10 Fetter endpoints; 90 ordered raw values; no publication)');
  console.log('Heroes 6/8/10/11/12/13/14/17/18/19/20/21/22/23/24/25/26/27/29/30/31/32/33/34/35/36/38/39/40/41/42/43/44/45/47/48/49/51/52/53/54/55/56/57/58/59/60/61/62/63 Fetter 4–5 internal LevelUpGold: PASS (100 Fetter endpoints; 900 ordered raw values; no publication)');
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  try {
    await validateHero15FetterRawDetails();
    await validateInternalGold();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
