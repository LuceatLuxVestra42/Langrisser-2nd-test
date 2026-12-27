import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const ownerPath = 'canonical/hero-final-job-army-id-internal.v1.json';
const proofPath = 'evidence/source/jobs/hero-final-job-army-id-3-7.v1.json';
const relationsPath = 'canonical/hero-job-relations.v1.json';
const mobilityPath = 'canonical/hero-final-job-base-mobility.v1.json';

function check(condition, code, reason) {
  if (!condition) throw new Error(`NORMAL final Job Army_ID [${code}]: ${reason}`);
}

function keys(value, expected) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && isDeepStrictEqual(Object.keys(value).sort(), [...expected].sort());
}

export function validateHeroFinalJobArmyId({ owner, proof, relations, mobility }) {
  check(keys(proof, ['schemaVersion', 'source', 'jobs', 'armyEndpoints', 'normalFinalReferences'])
    && proof.schemaVersion === 1 && Array.isArray(proof.jobs)
    && proof.jobs.every(row => keys(row, ['jobId', 'sourceRecordIndex', 'Army_ID']))
    && Array.isArray(proof.armyEndpoints) && Array.isArray(proof.normalFinalReferences),
  'SCHEMA', 'proof shape');
  check(isDeepStrictEqual(proof.source, source), 'SOURCE', 'frozen JobInfo or ArmyInfo pin');
  check(proof.jobs.length === expected.length
    && proof.jobs.every((r, i) => r.jobId === expected[i][2])
    && new Set(proof.jobs.map(r => r.jobId)).size === proof.jobs.length, 'SET', 'ordered pilot Job IDs');
  for (const [i, [heroId, connectionId, jobId, index, armyId]] of expected.entries()) {
    const row = proof.jobs[i];
    check(row.sourceRecordIndex === index, 'LOCATOR', `JobInfo row for Job ${jobId}`);
    check(row.Army_ID === armyId, 'VALUE', `Army_ID for Job ${jobId}`);
  }
  check(isDeepStrictEqual(proof.armyEndpoints, endpointRows), 'ARMY', 'physical ArmyInfo endpoints');
  const refs = expected.map(([heroId, jobConnectionId, jobId]) => ({ heroId, jobConnectionId, jobId }));
  check(isDeepStrictEqual(proof.normalFinalReferences, refs), 'RELATION', 'ordered NORMAL final references');
  for (const { heroId, jobConnectionId, jobId } of refs) {
    check(relations.records.filter(r => r.heroId === heroId && r.jobId === jobId).length === 1
      && mobility.records.filter(r => r.heroId === heroId && r.connectionId === jobConnectionId && r.jobId === jobId).length === 1,
    'RELATION', `admitted Hero/connection/Job ${heroId}/${jobConnectionId}/${jobId}`);
  }
  check(keys(owner, ['schemaVersion', 'scope', 'records']) && owner.schemaVersion === 1
    && owner.scope === scope && Array.isArray(owner.records), 'OWNER', 'owner schema and scope');
  const canonical = proof.jobs.map(({ jobId, Army_ID }, index) => ({
    jobId, Army_ID, provenance: `${proofPath}#/jobs/${index}/Army_ID`,
  }));
  check(isDeepStrictEqual(owner.records, canonical), 'OWNER', 'unique ordered Army_ID records and provenance');
}

export async function validateHeroFinalJobArmyIdFromRoot(root) {
  async function load(path) {
    try {
      const bytes = await readFile(resolve(root, path));
      return { bytes, value: JSON.parse(bytes) };
    } catch (error) {
      if (error.code === 'ENOENT' || error instanceof SyntaxError) {
        check(false, 'LOAD', path);
      }
      throw error;
    }
  }
  const [owner, proof, relations, mobility] = await Promise.all(
    [ownerPath, proofPath, relationsPath, mobilityPath].map(load),
  );
  const historical = { ...owner.value, scope, records: Array.isArray(owner.value?.records) ? owner.value.records.slice(0, 10) : owner.value?.records };
  validateHeroFinalJobArmyId({ owner: historical, proof: proof.value, relations: relations.value, mobility: mobility.value });
  const digest = bytes => createHash('sha256').update(bytes).digest('hex');
  check(digest(proof.bytes) === proofDigest
    && digest(JSON.stringify(historical, null, 2) + '\n') === ownerDigest, 'BYTES', 'pinned owner and proof bytes');
  const batch = await load(firstBatchPath);
  const firstView = { ...owner.value, scope: firstScope,
    records: Array.isArray(owner.value?.records) ? owner.value.records.slice(0, 68) : owner.value?.records };
  validateHeroFinalJobArmyFirstBatch({ owner: firstView, proof: batch.value, historical, relations: relations.value, mobility: mobility.value });
  check(digest(batch.bytes) === firstProofDigest && digest(JSON.stringify(firstView, null, 2) + '\n') === firstOwnerDigest,
    'BYTES', 'pinned first batch owner and proof bytes');
  const second = await load(secondBatchPath);
  validateHeroFinalJobArmySecondBatch({
    owner: owner.value, proof: second.value, historical: firstView, relations: relations.value, mobility: mobility.value,
  });
  check(digest(second.bytes) === secondProofDigest && digest(owner.bytes) === secondOwnerDigest,
    'BYTES', 'pinned second batch owner and proof bytes');
  console.log('NORMAL final Job Army_ID pilot: PASS (5 Heroes; 10 unique Jobs)');
  console.log('NORMAL final Job Army_ID first batch: PASS (65 Heroes; 122 references; 58 new Jobs)');
  console.log('NORMAL final Job Army_ID second batch: PASS (65 Heroes; 130 references; 81 new Jobs)');
}

const scope = "NORMAL displayed final-job Army_ID, Heroes 3–7 pilot. Numeric JobInfo literal only.";
const source = {"job": {"ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c", "path": "data/configdata/ConfigDataJobInfo.json", "bytes": 2424034, "sha256": "2e522fc464549cfe7ed1f5974e166b3952fa7398e07d0610ec2a90b950e094cf", "gitBlob": "4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133"}, "army": {"ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c", "path": "data/configdata/ConfigDataArmyInfo.json", "bytes": 24527, "sha256": "a7548167b1f7fdd2085a85f59e3f80a31e2a97145a48d413b9863483e139e7ad", "gitBlob": "d412bab69675ada2dd89ea9e0c6a4c0f73e658f5"}};
const expected = [[3, 35, 104, 3, 1], [3, 36, 605, 328, 6], [4, 46, 808, 496, 8], [4, 45, 810, 498, 8], [5, 54, 812, 500, 8], [5, 55, 813, 501, 8], [6, 64, 307, 196, 3], [6, 65, 306, 195, 3], [7, 75, 208, 52, 2], [7, 74, 205, 49, 2]];
const endpointRows = [{"sourceRecordIndex": 0, "ID": 1}, {"sourceRecordIndex": 1, "ID": 2}, {"sourceRecordIndex": 2, "ID": 3}, {"sourceRecordIndex": 5, "ID": 6}, {"sourceRecordIndex": 7, "ID": 8}];
const ownerDigest = "b538e0eb9730246cb95e8ca1ec831f884f1b06b07fbcab363f60236de7ca8840";
const proofDigest = "101bba8e7b66ce192a43f088f4e83f533c225996bf0ca4a374c158f8423a2705";

export function validateHeroFinalJobArmyFirstBatch(input) {
  return validateContinuation(input, { label: 'first', rows: firstBatch, endpoints: firstArmyRows,
    proofPath: firstBatchPath, batchScope: firstScope });
}

export function validateHeroFinalJobArmySecondBatch(input) {
  return validateContinuation(input, { label: 'second', rows: secondBatch, endpoints: secondArmyRows,
    proofPath: secondBatchPath, batchScope: secondScope });
}

function validateContinuation({ owner, proof, historical, relations, mobility },
  { label, rows, endpoints, proofPath, batchScope }) {
  check(keys(proof, ['schemaVersion', 'source', 'jobs', 'armyEndpoints', 'normalFinalReferences'])
    && proof.schemaVersion === 1 && Array.isArray(proof.jobs)
    && proof.jobs.every(row => keys(row, ['jobId', 'sourceRecordIndex', 'Army_ID']))
    && Array.isArray(proof.armyEndpoints) && Array.isArray(proof.normalFinalReferences),
  'SCHEMA', `${label} batch proof shape`);
  check(isDeepStrictEqual(proof.source, source), 'SOURCE', `${label} batch frozen pins`);
  const priorJobs = new Map(historical.records.map(row => [row.jobId, row.Army_ID]));
  const newJobs = new Map();
  for (const [, , jobId, sourceRecordIndex, Army_ID] of rows) {
    if (priorJobs.has(jobId)) {
      check(priorJobs.get(jobId) === Army_ID, 'OWNER', `${label} batch reuse for Job ${jobId}`);
    } else if (!newJobs.has(jobId)) {
      newJobs.set(jobId, { jobId, sourceRecordIndex, Army_ID });
    }
  }
  const expectedJobs = [...newJobs.values()];
  check(isDeepStrictEqual(proof.jobs.map(row => row.jobId), [...newJobs.keys()]), 'SET', `ordered ${label} batch new Job IDs`);
  for (const [i, row] of proof.jobs.entries()) {
    const expected = expectedJobs[i];
    check(row.sourceRecordIndex === expected.sourceRecordIndex, 'LOCATOR', `${label} batch JobInfo row for Job ${row.jobId}`);
    check(row.Army_ID === expected.Army_ID, 'VALUE', `${label} batch Army_ID for Job ${row.jobId}`);
  }
  check(isDeepStrictEqual(proof.armyEndpoints, endpoints), 'ARMY', `${label} batch physical ArmyInfo endpoints`);
  const refs = rows.map(([heroId, jobConnectionId, jobId]) => ({ heroId, jobConnectionId, jobId }));
  check(isDeepStrictEqual(proof.normalFinalReferences, refs), 'RELATION', `ordered ${label} batch NORMAL final references`);
  for (const { heroId, jobConnectionId, jobId } of refs) {
    check(relations.records.filter(r => r.heroId === heroId && r.jobId === jobId).length === 1
      && mobility.records.filter(r => r.heroId === heroId && r.connectionId === jobConnectionId && r.jobId === jobId).length === 1,
    'RELATION', `${label} batch admitted Hero/connection/Job ${heroId}/${jobConnectionId}/${jobId}`);
  }
  const canonical = [...historical.records, ...expectedJobs.map(({ jobId, Army_ID }, index) => ({
    jobId, Army_ID, provenance: `${proofPath}#/jobs/${index}/Army_ID`,
  }))];
  check(keys(owner, ['schemaVersion', 'scope', 'records']) && owner.schemaVersion === 1
    && owner.scope === batchScope && isDeepStrictEqual(owner.records, canonical),
  'OWNER', `${label} batch unique ordered records and provenance`);
}

const firstBatchPath = "evidence/source/jobs/hero-final-job-army-id-first65.v1.json";
const firstScope = "NORMAL displayed final-job Army_ID, pilot and first qualified 65-Hero batch. Numeric JobInfo literal only.";
const firstBatch = [
  [1, 17, 307, 196, 3],
  [1, 18, 206, 50, 2],
  [1, 19, 405, 256, 4],
  [1, 20, 1104, 741, 11],
  [1, 21, 604, 327, 6],
  [8, 84, 810, 498, 8],
  [8, 85, 706, 380, 7],
  [9, 94, 903, 619, 7],
  [9, 95, 1003, 621, 9],
  [10, 104, 209, 53, 2],
  [10, 105, 809, 497, 8],
  [11, 114, 604, 327, 6],
  [11, 115, 406, 257, 4],
  [12, 124, 206, 50, 2],
  [12, 125, 104, 3, 1],
  [13, 134, 704, 378, 7],
  [13, 135, 810, 498, 8],
  [14, 144, 405, 256, 4],
  [14, 145, 1105, 742, 11],
  [17, 174, 708, 382, 7],
  [17, 175, 707, 381, 7],
  [18, 184, 705, 379, 7],
  [18, 185, 808, 496, 8],
  [19, 194, 503, 305, 5],
  [20, 204, 305, 194, 3],
  [20, 205, 352, 199, 7],
  [21, 214, 105, 4, 1],
  [21, 215, 208, 52, 2],
  [22, 224, 704, 378, 7],
  [23, 234, 1105, 742, 11],
  [24, 244, 304, 193, 3],
  [25, 254, 405, 256, 4],
  [25, 255, 104, 3, 1],
  [26, 264, 605, 328, 6],
  [26, 265, 406, 257, 4],
  [27, 274, 306, 195, 3],
  [27, 275, 1105, 742, 11],
  [28, 284, 1104, 741, 11],
  [28, 285, 1007, 625, 9],
  [29, 294, 814, 502, 8],
  [29, 295, 352, 199, 7],
  [30, 304, 707, 381, 7],
  [30, 305, 704, 378, 7],
  [31, 314, 811, 499, 8],
  [31, 315, 810, 498, 8],
  [32, 324, 304, 193, 3],
  [32, 325, 104, 3, 1],
  [33, 334, 105, 4, 1],
  [33, 335, 812, 500, 8],
  [34, 344, 207, 51, 2],
  [34, 345, 1104, 741, 11],
  [35, 354, 808, 496, 8],
  [35, 355, 709, 383, 7],
  [36, 364, 1104, 741, 11],
  [36, 365, 604, 327, 6],
  [37, 374, 1205, 818, 3],
  [37, 375, 1206, 819, 5],
  [37, 376, 1207, 820, 27],
  [38, 383, 353, 200, 3],
  [38, 384, 819, 507, 8],
  [39, 394, 1108, 745, 11],
  [39, 395, 1010, 628, 9],
  [40, 404, 204, 48, 2],
  [41, 414, 503, 305, 5],
  [42, 424, 605, 328, 6],
  [43, 434, 808, 496, 8],
  [44, 444, 304, 193, 3],
  [45, 454, 405, 256, 4],
  [47, 474, 304, 193, 3],
  [48, 484, 104, 3, 1],
  [49, 494, 604, 327, 6],
  [49, 495, 405, 256, 4],
  [51, 514, 704, 378, 7],
  [51, 515, 818, 506, 8],
  [52, 524, 503, 305, 5],
  [52, 525, 405, 256, 4],
  [53, 534, 207, 51, 2],
  [53, 535, 304, 193, 3],
  [54, 544, 1014, 632, 9],
  [54, 545, 1015, 633, 9],
  [55, 554, 104, 3, 1],
  [55, 555, 306, 195, 3],
  [56, 564, 712, 386, 7],
  [56, 565, 808, 496, 8],
  [57, 574, 826, 514, 8],
  [57, 575, 811, 499, 8],
  [58, 584, 215, 59, 2],
  [58, 585, 105, 4, 1],
  [59, 594, 714, 388, 9],
  [59, 595, 716, 390, 7],
  [60, 604, 214, 58, 2],
  [60, 605, 604, 327, 6],
  [61, 614, 704, 378, 7],
  [61, 615, 823, 511, 8],
  [62, 624, 204, 48, 2],
  [62, 625, 503, 305, 5],
  [63, 634, 207, 51, 2],
  [63, 635, 1114, 751, 11],
  [64, 644, 117, 16, 1],
  [64, 645, 306, 195, 3],
  [65, 654, 505, 307, 5],
  [65, 655, 204, 48, 2],
  [66, 664, 405, 256, 4],
  [66, 665, 218, 62, 2],
  [67, 674, 604, 327, 6],
  [67, 675, 1105, 742, 11],
  [69, 693, 107, 6, 1],
  [69, 694, 108, 7, 1],
  [70, 703, 1106, 743, 9],
  [70, 704, 1104, 741, 11],
  [71, 713, 704, 378, 7],
  [71, 714, 1017, 635, 9],
  [72, 723, 212, 56, 2],
  [72, 724, 211, 55, 2],
  [73, 733, 609, 332, 6],
  [73, 734, 610, 333, 6],
  [74, 743, 812, 500, 8],
  [74, 744, 821, 509, 7],
  [75, 753, 229, 73, 2],
  [75, 754, 725, 399, 7],
  [76, 763, 405, 256, 4],
  [76, 764, 306, 195, 3],
];
const firstArmyRows = [{"sourceRecordIndex": 0, "ID": 1}, {"sourceRecordIndex": 1, "ID": 2}, {"sourceRecordIndex": 2, "ID": 3}, {"sourceRecordIndex": 3, "ID": 4}, {"sourceRecordIndex": 4, "ID": 5}, {"sourceRecordIndex": 5, "ID": 6}, {"sourceRecordIndex": 6, "ID": 7}, {"sourceRecordIndex": 7, "ID": 8}, {"sourceRecordIndex": 8, "ID": 9}, {"sourceRecordIndex": 10, "ID": 11}, {"sourceRecordIndex": 26, "ID": 27}];
const firstProofDigest = "af7b545e0ae3e7105aa58dc4afeea7539f77b2a2dc91bcf989e41c4bab0f630e";
const firstOwnerDigest = "995638e5a3e314266f69df23bb62304b7bf6fca5cfea7f637f5162798b212819";

const secondBatchPath = "evidence/source/jobs/hero-final-job-army-id-second65.v1.json";

const secondScope = "NORMAL displayed final-job Army_ID, pilot and first two qualified 65-Hero batches. Numeric JobInfo literal only.";

const secondBatch = [
  [77, 773, 206, 50, 2],
  [77, 774, 307, 196, 3],
  [78, 783, 604, 327, 6],
  [78, 784, 1118, 755, 11],
  [79, 793, 355, 202, 3],
  [79, 794, 217, 61, 2],
  [80, 803, 357, 204, 3],
  [80, 804, 110, 9, 1],
  [81, 813, 828, 516, 8],
  [81, 814, 359, 206, 7],
  [82, 823, 832, 520, 8],
  [82, 824, 1019, 637, 9],
  [83, 833, 1111, 748, 11],
  [83, 834, 1021, 639, 9],
  [84, 843, 1024, 642, 9],
  [84, 844, 718, 392, 7],
  [85, 853, 1026, 644, 9],
  [85, 854, 362, 209, 3],
  [86, 863, 224, 68, 2],
  [86, 864, 112, 11, 1],
  [87, 874, 226, 70, 2],
  [87, 875, 204, 48, 2],
  [88, 883, 613, 336, 6],
  [88, 884, 604, 327, 6],
  [89, 893, 221, 65, 2],
  [89, 894, 830, 518, 8],
  [91, 914, 115, 14, 1],
  [91, 915, 809, 497, 8],
  [92, 924, 810, 498, 8],
  [92, 925, 704, 378, 7],
  [93, 933, 365, 212, 3],
  [93, 934, 352, 199, 7],
  [94, 943, 722, 396, 7],
  [94, 944, 367, 214, 3],
  [95, 953, 1105, 742, 11],
  [95, 954, 1116, 753, 11],
  [96, 963, 704, 378, 7],
  [96, 964, 813, 501, 8],
  [97, 973, 105, 4, 1],
  [97, 974, 503, 305, 5],
  [98, 983, 1037, 655, 9],
  [98, 984, 411, 262, 4],
  [99, 993, 236, 80, 2],
  [99, 994, 719, 393, 7],
  [100, 1003, 843, 531, 8],
  [100, 1004, 735, 409, 7],
  [101, 1013, 307, 196, 3],
  [101, 1014, 306, 195, 3],
  [102, 1023, 704, 378, 7],
  [102, 1024, 840, 528, 8],
  [103, 1033, 615, 338, 6],
  [103, 1034, 207, 51, 2],
  [104, 1043, 204, 48, 2],
  [104, 1044, 123, 22, 1],
  [105, 1053, 823, 511, 8],
  [105, 1054, 704, 378, 7],
  [106, 1063, 214, 58, 2],
  [106, 1064, 1046, 664, 9],
  [108, 1083, 743, 417, 7],
  [108, 1084, 1040, 658, 9],
  [109, 1093, 826, 514, 8],
  [109, 1094, 707, 381, 7],
  [110, 1104, 405, 256, 4],
  [110, 1105, 205, 49, 2],
  [111, 1114, 810, 498, 8],
  [111, 1115, 727, 401, 7],
  [112, 1124, 240, 84, 2],
  [112, 1125, 412, 263, 4],
  [113, 1134, 741, 415, 7],
  [113, 1135, 810, 498, 8],
  [114, 1144, 846, 534, 8],
  [114, 1145, 848, 536, 8],
  [115, 1154, 839, 527, 8],
  [115, 1155, 306, 195, 3],
  [116, 1164, 730, 404, 7],
  [116, 1165, 704, 378, 7],
  [118, 1184, 247, 91, 2],
  [118, 1185, 205, 49, 2],
  [119, 1194, 857, 545, 8],
  [119, 1195, 707, 381, 7],
  [120, 1204, 826, 514, 8],
  [120, 1205, 731, 405, 7],
  [121, 1214, 1104, 741, 11],
  [121, 1215, 604, 327, 6],
  [122, 1224, 104, 3, 1],
  [122, 1225, 306, 195, 3],
  [123, 1234, 370, 217, 3],
  [123, 1235, 306, 195, 3],
  [124, 1244, 306, 195, 3],
  [124, 1245, 248, 92, 2],
  [125, 1254, 1028, 646, 9],
  [125, 1255, 835, 523, 8],
  [126, 1264, 1043, 661, 9],
  [126, 1265, 1126, 763, 11],
  [127, 1274, 117, 16, 1],
  [127, 1275, 1210, 823, 27],
  [129, 1294, 1058, 676, 9],
  [129, 1295, 704, 378, 7],
  [130, 1304, 131, 29, 1],
  [130, 1305, 214, 58, 2],
  [131, 1313, 704, 378, 7],
  [131, 1314, 408, 259, 4],
  [132, 1323, 118, 17, 1],
  [132, 1324, 837, 525, 8],
  [133, 1333, 207, 51, 2],
  [133, 1334, 231, 75, 2],
  [134, 1343, 733, 407, 7],
  [134, 1344, 1030, 648, 9],
  [135, 1353, 1035, 653, 9],
  [135, 1354, 234, 78, 2],
  [136, 1363, 1033, 651, 9],
  [136, 1364, 120, 19, 1],
  [137, 1373, 206, 50, 2],
  [137, 1374, 238, 82, 2],
  [138, 1383, 1123, 760, 11],
  [138, 1384, 1124, 761, 11],
  [139, 1393, 207, 51, 2],
  [139, 1394, 122, 21, 1],
  [140, 1403, 246, 90, 2],
  [140, 1404, 852, 540, 8],
  [141, 1413, 1129, 766, 11],
  [141, 1414, 856, 544, 8],
  [142, 1423, 618, 341, 6],
  [142, 1424, 854, 542, 8],
  [143, 1433, 251, 95, 2],
  [143, 1434, 207, 51, 2],
  [144, 1443, 126, 25, 1],
  [144, 1444, 307, 196, 3],
  [145, 1453, 207, 51, 2],
  [145, 1454, 863, 551, 8],
];

const secondArmyRows = [{"sourceRecordIndex": 0, "ID": 1}, {"sourceRecordIndex": 1, "ID": 2}, {"sourceRecordIndex": 2, "ID": 3}, {"sourceRecordIndex": 3, "ID": 4}, {"sourceRecordIndex": 4, "ID": 5}, {"sourceRecordIndex": 5, "ID": 6}, {"sourceRecordIndex": 6, "ID": 7}, {"sourceRecordIndex": 7, "ID": 8}, {"sourceRecordIndex": 8, "ID": 9}, {"sourceRecordIndex": 10, "ID": 11}, {"sourceRecordIndex": 26, "ID": 27}];

const secondProofDigest = "1d1de4e6184e14c38417aa4238798cadc18d9bf9f3eab04796c0f4f3666c768d";

const secondOwnerDigest = "b56037f79e9e6e53047edfce7f52aa9353e0ff49749bbddfd432c9a73918073c";
