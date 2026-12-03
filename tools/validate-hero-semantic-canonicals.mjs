import { createHash } from 'node:crypto';
import { expectedAdvancements, validateAdvancementUnion } from './validate-hero15-job-advancement.mjs';
import { lanceTalentEvidence, readLanceTalentSource } from './hero-16-talent-publication-contract.mjs';
import { projectApprovedFullDetailRecords } from './full-detail-public-population-contract.mjs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const check = (condition, message) => { if (!condition) throw new Error(`Hero semantic canonical validation failed: ${message}`); };
const exactKeys = (value, expected, label) => check(isDeepStrictEqual(Object.keys(value).sort(), [...expected].sort()), `${label} has unexpected or missing fields`);

const normalRelationPath = 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json';
// Each Hero is followed by its registry and HeroInfo positions. The root precedes array slots.
// Connection tuples contain ID, physical row, Job ID, Job physical row, and Rank.
const normalHeroConnections = [
  [17, 15, 16, [
    [170, 110, 701, 375, 2],
    [171, 111, 702, 376, 3],
    [172, 112, 703, 377, 3],
    [173, 113, 102, 1, 3],
    [174, 114, 708, 382, 4],
    [175, 115, 707, 381, 4],
  ]],
  [18, 16, 17, [
    [180, 116, 701, 375, 2],
    [181, 117, 803, 491, 3],
    [182, 118, 702, 376, 3],
    [183, 119, 202, 46, 3],
    [184, 120, 705, 379, 4],
    [185, 121, 808, 496, 4],
  ]],
  [19, 17, 18, [
    [190, 122, 501, 303, 2],
    [191, 123, 302, 191, 3],
    [192, 124, 502, 304, 3],
    [193, 125, 403, 254, 3],
    [194, 126, 503, 305, 4],
  ]],
  [20, 18, 19, [
    [200, 127, 301, 190, 2],
    [201, 128, 351, 198, 3],
    [202, 129, 303, 192, 3],
    [203, 130, 1102, 739, 3],
    [204, 131, 305, 194, 4],
    [205, 132, 352, 199, 4],
  ]],
  [21, 19, 20, [
    [210, 133, 101, 0, 2],
    [211, 134, 203, 47, 3],
    [212, 135, 103, 2, 3],
    [213, 136, 102, 1, 3],
    [214, 137, 105, 4, 4],
    [215, 138, 208, 52, 4],
  ]],
];
const normalSource = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  files: [
    { path: 'data/configdata/ConfigDataHeroInfo.json', records: 28789, bytes: 16894185, blob: '728daab3370f0c7779449663ea02e638677944d4',
      sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b' },
    { path: 'data/configdata/ConfigDataJobConnectionInfo.json', records: 30066, bytes: 11498868, blob: 'cdad8d6fda6edd30c92fbcda53e0f63af1903139',
      sha256: '990009e6d751920173a7ec5aea47a8c89954aa7dacb7ef13c9ab40bbc6b6bb3a' },
    { path: 'data/configdata/ConfigDataJobInfo.json', records: 3295, bytes: 2424034, blob: '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133',
      sha256: '2e522fc464549cfe7ed1f5974e166b3952fa7398e07d0610ec2a90b950e094cf' },
  ],
};
const newJobRows = [
  { recordIndex: 194, ID: 305, Name: '强袭统帅', Rank: 4 },
  { recordIndex: 303, ID: 501, Name: '海盗', Rank: 2 },
  { recordIndex: 379, ID: 705, Name: '女王', Rank: 4 },
  { recordIndex: 382, ID: 708, Name: '黑暗统帅', Rank: 4 },
 ];

const nextNormalPath = 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json';
const nextNormalConnections = [
  [22, 20, 21, [
    [220, 139, 701, 375, 2],
    [221, 140, 803, 491, 3],
    [222, 141, 806, 494, 3],
    [223, 142, 702, 376, 3],
    [224, 143, 704, 378, 4],
  ]],
  [23, 21, 22, [
    [230, 144, 1101, 738, 2],
    [231, 145, 203, 47, 3],
    [232, 146, 1103, 740, 3],
    [233, 147, 102, 1, 3],
    [234, 148, 1105, 742, 4],
  ]],
  [24, 22, 23, [
    [240, 149, 301, 190, 2],
    [241, 150, 303, 192, 3],
    [242, 151, 302, 191, 3],
    [243, 152, 103, 2, 3],
    [244, 153, 304, 193, 4],
  ]],
  [30, 28, 29, [
    [300, 188, 701, 375, 2],
    [301, 189, 702, 376, 3],
    [302, 190, 703, 377, 3],
    [303, 191, 602, 325, 3],
    [304, 192, 707, 381, 4],
    [305, 193, 704, 378, 4],
  ]],
  [31, 29, 30, [
    [310, 194, 802, 490, 2],
    [311, 195, 803, 491, 3],
    [312, 196, 806, 494, 3],
    [313, 197, 805, 493, 3],
    [314, 198, 811, 499, 4],
    [315, 199, 810, 498, 4],
  ]],
  [34, 32, 33, [
    [340, 213, 201, 45, 2],
    [341, 214, 1102, 739, 3],
    [342, 215, 202, 46, 3],
    [343, 216, 602, 325, 3],
    [344, 217, 207, 51, 4],
    [345, 218, 1104, 741, 4],
  ]],
  [35, 33, 34, [
    [350, 219, 701, 375, 2],
    [351, 220, 803, 491, 3],
    [352, 221, 710, 384, 3],
    [353, 222, 602, 325, 3],
    [354, 223, 808, 496, 4],
    [355, 224, 709, 383, 4],
  ]],
  [36, 34, 35, [
    [360, 225, 1101, 738, 2],
    [361, 226, 202, 46, 3],
    [362, 227, 1102, 739, 3],
    [363, 228, 602, 325, 3],
    [364, 229, 1104, 741, 4],
    [365, 230, 604, 327, 4],
  ]],
  [38, 36, 37, [
    [380, 239, 301, 190, 2],
    [381, 240, 302, 191, 3],
    [382, 241, 816, 504, 3],
    [383, 242, 353, 200, 4],
    [384, 243, 819, 507, 4],
  ]],
  [39, 37, 38, [
    [390, 244, 1008, 626, 2],
    [391, 245, 1102, 739, 3],
    [392, 246, 1009, 627, 3],
    [393, 247, 702, 376, 3],
    [394, 248, 1108, 745, 4],
    [395, 249, 1010, 628, 4],
  ]],
];
const nextJobRows = [
  { recordIndex: 200, ID: 353, Name: '黑骑士', Rank: 4 },
  { recordIndex: 383, ID: 709, Name: '创造家', Rank: 4 },
  { recordIndex: 384, ID: 710, Name: '发明家', Rank: 3 },
  { recordIndex: 504, ID: 816, Name: '传令官', Rank: 3 },
  { recordIndex: 507, ID: 819, Name: '皇家特使', Rank: 4 },
  { recordIndex: 626, ID: 1008, Name: '变化使', Rank: 2 },
  { recordIndex: 627, ID: 1009, Name: '变化姬', Rank: 3 },
  { recordIndex: 628, ID: 1010, Name: '幻影魔姬', Rank: 4 },
  { recordIndex: 745, ID: 1108, Name: '漆黑魅影', Rank: 4 },
];

const trialNormalPath = 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json';
const trialNormalConnections = [
  [41, 39, 40, [
    [410, 256, 101, 0, 2],
    [411, 257, 103, 2, 3],
    [412, 258, 502, 304, 3],
    [413, 259, 1103, 740, 3],
    [414, 260, 503, 305, 4],
  ]],
  [42, 40, 41, [
    [420, 261, 606, 329, 2],
    [421, 262, 502, 304, 3],
    [422, 263, 603, 326, 3],
    [423, 264, 303, 192, 3],
    [424, 265, 605, 328, 4],
  ]],
  [43, 41, 42, [
    [430, 266, 802, 490, 2],
    [431, 267, 602, 325, 3],
    [432, 268, 803, 491, 3],
    [433, 269, 703, 377, 3],
    [434, 270, 808, 496, 4],
  ]],
  [44, 42, 43, [
    [440, 271, 301, 190, 2],
    [441, 272, 303, 192, 3],
    [442, 273, 302, 191, 3],
    [443, 274, 603, 326, 3],
    [444, 275, 304, 193, 4],
  ]],
  [45, 43, 44, [
    [450, 276, 401, 252, 2],
    [451, 277, 502, 304, 3],
    [452, 278, 403, 254, 3],
    [453, 279, 302, 191, 3],
    [454, 280, 405, 256, 4],
  ]],
  [47, 44, 46, [
    [470, 286, 301, 190, 2],
    [471, 287, 403, 254, 3],
    [472, 288, 302, 191, 3],
    [473, 289, 103, 2, 3],
    [474, 290, 304, 193, 4],
  ]],
  [48, 45, 47, [
    [480, 291, 101, 0, 2],
    [481, 292, 203, 47, 3],
    [482, 293, 102, 1, 3],
    [483, 294, 202, 46, 3],
    [484, 295, 104, 3, 4],
  ]],
  [49, 46, 48, [
    [490, 296, 601, 324, 2],
    [491, 297, 602, 325, 3],
    [492, 298, 403, 254, 3],
    [493, 299, 102, 1, 3],
    [494, 300, 604, 327, 4],
    [495, 301, 405, 256, 4],
  ]],
  [51, 47, 50, [
    [510, 305, 701, 375, 2],
    [511, 306, 702, 376, 3],
    [512, 307, 805, 493, 3],
    [513, 308, 803, 491, 3],
    [514, 309, 704, 378, 4],
    [515, 310, 818, 506, 4],
  ]],
  [54, 50, 53, [
    [540, 324, 1011, 629, 2],
    [541, 325, 1012, 630, 3],
    [542, 326, 1013, 631, 3],
    [543, 327, 1002, 620, 3],
    [544, 328, 1014, 632, 4],
    [545, 329, 1015, 633, 4],
  ]],
  [57, 53, 56, [
    [570, 344, 824, 512, 2],
    [571, 345, 102, 1, 3],
    [572, 346, 825, 513, 3],
    [573, 347, 806, 494, 3],
    [574, 348, 826, 514, 4],
    [575, 349, 811, 499, 4],
  ]],
  [58, 54, 57, [
    [580, 350, 101, 0, 2],
    [581, 351, 203, 47, 3],
    [582, 352, 103, 2, 3],
    [583, 353, 302, 191, 3],
    [584, 354, 215, 59, 4],
    [585, 355, 105, 4, 4],
  ]],
  [59, 55, 58, [
    [590, 356, 701, 375, 2],
    [591, 357, 713, 387, 3],
    [592, 358, 715, 389, 3],
    [593, 359, 702, 376, 3],
    [594, 360, 714, 388, 4],
    [595, 361, 716, 390, 4],
  ]],
  [61, 57, 60, [
    [610, 369, 701, 375, 2],
    [611, 370, 702, 376, 3],
    [612, 371, 822, 510, 3],
    [613, 372, 805, 493, 3],
    [614, 373, 704, 378, 4],
    [615, 374, 823, 511, 4],
  ]],
  [62, 58, 61, [
    [620, 375, 201, 45, 2],
    [621, 376, 202, 46, 3],
    [622, 377, 502, 304, 3],
    [623, 378, 1103, 740, 3],
    [624, 379, 204, 48, 4],
    [625, 380, 503, 305, 4],
  ]],
  [63, 59, 62, [
    [630, 381, 1112, 749, 2],
    [631, 382, 202, 46, 3],
    [632, 383, 1113, 750, 3],
    [633, 384, 602, 325, 3],
    [634, 385, 207, 51, 4],
    [635, 386, 1114, 751, 4],
  ]],
  [64, 60, 63, [
    [640, 387, 301, 190, 2],
    [641, 388, 116, 15, 3],
    [642, 389, 302, 191, 3],
    [643, 390, 1103, 740, 3],
    [644, 391, 117, 16, 4],
    [645, 392, 306, 195, 4],
  ]],
  [65, 61, 64, [
    [650, 393, 201, 45, 2],
    [651, 394, 504, 306, 3],
    [652, 395, 202, 46, 3],
    [653, 396, 103, 2, 3],
    [654, 397, 505, 307, 4],
    [655, 398, 204, 48, 4],
  ]],
  [66, 62, 65, [
    [660, 399, 401, 252, 2],
    [661, 400, 403, 254, 3],
    [662, 401, 202, 46, 3],
    [663, 402, 302, 191, 3],
    [664, 403, 405, 256, 4],
    [665, 404, 218, 62, 4],
  ]],
  [69, 64, 67, [
    [690, 412, 106, 5, 2],
    [691, 413, 103, 2, 3],
    [692, 414, 102, 1, 3],
    [693, 415, 107, 6, 4],
    [694, 416, 108, 7, 4],
  ]],
  [70, 65, 68, [
    [700, 417, 1101, 738, 2],
    [701, 418, 1107, 744, 3],
    [702, 419, 1102, 739, 3],
    [703, 420, 1106, 743, 4],
    [704, 421, 1104, 741, 4],
  ]],
  [71, 66, 69, [
    [710, 422, 701, 375, 2],
    [711, 423, 702, 376, 3],
    [712, 424, 1016, 634, 3],
    [713, 425, 704, 378, 4],
    [714, 426, 1017, 635, 4],
  ]],
  [72, 67, 70, [
    [720, 427, 201, 45, 2],
    [721, 428, 202, 46, 3],
    [722, 429, 210, 54, 3],
    [723, 430, 212, 56, 4],
    [724, 431, 211, 55, 4],
  ]],
  [73, 68, 71, [
    [730, 432, 611, 334, 2],
    [731, 433, 607, 330, 3],
    [732, 434, 608, 331, 3],
    [733, 435, 609, 332, 4],
    [734, 436, 610, 333, 4],
  ]],
  [74, 69, 72, [
    [740, 437, 817, 505, 2],
    [741, 438, 807, 495, 3],
    [742, 439, 820, 508, 3],
    [743, 440, 812, 500, 4],
    [744, 441, 821, 509, 4],
  ]],
  [75, 70, 73, [
    [750, 442, 723, 397, 2],
    [751, 443, 228, 72, 3],
    [752, 444, 724, 398, 3],
    [753, 445, 229, 73, 4],
    [754, 446, 725, 399, 4],
  ]],
  [76, 71, 74, [
    [760, 447, 301, 190, 2],
    [761, 448, 403, 254, 3],
    [762, 449, 302, 191, 3],
    [763, 450, 405, 256, 4],
    [764, 451, 306, 195, 4],
  ]],
  [77, 72, 75, [
    [770, 452, 201, 45, 2],
    [771, 453, 202, 46, 3],
    [772, 454, 302, 191, 3],
    [773, 455, 206, 50, 4],
    [774, 456, 307, 196, 4],
  ]],
  [78, 73, 76, [
    [780, 457, 1101, 738, 2],
    [781, 458, 602, 325, 3],
    [782, 459, 1117, 754, 3],
    [783, 460, 604, 327, 4],
    [784, 461, 1118, 755, 4],
  ]],
  [79, 74, 77, [
    [790, 462, 201, 45, 2],
    [791, 463, 354, 201, 3],
    [792, 464, 216, 60, 3],
    [793, 465, 355, 202, 4],
    [794, 466, 217, 61, 4],
  ]],
];
const trialJobRows = [
  { recordIndex: 5, ID: 106, Name: '游击士', Rank: 2 },
  { recordIndex: 6, ID: 107, Name: '樱花无双', Rank: 4 },
  { recordIndex: 7, ID: 108, Name: '烈波无双', Rank: 4 },
  { recordIndex: 15, ID: 116, Name: '斗士', Rank: 3 },
  { recordIndex: 16, ID: 117, Name: '斗神', Rank: 4 },
  { recordIndex: 54, ID: 210, Name: '少尉', Rank: 3 },
  { recordIndex: 55, ID: 211, Name: '修罗', Rank: 4 },
  { recordIndex: 56, ID: 212, Name: '剑帝', Rank: 4 },
  { recordIndex: 59, ID: 215, Name: '盾剑统帅', Rank: 4 },
  { recordIndex: 60, ID: 216, Name: '破魔使', Rank: 3 },
  { recordIndex: 61, ID: 217, Name: '破邪剑征', Rank: 4 },
  { recordIndex: 62, ID: 218, Name: '剑姬', Rank: 4 },
  { recordIndex: 72, ID: 228, Name: '魔剑士', Rank: 3 },
  { recordIndex: 73, ID: 229, Name: '精灵剑士', Rank: 4 },
  { recordIndex: 201, ID: 354, Name: '光武', Rank: 3 },
  { recordIndex: 202, ID: 355, Name: '光武·改', Rank: 4 },
  { recordIndex: 306, ID: 504, Name: '海斗士', Rank: 3 },
  { recordIndex: 307, ID: 505, Name: '海斗统帅', Rank: 4 },
  { recordIndex: 329, ID: 606, Name: '骑射手', Rank: 2 },
  { recordIndex: 330, ID: 607, Name: '帝国贵族', Rank: 3 },
  { recordIndex: 331, ID: 608, Name: '乐者', Rank: 3 },
  { recordIndex: 332, ID: 609, Name: '帝国皇子', Rank: 4 },
  { recordIndex: 333, ID: 610, Name: '吟游诗人', Rank: 4 },
  { recordIndex: 334, ID: 611, Name: '射手', Rank: 2 },
  { recordIndex: 387, ID: 713, Name: '魔导士', Rank: 3 },
  { recordIndex: 388, ID: 714, Name: '魔导元帅', Rank: 4 },
  { recordIndex: 389, ID: 715, Name: '科学家', Rank: 3 },
  { recordIndex: 390, ID: 716, Name: '科学狂人', Rank: 4 },
  { recordIndex: 397, ID: 723, Name: '大精灵', Rank: 2 },
  { recordIndex: 398, ID: 724, Name: '精灵使', Rank: 3 },
  { recordIndex: 399, ID: 725, Name: '高等妖精', Rank: 4 },
  { recordIndex: 506, ID: 818, Name: '王女', Rank: 4 },
  { recordIndex: 508, ID: 820, Name: '利贝尔公主', Rank: 3 },
  { recordIndex: 509, ID: 821, Name: '利贝尔女王', Rank: 4 },
  { recordIndex: 510, ID: 822, Name: '树语者', Rank: 3 },
  { recordIndex: 511, ID: 823, Name: '木贤者', Rank: 4 },
  { recordIndex: 512, ID: 824, Name: '学者', Rank: 2 },
  { recordIndex: 513, ID: 825, Name: '智士', Rank: 3 },
  { recordIndex: 514, ID: 826, Name: '军师', Rank: 4 },
  { recordIndex: 629, ID: 1011, Name: '血妖', Rank: 2 },
  { recordIndex: 630, ID: 1012, Name: '魔将', Rank: 3 },
  { recordIndex: 631, ID: 1013, Name: '血伶人', Rank: 3 },
  { recordIndex: 632, ID: 1014, Name: '魔神', Rank: 4 },
  { recordIndex: 633, ID: 1015, Name: '血魔姬', Rank: 4 },
  { recordIndex: 634, ID: 1016, Name: '茶会之主', Rank: 3 },
  { recordIndex: 635, ID: 1017, Name: '歼灭天使', Rank: 4 },
  { recordIndex: 743, ID: 1106, Name: '漆黑之牙', Rank: 4 },
  { recordIndex: 744, ID: 1107, Name: '执行者', Rank: 3 },
  { recordIndex: 749, ID: 1112, Name: '异星浪人', Rank: 2 },
  { recordIndex: 750, ID: 1113, Name: '异星贵族', Rank: 3 },
  { recordIndex: 751, ID: 1114, Name: '异星王子', Rank: 4 },
  { recordIndex: 754, ID: 1117, Name: '暗精灵', Rank: 3 },
  { recordIndex: 755, ID: 1118, Name: '黑妖刺客', Rank: 4 },
];

const expandedNormalPath = 'evidence/source/jobs/hero-job-connection-normal-80-134.v1.json';
const expandedNormalConnections = [
  [80, 75, 78, [
    [800, 467, 101, 0, 2],
    [801, 468, 356, 203, 3],
    [802, 469, 109, 8, 3],
    [803, 470, 357, 204, 4],
    [804, 471, 110, 9, 4],
  ]],
  [81, 76, 79, [
    [810, 472, 802, 490, 2],
    [811, 473, 827, 515, 3],
    [812, 474, 358, 205, 3],
    [813, 475, 828, 516, 4],
    [814, 476, 359, 206, 4],
  ]],
  [82, 77, 80, [
    [820, 477, 222, 66, 2],
    [821, 478, 831, 519, 3],
    [822, 479, 1018, 636, 3],
    [823, 480, 832, 520, 4],
    [824, 481, 1019, 637, 4],
  ]],
  [83, 78, 81, [
    [830, 482, 1109, 746, 2],
    [831, 483, 1110, 747, 3],
    [832, 484, 1020, 638, 3],
    [833, 485, 1111, 748, 4],
    [834, 486, 1021, 639, 4],
  ]],
  [84, 79, 82, [
    [840, 487, 1022, 640, 2],
    [841, 488, 1023, 641, 3],
    [842, 489, 717, 391, 3],
    [843, 490, 1024, 642, 4],
    [844, 491, 718, 392, 4],
  ]],
  [85, 80, 83, [
    [850, 492, 360, 207, 2],
    [851, 493, 1025, 643, 3],
    [852, 494, 361, 208, 3],
    [853, 495, 1026, 644, 4],
    [854, 496, 362, 209, 4],
  ]],
  [86, 81, 84, [
    [860, 497, 225, 69, 2],
    [861, 498, 223, 67, 3],
    [862, 499, 111, 10, 3],
    [863, 500, 224, 68, 4],
    [864, 501, 112, 11, 4],
  ]],
  [87, 82, 85, [
    [870, 502, 201, 45, 2],
    [871, 503, 203, 47, 3],
    [872, 504, 202, 46, 3],
    [873, 505, 302, 191, 3],
    [874, 506, 226, 70, 4],
    [875, 507, 204, 48, 4],
  ]],
  [88, 83, 86, [
    [880, 508, 601, 324, 2],
    [881, 509, 612, 335, 3],
    [882, 510, 602, 325, 3],
    [883, 511, 613, 336, 4],
    [884, 512, 604, 327, 4],
  ]],
  [91, 85, 88, [
    [910, 519, 113, 12, 2],
    [911, 520, 114, 13, 3],
    [912, 521, 804, 492, 3],
    [913, 522, 1103, 740, 3],
    [914, 523, 115, 14, 4],
    [915, 524, 809, 497, 4],
  ]],
  [92, 86, 89, [
    [920, 525, 701, 375, 2],
    [921, 526, 803, 491, 3],
    [922, 527, 805, 493, 3],
    [923, 528, 702, 376, 3],
    [924, 529, 810, 498, 4],
    [925, 530, 704, 378, 4],
  ]],
  [93, 87, 90, [
    [930, 531, 363, 210, 2],
    [931, 532, 364, 211, 3],
    [932, 533, 351, 198, 3],
    [933, 534, 365, 212, 4],
    [934, 535, 352, 199, 4],
  ]],
  [94, 88, 91, [
    [940, 536, 720, 394, 2],
    [941, 537, 721, 395, 3],
    [942, 538, 366, 213, 3],
    [943, 539, 722, 396, 4],
    [944, 540, 367, 214, 4],
  ]],
  [95, 89, 92, [
    [950, 541, 1101, 738, 2],
    [951, 542, 1103, 740, 3],
    [952, 543, 1115, 752, 3],
    [953, 544, 1105, 742, 4],
    [954, 545, 1116, 753, 4],
  ]],
  [96, 90, 93, [
    [960, 546, 802, 490, 2],
    [961, 547, 702, 376, 3],
    [962, 548, 806, 494, 3],
    [963, 549, 704, 378, 4],
    [964, 550, 813, 501, 4],
  ]],
  [97, 91, 94, [
    [970, 551, 506, 308, 2],
    [971, 552, 103, 2, 3],
    [972, 553, 502, 304, 3],
    [973, 554, 105, 4, 4],
    [974, 555, 503, 305, 4],
  ]],
  [98, 92, 95, [
    [980, 556, 409, 260, 2],
    [981, 557, 1036, 654, 3],
    [982, 558, 410, 261, 3],
    [983, 559, 1037, 655, 4],
    [984, 560, 411, 262, 4],
  ]],
  [99, 93, 96, [
    [990, 561, 736, 410, 2],
    [991, 562, 235, 79, 3],
    [992, 563, 737, 411, 3],
    [993, 564, 236, 80, 4],
    [994, 565, 719, 393, 4],
  ]],
  [100, 94, 97, [
    [1000, 566, 738, 412, 2],
    [1001, 567, 842, 530, 3],
    [1002, 568, 734, 408, 3],
    [1003, 569, 843, 531, 4],
    [1004, 570, 735, 409, 4],
  ]],
  [101, 95, 98, [
    [1010, 571, 301, 190, 2],
    [1011, 572, 303, 192, 3],
    [1012, 573, 302, 191, 3],
    [1013, 574, 307, 196, 4],
    [1014, 575, 306, 195, 4],
  ]],
  [102, 96, 99, [
    [1020, 576, 701, 375, 2],
    [1021, 577, 702, 376, 3],
    [1022, 578, 805, 493, 3],
    [1023, 579, 704, 378, 4],
    [1024, 580, 840, 528, 4],
  ]],
  [103, 97, 100, [
    [1030, 581, 201, 45, 2],
    [1031, 582, 614, 337, 3],
    [1032, 583, 202, 46, 3],
    [1033, 584, 615, 338, 4],
    [1034, 585, 207, 51, 4],
  ]],
  [104, 98, 101, [
    [1040, 586, 101, 0, 2],
    [1041, 587, 202, 46, 3],
    [1042, 588, 116, 15, 3],
    [1043, 589, 204, 48, 4],
    [1044, 590, 123, 22, 4],
  ]],
  [105, 99, 102, [
    [1050, 591, 701, 375, 2],
    [1051, 592, 822, 510, 3],
    [1052, 593, 702, 376, 3],
    [1053, 594, 823, 511, 4],
    [1054, 595, 704, 378, 4],
  ]],
  [106, 100, 103, [
    [1060, 596, 1044, 662, 2],
    [1061, 597, 213, 57, 3],
    [1062, 598, 1045, 663, 3],
    [1063, 599, 214, 58, 4],
    [1064, 600, 1046, 664, 4],
  ]],
  [108, 101, 104, [
    [1080, 601, 1038, 656, 2],
    [1081, 602, 742, 416, 3],
    [1082, 603, 1039, 657, 3],
    [1083, 604, 743, 417, 4],
    [1084, 605, 1040, 658, 4],
  ]],
  [109, 102, 105, [
    [1090, 606, 824, 512, 2],
    [1091, 607, 825, 513, 3],
    [1092, 608, 703, 377, 3],
    [1093, 609, 826, 514, 4],
    [1094, 610, 707, 381, 4],
  ]],
  [110, 103, 106, [
    [1100, 611, 201, 45, 2],
    [1101, 612, 403, 254, 3],
    [1102, 613, 202, 46, 3],
    [1103, 614, 702, 376, 3],
    [1104, 615, 405, 256, 4],
    [1105, 616, 205, 49, 4],
  ]],
  [111, 104, 107, [
    [1110, 617, 701, 375, 2],
    [1111, 618, 805, 493, 3],
    [1112, 619, 726, 400, 3],
    [1113, 620, 1102, 739, 3],
    [1114, 621, 810, 498, 4],
    [1115, 622, 727, 401, 4],
  ]],
  [112, 105, 108, [
    [1120, 623, 402, 253, 2],
    [1121, 624, 239, 83, 3],
    [1122, 625, 404, 255, 3],
    [1123, 626, 403, 254, 3],
    [1124, 627, 240, 84, 4],
    [1125, 628, 412, 263, 4],
  ]],
  [113, 106, 109, [
    [1130, 629, 739, 413, 2],
    [1131, 630, 702, 376, 3],
    [1132, 631, 740, 414, 3],
    [1133, 632, 805, 493, 3],
    [1134, 633, 741, 415, 4],
    [1135, 634, 810, 498, 4],
  ]],
  [114, 107, 110, [
    [1140, 635, 844, 532, 2],
    [1141, 636, 805, 493, 3],
    [1142, 637, 845, 533, 3],
    [1143, 638, 847, 535, 3],
    [1144, 639, 846, 534, 4],
    [1145, 640, 848, 536, 4],
  ]],
  [115, 108, 111, [
    [1150, 641, 301, 190, 2],
    [1151, 642, 838, 526, 3],
    [1152, 643, 302, 191, 3],
    [1153, 644, 202, 46, 3],
    [1154, 645, 839, 527, 4],
    [1155, 646, 306, 195, 4],
  ]],
  [116, 109, 112, [
    [1160, 647, 701, 375, 2],
    [1161, 648, 729, 403, 3],
    [1162, 649, 702, 376, 3],
    [1163, 650, 703, 377, 3],
    [1164, 651, 730, 404, 4],
    [1165, 652, 704, 378, 4],
  ]],
  [118, 110, 113, [
    [1180, 653, 201, 45, 2],
    [1181, 654, 203, 47, 3],
    [1182, 655, 202, 46, 3],
    [1183, 656, 102, 1, 3],
    [1184, 657, 247, 91, 4],
    [1185, 658, 205, 49, 4],
  ]],
  [119, 111, 114, [
    [1190, 659, 701, 375, 2],
    [1191, 660, 803, 491, 3],
    [1192, 661, 703, 377, 3],
    [1193, 662, 702, 376, 3],
    [1194, 663, 857, 545, 4],
    [1195, 664, 707, 381, 4],
  ]],
  [120, 112, 115, [
    [1200, 665, 824, 512, 2],
    [1201, 666, 102, 1, 3],
    [1202, 667, 825, 513, 3],
    [1203, 668, 702, 376, 3],
    [1204, 669, 826, 514, 4],
    [1205, 670, 731, 405, 4],
  ]],
  [121, 113, 116, [
    [1210, 671, 1101, 738, 2],
    [1211, 672, 202, 46, 3],
    [1212, 673, 1102, 739, 3],
    [1213, 674, 602, 325, 3],
    [1214, 675, 1104, 741, 4],
    [1215, 676, 604, 327, 4],
  ]],
  [122, 114, 117, [
    [1220, 677, 301, 190, 2],
    [1221, 678, 102, 1, 3],
    [1222, 679, 302, 191, 3],
    [1223, 680, 202, 46, 3],
    [1224, 681, 104, 3, 4],
    [1225, 682, 306, 195, 4],
  ]],
  [123, 115, 118, [
    [1230, 683, 301, 190, 2],
    [1231, 684, 369, 216, 3],
    [1232, 685, 302, 191, 3],
    [1233, 686, 202, 46, 3],
    [1234, 687, 370, 217, 4],
    [1235, 688, 306, 195, 4],
  ]],
  [124, 116, 119, [
    [1240, 689, 201, 45, 2],
    [1241, 690, 302, 191, 3],
    [1242, 691, 203, 47, 3],
    [1243, 692, 102, 1, 3],
    [1244, 693, 306, 195, 4],
    [1245, 694, 248, 92, 4],
  ]],
  [125, 117, 120, [
    [1250, 695, 833, 521, 2],
    [1251, 696, 1027, 645, 3],
    [1252, 697, 834, 522, 3],
    [1253, 698, 728, 402, 3],
    [1254, 699, 1028, 646, 4],
    [1255, 700, 835, 523, 4],
  ]],
  [126, 118, 121, [
    [1260, 701, 1041, 659, 2],
    [1261, 702, 413, 264, 3],
    [1262, 703, 1042, 660, 3],
    [1263, 704, 1125, 762, 3],
    [1264, 705, 1043, 661, 4],
    [1265, 706, 1126, 763, 4],
  ]],
  [127, 119, 122, [
    [1270, 707, 1208, 821, 2],
    [1271, 708, 116, 15, 3],
    [1272, 709, 1209, 822, 3],
    [1273, 710, 202, 46, 3],
    [1274, 711, 117, 16, 4],
    [1275, 712, 1210, 823, 4],
  ]],
  [129, 120, 123, [
    [1290, 713, 1056, 674, 2],
    [1291, 714, 102, 1, 3],
    [1292, 715, 1057, 675, 3],
    [1293, 716, 702, 376, 3],
    [1294, 717, 1058, 676, 4],
    [1295, 718, 704, 378, 4],
  ]],
  [130, 121, 124, [
    [1300, 719, 129, 27, 2],
    [1301, 720, 116, 15, 3],
    [1302, 721, 130, 28, 3],
    [1303, 722, 213, 57, 3],
    [1304, 723, 131, 29, 4],
    [1305, 724, 214, 58, 4],
  ]],
  [131, 122, 125, [
    [1310, 725, 701, 375, 2],
    [1311, 726, 702, 376, 3],
    [1312, 727, 407, 258, 3],
    [1313, 728, 704, 378, 4],
    [1314, 729, 408, 259, 4],
  ]],
  [132, 123, 126, [
    [1320, 730, 101, 0, 2],
    [1321, 731, 116, 15, 3],
    [1322, 732, 836, 524, 3],
    [1323, 733, 118, 17, 4],
    [1324, 734, 837, 525, 4],
  ]],
  [133, 124, 127, [
    [1330, 735, 201, 45, 2],
    [1331, 736, 202, 46, 3],
    [1332, 737, 230, 74, 3],
    [1333, 738, 207, 51, 4],
    [1334, 739, 231, 75, 4],
  ]],
  [134, 125, 128, [
    [1340, 740, 701, 375, 2],
    [1341, 741, 732, 406, 3],
    [1342, 742, 1029, 647, 3],
    [1343, 743, 733, 407, 4],
    [1344, 744, 1030, 648, 4],
  ]],
];
const expandedJobRows = [
  { recordIndex: 8, ID: 109, Name: '蝴蝶之舞', Rank: 3 },
  { recordIndex: 9, ID: 110, Name: '凤凰之舞', Rank: 4 },
  { recordIndex: 10, ID: 111, Name: '灵枪使', Rank: 3 },
  { recordIndex: 11, ID: 112, Name: '灵枪斗士', Rank: 4 },
  { recordIndex: 12, ID: 113, Name: '圣枪使', Rank: 2 },
  { recordIndex: 13, ID: 114, Name: '圣枪卫士', Rank: 3 },
  { recordIndex: 14, ID: 115, Name: '圣枪统帅', Rank: 4 },
  { recordIndex: 17, ID: 118, Name: '枪之圣女', Rank: 4 },
  { recordIndex: 22, ID: 123, Name: '紫晶统帅', Rank: 4 },
  { recordIndex: 27, ID: 129, Name: '魔动战士', Rank: 2 },
  { recordIndex: 28, ID: 130, Name: '魔铠斗将', Rank: 3 },
  { recordIndex: 29, ID: 131, Name: '魔铠斗将改', Rank: 4 },
  { recordIndex: 66, ID: 222, Name: '不良少年', Rank: 2 },
  { recordIndex: 67, ID: 223, Name: '灵剑使', Rank: 3 },
  { recordIndex: 68, ID: 224, Name: '灵剑斗将', Rank: 4 },
  { recordIndex: 69, ID: 225, Name: '不良少年', Rank: 2 },
  { recordIndex: 70, ID: 226, Name: '皇后', Rank: 4 },
  { recordIndex: 74, ID: 230, Name: '灰之启动者', Rank: 3 },
  { recordIndex: 75, ID: 231, Name: '灰之英雄', Rank: 4 },
  { recordIndex: 79, ID: 235, Name: '炎剑使', Rank: 3 },
  { recordIndex: 80, ID: 236, Name: '炎剑统帅', Rank: 4 },
  { recordIndex: 83, ID: 239, Name: '谜之旅人', Rank: 3 },
  { recordIndex: 84, ID: 240, Name: '流浪剑客', Rank: 4 },
  { recordIndex: 91, ID: 247, Name: '皇家统帅', Rank: 4 },
  { recordIndex: 92, ID: 248, Name: '皇家盾卫', Rank: 4 },
  { recordIndex: 203, ID: 356, Name: '光武', Rank: 3 },
  { recordIndex: 204, ID: 357, Name: '光武·改', Rank: 4 },
  { recordIndex: 205, ID: 358, Name: '光武', Rank: 3 },
  { recordIndex: 206, ID: 359, Name: '光武·改', Rank: 4 },
  { recordIndex: 207, ID: 360, Name: '杀手兄弟', Rank: 2 },
  { recordIndex: 208, ID: 361, Name: '武态·盾', Rank: 3 },
  { recordIndex: 209, ID: 362, Name: '武态·剑', Rank: 4 },
  { recordIndex: 210, ID: 363, Name: '法术骑士', Rank: 2 },
  { recordIndex: 211, ID: 364, Name: '法术骑士长', Rank: 3 },
  { recordIndex: 212, ID: 365, Name: '法骑统帅', Rank: 4 },
  { recordIndex: 213, ID: 366, Name: '西卡战巫', Rank: 3 },
  { recordIndex: 214, ID: 367, Name: '西卡圣女', Rank: 4 },
  { recordIndex: 216, ID: 369, Name: '机械骑士', Rank: 3 },
  { recordIndex: 217, ID: 370, Name: '机械统帅', Rank: 4 },
  { recordIndex: 258, ID: 407, Name: '特工', Rank: 3 },
  { recordIndex: 259, ID: 408, Name: '帝国密使', Rank: 4 },
  { recordIndex: 260, ID: 409, Name: '钢翼战士', Rank: 2 },
  { recordIndex: 261, ID: 410, Name: '钢翼勇士', Rank: 3 },
  { recordIndex: 262, ID: 411, Name: '翠晶统帅', Rank: 4 },
  { recordIndex: 263, ID: 412, Name: '圣天马星骑', Rank: 4 },
  { recordIndex: 264, ID: 413, Name: '咒术使', Rank: 3 },
  { recordIndex: 308, ID: 506, Name: '水手', Rank: 2 },
  { recordIndex: 335, ID: 612, Name: '狼骑士', Rank: 3 },
  { recordIndex: 336, ID: 613, Name: '狼骑统帅', Rank: 4 },
  { recordIndex: 337, ID: 614, Name: '复仇者', Rank: 3 },
  { recordIndex: 338, ID: 615, Name: '破灭之翼', Rank: 4 },
  { recordIndex: 391, ID: 717, Name: '蔷薇使者', Rank: 3 },
  { recordIndex: 392, ID: 718, Name: '魔蔷薇之棘', Rank: 4 },
  { recordIndex: 393, ID: 719, Name: '炎晶魔导师', Rank: 4 },
  { recordIndex: 394, ID: 720, Name: '西卡侍女', Rank: 2 },
  { recordIndex: 395, ID: 721, Name: '西卡通灵者', Rank: 3 },
  { recordIndex: 396, ID: 722, Name: '西卡招魂师', Rank: 4 },
  { recordIndex: 400, ID: 726, Name: '女仆长', Rank: 3 },
  { recordIndex: 401, ID: 727, Name: '皇家女仆', Rank: 4 },
  { recordIndex: 402, ID: 728, Name: '缚灵师', Rank: 3 },
  { recordIndex: 403, ID: 729, Name: '魔法裁缝', Rank: 3 },
  { recordIndex: 404, ID: 730, Name: '织魔师', Rank: 4 },
  { recordIndex: 405, ID: 731, Name: '帝国宰相', Rank: 4 },
  { recordIndex: 406, ID: 732, Name: '不死者', Rank: 3 },
  { recordIndex: 407, ID: 733, Name: '巅峰不死者', Rank: 4 },
  { recordIndex: 408, ID: 734, Name: '水晶魔使', Rank: 3 },
  { recordIndex: 409, ID: 735, Name: '水晶女皇', Rank: 4 },
  { recordIndex: 410, ID: 736, Name: '火焰使', Rank: 2 },
  { recordIndex: 411, ID: 737, Name: '炎晶使徒', Rank: 3 },
  { recordIndex: 412, ID: 738, Name: '秘术师', Rank: 2 },
  { recordIndex: 413, ID: 739, Name: '光之子', Rank: 2 },
  { recordIndex: 414, ID: 740, Name: '涟漪辉光', Rank: 3 },
  { recordIndex: 415, ID: 741, Name: '裁决威光', Rank: 4 },
  { recordIndex: 416, ID: 742, Name: '暗谋法师', Rank: 3 },
  { recordIndex: 417, ID: 743, Name: '裂心法师', Rank: 4 },
  { recordIndex: 515, ID: 827, Name: '千金小姐', Rank: 3 },
  { recordIndex: 516, ID: 828, Name: '梦幻之吻', Rank: 4 },
  { recordIndex: 519, ID: 831, Name: '灵能者', Rank: 3 },
  { recordIndex: 520, ID: 832, Name: '灵界侦探', Rank: 4 },
  { recordIndex: 521, ID: 833, Name: '使徒', Rank: 2 },
  { recordIndex: 522, ID: 834, Name: '黑色圣徒', Rank: 3 },
  { recordIndex: 523, ID: 835, Name: '影依圣女', Rank: 4 },
  { recordIndex: 524, ID: 836, Name: '银之启动者', Rank: 3 },
  { recordIndex: 525, ID: 837, Name: '钢之圣女', Rank: 4 },
  { recordIndex: 526, ID: 838, Name: '银骑士', Rank: 3 },
  { recordIndex: 527, ID: 839, Name: '银骑统帅', Rank: 4 },
  { recordIndex: 528, ID: 840, Name: '大贤者', Rank: 4 },
  { recordIndex: 530, ID: 842, Name: '布道师', Rank: 3 },
  { recordIndex: 531, ID: 843, Name: '灵光圣女', Rank: 4 },
  { recordIndex: 532, ID: 844, Name: '圣职者', Rank: 2 },
  { recordIndex: 533, ID: 845, Name: '虔信者', Rank: 3 },
  { recordIndex: 534, ID: 846, Name: '异端裁决者', Rank: 4 },
  { recordIndex: 535, ID: 847, Name: '圣术士', Rank: 3 },
  { recordIndex: 536, ID: 848, Name: '赐圣僧侣', Rank: 4 },
  { recordIndex: 545, ID: 857, Name: '大主教', Rank: 4 },
  { recordIndex: 636, ID: 1018, Name: '混血魔裔', Rank: 3 },
  { recordIndex: 637, ID: 1019, Name: '魔界王选', Rank: 4 },
  { recordIndex: 638, ID: 1020, Name: '魔界之焰', Rank: 3 },
  { recordIndex: 639, ID: 1021, Name: '邪王炎杀', Rank: 4 },
  { recordIndex: 640, ID: 1022, Name: '魔界盗贼', Rank: 2 },
  { recordIndex: 641, ID: 1023, Name: '妖狐转生', Rank: 3 },
  { recordIndex: 642, ID: 1024, Name: '前世之力', Rank: 4 },
  { recordIndex: 643, ID: 1025, Name: '力·80%', Rank: 3 },
  { recordIndex: 644, ID: 1026, Name: '力·100%', Rank: 4 },
  { recordIndex: 645, ID: 1027, Name: '魔神使', Rank: 3 },
  { recordIndex: 646, ID: 1028, Name: '魔王化身', Rank: 4 },
  { recordIndex: 647, ID: 1029, Name: '死灵法师', Rank: 3 },
  { recordIndex: 648, ID: 1030, Name: '死之统治者', Rank: 4 },
  { recordIndex: 654, ID: 1036, Name: '魔晶浪客', Rank: 3 },
  { recordIndex: 655, ID: 1037, Name: '邪神之翼', Rank: 4 },
  { recordIndex: 656, ID: 1038, Name: '邪术师', Rank: 2 },
  { recordIndex: 657, ID: 1039, Name: '邪灵', Rank: 3 },
  { recordIndex: 658, ID: 1040, Name: '邪神', Rank: 4 },
  { recordIndex: 659, ID: 1041, Name: '影妖', Rank: 2 },
  { recordIndex: 660, ID: 1042, Name: '月影魔使', Rank: 3 },
  { recordIndex: 661, ID: 1043, Name: '循梦者', Rank: 4 },
  { recordIndex: 662, ID: 1044, Name: '魔剑使者', Rank: 2 },
  { recordIndex: 663, ID: 1045, Name: '魔剑素体', Rank: 3 },
  { recordIndex: 664, ID: 1046, Name: '终极素体', Rank: 4 },
  { recordIndex: 674, ID: 1056, Name: '魔域源核', Rank: 2 },
  { recordIndex: 675, ID: 1057, Name: '魔能机器', Rank: 3 },
  { recordIndex: 676, ID: 1058, Name: '死灵之械', Rank: 4 },
  { recordIndex: 746, ID: 1109, Name: '魔界忍者', Rank: 2 },
  { recordIndex: 747, ID: 1110, Name: '冰河忌子', Rank: 3 },
  { recordIndex: 748, ID: 1111, Name: '邪眼师', Rank: 4 },
  { recordIndex: 752, ID: 1115, Name: '闪击骑士', Rank: 3 },
  { recordIndex: 753, ID: 1116, Name: '闪击统帅', Rank: 4 },
  { recordIndex: 762, ID: 1125, Name: '月影魔姬', Rank: 3 },
  { recordIndex: 763, ID: 1126, Name: '血梦之主', Rank: 4 },
  { recordIndex: 821, ID: 1208, Name: '龙裔', Rank: 2 },
  { recordIndex: 822, ID: 1209, Name: '龙战士', Rank: 3 },
  { recordIndex: 823, ID: 1210, Name: '龙族统帅', Rank: 4 },
];

function validateNormalRelations(evidence, identities, jobIds, endpointSources, path, expectedHeroes, expectedNewJobs) {
  const { heroInfo, records, jobEndpoints, jobInfo, ...header } = evidence;
  check(isDeepStrictEqual(header, { schemaVersion: 1, source: normalSource }), 'Normal relation source pins mismatch');
  check(heroInfo.length === expectedHeroes.length, 'Normal relation Hero population mismatch');
  const appended = [];
  const endpoints = new Map();
  for (const [i, [heroId, registryIndex, recordIndex, connections]] of expectedHeroes.entries()) {
    const hero = heroInfo[i];
    const ids = connections.map(([id]) => id);
    check(identities.records[registryIndex]?.heroId === heroId, 'Normal relation registry position mismatch');
    for (const [position, [connectionId, connectionRow, jobId, jobRow, rank]] of connections.entries()) {
      const root = position === 0;
      const slot = position - 1;
      const sourceField = root ? 'JobConnection_ID' : 'UseableJobConnections_ID';
      const ref = root ? hero.JobConnection_ID : hero.UseableJobConnections_ID[slot];
      check(ref === connectionId, `Hero ${heroId} ${root ? 'root' : 'slot ' + slot} connection attribution mismatch`);
      const expected = { heroId, connectionId, sourceField, recordIndex: connectionRow, Job_ID: jobId, IsJobOpen: true };
      if (!root) expected.sourceArrayIndex = slot;
      check(isDeepStrictEqual(records[appended.length], expected), `Hero ${heroId} connection ${connectionId} source mismatch`);
      endpoints.set(jobId, { recordIndex: jobRow, rank });
      appended.push({ heroId, jobId, provenance: path + `#heroId=${heroId}&connectionId=${connectionId}` });
    }
    check(isDeepStrictEqual(hero, { heroId, registryIndex, recordIndex, JobConnection_ID: ids[0],
      UseableJobConnections_ID: ids.slice(1) }), `Hero ${heroId} normal relation HeroInfo mismatch`);
  }
  check(records.length === appended.length, 'Normal relation connection population mismatch');
  for (const row of expectedNewJobs) {
    check(!jobIds.has(row.ID), `Job ${row.ID} already has preserved endpoint evidence`);
    check(jobInfo.some(job => job.ID === row.ID), `Job ${row.ID} physical excerpt missing`);
  }
  check(isDeepStrictEqual(jobInfo, expectedNewJobs), 'Normal relation new JobInfo excerpts mismatch');
  endpointSources.push([path + '#/jobInfo', jobInfo]);
  const expectedEndpoints = [...endpoints.keys()].sort((a, b) => a - b).map(jobId => {
    const sources = endpointSources.find(([, rows]) => rows.some(row => row.ID === jobId));
    check(sources, `Normal relation Job ${jobId} has no endpoint source`);
    const [prefix, rows] = sources;
    const index = rows.findIndex(row => row.ID === jobId);
    return { jobId, ...endpoints.get(jobId), provenance: prefix + '/' + index + '/ID' };
  });
  check(isDeepStrictEqual(jobEndpoints, expectedEndpoints), 'Normal relation Job endpoint position or provenance mismatch');
  for (const row of jobInfo) jobIds.add(row.ID);
  return appended;
}

export async function validateHeroSemanticCanonicals(root = process.cwd()) {
  const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const identityPath = 'canonical/hero-identities.v1.json';
  const relationPath = 'canonical/hero-job-relations.v1.json';
  const identityEvidencePath = 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json';
  const identityManifestPath = 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.source-manifest.v1.json';
  const expansionHeroPath = 'evidence/source/configdata/ConfigDataHeroInfo.records-hero-expansion.v1.json';
  const expansionConnectionPath = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-expansion.v1.json';
  const expansionJobPath = 'evidence/source/configdata/ConfigDataJobInfo.records-hero-expansion.v1.json';
  const expansionEvidencePath = 'evidence/source/jobs/hero-job-connection-expansion.v1.json';
  const presentationEvidencePath = 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json';
  const batch2EvidencePath = 'evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json';
  const hero13EvidencePath = 'evidence/source/jobs/hero-job-connection-presentation-hero-13.v1.json';
  const batch3EvidencePath = 'evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json';
  const batch4EvidencePath = 'evidence/source/jobs/hero-job-connection-presentation-hero-14.v1.json';
  const hero11EvidencePath = 'evidence/source/jobs/hero-job-connection-presentation-hero-11.v1.json';
  const hero7EvidencePath = 'evidence/source/jobs/hero-job-connection-presentation-hero-7.v1.json';
  const hero26EvidencePath = 'evidence/source/jobs/hero-job-connection-presentation-hero-26.v1.json';
  const hero60EvidencePath = 'evidence/source/jobs/hero-job-connection-presentation-hero-60.v1.json';
  const hero4EvidencePath = 'evidence/source/jobs/hero-job-connection-presentation-hero-4.v1.json';
  const batch5EvidencePath = 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json';
  const hero15JobEvidencePath = 'evidence/source/jobs/hero-job-connection-hero-15-inherited.v1.json';
  const [identities, identityEvidence, identityManifest, relations, selected, classicEvidence, expansionEvidence, expansionHeroes, expansionConnections, expansionJobs, spEvidence, classicJobs, spJobs] = await Promise.all([
    readJson(identityPath),
    readJson(identityEvidencePath),
    readJson(identityManifestPath),
    readJson(relationPath),
    readJson('canonical/heroes.v1.json'),
    readJson('evidence/source/jobs/hero-job-connection-slice.v1.json'),
    readJson(expansionEvidencePath),
    readJson(expansionHeroPath),
    readJson(expansionConnectionPath),
    readJson(expansionJobPath),
    readJson('evidence/source/jobs/hero-sp-job-relation.v1.json'),
    readJson('evidence/source/configdata/ConfigDataJobInfo.records-hero-5-6-8.json'),
    readJson('evidence/source/configdata/ConfigDataJobInfo.records-sp-job-localization.v1.json'),
  ]);
  const presentationEvidence = await readJson(presentationEvidencePath);
  const batch2Evidence = await readJson(batch2EvidencePath);
  const hero13Evidence = await readJson(hero13EvidencePath);
  const batch3Evidence = await readJson(batch3EvidencePath);
  const batch4Evidence = await readJson(batch4EvidencePath);
  const batch5Evidence = await readJson(batch5EvidencePath);
  const hero15JobEvidence = await readJson(hero15JobEvidencePath);
  check(hero15JobEvidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && hero15JobEvidence.source?.snapshotCommit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && hero15JobEvidence.source?.snapshotTree === '08e1e6c2773730e60b258940e31494f68d65f86a'
    && hero15JobEvidence.source?.files?.['ConfigDataHeroInfo.json']?.blobSha1 === '728daab3370f0c7779449663ea02e638677944d4'
    && hero15JobEvidence.source?.files?.['ConfigDataJobConnectionInfo.json']?.blobSha1 === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
    && hero15JobEvidence.source?.files?.['ConfigDataJobInfo.json']?.blobSha1 === '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133'
    && hero15JobEvidence.legacyValidation?.head === '57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff'
    && hero15JobEvidence.legacyValidation?.summary?.blobSha1 === 'bde65e7990ad610e1379fd53befab24bf536bae9'
    && hero15JobEvidence.legacyValidation?.summary?.status === 'PASS'
    && hero15JobEvidence.legacyValidation?.script?.blobSha1 === 'a08fba9e6894aba3edaebe20854ac155a1ac5749'
    && hero15JobEvidence.legacyValidation?.generatedClaimArtifact?.blobSha1 === '1ca6d5c5cdf24e7ee1b35670ca92fd1ccae29528'
    && hero15JobEvidence.claims?.heroFieldToConnection === 'B'
    && hero15JobEvidence.claims?.connectionToJob === 'B'
    && hero15JobEvidence.claims?.jobRecordsExist === 'A'
    && hero15JobEvidence.canonical === false && hero15JobEvidence.generated === false
    && hero15JobEvidence.productionRuntimeDependency === false,
  'Hero 15 inherited Job evidence source/validation boundary drift');
  const hero15ExpectedRelations = [
    ['JobConnection_ID', 150, 802, 'primary'],
    ['UseableJobConnections_ID', 151, 803, 'useable'],
    ['UseableJobConnections_ID', 152, 806, 'useable'],
    ['UseableJobConnections_ID', 153, 703, 'useable'],
    ['UseableJobConnections_ID', 154, 811, 'useable'],
    ['UseableJobConnections_ID', 155, 707, 'useable'],
  ];
  check(JSON.stringify(hero15JobEvidence.selectedRelations?.map((row) => [row.sourceField, row.connectionId, row.jobId, row.legacyRole]))
    === JSON.stringify(hero15ExpectedRelations), 'Hero 15 inherited Job claim set drift');
  check(JSON.stringify(hero15JobEvidence.jobInfoRecordIdsInspected?.map((row) => row.ID))
    === JSON.stringify([703, 707, 802, 803, 806, 811]), 'Hero 15 pinned JobInfo source record ID set drift');
  check(hero15JobEvidence.limitations?.some((item) => item.includes('raw record bytes were not directly retrieved')),
    'Hero 15 inherited Job raw-source limitation must remain explicit');
  check(batch5Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && batch5Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && JSON.stringify(batch5Evidence.selection?.heroIds) === '[9,29,33,37,40,56,89]'
    && batch5Evidence.claimClasses?.heroFieldToConnectionId === 'B'
    && batch5Evidence.claimClasses?.connectionJobIdToJobInfoId === 'B'
    && batch5Evidence.claimClasses?.selectedRecordsExist === 'A'
    && batch5Evidence.claimClasses?.jobInfoNameValue === 'A'
    && batch5Evidence.directInspection?.rawRecordDirectlyInspected === true
    && batch5Evidence.directInspection?.inspectionCommit === batch5Evidence.source.commit
    && batch5Evidence.canonical === false && batch5Evidence.generated === false
    && batch5Evidence.productionRuntimeDependency === false, 'batch 5 evidence pin/scope/class boundary drift');
  const batch5Heroes = new Map(batch5Evidence.inspectedSourceRows.heroInfo.map((row) => [row.ID, row]));
  const batch5Connections = new Map(batch5Evidence.inspectedSourceRows.jobConnectionInfo.map((row) => [row.ID, row]));
  const batch5Jobs = new Map(batch5Evidence.inspectedSourceRows.jobInfo.map((row) => [row.ID, row]));
  const batch5ExpectedEng = new Map([[9,'Bozel'],[29,'Tialice'],[33,'Freya'],[37,'Zillagod'],[40,'Rune'],[56,'Rachel'],[89,'Yulia']]);
  let batch5JoinCount = 0;
  for (const heroId of batch5ExpectedEng.keys()) {
    const hero = batch5Heroes.get(heroId);
    const presentation = selected.records.find((row) => row.id === heroId);
    check(hero?.Useable === true && hero.Name_Eng === batch5ExpectedEng.get(heroId)
      && presentation?.nameEng === hero.Name_Eng
      && presentation.provenance.identity === `evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=${heroId}`
      && presentation.provenance.nameEng === `${batch5EvidencePath}#inspectedSourceRows.heroInfo[ID=${heroId}]/Name_Eng`
      && presentation.provenance.jobConnections === `${batch5EvidencePath}#heroId=${heroId}`,
    `batch 5 Hero ${heroId} identity or evidence reference drift`);
    const refs = [{connectionId:hero.JobConnection_ID,sourceField:'JobConnection_ID'}, ...hero.UseableJobConnections_ID.map((connectionId)=>({connectionId,sourceField:'UseableJobConnections_ID'}))];
    check(JSON.stringify(presentation.jobConnections) === JSON.stringify(refs.map((row)=>({
      connectionId:row.connectionId,
      jobId:batch5Connections.get(row.connectionId)?.Job_ID,
      sourceField:row.sourceField,
    }))), `batch 5 Hero ${heroId} Presentation refs differ from exact source IDs`);
    for (const ref of refs) {
      const connection = batch5Connections.get(ref.connectionId);
      const job = connection && batch5Jobs.get(connection.Job_ID);
      const evidence = batch5Evidence.records.find((row)=>row.heroId===heroId&&row.connectionId===ref.connectionId);
      check(connection && job && evidence?.sourceField===ref.sourceField && evidence.jobId===connection.Job_ID
        && evidence.sourceHeroInfoLocator===`data/configdata/ConfigDataHeroInfo.json#[ID=${heroId}].${ref.sourceField}`
        && evidence.jobConnectionInfoLocator===`data/configdata/ConfigDataJobConnectionInfo.json#[ID=${ref.connectionId}]`
        && evidence.jobInfoLocator===`data/configdata/ConfigDataJobInfo.json#[ID=${connection.Job_ID}]`,
      `batch 5 explicit source join mismatch ${heroId}:${ref.connectionId}`);
      batch5JoinCount++;
    }
  }
  check(batch5JoinCount === 41 && batch5Evidence.records.length === 41,
    'batch 5 must preserve all 41 exact ordinary Job connection joins');
  const hero11Evidence = await readJson(hero11EvidencePath);
  const hero7Evidence = await readJson(hero7EvidencePath);
  const hero26Evidence = await readJson(hero26EvidencePath);
  const hero60Evidence = await readJson(hero60EvidencePath);
  const hero4Evidence = await readJson(hero4EvidencePath);
  check(hero11Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && hero11Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && hero11Evidence.sourceFiles?.['ConfigDataHeroInfo.json']?.gitBlob === '728daab3370f0c7779449663ea02e638677944d4'
    && hero11Evidence.sourceFiles?.['ConfigDataJobConnectionInfo.json']?.gitBlob === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
    && hero11Evidence.sourceFiles?.['ConfigDataJobInfo.json']?.gitBlob === '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133'
    && JSON.stringify(hero11Evidence.selection?.heroIds) === '[11]'
    && JSON.stringify(hero11Evidence.selection?.connectionIds) === '[110,111,112,113,114,115]'
    && JSON.stringify(hero11Evidence.selection?.jobIds) === '[601,102,602,404,604,406]'
    && hero11Evidence.claimClasses?.heroFieldToConnectionId === 'B'
    && hero11Evidence.claimClasses?.connectionJobIdToJobInfoId === 'B'
    && hero11Evidence.claimClasses?.selectedRecordsExist === 'A'
    && hero11Evidence.claimClasses?.jobInfoNameValue === 'A'
    && hero11Evidence.directInspection?.rawRecordDirectlyInspected === true
    && hero11Evidence.directInspection?.inspectionCommit === hero11Evidence.source.commit
    && hero11Evidence.canonical === false && hero11Evidence.generated === false
    && hero11Evidence.productionRuntimeDependency === false, 'Hero 11 evidence pin/scope/class boundary drift');
  const hero11Source = hero11Evidence.inspectedSourceRows.heroInfo.find((row) => row.ID === 11);
  const hero11Connections = new Map(hero11Evidence.inspectedSourceRows.jobConnectionInfo.map((row) => [row.ID, row]));
  const hero11Jobs = new Map(hero11Evidence.inspectedSourceRows.jobInfo.map((row) => [row.ID, row]));
  check(hero11Source?.Name === '娜姆' && hero11Source?.Name_Eng === 'Nurm' && hero11Source?.Useable === true
    && hero11Source?.JobConnection_ID === 110 && JSON.stringify(hero11Source?.UseableJobConnections_ID) === '[111,112,113,114,115]',
  'Hero 11 exact HeroInfo source record drift');
  for (const row of hero11Evidence.records) {
    const sourceFieldIds = row.sourceField === 'JobConnection_ID' ? [hero11Source.JobConnection_ID] : hero11Source.UseableJobConnections_ID;
    const connection = hero11Connections.get(row.connectionId);
    check(row.heroId === 11 && sourceFieldIds.includes(row.connectionId) && connection?.Job_ID === row.jobId
      && hero11Jobs.has(row.jobId)
      && row.sourceHeroInfoLocator === `data/configdata/ConfigDataHeroInfo.json#[ID=11].${row.sourceField}`
      && row.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${row.connectionId}]`
      && row.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${row.jobId}]`, `Hero 11 explicit source join mismatch ${row.connectionId}`);
  }
  check(hero11Evidence.records.length === 6 && hero11Connections.size === 6 && hero11Jobs.size === 6, 'Hero 11 source packet cardinality drift');
  check(hero7Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && hero7Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && hero7Evidence.sourceFiles?.['ConfigDataHeroInfo.json']?.gitBlob === '728daab3370f0c7779449663ea02e638677944d4'
    && hero7Evidence.sourceFiles?.['ConfigDataJobConnectionInfo.json']?.gitBlob === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
    && hero7Evidence.sourceFiles?.['ConfigDataJobInfo.json']?.gitBlob === '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133'
    && JSON.stringify(hero7Evidence.selection?.heroIds) === '[7]'
    && JSON.stringify(hero7Evidence.selection?.connectionIds) === '[70,71,72,73,74,75]'
    && JSON.stringify(hero7Evidence.selection?.jobIds) === '[201,202,203,102,205,208]'
    && hero7Evidence.claimClasses?.heroFieldToConnectionId === 'B'
    && hero7Evidence.claimClasses?.connectionJobIdToJobInfoId === 'B'
    && hero7Evidence.claimClasses?.selectedRecordsExist === 'A'
    && hero7Evidence.claimClasses?.jobInfoNameValue === 'A'
    && hero7Evidence.directInspection?.rawRecordDirectlyInspected === true
    && hero7Evidence.directInspection?.inspectionCommit === hero7Evidence.source.commit
    && hero7Evidence.canonical === false && hero7Evidence.generated === false
    && hero7Evidence.productionRuntimeDependency === false, 'Hero 7 evidence pin/scope/class boundary drift');
  const hero7Source = hero7Evidence.inspectedSourceRows.heroInfo.find((row) => row.ID === 7);
  const hero7Connections = new Map(hero7Evidence.inspectedSourceRows.jobConnectionInfo.map((row) => [row.ID, row]));
  const hero7Jobs = new Map(hero7Evidence.inspectedSourceRows.jobInfo.map((row) => [row.ID, row]));
  check(hero7Source?.Name === '巴恩哈特' && hero7Source?.Name_Eng === 'Bernhardt' && hero7Source?.Useable === true
    && hero7Source?.JobConnection_ID === 70 && JSON.stringify(hero7Source?.UseableJobConnections_ID) === '[71,72,73,74,75]',
  'Hero 7 exact HeroInfo source record drift');
  for (const row of hero7Evidence.records) {
    const sourceFieldIds = row.sourceField === 'JobConnection_ID' ? [hero7Source.JobConnection_ID] : hero7Source.UseableJobConnections_ID;
    const connection = hero7Connections.get(row.connectionId);
    check(row.heroId === 7 && sourceFieldIds.includes(row.connectionId) && connection?.Job_ID === row.jobId
      && hero7Jobs.has(row.jobId)
      && row.sourceHeroInfoLocator === `data/configdata/ConfigDataHeroInfo.json#[ID=7].${row.sourceField}`
      && row.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${row.connectionId}]`
      && row.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${row.jobId}]`, `Hero 7 explicit source join mismatch ${row.connectionId}`);
  }
  check(hero7Evidence.records.length === 6 && hero7Connections.size === 6 && hero7Jobs.size === 6, 'Hero 7 source packet cardinality drift');
  check(hero26Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && hero26Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && hero26Evidence.sourceFiles?.['ConfigDataHeroInfo.json']?.gitBlob === '728daab3370f0c7779449663ea02e638677944d4'
    && hero26Evidence.sourceFiles?.['ConfigDataJobConnectionInfo.json']?.gitBlob === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
    && hero26Evidence.sourceFiles?.['ConfigDataJobInfo.json']?.gitBlob === '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133'
    && JSON.stringify(hero26Evidence.selection?.heroIds) === '[26]'
    && JSON.stringify(hero26Evidence.selection?.connectionIds) === '[260,261,262,263,264,265]'
    && JSON.stringify(hero26Evidence.selection?.jobIds) === '[402,603,404,351,605,406]'
    && hero26Evidence.claimClasses?.heroFieldToConnectionId === 'B'
    && hero26Evidence.claimClasses?.connectionJobIdToJobInfoId === 'B'
    && hero26Evidence.claimClasses?.selectedRecordsExist === 'A'
    && hero26Evidence.claimClasses?.jobInfoNameValue === 'A'
    && hero26Evidence.directInspection?.rawRecordDirectlyInspected === true
    && hero26Evidence.directInspection?.inspectionCommit === hero26Evidence.source.commit
    && hero26Evidence.canonical === false && hero26Evidence.generated === false
    && hero26Evidence.productionRuntimeDependency === false, 'Hero 26 evidence pin/scope/class boundary drift');
  const hero26Source = hero26Evidence.inspectedSourceRows.heroInfo.find((row) => row.ID === 26);
  const hero26Connections = new Map(hero26Evidence.inspectedSourceRows.jobConnectionInfo.map((row) => [row.ID, row]));
  const hero26Jobs = new Map(hero26Evidence.inspectedSourceRows.jobInfo.map((row) => [row.ID, row]));
  check(hero26Source?.Name === '露娜' && hero26Source?.Name_Eng === 'Luna' && hero26Source?.Useable === true
    && hero26Source?.JobConnection_ID === 260 && isDeepStrictEqual(hero26Source?.UseableJobConnections_ID, [261,262,263,264,265]),
  'Hero 26 exact HeroInfo source refs drift');
  const hero26Refs = new Set();
  for (const [field, ids] of [['JobConnection_ID',[hero26Source.JobConnection_ID]],['UseableJobConnections_ID',hero26Source.UseableJobConnections_ID]]) {
    for (const connectionId of ids) {
      const connection = hero26Connections.get(connectionId);
      const job = connection && hero26Jobs.get(connection.Job_ID);
      const evidence = hero26Evidence.records.find((row) => row.heroId === 26 && row.connectionId === connectionId);
      check(connection && job && evidence?.sourceField === field && evidence.jobId === connection.Job_ID
        && evidence.sourceHeroInfoLocator === `data/configdata/ConfigDataHeroInfo.json#[ID=26].${field}`
        && evidence.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${connectionId}]`
        && evidence.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${connection.Job_ID}]`, `Hero 26 explicit Job join evidence mismatch at ${connectionId}`);
      hero26Refs.add(`${connectionId}:${connection.Job_ID}`);
    }
  }
  check(hero26Refs.size === 6 && hero26Refs.size === hero26Evidence.records.length, 'Hero 26 evidence must contain exactly six explicit connection joins');
  check(hero60Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && hero60Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && hero60Evidence.sourceFiles?.['ConfigDataHeroInfo.json']?.gitBlob === '728daab3370f0c7779449663ea02e638677944d4'
    && hero60Evidence.sourceFiles?.['ConfigDataJobConnectionInfo.json']?.gitBlob === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
    && hero60Evidence.sourceFiles?.['ConfigDataJobInfo.json']?.gitBlob === '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133'
    && JSON.stringify(hero60Evidence.selection?.heroIds) === '[60]'
    && JSON.stringify(hero60Evidence.selection?.connectionIds) === '[600,601,602,603,604,605]'
    && JSON.stringify(hero60Evidence.selection?.jobIds) === '[601,213,602,1103,214,604]'
    && hero60Evidence.claimClasses?.heroFieldToConnectionId === 'B'
    && hero60Evidence.claimClasses?.connectionJobIdToJobInfoId === 'B'
    && hero60Evidence.claimClasses?.selectedRecordsExist === 'A'
    && hero60Evidence.claimClasses?.jobInfoNameValue === 'A'
    && hero60Evidence.directInspection?.rawRecordDirectlyInspected === true
    && hero60Evidence.directInspection?.inspectionCommit === hero60Evidence.source.commit
    && hero60Evidence.canonical === false && hero60Evidence.generated === false
    && hero60Evidence.productionRuntimeDependency === false, 'Hero 60 evidence pin/scope/class boundary drift');
  const hero60Source = hero60Evidence.inspectedSourceRows.heroInfo.find((row) => row.ID === 60);
  const hero60Connections = new Map(hero60Evidence.inspectedSourceRows.jobConnectionInfo.map((row) => [row.ID, row]));
  const hero60Jobs = new Map(hero60Evidence.inspectedSourceRows.jobInfo.map((row) => [row.ID, row]));
  check(hero60Source?.Name === '西格玛' && hero60Source?.Name_Eng === 'Sigma' && hero60Source?.Useable === true
    && hero60Source?.JobConnection_ID === 600 && isDeepStrictEqual(hero60Source?.UseableJobConnections_ID, [601,602,603,604,605]),
  'Hero 60 exact HeroInfo source refs drift');
  const hero60Refs = new Set();
  for (const [field, ids] of [['JobConnection_ID',[hero60Source.JobConnection_ID]],['UseableJobConnections_ID',hero60Source.UseableJobConnections_ID]]) {
    for (const connectionId of ids) {
      const connection = hero60Connections.get(connectionId);
      const job = connection && hero60Jobs.get(connection.Job_ID);
      const evidence = hero60Evidence.records.find((row) => row.heroId === 60 && row.connectionId === connectionId);
      check(connection && job && evidence?.sourceField === field && evidence.jobId === connection.Job_ID
        && evidence.sourceHeroInfoLocator === `data/configdata/ConfigDataHeroInfo.json#[ID=60].${field}`
        && evidence.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${connectionId}]`
        && evidence.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${connection.Job_ID}]`, `Hero 60 explicit Job join evidence mismatch at ${connectionId}`);
      hero60Refs.add(`${connectionId}:${connection.Job_ID}`);
    }
  }
  check(hero60Refs.size === 6 && hero60Refs.size === hero60Evidence.records.length
    && hero60Jobs.get(213)?.Name === '剑斗士' && hero60Jobs.get(214)?.Name === '剑斗统帅', 'Hero 60 evidence must contain six exact joins and pinned Job names');
  check(hero4Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && hero4Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && hero4Evidence.sourceFiles?.['ConfigDataHeroInfo.json']?.gitBlob === '728daab3370f0c7779449663ea02e638677944d4'
    && hero4Evidence.sourceFiles?.['ConfigDataJobConnectionInfo.json']?.gitBlob === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
    && hero4Evidence.sourceFiles?.['ConfigDataJobInfo.json']?.gitBlob === '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133'
    && JSON.stringify(hero4Evidence.selection?.heroIds) === '[4]'
    && JSON.stringify(hero4Evidence.selection?.connectionIds) === '[40,41,42,43,44,45,46]'
    && JSON.stringify(hero4Evidence.selection?.jobIds) === '[899,802,803,805,806,810,808]'
    && hero4Evidence.claimClasses?.heroFieldToConnectionId === 'B'
    && hero4Evidence.claimClasses?.connectionJobIdToJobInfoId === 'B'
    && hero4Evidence.claimClasses?.selectedRecordsExist === 'A'
    && hero4Evidence.claimClasses?.jobInfoNameValue === 'A'
    && hero4Evidence.directInspection?.rawRecordDirectlyInspected === true
    && hero4Evidence.directInspection?.inspectionCommit === hero4Evidence.source.commit
    && hero4Evidence.canonical === false && hero4Evidence.generated === false
    && hero4Evidence.productionRuntimeDependency === false, 'Hero 4 source evidence pin/scope/class boundary drift');
  const hero4Source = hero4Evidence.inspectedSourceRows.heroInfo.find((row) => row.ID === 4);
  const hero4Connections = new Map(hero4Evidence.inspectedSourceRows.jobConnectionInfo.map((row) => [row.ID, row]));
  const hero4Jobs = new Map(hero4Evidence.inspectedSourceRows.jobInfo.map((row) => [row.ID, row]));
  check(hero4Source?.Name === '艾梅达' && hero4Source?.Name_Eng === 'Aimeeda' && hero4Source?.Useable === true
    && hero4Source?.JobConnection_ID === 40 && isDeepStrictEqual(hero4Source?.UseableJobConnections_ID, [41,42,43,44,45,46]),
  'Hero 4 exact HeroInfo source refs drift');
  const hero4Refs = new Set();
  for (const [field, ids] of [['JobConnection_ID',[hero4Source.JobConnection_ID]],['UseableJobConnections_ID',hero4Source.UseableJobConnections_ID]]) {
    for (const connectionId of ids) {
      const connection = hero4Connections.get(connectionId);
      const job = connection && hero4Jobs.get(connection.Job_ID);
      const evidence = hero4Evidence.records.find((row) => row.heroId === 4 && row.connectionId === connectionId);
      check(connection && job && evidence?.sourceField === field && evidence.jobId === connection.Job_ID
        && evidence.sourceHeroInfoLocator === `data/configdata/ConfigDataHeroInfo.json#[ID=4].${field}`
        && evidence.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${connectionId}]`
        && evidence.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${connection.Job_ID}]`, `Hero 4 explicit Job join evidence mismatch at ${connectionId}`);
      hero4Refs.add(`${connectionId}:${connection.Job_ID}`);
    }
  }
  check(hero4Refs.size === 7 && hero4Refs.size === hero4Evidence.records.length
    && isDeepStrictEqual(hero4Evidence.inspectedSourceRows.jobInfo.map((row) => row.ID), [899,802,803,805,806,810,808]),
  'Hero 4 evidence must contain exactly seven explicit joins and pinned Job IDs');
  check(batch3Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && batch3Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && JSON.stringify(batch3Evidence.selection?.heroIds) === '[27,67]'
    && batch3Evidence.claimClasses?.heroFieldToConnectionId === 'B'
    && batch3Evidence.claimClasses?.connectionJobIdToJobInfoId === 'B'
    && batch3Evidence.claimClasses?.selectedRecordsExist === 'A'
    && batch3Evidence.claimClasses?.jobInfoNameValue === 'A'
    && batch3Evidence.directInspection?.rawRecordDirectlyInspected === true
    && batch3Evidence.directInspection?.inspectionCommit === batch3Evidence.source.commit
    && batch3Evidence.canonical === false && batch3Evidence.generated === false
    && batch3Evidence.productionRuntimeDependency === false, 'batch 3 evidence pin/scope/class boundary drift');
  const batch3Heroes = new Map(batch3Evidence.inspectedSourceRows.heroInfo.map((row) => [row.ID, row]));
  const batch3Connections = new Map(batch3Evidence.inspectedSourceRows.jobConnectionInfo.map((row) => [row.ID, row]));
  const batch3Jobs = new Map(batch3Evidence.inspectedSourceRows.jobInfo.map((row) => [row.ID, row]));
  const batch3Refs = new Set();
  for (const heroId of [27,67]) {
    const hero = batch3Heroes.get(heroId);
    check(hero && Array.isArray(hero.UseableJobConnections_ID) && Number.isSafeInteger(hero.JobConnection_ID), 'batch 3 HeroInfo refs missing for ' + heroId);
    for (const [field, ids] of [['JobConnection_ID',[hero.JobConnection_ID]],['UseableJobConnections_ID',hero.UseableJobConnections_ID]]) for (const connectionId of ids) {
      const connection = batch3Connections.get(connectionId); const job = connection && batch3Jobs.get(connection.Job_ID);
      const ev = batch3Evidence.records.find((row) => row.heroId === heroId && row.connectionId === connectionId);
      check(connection && job && ev?.sourceField === field && ev.jobId === connection.Job_ID
        && ev.sourceHeroInfoLocator === `data/configdata/ConfigDataHeroInfo.json#[ID=${heroId}].${field}`
        && ev.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${connectionId}]`
        && ev.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${connection.Job_ID}]`, `batch 3 explicit join evidence mismatch ${heroId}:${connectionId}`);
      batch3Refs.add(`${heroId}:${connectionId}`);
    }
  }
  check(batch3Refs.size === 12 && batch3Refs.size === batch3Evidence.records.length, 'batch 3 evidence must contain twelve exact explicit connection joins');
  check(batch4Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && batch4Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && batch4Evidence.sourceFiles?.['ConfigDataHeroInfo.json']?.gitBlob === '728daab3370f0c7779449663ea02e638677944d4'
    && batch4Evidence.sourceFiles?.['ConfigDataJobConnectionInfo.json']?.gitBlob === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
    && batch4Evidence.sourceFiles?.['ConfigDataJobInfo.json']?.gitBlob === '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133'
    && JSON.stringify(batch4Evidence.selection?.heroIds) === '[14]'
    && JSON.stringify(batch4Evidence.selection?.connectionIds) === '[140,141,142,143,144,145]'
    && JSON.stringify(batch4Evidence.selection?.jobIds) === '[401,404,403,1103,405,1105]'
    && batch4Evidence.claimClasses?.heroFieldToConnectionId === 'B'
    && batch4Evidence.claimClasses?.connectionJobIdToJobInfoId === 'B'
    && batch4Evidence.claimClasses?.selectedRecordsExist === 'A'
    && batch4Evidence.claimClasses?.jobInfoNameValue === 'A'
    && batch4Evidence.directInspection?.rawRecordDirectlyInspected === true
    && batch4Evidence.directInspection?.inspectionCommit === batch4Evidence.source.commit
    && batch4Evidence.canonical === false && batch4Evidence.generated === false
    && batch4Evidence.productionRuntimeDependency === false, 'Hero 14 source packet pin/scope/class drift');
  const batch4Hero = batch4Evidence.inspectedSourceRows.heroInfo.find((row) => row.ID === 14);
  const batch4Connections = new Map(batch4Evidence.inspectedSourceRows.jobConnectionInfo.map((row) => [row.ID, row]));
  const batch4Jobs = new Map(batch4Evidence.inspectedSourceRows.jobInfo.map((row) => [row.ID, row]));
  check(batch4Hero?.Name === '雪莉' && batch4Hero?.Name_Eng === 'Sherry' && batch4Hero?.Useable === true
    && batch4Hero?.JobConnection_ID === 140 && isDeepStrictEqual(batch4Hero?.UseableJobConnections_ID, [141,142,143,144,145]),
  'Hero 14 exact HeroInfo source refs drift');
  const batch4Refs = new Set();
  for (const [field, ids] of [['JobConnection_ID',[batch4Hero.JobConnection_ID]],['UseableJobConnections_ID',batch4Hero.UseableJobConnections_ID]]) {
    for (const connectionId of ids) {
      const connection = batch4Connections.get(connectionId); const job = connection && batch4Jobs.get(connection.Job_ID);
      const ev = batch4Evidence.records.find((row) => row.heroId === 14 && row.connectionId === connectionId);
      check(connection && job && ev?.sourceField === field && ev.jobId === connection.Job_ID
        && ev.sourceHeroInfoLocator === 'data/configdata/ConfigDataHeroInfo.json#[ID=14].' + field
        && ev.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${connectionId}]`
        && ev.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${connection.Job_ID}]`, `Hero 14 explicit Job join evidence mismatch at ${connectionId}`);
      batch4Refs.add(`${connectionId}:${connection.Job_ID}`);
    }
  }
  check(batch4Refs.size === 6 && batch4Refs.size === batch4Evidence.records.length, 'Hero 14 evidence must contain exactly six explicit connection joins');
  check(batch2Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && batch2Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && JSON.stringify(batch2Evidence.selection?.heroIds) === '[12,55]'
    && batch2Evidence.claimClasses?.heroFieldToConnectionId === 'B'
    && batch2Evidence.claimClasses?.connectionJobIdToJobInfoId === 'B'
    && batch2Evidence.claimClasses?.selectedRecordsExist === 'A'
    && batch2Evidence.canonical === false && batch2Evidence.generated === false
    && batch2Evidence.productionRuntimeDependency === false, 'batch 2 evidence source/scope/class boundary drift');
  const batch2Heroes = new Map(batch2Evidence.inspectedSourceRows.heroInfo.map((row) => [row.ID, row]));
  const batch2Connections = new Map(batch2Evidence.inspectedSourceRows.jobConnectionInfo.map((row) => [row.ID, row]));
  const batch2Jobs = new Map(batch2Evidence.inspectedSourceRows.jobInfo.map((row) => [row.ID, row]));
  const batch2Refs = new Set();
  for (const heroId of [12,55]) {
    const hero = batch2Heroes.get(heroId);
    check(hero && Array.isArray(hero.UseableJobConnections_ID) && Number.isSafeInteger(hero.JobConnection_ID), 'batch 2 HeroInfo refs missing for ' + heroId);
    for (const [field, ids] of [['JobConnection_ID',[hero.JobConnection_ID]],['UseableJobConnections_ID',hero.UseableJobConnections_ID]]) {
      for (const connectionId of ids) {
        const connection = batch2Connections.get(connectionId);
        const job = connection && batch2Jobs.get(connection.Job_ID);
        const evidence = batch2Evidence.records.find((row) => row.heroId === heroId && row.connectionId === connectionId);
        check(connection && job && evidence?.sourceField === field && evidence.jobId === connection.Job_ID
          && evidence.sourceHeroInfoLocator === `data/configdata/ConfigDataHeroInfo.json#[ID=${heroId}].${field}`
          && evidence.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${connectionId}]`
          && evidence.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${connection.Job_ID}]`, `batch 2 explicit join evidence mismatch for ${heroId}:${connectionId}`);
        batch2Refs.add(`${heroId}:${connectionId}`);
      }
    }
  }
  check(batch2Refs.size === batch2Evidence.records.length, 'batch 2 relation packet contains missing or extra rows');
  check(hero13Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && hero13Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && hero13Evidence.sourceFiles?.['ConfigDataHeroInfo.json']?.gitBlob === '728daab3370f0c7779449663ea02e638677944d4'
    && hero13Evidence.sourceFiles?.['ConfigDataJobConnectionInfo.json']?.gitBlob === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
    && hero13Evidence.sourceFiles?.['ConfigDataJobInfo.json']?.gitBlob === '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133'
    && JSON.stringify(hero13Evidence.selection?.heroIds) === '[13]'
    && JSON.stringify(hero13Evidence.selection?.connectionIds) === '[130,131,132,133,134,135]'
    && JSON.stringify(hero13Evidence.selection?.jobIds) === '[701,805,702,803,704,810]'
    && hero13Evidence.claimClasses?.heroFieldToConnectionId === 'B'
    && hero13Evidence.claimClasses?.connectionJobIdToJobInfoId === 'B'
    && hero13Evidence.claimClasses?.selectedRecordsExist === 'A'
    && hero13Evidence.claimClasses?.jobInfoNameValue === 'A'
    && hero13Evidence.directInspection?.rawRecordDirectlyInspected === true
    && hero13Evidence.directInspection?.inspectionCommit === hero13Evidence.source.commit
    && hero13Evidence.canonical === false && hero13Evidence.generated === false
    && hero13Evidence.productionRuntimeDependency === false, 'Hero 13 source packet pin/scope/class drift');
  const hero13Source = hero13Evidence.inspectedSourceRows.heroInfo.find((row) => row.ID === 13);
  const hero13Connections = new Map(hero13Evidence.inspectedSourceRows.jobConnectionInfo.map((row) => [row.ID, row]));
  const hero13Jobs = new Map(hero13Evidence.inspectedSourceRows.jobInfo.map((row) => [row.ID, row]));
  check(hero13Source?.JobConnection_ID === 130 && JSON.stringify(hero13Source.UseableJobConnections_ID) === '[131,132,133,134,135]', 'Hero 13 explicit HeroInfo source references drift');
  for (const row of hero13Evidence.records) {
    const connection = hero13Connections.get(row.connectionId);
    check(row.heroId === 13 && connection?.Job_ID === row.jobId && hero13Jobs.has(row.jobId)
      && row.sourceHeroInfoLocator === `data/configdata/ConfigDataHeroInfo.json#[ID=13].${row.sourceField}`
      && row.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${row.connectionId}]`
      && row.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${row.jobId}]`, `Hero 13 exact source join locator drift at ${row.connectionId}`);
  }
  check(hero13Evidence.records.length === 6, 'Hero 13 source packet must contain six explicit connections');
  const presentationJobs = await readJson('evidence/source/configdata/ConfigDataJobInfo.records-presentation-1-3-10-25.v1.json');

  exactKeys(identities, ['schemaVersion', 'scope', 'records'], 'Hero identity canonical');
  check(identities.schemaVersion === 1 && identities.scope === 'Playable Hero identities from ConfigDataHeroInfo records where Useable == true.', 'Hero identity schema or scope drift');
  exactKeys(identityEvidence, ['schemaVersion', 'records'], 'Playable Hero identity evidence');
  check(identityEvidence.schemaVersion === 1 && Array.isArray(identityEvidence.records), 'playable Hero identity evidence schema drift');
  exactKeys(identityManifest, ['schemaVersion', 'sourceRepository', 'sourceCommit', 'sourcePath', 'sourceBlobSha1', 'sourceSha256', 'sourceByteLength', 'sourcePopulationRowCount', 'projectionPath', 'projectionRowCount', 'locatorFormat', 'predicate', 'identityField', 'canonicalTargetPath', 'canonicalTargetField', 'comparison', 'expectedPlayableHeroCount', 'sourcePackContract', 'identityAuthority'], 'Playable Hero identity source manifest');
  check(identityManifest.schemaVersion === 1 && identityManifest.sourceRepository === 'LuceatLuxVestra42/langrisser-future-guide' && identityManifest.sourceCommit === '6475e63ee23d18adf733756c26a14fa9e3ed662c' && identityManifest.sourcePath === 'data/configdata/ConfigDataHeroInfo.json' && identityManifest.sourceBlobSha1 === '728daab3370f0c7779449663ea02e638677944d4' && identityManifest.sourceSha256 === '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b' && identityManifest.sourceByteLength === 16894185 && identityManifest.sourcePopulationRowCount === 28789 && identityManifest.projectionPath === identityEvidencePath && identityManifest.projectionRowCount === 28789 && identityManifest.projectionRowCount === identityEvidence.records.length && identityManifest.sourcePopulationRowCount === identityEvidence.records.length && identityManifest.locatorFormat === identityEvidencePath + '#ID={ID}' && identityManifest.predicate === 'Useable == true' && identityManifest.identityField === 'ID' && identityManifest.canonicalTargetPath === identityPath && identityManifest.canonicalTargetField === 'heroId' && identityManifest.comparison === 'Exact numeric ID equality' && identityManifest.expectedPlayableHeroCount === 267
    && identityManifest.sourcePackContract?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && identityManifest.sourcePackContract?.commit === '57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff'
    && identityManifest.sourcePackContract?.path === 'data/contracts/configdata-source-pack-contract.v1.json'
    && identityManifest.sourcePackContract?.blobSha1 === '0a7c58140f7c5f44a7aedbedbc950ef0f1bb4a0d'
    && identityManifest.sourcePackContract?.sourceCommit === identityManifest.sourceCommit
    && identityManifest.sourcePackContract?.archiveSha256 === '65855321776cba9523669a2d486c2edbd2908006cf854572b7a87b0b63405c84'
    && identityManifest.identityAuthority?.contractPath === 'data/contracts/hero-identity-contract.v1.json'
    && identityManifest.identityAuthority?.contractBlobSha1 === '7bd0450ba517953ae5c623244e9cb5e2aeb44c4a'
    && identityManifest.identityAuthority?.masterPath === 'data/hero-name-master.v1.json'
    && identityManifest.identityAuthority?.masterBlobSha1 === '12eaf4f84a3e91477c80fbccd78c949b79c3829f'
    && identityManifest.identityAuthority?.masterRecordCount === 267
    && identityManifest.identityAuthority?.stage3ValidationPath === 'data/validation/hero-stage3-automation-result.json'
    && identityManifest.identityAuthority?.stage3ValidationBlobSha1 === '93553c229705a9014cb6497fdb64f4312e4b6170'
    && identityManifest.identityAuthority?.stage3Status === 'PASS', 'playable Hero identity manifest/source pin drift');
  const sourceRowsById = new Map();
  for (const row of identityEvidence.records) {
    check(row && typeof row === 'object' && !Array.isArray(row), 'malformed playable identity source row');
    check(Object.keys(row).every((key) => key === 'ID' || key === 'Useable') && Object.hasOwn(row, 'ID'), 'playable identity source row has unsupported/missing fields');
    check(Number.isSafeInteger(row.ID) && row.ID > 0, 'malformed source Hero ID ' + row.ID);
    check(!Object.hasOwn(row, 'Useable') || typeof row.Useable === 'boolean', 'malformed Useable value for source Hero ID ' + row.ID);
    check(!sourceRowsById.has(row.ID), 'duplicate source Hero ID ' + row.ID);
    sourceRowsById.set(row.ID, row);
  }
  const expectedIdentityLocators = new Map();
  for (const [heroId, row] of sourceRowsById) if (row.Useable === true) expectedIdentityLocators.set(heroId, identityEvidencePath + '#ID=' + heroId);
  check(expectedIdentityLocators.size === identityManifest.expectedPlayableHeroCount, 'playable Hero source count differs from the validated manifest population');
  exactKeys(relations, ['schemaVersion', 'scope', 'records'], 'Hero→Job relation canonical');
  check(relations.schemaVersion === 1 && relations.scope === 'Current evidence-backed Hero-to-Job relation union; not a claim of complete game relation population.', 'Hero→Job schema or scope drift');

  exactKeys(expansionEvidence, ['version', 'purpose', 'sourceScope', 'source', 'sourceFiles', 'selection', 'preservedSubsets', 'claims', 'records', 'limitations', 'canonical', 'generated', 'productionRuntimeDependency'], 'Hero→Job expansion evidence');
  check(expansionEvidence.version === 1 && expansionEvidence.sourceScope === 'CN ConfigData snapshot 2026-09-02' && expansionEvidence.canonical === false && expansionEvidence.generated === false && expansionEvidence.productionRuntimeDependency === false, 'Hero→Job expansion evidence metadata drift');
  check(expansionEvidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide' && expansionEvidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c', 'Hero→Job expansion source pin drift');
  check(expansionEvidence.sourceFiles?.['ConfigDataHeroInfo.json']?.gitBlob === '728daab3370f0c7779449663ea02e638677944d4'
    && expansionEvidence.sourceFiles?.['ConfigDataJobConnectionInfo.json']?.gitBlob === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
    && expansionEvidence.sourceFiles?.['ConfigDataJobInfo.json']?.gitBlob === '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133', 'Hero→Job expansion source blob pin drift');
  check(JSON.stringify(expansionEvidence.selection?.heroIds) === '[28,32,52,53]', 'Hero→Job expansion target Hero scope drift');
  check(expansionEvidence.claims?.heroFieldToConnectionId?.class === 'B' && expansionEvidence.claims?.connectionJobIdToJobInfoId?.class === 'B' && expansionEvidence.claims?.selectedRecordsExist?.class === 'A', 'Hero→Job expansion evidence classes drift');

  const targetExpansionHeroIds = [28, 32, 52, 53];
  const expansionHeroById = new Map();
  for (const row of expansionHeroes) {
    check(row && typeof row === 'object' && !Array.isArray(row) && Number.isSafeInteger(row.ID), 'malformed expansion HeroInfo row');
    check(!expansionHeroById.has(row.ID), 'duplicate expansion HeroInfo ID ' + row.ID);
    expansionHeroById.set(row.ID, row);
  }
  check(JSON.stringify([...expansionHeroById.keys()].sort((a, b) => a - b)) === JSON.stringify(targetExpansionHeroIds), 'expansion HeroInfo ID set differs from target scope');
  const expectedExpansionRows = [];
  for (const heroId of targetExpansionHeroIds) {
    const row = expansionHeroById.get(heroId);
    check(Number.isSafeInteger(row.JobConnection_ID) && Array.isArray(row.UseableJobConnections_ID) && row.UseableJobConnections_ID.every(Number.isSafeInteger), 'malformed explicit connection refs for expansion Hero ' + heroId);
    expectedExpansionRows.push({ heroId, sourceField: 'JobConnection_ID', connectionId: row.JobConnection_ID });
    for (const connectionId of row.UseableJobConnections_ID) expectedExpansionRows.push({ heroId, sourceField: 'UseableJobConnections_ID', connectionId });
  }
  const expectedConnectionIds = new Set(expectedExpansionRows.map((row) => row.connectionId));
  const expansionConnectionById = new Map();
  for (const row of expansionConnections) {
    check(row && typeof row === 'object' && !Array.isArray(row) && Number.isSafeInteger(row.ID) && Number.isSafeInteger(row.Job_ID), 'malformed expansion JobConnectionInfo row');
    check(!expansionConnectionById.has(row.ID), 'duplicate expansion JobConnectionInfo ID ' + row.ID);
    expansionConnectionById.set(row.ID, row);
  }
  const sortedSet = (values) => [...new Set(values)].sort((a, b) => a - b);
  check(JSON.stringify(sortedSet(expansionConnectionById.keys())) === JSON.stringify(sortedSet(expectedConnectionIds)), 'expansion connection ID set differs from HeroInfo refs');
  const expectedJobIds = new Set([...expansionConnectionById.values()].map((row) => row.Job_ID));
  const expansionJobById = new Map();
  for (const row of expansionJobs) {
    check(row && typeof row === 'object' && !Array.isArray(row) && Number.isSafeInteger(row.ID), 'malformed expansion JobInfo row');
    check(!expansionJobById.has(row.ID), 'duplicate expansion JobInfo ID ' + row.ID);
    expansionJobById.set(row.ID, row);
  }
  check(JSON.stringify(sortedSet(expansionJobById.keys())) === JSON.stringify(sortedSet(expectedJobIds)), 'expansion JobInfo ID set differs from JobConnectionInfo targets');

  const expansionEvidenceByRef = new Map();
  for (const row of expansionEvidence.records) {
    exactKeys(row, ['heroId', 'sourceHeroInfoLocator', 'sourceField', 'connectionId', 'jobConnectionInfoLocator', 'jobId', 'jobInfoLocator'], `Hero→Job expansion evidence ${row.heroId}:${row.connectionId}`);
    const key = `${row.heroId}:${row.connectionId}`;
    check(!expansionEvidenceByRef.has(key), 'duplicate expansion evidence connection ' + key);
    const hero = expansionHeroById.get(row.heroId);
    check(hero, 'expansion evidence Hero absent from preserved HeroInfo: ' + row.heroId);
    const expectedField = hero.JobConnection_ID === row.connectionId ? 'JobConnection_ID' : hero.UseableJobConnections_ID.includes(row.connectionId) ? 'UseableJobConnections_ID' : null;
    check(expectedField === row.sourceField, 'expansion source field mismatch for ' + key);
    const connection = expansionConnectionById.get(row.connectionId);
    check(connection && connection.Job_ID === row.jobId, 'expansion JobConnectionInfo target mismatch for ' + key);
    check(expansionJobById.has(row.jobId), 'expansion JobInfo endpoint missing for ' + key);
    check(row.sourceHeroInfoLocator === expansionHeroPath + '#ID=' + row.heroId
      && row.jobConnectionInfoLocator === expansionConnectionPath + '#ID=' + row.connectionId
      && row.jobInfoLocator === expansionJobPath + '#ID=' + row.jobId, 'expansion source locator mismatch for ' + key);
    expansionEvidenceByRef.set(key, row);
  }
  check(expansionEvidence.records.length === expectedExpansionRows.length && expansionEvidenceByRef.size === expectedExpansionRows.length, 'Hero→Job expansion evidence row count differs from explicit HeroInfo refs');
  for (const row of expectedExpansionRows) {
    const key = `${row.heroId}:${row.connectionId}`;
    const evidenceRow = expansionEvidenceByRef.get(key);
    check(evidenceRow && evidenceRow.sourceField === row.sourceField && evidenceRow.jobId === expansionConnectionById.get(row.connectionId).Job_ID, 'explicit expansion relation missing for ' + key);
  }

  const identityById = new Map();
  for (const row of identities.records) {
    exactKeys(row, ['heroId', 'provenance'], `Hero identity ${row.heroId}`);
    check(Number.isSafeInteger(row.heroId) && row.heroId > 0 && !identityById.has(row.heroId), `malformed or duplicate Hero ID ${row.heroId}`);
    check(typeof row.provenance === 'string' && row.provenance.length > 0, `Hero ${row.heroId} has no identity evidence locator`);
    check(expectedIdentityLocators.get(row.heroId) === row.provenance, `Hero ${row.heroId} identity evidence locator/value mismatch`);
    identityById.set(row.heroId, row);
  }
  check(identityById.size === expectedIdentityLocators.size, 'Hero identity count differs from the playable source identity scope');
  for (const [heroId, locator] of expectedIdentityLocators) {
    check(identityById.get(heroId)?.provenance === locator, `Hero ${heroId} identity evidence is missing`);
  }

  const expectedRelations = new Map();
  const addExpectedRelation = (heroId, jobId, provenance, source) => {
    const key = `${heroId}:${jobId}`;
    check(!expectedRelations.has(key), `duplicate evidence relation pair ${key} (${source})`);
    expectedRelations.set(key, { heroId, jobId, provenance });
  };
  for (const row of classicEvidence.records) {
    addExpectedRelation(row.heroId, row.jobId,
      `evidence/source/jobs/hero-job-connection-slice.v1.json#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'selected Hero evidence');
  }
  for (const row of expansionEvidence.records) {
    addExpectedRelation(row.heroId, row.jobId,
      `evidence/source/jobs/hero-job-connection-expansion.v1.json#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 28/32/52/53 connection evidence');
  }
  for (const row of presentationEvidence.records) {
    addExpectedRelation(row.heroId, row.jobId, `${presentationEvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 1/3/10/25 direct selected relation evidence');
  }
  for (const row of batch2Evidence.records) {
    addExpectedRelation(row.heroId, row.jobId, `${batch2EvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 12/55 direct selected relation evidence');
  }
  for (const row of hero13Evidence.records) {
    addExpectedRelation(row.heroId, row.jobId, `${hero13EvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 13 direct selected relation evidence');
  }
  for (const row of batch3Evidence.records) addExpectedRelation(row.heroId, row.jobId,
    `${batch3EvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 27/67 directly inspected relation evidence');
  for (const row of batch4Evidence.records) addExpectedRelation(row.heroId, row.jobId,
    `${batch4EvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 14 directly inspected relation evidence');
  for (const row of hero11Evidence.records) addExpectedRelation(row.heroId, row.jobId,
    `${hero11EvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 11 directly inspected relation evidence');
  for (const row of hero7Evidence.records) addExpectedRelation(row.heroId, row.jobId,
    `${hero7EvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 7 directly inspected relation evidence');
  for (const row of hero26Evidence.records) addExpectedRelation(row.heroId, row.jobId,
    `${hero26EvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 26 directly inspected relation evidence');
  for (const row of hero60Evidence.records) addExpectedRelation(row.heroId, row.jobId,
    `${hero60EvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 60 directly inspected relation evidence');
  for (const row of hero4Evidence.records) addExpectedRelation(row.heroId, row.jobId,
    `${hero4EvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 4 directly inspected relation evidence');
  for (const row of batch5Evidence.records) addExpectedRelation(row.heroId, row.jobId,
    `${batch5EvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero batch 5 directly inspected relation evidence');
  for (const row of spEvidence.records) {
    addExpectedRelation(row.heroId, row.spJobId,
      `evidence/source/jobs/hero-sp-job-relation.v1.json#heroId=${row.heroId}`, 'SP relation evidence');
  }
  check(expectedRelations.size === 205, 'pre-existing 205 evidence-backed Hero→Job pairs or provenance changed');
  for (const row of hero15JobEvidence.selectedRelations) addExpectedRelation(row.heroId, row.jobId,
    `${hero15JobEvidencePath}#heroId=${row.heroId}&connectionId=${row.connectionId}`, 'Hero 15 inherited validated relation evidence');
  const lancePath = 'evidence/source/jobs/hero16-job-advancement-direct.v1.json';
  const lance = await readJson(lancePath);
  check(lance.schemaVersion === 1 && lance.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && lance.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c' && isDeepStrictEqual(lance.sourceFiles, {
      'data/configdata/ConfigDataHeroInfo.json': '728daab3370f0c7779449663ea02e638677944d4',
      'data/configdata/ConfigDataJobConnectionInfo.json': 'cdad8d6fda6edd30c92fbcda53e0f63af1903139',
      'data/configdata/ConfigDataJobInfo.json': '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133',
    }), 'Hero 16 Job evidence source mismatch');
  check(isDeepStrictEqual(lance.hero, { recordIndex: 15, ID: 16, JobConnection_ID: 160, 'UseableJobConnections_ID/1': 162 })
    && isDeepStrictEqual(lance.connections, [
      { recordIndex: 104, ID: 160, Job_ID: 401 }, { recordIndex: 106, ID: 162, Job_ID: 302, PreJobConnectionList: [160] },
    ]) && isDeepStrictEqual(lance.jobs, [
      { recordIndex: 252, ID: 401, Name: '鹰骑士' }, { recordIndex: 191, ID: 302, Name: '骑士长' },
    ]), 'Hero 16 Job source fields or locators mismatch');
  for (const [index, row] of lance.connections.entries()) {
    addExpectedRelation(lance.hero.ID, row.Job_ID, `${lancePath}#/connections/${index}/Job_ID`, 'Hero 16 selected Job evidence');
  }
  const advancement = await readJson('canonical/hero-job-advancement-relations.v1.json');
  const talentSource = await readLanceTalentSource(root);
  const additionalConnections = talentSource.connections.filter(row => !lance.connections.some(existing => existing.ID === row.ID));
  for (const row of additionalConnections) {
    const i = talentSource.connections.indexOf(row);
    addExpectedRelation(16, row.Job_ID, `${lanceTalentEvidence}#/connections/${i}/Job_ID`, 'Lance Talent Job endpoint');
  }
  const expectedEdges = await expectedAdvancements(readJson);
  validateAdvancementUnion(advancement, expectedEdges);
  check(classicEvidence.records.length === 18 && spEvidence.records.length === 25, 'existing selected/SP relation evidence scope drift');
  check(expectedRelations.size === classicEvidence.records.length + expansionEvidence.records.length + presentationEvidence.records.length + batch2Evidence.records.length + hero13Evidence.records.length + batch3Evidence.records.length + batch4Evidence.records.length + hero11Evidence.records.length + hero7Evidence.records.length + hero26Evidence.records.length + hero60Evidence.records.length + hero4Evidence.records.length + batch5Evidence.records.length + spEvidence.records.length + hero15JobEvidence.selectedRelations.length + lance.connections.length + additionalConnections.length, 'current evidence-backed relation scope has duplicate or missing pairs');

  const assertUniqueJobSubset = (rows, label) => {
    const ids = rows.map((row) => row.ID);
    check(new Set(ids).size === ids.length, label + ' contains duplicate JobInfo IDs');
  };
  assertUniqueJobSubset(classicJobs, 'selected JobInfo evidence');
  assertUniqueJobSubset(expansionJobs, 'expansion JobInfo evidence');
  assertUniqueJobSubset(spJobs, 'SP JobInfo evidence');
  const hero15JobIds = hero15JobEvidence.jobInfoRecordIdsInspected.map((row) => row.ID);
  check(new Set(hero15JobIds).size === 6 && JSON.stringify([...hero15JobIds].sort((a, b) => a - b)) === '[703,707,802,803,806,811]',
    'Hero 15 JobInfo evidence must cover its exact six distinct endpoint IDs');
  const jobIds = new Set([...classicJobs, ...expansionJobs, ...spJobs, ...presentationJobs, ...batch2Evidence.inspectedSourceRows.jobInfo, ...hero13Evidence.inspectedSourceRows.jobInfo, ...batch3Evidence.inspectedSourceRows.jobInfo, ...batch4Evidence.inspectedSourceRows.jobInfo, ...hero11Evidence.inspectedSourceRows.jobInfo, ...hero7Evidence.inspectedSourceRows.jobInfo, ...hero26Evidence.inspectedSourceRows.jobInfo, ...hero60Evidence.inspectedSourceRows.jobInfo, ...hero4Evidence.inspectedSourceRows.jobInfo, ...batch5Evidence.inspectedSourceRows.jobInfo].map((row) => row.ID).concat(hero15JobIds, lance.jobs.map(row => row.ID), talentSource.jobs.map(row => row.ID)));
  const endpointSources = [
    ['evidence/source/configdata/ConfigDataJobInfo.records-hero-5-6-8.json#', classicJobs],
    [expansionJobPath + '#', expansionJobs],
    ['evidence/source/configdata/ConfigDataJobInfo.records-presentation-1-3-10-25.v1.json#', presentationJobs],
    [batch5EvidencePath + '#/inspectedSourceRows/jobInfo', batch5Evidence.inspectedSourceRows.jobInfo],
    [hero7EvidencePath + '#/inspectedSourceRows/jobInfo', hero7Evidence.inspectedSourceRows.jobInfo],
    [hero15JobEvidencePath + '#/jobInfoRecordIdsInspected', hero15JobEvidence.jobInfoRecordIdsInspected],
  ];
  const appended = validateNormalRelations(await readJson(normalRelationPath), identities, jobIds,
    endpointSources, normalRelationPath, normalHeroConnections, newJobRows);
  for (const row of appended) addExpectedRelation(row.heroId, row.jobId, row.provenance, 'normal Hero 17–21 connections');
  const nextEndpointSources = [
    ...endpointSources,
    [hero13EvidencePath + '#/inspectedSourceRows/jobInfo', hero13Evidence.inspectedSourceRows.jobInfo],
    [batch3EvidencePath + '#/inspectedSourceRows/jobInfo', batch3Evidence.inspectedSourceRows.jobInfo],
  ];
  const nextAppended = validateNormalRelations(await readJson(nextNormalPath), identities, jobIds,
    nextEndpointSources, nextNormalPath, nextNormalConnections, nextJobRows);
  for (const row of nextAppended) addExpectedRelation(row.heroId, row.jobId, row.provenance, 'new normal Hero connections');
  const trialEndpointSources = [
    ...nextEndpointSources,
    [hero11EvidencePath + '#/inspectedSourceRows/jobInfo', hero11Evidence.inspectedSourceRows.jobInfo],
  ];
  const trialAppended = validateNormalRelations(await readJson(trialNormalPath), identities, jobIds,
    trialEndpointSources, trialNormalPath, trialNormalConnections, trialJobRows);
  for (const row of trialAppended) addExpectedRelation(row.heroId, row.jobId, row.provenance, 'normal Hero 41–79 connections');
  const expandedAppended = validateNormalRelations(await readJson(expandedNormalPath), identities, jobIds, [
    ...trialEndpointSources,
    [hero60EvidencePath + '#/inspectedSourceRows/jobInfo', hero60Evidence.inspectedSourceRows.jobInfo],
  ], expandedNormalPath, expandedNormalConnections, expandedJobRows);
  for (const row of expandedAppended) addExpectedRelation(row.heroId, row.jobId, row.provenance, 'normal Hero 80–134 connections');
  const relationByPair = new Map();
  for (const row of relations.records) {
    exactKeys(row, ['heroId', 'jobId', 'provenance'], `Hero→Job relation ${row.heroId}:${row.jobId}`);
    check(Number.isInteger(row.heroId) && Number.isInteger(row.jobId), `malformed relation endpoint ${row.heroId}:${row.jobId}`);
    const key = `${row.heroId}:${row.jobId}`;
    check(!relationByPair.has(key), `duplicate Hero→Job relation pair ${key}`);
    check(identityById.has(row.heroId), `relation Hero ${row.heroId} has no canonical identity`);
    check(jobIds.has(row.jobId), `relation Job ${row.jobId} has no preserved JobInfo evidence`);
    const expected = expectedRelations.get(key);
    check(expected && expected.provenance === row.provenance, `relation pair/evidence locator mismatch for ${key}`);
    relationByPair.set(key, row);
  }
  check(relationByPair.size === expectedRelations.size, 'Hero→Job relation count differs from the current evidence-backed scope');
  check(relationByPair.get('53:426')?.provenance === 'evidence/source/jobs/hero-sp-job-relation.v1.json#heroId=53', 'Hero 53 SP-backed relation provenance drift');
  for (const [key, expected] of expectedRelations) {
    check(relationByPair.has(key), `evidence relation ${key} is missing from the general owner`);
  }

  check(isDeepStrictEqual(relations.records.slice(217, 246), appended), 'Normal relation appended root/slot order mismatch');
  const prefix = createHash('sha256').update(JSON.stringify(relations.records.slice(0, 217))).digest('hex');
  check(prefix === 'c93d12779ee22fdf749111ed2fd82a7fbfd8418b568c2797880cd87049de06f5', 'Preserved 217 Hero→Job relation rows or order mismatch');

  check(isDeepStrictEqual(relations.records.slice(246, 302), nextAppended), 'New normal relation appended root/slot order mismatch');
  const previousUnion = createHash('sha256').update(JSON.stringify(relations.records.slice(0, 246))).digest('hex');
  check(previousUnion === '303ce3faa359a6bf9a240f04b434d2e5b6cea6f91faad574eb4f4208a33cfb79', 'Preserved 246 Hero→Job relation rows or order mismatch');

  check(isDeepStrictEqual(relations.records.slice(302, 464), trialAppended), 'Trial normal relation appended root/slot order mismatch');
  const trialPrefix = createHash('sha256').update(JSON.stringify(relations.records.slice(0, 302))).digest('hex');
  check(trialPrefix === '1f122e20974c456027f188f30c5caf120f34696fc7548db28bfc87bb4845189c', 'Preserved 302 Hero→Job relation rows or order mismatch');

  const expandedPrefix = createHash('sha256').update(JSON.stringify(relations.records.slice(0, 464))).digest('hex');
  check(expandedPrefix === '2ebd8273505e35852d5a9faf298d3f2546ad046fe045100240d047274d79a812', 'Preserved 464 Hero→Job relation rows or order mismatch');
  check(isDeepStrictEqual(relations.records.slice(464), expandedAppended), 'Next normal relation appended root/slot order mismatch');

  const publication = await readJson('docs/decisions/hero-index-publication.v1.json');
  const publicRecords = projectApprovedFullDetailRecords(selected, publication);
  const selectedIds = new Set(publicRecords.map((row) => row.id));
  for (const heroId of selectedIds) check(identityById.has(heroId), `selected Hero ${heroId} is absent from the general identity owner`);
  const selectedPairs = new Set();
  for (const hero of publicRecords) {
    for (const relation of hero.jobConnections) {
      const key = `${hero.id}:${relation.jobId}`;
      check(!selectedPairs.has(key), `duplicate selected slice relation ${key}`);
      check(relationByPair.has(key), `selected slice relation ${key} is absent from the general relation owner`);
      selectedPairs.add(key);
    }
  }
  // Preserve the existing 5/6/8 presentation records; the new Hero 53 SP relation is explicitly admitted with this expansion.
  const expansionPresentationIds = new Set([28, 32, 52, 53]);
  const selectedOwnerPairs = [
    ...classicEvidence.records.filter((row) => selectedIds.has(row.heroId)).map((row) => `${row.heroId}:${row.jobId}`),
    ...expansionEvidence.records.filter((row) => expansionPresentationIds.has(row.heroId)).map((row) => `${row.heroId}:${row.jobId}`),
    ...presentationEvidence.records.map((row) => `${row.heroId}:${row.jobId}`),
    ...batch2Evidence.records.map((row) => `${row.heroId}:${row.jobId}`),
    ...hero13Evidence.records.map((row) => `${row.heroId}:${row.jobId}`),
    ...batch3Evidence.records.map((row) => `${row.heroId}:${row.jobId}`),
    ...batch4Evidence.records.map((row) => `${row.heroId}:${row.jobId}`),
    ...hero11Evidence.records.map((row) => `${row.heroId}:${row.jobId}`),
    ...hero7Evidence.records.map((row) => `${row.heroId}:${row.jobId}`),
    ...hero26Evidence.records.map((row) => `${row.heroId}:${row.jobId}`),
    ...hero60Evidence.records.map((row) => `${row.heroId}:${row.jobId}`),
    ...hero4Evidence.records.map((row) => `${row.heroId}:${row.jobId}`),
    ...batch5Evidence.records.map((row) => `${row.heroId}:${row.jobId}`),
    ...spEvidence.records.filter((row) => row.heroId === 53).map((row) => `${row.heroId}:${row.spJobId}`),
  ];
  check(selectedPairs.size === 181 && selectedOwnerPairs.length === 181, 'selected presentation relation parity must cover 181 exact admitted relation records');
  for (const row of classicEvidence.records) if (selectedIds.has(row.heroId)) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of expansionEvidence.records) if (expansionPresentationIds.has(row.heroId)) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected expansion relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of presentationEvidence.records) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected admission relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of batch2Evidence.records) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected batch 2 relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of hero13Evidence.records) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected Hero 13 relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of batch3Evidence.records) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected batch 3 relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of batch4Evidence.records) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected batch 4 relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of hero11Evidence.records) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected Hero 11 relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of hero7Evidence.records) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected Hero 7 relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of hero26Evidence.records) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected Hero 26 relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of hero60Evidence.records) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected Hero 60 relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of hero4Evidence.records) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected Hero 4 relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of batch5Evidence.records) check(selectedPairs.has(`${row.heroId}:${row.jobId}`), `selected batch 5 relation ${row.heroId}:${row.jobId} is missing from the slice`);
  for (const row of spEvidence.records) if (row.heroId === 53) check(selectedPairs.has(`${row.heroId}:${row.spJobId}`), `selected SP relation ${row.heroId}:${row.spJobId} is missing from the slice`);

  return { identities: identityById.size, relations: relationByPair.size, selectedHeroes: selectedIds.size, selectedRelations: selectedPairs.size };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const result = await validateHeroSemanticCanonicals();
  process.stdout.write(`Hero semantic canonicals: PASS (${result.identities} playable identities; ${result.relations} relations; ${result.selectedRelations} selected-slice parity pairs; localization/release independent)\n`);
}
