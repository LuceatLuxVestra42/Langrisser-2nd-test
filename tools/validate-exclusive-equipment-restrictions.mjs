import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual as equal } from 'node:util';
import { validateExclusiveEquipmentIdentity } from './validate-exclusive-equipment-identity.mjs';
import { projectRestrictionDisplay } from './validate-general-ssr-equipment-restrictions.mjs';

const ownerPath = 'canonical/exclusive-equipment-restrictions.v1.json';
const proofPath = 'evidence/source/equipment/exclusive-equipment-restrictions-pilot5.v1.json';
const scope = 'Internal Exclusive Equipment frozen restriction display pilot';
const sources = {
  'equipment': {
    'repository': 'LuceatLuxVestra42/langrisser-future-guide',
    'ref': '6475e63ee23d18adf733756c26a14fa9e3ed662c',
    'path': 'data/configdata/ConfigDataEquipmentInfo.json',
    'bytes': 1343806,
    'sha256': 'b4e4a27c68a7038c1b282140b82a634c9d18c348f79b9e6d411840c7ffe54e70',
    'gitBlob': '353c4f00b44a2ba0f8eb32dd03a76c3224635d04'
  },
  'job': {
    'repository': 'LuceatLuxVestra42/langrisser-future-guide',
    'ref': '6475e63ee23d18adf733756c26a14fa9e3ed662c',
    'path': 'data/configdata/ConfigDataJobInfo.json',
    'bytes': 2424034,
    'sha256': '2e522fc464549cfe7ed1f5974e166b3952fa7398e07d0610ec2a90b950e094cf',
    'gitBlob': '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133'
  },
  'army': {
    'repository': 'LuceatLuxVestra42/langrisser-future-guide',
    'ref': '6475e63ee23d18adf733756c26a14fa9e3ed662c',
    'path': 'data/configdata/ConfigDataArmyInfo.json',
    'bytes': 24527,
    'sha256': 'a7548167b1f7fdd2085a85f59e3f80a31e2a97145a48d413b9863483e139e7ad',
    'gitBlob': 'd412bab69675ada2dd89ea9e0c6a4c0f73e658f5'
  },
  'consumer': {
    'repository': 'LuceatLuxVestra42/langrisser-future-guide',
    'ref': '7318905d9bc95f058b9599823a199f54793ebe26',
    'path': 'data/generated/equipment_stage3_5_exclusive_consumer.json',
    'bytes': 685033,
    'sha256': 'a10c2a7e1c4f5ff5d4d15d6a2526bcf72216ca508c6ae8f5735217063278b56a',
    'gitBlob': '014885f23a507f6c0171172290f010a351e015c5'
  },
  'rule': {
    'repository': 'LuceatLuxVestra42/langrisser-future-guide',
    'ref': '7318905d9bc95f058b9599823a199f54793ebe26',
    'path': 'scripts/build-equipment-stage2-6-restrictions.mjs',
    'bytes': 4367,
    'sha256': '2901f8352868ea124ea2be846798dc8eb9c449de12149a426975d447bfa9ced4',
    'gitBlob': '1a95d5536365a118f07b9bef0e37b0f94236967e'
  }
};

// Frozen physical rows and keys. Absent fields are distinct from empty arrays.
const pilot = [
  [277, 234, []],
  [286, 243, ['JobIds']],
  [478, 335, ['ArmyIds', 'JobIds']],
  [487, 344, ['ArmyIds', 'JobIds']],
  [571, 428, ['ArmyIds']]
];
const ids = pilot.map(([id]) => id);
// [ID, physical row, Army_ID (Job only)]. These describe the display inputs only.
const jobs = [
  [426, 277, 4], [719, 393, 7], [736, 410, 7], [737, 411, 7], [804, 492, 8],
  [809, 497, 8], [838, 526, 8], [839, 527, 8], [841, 529, 8], [858, 546, 8],
  [862, 550, 8], [863, 551, 8], [878, 566, 8], [886, 574, 8], [887, 575, 8],
  [893, 581, 8], [894, 582, 8], [1025, 643, 9], [1026, 644, 9], [1034, 652, 9],
  [1035, 653, 9], [1044, 662, 9], [1045, 663, 9], [1046, 664, 9], [1049, 667, 9],
  [1050, 668, 9], [1051, 669, 9], [1059, 677, 9], [1060, 678, 9], [1063, 681, 9],
  [1064, 682, 9], [1067, 685, 9], [1068, 686, 9], [1069, 687, 9], [1070, 688, 9],
  [1071, 689, 9], [1072, 690, 9], [1076, 694, 9], [1077, 695, 9], [1078, 696, 9],
  [1079, 697, 9], [1080, 698, 9], [1081, 699, 9], [1087, 705, 9], [1088, 706, 9],
  [1092, 710, 9], [1093, 711, 9], [1094, 712, 9], [1095, 713, 9], [1096, 714, 9],
  [1204, 817, 27], [1207, 820, 27], [1214, 827, 27], [1215, 828, 27], [1216, 829, 27],
  [1217, 830, 27], [1218, 831, 27], [1219, 832, 27], [1220, 833, 27], [20710, 481, 7],
  [20711, 482, 7], [20712, 483, 7], [20814, 600, 8], [201001, 718, 9], [201002, 719, 9],
  [201003, 720, 9], [201006, 723, 9], [201007, 724, 9], [201008, 725, 9], [201009, 726, 9],
  [201010, 727, 9], [201011, 728, 9], [201012, 729, 9], [201013, 730, 9], [201014, 731, 9],
  [201015, 732, 9], [201016, 733, 9], [201017, 734, 9], [201018, 735, 9]
];
const armies = [[2, 1], [3, 2], [8, 7], [9, 8]];
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = rows => sha256(JSON.stringify(rows));
const integer = Number.isSafeInteger;

function check(ok, reason) {
  if (!ok) throw new Error('Exclusive Equipment restrictions validation failed: ' + reason);
}

async function load(path, role) {
  let bytes;
  try {
    bytes = await readFile(path);
  } catch (error) {
    check(error.code !== 'ENOENT', role + ' file missing');
    throw error;
  }
  try {
    return { bytes, data: JSON.parse(bytes) };
  } catch {
    throw new Error('Exclusive Equipment restrictions validation failed: ' + role + ' JSON invalid');
  }
}

function keys(value, required, optional = []) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    required.every(key => Object.hasOwn(value, key)) &&
    Object.keys(value).every(key => required.includes(key) || optional.includes(key));
}

function proofRows(rows, required, optional) {
  return Array.isArray(rows) && rows.every(row => keys(row, ['recordLocator', 'rawFields']) &&
    keys(row.rawFields, required, optional) && integer(row.rawFields.ID));
}

function validateSchema(owner, proof) {
  check(keys(owner, ['schemaVersion', 'scope', 'records']) && owner.schemaVersion === 1 &&
    owner.scope === scope && Array.isArray(owner.records) && owner.records.every(row =>
      keys(row, ['equipmentId', 'mode', 'generalArmyIds', 'specialJobIds', 'redundantJobIdsCount', 'provenance']) &&
      integer(row.equipmentId) && typeof row.mode === 'string' && typeof row.provenance === 'string' &&
      Array.isArray(row.generalArmyIds) && Array.isArray(row.specialJobIds) && integer(row.redundantJobIdsCount)),
    'owner schema mismatch');
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'jobs', 'armies']) && proof.schemaVersion === 1 &&
    proofRows(proof.records, ['ID', 'Rank'], ['ArmyIds', 'JobIds']) &&
    proofRows(proof.jobs, ['ID', 'Army_ID']) && proofRows(proof.armies, ['ID']), 'proof schema mismatch');
  check(equal(proof.sources, sources), 'proof source pin mismatch');
}

function unique(values, role) {
  const seen = new Set();
  for (const id of values) {
    check(!seen.has(id), 'duplicate ' + role + ' ID=' + id);
    seen.add(id);
  }
}

function validateEquipment(records) {
  const actual = records.map(row => row.rawFields.ID);
  unique(actual, 'proof Equipment');
  check(equal(actual, ids), 'proof Equipment ID set or order mismatch');
  for (const [i, [id, row, fields]] of pilot.entries()) {
    const { recordLocator, rawFields: raw } = records[i];
    check(recordLocator === '/' + row, 'equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'equipment Rank mismatch for ID=' + id);
    check(['ArmyIds', 'JobIds'].every(key => Object.hasOwn(raw, key) === fields.includes(key)),
      'equipment restriction key presence mismatch for ID=' + id);
    check(fields.every(key => Array.isArray(raw[key]) && raw[key].every(integer)),
      'equipment restriction array type mismatch for ID=' + id);
  }
  check(digest(records) === '0caf7f7fb4dee4dfc7f26dcfacd2ba3ac5881313cdc86b41acb4f286a16f40f6',
    'equipment raw projection digest mismatch');
}

function validateDependencies(rows, pins, role, expectedDigest) {
  const actual = rows.map(row => row.rawFields.ID);
  unique(actual, role + ' dependency');
  check(equal(actual, pins.map(([id]) => id)), role + ' dependency ID set or order mismatch');
  for (const [i, [id, row, army]] of pins.entries()) {
    check(rows[i].recordLocator === '/' + row, role + ' physical locator mismatch for ID=' + id);
    if (role === 'Job') check(rows[i].rawFields.Army_ID === army, 'Job Army_ID mismatch for ID=' + id);
  }
  check(digest(rows) === expectedDigest, role + ' dependency digest mismatch');
}

export async function loadAndValidateExclusiveEquipmentRestrictions(root) {
  const canonical = JSON.parse(await readFile(resolve(root, 'canonical/exclusive-equipment.v1.json'), 'utf8'));
  const evidenceText = await readFile(resolve(root, 'evidence/exclusive-equipment-identity.v1.json'), 'utf8');
  validateExclusiveEquipmentIdentity({ canonical, evidence: JSON.parse(evidenceText), evidenceText });
  const owner = await load(resolve(root, ownerPath), 'owner');
  const proof = await load(resolve(root, proofPath), 'proof');
  validateSchema(owner.data, proof.data);
  const approved = new Set(canonical.records.map(row => row.equipmentId));
  const actual = owner.data.records.map(row => row.equipmentId);
  unique(actual, 'owner Equipment');
  for (const id of actual) {
    check(approved.has(id), 'owner Equipment ID is not approved Exclusive Equipment: ' + id);
  }
  check(equal(actual, ids), 'owner ID set or order mismatch');
  validateEquipment(proof.data.records);
  validateDependencies(proof.data.jobs, jobs, 'Job', '7d46093a4259f18de12e19bc8943885a22511559f86ca9af88e7295a54c6dd14');
  validateDependencies(proof.data.armies, armies, 'Army', 'b639f8802427d4593df5f59b5d5481e11cb10ca9182ff97fab91a76b62aaf26c');

  const armyByJob = new Map(proof.data.jobs.map(({ rawFields }) => [rawFields.ID, rawFields.Army_ID]));
  for (const [index, { equipmentId, provenance, ...display }] of owner.data.records.entries()) {
    const raw = proof.data.records[index].rawFields;
    check(equal(display, projectRestrictionDisplay(raw, armyByJob)), 'owner display projection mismatch for ID=' + equipmentId);
    check(provenance === proofPath + '#/records/' + index, 'owner proof pointer mismatch for ID=' + equipmentId);
  }
  check(sha256(proof.bytes) === '95d399dbfe4d504f1159af9a3a0703efe1e3678353ae2a45a0d702030077bad4', 'proof bytes mismatch');
  check(sha256(owner.bytes) === '35ae3fe85e86bddfeef6e965effb08ad4fc6f9d51f6af44c222981017cdbcae2', 'owner bytes mismatch');
  return owner.data.records;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const records = await loadAndValidateExclusiveEquipmentRestrictions(process.cwd());
    process.stdout.write('Exclusive Equipment restrictions: PASS (' + records.length + ' records)\n');
  } catch (error) {
    process.stderr.write(error.message + '\n');
    process.exitCode = 1;
  }
}
