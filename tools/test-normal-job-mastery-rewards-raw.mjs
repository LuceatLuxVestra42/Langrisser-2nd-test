import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const validator = resolve('tools/validate-normal-job-mastery-rewards-raw.mjs');
const run = (cwd, executable = validator) => spawnSync(process.execPath, [executable], { cwd, encoding: 'utf8' });
const expectedOutput = 'Normal Job mastery raw rewards: PASS (Jobs=804, pairs=1958)\n';
const coverageMessage = 'Required Normal Job mastery coverage of 804 Jobs and 1958 pairs';

function assertCoverage(stdout) {
  assert.equal(stdout, expectedOutput, coverageMessage);
}

const actual = run(process.cwd());
assert.ifError(actual.error);
assert.equal(actual.status, 0, actual.stderr);
assertCoverage(actual.stdout);
process.stdout.write(actual.stdout);

const ownerPath = 'canonical/normal-job-mastery-rewards-raw-internal.v1.json';
const evidencePath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-6-8.v1.json';
const providerPath = 'evidence/source/jobs/hero-job-connection-slice.v1.json';
const nextPath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-3-4-5-7-9.v1.json';
const thirdPath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-10-19.v1.json';
const generalEvidencePath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-general-20-65.v1.json';
const general50Path = 'evidence/source/configdata/normal-job-mastery-rewards-raw-general-66-121.v1.json';
const general122Path = 'evidence/source/configdata/normal-job-mastery-rewards-raw-general-122-99184.v1.json';
const general99185Path = 'evidence/source/configdata/normal-job-mastery-rewards-raw-general-99185-99234.v1.json';
const general99187Path = 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json';
const general99235Path = 'evidence/source/configdata/normal-job-mastery-rewards-raw-general-99235-99284.v1.json';
const general99285Path = 'evidence/source/configdata/normal-job-mastery-rewards-raw-general-99285-99287.v1.json';
const heldPath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-held-17.v1.json';
const heldExpansionPath = 'evidence/source/jobs/hero-job-connection-expansion.v1.json';
const general99247Path = 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json';
const general99277Path = 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json';
const general99217Path = 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json';
const general145Path = 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json';
const general80Path = 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json';
const general113Path = 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json';
const inheritedPath = 'evidence/source/jobs/hero-job-connection-hero-15-inherited.v1.json';
const generalPath = 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json';
const general22Path = 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json';
const general41Path = 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json';
const advancementPath = 'evidence/source/jobs/hero16-job-advancement-direct.v1.json';
const talentPath = 'evidence/source/configdata/hero-16-talent.v1.json';
const inputs = [ownerPath, evidencePath, nextPath, thirdPath, generalEvidencePath, general50Path, general122Path, general145Path,
  general99185Path, general99187Path, general99217Path,
  general99235Path, general99285Path, heldPath, heldExpansionPath, general99247Path, general99277Path,
  general80Path, general113Path, general22Path, general41Path, providerPath, inheritedPath, generalPath, advancementPath, talentPath,
  'evidence/source/jobs/hero-job-connection-presentation-hero-26.v1.json',
  'evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json',
  'evidence/source/jobs/hero-job-connection-presentation-hero-60.v1.json',
  'evidence/source/jobs/hero-job-connection-presentation-hero-11.v1.json',
  'evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json',
  'evidence/source/jobs/hero-job-connection-presentation-hero-13.v1.json',
  'evidence/source/jobs/hero-job-connection-presentation-hero-14.v1.json', 'canonical/hero-job-relations.v1.json',
  'canonical/hero-identities.v1.json',
  'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json',
  'evidence/source/jobs/hero-job-connection-presentation-hero-4.v1.json',
  'evidence/source/jobs/hero-job-connection-presentation-hero-7.v1.json',
  'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
  'evidence/source/configdata/ConfigDataJobInfo.records-hero-5-6-8.json'];
const ids = [202, 301, 302, 303, 306, 307, 701, 702, 703, 706, 805, 810];
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const owner = await read(ownerPath);
const evidence = await read(evidencePath);
const next = await read(nextPath);
const nextIds = [101, 102, 104, 199, 201, 203, 205, 208, 603, 605, 802, 803, 806, 807, 808, 812, 813, 817, 899, 902, 903, 1002, 1003];
const third = await read(thirdPath);
const thirdIds = [206, 209, 401, 403, 404, 405, 406, 501, 502, 503, 601, 602, 604, 704, 705, 707, 708, 804, 809, 811, 1103, 1105];
const general = await read(generalEvidencePath);
const generalIds = [103, 105, 116, 117, 204, 207, 215, 304, 305, 351, 352, 353, 504, 505, 606, 709, 710, 713, 714, 715, 716, 816,
  818, 819, 822, 823, 824, 825, 826, 1008, 1009, 1010, 1011, 1012, 1013, 1014, 1015, 1101, 1102, 1104, 1108, 1112, 1113, 1114];
const general50 = await read(general50Path);
const general50Ids = [106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 123, 210, 211, 212, 213, 214, 216, 217, 218, 222, 223, 224, 225, 226, 228, 229, 235, 236, 239, 240, 247, 354, 355, 356, 357, 358, 359, 360, 361, 362, 363, 364, 365, 366, 367, 402, 409, 410, 411, 412, 506, 607, 608, 609, 610, 611, 612, 613, 614, 615, 717, 718, 719, 720, 721, 722, 723, 724, 725, 726, 727, 729, 730, 731, 734, 735, 736, 737, 738, 739, 740, 741, 742, 743, 820, 821, 827, 828, 831, 832, 838, 839, 840, 842, 843, 844, 845, 846, 847, 848, 857, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025, 1026, 1036, 1037, 1038, 1039, 1040, 1044, 1045, 1046, 1106, 1107, 1109, 1110, 1111, 1115, 1116, 1117, 1118];
const general122 = await read(general122Path);
const general122Ids = [
  118, 119, 120, 121, 122, 124, 125, 126, 129, 130, 131, 230, 231, 232, 233,
  234, 237, 238, 241, 242, 243, 244, 245, 246, 248, 249, 250, 251, 252, 253,
  254, 255, 256, 257, 258, 259, 369, 370, 371, 372, 374, 375, 376, 407, 408,
  413, 415, 416, 507, 508, 509, 616, 617, 618, 619, 620, 621, 623, 624, 625,
  626, 627, 628, 629, 630, 631, 632, 634, 728, 732, 733, 745, 746, 747, 748,
  749, 833, 834, 835, 836, 837, 849, 850, 851, 852, 853, 854, 855, 856, 859,
  860, 861, 862, 863, 865, 866, 867, 868, 869, 870, 871, 872, 873, 874, 875,
  876, 877, 879, 880, 881, 1027, 1028, 1029, 1030, 1031, 1032, 1033, 1034, 1035, 1041,
  1042, 1043, 1047, 1048, 1049, 1050, 1051, 1052, 1053, 1054, 1055, 1056, 1057, 1058, 1120,
  1121, 1122, 1123, 1124, 1125, 1126, 1127, 1128, 1129, 1130, 1131, 1132, 1133, 1134, 1135,
  1136, 1137, 1138, 1208, 1209, 1210, 1211, 1212, 1213,
];
const general99185 = await read(general99185Path);
const general99185Ids = [
  132, 133, 134, 135, 136, 137, 260, 261, 263, 264, 265, 266, 267, 268, 269,
  270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284,
  285, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297, 378, 379,
  380, 381, 382, 383, 384, 385, 386, 387, 388, 389, 417, 418, 419, 420, 421,
  422, 423, 424, 425, 427, 428, 429, 430, 431, 510, 511, 512, 513, 514, 515,
  516, 635, 636, 637, 638, 639, 640, 641, 642, 643, 644, 645, 750, 751, 752,
  753, 754, 755, 756, 757, 758, 759, 760, 761, 762, 763, 764, 765, 766, 767,
  768, 770, 771, 772, 773, 774, 775, 776, 777, 778, 779, 780, 781, 801, 882,
  883, 884, 885, 886, 887, 888, 889, 890, 891, 892, 893, 894, 895, 896, 897,
  898, 1059, 1060, 1061, 1062, 1063, 1064, 1065, 1066, 1067, 1068, 1069, 1070, 1071, 1072,
  1073, 1074, 1075, 1076, 1077, 1078, 1139, 1140, 1141, 1142, 1143, 1144, 1145, 1146, 1147,
  1148, 1215, 1216, 1217, 20801,
];
const general99235 = await read(general99235Path);
const general99235Ids = [
  139, 140, 141, 142, 143, 144, 145, 391, 392, 393, 394, 395, 396, 397, 398,
  432, 433, 434, 435, 436, 438, 439, 440, 441, 442, 444, 445, 446, 447, 448,
  449, 450, 517, 518, 519, 520, 521, 646, 647, 648, 649, 650, 651, 782, 783,
  784, 785, 786, 787, 788, 789, 790, 791, 792, 793, 794, 795, 796, 797, 1079,
  1080, 1081, 1082, 1083, 1084, 1085, 1086, 1087, 1088, 1089, 1090, 1091, 1092, 1093, 1094,
  1095, 1096, 1098, 1099, 1149, 1150, 1151, 1152, 1153, 1154, 1155, 1156, 1157, 1158, 1159,
  1160, 1161, 1162, 1163, 1164, 1165, 1167, 1168, 1169, 1170, 1171, 1172, 1173, 1174, 1175,
  1176, 1177, 1218, 1219, 20201, 20202, 20203, 20204, 20205, 20206, 20207, 20208, 20209, 20210, 20211,
  20212, 20213, 20214, 20215, 20216, 20217, 20218, 20219, 20220, 20221, 20222, 20223, 20224, 20225, 20226,
  20227, 20228, 20230, 20231, 20232, 20233, 20234, 20235, 20236, 20237, 20238, 20239, 20240, 20241, 20242,
  20244, 20245, 20246, 20301, 20302, 20303, 20304, 20305, 20306, 20701, 20702, 20703, 20704, 20705, 20706,
  20708, 20709, 20710, 20711, 20712, 20713, 20714, 20802, 20803, 20804, 20805, 20806, 20807, 20808, 20809,
  20810, 20812, 20813, 20814, 20815, 20816, 20817, 20818, 20819, 20820, 20821, 20822, 20823, 20824, 20825,
  20826, 20827, 201001, 201002, 201003, 201004, 201005, 201006, 201007, 201008, 201009, 201010, 201011, 201012, 201013,
  201014, 201015, 201016, 201017, 201018,
];
const general99285 = await read(general99285Path);
const general99285Ids = [451, 452, 20247, 20715, 20716, 20717, 20828, 20829, 20830, 201019, 201020];
assert.deepEqual(general99285.jobRecords.map(row => row.fields.ID), general99285Ids);
assert.deepEqual(general99285.normalRelations.map(row => [row.heroId, row.connectionId, row.jobId]), [
  [99285, 992850, 20828], [99285, 992851, 20829], [99285, 992852, 20830],
  [99286, 992860, 20247], [99286, 992861, 451], [99286, 992862, 452],
  [99287, 992870, 20715], [99287, 992871, 20716], [99287, 992872, 201019], [99287, 992873, 20717], [99287, 992874, 201020],
]);
assert.equal(createHash('sha256').update(JSON.stringify(owner.records.slice(0, 774))).digest('hex'),
  'e4801b5ff7e99c0e7ccbaf85cd89555b59dc2ede5562e65b36fdf2cd7776b4ea');
const held = await read(heldPath);
const heldIds = [219, 220, 221, 299, 711, 712, 814, 815, 829, 830, 1006, 1007, 1201, 1202, 1203, 1204, 1205, 1206, 1207];
assert.deepEqual(held.jobRecords.map(row => row.fields.ID), heldIds);
assert.equal(held.normalRelations.length, 106);
assert.equal(new Set(held.normalRelations.map(row => row.heroId)).size, 17);
assert.equal(new Set(held.normalRelations.map(row => row.jobId)).size, 63);
assert.deepEqual(held.normalRelations.filter(row => [220, 711, 829].includes(row.jobId))
  .map(row => [row.jobId, row.heroId, row.connectionId, row.providerIndex]),
  [[711, 56, 561, 31], [220, 89, 891, 37], [829, 89, 892, 38]]);
assert.equal(createHash('sha256').update(JSON.stringify(owner.records.slice(0, 785))).digest('hex'),
  '4ae9adb41d9c004fc32b622be65cf07ef5453464a0d71f734235faf03fffcd88');
assert.equal(general99235.normalRelations.length, 224);
assert.deepEqual(general99235.jobRecords.map(row => row.fields.ID), general99235Ids);
assert.equal(createHash('sha256').update(JSON.stringify(owner.records.slice(0, 559))).digest('hex'),
  'ff81cf80ee3cea34a448099ac41965abf9748ca3b45c21aa82d940e20e88b25f');
assert.equal(general99185.normalRelations.length, 247);
assert.deepEqual(general99185.jobRecords.map(row => row.fields.ID), general99185Ids);
assert.equal(createHash('sha256').update(JSON.stringify(owner.records.slice(0, 389))).digest('hex'),
  '6d488302b5397a375780a8be7bb62a77c3f1ccd34987ac343fdea9c8a69eaf84');
assert.equal(general122.normalRelations.length, 263);
assert.deepEqual(general122.jobRecords.map(row => row.fields.ID), general122Ids);
assert.equal(general50.normalRelations.length, 265);
assert.deepEqual(general50.jobRecords.map(row => row.fields.ID), general50Ids);
assert.equal(createHash('sha256').update(JSON.stringify(owner.records.slice(0, 101))).digest('hex'), 'c46c29c0da57eefd8aa9f53d7556ddd96af326feefefcc7bda5ef301b4de20c5');
assert.deepEqual(owner.records.map(row => row.jobId), [...ids, ...nextIds, ...thirdIds, ...generalIds, ...general50Ids, ...general122Ids, ...general99185Ids, ...general99235Ids, ...general99285Ids, ...heldIds]);
assert.deepEqual(general.jobRecords.map(record => record.fields.ID), generalIds);
assert.equal(general.normalRelations.length, 169);
assert.equal(new Set(general.normalRelations.map(row => row.jobId)).size, 80);
assert.equal(createHash('sha256').update(await readFile(thirdPath)).digest('hex'),
  '76b05c4306813013339c7d1038a1512741c576d846e4147a347bcf58f6483daf');
assert.equal(createHash('sha256').update(JSON.stringify(owner.records.slice(0, 57))).digest('hex'),
  'a238240706c5b5bcb33fbe3067242a0e50ae1ffd49901e8af843d918f0da2bb1');
assert.deepEqual(third.jobRecords.map(record => record.fields.ID), thirdIds);
assert.equal(third.normalRelations.length, 59);
assert.equal(new Set(third.normalRelations.map(row => row.jobId)).size, 38);
assert.equal(createHash('sha256').update(JSON.stringify(owner.records.slice(0, 35))).digest('hex'),
  '06176e49cd91a964f05c15370f924110483207bf0d5876dc5e8d3aeccee06bde');
assert.equal(createHash('sha256').update(await readFile(nextPath)).digest('hex'),
  'fd87bc17acb4413d49d58595c803c27bf2b574159ab62b9515210cec85842568');
assert.deepEqual(next.jobRecords.map(record => record.fields.ID), nextIds);
assert.equal(next.normalRelations.length, 32);
assert.equal(new Set(next.normalRelations.map(row => row.jobId)).size, 29);
assert.equal(createHash('sha256').update(await readFile(evidencePath)).digest('hex'),
  '1e378eff9f31359a4727f2a7188514f0f6484038041c6d85b7ddcf8395978442');
assert.equal(createHash('sha256').update(JSON.stringify(owner.records.slice(0, 12))).digest('hex'),
  '7e9077e02d18f434dc894a6077839cde38d60abcf45dc628f5b2de4dc5c49018');
assert.deepEqual(evidence.jobRecords.map(row => row.fields.ID), ids);
assert.deepEqual(owner.records.map(row => row.rewards.length), [
  2, 2, 2, 2, 3, 3, 2, 2, 2, 3, 2, 3,
  2, 2, 3, 2, 2, 2, 3, 3, 2, 3, 2, 2, 2, 2, 3, 3, 3, 2, 2, 2, 3, 2, 3,
  3, 3, 2, 2, 2, 3, 3, 2, 2, 3, 2, 2, 3, 3, 3, 3, 3, 2, 3, 3, 2, 3,
  2, 3, 2, 3, 3, 3, 3, 3, 3, 2, 3, 3, 2, 3, 2, 3, 2, 2, 3, 2, 3, 3,
  3, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 2, 3, 3, 2, 2, 3, 3, 2, 2, 3,
  2, 3, 3, 2, 3, 2, 3, 2, 2, 3, 3, 2, 3, 3, 2, 3, 2, 3, 3, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 3, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 3, 3, 2, 2, 2, 3, 3, 2, 2, 2, 3, 3, 2, 2, 3, 2, 3, 2, 3, 3, 2, 3, 3, 2, 2, 3, 2, 3, 2, 3, 3, 2, 3, 2, 3, 2, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 3, 2, 3, 2, 2, 3, 2, 3, 3, 2, 3, 2, 3, 3, 3, 2, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 3, 2, 2, 2, 3, 2, 3, 2, 3,
  3, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3,
  3, 2, 2, 3, 2, 2, 3, 2, 3, 3, 2, 3, 2, 3, 2, 3, 2, 3, 3, 2, 3, 2, 2, 3,
  2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 3, 3, 2, 2, 3, 2,
  3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 3,
  2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2,
  2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 2, 2, 3, 3, 2, 3, 2, 2, 3,
  2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3,
  2, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 3, 2,
  2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 2, 3, 2, 3,
  2, 2, 3, 2, 3, 2, 3, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3,
  2, 3, 2, 3, 2, 2, 3, 3, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 2,
  2, 3, 2, 2, 3, 2, 2, 3, 3, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 2,
  3, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2, 2, 3, 2, 3, 2, 3, 2, 3,
  2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2,
  3, 3,
  2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2,
  3, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3,
  2, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3,
  2, 3, 2, 2, 3, 2, 3, 2, 2, 2, 3, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 2,
  3, 2, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 2, 2, 3, 3, 2, 2, 3, 2, 2, 3,
  2, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2,
  2, 3, 2, 2, 2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2,
  2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2, 2, 3, 2, 3, 2, 3, 2,
  2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 3,
  2, 3, 2, 2, 2, 3, 2, 2, 3, 2, 3,
  2, 2, 3, 2, 2, 3, 3, 2, 2, 3, 3, 3, 2, 2, 2, 2, 3, 3, 3,
]);

const fixture = await mkdtemp(join(tmpdir(), 'normal-job-mastery-'));
const save = (path, data) => writeFile(join(fixture, path), JSON.stringify(data));
function rejected(control, diagnostic) {
  const result = run(fixture);
  assert.ifError(result.error);
  assert.equal(result.status, 1, `${control}: invalid checkout was accepted`);
  assert.equal(result.stdout, '', `${control}: failed checkout emitted output`);
  const first = result.stderr.split('\n').find(line => line.startsWith('Error: '));
  assert.equal(first, 'Error: ' + diagnostic, `${control}: ${first ?? result.stderr}`);
}

async function mutate(path, original, change, diagnostic) {
  const copy = structuredClone(original);
  change(copy);
  await save(path, copy);
  rejected(diagnostic, diagnostic);
  await copyFile(path, join(fixture, path));
}

try {
  for (const path of inputs) {
    await mkdir(dirname(join(fixture, path)), { recursive: true });
    await copyFile(path, join(fixture, path));
  }

  // Jobs 302 and 303 share reward values but have distinct source rows and Normal connections.
  assert.deepEqual(owner.records[2].rewards, owner.records[3].rewards);
  await mutate(ownerPath, owner, data => { data.records[2] = data.records[3]; },
    '[NORMAL_POPULATION] Normal Job population or order differs');
  await mutate(ownerPath, owner, data => { data.records.splice(2, 1); },
    '[NORMAL_POPULATION] Normal Job population or order differs');
  await mutate(ownerPath, owner, data => {
    data.records[2].provenance = data.records[3].provenance;
  }, '[EVIDENCE_OWNER] Job 302 evidence ownership differs');
  await mutate(evidencePath, evidence, data => {
    data.jobRecords[2].sourceArrayIndex = 192;
  }, '[JOB_PHYSICAL] Job 302 physical row differs');
  await mutate(evidencePath, evidence, data => {
    const target = data.jobRecords[9].fields;
    const other = data.jobRecords[11].fields;
    for (const key of ['Property2_ID', 'Property2_Value', 'Property3_ID', 'Property3_Value']) target[key] = other[key];
  }, '[RAW_ORDER] Job 706 ordered raw pair differs at slot 2');
  for (const replacement of [0, null]) {
    await mutate(evidencePath, evidence, data => {
      data.jobRecords[0].fields.Property3_ID = replacement;
      data.jobRecords[0].fields.Property3_Value = replacement;
    }, '[FIELD_PRESENCE] Job 202 field Property3_ID presence differs');
  }
  for (const [slot, spJob] of [[0, 377], [6, 864]]) {
    await mutate(ownerPath, owner, data => { data.records[slot].jobId = spJob; },
      '[NORMAL_POPULATION] Normal Job population or order differs');
  }
  await mutate(evidencePath, evidence, data => {
    const other = data.jobRecords[3].normalRelation.provenance;
    assert.equal(other, `${providerPath}#heroId=6&connectionId=61`);
    data.jobRecords[2].normalRelation.provenance = other;
  }, '[NORMAL_RELATION] Job 302 Normal relation differs');
  await mutate(ownerPath, owner, data => {
    assert.equal(data.records[0].rewards[0].Property1_Value, 80);
    data.records[0].rewards[0].Property1_Value = 81;
  }, '[CANONICAL_VALUE] Job 202 ordered canonical rewards differ');
  await mutate(evidencePath, evidence, data => {
    data.propertyEndpoints[0].sourceArrayIndex = 88;
  }, '[PROPERTY_ENDPOINT] PropertyModifyInfo endpoints differ');

  // These two distinct source records have the same raw rewards.
  const owner803 = owner.records.findIndex(row => row.jobId === 803);
  const owner806 = owner.records.find(row => row.jobId === 806);
  const record803 = next.jobRecords.findIndex(row => row.fields.ID === 803);
  assert.deepEqual(owner.records[owner803].rewards, owner806.rewards);
  await mutate(ownerPath, owner, data => {
    data.records[owner803].provenance = owner806.provenance;
  }, '[EVIDENCE_OWNER] Job 803 evidence ownership differs');
  await mutate(nextPath, next, data => {
    assert.equal(data.jobRecords[record803].sourceArrayIndex, 491);
    data.jobRecords[record803].sourceArrayIndex = 494;
  }, '[JOB_PHYSICAL] Job 803 physical row differs');
  await mutate(nextPath, next, data => {
    const target = data.normalRelations.find(row => row.heroId === 5 && row.jobId === 803);
    const other = data.normalRelations.find(row => row.heroId === 4 && row.jobId === 803);
    assert.equal(other.provenance, 'evidence/source/jobs/hero-job-connection-presentation-hero-4.v1.json#heroId=4&connectionId=42');
    target.provenance = other.provenance;
  }, '[NORMAL_RELATION] Hero 5 Connection 53 Normal relation differs');
  await mutate(nextPath, next, data => {
    const fields = data.jobRecords[record803].fields;
    [fields.Property1_ID, fields.Property2_ID] = [fields.Property2_ID, fields.Property1_ID];
    [fields.Property1_Value, fields.Property2_Value] = [fields.Property2_Value, fields.Property1_Value];
  }, '[RAW_ORDER] Job 803 ordered raw pair differs at slot 1');
  for (const replacement of [0, null]) {
    await mutate(nextPath, next, data => {
      data.jobRecords[record803].fields.Property3_ID = replacement;
      data.jobRecords[record803].fields.Property3_Value = replacement;
    }, '[FIELD_PRESENCE] Job 803 field Property3_ID presence differs');
  }
  await mutate(nextPath, next, data => {
    assert.equal(data.normalRelations.filter(row => row.jobId === 102).length, 2);
    data.normalRelations.splice(data.normalRelations.findIndex(row => row.jobId === 102), 1);
  }, '[NORMAL_RELATION] Normal witness population differs');
  await mutate(ownerPath, owner, data => {
    data.records.push(data.records.find(row => row.jobId === 102));
  }, '[NORMAL_POPULATION] Normal Job population or order differs');
  await mutate(ownerPath, owner, data => { data.records.length = 12; },
    '[NORMAL_POPULATION] Normal Job population or order differs');

  const owner704 = owner.records.findIndex(row => row.jobId === 704);
  const owner705 = owner.records.find(row => row.jobId === 705);
  assert.deepEqual(owner.records[owner704].rewards, owner705.rewards);
  await mutate(ownerPath, owner, data => { data.records[owner704].provenance = owner705.provenance; },
    '[EVIDENCE_OWNER] Job 704 evidence ownership differs');
  await mutate(thirdPath, third, data => {
    const record = data.jobRecords.find(row => row.fields.ID === 704);
    assert.equal(record.sourceArrayIndex, 378);
    record.sourceArrayIndex = 379;
  }, '[JOB_PHYSICAL] Job 704 physical row differs');
  for (const replacement of [0, null]) {
    await mutate(thirdPath, third, data => {
      const { fields } = data.jobRecords.find(row => row.fields.ID === 401);
      fields.Property3_ID = replacement;
      fields.Property3_Value = replacement;
    }, '[FIELD_PRESENCE] Job 401 field Property3_ID presence differs');
  }
  await mutate(ownerPath, owner, data => { data.records.length = 35; },
    '[NORMAL_POPULATION] Normal Job population or order differs');

  const inherited = await read(inheritedPath);
  const selected = inherited.selectedRelations[4];
  assert.deepEqual([selected.heroId, selected.connectionId, selected.jobId, selected.sourceField],
    [15, 154, 811, 'UseableJobConnections_ID']);
  assert.equal(third.normalRelations.find(row => row.connectionId === 154).providerIndex, 4);
  const normalFixture = run(fixture);
  assert.equal(normalFixture.status, 0, normalFixture.stderr);
  assertCoverage(normalFixture.stdout);
  await mutate(inheritedPath, inherited, data => {
    data.legacyValidation.selectedRelations = data.selectedRelations;
    delete data.selectedRelations;
  }, '[NORMAL_RELATION] Hero 15 Connection 150 Normal relation differs');
  await mutate(thirdPath, third, data => {
    data.normalRelations.find(row => row.connectionId === 154).provenance = providerPath + '#heroId=15&connectionId=154';
  }, '[NORMAL_RELATION] Hero 15 Connection 154 Normal relation differs');
  const talent = await read(talentPath);
  assert.deepEqual([talent.connections[0].ID, talent.connections[0].Job_ID], [160, 401]);
  await mutate(thirdPath, third, data => {
    const witness = data.normalRelations.find(row => row.connectionId === 160);
    assert.equal(witness.provenance, advancementPath + '#/connections/0/Job_ID');
    witness.provenance = talentPath + '#/connections/0/Job_ID';
  }, '[NORMAL_RELATION] Hero 16 Connection 160 Normal relation differs');
  await mutate(generalPath, await read(generalPath), data => {
    const row = data.records[4];
    assert.deepEqual([row.heroId, row.connectionId, row.Job_ID], [17, 174, 708]);
    row.jobId = row.Job_ID;
    delete row.Job_ID;
  }, '[NORMAL_RELATION] Hero 17 Connection 174 Normal relation differs');

  const owner1104 = owner.records.findIndex(row => row.jobId === 1104);
  const owner1108 = owner.records.find(row => row.jobId === 1108);
  assert.deepEqual(owner.records[owner1104].rewards, owner1108.rewards);
  await mutate(ownerPath, owner, data => { data.records[owner1104].provenance = owner1108.provenance; },
    '[EVIDENCE_OWNER] Job 1104 evidence ownership differs');
  await mutate(generalEvidencePath, general, data => {
    const record = data.jobRecords.find(row => row.fields.ID === 1104);
    assert.equal(record.sourceArrayIndex, 741);
    record.sourceArrayIndex = 745;
  }, '[JOB_PHYSICAL] Job 1104 physical row differs');
  await mutate(ownerPath, owner, data => { data.records.length = 57; },
    '[NORMAL_POPULATION] Normal Job population or order differs');

  const provider22Text = await readFile(general22Path, 'utf8');
  const provider22 = JSON.parse(provider22Text);
  await mutate(general22Path, provider22, data => {
    const row = data.records[32];
    assert.deepEqual([row.heroId, row.connectionId, row.Job_ID], [34, 345, 1104]);
    row.jobId = row.Job_ID;
    delete row.Job_ID;
  }, '[NORMAL_RELATION] Hero 34 Connection 345 Normal relation differs');
  await mutate(general41Path, await read(general41Path), data => {
    const row = data.records[46];
    assert.deepEqual([row.heroId, row.connectionId, row.Job_ID, row.recordIndex], [51, 515, 818, 310]);
    row.recordIndex = 311;
  }, '[NORMAL_RELATION] Hero 51 Connection 515 Normal relation differs');

  // Preserve the original bytes around the source commit, including formatting.
  const originalCommit = provider22.source.commit;
  assert.equal(originalCommit, '6475e63ee23d18adf733756c26a14fa9e3ed662c');
  const sourceChanged = provider22Text.replace(originalCommit, '0'.repeat(40));
  const expectedDocument = structuredClone(provider22);
  expectedDocument.source.commit = '0'.repeat(40);
  assert.deepEqual(JSON.parse(sourceChanged), expectedDocument);
  await writeFile(join(fixture, general22Path), sourceChanged);
  rejected('only the General source commit changed', `[GENERAL_PROVIDER_SOURCE] General provider bytes differ for ${general22Path}`);
  await copyFile(general22Path, join(fixture, general22Path));

  const index107 = owner.records.findIndex(row => row.jobId === 107);
  const row110 = owner.records.find(row => row.jobId === 110);
  assert.deepEqual(owner.records[index107].rewards, row110.rewards);
  await mutate(ownerPath, owner, data => { data.records[index107].provenance = row110.provenance; },
    '[EVIDENCE_OWNER] Job 107 evidence ownership differs');
  await mutate(general50Path, general50, data => { data.jobRecords.find(row => row.fields.ID === 107).sourceArrayIndex = 9; },
    '[JOB_PHYSICAL] Job 107 physical row differs');
  await mutate(ownerPath, owner, data => { data.records.length = 101; },
    '[NORMAL_POPULATION] Normal Job population or order differs');
  await mutate(general80Path, await read(general80Path), data => {
    const row = data.records[1]; row.jobId = row.Job_ID; delete row.Job_ID;
  }, '[NORMAL_RELATION] Hero 80 Connection 801 Normal relation differs');
  await mutate(general113Path, await read(general113Path), data => { data.records[0].recordIndex++; },
    '[NORMAL_RELATION] Hero 113 Connection 1130 Normal relation differs');
  await mutate(ownerPath, owner, data => {
    data.scope = 'Ordered ConfigDataJobInfo property ID and value fields for the approved Normal Job relations in the existing batches and the General 66-121 packet.';
  }, '[SCOPE] Normal Job scope differs');

  for (const [path, packetName] of [[general50Path, 'General 66-121'], [general122Path, 'General 122-99184'], [general99185Path, 'General 99185-99234'],
    [general99235Path, 'General 99235-99284'], [general99285Path, 'General 99285-99287']]) {
    const priorEvidenceBytes = await readFile(path);
    const paddedEvidence = Buffer.concat([priorEvidenceBytes, Buffer.from([0x20])]);
    assert.deepEqual(JSON.parse(paddedEvidence), JSON.parse(priorEvidenceBytes));
    await writeFile(join(fixture, path), paddedEvidence);
    rejected(`one trailing space in ${packetName} evidence`, `[SOURCE_PIN] ${packetName} evidence bytes differ`);
    await copyFile(path, join(fixture, path));
  }

  await mutate(ownerPath, owner, data => { data.records.length = 230; },
    '[NORMAL_POPULATION] Normal Job population or order differs');
  const index118 = owner.records.findIndex(row => row.jobId === 118);
  const row120 = owner.records.find(row => row.jobId === 120);
  assert.deepEqual(owner.records[index118].rewards, row120.rewards);
  await mutate(ownerPath, owner, data => { data.records[index118].provenance = row120.provenance; },
    '[EVIDENCE_OWNER] Job 118 evidence ownership differs');
  await mutate(general122Path, general122, data => {
    const row = data.jobRecords.find(row => row.fields.ID === 118);
    assert.equal(row.sourceArrayIndex, 17);
    row.sourceArrayIndex = 19;
  }, '[JOB_PHYSICAL] Job 118 physical row differs');
  await mutate(general145Path, await read(general145Path), data => {
    const row = data.records[0];
    assert.deepEqual([row.heroId, row.connectionId, row.Job_ID, row.recordIndex], [145, 1450, 249, 795]);
    row.recordIndex = 796;
  }, '[NORMAL_RELATION] Hero 145 Connection 1450 Normal relation differs');

  await mutate(ownerPath, owner, data => {
    data.scope = 'Ordered ConfigDataJobInfo property ID and value fields for the approved Normal Job relations in the existing batches and the General 66-121 and General 122-99184 packets.';
  }, '[SCOPE] Normal Job scope differs');
  await mutate(ownerPath, owner, data => { data.records.length = 389; },
    '[NORMAL_POPULATION] Normal Job population or order differs');
  const index637 = owner.records.findIndex(row => row.jobId === 637);
  const row638 = owner.records.find(row => row.jobId === 638);
  assert.deepEqual(owner.records[index637].rewards, row638.rewards);
  await mutate(ownerPath, owner, data => { data.records[index637].provenance = row638.provenance; },
    '[EVIDENCE_OWNER] Job 637 evidence ownership differs');
  await mutate(general99185Path, general99185, data => {
    const row = data.jobRecords.find(row => row.fields.ID === 637);
    assert.equal(row.sourceArrayIndex, 360);
    row.sourceArrayIndex = 361;
  }, '[JOB_PHYSICAL] Job 637 physical row differs');
  await mutate(general99187Path, await read(general99187Path), data => {
    const row = data.records[0];
    assert.deepEqual([row.heroId, row.connectionId, row.Job_ID, row.recordIndex], [99187, 991870, 752, 950]);
    row.recordIndex = 951;
  }, '[NORMAL_RELATION] Hero 99187 Connection 991870 Normal relation differs');

  await mutate(ownerPath, owner, data => {
    data.scope = 'Ordered ConfigDataJobInfo property ID and value fields for the approved Normal Job relations in the existing batches and the General 66-121, General 122-99184, and General 99185-99234 packets.';
  }, '[SCOPE] Normal Job scope differs');
  await mutate(ownerPath, owner, data => { data.records.length = 559; },
    '[NORMAL_POPULATION] Normal Job population or order differs');
  const index143 = owner.records.findIndex(row => row.jobId === 143);
  const row145 = owner.records.find(row => row.jobId === 145);
  assert.deepEqual(owner.records[index143].rewards, row145.rewards);
  await mutate(ownerPath, owner, data => { data.records[index143].provenance = row145.provenance; },
    '[EVIDENCE_OWNER] Job 143 evidence ownership differs');
  await mutate(general99235Path, general99235, data => {
    const row = data.jobRecords.find(row => row.fields.ID === 143);
    assert.equal(row.sourceArrayIndex, 41);
    row.sourceArrayIndex = 43;
  }, '[JOB_PHYSICAL] Job 143 physical row differs');
  await mutate(general99247Path, await read(general99247Path), data => {
    const row = data.records[0];
    assert.deepEqual([row.heroId, row.connectionId, row.Job_ID, row.recordIndex], [99247, 992470, 1156, 1243]);
    row.recordIndex = 1244;
  }, '[NORMAL_RELATION] Hero 99247 Connection 992470 Normal relation differs');

  await mutate(ownerPath, owner, data => {
    data.scope = 'Ordered ConfigDataJobInfo property ID and value fields for the approved Normal Job relations in the existing batches and the General 66-121, General 122-99184, General 99185-99234, and General 99235-99284 packets.';
  }, '[SCOPE] Normal Job scope differs');
  await mutate(ownerPath, owner, data => { data.records.length = 774; },
    '[NORMAL_POPULATION] Normal Job population or order differs');
  const index20716 = owner.records.findIndex(row => row.jobId === 20716);
  const row20829 = owner.records.find(row => row.jobId === 20829);
  assert.deepEqual(owner.records[index20716].rewards, row20829.rewards);
  await mutate(ownerPath, owner, data => { data.records[index20716].provenance = row20829.provenance; },
    '[EVIDENCE_OWNER] Job 20716 evidence ownership differs');
  await mutate(general99285Path, general99285, data => {
    const row = data.jobRecords.find(row => row.fields.ID === 20716);
    assert.equal(row.sourceArrayIndex, 487);
    row.sourceArrayIndex = 615;
  }, '[JOB_PHYSICAL] Job 20716 physical row differs');
  await mutate(general99277Path, await read(general99277Path), data => {
    const row = data.records[34];
    assert.deepEqual([row.heroId, row.connectionId, row.Job_ID, row.recordIndex], [99285, 992850, 20828, 1411]);
    row.recordIndex = 1412;
  }, '[NORMAL_RELATION] Hero 99285 Connection 992850 Normal relation differs');

  await mutate(ownerPath, owner, data => {
    data.scope = 'Ordered ConfigDataJobInfo property ID and value fields for the approved Normal Job relations in the existing batches and the General 66-121, General 122-99184, General 99185-99234, General 99235-99284, and General 99285-99287 packets.';
  }, '[SCOPE] Normal Job scope differs');
  await mutate(ownerPath, owner, data => { data.records.length = 785; },
    '[NORMAL_POPULATION] Normal Job population or order differs');
  for (const [jobId, otherId, physical, otherPhysical] of [[220, 711, 64, 385], [711, 829, 385, 517], [829, 220, 517, 64]]) {
    const index = owner.records.findIndex(row => row.jobId === jobId);
    const other = owner.records.find(row => row.jobId === otherId);
    assert.deepEqual(owner.records[index].rewards, other.rewards);
    await mutate(ownerPath, owner, data => { data.records[index].provenance = other.provenance; },
      `[EVIDENCE_OWNER] Job ${jobId} evidence ownership differs`);
    await mutate(heldPath, held, data => {
      const record = data.jobRecords.find(row => row.fields.ID === jobId);
      assert.equal(record.sourceArrayIndex, physical);
      record.sourceArrayIndex = otherPhysical;
    }, `[JOB_PHYSICAL] Job ${jobId} physical row differs`);
  }
  await mutate(heldPath, held, data => {
    const record = data.jobRecords.find(row => row.fields.ID === 1006);
    assert.equal(record.fields.Rank, 3);
    record.fields.Rank = 4;
  }, '[JOB_SOURCE] Job 1006 source identity or Rank differs');

  const expansion = await read(heldExpansionPath);
  const zeldaDiagnostic = '[NORMAL_RELATION] Hero 28 Connection 282 Normal relation differs';
  await mutate(heldExpansionPath, expansion, data => {
    const row = data.records[2];
    assert.equal(row.jobId, 1006);
    row.Job_ID = row.jobId;
    delete row.jobId;
  }, zeldaDiagnostic);
  for (const field of ['sourceHeroInfoLocator', 'jobConnectionInfoLocator', 'jobInfoLocator']) {
    await mutate(heldExpansionPath, expansion, data => {
      const row = data.records[2];
      const other = field === 'sourceHeroInfoLocator' ? data.records[5] : data.records[1];
      assert.notEqual(row[field], other[field]);
      row[field] = other[field];
    }, zeldaDiagnostic);
  }
  await mutate(heldPath, held, data => {
    const witness = data.normalRelations.find(row => row.heroId === 28 && row.jobId === 1006);
    assert.equal(witness.connectionId, 282);
    witness.connectionId = 283;
    witness.provenance = heldExpansionPath + '#heroId=28&connectionId=283';
  }, zeldaDiagnostic);
  await mutate(heldPath, held, data => {
    const index = data.normalRelations.findIndex(row => row.connectionId === 535);
    data.normalRelations.splice(index + 1, 0, { ...data.normalRelations[index], connectionId: 536, jobId: 426,
      provenance: 'evidence/source/jobs/hero-sp-job-relation.v1.json#heroId=53' });
  }, '[NORMAL_RELATION] Normal witness population differs');
  const expansionBytes = await readFile(heldExpansionPath);
  const paddedExpansion = Buffer.concat([expansionBytes, Buffer.from([0x20])]);
  assert.deepEqual(JSON.parse(paddedExpansion), expansion);
  await writeFile(join(fixture, heldExpansionPath), paddedExpansion);
  rejected('one trailing space in held expansion provider', `[HELD_PROVIDER_SOURCE] Held provider source differs for ${heldExpansionPath}`);
  await copyFile(heldExpansionPath, join(fixture, heldExpansionPath));

  for (const path of [general80Path, general113Path, general145Path, general99187Path, general99277Path]) {
    const bytes = await readFile(path, 'utf8');
    const doc = JSON.parse(bytes);
    const changed = bytes.replace(doc.source.commit, '0'.repeat(40));
    const expected = structuredClone(doc); expected.source.commit = '0'.repeat(40);
    assert.deepEqual(JSON.parse(changed), expected);
    await writeFile(join(fixture, path), changed);
    rejected('only source commit changed', `[GENERAL_PROVIDER_SOURCE] General provider bytes differ for ${path}`);
    await copyFile(path, join(fixture, path));
  }

  for (const path of [ownerPath, evidencePath, nextPath, thirdPath, generalEvidencePath, general50Path, general122Path, general99185Path, general99235Path, general99285Path, heldPath]) {
    await rm(join(fixture, path));
    const result = run(fixture);
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    const first = result.stderr.split('\n').find(line => line.startsWith('Error: '));
    assert.ok(first?.startsWith('Error: ENOENT:') && first.includes(join(fixture, path)), result.stderr);
    await copyFile(path, join(fixture, path));
  }

  // Execute the exact pilot validator on its original inputs. A reduced checkout
  // can pass the old CLI while failing the current independent coverage check.
  const pilotValidator = gunzipSync(Buffer.from(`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`, 'base64'));
  assert.equal(pilotValidator.length, 8071);
  assert.equal(createHash('sha256').update(pilotValidator).digest('hex'),
    'bb93af55df6f4fdc0ff13898f8c6045af3e8db866003e65bbd7a4b49aaa2c406');
  assert.equal(createHash('sha1').update(`blob ${pilotValidator.length}\0`).update(pilotValidator).digest('hex'),
    '122c528e6f2f7bc3df9788c012ccae66cef412bf');
  const pilotExecutable = join(fixture, 'pilot-validator.mjs');
  await writeFile(pilotExecutable, pilotValidator);
  await rm(join(fixture, nextPath));
  await rm(join(fixture, thirdPath));
  await rm(join(fixture, generalEvidencePath));
  await rm(join(fixture, general50Path));
  await rm(join(fixture, general122Path));
  await rm(join(fixture, general99185Path));
  await rm(join(fixture, general99235Path));
  await rm(join(fixture, general99285Path));
  await rm(join(fixture, heldPath));
  await save(ownerPath, {
    schemaVersion: owner.schemaVersion,
    scope: 'Ordered ConfigDataJobInfo property ID and value fields for Normal Jobs referenced by Heroes 6 and 8.',
    records: owner.records.slice(0, 12),
  });
  const reduced = run(fixture, pilotExecutable);
  assert.ifError(reduced.error);
  assert.equal(reduced.status, 0, reduced.stderr);
  assert.equal(reduced.stdout, 'Normal Job mastery raw rewards: PASS (Jobs=12, pairs=28)\n');
  assert.throws(() => assertCoverage(reduced.stdout), error =>
    error instanceof assert.AssertionError && error.code === 'ERR_ASSERTION'
    && error.message.split('\n')[0] === coverageMessage
    && error.actual === reduced.stdout && error.expected === expectedOutput && error.operator === 'strictEqual');
} finally {
  await rm(fixture, { recursive: true, force: true });
}
console.log('Normal Job mastery raw rewards tests: PASS (checked-in population, source attribution, field presence and required inputs)');
