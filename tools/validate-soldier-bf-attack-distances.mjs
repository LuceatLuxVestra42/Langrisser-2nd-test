import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { projectPublicSoldierBfMovePoints } from './validate-soldier-bf-move-points.mjs';

const evidencePath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-attack-distances-internal-pilot.v1.json';
const source = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  path: 'data/configdata/ConfigDataSoldierInfo.json',
  gitBlob: '23649493c4d4c602e8d990db7bb5fade11747cc3',
  sha256: '8a73b178be5b2f15ebcc84e83741d42e242ea4650f1d590fb2c1bcee8b8bbcc4',
  bytes: 1078582,
  records: 777,
};
// Soldier ID, zero-based physical row and BF_AttackDistance in the frozen table.
const pilot = [[102, 2, 1], [105, 5, 1], [302, 56, 1], [613, 131, 2], [616, 132, 2]];
const first65Path = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-attack-distances-internal-first65.v1.json';
const first65 = [[1,100,0,1],[1,200,25,1],[1,300,54,1],[1,303,57,1],[1,400,83,1],[1,500,106,1],[1,600,123,2],[1,617,133,2],[1,625,138,2],[1,800,156,2],[1,1000,180,1],[1,1102,211,2],[2,101,1,1],[2,103,3,1],[2,104,4,1],[2,201,26,1],[2,213,34,1],[2,228,38,1],[2,234,40,1],[2,301,55,1],[2,304,58,1],[2,323,67,1],[2,401,84,1],[2,407,90,1],[2,416,96,1],[2,501,107,1],[2,503,109,1],[2,601,124,2],[2,603,126,2],[2,604,127,2],[2,618,134,2],[2,619,135,2],[2,628,139,2],[2,801,157,2],[2,808,162,1],[2,1003,183,1],[2,1012,188,2],[2,1100,209,2],[2,1108,214,2],[3,106,6,1],[3,112,8,1],[3,128,16,1],[3,131,19,1],[3,133,21,1],[3,134,22,1],[3,135,23,1],[3,202,27,1],[3,219,36,1],[3,246,48,1],[3,247,49,1],[3,249,51,1],[3,250,52,1],[3,251,53,1],[3,317,65,1],[3,333,74,1],[3,334,75,1],[3,336,77,1],[3,337,78,1],[3,338,79,1],[3,339,80,1],[3,340,81,1],[3,341,82,1],[3,403,86,1],[3,420,98,1],[3,424,102,1]];
const final40Path = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-attack-distances-internal-final40.v1.json';
const final40 = [[3,425,103,1],[3,426,104,1],[3,427,105,1],[3,502,108,1],[3,510,115,1],[3,512,117,2],[3,513,118,2],[3,515,120,2],[3,516,121,2],[3,517,122,2],[3,635,142,2],[3,639,146,2],[3,640,147,2],[3,642,149,2],[3,643,150,2],[3,645,152,2],[3,646,153,2],[3,647,154,2],[3,648,155,2],[3,806,161,2],[3,813,165,2],[3,814,166,1],[3,817,169,2],[3,818,170,2],[3,819,171,2],[3,1006,184,1],[3,1009,186,1],[3,1032,201,1],[3,1033,202,1],[3,1035,204,1],[3,1036,205,1],[3,1037,206,2],[3,1038,207,2],[3,1104,212,2],[3,1112,216,2],[3,1114,218,2],[3,1115,219,2],[3,1116,220,2],[3,1117,221,2],[3,1118,222,2]];
const pilotIds = pilot.map(([id]) => id);
const ids = [...pilotIds, ...first65.map(([,id]) => id), ...final40.map(([,id]) => id)];

function check(ok, reason) {
  if (!ok) throw new Error('Soldier BF_AttackDistance validation failed: ' + reason);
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
    owner.scope === 'Source-level Soldier BF_AttackDistance values for the internal NORMAL pilot, first batch and final batch.', 'owner schema mismatch');
  const section = owner.internalNormal;
  check(keys(section, ['schemaVersion', 'records']) && section.schemaVersion === 1 &&
    Array.isArray(section.records), 'internalNormal schema mismatch');
  check(keys(proof, ['schemaVersion', 'source', 'records']) && proof.schemaVersion === 1 &&
    Array.isArray(proof.records), 'evidence schema mismatch');
  check(isDeepStrictEqual(proof.source, source), 'frozen source pin mismatch');

  const rows = section.records;
  for (const row of rows) {
    check(keys(row, ['soldierId', 'bfAttackDistance', 'provenance']), 'canonical record schema mismatch');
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
    check(keys(row.rawFields, ['ID', 'Rank', 'Useable', 'BF_AttackDistance']), 'evidence rawFields schema mismatch');
  }
  const proofIds = proof.records.map(row => row.rawFields.ID);
  uniqueIds(proofIds, 'evidence');
  check(isDeepStrictEqual(proofIds, pilotIds), 'evidence ID set or order mismatch');
  for (const [i, [id, physical, distance]] of pilot.entries()) {
    const { recordLocator, rawFields } = proof.records[i];
    check(recordLocator === '/' + physical, 'frozen physical locator mismatch for ID=' + id);
    check(rawFields.Rank === 3 && rawFields.Useable === true, 'frozen rank or Useable mismatch for ID=' + id);
    check(rawFields.BF_AttackDistance === distance, 'frozen BF_AttackDistance mismatch for ID=' + id);
  }
  for (const [i, [id, , distance]] of pilot.entries()) {
    check(rows[i].provenance === `${evidencePath}#/records/${i}/rawFields/BF_AttackDistance`,
      'canonical evidence locator mismatch for ID=' + id);
    check(rows[i].bfAttackDistance === distance, 'canonical BF_AttackDistance mismatch for ID=' + id);
  }
  check(createHash('sha256').update(evidenceBytes).digest('hex') ===
    'f46b5aa2e6cac9f874f1e4ad47fb8700c815db1686153bdcad407f6221872a9a', 'evidence bytes mismatch');
  const restored = structuredClone(owner);
  restored.scope = 'Source-level Soldier BF_AttackDistance values for the internal NORMAL pilot.';
  restored.internalNormal.records = restored.internalNormal.records.slice(0, 5);
  check(createHash('sha256').update(JSON.stringify(restored, null, 2) + '\n').digest('hex') ===
    '3285a0bc98a7c4d2835f5e58877c9970fa97fd5fdeac2179b6f610ea54d05f75', 'pilot owner bytes mismatch');
  return rows.length;
}

export async function loadAndValidateSoldierBfAttackDistances(root = process.cwd()) {
  async function read(path, label) {
    try {
      return await readFile(resolve(root, path));
    } catch (error) {
      if (error.code === 'ENOENT') check(false, label + ' missing');
      throw error;
    }
  }
  const owner = JSON.parse(await read('canonical/soldier-bf-attack-distances.v1.json', 'canonical owner'));
  const evidence = await read(evidencePath, 'evidence');
  const soldiers = JSON.parse(await read('canonical/soldiers.v1.json', 'Soldier identity'));
  const movement = JSON.parse(await read('canonical/soldier-bf-move-points.v1.json', 'Soldier movement owner'));
  const count = validate(owner, evidence, soldiers, movement);
  const bytes = await read(first65Path, 'first65 evidence');
  const proof = JSON.parse(bytes);
  check(keys(proof, ['schemaVersion', 'source', 'records']) && proof.schemaVersion === 1 && Array.isArray(proof.records), 'first65 evidence schema mismatch');
  check(isDeepStrictEqual(proof.source, source), 'first65 frozen source pin mismatch');
  for (const row of proof.records) {
    check(keys(row, ['recordLocator', 'rawFields']), 'first65 evidence record schema mismatch');
    check(keys(row.rawFields, ['ID', 'Rank', 'Useable', 'BF_AttackDistance']), 'first65 evidence rawFields schema mismatch');
  }
  uniqueIds(proof.records.map(r => r.rawFields.ID), 'first65 evidence');
  check(isDeepStrictEqual(proof.records.map(r => r.rawFields.ID), first65.map(([,id]) => id)), 'first65 evidence ID set or order mismatch');
  for (const [i,[rank,id,physical,distance]] of first65.entries()) {
    const claim = proof.records[i], row = owner.internalNormal.records[i+5];
    check(claim.recordLocator === '/' + physical, 'first65 frozen physical locator mismatch for ID=' + id);
    check(claim.rawFields.Rank === rank && claim.rawFields.Useable === true, 'first65 frozen rank or Useable mismatch for ID=' + id);
    check(claim.rawFields.BF_AttackDistance === distance, 'first65 frozen BF_AttackDistance mismatch for ID=' + id);
    check(row.provenance === `${first65Path}#/records/${i}/rawFields/BF_AttackDistance`, 'first65 canonical evidence locator mismatch for ID=' + id);
    check(row.bfAttackDistance === distance, 'first65 canonical BF_AttackDistance mismatch for ID=' + id);
  }
  check(createHash('sha256').update(bytes).digest('hex') === 'd080eee9f49f04a0d7c93adf4a1340535f4fe73d88f8e291dcc8a5e8f4bbecb8', 'first65 evidence bytes mismatch');
  const restored70 = structuredClone(owner);
  restored70.scope = 'Source-level Soldier BF_AttackDistance values for the internal NORMAL pilot and first batch.';
  restored70.internalNormal.records = restored70.internalNormal.records.slice(0, 70);
  check(createHash('sha256').update(JSON.stringify(restored70, null, 2) + '\n').digest('hex') === '70e25c9f7a87980c6c36c5fe01b597028fbadfd5683feaf27078bdd6fcec01f1', 'first65 owner bytes mismatch');
  const finalBytes = await read(final40Path, 'final40 evidence');
  const final = JSON.parse(finalBytes);
  check(keys(final, ['schemaVersion','source','records']) && final.schemaVersion === 1 && Array.isArray(final.records), 'final40 evidence schema mismatch');
  check(isDeepStrictEqual(final.source, source), 'final40 frozen source pin mismatch');
  for (const row of final.records) {
    check(keys(row, ['recordLocator','rawFields']), 'final40 evidence record schema mismatch');
    check(keys(row.rawFields, ['ID','Rank','Useable','BF_AttackDistance']), 'final40 evidence rawFields schema mismatch');
  }
  uniqueIds(final.records.map(r => r.rawFields.ID), 'final40 evidence');
  check(isDeepStrictEqual(final.records.map(r => r.rawFields.ID), final40.map(([,id]) => id)), 'final40 evidence ID set or order mismatch');
  for (const [i,[rank,id,physical,distance]] of final40.entries()) {
    const claim = final.records[i], row = owner.internalNormal.records[i+70];
    check(claim.recordLocator === '/' + physical, 'final40 frozen physical locator mismatch for ID=' + id);
    check(claim.rawFields.Rank === rank && claim.rawFields.Useable === true, 'final40 frozen rank or Useable mismatch for ID=' + id);
    check(claim.rawFields.BF_AttackDistance === distance, 'final40 frozen BF_AttackDistance mismatch for ID=' + id);
    check(row.provenance === `${final40Path}#/records/${i}/rawFields/BF_AttackDistance`, 'final40 canonical evidence locator mismatch for ID=' + id);
    check(row.bfAttackDistance === distance, 'final40 canonical BF_AttackDistance mismatch for ID=' + id);
  }
  check(createHash('sha256').update(finalBytes).digest('hex') === '4ba1b8e3c7630d36e7de20c0b267f639c618224acf40d3f9fc43f6e9e30dba4d', 'final40 evidence bytes mismatch');
  return count;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const count = await loadAndValidateSoldierBfAttackDistances();
    console.log(`Internal NORMAL BF_AttackDistance: PASS (${count} records)`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
