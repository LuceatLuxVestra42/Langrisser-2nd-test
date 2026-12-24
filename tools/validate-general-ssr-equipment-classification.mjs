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
    && owner.scope === 'Internal General SSR Equipment frozen filter classification pilot'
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
  check(equal(ids, equipment.map(([id]) => id)), 'owner ID set or order mismatch');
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
  for (const [i, { equipmentId, provenance, ...actual }] of owner.records.entries()) {
    const raw = proof.records[i].rawFields;
    const { group, subtype } = byLabel.get(raw.Label);
    const groupOrder = groups.indexOf(group);
    const subtypeOrder = subtypes[group].indexOf(subtype);
    check(provenance === proofPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(groupOrder === (raw.EquipmentType ?? 0) && subtypeOrder >= 0
      && equal(actual, { group, subtype, groupOrder, subtypeOrder }), 'owner classification mismatch for ID=' + equipmentId);
  }
}

export async function loadAndValidateGeneralSsrEquipmentClassification(root, equipmentIdentity, approvedPublicIds) {
  const owner = await readDocument(root, ownerPath, 'owner');
  const proof = await readDocument(root, proofPath, 'proof');
  validateGeneralSsrEquipmentClassification(owner.data, proof.data, equipmentIdentity, approvedPublicIds);
  check(sha(proof.bytes) === 'fb0c3fb2a626a5c2504d826cd6fd93a65719ed386a447e4d5c12212007f88bd1', 'proof bytes mismatch');
  check(sha(owner.bytes) === 'f24eb1cdbcad454de4f8706975d91edb66f50d1724d9edea71e77ce4ca1f439c', 'owner bytes mismatch');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const { approvedPublicIds } = await loadAndValidateGeneralSsrPublication();
    const identity = JSON.parse(await readFile('canonical/general-ssr-equipment.v1.json'));
    await loadAndValidateGeneralSsrEquipmentClassification(process.cwd(), identity, approvedPublicIds);
    console.log('General SSR Equipment classification: PASS (' + equipment.length + ' records)');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
