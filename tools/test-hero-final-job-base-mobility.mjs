import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { readFile } from 'node:fs/promises';

const ownerPath = 'canonical/hero-final-job-base-mobility.v1.json';
const evidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-3-4-5-6-7.v1.json';
const nextEvidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-8-14-25-27.v1.json';
const finalEvidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-28-89.v1.json';
const normalEvidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-17-21.v1.json';
const expandedEvidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-22-24-30-31-34-36-38-39.v1.json';
const trialEvidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-41-79.v1.json';
const followingEvidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-80-112.v1.json';
const registryPath = 'canonical/hero-identities.v1.json';
const relationsPath = 'canonical/hero-job-relations.v1.json';
const lianaPath = 'canonical/hero-15-final-job-movement.v1.json';
const lancePath = 'docs/decisions/hero-16-minimal-final-job-movement-publication.v1.json';
const read = async path => JSON.parse(await readFile(new URL('../' + path, import.meta.url), 'utf8'));

// Independently located rows in the three pinned ConfigData arrays.
// Hero, Hero row, array slot, connection, connection row, Job, Job row,
// attack distance, move type, move points, registry row, relation row.
const sourceRows = [
  [3, 2, 4, 35, 18, 104, 3, 1, 2, 3, 1, 15],
  [3, 2, 5, 36, 19, 605, 328, 2, 1, 5, 1, 19],
  [4, 3, 4, 45, 26, 810, 498, 2, 2, 3, 2, 27],
  [4, 3, 5, 46, 27, 808, 496, 2, 2, 3, 2, 28],
  [5, 4, 3, 54, 33, 812, 500, 1, 2, 3, 3, 32],
  [5, 4, 4, 55, 34, 813, 501, 2, 2, 3, 3, 33],
  [6, 5, 3, 64, 39, 307, 196, 1, 1, 5, 4, 40],
  [6, 5, 4, 65, 40, 306, 195, 1, 1, 5, 4, 39],
  [7, 6, 3, 74, 46, 205, 49, 1, 2, 3, 5, 162],
  [7, 6, 4, 75, 47, 208, 52, 1, 2, 3, 5, 163],
];

const nextSourceRows = [
  [8, 7, 3, 84, 53, 810, 498, 2, 2, 3, 6, 48],
  [8, 7, 4, 85, 54, 706, 380, 2, 2, 3, 6, 46],
  [9, 8, 3, 94, 60, 903, 619, 2, 4, 3, 7, 174],
  [9, 8, 4, 95, 61, 1003, 621, 2, 4, 3, 7, 175],
  [10, 9, 3, 104, 67, 209, 53, 1, 2, 3, 8, 54],
  [10, 9, 4, 105, 68, 809, 497, 1, 2, 3, 8, 56],
  [11, 10, 3, 114, 74, 604, 327, 2, 2, 3, 9, 157],
  [11, 10, 4, 115, 75, 406, 257, 1, 4, 5, 9, 154],
  [12, 11, 3, 124, 81, 206, 50, 1, 2, 3, 10, 63],
  [12, 11, 4, 125, 82, 104, 3, 1, 2, 3, 10, 60],
  [13, 12, 3, 134, 88, 704, 378, 2, 2, 3, 11, 68],
  [13, 12, 4, 135, 89, 810, 498, 2, 2, 3, 11, 72],
  [14, 13, 3, 144, 95, 405, 256, 1, 4, 5, 12, 150],
  [14, 13, 4, 145, 96, 1105, 742, 2, 2, 3, 12, 151],
  [25, 24, 3, 254, 158, 405, 256, 1, 4, 5, 23, 85],
  [25, 24, 4, 255, 159, 104, 3, 1, 2, 3, 23, 81],
  [26, 25, 3, 264, 165, 605, 328, 2, 1, 5, 24, 92],
  [26, 25, 4, 265, 166, 406, 257, 1, 4, 5, 24, 90],
  [27, 26, 3, 274, 172, 306, 195, 1, 1, 5, 25, 138],
  [27, 26, 4, 275, 173, 1105, 742, 2, 2, 3, 25, 139],
];

const finalSourceRows = [
  [28, 27, 2, 284, 179, 1104, 741, 2, 2, 3, 26, 99],
  [28, 27, 3, 285, 180, 1007, 625, 2, 2, 3, 26, 96],
  [29, 28, 3, 294, 185, 814, 502, 2, 1, 5, 27, 180],
  [29, 28, 4, 295, 186, 352, 199, 2, 1, 5, 27, 181],
  [32, 31, 3, 324, 204, 304, 193, 1, 1, 5, 30, 105],
  [32, 31, 4, 325, 205, 104, 3, 1, 2, 3, 30, 102],
  [33, 32, 3, 334, 210, 105, 4, 1, 2, 3, 31, 186],
  [33, 32, 4, 335, 211, 812, 500, 1, 2, 3, 31, 187],
  [37, 36, 3, 374, 235, 1205, 818, 1, 5, 5, 35, 192],
  [37, 36, 4, 375, 236, 1206, 819, 1, 5, 3, 35, 193],
  [37, 36, 5, 376, 237, 1207, 820, 1, 5, 3, 35, 194],
  [40, 39, 3, 404, 254, 204, 48, 1, 2, 3, 38, 199],
  [52, 51, 3, 524, 315, 503, 305, 1, 3, 3, 48, 115],
  [52, 51, 4, 525, 316, 405, 256, 1, 4, 5, 48, 113],
  [53, 52, 3, 534, 321, 207, 51, 1, 2, 3, 49, 117],
  [53, 52, 4, 535, 322, 304, 193, 1, 1, 5, 49, 120],
  [55, 54, 3, 554, 334, 104, 3, 1, 2, 3, 51, 124],
  [55, 54, 4, 555, 335, 306, 195, 1, 1, 5, 51, 128],
  [56, 55, 3, 564, 341, 712, 386, 2, 4, 3, 52, 204],
  [56, 55, 4, 565, 342, 808, 496, 2, 2, 3, 52, 205],
  [60, 59, 3, 604, 366, 214, 58, 1, 2, 3, 56, 168],
  [60, 59, 4, 605, 367, 604, 327, 2, 2, 3, 56, 169],
  [67, 66, 3, 674, 409, 604, 327, 2, 2, 3, 63, 144],
  [67, 66, 4, 675, 410, 1105, 742, 2, 2, 3, 63, 145],
  [89, 87, 2, 893, 516, 221, 65, 1, 2, 3, 84, 209],
  [89, 87, 3, 894, 517, 830, 518, 1, 2, 3, 84, 210],
];

const normalSourceRows = [
  [17, 16, 3, 174, 114, 708, 382, 2, 2, 3, 15, 221],
  [17, 16, 4, 175, 115, 707, 381, 2, 2, 3, 15, 222],
  [18, 17, 3, 184, 120, 705, 379, 2, 2, 3, 16, 227],
  [18, 17, 4, 185, 121, 808, 496, 2, 2, 3, 16, 228],
  [19, 18, 3, 194, 126, 503, 305, 1, 3, 3, 17, 233],
  [20, 19, 3, 204, 131, 305, 194, 1, 1, 5, 18, 238],
  [20, 19, 4, 205, 132, 352, 199, 2, 1, 5, 18, 239],
  [21, 20, 3, 214, 137, 105, 4, 1, 2, 3, 19, 244],
  [21, 20, 4, 215, 138, 208, 52, 1, 2, 3, 19, 245],
];

const expandedSourceRows = [
  [22, 21, 3, 224, 143, 704, 378, 2, 2, 3, 20, 250],
  [23, 22, 3, 234, 148, 1105, 742, 2, 2, 3, 21, 255],
  [24, 23, 3, 244, 153, 304, 193, 1, 1, 5, 22, 260],
  [30, 29, 3, 304, 192, 707, 381, 2, 2, 3, 28, 265],
  [30, 29, 4, 305, 193, 704, 378, 2, 2, 3, 28, 266],
  [31, 30, 3, 314, 198, 811, 499, 2, 2, 3, 29, 271],
  [31, 30, 4, 315, 199, 810, 498, 2, 2, 3, 29, 272],
  [34, 33, 3, 344, 217, 207, 51, 1, 2, 3, 32, 277],
  [34, 33, 4, 345, 218, 1104, 741, 2, 2, 3, 32, 278],
  [35, 34, 3, 354, 223, 808, 496, 2, 2, 3, 33, 283],
  [35, 34, 4, 355, 224, 709, 383, 2, 2, 3, 33, 284],
  [36, 35, 3, 364, 229, 1104, 741, 2, 2, 3, 34, 289],
  [36, 35, 4, 365, 230, 604, 327, 2, 2, 3, 34, 290],
  [38, 37, 2, 383, 242, 353, 200, 1, 1, 5, 36, 294],
  [38, 37, 3, 384, 243, 819, 507, 2, 2, 3, 36, 295],
  [39, 38, 3, 394, 248, 1108, 745, 2, 4, 3, 37, 300],
  [39, 38, 4, 395, 249, 1010, 628, 2, 4, 3, 37, 301],
];

const trialSourceRows = [
  [41, 40, 3, 414, 260, 503, 305, 1, 3, 3, 39, 306],
  [42, 41, 3, 424, 265, 605, 328, 2, 1, 5, 40, 311],
  [43, 42, 3, 434, 270, 808, 496, 2, 2, 3, 41, 316],
  [44, 43, 3, 444, 275, 304, 193, 1, 1, 5, 42, 321],
  [45, 44, 3, 454, 280, 405, 256, 1, 4, 5, 43, 326],
  [47, 46, 3, 474, 290, 304, 193, 1, 1, 5, 44, 331],
  [48, 47, 3, 484, 295, 104, 3, 1, 2, 3, 45, 336],
  [49, 48, 3, 494, 300, 604, 327, 2, 2, 3, 46, 341],
  [49, 48, 4, 495, 301, 405, 256, 1, 4, 5, 46, 342],
  [51, 50, 3, 514, 309, 704, 378, 2, 2, 3, 47, 347],
  [51, 50, 4, 515, 310, 818, 506, 2, 2, 3, 47, 348],
  [54, 53, 3, 544, 328, 1014, 632, 1, 4, 4, 50, 353],
  [54, 53, 4, 545, 329, 1015, 633, 1, 2, 3, 50, 354],
  [57, 56, 3, 574, 348, 826, 514, 2, 2, 3, 53, 359],
  [57, 56, 4, 575, 349, 811, 499, 2, 2, 3, 53, 360],
  [58, 57, 3, 584, 354, 215, 59, 1, 2, 3, 54, 365],
  [58, 57, 4, 585, 355, 105, 4, 1, 2, 3, 54, 366],
  [59, 58, 3, 594, 360, 714, 388, 2, 2, 3, 55, 371],
  [59, 58, 4, 595, 361, 716, 390, 2, 2, 3, 55, 372],
  [61, 60, 3, 614, 373, 704, 378, 2, 2, 3, 57, 377],
  [61, 60, 4, 615, 374, 823, 511, 2, 2, 3, 57, 378],
  [62, 61, 3, 624, 379, 204, 48, 1, 2, 3, 58, 383],
  [62, 61, 4, 625, 380, 503, 305, 1, 3, 3, 58, 384],
  [63, 62, 3, 634, 385, 207, 51, 1, 2, 3, 59, 389],
  [63, 62, 4, 635, 386, 1114, 751, 2, 2, 3, 59, 390],
  [64, 63, 3, 644, 391, 117, 16, 1, 2, 3, 60, 395],
  [64, 63, 4, 645, 392, 306, 195, 1, 1, 5, 60, 396],
  [65, 64, 3, 654, 397, 505, 307, 1, 3, 3, 61, 401],
  [65, 64, 4, 655, 398, 204, 48, 1, 2, 3, 61, 402],
  [66, 65, 3, 664, 403, 405, 256, 1, 4, 5, 62, 407],
  [66, 65, 4, 665, 404, 218, 62, 1, 2, 3, 62, 408],
  [69, 67, 2, 693, 415, 107, 6, 1, 2, 3, 64, 412],
  [69, 67, 3, 694, 416, 108, 7, 1, 2, 3, 64, 413],
  [70, 68, 2, 703, 420, 1106, 743, 2, 2, 3, 65, 417],
  [70, 68, 3, 704, 421, 1104, 741, 2, 2, 3, 65, 418],
  [71, 69, 2, 713, 425, 704, 378, 2, 2, 3, 66, 422],
  [71, 69, 3, 714, 426, 1017, 635, 2, 2, 3, 66, 423],
  [72, 70, 2, 723, 430, 212, 56, 1, 2, 3, 67, 427],
  [72, 70, 3, 724, 431, 211, 55, 1, 2, 3, 67, 428],
  [73, 71, 2, 733, 435, 609, 332, 2, 2, 3, 68, 432],
  [73, 71, 3, 734, 436, 610, 333, 2, 2, 3, 68, 433],
  [74, 72, 2, 743, 440, 812, 500, 1, 2, 3, 69, 437],
  [74, 72, 3, 744, 441, 821, 509, 1, 2, 3, 69, 438],
  [75, 73, 2, 753, 445, 229, 73, 1, 2, 3, 70, 442],
  [75, 73, 3, 754, 446, 725, 399, 2, 2, 3, 70, 443],
  [76, 74, 2, 763, 450, 405, 256, 1, 4, 5, 71, 447],
  [76, 74, 3, 764, 451, 306, 195, 1, 1, 5, 71, 448],
  [77, 75, 2, 773, 455, 206, 50, 1, 2, 3, 72, 452],
  [77, 75, 3, 774, 456, 307, 196, 1, 1, 5, 72, 453],
  [78, 76, 2, 783, 460, 604, 327, 2, 2, 3, 73, 457],
  [78, 76, 3, 784, 461, 1118, 755, 2, 2, 3, 73, 458],
  [79, 77, 2, 793, 465, 355, 202, 1, 2, 4, 74, 462],
  [79, 77, 3, 794, 466, 217, 61, 1, 2, 3, 74, 463],
];

const followingSourceRows = [
  [80, 78, 2, 803, 470, 357, 204, 1, 2, 4, 75, 467],
  [80, 78, 3, 804, 471, 110, 9, 1, 2, 3, 75, 468],
  [81, 79, 2, 813, 475, 828, 516, 2, 2, 3, 76, 472],
  [81, 79, 3, 814, 476, 359, 206, 2, 2, 4, 76, 473],
  [82, 80, 2, 823, 480, 832, 520, 1, 2, 3, 77, 477],
  [82, 80, 3, 824, 481, 1019, 637, 1, 2, 3, 77, 478],
  [83, 81, 2, 833, 485, 1111, 748, 2, 2, 3, 78, 482],
  [83, 81, 3, 834, 486, 1021, 639, 2, 2, 3, 78, 483],
  [84, 82, 2, 843, 490, 1024, 642, 2, 2, 3, 79, 487],
  [84, 82, 3, 844, 491, 718, 392, 2, 4, 3, 79, 488],
  [85, 83, 2, 853, 495, 1026, 644, 1, 1, 5, 80, 492],
  [85, 83, 3, 854, 496, 362, 209, 1, 1, 5, 80, 493],
  [86, 84, 2, 863, 500, 224, 68, 1, 2, 3, 81, 497],
  [86, 84, 3, 864, 501, 112, 11, 1, 2, 3, 81, 498],
  [87, 85, 3, 874, 506, 226, 70, 1, 2, 3, 82, 503],
  [87, 85, 4, 875, 507, 204, 48, 1, 2, 3, 82, 504],
  [88, 86, 2, 883, 511, 613, 336, 2, 1, 5, 83, 508],
  [88, 86, 3, 884, 512, 604, 327, 2, 2, 3, 83, 509],
  [91, 88, 3, 914, 523, 115, 14, 1, 2, 3, 85, 514],
  [91, 88, 4, 915, 524, 809, 497, 1, 2, 3, 85, 515],
  [92, 89, 3, 924, 529, 810, 498, 2, 2, 3, 86, 520],
  [92, 89, 4, 925, 530, 704, 378, 2, 2, 3, 86, 521],
  [93, 90, 2, 933, 534, 365, 212, 1, 1, 5, 87, 525],
  [93, 90, 3, 934, 535, 352, 199, 2, 1, 5, 87, 526],
  [94, 91, 2, 943, 539, 722, 396, 2, 2, 3, 88, 530],
  [94, 91, 3, 944, 540, 367, 214, 1, 1, 5, 88, 531],
  [95, 92, 2, 953, 544, 1105, 742, 2, 2, 3, 89, 535],
  [95, 92, 3, 954, 545, 1116, 753, 2, 1, 5, 89, 536],
  [96, 93, 2, 963, 549, 704, 378, 2, 2, 3, 90, 540],
  [96, 93, 3, 964, 550, 813, 501, 2, 2, 3, 90, 541],
  [97, 94, 2, 973, 554, 105, 4, 1, 2, 3, 91, 545],
  [97, 94, 3, 974, 555, 503, 305, 1, 3, 3, 91, 546],
  [98, 95, 2, 983, 559, 1037, 655, 1, 4, 5, 92, 550],
  [98, 95, 3, 984, 560, 411, 262, 1, 4, 5, 92, 551],
  [99, 96, 2, 993, 564, 236, 80, 1, 2, 3, 93, 555],
  [99, 96, 3, 994, 565, 719, 393, 1, 2, 3, 93, 556],
  [100, 97, 2, 1003, 569, 843, 531, 2, 4, 3, 94, 560],
  [100, 97, 3, 1004, 570, 735, 409, 2, 4, 3, 94, 561],
  [101, 98, 2, 1013, 574, 307, 196, 1, 1, 5, 95, 565],
  [101, 98, 3, 1014, 575, 306, 195, 1, 1, 5, 95, 566],
  [102, 99, 2, 1023, 579, 704, 378, 2, 2, 3, 96, 570],
  [102, 99, 3, 1024, 580, 840, 528, 2, 2, 3, 96, 571],
  [103, 100, 2, 1033, 584, 615, 338, 2, 4, 3, 97, 575],
  [103, 100, 3, 1034, 585, 207, 51, 1, 2, 3, 97, 576],
  [104, 101, 2, 1043, 589, 204, 48, 1, 2, 3, 98, 580],
  [104, 101, 3, 1044, 590, 123, 22, 1, 2, 3, 98, 581],
  [105, 102, 2, 1053, 594, 823, 511, 2, 2, 3, 99, 585],
  [105, 102, 3, 1054, 595, 704, 378, 2, 2, 3, 99, 586],
  [106, 103, 2, 1063, 599, 214, 58, 1, 2, 3, 100, 590],
  [106, 103, 3, 1064, 600, 1046, 664, 1, 4, 3, 100, 591],
  [108, 104, 2, 1083, 604, 743, 417, 2, 4, 3, 101, 595],
  [108, 104, 3, 1084, 605, 1040, 658, 2, 4, 3, 101, 596],
  [109, 105, 2, 1093, 609, 826, 514, 2, 2, 3, 102, 600],
  [109, 105, 3, 1094, 610, 707, 381, 2, 2, 3, 102, 601],
  [110, 106, 3, 1104, 615, 405, 256, 1, 4, 5, 103, 606],
  [110, 106, 4, 1105, 616, 205, 49, 1, 2, 3, 103, 607],
  [111, 107, 3, 1114, 621, 810, 498, 2, 2, 3, 104, 612],
  [111, 107, 4, 1115, 622, 727, 401, 2, 2, 3, 104, 613],
  [112, 108, 3, 1124, 627, 240, 84, 1, 2, 3, 105, 618],
  [112, 108, 4, 1125, 628, 412, 263, 1, 4, 5, 105, 619],
];

// Deployed card order is independent of the ConfigData array order.
// Each card lists its connection, Job, name, attack distance, move type and points.
const displayPages = [
  { heroId: 3, blob: 'd4ef386ec1fdcdae2f5e6edf0a0291f71bc8203f',
    sha256: '808ba07113d9ac384a83d1cc42586cac37b1a0a83a238bce8ad86d2d10d24d64',
    cards: [[35, 104, "마샬", 1, 2, 3], [36, 605, "보우 마스터", 2, 1, 5]] },
  { heroId: 4, blob: 'acfa51585b067d1aa9219aa5258d74564e16667f',
    sha256: '27b1a8e787d4320e0508d2700d13462f585fb6ecd482a850b28817eeb364511c',
    cards: [[46, 808, "오라클", 2, 2, 3], [45, 810, "세인트", 2, 2, 3]] },
  { heroId: 5, blob: '2f1ea7f489eac84370753b4a41542cec6e2d3ab5',
    sha256: '4f03b0b5d4a1efea3b03c4b0b509ba1654162e9e994eae826bd75e8793b1e109',
    cards: [[54, 812, "발키리", 1, 2, 3], [55, 813, "프린세스", 2, 2, 3]] },
  { heroId: 6, blob: 'e0acf97729eb15b9e2853116ce83da0d67bce750',
    sha256: 'eb43cd9ba1d5b89e06abe811e43387e20303c046d737f7b24dfc2015bcef7e0f',
    cards: [[64, 307, "스트라이크 마스터", 1, 1, 5], [65, 306, "로열 나이트", 1, 1, 5]] },
  { heroId: 7, blob: '92b38a493e341fe2909be6021533803cbd598954',
    sha256: 'ca6be764d24254ec61b9286bf61e8658ae23b949339244022112e985d8f35f26',
    cards: [[74, 205, "엠퍼러", 1, 2, 3], [75, 208, "용사", 1, 2, 3]] },
];

const nextDisplayPages = [
  { heroId: 8, blob: 'f67e4fa95a0a0570968598d73f6919a7d9ba3e8f',
    sha256: '5996cb4bf704be2cde581ab1c59a2b4253808a86386c47d6231a61c87889a6c9',
    cards: [[84, 810, "세인트", 2, 2, 3], [85, 706, "다크 프린세스", 2, 2, 3]] },
  { heroId: 9, blob: '395b9f6884a3b86b6d5fd60f9cf537ed9dd49324',
    sha256: 'e69d48403727b49ebb58d82c84c191e6b2e5cdc02c78941acf3e03f94dedaf9b',
    cards: [[94, 903, "다크 프린스", 2, 4, 3], [95, 1003, "데스 로드", 2, 4, 3]] },
  { heroId: 10, blob: 'a91fda074b7e73d8cbd8447509a57ae231500bc6',
    sha256: '182890fa0aee03f426c3d79d2f18d6a7242bcee80f5a0e4f899f8ccf55966064',
    cards: [[104, 209, "킹", 1, 2, 3], [105, 809, "템플러", 1, 2, 3]] },
  { heroId: 11, blob: '0363acf8a33aadd8388d1ef53965a4066d696c0f',
    sha256: 'f3ccf28c046f7f15dcbb680efd932462463a64b1e73d8af1e6029cc68e79a4f9',
    cards: [[114, 604, "레인저", 2, 2, 3], [115, 406, "페가수스 마스터", 1, 4, 5]] },
  { heroId: 12, blob: '85b58fe1e50bb33a847c6b38f7425b235d3ddeda',
    sha256: 'fd23c5abe2003ff57e142310d98f3a42baa961d37ed0354a7faea85a3203a573',
    cards: [[124, 206, "영웅", 1, 2, 3], [125, 104, "마샬", 1, 2, 3]] },
  { heroId: 13, blob: 'fe80d4293ab59f61aa6278d9b0dce6cd756feec2',
    sha256: '485bff732948568eaf57de37a58d361e93a39e18821a98e3c5a7321fd092fbb5',
    cards: [[135, 810, "세인트", 2, 2, 3], [134, 704, "위저드", 2, 2, 3]] },
  { heroId: 14, blob: '6d72bb3b848b0cb6d129493afe6eb0aaeec3eff4',
    sha256: '1b8bd709b8e2606874ece3b45697808caa0850bb48e2607789ec61d9abdd7c16',
    cards: [[144, 405, "드래곤 마스터", 1, 4, 5], [145, 1105, "하이 마스터", 2, 2, 3]] },
  { heroId: 25, blob: 'c23f86496634c120ed5be213d5b372ffc35347d5',
    sha256: 'b4ecebe46cb5516637759b213d7f33a811602c17d151ab12b237b126ccfb2bbf',
    cards: [[254, 405, "드래곤 마스터", 1, 4, 5], [255, 104, "마샬", 1, 2, 3]] },
  { heroId: 26, blob: '64c4f5ce00f79ccd981af0ebed7aa3bfac294c05',
    sha256: '5c86e64a9e9020bba45b405e2bc5dc456bd8a380a767ef05f1ffcebacac50683',
    cards: [[264, 605, "보우 마스터", 2, 1, 5], [265, 406, "페가수스 마스터", 1, 4, 5]] },
  { heroId: 27, blob: '82699bf39366d2a5b2033d61bf34bcf056476453',
    sha256: 'c6981c49b7860f25f15c2ae324fde26c8afeea52bf6a8cc3a18bd7fe82d52df0',
    cards: [[274, 306, "로열 나이트", 1, 1, 5], [275, 1105, "하이 마스터", 2, 2, 3]] },
];

const finalDisplayPages = [
  { heroId: 28, blob: 'da5135315f693acf1d200b2758a2f06eb983a58c',
    sha256: 'f5ab58a39b6e276590d967c7434b8e8a1ac519963d824bcffde40fa74498fcfc',
    cards: [[284, 1104, "쉐도우", 2, 2, 3], [285, 1007, "디스오더", 2, 2, 3]] },
  { heroId: 29, blob: '2c75ce0e82a659127b1afeeb0c8ab4195c14b293',
    sha256: '598f38ac024da849bba953be2165e6f59210df28ebc09f71caa3b57fa101f90e',
    cards: [[294, 814, "세인트 나이트", 2, 1, 5], [295, 352, "유니콘 마스터", 2, 1, 5]] },
  { heroId: 32, blob: '375dd776c2dbcd93d384769eb82fcf8fdda7a8ca',
    sha256: '7a4f8b548d16ff091d67be75cc5945f569f6826afb02c6a3a963f6b5ff899094',
    cards: [[325, 104, "마샬", 1, 2, 3], [324, 304, "나이트 마스터", 1, 1, 5]] },
  { heroId: 33, blob: '74cd984af33c368184a13a5eb539aec117804e70',
    sha256: 'b73aa0e300a06d16cbc30fcb2e580c8da25ec93d09f7e17e96620a5d5accf27d',
    cards: [[335, 812, "발키리", 1, 2, 3], [334, 105, "로열 가디언", 1, 2, 3]] },
  { heroId: 37, blob: '3e6ef4f3b3f0d1d0bf7a7e6247dd7a419e77eeaf',
    sha256: '77844c43677f6d5ff26f139b4d1ef85a0ae7cca81af1c7ffd3c6e265d9a3b38e',
    cards: [[374, 1205, "베히모스", 1, 5, 5], [375, 1206, "히드라", 1, 5, 3], [376, 1207, "바하무트", 1, 5, 3]] },
  { heroId: 40, blob: '3cedfff52dced805d206fa626de836dd544c4468',
    sha256: 'fc844ed4d18ddbc783a578f5164f3a5806d012ec7981b5861becd1d0a4ae6ed6',
    cards: [[404, 204, "소드 마스터", 1, 2, 3]] },
  { heroId: 52, blob: '67c6316d6014e9f6194956c5cc56167d54b9253c',
    sha256: 'bae02bccc3d4667dac58da767b8a24c5df15482eedb76bd9678747581933c4c6',
    cards: [[524, 503, "서펜트 마스터", 1, 3, 3], [525, 405, "드래곤 마스터", 1, 4, 5]] },
  { heroId: 53, blob: '9392abce29ec70a84c1584bf9a9b48209a14fe39',
    sha256: '8b28dfbdbe288b2fa2981f8377652575fc716ab300cc6fdf729af6e2007f0eea',
    cards: [[534, 207, "검성", 1, 2, 3], [535, 304, "나이트 마스터", 1, 1, 5]] },
  { heroId: 55, blob: '8327c6c5840db69903dced8073280c610a3fed26',
    sha256: '1ae304e45b493424986192cb3e686b579a06d6fd56bce2327fba41cdf1d56945',
    cards: [[554, 104, "마샬", 1, 2, 3], [555, 306, "로열 나이트", 1, 1, 5]] },
  { heroId: 56, blob: '1074c1736ef5bf93fd63b4f7c7351091f07ee478',
    sha256: '4e911bb4cf9dcb63a6c8e898107487e8416a8cf77c158886b843d7dd486489a9',
    cards: [[564, 712, "매직 코어", 2, 4, 3], [565, 808, "오라클", 2, 2, 3]] },
  { heroId: 60, blob: 'faa99a7b11adc612fe8047756f424ed0776647d3',
    sha256: '2519d729fd21d3dd9b83c0fedd2095fe29379118fa1e2ac65ef0ef080db97fa4',
    cards: [[604, 214, "배틀 마스터", 1, 2, 3], [605, 604, "레인저", 2, 2, 3]] },
  { heroId: 67, blob: '794a14384d93e92c03ff06de83aa31168538f9f5',
    sha256: '1d5139f8762a57554ecc04ab065906a01a33cb00b7b5bd8e198ef3324c107259',
    cards: [[674, 604, "레인저", 2, 2, 3], [675, 1105, "하이 마스터", 2, 2, 3]] },
  { heroId: 89, blob: 'a0bbe1dfc38aee6753ffef57bfe564401b94bcf8',
    sha256: '9e11c24c6a26f954f001f2623c140c204fc979a22f11f3dfbba38dad98107d28',
    cards: [[893, 221, "여신의 검", 1, 2, 3], [894, 830, "성검의 공주", 1, 2, 3]] },
];

const normalDisplayPages = [
  { heroId: 17, blob: 'f4b58bfad972199ff9113f20371d06fab7276a19',
    sha256: 'cf4acbfda25b40e0257a5896dce775a60f5088c9c150f56fb225d01c340c9773',
    cards: [[174, 708, "다크 마스터", 2, 2, 3], [175, 707, "허미트", 2, 2, 3]] },
  { heroId: 18, blob: '469916e822c1d992efded29d1aff30ed6ac79918',
    sha256: '026bd5d23bbf3ec924fa287d171073b998717c4bf677c0bf6cd87e68c31941f1',
    cards: [[185, 808, "오라클", 2, 2, 3], [184, 705, "퀸", 2, 2, 3]] },
  { heroId: 19, blob: 'dbf74a8b3693d66ec5069c440121f61630092237',
    sha256: 'd8508a354e1755d628756ad7b469f9fafc35c3cf14635940c4a93df5bdd3d5f6',
    cards: [[194, 503, "서펜트 마스터", 1, 3, 3]] },
  { heroId: 20, blob: '435bd7dae7cee6bee3db4829f24edf5ae4d95e10',
    sha256: 'c5ffada42354cd4df88c2c48ea77e56e933cbac6ed881d99accdebbf8b57cac1',
    cards: [[205, 352, "유니콘 마스터", 2, 1, 5], [204, 305, "그랜드 마스터", 1, 1, 5]] },
  { heroId: 21, blob: '16d64206feba794e90f7f277a411871ba00580c7',
    sha256: '81bba50db456f4a7545a91d8e2846d38f80cf527e6e18a73b30887f2ab0425a3',
    cards: [[215, 208, "용사", 1, 2, 3], [214, 105, "로열 가디언", 1, 2, 3]] },
];

const expandedDisplayPages = [
  { heroId: 22, blob: 'd6cf9e5d98fe11504eb02198137975bc4c1ee469',
    sha256: '4d62b638250baa4ea44f0e13618004d4e41cf715cf1293dcf37f0090b0c4ed0e',
    cards: [[224, 704, "위저드", 2, 2, 3]] },
  { heroId: 23, blob: '8f0930150863da336fa1025eb759af429d4acd07',
    sha256: '0229c2488611306c56b9ecebb24fff671c604284b255aa7c932369f43bcb719a',
    cards: [[234, 1105, "하이 마스터", 2, 2, 3]] },
  { heroId: 24, blob: '8f2586422874f75c7e0a3195917d9ea14afbeadb',
    sha256: '16f6f84a97d0ba777c853bd08c8d53a8db773c1e3cb92cb9773efb2f15cbf331',
    cards: [[244, 304, "나이트 마스터", 1, 1, 5]] },
  { heroId: 30, blob: '5c54b36ee637d288cb76a479be9be3ebaaf8bb8f',
    sha256: '7d01d8f06578ff38b2d5a200759b21c00dafe9697828ff2e2653fe059dd9a917',
    cards: [[305, 704, "위저드", 2, 2, 3], [304, 707, "허미트", 2, 2, 3]] },
  { heroId: 31, blob: 'e640349dcad23530c64db39d9145a8e7c268c508',
    sha256: 'ce302d4b66d7ce17162b885a1def38d4c2866fb77813e2da4df8a88048ca47fa',
    cards: [[314, 811, "프로핏", 2, 2, 3], [315, 810, "세인트", 2, 2, 3]] },
  { heroId: 34, blob: '4b9c978f49f96f7b8cd22e78567a5350217d875b',
    sha256: '35e74cee9aaa9ba9a4d0aae78223038b8fc1fc8ca7167a189412dcd2e8694cf5',
    cards: [[345, 1104, "쉐도우", 2, 2, 3], [344, 207, "검성", 1, 2, 3]] },
  { heroId: 35, blob: 'bb363a08811ef12c20d1cfe32069dd7823f61ff5',
    sha256: '3ada3a93fe58658aa2548c81893aae5114952016f995cbbd8a8dc7a6717c0ec6',
    cards: [[354, 808, "오라클", 2, 2, 3], [355, 709, "크리에이터", 2, 2, 3]] },
  { heroId: 36, blob: '4dabfe0506159732e88370d61661739bed022a92',
    sha256: '20590f8dfac2f3decea085d1855648d60d1c08cc4b840caf91b304ccd7ccefc3',
    cards: [[364, 1104, "쉐도우", 2, 2, 3], [365, 604, "레인저", 2, 2, 3]] },
  { heroId: 38, blob: '21b9374fc70df28cda49b3f4a8cfb31287b024ac',
    sha256: '9b17ad624b5a9fb96834a363952e1fe5ba83b414c9229ecbfcab5acdac329286',
    cards: [[383, 353, "다크 나이트", 1, 1, 5], [384, 819, "로열 엔보이", 2, 2, 3]] },
  { heroId: 39, blob: '7e1ed030e72bde2e35a5be10abefce56d03045da',
    sha256: 'a38d07107cb971c4c30e76f78199d4ab11dbaebc97665f44d74a777da7112e24',
    cards: [[394, 1108, "다크 팬텀", 2, 4, 3], [395, 1010, "미라지 퀸", 2, 4, 3]] },
];

const trialDisplayPages = [
  { heroId: 41, blob: 'd8651037e32b4947230af5677630573e0d6249df',
    sha256: '6d558e4aabbc97f212ec438138bb28a0edca895b102297d62c0dc7e796337523',
    cards: [[414, 503, "서펜트 마스터", 1, 3, 3]] },
  { heroId: 42, blob: 'b7823a22bcbfd73b791f960ca63f06c1503b15e5',
    sha256: 'cd0e61044782cf9ae3c84c7b7b96a078effc979abbae853f8823b9d48e59ae0e',
    cards: [[424, 605, "보우 마스터", 2, 1, 5]] },
  { heroId: 43, blob: 'cae6a7a98d7fa96195e5a47be83b25c48e9ad478',
    sha256: '484fbccff3af7aba27e0d4b8e7f95e11d508f38034a752ad9a315d2b6ba3b009',
    cards: [[434, 808, "오라클", 2, 2, 3]] },
  { heroId: 44, blob: '763a9c7918b1f60801c6d9637da65c33ed24968e',
    sha256: '56532d69ed14cf2ca0438d84852ab174e20b34f00a6d12112f36cabca0373862',
    cards: [[444, 304, "나이트 마스터", 1, 1, 5]] },
  { heroId: 45, blob: '1a3dfa323a0044437848ac7aa1d8248bccd9935c',
    sha256: '842a7220eaab0c35450b70e611dd744b35886f24319922d2a68ab3e4a18c5b03',
    cards: [[454, 405, "드래곤 마스터", 1, 4, 5]] },
  { heroId: 47, blob: '7851029df780f8bef9d5b08b5427b0144fd1e1e7',
    sha256: '7023fdbcb3ce13ab936f93596cbfb6dadaed4a0cfa0f5648bacd9264f171dbcf',
    cards: [[474, 304, "나이트 마스터", 1, 1, 5]] },
  { heroId: 48, blob: 'cde122907b4445db4ff674827bdd08903da024bb',
    sha256: 'ef3a1a833301fab16143a8d3b40990d7fa0894a965ae3f24892b96d7077fe6c0',
    cards: [[484, 104, "마샬", 1, 2, 3]] },
  { heroId: 49, blob: '5485be19dd9ed7032237efedc74819085365466f',
    sha256: '3cf08212e5a9e5ee0105b21f065d4dd03a88ed19b2c743a3cc8b8ed7257680e7',
    cards: [[494, 604, "레인저", 2, 2, 3], [495, 405, "드래곤 마스터", 1, 4, 5]] },
  { heroId: 51, blob: 'f3ae7f55d9d2a2b68baf4a4e292b247386e35701',
    sha256: '65d63a42451ccb6d3bfeb857b0341edc58227341b523d279f03c0e9df06efe63',
    cards: [[514, 704, "위저드", 2, 2, 3], [515, 818, "프린세스", 2, 2, 3]] },
  { heroId: 54, blob: '1e02617fe404f413ceef7518a22ff899f9882f1f',
    sha256: '4d4ff797e3fafa3340efbcf485059e3d20883d317555c7e6075e42427e6fc4f6',
    cards: [[544, 1014, "마신", 1, 4, 4], [545, 1015, "블러드 엠프레스", 1, 2, 3]] },
  { heroId: 57, blob: '757235a92aef9fa461137f5dda830c2a81180d8c',
    sha256: '337d9cf617094bb15ffd0f69c9a6d58e63f784a235bbabcec4062358bd615985',
    cards: [[574, 826, "군사", 2, 2, 3], [575, 811, "프로핏", 2, 2, 3]] },
  { heroId: 58, blob: '88803d65b7d2ab0f22d4b4893efef7f50d03d004',
    sha256: 'e8c9f665c7f33ff977ec62a7b7f356bc655b908b3b2db5c7533842140088905f',
    cards: [[584, 215, "가디언 마스터", 1, 2, 3], [585, 105, "로열 가디언", 1, 2, 3]] },
  { heroId: 59, blob: '7480e4d4accb3284150c40d16dcb40df1c364f56',
    sha256: 'c3de486b59fd2c6640cd966ce46d5c9ada9043aca3bcc717919e8c64bacd57d2',
    cards: [[594, 714, "마도 원수", 2, 2, 3], [595, 716, "매드 사이언티스트", 2, 2, 3]] },
  { heroId: 61, blob: '77854b7db519a02384c33f54c67a3f87e27441b6',
    sha256: 'b959760a12a9dfd122b50b5af437f95b9d5d0d874daa801d38d5eeee15c04961',
    cards: [[614, 704, "위저드", 2, 2, 3], [615, 823, "아바탈", 2, 2, 3]] },
  { heroId: 62, blob: 'c5eac25314d5cba7057c54e9a85e71d75d57dc6a',
    sha256: '62ca4a84f9d8c85b49fabe503ffb281338f1967c89bd08cb3583555a361ff14f',
    cards: [[624, 204, "소드 마스터", 1, 2, 3], [625, 503, "서펜트 마스터", 1, 3, 3]] },
  { heroId: 63, blob: '674d8828f29ce5cab74bf0bd2666abef9c392419',
    sha256: '1a4daeaa7e70645577ff7a800c206493346c5f86a6bf8c86ce4c2933c3f816f0',
    cards: [[634, 207, "검성", 1, 2, 3], [635, 1114, "크림조의 왕자", 2, 2, 3]] },
  { heroId: 64, blob: 'fbb30c3fbd6a825f2b83c4d5a88ac6187d38de9d',
    sha256: '58a2aac267adf927198f565ebfe4f462e8a91ecacdd24e015a5f53de11067382',
    cards: [[644, 117, "투신", 1, 2, 3], [645, 306, "로열 나이트", 1, 1, 5]] },
  { heroId: 65, blob: '9e40d6fa3d6c1ca56a1c99aa96c15d0aaa81b84a',
    sha256: 'cd31237a48babaeb0751ed3afa10f46c43e3b2cf5100b912fa679260a4e5ad69',
    cards: [[654, 505, "마린 마스터", 1, 3, 3], [655, 204, "소드 마스터", 1, 2, 3]] },
  { heroId: 66, blob: '007cfe7d3cfd0a5cbc0f3d5b01896de414ae53e0',
    sha256: 'c77f2149da8362ce250d5bee1cfbc9b8f63fc11d7fe463dfb667ba1a0978cbfe',
    cards: [[664, 405, "드래곤 마스터", 1, 4, 5], [665, 218, "소드 프린세스", 1, 2, 3]] },
  { heroId: 69, blob: '661cfcd75f51b1666fc2817054566ae7b1c1a89d',
    sha256: '76ccaa3a1c09e72005a390e3e0914fbabd68e8a31479155d20fa0c8afe2c7308',
    cards: [[693, 107, "앵화무쌍", 1, 2, 3], [694, 108, "열파무쌍", 1, 2, 3]] },
  { heroId: 70, blob: 'ffa25d8d648e40a58f6dd25036274311e16cfd4c',
    sha256: 'b1c62ce74ce70ac2a7c525fe971cd52fed76c43fda6f4312371142ff3c1a234e',
    cards: [[703, 1106, "칠흑의 송곳니", 2, 2, 3], [704, 1104, "쉐도우", 2, 2, 3]] },
  { heroId: 71, blob: '6aed0622de338576079661305fa94f8281e498ca',
    sha256: 'ed42546fbdba3b24dc86288a76fa1d013f78e26b3623fa85f55a59641e38b970',
    cards: [[713, 704, "위저드", 2, 2, 3], [714, 1017, "섬멸천사", 2, 2, 3]] },
  { heroId: 72, blob: '1ac7e180b58cd7ed2fa68fea11ea756ad103f1ac',
    sha256: '98b54e11fcb0e2eb3cfbd23f29267a0c665303705133dda1f639a099295c5d3c',
    cards: [[723, 212, "검제", 1, 2, 3], [724, 211, "수라", 1, 2, 3]] },
  { heroId: 73, blob: 'bbf9a248b2a7ee5a72d8f1e1af17e5be626954b2',
    sha256: '10b985fc0a8bc4a00ec753c0db06632229b147f58fa84c3811b19c7e59c80928',
    cards: [[733, 609, "제국 왕자", 2, 2, 3], [734, 610, "음유시인", 2, 2, 3]] },
  { heroId: 74, blob: '351d8c0c4cf31d06a90762b401fb0887fbed23e5',
    sha256: '2600bf57bca3762517fcc65a964a1be53292700c51dce1fc17bcb8d8eda156d5',
    cards: [[743, 812, "발키리", 1, 2, 3], [744, 821, "리벨 여왕", 1, 2, 3]] },
  { heroId: 75, blob: '34d2633a0b53166afcfc3ee9fc5b44153dbbc854',
    sha256: '4687a3d47a27438e19296e43df90b23857c85dc20bd9cf500591ade23ab9d0d3',
    cards: [[753, 229, "엘프 소드 마스터", 1, 2, 3], [754, 725, "하이 엘프", 2, 2, 3]] },
  { heroId: 76, blob: '7cd26530140ab62d9a076692fc707a7368ecd582',
    sha256: 'c33fc706588290dee687661265b35a99ad357d52bf0160811a7bacac12ede79c',
    cards: [[763, 405, "드래곤 마스터", 1, 4, 5], [764, 306, "로열 나이트", 1, 1, 5]] },
  { heroId: 77, blob: '96c03be8b980e04acf6b7a4d2178bb4122a4720d',
    sha256: '2e54d2b9cb4edf37e8559e0af4e7c570bac44e30f87b1365ffc925d3bde2d7b0',
    cards: [[773, 206, "영웅", 1, 2, 3], [774, 307, "스트라이크 마스터", 1, 1, 5]] },
  { heroId: 78, blob: '05194515d1c63d8da95a46837ded580b6652d2c6',
    sha256: '86b2e83dbbc9721f58e91491c483a5e0a4c2276a120b41236d8245160ea616fc',
    cards: [[783, 604, "레인저", 2, 2, 3], [784, 1118, "다크 엘프 암살자", 2, 2, 3]] },
  { heroId: 79, blob: '939b5545c7aafc4b5e806435b54dcc7414f6cce2',
    sha256: 'ee0a595dd557f167686463c6ddb08fa652bc71e22722364f5a73486997c5ef42',
    cards: [[793, 355, "사쿠라 전용 광무", 1, 2, 4], [794, 217, "파사의 혈통", 1, 2, 3]] },
];

const followingDisplayPages = [
  { heroId: 80, blob: '2a26af3261e8faa343ba5e63fd1210385edd9a33',
    sha256: 'f2078af5660570ad21c4a90c69b1538139d0affa3cdf84766de4de276f2b6557',
    cards: [[803, 357, "스미레 전용 광무", 1, 2, 4], [804, 110, "봉황의 춤", 1, 2, 3]] },
  { heroId: 81, blob: '8655cdf2007ec3107b674fbb7a884ae41acd4ed0',
    sha256: '985cda43012846d249359478b0b2a20f97bd098446b96126412a8b1f04c88cd6',
    cards: [[813, 828, "초능력 소녀", 2, 2, 3], [814, 359, "아이리스 전용 광무", 2, 2, 4]] },
  { heroId: 82, blob: 'd83add1a32b66779326e26d33a4774665f25f660',
    sha256: '326a192408ea62ad7dbb3b8eb3ab6b97d1927b758382fa8ae2a26e7ba0b14a64',
    cards: [[823, 832, "영계탐정", 1, 2, 3], [824, 1019, "마족의 왕", 1, 2, 3]] },
  { heroId: 83, blob: '5e12564b1adb1611831548d38989a8904ea4536f',
    sha256: '0130e21ec24e61b7598a7b4fd3f9819ee6c030016d09e0223b178a20d8ab66b0',
    cards: [[833, 1111, "사안사", 2, 2, 3], [834, 1021, "사왕염살", 2, 2, 3]] },
  { heroId: 84, blob: '20b359aa63c5f511680aa5c2d1ddd45c2cca44c0',
    sha256: 'bbbf68392bf33c6e5fc443c19f194452961b258047e01b3936491321aac0d2e8',
    cards: [[843, 1024, "전생의 힘", 2, 2, 3], [844, 718, "마계의 장미", 2, 4, 3]] },
  { heroId: 85, blob: 'ef317f8e9d699f26587fcd59293b6cc58d81955b',
    sha256: 'ef27975a09389b8f13fa29b43bfe154b65d4925842ed54963faa662e98b88ae8',
    cards: [[853, 1026, "파워 100%", 1, 1, 5], [854, 362, "무기 형태 · 검", 1, 1, 5]] },
  { heroId: 86, blob: '7f7e17f3500cc3a7e1aaeffce6a616a8d6da9560',
    sha256: 'de95ffa2da64d095f1c89a71fbc98c8860ebf2b4307c07261fc4227ff028d5d9',
    cards: [[863, 224, "차원도 각성자", 1, 2, 3], [864, 112, "불굴의 파이터", 1, 2, 3]] },
  { heroId: 87, blob: 'db97c133b027dd77d7a28dc99cdf2e24c1eafeb7',
    sha256: 'f8f389606d90eb2086e5821a2b2589a991036ec74448d3521be7c60adee90ed5',
    cards: [[874, 226, "엠프리스", 1, 2, 3], [875, 204, "소드 마스터", 1, 2, 3]] },
  { heroId: 88, blob: '5ac683a3a479d857f8bac73f113f4196b5ef6235',
    sha256: 'a8cb58d7fb3b119c0929d5e420d7c106c1d2b3f59d154c3ebab8e8c6085ddfbd',
    cards: [[883, 613, "울프 마스터", 2, 1, 5], [884, 604, "레인저", 2, 2, 3]] },
  { heroId: 91, blob: 'a46d927bec89d370138ad70871d3f9a250c71290',
    sha256: '89b4c2e65409302b0b9f9b4f6a9ba66bacfb55cefdb9199fa86a8d810f94f47a',
    cards: [[914, 115, "할버드 마스터", 1, 2, 3], [915, 809, "템플러", 1, 2, 3]] },
  { heroId: 92, blob: 'f2dae05b67f2fab829fe038cb03ae42beeeafb78',
    sha256: '02e6c0193401f048ff863ebbac57b4eb17a19957bcd2b7bf6b716663ed885539',
    cards: [[924, 810, "세인트", 2, 2, 3], [925, 704, "위저드", 2, 2, 3]] },
  { heroId: 93, blob: '24303883d04f3c48e6c7de414eaf5f839ec7176a',
    sha256: '4516f2a75262b097bb5f0c72008ef6f25ffb3f29fde182a9b400375caf16e2dd',
    cards: [[933, 365, "위저드 나이트 마스터", 1, 1, 5], [934, 352, "유니콘 마스터", 2, 1, 5]] },
  { heroId: 94, blob: 'b96dd77822d264df22c421383373ad19ce74357a',
    sha256: '86ce3f29e7fd6937334e53a50845947dbb53d5ed76b76584207e59f018e9073c',
    cards: [[943, 722, "시카의 초혼사", 2, 2, 3], [944, 367, "시카의 성녀", 1, 1, 5]] },
  { heroId: 95, blob: 'cdee5c42f580e3d6b89611875cd6d92070b76b77',
    sha256: '064d5f0d990d4d79f513738ab549b229f39bc13cb9fd014a861f74096e711a75',
    cards: [[953, 1105, "하이 마스터", 2, 2, 3], [954, 1116, "쉐도우 나이트 마스터", 2, 1, 5]] },
  { heroId: 96, blob: 'a475c2fde77f17955973473b32681ff64a30117f',
    sha256: 'ae51e6347e7189c0f529ef5d0f71cb60e6c7d39f9d60b884a3f7fb0870bb7dc3',
    cards: [[963, 704, "위저드", 2, 2, 3], [964, 813, "프린세스", 2, 2, 3]] },
  { heroId: 97, blob: 'd0fb8bf999bd0999a1e9e42add9091629da1efe2',
    sha256: 'c879c25601218f3a2fc827f7d0e099b56b95fc01694c2e2d800636a23c62cce6',
    cards: [[973, 105, "로열 가디언", 1, 2, 3], [974, 503, "서펜트 마스터", 1, 3, 3]] },
  { heroId: 98, blob: 'ffbbed14cd287483d6ac31f1c14bce0c0a17410d',
    sha256: 'e7b7103011dad9163d0b031cdd988d73c914cd93b8abb22b5f7fc48d0c131144',
    cards: [[983, 1037, "사신의 날개", 1, 4, 5], [984, 411, "비취 수정 기사단장", 1, 4, 5]] },
  { heroId: 99, blob: 'f04b9a97dadbe9cc018dfd69e1f854e592ce7c04',
    sha256: '295204aa56d50b690f13b3e5b9e30b913772bb8e6b881909e3621ea01be09982',
    cards: [[993, 236, "염검의 사령관", 1, 2, 3], [994, 719, "화염수정 마법사", 1, 2, 3]] },
  { heroId: 100, blob: '975cba55fd79123d8b5cb3b5d0031c9abcaaa785',
    sha256: 'd3944c719f9102aeb5ef4def07e9cb6b6aa62ce9b43e63fda53003035b55a49e',
    cards: [[1003, 843, "영광의 성녀", 2, 4, 3], [1004, 735, "수정 여왕", 2, 4, 3]] },
  { heroId: 101, blob: '657fc24de2ff45c8eba7e774f6139e9362a3e352',
    sha256: '072b9e20340b40c26091dd8b8718a411c711b9561a2aa58624077261bcec39e4',
    cards: [[1013, 307, "스트라이크 마스터", 1, 1, 5], [1014, 306, "로열 나이트", 1, 1, 5]] },
  { heroId: 102, blob: '648da1f0510f65d319a455f30d7466b8889d8d93',
    sha256: 'e9a035ee50bcdc8f4e85cab0a2e7e5c5b8bcc0da612d85eab611fbdabcee1af3',
    cards: [[1023, 704, "위저드", 2, 2, 3], [1024, 840, "대현자", 2, 2, 3]] },
  { heroId: 103, blob: '9538588d13a232b994d87a7d494268bd443eb2d3',
    sha256: 'e940859264cfd8d718a7c539296a761a7ac285522f8e029d67c7fc5628aaf6ee',
    cards: [[1033, 615, "파멸의 날개", 2, 4, 3], [1034, 207, "검성", 1, 2, 3]] },
  { heroId: 104, blob: '47a8ca4f7759bfeb1f9a37a374dfcd480b990128',
    sha256: '4ef1b84eb87db2573e7357a0a3b0154bb73acbe988069d652c68748e942a794e',
    cards: [[1043, 204, "소드 마스터", 1, 2, 3], [1044, 123, "에머시스트 마스터", 1, 2, 3]] },
  { heroId: 105, blob: '26270bbc2ed771c8a6166ff8499bd7082bed0649',
    sha256: '1767a63773e5081c7fd5899ba89027f1bb2157869ff7aa780a23421abea558c8',
    cards: [[1053, 823, "아바탈", 2, 2, 3], [1054, 704, "위저드", 2, 2, 3]] },
  { heroId: 106, blob: '3673426d40753ae36592a5d32b93337cbf3e0fcf',
    sha256: 'f0273ee08798b193c22b900d63019c033b6a38be14001cea3da28fd6691f1ba7',
    cards: [[1063, 214, "배틀 마스터", 1, 2, 3], [1064, 1046, "궁극의 클론", 1, 4, 3]] },
  { heroId: 108, blob: '8ad1c542fee2a8627ed17f562f82490b3378f533',
    sha256: 'cb636fd0932f2a1966b117ae8913cf833b01336153838985d848da05957491c7',
    cards: [[1083, 743, "디스페어 메이지", 2, 4, 3], [1084, 1040, "사신", 2, 4, 3]] },
  { heroId: 109, blob: '000f6701b9590bd95c2e668b72b93fa62748562d',
    sha256: '4863d60cfaa69a11d4ffdd0b3f5964758acd081b3af4b1952a3d360bf8002e25',
    cards: [[1093, 826, "군사", 2, 2, 3], [1094, 707, "허미트", 2, 2, 3]] },
  { heroId: 110, blob: '92f5466e8ef23211f406e24a48009d57c9de0e82',
    sha256: '121e88fdd0a1fdc91176c51890551de2db88e2eebd26e70f7663706ea5e71bac',
    cards: [[1104, 405, "드래곤 마스터", 1, 4, 5], [1105, 205, "엠퍼러", 1, 2, 3]] },
  { heroId: 111, blob: 'ef2afe2b85f2d69254e4bfe16b981d33464a7096',
    sha256: '84891f3d7b0f34498db376a806af67ce4c7637a4d6883674331f880d7cc72e1a',
    cards: [[1114, 810, "세인트", 2, 2, 3], [1115, 727, "로열 메이드", 2, 2, 3]] },
  { heroId: 112, blob: '57e7734ca62d4c7715be05aff74659b04556d15e',
    sha256: 'e1eaed610c50f513731c0eb1aa41683e4b52912f95c48f90b0c4a11eab7db8dd',
    cards: [[1124, 240, "방랑 군사", 1, 2, 3], [1125, 412, "홀리 페가수스 나이트", 1, 4, 5]] },
];

const sourcePins = [
  { path: 'data/configdata/ConfigDataHeroInfo.json', bytes: 16894185, records: 28789,
    blob: '728daab3370f0c7779449663ea02e638677944d4', sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b' },
  { path: 'data/configdata/ConfigDataJobConnectionInfo.json', bytes: 11498868, records: 30066,
    blob: 'cdad8d6fda6edd30c92fbcda53e0f63af1903139', sha256: '990009e6d751920173a7ec5aea47a8c89954aa7dacb7ef13c9ab40bbc6b6bb3a' },
  { path: 'data/configdata/ConfigDataJobInfo.json', bytes: 2424034, records: 3295,
    blob: '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133', sha256: '2e522fc464549cfe7ed1f5974e166b3952fa7398e07d0610ec2a90b950e094cf' },
];

const relationEvidence = new Map([
  [3, 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json'],
  [4, 'evidence/source/jobs/hero-job-connection-presentation-hero-4.v1.json'],
  [5, 'evidence/source/jobs/hero-job-connection-slice.v1.json'],
  [6, 'evidence/source/jobs/hero-job-connection-slice.v1.json'],
  [7, 'evidence/source/jobs/hero-job-connection-presentation-hero-7.v1.json'],
  [8, 'evidence/source/jobs/hero-job-connection-slice.v1.json'],
  [9, 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json'],
  [10, 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json'],
  [11, 'evidence/source/jobs/hero-job-connection-presentation-hero-11.v1.json'],
  [12, 'evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json'],
  [13, 'evidence/source/jobs/hero-job-connection-presentation-hero-13.v1.json'],
  [14, 'evidence/source/jobs/hero-job-connection-presentation-hero-14.v1.json'],
  ...[17, 18, 19, 20, 21].map(id => [id, 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json']),
  ...[22, 23, 24, 30, 31, 34, 35, 36, 38, 39].map(id => [id, 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json']),
  [25, 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json'],
  [26, 'evidence/source/jobs/hero-job-connection-presentation-hero-26.v1.json'],
  [27, 'evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json'],
  [28, 'evidence/source/jobs/hero-job-connection-expansion.v1.json'],
  [29, 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json'],
  [32, 'evidence/source/jobs/hero-job-connection-expansion.v1.json'],
  [33, 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json'],
  [37, 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json'],
  [40, 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json'],
  [52, 'evidence/source/jobs/hero-job-connection-expansion.v1.json'],
  [53, 'evidence/source/jobs/hero-job-connection-expansion.v1.json'],
  [55, 'evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json'],
  [56, 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json'],
  [60, 'evidence/source/jobs/hero-job-connection-presentation-hero-60.v1.json'],
  [67, 'evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json'],
  [89, 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json'],
  ...[41, 42, 43, 44, 45, 47, 48, 49, 51, 54, 57, 58, 59, 61, 62, 63, 64, 65, 66, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79].map(id => [id, 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json']),
  ...[80, 81, 82, 83, 84, 85, 86, 87, 88, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 108, 109, 110, 111, 112].map(id => [id, 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json']),
]);

const [owner, evidence, nextEvidence, finalEvidence, normalEvidence, expandedEvidence, trialEvidence, followingEvidence, registry, relations, liana, lance] = await Promise.all(
  [ownerPath, evidencePath, nextEvidencePath, finalEvidencePath, normalEvidencePath, expandedEvidencePath, trialEvidencePath, followingEvidencePath, registryPath, relationsPath, lianaPath, lancePath].map(read)
);
const sharedKeys = new Set([
  ...liana.records.map(row => row.heroId + '/' + row.connectionId),
  ...lance.rows.map(row => lance.heroId + '/' + row.connectionId),
]);
assert.deepEqual([...sharedKeys].sort(), ['15/154', '15/155', '16/164', '16/165']);

function validate(candidate, excerpts, nextExcerpts, finalExcerpts, normalExcerpts, expandedExcerpts, trialExcerpts, followingExcerpts) {
  const { records, ...ownerHeader } = candidate;
  assert.deepEqual(ownerHeader, {
    schemaVersion: 1,
    scope: 'Heroes 3–14, 17–45, 47–49, 51–67, 69–89, 91–106, and 108–112 displayed normal final jobs: base attack distance, movement type and movement points only.',
  });
  validateBatch(records.slice(0, sourceRows.length), excerpts, evidencePath, sourceRows, displayPages);
  const finalStart = sourceRows.length + nextSourceRows.length;
  validateBatch(records.slice(sourceRows.length, finalStart), nextExcerpts, nextEvidencePath, nextSourceRows, nextDisplayPages);
  const normalStart = finalStart + finalSourceRows.length;
  validateBatch(records.slice(finalStart, normalStart), finalExcerpts, finalEvidencePath, finalSourceRows, finalDisplayPages);
  const expandedStart = normalStart + normalSourceRows.length;
  validateBatch(records.slice(normalStart, expandedStart), normalExcerpts, normalEvidencePath, normalSourceRows, normalDisplayPages);
  const trialStart = expandedStart + expandedSourceRows.length;
  validateBatch(records.slice(expandedStart, trialStart), expandedExcerpts, expandedEvidencePath, expandedSourceRows, expandedDisplayPages);
  const followingStart = trialStart + trialSourceRows.length;
  validateBatch(records.slice(trialStart, followingStart), trialExcerpts, trialEvidencePath, trialSourceRows, trialDisplayPages);
  validateBatch(records.slice(followingStart), followingExcerpts, followingEvidencePath, followingSourceRows, followingDisplayPages);
}

function validateBatch(records, excerpts, path, expectedRows, expectedPages) {
  const { records: raw, display, source, ...header } = excerpts;
  assert.deepEqual(header, { schemaVersion: 1 });

  const ownerKeys = records.map(row => row.heroId + '/' + row.connectionId);
  const rawKeys = raw.map(row => row.hero.ID + '/' + row.connection.fields.ID);
  assert.ok(![...ownerKeys, ...rawKeys].some(key => sharedKeys.has(key)), 'Existing public contract key overlap');
  const displayKeys = expectedPages.flatMap(page =>
    page.cards.map(([connection]) => page.heroId + '/' + connection)).sort();
  assert.deepEqual([...ownerKeys].sort(), displayKeys, 'Normal final display key mismatch');
  assert.deepEqual([...rawKeys].sort(), displayKeys, 'Normal final display key mismatch');
  const { pages, ...deployment } = display;
  assert.deepEqual(pages.map(page => [page.heroId, page.cards.map(card => card.attributes['data-job-connection-id'])]),
    expectedPages.map(page => [page.heroId, page.cards.map(([connection]) => String(connection))]),
    'Normal final display key mismatch');
  const expectedOrder = expectedRows.map(([hero, , , connection]) => hero + '/' + connection);
  assert.deepEqual(ownerKeys, expectedOrder, 'Mobility owner order mismatch');
  assert.deepEqual(rawKeys, expectedOrder, 'Mobility evidence order mismatch');

  assert.deepEqual(source, {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c', files: sourcePins,
  });
  assert.deepEqual(deployment, {
    commit: 'f80ba567a418298ce5727b655448a37cae26dd81', deployment: 6569516056, status: 18626584143,
    renderer: { path: 'assets/heroes_._heroId-BIcWeId-.js', blob: '37f6607b18a5eb0e1368bb524cc977254ff344d2',
      sha256: 'e0de90914c447869a79a0e3f0ce2b574980c78e35e3cb80680ef963a05774f5d' },
    layouts: ['wide', 'medium', 'narrow'],
  });
  for (const [i, pinned] of expectedPages.entries()) {
    const { cards, ...page } = pages[i];
    assert.deepEqual(page, { heroId: pinned.heroId, path: 'heroes/' + pinned.heroId + '/index.html',
      mode: 'normal', blob: pinned.blob, sha256: pinned.sha256 });
  }

  for (const [i, [heroId, heroIndex, slot, connectionId, connectionIndex, jobId, jobIndex,
    attackDistance, moveType, movePoint, registryIndex, relationIndex]] of expectedRows.entries()) {
    const { hero, connection, job, ...links } = raw[i];
    assert.deepEqual(hero, { index: heroIndex, ID: heroId, UseableJobConnections_ID: { slot, value: connectionId } },
      'Hero source attribution mismatch');
    assert.deepEqual([connection.fields.ID, connection.index], [connectionId, connectionIndex], 'Connection physical row attribution mismatch');
    assert.deepEqual([job.fields.ID, job.index], [jobId, jobIndex], 'Job physical row attribution mismatch');
    assert.deepEqual(connection, { index: connectionIndex, fields: { ID: connectionId, Job_ID: jobId, IsJobOpen: true } });
    const values = { BF_AttackDistance: attackDistance, MoveType: moveType, BF_MovePoint: movePoint };
    assert.deepEqual(job, { index: jobIndex, fields: { ID: jobId, Rank: 4, ...values } });

    const relationProvenance = relationEvidence.get(heroId) + '#heroId=' + heroId + '&connectionId=' + connectionId;
    assert.equal(registry.records[registryIndex].heroId, heroId);
    assert.deepEqual(relations.records[relationIndex], { heroId, jobId, provenance: relationProvenance });
    assert.deepEqual(links, { registry: registryPath + '#/records/' + registryIndex + '/heroId',
      relation: relationsPath + '#/records/' + relationIndex, relationProvenance }, 'Target relation attribution mismatch');
    assert.deepEqual(records[i], { heroId, connectionId, jobId, ...values, provenance: path + '#/records/' + i });
  }

  for (const [i, page] of expectedPages.entries()) {
    for (const [cardIndex, [connectionId, jobId, name, range, type, points]] of page.cards.entries()) {
      const card = pages[i].cards[cardIndex];
      assert.deepEqual(card, { name, attributes: {
        'data-job-connection-id': String(connectionId), 'data-job-id': String(jobId), 'data-job-rank': '4',
        'data-basic-attack-range': String(range), 'data-move-type': String(type), 'data-move-point': String(points),
      }, mobilityBlock: true });
      const row = records.find(r => r.heroId === page.heroId && r.connectionId === connectionId);
      assert.deepEqual([row.jobId, row.BF_AttackDistance, row.MoveType, row.BF_MovePoint], [jobId, range, type, points]);
    }
  }
}

const deepMismatch = (actual, expected) => error =>
  error instanceof assert.AssertionError
  && error.code === 'ERR_ASSERTION'
  && error.operator === 'deepStrictEqual'
  && isDeepStrictEqual(error.actual, actual)
  && isDeepStrictEqual(error.expected, expected);

function rejects(change, matcher) {
  const candidate = structuredClone(owner);
  const excerpts = structuredClone(evidence);
  const nextExcerpts = structuredClone(nextEvidence);
  const finalExcerpts = structuredClone(finalEvidence);
  const normalExcerpts = structuredClone(normalEvidence);
  const expandedExcerpts = structuredClone(expandedEvidence);
  const trialExcerpts = structuredClone(trialEvidence);
  const followingExcerpts = structuredClone(followingEvidence);
  change(candidate, excerpts, nextExcerpts, finalExcerpts, normalExcerpts, expandedExcerpts, trialExcerpts, followingExcerpts);
  assert.throws(() => validate(candidate, excerpts, nextExcerpts, finalExcerpts, normalExcerpts, expandedExcerpts, trialExcerpts, followingExcerpts), error => {
    const first = error.message.split('\n')[0];
    if (typeof matcher === 'function') {
      if (matcher(error) !== true) return false;
    } else {
      assert.equal(first, matcher);
    }
    process.stdout.write('Rejected: ' + first + '\n');
    return true;
  });
}

validate(owner, evidence, nextEvidence, finalEvidence, normalEvidence, expandedEvidence, trialEvidence, followingEvidence);
assert.equal(expandedEvidence.records.length, 17);
assert.equal(new Set(expandedEvidence.records.map(row => row.hero.ID)).size, 10);
assert.equal(trialEvidence.records.length, 53);
assert.equal(new Set(trialEvidence.records.map(row => row.hero.ID)).size, 30);
assert.equal(followingEvidence.records.length, 60);
assert.equal(new Set(followingEvidence.records.map(row => row.hero.ID)).size, 30);
assert.equal(owner.records.length, 195);
assert.equal(new Set(owner.records.map(row => row.heroId)).size, 103);
rejects((candidate, excerpts) => {
  // The open T3 connection is a genuine Hero 7 path with the same movement values.
  const i = candidate.records.findIndex(row => row.heroId === 7 && row.connectionId === 74);
  Object.assign(candidate.records[i], { connectionId: 71, jobId: 202 });
  const row = excerpts.records[i];
  row.hero.UseableJobConnections_ID = { slot: 0, value: 71 };
  row.connection = { index: 43, fields: { ID: 71, Job_ID: 202, IsJobOpen: true } };
  row.job.index = 46;
  Object.assign(row.job.fields, { ID: 202, Rank: 3 });
  const card = excerpts.display.pages.find(page => page.heroId === 7).cards[0];
  card.name = '소드맨';
  card.mobilityBlock = false;
  Object.assign(card.attributes, {
    'data-job-connection-id': '71', 'data-job-id': '202', 'data-job-rank': '3', 'data-basic-attack-range': '',
  });
  row.relation = relationsPath + '#/records/159';
  row.relationProvenance = relations.records[159].provenance;
  assert.deepEqual(relations.records[159], { heroId: 7, jobId: 202,
    provenance: relationEvidence.get(7) + '#heroId=7&connectionId=71' });
}, 'Normal final display key mismatch');
rejects((_, excerpts) => { excerpts.records[2].connection.index = 27; }, 'Connection physical row attribution mismatch');
rejects((_, excerpts) => { excerpts.records[2].job.index = 496; }, 'Job physical row attribution mismatch');
rejects(candidate => {
  const shared = liana.records.find(row => row.heroId === 15 && row.connectionId === 155);
  assert.equal(shared.jobId, 707);
  candidate.records[0] = { ...shared, provenance: liana.provenance };
}, 'Existing public contract key overlap');
rejects((_, __, next) => {
  next.display.pages.find(page => page.heroId === 13).cards.reverse();
}, 'Normal final display key mismatch');
rejects((_, __, next) => {
  next.records.find(row => row.connection.fields.ID === 134).job.index = 498;
}, 'Job physical row attribution mismatch');
rejects((_, __, next) => {
  // Target rows 48 and 72 share Job 810 and its values, but belong to different Heroes.
  const saint8 = next.records.find(row => row.connection.fields.ID === 84);
  const saint13 = next.records.find(row => row.connection.fields.ID === 135);
  [saint8.relation, saint13.relation] = [saint13.relation, saint8.relation];
  [saint8.relationProvenance, saint13.relationProvenance] = [saint13.relationProvenance, saint8.relationProvenance];
}, 'Target relation attribution mismatch');
rejects((candidate, _first, _second, final) => {
  const sourceIndex = final.records.findIndex(row => row.connection.fields.ID === 375);
  const targetIndex = final.records.findIndex(row => row.connection.fields.ID === 376);
  const offset = sourceRows.length + nextSourceRows.length;
  const originalPointer = candidate.records[offset + targetIndex].provenance;
  candidate.records[offset + targetIndex] = { ...candidate.records[offset + sourceIndex], provenance: originalPointer };
  final.records[targetIndex] = structuredClone(final.records[sourceIndex]);
  const cards = final.display.pages.find(page => page.heroId === 37).cards;
  assert.deepEqual(cards.map(card => card.attributes['data-job-connection-id']), ['374', '375', '376']);
  cards[2] = structuredClone(cards[1]);
}, 'Normal final display key mismatch');
rejects((_owner, _first, _second, _third, normal) => {
  const cards = normal.display.pages.find(page => page.heroId === 18).cards;
  assert.deepEqual(cards.map(card => card.attributes['data-job-connection-id']), ['185', '184']);
  [cards[0], cards[1]] = [cards[1], cards[0]];
}, 'Normal final display key mismatch');
rejects(candidate => {
  const a = candidate.records.findIndex(row => row.heroId === 20 && row.connectionId === 204);
  const b = candidate.records.findIndex(row => row.heroId === 20 && row.connectionId === 205);
  assert.deepEqual([candidate.records[a].BF_AttackDistance, candidate.records[b].BF_AttackDistance], [1, 2]);
  [candidate.records[a], candidate.records[b]] = [candidate.records[b], candidate.records[a]];
}, 'Mobility owner order mismatch');
rejects((_owner, _first, _second, _third, _fourth, expanded) => {
  const cards = expanded.display.pages.find(page => page.heroId === 30).cards;
  assert.deepEqual(cards.map(card => card.attributes['data-job-connection-id']), ['305', '304']);
  [cards[0], cards[1]] = [cards[1], cards[0]];
}, 'Normal final display key mismatch');
rejects(candidate => {
  const a = candidate.records.findIndex(row => row.heroId === 34 && row.connectionId === 344);
  const b = candidate.records.findIndex(row => row.heroId === 34 && row.connectionId === 345);
  assert.deepEqual([candidate.records[a].BF_AttackDistance, candidate.records[b].BF_AttackDistance], [1, 2]);
  [candidate.records[a], candidate.records[b]] = [candidate.records[b], candidate.records[a]];
}, 'Mobility owner order mismatch');
rejects((_owner, _first, _second, _third, _fourth, expanded) => {
  const row = expanded.records.find(row => row.hero.ID === 38 && row.connection.fields.ID === 383);
  assert.deepEqual(row.hero.UseableJobConnections_ID, { slot: 2, value: 383 });
  row.hero.UseableJobConnections_ID.slot = 3;
}, 'Hero source attribution mismatch');
rejects((_owner, _first, _second, _third, _fourth, _fifth, trial) => {
  const row = trial.records.find(row => row.hero.ID === 79 && row.connection.fields.ID === 793);
  row.job.fields.BF_MovePoint = 3;
}, deepMismatch(
  { index: 202, fields: { ID: 355, Rank: 4, BF_AttackDistance: 1, MoveType: 2, BF_MovePoint: 3 } },
  { index: 202, fields: { ID: 355, Rank: 4, BF_AttackDistance: 1, MoveType: 2, BF_MovePoint: 4 } },
));

const card753 = range => ({
  name: '엘프 소드 마스터',
  attributes: {
    'data-job-connection-id': '753',
    'data-job-id': '229',
    'data-job-rank': '4',
    'data-basic-attack-range': range,
    'data-move-type': '2',
    'data-move-point': '3',
  },
  mobilityBlock: true,
});
rejects((_owner, _first, _second, _third, _fourth, _fifth, trial) => {
  const cards = trial.display.pages.find(page => page.heroId === 75).cards;
  assert.deepEqual(cards.map(card => card.attributes['data-job-connection-id']), ['753', '754']);
  const [first, second] = cards.map(card => card.attributes);
  const range = 'data-basic-attack-range';
  [first[range], second[range]] = [second[range], first[range]];
}, deepMismatch(card753('2'), card753('1')));

const expectedCardOrder = followingDisplayPages.map(page =>
  [page.heroId, page.cards.map(([connection]) => String(connection))]);
const swappedCardOrder = expectedCardOrder.map(([heroId, ids]) =>
  [heroId, heroId === 92 ? ['925', '924'] : ids]);
rejects((...inputs) => {
  const cards = inputs.at(-1).display.pages.find(page => page.heroId === 92).cards;
  cards.reverse();
}, error => error.message.split('\n')[0] === 'Normal final display key mismatch'
  && deepMismatch(swappedCardOrder, expectedCardOrder)(error));

rejects((...inputs) => {
  const rows = inputs.at(-1).records;
  const row = rows.find(row => row.hero.ID === 92 && row.connection.fields.ID === 925);
  const other = rows.find(row => row.hero.ID === 96 && row.connection.fields.ID === 963);
  row.relation = other.relation;
  row.relationProvenance = other.relationProvenance;
}, 'Target relation attribution mismatch');

rejects((...inputs) => {
  const row = inputs.at(-1).records.find(row => row.hero.ID === 80 && row.connection.fields.ID === 803);
  row.job.fields.BF_MovePoint = 3;
}, deepMismatch(
  { index: 204, fields: { ID: 357, Rank: 4, BF_AttackDistance: 1, MoveType: 2, BF_MovePoint: 3 } },
  { index: 204, fields: { ID: 357, Rank: 4, BF_AttackDistance: 1, MoveType: 2, BF_MovePoint: 4 } },
));

const card933 = range => ({
  name: '위저드 나이트 마스터',
  attributes: {
    'data-job-connection-id': '933', 'data-job-id': '365', 'data-job-rank': '4',
    'data-basic-attack-range': range, 'data-move-type': '1', 'data-move-point': '5',
  },
  mobilityBlock: true,
});
rejects((...inputs) => {
  const cards = inputs.at(-1).display.pages.find(page => page.heroId === 93).cards;
  assert.deepEqual(cards.map(card => card.attributes['data-job-connection-id']), ['933', '934']);
  const [first, second] = cards.map(card => card.attributes);
  const range = 'data-basic-attack-range';
  [first[range], second[range]] = [second[range], first[range]];
}, deepMismatch(card933('2'), card933('1')));

process.stdout.write('Final-job base mobility: PASS (103 Heroes, 195 paths, 19 rejection cases)\n');
