import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const ownerPath = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json';
const evidencePath = 'evidence/source/bonds/hero16-fetter-74-75-levelup-materials-raw.v1.json';
const leonLanaPath = 'evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json';
const excerptPath = 'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json';
const lanceScope = 'Ordered raw LevelUpMaterials for Hero 16 ordinary Fetter IDs 74 and 75.';
const leonLanaScope = 'Ordered raw LevelUpMaterials for Hero 16 ordinary Fetter IDs 74 and 75, Hero 6 ordinary Fetter IDs 21–23, and Hero 8 ordinary Fetter IDs 31–33.';
const fiveScope = leonLanaScope + ' Includes ordinary Fetter slots 0–2 for Heroes 3, 4, 5, 7, and 9.';
const tenScope = fiveScope + ' Includes ordinary Fetter slots 0–2 for Heroes 1, 10, 11, 12, 13, 14, 17, 18, 19, and 20.';
const ownerScope = tenScope + ' Includes ordinary Fetter slots 0–2 for Heroes 21–45, 47–49, and 51–52.';
const thirtyPath = 'evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json';
const tenPath = 'evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json';
const fivePath = 'evidence/source/bonds/hero3-4-5-7-9-fetter-1-3-levelup-materials-raw.v1.json';
const registryPath = 'canonical/hero-identities.v1.json';
const projectionPath = 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json';
const manifestPath = 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.source-manifest.v1.json';
const refsPath = 'canonical/hero-fetter-references.v1.json';
const detailPath = 'canonical/hero-fetter-raw-details.v1.json';
const materialPath = 'canonical/hero-fetter-material-relations.v1.json';
const goldPath = 'evidence/source/bonds/hero16-fetter-gold.v1.json';
const pins = new Map([
  [refsPath, '98a4e2cc85030657fcd92c7679c70533c63d617b7acd289cfb7b3ef71969eda2'],
  [detailPath, 'd89c962ac5b805accb1f75dc7a715f90300405ac78bc90420341ef45934bbae9'],
  [materialPath, 'd41733f8445e98c113f836ca27fba3b65b96ab4ed0854ed16e48b470fcaf9d8c'],
  [goldPath, 'c397b22fdec64a9b46ba366cf50449a8a8f67f45d6585c3736505612e2e1472b'],
  [evidencePath, 'e7705f205dbd3dda5dedc59336114ad334e8f01e8eb90eee8c082976a0461c84'],
  [leonLanaPath, '51e9111802b85cc206fe1e9697d18fd0a016fc091ad706009281ec8eee9a9c55'],
  [excerptPath, 'ed43541bb4a9265f9b05c73b39bcc1afa03c1c1f8e063d231822f7755a421999'],
  [thirtyPath, '315653904457aca60d0ac810eefdec19de32632ff00703028cef7528e07fd7a1'],
  [tenPath, '6507f88df02fe53a9715c4a7b6e853777ffd6b6c8d817a8bfdc7ca934180cbbb'],
  [fivePath, '62d0113e18a9944396e2af752539449f041bea92c66e041dba5676207e35ee57'],
  [registryPath, '6cb710d09df61cbc31d2021fd41b9e1e1b5899377991d14af7a4a5d89e7fe11c'],
  [projectionPath, '5b85b7bd554ec3876cea90d2853e046e8ac31120637599a9c03d52c320503925'],
  [manifestPath, '9b57dd38df1df258b35016615559eb04aa50a05b5178fd130a904d89f61d5c93'],
  [ownerPath, '22ec83f9ba14b45349d6859ed55e06124b41463174c330b4b33bfd8b37e7e226'],
]);
const itemNamespace = 'ConfigDataItemInfo.ID';
const sourceDirectory = 'data/configdata/';
const fetterFile = sourceDirectory + 'ConfigDataHeroFetterInfo.json';
const itemFile = sourceDirectory + 'ConfigDataItemInfo.json';
const sourceFiles = [
  ['ConfigDataHeroInfo.json', 28789, '728daab3370f0c7779449663ea02e638677944d4', '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b'],
  ['ConfigDataHeroInformationInfo.json', 291, '49aef6be8ea1a65d5725c16a05dab94fffa73f92', 'ee9f81f161f79939e771b16db97329bfaa45872edad0ecbf9dd9285587ebad7e'],
  ['ConfigDataHeroFetterInfo.json', 1430, '1beec024e3d82e57923e59c70048c5abefd92d06', '1c058ddd7ad2fd038e8fae73391aafa85b3dea4fe49868a2c834a490497172a6'],
  ['ConfigDataItemInfo.json', 2250, 'fd34c0a83bd403c1fd01d34f3439e4c24a794f5e', '99a037c766aeb9f1342f8033897d6786b88060126495fd201c0db1fcac761683'],
];
const newItems = [[3204,395], [3210,401], [3216,407], [3222,413], [3228,419]];
// Each admitted record specifies its Hero, Fetter ID, source slot, physical row and tuple count.
const lanceRecords = [[16,74,3,73,18], [16,75,4,74,18]];
const leonLanaRecords = [
  [6,21,0,20,14], [6,22,1,21,18], [6,23,2,22,18],
  [8,31,0,30,14], [8,32,1,31,18], [8,33,2,32,18],
];
const projectedHeroes = [
  { id:3, heroRow:2, informationId:3, informationRow:2, projectionRow:2, fetters:[6,7,8,9,10], acceptedRows:[5,6,7] },
  { id:4, heroRow:3, informationId:4, informationRow:3, projectionRow:3, fetters:[11,12,13,14,15], acceptedRows:[10,11,12] },
  { id:5, heroRow:4, informationId:5, informationRow:4, projectionRow:4, fetters:[16,17,18,19,20], acceptedRows:[15,16,17] },
  { id:7, heroRow:6, informationId:7, informationRow:6, projectionRow:6, fetters:[26,27,28,29,30], acceptedRows:[25,26,27] },
  { id:9, heroRow:8, informationId:9, informationRow:8, projectionRow:8, fetters:[36,37,38,39,40], acceptedRows:[35,36,37] },
];
const tenHeroes = [
  { id:1, heroRow:1, informationId:1, informationRow:0, projectionRow:1, fetters:[1,2,3,4,5], acceptedRows:[0,1,2] },
  { id:10, heroRow:9, informationId:10, informationRow:9, projectionRow:9, fetters:[41,42,43,44,45], acceptedRows:[40,41,42] },
  { id:11, heroRow:10, informationId:11, informationRow:10, projectionRow:10, fetters:[46,47,48,49,50], acceptedRows:[45,46,47] },
  { id:12, heroRow:11, informationId:12, informationRow:11, projectionRow:11, fetters:[51,52,53,54,55], acceptedRows:[50,51,52] },
  { id:13, heroRow:12, informationId:13, informationRow:12, projectionRow:12, fetters:[56,57,58,59,60], acceptedRows:[55,56,57] },
  { id:14, heroRow:13, informationId:14, informationRow:13, projectionRow:13, fetters:[61,62,63,64,65], acceptedRows:[60,61,62] },
  { id:17, heroRow:16, informationId:17, informationRow:16, projectionRow:16, fetters:[76,77,78,79,80], acceptedRows:[75,76,77] },
  { id:18, heroRow:17, informationId:18, informationRow:17, projectionRow:17, fetters:[81,82,83,84,85], acceptedRows:[80,81,82] },
  { id:19, heroRow:18, informationId:19, informationRow:18, projectionRow:18, fetters:[86,87,88,89,90], acceptedRows:[85,86,87] },
  { id:20, heroRow:19, informationId:20, informationRow:19, projectionRow:19, fetters:[91,92,93,94,95], acceptedRows:[90,91,92] },
];
const thirtyHeroes = [
  { id:21, heroRow:20, informationId:21, informationRow:20, projectionRow:20, fetters:[96,97,98,99,100], acceptedRows:[95,96,97] },
  { id:22, heroRow:21, informationId:22, informationRow:21, projectionRow:21, fetters:[101,102,103,104,105], acceptedRows:[100,101,102] },
  { id:23, heroRow:22, informationId:23, informationRow:22, projectionRow:22, fetters:[106,107,108,109,110], acceptedRows:[105,106,107] },
  { id:24, heroRow:23, informationId:24, informationRow:23, projectionRow:23, fetters:[111,112,113,114,115], acceptedRows:[110,111,112] },
  { id:25, heroRow:24, informationId:25, informationRow:24, projectionRow:24, fetters:[116,117,118,119,120], acceptedRows:[115,116,117] },
  { id:26, heroRow:25, informationId:26, informationRow:25, projectionRow:25, fetters:[121,122,123,124,125], acceptedRows:[120,121,122] },
  { id:27, heroRow:26, informationId:27, informationRow:26, projectionRow:26, fetters:[126,127,128,129,130], acceptedRows:[125,126,127] },
  { id:28, heroRow:27, informationId:28, informationRow:27, projectionRow:27, fetters:[131,132,133,134,135], acceptedRows:[130,131,132] },
  { id:29, heroRow:28, informationId:29, informationRow:28, projectionRow:28, fetters:[136,137,138,139,140], acceptedRows:[135,136,137] },
  { id:30, heroRow:29, informationId:30, informationRow:29, projectionRow:29, fetters:[141,142,143,144,145], acceptedRows:[140,141,142] },
  { id:31, heroRow:30, informationId:31, informationRow:30, projectionRow:30, fetters:[146,147,148,149,150], acceptedRows:[145,146,147] },
  { id:32, heroRow:31, informationId:32, informationRow:31, projectionRow:31, fetters:[151,152,153,154,155], acceptedRows:[150,151,152] },
  { id:33, heroRow:32, informationId:33, informationRow:32, projectionRow:32, fetters:[156,157,158,159,160], acceptedRows:[155,156,157] },
  { id:34, heroRow:33, informationId:34, informationRow:33, projectionRow:33, fetters:[161,162,163,164,165], acceptedRows:[160,161,162] },
  { id:35, heroRow:34, informationId:35, informationRow:34, projectionRow:34, fetters:[166,167,168,169,170], acceptedRows:[165,166,167] },
  { id:36, heroRow:35, informationId:36, informationRow:35, projectionRow:35, fetters:[171,172,173,174,175], acceptedRows:[170,171,172] },
  { id:37, heroRow:36, informationId:37, informationRow:36, projectionRow:36, fetters:[176,177,178,179,180], acceptedRows:[175,176,177] },
  { id:38, heroRow:37, informationId:38, informationRow:38, projectionRow:37, fetters:[181,182,183,184,185], acceptedRows:[180,181,182] },
  { id:39, heroRow:38, informationId:39, informationRow:39, projectionRow:38, fetters:[186,187,188,189,190], acceptedRows:[185,186,187] },
  { id:40, heroRow:39, informationId:40, informationRow:40, projectionRow:39, fetters:[191,192,193,194,195], acceptedRows:[190,191,192] },
  { id:41, heroRow:40, informationId:41, informationRow:41, projectionRow:40, fetters:[196,197,198,199,200], acceptedRows:[195,196,197] },
  { id:42, heroRow:41, informationId:42, informationRow:42, projectionRow:41, fetters:[201,202,203,204,205], acceptedRows:[200,201,202] },
  { id:43, heroRow:42, informationId:43, informationRow:43, projectionRow:42, fetters:[206,207,208,209,210], acceptedRows:[205,206,207] },
  { id:44, heroRow:43, informationId:44, informationRow:44, projectionRow:43, fetters:[211,212,213,214,215], acceptedRows:[210,211,212] },
  { id:45, heroRow:44, informationId:45, informationRow:45, projectionRow:44, fetters:[216,217,218,219,220], acceptedRows:[215,216,217] },
  { id:47, heroRow:46, informationId:47, informationRow:47, projectionRow:46, fetters:[226,227,228,229,230], acceptedRows:[225,226,227] },
  { id:48, heroRow:47, informationId:48, informationRow:48, projectionRow:47, fetters:[231,232,233,234,235], acceptedRows:[230,231,232] },
  { id:49, heroRow:48, informationId:49, informationRow:49, projectionRow:48, fetters:[236,237,238,239,240], acceptedRows:[235,236,237] },
  { id:51, heroRow:50, informationId:51, informationRow:51, projectionRow:50, fetters:[246,247,248,249,250], acceptedRows:[245,246,247] },
  { id:52, heroRow:51, informationId:52, informationRow:52, projectionRow:51, fetters:[251,252,253,254,255], acceptedRows:[250,251,252] },
];
const firstThreeCounts = [14,18,18];
const fiveRecords = projectedHeroes.flatMap(hero => hero.acceptedRows.map((row, slot) =>
  [hero.id,hero.fetters[slot],slot,row,firstThreeCounts[slot]]));
const tenRecords = tenHeroes.flatMap(hero => hero.acceptedRows.map((row, slot) =>
  [hero.id,hero.fetters[slot],slot,row,firstThreeCounts[slot]]));
const thirtyRecords = thirtyHeroes.flatMap(hero => hero.acceptedRows.map((row, slot) =>
  [hero.id,hero.fetters[slot],slot,row,firstThreeCounts[slot]]));
const orderedTupleDigest = '7c46378525c69f723afcb05445d6f558a45c19d7a04d0124159102a59ca791fd';

function check(actual, expected, diagnostic) {
  if (!isDeepStrictEqual(actual, expected)) throw new Error(diagnostic);
}
function sha(value) {
  return createHash('sha256').update(value).digest('hex');
}

function checkItems(owner, evidence, relations) {
  check(owner.reusedItemEndpoint, materialPath + '#/itemEndpoints/3', 'Hero 16 Fetter reused ItemInfo 3203 locator mismatch');
  check(relations.itemEndpoints[3], {
    itemType:6, itemId:3203, endpointNamespace:itemNamespace, sourceRecordLocator:'ConfigDataItemInfo#ID=3203',
    evidenceProvenance:'evidence/source/bonds/hero15-fetter-material-relations.v1.json#claims/itemEndpoints/3',
  }, 'Hero 16 Fetter reused ItemInfo 3203 attribution mismatch');
  check([owner.itemEndpoints.length,evidence.itemEndpoints.length], [5,5], 'Hero 16 Fetter new ItemInfo population mismatch');
  for (const [i, [id, physicalRow]] of newItems.entries()) {
    const endpoint = evidence.itemEndpoints[i];
    const identity = { itemType:6, itemId:id, endpointNamespace:itemNamespace };
    const { sourceRecordIndex, ...actualIdentity } = endpoint;
    check(actualIdentity, identity, 'Hero 16 Fetter ItemInfo identity mismatch for ID ' + id);
    check(sourceRecordIndex, physicalRow, 'Hero 16 Fetter ItemInfo provenance physical row mismatch for ID ' +
      id + ': expected ' + physicalRow + ', got ' + sourceRecordIndex);
    check(owner.itemEndpoints[i], { ...identity, sourceRecordLocator:itemFile + '#/' + physicalRow,
      provenance:evidencePath + '#/itemEndpoints/' + i }, 'Hero 16 Fetter ItemInfo owner attribution mismatch for ID ' + id);
  }
}

function checkLanceSource({id, slot, claim, label, locator}, {references, gold, details}) {
  const refs = references.filter(r => r.heroId === 16 && r.fetterId === id);
  check(refs.map(r => [r.referenceKind,r.heroInformationId,r.endpointNamespace,r.sourceField,r.provenance]),
    [['HERO_FETTER_ID_REFERENCE',16,'ConfigDataHeroFetterInfo.ID','ConfigDataHeroInformationInfo.HeroFetters_ID',
      goldPath + '#/information/fields/HeroFetters_ID/' + slot]], label + ' approved slot attribution mismatch');
  check([claim.heroFetterSlot,gold.information.fields.HeroFetters_ID[slot]], [slot,id], label + ' source slot mismatch');
  const raw = gold.endpoints[slot];
  check([raw.kind, raw.ID, raw.endpointNamespace, raw.recordLocator],
    ['FETTER',id,'ConfigDataHeroFetterInfo.ID',locator], label + ' gold source attribution mismatch');
  const matches = details.filter(r => r.heroId === 16 && r.endpointId === id);
  check(matches.map(r => [r.detailKind,r.endpointNamespace,r.sourceRecordLocator,r.provenance,r.fields]),
    [['FETTER_RAW_DETAIL','ConfigDataHeroFetterInfo.ID',locator,goldPath + '#/endpoints/' + slot,
      {LevelUpGold:raw.LevelUpGold}]], label + ' raw detail attribution mismatch');
}

function checkLeonLanaSources(evidence, excerpt) {
  const heroes = [
    { id:6, row:5, excerptRow:1, fetters:[21,22,23,24,25] },
    { id:8, row:7, excerptRow:2, fetters:[31,32,33,34,35] },
  ];
  check([evidence.heroInfo.length,evidence.heroInformation.length], [heroes.length,heroes.length],
    'Heroes 6/8 Fetter source population mismatch');
  for (const [i, {id,row,excerptRow,fetters}] of heroes.entries()) {
    const h = evidence.heroInfo[i];
    const info = evidence.heroInformation[i];
    const target = excerpt[excerptRow];
    const label = 'Hero ' + id + ' Fetter';
    check([h.ID,h.recordIndex,h.excerptLocator,target.ID,target.HeroInformation_ID],
      [id,row,excerptPath + '#/' + excerptRow,id,id], label + ' HeroInfo source attribution mismatch');
    check(h.HeroInformation_ID, id, label + ' HeroInformation_ID foreign key mismatch: expected ' +
      id + ', got ' + h.HeroInformation_ID);
    check([info.ID,info.recordIndex,info.HeroFetters_ID], [h.HeroInformation_ID,row,fetters],
      label + ' HeroInformation source attribution mismatch');
  }
}

function checkProjectedSources(evidence, registry, projection, manifest, heroes, label) {
  const frozen = evidence.sourceFiles['ConfigDataHeroInfo.json'];
  check([manifest.sourceRepository,manifest.sourceCommit,manifest.sourcePath,manifest.sourceBlobSha1,
    manifest.sourceSha256,manifest.sourcePopulationRowCount,manifest.projectionPath,manifest.locatorFormat],
    [evidence.repository,evidence.commit,sourceDirectory + 'ConfigDataHeroInfo.json',frozen.gitBlobSha1,
      frozen.sha256,frozen.records,projectionPath,projectionPath + '#ID={ID}'], label + ' projection source manifest mismatch');
  check([evidence.heroInfo.length,evidence.heroInformation.length], [heroes.length,heroes.length],
    label + ' source population mismatch');
  for (const [i, hero] of heroes.entries()) {
    const {id,heroRow,informationId,informationRow,projectionRow,fetters} = hero;
    const name = 'Hero ' + id + ' Fetter';
    const registered = registry.records.filter(r => r.heroId === id);
    check(registered.map(r => r.provenance), [projectionPath + '#ID=' + id], name + ' registry provenance locator mismatch');
    const projected = projection.records[projectionRow];
    check([projected?.ID,projected?.Useable], [id,true], name + ' playable identity projection mismatch');
    check(projection.records.filter(r => r.ID === id).length, 1, name + ' projection ID population mismatch');
    const h = evidence.heroInfo[i];
    check([h.ID,h.recordIndex], [id,heroRow], name + ' HeroInfo physical row mismatch');
    check(h.foreignKeySourceLocator, sourceDirectory + 'ConfigDataHeroInfo.json#/' + heroRow + '/HeroInformation_ID',
      name + ' HeroInformation_ID source locator mismatch');
    check(h.HeroInformation_ID, informationId, name + ' HeroInformation_ID foreign key mismatch: expected ' +
      informationId + ', got ' + h.HeroInformation_ID);
    const info = evidence.heroInformation[i];
    check([info.ID,info.recordIndex,info.sourceRecordLocator,info.HeroFetters_ID],
      [h.HeroInformation_ID,informationRow,sourceDirectory + 'ConfigDataHeroInformationInfo.json#/' + informationRow,fetters],
      name + ' HeroInformation source attribution mismatch');
  }
}

function checkReusedItems(evidence, relations, batchLabel) {
  const expectedItems = [[3200,391],[3201,392],[3202,393],[3203,394]];
  check(evidence.reusedItemEndpoints.length, expectedItems.length, batchLabel + ' reused ItemInfo population mismatch');
  for (const [i,[id,physicalRow]] of expectedItems.entries()) {
    const endpoint = evidence.reusedItemEndpoints[i];
    const label = batchLabel + ' reused ItemInfo ' + id;
    check(endpoint.ownerLocator, materialPath + '#/itemEndpoints/' + i, label + ' locator mismatch');
    check([endpoint.itemId,endpoint.itemType,endpoint.endpointNamespace,endpoint.sourceRecordIndex],
      [id,6,itemNamespace,physicalRow], label + ' source mismatch');
    check(relations.itemEndpoints[i], {
      itemType:6, itemId:id, endpointNamespace:itemNamespace, sourceRecordLocator:'ConfigDataItemInfo#ID=' + id,
      evidenceProvenance:'evidence/source/bonds/hero15-fetter-material-relations.v1.json#claims/itemEndpoints/' + i,
    }, label + ' attribution mismatch');
  }
}

function checkEvidenceHeader(evidence, selection, label) {
  check([evidence.schemaVersion,evidence.repository,evidence.commit,evidence.sourceDirectory],
    [1,'LuceatLuxVestra42/langrisser-future-guide','6475e63ee23d18adf733756c26a14fa9e3ed662c',sourceDirectory],
    label + ' material evidence header mismatch');
  check(evidence.sourceFiles, Object.fromEntries(sourceFiles.map(([name,records,gitBlobSha1,sha256]) =>
    [name,{records,gitBlobSha1,sha256}])), label + ' frozen source pin mismatch');
  check(evidence.records.length, selection.length, label + ' approved record population mismatch');
}

function checkBatch(ownerRecords, offset, batch) {
  const { evidence, path, selection, digest, label, checkSource } = batch;
  const digestRows = [];
  for (const [i, [heroId, id, slot, physicalRow, tuples]] of selection.entries()) {
    const rowLabel = heroId === 16 ? 'Hero 16 Fetter 16/' + id : 'Hero ' + heroId + ' Fetter ' + id;
    const locator = fetterFile + '#/' + physicalRow;
    const record = ownerRecords[offset + i];
    const claim = evidence.records[i];
    for (const row of [record,claim]) {
      check([row?.heroId,row?.endpointKind,row?.endpointId,row?.endpointNamespace,row?.sourceField],
        [heroId,'FETTER',id,'ConfigDataHeroFetterInfo.ID','LevelUpMaterials'], rowLabel + ' identity mismatch');
      check(row.sourceRecordLocator, locator, rowLabel + ' frozen physical row mismatch');
    }
    check(record.provenance, path + '#/records/' + i, rowLabel + ' evidence owner attribution mismatch');
    checkSource({heroId,id,slot,claim,label:rowLabel,locator});
    check([record.LevelUpMaterials.length,claim.materials.length], [tuples,tuples], rowLabel + ' ordered tuple population mismatch');
    for (const [j, source] of claim.materials.entries()) {
      check([source.sourceArrayIndex,source.sourceLocator], [j,locator + '/LevelUpMaterials/' + j], rowLabel + ' source order mismatch');
      const tuple = record.LevelUpMaterials[j];
      check(tuple, source.value, rowLabel + ' ordered material mismatch at ' + j);
      check(Object.keys(tuple).sort(), ['Count','ItemId','ItemType','Level'], rowLabel + ' raw tuple fields mismatch');
      digestRows.push([heroId,id,physicalRow,j,tuple.Level,tuple.ItemType,tuple.ItemId,tuple.Count]);
    }
  }
  check(sha(JSON.stringify(digestRows)), digest, label + ' ordered tuples differ from frozen source');
  return offset + selection.length;
}

function checkOrdinaryBatch(records, offset, evidence, path, selection, label, digest) {
  return checkBatch(records, offset, {
    evidence, path, selection, label, digest,
    checkSource:({heroId,id,slot,claim,label:rowLabel}) => {
      const info = evidence.heroInformation.find(r => r.ID === heroId);
      check([claim.heroFetterSlot,info.HeroFetters_ID[slot]], [slot,id], rowLabel + ' source slot mismatch');
    },
  });
}

function validate() {
  const inputs = new Map();
  function read(path) {
    const bytes = readFileSync(new URL('../' + path, import.meta.url));
    inputs.set(path, bytes);
    return JSON.parse(bytes);
  }
  const owner = read(ownerPath);
  const evidence = read(evidencePath);
  const leonLana = read(leonLanaPath);
  const five = read(fivePath);
  const ten = read(tenPath);
  const thirty = read(thirtyPath);
  const registry = read(registryPath), projection = read(projectionPath), manifest = read(manifestPath);
  const excerpt = read(excerptPath);
  const gold = read(goldPath);
  const references = read(refsPath).records;
  const details = read(detailPath).records;
  const relations = read(materialPath);
  check([owner.schemaVersion,owner.scope], [1,ownerScope], 'Hero Fetter material owner header mismatch');
  checkEvidenceHeader(evidence, lanceRecords, 'Hero 16 Fetter');
  check([gold.hero.locator, gold.hero.fields.ID, gold.hero.fields.HeroInformation_ID,
    gold.information.locator, gold.information.fields.ID, gold.information.fields.HeroFetters_ID],
    ['#/15',16,16,'#/15',16,[71,72,73,74,75]], 'Hero 16 Fetter HeroInformation attribution mismatch');
  checkItems(owner, evidence, relations);
  const afterLance = checkBatch(owner.records, 0, {
    evidence, path:evidencePath, selection:lanceRecords, label:'Hero 16 Fetter', digest:orderedTupleDigest,
    checkSource:row => checkLanceSource(row, {references,gold,details}),
  });
  checkEvidenceHeader(leonLana, leonLanaRecords, 'Heroes 6/8 Fetter');
  checkLeonLanaSources(leonLana, excerpt);
  checkReusedItems(leonLana, relations, 'Hero 6/8 Fetter');
  const afterLeonLana = checkOrdinaryBatch(owner.records, afterLance, leonLana, leonLanaPath, leonLanaRecords,
    'Heroes 6/8 Fetter', '4ae6a300f29932c67ac1282ec57b0e69e30c50843866b6860bd2e35a84fc9418');
  checkEvidenceHeader(five, fiveRecords, 'Heroes 3/4/5/7/9 Fetter');
  checkProjectedSources(five, registry, projection, manifest, projectedHeroes, 'Heroes 3/4/5/7/9 Fetter');
  checkReusedItems(five, relations, 'Heroes 3/4/5/7/9 Fetter');
  const afterFive = checkOrdinaryBatch(owner.records, afterLeonLana, five, fivePath, fiveRecords,
    'Heroes 3/4/5/7/9 Fetter', '24d7faf96fb12d98605cd0d2daba14d0cfef9625a2c8f62c37740386d7c217a8');
  checkEvidenceHeader(ten, tenRecords, 'Heroes 1/10/11/12/13/14/17/18/19/20 Fetter');
  checkProjectedSources(ten, registry, projection, manifest, tenHeroes, 'Heroes 1/10/11/12/13/14/17/18/19/20 Fetter');
  checkReusedItems(ten, relations, 'Heroes 1/10/11/12/13/14/17/18/19/20 Fetter');
  const afterTen = checkOrdinaryBatch(owner.records, afterFive, ten, tenPath, tenRecords,
    'Heroes 1/10/11/12/13/14/17/18/19/20 Fetter', '9aacdfd23a553a5e6692bbf3e14b6272b1d147cad8c337952619541454032bf9');
  const fiveOwner = { ...owner, scope:fiveScope, records:owner.records.slice(0,afterFive) };
  check(sha(JSON.stringify(fiveOwner, null, 2) + '\n'), 'e5d719eec384cf487fede6be5a74f541c9ddf45765f6f8049203753f19e05840',
    'Heroes 3/4/5/7/9 Fetter preserved owner byte pin mismatch');
  checkEvidenceHeader(thirty, thirtyRecords, 'Heroes 21–45/47–49/51–52 Fetter');
  checkProjectedSources(thirty, registry, projection, manifest, thirtyHeroes, 'Heroes 21–45/47–49/51–52 Fetter');
  checkReusedItems(thirty, relations, 'Heroes 21–45/47–49/51–52 Fetter');
  const end = checkOrdinaryBatch(owner.records, afterTen, thirty, thirtyPath, thirtyRecords,
    'Heroes 21–45/47–49/51–52 Fetter', 'b58b05530450668ed806980e96bc753f0911bb7fce11d91fcbb943100c554cf3');
  const tenOwner = { ...owner, scope:tenScope, records:owner.records.slice(0,afterTen) };
  check(sha(JSON.stringify(tenOwner, null, 2) + '\n'), '4d7b35a68646f196839ffee5f84867e9f5393f4238954f3b077d4710efeccf1b',
    'Ten heroes Fetter preserved owner byte pin mismatch');
  check(end, owner.records.length, 'Hero Fetter approved owner record population mismatch');
  const oldOwner = { ...owner, scope:lanceScope, records:owner.records.slice(0,afterLance) };
  check(sha(JSON.stringify(oldOwner, null, 2) + '\n'), 'e9f6738ad271e48f547c04978b67387ea3f7fa7d7367e3b64a079cdc76d468bb',
    'Hero 16 Fetter preserved owner byte pin mismatch');
  const previousOwner = { ...owner, scope:leonLanaScope, records:owner.records.slice(0,afterLeonLana) };
  check(sha(JSON.stringify(previousOwner, null, 2) + '\n'), '15160a34cf8eae6187b84b23de5b6f7d5409e0d53043bf67604ed7895c26dd6b',
    'Heroes 6/8 Fetter preserved owner byte pin mismatch');
  for (const [path, pin] of pins) check(sha(inputs.get(path)), pin, 'Hero 16 Fetter byte pin mismatch for ' + path);
}

try {
  validate();
  console.log('Hero 16 Fetter 74/75 internal raw materials: PASS (2 Fetter endpoints; 36 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)');
  console.log('Heroes 6/8 Fetter 1–3 internal raw materials: PASS (6 Fetter endpoints; 100 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Heroes 3/4/5/7/9 Fetter 1–3 internal raw materials: PASS (15 Fetter endpoints; 250 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Heroes 1/10/11/12/13/14/17/18/19/20 Fetter 1–3 internal raw materials: PASS (30 Fetter endpoints; 500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Heroes 21–45/47–49/51–52 Fetter 1–3 internal raw materials: PASS (90 Fetter endpoints; 1500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
