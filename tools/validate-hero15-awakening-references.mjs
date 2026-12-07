import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const EVIDENCE_PATH = 'evidence/source/awakening/hero15-awakening-references.v1.json';
const CANONICAL_PATH = 'canonical/hero-awakening-references.v1.json';
const EXPECTED_STAGE1_GOODS = [
  { GoodsType: 6, Id: 3253, Count: 5 },
  { GoodsType: 6, Id: 3249, Count: 8 },
  { GoodsType: 6, Id: 3247, Count: 8 },
];
const EXPECTED_STAGE2_GOODS = [
  { GoodsType: 6, Id: 3260, Count: 5 },
  { GoodsType: 6, Id: 3256, Count: 12 },
  { GoodsType: 6, Id: 3254, Count: 12 },
];
const EXPECTED_ITEM_ENDPOINTS = [
  { sourceArrayIndex: 444, recordLocator: 'ConfigDataItemInfo#ID=3253', fields: { ID: 3253 } },
  { sourceArrayIndex: 440, recordLocator: 'ConfigDataItemInfo#ID=3249', fields: { ID: 3249 } },
  { sourceArrayIndex: 438, recordLocator: 'ConfigDataItemInfo#ID=3247', fields: { ID: 3247 } },
  { sourceArrayIndex: 451, recordLocator: 'ConfigDataItemInfo#ID=3260', fields: { ID: 3260 } },
  { sourceArrayIndex: 447, recordLocator: 'ConfigDataItemInfo#ID=3256', fields: { ID: 3256 } },
  { sourceArrayIndex: 445, recordLocator: 'ConfigDataItemInfo#ID=3254', fields: { ID: 3254 } },
];
const check = (condition, message) => { if (!condition) throw new Error(message); };

export function validateHero15AwakeningReferencesData({ evidence, canonical }) {
  check(evidence.schemaVersion === 1 && evidence.claimType === 'hero15-awakening-source-references', 'Awakening evidence contract mismatch');
  assert.deepEqual(evidence.sourceSnapshot, {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
    tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
  }, 'Awakening source snapshot mismatch');
  assert.deepEqual(evidence.legacyValidationContext, {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    mainCommit: '57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff',
    relationContract: 'data/contracts/hero-awakening-materials.v1.json#relationContract/heroAwaken',
    summaryArtifact: 'data/validation/hero-awakening-materials-summary.v1.json',
    summaryStatus: 'PASS',
    summaryScope: '267 upstream Hero IDs; 267 stage-I definitions; 257 defined and 10 undefined awakening entries; this aggregate status alone does not establish Hero 15 values.',
    producer: 'scripts/build_hero_awakening_materials.cjs',
    validator: 'scripts/validate_hero_awakening_materials.cjs',
    relationRule: 'upstream heroId resolves to ConfigDataAwakenInfo.ID by exact numeric equality',
    reuseBoundary: 'Legacy validation is supporting context only; this claim\'s values and endpoints were re-read from the fixed ConfigData Git blobs below.',
  }, 'Legacy contract or validation scope mismatch');
  assert.deepEqual(evidence.sourceRecords.awakenInfo, {
    path: 'data/configdata/ConfigDataAwakenInfo.json',
    blobSha1: '7593f77f0fa0aafac8850ee3fc2b093dd499bbcf',
    sha256: '7ac3ac7eba676fd7c5c8b4a4785b988a6cd556ffb1f6e184cca88fa1d5f3a1f4',
    recordCount: 283,
    sourceArrayIndex: 13,
    recordLocator: 'ConfigDataAwakenInfo#ID=15',
    fieldLocator: 'ConfigDataAwakenInfo#ID=15',
    fields: {
      ID: 15,
      Awaken1LevelID: 1015,
      Awaken1Material: EXPECTED_STAGE1_GOODS,
      Awaken2Unlock: true,
      Awaken2LevelID: 2015,
      Level2SkillID: 12350,
      Awaken2Material: EXPECTED_STAGE2_GOODS,
    },
  }, 'AwakenInfo source pin, record, or raw fields mismatch');
  assert.deepEqual(evidence.sourceRecords.awakenLevelEndpoints, {
    path: 'data/configdata/ConfigDataAwakenLevelInfo.json',
    blobSha1: 'cce2eea928ecfc9e09b03e9f694411af4db69da4',
    sha256: '370ea380cb6f78495e7ad327afd8794d5fa44616865c578627175c30aac7be16',
    recordCount: 566,
    records: [
      { sourceArrayIndex: 13, recordLocator: 'ConfigDataAwakenLevelInfo#ID=1015', fields: { ID: 1015 } },
      { sourceArrayIndex: 296, recordLocator: 'ConfigDataAwakenLevelInfo#ID=2015', fields: { ID: 2015 } },
    ],
  }, 'AwakenLevel endpoint evidence mismatch');
  assert.deepEqual(evidence.sourceRecords.skillEndpoint, {
    path: 'data/configdata/ConfigDataSkillInfo.json',
    blobSha1: 'dbd7f8f94702bb43d2ceb0091e9755c9aebaed19',
    sha256: '2ff6d67e8c010037597928bccd2dc7b4b9abc0d2a78c9705d816c8218df3e741',
    recordCount: 27198,
    records: [{ sourceArrayIndex: 2492, recordLocator: 'ConfigDataSkillInfo#ID=12350', fields: { ID: 12350 } }],
    limitation: 'Only the referenced Skill ID endpoint is checked here. Skill Name, Description, identity admission, acquisition, equip, and combat semantics are outside this claim.',
  }, 'Awakening Skill endpoint evidence mismatch');
  assert.deepEqual(evidence.sourceRecords.itemEndpoints, {
    path: 'data/configdata/ConfigDataItemInfo.json',
    blobSha1: 'fd34c0a83bd403c1fd01d34f3439e4c24a794f5e',
    sha256: '99a037c766aeb9f1342f8033897d6786b88060126495fd201c0db1fcac761683',
    recordCount: 2250,
    records: EXPECTED_ITEM_ENDPOINTS,
    limitation: 'Only exact Item ID endpoints for GoodsType=6 entries are checked. Item identities and acquisition/display details are not admitted.',
  }, 'Awakening material Item endpoint evidence mismatch');
  check(evidence.interpretation.evidenceClass === 'A_DIRECT_SOURCE_REFERENCE', 'Awakening Evidence Class mismatch');
  check(evidence.interpretation.transformation.includes('preserve stage, Skill, and Goods fields in source order'), 'Awakening transformation missing source-order preservation');
  check(evidence.interpretation.rawAwaken2Unlock.includes('not used as a gate'), 'Awaken2Unlock boundary missing');
  check(evidence.interpretation.limitation.includes('No claim is made about actual awakening availability'), 'Awakening semantic limitation missing');

  assert.deepEqual(Object.keys(canonical).sort(), ['records', 'schemaVersion', 'scope'].sort(), 'Awakening Canonical schema drift');
  check(canonical.schemaVersion === 1 && canonical.records.length === 1, 'Awakening Canonical population mismatch');
  const itemRef = (sourceIndex, itemId, count, endpointIndex) => ({
    sourceIndex, goodsType: 6, itemId, count, endpointNamespace: 'ConfigDataItemInfo.ID',
    endpointProvenance: `${EVIDENCE_PATH}#sourceRecords/itemEndpoints/records/${endpointIndex}`,
  });
  const expectedRecord = {
    heroId: 15,
    awakenInfoId: 15,
    awakeningSourceNamespace: 'ConfigDataAwakenInfo.ID',
    stage1LevelReference: {
      sourceField: 'Awaken1LevelID', levelId: 1015, endpointNamespace: 'ConfigDataAwakenLevelInfo.ID',
      evidenceProvenance: `${EVIDENCE_PATH}#sourceRecords/awakenInfo/fields/Awaken1LevelID`,
      endpointProvenance: `${EVIDENCE_PATH}#sourceRecords/awakenLevelEndpoints/records/0`,
    },
    stage1SourceGoods: [itemRef(0, 3253, 5, 0), itemRef(1, 3249, 8, 1), itemRef(2, 3247, 8, 2)],
    stage2LevelReference: {
      sourceField: 'Awaken2LevelID', levelId: 2015, endpointNamespace: 'ConfigDataAwakenLevelInfo.ID',
      evidenceProvenance: `${EVIDENCE_PATH}#sourceRecords/awakenInfo/fields/Awaken2LevelID`,
      endpointProvenance: `${EVIDENCE_PATH}#sourceRecords/awakenLevelEndpoints/records/1`,
    },
    stage2SkillReference: {
      sourceField: 'Level2SkillID', skillId: 12350, endpointNamespace: 'ConfigDataSkillInfo.ID',
      evidenceProvenance: `${EVIDENCE_PATH}#sourceRecords/awakenInfo/fields/Level2SkillID`,
      endpointProvenance: `${EVIDENCE_PATH}#sourceRecords/skillEndpoint/records/0`,
    },
    stage2SourceGoods: [itemRef(0, 3260, 5, 3), itemRef(1, 3256, 12, 4), itemRef(2, 3254, 12, 5)],
    evidenceProvenance: `${EVIDENCE_PATH}#sourceRecords/awakenInfo`,
  };
  assert.deepEqual(canonical.records, [expectedRecord], 'Awakening references, raw Goods, order, or provenance mismatch');
  const forbidden = ['unlock', 'consume', 'acquire', 'equip', 'combat', 'effect', 'publication', 'available', 'completion'];
  check(!canonical.records.some(row => Object.keys(row).some(key => forbidden.some(term => key.toLowerCase().includes(term)))), 'Out-of-scope Awakening semantic field found');
  return { heroId: 15, sourceAwakenInfoId: 15, stageReferences: 2, skillReferences: 1, sourceGoodsEntries: 6, awakeningSkillIdentityAdmitted: false, unlockOrConsumptionSemantics: false, publication: false };
}

const PILOT_PATH = 'evidence/source/awakening/hero-awakening-references-pilot-4-19-44.v1.json';
const NEXT_PATH = 'evidence/source/awakening/hero-awakening-references-1-3-5-6-7.v1.json';
const REGISTRY_PATH = 'canonical/hero-identities.v1.json';
const OWNER_SCOPE = 'Internal source-linked Awakening references for Heroes 15, 4, 19, 44, 1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, and 18. Stage, Skill, and Goods values are ordered source references.';

// Physical rows in the pinned files. Each Goods entry is [Item ID, Count, ItemInfo row].
const pilotHeroes = [
  {
    heroId: 4, registryIndex: 2, awakenIndex: 2, Awaken2Unlock: true, skill: [12155, 2218],
    levels: [[1004, 2], [2004, 285]],
    goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]],
  },
  {
    heroId: 19, registryIndex: 17, awakenIndex: 17,
    levels: [[1019, 17], [2019, 300]],
    goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]],
  },
  {
    heroId: 44, registryIndex: 42, awakenIndex: 42, skill: [13152, 3228],
    levels: [[1044, 42], [2044, 325]],
    goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]],
  },
];

const nextHeroes = [
  {
    heroId: 1, registryIndex: 0, awakenIndex: 0, Awaken2Unlock: true, skill: [12064, 2108],
    levels: [[1001, 0], [2001, 283]],
    goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]],
  },
  {
    heroId: 3, registryIndex: 1, awakenIndex: 1, Awaken2Unlock: true, skill: [12300, 2426],
    levels: [[1003, 1], [2003, 284]],
    goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]],
  },
  {
    heroId: 5, registryIndex: 3, awakenIndex: 3, Awaken2Unlock: true, skill: [12078, 2125],
    levels: [[1005, 3], [2005, 286]],
    goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]],
  },
  {
    heroId: 6, registryIndex: 4, awakenIndex: 4, Awaken2Unlock: true, skill: [12079, 2126],
    levels: [[1006, 4], [2006, 287]],
    goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]],
  },
  {
    heroId: 7, registryIndex: 5, awakenIndex: 5, Awaken2Unlock: true, skill: [12263, 2371],
    levels: [[1007, 5], [2007, 288]],
    goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]],
  },
];

const pilotPacket = { name: 'pilot', path: PILOT_PATH, heroes: pilotHeroes };
const nextPacket = { name: 'next', path: NEXT_PATH, heroes: nextHeroes };
const followupPacket = { name: 'followup', path: 'evidence/source/awakening/hero-awakening-references-8-18.v1.json', heroes: [
  { heroId: 8, registryIndex: 6, awakenIndex: 6, Awaken2Unlock: true, skill: [12119, 2174], levels: [[1008, 6], [2008, 289]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 9, registryIndex: 7, awakenIndex: 7, Awaken2Unlock: true, skill: [12316, 2442], levels: [[1009, 7], [2009, 290]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 10, registryIndex: 8, awakenIndex: 8, Awaken2Unlock: true, skill: [12109, 2163], levels: [[1010, 8], [2010, 291]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 11, registryIndex: 9, awakenIndex: 9, Awaken2Unlock: true, skill: [12346, 2487], levels: [[1011, 9], [2011, 292]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 12, registryIndex: 10, awakenIndex: 10, Awaken2Unlock: true, skill: [12398, 2543], levels: [[1012, 10], [2012, 293]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 13, registryIndex: 11, awakenIndex: 11, Awaken2Unlock: true, skill: [12111, 2166], levels: [[1013, 11], [2013, 294]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 14, registryIndex: 12, awakenIndex: 12, Awaken2Unlock: true, skill: [12076, 2123], levels: [[1014, 12], [2014, 295]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 16, registryIndex: 14, awakenIndex: 14, Awaken2Unlock: true, skill: [12286, 2411], levels: [[1016, 14], [2016, 297]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 17, registryIndex: 15, awakenIndex: 15, Awaken2Unlock: true, skill: [12209, 2286], levels: [[1017, 15], [2017, 298]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 18, registryIndex: 16, awakenIndex: 16, Awaken2Unlock: true, skill: [12131, 2187], levels: [[1018, 16], [2018, 299]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
] };
const approvedPackets = [pilotPacket, nextPacket, followupPacket];

const endpoint = ([ID, sourceArrayIndex]) => ({ ID, sourceArrayIndex });

function validatePacketHero(hero, approved, registry, path, index) {
  const { heroId, registryIndex, awakenIndex, levels, goods, skill } = approved;
  const registryProvenance = `${REGISTRY_PATH}#/records/${registryIndex}/heroId`;
  check(registry.records[registryIndex]?.heroId === heroId &&
    registry.records.filter(row => row.heroId === heroId).length === 1, `Registry join differs for Hero ${heroId}`);
  check(hero.heroId === heroId && hero.registryProvenance === registryProvenance &&
    hero.awakenInfo?.sourceArrayIndex === awakenIndex, `AwakenInfo row binding differs for Hero ${heroId}`);

  const fields = hero.awakenInfo.fields;
  const expectedFields = { ID: heroId };
  for (const [stageIndex, [levelId]] of levels.entries()) {
    const stage = stageIndex + 1;
    expectedFields[`Awaken${stage}LevelID`] = levelId;
    expectedFields[`Awaken${stage}Material`] = goods[stageIndex].map(([Id, Count]) => ({ GoodsType: 6, Id, Count }));
  }
  if (skill) expectedFields.Level2SkillID = skill[0];
  if (Object.hasOwn(approved, 'Awaken2Unlock')) expectedFields.Awaken2Unlock = approved.Awaken2Unlock;
  assert.deepEqual(fields, expectedFields, `AwakenInfo source fields or ordered Goods differ for Hero ${heroId}`);

  // For repeated items, keep one endpoint at each source position.
  const expectedHero = {
    heroId, registryProvenance, awakenInfo: { sourceArrayIndex: awakenIndex, fields: expectedFields },
    levelEndpoints: levels.map(endpoint),
    itemEndpoints: goods.flat().map(([ID, , sourceArrayIndex]) => ({ ID, sourceArrayIndex })),
  };
  if (skill) expectedHero.skillEndpoint = endpoint(skill);
  assert.deepEqual(hero, expectedHero, `Awakening evidence shape or physical endpoints differ for Hero ${heroId}`);

  const prefix = `${path}#/heroes/${index}`;
  const record = { heroId, awakenInfoId: fields.ID, awakeningSourceNamespace: 'ConfigDataAwakenInfo.ID' };
  let itemIndex = 0;
  for (const [stageIndex] of levels.entries()) {
    const stage = stageIndex + 1;
    const sourceField = `Awaken${stage}LevelID`;
    record[`stage${stage}LevelReference`] = {
      sourceField, levelId: fields[sourceField], endpointNamespace: 'ConfigDataAwakenLevelInfo.ID',
      evidenceProvenance: `${prefix}/awakenInfo/fields/${sourceField}`,
      endpointProvenance: `${prefix}/levelEndpoints/${stageIndex}`,
    };
    record[`stage${stage}SourceGoods`] = fields[`Awaken${stage}Material`].map(({ GoodsType, Id, Count }, sourceIndex) => ({
      sourceIndex, goodsType: GoodsType, itemId: Id, count: Count, endpointNamespace: 'ConfigDataItemInfo.ID',
      endpointProvenance: `${prefix}/itemEndpoints/${itemIndex++}`,
    }));
  }
  if (Object.hasOwn(fields, 'Level2SkillID')) {
    record.stage2SkillReference = {
      sourceField: 'Level2SkillID', skillId: fields.Level2SkillID, endpointNamespace: 'ConfigDataSkillInfo.ID',
      evidenceProvenance: `${prefix}/awakenInfo/fields/Level2SkillID`, endpointProvenance: `${prefix}/skillEndpoint`,
    };
  }
  record.evidenceProvenance = `${prefix}/awakenInfo`;
  return record;
}

export async function validateHero15AwakeningReferences(root = process.cwd()) {
  const read = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [evidence, canonical, registry] = await Promise.all([
    read(EVIDENCE_PATH), read(CANONICAL_PATH), read(REGISTRY_PATH),
  ]);
  const heroIds = [15, ...approvedPackets.flatMap(packet => packet.heroes.map(hero => hero.heroId))];
  check(new Set(heroIds).size === heroIds.length, 'Duplicate approved Awakening Hero');
  check(new Set(approvedPackets.map(packet => packet.path)).size === approvedPackets.length, 'Duplicate approved Awakening packet');
  assert.deepEqual(canonical.records.map(row => row.heroId), heroIds,
    'Awakening Canonical Hero order or population differs');
  const result = validateHero15AwakeningReferencesData({ evidence, canonical: { ...canonical, records: [canonical.records[0]] } });
  assert.equal(canonical.scope, OWNER_SCOPE, 'Awakening Canonical scope differs');

  // The Hero 15 validator above authenticates these four file pins against its fixed snapshot.
  const sourceFiles = {};
  for (const key of ['awakenInfo', 'awakenLevelEndpoints', 'skillEndpoint', 'itemEndpoints']) {
    const { path, blobSha1, sha256, recordCount } = evidence.sourceRecords[key];
    sourceFiles[key] = { path, blobSha1, sha256, recordCount };
  }
  const expected = [];
  const summaries = [];
  for (const { name, path, heroes } of approvedPackets) {
    const packet = await read(path);
    assert.deepEqual(Object.keys(packet).sort(), ['heroes', 'schemaVersion', 'sourceFiles', 'sourceSnapshot'], `Awakening ${name} schema differs`);
    assert.equal(packet.schemaVersion, 1, `Awakening ${name} version differs`);
    assert.deepEqual(packet.sourceSnapshot, evidence.sourceSnapshot, `Awakening ${name} source snapshot differs`);
    assert.deepEqual(packet.sourceFiles, sourceFiles, `Awakening ${name} source pins differ`);
    assert.deepEqual(packet.heroes.map(hero => hero.heroId), heroes.map(hero => hero.heroId), `Awakening ${name} Hero order differs`);
    const records = heroes.map((approved, index) => validatePacketHero(packet.heroes[index], approved, registry, path, index));
    expected.push(...records);
    const goodsCount = records.reduce((count, record) => count + record.stage1SourceGoods.length + record.stage2SourceGoods.length, 0);
    const skillCount = records.filter(record => Object.hasOwn(record, 'stage2SkillReference')).length;
    summaries.push(`Awakening ${name}: PASS (Heroes=${records.length}, levels=${records.length * 2}, Goods=${goodsCount}, Skills=${skillCount}) ${path}`);
  }
  assert.deepEqual(canonical.records.slice(1), expected, 'Ordered Awakening references or provenance differ');
  process.stdout.write('Hero 15 Awakening source references: PASS (2 level endpoints, 1 Skill reference, 6 ordered source Goods entries; no unlock, consumption, or publication semantics admitted)\n');
  for (const summary of summaries) console.log(summary);
  return result;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await validateHero15AwakeningReferences();
