import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual as equal } from 'node:util';
import { loadAndValidateGeneralSsrPublication } from './validate-general-ssr-equipment-publication.mjs';

const ownerPath = 'canonical/general-ssr-equipment-restrictions.v1.json';
const proofPath = 'evidence/source/equipment/general-ssr-equipment-restrictions-pilot.v1.json';

// Frozen tuples are independent of the supplied proof. Columns after ID and
// physical row are ArmyIds/JobIds (null means absent), or Army_ID for jobs.
const sources = {
  "equipment": {
    "repository": "LuceatLuxVestra42/langrisser-future-guide",
    "commit": "6475e63ee23d18adf733756c26a14fa9e3ed662c",
    "path": "data/configdata/ConfigDataEquipmentInfo.json",
    "bytes": 1343806,
    "sha256": "b4e4a27c68a7038c1b282140b82a634c9d18c348f79b9e6d411840c7ffe54e70",
    "gitBlob": "353c4f00b44a2ba0f8eb32dd03a76c3224635d04"
  },
  "job": {
    "repository": "LuceatLuxVestra42/langrisser-future-guide",
    "commit": "6475e63ee23d18adf733756c26a14fa9e3ed662c",
    "path": "data/configdata/ConfigDataJobInfo.json",
    "bytes": 2424034,
    "sha256": "2e522fc464549cfe7ed1f5974e166b3952fa7398e07d0610ec2a90b950e094cf",
    "gitBlob": "4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133"
  },
  "army": {
    "repository": "LuceatLuxVestra42/langrisser-future-guide",
    "commit": "6475e63ee23d18adf733756c26a14fa9e3ed662c",
    "path": "data/configdata/ConfigDataArmyInfo.json",
    "bytes": 24527,
    "sha256": "a7548167b1f7fdd2085a85f59e3f80a31e2a97145a48d413b9863483e139e7ad",
    "gitBlob": "d412bab69675ada2dd89ea9e0c6a4c0f73e658f5"
  }
};
const equipment = [
  [6,5,[2,6,11],[1008,1009,1010,1006,1007,1106,1107,1020,1021,1034,1035,736,737,719,853,854,616,1044,1045,1046,1049,1050,1051,1059,1060,1063,1064,1067,1068,1069,1214,1215,1216,1217,1070,1071,1072,426,1076,1077,1078,893,894,1079,1080,1081,1087,1088,20812,20813,1089,1090,1091,1092,1093,1094,1095,1096,1218,1219,20814,201015,201016]],
  [52,51,[6,11],[1008,1009,1010,1006,1007,1106,1107,1020,1021,853,854,616,1089,1090,1091,20243]],
  [73,72,[7,8,9],[388,389,424,425,1218,1219,20229,446,447,519,520,521]],
  [100,99,[1,2,5,6,7,8,9,11,27],[1204,1207,1220]],
  [115,114,null,null]
];
const jobs = [
  [388,235,3], [389,236,3], [424,275,4], [425,276,4], [426,277,4],
  [446,296,4], [447,297,4], [519,321,5], [520,322,5], [521,323,5],
  [616,339,8], [719,393,7], [736,410,7], [737,411,7], [853,541,8],
  [854,542,8], [893,581,8], [894,582,8], [1006,624,9], [1007,625,9],
  [1008,626,9], [1009,627,9], [1010,628,9], [1020,638,9], [1021,639,9],
  [1034,652,9], [1035,653,9], [1044,662,9], [1045,663,9], [1046,664,9],
  [1049,667,9], [1050,668,9], [1051,669,9], [1059,677,9], [1060,678,9],
  [1063,681,9], [1064,682,9], [1067,685,9], [1068,686,9], [1069,687,9],
  [1070,688,9], [1071,689,9], [1072,690,9], [1076,694,9], [1077,695,9],
  [1078,696,9], [1079,697,9], [1080,698,9], [1081,699,9], [1087,705,9],
  [1088,706,9], [1089,707,9], [1090,708,9], [1091,709,9], [1092,710,9],
  [1093,711,9], [1094,712,9], [1095,713,9], [1096,714,9], [1106,743,9],
  [1107,744,9], [1204,817,27], [1207,820,27], [1214,827,27], [1215,828,27],
  [1216,829,27], [1217,830,27], [1218,831,27], [1219,832,27], [1220,833,27],
  [20229,170,2], [20243,184,2], [20812,598,8], [20813,599,8], [20814,600,8],
  [201015,732,9], [201016,733,9]
];
const armies = [
  [1,0], [2,1], [3,2], [4,3], [5,4], [6,5],
  [7,6], [8,7], [9,8], [11,10], [27,26]
];
const integer = n => Number.isSafeInteger(n) && n >= 0;
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const keys = (v, names) => object(v) && Object.keys(v).length === names.length && names.every(k => Object.hasOwn(v, k));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function check(ok, reason) {
  if (!ok) throw new Error(`General SSR Equipment restrictions validation failed: ${reason}`);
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
    check(!seen.has(id), `duplicate ${label} ID=${id}`);
    seen.add(id);
  }
}

// Reproduce only the frozen display projection. JobInfo supplies Army_ID.
export function projectRestrictionDisplay(raw, armyByJob) {
  const generalArmyIds = [...new Set(raw.ArmyIds)];
  const specialJobIds = [];
  let redundantJobIdsCount = 0;
  for (const id of new Set(raw.JobIds)) {
    if (generalArmyIds.includes(armyByJob.get(id))) redundantJobIdsCount++;
    else specialJobIds.push(id);
  }
  const mode = generalArmyIds.length
    ? (specialJobIds.length ? 'army-plus-job-exceptions' : 'army-only')
    : (specialJobIds.length ? 'job-only' : 'unrestricted-by-fields');
  return { mode, generalArmyIds, specialJobIds, redundantJobIdsCount };
}

function proofRows(rows, required, optional = []) {
  return Array.isArray(rows) && rows.every(row =>
    keys(row, ['recordLocator', 'rawFields']) && object(row.rawFields) && integer(row.rawFields.ID)
    && required.every(k => Object.hasOwn(row.rawFields, k))
    && Object.keys(row.rawFields).every(k => required.includes(k) || optional.includes(k)));
}

function checkIds(rows, expected, label) {
  const ids = rows.map(row => row.rawFields.ID);
  unique(ids, label);
  check(equal(ids, expected.map(([id]) => id)), label + ' ID set or order mismatch');
}

function checkDependencies(rows, expected, kind) {
  checkIds(rows, expected, kind + ' dependency');
  for (const [i, [id, index, armyId]] of expected.entries()) {
    check(rows[i].recordLocator === '/' + index, kind + ' physical locator mismatch for ID=' + id);
    if (kind === 'Job') check(rows[i].rawFields.Army_ID === armyId, 'Job Army_ID mismatch for ID=' + id);
  }
}

export function validateGeneralSsrEquipmentRestrictions(owner, proof, equipmentIdentity, approvedPublicIds) {
  check(keys(owner, ['schemaVersion', 'scope', 'records']) && owner.schemaVersion === 1
    && owner.scope === 'Internal General SSR Equipment frozen restriction display pilot'
    && Array.isArray(owner.records) && owner.records.every(row =>
      keys(row, ['equipmentId', 'mode', 'generalArmyIds', 'specialJobIds', 'redundantJobIdsCount', 'provenance'])
      && integer(row.equipmentId)), 'owner schema mismatch');
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'jobs', 'armies']) && proof.schemaVersion === 1
    && proofRows(proof.records, ['ID', 'Rank'], ['ArmyIds', 'JobIds'])
    && proofRows(proof.jobs, ['ID', 'Army_ID']) && proofRows(proof.armies, ['ID']), 'proof schema mismatch');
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
  checkIds(proof.records, equipment, 'proof Equipment');
  for (const [i, [id, index, armyIds, jobIds]] of equipment.entries()) {
    const { recordLocator, rawFields: raw } = proof.records[i];
    check(recordLocator === '/' + index, 'equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'equipment Rank mismatch for ID=' + id);
    const fields = [['ArmyIds', armyIds], ['JobIds', jobIds]];
    for (const [key, expected] of fields) {
      check(expected === null ? !Object.hasOwn(raw, key) : Array.isArray(raw[key]) && raw[key].every(integer),
        'equipment restriction field shape mismatch for ID=' + id);
    }
    check(fields.every(([key, expected]) => expected === null || equal(raw[key], expected)),
      'equipment restriction literal mismatch for ID=' + id);
  }
  checkDependencies(proof.jobs, jobs, 'Job');
  checkDependencies(proof.armies, armies, 'Army');
  const armyByJob = new Map(proof.jobs.map(({ rawFields }) => [rawFields.ID, rawFields.Army_ID]));
  for (const [i, { equipmentId, provenance, ...display }] of owner.records.entries()) {
    check(provenance === proofPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(equal(display, projectRestrictionDisplay(proof.records[i].rawFields, armyByJob)),
      'owner display projection mismatch for ID=' + equipmentId);
  }
}

export async function loadAndValidateGeneralSsrEquipmentRestrictions(root, equipmentIdentity, approvedPublicIds) {
  const owner = await readDocument(root, ownerPath, 'owner');
  const proof = await readDocument(root, proofPath, 'proof');
  validateGeneralSsrEquipmentRestrictions(owner.data, proof.data, equipmentIdentity, approvedPublicIds);
  check(sha(proof.bytes) === '0e009921ac756216d38914646380d2e09f64226b9510f94b92041f4f9e4c9115', 'proof bytes mismatch');
  check(sha(owner.bytes) === '092ef7c537f2b16756a7ffb556538042d28590242faaade272df6bfe87172a68', 'owner bytes mismatch');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const { approvedPublicIds } = await loadAndValidateGeneralSsrPublication();
    const identity = JSON.parse(await readFile('canonical/general-ssr-equipment.v1.json'));
    await loadAndValidateGeneralSsrEquipmentRestrictions(process.cwd(), identity, approvedPublicIds);
    console.log(`General SSR Equipment restrictions: PASS (${equipment.length} records)`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
