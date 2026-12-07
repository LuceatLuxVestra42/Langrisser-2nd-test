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
const OWNER_SCOPE = 'Internal source-linked Awakening references for the existing 69 Heroes and the 50 Heroes in the 74-126 packet. Stage, Skill, and Goods values are ordered source references.';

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
const raw50Packet = { name: 'raw50', path: 'evidence/source/awakening/hero-awakening-references-20-73.v1.json', heroes: [
  { heroId: 20, registryIndex: 18, awakenIndex: 18, Awaken2Unlock: true, skill: [12085, 2133], levels: [[1020, 18], [2020, 301]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 21, registryIndex: 19, awakenIndex: 19, Awaken2Unlock: true, skill: [12277, 2396], levels: [[1021, 19], [2021, 302]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 22, registryIndex: 20, awakenIndex: 20, levels: [[1022, 20], [2022, 303]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 23, registryIndex: 21, awakenIndex: 21, levels: [[1023, 21], [2023, 304]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 24, registryIndex: 22, awakenIndex: 22, levels: [[1024, 22], [2024, 305]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 25, registryIndex: 23, awakenIndex: 23, Awaken2Unlock: true, skill: [12154, 2217], levels: [[1025, 23], [2025, 306]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 26, registryIndex: 24, awakenIndex: 24, Awaken2Unlock: true, skill: [12054, 2097], levels: [[1026, 24], [2026, 307]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 27, registryIndex: 25, awakenIndex: 25, Awaken2Unlock: true, skill: [12120, 2175], levels: [[1027, 25], [2027, 308]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 28, registryIndex: 26, awakenIndex: 26, Awaken2Unlock: true, skill: [12207, 2283], levels: [[1028, 26], [2028, 309]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 29, registryIndex: 27, awakenIndex: 27, Awaken2Unlock: true, skill: [12370, 2513], levels: [[1029, 27], [2029, 310]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 30, registryIndex: 28, awakenIndex: 28, Awaken2Unlock: true, skill: [12089, 2138], levels: [[1030, 28], [2030, 311]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 31, registryIndex: 29, awakenIndex: 29, Awaken2Unlock: true, skill: [12334, 2469], levels: [[1031, 29], [2031, 312]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 32, registryIndex: 30, awakenIndex: 30, Awaken2Unlock: true, skill: [12264, 2376], levels: [[1032, 30], [2032, 313]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 33, registryIndex: 31, awakenIndex: 31, Awaken2Unlock: true, skill: [12345, 2486], levels: [[1033, 31], [2033, 314]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 34, registryIndex: 32, awakenIndex: 32, Awaken2Unlock: true, skill: [12317, 2445], levels: [[1034, 32], [2034, 315]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 35, registryIndex: 33, awakenIndex: 33, Awaken2Unlock: true, skill: [12396, 2541], levels: [[1035, 33], [2035, 316]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 36, registryIndex: 34, awakenIndex: 34, Awaken2Unlock: true, skill: [12323, 2453], levels: [[1036, 34], [2036, 317]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 37, registryIndex: 35, awakenIndex: 35, Awaken2Unlock: true, skill: [12082, 2130], levels: [[1037, 35], [2037, 318]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 38, registryIndex: 36, awakenIndex: 36, Awaken2Unlock: true, skill: [12065, 2109], levels: [[1038, 36], [2038, 319]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 39, registryIndex: 37, awakenIndex: 37, Awaken2Unlock: true, skill: [12161, 2227], levels: [[1039, 37], [2039, 320]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 40, registryIndex: 38, awakenIndex: 38, Awaken2Unlock: true, skill: [12397, 2542], levels: [[1040, 38], [2040, 321]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 41, registryIndex: 39, awakenIndex: 39, levels: [[1041, 39], [2041, 322]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 42, registryIndex: 40, awakenIndex: 40, levels: [[1042, 40], [2042, 323]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 43, registryIndex: 41, awakenIndex: 41, levels: [[1043, 41], [2043, 324]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 45, registryIndex: 43, awakenIndex: 43, levels: [[1045, 43], [2045, 326]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 47, registryIndex: 44, awakenIndex: 45, levels: [[1047, 45], [2047, 328]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 48, registryIndex: 45, awakenIndex: 46, levels: [[1048, 46], [2048, 329]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 49, registryIndex: 46, awakenIndex: 47, Awaken2Unlock: true, skill: [12371, 2514], levels: [[1049, 47], [2049, 330]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 51, registryIndex: 47, awakenIndex: 49, Awaken2Unlock: true, skill: [12212, 2292], levels: [[1051, 49], [2051, 332]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 52, registryIndex: 48, awakenIndex: 50, Awaken2Unlock: true, skill: [12087, 2135], levels: [[1052, 50], [2052, 333]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 53, registryIndex: 49, awakenIndex: 51, Awaken2Unlock: true, skill: [12170, 2238], levels: [[1053, 51], [2053, 334]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 54, registryIndex: 50, awakenIndex: 52, Awaken2Unlock: true, skill: [12285, 2410], levels: [[1054, 52], [2054, 335]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 55, registryIndex: 51, awakenIndex: 53, Awaken2Unlock: true, skill: [12086, 2134], levels: [[1055, 53], [2055, 336]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 56, registryIndex: 52, awakenIndex: 54, Awaken2Unlock: true, skill: [12067, 2111], levels: [[1056, 54], [2056, 337]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 57, registryIndex: 53, awakenIndex: 55, Awaken2Unlock: true, skill: [12083, 2131], levels: [[1057, 55], [2057, 338]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 58, registryIndex: 54, awakenIndex: 56, Awaken2Unlock: true, skill: [12335, 2470], levels: [[1058, 56], [2058, 339]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 59, registryIndex: 55, awakenIndex: 57, Awaken2Unlock: true, skill: [12146, 2207], levels: [[1059, 57], [2059, 340]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 60, registryIndex: 56, awakenIndex: 58, Awaken2Unlock: true, skill: [12159, 2222], levels: [[1060, 58], [2060, 341]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 61, registryIndex: 57, awakenIndex: 59, Awaken2Unlock: true, skill: [12233, 2323], levels: [[1061, 59], [2061, 342]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 62, registryIndex: 58, awakenIndex: 60, Awaken2Unlock: true, skill: [12274, 2392], levels: [[1062, 60], [2062, 343]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 63, registryIndex: 59, awakenIndex: 61, Awaken2Unlock: true, skill: [12130, 2186], levels: [[1063, 61], [2063, 344]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 64, registryIndex: 60, awakenIndex: 62, Awaken2Unlock: true, skill: [12208, 2285], levels: [[1064, 62], [2064, 345]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 65, registryIndex: 61, awakenIndex: 63, Awaken2Unlock: true, skill: [12254, 2356], levels: [[1065, 63], [2065, 346]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 66, registryIndex: 62, awakenIndex: 64, Awaken2Unlock: true, skill: [12193, 2264], levels: [[1066, 64], [2066, 347]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 67, registryIndex: 63, awakenIndex: 65, Awaken2Unlock: true, skill: [12236, 2331], levels: [[1067, 65], [2067, 348]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 69, registryIndex: 64, awakenIndex: 67, Awaken2Unlock: true, skill: [12077, 2124], levels: [[1069, 67], [2069, 350]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 70, registryIndex: 65, awakenIndex: 68, Awaken2Unlock: true, skill: [12160, 2226], levels: [[1070, 68], [2070, 351]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 71, registryIndex: 66, awakenIndex: 69, Awaken2Unlock: true, skill: [12110, 2165], levels: [[1071, 69], [2071, 352]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 72, registryIndex: 67, awakenIndex: 70, Awaken2Unlock: true, skill: [12336, 2471], levels: [[1072, 70], [2072, 353]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 73, registryIndex: 68, awakenIndex: 71, Awaken2Unlock: true, skill: [12235, 2330], levels: [[1073, 71], [2073, 354]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
] };
const raw50bPacket = { name: 'raw50b', path: 'evidence/source/awakening/hero-awakening-references-74-126.v1.json', heroes: [
  { heroId: 74, registryIndex: 69, awakenIndex: 72, Awaken2Unlock: true, skill: [12256, 2358], levels: [[1074, 72], [2074, 355]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 75, registryIndex: 70, awakenIndex: 73, Awaken2Unlock: true, skill: [12171, 2239], levels: [[1075, 73], [2075, 356]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 76, registryIndex: 71, awakenIndex: 74, Awaken2Unlock: true, skill: [12234, 2324], levels: [[1076, 74], [2076, 357]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 77, registryIndex: 72, awakenIndex: 75, Awaken2Unlock: true, skill: [12347, 2488], levels: [[1077, 75], [2077, 358]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 78, registryIndex: 73, awakenIndex: 76, Awaken2Unlock: true, skill: [12299, 2425], levels: [[1078, 76], [2078, 359]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 79, registryIndex: 74, awakenIndex: 77, Awaken2Unlock: true, skill: [12132, 2188], levels: [[1079, 77], [2079, 360]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 80, registryIndex: 75, awakenIndex: 78, Awaken2Unlock: true, skill: [12084, 2132], levels: [[1080, 78], [2080, 361]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 81, registryIndex: 76, awakenIndex: 79, Awaken2Unlock: true, skill: [12214, 2294], levels: [[1081, 79], [2081, 362]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 82, registryIndex: 77, awakenIndex: 80, Awaken2Unlock: true, skill: [12088, 2136], levels: [[1082, 80], [2082, 363]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 83, registryIndex: 78, awakenIndex: 81, Awaken2Unlock: true, skill: [12194, 2265], levels: [[1083, 81], [2083, 364]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 84, registryIndex: 79, awakenIndex: 82, Awaken2Unlock: true, skill: [12121, 2176], levels: [[1084, 82], [2084, 365]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 85, registryIndex: 80, awakenIndex: 83, Awaken2Unlock: true, skill: [12156, 2219], levels: [[1085, 83], [2085, 366]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 86, registryIndex: 81, awakenIndex: 84, Awaken2Unlock: true, skill: [12265, 2379], levels: [[1086, 84], [2086, 367]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 87, registryIndex: 82, awakenIndex: 85, Awaken2Unlock: true, skill: [12213, 2293], levels: [[1087, 85], [2087, 368]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 88, registryIndex: 83, awakenIndex: 86, Awaken2Unlock: true, skill: [12169, 2237], levels: [[1088, 86], [2088, 369]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 89, registryIndex: 84, awakenIndex: 87, Awaken2Unlock: true, skill: [12273, 2391], levels: [[1089, 87], [2089, 370]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 91, registryIndex: 85, awakenIndex: 88, Awaken2Unlock: true, skill: [12145, 2205], levels: [[1091, 88], [2091, 371]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 92, registryIndex: 86, awakenIndex: 89, Awaken2Unlock: true, skill: [12237, 2332], levels: [[1092, 89], [2092, 372]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 93, registryIndex: 87, awakenIndex: 90, Awaken2Unlock: true, skill: [12255, 2357], levels: [[1093, 90], [2093, 373]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 94, registryIndex: 88, awakenIndex: 91, Awaken2Unlock: true, skill: [12298, 2424], levels: [[1094, 91], [2094, 374]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 95, registryIndex: 89, awakenIndex: 92, Awaken2Unlock: true, skill: [12372, 2515], levels: [[1095, 92], [2095, 375]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 96, registryIndex: 90, awakenIndex: 93, Awaken2Unlock: true, skill: [12351, 2493], levels: [[1096, 93], [2096, 376]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 97, registryIndex: 91, awakenIndex: 94, Awaken2Unlock: true, skill: [12117, 2172], levels: [[1097, 94], [2097, 377]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 98, registryIndex: 92, awakenIndex: 95, Awaken2Unlock: true, skill: [12253, 2352], levels: [[1098, 95], [2098, 378]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99, registryIndex: 93, awakenIndex: 96, Awaken2Unlock: true, skill: [12206, 2280], levels: [[1099, 96], [2099, 379]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 100, registryIndex: 94, awakenIndex: 97, Awaken2Unlock: true, skill: [12205, 2278], levels: [[1100, 97], [2100, 380]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 101, registryIndex: 95, awakenIndex: 98, Awaken2Unlock: true, skill: [12168, 2235], levels: [[1101, 98], [2101, 381]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 102, registryIndex: 96, awakenIndex: 99, Awaken2Unlock: true, skill: [12165, 2231], levels: [[1102, 99], [2102, 382]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 103, registryIndex: 97, awakenIndex: 100, Awaken2Unlock: true, skill: [12118, 2173], levels: [[1103, 100], [2103, 383]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 104, registryIndex: 98, awakenIndex: 101, Awaken2Unlock: true, skill: [12343, 2483], levels: [[1104, 101], [2104, 384]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 105, registryIndex: 99, awakenIndex: 102, Awaken2Unlock: true, skill: [12322, 2450], levels: [[1105, 102], [2105, 385]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 106, registryIndex: 100, awakenIndex: 103, Awaken2Unlock: true, skill: [12315, 2441], levels: [[1106, 103], [2106, 386]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 108, registryIndex: 101, awakenIndex: 105, Awaken2Unlock: true, skill: [12262, 2367], levels: [[1108, 105], [2108, 388]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 109, registryIndex: 102, awakenIndex: 106, Awaken2Unlock: true, skill: [12284, 2407], levels: [[1109, 106], [2109, 389]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 110, registryIndex: 103, awakenIndex: 107, Awaken2Unlock: true, skill: [12107, 2159], levels: [[1110, 107], [2110, 390]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 111, registryIndex: 104, awakenIndex: 108, Awaken2Unlock: true, skill: [12108, 2162], levels: [[1111, 108], [2111, 391]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 112, registryIndex: 105, awakenIndex: 109, Awaken2Unlock: true, skill: [12268, 2382], levels: [[1112, 109], [2112, 392]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 113, registryIndex: 106, awakenIndex: 110, Awaken2Unlock: true, skill: [12221, 2305], levels: [[1113, 110], [2113, 393]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 114, registryIndex: 107, awakenIndex: 111, Awaken2Unlock: true, skill: [12222, 2306], levels: [[1114, 111], [2114, 394]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 115, registryIndex: 108, awakenIndex: 112, Awaken2Unlock: true, skill: [12157, 2220], levels: [[1115, 112], [2115, 395]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 116, registryIndex: 109, awakenIndex: 113, Awaken2Unlock: true, skill: [12158, 2221], levels: [[1116, 113], [2116, 396]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 118, registryIndex: 110, awakenIndex: 115, Awaken2Unlock: true, skill: [12309, 2435], levels: [[1118, 115], [2118, 398]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 119, registryIndex: 111, awakenIndex: 116, Awaken2Unlock: true, skill: [12310, 2436], levels: [[1119, 116], [2119, 399]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 120, registryIndex: 112, awakenIndex: 117, Awaken2Unlock: true, skill: [12175, 2243], levels: [[1120, 117], [2120, 400]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 121, registryIndex: 113, awakenIndex: 118, Awaken2Unlock: true, skill: [12178, 2246], levels: [[1121, 118], [2121, 401]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 122, registryIndex: 114, awakenIndex: 119, Awaken2Unlock: true, skill: [12231, 2316], levels: [[1122, 119], [2122, 402]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 123, registryIndex: 115, awakenIndex: 120, Awaken2Unlock: true, skill: [12232, 2319], levels: [[1123, 120], [2123, 403]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 124, registryIndex: 116, awakenIndex: 121, Awaken2Unlock: true, skill: [12327, 2460], levels: [[1124, 121], [2124, 404]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 125, registryIndex: 117, awakenIndex: 122, Awaken2Unlock: true, skill: [12128, 2184], levels: [[1125, 122], [2125, 405]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 126, registryIndex: 118, awakenIndex: 123, Awaken2Unlock: true, skill: [12272, 2389], levels: [[1126, 123], [2126, 406]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
] };
const approvedPackets = [pilotPacket, nextPacket, followupPacket, raw50Packet, raw50bPacket];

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
