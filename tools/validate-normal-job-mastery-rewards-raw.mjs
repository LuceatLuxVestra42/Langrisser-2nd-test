import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const ownerPath = 'canonical/normal-job-mastery-rewards-raw-internal.v1.json';
const evidencePath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-6-8.v1.json';
const nextEvidencePath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-3-4-5-7-9.v1.json';
const thirdEvidencePath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-10-19.v1.json';
const generalEvidencePath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-general-20-65.v1.json';
const general50EvidencePath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-general-66-121.v1.json';
const registryPath = 'canonical/hero-identities.v1.json';
const excerptPath = 'evidence/source/configdata/ConfigDataJobInfo.records-hero-5-6-8.json';
const excerptHash = 'c9bae5656a25d040154009b2af545a1582b412f92ecd7ed600b64d86b3460775';
const relationPath = 'canonical/hero-job-relations.v1.json';
const providerPath = 'evidence/source/jobs/hero-job-connection-slice.v1.json';
const scope = 'Ordered ConfigDataJobInfo property ID and value fields for the approved Normal Job relations in the existing batches and the General 66-121 packet.';
const source = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
  files: {
    ConfigDataJobInfo: {
      path: 'data/configdata/ConfigDataJobInfo.json', blob: '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133',
      sha256: '2e522fc464549cfe7ed1f5974e166b3952fa7398e07d0610ec2a90b950e094cf', byteLength: 2424034, recordCount: 3295,
    },
    ConfigDataPropertyModifyInfo: {
      path: 'data/configdata/ConfigDataPropertyModifyInfo.json', blob: 'a445111130e9110fe330f5869e4e9fe27da1a010',
      sha256: '50138a56ffa9f9ac2986682c162bf7ec95d910847481cf64fb618fd556ac0c2b', byteLength: 17115, recordCount: 156,
    },
  },
};

// Job ID, Normal Hero and Connection, physical JobInfo index, Rank, then ordered raw pairs.
const jobs = [
  [202, 6, 63, 46, 3, [[87, 80], [92, 5]]],
  [301, 6, 60, 190, 2, [[88, 9], [87, 36]]],
  [302, 6, 62, 191, 3, [[88, 12], [87, 48]]],
  [303, 6, 61, 192, 3, [[88, 12], [87, 48]]],
  [306, 6, 65, 195, 4, [[87, 150], [89, 10], [88, 15]]],
  [307, 6, 64, 196, 4, [[88, 25], [87, 90], [91, 10]]],
  [701, 8, 80, 375, 2, [[90, 9], [91, 4]]],
  [702, 8, 82, 376, 3, [[90, 12], [87, 48]]],
  [703, 8, 83, 377, 3, [[87, 80], [89, 5]]],
  [706, 8, 85, 380, 4, [[90, 25], [87, 90], [91, 10]]],
  [805, 8, 81, 493, 3, [[91, 8], [90, 7]]],
  [810, 8, 84, 498, 4, [[90, 25], [91, 10], [87, 90]]],
];

// Job ID, physical JobInfo index, Rank and ordered source pairs.
const nextJobs = [
  [101, 0, 2, [[89, 6], [88, 5]]],
  [102, 1, 3, [[87, 80], [88, 7]]],
  [104, 3, 4, [[87, 150], [88, 15], [89, 10]]],
  [199, 44, 1, [[89, 2], [87, 11]]],
  [201, 45, 2, [[88, 9], [87, 36]]],
  [203, 47, 3, [[89, 8], [87, 48]]],
  [205, 49, 4, [[88, 25], [91, 10], [89, 10]]],
  [208, 52, 4, [[89, 16], [88, 15], [87, 90]]],
  [603, 326, 3, [[87, 80], [91, 5]]],
  [605, 328, 4, [[87, 150], [91, 10], [88, 15]]],
  [802, 490, 2, [[91, 6], [90, 5]]],
  [803, 491, 3, [[91, 8], [87, 48]]],
  [806, 494, 3, [[91, 8], [87, 48]]],
  [807, 495, 3, [[90, 12], [89, 5]]],
  [808, 496, 4, [[91, 16], [87, 90], [90, 15]]],
  [812, 500, 4, [[90, 25], [89, 10], [87, 90]]],
  [813, 501, 4, [[90, 25], [91, 10], [87, 90]]],
  [817, 505, 2, [[90, 9], [89, 4]]],
  [899, 617, 1, [[90, 3], [91, 1]]],
  [902, 618, 3, [[91, 8], [87, 48]]],
  [903, 619, 4, [[91, 16], [89, 10], [87, 90]]],
  [1002, 620, 3, [[87, 80], [89, 5]]],
  [1003, 621, 4, [[87, 150], [89, 10], [91, 10]]],
];

// Each connection tuple pins the connection ID, Job ID and physical provider record index.
const nextGroups = [
  { heroId: 3, registryIndex: 1, provider: 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json',
    connections: [[30, 199, 12], [31, 101, 13], [32, 302, 14], [33, 102, 15], [34, 603, 16], [35, 104, 17], [36, 605, 18]] },
  { heroId: 4, registryIndex: 2, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-4.v1.json',
    connections: [[40, 899, 0], [41, 802, 1], [42, 803, 2], [43, 805, 3], [44, 806, 4], [45, 810, 5], [46, 808, 6]] },
  { heroId: 5, registryIndex: 3, provider: 'evidence/source/jobs/hero-job-connection-slice.v1.json',
    connections: [[50, 817, 0], [51, 806, 1], [52, 807, 2], [53, 803, 3], [54, 812, 4], [55, 813, 5]] },
  { heroId: 7, registryIndex: 5, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-7.v1.json',
    connections: [[70, 201, 0], [71, 202, 1], [72, 203, 2], [73, 102, 3], [74, 205, 4], [75, 208, 5]] },
  { heroId: 9, registryIndex: 7, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
    connections: [[90, 701, 0], [91, 902, 1], [92, 1002, 2], [93, 703, 3], [94, 903, 4], [95, 1003, 5]] },
];

const thirdJobs = [
  [206, 50, 4, [[88, 25], [87, 90], [89, 10]]],
  [209, 53, 4, [[88, 25], [92, 10], [87, 90]]],
  [401, 252, 2, [[88, 9], [92, 4]]],
  [403, 254, 3, [[92, 8], [87, 48]]],
  [404, 255, 3, [[91, 8], [89, 5]]],
  [405, 256, 4, [[88, 25], [87, 90], [91, 10]]],
  [406, 257, 4, [[91, 16], [89, 10], [87, 90]]],
  [501, 303, 2, [[89, 6], [88, 5]]],
  [502, 304, 3, [[87, 80], [89, 5]]],
  [503, 305, 4, [[89, 16], [88, 15], [91, 10]]],
  [601, 324, 2, [[88, 9], [92, 4]]],
  [602, 325, 3, [[88, 12], [87, 48]]],
  [604, 327, 4, [[88, 25], [92, 10], [87, 90]]],
  [704, 378, 4, [[90, 25], [91, 10], [87, 90]]],
  [705, 379, 4, [[90, 25], [91, 10], [87, 90]]],
  [707, 381, 4, [[87, 150], [89, 10], [91, 10]]],
  [708, 382, 4, [[90, 25], [87, 90], [89, 10]]],
  [804, 492, 3, [[89, 8], [87, 48]]],
  [809, 497, 4, [[87, 150], [89, 10], [88, 15]]],
  [811, 499, 4, [[90, 25], [87, 90], [89, 10]]],
  [1103, 740, 3, [[88, 12], [92, 5]]],
  [1105, 742, 4, [[88, 25], [92, 10], [89, 10]]],
];

const inheritedPath = 'evidence/source/jobs/hero-job-connection-hero-15-inherited.v1.json';
const advancementPath = 'evidence/source/jobs/hero16-job-advancement-direct.v1.json';
const talentPath = 'evidence/source/configdata/hero-16-talent.v1.json';
const generalPath = 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json';

const general22Path = 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json';
const general41Path = 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json';
const general80Path = 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json';
const general113Path = 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json';
const generalProviderHashes = new Map([
  [general80Path, '1e9fbc6d91ab79ddf57039e4b016922ad00006f171dc9b1f76048529d616462f'],
  [general113Path, 'b63ce9d720486786850cc00b4d3dea82562dec639e4ab05361ac3e4a868a4895'],
  [generalPath, '15593b12225a25ee104f7bad6ae6d5678c0da0bcb1e983dcdeab0da629a615f4'],
  [general22Path, '779065653e8a2124eec0855240105984e4d9815d90bcde42e29aa23e1e87c2c9'],
  [general41Path, '264fa349529437e4e4167cff9bb2b97a59da2887a435d8eb572ae89c9e0f4763'],
]);

// Hero 16 uses two pinned JSON-pointer documents. Its tuples also pin the document
// and Legacy connection index. The General provider tuples pin the Legacy index.
const thirdGroups = [
  { heroId: 10, registryIndex: 8, provider: 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json',
    connections: [[100, 201, 19], [101, 102, 20], [102, 203, 21], [103, 804, 22], [104, 209, 23], [105, 809, 24]] },
  { heroId: 11, registryIndex: 9, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-11.v1.json',
    connections: [[110, 601, 0], [111, 102, 1], [112, 602, 2], [113, 404, 3], [114, 604, 4], [115, 406, 5]] },
  { heroId: 12, registryIndex: 10, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json',
    connections: [[120, 201, 0], [121, 302, 1], [122, 202, 2], [123, 102, 3], [124, 206, 4], [125, 104, 5]] },
  { heroId: 13, registryIndex: 11, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-13.v1.json',
    connections: [[130, 701, 0], [131, 805, 1], [132, 702, 2], [133, 803, 3], [134, 704, 4], [135, 810, 5]] },
  { heroId: 14, registryIndex: 12, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-14.v1.json',
    connections: [[140, 401, 0], [141, 404, 1], [142, 403, 2], [143, 1103, 3], [144, 405, 4], [145, 1105, 5]] },
  { heroId: 15, registryIndex: 13, provider: inheritedPath,
    connections: [[150, 802, 0], [151, 803, 1], [152, 806, 2], [153, 703, 3], [154, 811, 4], [155, 707, 5]] },
  { heroId: 16, registryIndex: 14,
    connections: [[160, 401, 0, 104, advancementPath], [161, 403, 1, 105, talentPath], [162, 302, 1, 106, advancementPath],
      [163, 202, 3, 107, talentPath], [164, 405, 4, 108, talentPath], [165, 306, 5, 109, talentPath]] },
  { heroId: 17, registryIndex: 15, provider: generalPath,
    connections: [[170, 701, 0, 110], [171, 702, 1, 111], [172, 703, 2, 112], [173, 102, 3, 113], [174, 708, 4, 114], [175, 707, 5, 115]] },
  { heroId: 18, registryIndex: 16, provider: generalPath,
    connections: [[180, 701, 6, 116], [181, 803, 7, 117], [182, 702, 8, 118], [183, 202, 9, 119], [184, 705, 10, 120], [185, 808, 11, 121]] },
  { heroId: 19, registryIndex: 17, provider: generalPath,
    connections: [[190, 501, 12, 122], [191, 302, 13, 123], [192, 502, 14, 124], [193, 403, 15, 125], [194, 503, 16, 126]] },
];

const generalJobs = [
  [103, 2, 3, [[89, 8], [87, 48]]],
  [105, 4, 4, [[89, 16], [91, 10], [88, 15]]],
  [116, 15, 3, [[88, 12], [87, 48]]],
  [117, 16, 4, [[88, 25], [87, 90], [89, 10]]],
  [204, 48, 4, [[88, 25], [91, 10], [89, 10]]],
  [207, 51, 4, [[88, 25], [87, 90], [89, 10]]],
  [215, 59, 4, [[89, 16], [88, 15], [87, 90]]],
  [304, 193, 4, [[87, 150], [89, 10], [91, 10]]],
  [305, 194, 4, [[88, 25], [87, 90], [89, 10]]],
  [351, 198, 3, [[90, 12], [91, 5]]],
  [352, 199, 4, [[90, 25], [91, 10], [89, 10]]],
  [353, 200, 4, [[88, 25], [90, 15], [89, 10]]],
  [504, 306, 3, [[87, 80], [89, 5]]],
  [505, 307, 4, [[88, 25], [87, 90], [89, 10]]],
  [606, 329, 2, [[87, 60], [91, 4]]],
  [709, 383, 4, [[87, 150], [89, 10], [91, 10]]],
  [710, 384, 3, [[87, 80], [89, 5]]],
  [713, 387, 3, [[90, 12], [87, 48]]],
  [714, 388, 4, [[90, 25], [91, 10], [87, 90]]],
  [715, 389, 3, [[87, 80], [89, 5]]],
  [716, 390, 4, [[87, 150], [89, 10], [91, 10]]],
  [816, 504, 3, [[87, 80], [88, 7], [90, 7]]],
  [818, 506, 4, [[90, 25], [91, 10], [87, 90]]],
  [819, 507, 4, [[90, 25], [88, 15], [87, 90]]],
  [822, 510, 3, [[91, 8], [90, 7]]],
  [823, 511, 4, [[90, 25], [91, 10], [87, 90]]],
  [824, 512, 2, [[91, 6], [90, 5]]],
  [825, 513, 3, [[91, 8], [90, 7]]],
  [826, 514, 4, [[90, 25], [91, 10], [87, 90]]],
  [1008, 626, 2, [[92, 6], [88, 5]]],
  [1009, 627, 3, [[88, 12], [92, 5]]],
  [1010, 628, 4, [[88, 25], [92, 10], [89, 10]]],
  [1011, 629, 2, [[91, 6], [87, 36]]],
  [1012, 630, 3, [[89, 8], [92, 5]]],
  [1013, 631, 3, [[91, 8], [92, 5]]],
  [1014, 632, 4, [[89, 16], [91, 10], [87, 90]]],
  [1015, 633, 4, [[91, 16], [87, 90], [89, 10]]],
  [1101, 738, 2, [[92, 6], [88, 5]]],
  [1102, 739, 3, [[92, 8], [88, 7]]],
  [1104, 741, 4, [[92, 16], [88, 15], [87, 90]]],
  [1108, 745, 4, [[92, 16], [88, 15], [87, 90]]],
  [1112, 749, 2, [[92, 6], [88, 5]]],
  [1113, 750, 3, [[92, 8], [88, 7]]],
  [1114, 751, 4, [[92, 16], [88, 15], [87, 90]]],
];

// Connection ID, Job ID, physical provider row and physical Legacy connection row.
const generalGroups = [
  { heroId: 20, registryIndex: 18, provider: generalPath,
    connections: [[200, 301, 17, 127], [201, 351, 18, 128], [202, 303, 19, 129], [203, 1102, 20, 130], [204, 305, 21, 131], [205, 352, 22, 132]] },
  { heroId: 21, registryIndex: 19, provider: generalPath,
    connections: [[210, 101, 23, 133], [211, 203, 24, 134], [212, 103, 25, 135], [213, 102, 26, 136], [214, 105, 27, 137], [215, 208, 28, 138]] },
  { heroId: 22, registryIndex: 20, provider: general22Path,
    connections: [[220, 701, 0, 139], [221, 803, 1, 140], [222, 806, 2, 141], [223, 702, 3, 142], [224, 704, 4, 143]] },
  { heroId: 23, registryIndex: 21, provider: general22Path,
    connections: [[230, 1101, 5, 144], [231, 203, 6, 145], [232, 1103, 7, 146], [233, 102, 8, 147], [234, 1105, 9, 148]] },
  { heroId: 24, registryIndex: 22, provider: general22Path,
    connections: [[240, 301, 10, 149], [241, 303, 11, 150], [242, 302, 12, 151], [243, 103, 13, 152], [244, 304, 14, 153]] },
  { heroId: 30, registryIndex: 28, provider: general22Path,
    connections: [[300, 701, 15, 188], [301, 702, 16, 189], [302, 703, 17, 190], [303, 602, 18, 191], [304, 707, 19, 192], [305, 704, 20, 193]] },
  { heroId: 31, registryIndex: 29, provider: general22Path,
    connections: [[310, 802, 21, 194], [311, 803, 22, 195], [312, 806, 23, 196], [313, 805, 24, 197], [314, 811, 25, 198], [315, 810, 26, 199]] },
  { heroId: 34, registryIndex: 32, provider: general22Path,
    connections: [[340, 201, 27, 213], [341, 1102, 28, 214], [342, 202, 29, 215], [343, 602, 30, 216], [344, 207, 31, 217], [345, 1104, 32, 218]] },
  { heroId: 35, registryIndex: 33, provider: general22Path,
    connections: [[350, 701, 33, 219], [351, 803, 34, 220], [352, 710, 35, 221], [353, 602, 36, 222], [354, 808, 37, 223], [355, 709, 38, 224]] },
  { heroId: 36, registryIndex: 34, provider: general22Path,
    connections: [[360, 1101, 39, 225], [361, 202, 40, 226], [362, 1102, 41, 227], [363, 602, 42, 228], [364, 1104, 43, 229], [365, 604, 44, 230]] },
  { heroId: 38, registryIndex: 36, provider: general22Path,
    connections: [[380, 301, 45, 239], [381, 302, 46, 240], [382, 816, 47, 241], [383, 353, 48, 242], [384, 819, 49, 243]] },
  { heroId: 39, registryIndex: 37, provider: general22Path,
    connections: [[390, 1008, 50, 244], [391, 1102, 51, 245], [392, 1009, 52, 246], [393, 702, 53, 247], [394, 1108, 54, 248], [395, 1010, 55, 249]] },
  { heroId: 41, registryIndex: 39, provider: general41Path,
    connections: [[410, 101, 0, 256], [411, 103, 1, 257], [412, 502, 2, 258], [413, 1103, 3, 259], [414, 503, 4, 260]] },
  { heroId: 42, registryIndex: 40, provider: general41Path,
    connections: [[420, 606, 5, 261], [421, 502, 6, 262], [422, 603, 7, 263], [423, 303, 8, 264], [424, 605, 9, 265]] },
  { heroId: 43, registryIndex: 41, provider: general41Path,
    connections: [[430, 802, 10, 266], [431, 602, 11, 267], [432, 803, 12, 268], [433, 703, 13, 269], [434, 808, 14, 270]] },
  { heroId: 44, registryIndex: 42, provider: general41Path,
    connections: [[440, 301, 15, 271], [441, 303, 16, 272], [442, 302, 17, 273], [443, 603, 18, 274], [444, 304, 19, 275]] },
  { heroId: 45, registryIndex: 43, provider: general41Path,
    connections: [[450, 401, 20, 276], [451, 502, 21, 277], [452, 403, 22, 278], [453, 302, 23, 279], [454, 405, 24, 280]] },
  { heroId: 47, registryIndex: 44, provider: general41Path,
    connections: [[470, 301, 25, 286], [471, 403, 26, 287], [472, 302, 27, 288], [473, 103, 28, 289], [474, 304, 29, 290]] },
  { heroId: 48, registryIndex: 45, provider: general41Path,
    connections: [[480, 101, 30, 291], [481, 203, 31, 292], [482, 102, 32, 293], [483, 202, 33, 294], [484, 104, 34, 295]] },
  { heroId: 49, registryIndex: 46, provider: general41Path,
    connections: [[490, 601, 35, 296], [491, 602, 36, 297], [492, 403, 37, 298], [493, 102, 38, 299], [494, 604, 39, 300], [495, 405, 40, 301]] },
  { heroId: 51, registryIndex: 47, provider: general41Path,
    connections: [[510, 701, 41, 305], [511, 702, 42, 306], [512, 805, 43, 307], [513, 803, 44, 308], [514, 704, 45, 309], [515, 818, 46, 310]] },
  { heroId: 54, registryIndex: 50, provider: general41Path,
    connections: [[540, 1011, 47, 324], [541, 1012, 48, 325], [542, 1013, 49, 326], [543, 1002, 50, 327], [544, 1014, 51, 328], [545, 1015, 52, 329]] },
  { heroId: 57, registryIndex: 53, provider: general41Path,
    connections: [[570, 824, 53, 344], [571, 102, 54, 345], [572, 825, 55, 346], [573, 806, 56, 347], [574, 826, 57, 348], [575, 811, 58, 349]] },
  { heroId: 58, registryIndex: 54, provider: general41Path,
    connections: [[580, 101, 59, 350], [581, 203, 60, 351], [582, 103, 61, 352], [583, 302, 62, 353], [584, 215, 63, 354], [585, 105, 64, 355]] },
  { heroId: 59, registryIndex: 55, provider: general41Path,
    connections: [[590, 701, 65, 356], [591, 713, 66, 357], [592, 715, 67, 358], [593, 702, 68, 359], [594, 714, 69, 360], [595, 716, 70, 361]] },
  { heroId: 61, registryIndex: 57, provider: general41Path,
    connections: [[610, 701, 71, 369], [611, 702, 72, 370], [612, 822, 73, 371], [613, 805, 74, 372], [614, 704, 75, 373], [615, 823, 76, 374]] },
  { heroId: 62, registryIndex: 58, provider: general41Path,
    connections: [[620, 201, 77, 375], [621, 202, 78, 376], [622, 502, 79, 377], [623, 1103, 80, 378], [624, 204, 81, 379], [625, 503, 82, 380]] },
  { heroId: 63, registryIndex: 59, provider: general41Path,
    connections: [[630, 1112, 83, 381], [631, 202, 84, 382], [632, 1113, 85, 383], [633, 602, 86, 384], [634, 207, 87, 385], [635, 1114, 88, 386]] },
  { heroId: 64, registryIndex: 60, provider: general41Path,
    connections: [[640, 301, 89, 387], [641, 116, 90, 388], [642, 302, 91, 389], [643, 1103, 92, 390], [644, 117, 93, 391], [645, 306, 94, 392]] },
  { heroId: 65, registryIndex: 61, provider: general41Path,
    connections: [[650, 201, 95, 393], [651, 504, 96, 394], [652, 202, 97, 395], [653, 103, 98, 396], [654, 505, 99, 397], [655, 204, 100, 398]] },
];

const general50Jobs = [
  [106, 5, 2, [[89, 6], [88, 5]]],
  [107, 6, 4, [[87, 150], [88, 15], [89, 10]]],
  [108, 7, 4, [[89, 16], [91, 10], [88, 15]]],
  [109, 8, 3, [[87, 80], [88, 7]]],
  [110, 9, 4, [[87, 150], [88, 15], [89, 10]]],
  [111, 10, 3, [[87, 80], [88, 7]]],
  [112, 11, 4, [[87, 150], [88, 15], [89, 10]]],
  [113, 12, 2, [[89, 6], [87, 36]]],
  [114, 13, 3, [[91, 8], [87, 48]]],
  [115, 14, 4, [[91, 16], [89, 10], [87, 90]]],
  [123, 22, 4, [[88, 25], [87, 90], [89, 10]]],
  [210, 54, 3, [[87, 80], [89, 5]]],
  [211, 55, 4, [[88, 25], [87, 90], [89, 10]]],
  [212, 56, 4, [[88, 25], [91, 10], [89, 10]]],
  [213, 57, 3, [[88, 12], [92, 5]]],
  [214, 58, 4, [[88, 25], [87, 90], [89, 10]]],
  [216, 60, 3, [[88, 12], [92, 5]]],
  [217, 61, 4, [[88, 25], [87, 90], [89, 10]]],
  [218, 62, 4, [[88, 25], [87, 90], [89, 10]]],
  [222, 66, 2, [[88, 9], [87, 36]]],
  [223, 67, 3, [[87, 80], [92, 5]]],
  [224, 68, 4, [[88, 25], [91, 10], [89, 10]]],
  [225, 69, 2, [[88, 9], [87, 36]]],
  [226, 70, 4, [[89, 16], [88, 15], [87, 90]]],
  [228, 72, 3, [[90, 12], [87, 48]]],
  [229, 73, 4, [[91, 16], [87, 90], [90, 15]]],
  [235, 79, 3, [[88, 12], [87, 48]]],
  [236, 80, 4, [[88, 25], [90, 15], [89, 10]]],
  [239, 83, 3, [[87, 80], [92, 5]]],
  [240, 84, 4, [[88, 25], [87, 90], [89, 10]]],
  [247, 91, 4, [[88, 25], [87, 90], [89, 10]]],
  [354, 201, 3, [[88, 12], [87, 48]]],
  [355, 202, 4, [[87, 150], [89, 10], [88, 15]]],
  [356, 203, 3, [[88, 12], [87, 48]]],
  [357, 204, 4, [[87, 150], [89, 10], [88, 15]]],
  [358, 205, 3, [[90, 12], [91, 5]]],
  [359, 206, 4, [[90, 25], [91, 10], [89, 10]]],
  [360, 207, 2, [[88, 9], [87, 36]]],
  [361, 208, 3, [[88, 12], [87, 48]]],
  [362, 209, 4, [[87, 150], [89, 10], [88, 15]]],
  [363, 210, 2, [[91, 6], [90, 5]]],
  [364, 211, 3, [[90, 12], [89, 5]]],
  [365, 212, 4, [[90, 25], [92, 10], [89, 10]]],
  [366, 213, 3, [[87, 80], [88, 7], [90, 7]]],
  [367, 214, 4, [[88, 25], [90, 15], [89, 10]]],
  [402, 253, 2, [[88, 9], [92, 4]]],
  [409, 260, 2, [[88, 9], [92, 4]]],
  [410, 261, 3, [[92, 8], [87, 48]]],
  [411, 262, 4, [[88, 25], [87, 90], [91, 10]]],
  [412, 263, 4, [[88, 25], [87, 90], [91, 10]]],
  [506, 308, 2, [[89, 6], [88, 5]]],
  [607, 330, 3, [[88, 12], [87, 48]]],
  [608, 331, 3, [[87, 80], [88, 7]]],
  [609, 332, 4, [[88, 25], [89, 10], [87, 90]]],
  [610, 333, 4, [[87, 150], [88, 15], [91, 10]]],
  [611, 334, 2, [[88, 9], [92, 4]]],
  [612, 335, 3, [[88, 12], [87, 48]]],
  [613, 336, 4, [[88, 25], [92, 10], [87, 90]]],
  [614, 337, 3, [[88, 12], [87, 48]]],
  [615, 338, 4, [[88, 25], [92, 10], [87, 90]]],
  [717, 391, 3, [[90, 12], [87, 48]]],
  [718, 392, 4, [[90, 25], [91, 10], [87, 90]]],
  [719, 393, 4, [[90, 25], [88, 15], [87, 90]]],
  [720, 394, 2, [[90, 9], [91, 4]]],
  [721, 395, 3, [[87, 80], [88, 7], [90, 7]]],
  [722, 396, 4, [[90, 25], [88, 15], [91, 10]]],
  [723, 397, 2, [[90, 9], [91, 4]]],
  [724, 398, 3, [[90, 12], [87, 48]]],
  [725, 399, 4, [[90, 25], [91, 10], [87, 90]]],
  [726, 400, 3, [[90, 12], [87, 48]]],
  [727, 401, 4, [[90, 25], [91, 10], [87, 90]]],
  [729, 403, 3, [[91, 8], [90, 7]]],
  [730, 404, 4, [[90, 25], [91, 10], [87, 90]]],
  [731, 405, 4, [[90, 25], [91, 10], [87, 90]]],
  [734, 408, 3, [[87, 80], [89, 5]]],
  [735, 409, 4, [[87, 150], [89, 10], [91, 10]]],
  [736, 410, 2, [[90, 9], [91, 4]]],
  [737, 411, 3, [[87, 80], [88, 7], [90, 7]]],
  [738, 412, 2, [[90, 9], [91, 4]]],
  [739, 413, 2, [[90, 9], [91, 4]]],
  [740, 414, 3, [[90, 12], [87, 48]]],
  [741, 415, 4, [[90, 25], [91, 10], [87, 90]]],
  [742, 416, 3, [[90, 12], [87, 48]]],
  [743, 417, 4, [[90, 25], [91, 10], [87, 90]]],
  [820, 508, 3, [[90, 12], [87, 48]]],
  [821, 509, 4, [[90, 25], [91, 10], [87, 90]]],
  [827, 515, 3, [[91, 8], [87, 48]]],
  [828, 516, 4, [[91, 16], [87, 90], [90, 15]]],
  [831, 519, 3, [[87, 80], [92, 5]]],
  [832, 520, 4, [[88, 25], [91, 10], [89, 10]]],
  [838, 526, 3, [[88, 12], [87, 48]]],
  [839, 527, 4, [[88, 25], [87, 90], [91, 10]]],
  [840, 528, 4, [[90, 25], [91, 10], [87, 90]]],
  [842, 530, 3, [[91, 8], [87, 48]]],
  [843, 531, 4, [[90, 25], [87, 90], [89, 10]]],
  [844, 532, 2, [[88, 9], [87, 36]]],
  [845, 533, 3, [[88, 12], [89, 5]]],
  [846, 534, 4, [[88, 25], [91, 10], [89, 10]]],
  [847, 535, 3, [[87, 80], [88, 7]]],
  [848, 536, 4, [[88, 25], [91, 10], [89, 10]]],
  [857, 545, 4, [[90, 25], [91, 10], [87, 90]]],
  [1016, 634, 3, [[90, 12], [91, 5]]],
  [1017, 635, 4, [[90, 25], [89, 10], [87, 90]]],
  [1018, 636, 3, [[87, 80], [92, 5]]],
  [1019, 637, 4, [[88, 25], [91, 10], [89, 10]]],
  [1020, 638, 3, [[88, 12], [91, 5], [89, 5]]],
  [1021, 639, 4, [[91, 16], [88, 15], [92, 10]]],
  [1022, 640, 2, [[90, 9], [91, 4]]],
  [1023, 641, 3, [[90, 12], [91, 5]]],
  [1024, 642, 4, [[90, 25], [89, 10], [87, 90]]],
  [1025, 643, 3, [[88, 12], [87, 48]]],
  [1026, 644, 4, [[88, 25], [87, 90], [89, 10]]],
  [1036, 654, 3, [[88, 12], [87, 48]]],
  [1037, 655, 4, [[87, 150], [88, 15], [91, 10]]],
  [1038, 656, 2, [[89, 6], [90, 5]]],
  [1039, 657, 3, [[90, 12], [87, 48]]],
  [1040, 658, 4, [[90, 25], [91, 10], [87, 90]]],
  [1044, 662, 2, [[88, 9], [89, 4]]],
  [1045, 663, 3, [[88, 12], [87, 48]]],
  [1046, 664, 4, [[88, 25], [89, 10], [87, 90]]],
  [1106, 743, 4, [[88, 25], [92, 10], [89, 10]]],
  [1107, 744, 3, [[88, 12], [92, 5]]],
  [1109, 746, 2, [[92, 6], [88, 5]]],
  [1110, 747, 3, [[88, 12], [92, 5]]],
  [1111, 748, 4, [[88, 25], [92, 10], [89, 10]]],
  [1115, 752, 3, [[87, 80], [92, 5]]],
  [1116, 753, 4, [[87, 150], [92, 10], [88, 15]]],
  [1117, 754, 3, [[92, 8], [88, 7]]],
  [1118, 755, 4, [[92, 16], [88, 15], [87, 90]]],
];

const general50Groups = [
  { heroId: 66, registryIndex: 62, provider: general41Path,
    connections: [[660, 401, 101, 399], [661, 403, 102, 400], [662, 202, 103, 401], [663, 302, 104, 402], [664, 405, 105, 403], [665, 218, 106, 404]] },
  { heroId: 69, registryIndex: 64, provider: general41Path,
    connections: [[690, 106, 107, 412], [691, 103, 108, 413], [692, 102, 109, 414], [693, 107, 110, 415], [694, 108, 111, 416]] },
  { heroId: 70, registryIndex: 65, provider: general41Path,
    connections: [[700, 1101, 112, 417], [701, 1107, 113, 418], [702, 1102, 114, 419], [703, 1106, 115, 420], [704, 1104, 116, 421]] },
  { heroId: 71, registryIndex: 66, provider: general41Path,
    connections: [[710, 701, 117, 422], [711, 702, 118, 423], [712, 1016, 119, 424], [713, 704, 120, 425], [714, 1017, 121, 426]] },
  { heroId: 72, registryIndex: 67, provider: general41Path,
    connections: [[720, 201, 122, 427], [721, 202, 123, 428], [722, 210, 124, 429], [723, 212, 125, 430], [724, 211, 126, 431]] },
  { heroId: 73, registryIndex: 68, provider: general41Path,
    connections: [[730, 611, 127, 432], [731, 607, 128, 433], [732, 608, 129, 434], [733, 609, 130, 435], [734, 610, 131, 436]] },
  { heroId: 74, registryIndex: 69, provider: general41Path,
    connections: [[740, 817, 132, 437], [741, 807, 133, 438], [742, 820, 134, 439], [743, 812, 135, 440], [744, 821, 136, 441]] },
  { heroId: 75, registryIndex: 70, provider: general41Path,
    connections: [[750, 723, 137, 442], [751, 228, 138, 443], [752, 724, 139, 444], [753, 229, 140, 445], [754, 725, 141, 446]] },
  { heroId: 76, registryIndex: 71, provider: general41Path,
    connections: [[760, 301, 142, 447], [761, 403, 143, 448], [762, 302, 144, 449], [763, 405, 145, 450], [764, 306, 146, 451]] },
  { heroId: 77, registryIndex: 72, provider: general41Path,
    connections: [[770, 201, 147, 452], [771, 202, 148, 453], [772, 302, 149, 454], [773, 206, 150, 455], [774, 307, 151, 456]] },
  { heroId: 78, registryIndex: 73, provider: general41Path,
    connections: [[780, 1101, 152, 457], [781, 602, 153, 458], [782, 1117, 154, 459], [783, 604, 155, 460], [784, 1118, 156, 461]] },
  { heroId: 79, registryIndex: 74, provider: general41Path,
    connections: [[790, 201, 157, 462], [791, 354, 158, 463], [792, 216, 159, 464], [793, 355, 160, 465], [794, 217, 161, 466]] },
  { heroId: 80, registryIndex: 75, provider: general80Path,
    connections: [[800, 101, 0, 467], [801, 356, 1, 468], [802, 109, 2, 469], [803, 357, 3, 470], [804, 110, 4, 471]] },
  { heroId: 81, registryIndex: 76, provider: general80Path,
    connections: [[810, 802, 5, 472], [811, 827, 6, 473], [812, 358, 7, 474], [813, 828, 8, 475], [814, 359, 9, 476]] },
  { heroId: 82, registryIndex: 77, provider: general80Path,
    connections: [[820, 222, 10, 477], [821, 831, 11, 478], [822, 1018, 12, 479], [823, 832, 13, 480], [824, 1019, 14, 481]] },
  { heroId: 83, registryIndex: 78, provider: general80Path,
    connections: [[830, 1109, 15, 482], [831, 1110, 16, 483], [832, 1020, 17, 484], [833, 1111, 18, 485], [834, 1021, 19, 486]] },
  { heroId: 84, registryIndex: 79, provider: general80Path,
    connections: [[840, 1022, 20, 487], [841, 1023, 21, 488], [842, 717, 22, 489], [843, 1024, 23, 490], [844, 718, 24, 491]] },
  { heroId: 85, registryIndex: 80, provider: general80Path,
    connections: [[850, 360, 25, 492], [851, 1025, 26, 493], [852, 361, 27, 494], [853, 1026, 28, 495], [854, 362, 29, 496]] },
  { heroId: 86, registryIndex: 81, provider: general80Path,
    connections: [[860, 225, 30, 497], [861, 223, 31, 498], [862, 111, 32, 499], [863, 224, 33, 500], [864, 112, 34, 501]] },
  { heroId: 87, registryIndex: 82, provider: general80Path,
    connections: [[870, 201, 35, 502], [871, 203, 36, 503], [872, 202, 37, 504], [873, 302, 38, 505], [874, 226, 39, 506], [875, 204, 40, 507]] },
  { heroId: 88, registryIndex: 83, provider: general80Path,
    connections: [[880, 601, 41, 508], [881, 612, 42, 509], [882, 602, 43, 510], [883, 613, 44, 511], [884, 604, 45, 512]] },
  { heroId: 91, registryIndex: 85, provider: general80Path,
    connections: [[910, 113, 46, 519], [911, 114, 47, 520], [912, 804, 48, 521], [913, 1103, 49, 522], [914, 115, 50, 523], [915, 809, 51, 524]] },
  { heroId: 92, registryIndex: 86, provider: general80Path,
    connections: [[920, 701, 52, 525], [921, 803, 53, 526], [922, 805, 54, 527], [923, 702, 55, 528], [924, 810, 56, 529], [925, 704, 57, 530]] },
  { heroId: 93, registryIndex: 87, provider: general80Path,
    connections: [[930, 363, 58, 531], [931, 364, 59, 532], [932, 351, 60, 533], [933, 365, 61, 534], [934, 352, 62, 535]] },
  { heroId: 94, registryIndex: 88, provider: general80Path,
    connections: [[940, 720, 63, 536], [941, 721, 64, 537], [942, 366, 65, 538], [943, 722, 66, 539], [944, 367, 67, 540]] },
  { heroId: 95, registryIndex: 89, provider: general80Path,
    connections: [[950, 1101, 68, 541], [951, 1103, 69, 542], [952, 1115, 70, 543], [953, 1105, 71, 544], [954, 1116, 72, 545]] },
  { heroId: 96, registryIndex: 90, provider: general80Path,
    connections: [[960, 802, 73, 546], [961, 702, 74, 547], [962, 806, 75, 548], [963, 704, 76, 549], [964, 813, 77, 550]] },
  { heroId: 97, registryIndex: 91, provider: general80Path,
    connections: [[970, 506, 78, 551], [971, 103, 79, 552], [972, 502, 80, 553], [973, 105, 81, 554], [974, 503, 82, 555]] },
  { heroId: 98, registryIndex: 92, provider: general80Path,
    connections: [[980, 409, 83, 556], [981, 1036, 84, 557], [982, 410, 85, 558], [983, 1037, 86, 559], [984, 411, 87, 560]] },
  { heroId: 99, registryIndex: 93, provider: general80Path,
    connections: [[990, 736, 88, 561], [991, 235, 89, 562], [992, 737, 90, 563], [993, 236, 91, 564], [994, 719, 92, 565]] },
  { heroId: 100, registryIndex: 94, provider: general80Path,
    connections: [[1000, 738, 93, 566], [1001, 842, 94, 567], [1002, 734, 95, 568], [1003, 843, 96, 569], [1004, 735, 97, 570]] },
  { heroId: 101, registryIndex: 95, provider: general80Path,
    connections: [[1010, 301, 98, 571], [1011, 303, 99, 572], [1012, 302, 100, 573], [1013, 307, 101, 574], [1014, 306, 102, 575]] },
  { heroId: 102, registryIndex: 96, provider: general80Path,
    connections: [[1020, 701, 103, 576], [1021, 702, 104, 577], [1022, 805, 105, 578], [1023, 704, 106, 579], [1024, 840, 107, 580]] },
  { heroId: 103, registryIndex: 97, provider: general80Path,
    connections: [[1030, 201, 108, 581], [1031, 614, 109, 582], [1032, 202, 110, 583], [1033, 615, 111, 584], [1034, 207, 112, 585]] },
  { heroId: 104, registryIndex: 98, provider: general80Path,
    connections: [[1040, 101, 113, 586], [1041, 202, 114, 587], [1042, 116, 115, 588], [1043, 204, 116, 589], [1044, 123, 117, 590]] },
  { heroId: 105, registryIndex: 99, provider: general80Path,
    connections: [[1050, 701, 118, 591], [1051, 822, 119, 592], [1052, 702, 120, 593], [1053, 823, 121, 594], [1054, 704, 122, 595]] },
  { heroId: 106, registryIndex: 100, provider: general80Path,
    connections: [[1060, 1044, 123, 596], [1061, 213, 124, 597], [1062, 1045, 125, 598], [1063, 214, 126, 599], [1064, 1046, 127, 600]] },
  { heroId: 108, registryIndex: 101, provider: general80Path,
    connections: [[1080, 1038, 128, 601], [1081, 742, 129, 602], [1082, 1039, 130, 603], [1083, 743, 131, 604], [1084, 1040, 132, 605]] },
  { heroId: 109, registryIndex: 102, provider: general80Path,
    connections: [[1090, 824, 133, 606], [1091, 825, 134, 607], [1092, 703, 135, 608], [1093, 826, 136, 609], [1094, 707, 137, 610]] },
  { heroId: 110, registryIndex: 103, provider: general80Path,
    connections: [[1100, 201, 138, 611], [1101, 403, 139, 612], [1102, 202, 140, 613], [1103, 702, 141, 614], [1104, 405, 142, 615], [1105, 205, 143, 616]] },
  { heroId: 111, registryIndex: 104, provider: general80Path,
    connections: [[1110, 701, 144, 617], [1111, 805, 145, 618], [1112, 726, 146, 619], [1113, 1102, 147, 620], [1114, 810, 148, 621], [1115, 727, 149, 622]] },
  { heroId: 112, registryIndex: 105, provider: general80Path,
    connections: [[1120, 402, 150, 623], [1121, 239, 151, 624], [1122, 404, 152, 625], [1123, 403, 153, 626], [1124, 240, 154, 627], [1125, 412, 155, 628]] },
  { heroId: 113, registryIndex: 106, provider: general113Path,
    connections: [[1130, 739, 0, 629], [1131, 702, 1, 630], [1132, 740, 2, 631], [1133, 805, 3, 632], [1134, 741, 4, 633], [1135, 810, 5, 634]] },
  { heroId: 114, registryIndex: 107, provider: general113Path,
    connections: [[1140, 844, 6, 635], [1141, 805, 7, 636], [1142, 845, 8, 637], [1143, 847, 9, 638], [1144, 846, 10, 639], [1145, 848, 11, 640]] },
  { heroId: 115, registryIndex: 108, provider: general113Path,
    connections: [[1150, 301, 12, 641], [1151, 838, 13, 642], [1152, 302, 14, 643], [1153, 202, 15, 644], [1154, 839, 16, 645], [1155, 306, 17, 646]] },
  { heroId: 116, registryIndex: 109, provider: general113Path,
    connections: [[1160, 701, 18, 647], [1161, 729, 19, 648], [1162, 702, 20, 649], [1163, 703, 21, 650], [1164, 730, 22, 651], [1165, 704, 23, 652]] },
  { heroId: 118, registryIndex: 110, provider: general113Path,
    connections: [[1180, 201, 24, 653], [1181, 203, 25, 654], [1182, 202, 26, 655], [1183, 102, 27, 656], [1184, 247, 28, 657], [1185, 205, 29, 658]] },
  { heroId: 119, registryIndex: 111, provider: general113Path,
    connections: [[1190, 701, 30, 659], [1191, 803, 31, 660], [1192, 703, 32, 661], [1193, 702, 33, 662], [1194, 857, 34, 663], [1195, 707, 35, 664]] },
  { heroId: 120, registryIndex: 112, provider: general113Path,
    connections: [[1200, 824, 36, 665], [1201, 102, 37, 666], [1202, 825, 38, 667], [1203, 702, 39, 668], [1204, 826, 40, 669], [1205, 731, 41, 670]] },
  { heroId: 121, registryIndex: 113, provider: general113Path,
    connections: [[1210, 1101, 42, 671], [1211, 202, 43, 672], [1212, 1102, 44, 673], [1213, 602, 45, 674], [1214, 1104, 46, 675], [1215, 604, 47, 676]] },
];

function check(condition, code, message) {
  if (!condition) throw new Error(`[${code}] ${message}`);
}

function keys(record, expected, code, label) {
  check(record && typeof record === 'object' && !Array.isArray(record)
    && isDeepStrictEqual(Object.keys(record).sort(), [...expected].sort()), code, label);
}

function rewardsFromSource(fields, expected, jobId, target) {
  const rewards = [];
  const admitted = ['ID', 'Rank'];
  for (let slot = 1; slot <= 3; slot++) {
    const id = `Property${slot}_ID`;
    const value = `Property${slot}_Value`;
    const pair = expected[slot - 1];
    for (const key of [id, value]) {
      check(Object.hasOwn(fields, key) === Boolean(pair) && (target === undefined || Object.hasOwn(target, key) === Boolean(pair)),
        'FIELD_PRESENCE', `Job ${jobId} field ${key} presence differs`);
    }
    if (!pair) continue;
    check(isDeepStrictEqual([fields[id], fields[value]], pair)
      && (target === undefined || (target[id] === fields[id] && target[value] === fields[value])),
      'RAW_ORDER', `Job ${jobId} ordered raw pair differs at slot ${slot}`);
    admitted.push(id, value);
    rewards.push({ [id]: fields[id], [value]: fields[value] });
  }
  keys(fields, admitted, 'FIELD_PRESENCE', `Job ${jobId} excerpt fields differ`);
  return rewards;
}

function checkRelation(relation, relations, provider, heroId, connectionId, jobId) {
  const sourceField = [60, 80].includes(connectionId) ? 'JobConnection_ID' : 'UseableJobConnections_ID';
  const provenance = `${providerPath}#heroId=${heroId}&connectionId=${connectionId}`;
  const matches = relations.records.filter(row => row.heroId === heroId && row.jobId === jobId);
  const links = provider.records.filter(row => row.heroId === heroId && row.connectionId === connectionId);
  check(isDeepStrictEqual(relation, { heroId, connectionId, sourceField, provenance })
    && matches.length === 1 && matches[0].provenance === provenance
    && links.length === 1 && links[0].jobId === jobId && links[0].sourceField === sourceField,
  'NORMAL_RELATION', `Job ${jobId} Normal relation differs`);
}

function resolveEvidence(locator, path, evidence, jobId, index) {
  const prefix = `${path}#/jobRecords/`;
  const suffix = typeof locator === 'string' && locator.startsWith(prefix) ? locator.slice(prefix.length) : '';
  const position = /^(0|[1-9][0-9]*)$/.test(suffix) ? Number(suffix) : -1;
  const record = evidence.jobRecords[position];
  check(record?.fields?.ID === jobId && position === index, 'EVIDENCE_OWNER', `Job ${jobId} evidence ownership differs`);
  return record;
}

function checkJob(row, path, evidence, index, jobId, physical) {
  keys(row, ['jobId', 'rewards', 'provenance'], 'SCHEMA', `Canonical Job ${jobId} fields differ`);
  const record = resolveEvidence(row.provenance, path, evidence, jobId, index);
  const fields = path === evidencePath ? ['sourceArrayIndex', 'fields', 'normalRelation'] : ['sourceArrayIndex', 'fields'];
  keys(record, fields, 'SCHEMA', `Evidence Job ${jobId} fields differ`);
  check(record.sourceArrayIndex === physical, 'JOB_PHYSICAL', `Job ${jobId} physical row differs`);
  return record;
}

function checkRewards(row, record, rank, pairs, propertyIds, target) {
  const { jobId } = row;
  check(record.fields.Rank === rank && (target === undefined || target.Rank === rank),
    'JOB_SOURCE', `Job ${jobId} source identity or Rank differs`);
  const rewards = rewardsFromSource(record.fields, pairs, jobId, target);
  check(rewards.every((reward, i) => propertyIds.has(reward[`Property${i + 1}_ID`])),
    'PROPERTY_ENDPOINT', `Job ${jobId} Property ID does not resolve`);
  check(isDeepStrictEqual(row.rewards, rewards), 'CANONICAL_VALUE', `Job ${jobId} ordered canonical rewards differ`);
  return rewards.length;
}

async function loadProviders(root) {
  const paths = new Set([advancementPath, talentPath]);
  for (const group of [...nextGroups, ...thirdGroups, ...generalGroups, ...general50Groups]) {
    if (group.provider) paths.add(group.provider);
  }
  const generalBytes = new Map();
  const entries = await Promise.all([...paths].map(async path => {
    const bytes = await readFile(resolve(root, path));
    const doc = JSON.parse(bytes);
    if (generalProviderHashes.has(path)) generalBytes.set(path, bytes);
    if (path === advancementPath || path === talentPath) {
      const isAdvancement = path === advancementPath;
      const digest = isAdvancement
        ? '8c27fb148062c44e0ed1eaceac070cb8ad6e6d49c4f6f9bb1a81c5af09194cca'
        : '97e03748acffe3ffcdd52b44c488f421bb7e15ac49b2affb15029ebbdb393cb9';
      const hero = doc.hero;
      check(createHash('sha256').update(bytes).digest('hex') === digest
        && doc.repository === source.repository && doc.commit === source.commit
        && hero?.ID === 16 && hero.recordIndex === 15 && hero.JobConnection_ID === 160
        && (isAdvancement ? hero['UseableJobConnections_ID/1'] === 162
          : isDeepStrictEqual(hero.UseableJobConnections_ID, [161, 162, 163, 164, 165])),
      'NORMAL_RELATION', `Hero 16 source or membership differs in ${path}`);
    }
    return [path, doc];
  }));
  return { providers: new Map(entries), generalBytes };
}

function relationProvenance(group, connection, sourceField, providers) {
  const { heroId, provider } = group;
  const [connectionId, jobId, providerIndex, recordIndex, pointerPath] = connection;
  const diagnostic = `Hero ${heroId} Connection ${connectionId} Normal relation differs`;
  if (heroId === 16) {
    const rows = providers.get(pointerPath).connections;
    const row = rows[providerIndex];
    check(row?.ID === connectionId && row.recordIndex === recordIndex && row.Job_ID === jobId
      && rows.filter(link => link.ID === connectionId).length === 1, 'NORMAL_RELATION', diagnostic);
    return `${pointerPath}#/connections/${providerIndex}/Job_ID`;
  }

  const doc = providers.get(provider);
  const rows = provider === inheritedPath ? doc.selectedRelations : doc.records;
  check(Array.isArray(rows), 'NORMAL_RELATION', diagnostic);
  const row = rows[providerIndex];
  check(row?.heroId === heroId && row.connectionId === connectionId && row.sourceField === sourceField
    && rows.filter(link => link.heroId === heroId && link.connectionId === connectionId).length === 1,
  'NORMAL_RELATION', diagnostic);
  if (generalProviderHashes.has(provider)) {
    check(row.Job_ID === jobId && row.IsJobOpen === true && row.recordIndex === recordIndex, 'NORMAL_RELATION', diagnostic);
  } else {
    check(row.jobId === jobId, 'NORMAL_RELATION', diagnostic);
  }
  return `${provider}#heroId=${heroId}&connectionId=${connectionId}`;
}

function checkBatchRelations(groups, witnesses, relations, registry, providers) {
  const expectedCount = groups.reduce((total, group) => total + group.connections.length, 0);
  check(Array.isArray(witnesses) && witnesses.length === expectedCount, 'NORMAL_RELATION', 'Normal witness population differs');
  let index = 0;
  for (const group of groups) {
    const { heroId, registryIndex, connections } = group;
    check(registry.records[registryIndex]?.heroId === heroId && registry.records.filter(row => row.heroId === heroId).length === 1,
      'NORMAL_RELATION', `Hero ${heroId} registry position differs`);
    for (const [slot, connection] of connections.entries()) {
      const [connectionId, jobId, providerIndex] = connection;
      const sourceField = slot === 0 ? 'JobConnection_ID' : 'UseableJobConnections_ID';
      const provenance = relationProvenance(group, connection, sourceField, providers);
      const expected = { heroId, registryIndex, connectionId, jobId, sourceField, providerIndex, provenance };
      const matches = relations.records.filter(row => row.heroId === heroId && row.jobId === jobId);
      check(isDeepStrictEqual(witnesses[index], expected) && matches.length === 1 && matches[0].provenance === provenance,
        'NORMAL_RELATION', `Hero ${heroId} Connection ${connectionId} Normal relation differs`);
      index++;
    }
  }
}

export async function validateNormalJobMasteryRewards(root = process.cwd()) {
  const read = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [owner, pilotBytes, bytes, relations, nextBytes, thirdBytes, generalBytes20, general50, registry, { providers, generalBytes }] = await Promise.all([
    read(ownerPath), readFile(resolve(root, evidencePath)), readFile(resolve(root, excerptPath)),
    read(relationPath), readFile(resolve(root, nextEvidencePath)), readFile(resolve(root, thirdEvidencePath)),
    readFile(resolve(root, generalEvidencePath)), read(general50EvidencePath), read(registryPath), loadProviders(root),
  ]);
  const evidence = JSON.parse(pilotBytes);
  const next = JSON.parse(nextBytes);
  const third = JSON.parse(thirdBytes);
  const general = JSON.parse(generalBytes20);
  keys(owner, ['schemaVersion', 'scope', 'records'], 'SCHEMA', 'Canonical fields differ');
  keys(evidence, ['schemaVersion', 'source', 'targetExcerpt', 'jobRecords', 'propertyEndpoints'], 'SCHEMA', 'Evidence fields differ');
  check(owner.schemaVersion === 1 && evidence.schemaVersion === 1 && owner.scope === scope, 'SCOPE', 'Normal Job scope differs');
  check(isDeepStrictEqual(evidence.source, source)
    && isDeepStrictEqual(evidence.targetExcerpt, { path: excerptPath, sha256: excerptHash })
    && createHash('sha256').update(bytes).digest('hex') === excerptHash, 'SOURCE_PIN', 'Source or Target excerpt pin differs');
  const excerpt = JSON.parse(bytes);
  const batches = [
    { path: nextEvidencePath, doc: next, jobs: nextJobs, groups: nextGroups },
    { path: thirdEvidencePath, doc: third, jobs: thirdJobs, groups: thirdGroups },
    { path: generalEvidencePath, doc: general, jobs: generalJobs, groups: generalGroups },
    { path: general50EvidencePath, doc: general50, jobs: general50Jobs, groups: general50Groups },
  ];
  for (const batch of batches) {
    keys(batch.doc, ['schemaVersion', 'source', 'jobRecords', 'normalRelations'], 'SCHEMA', 'Next evidence fields differ');
    check(batch.doc.schemaVersion === 1 && isDeepStrictEqual(batch.doc.source, source), 'SOURCE_PIN', 'Next source pins differ');
  }
  const pilotIds = jobs.map(([id]) => id);
  const ids = [...pilotIds, ...batches.flatMap(batch => batch.jobs.map(([id]) => id))];
  check(Array.isArray(owner.records) && isDeepStrictEqual(owner.records.map(row => row?.jobId), ids)
    && Array.isArray(evidence.jobRecords) && isDeepStrictEqual(evidence.jobRecords.map(row => row?.fields?.ID), pilotIds)
    && batches.every(batch => Array.isArray(batch.doc.jobRecords)
      && isDeepStrictEqual(batch.doc.jobRecords.map(row => row?.fields?.ID), batch.jobs.map(([id]) => id))),
  'NORMAL_POPULATION', 'Normal Job population or order differs');

  const endpoints = [87, 88, 89, 90, 91, 92].map(ID =>
    ({ sourceArrayIndex: ID, fields: { ID, PropertyModifyType: ID, IsAddType: true } }));
  check(isDeepStrictEqual(evidence.propertyEndpoints, endpoints), 'PROPERTY_ENDPOINT', 'PropertyModifyInfo endpoints differ');
  const propertyIds = new Set(evidence.propertyEndpoints.map(row => row.fields.ID));
  let pairCount = 0;
  for (const [index, [jobId, heroId, connectionId, physical, rank, pairs]] of jobs.entries()) {
    const row = owner.records[index];
    const record = checkJob(row, evidencePath, evidence, index, jobId, physical);
    checkRelation(record.normalRelation, relations, providers.get(providerPath), heroId, connectionId, jobId);
    const matches = excerpt.filter(item => item.ID === jobId);
    check(matches.length === 1, 'JOB_SOURCE', `Job ${jobId} source identity or Rank differs`);
    pairCount += checkRewards(row, record, rank, pairs, propertyIds, matches[0]);
  }
  check(createHash('sha256').update(pilotBytes).digest('hex') === '1e378eff9f31359a4727f2a7188514f0f6484038041c6d85b7ddcf8395978442',
    'SOURCE_PIN', 'Pilot evidence bytes differ');
  check(createHash('sha256').update(JSON.stringify(owner.records.slice(0, jobs.length))).digest('hex')
    === '7e9077e02d18f434dc894a6077839cde38d60abcf45dc628f5b2de4dc5c49018', 'CANONICAL_VALUE', 'Pilot ordered records differ');

  let offset = jobs.length;
  for (const batch of batches) {
    for (const [index, [jobId, physical, rank, pairs]] of batch.jobs.entries()) {
      const row = owner.records[offset + index];
      const record = checkJob(row, batch.path, batch.doc, index, jobId, physical);
      pairCount += checkRewards(row, record, rank, pairs, propertyIds);
    }
    checkBatchRelations(batch.groups, batch.doc.normalRelations, relations, registry, providers);
    offset += batch.jobs.length;
  }
  check(createHash('sha256').update(nextBytes).digest('hex') === 'fd87bc17acb4413d49d58595c803c27bf2b574159ab62b9515210cec85842568',
    'SOURCE_PIN', 'Second evidence bytes differ');
  check(createHash('sha256').update(JSON.stringify(owner.records.slice(0, 35))).digest('hex')
    === '06176e49cd91a964f05c15370f924110483207bf0d5876dc5e8d3aeccee06bde', 'CANONICAL_VALUE', 'First 35 ordered records differ');
  check(createHash('sha256').update(thirdBytes).digest('hex') === '76b05c4306813013339c7d1038a1512741c576d846e4147a347bcf58f6483daf',
    'SOURCE_PIN', 'Third evidence bytes differ');
  check(createHash('sha256').update(JSON.stringify(owner.records.slice(0, 57))).digest('hex')
    === 'a238240706c5b5bcb33fbe3067242a0e50ae1ffd49901e8af843d918f0da2bb1', 'CANONICAL_VALUE', 'First 57 ordered records differ');
  check(createHash('sha256').update(generalBytes20).digest('hex') === 'fac8b2fe61db28f30ea676cd870d90d2d654d4ce62c97b46f123a95ba8ab9c60',
    'SOURCE_PIN', 'General evidence bytes differ');
  check(createHash('sha256').update(JSON.stringify(owner.records.slice(0, 101))).digest('hex')
    === 'c46c29c0da57eefd8aa9f53d7556ddd96af326feefefcc7bda5ef301b4de20c5', 'CANONICAL_VALUE', 'First 101 ordered records differ');
  // Check the bytes parsed by loadProviders after all per-row diagnostics have run.
  for (const [path, expected] of generalProviderHashes) {
    const bytes = generalBytes.get(path);
    check(bytes && createHash('sha256').update(bytes).digest('hex') === expected,
      'GENERAL_PROVIDER_SOURCE', `General provider bytes differ for ${path}`);
  }
  return { jobs: owner.records.length, pairs: pairCount };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await validateNormalJobMasteryRewards();
  console.log(`Normal Job mastery raw rewards: PASS (Jobs=${result.jobs}, pairs=${result.pairs})`);
}
