import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const ownerPath = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json';
const evidencePath = 'evidence/source/bonds/hero16-fetter-74-75-levelup-materials-raw.v1.json';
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
  [ownerPath, 'e9f6738ad271e48f547c04978b67387ea3f7fa7d7367e3b64a079cdc76d468bb'],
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

function validate() {
  const inputs = new Map();
  function read(path) {
    const bytes = readFileSync(new URL('../' + path, import.meta.url));
    inputs.set(path, bytes);
    return JSON.parse(bytes);
  }
  const owner = read(ownerPath);
  const evidence = read(evidencePath);
  const gold = read(goldPath);
  const references = read(refsPath).records;
  const details = read(detailPath).records;
  const relations = read(materialPath);
  check([owner.schemaVersion, owner.scope, owner.records.length], [1,
    'Ordered raw LevelUpMaterials for Hero 16 ordinary Fetter IDs 74 and 75.', 2], 'Hero 16 Fetter material owner header mismatch');
  check([evidence.schemaVersion, evidence.repository, evidence.commit, evidence.sourceDirectory, evidence.records.length],
    [1, 'LuceatLuxVestra42/langrisser-future-guide', '6475e63ee23d18adf733756c26a14fa9e3ed662c', sourceDirectory, 2],
    'Hero 16 Fetter material evidence header mismatch');
  check(evidence.sourceFiles, Object.fromEntries(sourceFiles.map(([name,records,gitBlobSha1,sha256]) =>
    [name,{records,gitBlobSha1,sha256}])), 'Hero 16 Fetter frozen source pin mismatch');
  check([gold.hero.locator, gold.hero.fields.ID, gold.hero.fields.HeroInformation_ID,
    gold.information.locator, gold.information.fields.ID, gold.information.fields.HeroFetters_ID],
    ['#/15',16,16,'#/15',16,[71,72,73,74,75]], 'Hero 16 Fetter HeroInformation attribution mismatch');
  checkItems(owner, evidence, relations);

  const digestRows = [];
  for (const [i, [id, slot, physicalRow]] of [[74,3,73],[75,4,74]].entries()) {
    const label = 'Hero 16 Fetter 16/' + id;
    const locator = fetterFile + '#/' + physicalRow;
    const record = owner.records[i];
    const claim = evidence.records[i];
    for (const row of [record,claim]) {
      check([row.heroId,row.endpointKind,row.endpointId,row.endpointNamespace,row.sourceField],
        [16,'FETTER',id,'ConfigDataHeroFetterInfo.ID','LevelUpMaterials'], label + ' identity mismatch');
      check(row.sourceRecordLocator, locator, label + ' frozen physical row mismatch');
    }
    check(record.provenance, evidencePath + '#/records/' + i, label + ' evidence owner attribution mismatch');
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
    check([record.LevelUpMaterials.length,claim.materials.length], [18,18], label + ' ordered tuple population mismatch');
    for (const [j, source] of claim.materials.entries()) {
      check([source.sourceArrayIndex,source.sourceLocator], [j,locator + '/LevelUpMaterials/' + j], label + ' source order mismatch');
      const tuple = record.LevelUpMaterials[j];
      check(tuple, source.value, label + ' ordered material mismatch at ' + j);
      check(Object.keys(tuple).sort(), ['Count','ItemId','ItemType','Level'], label + ' raw tuple fields mismatch');
      digestRows.push([16,id,physicalRow,j,tuple.Level,tuple.ItemType,tuple.ItemId,tuple.Count]);
    }
  }
  check(sha(JSON.stringify(digestRows)), orderedTupleDigest, 'Hero 16 Fetter ordered tuples differ from frozen source');
  for (const [path, pin] of pins) check(sha(inputs.get(path)), pin, 'Hero 16 Fetter byte pin mismatch for ' + path);
}

try {
  validate();
  console.log('Hero 16 Fetter 74/75 internal raw materials: PASS (2 Fetter endpoints; 36 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
