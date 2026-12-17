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

const nextBatchRows = [[64,60,63,64,64,[314,313,939],[315,314,940],"F5","M3:12","M3:13"],[65,61,64,65,65,[319,318,1035],[320,319,1036],"F5","M7:18","M7:19"],[66,62,65,66,66,[324,323,813],[325,324,814],"F5","M4:4","M4:5"],[67,63,66,67,67,[329,328,1189],[330,329,1190],"F5","M2:16","M2:17"],[69,64,67,69,69,[339,338,941],[340,339,942],"F5","M3:14","M3:15"],[70,65,68,70,70,[344,343,1191],[345,344,1192],"F5","M2:18","M2:19"],[71,66,69,71,71,[349,348,1105],[350,349,1106],"F5","M8:22","M8:23"],[72,67,70,72,72,[354,353,1037],[355,354,1038],"F5","M7:20","M7:21"],[73,68,71,73,73,[359,358,1193],[360,359,1194],"F5","M2:20","M2:21"],[74,69,72,74,74,[364,363,879],[365,364,880],"F5","M6:4","M6:5"],[75,70,73,75,75,[369,368,943],[370,369,944],"F5","M3:16","M3:17"],[76,71,74,76,76,[374,373,815],[375,374,816],"F5","M4:6","M4:7"],[77,72,75,77,77,[379,378,945],[380,379,946],"F5","M3:18","M3:19"],[78,73,76,78,78,[384,383,1195],[385,384,1196],"F5","M2:22","M2:23"],[79,74,77,79,79,[389,388,1039],[390,389,1040],"F5","M7:22","M7:23"],[80,75,78,80,80,[394,393,1041],[395,394,1042],"F5","M7:24","M7:25"],[81,76,79,81,81,[399,398,881],[400,399,882],"F5","M6:6","M6:7"],[82,77,80,82,82,[404,403,947],[405,404,948],"F5","M3:20","M3:21"],[83,78,81,83,83,[409,408,1107],[410,409,1108],"F5","M8:24","M8:25"],[85,80,83,85,85,[419,418,1043],[420,419,1044],"F5","M7:26","M7:27"],[86,81,84,86,86,[424,423,949],[425,424,950],"F5","M3:22","M3:23"],[87,82,85,87,87,[429,428,817],[430,429,818],"F5","M4:8","M4:9"],[88,83,86,88,88,[434,433,1197],[435,434,1198],"F5","M2:24","M2:25"],[91,85,88,91,91,[449,448,951],[450,449,952],"F5","M3:24","M3:25"],[92,86,89,92,92,[454,453,883],[455,454,884],"F5","M6:8","M6:9"],[93,87,90,93,93,[459,458,1109],[460,459,1110],"F5","M8:26","M8:27"],[94,88,91,94,94,[464,463,1111],[465,464,1112],"F5","M8:28","M8:29"],[95,89,92,95,95,[469,468,1199],[470,469,1200],"F5","M2:26","M2:27"],[96,90,93,96,96,[474,473,885],[475,474,886],"F5","M6:10","M6:11"],[97,91,94,97,97,[479,478,819],[480,479,820],"F5","M4:10","M4:11"],[98,92,95,98,98,[484,483,821],[485,484,822],"F5","M4:12","M4:13"],[99,93,96,99,99,[489,488,1113],[490,489,1114],"F5","M8:30","M8:31"],[100,94,97,100,100,[494,493,1115],[495,494,1116],"F5","M8:32","M8:33"],[101,95,98,101,101,[499,498,1045],[500,499,1046],"F5","M7:28","M7:29"],[102,96,99,102,102,[504,503,1117],[505,504,1118],"F5","M8:34","M8:35"],[103,97,100,103,103,[509,508,823],[510,509,824],"F5","M4:14","M4:15"],[104,98,101,104,104,[514,513,887],[515,514,888],"F5","M6:12","M6:13"],[105,99,102,105,105,[519,518,1201],[520,519,1202],"F1","M2:28","M2:29"],[106,100,103,106,106,[524,523,1047],[525,524,1048],"F1","M7:30","M7:31"],[108,101,104,108,108,[534,533,1119],[535,534,1120],"F1","M8:36","M8:37"],[109,102,105,109,109,[539,538,889],[540,539,890],"F1","M6:14","M6:15"],[110,103,106,110,111,[544,543,825],[545,544,826],"F1","M4:16","M4:17"],[111,104,107,111,112,[549,548,891],[550,549,892],"F1","M6:16","M6:17"],[112,105,108,112,113,[554,553,827],[555,554,828],"F1","M4:18","M4:19"],[113,106,109,113,114,[559,558,1121],[560,559,1122],"F1","M8:38","M8:39"],[114,107,110,114,115,[564,563,893],[565,564,894],"F1","M6:18","M6:19"],[115,108,111,115,116,[569,568,1049],[570,569,1050],"F1","M7:32","M7:33"],[116,109,112,116,117,[574,573,1123],[575,574,1124],"F1","M8:40","M8:41"],[118,110,113,118,119,[584,583,953],[585,584,954],"F1","M3:26","M3:27"],[119,111,114,119,120,[589,588,1125],[590,589,1126],"F1","M8:42","M8:43"]];
const nextBatchEvidence = {"F1":["evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json","80c8f6428ebf27e133e1a0ba1590af82f0a1dcfaea21753dfc28a1a8caf08935"],"M2":["evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json","692358b52210b0bb133d305122637f1edef6aa72ab290eb0ed425ac401601acd"],"M3":["evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json","ed3e3f1ec6583baa994727e1e51c503bb228d811306eca6fe0196ea685566cc5"],"M4":["evidence/source/bonds/hero45-52-66-76-87-97-98-103-110-112-fetter-4-5-levelup-materials-raw.v1.json","55550119248980a230fbcaddb0950c14c36208fd39c941d8f350434340156917"],"F5":["evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json","6553c5172af77c75c582cbe720037fa9f0c987276a480debe1610b6b015a0c4b"],"M6":["evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json","5867d33c656d108f0dd48fada23db0e75354b936739e185c5b3e755864510e71"],"M7":["evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json","17e40cfe10b5aea9ab57411ca26faa372fb45e3a401e3dab593553ffd30001a7"],"M8":["evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json","302fda652cabb1606b7540bf56b1d2b6b14d0beda0a1c4af0e1c0d287236a503"]};
const thirdRows = [[120,112,115,120,121,[594,593,895],[595,594,896],"F1","M5:20","M5:21"],[121,113,116,121,122,[599,598,1203],[600,599,1204],"F1","M2:30","M2:31"],[122,114,117,122,123,[604,603,1051],[605,604,1052],"F1","M6:34","M6:35"],[123,115,118,123,124,[609,608,1053],[610,609,1054],"F1","M6:36","M6:37"],[124,116,119,124,125,[614,613,955],[615,614,956],"F1","M4:28","M4:29"],[125,117,120,125,126,[619,618,1127],[620,619,1128],"F1","M7:44","M7:45"],[126,118,121,126,127,[624,623,957],[625,624,958],"F1","M4:30","M4:31"],[127,119,122,127,128,[629,628,829],[630,629,830],"F1","M3:0","M3:1"],[129,120,123,129,130,[639,638,1129],[640,639,1130],"F1","M7:46","M7:47"],[130,121,124,130,131,[644,643,959],[645,644,960],"F1","M4:32","M4:33"],[131,122,125,131,132,[649,648,831],[650,649,832],"F1","M3:2","M3:3"],[132,123,126,132,133,[654,653,897],[655,654,898],"F1","M5:22","M5:23"],[133,124,127,133,134,[659,658,961],[660,659,962],"F1","M4:34","M4:35"],[134,125,128,134,135,[664,663,1131],[665,664,1132],"F1","M7:48","M7:49"],[135,126,129,135,136,[669,668,1055],[670,669,1056],"F1","M6:38","M6:39"],[136,127,130,136,137,[674,673,1205],[675,674,1206],"F1","M2:32","M2:33"],[137,128,131,137,138,[679,678,1057],[680,679,1058],"F1","M6:40","M6:41"],[138,129,132,138,139,[684,683,1207],[685,684,1208],"F1","M2:34","M2:35"],[139,130,133,139,140,[689,688,963],[690,689,964],"F1","M4:36","M4:37"],[140,131,134,140,141,[694,693,965],[695,694,966],"F1","M4:38","M4:39"],[141,132,135,141,142,[699,698,1209],[700,699,1210],"F1","M2:36","M2:37"],[142,133,136,142,143,[704,703,1211],[705,704,1212],"F1","M2:38","M2:39"],[143,134,137,143,144,[709,708,1213],[710,709,1214],"F1","M2:40","M2:41"],[144,135,138,144,145,[714,713,1215],[715,714,1216],"F1","M2:42","M2:43"],[145,136,139,145,146,[719,718,1217],[720,719,1218],"F1","M2:44","M2:45"],[146,137,140,146,147,[724,723,1219],[725,724,1220],"F1","M2:46","M2:47"],[147,138,141,147,148,[729,728,1221],[730,729,1222],"F1","M2:48","M2:49"],[148,139,142,148,149,[734,733,1223],[735,734,1224],"F1","M2:50","M2:51"],[99161,140,143,99161,162,[799,798,1133],[800,799,1134],"F1","M7:50","M7:51"],[99162,141,144,99162,163,[804,803,1225],[805,804,1226],"F1","M2:52","M2:53"],[99163,142,145,99163,164,[809,808,1135],[810,809,1136],"F1","M7:52","M7:53"],[99164,143,146,99164,165,[814,813,1227],[815,814,1228],"F1","M2:54","M2:55"],[99165,144,147,99165,166,[819,818,1229],[820,819,1230],"F1","M2:56","M2:57"],[99166,145,148,99166,167,[824,823,1231],[825,824,1232],"F1","M2:58","M2:59"],[99167,146,149,99167,168,[829,828,1233],[830,829,1234],"F1","M2:60","M2:61"],[99168,147,150,99168,169,[834,833,1235],[835,834,1236],"F1","M2:62","M2:63"],[99169,148,151,99169,170,[839,838,1237],[840,839,1238],"F1","M2:64","M2:65"],[99170,149,152,99170,171,[844,843,1239],[845,844,1240],"F8","M2:66","M2:67"],[99171,150,153,99171,172,[849,848,1241],[850,849,1242],"F8","M2:68","M2:69"],[99172,151,154,99172,173,[854,853,1243],[855,854,1244],"F8","M2:70","M2:71"],[99173,152,155,99173,174,[859,858,1245],[860,859,1246],"F8","M2:72","M2:73"],[99174,153,156,99174,175,[864,863,1247],[865,864,1248],"F8","M2:74","M2:75"],[99175,154,157,99175,176,[869,868,1249],[870,869,1250],"F8","M2:76","M2:77"],[99176,155,158,99176,177,[874,873,1251],[875,874,1252],"F8","M2:78","M2:79"],[99177,156,159,99177,178,[879,878,1253],[880,879,1254],"F8","M2:80","M2:81"],[99178,157,160,99178,179,[884,883,1255],[885,884,1256],"F8","M2:82","M2:83"],[99179,158,161,99179,180,[889,888,1257],[890,889,1258],"F8","M2:84","M2:85"],[99180,159,162,99180,181,[894,893,1259],[895,894,1260],"F8","M2:86","M2:87"],[99181,160,163,99181,182,[899,898,1261],[900,899,1262],"F8","M2:88","M2:89"],[99182,161,164,99182,183,[904,903,1263],[905,904,1264],"F8","M2:90","M2:91"]];
const thirdEvidence = {"F1":["evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json","80c8f6428ebf27e133e1a0ba1590af82f0a1dcfaea21753dfc28a1a8caf08935"],"M2":["evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json","692358b52210b0bb133d305122637f1edef6aa72ab290eb0ed425ac401601acd"],"M3":["evidence/source/bonds/hero127-99287-fetter-4-5-levelup-materials-raw.v1.json","7a8524addb74ed6c93a327ccc6bb7c1383b3d53807b58e13cd5243ec321b1f5a"],"M4":["evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json","ed3e3f1ec6583baa994727e1e51c503bb228d811306eca6fe0196ea685566cc5"],"M5":["evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json","5867d33c656d108f0dd48fada23db0e75354b936739e185c5b3e755864510e71"],"M6":["evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json","17e40cfe10b5aea9ab57411ca26faa372fb45e3a401e3dab593553ffd30001a7"],"M7":["evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json","302fda652cabb1606b7540bf56b1d2b6b14d0beda0a1c4af0e1c0d287236a503"],"F8":["evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json","9d6d13075dcae8891f0d0006c6bd09c7b4991671d7a9b87c8981b34871167f60"]};

const fourthRows = [[99183,162,165,99183,184,[909,908,1265],[910,909,1266],"F7","M1:92","M1:93"],[99184,163,166,99184,185,[914,913,1267],[915,914,1268],"F7","M1:94","M1:95"],[99185,164,167,99185,186,[919,918,1269],[920,919,1270],"F7","M1:96","M1:97"],[99186,165,168,99186,187,[924,923,1271],[925,924,1272],"F7","M1:98","M1:99"],[99187,166,169,99187,188,[929,928,1273],[930,929,1274],"F7","M8:0","M8:1"],[99188,167,170,99188,189,[934,933,1275],[935,934,1276],"F7","M8:2","M8:3"],[99189,168,171,99189,190,[939,938,1277],[940,939,1278],"F7","M8:4","M8:5"],[99190,169,172,99190,191,[944,943,1279],[945,944,1280],"F7","M8:6","M8:7"],[99191,170,173,99191,192,[949,948,1281],[950,949,1282],"F7","M8:8","M8:9"],[99192,171,174,99192,193,[954,953,1283],[955,954,1284],"F7","M8:10","M8:11"],[99193,172,175,99193,194,[959,958,1285],[960,959,1286],"F7","M8:12","M8:13"],[99194,173,176,99194,195,[964,963,967],[965,964,968],"F7","M3:40","M3:41"],[99195,174,177,99195,196,[969,968,969],[970,969,970],"F7","M3:42","M3:43"],[99196,175,178,99196,197,[974,973,1137],[975,974,1138],"F7","M6:54","M6:55"],[99197,176,179,99197,198,[979,978,1139],[980,979,1140],"F7","M6:56","M6:57"],[99198,177,180,99198,199,[984,983,1059],[985,984,1060],"F7","M5:42","M5:43"],[99199,178,181,99199,200,[989,988,1141],[990,989,1142],"F7","M6:58","M6:59"],[99200,179,182,99200,201,[994,993,1287],[995,994,1288],"F7","M8:14","M8:15"],[99201,180,183,99201,202,[999,998,971],[1000,999,972],"F7","M3:44","M3:45"],[99202,181,184,99202,203,[1004,1003,833],[1005,1004,834],"F7","M2:4","M2:5"],[99203,182,185,99203,204,[1009,1008,835],[1010,1009,836],"F7","M2:6","M2:7"],[99204,183,186,99204,205,[1014,1013,1289],[1015,1014,1290],"F7","M8:16","M8:17"],[99205,184,187,99205,206,[1019,1018,1143],[1020,1019,1144],"F7","M6:60","M6:61"],[99206,185,188,99206,207,[1024,1023,1061],[1025,1024,1062],"F7","M5:44","M5:45"],[99207,186,189,99207,208,[1029,1028,899],[1030,1029,900],"F7","M4:24","M4:25"],[99208,187,190,99208,209,[1034,1033,973],[1035,1034,974],"F7","M3:46","M3:47"],[99209,188,191,99209,210,[1039,1038,1145],[1040,1039,1146],"F7","M6:62","M6:63"],[99210,189,192,99210,211,[1044,1043,1147],[1045,1044,1148],"F7","M6:64","M6:65"],[99211,190,193,99211,212,[1049,1048,975],[1050,1049,976],"F7","M3:48","M3:49"],[99212,191,194,99212,213,[1054,1053,837],[1055,1054,838],"F7","M2:8","M2:9"],[99213,192,195,99213,214,[1059,1058,839],[1060,1059,840],"F7","M2:10","M2:11"],[99214,193,196,99214,215,[1064,1063,1291],[1065,1064,1292],"F7","M8:18","M8:19"],[99215,194,197,99215,216,[1069,1068,1063],[1070,1069,1064],"F7","M5:46","M5:47"],[99216,195,198,99216,217,[1074,1073,841],[1075,1074,842],"F7","M2:12","M2:13"],[99217,196,199,99217,218,[1079,1078,977],[1080,1079,978],"F7","M3:50","M3:51"],[99218,197,200,99218,219,[1084,1083,979],[1085,1084,980],"F7","M3:52","M3:53"],[99219,198,201,99219,220,[1089,1088,1149],[1090,1089,1150],"F7","M6:66","M6:67"],[99220,199,202,99220,221,[1094,1093,1151],[1095,1094,1152],"F9","M6:68","M6:69"],[99221,200,203,99221,222,[1099,1098,981],[1100,1099,982],"F9","M3:54","M3:55"],[99222,201,204,99222,223,[1104,1103,1153],[1105,1104,1154],"F9","M6:70","M6:71"],[99223,202,205,99223,224,[1109,1108,983],[1110,1109,984],"F9","M3:56","M3:57"],[99224,203,206,99224,225,[1114,1113,985],[1115,1114,986],"F9","M3:58","M3:59"],[99225,204,207,99225,226,[1119,1118,1065],[1120,1119,1066],"F9","M5:48","M5:49"],[99226,205,208,99226,227,[1124,1123,987],[1125,1124,988],"F9","M3:60","M3:61"],[99227,206,209,99227,228,[1129,1128,843],[1130,1129,844],"F9","M2:14","M2:15"],[99229,208,211,99229,231,[1139,1138,901],[1140,1139,902],"F9","M4:26","M4:27"],[99230,209,212,99230,232,[1144,1143,1293],[1145,1144,1294],"F9","M8:20","M8:21"],[99231,210,213,99231,233,[1149,1148,1155],[1150,1149,1156],"F9","M6:72","M6:73"],[99232,211,214,99232,234,[1154,1153,903],[1155,1154,904],"F9","M4:28","M4:29"],[99233,212,215,99233,235,[1159,1158,1295],[1160,1159,1296],"F9","M8:22","M8:23"]];
const fourthEvidence = {"M1":["evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json","692358b52210b0bb133d305122637f1edef6aa72ab290eb0ed425ac401601acd"],"M2":["evidence/source/bonds/hero127-99287-fetter-4-5-levelup-materials-raw.v1.json","7a8524addb74ed6c93a327ccc6bb7c1383b3d53807b58e13cd5243ec321b1f5a"],"M3":["evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json","ed3e3f1ec6583baa994727e1e51c503bb228d811306eca6fe0196ea685566cc5"],"M4":["evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json","5867d33c656d108f0dd48fada23db0e75354b936739e185c5b3e755864510e71"],"M5":["evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json","17e40cfe10b5aea9ab57411ca26faa372fb45e3a401e3dab593553ffd30001a7"],"M6":["evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json","302fda652cabb1606b7540bf56b1d2b6b14d0beda0a1c4af0e1c0d287236a503"],"F7":["evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json","9d6d13075dcae8891f0d0006c6bd09c7b4991671d7a9b87c8981b34871167f60"],"M8":["evidence/source/bonds/hero99187-to-99281-selected20-fetter-4-5-levelup-materials-raw.v1.json","ebcf364b0cebdcf7f44f820606279747974d02ea1d484b71425c3cef3a9a47e3"],"F9":["evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json","90926c29bab3ed7ebebbfa7a3014de3e6ae87f2a9b510d4662420df63c5a377a"]};

const fifthRows = [[99234,213,216,99234,236,[1164,1163,1157],[1165,1164,1158],"F7","M5:74","M5:75"],[99235,214,217,99235,237,[1169,1168,989],[1170,1169,990],"F7","M2:62","M2:63"],[99236,215,218,99236,238,[1174,1173,1297],[1175,1174,1298],"F7","M6:24","M6:25"],[99237,216,219,99237,239,[1179,1178,905],[1180,1179,906],"F7","M3:30","M3:31"],[99238,217,220,99238,240,[1184,1183,907],[1185,1184,908],"F7","M3:32","M3:33"],[99239,218,221,99239,241,[1189,1188,909],[1190,1189,910],"F7","M3:34","M3:35"],[99240,219,222,99240,242,[1194,1193,1159],[1195,1194,1160],"F7","M5:76","M5:77"],[99241,220,223,99241,243,[1199,1198,845],[1200,1199,846],"F7","M1:16","M1:17"],[99242,221,224,99242,244,[1204,1203,847],[1205,1204,848],"F7","M1:18","M1:19"],[99243,222,225,99243,245,[1209,1208,1299],[1210,1209,1300],"F7","M6:26","M6:27"],[99244,223,226,99244,246,[1214,1213,1161],[1215,1214,1162],"F7","M5:78","M5:79"],[99245,224,227,99245,247,[1219,1218,991],[1220,1219,992],"F7","M2:64","M2:65"],[99246,225,228,99246,248,[1224,1223,849],[1225,1224,850],"F7","M1:20","M1:21"],[99247,226,229,99247,249,[1229,1228,1301],[1230,1229,1302],"F7","M6:28","M6:29"],[99249,228,231,99249,252,[1239,1238,1303],[1240,1239,1304],"F7","M6:30","M6:31"],[99250,229,232,99250,253,[1244,1243,993],[1245,1244,994],"F7","M2:66","M2:67"],[99251,230,233,99251,254,[1249,1248,1305],[1250,1249,1306],"F7","M6:32","M6:33"],[99252,231,234,99252,255,[1254,1253,995],[1255,1254,996],"F7","M2:68","M2:69"],[99253,232,235,99253,256,[1259,1258,997],[1260,1259,998],"F7","M2:70","M2:71"],[99254,233,236,99254,257,[1264,1263,851],[1265,1264,852],"F7","M1:22","M1:23"],[99255,234,237,99255,258,[1269,1268,853],[1270,1269,854],"F7","M1:24","M1:25"],[99256,235,238,99256,259,[1274,1273,999],[1275,1274,1000],"F7","M2:72","M2:73"],[99257,236,239,99257,260,[1279,1278,1163],[1280,1279,1164],"F7","M5:80","M5:81"],[99258,237,240,99258,261,[1284,1283,911],[1285,1284,912],"F7","M3:36","M3:37"],[99259,238,241,99259,262,[1289,1288,1067],[1290,1289,1068],"F7","M4:50","M4:51"],[99260,239,242,99260,263,[1294,1293,1069],[1295,1294,1070],"F7","M4:52","M4:53"],[99261,240,243,99261,264,[1299,1298,1165],[1300,1299,1166],"F7","M5:82","M5:83"],[99262,241,244,99262,265,[1304,1303,1071],[1305,1304,1072],"F7","M4:54","M4:55"],[99263,242,245,99263,266,[1309,1308,1001],[1310,1309,1002],"F7","M2:74","M2:75"],[99264,243,246,99264,267,[1314,1313,1003],[1315,1314,1004],"F7","M2:76","M2:77"],[99265,244,247,99265,268,[1319,1318,1073],[1320,1319,1074],"F7","M4:56","M4:57"],[99266,245,248,99266,269,[1324,1323,1005],[1325,1324,1006],"F7","M2:78","M2:79"],[99267,246,249,99267,270,[1329,1328,1007],[1330,1329,1008],"F7","M2:80","M2:81"],[99268,247,250,99268,271,[1334,1333,1009],[1335,1334,1010],"F7","M2:82","M2:83"],[99269,248,251,99269,272,[1339,1338,1011],[1340,1339,1012],"F7","M2:84","M2:85"],[99270,249,252,99270,273,[1344,1343,1013],[1345,1344,1014],"F8","M2:86","M2:87"],[99271,250,253,99271,274,[1349,1348,1015],[1350,1349,1016],"F8","M2:88","M2:89"],[99272,251,254,99272,275,[1354,1353,1307],[1355,1354,1308],"F8","M6:34","M6:35"],[99273,252,255,99273,276,[1359,1358,1075],[1360,1359,1076],"F8","M4:58","M4:59"],[99274,253,256,99274,277,[1364,1363,1167],[1365,1364,1168],"F8","M5:84","M5:85"],[99275,254,257,99275,278,[1369,1368,855],[1370,1369,856],"F8","M1:26","M1:27"],[99276,255,258,99276,279,[1374,1373,1309],[1375,1374,1310],"F8","M6:36","M6:37"],[99277,256,259,99277,280,[1379,1378,857],[1380,1379,858],"F8","M1:28","M1:29"],[99278,257,260,99278,281,[1384,1383,859],[1385,1384,860],"F8","M1:30","M1:31"],[99279,258,261,99279,282,[1389,1388,913],[1390,1389,914],"F8","M3:38","M3:39"],[99280,259,262,99280,283,[1394,1393,1169],[1395,1394,1170],"F8","M5:86","M5:87"],[99281,260,263,99281,284,[1399,1398,1311],[1400,1399,1312],"F8","M6:38","M6:39"],[99282,261,264,99282,285,[1404,1403,1077],[1405,1404,1078],"F8","M4:60","M4:61"],[99283,262,265,99283,286,[1409,1408,915],[1410,1409,916],"F8","M3:40","M3:41"],[99284,263,266,99284,287,[1414,1413,1079],[1415,1414,1080],"F8","M4:62","M4:63"]];
const fifthEvidence = {"M1":["evidence/source/bonds/hero127-99287-fetter-4-5-levelup-materials-raw.v1.json","7a8524addb74ed6c93a327ccc6bb7c1383b3d53807b58e13cd5243ec321b1f5a"],"M2":["evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json","ed3e3f1ec6583baa994727e1e51c503bb228d811306eca6fe0196ea685566cc5"],"M3":["evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json","5867d33c656d108f0dd48fada23db0e75354b936739e185c5b3e755864510e71"],"M4":["evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json","17e40cfe10b5aea9ab57411ca26faa372fb45e3a401e3dab593553ffd30001a7"],"M5":["evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json","302fda652cabb1606b7540bf56b1d2b6b14d0beda0a1c4af0e1c0d287236a503"],"M6":["evidence/source/bonds/hero99187-to-99281-selected20-fetter-4-5-levelup-materials-raw.v1.json","ebcf364b0cebdcf7f44f820606279747974d02ea1d484b71425c3cef3a9a47e3"],"F7":["evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json","90926c29bab3ed7ebebbfa7a3014de3e6ae87f2a9b510d4662420df63c5a377a"],"F8":["evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json","e53ecde6744f195519df98c89d3b2d1b9ab3d4da86944416149e75e6851a3055"]};

const finalRows = [[99285,264,267,99285,288,[1419,1418,1171],[1420,1419,1172],"F","M1:88","M1:89"],[99286,265,268,99286,289,[1424,1423,1081],[1425,1424,1082],"F","M2:64","M2:65"],[99287,266,269,99287,290,[1429,1428,861],[1430,1429,862],"F","M3:32","M3:33"]];
const finalEvidence = {"F":["evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json","e53ecde6744f195519df98c89d3b2d1b9ab3d4da86944416149e75e6851a3055"],"M1":["evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json","302fda652cabb1606b7540bf56b1d2b6b14d0beda0a1c4af0e1c0d287236a503"],"M2":["evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json","17e40cfe10b5aea9ab57411ca26faa372fb45e3a401e3dab593553ffd30001a7"],"M3":["evidence/source/bonds/hero127-99287-fetter-4-5-levelup-materials-raw.v1.json","7a8524addb74ed6c93a327ccc6bb7c1383b3d53807b58e13cd5243ec321b1f5a"]};

// Frozen reverse references for shared Fetter IDs (source IDs, not slot numbers).
// Hero, registry row, FK row, primary ID/row, peer ID/row, full slots,
// prior evidence, first prior claim/owner, prior rows, and slot 3/4 [ID, physical row, owner].
const sharedSources = [
  [1, 0, 1, 1, 0, 1012, 1, [1, 2, 3, 4, 5], "A", 0, 23, [0, 1, 2], [4, 3, 1313], [5, 4, 1314]],
  [28, 26, 27, 28, 27, 50, 50, [131, 132, 133, 134, 135], "B", 21, 74, [130, 131, 132], [134, 133, 1315], [135, 134, 1316]],
  [37, 35, 36, 37, 36, 2004, 37, [176, 177, 178, 179, 180], "B", 48, 101, [175, 176, 177], [179, 178, 1317], [180, 179, 1318]],
  [84, 79, 82, 84, 84, 2084, 110, [411, 412, 413, 414, 415], "C", 90, 233, [410, 411, 412], [414, 413, 1319], [415, 414, 1320]],
  [89, 84, 87, 89, 89, 90, 90, [436, 437, 438, 439, 440], "C", 105, 248, [435, 436, 437], [439, 438, 1321], [440, 439, 1322]],
  [99228, 207, 210, 99228, 229, 812, 230, [1131, 1132, 1133, 1134, 1135], "D", 24, 617, [1130, 1131, 1132], [1134, 1133, 1323], [1135, 1134, 1324]],
  [99248, 227, 230, 99248, 250, 2005, 251, [1231, 1232, 1233, 1234, 1235], "D", 84, 677, [1230, 1231, 1232], [1234, 1233, 1325], [1235, 1234, 1326]],
];
const sharedRows = sharedSources.map((row, i) =>
  [...row.slice(0, 5), ...row.slice(-2), 'S', 'S:' + (2*i), 'S:' + (2*i+1)]);
const sharedEvidence = {S: ["evidence/source/bonds/hero1-to-99248-shared7-fetter-4-5-levelup-materials-raw.v1.json", "3185d50d3a7a4ebfa728668b383444d036e87d0996321e67915cb07609340914"]};
const priorEvidence = {A: approvedEvidence.F1, B: approvedEvidence.F2, C: approvedEvidence.F3, D: fourthEvidence.F9};

async function checkSharedGoldSources(materials) {
  const bytes = await readFile(sharedEvidence.S[0]);
  const shared = JSON.parse(bytes);
  const sources = {};
  for (const [key, [path]] of Object.entries(priorEvidence)) {
    const raw = await readFile(path);
    sources[key] = {raw, records: JSON.parse(raw).records};
  }
  const infoPath = 'data/configdata/ConfigDataHeroInformationInfo.json#/';
  check(shared.sharedSources.length === sharedSources.length, 'LevelUpGold shared source population mismatch');
  for (const [i, [id, , hr, info, ir, peerId, peerRow, slots, key, first, owner, priorRows]] of sharedSources.entries()) {
    const label = 'Hero ' + id + ' LevelUpGold shared ';
    const source = shared.sharedSources[i];
    exact(source.heroId, id, label + 'source order mismatch');
    exact(shared.heroInfo[i], {ID:id, recordIndex:hr, HeroInformation_ID:info,
      foreignKeySourceLocator:'data/configdata/ConfigDataHeroInfo.json#/' + hr + '/HeroInformation_ID'}, label + 'FK mismatch');
    exact(shared.heroInformation[i], {ID:info, recordIndex:ir, sourceRecordLocator:infoPath + ir,
      HeroFetters_ID:slots}, label + 'primary attribution mismatch');
    const peer = source.peer;
    exact([peer.ID, peer.recordIndex], [peerId, peerRow], label + 'peer attribution mismatch');
    exact(peer.sourceRecordLocator, infoPath + peerRow, label + 'peer source authority mismatch');
    exact(peer.HeroFetters_ID, slots, label + 'peer slot attribution mismatch');
    const links = [0,1,2].map(slot => priorEvidence[key][0] + '#/records/' + (first + slot));
    exact(source.priorProvenance, links, label + 'prior provenance mismatch');
    for (const slot of [0,1,2]) {
      const endpoint = slots[slot];
      const locator = 'data/configdata/ConfigDataHeroFetterInfo.json#/' + priorRows[slot];
      const claim = sources[key].records[first + slot], row = materials[owner + slot];
      exact([claim.heroId, claim.heroFetterSlot, claim.endpointId, claim.sourceRecordLocator],
        [id, slot, endpoint, locator], label + 'prior claim mismatch');
      exact([row.heroId, row.endpointId, row.sourceRecordLocator, row.provenance],
        [id, endpoint, locator, links[slot]], label + 'prior owner mismatch');
    }
  }
  for (const [key, [, digest]] of Object.entries(priorEvidence)) {
    check(hashBytes(sources[key].raw) === digest, key + ' prior shared evidence bytes mismatch');
  }
  check(hashBytes(bytes) === sharedEvidence.S[1], 'Shared material evidence bytes mismatch');
}

async function validateNext50(rows, registry, projected, materials, batchRows, evidencePins, evidenceFile, tupleDigest, evidenceDigest) {
  const source = {}, evidenceBytes = {};
  for (const [key, [path, digest]] of Object.entries(evidencePins)) {
    const bytes = await readFile(path);
    evidenceBytes[key] = bytes;
    source[key] = JSON.parse(bytes);
  }
  const proofBytes = await readFile(evidenceFile);
  const {records: claims, ...header} = JSON.parse(proofBytes);
  const {records: ignored, ...oldHeader} = JSON.parse(await readFile(goldFile));
  exact(header, oldHeader, 'Next LevelUpGold source pins mismatch');
  check(rows.length === batchRows.length * 2 && claims.length === batchRows.length * 2, 'Next LevelUpGold population mismatch');
  const tuples = [];
  for (const [i,[heroId, regIndex, hr, infoId, ir, a, b, fk, ma, mb]] of batchRows.entries()) {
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
        [heroId,namespace,endpointId,'LevelUpMaterials',sourceRecordLocator,evidencePins[which][0]+'#/records/'+index],name+' material attribution mismatch');
      exact([claim.heroId,claim.endpointNamespace,claim.endpointId,claim.sourceField,claim.sourceRecordLocator,claim.heroFetterSlot],
        [heroId,namespace,endpointId,'LevelUpMaterials',sourceRecordLocator,heroFetterSlot],name+' material claim mismatch');
      const row=rows[k];
      check(row.endpointNamespace===namespace,name+' owner namespace mismatch');
      check(row.sourceRecordLocator===sourceRecordLocator,name+' owner locator mismatch');
      check(row.provenance===evidenceFile+'#/records/'+k,name+' owner provenance mismatch');
      const values=row.LevelUpGold;
      check(Array.isArray(values)&&values.length===9,name+' array length mismatch');
      check(values.every(x=>Number.isSafeInteger(x)&&x>=0),name+' invalid raw value');
      const identity={heroId,heroInformationId:infoId,heroFetterSlot,endpointId,endpointNamespace:namespace,sourceRecordLocator,sourceField:field};
      exact(row,{...identity,provenance:row.provenance,LevelUpGold:values},name+' owner keys or attribution mismatch');
      exact(claims[k],{...identity,values:values.map((rawGold,index)=>({sourceArrayIndex:index,targetLevel:index+2,sourceLocator:sourceRecordLocator+'/LevelUpGold/'+index,rawGold}))},name+' source claim mismatch');
      values.forEach((value,index)=>tuples.push([heroId,infoId,endpointId,physical,heroFetterSlot,index,value]));
    }
  }
  for (const [key, [, digest]] of Object.entries(evidencePins)) check(hashBytes(evidenceBytes[key]) === digest, key + ' evidence bytes mismatch');
  check(sha(tuples)===tupleDigest,'Next LevelUpGold frozen tuple digest mismatch');
  check(hashBytes(proofBytes)===evidenceDigest,'Next LevelUpGold evidence bytes mismatch');
}

const hero4GoldFile = bonds + 'hero4-fetter-1-3-levelup-gold-raw.v1.json';
// Fetter ID, physical row and ordered values from the frozen HeroFetter source.
// These slots belong only to Hero 4 in the complete 291-row HeroInformation scan.
const hero4Slots = [
  [11, 10, [1500,2300,3500,5300,8000,12000,18000,27000,41000]],
  [12, 11, [5000,7500,11000,17000,26000,39000,59000,89000,130000]],
  [13, 12, [9000,14000,21000,32000,48000,72000,110000,170000,260000]],
];
function checkHero4Order(rows) {
  check(Array.isArray(rows) && rows.length === hero4Slots.length &&
    hero4Slots.every(([id], slot) => rows[slot]?.endpointId === id),
    'Hero 4 Fetter 1–3 LevelUpGold endpoint set or order mismatch');
}

async function validateHero4Gold(rows, fk, materials, sourceHeader) {
  const bytes = await readFile(hero4GoldFile);
  const {records: claims, ...header} = JSON.parse(bytes);
  checkHero4Order(claims);
  exact(header, sourceHeader, 'Hero 4 LevelUpGold source pins mismatch');
  exact(fk.heroInformation[1].HeroFetters_ID, [11,12,13,14,15], 'Hero 4 LevelUpGold Fetter slots mismatch');

  // Resolve all identities before comparing amounts, including equal-value source rows.
  for (const [slot, [id, physical]] of hero4Slots.entries()) {
    const row = rows[slot], claim = claims[slot], mat = materials[11 + slot];
    const label = 'Hero 4 Fetter ' + id + ' LevelUpGold ';
    const locator = 'data/configdata/ConfigDataHeroFetterInfo.json#/' + physical;
    check(claim.sourceRecordLocator === locator && row.sourceRecordLocator === locator,
      label + 'frozen physical row mismatch');
    check(claim.heroFetterSlot === slot && row.heroFetterSlot === slot, label + 'slot attribution mismatch');
    check(row.provenance === hero4GoldFile + '#/records/' + slot, label + 'evidence owner attribution mismatch');
    exact([mat.heroId, mat.endpointNamespace, mat.endpointId, mat.sourceField, mat.sourceRecordLocator, mat.provenance],
      [4, namespace, id, 'LevelUpMaterials', locator, fkFile + '#/records/' + (3 + slot)], label + 'material attribution mismatch');
    const identity = {heroId:4, heroInformationId:4, heroFetterSlot:slot, endpointId:id,
      endpointNamespace:namespace, sourceRecordLocator:locator, sourceField:field};
    exact(row, {...identity, provenance:row.provenance, LevelUpGold:row.LevelUpGold}, label + 'owner attribution mismatch');
    exact(claim, {...identity, values:claim.values}, label + 'claim attribution mismatch');
  }
  const tuples = [];
  for (const [slot, [id, physical, expected]] of hero4Slots.entries()) {
    const label = 'Hero 4 Fetter ' + id + ' LevelUpGold ';
    const row = rows[slot];
    exact(row.LevelUpGold, expected, label + 'ordered source values mismatch');
    exact(claims[slot].values, row.LevelUpGold.map((rawGold, index) => ({
      sourceArrayIndex:index, targetLevel:index + 2,
      sourceLocator:row.sourceRecordLocator + '/LevelUpGold/' + index, rawGold,
    })), label + 'source claim mismatch');
    row.LevelUpGold.forEach((value, index) => tuples.push([4,4,id,physical,slot,index,value]));
  }
  check(Buffer.byteLength(JSON.stringify(tuples)) === 591 &&
    sha(tuples) === 'afdd452fe9b0d01976415b7358928a13e8133091e3f1fab39c3adea238c2bc39',
    'Hero 4 LevelUpGold frozen tuple digest mismatch');
  check(hashBytes(bytes) === 'df34ef6c9f13d36dbc97f4f869ddab7a8d1230b9d8ed20de7cbfe130869479bf',
    'Hero 4 LevelUpGold evidence bytes mismatch');
}

const fourGoldFile = bonds + 'hero3-5-7-9-fetter-1-3-levelup-gold-raw.v1.json';
// Hero, HeroInfo/HeroInformation physical row, FK evidence index, first material
// claim and owner indices, then the approved [Fetter ID, physical row] per slot.
const fourGoldSlots = [
  [3, 2, 0,  0,  8, [[6,5],[7,6],[8,7]]],
  [5, 4, 2,  6, 14, [[16,15],[17,16],[18,17]]],
  [7, 6, 3,  9, 17, [[26,25],[27,26],[28,27]]],
  [9, 8, 4, 12, 20, [[36,35],[37,36],[38,37]]],
].flatMap(([heroId, hr, fkIndex, firstClaim, firstOwner, slots]) =>
  slots.map(([endpointId, physical], slot) => ({heroId, hr, fkIndex, endpointId, physical, slot,
    materialClaim:firstClaim + slot, materialOwner:firstOwner + slot})));

async function checkFourGoldSources(rows, fk, materials, registry, projected) {
  exact(rows.map(row => [row?.heroId, row?.heroInformationId, row?.endpointId, row?.heroFetterSlot]),
    fourGoldSlots.map(({heroId, endpointId, slot}) => [heroId, heroId, endpointId, slot]),
    'Heroes 3/5/7/9 Fetter 1–3 LevelUpGold endpoint set or order mismatch');
  const bytes = await readFile(fourGoldFile);
  const {records:claims, ...header} = JSON.parse(bytes);
  check(Array.isArray(claims) && claims.length === fourGoldSlots.length, 'Four-hero LevelUpGold claim population mismatch');
  const {['ConfigDataItemInfo.json']: unused, ...sourceFiles} = fk.sourceFiles;
  exact(header, {schemaVersion:1, repository:fk.repository, commit:fk.commit, sourceDirectory:fk.sourceDirectory, sourceFiles},
    'Four-hero LevelUpGold source pins mismatch');
  for (const [i, spec] of fourGoldSlots.entries()) {
    const {heroId, hr, fkIndex, endpointId, physical, slot, materialClaim, materialOwner} = spec;
    const label = 'Hero ' + heroId + ' Fetter ' + endpointId + ' LevelUpGold ';
    const locator = 'data/configdata/ConfigDataHeroFetterInfo.json#/' + physical;
    const row = rows[i], claim = claims[i];
    if (slot === 0) {
      exact(registry.records.filter(x => x.heroId === heroId), [{heroId, provenance:projection+'#ID='+heroId}],
        label + 'registration mismatch');
      exact(projected.records[hr], {ID:heroId, Useable:true}, label + 'HeroInfo projection mismatch');
      exact(fk.heroInfo[fkIndex], {ID:heroId, recordIndex:hr, HeroInformation_ID:heroId,
        foreignKeySourceLocator:'data/configdata/ConfigDataHeroInfo.json#/'+hr+'/HeroInformation_ID'}, label + 'FK mismatch');
    }
    const info = fk.heroInformation[fkIndex];
    exact([info.ID, info.recordIndex, info.sourceRecordLocator, info.HeroFetters_ID[slot]],
      [heroId, hr, 'data/configdata/ConfigDataHeroInformationInfo.json#/'+hr, endpointId], label + 'Fetter FK mismatch');
    check(claim.sourceRecordLocator === locator && row.sourceRecordLocator === locator, label + 'frozen physical row mismatch');
    check(claim.heroFetterSlot === slot, label + 'slot attribution mismatch');
    check(row.provenance === fourGoldFile + '#/records/' + i, label + 'evidence owner attribution mismatch');
    const mat = materials[materialOwner], source = fk.records[materialClaim];
    const expected = [heroId, namespace, endpointId, 'LevelUpMaterials', locator];
    for (const m of [mat, source]) {
      exact([m.heroId,m.endpointNamespace,m.endpointId,m.sourceField,m.sourceRecordLocator], expected,
        label + 'material attribution mismatch');
    }
    check(mat.provenance === fkFile + '#/records/' + materialClaim && source.heroFetterSlot === slot,
      label + 'material claim mismatch');
    const identity = {heroId, heroInformationId:heroId, heroFetterSlot:slot, endpointId,
      endpointNamespace:namespace, sourceRecordLocator:locator, sourceField:field};
    exact(row, {...identity, provenance:row.provenance, LevelUpGold:row.LevelUpGold}, label + 'owner attribution mismatch');
    exact(claim, {...identity, values:claim.values}, label + 'claim attribution mismatch');
  }
  return {bytes, claims};
}

function checkFourGoldValues(rows, {bytes, claims}) {
  const tuples = [];
  for (const [i, {heroId, endpointId, physical, slot}] of fourGoldSlots.entries()) {
    const label = 'Hero ' + heroId + ' Fetter ' + endpointId + ' LevelUpGold ';
    const row = rows[i];
    // Only the amount vectors coincide with Hero 4. Each source identity is fixed independently above.
    exact(row.LevelUpGold, hero4Slots[slot][2], label + 'ordered source values mismatch');
    exact(claims[i].values, row.LevelUpGold.map((rawGold, index) => ({
      sourceArrayIndex:index, targetLevel:index+2, sourceLocator:row.sourceRecordLocator+'/LevelUpGold/'+index, rawGold,
    })), label + 'source claim mismatch');
    row.LevelUpGold.forEach((value, index) => tuples.push([heroId,heroId,endpointId,physical,slot,index,value]));
  }
  check(Buffer.byteLength(JSON.stringify(tuples)) === 2307 &&
    sha(tuples) === '193708eb077ba362f829309f77517ba96745fc1482edababf0fe9df28b00b6a9',
    'Four-hero LevelUpGold frozen tuple digest mismatch');
  check(hashBytes(bytes) === '94d571a2a901037f2d78a872e353602e34aef8a7a9b7814bb39a96e97a5072e3',
    'Four-hero LevelUpGold evidence bytes mismatch');
}


const fiftyGoldFile = bonds + 'hero6-to-63-selected50-fetter-1-3-levelup-gold-raw.v1.json';
const fiftyTable = [[6,6,21,20,0,5,5,2,"evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json",0,{"ID":6,"recordIndex":5,"HeroInformation_ID":6,"excerptLocator":"evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/1"}],[6,6,22,21,1,5,5,3,"evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json",1,{"ID":6,"recordIndex":5,"HeroInformation_ID":6,"excerptLocator":"evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/1"}],[6,6,23,22,2,5,5,4,"evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json",2,{"ID":6,"recordIndex":5,"HeroInformation_ID":6,"excerptLocator":"evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/1"}],[8,8,31,30,0,7,7,5,"evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json",3,{"ID":8,"recordIndex":7,"HeroInformation_ID":8,"excerptLocator":"evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/2"}],[8,8,32,31,1,7,7,6,"evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json",4,{"ID":8,"recordIndex":7,"HeroInformation_ID":8,"excerptLocator":"evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/2"}],[8,8,33,32,2,7,7,7,"evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json",5,{"ID":8,"recordIndex":7,"HeroInformation_ID":8,"excerptLocator":"evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/2"}],[10,10,41,40,0,9,9,26,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",3,{"ID":10,"recordIndex":9,"HeroInformation_ID":10,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/9/HeroInformation_ID"}],[10,10,42,41,1,9,9,27,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",4,{"ID":10,"recordIndex":9,"HeroInformation_ID":10,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/9/HeroInformation_ID"}],[10,10,43,42,2,9,9,28,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",5,{"ID":10,"recordIndex":9,"HeroInformation_ID":10,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/9/HeroInformation_ID"}],[11,11,46,45,0,10,10,29,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",6,{"ID":11,"recordIndex":10,"HeroInformation_ID":11,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/10/HeroInformation_ID"}],[11,11,47,46,1,10,10,30,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",7,{"ID":11,"recordIndex":10,"HeroInformation_ID":11,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/10/HeroInformation_ID"}],[11,11,48,47,2,10,10,31,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",8,{"ID":11,"recordIndex":10,"HeroInformation_ID":11,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/10/HeroInformation_ID"}],[12,12,51,50,0,11,11,32,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",9,{"ID":12,"recordIndex":11,"HeroInformation_ID":12,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/11/HeroInformation_ID"}],[12,12,52,51,1,11,11,33,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",10,{"ID":12,"recordIndex":11,"HeroInformation_ID":12,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/11/HeroInformation_ID"}],[12,12,53,52,2,11,11,34,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",11,{"ID":12,"recordIndex":11,"HeroInformation_ID":12,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/11/HeroInformation_ID"}],[13,13,56,55,0,12,12,35,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",12,{"ID":13,"recordIndex":12,"HeroInformation_ID":13,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/12/HeroInformation_ID"}],[13,13,57,56,1,12,12,36,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",13,{"ID":13,"recordIndex":12,"HeroInformation_ID":13,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/12/HeroInformation_ID"}],[13,13,58,57,2,12,12,37,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",14,{"ID":13,"recordIndex":12,"HeroInformation_ID":13,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/12/HeroInformation_ID"}],[14,14,61,60,0,13,13,38,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",15,{"ID":14,"recordIndex":13,"HeroInformation_ID":14,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/13/HeroInformation_ID"}],[14,14,62,61,1,13,13,39,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",16,{"ID":14,"recordIndex":13,"HeroInformation_ID":14,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/13/HeroInformation_ID"}],[14,14,63,62,2,13,13,40,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",17,{"ID":14,"recordIndex":13,"HeroInformation_ID":14,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/13/HeroInformation_ID"}],[17,17,76,75,0,16,16,41,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",18,{"ID":17,"recordIndex":16,"HeroInformation_ID":17,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/16/HeroInformation_ID"}],[17,17,77,76,1,16,16,42,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",19,{"ID":17,"recordIndex":16,"HeroInformation_ID":17,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/16/HeroInformation_ID"}],[17,17,78,77,2,16,16,43,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",20,{"ID":17,"recordIndex":16,"HeroInformation_ID":17,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/16/HeroInformation_ID"}],[18,18,81,80,0,17,17,44,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",21,{"ID":18,"recordIndex":17,"HeroInformation_ID":18,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/17/HeroInformation_ID"}],[18,18,82,81,1,17,17,45,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",22,{"ID":18,"recordIndex":17,"HeroInformation_ID":18,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/17/HeroInformation_ID"}],[18,18,83,82,2,17,17,46,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",23,{"ID":18,"recordIndex":17,"HeroInformation_ID":18,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/17/HeroInformation_ID"}],[19,19,86,85,0,18,18,47,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",24,{"ID":19,"recordIndex":18,"HeroInformation_ID":19,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/18/HeroInformation_ID"}],[19,19,87,86,1,18,18,48,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",25,{"ID":19,"recordIndex":18,"HeroInformation_ID":19,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/18/HeroInformation_ID"}],[19,19,88,87,2,18,18,49,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",26,{"ID":19,"recordIndex":18,"HeroInformation_ID":19,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/18/HeroInformation_ID"}],[20,20,91,90,0,19,19,50,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",27,{"ID":20,"recordIndex":19,"HeroInformation_ID":20,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/19/HeroInformation_ID"}],[20,20,92,91,1,19,19,51,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",28,{"ID":20,"recordIndex":19,"HeroInformation_ID":20,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/19/HeroInformation_ID"}],[20,20,93,92,2,19,19,52,"evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json",29,{"ID":20,"recordIndex":19,"HeroInformation_ID":20,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/19/HeroInformation_ID"}],[21,21,96,95,0,20,20,53,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",0,{"ID":21,"recordIndex":20,"HeroInformation_ID":21,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/20/HeroInformation_ID"}],[21,21,97,96,1,20,20,54,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",1,{"ID":21,"recordIndex":20,"HeroInformation_ID":21,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/20/HeroInformation_ID"}],[21,21,98,97,2,20,20,55,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",2,{"ID":21,"recordIndex":20,"HeroInformation_ID":21,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/20/HeroInformation_ID"}],[22,22,101,100,0,21,21,56,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",3,{"ID":22,"recordIndex":21,"HeroInformation_ID":22,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/21/HeroInformation_ID"}],[22,22,102,101,1,21,21,57,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",4,{"ID":22,"recordIndex":21,"HeroInformation_ID":22,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/21/HeroInformation_ID"}],[22,22,103,102,2,21,21,58,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",5,{"ID":22,"recordIndex":21,"HeroInformation_ID":22,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/21/HeroInformation_ID"}],[23,23,106,105,0,22,22,59,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",6,{"ID":23,"recordIndex":22,"HeroInformation_ID":23,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/22/HeroInformation_ID"}],[23,23,107,106,1,22,22,60,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",7,{"ID":23,"recordIndex":22,"HeroInformation_ID":23,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/22/HeroInformation_ID"}],[23,23,108,107,2,22,22,61,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",8,{"ID":23,"recordIndex":22,"HeroInformation_ID":23,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/22/HeroInformation_ID"}],[24,24,111,110,0,23,23,62,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",9,{"ID":24,"recordIndex":23,"HeroInformation_ID":24,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/23/HeroInformation_ID"}],[24,24,112,111,1,23,23,63,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",10,{"ID":24,"recordIndex":23,"HeroInformation_ID":24,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/23/HeroInformation_ID"}],[24,24,113,112,2,23,23,64,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",11,{"ID":24,"recordIndex":23,"HeroInformation_ID":24,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/23/HeroInformation_ID"}],[25,25,116,115,0,24,24,65,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",12,{"ID":25,"recordIndex":24,"HeroInformation_ID":25,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/24/HeroInformation_ID"}],[25,25,117,116,1,24,24,66,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",13,{"ID":25,"recordIndex":24,"HeroInformation_ID":25,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/24/HeroInformation_ID"}],[25,25,118,117,2,24,24,67,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",14,{"ID":25,"recordIndex":24,"HeroInformation_ID":25,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/24/HeroInformation_ID"}],[26,26,121,120,0,25,25,68,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",15,{"ID":26,"recordIndex":25,"HeroInformation_ID":26,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/25/HeroInformation_ID"}],[26,26,122,121,1,25,25,69,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",16,{"ID":26,"recordIndex":25,"HeroInformation_ID":26,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/25/HeroInformation_ID"}],[26,26,123,122,2,25,25,70,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",17,{"ID":26,"recordIndex":25,"HeroInformation_ID":26,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/25/HeroInformation_ID"}],[27,27,126,125,0,26,26,71,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",18,{"ID":27,"recordIndex":26,"HeroInformation_ID":27,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/26/HeroInformation_ID"}],[27,27,127,126,1,26,26,72,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",19,{"ID":27,"recordIndex":26,"HeroInformation_ID":27,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/26/HeroInformation_ID"}],[27,27,128,127,2,26,26,73,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",20,{"ID":27,"recordIndex":26,"HeroInformation_ID":27,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/26/HeroInformation_ID"}],[29,29,136,135,0,28,28,77,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",24,{"ID":29,"recordIndex":28,"HeroInformation_ID":29,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/28/HeroInformation_ID"}],[29,29,137,136,1,28,28,78,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",25,{"ID":29,"recordIndex":28,"HeroInformation_ID":29,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/28/HeroInformation_ID"}],[29,29,138,137,2,28,28,79,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",26,{"ID":29,"recordIndex":28,"HeroInformation_ID":29,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/28/HeroInformation_ID"}],[30,30,141,140,0,29,29,80,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",27,{"ID":30,"recordIndex":29,"HeroInformation_ID":30,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/29/HeroInformation_ID"}],[30,30,142,141,1,29,29,81,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",28,{"ID":30,"recordIndex":29,"HeroInformation_ID":30,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/29/HeroInformation_ID"}],[30,30,143,142,2,29,29,82,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",29,{"ID":30,"recordIndex":29,"HeroInformation_ID":30,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/29/HeroInformation_ID"}],[31,31,146,145,0,30,30,83,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",30,{"ID":31,"recordIndex":30,"HeroInformation_ID":31,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/30/HeroInformation_ID"}],[31,31,147,146,1,30,30,84,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",31,{"ID":31,"recordIndex":30,"HeroInformation_ID":31,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/30/HeroInformation_ID"}],[31,31,148,147,2,30,30,85,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",32,{"ID":31,"recordIndex":30,"HeroInformation_ID":31,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/30/HeroInformation_ID"}],[32,32,151,150,0,31,31,86,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",33,{"ID":32,"recordIndex":31,"HeroInformation_ID":32,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/31/HeroInformation_ID"}],[32,32,152,151,1,31,31,87,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",34,{"ID":32,"recordIndex":31,"HeroInformation_ID":32,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/31/HeroInformation_ID"}],[32,32,153,152,2,31,31,88,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",35,{"ID":32,"recordIndex":31,"HeroInformation_ID":32,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/31/HeroInformation_ID"}],[33,33,156,155,0,32,32,89,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",36,{"ID":33,"recordIndex":32,"HeroInformation_ID":33,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/32/HeroInformation_ID"}],[33,33,157,156,1,32,32,90,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",37,{"ID":33,"recordIndex":32,"HeroInformation_ID":33,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/32/HeroInformation_ID"}],[33,33,158,157,2,32,32,91,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",38,{"ID":33,"recordIndex":32,"HeroInformation_ID":33,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/32/HeroInformation_ID"}],[34,34,161,160,0,33,33,92,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",39,{"ID":34,"recordIndex":33,"HeroInformation_ID":34,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/33/HeroInformation_ID"}],[34,34,162,161,1,33,33,93,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",40,{"ID":34,"recordIndex":33,"HeroInformation_ID":34,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/33/HeroInformation_ID"}],[34,34,163,162,2,33,33,94,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",41,{"ID":34,"recordIndex":33,"HeroInformation_ID":34,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/33/HeroInformation_ID"}],[35,35,166,165,0,34,34,95,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",42,{"ID":35,"recordIndex":34,"HeroInformation_ID":35,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/34/HeroInformation_ID"}],[35,35,167,166,1,34,34,96,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",43,{"ID":35,"recordIndex":34,"HeroInformation_ID":35,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/34/HeroInformation_ID"}],[35,35,168,167,2,34,34,97,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",44,{"ID":35,"recordIndex":34,"HeroInformation_ID":35,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/34/HeroInformation_ID"}],[36,36,171,170,0,35,35,98,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",45,{"ID":36,"recordIndex":35,"HeroInformation_ID":36,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/35/HeroInformation_ID"}],[36,36,172,171,1,35,35,99,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",46,{"ID":36,"recordIndex":35,"HeroInformation_ID":36,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/35/HeroInformation_ID"}],[36,36,173,172,2,35,35,100,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",47,{"ID":36,"recordIndex":35,"HeroInformation_ID":36,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/35/HeroInformation_ID"}],[38,38,181,180,0,37,38,104,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",51,{"ID":38,"recordIndex":37,"HeroInformation_ID":38,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/37/HeroInformation_ID"}],[38,38,182,181,1,37,38,105,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",52,{"ID":38,"recordIndex":37,"HeroInformation_ID":38,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/37/HeroInformation_ID"}],[38,38,183,182,2,37,38,106,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",53,{"ID":38,"recordIndex":37,"HeroInformation_ID":38,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/37/HeroInformation_ID"}],[39,39,186,185,0,38,39,107,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",54,{"ID":39,"recordIndex":38,"HeroInformation_ID":39,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/38/HeroInformation_ID"}],[39,39,187,186,1,38,39,108,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",55,{"ID":39,"recordIndex":38,"HeroInformation_ID":39,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/38/HeroInformation_ID"}],[39,39,188,187,2,38,39,109,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",56,{"ID":39,"recordIndex":38,"HeroInformation_ID":39,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/38/HeroInformation_ID"}],[40,40,191,190,0,39,40,110,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",57,{"ID":40,"recordIndex":39,"HeroInformation_ID":40,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/39/HeroInformation_ID"}],[40,40,192,191,1,39,40,111,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",58,{"ID":40,"recordIndex":39,"HeroInformation_ID":40,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/39/HeroInformation_ID"}],[40,40,193,192,2,39,40,112,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",59,{"ID":40,"recordIndex":39,"HeroInformation_ID":40,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/39/HeroInformation_ID"}],[41,41,196,195,0,40,41,113,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",60,{"ID":41,"recordIndex":40,"HeroInformation_ID":41,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/40/HeroInformation_ID"}],[41,41,197,196,1,40,41,114,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",61,{"ID":41,"recordIndex":40,"HeroInformation_ID":41,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/40/HeroInformation_ID"}],[41,41,198,197,2,40,41,115,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",62,{"ID":41,"recordIndex":40,"HeroInformation_ID":41,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/40/HeroInformation_ID"}],[42,42,201,200,0,41,42,116,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",63,{"ID":42,"recordIndex":41,"HeroInformation_ID":42,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/41/HeroInformation_ID"}],[42,42,202,201,1,41,42,117,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",64,{"ID":42,"recordIndex":41,"HeroInformation_ID":42,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/41/HeroInformation_ID"}],[42,42,203,202,2,41,42,118,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",65,{"ID":42,"recordIndex":41,"HeroInformation_ID":42,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/41/HeroInformation_ID"}],[43,43,206,205,0,42,43,119,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",66,{"ID":43,"recordIndex":42,"HeroInformation_ID":43,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/42/HeroInformation_ID"}],[43,43,207,206,1,42,43,120,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",67,{"ID":43,"recordIndex":42,"HeroInformation_ID":43,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/42/HeroInformation_ID"}],[43,43,208,207,2,42,43,121,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",68,{"ID":43,"recordIndex":42,"HeroInformation_ID":43,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/42/HeroInformation_ID"}],[44,44,211,210,0,43,44,122,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",69,{"ID":44,"recordIndex":43,"HeroInformation_ID":44,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/43/HeroInformation_ID"}],[44,44,212,211,1,43,44,123,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",70,{"ID":44,"recordIndex":43,"HeroInformation_ID":44,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/43/HeroInformation_ID"}],[44,44,213,212,2,43,44,124,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",71,{"ID":44,"recordIndex":43,"HeroInformation_ID":44,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/43/HeroInformation_ID"}],[45,45,216,215,0,44,45,125,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",72,{"ID":45,"recordIndex":44,"HeroInformation_ID":45,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/44/HeroInformation_ID"}],[45,45,217,216,1,44,45,126,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",73,{"ID":45,"recordIndex":44,"HeroInformation_ID":45,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/44/HeroInformation_ID"}],[45,45,218,217,2,44,45,127,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",74,{"ID":45,"recordIndex":44,"HeroInformation_ID":45,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/44/HeroInformation_ID"}],[47,47,226,225,0,46,47,128,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",75,{"ID":47,"recordIndex":46,"HeroInformation_ID":47,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/46/HeroInformation_ID"}],[47,47,227,226,1,46,47,129,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",76,{"ID":47,"recordIndex":46,"HeroInformation_ID":47,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/46/HeroInformation_ID"}],[47,47,228,227,2,46,47,130,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",77,{"ID":47,"recordIndex":46,"HeroInformation_ID":47,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/46/HeroInformation_ID"}],[48,48,231,230,0,47,48,131,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",78,{"ID":48,"recordIndex":47,"HeroInformation_ID":48,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/47/HeroInformation_ID"}],[48,48,232,231,1,47,48,132,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",79,{"ID":48,"recordIndex":47,"HeroInformation_ID":48,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/47/HeroInformation_ID"}],[48,48,233,232,2,47,48,133,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",80,{"ID":48,"recordIndex":47,"HeroInformation_ID":48,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/47/HeroInformation_ID"}],[49,49,236,235,0,48,49,134,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",81,{"ID":49,"recordIndex":48,"HeroInformation_ID":49,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/48/HeroInformation_ID"}],[49,49,237,236,1,48,49,135,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",82,{"ID":49,"recordIndex":48,"HeroInformation_ID":49,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/48/HeroInformation_ID"}],[49,49,238,237,2,48,49,136,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",83,{"ID":49,"recordIndex":48,"HeroInformation_ID":49,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/48/HeroInformation_ID"}],[51,51,246,245,0,50,51,137,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",84,{"ID":51,"recordIndex":50,"HeroInformation_ID":51,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/50/HeroInformation_ID"}],[51,51,247,246,1,50,51,138,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",85,{"ID":51,"recordIndex":50,"HeroInformation_ID":51,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/50/HeroInformation_ID"}],[51,51,248,247,2,50,51,139,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",86,{"ID":51,"recordIndex":50,"HeroInformation_ID":51,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/50/HeroInformation_ID"}],[52,52,251,250,0,51,52,140,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",87,{"ID":52,"recordIndex":51,"HeroInformation_ID":52,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/51/HeroInformation_ID"}],[52,52,252,251,1,51,52,141,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",88,{"ID":52,"recordIndex":51,"HeroInformation_ID":52,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/51/HeroInformation_ID"}],[52,52,253,252,2,51,52,142,"evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json",89,{"ID":52,"recordIndex":51,"HeroInformation_ID":52,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/51/HeroInformation_ID"}],[53,53,256,255,0,52,53,143,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",0,{"ID":53,"recordIndex":52,"HeroInformation_ID":53,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/52/HeroInformation_ID"}],[53,53,257,256,1,52,53,144,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",1,{"ID":53,"recordIndex":52,"HeroInformation_ID":53,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/52/HeroInformation_ID"}],[53,53,258,257,2,52,53,145,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",2,{"ID":53,"recordIndex":52,"HeroInformation_ID":53,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/52/HeroInformation_ID"}],[54,54,261,260,0,53,54,146,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",3,{"ID":54,"recordIndex":53,"HeroInformation_ID":54,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/53/HeroInformation_ID"}],[54,54,262,261,1,53,54,147,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",4,{"ID":54,"recordIndex":53,"HeroInformation_ID":54,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/53/HeroInformation_ID"}],[54,54,263,262,2,53,54,148,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",5,{"ID":54,"recordIndex":53,"HeroInformation_ID":54,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/53/HeroInformation_ID"}],[55,55,266,265,0,54,55,149,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",6,{"ID":55,"recordIndex":54,"HeroInformation_ID":55,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/54/HeroInformation_ID"}],[55,55,267,266,1,54,55,150,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",7,{"ID":55,"recordIndex":54,"HeroInformation_ID":55,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/54/HeroInformation_ID"}],[55,55,268,267,2,54,55,151,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",8,{"ID":55,"recordIndex":54,"HeroInformation_ID":55,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/54/HeroInformation_ID"}],[56,56,271,270,0,55,56,152,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",9,{"ID":56,"recordIndex":55,"HeroInformation_ID":56,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/55/HeroInformation_ID"}],[56,56,272,271,1,55,56,153,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",10,{"ID":56,"recordIndex":55,"HeroInformation_ID":56,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/55/HeroInformation_ID"}],[56,56,273,272,2,55,56,154,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",11,{"ID":56,"recordIndex":55,"HeroInformation_ID":56,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/55/HeroInformation_ID"}],[57,57,276,275,0,56,57,155,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",12,{"ID":57,"recordIndex":56,"HeroInformation_ID":57,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/56/HeroInformation_ID"}],[57,57,277,276,1,56,57,156,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",13,{"ID":57,"recordIndex":56,"HeroInformation_ID":57,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/56/HeroInformation_ID"}],[57,57,278,277,2,56,57,157,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",14,{"ID":57,"recordIndex":56,"HeroInformation_ID":57,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/56/HeroInformation_ID"}],[58,58,281,280,0,57,58,158,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",15,{"ID":58,"recordIndex":57,"HeroInformation_ID":58,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/57/HeroInformation_ID"}],[58,58,282,281,1,57,58,159,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",16,{"ID":58,"recordIndex":57,"HeroInformation_ID":58,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/57/HeroInformation_ID"}],[58,58,283,282,2,57,58,160,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",17,{"ID":58,"recordIndex":57,"HeroInformation_ID":58,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/57/HeroInformation_ID"}],[59,59,286,285,0,58,59,161,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",18,{"ID":59,"recordIndex":58,"HeroInformation_ID":59,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/58/HeroInformation_ID"}],[59,59,287,286,1,58,59,162,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",19,{"ID":59,"recordIndex":58,"HeroInformation_ID":59,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/58/HeroInformation_ID"}],[59,59,288,287,2,58,59,163,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",20,{"ID":59,"recordIndex":58,"HeroInformation_ID":59,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/58/HeroInformation_ID"}],[60,60,291,290,0,59,60,164,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",21,{"ID":60,"recordIndex":59,"HeroInformation_ID":60,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/59/HeroInformation_ID"}],[60,60,292,291,1,59,60,165,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",22,{"ID":60,"recordIndex":59,"HeroInformation_ID":60,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/59/HeroInformation_ID"}],[60,60,293,292,2,59,60,166,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",23,{"ID":60,"recordIndex":59,"HeroInformation_ID":60,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/59/HeroInformation_ID"}],[61,61,296,295,0,60,61,167,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",24,{"ID":61,"recordIndex":60,"HeroInformation_ID":61,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/60/HeroInformation_ID"}],[61,61,297,296,1,60,61,168,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",25,{"ID":61,"recordIndex":60,"HeroInformation_ID":61,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/60/HeroInformation_ID"}],[61,61,298,297,2,60,61,169,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",26,{"ID":61,"recordIndex":60,"HeroInformation_ID":61,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/60/HeroInformation_ID"}],[62,62,301,300,0,61,62,170,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",27,{"ID":62,"recordIndex":61,"HeroInformation_ID":62,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/61/HeroInformation_ID"}],[62,62,302,301,1,61,62,171,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",28,{"ID":62,"recordIndex":61,"HeroInformation_ID":62,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/61/HeroInformation_ID"}],[62,62,303,302,2,61,62,172,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",29,{"ID":62,"recordIndex":61,"HeroInformation_ID":62,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/61/HeroInformation_ID"}],[63,63,306,305,0,62,63,173,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",30,{"ID":63,"recordIndex":62,"HeroInformation_ID":63,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/62/HeroInformation_ID"}],[63,63,307,306,1,62,63,174,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",31,{"ID":63,"recordIndex":62,"HeroInformation_ID":63,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/62/HeroInformation_ID"}],[63,63,308,307,2,62,63,175,"evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json",32,{"ID":63,"recordIndex":62,"HeroInformation_ID":63,"foreignKeySourceLocator":"data/configdata/ConfigDataHeroInfo.json#/62/HeroInformation_ID"}]];
const fiftyFiles = {
 'evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json':'51e9111802b85cc206fe1e9697d18fd0a016fc091ad706009281ec8eee9a9c55',
 'evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json':'6507f88df02fe53a9715c4a7b6e853777ffd6b6c8d817a8bfdc7ca934180cbbb',
 'evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json':'315653904457aca60d0ac810eefdec19de32632ff00703028cef7528e07fd7a1',
 'evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json':'6553c5172af77c75c582cbe720037fa9f0c987276a480debe1610b6b015a0c4b'
};
async function checkFiftyGoldSources(rows, materials, registry, projected) {
 exact(rows.map(r=>[r?.heroId,r?.heroInformationId,r?.endpointId,r?.heroFetterSlot]),
   fiftyTable.map(([h,info,id,physical,slot])=>[h,info,id,slot]),
   'First 50 Fetter 1–3 LevelUpGold endpoint set or order mismatch');
 const bytes = await readFile(fiftyGoldFile);
 const proof=JSON.parse(bytes), claims=proof.records;
 const {records: ignoredClaims,...header}=proof;
 const {records: ignoredPrior,...previousHeader}=JSON.parse(await readFile(fourGoldFile));
 exact(header,previousHeader,'First 50 LevelUpGold source pins mismatch');
 check(Array.isArray(claims) && claims.length===150,'First 50 LevelUpGold claim population mismatch');
 const sources={};for (const file of Object.keys(fiftyFiles)) sources[file]=await readFile(file);
 const excerptBytes=await readFile('evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json');
 const excerpt=JSON.parse(excerptBytes);const tuples=[];
 for(const [i,[heroId,infoId,id,physical,slot,hr,ir,mi,path,claimIndex,fk]] of fiftyTable.entries()){
  const row=rows[i], claim=claims[i], src=JSON.parse(sources[path]);
  const label='Hero '+heroId+' Fetter '+id+' LevelUpGold ';
  const loc='data/configdata/ConfigDataHeroFetterInfo.json#/'+physical;
  if(slot===0){
   exact(registry.records.filter(x=>x.heroId===heroId),[{heroId,provenance:projection+'#ID='+heroId}],label+'registration mismatch');
   exact(projected.records[hr],{ID:heroId,Useable:true},label+'HeroInfo projection mismatch');
   const f=src.heroInfo.find(x=>x.ID===heroId);
   exact(f,fk,label+'FK mismatch');
   if(heroId===6||heroId===8){
     const index=heroId===6?1:2;
     exact(f.excerptLocator,'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json#/'+index,label+'FK locator mismatch');
     exact([excerpt[index].ID,excerpt[index].HeroInformation_ID,excerpt[index].Useable],[heroId,infoId,true],label+'FK excerpt mismatch');
   } else exact(f.foreignKeySourceLocator,'data/configdata/ConfigDataHeroInfo.json#/'+hr+'/HeroInformation_ID',label+'FK locator mismatch');
  }
  const inf=src.heroInformation.find(x=>x.ID===infoId);
  exact([inf?.recordIndex,inf?.HeroFetters_ID[slot]],[ir,id],label+'Fetter FK mismatch');
  check(claim.sourceRecordLocator===loc && row.sourceRecordLocator===loc,label+'frozen physical row mismatch');
  check(claim.heroFetterSlot===slot,label+'slot attribution mismatch');
  check(row.provenance===fiftyGoldFile+'#/records/'+i,label+'evidence owner attribution mismatch');
  const mat=materials[mi], original=src.records[claimIndex];
  exact([mat?.heroId,mat?.endpointId,mat?.endpointNamespace,mat?.sourceField,mat?.sourceRecordLocator,mat?.provenance],
    [heroId,id,namespace,'LevelUpMaterials',loc,path+'#/records/'+claimIndex],label+'material attribution mismatch');
  exact([original?.heroId,original?.endpointId,original?.heroFetterSlot,original?.sourceRecordLocator],
    [heroId,id,slot,loc],label+'material claim mismatch');
  const identity={heroId,heroInformationId:infoId,heroFetterSlot:slot,endpointId:id,endpointNamespace:namespace,sourceRecordLocator:loc,sourceField:field};
  exact(row,{...identity,provenance:row.provenance,LevelUpGold:row.LevelUpGold},label+'owner attribution mismatch');
  exact(claim,{...identity,values:claim.values},label+'claim attribution mismatch');
 }
 return {bytes,claims,sources,excerptBytes};
}
function checkFiftyGoldValues(rows,{bytes,claims,sources,excerptBytes}) {
 const tuples=[];
 for(const [i,[h,info,id,physical,slot]] of fiftyTable.entries()){
  const label='Hero '+h+' Fetter '+id+' LevelUpGold ',row=rows[i];
  exact(row.LevelUpGold,hero4Slots[slot][2],label+'ordered source values mismatch');
  exact(claims[i].values,row.LevelUpGold.map((rawGold,j)=>({sourceArrayIndex:j,targetLevel:j+2,sourceLocator:row.sourceRecordLocator+'/LevelUpGold/'+j,rawGold})),label+'source claim mismatch');
  row.LevelUpGold.forEach((v,j)=>tuples.push([h,info,id,physical,slot,j,v]));
 }
 check(Buffer.byteLength(JSON.stringify(tuples))===34145 && sha(tuples)==='6440828120a5fa0b5bafed3728c9279a2eda6bfa5c2cd22d8ed95ff8717fb657','First 50 frozen tuple digest mismatch');
 for(const [path,digest] of Object.entries(fiftyFiles))check(hashBytes(sources[path])===digest,path+' evidence bytes mismatch');
 check(hashBytes(excerptBytes)==='ed43541bb4a9265f9b05c73b39bcc1afa03c1c1f8e063d231822f7755a421999','Hero 6/8 excerpt bytes mismatch');
 check(hashBytes(bytes)==='a9c4a6205a0504fdd7f0156c5fef52796f3ec3cf47f402ddc17dcab8bb56168e','First 50 evidence bytes mismatch');
}

async function validateInternalGold() {
  const read = async path => JSON.parse(await readFile(path, 'utf8'));
  const ownerBytes = await readFile(C);
  const document = JSON.parse(ownerBytes);
  const {schemaVersion, scope, records, internalLevelUpGold: section} = document;
  check(section, 'Missing internalLevelUpGold');
  exact(Object.keys(section), ['schemaVersion','records'], 'LevelUpGold section keys mismatch');
  check(section.schemaVersion === 1 && Array.isArray(section.records) && section.records.length === (pilot.length + nextRows.length + nextBatchRows.length + thirdRows.length + fourthRows.length + fifthRows.length + finalRows.length + sharedRows.length) * 2 + hero4Slots.length + fourGoldSlots.length + fiftyTable.length,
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
  const hero4Rows = section.records.slice(530,533);
  checkHero4Order(hero4Rows);
  const fourRows = section.records.slice(533,545);
  const fiftyRows = section.records.slice(545,695);
  const fourSources = await checkFourGoldSources(fourRows, fk, materials, registry, projected);
  const fiftySources = await checkFiftyGoldSources(fiftyRows, materials, registry, projected);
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
  await validateNext50(section.records.slice(10,110), registry, projected, materials, nextRows, approvedEvidence, nextFile,
    '64e1a15240c00da371a878353c304a9decfba37494c6bd131d7feda435d40ed8','9f245749852bdbaefa2eb7da47926388f815d052a5e31ebee4ebfe9a781c37b6');
  const previous50 = {...document, internalLevelUpGold:{schemaVersion:section.schemaVersion, records:section.records.slice(0,110)}};
  check(Buffer.byteLength(pretty(previous50))===99963 && hashBytes(pretty(previous50))==='6b77fee1d8a54767a39559eed5352ad20b0e456c54f2e4e50143fd3fd80ca756', 'Previous 50 LevelUpGold owner projection drift');
  await validateNext50(section.records.slice(110,210), registry, projected, materials, nextBatchRows, nextBatchEvidence,
    'evidence/source/bonds/hero64-to-119-selected50-fetter-4-5-levelup-gold-raw.v1.json',
    '514b898198b19b434225f9b020188eae922398c6e675c27f84be3f491d76c73d','37b0659fdc7219a3504b99002267c9362218a6c1f8e19d8368fa0d91883c2422');
  const previous100 = {...document, internalLevelUpGold:{schemaVersion:section.schemaVersion, records:section.records.slice(0,210)}};
  check(Buffer.byteLength(pretty(previous100))===164775 && hashBytes(pretty(previous100))==='a705a3ba7f2d323bb64d1334ad4b98896c13749ed19906e3950689db8dae4cbd', 'Previous 100 LevelUpGold owner projection drift');
  await validateNext50(section.records.slice(210,310), registry, projected, materials, thirdRows, thirdEvidence,
    'evidence/source/bonds/hero120-to-99182-selected50-fetter-4-5-levelup-gold-raw.v1.json',
    '89d630c39d7afa3f2b72aee48fa130a8abed1ed95d0400dba15c4b26e2a9324e','2e1753be2c7814b97ba8a84622b22c5911b5174706c7a70502fe8209a346e016');
  const previous150 = {...document, internalLevelUpGold:{schemaVersion:section.schemaVersion, records:section.records.slice(0,310)}};
  check(Buffer.byteLength(pretty(previous150))===230191 && hashBytes(pretty(previous150))==='1e7ea94a738dd8204947ef83a74c13aacb66100f5db2f1d720242c0006a94cac', 'Previous 150 LevelUpGold owner projection drift');
  await validateNext50(section.records.slice(310,410), registry, projected, materials, fourthRows, fourthEvidence,
    'evidence/source/bonds/hero99183-to-99233-selected50-fetter-4-5-levelup-gold-raw.v1.json',
    '242d59fc14f462bd482e480257467d4b0013c611fe92d0e29ea45aa8b11cfd5e','34ad26244063272868cc15aae5eefc1f1250cafbeb33a5e82e3d240d95873d8d');
  const previous200 = {...document, internalLevelUpGold:{schemaVersion:section.schemaVersion, records:section.records.slice(0,410)}};
  check(Buffer.byteLength(pretty(previous200))===296156 && hashBytes(pretty(previous200))==='e056be04a4f8d43579f96a46f8905e39101ccc2bd496e0690c487fed2c7668ad', 'Previous 200 LevelUpGold owner projection drift');
  await validateNext50(section.records.slice(410,510), registry, projected, materials, fifthRows, fifthEvidence,
    'evidence/source/bonds/hero99234-to-99284-selected50-fetter-4-5-levelup-gold-raw.v1.json',
    '91b484263238cbf74ff1f6c5bfe6220dcefab798f810ac3d00d4814541a55c74','bb702b16e40b533467cec675c4f5d2cf1b331c30cdb161079c6f4b54d0a4b3b2');
  const previous250 = {...document, internalLevelUpGold:{schemaVersion:section.schemaVersion, records:section.records.slice(0,510)}};
  check(Buffer.byteLength(pretty(previous250))===362196 && hashBytes(pretty(previous250))==='0e40297ec698a12bb21fcc4522c97f30f9ca673863166817b684e16e21f641d7', 'Previous 250 LevelUpGold owner projection drift');
  await validateNext50(section.records.slice(510,516), registry, projected, materials, finalRows, finalEvidence,
    'evidence/source/bonds/hero99285-99286-99287-fetter-4-5-levelup-gold-raw.v1.json',
    '2acde649da15d36ae83f6d5134e564e2f3bb8c3907b98df471e3867481c18021','415942f81bebf03c0a52692644a0195833ca7cf80eb593e7361b2043ba4a2512');
  const beforeShared = pretty({...document, internalLevelUpGold:{schemaVersion:section.schemaVersion, records:section.records.slice(0,516)}});
  check(Buffer.byteLength(beforeShared) === 366105 && hashBytes(beforeShared) === '2c721dd845a5a4da1752f98d6ea48ff427c7700a4e8145e6b9a5df7aeb9a25de',
    'Previous single-owner LevelUpGold projection drift');
  await checkSharedGoldSources(materials);
  await validateNext50(section.records.slice(516,530), registry, projected, materials, sharedRows, sharedEvidence,
    'evidence/source/bonds/hero1-to-99248-shared7-fetter-4-5-levelup-gold-raw.v1.json',
    'ef95b5e5d2b01a735278d02cc1c169e9df729b2f73216e0b012564bb576c1b64',
    'e500c954cf85ee8d34665bcb70e99a6b8b9425035aafdd9c08f008f6e72e3d3b');
  const beforeHero4 = pretty({...document, internalLevelUpGold:{schemaVersion:section.schemaVersion, records:section.records.slice(0,530)}});
  check(Buffer.byteLength(beforeHero4) === 375152 && hashBytes(beforeHero4) === '683924423c5ef405306d209c17171196fbc4a6692f7cd836bb686e33feb36fa5',
    'Previous Fetter 4–5 LevelUpGold owner projection drift');
  await validateHero4Gold(hero4Rows, fk, materials, header);
  check(ownerBytes.equals(Buffer.from(pretty(document))), 'LevelUpGold owner serialization mismatch');
  const beforeFour = pretty({...document, internalLevelUpGold:{schemaVersion:section.schemaVersion, records:section.records.slice(0,533)}});
  check(Buffer.byteLength(beforeFour) === 377005 && hashBytes(beforeFour) === '188cfa0c67afa4a52e6924401c33623e73db6215a34e8ff37d9936af3ee12326',
    'Hero 4 LevelUpGold owner bytes mismatch');
  checkFourGoldValues(fourRows, fourSources);
  const beforeFifty = pretty({...document, internalLevelUpGold:{schemaVersion:section.schemaVersion, records:section.records.slice(0,545)}});
  check(Buffer.byteLength(beforeFifty) === 384485 && hashBytes(beforeFifty) === '40a54960b07c1c4091604c8a90b0be33a7409602bfbd604b8ff074b67e4014d0',
    'Four-hero LevelUpGold owner bytes mismatch');
  checkFiftyGoldValues(fiftyRows, fiftySources);
  check(hashBytes(ownerBytes) === '801fed49b03af7149705480628b1a47cfedaf8c20454a8f939f053452db43944', 'First 50 LevelUpGold owner bytes mismatch');
  console.log('Heroes 3/4/5/7/9 Fetter 4–5 internal LevelUpGold: PASS (10 Fetter endpoints; 90 ordered raw values; no publication)');
  console.log('Heroes 6/8/10/11/12/13/14/17/18/19/20/21/22/23/24/25/26/27/29/30/31/32/33/34/35/36/38/39/40/41/42/43/44/45/47/48/49/51/52/53/54/55/56/57/58/59/60/61/62/63 Fetter 4–5 internal LevelUpGold: PASS (100 Fetter endpoints; 900 ordered raw values; no publication)');
  console.log("Heroes 64/65/66/67/69/70/71/72/73/74/75/76/77/78/79/80/81/82/83/85/86/87/88/91/92/93/94/95/96/97/98/99/100/101/102/103/104/105/106/108/109/110/111/112/113/114/115/116/118/119 Fetter 4\u20135 internal LevelUpGold: PASS (100 Fetter endpoints; 900 ordered raw values; no publication)");
  console.log("Heroes 120/121/122/123/124/125/126/127/129/130/131/132/133/134/135/136/137/138/139/140/141/142/143/144/145/146/147/148/99161/99162/99163/99164/99165/99166/99167/99168/99169/99170/99171/99172/99173/99174/99175/99176/99177/99178/99179/99180/99181/99182 Fetter 4\u20135 internal LevelUpGold: PASS (100 Fetter endpoints; 900 ordered raw values; no publication)");
  console.log("Heroes 99183/99184/99185/99186/99187/99188/99189/99190/99191/99192/99193/99194/99195/99196/99197/99198/99199/99200/99201/99202/99203/99204/99205/99206/99207/99208/99209/99210/99211/99212/99213/99214/99215/99216/99217/99218/99219/99220/99221/99222/99223/99224/99225/99226/99227/99229/99230/99231/99232/99233 Fetter 4\u20135 internal LevelUpGold: PASS (100 Fetter endpoints; 900 ordered raw values; no publication)");
  console.log("Heroes 99234/99235/99236/99237/99238/99239/99240/99241/99242/99243/99244/99245/99246/99247/99249/99250/99251/99252/99253/99254/99255/99256/99257/99258/99259/99260/99261/99262/99263/99264/99265/99266/99267/99268/99269/99270/99271/99272/99273/99274/99275/99276/99277/99278/99279/99280/99281/99282/99283/99284 Fetter 4\u20135 internal LevelUpGold: PASS (100 Fetter endpoints; 900 ordered raw values; no publication)");
  console.log("Heroes 99285/99286/99287 Fetter 4\u20135 internal LevelUpGold: PASS (6 Fetter endpoints; 54 ordered raw values; no publication)");
  console.log('Heroes 1/28/37/84/89/99228/99248 Fetter 4–5 internal LevelUpGold: PASS (14 Fetter endpoints; 126 ordered raw values; no publication)');
  console.log('Hero 4 Fetter 1–3 internal LevelUpGold: PASS (3 Fetter endpoints; 27 ordered raw values; no publication)');
  console.log('Heroes 3/5/7/9 Fetter 1–3 internal LevelUpGold: PASS (12 Fetter endpoints; 108 ordered raw values; no publication)');
  console.log('Heroes 6/8/10–14/17–27/29–36/38–45/47–49/51–63 Fetter 1–3 internal LevelUpGold: PASS (150 Fetter endpoints; 1350 ordered raw values; no publication)');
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
