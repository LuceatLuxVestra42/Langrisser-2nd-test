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
const OWNER_SCOPE = 'Internal source-linked Awakening references for the existing 219 Heroes and the 48 Heroes in the 99240-99287 packet. Stage, Skill, and Goods values are ordered source references.';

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
const raw50cPacket = { name: 'raw50c', path: 'evidence/source/awakening/hero-awakening-references-127-99189.v1.json', heroes: [
  { heroId: 127, registryIndex: 119, awakenIndex: 124, Awaken2Unlock: true, skill: [12129, 2185], levels: [[1127, 124], [2127, 407]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 129, registryIndex: 120, awakenIndex: 126, Awaken2Unlock: true, skill: [12415, 2567], levels: [[1129, 126], [2129, 409]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 130, registryIndex: 121, awakenIndex: 127, Awaken2Unlock: true, skill: [12416, 2568], levels: [[1130, 127], [2130, 410]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 131, registryIndex: 122, awakenIndex: 128, Awaken2Unlock: true, skill: [12144, 2204], levels: [[1131, 128], [2131, 411]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 132, registryIndex: 123, awakenIndex: 129, Awaken2Unlock: true, skill: [12143, 2203], levels: [[1132, 129], [2132, 412]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 133, registryIndex: 124, awakenIndex: 130, Awaken2Unlock: true, skill: [12142, 2201], levels: [[1133, 130], [2133, 413]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 134, registryIndex: 125, awakenIndex: 131, Awaken2Unlock: true, skill: [12192, 2260], levels: [[1134, 131], [2134, 414]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 135, registryIndex: 126, awakenIndex: 132, Awaken2Unlock: true, skill: [12190, 2258], levels: [[1135, 132], [2135, 415]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 136, registryIndex: 127, awakenIndex: 133, Awaken2Unlock: true, skill: [12191, 2259], levels: [[1136, 133], [2136, 416]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 137, registryIndex: 128, awakenIndex: 134, Awaken2Unlock: true, skill: [12246, 2342], levels: [[1137, 134], [2137, 417]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 138, registryIndex: 129, awakenIndex: 135, Awaken2Unlock: true, skill: [12247, 2343], levels: [[1138, 135], [2138, 418]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 139, registryIndex: 130, awakenIndex: 136, Awaken2Unlock: true, skill: [12248, 2344], levels: [[1139, 136], [2139, 419]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 140, registryIndex: 131, awakenIndex: 137, Awaken2Unlock: true, skill: [12296, 2422], levels: [[1140, 137], [2140, 420]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 141, registryIndex: 132, awakenIndex: 138, Awaken2Unlock: true, skill: [12287, 2412], levels: [[1141, 138], [2141, 421]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 142, registryIndex: 133, awakenIndex: 139, Awaken2Unlock: true, skill: [12297, 2423], levels: [[1142, 139], [2142, 422]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 143, registryIndex: 134, awakenIndex: 140, Awaken2Unlock: true, skill: [12361, 2503], levels: [[1143, 140], [2143, 423]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 144, registryIndex: 135, awakenIndex: 141, Awaken2Unlock: true, skill: [12362, 2505], levels: [[1144, 141], [2144, 424]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 145, registryIndex: 136, awakenIndex: 142, Awaken2Unlock: true, skill: [12363, 2506], levels: [[1145, 142], [2145, 425]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 146, registryIndex: 137, awakenIndex: 143, Awaken2Unlock: true, skill: [12433, 2590], levels: [[1146, 143], [2146, 426]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 147, registryIndex: 138, awakenIndex: 144, Awaken2Unlock: true, skill: [12434, 2592], levels: [[1147, 144], [2147, 427]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 148, registryIndex: 139, awakenIndex: 145, Awaken2Unlock: true, skill: [12435, 2594], levels: [[1148, 145], [2148, 428]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99161, registryIndex: 140, awakenIndex: 146, Awaken2Unlock: true, skill: [12283, 2406], levels: [[1161, 146], [2161, 429]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99162, registryIndex: 141, awakenIndex: 147, Awaken2Unlock: true, skill: [12333, 2467], levels: [[1162, 147], [2162, 430]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99163, registryIndex: 142, awakenIndex: 148, Awaken2Unlock: true, skill: [12344, 2485], levels: [[1163, 148], [2163, 431]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99164, registryIndex: 143, awakenIndex: 149, Awaken2Unlock: true, skill: [12373, 2516], levels: [[1164, 149], [2164, 432]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99165, registryIndex: 144, awakenIndex: 150, Awaken2Unlock: true, skill: [12382, 2525], levels: [[1165, 150], [2165, 433]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99166, registryIndex: 145, awakenIndex: 151, Awaken2Unlock: true, skill: [12367, 2510], levels: [[1166, 151], [2166, 434]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99167, registryIndex: 146, awakenIndex: 152, Awaken2Unlock: true, skill: [12407, 2555], levels: [[1167, 152], [2167, 435]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99168, registryIndex: 147, awakenIndex: 153, Awaken2Unlock: true, skill: [12395, 2540], levels: [[1168, 153], [2168, 436]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99169, registryIndex: 148, awakenIndex: 154, Awaken2Unlock: true, skill: [12386, 2529], levels: [[1169, 154], [2169, 437]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99170, registryIndex: 149, awakenIndex: 155, Awaken2Unlock: true, skill: [12404, 2552], levels: [[1170, 155], [2170, 438]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99171, registryIndex: 150, awakenIndex: 156, Awaken2Unlock: true, skill: [12405, 2553], levels: [[1171, 156], [2171, 439]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99172, registryIndex: 151, awakenIndex: 157, Awaken2Unlock: true, skill: [12421, 2573], levels: [[1172, 157], [2172, 440]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99173, registryIndex: 152, awakenIndex: 158, Awaken2Unlock: true, skill: [12422, 2575], levels: [[1173, 158], [2173, 441]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99174, registryIndex: 153, awakenIndex: 159, Awaken2Unlock: true, skill: [12440, 2602], levels: [[1174, 159], [2174, 442]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99175, registryIndex: 154, awakenIndex: 160, Awaken2Unlock: true, skill: [12441, 2605], levels: [[1175, 160], [2175, 443]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99176, registryIndex: 155, awakenIndex: 161, Awaken2Unlock: true, skill: [12447, 2619], levels: [[1176, 161], [2176, 444]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99177, registryIndex: 156, awakenIndex: 162, Awaken2Unlock: true, skill: [12446, 2618], levels: [[1177, 162], [2177, 445]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99178, registryIndex: 157, awakenIndex: 163, Awaken2Unlock: true, skill: [12452, 2624], levels: [[1178, 163], [2178, 446]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99179, registryIndex: 158, awakenIndex: 164, Awaken2Unlock: true, skill: [12453, 2625], levels: [[1179, 164], [2179, 447]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99180, registryIndex: 159, awakenIndex: 165, Awaken2Unlock: true, skill: [12460, 2632], levels: [[1180, 165], [2180, 448]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99181, registryIndex: 160, awakenIndex: 166, Awaken2Unlock: true, skill: [12461, 2633], levels: [[1181, 166], [2181, 449]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99182, registryIndex: 161, awakenIndex: 167, Awaken2Unlock: true, skill: [12467, 2640], levels: [[1182, 167], [2182, 450]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99183, registryIndex: 162, awakenIndex: 168, Awaken2Unlock: true, skill: [12464, 2636], levels: [[1183, 168], [2183, 451]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99184, registryIndex: 163, awakenIndex: 169, Awaken2Unlock: true, skill: [12571, 2644], levels: [[1184, 169], [2184, 452]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99185, registryIndex: 164, awakenIndex: 170, Awaken2Unlock: true, skill: [12474, 2647], levels: [[1185, 170], [2185, 453]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99186, registryIndex: 165, awakenIndex: 171, Awaken2Unlock: true, skill: [12475, 2648], levels: [[1186, 171], [2186, 454]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99187, registryIndex: 166, awakenIndex: 172, Awaken2Unlock: true, skill: [12482, 2658], levels: [[1187, 172], [2187, 455]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99188, registryIndex: 167, awakenIndex: 173, Awaken2Unlock: true, skill: [12485, 2675], levels: [[1188, 173], [2188, 456]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99189, registryIndex: 168, awakenIndex: 174, Awaken2Unlock: true, skill: [12488, 2679], levels: [[1189, 174], [2189, 457]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
] };
const raw50dPacket = { name: 'raw50d', path: 'evidence/source/awakening/hero-awakening-references-99190-99239.v1.json', heroes: [
  { heroId: 99190, registryIndex: 169, awakenIndex: 175, Awaken2Unlock: true, skill: [12491, 2682], levels: [[1190, 175], [2190, 458]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99191, registryIndex: 170, awakenIndex: 176, Awaken2Unlock: true, skill: [12495, 2687], levels: [[1191, 176], [2191, 459]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99192, registryIndex: 171, awakenIndex: 177, Awaken2Unlock: true, skill: [12498, 2690], levels: [[1192, 177], [2192, 460]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99193, registryIndex: 172, awakenIndex: 178, Awaken2Unlock: true, skill: [12505, 2698], levels: [[1193, 178], [2193, 461]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99194, registryIndex: 173, awakenIndex: 179, Awaken2Unlock: true, skill: [12523, 2707], levels: [[1194, 179], [2194, 462]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99195, registryIndex: 174, awakenIndex: 180, Awaken2Unlock: true, skill: [12509, 2703], levels: [[1195, 180], [2195, 463]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99196, registryIndex: 175, awakenIndex: 181, Awaken2Unlock: true, skill: [12526, 2710], levels: [[1196, 181], [2196, 464]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99197, registryIndex: 176, awakenIndex: 182, Awaken2Unlock: true, skill: [12531, 2716], levels: [[1197, 182], [2197, 465]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99198, registryIndex: 177, awakenIndex: 184, Awaken2Unlock: true, skill: [12542, 2734], levels: [[1198, 184], [2198, 467]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99199, registryIndex: 178, awakenIndex: 185, Awaken2Unlock: true, skill: [12535, 2723], levels: [[1199, 185], [2199, 468]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99200, registryIndex: 179, awakenIndex: 186, Awaken2Unlock: true, skill: [12552, 2746], levels: [[1200, 186], [2200, 469]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99201, registryIndex: 180, awakenIndex: 187, Awaken2Unlock: true, skill: [12545, 2737], levels: [[1201, 187], [2201, 470]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99202, registryIndex: 181, awakenIndex: 188, Awaken2Unlock: true, skill: [12549, 2742], levels: [[1202, 188], [2202, 471]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99203, registryIndex: 182, awakenIndex: 189, Awaken2Unlock: true, skill: [12559, 2753], levels: [[1203, 189], [2203, 472]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99204, registryIndex: 183, awakenIndex: 190, Awaken2Unlock: true, skill: [12555, 2749], levels: [[1204, 190], [2204, 473]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99205, registryIndex: 184, awakenIndex: 191, Awaken2Unlock: true, skill: [12562, 2757], levels: [[1205, 191], [2205, 474]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99206, registryIndex: 185, awakenIndex: 192, Awaken2Unlock: true, skill: [12565, 2761], levels: [[1206, 192], [2206, 475]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99207, registryIndex: 186, awakenIndex: 193, Awaken2Unlock: true, skill: [12568, 2766], levels: [[1207, 193], [2207, 476]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99208, registryIndex: 187, awakenIndex: 194, Awaken2Unlock: true, skill: [12572, 2771], levels: [[1208, 194], [2208, 477]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99209, registryIndex: 188, awakenIndex: 195, Awaken2Unlock: true, skill: [12575, 2775], levels: [[1209, 195], [2209, 478]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99210, registryIndex: 189, awakenIndex: 196, Awaken2Unlock: true, skill: [12578, 2778], levels: [[1210, 196], [2210, 479]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99211, registryIndex: 190, awakenIndex: 197, Awaken2Unlock: true, skill: [12581, 2781], levels: [[1211, 197], [2211, 480]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99212, registryIndex: 191, awakenIndex: 198, Awaken2Unlock: true, skill: [12585, 2785], levels: [[1212, 198], [2212, 481]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99213, registryIndex: 192, awakenIndex: 200, Awaken2Unlock: true, skill: [12590, 2794], levels: [[1213, 200], [2213, 483]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99214, registryIndex: 193, awakenIndex: 201, Awaken2Unlock: true, skill: [12593, 2798], levels: [[1214, 201], [2214, 484]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99215, registryIndex: 194, awakenIndex: 202, Awaken2Unlock: true, skill: [12596, 2801], levels: [[1215, 202], [2215, 485]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99216, registryIndex: 195, awakenIndex: 203, Awaken2Unlock: true, skill: [12599, 2804], levels: [[1216, 203], [2216, 486]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99217, registryIndex: 196, awakenIndex: 204, Awaken2Unlock: true, skill: [12604, 2813], levels: [[1217, 204], [2217, 487]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99218, registryIndex: 197, awakenIndex: 205, Awaken2Unlock: true, skill: [12610, 2824], levels: [[1218, 205], [2218, 488]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99219, registryIndex: 198, awakenIndex: 206, Awaken2Unlock: true, skill: [12607, 2818], levels: [[1219, 206], [2219, 489]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99220, registryIndex: 199, awakenIndex: 207, Awaken2Unlock: true, skill: [12617, 2835], levels: [[1220, 207], [2220, 490]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99221, registryIndex: 200, awakenIndex: 208, Awaken2Unlock: true, skill: [12614, 2832], levels: [[1221, 208], [2221, 491]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99222, registryIndex: 201, awakenIndex: 209, Awaken2Unlock: true, skill: [12628, 2849], levels: [[1222, 209], [2222, 492]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99223, registryIndex: 202, awakenIndex: 210, Awaken2Unlock: true, skill: [12622, 2844], levels: [[1223, 210], [2223, 493]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99224, registryIndex: 203, awakenIndex: 211, Awaken2Unlock: true, skill: [12632, 2854], levels: [[1224, 211], [2224, 494]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99225, registryIndex: 204, awakenIndex: 212, Awaken2Unlock: true, skill: [12635, 2859], levels: [[1225, 212], [2225, 495]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99226, registryIndex: 205, awakenIndex: 213, Awaken2Unlock: true, skill: [12642, 2866], levels: [[1226, 213], [2226, 496]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99227, registryIndex: 206, awakenIndex: 214, Awaken2Unlock: true, skill: [12646, 2870], levels: [[1227, 214], [2227, 497]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99228, registryIndex: 207, awakenIndex: 215, Awaken2Unlock: true, skill: [12652, 2877], levels: [[1228, 215], [2228, 498]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99229, registryIndex: 208, awakenIndex: 216, Awaken2Unlock: true, skill: [12649, 2874], levels: [[1229, 216], [2229, 499]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99230, registryIndex: 209, awakenIndex: 217, Awaken2Unlock: true, skill: [12658, 2883], levels: [[1230, 217], [2230, 500]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99231, registryIndex: 210, awakenIndex: 218, Awaken2Unlock: true, skill: [12655, 2880], levels: [[1231, 218], [2231, 501]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99232, registryIndex: 211, awakenIndex: 219, Awaken2Unlock: true, skill: [12662, 2892], levels: [[1232, 219], [2232, 502]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99233, registryIndex: 212, awakenIndex: 220, Awaken2Unlock: true, skill: [12673, 2909], levels: [[1233, 220], [2233, 503]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99234, registryIndex: 213, awakenIndex: 221, Awaken2Unlock: true, skill: [12676, 2913], levels: [[1234, 221], [2234, 504]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99235, registryIndex: 214, awakenIndex: 222, Awaken2Unlock: true, skill: [12680, 2921], levels: [[1235, 222], [2235, 505]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99236, registryIndex: 215, awakenIndex: 223, Awaken2Unlock: true, skill: [12684, 2926], levels: [[1236, 223], [2236, 506]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99237, registryIndex: 216, awakenIndex: 224, Awaken2Unlock: true, skill: [12689, 2932], levels: [[1237, 224], [2237, 507]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99238, registryIndex: 217, awakenIndex: 226, Awaken2Unlock: true, skill: [12696, 2943], levels: [[1238, 226], [2238, 509]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99239, registryIndex: 218, awakenIndex: 227, Awaken2Unlock: true, skill: [12693, 2936], levels: [[1239, 227], [2239, 510]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
] };
const raw48ePacket = { name: 'raw48e', path: 'evidence/source/awakening/hero-awakening-references-99240-99287.v1.json', heroes: [
  { heroId: 99240, registryIndex: 219, awakenIndex: 228, Awaken2Unlock: true, skill: [12981, 2956], levels: [[1240, 228], [2240, 511]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99241, registryIndex: 220, awakenIndex: 229, Awaken2Unlock: true, skill: [12699, 2949], levels: [[1241, 229], [2241, 512]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99242, registryIndex: 221, awakenIndex: 230, Awaken2Unlock: true, skill: [12984, 2959], levels: [[1242, 230], [2242, 513]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99243, registryIndex: 222, awakenIndex: 231, Awaken2Unlock: true, skill: [12988, 2966], levels: [[1243, 231], [2243, 514]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99244, registryIndex: 223, awakenIndex: 232, Awaken2Unlock: true, skill: [12992, 2974], levels: [[1244, 232], [2244, 515]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99245, registryIndex: 224, awakenIndex: 233, Awaken2Unlock: true, skill: [13002, 2985], levels: [[1245, 233], [2245, 516]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99246, registryIndex: 225, awakenIndex: 234, Awaken2Unlock: true, skill: [13006, 2990], levels: [[1246, 234], [2246, 517]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99247, registryIndex: 226, awakenIndex: 235, Awaken2Unlock: true, skill: [12997, 2979], levels: [[1247, 235], [2247, 518]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99248, registryIndex: 227, awakenIndex: 236, Awaken2Unlock: true, skill: [13013, 2998], levels: [[1248, 236], [2248, 519]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99249, registryIndex: 228, awakenIndex: 238, Awaken2Unlock: true, skill: [13022, 3009], levels: [[1249, 238], [2249, 521]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99250, registryIndex: 229, awakenIndex: 239, Awaken2Unlock: true, skill: [13017, 3004], levels: [[1250, 239], [2250, 522]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99251, registryIndex: 230, awakenIndex: 240, Awaken2Unlock: true, skill: [13026, 3024], levels: [[1251, 240], [2251, 523]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99252, registryIndex: 231, awakenIndex: 242, Awaken2Unlock: true, skill: [13034, 3035], levels: [[1252, 242], [2252, 525]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99253, registryIndex: 232, awakenIndex: 243, Awaken2Unlock: true, skill: [13031, 3032], levels: [[1253, 243], [2253, 526]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99254, registryIndex: 233, awakenIndex: 244, Awaken2Unlock: true, skill: [13039, 3040], levels: [[1254, 244], [2254, 527]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99255, registryIndex: 234, awakenIndex: 245, Awaken2Unlock: true, skill: [13042, 3043], levels: [[1255, 245], [2255, 528]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99256, registryIndex: 235, awakenIndex: 246, Awaken2Unlock: true, skill: [13057, 3078], levels: [[1256, 246], [2256, 529]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99257, registryIndex: 236, awakenIndex: 247, Awaken2Unlock: true, skill: [13050, 3068], levels: [[1257, 247], [2257, 530]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99258, registryIndex: 237, awakenIndex: 248, Awaken2Unlock: true, skill: [13045, 3046], levels: [[1258, 248], [2258, 531]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99259, registryIndex: 238, awakenIndex: 249, Awaken2Unlock: true, skill: [13062, 3083], levels: [[1259, 249], [2259, 532]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99260, registryIndex: 239, awakenIndex: 250, Awaken2Unlock: true, skill: [13065, 3087], levels: [[1260, 250], [2260, 533]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99261, registryIndex: 240, awakenIndex: 251, Awaken2Unlock: true, skill: [13070, 3094], levels: [[1261, 251], [2261, 534]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99262, registryIndex: 241, awakenIndex: 253, Awaken2Unlock: true, skill: [13074, 3102], levels: [[1262, 253], [2262, 536]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99263, registryIndex: 242, awakenIndex: 254, Awaken2Unlock: true, skill: [13077, 3106], levels: [[1263, 254], [2263, 537]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99264, registryIndex: 243, awakenIndex: 255, Awaken2Unlock: true, skill: [13083, 3114], levels: [[1264, 255], [2264, 538]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99265, registryIndex: 244, awakenIndex: 257, Awaken2Unlock: true, skill: [13094, 3136], levels: [[1265, 257], [2265, 540]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99266, registryIndex: 245, awakenIndex: 258, Awaken2Unlock: true, skill: [13088, 3124], levels: [[1266, 258], [2266, 541]], goods: [[[3253, 5, 444], [3251, 8, 442], [3248, 8, 439]], [[3260, 5, 451], [3258, 12, 449], [3255, 12, 446]]] },
  { heroId: 99267, registryIndex: 246, awakenIndex: 259, Awaken2Unlock: true, skill: [13103, 3150], levels: [[1267, 259], [2267, 542]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99268, registryIndex: 247, awakenIndex: 260, Awaken2Unlock: true, skill: [13107, 3156], levels: [[1268, 260], [2268, 543]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99269, registryIndex: 248, awakenIndex: 261, Awaken2Unlock: true, skill: [13099, 3143], levels: [[1269, 261], [2269, 544]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99270, registryIndex: 249, awakenIndex: 262, Awaken2Unlock: true, skill: [13115, 3168], levels: [[1270, 262], [2270, 545]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99271, registryIndex: 250, awakenIndex: 263, Awaken2Unlock: true, skill: [13111, 3161], levels: [[1271, 263], [2271, 546]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99272, registryIndex: 251, awakenIndex: 264, Awaken2Unlock: true, skill: [13125, 3182], levels: [[1272, 264], [2272, 547]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99273, registryIndex: 252, awakenIndex: 266, Awaken2Unlock: true, skill: [13118, 3175], levels: [[1273, 266], [2273, 549]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99274, registryIndex: 253, awakenIndex: 267, Awaken2Unlock: true, skill: [13131, 3194], levels: [[1274, 267], [2274, 550]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99275, registryIndex: 254, awakenIndex: 268, Awaken2Unlock: true, skill: [13128, 3189], levels: [[1275, 268], [2275, 551]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99276, registryIndex: 255, awakenIndex: 269, Awaken2Unlock: true, skill: [13134, 3198], levels: [[1276, 269], [2276, 552]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99277, registryIndex: 256, awakenIndex: 270, Awaken2Unlock: true, skill: [13137, 3203], levels: [[1277, 270], [2277, 553]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99278, registryIndex: 257, awakenIndex: 271, Awaken2Unlock: true, skill: [13141, 3211], levels: [[1278, 271], [2278, 554]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
  { heroId: 99279, registryIndex: 258, awakenIndex: 272, Awaken2Unlock: true, skill: [13149, 3224], levels: [[1279, 272], [2279, 555]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99280, registryIndex: 259, awakenIndex: 273, Awaken2Unlock: true, skill: [13146, 3221], levels: [[1280, 273], [2280, 556]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99281, registryIndex: 260, awakenIndex: 274, Awaken2Unlock: true, skill: [13157, 3234], levels: [[1281, 274], [2281, 557]], goods: [[[3253, 5, 444], [3252, 8, 443], [3249, 8, 440]], [[3260, 5, 451], [3259, 12, 450], [3256, 12, 447]]] },
  { heroId: 99282, registryIndex: 261, awakenIndex: 276, Awaken2Unlock: true, skill: [13165, 3243], levels: [[1282, 276], [2282, 559]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99283, registryIndex: 262, awakenIndex: 277, Awaken2Unlock: true, skill: [13161, 3239], levels: [[1283, 277], [2283, 560]], goods: [[[3253, 5, 444], [3249, 8, 440], [3247, 8, 438]], [[3260, 5, 451], [3256, 12, 447], [3254, 12, 445]]] },
  { heroId: 99284, registryIndex: 263, awakenIndex: 278, Awaken2Unlock: true, skill: [13168, 3246], levels: [[1284, 278], [2284, 561]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99285, registryIndex: 264, awakenIndex: 279, Awaken2Unlock: true, skill: [13171, 3256], levels: [[1285, 279], [2285, 562]], goods: [[[3253, 5, 444], [3250, 8, 441], [3251, 8, 442]], [[3260, 5, 451], [3257, 12, 448], [3258, 12, 449]]] },
  { heroId: 99286, registryIndex: 265, awakenIndex: 280, Awaken2Unlock: true, skill: [13180, 3272], levels: [[1286, 280], [2286, 563]], goods: [[[3253, 5, 444], [3248, 8, 439], [3252, 8, 443]], [[3260, 5, 451], [3255, 12, 446], [3259, 12, 450]]] },
  { heroId: 99287, registryIndex: 266, awakenIndex: 281, Awaken2Unlock: true, skill: [13174, 3264], levels: [[1287, 281], [2287, 564]], goods: [[[3253, 5, 444], [3247, 8, 438], [3250, 8, 441]], [[3260, 5, 451], [3254, 12, 445], [3257, 12, 448]]] },
] };
const approvedPackets = [pilotPacket, nextPacket, followupPacket, raw50Packet, raw50bPacket, raw50cPacket, raw50dPacket, raw48ePacket];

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
