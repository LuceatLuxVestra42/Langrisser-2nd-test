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
const firstScope = 'Internal Exclusive Equipment frozen restriction display pilot and first batch';
const secondScope = 'Internal Exclusive Equipment frozen restriction display pilot and two batches';
const secondPath = 'evidence/source/equipment/exclusive-equipment-restrictions-second65.v1.json';
const secondPilot = [[476, 333, ["ArmyIds", "JobIds"]], [477, 334, ["ArmyIds", "JobIds"]], [479, 336, ["ArmyIds", "JobIds"]], [484, 341, ["ArmyIds", "JobIds"]], [485, 342, ["ArmyIds", "JobIds"]], [486, 343, ["ArmyIds", "JobIds"]], [488, 345, ["ArmyIds", "JobIds"]], [489, 346, ["ArmyIds", "JobIds"]], [490, 347, ["ArmyIds", "JobIds"]], [495, 352, ["ArmyIds", "JobIds"]], [496, 353, ["ArmyIds", "JobIds"]], [497, 354, ["ArmyIds", "JobIds"]], [498, 355, ["ArmyIds", "JobIds"]], [499, 356, ["ArmyIds", "JobIds"]], [500, 357, ["ArmyIds", "JobIds"]], [501, 358, ["ArmyIds", "JobIds"]], [502, 359, ["ArmyIds", "JobIds"]], [507, 364, ["ArmyIds", "JobIds"]], [508, 365, ["ArmyIds", "JobIds"]], [509, 366, ["ArmyIds", "JobIds"]], [510, 367, ["ArmyIds", "JobIds"]], [511, 368, ["ArmyIds", "JobIds"]], [512, 369, ["ArmyIds", "JobIds"]], [513, 370, ["ArmyIds", "JobIds"]], [514, 371, ["ArmyIds", "JobIds"]], [519, 376, ["ArmyIds", "JobIds"]], [520, 377, ["ArmyIds", "JobIds"]], [521, 378, ["ArmyIds", "JobIds"]], [522, 379, ["ArmyIds", "JobIds"]], [523, 380, ["ArmyIds", "JobIds"]], [524, 381, ["ArmyIds", "JobIds"]], [525, 382, ["ArmyIds", "JobIds"]], [526, 383, ["ArmyIds", "JobIds"]], [531, 388, ["ArmyIds", "JobIds"]], [532, 389, ["ArmyIds", "JobIds"]], [533, 390, ["ArmyIds", "JobIds"]], [534, 391, ["ArmyIds", "JobIds"]], [535, 392, ["ArmyIds", "JobIds"]], [536, 393, ["ArmyIds", "JobIds"]], [537, 394, ["ArmyIds", "JobIds"]], [538, 395, ["ArmyIds", "JobIds"]], [539, 396, ["ArmyIds", "JobIds"]], [540, 397, ["ArmyIds", "JobIds"]], [545, 402, ["ArmyIds", "JobIds"]], [546, 403, ["ArmyIds", "JobIds"]], [547, 404, ["ArmyIds", "JobIds"]], [548, 405, ["ArmyIds", "JobIds"]], [549, 406, ["ArmyIds", "JobIds"]], [550, 407, ["ArmyIds", "JobIds"]], [551, 408, ["ArmyIds", "JobIds"]], [552, 409, ["ArmyIds", "JobIds"]], [557, 414, ["ArmyIds", "JobIds"]], [558, 415, ["ArmyIds", "JobIds"]], [559, 416, ["ArmyIds", "JobIds"]], [560, 417, ["ArmyIds", "JobIds"]], [561, 418, ["ArmyIds", "JobIds"]], [562, 419, ["ArmyIds", "JobIds"]], [567, 424, ["ArmyIds", "JobIds"]], [568, 425, ["ArmyIds", "JobIds"]], [569, 426, ["ArmyIds", "JobIds"]], [570, 427, ["ArmyIds", "JobIds"]], [572, 429, ["ArmyIds", "JobIds"]], [573, 430, ["ArmyIds", "JobIds"]], [578, 435, ["ArmyIds", "JobIds"]], [579, 436, ["ArmyIds", "JobIds"]]];
const secondJobs = [[20233, 174, 2], [20234, 175, 2], [20235, 176, 2]];
const finalScope = 'Internal Exclusive Equipment frozen restriction display complete approved cohort';
const finalPath = 'evidence/source/equipment/exclusive-equipment-restrictions-final32.v1.json';
const finalPilot = [[580, 437, ["ArmyIds", "JobIds"]], [581, 438, ["ArmyIds", "JobIds"]], [582, 439, ["ArmyIds", "JobIds"]], [587, 444, ["ArmyIds", "JobIds"]], [588, 445, ["ArmyIds", "JobIds"]], [589, 446, ["ArmyIds", "JobIds"]], [590, 447, ["ArmyIds", "JobIds"]], [595, 452, ["ArmyIds", "JobIds"]], [596, 453, ["ArmyIds", "JobIds"]], [597, 454, ["ArmyIds", "JobIds"]], [598, 455, ["ArmyIds", "JobIds"]], [603, 460, ["ArmyIds", "JobIds"]], [604, 461, ["ArmyIds", "JobIds"]], [605, 462, ["ArmyIds", "JobIds"]], [606, 463, ["ArmyIds", "JobIds"]], [611, 468, ["ArmyIds", "JobIds"]], [612, 469, ["ArmyIds", "JobIds"]], [613, 470, ["ArmyIds", "JobIds"]], [614, 471, ["ArmyIds", "JobIds"]], [619, 476, ["ArmyIds", "JobIds"]], [620, 477, ["ArmyIds", "JobIds"]], [621, 478, ["ArmyIds", "JobIds"]], [622, 479, ["ArmyIds", "JobIds"]], [627, 484, ["ArmyIds", "JobIds"]], [628, 485, ["ArmyIds", "JobIds"]], [629, 486, ["ArmyIds", "JobIds"]], [634, 491, ["ArmyIds", "JobIds"]], [635, 492, ["ArmyIds", "JobIds"]], [636, 493, ["ArmyIds", "JobIds"]], [637, 494, ["ArmyIds", "JobIds"]], [638, 495, ["ArmyIds", "JobIds"]], [643, 500, ["ArmyIds", "JobIds"]]];
const finalJobs = [[20812, 598, 8], [20813, 599, 8]];
const firstPath = 'evidence/source/equipment/exclusive-equipment-restrictions-first65.v1.json';
const firstPilot = [[273, 230, ["ArmyIds", "JobIds"]], [274, 231, ["ArmyIds", "JobIds"]], [275, 232, ["ArmyIds", "JobIds"]], [276, 233, ["ArmyIds", "JobIds"]], [278, 235, ["ArmyIds", "JobIds"]], [279, 236, ["ArmyIds", "JobIds"]], [280, 237, ["ArmyIds", "JobIds"]], [281, 238, ["ArmyIds", "JobIds"]], [287, 244, ["ArmyIds", "JobIds"]], [292, 249, ["ArmyIds", "JobIds"]], [293, 250, ["ArmyIds", "JobIds"]], [294, 251, ["ArmyIds", "JobIds"]], [295, 252, ["ArmyIds", "JobIds"]], [296, 253, ["ArmyIds", "JobIds"]], [297, 254, ["ArmyIds", "JobIds"]], [298, 255, ["ArmyIds", "JobIds"]], [403, 260, ["ArmyIds", "JobIds"]], [404, 261, ["ArmyIds", "JobIds"]], [405, 262, ["ArmyIds", "JobIds"]], [406, 263, ["ArmyIds", "JobIds"]], [411, 268, ["ArmyIds", "JobIds"]], [412, 269, ["ArmyIds", "JobIds"]], [413, 270, []], [414, 271, ["ArmyIds", "JobIds"]], [415, 272, ["ArmyIds", "JobIds"]], [416, 273, ["ArmyIds", "JobIds"]], [417, 274, ["ArmyIds", "JobIds"]], [418, 275, ["ArmyIds", "JobIds"]], [423, 280, ["ArmyIds", "JobIds"]], [424, 281, ["ArmyIds", "JobIds"]], [425, 282, ["ArmyIds", "JobIds"]], [426, 283, ["ArmyIds", "JobIds"]], [427, 284, []], [428, 285, ["ArmyIds", "JobIds"]], [429, 286, ["ArmyIds", "JobIds"]], [434, 291, ["ArmyIds", "JobIds"]], [435, 292, ["ArmyIds", "JobIds"]], [436, 293, ["ArmyIds", "JobIds"]], [437, 294, ["ArmyIds", "JobIds"]], [438, 295, ["ArmyIds", "JobIds"]], [439, 296, ["ArmyIds", "JobIds"]], [440, 297, ["ArmyIds", "JobIds"]], [441, 298, ["ArmyIds", "JobIds"]], [446, 303, ["ArmyIds", "JobIds"]], [447, 304, ["ArmyIds", "JobIds"]], [448, 305, ["ArmyIds", "JobIds"]], [449, 306, ["ArmyIds", "JobIds"]], [450, 307, ["ArmyIds", "JobIds"]], [451, 308, ["ArmyIds", "JobIds"]], [452, 309, []], [453, 310, ["ArmyIds", "JobIds"]], [454, 311, ["ArmyIds", "JobIds"]], [455, 312, ["ArmyIds", "JobIds"]], [460, 317, ["ArmyIds", "JobIds"]], [461, 318, ["ArmyIds", "JobIds"]], [462, 319, ["ArmyIds", "JobIds"]], [463, 320, ["ArmyIds", "JobIds"]], [464, 321, ["ArmyIds", "JobIds"]], [465, 322, ["ArmyIds", "JobIds"]], [466, 323, ["ArmyIds", "JobIds"]], [467, 324, ["ArmyIds", "JobIds"]], [472, 329, ["ArmyIds", "JobIds"]], [473, 330, ["ArmyIds", "JobIds"]], [474, 331, ["ArmyIds", "JobIds"]], [475, 332, ["ArmyIds", "JobIds"]]];
const firstJobs = [[244, 88, 8], [286, 130, 2], [287, 131, 2], [363, 210, 3], [364, 211, 3], [365, 212, 3], [388, 235, 3], [389, 236, 3], [407, 258, 4], [408, 259, 4], [424, 275, 4], [425, 276, 4], [427, 278, 4], [428, 279, 4], [432, 283, 4], [433, 284, 4], [444, 294, 4], [445, 295, 4], [446, 296, 4], [447, 297, 4], [510, 312, 5], [511, 313, 5], [512, 314, 5], [519, 321, 5], [520, 322, 5], [521, 323, 5], [616, 339, 8], [633, 356, 6], [726, 400, 7], [727, 401, 7], [769, 443, 7], [780, 454, 7], [781, 455, 7], [807, 495, 8], [812, 500, 8], [817, 505, 8], [820, 508, 7], [821, 509, 7], [831, 519, 8], [832, 520, 8], [836, 524, 8], [837, 525, 8], [844, 532, 8], [845, 533, 8], [846, 534, 8], [847, 535, 8], [848, 536, 8], [851, 539, 8], [852, 540, 8], [853, 541, 8], [854, 542, 8], [869, 557, 8], [870, 558, 8], [871, 559, 8], [872, 560, 8], [873, 561, 8], [879, 567, 8], [880, 568, 8], [881, 569, 8], [882, 570, 8], [883, 571, 8], [888, 576, 8], [889, 577, 8], [890, 578, 8], [891, 579, 8], [892, 580, 8], [1006, 624, 9], [1007, 625, 9], [1008, 626, 9], [1009, 627, 9], [1010, 628, 9], [1011, 629, 9], [1012, 630, 9], [1013, 631, 9], [1014, 632, 9], [1015, 633, 9], [1018, 636, 9], [1019, 637, 9], [1020, 638, 9], [1021, 639, 9], [1031, 649, 9], [1032, 650, 9], [1033, 651, 9], [1036, 654, 9], [1037, 655, 9], [1089, 707, 9], [1090, 708, 9], [1091, 709, 9], [1106, 743, 9], [1107, 744, 9], [1125, 762, 11], [1126, 763, 11], [1127, 764, 11], [1128, 765, 11], [1129, 766, 11], [1208, 821, 27], [1209, 822, 27], [1210, 823, 27], [1211, 824, 27], [1212, 825, 27], [1213, 826, 27], [20229, 170, 2], [20243, 184, 2], [20815, 601, 8], [20816, 602, 8], [20817, 603, 8], [20818, 604, 8], [20819, 605, 8], [201004, 721, 9], [201005, 722, 9]];
const firstArmies = [[1, 0], [4, 3], [5, 4], [6, 5], [7, 6], [11, 10], [27, 26]];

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

function validateEquipment(records, expected = pilot, label = '', expectedDigest = '0caf7f7fb4dee4dfc7f26dcfacd2ba3ac5881313cdc86b41acb4f286a16f40f6') {
  const actual = records.map(row => row.rawFields.ID);
  unique(actual, label + 'proof Equipment');
  check(equal(actual, expected.map(([id]) => id)), label + 'proof Equipment ID set or order mismatch');
  for (const [i, [id, row, fields]] of expected.entries()) {
    const { recordLocator, rawFields: raw } = records[i];
    check(recordLocator === '/' + row, label + 'equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, label + 'equipment Rank mismatch for ID=' + id);
    check(['ArmyIds', 'JobIds'].every(key => Object.hasOwn(raw, key) === fields.includes(key)),
      label + 'equipment restriction key presence mismatch for ID=' + id);
    check(fields.every(key => Array.isArray(raw[key]) && raw[key].every(integer)),
      label + 'equipment restriction array type mismatch for ID=' + id);
  }
  check(digest(records) === expectedDigest,
    label + 'equipment raw projection digest mismatch');
}

function validateDependencies(rows, pins, role, expectedDigest, label = '') {
  const actual = rows.map(row => row.rawFields.ID);
  unique(actual, label + role + ' dependency');
  check(equal(actual, pins.map(([id]) => id)), label + role + ' dependency ID set or order mismatch');
  for (const [i, [id, row, army]] of pins.entries()) {
    check(rows[i].recordLocator === '/' + row, label + role + ' physical locator mismatch for ID=' + id);
    if (role === 'Job') check(rows[i].rawFields.Army_ID === army, label + 'Job Army_ID mismatch for ID=' + id);
  }
  check(digest(rows) === expectedDigest, label + role + ' dependency digest mismatch');
}

export async function loadAndValidateExclusiveEquipmentRestrictions(root) {
  const canonical = JSON.parse(await readFile(resolve(root, 'canonical/exclusive-equipment.v1.json'), 'utf8'));
  const evidenceText = await readFile(resolve(root, 'evidence/exclusive-equipment-identity.v1.json'), 'utf8');
  validateExclusiveEquipmentIdentity({ canonical, evidence: JSON.parse(evidenceText), evidenceText });
  const owner = await load(resolve(root, ownerPath), 'owner');
  const proof = await load(resolve(root, proofPath), 'proof');
  const allRecords = owner.data;
  const isFinal = allRecords && !Array.isArray(allRecords) && allRecords.scope === finalScope;
  const entire = isFinal ? {...allRecords,scope:secondScope,records:Array.isArray(allRecords.records) ? allRecords.records.slice(0,135) : allRecords.records} : allRecords;
  const isSecond = entire && !Array.isArray(entire) && entire.scope === secondScope;
  const full = isSecond ? {...entire,scope:firstScope,records:Array.isArray(entire.records) ? entire.records.slice(0,70) : entire.records} : entire;
  const extended = full && !Array.isArray(full) && full.scope === firstScope;
  const view = extended ? {...full, scope, records:Array.isArray(full.records) ? full.records.slice(0,5) : full.records} : full;
  validateSchema(view, proof.data);
  const approved = new Set(canonical.records.map(row => row.equipmentId));
  const actual = view.records.map(row => row.equipmentId);
  unique(actual, 'owner Equipment');
  for (const id of actual) {
    check(approved.has(id), 'owner Equipment ID is not approved Exclusive Equipment: ' + id);
  }
  check(equal(actual, ids), 'owner ID set or order mismatch');
  validateEquipment(proof.data.records);
  validateDependencies(proof.data.jobs, jobs, 'Job', '7d46093a4259f18de12e19bc8943885a22511559f86ca9af88e7295a54c6dd14');
  validateDependencies(proof.data.armies, armies, 'Army', 'b639f8802427d4593df5f59b5d5481e11cb10ca9182ff97fab91a76b62aaf26c');

  const armyByJob = new Map(proof.data.jobs.map(({ rawFields }) => [rawFields.ID, rawFields.Army_ID]));
  for (const [index, { equipmentId, provenance, ...display }] of view.records.entries()) {
    const raw = proof.data.records[index].rawFields;
    check(equal(display, projectRestrictionDisplay(raw, armyByJob)), 'owner display projection mismatch for ID=' + equipmentId);
    check(provenance === proofPath + '#/records/' + index, 'owner proof pointer mismatch for ID=' + equipmentId);
  }
  check(sha256(proof.bytes) === '95d399dbfe4d504f1159af9a3a0703efe1e3678353ae2a45a0d702030077bad4', 'proof bytes mismatch');
  const restored = Buffer.from(JSON.stringify(view, null, 2) + '\n');
  check(sha256(extended ? restored : owner.bytes) === '35ae3fe85e86bddfeef6e965effb08ad4fc6f9d51f6af44c222981017cdbcae2', extended ? 'owner restore bytes mismatch' : 'owner bytes mismatch');
  check(extended, 'first65 owner scope mismatch');
  check(Array.isArray(full.records), 'first65 owner schema mismatch');
  const next = await load(resolve(root, firstPath), 'first65 proof');
  const suffix = full.records.slice(5);
  check(suffix.every(row => keys(row, ['equipmentId','mode','generalArmyIds','specialJobIds','redundantJobIdsCount','provenance']) && integer(row.equipmentId) && typeof row.mode === 'string' && typeof row.provenance === 'string' && Array.isArray(row.generalArmyIds) && Array.isArray(row.specialJobIds) && integer(row.redundantJobIdsCount)), 'first65 owner schema mismatch');
  check(keys(next.data,['schemaVersion','sources','records','jobs','armies']) && next.data.schemaVersion === 1 && proofRows(next.data.records,['ID','Rank'],['ArmyIds','JobIds']) && proofRows(next.data.jobs,['ID','Army_ID']) && proofRows(next.data.armies,['ID']), 'first65 proof schema mismatch');
  check(equal(next.data.sources,sources), 'first65 proof source pin mismatch');
  const all = full.records.map(row => row.equipmentId);
  unique(all,'owner Equipment');
  for (const id of all) check(approved.has(id), 'owner Equipment ID is not approved Exclusive Equipment: ' + id);
  check(equal(suffix.map(row => row.equipmentId),firstPilot.map(([id]) => id)), 'first65 owner ID set or order mismatch');
  validateEquipment(next.data.records,firstPilot,'first65 ','61e9aede4664010915c54a7f2835d93afd7ad50518df3b4eccac6a4f30310a90');
  validateDependencies(next.data.jobs,firstJobs,'Job','b683672d26f50ecd2fffa1c73e83031b43c004c0353fb5e1add61aea259a02cc','first65 ');
  validateDependencies(next.data.armies,firstArmies,'Army','0f84d05a1370ce4c5c405e13938db7c54c314f7f56463615a1786418c13616c4','first65 ');
  const combined = new Map([...proof.data.jobs,...next.data.jobs].map(({rawFields}) => [rawFields.ID,rawFields.Army_ID]));
  const allowedArmy = new Set([...proof.data.armies,...next.data.armies].map(({rawFields}) => rawFields.ID));
  for (const row of next.data.records) {
    check((row.rawFields.JobIds ?? []).every(id => combined.has(id)), 'first65 Job dependency ID set or order mismatch');
    check((row.rawFields.ArmyIds ?? []).every(id => allowedArmy.has(id)), 'first65 Army dependency ID set or order mismatch');
  }
  for (const [i,{equipmentId,provenance,...display}] of suffix.entries()) {
    check(equal(display,projectRestrictionDisplay(next.data.records[i].rawFields,combined)), 'first65 owner display projection mismatch for ID='+equipmentId);
    check(provenance === firstPath+'#/records/'+i,'first65 owner proof pointer mismatch for ID='+equipmentId);
  }
  check(sha256(next.bytes)==='c0ff394a5a451067fff33933fb68ddbb4d8d8aa6892ca0c6e9483a405bab7344','first65 proof bytes mismatch');
  const restore70 = Buffer.from(JSON.stringify(full, null, 2) + '\n');
  check(sha256(isSecond ? restore70 : owner.bytes)==='5674d30c3e6bbf2d3cef7381fd8f8f1c9cc2d489a3d83a396fce39142cca01f1','owner bytes mismatch');
  check(isSecond, 'second65 owner scope mismatch');
  check(Array.isArray(entire.records), 'second65 owner schema mismatch');
  const last = await load(resolve(root, secondPath), 'second65 proof');
  const newRows = entire.records.slice(70);
  check(newRows.every(row => keys(row, ['equipmentId','mode','generalArmyIds','specialJobIds','redundantJobIdsCount','provenance']) && integer(row.equipmentId) && typeof row.mode === 'string' && typeof row.provenance === 'string' && Array.isArray(row.generalArmyIds) && Array.isArray(row.specialJobIds) && integer(row.redundantJobIdsCount)), 'second65 owner schema mismatch');
  check(keys(last.data,['schemaVersion','sources','records','jobs','armies']) && last.data.schemaVersion === 1 && proofRows(last.data.records,['ID','Rank'],['ArmyIds','JobIds']) && proofRows(last.data.jobs,['ID','Army_ID']) && proofRows(last.data.armies,['ID']), 'second65 proof schema mismatch');
  check(equal(last.data.sources,sources), 'second65 proof source pin mismatch');
  const ownerIds=entire.records.map(row=>row.equipmentId);
  unique(ownerIds,'owner Equipment');
  for (const id of ownerIds) check(approved.has(id), 'owner Equipment ID is not approved Exclusive Equipment: '+id);
  check(equal(newRows.map(row=>row.equipmentId),secondPilot.map(([id])=>id)), 'second65 owner ID set or order mismatch');
  validateEquipment(last.data.records,secondPilot,'second65 ','d37f37c8e72fad6ae6c143e1810f006b32991a893c72ebabec4a44438bbe42c3');
  validateDependencies(last.data.jobs,secondJobs,'Job','a01b523240f978c3fe82372c3e2bfe075a11605f66d5678e780aeea6780c6f61','second65 ');
  validateDependencies(last.data.armies,[],'Army','4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945','second65 ');
  const newJobs = new Map(combined);
  for (const {rawFields} of last.data.jobs) {
    check(!newJobs.has(rawFields.ID),'second65 Job dependency ID set or order mismatch');
    newJobs.set(rawFields.ID,rawFields.Army_ID);
  }
  const usedJobs = new Set(), usedArmies = new Set();
  for (const {rawFields} of last.data.records) {
    for (const id of rawFields.JobIds ?? []) {check(newJobs.has(id),'second65 Job dependency ID set or order mismatch');usedJobs.add(id);}
    for (const id of rawFields.ArmyIds ?? []) {check(allowedArmy.has(id),'second65 Army dependency ID set or order mismatch');usedArmies.add(id);}
  }
  check(equal([...usedJobs].filter(id=>!combined.has(id)).sort((a,b)=>a-b),secondJobs.map(([id])=>id)), 'second65 Job dependency ID set or order mismatch');
  check([...usedArmies].every(id=>allowedArmy.has(id)), 'second65 Army dependency ID set or order mismatch');
  for (const [i,{equipmentId,provenance,...display}] of newRows.entries()) {
    check(equal(display,projectRestrictionDisplay(last.data.records[i].rawFields,newJobs)), 'second65 owner display projection mismatch for ID='+equipmentId);
    check(provenance === secondPath+'#/records/'+i,'second65 owner proof pointer mismatch for ID='+equipmentId);
  }
  check(sha256(last.bytes)==='36f97cbded75b8384a039a514d58e9f7f65d0e0d1029e2548dbcd72d9fac4b02','second65 proof bytes mismatch');
  const restore135 = Buffer.from(JSON.stringify(entire, null, 2) + '\n');
  check(sha256(isFinal ? restore135 : owner.bytes)==='b01f5081c3faa2e2e67914e1581b78722f4220b506b1303079df0c387a64b496','owner bytes mismatch');
  check(isFinal, 'final32 owner scope mismatch');
  check(Array.isArray(allRecords.records), 'final32 owner schema mismatch');
  const final = await load(resolve(root, finalPath), 'final32 proof');
  const finalRows = allRecords.records.slice(135);
  check(finalRows.every(row => keys(row, ['equipmentId','mode','generalArmyIds','specialJobIds','redundantJobIdsCount','provenance']) && integer(row.equipmentId) && typeof row.mode === 'string' && typeof row.provenance === 'string' && Array.isArray(row.generalArmyIds) && Array.isArray(row.specialJobIds) && integer(row.redundantJobIdsCount)), 'final32 owner schema mismatch');
  check(keys(final.data,['schemaVersion','sources','records','jobs','armies']) && final.data.schemaVersion === 1 && proofRows(final.data.records,['ID','Rank'],['ArmyIds','JobIds']) && proofRows(final.data.jobs,['ID','Army_ID']) && proofRows(final.data.armies,['ID']), 'final32 proof schema mismatch');
  check(equal(final.data.sources,sources), 'final32 proof source pin mismatch');
  const finalIds=allRecords.records.map(row=>row.equipmentId);
  unique(finalIds,'owner Equipment');
  for (const id of finalIds) check(approved.has(id), 'owner Equipment ID is not approved Exclusive Equipment: '+id);
  check(equal(finalRows.map(row=>row.equipmentId),finalPilot.map(([id])=>id)), 'final32 owner ID set or order mismatch');
  check(finalIds.length === approved.size && finalIds.every(id => approved.has(id)), 'final32 owner approved identity coverage mismatch');
  validateEquipment(final.data.records,finalPilot,'final32 ','fef3b29a5cea329133f531f85494d24d8ee55ae397107eaee36e22ba33cbdd9a');
  validateDependencies(final.data.jobs,finalJobs,'Job','0419e2e5cd6c3b530f1895925d661f23060db606875d0be4be713ede5a52f4e0','final32 ');
  validateDependencies(final.data.armies,[],'Army','4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945','final32 ');
  const finalMap = new Map(newJobs);
  for (const {rawFields} of final.data.jobs) {
    check(!finalMap.has(rawFields.ID),'final32 Job dependency ID set or order mismatch');
    finalMap.set(rawFields.ID,rawFields.Army_ID);
  }
  const finalUsedJobs = new Set(), finalUsedArmies = new Set();
  for (const {rawFields} of final.data.records) {
    for (const id of rawFields.JobIds ?? []) {check(finalMap.has(id),'final32 Job dependency ID set or order mismatch');finalUsedJobs.add(id);}
    for (const id of rawFields.ArmyIds ?? []) {check(allowedArmy.has(id),'final32 Army dependency ID set or order mismatch');finalUsedArmies.add(id);}
  }
  check(equal([...finalUsedJobs].filter(id=>!newJobs.has(id)).sort((a,b)=>a-b),finalJobs.map(([id])=>id)), 'final32 Job dependency ID set or order mismatch');
  check([...finalUsedArmies].every(id=>allowedArmy.has(id)), 'final32 Army dependency ID set or order mismatch');
  for (const [i,{equipmentId,provenance,...display}] of finalRows.entries()) {
    check(equal(display,projectRestrictionDisplay(final.data.records[i].rawFields,finalMap)), 'final32 owner display projection mismatch for ID='+equipmentId);
    check(provenance === finalPath+'#/records/'+i,'final32 owner proof pointer mismatch for ID='+equipmentId);
  }
  check(sha256(final.bytes)==='658f25c6713204564ecf987f86ae877928aa5a76f5a47c34938ef65e78f275ad','final32 proof bytes mismatch');
  check(sha256(owner.bytes)==='967b17f3697a27865722a48601016a773ad95eaaae67887bb34536477bab3a5f','owner bytes mismatch');
  return allRecords.records;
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
