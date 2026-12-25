import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual as equal } from 'node:util';
import { pathToFileURL } from 'node:url';
import { loadAndValidateGeneralSsrPublication } from './validate-general-ssr-equipment-publication.mjs';

const ownerPath = 'canonical/general-ssr-equipment-classification.v1.json';
const proofPath = 'evidence/source/equipment/general-ssr-equipment-classification-pilot.v1.json';
const origin = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c'
};
const sources = {
  equipment: {
    ...origin, path: 'data/configdata/ConfigDataEquipmentInfo.json', bytes: 1343806,
    sha256: 'b4e4a27c68a7038c1b282140b82a634c9d18c348f79b9e6d411840c7ffe54e70',
    gitBlob: '353c4f00b44a2ba0f8eb32dd03a76c3224635d04'
  },
  label: {
    ...origin, path: 'data/configdata/ConfigDataEquipmentLabelInfo.json', bytes: 1603,
    sha256: '936b4bca698e92f80990b34f5a24ad8573a6da271cd20fe81a74538daa4c8c4c',
    gitBlob: '20f119691731207c00d1e55a6d6159bef6b9f4af'
  }
};

// Equipment ID, physical row, EquipmentType (undefined means absent), Label.
const equipment = [
  [6, 5, undefined, 4], [13, 12, undefined, 3], [59, 58, 1, 8],
  [73, 72, 1, 10], [80, 79, 2, 11]
];
// Label ID, physical row, group, subtype from the frozen filter map.
const labels = [
  [3, 3, 'weapon', 'sword'], [4, 4, 'weapon', 'dagger'],
  [8, 8, 'armor', 'heavy'], [10, 10, 'armor', 'cloth'], [11, 11, 'headgear', 'heavy']
];
const weaponsPath = 'evidence/source/equipment/general-ssr-equipment-classification-weapons59.v1.json';
const weapons = [[7,6,4],[8,7,4],[14,13,3],[15,14,3],[22,21,2],[23,22,2],[24,23,2],[30,29,5],[31,30,5],[32,31,5],[38,37,1],[39,38,1],[40,39,1],[46,45,7],[47,46,7],[48,47,7],[52,51,6],[53,52,6],[137,136,4],[140,139,3],[144,142,2],[147,145,5],[150,148,1],[153,151,7],[157,155,6],[158,156,6],[209,207,5],[210,208,7],[212,209,7],[213,210,7],[214,211,7],[272,229,5],[282,239,3],[283,240,7],[284,241,1],[299,256,3],[408,265,5],[422,279,2],[432,289,7],[444,301,4],[456,313,3],[468,325,7],[483,340,1],[491,348,5],[506,363,6],[515,372,1],[527,384,7],[541,398,6],[553,410,3],[563,420,1],[574,431,6],[583,440,7],[591,448,4],[602,459,3],[610,467,5],[615,472,2],[623,480,1],[630,487,3],[639,496,4]];
const weaponLabels = [[1,1,'weapon','spear'],[2,2,'weapon','axe'],[3,3,'weapon','sword'],[4,4,'weapon','dagger'],[5,5,'weapon','hammer'],[6,6,'weapon','bow'],[7,7,'weapon','staff']];
const armorPath = 'evidence/source/equipment/general-ssr-equipment-classification-armor42.v1.json';
const armor = [[60,59,8],[66,65,9],[67,66,9],[74,73,10],[163,161,8],[164,162,8],[165,163,8],[166,164,8],[171,169,9],[172,170,9],[173,171,9],[174,172,9],[179,177,10],[180,178,10],[181,179,10],[182,180,10],[271,228,8],[400,257,9],[409,266,8],[410,267,10],[419,276,9],[430,287,8],[443,300,10],[457,314,8],[469,326,10],[482,339,9],[492,349,8],[503,360,10],[516,373,9],[528,385,8],[542,399,10],[554,411,9],[564,421,8],[575,432,10],[584,441,9],[592,449,8],[601,458,10],[609,466,9],[617,474,10],[624,481,8],[631,488,9],[640,497,9]];
const armorLabels = [[8,8,'armor','heavy'],[9,9,'armor','light'],[10,10,'armor','cloth']];
const headgearPath = 'evidence/source/equipment/general-ssr-equipment-classification-headgear42.v1.json';
const headgear = [[81,80,11],[87,86,12],[88,87,12],[94,93,13],[95,94,13],[187,185,11],[188,186,11],[189,187,11],[190,188,11],[195,193,12],[196,194,12],[197,195,12],[198,196,12],[203,201,13],[204,202,13],[205,203,13],[206,204,13],[269,226,13],[401,258,12],[407,264,11],[420,277,13],[431,288,13],[442,299,12],[458,315,13],[470,327,13],[481,338,13],[493,350,11],[505,362,12],[517,374,13],[529,386,11],[543,400,12],[555,412,13],[565,422,11],[576,433,12],[585,442,11],[593,450,13],[600,457,12],[608,465,11],[616,473,12],[625,482,13],[632,489,11],[641,498,13]];
const headgearLabels = [[11,11,'headgear','heavy'],[12,12,'headgear','light'],[13,13,'headgear','cloth']];
const groups = ['weapon', 'armor', 'headgear', 'accessory'];
const subtypes = {
  weapon: ['sword', 'dagger', 'spear', 'axe', 'hammer', 'bow', 'staff'],
  armor: ['heavy', 'light', 'cloth'],
  headgear: ['heavy', 'light', 'cloth'],
  accessory: ['attack', 'attack-intellect', 'intellect', 'defense']
};

const accessoryPath = 'evidence/source/equipment/general-ssr-equipment-classification-accessory-pilot.v1.json';
const lv50OwnerPath = 'canonical/general-ssr-equipment-lv50-stats.v1.json';
const firstStats = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json';
const pilotStats = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-pilot.v1.json';
const secondStats = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json';
const statPins = [
  [firstStats, 19896, '017b546fa5ea811885336e5285e1f442aabc8311da8aee01b3830f3bb805b2be'],
  [pilotStats, 1805, 'f735228ae9c99d904868c52522df75ed31eaf45fb14f6a222c7b1ea850ae9cad'],
  [secondStats, 19950, '11538f6e6453ebeafedd775dfbd7370a59ad90c541e342cdd8b1cd59b63ac636'],
];
const accessorySources = {
  ...sources,
  olderList: {
    repository: origin.repository, ref: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
    path: 'data/generated/equipment_stage3_3_general_list.json', bytes: 127929,
    sha256: '3ab163ca2e952019d66a30d59b070fc30921c925a38078d5ff68f6c61543be29',
    gitBlob: '0a6bd77bfcd6995395b1936598f4b4ebf1f0c49f'
  },
  deployed: {
    repository: origin.repository, ref: 'f80ba567a418298ce5727b655448a37cae26dd81',
    path: 'equipment/index.html', bytes: 265404,
    sha256: '2d5db00b60fd7ffae740b7c2d4bc5e36efc36c26569136e30d1e8bdc0564fd01',
    gitBlob: 'c4d1f15d0c0871438da5396074a01ee241fa905a'
  },
  projection: {
    repository: origin.repository, ref: '7318905d9bc95f058b9599823a199f54793ebe26',
    path: 'src/lib/equipment-page.functions.ts', bytes: 8674,
    sha256: '2aef4f4cbc484ba787e213df58e8aebf587f85fd1e8fde62d2cffbdf45a79145',
    gitBlob: '451e8119921aa96ca7e9a50a2bb821f7418a8a19'
  },
};

// ID-bound ranges in the older list and deployed HTML, plus the independent Lv50 offsets.
const accessories = [
  {
    id: 99, index: 98, path: firstStats, offset: 29,
    older: {
      range: [43857, 44380], tuple: ['accessory', 'attack', 3, 0],
      sha256: '8b4beb2e8e4031cef7550a8928ff790b2fe4a0b14ba3e18e3406f91ef66e7fd2'
    },
    deployed: {
      range: [199639, 199845], tuple: ['accessory', 'attack', 3, 0],
      sha256: '1ddbcc4a62a477d2d98f5fea0d14041f16ddef347a3b1c63e60171e4907f6857'
    },
  },
  {
    id: 100, index: 99, path: firstStats, offset: 30,
    older: {
      range: [51898, 52402], tuple: ['accessory', 'defense', 3, 2],
      sha256: 'ce9d560776f67a304e277faa2414498a5ce903c8144a3078a4593f8f1b992b0b'
    },
    deployed: {
      range: [205955, 206160], tuple: ['accessory', 'defense', 3, 3],
      sha256: '7f16be0e35bbe25d2ab2e1a93a84528d800f989890996de3146629e9e4ea1329'
    },
  },
  {
    id: 107, index: 106, path: firstStats, offset: 32,
    older: {
      range: [47834, 48377], tuple: ['accessory', 'intellect', 3, 1],
      sha256: '07765e0c58257de271db40ceed34f4537ca70bbdc0c8e48a74372dfe5da108e7'
    },
    deployed: {
      range: [202745, 202957], tuple: ['accessory', 'intellect', 3, 2],
      sha256: '8d9e7d51bc7ee51642cf826ffb03cfe55e53b405b5e04e57df52a5c16af881f4'
    },
  },
  {
    id: 115, index: 114, path: pilotStats, offset: 3,
    older: {
      range: [56235, 56822], tuple: ['accessory', 'healing', 3, 3],
      sha256: 'c092649b376b0b03871759e22246976e01bb65725a2f583114614d57d371efb1'
    },
    deployed: {
      range: [209345, 209561], tuple: ['accessory', 'intellect', 3, 2],
      sha256: 'b8cc2e84cd26b2b8fcaf0fddebccacfda0f7d864c47b3affbf4699652aa411d6'
    },
  },
  {
    id: 421, index: 278, path: secondStats, offset: 42,
    older: {
      range: [100787, 101512], tuple: ['accessory', 'attack', 3, 0],
      sha256: '8e218fefeff948cf0f3c29edd647e695036d0da2137e4c30e91a25ccafb8464d'
    },
    deployed: {
      range: [243507, 243739], tuple: ['accessory', 'attack-intellect', 3, 1],
      sha256: '2136814d12b8ca3d09fd3d3eb90bbb7ffed5262a5c8230b03ba65eb047c38241'
    },
  },
];

function check(ok, reason) {
  if (!ok) throw new Error('General SSR Equipment classification validation failed: ' + reason);
}

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function keys(value, required, optional = []) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && required.every(k => Object.hasOwn(value, k))
    && Object.keys(value).every(k => required.includes(k) || optional.includes(k));
}

async function readDocument(root, path, name) {
  let bytes;
  try {
    bytes = await readFile(resolve(root, path));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    check(false, name + ' file missing');
  }
  try {
    return { data: JSON.parse(bytes), bytes };
  } catch {
    check(false, name + ' JSON invalid');
  }
}

function unique(ids, name) {
  const seen = new Set();
  for (const id of ids) {
    check(!seen.has(id), 'duplicate ' + name + ' ID=' + id);
    seen.add(id);
  }
}

function proofRows(rows, required, optional) {
  return Array.isArray(rows) && rows.every(row => keys(row, ['recordLocator', 'rawFields'])
    && keys(row.rawFields, required, optional) && Number.isSafeInteger(row.rawFields.ID));
}

export function validateGeneralSsrEquipmentClassification(owner, proof, equipmentIdentity, approvedPublicIds) {
  check(keys(owner, ['schemaVersion', 'scope', 'records']) && owner.schemaVersion === 1
    && owner.scope === 'Internal General SSR Equipment frozen filter classification pilot, weapons, armor, headgear and accessory pilot batches'
    && Array.isArray(owner.records) && owner.records.every(row =>
      keys(row, ['equipmentId', 'group', 'subtype', 'groupOrder', 'subtypeOrder', 'provenance'])
      && Number.isSafeInteger(row.equipmentId)), 'owner schema mismatch');
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'labels']) && proof.schemaVersion === 1
    && proofRows(proof.records, ['ID', 'Rank', 'Label'], ['EquipmentType'])
    && proofRows(proof.labels, ['ID']), 'proof schema mismatch');
  check(equal(proof.sources, sources), 'proof source pin mismatch');

  const ids = owner.records.map(row => row.equipmentId);
  unique(ids, 'owner Equipment');
  for (const id of ids) {
    const matches = equipmentIdentity.records.filter(row => row.id === id);
    check(matches.length === 1 && matches[0].entity === 'Equipment' && matches[0].population === 'GENERAL_SSR',
      'owner identity mismatch for ID=' + id);
  }
  for (const id of ids) check(approvedPublicIds.includes(id), 'owner public eligibility mismatch for ID=' + id);
  check(equal(ids, [...equipment, ...weapons, ...armor, ...headgear].map(([id]) => id).concat(accessories.map(item => item.id))), 'owner ID set or order mismatch');
  for (const [rows, expected, name] of [[proof.records, equipment, 'proof Equipment'], [proof.labels, labels, 'Label']]) {
    const actual = rows.map(row => row.rawFields.ID);
    unique(actual, name);
    check(equal(actual, expected.map(([id]) => id)), name + ' ID set or order mismatch');
  }

  for (const [i, [id, index, type, label]] of equipment.entries()) {
    const { recordLocator, rawFields: raw } = proof.records[i];
    check(recordLocator === '/' + index, 'equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'equipment Rank mismatch for ID=' + id);
    check(type === undefined ? !Object.hasOwn(raw, 'EquipmentType') : Number.isSafeInteger(raw.EquipmentType),
      'equipment EquipmentType shape mismatch for ID=' + id);
    check(raw.EquipmentType === type, 'equipment EquipmentType literal mismatch for ID=' + id);
    check(raw.Label === label, 'equipment Label literal mismatch for ID=' + id);
  }
  const byLabel = new Map();
  for (const [i, [id, index, group, subtype]] of labels.entries()) {
    check(proof.labels[i].recordLocator === '/' + index, 'Label physical locator mismatch for ID=' + id);
    byLabel.set(id, { group, subtype });
  }
  for (const [i, { equipmentId, provenance, ...actual }] of owner.records.slice(0, 5).entries()) {
    const raw = proof.records[i].rawFields;
    const { group, subtype } = byLabel.get(raw.Label);
    const groupOrder = groups.indexOf(group);
    const subtypeOrder = subtypes[group].indexOf(subtype);
    check(provenance === proofPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(groupOrder === (raw.EquipmentType ?? 0) && subtypeOrder >= 0
      && equal(actual, { group, subtype, groupOrder, subtypeOrder }), 'owner classification mismatch for ID=' + equipmentId);
  }
}

export function validateWeaponsClassification(owner, proof) {
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'labels']) && proof.schemaVersion === 1
    && proofRows(proof.records, ['ID', 'Rank', 'Label'], ['EquipmentType'])
    && proofRows(proof.labels, ['ID']), 'weapons proof schema mismatch');
  check(equal(proof.sources, sources), 'weapons proof source pin mismatch');
  for (const [rows, expected, name] of [[proof.records, weapons, 'weapons proof Equipment'], [proof.labels, weaponLabels, 'weapons Label']]) {
    const ids = rows.map(row => row.rawFields.ID);
    unique(ids, name);
    check(equal(ids, expected.map(([id]) => id)), name + ' ID set or order mismatch');
  }
  for (const [i, [id, index, label]] of weapons.entries()) {
    const {recordLocator, rawFields: raw} = proof.records[i];
    check(recordLocator === '/' + index, 'weapons equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'weapons equipment Rank mismatch for ID=' + id);
    check(!Object.hasOwn(raw, 'EquipmentType'), 'weapons equipment EquipmentType shape mismatch for ID=' + id);
    check(raw.Label === label, 'weapons equipment Label literal mismatch for ID=' + id);
  }
  const byLabel = new Map();
  for (const [i, [id,index,group,subtype]] of weaponLabels.entries()) {
    check(proof.labels[i].recordLocator === '/' + index, 'weapons Label physical locator mismatch for ID=' + id);
    byLabel.set(id, {group, subtype});
  }
  for (const [i, {equipmentId, provenance, ...actual}] of owner.records.slice(5, 64).entries()) {
    const {group, subtype} = byLabel.get(proof.records[i].rawFields.Label);
    check(provenance === weaponsPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(equal(actual, {group, subtype, groupOrder: groups.indexOf(group), subtypeOrder: subtypes[group].indexOf(subtype)}),
      'owner classification mismatch for ID=' + equipmentId);
  }

}

export function validateArmorClassification(owner, proof) {
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'labels']) && proof.schemaVersion === 1
    && proofRows(proof.records, ['ID', 'Rank', 'Label'], ['EquipmentType'])
    && proofRows(proof.labels, ['ID']), 'armor proof schema mismatch');
  check(equal(proof.sources, sources), 'armor proof source pin mismatch');
  for (const [rows, expected, name] of [[proof.records, armor, 'armor proof Equipment'], [proof.labels, armorLabels, 'armor Label']]) {
    const ids = rows.map(row => row.rawFields.ID);
    unique(ids, name);
    check(equal(ids, expected.map(([id]) => id)), name + ' ID set or order mismatch');
  }
  for (const [i, [id, index, label]] of armor.entries()) {
    const {recordLocator, rawFields: raw} = proof.records[i];
    check(recordLocator === '/' + index, 'armor equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'armor equipment Rank mismatch for ID=' + id);
    check(Object.hasOwn(raw, 'EquipmentType') && Number.isSafeInteger(raw.EquipmentType),
      'armor equipment EquipmentType shape mismatch for ID=' + id);
    check(raw.EquipmentType === 1, 'armor equipment EquipmentType literal mismatch for ID=' + id);
    check(raw.Label === label, 'armor equipment Label literal mismatch for ID=' + id);
  }
  const byLabel = new Map();
  for (const [i,[id,index,group,subtype]] of armorLabels.entries()) {
    check(proof.labels[i].recordLocator === '/' + index, 'armor Label physical locator mismatch for ID=' + id);
    byLabel.set(id, {group,subtype});
  }
  for (const [i,{equipmentId,provenance,...actual}] of owner.records.slice(64, 106).entries()) {
    const {group,subtype} = byLabel.get(proof.records[i].rawFields.Label);
    check(provenance === armorPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(equal(actual, {group,subtype,groupOrder:groups.indexOf(group),subtypeOrder:subtypes[group].indexOf(subtype)}),
      'owner classification mismatch for ID=' + equipmentId);
  }
}

export function validateHeadgearClassification(owner, proof) {
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'labels']) && proof.schemaVersion === 1
    && proofRows(proof.records, ['ID', 'Rank', 'Label'], ['EquipmentType'])
    && proofRows(proof.labels, ['ID']), 'headgear proof schema mismatch');
  check(equal(proof.sources, sources), 'headgear proof source pin mismatch');
  for (const [rows, expected, name] of [[proof.records, headgear, 'headgear proof Equipment'], [proof.labels, headgearLabels, 'headgear Label']]) {
    const ids = rows.map(row => row.rawFields.ID);
    unique(ids, name);
    check(equal(ids, expected.map(([id]) => id)), name + ' ID set or order mismatch');
  }
  for (const [i, [id, index, label]] of headgear.entries()) {
    const {recordLocator, rawFields: raw} = proof.records[i];
    check(recordLocator === '/' + index, 'headgear equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'headgear equipment Rank mismatch for ID=' + id);
    check(Object.hasOwn(raw, 'EquipmentType') && Number.isSafeInteger(raw.EquipmentType),
      'headgear equipment EquipmentType shape mismatch for ID=' + id);
    check(raw.EquipmentType === 2, 'headgear equipment EquipmentType literal mismatch for ID=' + id);
    check(raw.Label === label, 'headgear equipment Label literal mismatch for ID=' + id);
  }
  const byLabel = new Map();
  for (const [i,[id,index,group,subtype]] of headgearLabels.entries()) {
    check(proof.labels[i].recordLocator === '/' + index, 'headgear Label physical locator mismatch for ID=' + id);
    byLabel.set(id, {group,subtype});
  }
  for (const [i,{equipmentId,provenance,...actual}] of owner.records.slice(106, 148).entries()) {
    const {group,subtype} = byLabel.get(proof.records[i].rawFields.Label);
    check(provenance === headgearPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(equal(actual, {group,subtype,groupOrder:groups.indexOf(group),subtypeOrder:subtypes[group].indexOf(subtype)}),
      'owner classification mismatch for ID=' + equipmentId);
  }
}

function checkAccessoryEvidence(proof) {
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'labels']) && proof.schemaVersion === 1
    && Array.isArray(proof.records) && proof.records.every(row =>
      keys(row, ['recordLocator', 'rawFields', 'older', 'deployed', 'lv50ProofPointer'])
      && keys(row.rawFields, ['ID', 'Rank', 'Label'], ['EquipmentType'])
      && Number.isSafeInteger(row.rawFields.ID))
    && proofRows(proof.labels, ['ID']), 'accessory proof schema mismatch');
  check(equal(proof.sources, accessorySources), 'accessory proof source pin mismatch');
  for (const [rows, ids, name] of [
    [proof.records, accessories.map(item => item.id), 'accessory proof Equipment'],
    [proof.labels, [14], 'accessory Label']
  ]) {
    const actual = rows.map(row => row.rawFields.ID);
    unique(actual, name);
    check(equal(actual, ids), name + ' ID set or order mismatch');
  }
  for (const [i, { id, index }] of accessories.entries()) {
    const { recordLocator, rawFields: raw } = proof.records[i];
    check(recordLocator === '/' + index, 'accessory equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'accessory equipment Rank mismatch for ID=' + id);
    check(Object.hasOwn(raw, 'EquipmentType') && Number.isSafeInteger(raw.EquipmentType),
      'accessory equipment EquipmentType shape mismatch for ID=' + id);
    check(raw.EquipmentType === 3, 'accessory equipment EquipmentType literal mismatch for ID=' + id);
    check(raw.Label === 14, 'accessory equipment Label literal mismatch for ID=' + id);
  }
  check(proof.labels[0].recordLocator === '/14', 'accessory Label physical locator mismatch for ID=14');
  for (const role of ['older', 'deployed']) {
    for (const [i, item] of accessories.entries()) {
      check(equal(proof.records[i][role], item[role]), 'accessory ' + role + ' binding mismatch for ID=' + item.id);
    }
  }
}

export function projectAccessory(olderSubtype, raw) {
  const positive = new Set();
  for (const slot of ['Property1', 'Property2']) {
    if (raw[slot + '_Value'] > 0) positive.add(raw[slot + '_ID']);
  }
  let subtype = olderSubtype === 'healing' ? 'intellect' : olderSubtype;
  if (positive.has(2) && positive.has(4)) subtype = 'attack-intellect';
  return ['accessory', subtype, 3, subtypes.accessory.indexOf(subtype)];
}

// The loader authenticates the files before passing their rows to this pure check.
export function validateAccessoryProjection(id, statOwner, statRow) {
  const item = accessories.find(entry => entry.id === id);
  const raw = statRow?.rawFields;
  check(item && statOwner?.equipmentId === id && statOwner.provenance === item.path + '#/records/' + item.offset
    && statRow?.recordLocator === '/' + item.index && raw?.ID === id && raw.Rank === 4,
    'accessory Lv50 row binding mismatch for ID=' + id);
  const tuple = projectAccessory(item.older.tuple[1], raw);
  check(equal(tuple, item.deployed.tuple), 'accessory projection mismatch for ID=' + id);
  return tuple;
}

async function validateAccessories(root, owner, proof) {
  checkAccessoryEvidence(proof);
  const stats = await readDocument(root, lv50OwnerPath, 'accessory Lv50 owner');
  check(stats.bytes.length === 72691
    && sha(stats.bytes) === 'ba4a2ac718c868d58603cb635b03122c2e81eee5684247c5abb599fdf850169d',
    'accessory Lv50 owner bytes mismatch');
  const byId = new Map(stats.data.records.map(row => [row.equipmentId, row]));
  for (const [i, { id, path, offset }] of accessories.entries()) {
    const pointer = path + '#/records/' + offset;
    check(byId.get(id)?.provenance === pointer && proof.records[i].lv50ProofPointer === pointer,
      'accessory Lv50 pointer mismatch for ID=' + id);
  }
  // Paths come exclusively from the frozen ledger, never from a submitted pointer.
  const proofs = new Map();
  for (const [path, bytes, hash] of statPins) {
    const doc = await readDocument(root, path, 'accessory Lv50 proof ' + path);
    check(doc.bytes.length === bytes && sha(doc.bytes) === hash, 'accessory Lv50 proof bytes mismatch for ' + path);
    proofs.set(path, doc.data.records);
  }
  const projected = accessories.map(({ id, path, offset }) =>
    validateAccessoryProjection(id, byId.get(id), proofs.get(path)[offset]));
  for (const [i, [group, subtype, groupOrder, subtypeOrder]] of projected.entries()) {
    const { equipmentId, provenance, ...actual } = owner.records[148 + i];
    check(provenance === accessoryPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(equal(actual, { group, subtype, groupOrder, subtypeOrder }), 'owner classification mismatch for ID=' + equipmentId);
  }
}

export async function loadAndValidateGeneralSsrEquipmentClassification(root, equipmentIdentity, approvedPublicIds) {
  const owner = await readDocument(root, ownerPath, 'owner');
  const proof = await readDocument(root, proofPath, 'proof');
  validateGeneralSsrEquipmentClassification(owner.data, proof.data, equipmentIdentity, approvedPublicIds);
  check(sha(proof.bytes) === 'fb0c3fb2a626a5c2504d826cd6fd93a65719ed386a447e4d5c12212007f88bd1', 'proof bytes mismatch');
  const restored = {...owner.data, scope:'Internal General SSR Equipment frozen filter classification pilot', records:owner.data.records.slice(0,5)};
  check(sha(Buffer.from(JSON.stringify(restored,null,2)+'\n')) === 'f24eb1cdbcad454de4f8706975d91edb66f50d1724d9edea71e77ce4ca1f439c', 'owner bytes mismatch');
  const nextProof = await readDocument(root, weaponsPath, 'weapons proof');
  validateWeaponsClassification(owner.data, nextProof.data);
  check(sha(nextProof.bytes) === '58f34fbf9f0fe37b7a76fbfe8ce9a46a10e198a9a4cfcefa9b6906554104f7c4', 'weapons proof bytes mismatch');
  const restored64 = {...owner.data, scope:'Internal General SSR Equipment frozen filter classification pilot and weapons batch', records:owner.data.records.slice(0,64)};
  check(sha(Buffer.from(JSON.stringify(restored64,null,2)+'\n')) === 'a9879d43f7db42e67b034e88f2c56c03f4e2776821a7262163c31ebf0008e7f2', 'owner bytes mismatch');
  const armorProof = await readDocument(root, armorPath, 'armor proof');
  validateArmorClassification(owner.data, armorProof.data);
  check(sha(armorProof.bytes) === '1cb3322d3dd9377716c3b5157671f11353500b56761e0229309413a33095aa23', 'armor proof bytes mismatch');
  const restored106 = {...owner.data, scope:'Internal General SSR Equipment frozen filter classification pilot, weapons and armor batches', records:owner.data.records.slice(0,106)};
  check(sha(Buffer.from(JSON.stringify(restored106,null,2)+'\n')) === '5db4df11275b248fd6b9f1b850629d9a25aaeb7c7e6eb22a098fa5f1764cd6ea', 'owner bytes mismatch');
  const headgearProof = await readDocument(root, headgearPath, 'headgear proof');
  validateHeadgearClassification(owner.data, headgearProof.data);
  check(sha(headgearProof.bytes) === '997c98681323c82f0eb3f83a56b8b8565afc00bd9e26d4f94ce53fdb8971bc57', 'headgear proof bytes mismatch');
  const restored148 = {
    ...owner.data, scope: 'Internal General SSR Equipment frozen filter classification pilot, weapons, armor and headgear batches',
    records: owner.data.records.slice(0, 148)
  };
  check(sha(JSON.stringify(restored148, null, 2) + '\n') === 'e75cb0d49ce333d0f0a5aaaf04900b31bbce01e1f0a68cef3d4a0f5f036ecfc5', 'owner bytes mismatch');
  const accessoryProof = await readDocument(root, accessoryPath, 'accessory proof');
  await validateAccessories(root, owner.data, accessoryProof.data);
  check(sha(accessoryProof.bytes) === '70fef945909ad7a094ee92c1091d3e368c7a43ef49352407af847893c83dcea4', 'accessory proof bytes mismatch');
  check(sha(owner.bytes) === 'af896edc55ddf047836fdfc9d0b26ad61b9407a478184275c5c127e77ab8729b', 'owner bytes mismatch');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const { approvedPublicIds } = await loadAndValidateGeneralSsrPublication();
    const identity = JSON.parse(await readFile('canonical/general-ssr-equipment.v1.json'));
    await loadAndValidateGeneralSsrEquipmentClassification(process.cwd(), identity, approvedPublicIds);
    console.log('General SSR Equipment classification: PASS (' + (equipment.length + weapons.length + armor.length + headgear.length + accessories.length) + ' records)');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
