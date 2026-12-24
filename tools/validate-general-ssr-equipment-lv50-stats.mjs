import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual as equal } from 'node:util';
import { loadAndValidateGeneralSsrPublication } from './validate-general-ssr-equipment-publication.mjs';

const ownerPath = 'canonical/general-ssr-equipment-lv50-stats.v1.json';
const proofPath = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-pilot.v1.json';
const source = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  path: 'data/configdata/ConfigDataEquipmentInfo.json',
  bytes: 1343806,
  sha256: 'b4e4a27c68a7038c1b282140b82a634c9d18c348f79b9e6d411840c7ffe54e70',
  gitBlob: '353c4f00b44a2ba0f8eb32dd03a76c3224635d04',
};
// Frozen ID, physical row, ordered [property, base, growth per ten levels] slots.
const pilot = [
  [6, '/5', [[2, 8, 18], [6, 5, 10]]],
  [52, '/51', [[2, 9, 20], [6, 4, 8]]],
  [73, '/72', [[3, 5, 10], [1, 34, 112]]],
  [115, '/114', [[4, 6, 14], [5, 4, 8]]],
  [134, '/133', [[1, 73, 210]]],
];
const ids = pilot.map(([id]) => id);
const slotKeys = [1, 2].map(n => [`Property${n}_ID`, `Property${n}_Value`, `Property${n}_LevelUpValue`]);
const rawKeys = new Set(['ID', 'Rank', ...slotKeys.flat()]);
const integer = n => Number.isSafeInteger(n) && n >= 0;
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const keys = (v, names) => object(v) && Object.keys(v).length === names.length && names.every(k => Object.hasOwn(v, k));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function check(ok, reason) {
  if (!ok) throw new Error(`General SSR Equipment Lv50 validation failed: ${reason}`);
}

async function readDocument(root, file, label) {
  let bytes;
  try {
    bytes = await readFile(resolve(root, file));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    check(false, `${label} file missing`);
  }
  try {
    return { bytes, data: JSON.parse(bytes) };
  } catch {
    check(false, `${label} JSON invalid`);
  }
}

function unique(values, label) {
  const seen = new Set();
  for (const id of values) {
    check(!seen.has(id), `duplicate ${label} Equipment ID=${id}`);
    seen.add(id);
  }
}

function validateProofRow({ recordLocator, rawFields: raw }, [id, locator, expected]) {
  check(recordLocator === locator, `frozen physical locator mismatch for ID=${id}`);
  check(raw.Rank === 4, `frozen Rank mismatch for ID=${id}`);
  const slots = [];
  for (const [i, fields] of slotKeys.entries()) {
    const present = fields.filter(key => Object.hasOwn(raw, key));
    const shapeError = `frozen slot shape mismatch for ID=${id}`;
    check(present.length === (i < expected.length ? 3 : 0), shapeError);
    if (!present.length) continue;
    const [propertyId, base, growth] = fields.map(key => raw[key]);
    check(integer(propertyId) && propertyId >= 1 && propertyId <= 6 && integer(base) && integer(growth), shapeError);
    slots.push([propertyId, base, growth]);
  }
  check(equal(slots, expected), `frozen property literal mismatch for ID=${id}`);
  return slots;
}

export function validateGeneralSsrEquipmentLv50Stats(owner, proof, equipmentIdentity, approvedPublicIds) {
  check(keys(owner, ['schemaVersion', 'scope', 'level', 'records']) && owner.schemaVersion === 1
    && owner.scope === 'Internal General SSR Equipment level-50 stats pilot' && owner.level === 50
    && Array.isArray(owner.records) && owner.records.every(row =>
      keys(row, ['equipmentId', 'properties', 'provenance']) && integer(row.equipmentId)), 'owner schema mismatch');
  check(keys(proof, ['schemaVersion', 'source', 'records']) && proof.schemaVersion === 1
    && Array.isArray(proof.records) && proof.records.every(row =>
      keys(row, ['recordLocator', 'rawFields']) && object(row.rawFields) && integer(row.rawFields.ID)
      && Object.keys(row.rawFields).every(key => rawKeys.has(key))), 'proof schema mismatch');
  check(equal(proof.source, source), 'proof source pin mismatch');

  const ownerIds = owner.records.map(row => row.equipmentId);
  unique(ownerIds, 'owner');
  for (const id of ownerIds) {
    const matches = equipmentIdentity.records.filter(row => row.id === id);
    check(matches.length === 1 && matches[0].entity === 'Equipment' && matches[0].population === 'GENERAL_SSR',
      `owner identity mismatch for ID=${id}`);
  }
  for (const id of ownerIds) check(approvedPublicIds.includes(id), `owner public eligibility mismatch for ID=${id}`);
  check(equal(ownerIds, ids), 'owner ID set or order mismatch');
  const proofIds = proof.records.map(row => row.rawFields.ID);
  unique(proofIds, 'proof');
  check(equal(proofIds, ids), 'proof ID set or order mismatch');
  const properties = proof.records.map((row, i) => validateProofRow(row, pilot[i]));
  for (const [i, row] of owner.records.entries()) {
    const id = row.equipmentId;
    check(row.provenance === `${proofPath}#/records/${i}`, `owner proof pointer mismatch for ID=${id}`);
    const slotError = `owner property slot mismatch for ID=${id}`;
    check(Array.isArray(row.properties) && row.properties.length === properties[i].length, slotError);
    for (const [j, [propertyId, base, growth]] of properties[i].entries()) {
      const slot = row.properties[j];
      check(keys(slot, ['slot', 'propertyId', 'maxValue']) && slot.slot === j + 1 && slot.propertyId === propertyId, slotError);
      const maxValue = Math.round(base + growth * 49 / 10);
      check(integer(slot.maxValue) && slot.maxValue === maxValue, `owner level-50 value mismatch for ID=${id}`);
    }
  }
}

export async function loadAndValidateGeneralSsrEquipmentLv50Stats(root, equipmentIdentity, approvedPublicIds) {
  const owner = await readDocument(root, ownerPath, 'owner');
  const proof = await readDocument(root, proofPath, 'proof');
  validateGeneralSsrEquipmentLv50Stats(owner.data, proof.data, equipmentIdentity, approvedPublicIds);
  check(sha(proof.bytes) === 'f735228ae9c99d904868c52522df75ed31eaf45fb14f6a222c7b1ea850ae9cad', 'proof bytes mismatch');
  check(sha(owner.bytes) === 'fcea814b06b0cf1c5e9322e25e1b965f0e5f9158352cac7d4823b3d15121d60a', 'owner bytes mismatch');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const { approvedPublicIds } = await loadAndValidateGeneralSsrPublication();
    const identity = JSON.parse(await readFile('canonical/general-ssr-equipment.v1.json'));
    await loadAndValidateGeneralSsrEquipmentLv50Stats(process.cwd(), identity, approvedPublicIds);
    console.log(`General SSR Equipment Lv50: PASS (${ids.length} records)`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
