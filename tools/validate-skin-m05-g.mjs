import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { skinAssetPathFromPublicUrl } from '../skin-asset-publication-contract.mjs';

const same = (a, b, label) => assert.deepEqual(a, b, label);
const read = async (root, path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));

const NATIVE_SKIN_IDS = [301, 401, 402, 499, 405];
const NATIVE_SKIN_DIR = 'assets/skin-admissions/native-type4-pilot5';
const NATIVE_SKIN_EVIDENCE = 'evidence/assets/skin-native-type4-source-pilot5.v1.json';
const NATIVE_SKIN_EVIDENCE_SHA256 = 'e704e9ecd675eec557464eaf0ad5f9f76aade513461a8df248c319839268bd67';
const NATIVE_BINDINGS = {
  301: [3, 1, 301, 3, "Spine/Char/Grenier_ABS/Grenier_Skin_Prefab.prefab"],
  401: [4, 1, 401, 4, "Spine/Char/Aimeeda_ABS/Aimeeda_Skin01_Prefab.prefab"],
  402: [4, 2, 402, 4, "Spine/Char/Aimeeda_ABS/Aimeeda_Skin02_Prefab.prefab"],
  499: [4, 4, 499, 4, "Spine/Char/Aimeeda_ABS/Aimeeda_Skin04_Prefab.prefab"],
  405: [4, 5, 405, 4, "Spine/Char/Aimeeda_ABS/Aimeeda_Skin05_Prefab.prefab"],
};

const DIRECT_NATIVE_SKIN = {
  ids: [501, 502, 503, 504, 701, 703, 801, 802, 899, 804, 806, 901, 903, 1001, 1003, 1101, 1102, 1103, 1201, 1205, 1301, 1499, 1404, 1407, 1501, 1503, 1504, 1505, 1801, 1899, 2002, 2501, 2503, 2504, 2602, 2603, 2604, 2605, 2701, 2802, 2899, 2805, 2901, 2903, 2904, 2905, 3001, 3103, 3303, 3601, 3799, 3902, 4801, 4901, 4902, 5102, 5199, 5103, 5104, 5105, 5299, 5203, 5204, 5404, 5503],
  directory: 'assets/skin-admissions/native-type4-direct65',
  evidencePath: 'evidence/assets/skin-native-type4-source-direct65.v1.json',
  evidenceSHA256: '4942e036d5f4bfbc2bd97ade8ad64c115418cb0f5d9aa28fcb757651758107e8',
  bindings: {
    501: [5, 1, 501, 5, "Spine/Char/Chris_ABS/Chris_Skin_Prefab.prefab"],
    502: [5, 2, 502, 5, "Spine/Char/Chris_ABS/Chris_Skin02_Prefab.prefab"],
    503: [5, 3, 503, 5, "Spine/Char/Chris_ABS/Chris_Skin03_Prefab.prefab"],
    504: [5, 4, 504, 5, "Spine/Char/Chris_ABS/Chris_Skin04_Prefab.prefab"],
    701: [7, 1, 701, 7, "Spine/Char/Bernhardt_ABS/Bernhardt_skin_Prefab.prefab"],
    703: [7, 3, 703, 7, "Spine/Char/Bernhardt_ABS/Bernhart_Skin03_Prefab.prefab"],
    801: [8, 1, 801, 8, "Spine/Char/Lana_ABS/Lana_Skin_Prefab.prefab"],
    802: [8, 2, 802, 8, "Spine/Char/Lana_ABS/Lana_Skin3_Prefab.prefab"],
    899: [8, 4, 899, 8, "Spine/Char/Lana_ABS/Lana_Skin4_Prefab.prefab"],
    804: [8, 5, 804, 8, "Spine/Char/Lana_ABS/Lana_Skin5_Prefab.prefab"],
    806: [8, 7, 806, 8, "Spine/Char/Lana_ABS/Lana_Skin7_Prefab.prefab"],
    901: [9, 1, 901, 9, "Spine/Char/Bozel_ABS/Bozel_Skin_Prefab.prefab"],
    903: [9, 3, 903, 9, "Spine/Char/Bozel_ABS/Bozel_Skin03_Prefab.prefab"],
    1001: [10, 1, 1001, 10, "Spine/Char/Ledin_ABS/Ledin_Skin_Prefab.prefab"],
    1003: [10, 3, 1003, 10, "Spine/Char/Ledin_ABS/Ledin_Skin03_Prefab.prefab"],
    1101: [11, 1, 1101, 11, "Spine/Char/Nahm_ABS/Nahm_Skin02_Prefab.prefab"],
    1102: [11, 2, 1102, 11, "Spine/Char/Nahm_ABS/Nahm_Skin_Prefab.prefab"],
    1103: [11, 3, 1103, 11, "Spine/Char/Nahm_ABS/Nahm_Skin03_Prefab.prefab"],
    1201: [12, 1, 1201, 12, "Spine/Char/Elwin_ABS/Elwin_Skin_Prefab.prefab"],
    1205: [12, 5, 1205, 12, "Spine/Char/Elwin_ABS/Elwin_Skin05_Prefab.prefab"],
    1301: [13, 1, 1301, 13, "Spine/Char/Hein_ABS/Hein_Skin_Prefab.prefab"],
    1499: [14, 3, 1499, 14, "Spine/Char/Sherry_ABS/Sherry_Skin05_Prefab.prefab"],
    1404: [14, 4, 1404, 14, "Spine/Char/Sherry_ABS/Sherry_Skin06_Prefab.prefab"],
    1407: [14, 7, 1407, 14, "Spine/Char/Sherry_ABS/Sherry_Skin09_Prefab.prefab"],
    1501: [15, 1, 1501, 15, "Spine/Char/Riana_ABS/Riana_Skin_Prefab.prefab"],
    1503: [15, 3, 1503, 15, "Spine/Char/Riana_ABS/Riana_Skin03_Prefab.prefab"],
    1504: [15, 4, 1504, 15, "Spine/Char/Riana_ABS/Riana_SkinKFC_Prefab.prefab"],
    1505: [15, 5, 1505, 15, "Spine/Char/Riana_ABS/Riana_Skin04_Prefab.prefab"],
    1801: [18, 1, 1801, 18, "Spine/Char/Imelda_ABS/Imelda_Skin_Prefab.prefab"],
    1899: [18, 2, 1899, 18, "Spine/Char/Imelda_ABS/Imelda_Skin02_Prefab.prefab"],
    2002: [20, 2, 2002, 20, "Spine/Char/Sonia_ABS/Sonia_Skin02_Prefab.prefab"],
    2501: [25, 1, 2501, 25, "Spine/Char/Alutemurat_ABS/Alutemurat_Skin_Prefab.prefab"],
    2503: [25, 3, 2503, 25, "Spine/Char/Alutemurat_ABS/Alutemurat_Skin03_Prefab.prefab"],
    2504: [25, 4, 2504, 25, "Spine/Char/Alutemurat_ABS/Alutemurat_Skin04_Prefab.prefab"],
    2602: [26, 2, 2602, 26, "Spine/Char/Luna_ABS/Luna_Skin02_Prefab.prefab"],
    2603: [26, 3, 2603, 26, "Spine/Char/Luna_ABS/Luna_Skin03_Prefab.prefab"],
    2604: [26, 4, 2604, 26, "Spine/Char/Luna_ABS/Luna_Skin05_Prefab.prefab"],
    2605: [26, 5, 2605, 26, "Spine/Char/Luna_ABS/Luna_Skin06_Prefab.prefab"],
    2701: [27, 1, 2701, 27, "Spine/Char/Dehault_ABS/Dehault_Skin_Prefab.prefab"],
    2802: [28, 2, 2802, 28, "Spine/Char/Zalrahda_ABS/Zalrahda_Skin02_Prefab.prefab"],
    2899: [28, 5, 2899, 28, "Spine/Char/Zalrahda_ABS/Zalrahda_Skin04_Prefab.prefab"],
    2805: [28, 6, 2805, 28, "Spine/Char/Zalrahda_ABS/Zalrahda_Skin06_Prefab.prefab"],
    2901: [29, 1, 2901, 29, "Spine/Char/Tialice_ABS/Tialice_Skin01_Prefab.prefab"],
    2903: [29, 3, 2903, 29, "Spine/Char/Tialice_ABS/Tialice_Skin03_Prefab.prefab"],
    2904: [29, 4, 2904, 29, "Spine/Char/Tialice_ABS/Tialice_Skin04_Prefab.prefab"],
    2905: [29, 5, 2905, 29, "Spine/Char/Tialice_ABS/Tialice_Skin05_Prefab.prefab"],
    3001: [30, 1, 3001, 30, "Spine/Char/Leafani_ABS/Leafani_Skin01_Prefab.prefab"],
    3103: [31, 3, 3103, 31, "Spine/Char/Sofia_ABS/Sofia_Skin03_Prefab.prefab"],
    3303: [33, 3, 3303, 33, "Spine/Char/Freya_ABS/Freya_Skin03_Prefab.prefab"],
    3601: [36, 1, 3601, 36, "Spine/Char/SilverWolf_ABS/SilverWolf_Skin_Prefab.prefab"],
    3799: [37, 2, 3799, 37, "Spine/Char/Zigodlla_ABS/Zigodlla_Skin02_Prefab.prefab"],
    3902: [39, 2, 3902, 39, "Spine/Char/Flakia_ABS/Flakia_Skin02_Prefab.prefab"],
    4801: [48, 1, 4801, 48, "Spine/Char/Alan_ABS/Alan_Skin01_Prefab.prefab"],
    4901: [49, 1, 4901, 49, "Spine/Char/Fana_ABS/Fana_Skin_Prefab.prefab"],
    4902: [49, 2, 4902, 49, "Spine/Char/Fana_ABS/Fana_Skin02_Prefab.prefab"],
    5102: [51, 2, 5102, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin02_Prefab.prefab"],
    5199: [51, 3, 5199, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin03_Prefab.prefab"],
    5103: [51, 4, 5103, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin04_Prefab.prefab"],
    5104: [51, 5, 5104, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin05_Prefab.prefab"],
    5105: [51, 6, 5105, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin06_Prefab.prefab"],
    5299: [52, 3, 5299, 52, "Spine/Char/Angelina_ABS/Angelina_Skin03_Prefab.prefab"],
    5203: [52, 4, 5203, 52, "Spine/Char/Angelina_ABS/Angelina_Skin04_Prefab.prefab"],
    5204: [52, 5, 5204, 52, "Spine/Char/Angelina_ABS/Angelina_Skin05_Prefab.prefab"],
    5404: [54, 4, 5404, 54, "Spine/Char/Listell_ABS/Listell_Skin04_Prefab.prefab"],
    5503: [55, 3, 5503, 55, "Spine/Char/Landius_ABS/Landius_Skin03_Prefab.prefab"],
  },
};
const PILOT_NATIVE_SKIN = {
  ids: NATIVE_SKIN_IDS,
  directory: NATIVE_SKIN_DIR,
  evidencePath: NATIVE_SKIN_EVIDENCE,
  evidenceSHA256: NATIVE_SKIN_EVIDENCE_SHA256,
  bindings: NATIVE_BINDINGS,
};
const FINAL_NATIVE_SKIN = {
  ids: [5505, 5602, 5603, 6103, 6104, 6403, 6604, 6605, 6703, 8101, 8301, 8803, 8903, 8904, 8905, 8906, 9102, 9303, 9703, 9903, 10103, 10104, 10105, 10202, 10402, 10502, 10503, 10902, 10903, 11002, 11203, 11303, 11503, 11504, 12003, 12102, 12203, 12402, 12403, 12603, 12702, 9916202, 9916502, 9916601, 9916602, 9917702, 9918503, 9918802, 9919702],
  directory: 'assets/skin-admissions/native-type4-direct49',
  evidencePath: 'evidence/assets/skin-native-type4-source-direct49.v1.json',
  evidenceSHA256: '968ca2b6afae8dc9af1d7f7c8a03ff9236123f532ec9baa75689a17b4ab0561f',
  bindings: {
    5505: [55, 5, 5505, 55, "Spine/Char/Landius_ABS/Landius_Skin05_Prefab.prefab"],
    5602: [56, 2, 5602, 56, "Spine/Char/Rachel_ABS/Rachel_Skin02_Prefab.prefab"],
    5603: [56, 3, 5603, 56, "Spine/Char/Rachel_ABS/Rachel_Skin03_Prefab.prefab"],
    6103: [61, 3, 6103, 61, "Spine/Char/Lambda_ABS/Lambda_Skin03_Prefab.prefab"],
    6104: [61, 4, 6104, 61, "Spine/Char/Lambda_ABS/Lambda_Skin04_Prefab.prefab"],
    6403: [64, 3, 6403, 64, "Spine/Char/Brenda_ABS/Brenda_Skin03_Prefab.prefab"],
    6604: [66, 4, 6604, 66, "Spine/Char/Clarett_ABS/Clarett_Skin04_Prefab.prefab"],
    6605: [66, 5, 6605, 66, "Spine/Char/Clarett_ABS/Clarett_Skin05_Prefab.prefab"],
    6703: [67, 3, 6703, 67, "Spine/Char/Omega_ABS/Omega_Skin03_Prefab.prefab"],
    8101: [81, 1, 8101, 81, "Spine/Char/Alice_ABS/Alice_Skin01_Prefab.prefab"],
    8301: [83, 1, 8301, 83, "Spine/Char/Hiei_ABS/Hiei_Skin01_Prefab.prefab"],
    8803: [88, 3, 8803, 88, "Spine/Char/Alustriel_ABS/Alustriel_Skin03_Prefab.prefab"],
    8903: [89, 3, 8903, 89, "Spine/Char/Yulia_ABS/Yulia_Skin03_Prefab.prefab"],
    8904: [89, 4, 8904, 89, "Spine/Char/Yulia_ABS/Yulia_Skin04_Prefab.prefab"],
    8905: [89, 5, 8905, 89, "Spine/Char/Yulia_ABS/Yulia_Skin05_Prefab.prefab"],
    8906: [89, 6, 8906, 89, "Spine/Char/Yulia_ABS/Yulia_Skin06_Prefab.prefab"],
    9102: [91, 2, 9102, 91, "Spine/Char/Emilia_ABS/Emilia_Skin02_Prefab.prefab"],
    9303: [93, 3, 9303, 93, "Spine/Char/MysteryKnight_ABS/MysteryKnight_Skin03_Prefab.prefab"],
    9703: [97, 3, 9703, 97, "Spine/Char/Elucia_ABS/Elucia_Skin03_Prefab.prefab"],
    9903: [99, 3, 9903, 99, "Spine/Char/Clotaire_ABS/Clotaire_Skin03_Prefab.prefab"],
    10103: [101, 3, 10103, 101, "Spine/Char/Helena_ABS/Helena_Skin03_Prefab.prefab"],
    10104: [101, 4, 10104, 101, "Spine/Char/Helena_ABS/Helena_Skin04_Prefab.prefab"],
    10105: [101, 5, 10105, 101, "Spine/Char/Helena_ABS/Helena_Skin05_Prefab.prefab"],
    10202: [102, 2, 10202, 102, "Spine/Char/MagusOfTheTree_Hero_ABS/MagusOfTheTree_Skin02_Prefab.prefab"],
    10402: [104, 2, 10402, 104, "Spine/Char/Alpha_ABS/Alpha_Skin02_Prefab.prefab"],
    10502: [105, 2, 10502, 105, "Spine/Char/Mu_ABS/Mu_Skin02_Prefab.prefab"],
    10503: [105, 3, 10503, 105, "Spine/Char/Mu_ABS/Mu_Skin03_Prefab.prefab"],
    10902: [109, 2, 10902, 109, "Spine/Char/WhiteSissi_ABS/WhiteSissi_Skin02_Prefab.prefab"],
    10903: [109, 3, 10903, 109, "Spine/Char/WhiteSissi_ABS/WhiteSissi_Skin03_Prefab.prefab"],
    11002: [110, 2, 11002, 110, "Spine/Char/Ares_ABS/Ares_Skin02_Prefab.prefab"],
    11203: [112, 3, 11203, 112, "Spine/Char/Towa_ABS/Towa_Skin03_Prefab.prefab"],
    11303: [113, 3, 11303, 113, "Spine/Char/Lightborn_ABS/Lightborn_Skin03_Prefab.prefab"],
    11503: [115, 3, 11503, 115, "Spine/Char/Rozalia_ABS/Rozalia_Skin03_Prefab.prefab"],
    11504: [115, 4, 11504, 115, "Spine/Char/Rozalia_ABS/Rozalia_Skin04_Prefab.prefab"],
    12003: [120, 3, 12003, 120, "Spine/Char/Florentia_ABS/Florentia_Skin03_Prefab.prefab"],
    12102: [121, 2, 12102, 121, "Spine/Char/Tsubame_ABS/Tsubame_Skin02_Prefab.prefab"],
    12203: [122, 3, 12203, 122, "Spine/Char/Hilda_ABS/Hilda_Skin03_Prefab.prefab"],
    12402: [124, 2, 12402, 124, "Spine/Char/Christiane_ABS/Christiane_Skin02_Prefab.prefab"],
    12403: [124, 3, 12403, 124, "Spine/Char/Christiane_ABS/Christiane_Skin03_Prefab.prefab"],
    12603: [126, 3, 12603, 126, "Spine/Char/Patsyr_ABS/Patsyr_Skin03_Prefab.prefab"],
    12702: [127, 2, 12702, 127, "Spine/Char/Renata_ABS/Renata_Skin02_Prefab.prefab"],
    9916202: [99162, 2, 9916202, 99162, "Spine/Char/Suzette_ABS/Suzette_Skin02_Prefab.prefab"],
    9916502: [99165, 2, 9916502, 99165, "Spine/Char/Mariandel_ABS/Mariandel_Skin02_Prefab.prefab"],
    9916601: [99166, 1, 9916601, 99166, "Spine/Char/Wehttam_ABS/Wehttam_Skin01_Prefab.prefab"],
    9916602: [99166, 2, 9916602, 99166, "Spine/Char/Wehttam_ABS/Wehttam_Skin02_Prefab.prefab"],
    9917702: [99177, 2, 9917702, 99177, "Spine/Char/Kaguya_ABS/Kaguya_Skin02_Prefab.prefab"],
    9918503: [99185, 3, 9918503, 99185, "Spine/Char/Adankelmo_ABS/Adankelmo_Skin03_Prefab.prefab"],
    9918802: [99188, 2, 9918802, 99188, "Spine/Char/RioBec_ABS/RioBec_Skin02_Prefab.prefab"],
    9919702: [99197, 2, 9919702, 99197, "Spine/Char/Awakener_ABS/Awakener_Skin02_Prefab.prefab"],
  },
};
const MIXED_NATIVE_SKIN = {
  ids: [302, 403, 406, 803, 805],
  directory: 'assets/skin-admissions/native-mixed-direct-pilot5',
  evidencePath: 'evidence/assets/skin-native-mixed-direct-source-pilot5.v1.json',
  evidenceSHA256: '625a4457c4622c6d424d610990b75f99e9002722f9cf30ab51b6d05a3d74ed56',
  bindings: {
    302: [3, 2, 302, 3, "Spine/Char/Grenier_ABS/Grenier_Skin02_Prefab.prefab"],
    403: [4, 3, 403, 4, "Spine/Char/Aimeeda_ABS/Aimeeda_Skin03_Prefab.prefab"],
    406: [4, 6, 406, 4, "Spine/Char/Aimeeda_ABS/Aimeeda_Skin06_Prefab.prefab"],
    803: [8, 3, 803, 8, "Spine/Char/Lana_ABS/Lana_Skin2_Prefab.prefab"],
    805: [8, 6, 805, 8, "Spine/Char/Lana_ABS/Lana_Skin6_Prefab.prefab"],
  },
  scope: 'NATIVE_MIXED_DIRECT_PILOT_SOURCE_ONLY',
  rawAcquisition: { 302: {}, 403: {}, 406: {}, 803: { GetPathType: 2 }, 805: { GetPathType: 2 } },
};
const MIXED_NATIVE_FIRST65 = {
  ids: [702, 902, 1002, 1202, 1203, 1204, 1206, 1207, 1302, 1401, 1403, 1405, 1406, 1502, 1506, 1507, 1601, 1701, 1702, 1802, 1901, 2001, 2101, 2102, 2201, 2301, 2502, 2601, 2702, 2803, 2804, 2902, 3002, 3101, 3102, 3201, 3301, 3302, 3401, 3501, 3602, 3702, 3901, 4001, 4301, 4401, 4701, 5101, 5201, 5202, 5401, 5402, 5403, 5501, 5502, 5504, 5601, 5604, 5701, 5702, 5801, 6001, 6002, 6101, 6102],
  directory: 'assets/skin-admissions/native-mixed-direct-first65',
  evidencePath: 'evidence/assets/skin-native-mixed-direct-source-first65.v1.json',
  evidenceSHA256: '2b0f0d523a8d735d5603838e54166e884798e3183cd661f5ff405b903a2e83b3',
  bindings: {
    702: [7, 2, 702, 7, "Spine/Char/Bernhardt_ABS/Bernhardt_Skin02_Prefab.prefab"],
    902: [9, 2, 902, 9, "Spine/Char/Bozel_ABS/Bozel_Skin02_Prefab.prefab"],
    1002: [10, 2, 1002, 10, "Spine/Char/Ledin_ABS/Ledin_Skin02_Prefab.prefab"],
    1202: [12, 2, 1202, 12, "Spine/Char/Elwin_ABS/Elwin_Skin02_Prefab.prefab"],
    1203: [12, 3, 1203, 12, "Spine/Char/Elwin_ABS/Elwin_Skin03_Prefab.prefab"],
    1204: [12, 4, 1204, 12, "Spine/Char/Elwin_ABS/Elwin_Skin04_Prefab.prefab"],
    1206: [12, 6, 1206, 12, "Spine/Char/Elwin_ABS/Elwin_Skin06_Prefab.prefab"],
    1207: [12, 7, 1207, 12, "Spine/Char/Elwin_ABS/Elwin_Skin07_Prefab.prefab"],
    1302: [13, 2, 1302, 13, "Spine/Char/Hein_ABS/Hein_Skin02_Prefab.prefab"],
    1401: [14, 1, 1401, 14, "Spine/Char/Sherry_ABS/SherryAngel_Skin_Prefab.prefab"],
    1403: [14, 2, 1403, 14, "Spine/Char/Sherry_ABS/Sherry_Skin03_Prefab.prefab"],
    1405: [14, 5, 1405, 14, "Spine/Char/Sherry_ABS/Sherry_Skin07_Prefab.prefab"],
    1406: [14, 6, 1406, 14, "Spine/Char/Sherry_ABS/Sherry_Skin08_Prefab.prefab"],
    1502: [15, 2, 1502, 15, "Spine/Char/Riana_ABS/Riana_Skin02_Prefab.prefab"],
    1506: [15, 6, 1506, 15, "Spine/Char/Riana_ABS/Riana_Skin05_Prefab.prefab"],
    1507: [15, 7, 1507, 15, "Spine/Char/Riana_ABS/Riana_Skin06_Prefab.prefab"],
    1601: [16, 1, 1601, 16, "Spine/Char/Lance_ABS/Lance_Skin01_Prefab.prefab"],
    1701: [17, 1, 1701, 17, "Spine/Char/Eggbert_ABS/Eggbert_Skin01_Prefab.prefab"],
    1702: [17, 2, 1702, 17, "Spine/Char/Eggbert_ABS/Eggbert_Skin02_Prefab.prefab"],
    1802: [18, 3, 1802, 18, "Spine/Char/Imelda_ABS/Imelda_Skin03_Prefab.prefab"],
    1901: [19, 1, 1901, 19, "Spine/Char/Lista_ABS/Lista_Skin01_Prefab.prefab"],
    2001: [20, 1, 2001, 20, "Spine/Char/Sonia_ABS/Sonia_Skin01_Prefab.prefab"],
    2101: [21, 1, 2101, 21, "Spine/Char/Bargas_ABS/Bargas_skin_Prefab.prefab"],
    2102: [21, 2, 2102, 21, "Spine/Char/Bargas_ABS/Bargas_Skin02_Prefab.prefab"],
    2201: [22, 1, 2201, 22, "Spine/Char/Jessica_ABS/Jessica_Skin01_Prefab.prefab"],
    2301: [23, 1, 2301, 23, "Spine/Char/Rouga_ABS/Rouga_Skin01_Prefab.prefab"],
    2502: [25, 2, 2502, 25, "Spine/Char/Alutemurat_ABS/Alutemurat_Skin02_Prefab.prefab"],
    2601: [26, 1, 2601, 26, "Spine/Char/Luna_ABS/Luna_Skin_Prefab.prefab"],
    2702: [27, 2, 2702, 27, "Spine/Char/Dehault_ABS/Dehault_Skin02_Prefab.prefab"],
    2803: [28, 3, 2803, 28, "Spine/Char/Zalrahda_ABS/Zalrahda_Skin03_Prefab.prefab"],
    2804: [28, 4, 2804, 28, "Spine/Char/Zalrahda_ABS/Zalrahda_Skin05_Prefab.prefab"],
    2902: [29, 2, 2902, 29, "Spine/Char/Tialice_ABS/Tialice_Skin02_Prefab.prefab"],
    3002: [30, 2, 3002, 30, "Spine/Char/Leafani_ABS/Leafani_Skin02_Prefab.prefab"],
    3101: [31, 1, 3101, 31, "Spine/Char/Sofia_ABS/Sofia_Skin01_Prefab.prefab"],
    3102: [31, 2, 3102, 31, "Spine/Char/Sofia_ABS/Sofia_Skin02_Prefab.prefab"],
    3201: [32, 1, 3201, 32, "Spine/Char/Emmalink_ABS/Emmalink_Skin01_Prefab.prefab"],
    3301: [33, 1, 3301, 33, "Spine/Char/Freya_ABS/Freya_Skin02_Prefab.prefab"],
    3302: [33, 2, 3302, 33, "Spine/Char/Freya_ABS/Freya_Skin_Prefab.prefab"],
    3401: [34, 1, 3401, 34, "Spine/Char/Kirikaze_ABS/Kirikaze_Skin01_Prefab.prefab"],
    3501: [35, 1, 3501, 35, "Spine/Char/NPC_Anjelica_ABS/Anjelica_Skin01_Prefab.prefab"],
    3602: [36, 2, 3602, 36, "Spine/Char/SilverWolf_ABS/SilverWolf_Skin02_Prefab.prefab"],
    3702: [37, 3, 3702, 37, "Spine/Char/Zigodlla_ABS/Zigodlla_Skin03_Prefab.prefab"],
    3901: [39, 1, 3901, 39, "Spine/Char/Flakia_ABS/Flakia_Skin01_Prefab.prefab"],
    4001: [40, 1, 4001, 40, "Spine/Char/Rune_ABS/Rune_Skin01_Prefab.prefab"],
    4301: [43, 1, 4301, 43, "Spine/Char/Anna_ABS/Anna_Skin01_Prefab.prefab"],
    4401: [44, 1, 4401, 44, "Spine/Char/Lyatt_ABS/Lyatt_Skin01_Prefab.prefab"],
    4701: [47, 1, 4701, 47, "Spine/Char/Leticia_ABS/Leticia_Skin01_Prefab.prefab"],
    5101: [51, 1, 5101, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin01_Prefab.prefab"],
    5201: [52, 1, 5201, 52, "Spine/Char/Angelina_ABS/Angelina_Skin_Prefab.prefab"],
    5202: [52, 2, 5202, 52, "Spine/Char/Angelina_ABS/Angelina_Skin02_Prefab.prefab"],
    5401: [54, 1, 5401, 54, "Spine/Char/Listell_ABS/Listell_Skin01_Prefab.prefab"],
    5402: [54, 2, 5402, 54, "Spine/Char/Listell_ABS/Listell_Skin02_Prefab.prefab"],
    5403: [54, 3, 5403, 54, "Spine/Char/Listell_ABS/Listell_Skin03_Prefab.prefab"],
    5501: [55, 1, 5501, 55, "Spine/Char/Landius_ABS/Landius_Skin01_Prefab.prefab"],
    5502: [55, 2, 5502, 55, "Spine/Char/Landius_ABS/Landius_Skin02_Prefab.prefab"],
    5504: [55, 4, 5504, 55, "Spine/Char/Landius_ABS/Landius_Skin04_Prefab.prefab"],
    5601: [56, 1, 5601, 56, "Spine/Char/Rachel_ABS/Rachel_Skin01_Prefab.prefab"],
    5604: [56, 4, 5604, 56, "Spine/Char/Rachel_ABS/Rachel_Skin04_Prefab.prefab"],
    5701: [57, 1, 5701, 57, "Spine/Char/Viler_ABS/Viler_Skin01_Prefab.prefab"],
    5702: [57, 2, 5702, 57, "Spine/Char/Viler_ABS/Viler_Skin02_Prefab.prefab"],
    5801: [58, 1, 5801, 58, "Spine/Char/Serena_ABS/Serena_Skin01_Prefab.prefab"],
    6001: [60, 1, 6001, 60, "Spine/Char/Sigma_ABS/Sigma_Skin01_Prefab.prefab"],
    6002: [60, 2, 6002, 60, "Spine/Char/Sigma_ABS/Sigma_Skin02_Prefab.prefab"],
    6101: [61, 1, 6101, 61, "Spine/Char/Lambda_ABS/Lambda_Skin01_Prefab.prefab"],
    6102: [61, 2, 6102, 61, "Spine/Char/Lambda_ABS/Lambda_Skin02_Prefab.prefab"],
  },
  scope: 'NATIVE_MIXED_DIRECT_FIRST65_SOURCE_ONLY',
  rawAcquisition: {
    702: {},
    902: {},
    1002: {"GetPathType": 2},
    1202: {"GetPathType": 2},
    1203: {},
    1204: {"GetPathType": 2},
    1206: {},
    1207: {},
    1302: {"GetPathType": 2},
    1401: {},
    1403: {},
    1405: {"GetPathType": 2},
    1406: {},
    1502: {},
    1506: {},
    1507: {},
    1601: {},
    1701: {},
    1702: {},
    1802: {},
    1901: {},
    2001: {},
    2101: {},
    2102: {},
    2201: {},
    2301: {},
    2502: {},
    2601: {},
    2702: {},
    2803: {},
    2804: {},
    2902: {},
    3002: {},
    3101: {},
    3102: {},
    3201: {},
    3301: {},
    3302: {},
    3401: {},
    3501: {},
    3602: {},
    3702: {},
    3901: {},
    4001: {},
    4301: {},
    4401: {},
    4701: {},
    5101: {"GetPathType": 2},
    5201: {"GetPathType": 2},
    5202: {},
    5401: {"GetPathType": 2},
    5402: {},
    5403: {},
    5501: {"GetPathType": 2},
    5502: {},
    5504: {},
    5601: {"GetPathType": 2},
    5604: {},
    5701: {"GetPathType": 2},
    5702: {},
    5801: {},
    6001: {"GetPathType": 2},
    6002: {},
    6101: {"GetPathType": 2},
    6102: {},
  },
};
const MIXED_NATIVE_SECOND65 = {
  ids: [6201, 6301, 6302, 6401, 6402, 6501, 6502, 6601, 6602, 6603, 6701, 6702, 7001, 7201, 7501, 7701, 7901, 8001, 8201, 8701, 8702, 8801, 8802, 8902, 9101, 9301, 9302, 9501, 9701, 9702, 9801, 9802, 9901, 9902, 10001, 10002, 10003, 10101, 10102, 10201, 10301, 10302, 10401, 10501, 10601, 10602, 10802, 10901, 11001, 11101, 11102, 11201, 11202, 11301, 11302, 11401, 11402, 11403, 11501, 11502, 11601, 11602, 11801, 11802, 12101],
  directory: 'assets/skin-admissions/native-mixed-direct-second65',
  evidencePath: 'evidence/assets/skin-native-mixed-direct-source-second65.v1.json',
  evidenceSHA256: '0e0b7ff33ea9bcc60447dd9f9aff11093a754917039114b641e8fcdc3c66e15e',
  bindings: {
    6201: [62, 1, 6201, 62, "Spine/Char/Alfred_ABS/Alfred_Skin01_Prefab.prefab"],
    6301: [63, 1, 6301, 63, "Spine/Char/Lainforce_ABS/Lainforce_Skin01_Prefab.prefab"],
    6302: [63, 2, 6302, 63, "Spine/Char/Lainforce_ABS/Lainforce_Skin02_Prefab.prefab"],
    6401: [64, 1, 6401, 64, "Spine/Char/Brenda_ABS/Brenda_Skin01_Prefab.prefab"],
    6402: [64, 2, 6402, 64, "Spine/Char/Brenda_ABS/Brenda_Skin02_Prefab.prefab"],
    6501: [65, 1, 6501, 65, "Spine/Char/Virash_ABS/Virash_Skin01_Prefab.prefab"],
    6502: [65, 2, 6502, 65, "Spine/Char/Virash_ABS/Virash_Skin02_Prefab.prefab"],
    6601: [66, 1, 6601, 66, "Spine/Char/Clarett_ABS/Clarett_Skin01_Prefab.prefab"],
    6602: [66, 2, 6602, 66, "Spine/Char/Clarett_ABS/Clarett_Skin02_Prefab.prefab"],
    6603: [66, 3, 6603, 66, "Spine/Char/Clarett_ABS/Clarett_Skin03_Prefab.prefab"],
    6701: [67, 1, 6701, 67, "Spine/Char/Omega_ABS/Omega_Skin01_Prefab.prefab"],
    6702: [67, 2, 6702, 67, "Spine/Char/Omega_ABS/Omega_Skin02_Prefab.prefab"],
    7001: [70, 1, 7001, 70, "Spine/Char/Joshua_ABS/Joshua_Skin01_Prefab.prefab"],
    7201: [72, 1, 7201, 72, "Spine/Char/Leonhardt_ABS/Leonhardt_Skin01_Prefab.prefab"],
    7501: [75, 1, 7501, 75, "Spine/Char/Deedlit_ABS/Deedlit_Skin01_Prefab.prefab"],
    7701: [77, 1, 7701, 77, "Spine/Char/Parn_ABS/Parn_Skin01_Prefab.prefab"],
    7901: [79, 1, 7901, 79, "Spine/Char/Sakura_ABS/Sakura_Skin01_Prefab.prefab"],
    8001: [80, 1, 8001, 80, "Spine/Char/Sumire_ABS/Sumire_Skin01_Prefab.prefab"],
    8201: [82, 1, 8201, 82, "Spine/Char/Yuusuke_ABS/Yuusuke_Skin01_Prefab.prefab"],
    8701: [87, 1, 8701, 87, "Spine/Char/Betty_ABS/Betty_Skin01_Prefab.prefab"],
    8702: [87, 2, 8702, 87, "Spine/Char/Betty_ABS/Betty_Skin02_Prefab.prefab"],
    8801: [88, 1, 8801, 88, "Spine/Char/Alustriel_ABS/Alustriel_Skin01_Prefab.prefab"],
    8802: [88, 2, 8802, 88, "Spine/Char/Alustriel_ABS/Alustriel_Skin02_Prefab.prefab"],
    8902: [89, 2, 8902, 89, "Spine/Char/Yulia_ABS/Yulia_Skin02_Prefab.prefab"],
    9101: [91, 1, 9101, 91, "Spine/Char/Emilia_ABS/Emilia_Skin01_Prefab.prefab"],
    9301: [93, 1, 9301, 93, "Spine/Char/MysteryKnight_ABS/MysteryKnight_Skin01_Prefab.prefab"],
    9302: [93, 2, 9302, 93, "Spine/Char/MysteryKnight_ABS/MysteryKnight_Skin02_Prefab.prefab"],
    9501: [95, 1, 9501, 95, "Spine/Char/Olivo_ABS/Olivo_Skin01_Prefab.prefab"],
    9701: [97, 1, 9701, 97, "Spine/Char/Elucia_ABS/Elucia_Skin01_Prefab.prefab"],
    9702: [97, 2, 9702, 97, "Spine/Char/Elucia_ABS/Elucia_Skin02_Prefab.prefab"],
    9801: [98, 1, 9801, 98, "Spine/Char/Vincent_ABS/Vincent_Skin01_Prefab.prefab"],
    9802: [98, 2, 9802, 98, "Spine/Char/Vincent_ABS/Vincent_Skin02_Prefab.prefab"],
    9901: [99, 1, 9901, 99, "Spine/Char/Clotaire_ABS/Clotaire_Skin01_Prefab.prefab"],
    9902: [99, 2, 9902, 99, "Spine/Char/Clotaire_ABS/Clotaire_Skin02_Prefab.prefab"],
    10001: [100, 1, 10001, 100, "Spine/Char/Rozenciel_ABS/Rozenciel_Skin01_Prefab.prefab"],
    10002: [100, 2, 10002, 100, "Spine/Char/Rozenciel_ABS/Rozenciel_Skin02_Prefab.prefab"],
    10003: [100, 3, 10003, 100, "Spine/Char/Rozenciel_ABS/Rozenciel_Skin03_Prefab.prefab"],
    10101: [101, 1, 10101, 101, "Spine/Char/Helena_ABS/Helena_Skin01_Prefab.prefab"],
    10102: [101, 2, 10102, 101, "Spine/Char/Helena_ABS/Helena_Skin02_Prefab.prefab"],
    10201: [102, 1, 10201, 102, "Spine/Char/MagusOfTheTree_Hero_ABS/MagusOfTheTree_Hero_Skin01_Prefab.prefab"],
    10301: [103, 1, 10301, 103, "Spine/Char/Sirink_ABS/Sirink_Skin01_Prefab.prefab"],
    10302: [103, 2, 10302, 103, "Spine/Char/Sirink_ABS/Sirink_Skin02_Prefab.prefab"],
    10401: [104, 1, 10401, 104, "Spine/Char/Alpha_ABS/Alpha_Skin01_Prefab.prefab"],
    10501: [105, 1, 10501, 105, "Spine/Char/Mu_ABS/Mu_Skin01_Prefab.prefab"],
    10601: [106, 1, 10601, 106, "Spine/Char/Epsilon_ABS/Epsilon_Skin01_Prefab.prefab"],
    10602: [106, 2, 10602, 106, "Spine/Char/Epsilon_ABS/Epsilon_Skin02_Prefab.prefab"],
    10802: [108, 2, 10802, 108, "Spine/Char/KreugerTheWicked_ABS/Kreuger_Skin02_Prefab.prefab"],
    10901: [109, 1, 10901, 109, "Spine/Char/WhiteSissi_ABS/WhiteSissi_Skin01_Prefab.prefab"],
    11001: [110, 1, 11001, 110, "Spine/Char/Ares_ABS/Ares_Skin01_Prefab.prefab"],
    11101: [111, 1, 11101, 111, "Spine/Char/Maiya_ABS/Maiya_Skin01_Prefab.prefab"],
    11102: [111, 2, 11102, 111, "Spine/Char/Maiya_ABS/Maiya_Skin02_Prefab.prefab"],
    11201: [112, 1, 11201, 112, "Spine/Char/Towa_ABS/Towa_Skin01_Prefab.prefab"],
    11202: [112, 2, 11202, 112, "Spine/Char/Towa_ABS/Towa_Skin02_Prefab.prefab"],
    11301: [113, 1, 11301, 113, "Spine/Char/Lightborn_ABS/Lightborn_Skin01_Prefab.prefab"],
    11302: [113, 2, 11302, 113, "Spine/Char/Lightborn_ABS/Lightborn_Skin02_Prefab.prefab"],
    11401: [114, 1, 11401, 114, "Spine/Char/Mariel_ABS/Mariel_Skin01_Prefab.prefab"],
    11402: [114, 2, 11402, 114, "Spine/Char/Mariel_ABS/Mariel_Skin02_Prefab.prefab"],
    11403: [114, 3, 11403, 114, "Spine/Char/Mariel_ABS/Mariel_Skin03_Prefab.prefab"],
    11501: [115, 1, 11501, 115, "Spine/Char/Rozalia_ABS/Rozalia_Skin01_Prefab.prefab"],
    11502: [115, 2, 11502, 115, "Spine/Char/Rozalia_ABS/Rozalia_Skin02_Prefab.prefab"],
    11601: [116, 1, 11601, 116, "Spine/Char/Noemi_ABS/Noemi_Skin01_Prefab.prefab"],
    11602: [116, 2, 11602, 116, "Spine/Char/Noemi_ABS/Noemi_Skin02_Prefab.prefab"],
    11801: [118, 1, 11801, 118, "Spine/Char/Autokrato_ABS/Autokrato_Skin01_Prefab.prefab"],
    11802: [118, 2, 11802, 118, "Spine/Char/Autokrato_ABS/Autokrato_Skin02_Prefab.prefab"],
    12101: [121, 1, 12101, 121, "Spine/Char/Tsubame_ABS/Tsubame_Skin01_Prefab.prefab"],
  },
  scope: 'NATIVE_MIXED_DIRECT_SECOND65_SOURCE_ONLY',
  rawAcquisition: {
    6201: {},
    6301: {"GetPathType": 2},
    6302: {},
    6401: {"GetPathType": 2},
    6402: {},
    6501: {"GetPathType": 2},
    6502: {},
    6601: {"GetPathType": 2},
    6602: {},
    6603: {},
    6701: {"GetPathType": 2},
    6702: {},
    7001: {"GetPathType": 2},
    7201: {"GetPathType": 2},
    7501: {"GetPathType": 2},
    7701: {"GetPathType": 2},
    7901: {"GetPathType": 2},
    8001: {"GetPathType": 2},
    8201: {"GetPathType": 2},
    8701: {"GetPathType": 2},
    8702: {},
    8801: {"GetPathType": 2},
    8802: {},
    8902: {},
    9101: {"GetPathType": 2},
    9301: {"GetPathType": 2},
    9302: {},
    9501: {},
    9701: {"GetPathType": 2},
    9702: {},
    9801: {"GetPathType": 2},
    9802: {},
    9901: {"GetPathType": 2},
    9902: {},
    10001: {"GetPathType": 2},
    10002: {},
    10003: {},
    10101: {"GetPathType": 2},
    10102: {},
    10201: {"GetPathType": 2},
    10301: {"GetPathType": 2},
    10302: {},
    10401: {"GetPathType": 2},
    10501: {"GetPathType": 2},
    10601: {"GetPathType": 2},
    10602: {},
    10802: {},
    10901: {"GetPathType": 2},
    11001: {"GetPathType": 2},
    11101: {"GetPathType": 2},
    11102: {},
    11201: {"GetPathType": 2},
    11202: {},
    11301: {"GetPathType": 2},
    11302: {},
    11401: {"GetPathType": 2},
    11402: {},
    11403: {},
    11501: {"GetPathType": 2},
    11502: {},
    11601: {"GetPathType": 2},
    11602: {},
    11801: {"GetPathType": 2},
    11802: {},
    12101: {"GetPathType": 2},
  },
};
const MIXED_NATIVE_THIRD65 = {
  ids: [12001, 12002, 12201, 12202, 12301, 12302, 12401, 12601, 12602, 12701, 12901, 13001, 13002, 13101, 13401, 13501, 13601, 14001, 14301, 14401, 14601, 14701, 9916101, 9916102, 9916201, 9916301, 9916302, 9916401, 9916402, 9916403, 9916501, 9916701, 9916901, 9916902, 9917001, 9917002, 9917101, 9917102, 9917201, 9917301, 9917302, 9917401, 9917402, 9917403, 9917601, 9917701, 9917801, 9917802, 9917901, 9917902, 9918001, 9918002, 9918101, 9918102, 9918201, 9918202, 9918301, 9918302, 9918401, 9918402, 9918501, 9918502, 9918701, 9918702, 9918803],
  directory: 'assets/skin-admissions/native-mixed-direct-third65',
  evidencePath: 'evidence/assets/skin-native-mixed-direct-source-third65.v1.json',
  evidenceSHA256: 'adf0202966135be7303a1ba8f5533187ae947bcd1ba81926aed630e57b136963',
  bindings: {
    12001: [120, 1, 12001, 120, "Spine/Char/Florentia_ABS/Florentia_Skin01_Prefab.prefab"],
    12002: [120, 2, 12002, 120, "Spine/Char/Florentia_ABS/Florentia_Skin02_Prefab.prefab"],
    12201: [122, 1, 12201, 122, "Spine/Char/Hilda_ABS/Hilda_Skin01_Prefab.prefab"],
    12202: [122, 2, 12202, 122, "Spine/Char/Hilda_ABS/Hilda_Skin02_Prefab.prefab"],
    12301: [123, 1, 12301, 123, "Spine/Char/Werner_ABS/Werner_Skin01_Prefab.prefab"],
    12302: [123, 2, 12302, 123, "Spine/Char/Werner_ABS/Werner_Skin02_Prefab.prefab"],
    12401: [124, 1, 12401, 124, "Spine/Char/Christiane_ABS/Christiane_Skin01_Prefab.prefab"],
    12601: [126, 1, 12601, 126, "Spine/Char/Patsyr_ABS/Patsyr_Skin01_Prefab.prefab"],
    12602: [126, 2, 12602, 126, "Spine/Char/Patsyr_ABS/Patsyr_Skin02_Prefab.prefab"],
    12701: [127, 1, 12701, 127, "Spine/Char/Renata_ABS/Renata_Skin01_Prefab.prefab"],
    12901: [129, 1, 12901, 129, "Spine/Char/Gustav_ABS/Gustav_Skin01_Prefab.prefab"],
    13001: [130, 1, 13001, 130, "Spine/Char/Michelle_ABS/Michelle_Skin01_Prefab.prefab"],
    13002: [130, 2, 13002, 130, "Spine/Char/Michelle_ABS/Michelle_Skin02_Prefab.prefab"],
    13101: [131, 1, 13101, 131, "Spine/Char/Altina_ABS/Altina_Skin01_Prefab.prefab"],
    13401: [134, 1, 13401, 134, "Spine/Char/Momon_ABS/Momon_Prefab.prefab"],
    13501: [135, 1, 13501, 135, "Spine/Char/Albedo_ABS/Albedo_Skin01_Prefab.prefab"],
    13601: [136, 1, 13601, 136, "Spine/Char/Shalltear_ABS/Shalltear_Skin01_Prefab.prefab"],
    14001: [140, 1, 14001, 140, "Spine/Char/Ryou_ABS/Ryou_Skin01_Prefab.prefab"],
    14301: [143, 1, 14301, 143, "Spine/Char/Gintoki_ABS/Gintoki_Skin01_Prefab.prefab"],
    14401: [144, 1, 14401, 144, "Spine/Char/Kagura_ABS/Kagura_Skin01_Prefab.prefab"],
    14601: [146, 1, 14601, 146, "Spine/Char/Selvaria_ABS/Selvaria_Skin01_Prefab.prefab"],
    14701: [147, 1, 14701, 147, "Spine/Char/Alicia_ABS/Alicia_Skin01_prefab.prefab"],
    9916101: [99161, 1, 9916101, 99161, "Spine/Char/LordOfCrimson_ABS/LordOfCrimson_Skin01_Prefab.prefab"],
    9916102: [99161, 2, 9916102, 99161, "Spine/Char/LordOfCrimson_ABS/LordOfCrimson_Skin02_Prefab.prefab"],
    9916201: [99162, 1, 9916201, 99162, "Spine/Char/Suzette_ABS/Suzette_Skin01_Prefab.prefab"],
    9916301: [99163, 1, 9916301, 99163, "Spine/Char/Transcendent_ABS/Transcendent_Skin01_Prefab.prefab"],
    9916302: [99163, 2, 9916302, 99163, "Spine/Char/Transcendent_ABS/Transcendent_Skin02_Prefab.prefab"],
    9916401: [99164, 1, 9916401, 99164, "Spine/Char/Verner_ABS/Verner_Skin01_Prefab.prefab"],
    9916402: [99164, 2, 9916402, 99164, "Spine/Char/Verner_ABS/Verner_Skin02_Prefab.prefab"],
    9916403: [99164, 3, 9916403, 99164, "Spine/Char/Verner_ABS/Verner_Skin03_Prefab.prefab"],
    9916501: [99165, 1, 9916501, 99165, "Spine/Char/Mariandel_ABS/Mariandel_Skin01_Prefab.prefab"],
    9916701: [99167, 1, 9916701, 99167, "Spine/Char/Liza_ABS/Liza_Skin01_Prefab.prefab"],
    9916901: [99169, 1, 9916901, 99169, "Spine/Char/Kertesz_ABS/Kertesz_Skin01_Prefab.prefab"],
    9916902: [99169, 2, 9916902, 99169, "Spine/Char/Kertesz_ABS/Kertesz_Skin02_Prefab.prefab"],
    9917001: [99170, 1, 9917001, 99170, "Spine/Char/Loviner_ABS/Loviner_Skin01_Prefab.prefab"],
    9917002: [99170, 2, 9917002, 99170, "Spine/Char/Loviner_ABS/Loviner_Skin02_Prefab.prefab"],
    9917101: [99171, 1, 9917101, 99171, "Spine/Char/SaintArk_ABS/SaintArk_Skin01_Prefab.prefab"],
    9917102: [99171, 2, 9917102, 99171, "Spine/Char/SaintArk_ABS/SaintArk_Skin02_Prefab.prefab"],
    9917201: [99172, 1, 9917201, 99172, "Spine/Char/Consul_ABS/Consul_Skin01_Prefab.prefab"],
    9917301: [99173, 1, 9917301, 99173, "Spine/Char/Chancellor_ABS/Chancellor_Skin01_Prefab.prefab"],
    9917302: [99173, 2, 9917302, 99173, "Spine/Char/Chancellor_ABS/Chancellor_Skin02_Prefab.prefab"],
    9917401: [99174, 1, 9917401, 99174, "Spine/Char/Azusa_ABS/Azusa_Skin01_Prefab.prefab"],
    9917402: [99174, 2, 9917402, 99174, "Spine/Char/Azusa_ABS/Azusa_Skin02_Prefab.prefab"],
    9917403: [99174, 3, 9917403, 99174, "Spine/Char/Azusa_ABS/Azusa_Skin03_Prefab.prefab"],
    9917601: [99176, 1, 9917601, 99176, "Spine/Char/Carolian_ABS/Carolian_Skin01_Prefab.prefab"],
    9917701: [99177, 1, 9917701, 99177, "Spine/Char/Kaguya_ABS/Kaguya_Skin01_Prefab.prefab"],
    9917801: [99178, 1, 9917801, 99178, "Spine/Char/Ashumere_ABS/Ashumere_Skin01_Prefab.prefab"],
    9917802: [99178, 2, 9917802, 99178, "Spine/Char/Ashumere_ABS/Ashumere_Skin02_Prefab.prefab"],
    9917901: [99179, 1, 9917901, 99179, "Spine/Char/Rostam_ABS/Rostam_Skin01_Prefab.prefab"],
    9917902: [99179, 2, 9917902, 99179, "Spine/Char/Rostam_ABS/Rostam_Skin02_Prefab.prefab"],
    9918001: [99180, 1, 9918001, 99180, "Spine/Char/WanderingDuelist_ABS/Wandering_Skin01_Prefab.prefab"],
    9918002: [99180, 2, 9918002, 99180, "Spine/Char/WanderingDuelist_ABS/Wandering_Skin02_Prefab.prefab"],
    9918101: [99181, 1, 9918101, 99181, "Spine/Char/Julian_ABS/Julian_Skin01_Prefab.prefab"],
    9918102: [99181, 2, 9918102, 99181, "Spine/Char/Julian_ABS/Julian_Skin02_Prefab.prefab"],
    9918201: [99182, 1, 9918201, 99182, "Spine/Char/NPC_Ricky_ABS/Ricky_Skin01_Prefab.prefab"],
    9918202: [99182, 2, 9918202, 99182, "Spine/Char/NPC_Ricky_ABS/Ricky_Skin02_Prefab.prefab"],
    9918301: [99183, 1, 9918301, 99183, "Spine/Char/McClaine_ABS/McClaine_Skin01_Prefab.prefab"],
    9918302: [99183, 2, 9918302, 99183, "Spine/Char/McClaine_ABS/McClaine_Skin02_Prefab.prefab"],
    9918401: [99184, 1, 9918401, 99184, "Spine/Char/Lightbringer_ABS/Lightbringer_Skin01_Prefab.prefab"],
    9918402: [99184, 2, 9918402, 99184, "Spine/Char/Lightbringer_ABS/Lightbringer_Skin02_Prefab.prefab"],
    9918501: [99185, 1, 9918501, 99185, "Spine/Char/Adankelmo_ABS/Adankelmo_Skin01_Prefab.prefab"],
    9918502: [99185, 2, 9918502, 99185, "Spine/Char/Adankelmo_ABS/Adankelmo_Skin02_Prefab.prefab"],
    9918701: [99187, 1, 9918701, 99187, "Spine/Char/GirlInShell_ABS/GirlInShell_Skin01_Prefab.prefab"],
    9918702: [99187, 2, 9918702, 99187, "Spine/Char/GirlInShell_ABS/GirlInShell_Skin02_Prefab.prefab"],
    9918803: [99188, 3, 9918803, 99188, "Spine/Char/RioBec_ABS/RioBec_Skin03_Prefab.prefab"],
  },
  scope: 'NATIVE_MIXED_DIRECT_THIRD65_SOURCE_ONLY',
  rawAcquisition: {
    12001: {"GetPathType": 2},
    12002: {},
    12201: {"GetPathType": 2},
    12202: {},
    12301: {"GetPathType": 2},
    12302: {},
    12401: {"GetPathType": 2},
    12601: {"GetPathType": 2},
    12602: {},
    12701: {"GetPathType": 2},
    12901: {"GetPathType": 2},
    13001: {"GetPathType": 2},
    13002: {},
    13101: {"GetPathType": 2},
    13401: {},
    13501: {"GetPathType": 2},
    13601: {"GetPathType": 2},
    14001: {"GetPathType": 2},
    14301: {"GetPathType": 2},
    14401: {"GetPathType": 2},
    14601: {"GetPathType": 2},
    14701: {"GetPathType": 2},
    9916101: {"GetPathType": 2},
    9916102: {},
    9916201: {"GetPathType": 2},
    9916301: {"GetPathType": 2},
    9916302: {},
    9916401: {"GetPathType": 2},
    9916402: {},
    9916403: {},
    9916501: {"GetPathType": 2},
    9916701: {},
    9916901: {"GetPathType": 2},
    9916902: {},
    9917001: {"GetPathType": 2},
    9917002: {},
    9917101: {"GetPathType": 2},
    9917102: {},
    9917201: {"GetPathType": 2},
    9917301: {"GetPathType": 2},
    9917302: {},
    9917401: {"GetPathType": 2},
    9917402: {"GetPathType": 2},
    9917403: {},
    9917601: {"GetPathType": 2},
    9917701: {"GetPathType": 2},
    9917801: {"GetPathType": 2},
    9917802: {},
    9917901: {"GetPathType": 2},
    9917902: {},
    9918001: {"GetPathType": 2},
    9918002: {},
    9918101: {"GetPathType": 2},
    9918102: {},
    9918201: {"GetPathType": 2},
    9918202: {},
    9918301: {"GetPathType": 2},
    9918302: {},
    9918401: {"GetPathType": 2},
    9918402: {},
    9918501: {"GetPathType": 2},
    9918502: {},
    9918701: {"GetPathType": 2},
    9918702: {},
    9918803: {},
  },
};
const MIXED_NATIVE_FINAL16 = {
  ids: [9919002, 9919202, 9919501, 9919601, 9919801, 9920001, 9920101, 9920401, 9920901, 9921101, 9921301, 9921401, 9921801, 9921901, 9922101, 9922301],
  directory: 'assets/skin-admissions/native-mixed-direct-final16',
  evidencePath: 'evidence/assets/skin-native-mixed-direct-source-final16.v1.json',
  evidenceSHA256: '20627d3f9edd948b1f8889c89c19d579db375386a2d350daff1c13a4459e35e7',
  bindings: {
    9919002: [99190, 2, 9919002, 99190, "Spine/Char/Polyal_ABS/Polyal_Skin02_Prefab.prefab"],
    9919202: [99192, 2, 9919202, 99192, "Spine/Char/Grunhind_ABS/Grunhind_Skin02_Prefab.prefab"],
    9919501: [99195, 1, 9919501, 99195, "Spine/Char/Van_ABS/Van_Skin01_Prefab.prefab"],
    9919601: [99196, 1, 9919601, 99196, "Spine/Char/Agnes_ABS/Agnes_Skin01_Prefab.prefab"],
    9919801: [99198, 1, 9919801, 99198, "Spine/Char/Amadeus_ABS/Amadeus_Skin01_Prefab.prefab"],
    9920001: [99200, 1, 9920001, 99200, "Spine/Char/Kirika_ABS/Kirika_Skin01_Prefab.prefab"],
    9920101: [99201, 1, 9920101, 99201, "Spine/Char/Branche_ABS/Branche_Skin01_Prefab.prefab"],
    9920401: [99204, 1, 9920401, 99204, "Spine/Char/Tatalia_ABS/Tatalia_Skin01_Prefab.prefab"],
    9920901: [99209, 1, 9920901, 99209, "Spine/Char/Lina_ABS/Lina_Skin01_Prefab.prefab"],
    9921101: [99211, 1, 9921101, 99211, "Spine/Char/Gourry_ABS/Gourry_Skin01_Prefab.prefab"],
    9921301: [99213, 1, 9921301, 99213, "Spine/Char/NPC_Jack_ABS/Jack_Skin01_Prefab.prefab"],
    9921401: [99214, 1, 9921401, 99214, "Spine/Char/Nemia_ABS/Nemia_Skin01_Prefab.prefab"],
    9921801: [99218, 1, 9921801, 99218, "Spine/Char/Isolde_ABS/Isolde_Skin01_Prefab.prefab"],
    9921901: [99219, 1, 9921901, 99219, "Spine/Char/Jayce_ABS/Jayce_Skin01_Prefab.prefab"],
    9922101: [99221, 1, 9922101, 99221, "Spine/Char/Gunn_ABS/Gunn_Skin01_Prefab.prefab"],
    9922301: [99223, 1, 9922301, 99223, "Spine/Char/Guyver01_ABS/Guyver_Skin01_Prefab.prefab"],
  },
  scope: 'NATIVE_MIXED_DIRECT_FINAL16_SOURCE_ONLY',
  rawAcquisition: {
    9919002: {},
    9919202: {},
    9919501: {"GetPathType": 2},
    9919601: {"GetPathType": 2},
    9919801: {"GetPathType": 2},
    9920001: {"GetPathType": 2},
    9920101: {"GetPathType": 2},
    9920401: {"GetPathType": 2},
    9920901: {"GetPathType": 2},
    9921101: {"GetPathType": 2},
    9921301: {"GetPathType": 2},
    9921401: {"GetPathType": 2},
    9921801: {"GetPathType": 2},
    9921901: {"GetPathType": 2},
    9922101: {"GetPathType": 2},
    9922301: {"GetPathType": 2},
  },
};
const ALTERNATE_BUST_PILOT = {
  ids: [1408, 1602, 11103, 12205, 9917903],
  directory: 'assets/skin-admissions/native-alternate-bust-pilot5',
  evidencePath: 'evidence/assets/skin-native-alternate-bust-primary-source-pilot5.v1.json',
  evidenceSHA256: '05759ead3b87a1c3075368f57afacb6b3f161e6e4dfaa672c80d2451e8fff783',
  bindings: {
    1408: [14, 8, 1408, 14, "Spine/Char/Sherry_ABS/Sherry_Skin10_Prefab.prefab"],
    1602: [16, 2, 1602, 16, "Spine/Char/Lance_ABS/Lance_Skin02_Prefab.prefab"],
    11103: [111, 3, 11103, 111, "Spine/Char/Maiya_ABS/Maiya_Skin03_Prefab.prefab"],
    12205: [122, 5, 12205, 122, "Spine/Char/Hilda_ABS/Hilda_Skin05_Prefab.prefab"],
    9917903: [99179, 3, 9917903, 99179, "Spine/Char/Rostam_ABS/Rostam_Skin03_Prefab.prefab"],
  },
  scope: 'NATIVE_ALTERNATE_BUST_PRIMARY_PILOT5_SOURCE_ONLY',
  rawAcquisition: {
    1408: {},
    1602: {},
    11103: {"GetPathType": 4},
    12205: {"GetPathType": 2},
    9917903: {"GetPathType": 2},
  },
  alternateBust: {
    1408: "Spine/Char/Sherry_ABS/Bust_Sherry_Skin10_Prefab.prefab",
    1602: "Spine/Char/Lance_ABS/Bust_Lance_Skin02_Prefab.prefab",
    11103: "Spine/Char/Maiya_ABS/Bust_Maiya_Skin03_Prefab.prefab",
    12205: "Spine/Char/Hilda_ABS/Bust_Hilda_Skin05_Prefab.prefab",
    9917903: "Spine/Char/Rostam_ABS/Bust_Rostam_Skin03_Prefab.prefab",
  },
};
const ALTERNATE_BUST_REPEAT65 = {
  ids: [2202, 2606, 2907, 4402, 8907, 10004, 11603, 9917703, 9918403, 9918603, 9918604, 9918703, 9919102, 9919203, 9919703, 9919802, 9920302, 9920502, 9920602, 9921302, 9921502, 9921504, 9921802, 9921803, 9922601, 9922701, 9922902, 9922903, 9922904, 9923001, 9923002, 9923101, 9923102, 9923301, 9923401, 9923402, 9923701, 9923702, 9923801, 9923802, 9923901, 9924001, 9924002, 9924101, 9924301, 9924302, 9924401, 9924402, 9924403, 9924501, 9924601, 9924802, 9924901, 9924902, 9925001, 9925201, 9925301, 9925401, 9925402, 9925501, 9925502, 9925601, 9925701, 9925901, 9926201],
  directory: 'assets/skin-admissions/native-alternate-bust-repeat65',
  evidencePath: 'evidence/assets/skin-native-alternate-bust-primary-source-repeat65.v1.json',
  evidenceSHA256: '305ff84b500a9b84a3fdc923e64c30713714aba33cfeacfeee478ee1a2cfc94c',
  bindings: {
    2202: [22, 2, 2202, 22, "Spine/Char/Jessica_ABS/Jessica_Skin02_Prefab.prefab"],
    2606: [26, 6, 2606, 26, "Spine/Char/Luna_ABS/Luna_Skin07_Prefab.prefab"],
    2907: [29, 7, 2907, 29, "Spine/Char/Tialice_ABS/Tialice_Skin07_Prefab.prefab"],
    4402: [44, 2, 4402, 44, "Spine/Char/Lyatt_ABS/Lyatt_Skin02_Prefab.prefab"],
    8907: [89, 7, 8907, 89, "Spine/Char/Yulia_ABS/Yulia_Skin07_Prefab.prefab"],
    10004: [100, 4, 10004, 100, "Spine/Char/Rozenciel_ABS/Rozenciel_Skin04_Prefab.prefab"],
    11603: [116, 3, 11603, 116, "Spine/Char/Noemi_ABS/Noemi_Skin03_Prefab.prefab"],
    9917703: [99177, 3, 9917703, 99177, "Spine/Char/Kaguya_ABS/Kaguya_Skin03_Prefab.prefab"],
    9918403: [99184, 3, 9918403, 99184, "Spine/Char/Lightbringer_ABS/Lightbringer_Skin03_Prefab.prefab"],
    9918603: [99186, 3, 9918603, 99186, "Spine/Char/Light&Shadow_ABS/Light&Shadow_Skin03_Prefab.prefab"],
    9918604: [99186, 4, 9918604, 99186, "Spine/Char/Light&Shadow_ABS/Light&Shadow_Skin04_Prefab.prefab"],
    9918703: [99187, 3, 9918703, 99187, "Spine/Char/GirlInShell_ABS/GirlInShell_Skin03_Prefab.prefab"],
    9919102: [99191, 2, 9919102, 99191, "Spine/Char/Lugner_ABS/Lugner_Skin02_Prefab.prefab"],
    9919203: [99192, 3, 9919203, 99192, "Spine/Char/Grunhind_ABS/Grunhind_Skin03_Prefab.prefab"],
    9919703: [99197, 3, 9919703, 99197, "Spine/Char/Awakener_ABS/Awakener_Skin03_Prefab.prefab"],
    9919802: [99198, 2, 9919802, 99198, "Spine/Char/Amadeus_ABS/Amadeus_Skin02_Prefab.prefab"],
    9920302: [99203, 2, 9920302, 99203, "Spine/Char/Nymph_ABS/Nymph_Skin02_Prefab.prefab"],
    9920502: [99205, 2, 9920502, 99205, "Spine/Char/Tour-milk_ABS/Tour-milk_Skin02_Prefab.prefab"],
    9920602: [99206, 2, 9920602, 99206, "Spine/Char/Iris_ABS/Iris_Skin02_Prefab.prefab"],
    9921302: [99213, 2, 9921302, 99213, "Spine/Char/NPC_Jack_ABS/Jack_Skin02_Prefab.prefab"],
    9921502: [99215, 2, 9921502, 99215, "Spine/Char/Andriole_ABS/Andriole_Skin02_Prefab.prefab"],
    9921504: [99215, 4, 9921504, 99215, "Spine/Char/Andriole_ABS/Andriole_Skin04_Prefab.prefab"],
    9921802: [99218, 2, 9921802, 99218, "Spine/Char/Isolde_ABS/Isolde_Skin02_Prefab.prefab"],
    9921803: [99218, 3, 9921803, 99218, "Spine/Char/Isolde_ABS/Isolde_Skin03_Prefab.prefab"],
    9922601: [99226, 1, 9922601, 99226, "Spine/Char/Tyrantel_ABS/Tyrantel_Skin01_Prefab.prefab"],
    9922701: [99227, 1, 9922701, 99227, "Spine/Char/Tabres_ABS/Tabres_Skin01_Prefab.prefab"],
    9922902: [99229, 2, 9922902, 99229, "Spine/Char/Celica_ABS/Celica_Skin02_Prefab.prefab"],
    9922903: [99229, 3, 9922903, 99229, "Spine/Char/Celica_ABS/Celica_Skin03_Prefab.prefab"],
    9922904: [99229, 4, 9922904, 99229, "Spine/Char/Celica_ABS/Celica_Skin04_Prefab.prefab"],
    9923001: [99230, 1, 9923001, 99230, "Spine/Char/Seraphina_ABS/Seraphina_Skin01_Prefab.prefab"],
    9923002: [99230, 2, 9923002, 99230, "Spine/Char/Seraphina_ABS/Seraphina_Skin02_Prefab.prefab"],
    9923101: [99231, 1, 9923101, 99231, "Spine/Char/Virelia_ABS/Virelia_Skin01_Prefab.prefab"],
    9923102: [99231, 2, 9923102, 99231, "Spine/Char/Virelia_ABS/Virelia_Skin02_Prefab.prefab"],
    9923301: [99233, 1, 9923301, 99233, "Spine/Char/Shion_ABS/Shion_Skin01_Prefab.prefab"],
    9923401: [99234, 1, 9923401, 99234, "Spine/Char/Tiana_ABS/Tiana_Skin01_Prefab.prefab"],
    9923402: [99234, 2, 9923402, 99234, "Spine/Char/Tiana_ABS/Tiana_Skin02_Prefab.prefab"],
    9923701: [99237, 1, 9923701, 99237, "Spine/Char/Enya_ABS/Enya_Skin01_Prefab.prefab"],
    9923702: [99237, 2, 9923702, 99237, "Spine/Char/Enya_ABS/Enya_Skin02_Prefab.prefab"],
    9923801: [99238, 1, 9923801, 99238, "Spine/Char/Alia_ABS/Alia_Skin01_Prefab.prefab"],
    9923802: [99238, 2, 9923802, 99238, "Spine/Char/Alia_ABS/Alia_Skin02_Prefab.prefab"],
    9923901: [99239, 1, 9923901, 99239, "Spine/Char/Ilia_ABS/Ilia_Skin01_Prefab.prefab"],
    9924001: [99240, 1, 9924001, 99240, "Spine/Char/Safreen_ABS/Safreen_Skin01_Prefab.prefab"],
    9924002: [99240, 2, 9924002, 99240, "Spine/Char/Safreen_ABS/Safreen_Skin02_Prefab.prefab"],
    9924101: [99241, 1, 9924101, 99241, "Spine/Char/Nornorin_ABS/Nornorin_Skin01_Prefab.prefab"],
    9924301: [99243, 1, 9924301, 99243, "Spine/Char/Hibiscus_ABS/Hibiscus_Skin01_Prefab.prefab"],
    9924302: [99243, 2, 9924302, 99243, "Spine/Char/Hibiscus_ABS/Hibiscus_Skin02_Prefab.prefab"],
    9924401: [99244, 1, 9924401, 99244, "Spine/Char/Randele_ABS/Randele_Skin01_Prefab.prefab"],
    9924402: [99244, 2, 9924402, 99244, "Spine/Char/Randele_ABS/Randele_Skin02_Prefab.prefab"],
    9924403: [99244, 3, 9924403, 99244, "Spine/Char/Randele_ABS/Randele_Skin03_Prefab.prefab"],
    9924501: [99245, 1, 9924501, 99245, "Spine/Char/MarieRose_ABS/MarieRose_Skin01_Prefab.prefab"],
    9924601: [99246, 1, 9924601, 99246, "Spine/Char/Nyotengu_ABS/Nyotengu_Skin01_Prefab.prefab"],
    9924802: [99248, 2, 9924802, 99248, "Spine/Char/Sylrna_ABS/Sylrna_Skin02_Prefab.prefab"],
    9924901: [99249, 1, 9924901, 99249, "Spine/Char/Macaera_ABS/Macaera_Skin01_Prefab.prefab"],
    9924902: [99249, 2, 9924902, 99249, "Spine/Char/Macaera_ABS/Macaera_Skin02_Prefab.prefab"],
    9925001: [99250, 1, 9925001, 99250, "Spine/Char/Shem_ABS/Shem_Skin01_Prefab.prefab"],
    9925201: [99252, 1, 9925201, 99252, "Spine/Char/Lukhmaan_ABS/Lukhmaan_Skin01_Prefab.prefab"],
    9925301: [99253, 1, 9925301, 99253, "Spine/Char/Abishai_ABS/Abishai_Skin01_Prefab.prefab"],
    9925401: [99254, 1, 9925401, 99254, "Spine/Char/Reah_ABS/Reah_Skin01_Prefab.prefab"],
    9925402: [99254, 2, 9925402, 99254, "Spine/Char/Reah_ABS/Reah_Skin02_Prefab.prefab"],
    9925501: [99255, 1, 9925501, 99255, "Spine/Char/Elvis_ABS/Elvis_Skin01_Prefab.prefab"],
    9925502: [99255, 2, 9925502, 99255, "Spine/Char/Elvis_ABS/Elvis_Skin02_Prefab.prefab"],
    9925601: [99256, 1, 9925601, 99256, "Spine/Char/Erza_ABS/Erza_Skin01_Prefab.prefab"],
    9925701: [99257, 1, 9925701, 99257, "Spine/Char/Lucy_ABS/Lucy_Skin01_Prefab.prefab"],
    9925901: [99259, 1, 9925901, 99259, "Spine/Char/Rapier_ABS/Rapier_Skin01_Prefab.prefab"],
    9926201: [99262, 1, 9926201, 99262, "Spine/Char/NPC_Bianca_ABS/Bianca_Skin01_Prefab.prefab"],
  },
  scope: 'NATIVE_ALTERNATE_BUST_PRIMARY_REPEAT65_SOURCE_ONLY',
  rawAcquisition: {
    2202: {},
    2606: {},
    2907: {},
    4402: {},
    8907: {},
    10004: {},
    11603: {"GetPathType": 4},
    9917703: {"GetPathType": 4},
    9918403: {},
    9918603: {"GetPathType": 4},
    9918604: {},
    9918703: {"GetPathType": 4},
    9919102: {},
    9919203: {"GetPathType": 4},
    9919703: {},
    9919802: {},
    9920302: {},
    9920502: {},
    9920602: {},
    9921302: {},
    9921502: {"GetPathType": 4},
    9921504: {"GetPathType": 4},
    9921802: {"GetPathType": 4},
    9921803: {"GetPathType": 4},
    9922601: {"GetPathType": 2},
    9922701: {"GetPathType": 2},
    9922902: {"GetPathType": 4},
    9922903: {"GetPathType": 4},
    9922904: {"GetPathType": 4},
    9923001: {"GetPathType": 2},
    9923002: {},
    9923101: {"GetPathType": 2},
    9923102: {"GetPathType": 4},
    9923301: {"GetPathType": 2},
    9923401: {"GetPathType": 2},
    9923402: {},
    9923701: {"GetPathType": 2},
    9923702: {},
    9923801: {"GetPathType": 2},
    9923802: {"GetPathType": 4},
    9923901: {"GetPathType": 2},
    9924001: {"GetPathType": 2},
    9924002: {"GetPathType": 4},
    9924101: {"GetPathType": 2},
    9924301: {"GetPathType": 2},
    9924302: {},
    9924401: {"GetPathType": 2},
    9924402: {},
    9924403: {"GetPathType": 4},
    9924501: {"GetPathType": 2},
    9924601: {"GetPathType": 2},
    9924802: {"GetPathType": 4},
    9924901: {"GetPathType": 2},
    9924902: {"GetPathType": 4},
    9925001: {"GetPathType": 2},
    9925201: {"GetPathType": 2},
    9925301: {"GetPathType": 2},
    9925401: {"GetPathType": 2},
    9925402: {"GetPathType": 4},
    9925501: {"GetPathType": 2},
    9925502: {"GetPathType": 4},
    9925601: {"GetPathType": 2},
    9925701: {"GetPathType": 2},
    9925901: {"GetPathType": 2},
    9926201: {"GetPathType": 2},
  },
  alternateBust: {
    2202: "Spine/Char/Jessica_ABS/Bust_Jessica_Skin02_Prefab.prefab",
    2606: "Spine/Char/Luna_ABS/Bust_Luna_Skin07_Prefab.prefab",
    2907: "Spine/Char/Tialice_ABS/Bust_Tialice_Skin07_Prefab.prefab",
    4402: "Spine/Char/Lyatt_ABS/Bust_Lyatt_Skin02_Prefab.prefab",
    8907: "Spine/Char/Yulia_ABS/Bust_Yulia_Skin07_Prefab.prefab",
    10004: "Spine/Char/Rozenciel_ABS/Bust_Rozenciel_Skin04_Prefab.prefab",
    11603: "Spine/Char/Noemi_ABS/Bust_Noemi_Skin03_Prefab.prefab",
    9917703: "Spine/Char/Kaguya_ABS/Bust_Kaguya_Skin03_Prefab.prefab",
    9918403: "Spine/Char/Lightbringer_ABS/Bust_Lightbringer_Skin03_Prefab.prefab",
    9918603: "Spine/Char/Light&Shadow_ABS/Bust_Light&Shadow_Skin03_Prefab.prefab",
    9918604: "Spine/Char/Light&Shadow_ABS/Bust_Light&Shadow_Skin04_Prefab.prefab",
    9918703: "Spine/Char/GirlInShell_ABS/Bust_GirlInShell_Skin03_Prefab.prefab",
    9919102: "Spine/Char/Lugner_ABS/Bust_Lugner_Skin02_Prefab.prefab",
    9919203: "Spine/Char/Grunhind_ABS/Bust_Grunhind_Skin03_Prefab.prefab",
    9919703: "Spine/Char/Awakener_ABS/Bust_Awakener_Skin03_Prefab.prefab",
    9919802: "Spine/Char/Amadeus_ABS/Bust_Amadeus_Skin02_Prefab.prefab",
    9920302: "Spine/Char/Nymph_ABS/Bust_Nymph_Skin02_Prefab.prefab",
    9920502: "Spine/Char/Tour-milk_ABS/Bust_Tour-milk_Skin02_Prefab.prefab",
    9920602: "Spine/Char/Iris_ABS/Bust_Iris_Skin02_Prefab.prefab",
    9921302: "Spine/Char/NPC_Jack_ABS/Bust_Jack_Skin02_Prefab.prefab",
    9921502: "Spine/Char/Andriole_ABS/Bust_Andriole_Skin02_Prefab.prefab",
    9921504: "Spine/Char/Andriole_ABS/Bust_Andriole_Skin04_Prefab.prefab",
    9921802: "Spine/Char/Isolde_ABS/Bust_Isolde_Skin02_Prefab.prefab",
    9921803: "Spine/Char/Isolde_ABS/Bust_Isolde_Skin03_Prefab.prefab",
    9922601: "Spine/Char/Tyrantel_ABS/Bust_Tyrantel_Skin01_Prefab.prefab",
    9922701: "Spine/Char/Tabres_ABS/Bust_Tabres_Skin01_Prefab.prefab",
    9922902: "Spine/Char/Celica_ABS/Bust_Celica_Skin02_Prefab.prefab",
    9922903: "Spine/Char/Celica_ABS/Bust_Celica_Skin03_Prefab.prefab",
    9922904: "Spine/Char/Celica_ABS/Bust_Celica_Skin04_Prefab.prefab",
    9923001: "Spine/Char/Seraphina_ABS/Bust_Seraphina_Skin01_Prefab.prefab",
    9923002: "Spine/Char/Seraphina_ABS/Bust_Seraphina_Skin02_Prefab.prefab",
    9923101: "Spine/Char/Virelia_ABS/Bust_Virelia_Skin01_Prefab.prefab",
    9923102: "Spine/Char/Virelia_ABS/Bust_Virelia_Skin02_Prefab.prefab",
    9923301: "Spine/Char/Shion_ABS/Bust_Shion_Skin01_Prefab.prefab",
    9923401: "Spine/Char/Tiana_ABS/Bust_Tiana_Skin01_Prefab.prefab",
    9923402: "Spine/Char/Tiana_ABS/Bust_Tiana_Skin02_Prefab.prefab",
    9923701: "Spine/Char/Enya_ABS/Bust_Enya_Skin01_Prefab.prefab",
    9923702: "Spine/Char/Enya_ABS/Bust_Enya_Skin02_Prefab.prefab",
    9923801: "Spine/Char/Alia_ABS/Bust_Alia_Skin01_Prefab.prefab",
    9923802: "Spine/Char/Alia_ABS/Bust_Alia_Skin02_Prefab.prefab",
    9923901: "Spine/Char/Ilia_ABS/Bust_Ilia_Skin01_Prefab.prefab",
    9924001: "Spine/Char/Safreen_ABS/Bust_Safreen_Skin01_Prefab.prefab",
    9924002: "Spine/Char/Safreen_ABS/Bust_Safreen_Skin02_Prefab.prefab",
    9924101: "Spine/Char/Nornorin_ABS/Bust_Nornorin_Skin01_Prefab.prefab",
    9924301: "Spine/Char/Hibiscus_ABS/Bust_Hibiscus_Skin01_Prefab.prefab",
    9924302: "Spine/Char/Hibiscus_ABS/Bust_Hibiscus_Skin02_Prefab.prefab",
    9924401: "Spine/Char/Randele_ABS/Bust_Randele_Skin01_Prefab.prefab",
    9924402: "Spine/Char/Randele_ABS/Bust_Randele_Skin02_Prefab.prefab",
    9924403: "Spine/Char/Randele_ABS/Bust_Randele_Skin03_Prefab.prefab",
    9924501: "Spine/Char/MarieRose_ABS/Bust_MarieRose_Skin01_Prefab.prefab",
    9924601: "Spine/Char/Nyotengu_ABS/Bust_Nyotengu_Skin01_Prefab.prefab",
    9924802: "Spine/Char/Sylrna_ABS/Bust_Sylrna_Skin02_Prefab.prefab",
    9924901: "Spine/Char/Macaera_ABS/Bust_Macaera_Skin01_Prefab.prefab",
    9924902: "Spine/Char/Macaera_ABS/Bust_Macaera_Skin02_Prefab.prefab",
    9925001: "Spine/Char/Shem_ABS/Bust_Shem_Skin01_Prefab.prefab",
    9925201: "Spine/Char/Lukhmaan_ABS/Bust_Lukhmaan_Skin01_Prefab.prefab",
    9925301: "Spine/Char/Abishai_ABS/Bust_Abishai_Skin01_Prefab.prefab",
    9925401: "Spine/Char/Reah_ABS/Bust_Reah_Skin01_Prefab.prefab",
    9925402: "Spine/Char/Reah_ABS/Bust_Reah_Skin02_Prefab.prefab",
    9925501: "Spine/Char/Elvis_ABS/Bust_Elvis_Skin01_Prefab.prefab",
    9925502: "Spine/Char/Elvis_ABS/Bust_Elvis_Skin02_Prefab.prefab",
    9925601: "Spine/Char/Erza_ABS/Bust_Erza_Skin01_Prefab.prefab",
    9925701: "Spine/Char/Lucy_ABS/Bust_Lucy_Skin01_Prefab.prefab",
    9925901: "Spine/Char/Rapier_ABS/Bust_Rapier_Skin01_Prefab.prefab",
    9926201: "Spine/Char/NPC_Bianca_ABS/Bust_Bianca_Skin01_Prefab.prefab",
  },
};
const ALTERNATE_BUST_RESIDUAL18 = {
  ids: [9926001, 9926002, 9926101, 9926103, 9926301, 9926302, 9926501, 9926701, 9927001, 9927101, 9927201, 9927401, 9927501, 9927601, 9927702, 9927802, 9928001, 9928701],
  directory: 'assets/skin-admissions/native-alternate-bust-residual18',
  evidencePath: 'evidence/assets/skin-native-alternate-bust-primary-source-residual18.v1.json',
  evidenceSHA256: 'c5ba0e0efe0b252b254b17017598728ae331e8fc2743cb29346dfe3ffc164973',
  bindings: {
    9926001: [99260, 1, 9926001, 99260, "Spine/Char/Sharikh_ABS/Sharikh_Skin01_Prefab.prefab"],
    9926002: [99260, 2, 9926002, 99260, "Spine/Char/Sharikh_ABS/Sharikh_Skin02_Prefab.prefab"],
    9926101: [99261, 1, 9926101, 99261, "Spine/Char/Humbaba_ABS/Humbaba_Skin01_Prefab.prefab"],
    9926103: [99261, 3, 9926103, 99261, "Spine/Char/Humbaba_ABS/Humbaba_Skin03_Prefab.prefab"],
    9926301: [99263, 1, 9926301, 99263, "Spine/Char/NPC_Cybele_ABS/Cybele_Skin01_Prefab.prefab"],
    9926302: [99263, 2, 9926302, 99263, "Spine/Char/NPC_Cybele_ABS/Cybele_Skin02_Prefab.prefab"],
    9926501: [99265, 1, 9926501, 99265, "Spine/Char/Reiga_ABS/Reiga_Skin01_Prefab.prefab"],
    9926701: [99267, 1, 9926701, 99267, "Spine/Char/Reisalin_ABS/Reisalin_Skin01_Prefab.prefab"],
    9927001: [99270, 1, 9927001, 99270, "Spine/Char/Taj_ABS/Taj_Skin01_Prefab.prefab"],
    9927101: [99271, 1, 9927101, 99271, "Spine/Char/Lynn_ABS/Lynn_Skin01_Prefab.prefab"],
    9927201: [99272, 1, 9927201, 99272, "Spine/Char/Mullin_ABS/Mullin_Skin01_Prefab.prefab"],
    9927401: [99274, 1, 9927401, 99274, "Spine/Char/Ranka_ABS/Ranka_Skin01_Prefab.prefab"],
    9927501: [99275, 1, 9927501, 99275, "Spine/Char/Ora_ABS/Ora_Skin01_Prefab.prefab"],
    9927601: [99276, 1, 9927601, 99276, "Spine/Char/Miyuki_ABS/Miyuki_Skin01_Prefab.prefab"],
    9927702: [99277, 2, 9927702, 99277, "Spine/Char/D-Boy_ABS/D-Boy_Skin02_Prefab.prefab"],
    9927802: [99278, 2, 9927802, 99278, "Spine/Char/Shinya_ABS/Shinya_Skin02_Prefab.prefab"],
    9928001: [99280, 1, 9928001, 99280, "Spine/Char/Sallune_ABS/Sallune_Skin01_Prefab.prefab"],
    9928701: [99287, 1, 9928701, 99287, "Spine/Char/Necroblade_ABS/Necroblade_Skin01_Prefab.prefab"],
  },
  scope: 'NATIVE_ALTERNATE_BUST_PRIMARY_RESIDUAL18_SOURCE_ONLY',
  rawAcquisition: {
    9926001: {"GetPathType": 2},
    9926002: {},
    9926101: {"GetPathType": 2},
    9926103: {"GetPathType": 4},
    9926301: {"GetPathType": 2},
    9926302: {"GetPathType": 4},
    9926501: {"GetPathType": 2},
    9926701: {"GetPathType": 2},
    9927001: {"GetPathType": 2},
    9927101: {"GetPathType": 2},
    9927201: {"GetPathType": 2},
    9927401: {"GetPathType": 2},
    9927501: {"GetPathType": 2},
    9927601: {},
    9927702: {},
    9927802: {},
    9928001: {"GetPathType": 2},
    9928701: {"GetPathType": 2},
  },
  alternateBust: {
    9926001: "Spine/Char/Sharikh_ABS/Bust_Sharikh_Skin01_Prefab.prefab",
    9926002: "Spine/Char/Sharikh_ABS/Bust_Sharikh_Skin02_Prefab.prefab",
    9926101: "Spine/Char/Humbaba_ABS/Bust_Humbaba_Skin01_Prefab.prefab",
    9926103: "Spine/Char/Humbaba_ABS/Bust_Humbaba_Skin03_Prefab.prefab",
    9926301: "Spine/Char/NPC_Cybele_ABS/Bust_Cybele_Skin01_Prefab.prefab",
    9926302: "Spine/Char/NPC_Cybele_ABS/Bust_Cybele_Skin02_Prefab.prefab",
    9926501: "Spine/Char/Reiga_ABS/Bust_Reiga_Skin01_Prefab.prefab",
    9926701: "Spine/Char/Reisalin_ABS/Bust_Reisalin_Skin01_Prefab.prefab",
    9927001: "Spine/Char/Taj_ABS/Bust_Taj_Skin01_Prefab.prefab",
    9927101: "Spine/Char/Lynn_ABS/Bust_Lynn_Skin01_Prefab.prefab",
    9927201: "Spine/Char/Mullin_ABS/Bust_Mullin_Skin01_Prefab.prefab",
    9927401: "Spine/Char/Ranka_ABS/Bust_Ranka_Skin01_Prefab.prefab",
    9927501: "Spine/Char/Ora_ABS/Bust_Ora_Skin01_Prefab.prefab",
    9927601: "Spine/Char/Miyuki_ABS/Bust_Miyuki_Skin01_Prefab.prefab",
    9927702: "Spine/Char/D-Boy_ABS/Bust_D-Boy_Skin02_Prefab.prefab",
    9927802: "Spine/Char/Shinya_ABS/Bust_Shinya_Skin02_Prefab.prefab",
    9928001: "Spine/Char/Sallune_ABS/Bust_Sallune_Skin01_Prefab.prefab",
    9928701: "Spine/Char/Necroblade_ABS/Bust_Necroblade_Skin01_Prefab.prefab",
  },
};
const LEGACY_RECEIPT_PILOT5 = {
  ids: [5106, 12504, 9920402, 9920802, 9921503],
  directory: 'assets/skin-admissions/native-legacy-receipt-pilot5',
  evidencePath: 'evidence/assets/skin-native-legacy-receipt-source-pilot5.v1.json',
  evidenceSHA256: '4efbee7e13e68a01d3adfe21843916aa8f5e52bc14d827c5fa6f927066a411f9',
  bindings: {
    5106: [51, 7, 5106, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin07_Prefab.prefab"],
    12504: [125, 4, 12504, 125, "Spine/Char/Licorice_ABS/Licorice_Skin04_Prefab.prefab"],
    9920402: [99204, 2, 9920402, 99204, "Spine/Char/Tatalia_ABS/Tatalia_Skin02_Prefab.prefab"],
    9920802: [99208, 2, 9920802, 99208, "Spine/Char/Precia_ABS/Precia_Skin02_Prefab.prefab"],
    9921503: [99215, 3, 9921503, 99215, "Spine/Char/Andriole_ABS/Andriole_Skin03_Prefab.prefab"],
  },
  scope: 'NATIVE_LEGACY_RECEIPT_PILOT5_SOURCE_ONLY',
  rawAcquisition: {
    5106: {},
    12504: {},
    9920402: {},
    9920802: {"GetPathType": 4},
    9921503: {},
  },
  alternateBust: {
    5106: "Spine/Char/Schelfaniel_ABS/Bust_Schelfaniel_Skin07_Prefab.prefab",
    12504: "Spine/Char/Licorice_ABS/Bust_Licorice_Skin04_Prefab.prefab",
    9920402: "Spine/Char/Tatalia_ABS/Bust_Tatalia_Skin02_Prefab.prefab",
    9920802: "Spine/Char/Precia_ABS/Bust_Precia_Skin02_Prefab.prefab",
    9921503: "Spine/Char/Andriole_ABS/Bust_Andriole_Skin03_Prefab.prefab",
  },
  legacyReceiptKeys: ["alphaExtrema", "atlasSHA256", "bbox", "bundle", "bundleBytes", "bundleMtime", "bundleSHA256", "charImageId", "configuredAnimationName", "dependencies", "elapsedSeconds", "height", "heroId", "objects", "outputBytes", "outputSHA256", "pose", "prefab", "prefabRuntimePath", "renderableAttachmentCount", "skeletonSHA256", "skinId", "skinName", "source", "sourceCanvas", "spineVersion", "status", "texturePngSHA256", "textureRuntimePath", "triangleCount", "width"],
  legacyLocatorIds: {
    5106: 1108,
    12504: 1101,
    9920402: 890,
    9920802: 981,
    9921503: 937,
  },
};
const LEGACY_RECEIPT_REPEAT18 = {
  ids: [9921602, 9921603, 9922002, 9922801, 9922802, 9923902, 9924801, 9924803, 9925902, 9926102, 9926601, 9926801, 9927202, 9927901, 9928201, 9928301, 9928401, 9928501],
  directory: 'assets/skin-admissions/native-legacy-receipt-repeat18',
  evidencePath: 'evidence/assets/skin-native-legacy-receipt-source-repeat18.v1.json',
  evidenceSHA256: 'b7888a342a43df9838f9d0df2f929368fc1f9fa690a76cc1c133d67f37ef0fe0',
  bindings: {
    9921602: [99216, 2, 9921602, 99216, "Spine/Char/Eshean_ABS/Eshean_Skin02_Prefab.prefab"],
    9921603: [99216, 3, 9921603, 99216, "Spine/Char/Eshean_ABS/Eshean_Skin03_Prefab.prefab"],
    9922002: [99220, 2, 9922002, 99220, "Spine/Char/Patricia_ABS/Patricia_Skin02_Prefab.prefab"],
    9922801: [99228, 1, 9922801, 99228, "Spine/Char/Ymir_ABS/Ymir_Skin01_Prefab.prefab"],
    9922802: [99228, 2, 9922802, 99228, "Spine/Char/Ymir_ABS/Ymir_Skin02_Prefab.prefab"],
    9923902: [99239, 2, 9923902, 99239, "Spine/Char/Ilia_ABS/Ilia_Skin02_Prefab.prefab"],
    9924801: [99248, 1, 9924801, 99248, "Spine/Char/Sylrna_ABS/Sylrna_Skin01_Prefab.prefab"],
    9924803: [99248, 3, 9924803, 99248, "Spine/Char/Sylrna_ABS/Sylrna_Skin03_Prefab.prefab"],
    9925902: [99259, 2, 9925902, 99259, "Spine/Char/Rapier_ABS/Rapier_Skin02_Prefab.prefab"],
    9926102: [99261, 2, 9926102, 99261, "Spine/Char/Humbaba_ABS/Humbaba_Skin02_Prefab.prefab"],
    9926601: [99266, 1, 9926601, 99266, "Spine/Char/Sanger_ABS/Sanger_Skin01_Prefab.prefab"],
    9926801: [99268, 1, 9926801, 99268, "Spine/Char/Lila_ABS/Lila_Skin01_Prefab.prefab"],
    9927202: [99272, 2, 9927202, 99272, "Spine/Char/Mullin_ABS/Mullin_Skin02_Prefab.prefab"],
    9927901: [99279, 1, 9927901, 99279, "Spine/Char/Ashi_ABS/Ashi_Skin01_Prefab.prefab"],
    9928201: [99282, 1, 9928201, 99282, "Spine/Char/Banshee_ABS/Banshee_Skin01_Prefab.prefab"],
    9928301: [99283, 1, 9928301, 99283, "Spine/Char/Kumo_ABS/Kumo_Skin01_Prefab.prefab"],
    9928401: [99284, 1, 9928401, 99284, "Spine/Char/Kurogi_ABS/Kurogi_Skin01_Prefab.prefab"],
    9928501: [99285, 1, 9928501, 99285, "Spine/Char/Hidaka_ABS/Hidaka_Skin01_Prefab.prefab"],
  },
  scope: 'NATIVE_LEGACY_RECEIPT_REPEAT18_SOURCE_ONLY',
  rawAcquisition: {
    9921602: {"GetPathType": 4},
    9921603: {},
    9922002: {"GetPathType": 4},
    9922801: {"GetPathType": 2},
    9922802: {"GetPathType": 4},
    9923902: {"GetPathType": 4},
    9924801: {"GetPathType": 2},
    9924803: {"GetPathType": 4},
    9925902: {"GetPathType": 4},
    9926102: {},
    9926601: {"GetPathType": 2},
    9926801: {"GetPathType": 2},
    9927202: {},
    9927901: {"GetPathType": 2},
    9928201: {"GetPathType": 2},
    9928301: {"GetPathType": 2},
    9928401: {"GetPathType": 2},
    9928501: {"GetPathType": 2},
  },
  alternateBust: {
    9921602: "Spine/Char/Eshean_ABS/Bust_Eshean_Skin02_Prefab.prefab",
    9921603: "Spine/Char/Eshean_ABS/Bust_Eshean_Skin03_Prefab.prefab",
    9922002: "Spine/Char/Patricia_ABS/Bust_Patricia_Skin02_Prefab.prefab",
    9922801: "Spine/Char/Ymir_ABS/Bust_Ymir_Skin01_Prefab.prefab",
    9922802: "Spine/Char/Ymir_ABS/Bust_Ymir_Skin02_Prefab.prefab",
    9923902: "Spine/Char/Ilia_ABS/Bust_Ilia_Skin02_Prefab.prefab",
    9924801: "Spine/Char/Sylrna_ABS/Bust_Sylrna_Skin01_Prefab.prefab",
    9924803: "Spine/Char/Sylrna_ABS/Bust_Sylrna_Skin03_Prefab.prefab",
    9925902: "Spine/Char/Rapier_ABS/Bust_Rapier_Skin02_Prefab.prefab",
    9926102: "Spine/Char/Humbaba_ABS/Bust_Humbaba_Skin02_Prefab.prefab",
    9926601: "Spine/Char/Sanger_ABS/Bust_Sanger_Skin01_Prefab.prefab",
    9926801: "Spine/Char/Lila_ABS/Bust_Lila_Skin01_Prefab.prefab",
    9927202: "Spine/Char/Mullin_ABS/Bust_Mullin_Skin02_Prefab.prefab",
    9927901: "Spine/Char/Ashi_ABS/Bust_Ashi_Skin01_Prefab.prefab",
    9928201: "Spine/Char/Banshee_ABS/Bust_Banshee_Skin01_Prefab.prefab",
    9928301: "Spine/Char/Kumo_ABS/Bust_Kumo_Skin01_Prefab.prefab",
    9928401: "Spine/Char/Kurogi_ABS/Bust_Kurogi_Skin01_Prefab.prefab",
    9928501: "Spine/Char/Hidaka_ABS/Bust_Hidaka_Skin01_Prefab.prefab",
  },
  legacyReceiptKeys: LEGACY_RECEIPT_PILOT5.legacyReceiptKeys,
  legacyLocatorIds: {
    9921602: 897,
    9921603: 980,
    9922002: 1104,
    9922801: 812,
    9922802: 936,
    9923902: 944,
    9924801: 2005,
    9924803: 1114,
    9925902: 1106,
    9926102: 1105,
    9926601: 1102,
    9926801: 1103,
    9927202: 1116,
    9927901: 1107,
    9928201: 1110,
    9928301: 1111,
    9928401: 1112,
    9928501: 1113,
  },
};
const LEGACY_RECEIPT_NO_ALT_PILOT5 = {
  ids: [505, 904, 2801, 2806, 2906],
  directory: 'assets/skin-admissions/native-legacy-receipt-noalt-pilot5',
  evidencePath: 'evidence/assets/skin-native-legacy-receipt-noalt-source-pilot5.v1.json',
  evidenceSHA256: 'd12d16d1eec1125aca28370b81147d62f3e691741453939b0e99e1300679dd08',
  bindings: {
    505: [5, 5, 505, 5, "Spine/Char/Chris_ABS/Chris_Skin06_Prefab.prefab"],
    904: [9, 4, 904, 9, "Spine/Char/Bozel_ABS/Bozel_Skin04_Prefab.prefab"],
    2801: [28, 1, 2801, 28, "Spine/Char/Zalrahda_ABS/Zalrahda01_Prefab.prefab"],
    2806: [28, 7, 2806, 28, "Spine/Char/Zalrahda_ABS/Zalrahda_Skin07_Prefab.prefab"],
    2906: [29, 6, 2906, 29, "Spine/Char/Tialice_ABS/Tialice_Skin06_Prefab.prefab"],
  },
  scope: 'LEGACY_RECEIPT_PRIMARY_NO_ALT_SOURCE_ONLY',
  rawAcquisition: {
    505: {"GetPathType": 4},
    904: {"GetPathType": 2},
    2801: {"GetPathType": 2},
    2806: {"GetPathType": 4},
    2906: {},
  },
  legacyNoAlternate: true,
  legacyReceiptKeys: LEGACY_RECEIPT_PILOT5.legacyReceiptKeys,
  legacyLocatorIds: {
    505: 718,
    904: 429,
    2801: 50,
    2806: 700,
    2906: 650,
  },
};
const LEGACY_RECEIPT_NO_ALT_REPEAT29 = {
  ids: [3502, 8901, 10801, 12204, 12902, 9916803, 9917103, 9917202, 9917303, 9917602, 9918601, 9918602, 9918801, 9918901, 9918902, 9919001, 9919101, 9919201, 9919301, 9919701, 9920301, 9920501, 9920601, 9920801, 9921501, 9921601, 9921701, 9922001, 9922201],
  directory: 'assets/skin-admissions/native-legacy-receipt-noalt-repeat29',
  evidencePath: 'evidence/assets/skin-native-legacy-receipt-noalt-source-repeat29.v1.json',
  evidenceSHA256: 'ad636ba01d6c1ca50bec1afaf9c19d5a218a888ebbe9962afeb3c75e9da2f03e',
  bindings: {
    3502: [35, 2, 3502, 35, "Spine/Char/NPC_Anjelica_ABS/Anjelica_Skin02_Prefab.prefab"],
    8901: [89, 1, 8901, 89, "Spine/Char/Yulia_ABS/Yulia_Skin01_Prefab.prefab"],
    10801: [108, 1, 10801, 108, "Spine/Char/KreugerTheWicked_ABS/Kreuger_Skin01_Prefab.prefab"],
    12204: [122, 4, 12204, 122, "Spine/Char/Hilda_ABS/Hilda_Skin04_Prefab.prefab"],
    12902: [129, 2, 12902, 129, "Spine/Char/Gustav_ABS/Gustav_Skin02_Prefab.prefab"],
    9916803: [99168, 3, 9916803, 99168, "Spine/Char/Erma_ABS/Erma_Skin03_Prefab.prefab"],
    9917103: [99171, 3, 9917103, 99171, "Spine/Char/SaintArk_ABS/SaintArk_Skin03_Prefab.prefab"],
    9917202: [99172, 2, 9917202, 99172, "Spine/Char/Consul_ABS/Consul_Skin02_Prefab.prefab"],
    9917303: [99173, 3, 9917303, 99173, "Spine/Char/Chancellor_ABS/Chancellor_Skin03_Prefab.prefab"],
    9917602: [99176, 2, 9917602, 99176, "Spine/Char/Carolian_ABS/Carolian_Skin02_Prefab.prefab"],
    9918601: [99186, 1, 9918601, 99186, "Spine/Char/Light&Shadow_ABS/Light&Shadow_Skin01_Prefab.prefab"],
    9918602: [99186, 2, 9918602, 99186, "Spine/Char/Light&Shadow_ABS/Light&Shadow_Skin02_Prefab.prefab"],
    9918801: [99188, 1, 9918801, 99188, "Spine/Char/RioBec_ABS/RioBec_Skin01_Prefab.prefab"],
    9918901: [99189, 1, 9918901, 99189, "Spine/Char/Zion_ABS/Zion_Skin01_Prefab.prefab"],
    9918902: [99189, 2, 9918902, 99189, "Spine/Char/Zion_ABS/Zion_Skin02_Prefab.prefab"],
    9919001: [99190, 1, 9919001, 99190, "Spine/Char/Polyal_ABS/Polyal_Skin01_Prefab.prefab"],
    9919101: [99191, 1, 9919101, 99191, "Spine/Char/Lugner_ABS/Lugner_Skin01_Prefab.prefab"],
    9919201: [99192, 1, 9919201, 99192, "Spine/Char/Grunhind_ABS/Grunhind_Skin01_Prefab.prefab"],
    9919301: [99193, 1, 9919301, 99193, "Spine/Char/Yoa&Constanta_ABS/Yoa&Constanta_Skin01_Prefab.prefab"],
    9919701: [99197, 1, 9919701, 99197, "Spine/Char/Awakener_ABS/Awakener_Skin01_Prefab.prefab"],
    9920301: [99203, 1, 9920301, 99203, "Spine/Char/Nymph_ABS/Nymph_Skin01_Prefab.prefab"],
    9920501: [99205, 1, 9920501, 99205, "Spine/Char/Tour-milk_ABS/Tour-milk_Skin01_Prefab.prefab"],
    9920601: [99206, 1, 9920601, 99206, "Spine/Char/Iris_ABS/Iris_Skin01_Prefab.prefab"],
    9920801: [99208, 1, 9920801, 99208, "Spine/Char/Precia_ABS/Precia_Skin01_Prefab.prefab"],
    9921501: [99215, 1, 9921501, 99215, "Spine/Char/Andriole_ABS/Andriole_Skin01_Prefab.prefab"],
    9921601: [99216, 1, 9921601, 99216, "Spine/Char/Eshean_ABS/Eshean_Skin01_Prefab.prefab"],
    9921701: [99217, 1, 9921701, 99217, "Spine/Char/Hofmann_ABS/Hofmann_Skin01_Prefab.prefab"],
    9922001: [99220, 1, 9922001, 99220, "Spine/Char/Patricia_ABS/Patricia_Skin01_Prefab.prefab"],
    9922201: [99222, 1, 9922201, 99222, "Spine/Char/Archanfel_ABS/Archanfel_Skin01_Prefab.prefab"],
  },
  scope: 'LEGACY_RECEIPT_PRIMARY_NO_ALT_REPEAT29_SOURCE_ONLY',
  rawAcquisition: {
    3502: {"GetPathType": 2},
    8901: {"GetPathType": 2},
    10801: {"GetPathType": 2},
    12204: {"GetPathType": 4},
    12902: {},
    9916803: {"GetPathType": 4},
    9917103: {"GetPathType": 4},
    9917202: {},
    9917303: {"GetPathType": 4},
    9917602: {},
    9918601: {"GetPathType": 2},
    9918602: {},
    9918801: {"GetPathType": 2},
    9918901: {"GetPathType": 2},
    9918902: {},
    9919001: {"GetPathType": 2},
    9919101: {"GetPathType": 2},
    9919201: {"GetPathType": 2},
    9919301: {"GetPathType": 2},
    9919701: {"GetPathType": 2},
    9920301: {"GetPathType": 2},
    9920501: {"GetPathType": 2},
    9920601: {"GetPathType": 2},
    9920801: {"GetPathType": 2},
    9921501: {"GetPathType": 2},
    9921601: {"GetPathType": 2},
    9921701: {"GetPathType": 2},
    9922001: {"GetPathType": 2},
    9922201: {"GetPathType": 2},
  },
  legacyNoAlternate: true,
  legacyReceiptKeys: LEGACY_RECEIPT_PILOT5.legacyReceiptKeys,
  legacyLocatorIds: {
    3502: 430,
    8901: 90,
    10801: 436,
    12204: 699,
    12902: 654,
    9916803: 780,
    9917103: 689,
    9917202: 662,
    9917303: 690,
    9917602: 688,
    9918601: 649,
    9918602: 756,
    9918801: 652,
    9918901: 653,
    9918902: 779,
    9919001: 660,
    9919101: 661,
    9919201: 670,
    9919301: 671,
    9919701: 687,
    9920301: 698,
    9920501: 704,
    9920601: 705,
    9920801: 985,
    9921501: 748,
    9921601: 754,
    9921701: 755,
    9922001: 771,
    9922201: 778,
  },
};
const MODERN_CHANGECHARS_PILOT5 = {
  ids: [3801, 5302, 9201, 12503, 9920701],
  directory: 'assets/skin-admissions/native-modern-changechars-pilot5',
  evidencePath: 'evidence/assets/skin-native-modern-changechars-source-pilot5.v1.json',
  evidenceSHA256: '83d3d6265180db00767fc93c2e7af20e842ff2d7b1f6c1ec41aa573945e333c4',
  bindings: {
    3801: [38, 1, 3801, 38, "Spine/Char/Jellioru&Lela_ABS/Jellioru&Lela_Skin01_Prefab.prefab"],
    5302: [53, 2, 5302, 53, "Spine/Char/Ranford_ABS/Ranford_Skin02_Prefab.prefab"],
    9201: [92, 1, 9201, 92, "Spine/Char/PeakJessica_ABS/PeakJessica_Skin01_Prefab.prefab"],
    12503: [125, 3, 12503, 125, "Spine/Char/Licorice_ABS/Licorice_Skin03_Prefab.prefab"],
    9920701: [99207, 1, 9920701, 99207, "Spine/Char/Roland_ABS/Roland_Skin01_Prefab.prefab"],
  },
  scope: 'MODERN_RECEIPT_CHANGECHARS_EVIDENCE_ONLY_PRIMARY_SOURCE_ONLY',
  rawAcquisition: {
    3801: {"GetPathType": 4},
    5302: {},
    9201: {"GetPathType": 2},
    12503: {"GetPathType": 4},
    9920701: {"GetPathType": 2},
  },
  modernReceiptKeys: ["alphaExtrema", "alternateBustPrefab", "atlasSHA256", "bbox", "bundle", "bundleBytes", "bundleMtime", "bundleSHA256", "changeChars", "configuredAnimationName", "dependencies", "elapsedSeconds", "height", "heroId", "heroSkinRow", "objects", "outputBytes", "outputSHA256", "pose", "prefab", "prefabRuntimePath", "purpose", "renderableAttachmentCount", "resourceRow", "skeletonSHA256", "skinId", "skinName", "skinResourceId", "source", "sourceCanvas", "spineVersion", "status", "texturePngSHA256", "textureRuntimePath", "triangleCount", "width"],
  modernChangeChars: {
    3801: [105, 106, [{"JobConnectionId": 400005, "NewJobConnectionId": 400008}, {"JobConnectionId": 400006, "NewJobConnectionId": 400009}]],
    5302: [83, 87, [{"JobConnectionId": 400355, "NewJobConnectionId": 400357}]],
    9201: [97, 98, [{"JobConnectionId": 400007, "NewJobConnectionId": 400014}]],
    12503: [229, 230, [{"JobConnectionId": 400011, "NewJobConnectionId": 400018}]],
    9920701: [371, 372, [{"JobConnectionId": 992072, "NewJobConnectionId": 400342}, {"JobConnectionId": 992074, "NewJobConnectionId": 400344}, {"JobConnectionId": 992071, "NewJobConnectionId": 400341}, {"JobConnectionId": 992073, "NewJobConnectionId": 400343}]],
  },
};
const MODERN_CHANGECHARS_REPEAT12 = {
  ids: [5301, 5303, 9202, 9203, 9204, 12501, 12502, 13301, 9917501, 9917502, 9917503, 9921201],
  directory: 'assets/skin-admissions/native-modern-changechars-repeat12',
  evidencePath: 'evidence/assets/skin-native-modern-changechars-source-repeat12.v1.json',
  evidenceSHA256: '76da477f12bb1e7dad7321d96a96b6c2611f1919e1ae8a4be5f27b677ca2b611',
  bindings: {
    5301: [53, 1, 5301, 53, "Spine/Char/Ranford_ABS/Ranford_Skin01_Prefab.prefab"],
    5303: [53, 3, 5303, 53, "Spine/Char/Ranford_ABS/Ranford_Skin03_Prefab.prefab"],
    9202: [92, 2, 9202, 92, "Spine/Char/PeakJessica_ABS/PeekJessica_Skin02_Prefab.prefab"],
    9203: [92, 3, 9203, 92, "Spine/Char/PeakJessica_ABS/PeakJessica_Skin03_Prefab.prefab"],
    9204: [92, 4, 9204, 92, "Spine/Char/PeakJessica_ABS/PeakJessica_Skin04_Prefab.prefab"],
    12501: [125, 1, 12501, 125, "Spine/Char/Licorice_ABS/Licorice_Skin01_Prefab.prefab"],
    12502: [125, 2, 12502, 125, "Spine/Char/Licorice_ABS/Licorice_Skin02_Prefab.prefab"],
    13301: [133, 1, 13301, 133, "Spine/Char/Rean_ABS/Rean_Skin01_Prefab.prefab"],
    9917501: [99175, 1, 9917501, 99175, "Spine/Char/Oboro_ABS/Oboro_Skin01_Prefab.prefab"],
    9917502: [99175, 2, 9917502, 99175, "Spine/Char/Oboro_ABS/Oboro_Skin02_Prefab.prefab"],
    9917503: [99175, 3, 9917503, 99175, "Spine/Char/Oboro_ABS/Oboro_Skin03_Prefab.prefab"],
    9921201: [99212, 1, 9921201, 99212, "Spine/Char/Apotheosis_ABS/Apotheosis_Skin01_Prefab.prefab"],
  },
  scope: 'MODERN_RECEIPT_CHANGECHARS_EVIDENCE_ONLY_PRIMARY_SOURCE_ONLY',
  rawAcquisition: {
    5301: {"GetPathType": 2},
    5303: {"GetPathType": 4},
    9202: {},
    9203: {"GetPathType": 4},
    9204: {"GetPathType": 4},
    12501: {"GetPathType": 2},
    12502: {},
    13301: {"GetPathType": 2},
    9917501: {"GetPathType": 2},
    9917502: {},
    9917503: {},
    9921201: {"GetPathType": 2},
  },
  modernReceiptKeys: MODERN_CHANGECHARS_PILOT5.modernReceiptKeys,
  modernChangeChars: {
    5301: [36, 37, [{"JobConnectionId": 400355, "NewJobConnectionId": 400356}]],
    5303: [139, 140, [{"JobConnectionId": 400355, "NewJobConnectionId": 400358}]],
    9202: [138, 139, [{"JobConnectionId": 400007, "NewJobConnectionId": 400013}]],
    9203: [246, 247, [{"JobConnectionId": 400007, "NewJobConnectionId": 400019}]],
    9204: [265, 266, [{"JobConnectionId": 400007, "NewJobConnectionId": 400027}]],
    12501: [136, 137, [{"JobConnectionId": 400011, "NewJobConnectionId": 400012}]],
    12502: [206, 207, [{"JobConnectionId": 400011, "NewJobConnectionId": 400017}]],
    13301: [140, 141, [{"JobConnectionId": 400015, "NewJobConnectionId": 400016}]],
    9917501: [286, 287, [{"JobConnectionId": 400290, "NewJobConnectionId": 400291}]],
    9917502: [343, 344, [{"JobConnectionId": 400290, "NewJobConnectionId": 400292}]],
    9917503: [425, 426, [{"JobConnectionId": 400290, "NewJobConnectionId": 400293}]],
    9921201: [385, 386, [{"JobConnectionId": 400353, "NewJobConnectionId": 400354}]],
  },
};
const MODERN_SUMMONS_PILOT5 = {
  ids: [5901, 9401, 11903, 9916802, 9919901],
  directory: 'assets/skin-admissions/native-modern-summons-pilot5',
  evidencePath: 'evidence/assets/skin-native-modern-summons-source-pilot5.v1.json',
  evidenceSHA256: '9abbcb6c1fe35896554c966a319d02c16128a7082aacbad69ec51e41c3e3b7c0',
  bindings: {
    5901: [59, 1, 5901, 59, "Spine/Char/Gizlof_ABS/Gizlof_Skin01_Prefab.prefab"],
    9401: [94, 1, 9401, 94, "Spine/Char/Aka_ABS/Aka_Skin01_Prefab.prefab"],
    11903: [119, 3, 11903, 119, "Spine/Char/Lucretia_ABS/Lucretia_Skin03_Prefab.prefab"],
    9916802: [99168, 2, 9916802, 99168, "Spine/Char/Erma_ABS/Erma_Skin02_Prefab.prefab"],
    9919901: [99199, 1, 9919901, 99199, "Spine/Char/Sagny_ABS/Sagny_Skin01_Prefab.prefab"],
  },
  scope: 'MODERN_RECEIPT_SUMMONSKINS_EVIDENCE_ONLY_PRIMARY_SOURCE_ONLY',
  rawAcquisition: {
    5901: {},
    9401: {"GetPathType": 2},
    11903: {"GetPathType": 4},
    9916802: {},
    9919901: {"GetPathType": 2},
  },
  modernReceiptKeys: ["alphaExtrema", "alternateBustPrefab", "atlasSHA256", "bbox", "bundle", "bundleBytes", "bundleMtime", "bundleSHA256", "configuredAnimationName", "dependencies", "elapsedSeconds", "height", "heroId", "heroSkinRow", "objects", "outputBytes", "outputSHA256", "pose", "prefab", "prefabRuntimePath", "purpose", "renderableAttachmentCount", "resourceRow", "skeletonSHA256", "skinId", "skinName", "skinResourceId", "source", "sourceCanvas", "spineVersion", "status", "summonSkins", "texturePngSHA256", "textureRuntimePath", "triangleCount", "width"],
  modernSummonSkins: {
    5901: [119, 120, [{"HeroId": 6407, "SkinId": 59001}, {"HeroId": 6408, "SkinId": 59002}, {"HeroId": 6410, "SkinId": 59003}]],
    9401: [109, 110, [{"HeroId": 40002, "SkinId": 94001}, {"HeroId": 40003, "SkinId": 94002}]],
    11903: [333, 334, [{"HeroId": 40021, "SkinId": 119003}]],
    9916802: [302, 303, [{"HeroId": 40026, "SkinId": 99168002}]],
    9919901: [353, 354, [{"HeroId": 40032, "SkinId": 99199001}]],
  },
};
const MODERN_SUMMONS_REPEAT5 = {
  ids: [5902, 9402, 11901, 11902, 9916801],
  directory: 'assets/skin-admissions/native-modern-summons-repeat5',
  evidencePath: 'evidence/assets/skin-native-modern-summons-source-repeat5.v1.json',
  evidenceSHA256: '8123c68238da0b1dd1b2ddf5c3f200c97d971708528266a84e81cf844ac74c2a',
  bindings: {
    5902: [59, 2, 5902, 59, "Spine/Char/Gizlof_ABS/Gizlof_Skin02_Prefab.prefab"],
    9402: [94, 2, 9402, 94, "Spine/Char/Aka_ABS/Aka_Skin02_Prefab.prefab"],
    11901: [119, 1, 11901, 119, "Spine/Char/Lucretia_ABS/Lucretia_Skin01_Prefab.prefab"],
    11902: [119, 2, 11902, 119, "Spine/Char/Lucretia_ABS/Lucretia_Skin02_Prefab.prefab"],
    9916801: [99168, 1, 9916801, 99168, "Spine/Char/Erma_ABS/Erma_Skin01_Prefab.prefab"],
  },
  scope: 'MODERN_RECEIPT_SUMMONSKINS_EVIDENCE_ONLY_PRIMARY_SOURCE_ONLY',
  rawAcquisition: {
    5902: {},
    9402: {},
    11901: {"GetPathType": 2},
    11902: {},
    9916801: {"GetPathType": 2},
  },
  modernReceiptKeys: MODERN_SUMMONS_PILOT5.modernReceiptKeys,
  modernSummonSkins: {
    5902: [189, 190, [{"HeroId": 6407, "SkinId": 59004}, {"HeroId": 6408, "SkinId": 59005}, {"HeroId": 6410, "SkinId": 59006}]],
    9402: [180, 181, [{"HeroId": 40002, "SkinId": 94003}, {"HeroId": 40003, "SkinId": 94004}]],
    11901: [221, 222, [{"HeroId": 40021, "SkinId": 119001}]],
    11902: [279, 280, [{"HeroId": 40021, "SkinId": 119002}]],
    9916801: [254, 255, [{"HeroId": 40026, "SkinId": 99168001}]],
  },
};
const LEGACY_ALT_BG_PILOT3 = {
  ids: [9922501, 9926401, 9928101],
  directory: 'assets/skin-admissions/native-legacy-alt-bg-pilot3',
  evidencePath: 'evidence/assets/skin-native-legacy-alt-bg-source-pilot3.v1.json',
  evidenceSHA256: '20214e0ad511834e646b80c2bf1dc4e34eeb1a38324915cf2afd3ff51aa9c16e',
  bindings: {
    9922501: [99225, 1, 9922501, 99225, "Spine/Char/IceAbyssMonarch_ABS/IceAbyssMonarch_Skin01_Prefab.prefab"],
    9926401: [99264, 1, 9926401, 99264, "Spine/Char/HeavenDefier_ABS/HeavenDefier_Skin01_Prefab.prefab"],
    9928101: [99281, 1, 9928101, 99281, "Spine/Char/TidalVindicator_ABS/TidalVindicator_Skin01_Prefab.prefab"],
  },
  scope: 'LEGACY_RECEIPT_PRIMARY_ALT_BACKGROUND_TYPE2_SOURCE_ONLY',
  rawAcquisition: {
    9922501: {"GetPathType": 2},
    9926401: {"GetPathType": 2},
    9928101: {"GetPathType": 2},
  },
  legacyReceiptKeys: LEGACY_RECEIPT_PILOT5.legacyReceiptKeys,
  legacyAltBackground: {
    9922501: [790, "Spine/Char/IceAbyssMonarch_ABS/IceAbyssMonarch_Skin01_Prefab.prefab", "Spine/Char/IceAbyssMonarch_ABS/Bust_IceAbyssMonarch_Skin01_Prefab.prefab", "Spine/Char/IceAbyssMonarch_ABS/IceAbyssMonarch_Skin01_BG_Prefab.prefab", [207, 427, 428, 861, 207]],
    9926401: [1100, "Spine/Char/HeavenDefier_ABS/HeavenDefier_Skin01_Prefab.prefab", "Spine/Char/HeavenDefier_ABS/Bust_HeavenDefier_Skin01_Prefab.prefab", "Spine/Char/HeavenDefier_ABS/HeavenDefier_Skin01_BG_Prefab.prefab", [246, 521, 522, 1094, 246]],
    9928101: [1109, "Spine/Char/TidalVindicator_ABS/TidalVindicator_Skin01_Prefab.prefab", "Spine/Char/TidalVindicator_ABS/Bust_TidalVindicator_Skin01_Prefab.prefab", "Spine/Char/TidalVindicator_ABS/TidalVindicator_Skin01_BG_Prefab.prefab", [263, 552, 553, 1103, 263]],
  },
};
const LEGACY_ALT_NO_BG_REPEAT2 = {
  ids: [704, 905],
  directory: 'assets/skin-admissions/native-legacy-alt-no-bg-repeat2',
  evidencePath: 'evidence/assets/skin-native-legacy-alt-no-bg-source-repeat2.v1.json',
  evidenceSHA256: '278899c6858c810b53ee7c92d3665eb416734fd13556c034297a0970109764a6',
  bindings: {
    704: [7, 4, 704, 7, "Spine/Char/Bernhardt_ABS/Bernhardt_Skin04_Prefab.prefab"],
    905: [9, 5, 905, 9, "Spine/Char/Bozel_ABS/Bozel_Skin05_Prefab.prefab"],
  },
  scope: 'NATIVE_LEGACY_RECEIPT_REPEAT2_SOURCE_ONLY',
  rawAcquisition: {
    704: {},
    905: {},
  },
  legacyReceiptKeys: LEGACY_RECEIPT_PILOT5.legacyReceiptKeys,
  alternateBust: {
    704: "Spine/Char/Bernhardt_ABS/Bust_Bernhardt_Skin04_Prefab.prefab",
    905: "Spine/Char/Bozel_ABS/Bust_Bozel_Skin05_Prefab.prefab",
  },
  legacyLocatorIds: {
    704: 1115,
    905: 987,
  },
};
const SPECIAL_NONSKIN_PILOT2 = {
  ids: [3703, 8401],
  directory: 'assets/skin-admissions/native-special-nonskin-noalt-pilot2',
  evidencePath: 'evidence/assets/skin-native-special-nonskin-noalt-source-pilot2.v1.json',
  evidenceSHA256: '4b3e6923b22a35cf8f859c91f19821c45826018a96b5e76d364f7ee860ff396d',
  bindings: {
    3703: [37, 4, 3703, 37, "Spine/Char/Zigodlla_ABS/Zigodlla_Skin04_Prefab.prefab"],
    8401: [84, 1, 8401, 84, "Spine/Char/Kurama_ABS/Kurama_Skin01_Prefab.prefab"],
  },
  scope: 'SPECIAL_EXPLICIT_NONSKIN_PRIMARY_NOALT_SOURCE_ONLY',
  rawAcquisition: {
    3703: {},
    8401: {"GetPathType": 2},
  },
  explicitLocatorReceiptKeys: ["alphaExtrema", "atlasSHA256", "backgroundPrefab", "bbox", "bundle", "bundleBytes", "bundleMtime", "bundleSHA256", "configuredAnimationName", "dependencies", "elapsedSeconds", "explicitNonSkinCharImageId", "height", "heroId", "heroOwnerRow", "heroSkinOrder", "heroSkinRow", "objects", "outputBytes", "outputSHA256", "pose", "prefab", "prefabRuntimePath", "purpose", "renderableAttachmentCount", "resourceRow", "skeletonSHA256", "skinId", "skinName", "skinResourceId", "source", "sourceCanvas", "spineVersion", "status", "texturePngSHA256", "textureRuntimePath", "triangleCount", "width"],
  explicitLocatorBindings: {
    3703: [2004, "Spine/Char/Zigodlla_ABS/Zigodlla_Prefab.prefab", [36, 293, 294, 1116, 35]],
    8401: [2084, "Spine/Char/Kurama_ABS/Kurama_Prefab.prefab", [82, 85, 85, 1118, 81]],
  },
};
const SPECIAL_NULL_ALT_BG_PILOT2 = {
  ids: [9922502, 9925101],
  directory: 'assets/skin-admissions/native-special-null-alt-bg-pilot2',
  evidencePath: 'evidence/assets/skin-native-special-null-alt-bg-source-pilot2.v1.json',
  evidenceSHA256: 'd5760103bdab922fdb6a8d0ba25c635e214c814e8493f67c3b562090aac73ddd',
  bindings: {
    9922502: [99225, 2, 9922502, 99225, "Spine/Char/IceAbyssMonarch_ABS/IceAbyssMonarch_Skin02_Prefab.prefab"],
    9925101: [99251, 1, 9925101, 99251, "Spine/Char/Gazesuccubus_ABS/Gazesuccubus_Skin01_Prefab.prefab"],
  },
  scope: 'SPECIAL_EXPLICIT_NULL_PRIMARY_ALT_BG_SOURCE_ONLY',
  rawAcquisition: {
    9922502: {"GetPathType": 3},
    9925101: {"GetPathType": 2},
  },
  explicitLocatorReceiptKeys: SPECIAL_NONSKIN_PILOT2.explicitLocatorReceiptKeys,
  explicitNullBindings: {
    9922502: ["Spine/Char/IceAbyssMonarch_ABS/IceAbyssMonarch_Skin02_Prefab.prefab", "Spine/Char/IceAbyssMonarch_ABS/Bust_IceAbyssMonarch_Skin02_Prefab.prefab", "Spine/Char/IceAbyssMonarch_ABS/IceAbyssMonarch_Skin02_BG_Prefab.prefab", [207, 531, 532, 207]],
    9925101: ["Spine/Char/Gazesuccubus_ABS/Gazesuccubus_Skin01_Prefab.prefab", "Spine/Char/Gazesuccubus_ABS/Bust_Gazesuccubus_Skin01_Prefab.prefab", "Spine/Char/Gazesuccubus_ABS/Gazesuccubus_Skin01_BG_Prefab.prefab", [233, 495, 496, 233]],
  },
};
const MODERN_ALT_NO_BG_PILOT1 = {
  ids: [3003],
  directory: 'assets/skin-admissions/native-modern-alt-no-bg-pilot1',
  evidencePath: 'evidence/assets/skin-native-modern-alt-no-bg-source-pilot1.v1.json',
  evidenceSHA256: 'f92594d9c7171b881f316ae36fe96fb98bfe7d1f795466a2bc441be2d102a80e',
  bindings: {
    3003: [30, 3, 3003, 30, "Spine/Char/Leafani_ABS/Leafani_Skin03_Prefab.prefab"],
  },
  scope: 'MODERN_RECEIPT_PRIMARY_ALT_NO_BG_SOURCE_ONLY',
  rawAcquisition: {
    3003: {},
  },
  modernAltReceiptKeys: ["alphaExtrema", "alternateBustPrefab", "atlasSHA256", "bbox", "bundle", "bundleBytes", "bundleMtime", "bundleSHA256", "configuredAnimationName", "dependencies", "elapsedSeconds", "height", "heroId", "heroSkinRow", "objects", "outputBytes", "outputSHA256", "pose", "prefab", "prefabRuntimePath", "purpose", "renderableAttachmentCount", "resourceRow", "skeletonSHA256", "skinId", "skinName", "skinResourceId", "source", "sourceCanvas", "spineVersion", "status", "texturePngSHA256", "textureRuntimePath", "triangleCount", "width"],
  modernAltBindings: {
    3003: ["Spine/Char/Leafani_ABS/Leafani_Skin03_Prefab.prefab", "Spine/Char/Leafani_ABS/Bust_Leafani_Skin03_Prefab.prefab", [29, 448, 449, 28], [3003]],
  },
};
const NATIVE_SKIN_BATCHES = [PILOT_NATIVE_SKIN, DIRECT_NATIVE_SKIN, FINAL_NATIVE_SKIN, MIXED_NATIVE_SKIN, MIXED_NATIVE_FIRST65, MIXED_NATIVE_SECOND65, MIXED_NATIVE_THIRD65, MIXED_NATIVE_FINAL16, ALTERNATE_BUST_PILOT, ALTERNATE_BUST_REPEAT65, ALTERNATE_BUST_RESIDUAL18, LEGACY_RECEIPT_PILOT5, LEGACY_RECEIPT_REPEAT18, LEGACY_RECEIPT_NO_ALT_PILOT5, LEGACY_RECEIPT_NO_ALT_REPEAT29, MODERN_CHANGECHARS_PILOT5, MODERN_CHANGECHARS_REPEAT12, MODERN_SUMMONS_PILOT5, MODERN_SUMMONS_REPEAT5, LEGACY_ALT_BG_PILOT3, LEGACY_ALT_NO_BG_REPEAT2, SPECIAL_NONSKIN_PILOT2, SPECIAL_NULL_ALT_BG_PILOT2, MODERN_ALT_NO_BG_PILOT1];

function nativeSkinPath(directory, skinId) {
  return `${directory}/skin-${skinId}.webp`;
}

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

export function loadNativeSkinAssets(root = process.cwd()) {
  return loadNativeSkinBatch(root, PILOT_NATIVE_SKIN);
}

export function loadDirectNativeSkinAssets(root = process.cwd()) {
  return loadNativeSkinBatch(root, DIRECT_NATIVE_SKIN);
}

export function loadFinalNativeSkinAssets(root = process.cwd()) {
  return loadNativeSkinBatch(root, FINAL_NATIVE_SKIN);
}

export function loadMixedNativeSkinAssets(root = process.cwd()) {
  return loadNativeSkinBatch(root, MIXED_NATIVE_SKIN);
}

export function loadMixedNativeFirst65Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, MIXED_NATIVE_FIRST65);
}

export function loadMixedNativeSecond65Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, MIXED_NATIVE_SECOND65);
}

export function loadMixedNativeThird65Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, MIXED_NATIVE_THIRD65);
}

export function loadMixedNativeFinal16Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, MIXED_NATIVE_FINAL16);
}

export function loadAlternateBustAssets(root = process.cwd()) {
  return loadNativeSkinBatch(root, ALTERNATE_BUST_PILOT);
}

export function loadAlternateBustRepeat65Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, ALTERNATE_BUST_REPEAT65);
}

export function loadAlternateBustResidual18Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, ALTERNATE_BUST_RESIDUAL18);
}

export function loadLegacyReceiptPilot5Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, LEGACY_RECEIPT_PILOT5);
}

export function loadLegacyReceiptRepeat18Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, LEGACY_RECEIPT_REPEAT18);
}

export function loadLegacyReceiptNoAltPilot5Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, LEGACY_RECEIPT_NO_ALT_PILOT5);
}

export function loadLegacyReceiptNoAltRepeat29Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, LEGACY_RECEIPT_NO_ALT_REPEAT29);
}

export function loadModernChangeCharsPilot5Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, MODERN_CHANGECHARS_PILOT5);
}

export function loadLegacyAltBgPilot3Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, LEGACY_ALT_BG_PILOT3);
}

export function loadLegacyAltNoBgRepeat2Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, LEGACY_ALT_NO_BG_REPEAT2);
}

export function loadSpecialNonSkinPilot2Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, SPECIAL_NONSKIN_PILOT2);
}

export function loadSpecialNullAltBgPilot2Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, SPECIAL_NULL_ALT_BG_PILOT2);
}

export function loadModernAltNoBgPilot1Assets(root = process.cwd()) {
  return loadNativeSkinBatch(root, MODERN_ALT_NO_BG_PILOT1);
}

async function loadNativeSkinBatch(root, { ids, directory }) {
  const absoluteRoot = resolve(root);
  for (const path of ['assets', 'assets/skin-admissions', directory]) {
    assert.ok((await lstat(resolve(absoluteRoot, path))).isDirectory(), 'native skin source directory must be real');
  }
  const entries = await readdir(resolve(absoluteRoot, directory), { withFileTypes: true });
  same(entries.filter((entry) => entry.isFile()).map((entry) => entry.name).sort(),
    ids.map((id) => `skin-${id}.webp`).sort(), 'native skin source file inventory');
  assert.ok(entries.every((entry) => entry.isFile()), 'native skin source files must be regular');
  const actual = {};
  for (const id of ids) {
    const path = resolve(absoluteRoot, nativeSkinPath(directory, id));
    assert.ok((await lstat(path)).isFile(), 'native skin source files must be regular');
    const bytes = await readFile(path);
    assert.ok(bytes.length >= 30 && bytes.toString('ascii', 0, 4) === 'RIFF'
      && bytes.readUInt32LE(4) + 8 === bytes.length && bytes.toString('ascii', 8, 16) === 'WEBPVP8X'
      && bytes.readUInt32LE(16) === 10, `native skin WebP container ${id}`);
    actual[id] = {
      bytes: bytes.length,
      sha256: sha256(bytes),
      gitBlob: createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex'),
      dimensions: [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1],
      alphaChannel: Boolean(bytes[20] & 0x10),
    };
  }
  return actual;
}

function validateNativeSkinSourceOnly(input) {
  const { assetRegistry, admissions, publication, composed, publicConsumer, publicAssets, m03Consumer,
    heroIdentities, nativeSkinEvidenceText, nativeSkinAssets, directNativeSkinEvidenceText, directNativeSkinAssets,
    finalNativeSkinEvidenceText, finalNativeSkinAssets, mixedNativeSkinEvidenceText, mixedNativeSkinAssets,
    mixedNativeFirst65EvidenceText, mixedNativeFirst65Assets,
    mixedNativeSecond65EvidenceText, mixedNativeSecond65Assets,
    mixedNativeThird65EvidenceText, mixedNativeThird65Assets,
    mixedNativeFinal16EvidenceText, mixedNativeFinal16Assets,
    alternateBustEvidenceText, alternateBustAssets,
    alternateBustRepeat65EvidenceText, alternateBustRepeat65Assets,
    alternateBustResidual18EvidenceText, alternateBustResidual18Assets,
    legacyReceiptPilot5EvidenceText, legacyReceiptPilot5Assets,
    legacyReceiptRepeat18EvidenceText, legacyReceiptRepeat18Assets,
    legacyReceiptNoAltPilot5EvidenceText, legacyReceiptNoAltPilot5Assets,
    legacyReceiptNoAltRepeat29EvidenceText, legacyReceiptNoAltRepeat29Assets,
    modernChangeCharsPilot5EvidenceText, modernChangeCharsPilot5Assets,
    modernChangeCharsRepeat12EvidenceText, modernChangeCharsRepeat12Assets,
    modernSummonsPilot5EvidenceText, modernSummonsPilot5Assets,
    modernSummonsRepeat5EvidenceText, modernSummonsRepeat5Assets,
    legacyAltBgPilot3EvidenceText, legacyAltBgPilot3Assets,
    legacyAltNoBgRepeat2EvidenceText, legacyAltNoBgRepeat2Assets,
    specialNonSkinPilot2EvidenceText, specialNonSkinPilot2Assets,
    specialNullAltBgPilot2EvidenceText, specialNullAltBgPilot2Assets,
    modernAltNoBgPilot1EvidenceText, modernAltNoBgPilot1Assets } = input;
  const ids = NATIVE_SKIN_BATCHES.flatMap((batch) => batch.ids);
  const excluded = new Set(ids);
  assert.equal(excluded.size, ids.length, 'native skin source-only batch overlap');
  same(assetRegistry.sourceOnlyRecords, NATIVE_SKIN_BATCHES.flatMap((batch) => batch.ids.map((skinId) => ({
    skinId, assetRecordSkinId: skinId, assetEvidence: batch.evidencePath,
    admissionStatus: 'SOURCE_ONLY', assetValidator: 'tools/validate-skin-m05-g.mjs',
  }))), 'native skin source-only registry and ID order');
  for (const rows of [assetRegistry.records, admissions.admissions, publication.approvals,
    composed.skins, publicConsumer.skins, publicAssets.assets, m03Consumer.skins]) {
    assert.ok(rows.every((row) => !excluded.has(row.skinId)), 'native skin source-only owner or publication overlap');
  }
  assert.ok([publication.approvals, publicAssets.assets].every((rows) =>
    NATIVE_SKIN_BATCHES.every((batch) => !JSON.stringify(rows).includes(batch.directory + '/'))),
  'native skin source-only public path exposure');

  const pilotCount = validateNativeSkinBatch(PILOT_NATIVE_SKIN, nativeSkinEvidenceText, nativeSkinAssets, heroIdentities);
  const directCount = validateNativeSkinBatch(DIRECT_NATIVE_SKIN, directNativeSkinEvidenceText, directNativeSkinAssets, heroIdentities);
  const finalCount = validateNativeSkinBatch(FINAL_NATIVE_SKIN, finalNativeSkinEvidenceText, finalNativeSkinAssets, heroIdentities);
  const mixedCount = validateNativeSkinBatch(MIXED_NATIVE_SKIN, mixedNativeSkinEvidenceText, mixedNativeSkinAssets, heroIdentities);
  const first65Count = validateNativeSkinBatch(MIXED_NATIVE_FIRST65, mixedNativeFirst65EvidenceText, mixedNativeFirst65Assets, heroIdentities);
  const second65Count = validateNativeSkinBatch(MIXED_NATIVE_SECOND65, mixedNativeSecond65EvidenceText, mixedNativeSecond65Assets, heroIdentities);
  const third65Count = validateNativeSkinBatch(MIXED_NATIVE_THIRD65, mixedNativeThird65EvidenceText, mixedNativeThird65Assets, heroIdentities);
  const final16Count = validateNativeSkinBatch(MIXED_NATIVE_FINAL16, mixedNativeFinal16EvidenceText, mixedNativeFinal16Assets, heroIdentities);
  const alternateBustCount = validateNativeSkinBatch(ALTERNATE_BUST_PILOT, alternateBustEvidenceText, alternateBustAssets, heroIdentities);
  const alternateBustRepeat65Count = validateNativeSkinBatch(ALTERNATE_BUST_REPEAT65, alternateBustRepeat65EvidenceText, alternateBustRepeat65Assets, heroIdentities);
  const alternateBustResidual18Count = validateNativeSkinBatch(ALTERNATE_BUST_RESIDUAL18, alternateBustResidual18EvidenceText, alternateBustResidual18Assets, heroIdentities);
  const legacyReceiptPilot5Count = validateNativeSkinBatch(LEGACY_RECEIPT_PILOT5, legacyReceiptPilot5EvidenceText, legacyReceiptPilot5Assets, heroIdentities);
  const legacyReceiptRepeat18Count = validateNativeSkinBatch(LEGACY_RECEIPT_REPEAT18, legacyReceiptRepeat18EvidenceText, legacyReceiptRepeat18Assets, heroIdentities);
  const legacyReceiptNoAltPilot5Count = validateNativeSkinBatch(LEGACY_RECEIPT_NO_ALT_PILOT5, legacyReceiptNoAltPilot5EvidenceText, legacyReceiptNoAltPilot5Assets, heroIdentities);
  const legacyReceiptNoAltRepeat29Count = validateNativeSkinBatch(LEGACY_RECEIPT_NO_ALT_REPEAT29, legacyReceiptNoAltRepeat29EvidenceText, legacyReceiptNoAltRepeat29Assets, heroIdentities);
  const modernChangeCharsPilot5Count = validateNativeSkinBatch(MODERN_CHANGECHARS_PILOT5, modernChangeCharsPilot5EvidenceText, modernChangeCharsPilot5Assets, heroIdentities);
  const modernChangeCharsRepeat12Count = validateNativeSkinBatch(MODERN_CHANGECHARS_REPEAT12, modernChangeCharsRepeat12EvidenceText, modernChangeCharsRepeat12Assets, heroIdentities);
  const modernSummonsPilot5Count = validateNativeSkinBatch(MODERN_SUMMONS_PILOT5, modernSummonsPilot5EvidenceText, modernSummonsPilot5Assets, heroIdentities);
  const modernSummonsRepeat5Count = validateNativeSkinBatch(MODERN_SUMMONS_REPEAT5, modernSummonsRepeat5EvidenceText, modernSummonsRepeat5Assets, heroIdentities);
  const legacyAltBgPilot3Count = validateNativeSkinBatch(LEGACY_ALT_BG_PILOT3, legacyAltBgPilot3EvidenceText, legacyAltBgPilot3Assets, heroIdentities);
  const legacyAltNoBgRepeat2Count = validateNativeSkinBatch(LEGACY_ALT_NO_BG_REPEAT2, legacyAltNoBgRepeat2EvidenceText, legacyAltNoBgRepeat2Assets, heroIdentities);
  const specialNonSkinPilot2Count = validateNativeSkinBatch(SPECIAL_NONSKIN_PILOT2, specialNonSkinPilot2EvidenceText, specialNonSkinPilot2Assets, heroIdentities);
  const specialNullAltBgPilot2Count = validateNativeSkinBatch(SPECIAL_NULL_ALT_BG_PILOT2, specialNullAltBgPilot2EvidenceText, specialNullAltBgPilot2Assets, heroIdentities);
  const modernAltNoBgPilot1Count = validateNativeSkinBatch(MODERN_ALT_NO_BG_PILOT1, modernAltNoBgPilot1EvidenceText, modernAltNoBgPilot1Assets, heroIdentities);
  return pilotCount + directCount + finalCount + mixedCount + first65Count + second65Count + third65Count + final16Count + alternateBustCount + alternateBustRepeat65Count + alternateBustResidual18Count + legacyReceiptPilot5Count + legacyReceiptRepeat18Count + legacyReceiptNoAltPilot5Count + legacyReceiptNoAltRepeat29Count + modernChangeCharsPilot5Count + modernChangeCharsRepeat12Count + modernSummonsPilot5Count + modernSummonsRepeat5Count + legacyAltBgPilot3Count + legacyAltNoBgRepeat2Count + specialNonSkinPilot2Count + specialNullAltBgPilot2Count + modernAltNoBgPilot1Count;
}

function validateNativeSkinBatch({
  ids, directory, bindings, evidenceSHA256, scope = 'NATIVE_TYPE4_SOURCE_ONLY', rawAcquisition, alternateBust, legacyReceiptKeys, legacyLocatorIds, legacyNoAlternate = false, modernReceiptKeys, modernChangeChars, modernSummonSkins, legacyAltBackground, explicitLocatorReceiptKeys, explicitLocatorBindings, explicitNullBindings, modernAltReceiptKeys, modernAltBindings,
}, nativeSkinEvidenceText, nativeSkinAssets, heroIdentities) {
  const evidence = JSON.parse(nativeSkinEvidenceText);
  assert.ok(evidence.schemaVersion === 1 && evidence.scope === scope
    && evidence.publicationApproved === false && evidence.semanticAdmissionApproved === false
    && evidence.includedInBuild === false && evidence.clientReleaseSynchronization === 'UNPROVEN',
  'native skin source-only evidence boundary');
  same(evidence.records.map((row) => row.skinId), ids, 'native skin evidence ID order');
  same(Object.keys(nativeSkinAssets).map(Number).sort((a, b) => a - b),
    [...ids].sort((a, b) => a - b), 'native skin actual ID inventory');
  for (const row of evidence.records) {
    const id = row.skinId;
    if (rawAcquisition) {
      same(row.rawAcquisition, rawAcquisition[id], `mixed skin raw GetPathType ${id}`);
      assert.ok(!Object.hasOwn(row, 'encodedType'), `mixed skin raw GetPathType ${id}`);
      if (modernAltBindings) {
        const resource = row.rawPrimaryResource;
        const receipt = row.locatorReceipt;
        const [primary, alternate, physicalRows, modelWitnesses] = modernAltBindings[id];
        const [, skinRow, resourceRow] = physicalRows;
        same(Object.keys(resource).sort(), ['ID', 'Image', 'Name', 'Spine2AssetPath', 'SpineAssetPath'],
          `modern alt exact resource fields ${id}`);
        same([resource.ID, row.skinResourceId, row.prefab, resource.SpineAssetPath, resource.Spine2AssetPath],
          [id, id, primary, primary, alternate], `modern alt exact resource paths ${id}`);
        same(Object.keys(receipt).sort(), modernAltReceiptKeys, `modern alt exact receipt fields ${id}`);
        assert.ok(row.rawHeroSkinLocatorPresent === false
          && !Object.hasOwn(row, 'rawHeroSkinCharImageId') && !Object.hasOwn(row, 'explicitNonSkinLocator'),
          `modern alt source locator absence ${id}`);
        assert.ok(primary !== alternate && row.alternateAndModelReferencesEvidenceOnly === true
          && !Object.hasOwn(row, 'rawChangeChars') && !Object.hasOwn(row, 'rawSummonSkins'),
          `modern alt evidence-only boundary ${id}`);
        same(row.jobModelResourceIds, modelWitnesses, `modern alt model witnesses ${id}`);
        same(['HeroInfo', 'HeroSkinInfo', 'CharImageSkinResourceInfo', 'CharImageInfoBaseOwner']
          .map((name) => row.originals[name].row), physicalRows, `modern alt physical source rows ${id}`);
        same([receipt.heroSkinRow, receipt.resourceRow], [skinRow, resourceRow],
          `modern alt receipt source rows ${id}`);
        same([receipt.skinId, receipt.heroId, receipt.skinResourceId, receipt.prefab, receipt.alternateBustPrefab,
          receipt.purpose, receipt.status], [id, row.heroId, id, primary, alternate,
          'primary full Char portrait; source separately binds distinct Bust alternate; no background/special',
          'MECHANICAL_PASS_VISUAL_PENDING'], `modern alt primary-only receipt identity ${id}`);
        same([receipt.outputSHA256, receipt.outputBytes, receipt.width, receipt.height, receipt.alphaExtrema],
          [row.transfer.image.sha256, row.transfer.image.bytes, ...row.decode.dimensions, row.decode.alphaExtrema],
          `modern alt image receipt ${id}`);
      } else if (explicitNullBindings) {
        const resource = row.rawPrimaryResource;
        const receipt = row.locatorReceipt;
        const [primary, alternate, background, physicalRows] = explicitNullBindings[id];
        const [ownerRow, skinRow, resourceRow] = physicalRows;
        same(Object.keys(resource).sort(), ['ID', 'Image', 'Name', 'Spine2AssetPath', 'SpineAssetPath', 'SpineBackground'],
          `null locator exact resource fields ${id}`);
        same([resource.ID, row.skinResourceId, row.prefab, resource.SpineAssetPath, resource.Spine2AssetPath, resource.SpineBackground],
          [id, id, primary, primary, alternate, background], `null locator exact resource paths ${id}`);
        same(Object.keys(receipt).sort(), explicitLocatorReceiptKeys, `null locator exact receipt fields ${id}`);
        assert.ok(receipt.explicitNonSkinCharImageId === null && row.rawHeroSkinLocatorPresent === false
          && !Object.hasOwn(row, 'rawHeroSkinCharImageId') && !Object.hasOwn(row, 'explicitNonSkinLocator'),
          `null locator receipt and raw separation ${id}`);
        assert.ok(new Set([primary, alternate, background]).size === 3 && row.alternateAndBackgroundEvidenceOnly === true
          && !Object.hasOwn(row, 'rawChangeChars') && !Object.hasOwn(row, 'rawSummonSkins'),
          `null locator evidence-only boundary ${id}`);
        same(['HeroInfo', 'HeroSkinInfo', 'CharImageSkinResourceInfo', 'CharImageInfoBaseOwner']
          .map((name) => row.originals[name].row), physicalRows, `null locator physical source rows ${id}`);
        same([receipt.heroOwnerRow, receipt.heroSkinOrder, receipt.heroSkinRow, receipt.resourceRow],
          [ownerRow, row.sourceOrder - 1, skinRow, resourceRow], `null locator receipt source rows and order ${id}`);
        same([receipt.skinId, receipt.heroId, receipt.skinResourceId, receipt.prefab, receipt.backgroundPrefab,
          receipt.purpose, receipt.status], [id, row.heroId, id, primary, background,
          'primary full Char only; exact accepted skin locator contract c2550a67e5538bf86dfad90fbc95b535b19dd4af, do not join skin IDs to CharImageInfo; explicit alternative background not composited',
          'MECHANICAL_PASS_VISUAL_PENDING'], `null locator primary-only receipt identity ${id}`);
        same([receipt.outputSHA256, receipt.outputBytes, receipt.width, receipt.height, receipt.alphaExtrema],
          [row.transfer.image.sha256, row.transfer.image.bytes, ...row.decode.dimensions, row.decode.alphaExtrema],
          `null locator image receipt ${id}`);
      } else if (explicitLocatorBindings) {
        const resource = row.rawPrimaryResource;
        const receipt = row.locatorReceipt;
        const [locatorId, baseSpine, physicalRows] = explicitLocatorBindings[id];
        const [ownerRow, skinRow, resourceRow] = physicalRows;
        same(Object.keys(resource).sort(), ['ID', 'Image', 'Name', 'SpineAssetPath'],
          `non-skin locator primary-only resource fields ${id}`);
        same([resource.ID, row.skinResourceId, resource.SpineAssetPath], [id, id, row.prefab],
          `non-skin locator primary resource identity ${id}`);
        same(Object.keys(receipt).sort(), explicitLocatorReceiptKeys, `non-skin locator exact receipt fields ${id}`);
        assert.ok(locatorId !== id && locatorId !== row.heroCharImageId && receipt.explicitNonSkinCharImageId === locatorId
          && row.rawHeroSkinCharImageId === locatorId, `non-skin locator distinct identity ${id}`);
        same(row.explicitNonSkinLocator, { ID: locatorId, Spine: baseSpine }, `non-skin locator exact base Spine ${id}`);
        assert.ok(row.heroBasePrefab === baseSpine && row.prefab !== baseSpine && row.nonSkinLocatorEvidenceOnly === true
          && !Object.hasOwn(row, 'rawChangeChars') && !Object.hasOwn(row, 'rawSummonSkins'),
          `non-skin locator evidence-only separation ${id}`);
        same(['HeroInfo', 'HeroSkinInfo', 'CharImageSkinResourceInfo', 'CharImageInfoExplicitNonSkin', 'CharImageInfoBaseOwner']
          .map((name) => row.originals[name].row), physicalRows, `non-skin locator physical source rows ${id}`);
        same([receipt.heroOwnerRow, receipt.heroSkinOrder, receipt.heroSkinRow, receipt.resourceRow],
          [ownerRow, row.sourceOrder - 1, skinRow, resourceRow], `non-skin locator receipt source rows and order ${id}`);
        same([receipt.skinId, receipt.heroId, receipt.skinResourceId, receipt.prefab, receipt.backgroundPrefab,
          receipt.purpose, receipt.status], [id, row.heroId, id, row.prefab, null,
          'primary full Char only; exact accepted skin locator contract c2550a67e5538bf86dfad90fbc95b535b19dd4af, do not join skin IDs to CharImageInfo; explicit alternative background not composited',
          'MECHANICAL_PASS_VISUAL_PENDING'], `non-skin locator primary-only receipt identity ${id}`);
        same([receipt.outputSHA256, receipt.outputBytes, receipt.width, receipt.height, receipt.alphaExtrema],
          [row.transfer.image.sha256, row.transfer.image.bytes, ...row.decode.dimensions, row.decode.alphaExtrema],
          `non-skin locator image receipt ${id}`);
      } else if (legacyAltBackground) {
        const resource = row.rawPrimaryResource;
        const receipt = row.legacyReceipt;
        const [locatorId, primary, alternate, background, physicalRows] = legacyAltBackground[id];
        same(Object.keys(resource).sort(), ['ID', 'Image', 'Name', 'Spine2AssetPath', 'SpineAssetPath', 'SpineBackground'],
          `legacy alt/BG exact resource fields ${id}`);
        same([resource.ID, row.skinResourceId, row.prefab, resource.SpineAssetPath, resource.Spine2AssetPath, resource.SpineBackground],
          [id, id, primary, primary, alternate, background], `legacy alt/BG exact resource paths ${id}`);
        assert.ok(new Set([primary, alternate, background]).size === 3 && row.alternateAndBackgroundEvidenceOnly === true
          && !Object.hasOwn(row, 'rawChangeChars') && !Object.hasOwn(row, 'rawSummonSkins'),
          `legacy alt/BG evidence-only boundary ${id}`);
        same(Object.keys(receipt).sort(), legacyReceiptKeys, `legacy alt/BG exact receipt fields ${id}`);
        assert.ok(locatorId !== id && locatorId !== row.heroCharImageId && receipt.charImageId === locatorId,
          `legacy alt/BG distinct locator ${id}`);
        same(row.legacyImageLocator, { ID: locatorId, Spine: primary, Spine2: alternate, SpineBackground: background },
          `legacy alt/BG exact locator paths ${id}`);
        same(['HeroInfo', 'HeroSkinInfo', 'CharImageSkinResourceInfo', 'CharImageInfoReceiptLocator', 'CharImageInfoBaseOwner']
          .map((name) => row.originals[name].row), physicalRows, `legacy alt/BG physical source rows ${id}`);
        same([receipt.skinId, receipt.heroId, receipt.prefab, receipt.status],
          [id, row.heroId, primary, 'MECHANICAL_PASS_VISUAL_PENDING'], `legacy alt/BG primary output identity ${id}`);
        same([receipt.outputSHA256, receipt.outputBytes, receipt.width, receipt.height, receipt.alphaExtrema],
          [row.transfer.image.sha256, row.transfer.image.bytes, ...row.decode.dimensions, row.decode.alphaExtrema],
          `legacy alt/BG image receipt ${id}`);
      } else if (modernSummonSkins) {
        const resource = row.rawPrimaryResource;
        const receipt = row.modernReceipt;
        const [heroSkinRow, resourceRow, summonSkins] = modernSummonSkins[id];
        same(Object.keys(resource).sort(), ['ID', 'Image', 'Name', 'SpineAssetPath'],
          `modern SummonSkins primary-only resource fields ${id}`);
        same([resource.ID, row.skinResourceId, resource.SpineAssetPath],
          [id, id, row.prefab], `modern SummonSkins exact primary resource ${id}`);
        same(Object.keys(receipt).sort(), modernReceiptKeys, `modern SummonSkins exact receipt fields ${id}`);
        assert.ok(row.summonSkinsEvidenceOnly === true && !Object.hasOwn(row, 'rawChangeChars'),
          `modern SummonSkins evidence-only boundary ${id}`);
        same(row.rawSummonSkins, summonSkins, `modern SummonSkins exact ordered raw list ${id}`);
        same(receipt.summonSkins, summonSkins, `modern SummonSkins receipt list ${id}`);
        same([receipt.heroSkinRow, receipt.resourceRow, row.originals.HeroSkinInfo.row, row.originals.CharImageSkinResourceInfo.row],
          [heroSkinRow, resourceRow, heroSkinRow, resourceRow], `modern SummonSkins physical source rows ${id}`);
        same([receipt.skinId, receipt.heroId, receipt.skinResourceId, receipt.prefab, receipt.alternateBustPrefab,
          receipt.purpose, receipt.status], [id, row.heroId, id, row.prefab, null,
          'strict source-bound main Hero full Char image only; no separate SummonSkins composite',
          'MECHANICAL_PASS_VISUAL_PENDING'], `modern SummonSkins receipt identity and primary-only ${id}`);
        same([receipt.outputSHA256, receipt.outputBytes, receipt.width, receipt.height, receipt.alphaExtrema],
          [row.transfer.image.sha256, row.transfer.image.bytes, ...row.decode.dimensions, row.decode.alphaExtrema],
          `modern SummonSkins image receipt ${id}`);
      } else if (modernChangeChars) {
        const resource = row.rawPrimaryResource;
        const receipt = row.modernReceipt;
        const [heroSkinRow, resourceRow, changeChars] = modernChangeChars[id];
        same(Object.keys(resource).sort(), ['ID', 'Image', 'Name', 'SpineAssetPath'],
          `modern ChangeChars primary-only resource fields ${id}`);
        same([resource.ID, row.skinResourceId, resource.SpineAssetPath],
          [id, id, row.prefab], `modern ChangeChars exact primary resource ${id}`);
        same(Object.keys(receipt).sort(), modernReceiptKeys, `modern ChangeChars exact receipt fields ${id}`);
        assert.equal(row.changeCharsEvidenceOnly, true, `modern ChangeChars evidence-only boundary ${id}`);
        same(row.rawChangeChars, changeChars, `modern ChangeChars exact ordered raw list ${id}`);
        same(receipt.changeChars, changeChars, `modern ChangeChars receipt list ${id}`);
        same([receipt.heroSkinRow, receipt.resourceRow, row.originals.HeroSkinInfo.row, row.originals.CharImageSkinResourceInfo.row],
          [heroSkinRow, resourceRow, heroSkinRow, resourceRow], `modern ChangeChars physical source rows ${id}`);
        same([receipt.skinId, receipt.heroId, receipt.skinResourceId, receipt.prefab, receipt.alternateBustPrefab,
          receipt.purpose, receipt.status], [id, row.heroId, id, row.prefab, null,
          'strict source-bound primary full Char image only; no alternate or battlefield/model changes applied',
          'MECHANICAL_PASS_VISUAL_PENDING'], `modern ChangeChars receipt identity and primary-only ${id}`);
        same([receipt.outputSHA256, receipt.outputBytes, receipt.width, receipt.height, receipt.alphaExtrema],
          [row.transfer.image.sha256, row.transfer.image.bytes, ...row.decode.dimensions, row.decode.alphaExtrema],
          `modern ChangeChars image receipt ${id}`);
      } else if (alternateBust || legacyNoAlternate) {
        const resource = row.rawPrimaryResource;
        if (legacyNoAlternate) {
          assert.ok(!alternateBust && legacyReceiptKeys && legacyLocatorIds, 'legacy no-alt batch configuration');
          same(Object.keys(resource).sort(), ['ID', 'Image', 'Name', 'SpineAssetPath'],
            `legacy no-alt resource exact fields ${id}`);
        } else {
          same(Object.keys(resource).sort(), ['ID', 'Image', 'Name', 'Spine2AssetPath', 'SpineAssetPath'],
            `alternate Bust primary resource shape ${id}`);
        }
        assert.ok(resource.ID === id && row.skinResourceId === id && resource.SpineAssetPath === row.prefab,
          `alternate Bust exact primary prefab ${id}`);
        if (!legacyNoAlternate) {
          assert.ok(typeof alternateBust[id] === 'string' && resource.Spine2AssetPath === alternateBust[id]
            && resource.Spine2AssetPath !== resource.SpineAssetPath, `alternate Bust exact distinct prefab ${id}`);
        }
        if (legacyReceiptKeys) {
          const receipt = row.legacyReceipt;
          const locatorId = legacyLocatorIds[id];
          same(Object.keys(receipt).sort(), legacyReceiptKeys, `legacy receipt exact fields ${id}`);
          assert.ok(!Object.hasOwn(row, 'renderProof') && Number.isSafeInteger(locatorId)
            && locatorId !== id && locatorId !== row.heroCharImageId && receipt.charImageId === locatorId,
          `legacy receipt distinct image locator ${id}`);
          const locator = { ID: locatorId, Spine: resource.SpineAssetPath };
          if (!legacyNoAlternate) locator.Spine2 = resource.Spine2AssetPath;
          same(row.legacyImageLocator, locator, `legacy receipt locator paths ${id}`);
          same([receipt.skinId, receipt.heroId, receipt.prefab, receipt.status],
            [id, row.heroId, row.prefab, 'MECHANICAL_PASS_VISUAL_PENDING'],
            `legacy receipt primary output identity ${id}`);
          same([receipt.outputSHA256, receipt.outputBytes, receipt.width, receipt.height, receipt.alphaExtrema],
            [row.transfer.image.sha256, row.transfer.image.bytes, ...row.decode.dimensions, row.decode.alphaExtrema],
            `legacy receipt image receipt ${id}`);
        } else {
          same(row.renderProof, {
            purpose: 'primary full Char portrait; source separately binds distinct Bust alternate; no background/special',
            status: 'MECHANICAL_PASS_VISUAL_PENDING', prefab: row.prefab, skinResourceId: id,
            alternateBustPrefab: alternateBust[id],
          }, `alternate Bust primary render receipt ${id}`);
        }
      } else {
        same(Object.keys(row.rawPrimaryResource).sort(), ['ID', 'Image', 'Name', 'SpineAssetPath'],
          `mixed skin direct primary resource shape ${id}`);
        assert.ok(row.rawPrimaryResource.ID === id && row.skinResourceId === id
          && row.rawPrimaryResource.SpineAssetPath === row.prefab,
        `mixed skin explicit native primary resource ${id}`);
        same(row.renderProof, {
          purpose: 'explicit resource-ID single-layer direct portrait',
          status: 'MECHANICAL_PASS_VISUAL_PENDING', prefab: row.prefab, skinResourceId: id,
        }, `mixed skin direct render receipt ${id}`);
      }
    } else {
      assert.equal(row.encodedType, 4, `native skin encoded type ${id}`);
    }
    same([row.heroId, row.sourceOrder, row.skinResourceId, row.heroCharImageId, row.prefab],
      bindings[id], `native skin owner/order/resource ${id}`);
    assert.equal(heroIdentities.records.filter((hero) => hero.heroId === row.heroId).length, 1,
      `native skin existing Hero identity ${id}`);
    assert.equal(row.sourcePath, nativeSkinPath(directory, id), `native skin exact source path ${id}`);
    same(row.decode.alphaExtrema, [0, 255], `native skin recorded alpha ${id}`);
    assert.equal(nativeSkinAssets[id].alphaChannel, true, `native skin WebP alpha ${id}`);
    same(nativeSkinAssets[id].dimensions, row.decode.dimensions, `native skin WebP canvas ${id}`);
    same([nativeSkinAssets[id].bytes, nativeSkinAssets[id].sha256, nativeSkinAssets[id].gitBlob],
      [row.transfer.image.bytes, row.transfer.image.sha256, row.transfer.image.gitBlob],
      `native skin exact image identity ${id}`);
  }
  assert.equal(sha256(nativeSkinEvidenceText), evidenceSHA256, 'native skin exact evidence SHA-256');
  return ids.length;
}

export function validateM05GData(input) {
  const { frozenIdentity, frozenRelations, frozenOrders, heroIdentities, admissions, assetRegistry, assetManifest,
    publication, composed, publicConsumer, publicAssets, m03Consumer, actualAssetDigests } = input;
  const sourceOnlyAssets = validateNativeSkinSourceOnly(input);
  const frozenRows = [
    { skinId: 102, heroId: 1, sourceOrder: 1 }, { skinId: 103, heroId: 1, sourceOrder: 2 },
    { skinId: 104, heroId: 1, sourceOrder: 3 }, { skinId: 105, heroId: 1, sourceOrder: 4 },
  ];
  same(frozenIdentity.records.map((r) => r.skinId), [102, 103, 104, 105], 'M01 Frozen scope drift');
  same(frozenRelations.records.map(({ skinId, heroId }) => ({ skinId, heroId })), frozenRows.map(({ skinId, heroId }) => ({ skinId, heroId })), 'M02 Frozen ownership drift');
  same(frozenOrders.records.map(({ skinId, sourceOrder }) => ({ skinId, sourceOrder })), frozenRows.map(({ skinId, sourceOrder }) => ({ skinId, sourceOrder })), 'M02 Frozen order drift');
  same(m03Consumer.skins, frozenRows, 'M03 frozen public consumer changed');
  assert.equal(admissions.schemaVersion, 1);
  assert.ok(Array.isArray(admissions.admissions));
  const heroIds = new Set(heroIdentities.records.map((row) => row.heroId));
  const rows = [...frozenRows];
  const seenAdmission = new Set();
  for (const admission of admissions.admissions) {
    assert.ok(['APPROVED', 'NOT_APPROVED', 'REVIEW'].includes(admission.status), 'invalid Admission approval status');
    assert.ok(Number.isSafeInteger(admission.skinId));
    assert.ok(!seenAdmission.has(admission.admissionId), 'duplicate Admission registry key');
    seenAdmission.add(admission.admissionId);
    if (admission.status !== 'APPROVED') continue;
    assert.ok(!rows.some((row) => row.skinId === admission.skinId), 'Admission overlaps Frozen SkinID');
    const id = admission.identity.records.find((r) => r.skinId === admission.skinId);
    const relation = admission.relation.records.find((r) => r.skinId === admission.skinId);
    const order = admission.order.records.find((r) => r.skinId === admission.skinId);
    assert.ok(id?.provenance && relation?.provenance && order?.provenance, 'registered claim missing provenance');
    assert.ok(Array.isArray(admission.evidenceRecords) && admission.evidenceRecords.length >= 3, 'registered claim evidence is missing');
    const evidenceByType = new Map(admission.evidenceRecords.map((evidence) => [evidence.claimType, evidence]));
    for (const [claimType, canonicalRecord] of [['skin-identity', id], ['skin-to-hero-ownership', relation], ['skin-source-order', order]]) {
      const evidence = evidenceByType.get(claimType);
      assert.ok(evidence && ['A', 'B'].includes(evidence.evidenceClass), `Claim ${claimType} lacks A/B provenance`);
      assert.ok(evidence.records.some((record) => record.skinId === admission.skinId), `Claim ${claimType} evidence lacks matching SkinID`);
      const evidencePath = canonicalRecord.provenance.split('#')[0];
      assert.ok(admission.evidence.includes(evidencePath) && evidencePath === evidence.path,
        `Claim ${claimType} provenance pointer is outside its Admission registry`);
      assert.ok(canonicalRecord.provenance.endsWith(`#records/skinId=${admission.skinId}`), `Claim ${claimType} pointer locator mismatch`);
      const evidenceRecord = evidence.records.find((record) => record.skinId === admission.skinId);
      if (claimType === 'skin-identity') assert.equal(evidenceRecord.sourceRecord.ID, admission.skinId);
      if (claimType === 'skin-to-hero-ownership') assert.equal(evidenceRecord.heroId, relation.heroId);
      if (claimType === 'skin-source-order') assert.equal(evidenceRecord.sourceOrder, order.sourceOrder);
    }
    rows.push({ skinId: admission.skinId, heroId: relation.heroId, sourceOrder: order.sourceOrder });
  }
  assert.equal(new Set(rows.map((row) => row.skinId)).size, rows.length, 'duplicate composed SkinID');
  const positions = new Set();
  for (const row of rows) {
    assert.ok(heroIds.has(row.heroId), `unresolved Hero FK ${row.heroId}`);
    assert.ok(Number.isSafeInteger(row.sourceOrder) && row.sourceOrder > 0);
    const position = `${row.heroId}:${row.sourceOrder}`;
    assert.ok(!positions.has(position), 'duplicate Source Order within Hero');
    positions.add(position);
  }
  rows.sort((a, b) => a.heroId - b.heroId || a.sourceOrder - b.sourceOrder);
  same(composed, { schemaVersion: 1, skins: rows }, 'composed Generated does not match Owner inputs');

  assert.equal(assetRegistry.schemaVersion, 1);
  const assetIds = new Set();
  const manifestById = new Map();
  for (const record of assetRegistry.records) {
    assert.ok(['APPROVED', 'NOT_APPROVED', 'REVIEW'].includes(record.admissionStatus));
    if (record.admissionStatus !== 'APPROVED') continue;
    assert.ok(rows.some((row) => row.skinId === record.skinId), 'Asset has no admitted Semantic');
    assert.ok(!assetIds.has(record.skinId), 'duplicate Asset Registry record');
    assetIds.add(record.skinId);
    assert.equal(record.assetRecordSkinId, record.skinId);
    assert.ok(record.assetEvidence && record.assetValidator, 'Asset Admission provenance or validator missing');
    const asset = assetManifest[record.assetEvidence]?.records.find((row) => row.skinId === record.assetRecordSkinId);
    assert.ok(asset && asset.skinId === record.skinId);
    manifestById.set(record.skinId, asset);
    assert.equal(asset.output.format, 'image/webp');
    assert.equal(asset.output.alpha.present, true);
    assert.equal(asset.output.alpha.transparentPixelsExist, true);
    assert.match(asset.output.sha256, /^[a-f0-9]{64}$/);
    assert.equal(actualAssetDigests[record.skinId], asset.output.sha256, `Asset hash mismatch ${record.skinId}`);
  }
  assert.ok(publication.approvals.every((row) => ['APPROVED', 'NOT_APPROVED', 'REVIEW'].includes(row.status)));
  const approved = publication.approvals.filter((row) => row.status === 'APPROVED');
  const approvalIds = new Set();
  const urls = new Set();
  for (const approval of approved) {
    assert.ok(rows.some((row) => row.skinId === approval.skinId), 'Publication approval has no Semantic');
    assert.ok(assetIds.has(approval.skinId), 'Publication approval has no Asset');
    assert.ok(!approvalIds.has(approval.skinId), 'duplicate Publication approval');
    assert.ok(!urls.has(approval.approvedUrl), 'duplicate public URL');
    assert.ok(skinAssetPathFromPublicUrl(approval.approvedUrl), 'Publication URL is outside supported Asset paths');
    assert.equal(skinAssetPathFromPublicUrl(approval.approvedUrl), manifestById.get(approval.skinId)?.output?.path,
      'approved URL differs from admitted Asset path');
    assert.ok(approval.approvalRecord);
    assert.equal(Boolean(approval.semanticAdmission), Boolean(approval.assetAdmission),
      'Publication owner references must include both Semantic and Asset Admission when supplied');
    if (approval.semanticAdmission) {
      assert.equal(typeof approval.semanticAdmission, 'string');
      assert.equal(typeof approval.assetAdmission, 'string');
    }
    approvalIds.add(approval.skinId); urls.add(approval.approvedUrl);
  }
  const intersection = rows.filter((row) => assetIds.has(row.skinId) && approvalIds.has(row.skinId));
  same(publicConsumer, { schemaVersion: 1, skins: intersection }, 'Public Consumer is not Semantic ∩ Asset ∩ Publication');
  same(publicAssets, { schemaVersion: 1, assets: intersection.map((row) => ({
    skinId: row.skinId, imageUrl: approved.find((approval) => approval.skinId === row.skinId).approvedUrl,
  })) }, 'Public Asset map is not approval intersection');
  return { status: 'PASS', frozen: frozenRows.length, composed: rows.length, assets: assetIds.size, published: intersection.length, sourceOnlyAssets };
}

export async function loadM05GInputs(root = process.cwd()) {
  const paths = {
    frozenIdentity: 'canonical/skin-identities.v1.json', frozenRelations: 'canonical/skin-hero-relations-m02.v1.json',
    frozenOrders: 'canonical/skin-source-orders-m02.v1.json', heroIdentities: 'canonical/hero-identities.v1.json',
    assetRegistry: 'canonical/skin-asset-registry-m05-g.v1.json',
    admissions: 'canonical/skin-admission-registry-m05-g.v1.json', publication: 'canonical/skin-publication-approvals-m05-g.v1.json',
    composed: 'generated/skin-consumer-composed-m05-g.v1.json', publicConsumer: 'generated/skin-consumer-public-m05-g.v1.json',
    publicAssets: 'generated/skin-assets-public-m05-g.v1.json', m03Consumer: 'generated/skin-consumer.v1.json',
  };
  const input = {};
  for (const [key, path] of Object.entries(paths)) input[key] = await read(root, path);
  input.nativeSkinEvidenceText = await readFile(resolve(root, NATIVE_SKIN_EVIDENCE), 'utf8');
  input.nativeSkinAssets = await loadNativeSkinAssets(root);
  input.directNativeSkinEvidenceText = await readFile(resolve(root, DIRECT_NATIVE_SKIN.evidencePath), 'utf8');
  input.directNativeSkinAssets = await loadDirectNativeSkinAssets(root);
  input.finalNativeSkinEvidenceText = await readFile(resolve(root, FINAL_NATIVE_SKIN.evidencePath), 'utf8');
  input.finalNativeSkinAssets = await loadFinalNativeSkinAssets(root);
  input.mixedNativeSkinEvidenceText = await readFile(resolve(root, MIXED_NATIVE_SKIN.evidencePath), 'utf8');
  input.mixedNativeSkinAssets = await loadMixedNativeSkinAssets(root);
  input.mixedNativeFirst65EvidenceText = await readFile(resolve(root, MIXED_NATIVE_FIRST65.evidencePath), 'utf8');
  input.mixedNativeFirst65Assets = await loadMixedNativeFirst65Assets(root);
  input.mixedNativeSecond65EvidenceText = await readFile(resolve(root, MIXED_NATIVE_SECOND65.evidencePath), 'utf8');
  input.mixedNativeSecond65Assets = await loadMixedNativeSecond65Assets(root);
  input.mixedNativeThird65EvidenceText = await readFile(resolve(root, MIXED_NATIVE_THIRD65.evidencePath), 'utf8');
  input.mixedNativeThird65Assets = await loadMixedNativeThird65Assets(root);
  input.mixedNativeFinal16EvidenceText = await readFile(resolve(root, MIXED_NATIVE_FINAL16.evidencePath), 'utf8');
  input.mixedNativeFinal16Assets = await loadMixedNativeFinal16Assets(root);
  input.alternateBustEvidenceText = await readFile(resolve(root, ALTERNATE_BUST_PILOT.evidencePath), 'utf8');
  input.alternateBustAssets = await loadAlternateBustAssets(root);
  input.alternateBustRepeat65EvidenceText = await readFile(resolve(root, ALTERNATE_BUST_REPEAT65.evidencePath), 'utf8');
  input.alternateBustRepeat65Assets = await loadAlternateBustRepeat65Assets(root);
  input.alternateBustResidual18EvidenceText = await readFile(resolve(root, ALTERNATE_BUST_RESIDUAL18.evidencePath), 'utf8');
  input.alternateBustResidual18Assets = await loadAlternateBustResidual18Assets(root);
  input.legacyReceiptPilot5EvidenceText = await readFile(resolve(root, LEGACY_RECEIPT_PILOT5.evidencePath), 'utf8');
  input.legacyReceiptPilot5Assets = await loadLegacyReceiptPilot5Assets(root);
  input.legacyReceiptRepeat18EvidenceText = await readFile(resolve(root, LEGACY_RECEIPT_REPEAT18.evidencePath), 'utf8');
  input.legacyReceiptRepeat18Assets = await loadLegacyReceiptRepeat18Assets(root);
  input.legacyReceiptNoAltPilot5EvidenceText = await readFile(resolve(root, LEGACY_RECEIPT_NO_ALT_PILOT5.evidencePath), 'utf8');
  input.legacyReceiptNoAltPilot5Assets = await loadLegacyReceiptNoAltPilot5Assets(root);
  input.legacyReceiptNoAltRepeat29EvidenceText = await readFile(resolve(root, LEGACY_RECEIPT_NO_ALT_REPEAT29.evidencePath), 'utf8');
  input.legacyReceiptNoAltRepeat29Assets = await loadLegacyReceiptNoAltRepeat29Assets(root);
  input.modernChangeCharsPilot5EvidenceText = await readFile(resolve(root, MODERN_CHANGECHARS_PILOT5.evidencePath), 'utf8');
  input.modernChangeCharsPilot5Assets = await loadModernChangeCharsPilot5Assets(root);
  input.modernChangeCharsRepeat12EvidenceText = await readFile(resolve(root, MODERN_CHANGECHARS_REPEAT12.evidencePath), 'utf8');
  input.modernChangeCharsRepeat12Assets = await loadNativeSkinBatch(root, MODERN_CHANGECHARS_REPEAT12);
  input.modernSummonsPilot5EvidenceText = await readFile(resolve(root, MODERN_SUMMONS_PILOT5.evidencePath), 'utf8');
  input.modernSummonsPilot5Assets = await loadNativeSkinBatch(root, MODERN_SUMMONS_PILOT5);
  input.modernSummonsRepeat5EvidenceText = await readFile(resolve(root, MODERN_SUMMONS_REPEAT5.evidencePath), 'utf8');
  input.modernSummonsRepeat5Assets = await loadNativeSkinBatch(root, MODERN_SUMMONS_REPEAT5);
  input.legacyAltBgPilot3EvidenceText = await readFile(resolve(root, LEGACY_ALT_BG_PILOT3.evidencePath), 'utf8');
  input.legacyAltBgPilot3Assets = await loadLegacyAltBgPilot3Assets(root);
  input.legacyAltNoBgRepeat2EvidenceText = await readFile(resolve(root, LEGACY_ALT_NO_BG_REPEAT2.evidencePath), 'utf8');
  input.legacyAltNoBgRepeat2Assets = await loadLegacyAltNoBgRepeat2Assets(root);
  input.specialNonSkinPilot2EvidenceText = await readFile(resolve(root, SPECIAL_NONSKIN_PILOT2.evidencePath), 'utf8');
  input.specialNonSkinPilot2Assets = await loadSpecialNonSkinPilot2Assets(root);
  input.specialNullAltBgPilot2EvidenceText = await readFile(resolve(root, SPECIAL_NULL_ALT_BG_PILOT2.evidencePath), 'utf8');
  input.specialNullAltBgPilot2Assets = await loadSpecialNullAltBgPilot2Assets(root);
  input.modernAltNoBgPilot1EvidenceText = await readFile(resolve(root, MODERN_ALT_NO_BG_PILOT1.evidencePath), 'utf8');
  input.modernAltNoBgPilot1Assets = await loadModernAltNoBgPilot1Assets(root);
  input.assetManifest = {};
  input.actualAssetDigests = {};
  for (const record of input.assetRegistry.records.filter((row) => row.admissionStatus === 'APPROVED')) {
    input.assetManifest[record.assetEvidence] ??= await read(root, record.assetEvidence);
    const asset = input.assetManifest[record.assetEvidence].records.find((row) => row.skinId === record.assetRecordSkinId);
    input.actualAssetDigests[record.skinId] = createHash('sha256').update(await readFile(resolve(root, asset.output.path))).digest('hex');
  }
  const admittedRecords = [];
  for (const admission of input.admissions.admissions.filter((row) => row.status === 'APPROVED')) {
    for (const path of [admission.identityCanonical, admission.relationCanonical, admission.orderCanonical]) {
      admittedRecords.push(await read(root, path));
    }
  }
  let admittedIndex = 0;
  input.admissions = { ...input.admissions, admissions: await Promise.all(input.admissions.admissions.map(async (entry) => {
    if (entry.status !== 'APPROVED') return entry;
    const index = admittedIndex++;
    const evidenceRecords = await Promise.all(entry.evidence.map(async (path) => ({ path, ...await read(root, path) })));
    return { ...entry, identity: admittedRecords[index * 3], relation: admittedRecords[index * 3 + 1], order: admittedRecords[index * 3 + 2], evidenceRecords };
  })) };
  return input;
}

export async function validateM05G(root = process.cwd()) {
  const input = await loadM05GInputs(root);
  return validateM05GData(input);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.stdout.write(`M05-G semantic composition, Asset Registry and publication: PASS ${JSON.stringify(await validateM05G())}\n`);
}
