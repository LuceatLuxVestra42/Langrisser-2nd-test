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
const groups = ['weapon', 'armor', 'headgear'];
const subtypes = {
  weapon: ['sword', 'dagger', 'spear', 'axe', 'hammer', 'bow', 'staff'],
  armor: ['heavy', 'light', 'cloth'],
  headgear: ['heavy', 'light', 'cloth']
};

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
    && owner.scope === 'Internal General SSR Equipment frozen filter classification pilot, weapons, armor and headgear batches'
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
  check(equal(ids, [...equipment, ...weapons, ...armor, ...headgear].map(([id]) => id)), 'owner ID set or order mismatch');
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
  for (const [i,{equipmentId,provenance,...actual}] of owner.records.slice(106).entries()) {
    const {group,subtype} = byLabel.get(proof.records[i].rawFields.Label);
    check(provenance === headgearPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(equal(actual, {group,subtype,groupOrder:groups.indexOf(group),subtypeOrder:subtypes[group].indexOf(subtype)}),
      'owner classification mismatch for ID=' + equipmentId);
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
  check(sha(owner.bytes) === 'e75cb0d49ce333d0f0a5aaaf04900b31bbce01e1f0a68cef3d4a0f5f036ecfc5', 'owner bytes mismatch');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const { approvedPublicIds } = await loadAndValidateGeneralSsrPublication();
    const identity = JSON.parse(await readFile('canonical/general-ssr-equipment.v1.json'));
    await loadAndValidateGeneralSsrEquipmentClassification(process.cwd(), identity, approvedPublicIds);
    console.log('General SSR Equipment classification: PASS (' + (equipment.length + weapons.length + armor.length + headgear.length) + ' records)');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
