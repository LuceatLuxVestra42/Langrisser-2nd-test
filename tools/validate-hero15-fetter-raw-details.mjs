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

async function validateInternalGold() {
  const read = async path => JSON.parse(await readFile(path, 'utf8'));
  const ownerBytes = await readFile(C);
  const document = JSON.parse(ownerBytes);
  const {schemaVersion, scope, records, internalLevelUpGold: section} = document;
  check(section, 'Missing internalLevelUpGold');
  exact(Object.keys(section), ['schemaVersion','records'], 'LevelUpGold section keys mismatch');
  check(section.schemaVersion === 1 && Array.isArray(section.records) && section.records.length === pilot.length * 2,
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
  check(Array.isArray(claims) && claims.length === section.records.length, 'LevelUpGold evidence population mismatch');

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
  check(ownerBytes.equals(Buffer.from(pretty(document))), 'LevelUpGold owner serialization mismatch');
  console.log('Heroes 3/4/5/7/9 Fetter 4–5 internal LevelUpGold: PASS (10 Fetter endpoints; 90 ordered raw values; no publication)');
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
