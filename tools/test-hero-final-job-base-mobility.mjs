import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const ownerPath = 'canonical/hero-final-job-base-mobility.v1.json';
const evidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-3-4-5-6-7.v1.json';
const nextEvidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-8-14-25-27.v1.json';
const finalEvidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-28-89.v1.json';
const normalEvidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-17-21.v1.json';
const expandedEvidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-22-24-30-31-34-36-38-39.v1.json';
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
]);

const [owner, evidence, nextEvidence, finalEvidence, normalEvidence, expandedEvidence, registry, relations, liana, lance] = await Promise.all(
  [ownerPath, evidencePath, nextEvidencePath, finalEvidencePath, normalEvidencePath, expandedEvidencePath, registryPath, relationsPath, lianaPath, lancePath].map(read)
);
const sharedKeys = new Set([
  ...liana.records.map(row => row.heroId + '/' + row.connectionId),
  ...lance.rows.map(row => lance.heroId + '/' + row.connectionId),
]);
assert.deepEqual([...sharedKeys].sort(), ['15/154', '15/155', '16/164', '16/165']);

function validate(candidate, excerpts, nextExcerpts, finalExcerpts, normalExcerpts, expandedExcerpts) {
  const { records, ...ownerHeader } = candidate;
  assert.deepEqual(ownerHeader, {
    schemaVersion: 1,
    scope: 'Heroes 3–14, 17–40, 52, 53, 55, 56, 60, 67, and 89 displayed normal final jobs: base attack distance, movement type and movement points only.',
  });
  validateBatch(records.slice(0, sourceRows.length), excerpts, evidencePath, sourceRows, displayPages);
  const finalStart = sourceRows.length + nextSourceRows.length;
  validateBatch(records.slice(sourceRows.length, finalStart), nextExcerpts, nextEvidencePath, nextSourceRows, nextDisplayPages);
  const normalStart = finalStart + finalSourceRows.length;
  validateBatch(records.slice(finalStart, normalStart), finalExcerpts, finalEvidencePath, finalSourceRows, finalDisplayPages);
  const expandedStart = normalStart + normalSourceRows.length;
  validateBatch(records.slice(normalStart, expandedStart), normalExcerpts, normalEvidencePath, normalSourceRows, normalDisplayPages);
  validateBatch(records.slice(expandedStart), expandedExcerpts, expandedEvidencePath, expandedSourceRows, expandedDisplayPages);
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

function rejects(change, message) {
  const candidate = structuredClone(owner);
  const excerpts = structuredClone(evidence);
  const nextExcerpts = structuredClone(nextEvidence);
  const finalExcerpts = structuredClone(finalEvidence);
  const normalExcerpts = structuredClone(normalEvidence);
  const expandedExcerpts = structuredClone(expandedEvidence);
  change(candidate, excerpts, nextExcerpts, finalExcerpts, normalExcerpts, expandedExcerpts);
  assert.throws(() => validate(candidate, excerpts, nextExcerpts, finalExcerpts, normalExcerpts, expandedExcerpts), error => {
    const first = error.message.split('\n')[0];
    assert.equal(first, message);
    process.stdout.write('Rejected: ' + first + '\n');
    return true;
  });
}

validate(owner, evidence, nextEvidence, finalEvidence, normalEvidence, expandedEvidence);
assert.equal(expandedEvidence.records.length, 17);
assert.equal(new Set(expandedEvidence.records.map(row => row.hero.ID)).size, 10);
assert.equal(owner.records.length, 82);
assert.equal(new Set(owner.records.map(row => row.heroId)).size, 43);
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
process.stdout.write('Final-job base mobility: PASS (43 Heroes, 82 paths, 13 rejection cases)\n');
