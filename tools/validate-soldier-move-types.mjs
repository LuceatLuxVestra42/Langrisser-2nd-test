import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { projectPublicSoldierBfMovePoints } from './validate-soldier-bf-move-points.mjs';

const evidencePath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-move-types-internal-pilot.v1.json';
const source = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  path: 'data/configdata/ConfigDataSoldierInfo.json',
  gitBlob: '23649493c4d4c602e8d990db7bb5fade11747cc3',
  sha256: '8a73b178be5b2f15ebcc84e83741d42e242ea4650f1d590fb2c1bcee8b8bbcc4',
  bytes: 1078582,
  records: 777,
};
// Soldier ID, zero-based physical row and MoveType in the frozen table.
const pilot = [[102, 2, 2], [302, 56, 1], [338, 79, 5], [403, 86, 4], [510, 115, 3]];
const ids = pilot.map(([id]) => id);

function check(ok, reason) {
  if (!ok) throw new Error('Soldier MoveType validation failed: ' + reason);
}
function keys(record, expected) {
  return record !== null && typeof record === 'object' && !Array.isArray(record) &&
    isDeepStrictEqual(Object.keys(record), expected);
}
function uniqueIds(values, label) {
  const seen = new Set();
  for (const id of values) {
    check(Number.isSafeInteger(id) && id > 0, label + ' Soldier ID malformed');
    check(!seen.has(id), 'duplicate ' + label + ' Soldier ID=' + id);
    seen.add(id);
  }
}

function validate(owner, evidenceBytes, soldiers, movement) {
  const proof = JSON.parse(evidenceBytes);
  check(keys(owner, ['schemaVersion', 'scope', 'internalNormal']) && owner.schemaVersion === 1 &&
    owner.scope === 'Source-level Soldier MoveType values for the internal NORMAL pilot.', 'owner schema mismatch');
  const section = owner.internalNormal;
  check(keys(section, ['schemaVersion', 'records']) && section.schemaVersion === 1 &&
    Array.isArray(section.records), 'internalNormal schema mismatch');
  check(keys(proof, ['schemaVersion', 'source', 'records']) && proof.schemaVersion === 1 &&
    Array.isArray(proof.records), 'evidence schema mismatch');
  check(isDeepStrictEqual(proof.source, source), 'frozen source pin mismatch');

  const rows = section.records;
  for (const row of rows) {
    check(keys(row, ['soldierId', 'moveType', 'provenance']), 'canonical record schema mismatch');
  }
  const canonicalIds = rows.map(row => row.soldierId);
  uniqueIds(canonicalIds, 'canonical');
  check(soldiers?.schemaVersion === 1 && Array.isArray(soldiers.records) && soldiers.records.every(row => Number.isSafeInteger(row?.id)),
    'Soldier identity schema mismatch');
  for (const id of canonicalIds) {
    const matches = soldiers.records.filter(row => row.id === id);
    check(matches.length === 1 && matches[0].entity === 'Soldier' && matches[0].variant === 'NORMAL',
      'unique NORMAL identity required for ID=' + id);
  }
  // Movement supplies membership only. Its projection keeps its own diagnostics.
  check(movement !== null && typeof movement === 'object', 'internal movement membership schema mismatch');
  const publicRows = projectPublicSoldierBfMovePoints(movement).records;
  const internal = movement.internalNormal?.records;
  check(movement.internalNormal?.schemaVersion === 1 && [publicRows, internal].every(list => Array.isArray(list) && list.every(row => Number.isSafeInteger(row?.soldierId))),
    'internal movement membership schema mismatch');
  for (const id of canonicalIds) {
    check(!publicRows.some(row => row.soldierId === id), 'public overlap for ID=' + id);
    check(internal.filter(row => row.soldierId === id).length === 1, 'unique internal movement membership required for ID=' + id);
  }
  check(isDeepStrictEqual(canonicalIds, ids), 'canonical ID set or order mismatch');

  for (const row of proof.records) {
    check(keys(row, ['recordLocator', 'rawFields']), 'evidence record schema mismatch');
    check(keys(row.rawFields, ['ID', 'Rank', 'Useable', 'MoveType']), 'evidence rawFields schema mismatch');
  }
  const proofIds = proof.records.map(row => row.rawFields.ID);
  uniqueIds(proofIds, 'evidence');
  check(isDeepStrictEqual(proofIds, ids), 'evidence ID set or order mismatch');
  for (const [i, [id, physical, type]] of pilot.entries()) {
    const { recordLocator, rawFields } = proof.records[i];
    check(recordLocator === '/' + physical, 'frozen physical locator mismatch for ID=' + id);
    check(rawFields.Rank === 3 && rawFields.Useable === true, 'frozen rank or Useable mismatch for ID=' + id);
    check(rawFields.MoveType === type, 'frozen MoveType mismatch for ID=' + id);
  }
  for (const [i, [id, , type]] of pilot.entries()) {
    check(rows[i].provenance === `${evidencePath}#/records/${i}/rawFields/MoveType`,
      'canonical evidence locator mismatch for ID=' + id);
    check(rows[i].moveType === type, 'canonical MoveType mismatch for ID=' + id);
  }
  check(createHash('sha256').update(evidenceBytes).digest('hex') ===
    '22d3859005ac878b42339a974c138de9ccbd3fdc94426364cb3d2bc1990309ea', 'evidence bytes mismatch');
  return rows.length;
}

export async function loadAndValidateSoldierMoveTypes(root = process.cwd()) {
  async function read(path, label) {
    try {
      return await readFile(resolve(root, path));
    } catch (error) {
      if (error.code === 'ENOENT') check(false, label + ' missing');
      throw error;
    }
  }
  const owner = JSON.parse(await read('canonical/soldier-move-types.v1.json', 'canonical owner'));
  const evidence = await read(evidencePath, 'evidence');
  const soldiers = JSON.parse(await read('canonical/soldiers.v1.json', 'Soldier identity'));
  const movement = JSON.parse(await read('canonical/soldier-bf-move-points.v1.json', 'Soldier movement owner'));
  return validate(owner, evidence, soldiers, movement);
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const count = await loadAndValidateSoldierMoveTypes();
    console.log(`Internal NORMAL MoveType: PASS (${count} records)`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
