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
  const secondView = { ...owner.value, scope: secondScope,
    records: Array.isArray(owner.value?.records) ? owner.value.records.slice(0, 149) : owner.value?.records };
  validateHeroFinalJobArmySecondBatch({
    owner: secondView, proof: second.value, historical: firstView, relations: relations.value, mobility: mobility.value,
  });
  check(digest(second.bytes) === secondProofDigest && digest(JSON.stringify(secondView, null, 2) + '\n') === secondOwnerDigest,
    'BYTES', 'pinned second batch owner and proof bytes');
  const third = await load(thirdBatchPath);
  const thirdView = { ...owner.value, scope: thirdScope,
    records: Array.isArray(owner.value?.records) ? owner.value.records.slice(0, 239) : owner.value?.records };
  validateHeroFinalJobArmyThirdBatch({
    owner: thirdView, proof: third.value, historical: secondView, relations: relations.value, mobility: mobility.value,
  });
  check(digest(third.bytes) === thirdProofDigest && digest(JSON.stringify(thirdView, null, 2) + '\n') === thirdOwnerDigest,
    'BYTES', 'pinned third batch owner and proof bytes');
  const final = await load(finalBatchPath);
  validateHeroFinalJobArmyFinalBatch({
    owner: owner.value, proof: final.value, historical: thirdView, relations: relations.value, mobility: mobility.value,
  });
  check(digest(final.bytes) === finalProofDigest && digest(owner.bytes) === finalOwnerDigest,
    'BYTES', 'pinned final batch owner and proof bytes');
  console.log('NORMAL final Job Army_ID pilot: PASS (5 Heroes; 10 unique Jobs)');
  console.log('NORMAL final Job Army_ID first batch: PASS (65 Heroes; 122 references; 58 new Jobs)');
  console.log('NORMAL final Job Army_ID second batch: PASS (65 Heroes; 130 references; 81 new Jobs)');
  console.log('NORMAL final Job Army_ID third batch: PASS (65 Heroes; 129 references; 90 new Jobs)');
  console.log('NORMAL final Job Army_ID final batch: PASS (65 Heroes; 113 references; 105 new Jobs)');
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

export function validateHeroFinalJobArmyThirdBatch(input) {
  return validateContinuation(input, { label: 'third', rows: thirdBatch, endpoints: thirdArmyRows,
    proofPath: thirdBatchPath, batchScope: thirdScope });
}

export function validateHeroFinalJobArmyFinalBatch(input) {
  return validateContinuation(input, { label: 'final', rows: finalBatch, endpoints: finalArmyRows,
    proofPath: finalBatchPath, batchScope: finalScope });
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

const thirdBatchPath = "evidence/source/jobs/hero-final-job-army-id-third65.v1.json";

const thirdScope = "NORMAL displayed final-job Army_ID, pilot and first three qualified 65-Hero batches. Numeric JobInfo literal only.";

const thirdBatch = [
  [146, 1463, 256, 100, 2],
  [146, 1464, 625, 348, 6],
  [147, 1473, 628, 351, 6],
  [147, 1474, 630, 353, 6],
  [148, 1483, 632, 355, 6],
  [148, 1484, 375, 222, 3],
  [99161, 991613, 243, 87, 2],
  [99161, 991614, 850, 538, 8],
  [99162, 991624, 1105, 742, 11],
  [99162, 991625, 621, 344, 6],
  [99163, 991633, 1048, 666, 9],
  [99163, 991634, 861, 549, 8],
  [99164, 991643, 1131, 768, 11],
  [99164, 991644, 206, 50, 2],
  [99165, 991653, 746, 420, 7],
  [99165, 991654, 866, 554, 8],
  [99166, 991663, 416, 267, 4],
  [99166, 991664, 1051, 669, 9],
  [99167, 991673, 1134, 771, 11],
  [99167, 991674, 604, 327, 6],
  [99168, 991684, 810, 498, 8],
  [99168, 991685, 808, 496, 8],
  [99169, 991694, 1053, 671, 9],
  [99169, 991695, 704, 378, 7],
  [99170, 991703, 205, 49, 2],
  [99170, 991704, 372, 219, 3],
  [99171, 991713, 704, 378, 7],
  [99171, 991714, 1055, 673, 9],
  [99172, 991723, 505, 307, 5],
  [99172, 991724, 509, 311, 5],
  [99173, 991733, 254, 98, 2],
  [99173, 991734, 868, 556, 8],
  [99174, 991743, 871, 559, 8],
  [99174, 991744, 873, 561, 8],
  [99175, 991753, 117, 16, 1],
  [99175, 991754, 1213, 826, 27],
  [99176, 991763, 376, 223, 3],
  [99176, 991764, 307, 196, 3],
  [99177, 991773, 749, 423, 7],
  [99177, 991774, 875, 563, 8],
  [99178, 991783, 705, 379, 7],
  [99178, 991784, 877, 565, 8],
  [99179, 991793, 257, 101, 2],
  [99179, 991794, 1136, 773, 11],
  [99180, 991803, 117, 16, 1],
  [99180, 991804, 405, 256, 4],
  [99181, 991813, 1105, 742, 11],
  [99181, 991814, 634, 357, 6],
  [99182, 991824, 206, 50, 2],
  [99182, 991825, 104, 3, 1],
  [99183, 991834, 503, 305, 5],
  [99183, 991835, 1138, 775, 11],
  [99184, 991843, 881, 569, 8],
  [99184, 991844, 259, 103, 2],
  [99185, 991853, 808, 496, 8],
  [99185, 991854, 751, 425, 7],
  [99186, 991863, 261, 105, 2],
  [99186, 991864, 1060, 678, 9],
  [99187, 991873, 754, 428, 7],
  [99187, 991874, 704, 378, 7],
  [99188, 991883, 704, 378, 7],
  [99188, 991884, 1062, 680, 9],
  [99189, 991893, 1140, 777, 11],
  [99189, 991894, 634, 357, 6],
  [99190, 991904, 117, 16, 1],
  [99190, 991905, 883, 571, 8],
  [99191, 991914, 810, 498, 8],
  [99191, 991915, 707, 381, 7],
  [99192, 991923, 265, 109, 2],
  [99192, 991924, 417, 268, 4],
  [99193, 991934, 637, 360, 6],
  [99193, 991935, 638, 361, 6],
  [99194, 991943, 207, 51, 2],
  [99194, 991944, 270, 114, 2],
  [99195, 991953, 267, 111, 2],
  [99195, 991954, 1064, 682, 9],
  [99196, 991963, 810, 498, 8],
  [99196, 991964, 756, 430, 7],
  [99197, 991973, 760, 434, 7],
  [99197, 991974, 1066, 684, 9],
  [99198, 991983, 380, 227, 3],
  [99198, 991984, 382, 229, 3],
  [99199, 991993, 763, 437, 7],
  [99199, 991994, 811, 499, 8],
  [99200, 992003, 641, 364, 6],
  [99200, 992004, 643, 366, 6],
  [99201, 992013, 273, 117, 2],
  [99201, 992014, 206, 50, 2],
  [99202, 992023, 134, 32, 1],
  [99202, 992024, 419, 270, 4],
  [99203, 992033, 512, 314, 5],
  [99203, 992034, 514, 316, 5],
  [99204, 992043, 1142, 779, 11],
  [99204, 992044, 1144, 781, 11],
  [99205, 992053, 766, 440, 7],
  [99205, 992054, 885, 573, 8],
  [99206, 992063, 385, 232, 3],
  [99206, 992064, 887, 575, 8],
  [99207, 992073, 890, 578, 8],
  [99207, 992074, 707, 381, 7],
  [99208, 992083, 117, 16, 1],
  [99208, 992084, 892, 580, 8],
  [99209, 992093, 767, 441, 7],
  [99209, 992094, 275, 119, 2],
  [99210, 992103, 768, 442, 7],
  [99210, 992104, 277, 121, 2],
  [99211, 992113, 280, 124, 2],
  [99211, 992114, 206, 50, 2],
  [99212, 992123, 1069, 687, 9],
  [99212, 992124, 421, 272, 4],
  [99213, 992133, 214, 58, 2],
  [99213, 992134, 516, 318, 5],
  [99214, 992143, 604, 327, 6],
  [99214, 992144, 645, 368, 6],
  [99215, 992153, 307, 196, 3],
  [99215, 992154, 387, 234, 3],
  [99216, 992163, 283, 127, 2],
  [99216, 992164, 423, 274, 4],
  [99217, 992173, 215, 59, 2],
  [99217, 992174, 137, 35, 1],
  [99218, 992183, 1217, 830, 27],
  [99218, 992184, 285, 129, 2],
  [99219, 992193, 704, 378, 7],
  [99219, 992194, 810, 498, 8],
  [99220, 992203, 704, 378, 7],
  [99220, 992204, 771, 445, 7],
  [99221, 992213, 1072, 690, 9],
  [99221, 992214, 287, 131, 2],
  [99222, 992222, 1075, 693, 9],
];

const thirdArmyRows = [{"sourceRecordIndex": 0, "ID": 1}, {"sourceRecordIndex": 1, "ID": 2}, {"sourceRecordIndex": 2, "ID": 3}, {"sourceRecordIndex": 3, "ID": 4}, {"sourceRecordIndex": 4, "ID": 5}, {"sourceRecordIndex": 5, "ID": 6}, {"sourceRecordIndex": 6, "ID": 7}, {"sourceRecordIndex": 7, "ID": 8}, {"sourceRecordIndex": 8, "ID": 9}, {"sourceRecordIndex": 10, "ID": 11}, {"sourceRecordIndex": 26, "ID": 27}];

const thirdProofDigest = "90adbb46db15cb50a3370781bd19a693a0ebcf675d7b7256a32e251eb0594c04";

const thirdOwnerDigest = "f6a1e3c703ea709d49d6243f194d501cb722dadac16bb70b6db5aba8470d5191";

const finalBatchPath = "evidence/source/jobs/hero-final-job-army-id-final65.v1.json";

const finalScope = "NORMAL displayed final-job Army_ID, pilot and all four qualified 65-Hero batches. Numeric JobInfo literal only.";

const finalBatch = [
  [99223, 992232, 290, 134, 2],
  [99224, 992242, 293, 137, 2],
  [99225, 992253, 389, 236, 3],
  [99225, 992254, 425, 276, 4],
  [99226, 992263, 296, 140, 2],
  [99226, 992264, 428, 279, 4],
  [99227, 992273, 431, 282, 4],
  [99227, 992274, 214, 58, 2],
  [99228, 992283, 1078, 696, 9],
  [99228, 992284, 894, 582, 8],
  [99229, 992293, 774, 448, 7],
  [99229, 992294, 896, 584, 8],
  [99230, 992303, 204, 48, 2],
  [99230, 992304, 1146, 783, 11],
  [99231, 992313, 777, 451, 7],
  [99231, 992314, 779, 453, 7],
  [99232, 992323, 20801, 587, 8],
  [99232, 992324, 781, 455, 7],
  [99233, 992333, 204, 48, 2],
  [99233, 992334, 304, 193, 3],
  [99234, 992343, 105, 4, 1],
  [99234, 992344, 1148, 785, 11],
  [99235, 992353, 20204, 145, 2],
  [99235, 992354, 20205, 146, 2],
  [99236, 992363, 1152, 789, 11],
  [99236, 992364, 1153, 790, 11],
  [99237, 992373, 20804, 590, 8],
  [99237, 992374, 783, 457, 7],
  [99238, 992383, 810, 498, 8],
  [99238, 992384, 20806, 592, 8],
  [99239, 992393, 704, 378, 7],
  [99239, 992394, 20808, 594, 8],
  [99240, 992403, 786, 460, 7],
  [99240, 992404, 20810, 596, 8],
  [99241, 992413, 20208, 149, 2],
  [99241, 992414, 518, 320, 5],
  [99242, 992423, 1081, 699, 9],
  [99242, 992424, 433, 284, 4],
  [99243, 992433, 648, 371, 6],
  [99243, 992434, 1155, 792, 11],
  [99244, 992443, 789, 463, 7],
  [99244, 992444, 1083, 701, 9],
  [99245, 992452, 20211, 152, 2],
  [99246, 992462, 436, 287, 4],
  [99247, 992472, 1158, 795, 11],
  [99248, 992483, 1086, 704, 9],
  [99248, 992484, 791, 465, 7],
  [99249, 992493, 1161, 798, 11],
  [99249, 992494, 20813, 599, 8],
  [99250, 992503, 20214, 155, 2],
  [99250, 992504, 1088, 706, 9],
  [99251, 992513, 1091, 709, 9],
  [99251, 992514, 1163, 800, 11],
  [99252, 992523, 20217, 158, 2],
  [99252, 992524, 140, 38, 1],
  [99253, 992533, 214, 58, 2],
  [99253, 992534, 1093, 711, 9],
  [99254, 992543, 440, 291, 4],
  [99254, 992544, 20219, 160, 2],
  [99255, 992553, 1096, 714, 9],
  [99255, 992554, 442, 293, 4],
  [99256, 992562, 20222, 163, 2],
  [99257, 992572, 794, 468, 7],
  [99258, 992582, 1219, 832, 27],
  [99259, 992593, 20225, 166, 2],
  [99259, 992594, 392, 239, 3],
  [99260, 992603, 1167, 803, 11],
  [99260, 992604, 394, 241, 3],
  [99261, 992613, 797, 471, 7],
  [99261, 992614, 1099, 717, 9],
  [99262, 992623, 143, 41, 1],
  [99262, 992624, 396, 243, 3],
  [99263, 992633, 20228, 169, 2],
  [99263, 992634, 398, 245, 3],
  [99264, 992643, 201003, 720, 9],
  [99264, 992644, 20302, 247, 3],
  [99265, 992653, 20817, 603, 8],
  [99265, 992654, 201005, 722, 9],
  [99266, 992663, 201008, 725, 9],
  [99266, 992664, 20819, 605, 8],
  [99267, 992672, 20703, 474, 7],
  [99268, 992682, 1170, 806, 11],
  [99269, 992692, 651, 374, 6],
  [99270, 992703, 20232, 173, 2],
  [99270, 992704, 1172, 808, 11],
  [99271, 992713, 20706, 477, 7],
  [99271, 992714, 20821, 607, 8],
  [99272, 992723, 20235, 176, 2],
  [99272, 992724, 1174, 810, 11],
  [99273, 992733, 20238, 179, 2],
  [99273, 992734, 20304, 249, 3],
  [99274, 992743, 20824, 610, 8],
  [99274, 992744, 20709, 480, 7],
  [99275, 992753, 201011, 728, 9],
  [99275, 992754, 20306, 251, 3],
  [99276, 992762, 1177, 813, 11],
  [99277, 992772, 445, 295, 4],
  [99278, 992782, 201014, 731, 9],
  [99279, 992793, 20242, 183, 2],
  [99279, 992794, 201016, 733, 9],
  [99280, 992803, 20712, 483, 7],
  [99280, 992804, 201018, 735, 9],
  [99281, 992813, 521, 323, 5],
  [99281, 992814, 447, 297, 4],
  [99282, 992823, 450, 300, 4],
  [99282, 992824, 145, 43, 1],
  [99283, 992833, 20827, 613, 8],
  [99283, 992834, 20714, 485, 7],
  [99284, 992842, 20246, 187, 2],
  [99285, 992852, 20830, 616, 8],
  [99286, 992862, 452, 302, 4],
  [99287, 992873, 20717, 488, 7],
  [99287, 992874, 201020, 737, 9],
];

const finalArmyRows = [{"sourceRecordIndex": 0, "ID": 1}, {"sourceRecordIndex": 1, "ID": 2}, {"sourceRecordIndex": 2, "ID": 3}, {"sourceRecordIndex": 3, "ID": 4}, {"sourceRecordIndex": 4, "ID": 5}, {"sourceRecordIndex": 5, "ID": 6}, {"sourceRecordIndex": 6, "ID": 7}, {"sourceRecordIndex": 7, "ID": 8}, {"sourceRecordIndex": 8, "ID": 9}, {"sourceRecordIndex": 10, "ID": 11}, {"sourceRecordIndex": 26, "ID": 27}];

const finalProofDigest = "d112336fb09f53ef1af03e094e4d063ac2ba06e08ef4d2d587737dcfbc4d385c";

const finalOwnerDigest = "85787e12867bef515dcd2de6354b9b5dc8affa3e2b2ee8a61a1b2ffad9178011";
