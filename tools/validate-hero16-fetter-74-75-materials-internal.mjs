import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

const ownerPath = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json';
const evidencePath = 'evidence/source/bonds/hero16-fetter-74-75-levelup-materials-raw.v1.json';
const leonLanaPath = 'evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json';
const excerptPath = 'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json';
const lanceScope = 'Ordered raw LevelUpMaterials for Hero 16 ordinary Fetter IDs 74 and 75.';
const leonLanaScope = 'Ordered raw LevelUpMaterials for Hero 16 ordinary Fetter IDs 74 and 75, Hero 6 ordinary Fetter IDs 21–23, and Hero 8 ordinary Fetter IDs 31–33.';
const fiveScope = leonLanaScope + ' Includes ordinary Fetter slots 0–2 for Heroes 3, 4, 5, 7, and 9.';
const tenScope = fiveScope + ' Includes ordinary Fetter slots 0–2 for Heroes 1, 10, 11, 12, 13, 14, 17, 18, 19, and 20.';
const thirtyScope = tenScope + ' Includes ordinary Fetter slots 0–2 for Heroes 21–45, 47–49, and 51–52.';
const fiftyScope = thirtyScope + ' Includes ordinary Fetter slots 0–2 for Heroes 53–67, 69–89, and 91–104.';
const fiftyBScope = fiftyScope + ' Includes ordinary Fetter slots 0–2 for Heroes 105–106, 108–116, 118–127, 129–148, and 99161–99169.';
const fiftyCScope = fiftyBScope + ' Includes ordinary Fetter slots 0–2 for Heroes 99170–99219.';
const fiftyDScope = fiftyCScope + ' Includes ordinary Fetter slots 0–2 for Heroes 99220–99269.';
const tailScope = fiftyDScope + ' Includes ordinary Fetter slots 0–2 for Heroes 99270–99287.';
const hero9Scope = tailScope + ' Includes ordinary Fetter slots 3–4 for Hero 9.';
const fiveFetter45Scope = hero9Scope + ' Includes ordinary Fetter slots 3–4 for Heroes 19, 25, 26, 39, and 41.';
const same10Scope = fiveFetter45Scope + ' Includes ordinary Fetter slots 3–4 for Heroes 45, 52, 66, 76, 87, 97, 98, 103, 110, and 112.';
const same10Path = 'evidence/source/bonds/hero45-52-66-76-87-97-98-103-110-112-fetter-4-5-levelup-materials-raw.v1.json';
const same17Scope = same10Scope + ' Includes ordinary Fetter slots 3–4 for Heroes 127, 131, 99202, 99203, 99212, 99213, 99216, 99227, 99241, 99242, 99246, 99254, 99255, 99275, 99277, 99278, and 99287.';
const hero4Scope = same17Scope + ' Includes ordinary Fetter slots 3–4 for Hero 4.';
const relationFiveScope = hero4Scope + ' Includes ordinary Fetter slots 3–4 for Heroes 5, 29, 31, 43, and 51.';
const relation21Scope = relationFiveScope + ' Includes ordinary Fetter slots 3–4 for Heroes 54, 57, 74, 81, 92, 96, 104, 109, 111, 114, 120, 132, 99207, 99229, 99232, 99237, 99238, 99239, 99258, 99279, and 99283.';
const pilotScope = relation21Scope + ' Includes ordinary Fetter slots 3–4 for Heroes 3, 7, 10, 12, and 21.';
const batch45Scope = pilotScope + ' Includes ordinary Fetter slots 3–4 for Heroes 34, 40, 48, 58, 60, 62, 64, 69, 75, 77, 82, 86, 91, 118, 124, 126, 130, 133, 139, 140, 99194, 99195, 99201, 99208, 99211, 99217, 99218, 99221, 99223, 99224, 99226, 99235, 99245, 99250, 99252, 99253, 99256, 99263, 99264, 99266, 99267, 99268, 99269, 99270, and 99271.';
const profile33Scope = batch45Scope + ' Includes ordinary Fetter slots 3–4 for Heroes 6, 20, 24, 32, 38, 42, 44, 47, 53, 65, 72, 79, 80, 85, 101, 106, 115, 122, 123, 135, 137, 99198, 99206, 99215, 99225, 99259, 99260, 99262, 99265, 99273, 99282, 99284, and 99286.';
const profile8Scope = profile33Scope + ' Includes ordinary Fetter slots 3–4 for Heroes 8, 13, 17, 18, 22, 30, 35, 56, 59, 61, 63, 71, 83, 93, 94, 99, 100, 102, 108, 113, 116, 119, 125, 129, 134, 99161, 99163, 99196, 99197, 99199, 99205, 99209, 99210, 99219, 99220, 99222, 99231, 99234, 99240, 99244, 99257, 99261, 99274, 99280, and 99285.';
const profile11Scope = profile8Scope + ' Includes ordinary Fetter slots 3–4 for Heroes 11, 14, 23, 27, 33, 36, 49, 55, 67, 70, 73, 78, 88, 95, 105, 121, 136, 138, 141, 142, 143, 144, 145, 146, 147, 148, 99162, 99164, 99165, 99166, 99167, 99168, 99169, 99170, 99171, 99172, 99173, 99174, 99175, 99176, 99177, 99178, 99179, 99180, 99181, 99182, 99183, 99184, 99185, and 99186.';
const final20Scope = profile11Scope + ' Includes ordinary Fetter slots 3–4 for Heroes 99187, 99188, 99189, 99190, 99191, 99192, 99193, 99200, 99204, 99214, 99230, 99233, 99236, 99243, 99247, 99249, 99251, 99272, 99276, and 99281.';
const ownerScope = final20Scope + ' Includes ordinary Fetter slots 3–4 for Heroes 1, 28, 37, 84, 89, 99228, and 99248.';
const sharedPath = 'evidence/source/bonds/hero1-to-99248-shared7-fetter-4-5-levelup-materials-raw.v1.json';
const final20Path = 'evidence/source/bonds/hero99187-to-99281-selected20-fetter-4-5-levelup-materials-raw.v1.json';
const profile11Path = 'evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json';
const profile8Path = 'evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json';
const profile33Path = 'evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json';
const batch45Path = 'evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json';
const pilotPath = 'evidence/source/bonds/hero3-7-10-12-21-fetter-4-5-levelup-materials-raw.v1.json';
const relation21Path = 'evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json';
const relationFivePath = 'evidence/source/bonds/hero5-29-31-43-51-fetter-4-5-levelup-materials-raw.v1.json';
const hero4Path = 'evidence/source/bonds/hero4-fetter-4-5-levelup-materials-raw.v1.json';
const same17Path = 'evidence/source/bonds/hero127-99287-fetter-4-5-levelup-materials-raw.v1.json';
const hero9Path = 'evidence/source/bonds/hero9-fetter-4-5-levelup-materials-raw.v1.json';
const fiveFetter45Path = 'evidence/source/bonds/hero19-25-26-39-41-fetter-4-5-levelup-materials-raw.v1.json';
const tailPath = 'evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json';
const fiftyDPath = 'evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json';
const fiftyCPath = 'evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json';
const fiftyBPath = 'evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json';
const fiftyPath = 'evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json';
const thirtyPath = 'evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json';
const tenPath = 'evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json';
const fivePath = 'evidence/source/bonds/hero3-4-5-7-9-fetter-1-3-levelup-materials-raw.v1.json';
const registryPath = 'canonical/hero-identities.v1.json';
const projectionPath = 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json';
const manifestPath = 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.source-manifest.v1.json';
const refsPath = 'canonical/hero-fetter-references.v1.json';
const detailPath = 'canonical/hero-fetter-raw-details.v1.json';
const materialPath = 'canonical/hero-fetter-material-relations.v1.json';
const goldPath = 'evidence/source/bonds/hero16-fetter-gold.v1.json';
const pins = new Map([
  [refsPath, '98a4e2cc85030657fcd92c7679c70533c63d617b7acd289cfb7b3ef71969eda2'],
  [detailPath, '953e9e20e04700ddc6745a73b19f8d09e88f36d9ce7eea471aab5bb9bdf38e1b'],
  [materialPath, 'd41733f8445e98c113f836ca27fba3b65b96ab4ed0854ed16e48b470fcaf9d8c'],
  [goldPath, 'c397b22fdec64a9b46ba366cf50449a8a8f67f45d6585c3736505612e2e1472b'],
  [evidencePath, 'e7705f205dbd3dda5dedc59336114ad334e8f01e8eb90eee8c082976a0461c84'],
  [leonLanaPath, '51e9111802b85cc206fe1e9697d18fd0a016fc091ad706009281ec8eee9a9c55'],
  [excerptPath, 'ed43541bb4a9265f9b05c73b39bcc1afa03c1c1f8e063d231822f7755a421999'],
  [tailPath, 'e53ecde6744f195519df98c89d3b2d1b9ab3d4da86944416149e75e6851a3055'],
  [fiftyDPath, '90926c29bab3ed7ebebbfa7a3014de3e6ae87f2a9b510d4662420df63c5a377a'],
  [fiftyCPath, '9d6d13075dcae8891f0d0006c6bd09c7b4991671d7a9b87c8981b34871167f60'],
  [fiftyBPath, '80c8f6428ebf27e133e1a0ba1590af82f0a1dcfaea21753dfc28a1a8caf08935'],
  [fiftyPath, '6553c5172af77c75c582cbe720037fa9f0c987276a480debe1610b6b015a0c4b'],
  [thirtyPath, '315653904457aca60d0ac810eefdec19de32632ff00703028cef7528e07fd7a1'],
  [tenPath, '6507f88df02fe53a9715c4a7b6e853777ffd6b6c8d817a8bfdc7ca934180cbbb'],
  [fivePath, '62d0113e18a9944396e2af752539449f041bea92c66e041dba5676207e35ee57'],
  [registryPath, '6cb710d09df61cbc31d2021fd41b9e1e1b5899377991d14af7a4a5d89e7fe11c'],
  [projectionPath, '5b85b7bd554ec3876cea90d2853e046e8ac31120637599a9c03d52c320503925'],
  [manifestPath, '9b57dd38df1df258b35016615559eb04aa50a05b5178fd130a904d89f61d5c93'],
  [hero9Path, '18f508d944bf4d470085fda25e2701d03e7f40a49a958156daeebfac73beb478'],
  [fiveFetter45Path, '219eb2a4064cebe092ddcf730b6e14e978937a60c7ea4a6efdfbcda4e672980f'],
  [same10Path, '55550119248980a230fbcaddb0950c14c36208fd39c941d8f350434340156917'],
  [same17Path, '7a8524addb74ed6c93a327ccc6bb7c1383b3d53807b58e13cd5243ec321b1f5a'],
  [hero4Path, '6957db83f3550f2c0d0541491cee9540b04159b505c3fe98ea1f3e47282e3a1c'],
  [relationFivePath, '398db9e2b20276a7d475ae435b2be1e795ad5a30436eeb64207f1981c96e9625'],
  [relation21Path, '5867d33c656d108f0dd48fada23db0e75354b936739e185c5b3e755864510e71'],
  [pilotPath, 'fafa4787d8dbdb5f0b09ef33d0fd87f7eb2357acf64457867ffb0df523d19710'],
  [batch45Path, 'ed3e3f1ec6583baa994727e1e51c503bb228d811306eca6fe0196ea685566cc5'],
  [profile33Path, '17e40cfe10b5aea9ab57411ca26faa372fb45e3a401e3dab593553ffd30001a7'],
  [profile8Path, '302fda652cabb1606b7540bf56b1d2b6b14d0beda0a1c4af0e1c0d287236a503'],
  [profile11Path, '692358b52210b0bb133d305122637f1edef6aa72ab290eb0ed425ac401601acd'],
  [final20Path, 'ebcf364b0cebdcf7f44f820606279747974d02ea1d484b71425c3cef3a9a47e3'],
  [sharedPath, '3185d50d3a7a4ebfa728668b383444d036e87d0996321e67915cb07609340914'],
  [ownerPath, 'ff5906d92e9bd78277435342afd640e6a231d18f12e41357fda1cf9f0e8e4640'],
]);
const itemNamespace = 'ConfigDataItemInfo.ID';
const sourceDirectory = 'data/configdata/';
const fetterFile = sourceDirectory + 'ConfigDataHeroFetterInfo.json';
const itemFile = sourceDirectory + 'ConfigDataItemInfo.json';
const sourceFiles = [
  ['ConfigDataHeroInfo.json', 28789, '728daab3370f0c7779449663ea02e638677944d4', '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b'],
  ['ConfigDataHeroInformationInfo.json', 291, '49aef6be8ea1a65d5725c16a05dab94fffa73f92', 'ee9f81f161f79939e771b16db97329bfaa45872edad0ecbf9dd9285587ebad7e'],
  ['ConfigDataHeroFetterInfo.json', 1430, '1beec024e3d82e57923e59c70048c5abefd92d06', '1c058ddd7ad2fd038e8fae73391aafa85b3dea4fe49868a2c834a490497172a6'],
  ['ConfigDataItemInfo.json', 2250, 'fd34c0a83bd403c1fd01d34f3439e4c24a794f5e', '99a037c766aeb9f1342f8033897d6786b88060126495fd201c0db1fcac761683'],
];
const profile11Items = [[3209,400], [3215,406], [3221,412], [3227,418], [3233,424]];
const profile8Items = [[3207,398], [3213,404], [3219,410], [3225,416], [3231,422]];
const profile33Items = [[3205,396], [3211,402], [3217,408], [3223,414], [3229,420]];
const pilotItems = [[3208,399], [3214,405], [3220,411], [3226,417], [3232,423]];
const newItems = [[3204,395], [3210,401], [3216,407], [3222,413], [3228,419]];
// Each admitted record specifies its Hero, Fetter ID, source slot, physical row and tuple count.
const lanceRecords = [[16,74,3,73,18], [16,75,4,74,18]];
const hero9Records = [[9,39,3,38,18], [9,40,4,39,18]];
const fiveFetter45Records = [
  [19,89,3,88,18], [19,90,4,89,18],
  [25,119,3,118,18], [25,120,4,119,18],
  [26,124,3,123,18], [26,125,4,124,18],
  [39,189,3,188,18], [39,190,4,189,18],
  [41,199,3,198,18], [41,200,4,199,18],
];
const same10Records = [
  [45,219,3,218,18], [45,220,4,219,18],
  [52,254,3,253,18], [52,255,4,254,18],
  [66,324,3,323,18], [66,325,4,324,18],
  [76,374,3,373,18], [76,375,4,374,18],
  [87,429,3,428,18], [87,430,4,429,18],
  [97,479,3,478,18], [97,480,4,479,18],
  [98,484,3,483,18], [98,485,4,484,18],
  [103,509,3,508,18], [103,510,4,509,18],
  [110,544,3,543,18], [110,545,4,544,18],
  [112,554,3,553,18], [112,555,4,554,18],
];
const relationFiveRecords = [
  [5,19,3,18,18], [5,20,4,19,18],
  [29,139,3,138,18], [29,140,4,139,18],
  [31,149,3,148,18], [31,150,4,149,18],
  [43,209,3,208,18], [43,210,4,209,18],
  [51,249,3,248,18], [51,250,4,249,18],
];
const final20Records = [
  [99187,929,3,928,18],
  [99187,930,4,929,18],
  [99188,934,3,933,18],
  [99188,935,4,934,18],
  [99189,939,3,938,18],
  [99189,940,4,939,18],
  [99190,944,3,943,18],
  [99190,945,4,944,18],
  [99191,949,3,948,18],
  [99191,950,4,949,18],
  [99192,954,3,953,18],
  [99192,955,4,954,18],
  [99193,959,3,958,18],
  [99193,960,4,959,18],
  [99200,994,3,993,18],
  [99200,995,4,994,18],
  [99204,1014,3,1013,18],
  [99204,1015,4,1014,18],
  [99214,1064,3,1063,18],
  [99214,1065,4,1064,18],
  [99230,1144,3,1143,18],
  [99230,1145,4,1144,18],
  [99233,1159,3,1158,18],
  [99233,1160,4,1159,18],
  [99236,1174,3,1173,18],
  [99236,1175,4,1174,18],
  [99243,1209,3,1208,18],
  [99243,1210,4,1209,18],
  [99247,1229,3,1228,18],
  [99247,1230,4,1229,18],
  [99249,1239,3,1238,18],
  [99249,1240,4,1239,18],
  [99251,1249,3,1248,18],
  [99251,1250,4,1249,18],
  [99272,1354,3,1353,18],
  [99272,1355,4,1354,18],
  [99276,1374,3,1373,18],
  [99276,1375,4,1374,18],
  [99281,1399,3,1398,18],
  [99281,1400,4,1399,18],
];
const profile11Records = [
  [11,49,3,48,18],
  [11,50,4,49,18],
  [14,64,3,63,18],
  [14,65,4,64,18],
  [23,109,3,108,18],
  [23,110,4,109,18],
  [27,129,3,128,18],
  [27,130,4,129,18],
  [33,159,3,158,18],
  [33,160,4,159,18],
  [36,174,3,173,18],
  [36,175,4,174,18],
  [49,239,3,238,18],
  [49,240,4,239,18],
  [55,269,3,268,18],
  [55,270,4,269,18],
  [67,329,3,328,18],
  [67,330,4,329,18],
  [70,344,3,343,18],
  [70,345,4,344,18],
  [73,359,3,358,18],
  [73,360,4,359,18],
  [78,384,3,383,18],
  [78,385,4,384,18],
  [88,434,3,433,18],
  [88,435,4,434,18],
  [95,469,3,468,18],
  [95,470,4,469,18],
  [105,519,3,518,18],
  [105,520,4,519,18],
  [121,599,3,598,18],
  [121,600,4,599,18],
  [136,674,3,673,18],
  [136,675,4,674,18],
  [138,684,3,683,18],
  [138,685,4,684,18],
  [141,699,3,698,18],
  [141,700,4,699,18],
  [142,704,3,703,18],
  [142,705,4,704,18],
  [143,709,3,708,18],
  [143,710,4,709,18],
  [144,714,3,713,18],
  [144,715,4,714,18],
  [145,719,3,718,18],
  [145,720,4,719,18],
  [146,724,3,723,18],
  [146,725,4,724,18],
  [147,729,3,728,18],
  [147,730,4,729,18],
  [148,734,3,733,18],
  [148,735,4,734,18],
  [99162,804,3,803,18],
  [99162,805,4,804,18],
  [99164,814,3,813,18],
  [99164,815,4,814,18],
  [99165,819,3,818,18],
  [99165,820,4,819,18],
  [99166,824,3,823,18],
  [99166,825,4,824,18],
  [99167,829,3,828,18],
  [99167,830,4,829,18],
  [99168,834,3,833,18],
  [99168,835,4,834,18],
  [99169,839,3,838,18],
  [99169,840,4,839,18],
  [99170,844,3,843,18],
  [99170,845,4,844,18],
  [99171,849,3,848,18],
  [99171,850,4,849,18],
  [99172,854,3,853,18],
  [99172,855,4,854,18],
  [99173,859,3,858,18],
  [99173,860,4,859,18],
  [99174,864,3,863,18],
  [99174,865,4,864,18],
  [99175,869,3,868,18],
  [99175,870,4,869,18],
  [99176,874,3,873,18],
  [99176,875,4,874,18],
  [99177,879,3,878,18],
  [99177,880,4,879,18],
  [99178,884,3,883,18],
  [99178,885,4,884,18],
  [99179,889,3,888,18],
  [99179,890,4,889,18],
  [99180,894,3,893,18],
  [99180,895,4,894,18],
  [99181,899,3,898,18],
  [99181,900,4,899,18],
  [99182,904,3,903,18],
  [99182,905,4,904,18],
  [99183,909,3,908,18],
  [99183,910,4,909,18],
  [99184,914,3,913,18],
  [99184,915,4,914,18],
  [99185,919,3,918,18],
  [99185,920,4,919,18],
  [99186,924,3,923,18],
  [99186,925,4,924,18],
];
const profile8Records = [
  [8,34,3,33,18],
  [8,35,4,34,18],
  [13,59,3,58,18],
  [13,60,4,59,18],
  [17,79,3,78,18],
  [17,80,4,79,18],
  [18,84,3,83,18],
  [18,85,4,84,18],
  [22,104,3,103,18],
  [22,105,4,104,18],
  [30,144,3,143,18],
  [30,145,4,144,18],
  [35,169,3,168,18],
  [35,170,4,169,18],
  [56,274,3,273,18],
  [56,275,4,274,18],
  [59,289,3,288,18],
  [59,290,4,289,18],
  [61,299,3,298,18],
  [61,300,4,299,18],
  [63,309,3,308,18],
  [63,310,4,309,18],
  [71,349,3,348,18],
  [71,350,4,349,18],
  [83,409,3,408,18],
  [83,410,4,409,18],
  [93,459,3,458,18],
  [93,460,4,459,18],
  [94,464,3,463,18],
  [94,465,4,464,18],
  [99,489,3,488,18],
  [99,490,4,489,18],
  [100,494,3,493,18],
  [100,495,4,494,18],
  [102,504,3,503,18],
  [102,505,4,504,18],
  [108,534,3,533,18],
  [108,535,4,534,18],
  [113,559,3,558,18],
  [113,560,4,559,18],
  [116,574,3,573,18],
  [116,575,4,574,18],
  [119,589,3,588,18],
  [119,590,4,589,18],
  [125,619,3,618,18],
  [125,620,4,619,18],
  [129,639,3,638,18],
  [129,640,4,639,18],
  [134,664,3,663,18],
  [134,665,4,664,18],
  [99161,799,3,798,18],
  [99161,800,4,799,18],
  [99163,809,3,808,18],
  [99163,810,4,809,18],
  [99196,974,3,973,18],
  [99196,975,4,974,18],
  [99197,979,3,978,18],
  [99197,980,4,979,18],
  [99199,989,3,988,18],
  [99199,990,4,989,18],
  [99205,1019,3,1018,18],
  [99205,1020,4,1019,18],
  [99209,1039,3,1038,18],
  [99209,1040,4,1039,18],
  [99210,1044,3,1043,18],
  [99210,1045,4,1044,18],
  [99219,1089,3,1088,18],
  [99219,1090,4,1089,18],
  [99220,1094,3,1093,18],
  [99220,1095,4,1094,18],
  [99222,1104,3,1103,18],
  [99222,1105,4,1104,18],
  [99231,1149,3,1148,18],
  [99231,1150,4,1149,18],
  [99234,1164,3,1163,18],
  [99234,1165,4,1164,18],
  [99240,1194,3,1193,18],
  [99240,1195,4,1194,18],
  [99244,1214,3,1213,18],
  [99244,1215,4,1214,18],
  [99257,1279,3,1278,18],
  [99257,1280,4,1279,18],
  [99261,1299,3,1298,18],
  [99261,1300,4,1299,18],
  [99274,1364,3,1363,18],
  [99274,1365,4,1364,18],
  [99280,1394,3,1393,18],
  [99280,1395,4,1394,18],
  [99285,1419,3,1418,18],
  [99285,1420,4,1419,18],
];
const profile33Records = [
  [6,24,3,23,18],
  [6,25,4,24,18],
  [20,94,3,93,18],
  [20,95,4,94,18],
  [24,114,3,113,18],
  [24,115,4,114,18],
  [32,154,3,153,18],
  [32,155,4,154,18],
  [38,184,3,183,18],
  [38,185,4,184,18],
  [42,204,3,203,18],
  [42,205,4,204,18],
  [44,214,3,213,18],
  [44,215,4,214,18],
  [47,229,3,228,18],
  [47,230,4,229,18],
  [53,259,3,258,18],
  [53,260,4,259,18],
  [65,319,3,318,18],
  [65,320,4,319,18],
  [72,354,3,353,18],
  [72,355,4,354,18],
  [79,389,3,388,18],
  [79,390,4,389,18],
  [80,394,3,393,18],
  [80,395,4,394,18],
  [85,419,3,418,18],
  [85,420,4,419,18],
  [101,499,3,498,18],
  [101,500,4,499,18],
  [106,524,3,523,18],
  [106,525,4,524,18],
  [115,569,3,568,18],
  [115,570,4,569,18],
  [122,604,3,603,18],
  [122,605,4,604,18],
  [123,609,3,608,18],
  [123,610,4,609,18],
  [135,669,3,668,18],
  [135,670,4,669,18],
  [137,679,3,678,18],
  [137,680,4,679,18],
  [99198,984,3,983,18],
  [99198,985,4,984,18],
  [99206,1024,3,1023,18],
  [99206,1025,4,1024,18],
  [99215,1069,3,1068,18],
  [99215,1070,4,1069,18],
  [99225,1119,3,1118,18],
  [99225,1120,4,1119,18],
  [99259,1289,3,1288,18],
  [99259,1290,4,1289,18],
  [99260,1294,3,1293,18],
  [99260,1295,4,1294,18],
  [99262,1304,3,1303,18],
  [99262,1305,4,1304,18],
  [99265,1319,3,1318,18],
  [99265,1320,4,1319,18],
  [99273,1359,3,1358,18],
  [99273,1360,4,1359,18],
  [99282,1404,3,1403,18],
  [99282,1405,4,1404,18],
  [99284,1414,3,1413,18],
  [99284,1415,4,1414,18],
  [99286,1424,3,1423,18],
  [99286,1425,4,1424,18],
];
const batch45Records = [
  [34,164,3,163,18],
  [34,165,4,164,18],
  [40,194,3,193,18],
  [40,195,4,194,18],
  [48,234,3,233,18],
  [48,235,4,234,18],
  [58,284,3,283,18],
  [58,285,4,284,18],
  [60,294,3,293,18],
  [60,295,4,294,18],
  [62,304,3,303,18],
  [62,305,4,304,18],
  [64,314,3,313,18],
  [64,315,4,314,18],
  [69,339,3,338,18],
  [69,340,4,339,18],
  [75,369,3,368,18],
  [75,370,4,369,18],
  [77,379,3,378,18],
  [77,380,4,379,18],
  [82,404,3,403,18],
  [82,405,4,404,18],
  [86,424,3,423,18],
  [86,425,4,424,18],
  [91,449,3,448,18],
  [91,450,4,449,18],
  [118,584,3,583,18],
  [118,585,4,584,18],
  [124,614,3,613,18],
  [124,615,4,614,18],
  [126,624,3,623,18],
  [126,625,4,624,18],
  [130,644,3,643,18],
  [130,645,4,644,18],
  [133,659,3,658,18],
  [133,660,4,659,18],
  [139,689,3,688,18],
  [139,690,4,689,18],
  [140,694,3,693,18],
  [140,695,4,694,18],
  [99194,964,3,963,18],
  [99194,965,4,964,18],
  [99195,969,3,968,18],
  [99195,970,4,969,18],
  [99201,999,3,998,18],
  [99201,1000,4,999,18],
  [99208,1034,3,1033,18],
  [99208,1035,4,1034,18],
  [99211,1049,3,1048,18],
  [99211,1050,4,1049,18],
  [99217,1079,3,1078,18],
  [99217,1080,4,1079,18],
  [99218,1084,3,1083,18],
  [99218,1085,4,1084,18],
  [99221,1099,3,1098,18],
  [99221,1100,4,1099,18],
  [99223,1109,3,1108,18],
  [99223,1110,4,1109,18],
  [99224,1114,3,1113,18],
  [99224,1115,4,1114,18],
  [99226,1124,3,1123,18],
  [99226,1125,4,1124,18],
  [99235,1169,3,1168,18],
  [99235,1170,4,1169,18],
  [99245,1219,3,1218,18],
  [99245,1220,4,1219,18],
  [99250,1244,3,1243,18],
  [99250,1245,4,1244,18],
  [99252,1254,3,1253,18],
  [99252,1255,4,1254,18],
  [99253,1259,3,1258,18],
  [99253,1260,4,1259,18],
  [99256,1274,3,1273,18],
  [99256,1275,4,1274,18],
  [99263,1309,3,1308,18],
  [99263,1310,4,1309,18],
  [99264,1314,3,1313,18],
  [99264,1315,4,1314,18],
  [99266,1324,3,1323,18],
  [99266,1325,4,1324,18],
  [99267,1329,3,1328,18],
  [99267,1330,4,1329,18],
  [99268,1334,3,1333,18],
  [99268,1335,4,1334,18],
  [99269,1339,3,1338,18],
  [99269,1340,4,1339,18],
  [99270,1344,3,1343,18],
  [99270,1345,4,1344,18],
  [99271,1349,3,1348,18],
  [99271,1350,4,1349,18],
];
const pilotRecords = [
  [3,9,3,8,18], [3,10,4,9,18],
  [7,29,3,28,18], [7,30,4,29,18],
  [10,44,3,43,18], [10,45,4,44,18],
  [12,54,3,53,18], [12,55,4,54,18],
  [21,99,3,98,18], [21,100,4,99,18],
];
const relation21Records = [
  [54,264,3,263,18], [54,265,4,264,18],
  [57,279,3,278,18], [57,280,4,279,18],
  [74,364,3,363,18], [74,365,4,364,18],
  [81,399,3,398,18], [81,400,4,399,18],
  [92,454,3,453,18], [92,455,4,454,18],
  [96,474,3,473,18], [96,475,4,474,18],
  [104,514,3,513,18], [104,515,4,514,18],
  [109,539,3,538,18], [109,540,4,539,18],
  [111,549,3,548,18], [111,550,4,549,18],
  [114,564,3,563,18], [114,565,4,564,18],
  [120,594,3,593,18], [120,595,4,594,18],
  [132,654,3,653,18], [132,655,4,654,18],
  [99207,1029,3,1028,18], [99207,1030,4,1029,18],
  [99229,1139,3,1138,18], [99229,1140,4,1139,18],
  [99232,1154,3,1153,18], [99232,1155,4,1154,18],
  [99237,1179,3,1178,18], [99237,1180,4,1179,18],
  [99238,1184,3,1183,18], [99238,1185,4,1184,18],
  [99239,1189,3,1188,18], [99239,1190,4,1189,18],
  [99258,1284,3,1283,18], [99258,1285,4,1284,18],
  [99279,1389,3,1388,18], [99279,1390,4,1389,18],
  [99283,1409,3,1408,18], [99283,1410,4,1409,18],
];
const hero4Records = [[4,14,3,13,18], [4,15,4,14,18]];
const same17Records = [
  [127,629,3,628,18], [127,630,4,629,18],
  [131,649,3,648,18], [131,650,4,649,18],
  [99202,1004,3,1003,18], [99202,1005,4,1004,18],
  [99203,1009,3,1008,18], [99203,1010,4,1009,18],
  [99212,1054,3,1053,18], [99212,1055,4,1054,18],
  [99213,1059,3,1058,18], [99213,1060,4,1059,18],
  [99216,1074,3,1073,18], [99216,1075,4,1074,18],
  [99227,1129,3,1128,18], [99227,1130,4,1129,18],
  [99241,1199,3,1198,18], [99241,1200,4,1199,18],
  [99242,1204,3,1203,18], [99242,1205,4,1204,18],
  [99246,1224,3,1223,18], [99246,1225,4,1224,18],
  [99254,1264,3,1263,18], [99254,1265,4,1264,18],
  [99255,1269,3,1268,18], [99255,1270,4,1269,18],
  [99275,1369,3,1368,18], [99275,1370,4,1369,18],
  [99277,1379,3,1378,18], [99277,1380,4,1379,18],
  [99278,1384,3,1383,18], [99278,1385,4,1384,18],
  [99287,1429,3,1428,18], [99287,1430,4,1429,18],
];
const leonLanaRecords = [
  [6,21,0,20,14], [6,22,1,21,18], [6,23,2,22,18],
  [8,31,0,30,14], [8,32,1,31,18], [8,33,2,32,18],
];
const projectedHeroes = [
  { id:3, heroRow:2, informationId:3, informationRow:2, projectionRow:2, fetters:[6,7,8,9,10], acceptedRows:[5,6,7] },
  { id:4, heroRow:3, informationId:4, informationRow:3, projectionRow:3, fetters:[11,12,13,14,15], acceptedRows:[10,11,12] },
  { id:5, heroRow:4, informationId:5, informationRow:4, projectionRow:4, fetters:[16,17,18,19,20], acceptedRows:[15,16,17] },
  { id:7, heroRow:6, informationId:7, informationRow:6, projectionRow:6, fetters:[26,27,28,29,30], acceptedRows:[25,26,27] },
  { id:9, heroRow:8, informationId:9, informationRow:8, projectionRow:8, fetters:[36,37,38,39,40], acceptedRows:[35,36,37] },
];
const tenHeroes = [
  { id:1, heroRow:1, informationId:1, informationRow:0, projectionRow:1, fetters:[1,2,3,4,5], acceptedRows:[0,1,2] },
  { id:10, heroRow:9, informationId:10, informationRow:9, projectionRow:9, fetters:[41,42,43,44,45], acceptedRows:[40,41,42] },
  { id:11, heroRow:10, informationId:11, informationRow:10, projectionRow:10, fetters:[46,47,48,49,50], acceptedRows:[45,46,47] },
  { id:12, heroRow:11, informationId:12, informationRow:11, projectionRow:11, fetters:[51,52,53,54,55], acceptedRows:[50,51,52] },
  { id:13, heroRow:12, informationId:13, informationRow:12, projectionRow:12, fetters:[56,57,58,59,60], acceptedRows:[55,56,57] },
  { id:14, heroRow:13, informationId:14, informationRow:13, projectionRow:13, fetters:[61,62,63,64,65], acceptedRows:[60,61,62] },
  { id:17, heroRow:16, informationId:17, informationRow:16, projectionRow:16, fetters:[76,77,78,79,80], acceptedRows:[75,76,77] },
  { id:18, heroRow:17, informationId:18, informationRow:17, projectionRow:17, fetters:[81,82,83,84,85], acceptedRows:[80,81,82] },
  { id:19, heroRow:18, informationId:19, informationRow:18, projectionRow:18, fetters:[86,87,88,89,90], acceptedRows:[85,86,87] },
  { id:20, heroRow:19, informationId:20, informationRow:19, projectionRow:19, fetters:[91,92,93,94,95], acceptedRows:[90,91,92] },
];
const thirtyHeroes = [
  { id:21, heroRow:20, informationId:21, informationRow:20, projectionRow:20, fetters:[96,97,98,99,100], acceptedRows:[95,96,97] },
  { id:22, heroRow:21, informationId:22, informationRow:21, projectionRow:21, fetters:[101,102,103,104,105], acceptedRows:[100,101,102] },
  { id:23, heroRow:22, informationId:23, informationRow:22, projectionRow:22, fetters:[106,107,108,109,110], acceptedRows:[105,106,107] },
  { id:24, heroRow:23, informationId:24, informationRow:23, projectionRow:23, fetters:[111,112,113,114,115], acceptedRows:[110,111,112] },
  { id:25, heroRow:24, informationId:25, informationRow:24, projectionRow:24, fetters:[116,117,118,119,120], acceptedRows:[115,116,117] },
  { id:26, heroRow:25, informationId:26, informationRow:25, projectionRow:25, fetters:[121,122,123,124,125], acceptedRows:[120,121,122] },
  { id:27, heroRow:26, informationId:27, informationRow:26, projectionRow:26, fetters:[126,127,128,129,130], acceptedRows:[125,126,127] },
  { id:28, heroRow:27, informationId:28, informationRow:27, projectionRow:27, fetters:[131,132,133,134,135], acceptedRows:[130,131,132] },
  { id:29, heroRow:28, informationId:29, informationRow:28, projectionRow:28, fetters:[136,137,138,139,140], acceptedRows:[135,136,137] },
  { id:30, heroRow:29, informationId:30, informationRow:29, projectionRow:29, fetters:[141,142,143,144,145], acceptedRows:[140,141,142] },
  { id:31, heroRow:30, informationId:31, informationRow:30, projectionRow:30, fetters:[146,147,148,149,150], acceptedRows:[145,146,147] },
  { id:32, heroRow:31, informationId:32, informationRow:31, projectionRow:31, fetters:[151,152,153,154,155], acceptedRows:[150,151,152] },
  { id:33, heroRow:32, informationId:33, informationRow:32, projectionRow:32, fetters:[156,157,158,159,160], acceptedRows:[155,156,157] },
  { id:34, heroRow:33, informationId:34, informationRow:33, projectionRow:33, fetters:[161,162,163,164,165], acceptedRows:[160,161,162] },
  { id:35, heroRow:34, informationId:35, informationRow:34, projectionRow:34, fetters:[166,167,168,169,170], acceptedRows:[165,166,167] },
  { id:36, heroRow:35, informationId:36, informationRow:35, projectionRow:35, fetters:[171,172,173,174,175], acceptedRows:[170,171,172] },
  { id:37, heroRow:36, informationId:37, informationRow:36, projectionRow:36, fetters:[176,177,178,179,180], acceptedRows:[175,176,177] },
  { id:38, heroRow:37, informationId:38, informationRow:38, projectionRow:37, fetters:[181,182,183,184,185], acceptedRows:[180,181,182] },
  { id:39, heroRow:38, informationId:39, informationRow:39, projectionRow:38, fetters:[186,187,188,189,190], acceptedRows:[185,186,187] },
  { id:40, heroRow:39, informationId:40, informationRow:40, projectionRow:39, fetters:[191,192,193,194,195], acceptedRows:[190,191,192] },
  { id:41, heroRow:40, informationId:41, informationRow:41, projectionRow:40, fetters:[196,197,198,199,200], acceptedRows:[195,196,197] },
  { id:42, heroRow:41, informationId:42, informationRow:42, projectionRow:41, fetters:[201,202,203,204,205], acceptedRows:[200,201,202] },
  { id:43, heroRow:42, informationId:43, informationRow:43, projectionRow:42, fetters:[206,207,208,209,210], acceptedRows:[205,206,207] },
  { id:44, heroRow:43, informationId:44, informationRow:44, projectionRow:43, fetters:[211,212,213,214,215], acceptedRows:[210,211,212] },
  { id:45, heroRow:44, informationId:45, informationRow:45, projectionRow:44, fetters:[216,217,218,219,220], acceptedRows:[215,216,217] },
  { id:47, heroRow:46, informationId:47, informationRow:47, projectionRow:46, fetters:[226,227,228,229,230], acceptedRows:[225,226,227] },
  { id:48, heroRow:47, informationId:48, informationRow:48, projectionRow:47, fetters:[231,232,233,234,235], acceptedRows:[230,231,232] },
  { id:49, heroRow:48, informationId:49, informationRow:49, projectionRow:48, fetters:[236,237,238,239,240], acceptedRows:[235,236,237] },
  { id:51, heroRow:50, informationId:51, informationRow:51, projectionRow:50, fetters:[246,247,248,249,250], acceptedRows:[245,246,247] },
  { id:52, heroRow:51, informationId:52, informationRow:52, projectionRow:51, fetters:[251,252,253,254,255], acceptedRows:[250,251,252] },
];
const fiftyHeroes = [
  { id:53, heroRow:52, informationId:53, informationRow:53, projectionRow:52, fetters:[256,257,258,259,260], acceptedRows:[255,256,257] },
  { id:54, heroRow:53, informationId:54, informationRow:54, projectionRow:53, fetters:[261,262,263,264,265], acceptedRows:[260,261,262] },
  { id:55, heroRow:54, informationId:55, informationRow:55, projectionRow:54, fetters:[266,267,268,269,270], acceptedRows:[265,266,267] },
  { id:56, heroRow:55, informationId:56, informationRow:56, projectionRow:55, fetters:[271,272,273,274,275], acceptedRows:[270,271,272] },
  { id:57, heroRow:56, informationId:57, informationRow:57, projectionRow:56, fetters:[276,277,278,279,280], acceptedRows:[275,276,277] },
  { id:58, heroRow:57, informationId:58, informationRow:58, projectionRow:57, fetters:[281,282,283,284,285], acceptedRows:[280,281,282] },
  { id:59, heroRow:58, informationId:59, informationRow:59, projectionRow:58, fetters:[286,287,288,289,290], acceptedRows:[285,286,287] },
  { id:60, heroRow:59, informationId:60, informationRow:60, projectionRow:59, fetters:[291,292,293,294,295], acceptedRows:[290,291,292] },
  { id:61, heroRow:60, informationId:61, informationRow:61, projectionRow:60, fetters:[296,297,298,299,300], acceptedRows:[295,296,297] },
  { id:62, heroRow:61, informationId:62, informationRow:62, projectionRow:61, fetters:[301,302,303,304,305], acceptedRows:[300,301,302] },
  { id:63, heroRow:62, informationId:63, informationRow:63, projectionRow:62, fetters:[306,307,308,309,310], acceptedRows:[305,306,307] },
  { id:64, heroRow:63, informationId:64, informationRow:64, projectionRow:63, fetters:[311,312,313,314,315], acceptedRows:[310,311,312] },
  { id:65, heroRow:64, informationId:65, informationRow:65, projectionRow:64, fetters:[316,317,318,319,320], acceptedRows:[315,316,317] },
  { id:66, heroRow:65, informationId:66, informationRow:66, projectionRow:65, fetters:[321,322,323,324,325], acceptedRows:[320,321,322] },
  { id:67, heroRow:66, informationId:67, informationRow:67, projectionRow:66, fetters:[326,327,328,329,330], acceptedRows:[325,326,327] },
  { id:69, heroRow:67, informationId:69, informationRow:69, projectionRow:67, fetters:[336,337,338,339,340], acceptedRows:[335,336,337] },
  { id:70, heroRow:68, informationId:70, informationRow:70, projectionRow:68, fetters:[341,342,343,344,345], acceptedRows:[340,341,342] },
  { id:71, heroRow:69, informationId:71, informationRow:71, projectionRow:69, fetters:[346,347,348,349,350], acceptedRows:[345,346,347] },
  { id:72, heroRow:70, informationId:72, informationRow:72, projectionRow:70, fetters:[351,352,353,354,355], acceptedRows:[350,351,352] },
  { id:73, heroRow:71, informationId:73, informationRow:73, projectionRow:71, fetters:[356,357,358,359,360], acceptedRows:[355,356,357] },
  { id:74, heroRow:72, informationId:74, informationRow:74, projectionRow:72, fetters:[361,362,363,364,365], acceptedRows:[360,361,362] },
  { id:75, heroRow:73, informationId:75, informationRow:75, projectionRow:73, fetters:[366,367,368,369,370], acceptedRows:[365,366,367] },
  { id:76, heroRow:74, informationId:76, informationRow:76, projectionRow:74, fetters:[371,372,373,374,375], acceptedRows:[370,371,372] },
  { id:77, heroRow:75, informationId:77, informationRow:77, projectionRow:75, fetters:[376,377,378,379,380], acceptedRows:[375,376,377] },
  { id:78, heroRow:76, informationId:78, informationRow:78, projectionRow:76, fetters:[381,382,383,384,385], acceptedRows:[380,381,382] },
  { id:79, heroRow:77, informationId:79, informationRow:79, projectionRow:77, fetters:[386,387,388,389,390], acceptedRows:[385,386,387] },
  { id:80, heroRow:78, informationId:80, informationRow:80, projectionRow:78, fetters:[391,392,393,394,395], acceptedRows:[390,391,392] },
  { id:81, heroRow:79, informationId:81, informationRow:81, projectionRow:79, fetters:[396,397,398,399,400], acceptedRows:[395,396,397] },
  { id:82, heroRow:80, informationId:82, informationRow:82, projectionRow:80, fetters:[401,402,403,404,405], acceptedRows:[400,401,402] },
  { id:83, heroRow:81, informationId:83, informationRow:83, projectionRow:81, fetters:[406,407,408,409,410], acceptedRows:[405,406,407] },
  { id:84, heroRow:82, informationId:84, informationRow:84, projectionRow:82, fetters:[411,412,413,414,415], acceptedRows:[410,411,412] },
  { id:85, heroRow:83, informationId:85, informationRow:85, projectionRow:83, fetters:[416,417,418,419,420], acceptedRows:[415,416,417] },
  { id:86, heroRow:84, informationId:86, informationRow:86, projectionRow:84, fetters:[421,422,423,424,425], acceptedRows:[420,421,422] },
  { id:87, heroRow:85, informationId:87, informationRow:87, projectionRow:85, fetters:[426,427,428,429,430], acceptedRows:[425,426,427] },
  { id:88, heroRow:86, informationId:88, informationRow:88, projectionRow:86, fetters:[431,432,433,434,435], acceptedRows:[430,431,432] },
  { id:89, heroRow:87, informationId:89, informationRow:89, projectionRow:87, fetters:[436,437,438,439,440], acceptedRows:[435,436,437] },
  { id:91, heroRow:88, informationId:91, informationRow:91, projectionRow:88, fetters:[446,447,448,449,450], acceptedRows:[445,446,447] },
  { id:92, heroRow:89, informationId:92, informationRow:92, projectionRow:89, fetters:[451,452,453,454,455], acceptedRows:[450,451,452] },
  { id:93, heroRow:90, informationId:93, informationRow:93, projectionRow:90, fetters:[456,457,458,459,460], acceptedRows:[455,456,457] },
  { id:94, heroRow:91, informationId:94, informationRow:94, projectionRow:91, fetters:[461,462,463,464,465], acceptedRows:[460,461,462] },
  { id:95, heroRow:92, informationId:95, informationRow:95, projectionRow:92, fetters:[466,467,468,469,470], acceptedRows:[465,466,467] },
  { id:96, heroRow:93, informationId:96, informationRow:96, projectionRow:93, fetters:[471,472,473,474,475], acceptedRows:[470,471,472] },
  { id:97, heroRow:94, informationId:97, informationRow:97, projectionRow:94, fetters:[476,477,478,479,480], acceptedRows:[475,476,477] },
  { id:98, heroRow:95, informationId:98, informationRow:98, projectionRow:95, fetters:[481,482,483,484,485], acceptedRows:[480,481,482] },
  { id:99, heroRow:96, informationId:99, informationRow:99, projectionRow:96, fetters:[486,487,488,489,490], acceptedRows:[485,486,487] },
  { id:100, heroRow:97, informationId:100, informationRow:100, projectionRow:97, fetters:[491,492,493,494,495], acceptedRows:[490,491,492] },
  { id:101, heroRow:98, informationId:101, informationRow:101, projectionRow:98, fetters:[496,497,498,499,500], acceptedRows:[495,496,497] },
  { id:102, heroRow:99, informationId:102, informationRow:102, projectionRow:99, fetters:[501,502,503,504,505], acceptedRows:[500,501,502] },
  { id:103, heroRow:100, informationId:103, informationRow:103, projectionRow:100, fetters:[506,507,508,509,510], acceptedRows:[505,506,507] },
  { id:104, heroRow:101, informationId:104, informationRow:104, projectionRow:101, fetters:[511,512,513,514,515], acceptedRows:[510,511,512] },
];
const fiftyBHeroes = [
  { id:105, heroRow:102, informationId:105, informationRow:105, projectionRow:102, fetters:[516,517,518,519,520], acceptedRows:[515,516,517] },
  { id:106, heroRow:103, informationId:106, informationRow:106, projectionRow:103, fetters:[521,522,523,524,525], acceptedRows:[520,521,522] },
  { id:108, heroRow:104, informationId:108, informationRow:108, projectionRow:104, fetters:[531,532,533,534,535], acceptedRows:[530,531,532] },
  { id:109, heroRow:105, informationId:109, informationRow:109, projectionRow:105, fetters:[536,537,538,539,540], acceptedRows:[535,536,537] },
  { id:110, heroRow:106, informationId:110, informationRow:111, projectionRow:106, fetters:[541,542,543,544,545], acceptedRows:[540,541,542] },
  { id:111, heroRow:107, informationId:111, informationRow:112, projectionRow:107, fetters:[546,547,548,549,550], acceptedRows:[545,546,547] },
  { id:112, heroRow:108, informationId:112, informationRow:113, projectionRow:108, fetters:[551,552,553,554,555], acceptedRows:[550,551,552] },
  { id:113, heroRow:109, informationId:113, informationRow:114, projectionRow:109, fetters:[556,557,558,559,560], acceptedRows:[555,556,557] },
  { id:114, heroRow:110, informationId:114, informationRow:115, projectionRow:110, fetters:[561,562,563,564,565], acceptedRows:[560,561,562] },
  { id:115, heroRow:111, informationId:115, informationRow:116, projectionRow:111, fetters:[566,567,568,569,570], acceptedRows:[565,566,567] },
  { id:116, heroRow:112, informationId:116, informationRow:117, projectionRow:112, fetters:[571,572,573,574,575], acceptedRows:[570,571,572] },
  { id:118, heroRow:113, informationId:118, informationRow:119, projectionRow:113, fetters:[581,582,583,584,585], acceptedRows:[580,581,582] },
  { id:119, heroRow:114, informationId:119, informationRow:120, projectionRow:114, fetters:[586,587,588,589,590], acceptedRows:[585,586,587] },
  { id:120, heroRow:115, informationId:120, informationRow:121, projectionRow:115, fetters:[591,592,593,594,595], acceptedRows:[590,591,592] },
  { id:121, heroRow:116, informationId:121, informationRow:122, projectionRow:116, fetters:[596,597,598,599,600], acceptedRows:[595,596,597] },
  { id:122, heroRow:117, informationId:122, informationRow:123, projectionRow:117, fetters:[601,602,603,604,605], acceptedRows:[600,601,602] },
  { id:123, heroRow:118, informationId:123, informationRow:124, projectionRow:118, fetters:[606,607,608,609,610], acceptedRows:[605,606,607] },
  { id:124, heroRow:119, informationId:124, informationRow:125, projectionRow:119, fetters:[611,612,613,614,615], acceptedRows:[610,611,612] },
  { id:125, heroRow:120, informationId:125, informationRow:126, projectionRow:120, fetters:[616,617,618,619,620], acceptedRows:[615,616,617] },
  { id:126, heroRow:121, informationId:126, informationRow:127, projectionRow:121, fetters:[621,622,623,624,625], acceptedRows:[620,621,622] },
  { id:127, heroRow:122, informationId:127, informationRow:128, projectionRow:122, fetters:[626,627,628,629,630], acceptedRows:[625,626,627] },
  { id:129, heroRow:123, informationId:129, informationRow:130, projectionRow:123, fetters:[636,637,638,639,640], acceptedRows:[635,636,637] },
  { id:130, heroRow:124, informationId:130, informationRow:131, projectionRow:124, fetters:[641,642,643,644,645], acceptedRows:[640,641,642] },
  { id:131, heroRow:125, informationId:131, informationRow:132, projectionRow:125, fetters:[646,647,648,649,650], acceptedRows:[645,646,647] },
  { id:132, heroRow:126, informationId:132, informationRow:133, projectionRow:126, fetters:[651,652,653,654,655], acceptedRows:[650,651,652] },
  { id:133, heroRow:127, informationId:133, informationRow:134, projectionRow:127, fetters:[656,657,658,659,660], acceptedRows:[655,656,657] },
  { id:134, heroRow:128, informationId:134, informationRow:135, projectionRow:128, fetters:[661,662,663,664,665], acceptedRows:[660,661,662] },
  { id:135, heroRow:129, informationId:135, informationRow:136, projectionRow:129, fetters:[666,667,668,669,670], acceptedRows:[665,666,667] },
  { id:136, heroRow:130, informationId:136, informationRow:137, projectionRow:130, fetters:[671,672,673,674,675], acceptedRows:[670,671,672] },
  { id:137, heroRow:131, informationId:137, informationRow:138, projectionRow:131, fetters:[676,677,678,679,680], acceptedRows:[675,676,677] },
  { id:138, heroRow:132, informationId:138, informationRow:139, projectionRow:132, fetters:[681,682,683,684,685], acceptedRows:[680,681,682] },
  { id:139, heroRow:133, informationId:139, informationRow:140, projectionRow:133, fetters:[686,687,688,689,690], acceptedRows:[685,686,687] },
  { id:140, heroRow:134, informationId:140, informationRow:141, projectionRow:134, fetters:[691,692,693,694,695], acceptedRows:[690,691,692] },
  { id:141, heroRow:135, informationId:141, informationRow:142, projectionRow:135, fetters:[696,697,698,699,700], acceptedRows:[695,696,697] },
  { id:142, heroRow:136, informationId:142, informationRow:143, projectionRow:136, fetters:[701,702,703,704,705], acceptedRows:[700,701,702] },
  { id:143, heroRow:137, informationId:143, informationRow:144, projectionRow:137, fetters:[706,707,708,709,710], acceptedRows:[705,706,707] },
  { id:144, heroRow:138, informationId:144, informationRow:145, projectionRow:138, fetters:[711,712,713,714,715], acceptedRows:[710,711,712] },
  { id:145, heroRow:139, informationId:145, informationRow:146, projectionRow:139, fetters:[716,717,718,719,720], acceptedRows:[715,716,717] },
  { id:146, heroRow:140, informationId:146, informationRow:147, projectionRow:140, fetters:[721,722,723,724,725], acceptedRows:[720,721,722] },
  { id:147, heroRow:141, informationId:147, informationRow:148, projectionRow:141, fetters:[726,727,728,729,730], acceptedRows:[725,726,727] },
  { id:148, heroRow:142, informationId:148, informationRow:149, projectionRow:142, fetters:[731,732,733,734,735], acceptedRows:[730,731,732] },
  { id:99161, heroRow:143, informationId:99161, informationRow:162, projectionRow:143, fetters:[796,797,798,799,800], acceptedRows:[795,796,797] },
  { id:99162, heroRow:144, informationId:99162, informationRow:163, projectionRow:144, fetters:[801,802,803,804,805], acceptedRows:[800,801,802] },
  { id:99163, heroRow:145, informationId:99163, informationRow:164, projectionRow:145, fetters:[806,807,808,809,810], acceptedRows:[805,806,807] },
  { id:99164, heroRow:146, informationId:99164, informationRow:165, projectionRow:146, fetters:[811,812,813,814,815], acceptedRows:[810,811,812] },
  { id:99165, heroRow:147, informationId:99165, informationRow:166, projectionRow:147, fetters:[816,817,818,819,820], acceptedRows:[815,816,817] },
  { id:99166, heroRow:148, informationId:99166, informationRow:167, projectionRow:148, fetters:[821,822,823,824,825], acceptedRows:[820,821,822] },
  { id:99167, heroRow:149, informationId:99167, informationRow:168, projectionRow:149, fetters:[826,827,828,829,830], acceptedRows:[825,826,827] },
  { id:99168, heroRow:150, informationId:99168, informationRow:169, projectionRow:150, fetters:[831,832,833,834,835], acceptedRows:[830,831,832] },
  { id:99169, heroRow:151, informationId:99169, informationRow:170, projectionRow:151, fetters:[836,837,838,839,840], acceptedRows:[835,836,837] },
];
const fiftyCHeroes = [
  { id:99170, heroRow:152, informationId:99170, informationRow:171, projectionRow:152, fetters:[841,842,843,844,845], acceptedRows:[840,841,842] },
  { id:99171, heroRow:153, informationId:99171, informationRow:172, projectionRow:153, fetters:[846,847,848,849,850], acceptedRows:[845,846,847] },
  { id:99172, heroRow:154, informationId:99172, informationRow:173, projectionRow:154, fetters:[851,852,853,854,855], acceptedRows:[850,851,852] },
  { id:99173, heroRow:155, informationId:99173, informationRow:174, projectionRow:155, fetters:[856,857,858,859,860], acceptedRows:[855,856,857] },
  { id:99174, heroRow:156, informationId:99174, informationRow:175, projectionRow:156, fetters:[861,862,863,864,865], acceptedRows:[860,861,862] },
  { id:99175, heroRow:157, informationId:99175, informationRow:176, projectionRow:157, fetters:[866,867,868,869,870], acceptedRows:[865,866,867] },
  { id:99176, heroRow:158, informationId:99176, informationRow:177, projectionRow:158, fetters:[871,872,873,874,875], acceptedRows:[870,871,872] },
  { id:99177, heroRow:159, informationId:99177, informationRow:178, projectionRow:159, fetters:[876,877,878,879,880], acceptedRows:[875,876,877] },
  { id:99178, heroRow:160, informationId:99178, informationRow:179, projectionRow:160, fetters:[881,882,883,884,885], acceptedRows:[880,881,882] },
  { id:99179, heroRow:161, informationId:99179, informationRow:180, projectionRow:161, fetters:[886,887,888,889,890], acceptedRows:[885,886,887] },
  { id:99180, heroRow:162, informationId:99180, informationRow:181, projectionRow:162, fetters:[891,892,893,894,895], acceptedRows:[890,891,892] },
  { id:99181, heroRow:163, informationId:99181, informationRow:182, projectionRow:163, fetters:[896,897,898,899,900], acceptedRows:[895,896,897] },
  { id:99182, heroRow:164, informationId:99182, informationRow:183, projectionRow:164, fetters:[901,902,903,904,905], acceptedRows:[900,901,902] },
  { id:99183, heroRow:165, informationId:99183, informationRow:184, projectionRow:165, fetters:[906,907,908,909,910], acceptedRows:[905,906,907] },
  { id:99184, heroRow:166, informationId:99184, informationRow:185, projectionRow:166, fetters:[911,912,913,914,915], acceptedRows:[910,911,912] },
  { id:99185, heroRow:167, informationId:99185, informationRow:186, projectionRow:167, fetters:[916,917,918,919,920], acceptedRows:[915,916,917] },
  { id:99186, heroRow:168, informationId:99186, informationRow:187, projectionRow:168, fetters:[921,922,923,924,925], acceptedRows:[920,921,922] },
  { id:99187, heroRow:169, informationId:99187, informationRow:188, projectionRow:169, fetters:[926,927,928,929,930], acceptedRows:[925,926,927] },
  { id:99188, heroRow:170, informationId:99188, informationRow:189, projectionRow:170, fetters:[931,932,933,934,935], acceptedRows:[930,931,932] },
  { id:99189, heroRow:171, informationId:99189, informationRow:190, projectionRow:171, fetters:[936,937,938,939,940], acceptedRows:[935,936,937] },
  { id:99190, heroRow:172, informationId:99190, informationRow:191, projectionRow:172, fetters:[941,942,943,944,945], acceptedRows:[940,941,942] },
  { id:99191, heroRow:173, informationId:99191, informationRow:192, projectionRow:173, fetters:[946,947,948,949,950], acceptedRows:[945,946,947] },
  { id:99192, heroRow:174, informationId:99192, informationRow:193, projectionRow:174, fetters:[951,952,953,954,955], acceptedRows:[950,951,952] },
  { id:99193, heroRow:175, informationId:99193, informationRow:194, projectionRow:175, fetters:[956,957,958,959,960], acceptedRows:[955,956,957] },
  { id:99194, heroRow:176, informationId:99194, informationRow:195, projectionRow:176, fetters:[961,962,963,964,965], acceptedRows:[960,961,962] },
  { id:99195, heroRow:177, informationId:99195, informationRow:196, projectionRow:177, fetters:[966,967,968,969,970], acceptedRows:[965,966,967] },
  { id:99196, heroRow:178, informationId:99196, informationRow:197, projectionRow:178, fetters:[971,972,973,974,975], acceptedRows:[970,971,972] },
  { id:99197, heroRow:179, informationId:99197, informationRow:198, projectionRow:179, fetters:[976,977,978,979,980], acceptedRows:[975,976,977] },
  { id:99198, heroRow:180, informationId:99198, informationRow:199, projectionRow:180, fetters:[981,982,983,984,985], acceptedRows:[980,981,982] },
  { id:99199, heroRow:181, informationId:99199, informationRow:200, projectionRow:181, fetters:[986,987,988,989,990], acceptedRows:[985,986,987] },
  { id:99200, heroRow:182, informationId:99200, informationRow:201, projectionRow:182, fetters:[991,992,993,994,995], acceptedRows:[990,991,992] },
  { id:99201, heroRow:183, informationId:99201, informationRow:202, projectionRow:183, fetters:[996,997,998,999,1000], acceptedRows:[995,996,997] },
  { id:99202, heroRow:184, informationId:99202, informationRow:203, projectionRow:184, fetters:[1001,1002,1003,1004,1005], acceptedRows:[1000,1001,1002] },
  { id:99203, heroRow:185, informationId:99203, informationRow:204, projectionRow:185, fetters:[1006,1007,1008,1009,1010], acceptedRows:[1005,1006,1007] },
  { id:99204, heroRow:186, informationId:99204, informationRow:205, projectionRow:186, fetters:[1011,1012,1013,1014,1015], acceptedRows:[1010,1011,1012] },
  { id:99205, heroRow:187, informationId:99205, informationRow:206, projectionRow:187, fetters:[1016,1017,1018,1019,1020], acceptedRows:[1015,1016,1017] },
  { id:99206, heroRow:188, informationId:99206, informationRow:207, projectionRow:188, fetters:[1021,1022,1023,1024,1025], acceptedRows:[1020,1021,1022] },
  { id:99207, heroRow:189, informationId:99207, informationRow:208, projectionRow:189, fetters:[1026,1027,1028,1029,1030], acceptedRows:[1025,1026,1027] },
  { id:99208, heroRow:190, informationId:99208, informationRow:209, projectionRow:190, fetters:[1031,1032,1033,1034,1035], acceptedRows:[1030,1031,1032] },
  { id:99209, heroRow:191, informationId:99209, informationRow:210, projectionRow:191, fetters:[1036,1037,1038,1039,1040], acceptedRows:[1035,1036,1037] },
  { id:99210, heroRow:192, informationId:99210, informationRow:211, projectionRow:192, fetters:[1041,1042,1043,1044,1045], acceptedRows:[1040,1041,1042] },
  { id:99211, heroRow:193, informationId:99211, informationRow:212, projectionRow:193, fetters:[1046,1047,1048,1049,1050], acceptedRows:[1045,1046,1047] },
  { id:99212, heroRow:194, informationId:99212, informationRow:213, projectionRow:194, fetters:[1051,1052,1053,1054,1055], acceptedRows:[1050,1051,1052] },
  { id:99213, heroRow:195, informationId:99213, informationRow:214, projectionRow:195, fetters:[1056,1057,1058,1059,1060], acceptedRows:[1055,1056,1057] },
  { id:99214, heroRow:196, informationId:99214, informationRow:215, projectionRow:196, fetters:[1061,1062,1063,1064,1065], acceptedRows:[1060,1061,1062] },
  { id:99215, heroRow:197, informationId:99215, informationRow:216, projectionRow:197, fetters:[1066,1067,1068,1069,1070], acceptedRows:[1065,1066,1067] },
  { id:99216, heroRow:198, informationId:99216, informationRow:217, projectionRow:198, fetters:[1071,1072,1073,1074,1075], acceptedRows:[1070,1071,1072] },
  { id:99217, heroRow:199, informationId:99217, informationRow:218, projectionRow:199, fetters:[1076,1077,1078,1079,1080], acceptedRows:[1075,1076,1077] },
  { id:99218, heroRow:200, informationId:99218, informationRow:219, projectionRow:200, fetters:[1081,1082,1083,1084,1085], acceptedRows:[1080,1081,1082] },
  { id:99219, heroRow:201, informationId:99219, informationRow:220, projectionRow:201, fetters:[1086,1087,1088,1089,1090], acceptedRows:[1085,1086,1087] },
];
const fiftyDHeroes = [
  { id:99220, heroRow:202, informationId:99220, informationRow:221, projectionRow:202, fetters:[1091,1092,1093,1094,1095], acceptedRows:[1090,1091,1092] },
  { id:99221, heroRow:203, informationId:99221, informationRow:222, projectionRow:203, fetters:[1096,1097,1098,1099,1100], acceptedRows:[1095,1096,1097] },
  { id:99222, heroRow:204, informationId:99222, informationRow:223, projectionRow:204, fetters:[1101,1102,1103,1104,1105], acceptedRows:[1100,1101,1102] },
  { id:99223, heroRow:205, informationId:99223, informationRow:224, projectionRow:205, fetters:[1106,1107,1108,1109,1110], acceptedRows:[1105,1106,1107] },
  { id:99224, heroRow:206, informationId:99224, informationRow:225, projectionRow:206, fetters:[1111,1112,1113,1114,1115], acceptedRows:[1110,1111,1112] },
  { id:99225, heroRow:207, informationId:99225, informationRow:226, projectionRow:207, fetters:[1116,1117,1118,1119,1120], acceptedRows:[1115,1116,1117] },
  { id:99226, heroRow:208, informationId:99226, informationRow:227, projectionRow:208, fetters:[1121,1122,1123,1124,1125], acceptedRows:[1120,1121,1122] },
  { id:99227, heroRow:209, informationId:99227, informationRow:228, projectionRow:209, fetters:[1126,1127,1128,1129,1130], acceptedRows:[1125,1126,1127] },
  { id:99228, heroRow:210, informationId:99228, informationRow:229, projectionRow:210, fetters:[1131,1132,1133,1134,1135], acceptedRows:[1130,1131,1132] },
  { id:99229, heroRow:211, informationId:99229, informationRow:231, projectionRow:211, fetters:[1136,1137,1138,1139,1140], acceptedRows:[1135,1136,1137] },
  { id:99230, heroRow:212, informationId:99230, informationRow:232, projectionRow:212, fetters:[1141,1142,1143,1144,1145], acceptedRows:[1140,1141,1142] },
  { id:99231, heroRow:213, informationId:99231, informationRow:233, projectionRow:213, fetters:[1146,1147,1148,1149,1150], acceptedRows:[1145,1146,1147] },
  { id:99232, heroRow:214, informationId:99232, informationRow:234, projectionRow:214, fetters:[1151,1152,1153,1154,1155], acceptedRows:[1150,1151,1152] },
  { id:99233, heroRow:215, informationId:99233, informationRow:235, projectionRow:215, fetters:[1156,1157,1158,1159,1160], acceptedRows:[1155,1156,1157] },
  { id:99234, heroRow:216, informationId:99234, informationRow:236, projectionRow:216, fetters:[1161,1162,1163,1164,1165], acceptedRows:[1160,1161,1162] },
  { id:99235, heroRow:217, informationId:99235, informationRow:237, projectionRow:217, fetters:[1166,1167,1168,1169,1170], acceptedRows:[1165,1166,1167] },
  { id:99236, heroRow:218, informationId:99236, informationRow:238, projectionRow:218, fetters:[1171,1172,1173,1174,1175], acceptedRows:[1170,1171,1172] },
  { id:99237, heroRow:219, informationId:99237, informationRow:239, projectionRow:219, fetters:[1176,1177,1178,1179,1180], acceptedRows:[1175,1176,1177] },
  { id:99238, heroRow:220, informationId:99238, informationRow:240, projectionRow:220, fetters:[1181,1182,1183,1184,1185], acceptedRows:[1180,1181,1182] },
  { id:99239, heroRow:221, informationId:99239, informationRow:241, projectionRow:221, fetters:[1186,1187,1188,1189,1190], acceptedRows:[1185,1186,1187] },
  { id:99240, heroRow:222, informationId:99240, informationRow:242, projectionRow:222, fetters:[1191,1192,1193,1194,1195], acceptedRows:[1190,1191,1192] },
  { id:99241, heroRow:223, informationId:99241, informationRow:243, projectionRow:223, fetters:[1196,1197,1198,1199,1200], acceptedRows:[1195,1196,1197] },
  { id:99242, heroRow:224, informationId:99242, informationRow:244, projectionRow:224, fetters:[1201,1202,1203,1204,1205], acceptedRows:[1200,1201,1202] },
  { id:99243, heroRow:225, informationId:99243, informationRow:245, projectionRow:225, fetters:[1206,1207,1208,1209,1210], acceptedRows:[1205,1206,1207] },
  { id:99244, heroRow:226, informationId:99244, informationRow:246, projectionRow:226, fetters:[1211,1212,1213,1214,1215], acceptedRows:[1210,1211,1212] },
  { id:99245, heroRow:227, informationId:99245, informationRow:247, projectionRow:227, fetters:[1216,1217,1218,1219,1220], acceptedRows:[1215,1216,1217] },
  { id:99246, heroRow:228, informationId:99246, informationRow:248, projectionRow:228, fetters:[1221,1222,1223,1224,1225], acceptedRows:[1220,1221,1222] },
  { id:99247, heroRow:229, informationId:99247, informationRow:249, projectionRow:229, fetters:[1226,1227,1228,1229,1230], acceptedRows:[1225,1226,1227] },
  { id:99248, heroRow:230, informationId:99248, informationRow:250, projectionRow:230, fetters:[1231,1232,1233,1234,1235], acceptedRows:[1230,1231,1232] },
  { id:99249, heroRow:231, informationId:99249, informationRow:252, projectionRow:231, fetters:[1236,1237,1238,1239,1240], acceptedRows:[1235,1236,1237] },
  { id:99250, heroRow:232, informationId:99250, informationRow:253, projectionRow:232, fetters:[1241,1242,1243,1244,1245], acceptedRows:[1240,1241,1242] },
  { id:99251, heroRow:233, informationId:99251, informationRow:254, projectionRow:233, fetters:[1246,1247,1248,1249,1250], acceptedRows:[1245,1246,1247] },
  { id:99252, heroRow:234, informationId:99252, informationRow:255, projectionRow:234, fetters:[1251,1252,1253,1254,1255], acceptedRows:[1250,1251,1252] },
  { id:99253, heroRow:235, informationId:99253, informationRow:256, projectionRow:235, fetters:[1256,1257,1258,1259,1260], acceptedRows:[1255,1256,1257] },
  { id:99254, heroRow:236, informationId:99254, informationRow:257, projectionRow:236, fetters:[1261,1262,1263,1264,1265], acceptedRows:[1260,1261,1262] },
  { id:99255, heroRow:237, informationId:99255, informationRow:258, projectionRow:237, fetters:[1266,1267,1268,1269,1270], acceptedRows:[1265,1266,1267] },
  { id:99256, heroRow:238, informationId:99256, informationRow:259, projectionRow:238, fetters:[1271,1272,1273,1274,1275], acceptedRows:[1270,1271,1272] },
  { id:99257, heroRow:239, informationId:99257, informationRow:260, projectionRow:239, fetters:[1276,1277,1278,1279,1280], acceptedRows:[1275,1276,1277] },
  { id:99258, heroRow:240, informationId:99258, informationRow:261, projectionRow:240, fetters:[1281,1282,1283,1284,1285], acceptedRows:[1280,1281,1282] },
  { id:99259, heroRow:241, informationId:99259, informationRow:262, projectionRow:241, fetters:[1286,1287,1288,1289,1290], acceptedRows:[1285,1286,1287] },
  { id:99260, heroRow:242, informationId:99260, informationRow:263, projectionRow:242, fetters:[1291,1292,1293,1294,1295], acceptedRows:[1290,1291,1292] },
  { id:99261, heroRow:243, informationId:99261, informationRow:264, projectionRow:243, fetters:[1296,1297,1298,1299,1300], acceptedRows:[1295,1296,1297] },
  { id:99262, heroRow:244, informationId:99262, informationRow:265, projectionRow:244, fetters:[1301,1302,1303,1304,1305], acceptedRows:[1300,1301,1302] },
  { id:99263, heroRow:245, informationId:99263, informationRow:266, projectionRow:245, fetters:[1306,1307,1308,1309,1310], acceptedRows:[1305,1306,1307] },
  { id:99264, heroRow:246, informationId:99264, informationRow:267, projectionRow:246, fetters:[1311,1312,1313,1314,1315], acceptedRows:[1310,1311,1312] },
  { id:99265, heroRow:247, informationId:99265, informationRow:268, projectionRow:247, fetters:[1316,1317,1318,1319,1320], acceptedRows:[1315,1316,1317] },
  { id:99266, heroRow:248, informationId:99266, informationRow:269, projectionRow:248, fetters:[1321,1322,1323,1324,1325], acceptedRows:[1320,1321,1322] },
  { id:99267, heroRow:249, informationId:99267, informationRow:270, projectionRow:249, fetters:[1326,1327,1328,1329,1330], acceptedRows:[1325,1326,1327] },
  { id:99268, heroRow:250, informationId:99268, informationRow:271, projectionRow:250, fetters:[1331,1332,1333,1334,1335], acceptedRows:[1330,1331,1332] },
  { id:99269, heroRow:251, informationId:99269, informationRow:272, projectionRow:251, fetters:[1336,1337,1338,1339,1340], acceptedRows:[1335,1336,1337] },
];
const tailHeroes = [
  { id:99270, heroRow:252, informationId:99270, informationRow:273, projectionRow:252, fetters:[1341,1342,1343,1344,1345], acceptedRows:[1340,1341,1342] },
  { id:99271, heroRow:253, informationId:99271, informationRow:274, projectionRow:253, fetters:[1346,1347,1348,1349,1350], acceptedRows:[1345,1346,1347] },
  { id:99272, heroRow:254, informationId:99272, informationRow:275, projectionRow:254, fetters:[1351,1352,1353,1354,1355], acceptedRows:[1350,1351,1352] },
  { id:99273, heroRow:255, informationId:99273, informationRow:276, projectionRow:255, fetters:[1356,1357,1358,1359,1360], acceptedRows:[1355,1356,1357] },
  { id:99274, heroRow:256, informationId:99274, informationRow:277, projectionRow:256, fetters:[1361,1362,1363,1364,1365], acceptedRows:[1360,1361,1362] },
  { id:99275, heroRow:257, informationId:99275, informationRow:278, projectionRow:257, fetters:[1366,1367,1368,1369,1370], acceptedRows:[1365,1366,1367] },
  { id:99276, heroRow:258, informationId:99276, informationRow:279, projectionRow:258, fetters:[1371,1372,1373,1374,1375], acceptedRows:[1370,1371,1372] },
  { id:99277, heroRow:259, informationId:99277, informationRow:280, projectionRow:259, fetters:[1376,1377,1378,1379,1380], acceptedRows:[1375,1376,1377] },
  { id:99278, heroRow:260, informationId:99278, informationRow:281, projectionRow:260, fetters:[1381,1382,1383,1384,1385], acceptedRows:[1380,1381,1382] },
  { id:99279, heroRow:261, informationId:99279, informationRow:282, projectionRow:261, fetters:[1386,1387,1388,1389,1390], acceptedRows:[1385,1386,1387] },
  { id:99280, heroRow:262, informationId:99280, informationRow:283, projectionRow:262, fetters:[1391,1392,1393,1394,1395], acceptedRows:[1390,1391,1392] },
  { id:99281, heroRow:263, informationId:99281, informationRow:284, projectionRow:263, fetters:[1396,1397,1398,1399,1400], acceptedRows:[1395,1396,1397] },
  { id:99282, heroRow:264, informationId:99282, informationRow:285, projectionRow:264, fetters:[1401,1402,1403,1404,1405], acceptedRows:[1400,1401,1402] },
  { id:99283, heroRow:265, informationId:99283, informationRow:286, projectionRow:265, fetters:[1406,1407,1408,1409,1410], acceptedRows:[1405,1406,1407] },
  { id:99284, heroRow:266, informationId:99284, informationRow:287, projectionRow:266, fetters:[1411,1412,1413,1414,1415], acceptedRows:[1410,1411,1412] },
  { id:99285, heroRow:267, informationId:99285, informationRow:288, projectionRow:267, fetters:[1416,1417,1418,1419,1420], acceptedRows:[1415,1416,1417] },
  { id:99286, heroRow:268, informationId:99286, informationRow:289, projectionRow:268, fetters:[1421,1422,1423,1424,1425], acceptedRows:[1420,1421,1422] },
  { id:99287, heroRow:269, informationId:99287, informationRow:290, projectionRow:269, fetters:[1426,1427,1428,1429,1430], acceptedRows:[1425,1426,1427] },
];
const firstThreeCounts = [14,18,18];
const fiveRecords = projectedHeroes.flatMap(hero => hero.acceptedRows.map((row, slot) =>
  [hero.id,hero.fetters[slot],slot,row,firstThreeCounts[slot]]));
const tenRecords = tenHeroes.flatMap(hero => hero.acceptedRows.map((row, slot) =>
  [hero.id,hero.fetters[slot],slot,row,firstThreeCounts[slot]]));
const thirtyRecords = thirtyHeroes.flatMap(hero => hero.acceptedRows.map((row, slot) =>
  [hero.id,hero.fetters[slot],slot,row,firstThreeCounts[slot]]));
const fiftyRecords = fiftyHeroes.flatMap(hero => hero.acceptedRows.map((row, slot) =>
  [hero.id,hero.fetters[slot],slot,row,firstThreeCounts[slot]]));
const fiftyBRecords = fiftyBHeroes.flatMap(hero => hero.acceptedRows.map((row, slot) =>
  [hero.id,hero.fetters[slot],slot,row,firstThreeCounts[slot]]));
const fiftyCRecords = fiftyCHeroes.flatMap(hero => hero.acceptedRows.map((row, slot) =>
  [hero.id,hero.fetters[slot],slot,row,firstThreeCounts[slot]]));
const fiftyDRecords = fiftyDHeroes.flatMap(hero => hero.acceptedRows.map((row, slot) =>
  [hero.id,hero.fetters[slot],slot,row,firstThreeCounts[slot]]));
const tailRecords = tailHeroes.flatMap(hero => hero.acceptedRows.map((row, slot) =>
  [hero.id,hero.fetters[slot],slot,row,firstThreeCounts[slot]]));
const orderedTupleDigest = '7c46378525c69f723afcb05445d6f558a45c19d7a04d0124159102a59ca791fd';

function check(actual, expected, diagnostic) {
  if (!isDeepStrictEqual(actual, expected)) throw new Error(diagnostic);
}
function sha(value) {
  return createHash('sha256').update(value).digest('hex');
}

function checkItems(owner, evidence, relations) {
  check(owner.reusedItemEndpoint, materialPath + '#/itemEndpoints/3', 'Hero 16 Fetter reused ItemInfo 3203 locator mismatch');
  check(relations.itemEndpoints[3], {
    itemType:6, itemId:3203, endpointNamespace:itemNamespace, sourceRecordLocator:'ConfigDataItemInfo#ID=3203',
    evidenceProvenance:'evidence/source/bonds/hero15-fetter-material-relations.v1.json#claims/itemEndpoints/3',
  }, 'Hero 16 Fetter reused ItemInfo 3203 attribution mismatch');
  check([owner.itemEndpoints.length,evidence.itemEndpoints.length], [5,5], 'Hero 16 Fetter new ItemInfo population mismatch');
  for (const [i, [id, physicalRow]] of newItems.entries()) {
    const endpoint = evidence.itemEndpoints[i];
    const identity = { itemType:6, itemId:id, endpointNamespace:itemNamespace };
    const { sourceRecordIndex, ...actualIdentity } = endpoint;
    check(actualIdentity, identity, 'Hero 16 Fetter ItemInfo identity mismatch for ID ' + id);
    check(sourceRecordIndex, physicalRow, 'Hero 16 Fetter ItemInfo provenance physical row mismatch for ID ' +
      id + ': expected ' + physicalRow + ', got ' + sourceRecordIndex);
    check(owner.itemEndpoints[i], { ...identity, sourceRecordLocator:itemFile + '#/' + physicalRow,
      provenance:evidencePath + '#/itemEndpoints/' + i }, 'Hero 16 Fetter ItemInfo owner attribution mismatch for ID ' + id);
  }
}

function checkLanceSource({id, slot, claim, label, locator}, {references, gold, details}) {
  const refs = references.filter(r => r.heroId === 16 && r.fetterId === id);
  check(refs.map(r => [r.referenceKind,r.heroInformationId,r.endpointNamespace,r.sourceField,r.provenance]),
    [['HERO_FETTER_ID_REFERENCE',16,'ConfigDataHeroFetterInfo.ID','ConfigDataHeroInformationInfo.HeroFetters_ID',
      goldPath + '#/information/fields/HeroFetters_ID/' + slot]], label + ' approved slot attribution mismatch');
  check([claim.heroFetterSlot,gold.information.fields.HeroFetters_ID[slot]], [slot,id], label + ' source slot mismatch');
  const raw = gold.endpoints[slot];
  check([raw.kind, raw.ID, raw.endpointNamespace, raw.recordLocator],
    ['FETTER',id,'ConfigDataHeroFetterInfo.ID',locator], label + ' gold source attribution mismatch');
  const matches = details.filter(r => r.heroId === 16 && r.endpointId === id);
  check(matches.map(r => [r.detailKind,r.endpointNamespace,r.sourceRecordLocator,r.provenance,r.fields]),
    [['FETTER_RAW_DETAIL','ConfigDataHeroFetterInfo.ID',locator,goldPath + '#/endpoints/' + slot,
      {LevelUpGold:raw.LevelUpGold}]], label + ' raw detail attribution mismatch');
}

function checkLeonLanaSources(evidence, excerpt) {
  const heroes = [
    { id:6, row:5, excerptRow:1, fetters:[21,22,23,24,25] },
    { id:8, row:7, excerptRow:2, fetters:[31,32,33,34,35] },
  ];
  check([evidence.heroInfo.length,evidence.heroInformation.length], [heroes.length,heroes.length],
    'Heroes 6/8 Fetter source population mismatch');
  for (const [i, {id,row,excerptRow,fetters}] of heroes.entries()) {
    const h = evidence.heroInfo[i];
    const info = evidence.heroInformation[i];
    const target = excerpt[excerptRow];
    const label = 'Hero ' + id + ' Fetter';
    check([h.ID,h.recordIndex,h.excerptLocator,target.ID,target.HeroInformation_ID],
      [id,row,excerptPath + '#/' + excerptRow,id,id], label + ' HeroInfo source attribution mismatch');
    check(h.HeroInformation_ID, id, label + ' HeroInformation_ID foreign key mismatch: expected ' +
      id + ', got ' + h.HeroInformation_ID);
    check([info.ID,info.recordIndex,info.HeroFetters_ID], [h.HeroInformation_ID,row,fetters],
      label + ' HeroInformation source attribution mismatch');
  }
}

function checkProjectedSources(evidence, registry, projection, manifest, heroes, label) {
  const frozen = evidence.sourceFiles['ConfigDataHeroInfo.json'];
  check([manifest.sourceRepository,manifest.sourceCommit,manifest.sourcePath,manifest.sourceBlobSha1,
    manifest.sourceSha256,manifest.sourcePopulationRowCount,manifest.projectionPath,manifest.locatorFormat],
    [evidence.repository,evidence.commit,sourceDirectory + 'ConfigDataHeroInfo.json',frozen.gitBlobSha1,
      frozen.sha256,frozen.records,projectionPath,projectionPath + '#ID={ID}'], label + ' projection source manifest mismatch');
  check([evidence.heroInfo.length,evidence.heroInformation.length], [heroes.length,heroes.length],
    label + ' source population mismatch');
  for (const [i, hero] of heroes.entries()) {
    const {id,heroRow,informationId,informationRow,projectionRow,fetters} = hero;
    const name = 'Hero ' + id + ' Fetter';
    const registered = registry.records.filter(r => r.heroId === id);
    check(registered.map(r => r.provenance), [projectionPath + '#ID=' + id], name + ' registry provenance locator mismatch');
    const projected = projection.records[projectionRow];
    check([projected?.ID,projected?.Useable], [id,true], name + ' playable identity projection mismatch');
    check(projection.records.filter(r => r.ID === id).length, 1, name + ' projection ID population mismatch');
    const h = evidence.heroInfo[i];
    check([h.ID,h.recordIndex], [id,heroRow], name + ' HeroInfo physical row mismatch');
    check(h.foreignKeySourceLocator, sourceDirectory + 'ConfigDataHeroInfo.json#/' + heroRow + '/HeroInformation_ID',
      name + ' HeroInformation_ID source locator mismatch');
    check(h.HeroInformation_ID, informationId, name + ' HeroInformation_ID foreign key mismatch: expected ' +
      informationId + ', got ' + h.HeroInformation_ID);
    const info = evidence.heroInformation[i];
    check([info.ID,info.recordIndex,info.sourceRecordLocator,info.HeroFetters_ID],
      [h.HeroInformation_ID,informationRow,sourceDirectory + 'ConfigDataHeroInformationInfo.json#/' + informationRow,fetters],
      name + ' HeroInformation source attribution mismatch');
  }
}

function checkReusedItems(evidence, relations, batchLabel) {
  const expectedItems = [[3200,391],[3201,392],[3202,393],[3203,394]];
  check(evidence.reusedItemEndpoints.length, expectedItems.length, batchLabel + ' reused ItemInfo population mismatch');
  for (const [i,[id,physicalRow]] of expectedItems.entries()) {
    const endpoint = evidence.reusedItemEndpoints[i];
    const label = batchLabel + ' reused ItemInfo ' + id;
    check(endpoint.ownerLocator, materialPath + '#/itemEndpoints/' + i, label + ' locator mismatch');
    check([endpoint.itemId,endpoint.itemType,endpoint.endpointNamespace,endpoint.sourceRecordIndex],
      [id,6,itemNamespace,physicalRow], label + ' source mismatch');
    check(relations.itemEndpoints[i], {
      itemType:6, itemId:id, endpointNamespace:itemNamespace, sourceRecordLocator:'ConfigDataItemInfo#ID=' + id,
      evidenceProvenance:'evidence/source/bonds/hero15-fetter-material-relations.v1.json#claims/itemEndpoints/' + i,
    }, label + ' attribution mismatch');
  }
}

function checkFetter45ReusedItems(evidence, owner, relations, batchLabel) {
  const references = evidence.reusedItemEndpoints;
  const expectedItems = [[3203,394], ...newItems];
  check(references.length, expectedItems.length, batchLabel + ' reused ItemInfo population mismatch');
  for (const [i, [id, physicalRow]] of expectedItems.entries()) {
    const reference = references[i];
    const label = batchLabel + ' reused ItemInfo ' + id;
    const relationItem = id === 3203;
    const index = relationItem ? 3 : i - 1;
    const path = relationItem ? materialPath : ownerPath;
    const kind = relationItem ? 'relation' : 'internal';
    check(reference.ownerLocator, path + '#/itemEndpoints/' + index, label + ' ' + kind + ' owner locator mismatch');
    check([reference.itemId,reference.itemType,reference.endpointNamespace,reference.sourceRecordIndex],
      [id,6,itemNamespace,physicalRow], label + ' source mismatch');

    const endpoint = (relationItem ? relations : owner).itemEndpoints[index];
    const sourceLocator = relationItem ? 'ConfigDataItemInfo#ID=' + id : itemFile + '#/' + physicalRow;
    check([endpoint.itemId,endpoint.itemType,endpoint.endpointNamespace,endpoint.sourceRecordLocator],
      [id,6,itemNamespace,sourceLocator], label + ' attribution mismatch');
    const provenance = relationItem
      ? 'evidence/source/bonds/hero15-fetter-material-relations.v1.json#claims/itemEndpoints/3'
      : evidencePath + '#/itemEndpoints/' + index;
    check([reference.evidenceProvenance, relationItem ? endpoint.evidenceProvenance : endpoint.provenance],
      [provenance,provenance], label + ' endpoint evidence provenance mismatch');
  }
}

function checkRelationReusedItems(references, relations, heroLabel) {
  const expectedItems = [[3203,394,3], [3206,397,4], [3212,403,5], [3218,409,6], [3224,415,7], [3230,421,8]];
  check(references.length, expectedItems.length, heroLabel + ' reused ItemInfo population mismatch');
  for (const [position, [id, physicalRow, index]] of expectedItems.entries()) {
    const reference = references[position];
    const label = heroLabel + ' reused ItemInfo ' + id;
    check(reference.ownerLocator, materialPath + '#/itemEndpoints/' + index, label + ' relation owner locator mismatch');
    check([reference.itemId, reference.itemType, reference.endpointNamespace, reference.sourceRecordIndex],
      [id, 6, itemNamespace, physicalRow], label + ' source mismatch');
    const endpoint = relations.itemEndpoints[index];
    check([endpoint.itemId, endpoint.itemType, endpoint.endpointNamespace, endpoint.sourceRecordLocator],
      [id, 6, itemNamespace, 'ConfigDataItemInfo#ID=' + id], label + ' attribution mismatch');
    const provenance = 'evidence/source/bonds/hero15-fetter-material-relations.v1.json#claims/itemEndpoints/' + index;
    check([reference.evidenceProvenance, endpoint.evidenceProvenance],
      [provenance, provenance], label + ' endpoint evidence provenance mismatch');
  }
}

function checkPilotItems(owner, evidence, relations, heroes, items = pilotItems, baseIndex = newItems.length, path = pilotPath) {
  check(evidence.itemEndpoints.length, items.length, 'Fetter pilot ItemInfo population mismatch');
  // checkItems has already authenticated the relation endpoint and its original provenance.
  const expected = [{ itemType:6, itemId:3203, endpointNamespace:itemNamespace, sourceRecordIndex:394,
    ownerLocator:owner.reusedItemEndpoint, evidenceProvenance:relations.itemEndpoints[3].evidenceProvenance }];
  for (const [i, [itemId, row]] of items.entries()) {
    const label = 'Fetter ItemInfo ' + itemId;
    const identity = { itemType:6, itemId, endpointNamespace:itemNamespace };
    const index = baseIndex + i;
    const provenance = path + '#/itemEndpoints/' + i;
    check(evidence.itemEndpoints[i], { ...identity, sourceRecordIndex:row }, label + ' frozen physical row mismatch');
    check(owner.itemEndpoints[index], { ...identity, sourceRecordLocator:itemFile + '#/' + row, provenance },
      label + ' owner attribution mismatch');
    expected.push({ ...evidence.itemEndpoints[i], ownerLocator:ownerPath + '#/itemEndpoints/' + index,
      evidenceProvenance:provenance });
  }
  checkItemReferenceGroups(evidence, heroes, expected);
}

function checkItemReferenceGroups(evidence, heroes, expected) {
  check(evidence.heroItemReferences.length, heroes.length, 'Fetter pilot reference group population mismatch');
  for (const [index, heroId] of heroes.entries()) {
    checkItemReferenceGroup(evidence.heroItemReferences[index], heroId, expected);
  }
}

function checkItemReferenceGroup(group, heroId, expected) {
  const label = 'Hero ' + heroId + ' Fetter';
  check(group.heroId, heroId, label + ' item reference group attribution mismatch');
  check(group.itemReferences.length, expected.length, label + ' item reference population mismatch');
  for (const [i, endpoint] of expected.entries()) {
    const itemLabel = label + ' ItemInfo ' + endpoint.itemId;
    const reference = group.itemReferences[i];
    check(reference.ownerLocator, endpoint.ownerLocator, itemLabel + (endpoint.ownerLocator.startsWith(materialPath + '#/') ? ' relation' : ' internal') + ' owner locator mismatch');
    check(reference, endpoint, itemLabel + ' reference attribution mismatch');
  }
}

function checkEvidenceHeader(evidence, selection, label) {
  check([evidence.schemaVersion,evidence.repository,evidence.commit,evidence.sourceDirectory],
    [1,'LuceatLuxVestra42/langrisser-future-guide','6475e63ee23d18adf733756c26a14fa9e3ed662c',sourceDirectory],
    label + ' material evidence header mismatch');
  check(evidence.sourceFiles, Object.fromEntries(sourceFiles.map(([name,records,gitBlobSha1,sha256]) =>
    [name,{records,gitBlobSha1,sha256}])), label + ' frozen source pin mismatch');
  check(evidence.records.length, selection.length, label + ' approved record population mismatch');
}

function checkBatch(ownerRecords, offset, batch) {
  const { evidence, path, selection, digest, label, checkSource } = batch;
  const digestRows = [];
  for (const [i, [heroId, id, slot, physicalRow, tuples]] of selection.entries()) {
    const rowLabel = heroId === 16 ? 'Hero 16 Fetter 16/' + id : 'Hero ' + heroId + ' Fetter ' + id;
    const locator = fetterFile + '#/' + physicalRow;
    const record = ownerRecords[offset + i];
    const claim = evidence.records[i];
    for (const row of [record,claim]) {
      check([row?.heroId,row?.endpointKind,row?.endpointId,row?.endpointNamespace,row?.sourceField],
        [heroId,'FETTER',id,'ConfigDataHeroFetterInfo.ID','LevelUpMaterials'], rowLabel + ' identity mismatch');
      check(row.sourceRecordLocator, locator, rowLabel + ' frozen physical row mismatch');
    }
    check(record.provenance, path + '#/records/' + i, rowLabel + ' evidence owner attribution mismatch');
    checkSource({heroId,id,slot,claim,label:rowLabel,locator});
    check([record.LevelUpMaterials.length,claim.materials.length], [tuples,tuples], rowLabel + ' ordered tuple population mismatch');
    for (const [j, source] of claim.materials.entries()) {
      check([source.sourceArrayIndex,source.sourceLocator], [j,locator + '/LevelUpMaterials/' + j], rowLabel + ' source order mismatch');
      const tuple = record.LevelUpMaterials[j];
      check(tuple, source.value, rowLabel + ' ordered material mismatch at ' + j);
      check(Object.keys(tuple).sort(), ['Count','ItemId','ItemType','Level'], rowLabel + ' raw tuple fields mismatch');
      digestRows.push([heroId,id,physicalRow,j,tuple.Level,tuple.ItemType,tuple.ItemId,tuple.Count]);
    }
  }
  check(sha(JSON.stringify(digestRows)), digest, label + ' ordered tuples differ from frozen source');
  return offset + selection.length;
}

function checkOrdinaryBatch(records, offset, evidence, path, selection, label, digest) {
  return checkBatch(records, offset, {
    evidence, path, selection, label, digest,
    checkSource:({heroId,id,slot,claim,label:rowLabel}) => {
      const info = evidence.heroInformation.find(r => r.ID === heroId);
      check([claim.heroFetterSlot,info.HeroFetters_ID[slot]], [slot,id], rowLabel + ' source slot mismatch');
    },
  });
}

// Each row is pinned independently of ID arithmetic. The first three slots already
// have authenticated HeroInfo/FK, HeroInformation and Fetter rows in prior batches.
const sharedHeroes = [
  // Hero, registry row, peer ID and physical row, prior path and first claim, slots 3 and 4 physical rows
  [1,     0, 1012,   1, tenPath,      0,    3,    4],
  [28,   26,   50,  50, thirtyPath,  21,  133,  134],
  [37,   35, 2004,  37, thirtyPath,  48,  178,  179],
  [84,   79, 2084, 110, fiftyPath,   90,  413,  414],
  [89,   84,   90,  90, fiftyPath,  105,  438,  439],
  [99228,207, 812, 230, fiftyDPath,  24, 1133, 1134],
  [99248,227,2005, 251, fiftyDPath,  84, 1233, 1234],
];

function checkSharedSources(shared, registry, projection, manifest, records, priorClaims, expectedItems) {
  const label = 'Heroes 1/28/37/84/89/99228/99248 Fetter';
  const approved = [...tenHeroes, ...thirtyHeroes, ...fiftyHeroes, ...fiftyDHeroes]
    .filter(hero => sharedHeroes.some(([id]) => id === hero.id));
  check(approved.map(hero => hero.id), sharedHeroes.map(([id]) => id), label + ' approved order mismatch');
  const selection = sharedHeroes.flatMap(([id,,,,,,row3,row4], i) =>
    [[id,approved[i].fetters[3],3,row3,18], [id,approved[i].fetters[4],4,row4,18]]);
  checkEvidenceHeader(shared, selection, label);
  checkProjectedSources(shared, registry, projection, manifest, approved, label);
  check(shared.itemEndpoints, [], label + ' new ItemInfo definitions mismatch');
  check(shared.sharedSources.length, approved.length, label + ' shared source population mismatch');
  check(shared.heroItemReferences.length, approved.length, label + ' reference population mismatch');
  for (const [i, [id,registryRow,peerId,peerRow,path,first]] of sharedHeroes.entries()) {
    const hero = approved[i];
    const name = 'Hero ' + id + ' Fetter';
    const source = shared.sharedSources[i];
    check([registry.records[registryRow]?.heroId,source.heroId], [id,id], name + ' shared source order mismatch');
    const peer = source.peer;
    check(peer.sourceRecordLocator, sourceDirectory + 'ConfigDataHeroInformationInfo.json#/' + peer.recordIndex,
      name + ' shared peer source authority mismatch');
    check([peer.ID,peer.recordIndex], [peerId,peerRow], name + ' shared peer attribution mismatch');
    check(peer.HeroFetters_ID, hero.fetters, name + ' shared peer slot attribution mismatch');

    const prior = priorClaims.get(path);
    const previous = records.filter(row => row.heroId === id);
    const provenances = hero.acceptedRows.map((_, slot) => path + '#/records/' + (first + slot));
    check(source.priorProvenance, provenances, name + ' prior ordinary provenance mismatch');
    check(previous.map(row => row.provenance), provenances, name + ' prior ordinary owner mismatch');
    for (const [slot,row] of hero.acceptedRows.entries()) {
      const claim = prior.records[first + slot];
      check([claim.heroId,claim.heroFetterSlot,claim.endpointId,claim.sourceRecordLocator],
        [id,slot,hero.fetters[slot],fetterFile + '#/' + row], name + ' prior ordinary source mismatch');
    }
    checkItemReferenceGroup(shared.heroItemReferences[i], id, expectedItems.get(id));
  }
  return { selection, label };
}

function checkOrdinaryCoverage(registry, records, relations) {
  // Relation rows describe individual tuples. Count each endpoint there once.
  const byHero = new Map(registry.records.map(row => [row.heroId, new Set()]));
  check(byHero.size, registry.records.length, 'Duplicate registered Fetter Hero');
  const relationIds = new Set();
  for (const row of relations.materials) {
    if (row.endpointKind !== 'FETTER') continue;
    const key = row.heroId + '/' + row.endpointId;
    if (relationIds.has(key)) continue;
    relationIds.add(key);
    byHero.get(row.heroId).add(row.endpointId);
  }
  for (const row of records) {
    const endpoints = byHero.get(row.heroId);
    check(endpoints?.has(row.endpointId), false, 'Hero ' + row.heroId + ' Fetter duplicate or unregistered owner');
    endpoints.add(row.endpointId);
  }
  for (const [id,endpoints] of byHero) check(endpoints.size, 5, 'Hero ' + id + ' Fetter ordinary coverage mismatch');
}

function validate() {
  const inputs = new Map();
  function read(path) {
    const bytes = readFileSync(new URL('../' + path, import.meta.url));
    inputs.set(path, bytes);
    return JSON.parse(bytes);
  }
  const fullOwner = read(ownerPath);
  const pilot = read(pilotPath);
  const batch45 = read(batch45Path);
  const profile33 = read(profile33Path);
  const profile8 = read(profile8Path);
  const profile11 = read(profile11Path);
  const final20 = read(final20Path);
  check(fullOwner.itemEndpoints.length, newItems.length + pilotItems.length + profile33Items.length + profile8Items.length + profile11Items.length, 'Fetter internal ItemInfo population mismatch');
  // Historical snapshots include only the original internal definitions.
  const owner = { ...fullOwner, itemEndpoints:fullOwner.itemEndpoints.slice(0, newItems.length) };
  const evidence = read(evidencePath);
  const leonLana = read(leonLanaPath);
  const five = read(fivePath);
  const ten = read(tenPath);
  const thirty = read(thirtyPath);
  const fifty = read(fiftyPath);
  const fiftyB = read(fiftyBPath);
  const fiftyC = read(fiftyCPath);
  const fiftyD = read(fiftyDPath);
  const tail = read(tailPath);
  const hero9 = read(hero9Path);
  const fiveFetter45 = read(fiveFetter45Path);
  const same10 = read(same10Path);
  const same17 = read(same17Path);
  const hero4 = read(hero4Path);
  const relationFive = read(relationFivePath);
  const relation21 = read(relation21Path);
  const registry = read(registryPath), projection = read(projectionPath), manifest = read(manifestPath);
  const excerpt = read(excerptPath);
  const gold = read(goldPath);
  const references = read(refsPath).records;
  const details = read(detailPath).records;
  const relations = read(materialPath);
  check([owner.schemaVersion,owner.scope], [1,ownerScope], 'Hero Fetter material owner header mismatch');
  checkEvidenceHeader(evidence, lanceRecords, 'Hero 16 Fetter');
  check([gold.hero.locator, gold.hero.fields.ID, gold.hero.fields.HeroInformation_ID,
    gold.information.locator, gold.information.fields.ID, gold.information.fields.HeroFetters_ID],
    ['#/15',16,16,'#/15',16,[71,72,73,74,75]], 'Hero 16 Fetter HeroInformation attribution mismatch');
  checkItems(owner, evidence, relations);
  const afterLance = checkBatch(owner.records, 0, {
    evidence, path:evidencePath, selection:lanceRecords, label:'Hero 16 Fetter', digest:orderedTupleDigest,
    checkSource:row => checkLanceSource(row, {references,gold,details}),
  });
  checkEvidenceHeader(leonLana, leonLanaRecords, 'Heroes 6/8 Fetter');
  checkLeonLanaSources(leonLana, excerpt);
  checkReusedItems(leonLana, relations, 'Hero 6/8 Fetter');
  const afterLeonLana = checkOrdinaryBatch(owner.records, afterLance, leonLana, leonLanaPath, leonLanaRecords,
    'Heroes 6/8 Fetter', '4ae6a300f29932c67ac1282ec57b0e69e30c50843866b6860bd2e35a84fc9418');
  checkEvidenceHeader(five, fiveRecords, 'Heroes 3/4/5/7/9 Fetter');
  checkProjectedSources(five, registry, projection, manifest, projectedHeroes, 'Heroes 3/4/5/7/9 Fetter');
  checkReusedItems(five, relations, 'Heroes 3/4/5/7/9 Fetter');
  const afterFive = checkOrdinaryBatch(owner.records, afterLeonLana, five, fivePath, fiveRecords,
    'Heroes 3/4/5/7/9 Fetter', '24d7faf96fb12d98605cd0d2daba14d0cfef9625a2c8f62c37740386d7c217a8');
  checkEvidenceHeader(ten, tenRecords, 'Heroes 1/10/11/12/13/14/17/18/19/20 Fetter');
  checkProjectedSources(ten, registry, projection, manifest, tenHeroes, 'Heroes 1/10/11/12/13/14/17/18/19/20 Fetter');
  checkReusedItems(ten, relations, 'Heroes 1/10/11/12/13/14/17/18/19/20 Fetter');
  const afterTen = checkOrdinaryBatch(owner.records, afterFive, ten, tenPath, tenRecords,
    'Heroes 1/10/11/12/13/14/17/18/19/20 Fetter', '9aacdfd23a553a5e6692bbf3e14b6272b1d147cad8c337952619541454032bf9');
  const fiveOwner = { ...owner, scope:fiveScope, records:owner.records.slice(0,afterFive) };
  check(sha(JSON.stringify(fiveOwner, null, 2) + '\n'), 'e5d719eec384cf487fede6be5a74f541c9ddf45765f6f8049203753f19e05840',
    'Heroes 3/4/5/7/9 Fetter preserved owner byte pin mismatch');
  checkEvidenceHeader(thirty, thirtyRecords, 'Heroes 21–45/47–49/51–52 Fetter');
  checkProjectedSources(thirty, registry, projection, manifest, thirtyHeroes, 'Heroes 21–45/47–49/51–52 Fetter');
  checkReusedItems(thirty, relations, 'Heroes 21–45/47–49/51–52 Fetter');
  const afterThirty = checkOrdinaryBatch(owner.records, afterTen, thirty, thirtyPath, thirtyRecords,
    'Heroes 21–45/47–49/51–52 Fetter', 'b58b05530450668ed806980e96bc753f0911bb7fce11d91fcbb943100c554cf3');
  const tenOwner = { ...owner, scope:tenScope, records:owner.records.slice(0,afterTen) };
  check(sha(JSON.stringify(tenOwner, null, 2) + '\n'), '4d7b35a68646f196839ffee5f84867e9f5393f4238954f3b077d4710efeccf1b',
    'Ten heroes Fetter preserved owner byte pin mismatch');
  checkEvidenceHeader(fifty, fiftyRecords, 'Heroes 53–67/69–89/91–104 Fetter');
  checkProjectedSources(fifty, registry, projection, manifest, fiftyHeroes, 'Heroes 53–67/69–89/91–104 Fetter');
  checkReusedItems(fifty, relations, 'Heroes 53–67/69–89/91–104 Fetter');
  const afterFifty = checkOrdinaryBatch(owner.records, afterThirty, fifty, fiftyPath, fiftyRecords,
    'Heroes 53–67/69–89/91–104 Fetter', 'e063b8cdd49a912ac8ab5d5ad1d73fa08ea66838f5b79245fef3a27a55661507');
  const thirtyOwner = { ...owner, scope:thirtyScope, records:owner.records.slice(0,afterThirty) };
  check(sha(JSON.stringify(thirtyOwner, null, 2) + '\n'), '22ec83f9ba14b45349d6859ed55e06124b41463174c330b4b33bfd8b37e7e226',
    'Thirty heroes Fetter preserved owner byte pin mismatch');
  checkEvidenceHeader(fiftyB, fiftyBRecords, 'Heroes 105–106/108–116/118–127/129–148/99161–99169 Fetter');
  checkProjectedSources(fiftyB, registry, projection, manifest, fiftyBHeroes, 'Heroes 105–106/108–116/118–127/129–148/99161–99169 Fetter');
  checkReusedItems(fiftyB, relations, 'Heroes 105–106/108–116/118–127/129–148/99161–99169 Fetter');
  const afterFiftyB = checkOrdinaryBatch(owner.records, afterFifty, fiftyB, fiftyBPath, fiftyBRecords,
    'Heroes 105–106/108–116/118–127/129–148/99161–99169 Fetter', '4a044059bf76fb3747083f5e5c737ef2c2ac214a6974f7e2eb0e256f59ac576a');
  const fiftyOwner = { ...owner, scope:fiftyScope, records:owner.records.slice(0,afterFifty) };
  check(sha(JSON.stringify(fiftyOwner, null, 2) + '\n'), 'fceaa686b36e1190b43b10edbec80fe952c9a6ec7b2e5bdc27d0f762ed02f0b6',
    'Fifty heroes Fetter preserved owner byte pin mismatch');
  checkEvidenceHeader(fiftyC, fiftyCRecords, 'Heroes 99170–99219 Fetter');
  checkProjectedSources(fiftyC, registry, projection, manifest, fiftyCHeroes, 'Heroes 99170–99219 Fetter');
  checkReusedItems(fiftyC, relations, 'Heroes 99170–99219 Fetter');
  const afterFiftyC = checkOrdinaryBatch(owner.records, afterFiftyB, fiftyC, fiftyCPath, fiftyCRecords,
    'Heroes 99170–99219 Fetter', '4b8810c594d3940d8caa5bebb197a495d0136460ec1d34765d74d970d5324b49');
  const fiftyBOwner = { ...owner, scope:fiftyBScope, records:owner.records.slice(0,afterFiftyB) };
  check(sha(JSON.stringify(fiftyBOwner, null, 2) + '\n'), 'ff00f599f8df4a3738697609847f39700e053d666181ba11925bf73a9ca2b530',
    'Fifty B heroes Fetter preserved owner byte pin mismatch');
  checkEvidenceHeader(fiftyD, fiftyDRecords, 'Heroes 99220–99269 Fetter');
  checkProjectedSources(fiftyD, registry, projection, manifest, fiftyDHeroes, 'Heroes 99220–99269 Fetter');
  checkReusedItems(fiftyD, relations, 'Heroes 99220–99269 Fetter');
  const afterFiftyD = checkOrdinaryBatch(owner.records, afterFiftyC, fiftyD, fiftyDPath, fiftyDRecords,
    'Heroes 99220–99269 Fetter', '183da9a8fb2446d233e8dd006b6681b4401736f2b33506df4d9bfaaae691bbf5');
  const fiftyCOwner = { ...owner, scope:fiftyCScope, records:owner.records.slice(0,afterFiftyC) };
  check(sha(JSON.stringify(fiftyCOwner, null, 2) + '\n'), '3a6538f144f955cd96a46a1fde89eadfc7c034d132a4a5915299f5273d148faf',
    'Fifty C heroes Fetter preserved owner byte pin mismatch');
  checkEvidenceHeader(tail, tailRecords, 'Heroes 99270–99287 Fetter');
  checkProjectedSources(tail, registry, projection, manifest, tailHeroes, 'Heroes 99270–99287 Fetter');
  checkReusedItems(tail, relations, 'Heroes 99270–99287 Fetter');
  const afterTail = checkOrdinaryBatch(owner.records, afterFiftyD, tail, tailPath, tailRecords,
    'Heroes 99270–99287 Fetter', '8d69bc89fbdd7303cc240298c5a9f24cdb5d74fa71c226e410e11a70b8a2022a');
  const fiftyDOwner = { ...owner, scope:fiftyDScope, records:owner.records.slice(0,afterFiftyD) };
  check(sha(JSON.stringify(fiftyDOwner, null, 2) + '\n'), 'c46c32aa5dbefc9a2fe30fb498c4f0f9a1b660795fb991839c2e468e76363d59',
    'Fifty D heroes Fetter preserved owner byte pin mismatch');
  const tailOwner = { ...owner, scope:tailScope, records:owner.records.slice(0,afterTail) };
  check(sha(JSON.stringify(tailOwner, null, 2) + '\n'), '1276bdbcccc82e4c3b5021b8dc2c271a261a25061c843f0c257bbe637b4229c1',
    'Tail heroes Fetter preserved owner byte pin mismatch');
  checkEvidenceHeader(hero9, hero9Records, 'Hero 9 Fetter');
  checkProjectedSources(hero9, registry, projection, manifest, projectedHeroes.filter(hero => hero.id === 9), 'Hero 9 Fetter');
  checkFetter45ReusedItems(hero9, owner, relations, 'Hero 9 Fetter');
  const afterHero9 = checkOrdinaryBatch(owner.records, afterTail, hero9, hero9Path, hero9Records,
    'Hero 9 Fetter', '7375182a14e4f294886e6eadaaf0a9f6c1eb4b47cbd1fac941f3a6ef0850c4ef');
  const hero9Owner = { ...owner, scope:hero9Scope, records:owner.records.slice(0,afterHero9) };
  check(sha(JSON.stringify(hero9Owner, null, 2) + '\n'), '44bad2a7434984a1f96b203dd78ced35902d7870a7e2293a6979fa0099659955',
    'Hero 9 Fetter preserved owner byte pin mismatch');
  const fiveFetter45Label = 'Heroes 19/25/26/39/41 Fetter';
  const fiveFetter45Heroes = [...tenHeroes, ...thirtyHeroes].filter(hero => [19,25,26,39,41].includes(hero.id));
  checkEvidenceHeader(fiveFetter45, fiveFetter45Records, fiveFetter45Label);
  checkProjectedSources(fiveFetter45, registry, projection, manifest, fiveFetter45Heroes, fiveFetter45Label);
  checkFetter45ReusedItems(fiveFetter45, owner, relations, fiveFetter45Label);
  const afterFiveFetter45 = checkOrdinaryBatch(owner.records, afterHero9, fiveFetter45, fiveFetter45Path, fiveFetter45Records,
    fiveFetter45Label, '826fe6bd4ec3d391c2b600c0442cd2c2235a1e9c72e7ffa315ab750e1ed59a26');
  const fiveFetter45Owner = { ...owner, scope:fiveFetter45Scope, records:owner.records.slice(0,afterFiveFetter45) };
  check(sha(JSON.stringify(fiveFetter45Owner, null, 2) + '\n'), '806c779732f911963670bc4871619b11ebf65ef88c2d93d875b95512ad5b6922', 'Five Fetter 4–5 preserved owner byte pin mismatch');
  const same10Label = 'Heroes 45/52/66/76/87/97/98/103/110/112 Fetter';
  const same10Heroes = [...thirtyHeroes, ...fiftyHeroes, ...fiftyBHeroes].filter(hero => [45,52,66,76,87,97,98,103,110,112].includes(hero.id));
  checkEvidenceHeader(same10, same10Records, same10Label);
  checkProjectedSources(same10, registry, projection, manifest, same10Heroes, same10Label);
  checkFetter45ReusedItems(same10, owner, relations, same10Label);
  const afterSame10 = checkOrdinaryBatch(owner.records, afterFiveFetter45, same10, same10Path, same10Records, same10Label, '6c492c31da6d6cac905ae0cb99e2e297914c3d79dd8c36e66dc131c72377ed47');
  const same10Owner = { ...owner, scope:same10Scope, records:owner.records.slice(0,afterSame10) };
  check(sha(JSON.stringify(same10Owner, null, 2) + '\n'), '96e232814a1a9ad7a1fd4ed90145458467cef06986ea18bb6cfa2e25ea6dab67', 'Same 10 Fetter preserved owner byte pin mismatch');
  const same17Label = 'Heroes 127/131/99202/99203/99212/99213/99216/99227/99241/99242/99246/99254/99255/99275/99277/99278/99287 Fetter';
  const same17Heroes = [...fiftyBHeroes, ...fiftyCHeroes, ...fiftyDHeroes, ...tailHeroes].filter(hero => [127,131,99202,99203,99212,99213,99216,99227,99241,99242,99246,99254,99255,99275,99277,99278,99287].includes(hero.id));
  checkEvidenceHeader(same17, same17Records, same17Label);
  checkProjectedSources(same17, registry, projection, manifest, same17Heroes, same17Label);
  checkFetter45ReusedItems(same17, owner, relations, same17Label);
  const afterSame17 = checkOrdinaryBatch(owner.records, afterSame10, same17, same17Path, same17Records, same17Label, '887aab7e5c1874c98facf6b3bd5150cce54aec0cfcc12000c55940015be69862');
  const same17Owner = { ...owner, scope:same17Scope, records:owner.records.slice(0, afterSame17) };
  check(sha(JSON.stringify(same17Owner, null, 2) + '\n'), 'fa858c4d91c77294acc1f86f67e0ad27abd52a9a5c998082d8251ce58f8fcb9c',
    'Same 17 Fetter preserved owner byte pin mismatch');
  checkEvidenceHeader(hero4, hero4Records, 'Hero 4 Fetter');
  checkProjectedSources(hero4, registry, projection, manifest, projectedHeroes.filter(hero => hero.id === 4), 'Hero 4 Fetter');
  checkRelationReusedItems(hero4.reusedItemEndpoints, relations, 'Hero 4 Fetter');
  const afterHero4 = checkOrdinaryBatch(owner.records, afterSame17, hero4, hero4Path, hero4Records,
    'Hero 4 Fetter', '96a2d76975f0f7489fa24985892d3f297d2fae083065e99d0ccc161efd3fb5e3');
  const hero4Owner = { ...owner, scope:hero4Scope, records:owner.records.slice(0, afterHero4) };
  check(sha(JSON.stringify(hero4Owner, null, 2) + '\n'), '483622326158f36068c2ec00ceaf3e720f2fffbb43ce369d1458f08820efde45',
    'Hero 4 Fetter preserved owner byte pin mismatch');
  const relationFiveLabel = 'Heroes 5/29/31/43/51 Fetter';
  const relationFiveHeroes = [...projectedHeroes, ...thirtyHeroes].filter(hero => [5,29,31,43,51].includes(hero.id));
  checkEvidenceHeader(relationFive, relationFiveRecords, relationFiveLabel);
  checkProjectedSources(relationFive, registry, projection, manifest, relationFiveHeroes, relationFiveLabel);
  const groups = relationFive.heroItemReferences;
  check(groups.length, relationFiveHeroes.length, relationFiveLabel + ' endpoint reference group population mismatch');
  for (const [index, hero] of relationFiveHeroes.entries()) {
    const group = groups[index];
    const label = 'Hero ' + hero.id + ' Fetter';
    check(group.heroId, hero.id, label + ' relation endpoint reference group attribution mismatch');
    checkRelationReusedItems(group.reusedItemEndpoints, relations, label);
  }
  const afterRelationFive = checkOrdinaryBatch(owner.records, afterHero4, relationFive, relationFivePath, relationFiveRecords,
    relationFiveLabel, 'a95a7a8745e2cdfcf83861e88a6b02859abc76952aeea25770048974a609b576');
  const relationFiveOwner = { ...owner, scope:relationFiveScope, records:owner.records.slice(0, afterRelationFive) };
  check(sha(JSON.stringify(relationFiveOwner, null, 2) + '\n'), '2725c13730d76416d574c6cf876672a4c65cc61179414ab43238008566fe57ed',
    'Relation five Fetter preserved owner byte pin mismatch');
  check(relationFiveOwner.records.reduce((n, r) => n + r.LevelUpMaterials.length, 0), 14690,
    'Relation five Fetter preserved tuple population mismatch');
  const relation21Label = 'Heroes 54/57/74/81/92/96/104/109/111/114/120/132/99207/99229/99232/99237/99238/99239/99258/99279/99283 Fetter';
  const relation21Ids = [54,57,74,81,92,96,104,109,111,114,120,132,99207,99229,99232,99237,99238,99239,99258,99279,99283];
  const relation21Heroes = [...fiftyHeroes, ...fiftyBHeroes, ...fiftyCHeroes, ...fiftyDHeroes, ...tailHeroes]
    .filter(hero => relation21Ids.includes(hero.id));
  check(relation21Heroes.map(hero => hero.id), relation21Ids, relation21Label + ' approved order mismatch');
  checkEvidenceHeader(relation21, relation21Records, relation21Label);
  checkProjectedSources(relation21, registry, projection, manifest, relation21Heroes, relation21Label);
  check(relation21.heroItemReferences.length, relation21Ids.length, relation21Label + ' endpoint reference group population mismatch');
  for (const [index, id] of relation21Ids.entries()) {
    const group = relation21.heroItemReferences[index];
    const label = 'Hero ' + id + ' Fetter';
    check(group.heroId, id, label + ' relation endpoint reference group attribution mismatch');
    checkRelationReusedItems(group.reusedItemEndpoints, relations, label);
    check([...references, ...details, ...relations.materials].some(row => row.heroId === id), false,
      label + ' existing ownership overlap');
  }
  const afterRelation21 = checkOrdinaryBatch(owner.records, afterRelationFive, relation21, relation21Path, relation21Records,
    relation21Label, '6d2908c66162230d4b56982666720ca23c26f1fd70073b36a5f8808e8c0919b2');
  const pattern = relationFiveOwner.records.find(r => r.heroId === 5 && r.endpointId === 19).LevelUpMaterials;
  for (const record of owner.records.slice(afterRelationFive, afterRelation21)) {
    check(record.LevelUpMaterials, pattern, 'Hero ' + record.heroId + ' Fetter relation material pattern mismatch');
  }
  const relation21Owner = { ...owner, scope:relation21Scope, records:owner.records.slice(0, afterRelation21) };
  check(sha(JSON.stringify(relation21Owner, null, 2) + '\n'), 'f733f6dce4ffa7cd3516a57e140b02309c3c9d2dc6a5d33b5d99a081458823db',
    'Relation 21 Fetter preserved owner byte pin mismatch');
  const pilotLabel = 'Heroes 3/7/10/12/21 Fetter';
  const pilotIds = [3,7,10,12,21];
  const pilotHeroes = [...projectedHeroes, ...tenHeroes, ...thirtyHeroes].filter(hero => pilotIds.includes(hero.id));
  check(pilotHeroes.map(hero => hero.id), pilotIds, pilotLabel + ' approved order mismatch');
  checkEvidenceHeader(pilot, pilotRecords, pilotLabel);
  checkProjectedSources(pilot, registry, projection, manifest, pilotHeroes, pilotLabel);
  checkPilotItems({ ...fullOwner, itemEndpoints:fullOwner.itemEndpoints.slice(0, 10) }, pilot, relations, pilotIds);
  for (const id of pilotIds) {
    check([...references, ...details, ...relations.materials].some(row => row.heroId === id), false,
      'Hero ' + id + ' Fetter existing ownership overlap');
  }
  // Compare paired raw values first, then authenticate their order and contents against the frozen digest.
  const afterPilot = checkOrdinaryBatch(fullOwner.records, afterRelation21, pilot, pilotPath, pilotRecords,
    pilotLabel, '094c24afadcecfd653d4a1370c23ecaf22974fd4e96b5c8a9b3b0891cb5f391f');
  const pilotOwner = { ...fullOwner, itemEndpoints:fullOwner.itemEndpoints.slice(0, 10), scope:pilotScope, records:fullOwner.records.slice(0, afterPilot) };
  check(sha(JSON.stringify(pilotOwner, null, 2) + '\n'), 'e55e7eaf663c6eb095816310a0d283de53c3e3592875bfdfbbd6110c1871e22a', 'Pilot Fetter preserved owner byte pin mismatch');
  const batch45Ids = [34,40,48,58,60,62,64,69,75,77,82,86,91,118,124,126,130,133,139,140,99194,99195,99201,99208,99211,99217,99218,99221,99223,99224,99226,99235,99245,99250,99252,99253,99256,99263,99264,99266,99267,99268,99269,99270,99271];
  const batch45Label = 'Heroes 34/40/48/58/60/62/64/69/75/77/82/86/91/118/124/126/130/133/139/140/99194/99195/99201/99208/99211/99217/99218/99221/99223/99224/99226/99235/99245/99250/99252/99253/99256/99263/99264/99266/99267/99268/99269/99270/99271 Fetter';
  const batch45Heroes = [...projectedHeroes, ...tenHeroes, ...thirtyHeroes, ...fiftyHeroes, ...fiftyBHeroes, ...fiftyCHeroes, ...fiftyDHeroes, ...tailHeroes].filter(hero => batch45Ids.includes(hero.id));
  check(batch45Heroes.map(hero => hero.id), batch45Ids, batch45Label + ' approved order mismatch');
  checkEvidenceHeader(batch45, batch45Records, batch45Label);
  checkProjectedSources(batch45, registry, projection, manifest, batch45Heroes, batch45Label);
  check(batch45.itemEndpoints, [], batch45Label + ' new ItemInfo definitions mismatch');
  checkItemReferenceGroups(batch45, batch45Ids, pilot.heroItemReferences[0].itemReferences);
  for (const id of batch45Ids) check([...references, ...details, ...relations.materials].some(row => row.heroId === id), false, 'Hero ' + id + ' Fetter existing ownership overlap');
  const after45 = checkOrdinaryBatch(fullOwner.records, afterPilot, batch45, batch45Path, batch45Records, batch45Label, 'e2e43eba73127d103b8f88e059443ea444251977d37c674b84947e1ffd202496');
  const batch45Owner = { ...fullOwner, itemEndpoints:fullOwner.itemEndpoints.slice(0, 10), scope:batch45Scope, records:fullOwner.records.slice(0, after45) };
  check(sha(JSON.stringify(batch45Owner, null, 2) + '\n'), 'c4de58a1142837768dddce925e078d47fe4efe3c934f938a3be5a05fa9ace17c', 'Batch 45 Fetter preserved owner byte pin mismatch');
  const profile33Ids = [6,20,24,32,38,42,44,47,53,65,72,79,80,85,101,106,115,122,123,135,137,99198,99206,99215,99225,99259,99260,99262,99265,99273,99282,99284,99286], profile33Label = 'Heroes 6/20/24/32/38/42/44/47/53/65/72/79/80/85/101/106/115/122/123/135/137/99198/99206/99215/99225/99259/99260/99262/99265/99273/99282/99284/99286 Fetter';
  const profile33Heroes = [{ id:6, heroRow:5, informationId:6, informationRow:5, projectionRow:5, fetters:[21,22,23,24,25] }, ...projectedHeroes, ...tenHeroes, ...thirtyHeroes, ...fiftyHeroes, ...fiftyBHeroes, ...fiftyCHeroes, ...fiftyDHeroes, ...tailHeroes].filter(hero => profile33Ids.includes(hero.id));
  check(profile33Heroes.map(hero => hero.id), profile33Ids, profile33Label + ' approved order mismatch');
  checkEvidenceHeader(profile33, profile33Records, profile33Label);
  checkProjectedSources(profile33, registry, projection, manifest, profile33Heroes, profile33Label);
  checkPilotItems({ ...fullOwner, itemEndpoints:fullOwner.itemEndpoints.slice(0, 15) }, profile33, relations, profile33Ids, profile33Items, 10, profile33Path);
  for (const id of profile33Ids) check([...references, ...details, ...relations.materials].some(row => row.heroId === id), false, 'Hero ' + id + ' Fetter existing ownership overlap');
  const after33 = checkOrdinaryBatch(fullOwner.records, after45, profile33, profile33Path, profile33Records, profile33Label, 'c49236d69e8c00710518abb890765478ed503654b08cb8101b0abdf69152b7a3');
  const profile33Owner = { ...fullOwner, itemEndpoints:fullOwner.itemEndpoints.slice(0, 15), scope:profile33Scope, records:fullOwner.records.slice(0, after33) };
  check(sha(JSON.stringify(profile33Owner, null, 2) + '\n'), 'bc4b9249c2426ce88923e480d765159e434980df5b6cf302bf5d5d6e8ef87031', 'Profile 33 Fetter preserved owner byte pin mismatch');
  const profile8Ids = [8,13,17,18,22,30,35,56,59,61,63,71,83,93,94,99,100,102,108,113,116,119,125,129,134,99161,99163,99196,99197,99199,99205,99209,99210,99219,99220,99222,99231,99234,99240,99244,99257,99261,99274,99280,99285], profile8Label = 'Heroes 8/13/17/18/22/30/35/56/59/61/63/71/83/93/94/99/100/102/108/113/116/119/125/129/134/99161/99163/99196/99197/99199/99205/99209/99210/99219/99220/99222/99231/99234/99240/99244/99257/99261/99274/99280/99285 Fetter';
  const profile8Heroes = [{ id:8, heroRow:7, informationId:8, informationRow:7, projectionRow:7, fetters:[31,32,33,34,35] }, ...projectedHeroes, ...tenHeroes, ...thirtyHeroes, ...fiftyHeroes, ...fiftyBHeroes, ...fiftyCHeroes, ...fiftyDHeroes, ...tailHeroes].filter(hero => profile8Ids.includes(hero.id));
  check(profile8Heroes.map(hero => hero.id), profile8Ids, profile8Label + ' approved order mismatch');
  checkEvidenceHeader(profile8, profile8Records, profile8Label);
  checkProjectedSources(profile8, registry, projection, manifest, profile8Heroes, profile8Label);
  checkPilotItems({ ...fullOwner, itemEndpoints:fullOwner.itemEndpoints.slice(0, 20) }, profile8, relations, profile8Ids, profile8Items, 15, profile8Path);
  for (const id of profile8Ids) check([...references, ...details, ...relations.materials].some(row => row.heroId === id), false, 'Hero ' + id + ' Fetter existing ownership overlap');
  const after8 = checkOrdinaryBatch(fullOwner.records, after33, profile8, profile8Path, profile8Records, profile8Label, 'c82d7e84a5a1e59d1725094bc03e0281638f00189ee94cd2b5d998a09a353385');
  const profile8Owner = { ...fullOwner, itemEndpoints:fullOwner.itemEndpoints.slice(0, 20), scope:profile8Scope, records:fullOwner.records.slice(0, after8) };
  check(sha(JSON.stringify(profile8Owner, null, 2) + '\n'), '2b7ccc2cbe7bce28c3bbf4ba3a5d483792e770c8704ca5f7813b66322b1ef2ea', 'Profile 8 Fetter preserved owner byte pin mismatch');
  const profile11Ids = [11,14,23,27,33,36,49,55,67,70,73,78,88,95,105,121,136,138,141,142,143,144,145,146,147,148,99162,99164,99165,99166,99167,99168,99169,99170,99171,99172,99173,99174,99175,99176,99177,99178,99179,99180,99181,99182,99183,99184,99185,99186], profile11Label = 'Heroes 11/14/23/27/33/36/49/55/67/70/73/78/88/95/105/121/136/138/141/142/143/144/145/146/147/148/99162/99164/99165/99166/99167/99168/99169/99170/99171/99172/99173/99174/99175/99176/99177/99178/99179/99180/99181/99182/99183/99184/99185/99186 Fetter';
  const profile11Heroes = [...projectedHeroes, ...tenHeroes, ...thirtyHeroes, ...fiftyHeroes, ...fiftyBHeroes, ...fiftyCHeroes, ...fiftyDHeroes, ...tailHeroes].filter(hero => profile11Ids.includes(hero.id));
  check(profile11Heroes.map(hero => hero.id), profile11Ids, profile11Label + ' approved order mismatch');
  checkEvidenceHeader(profile11, profile11Records, profile11Label);
  checkProjectedSources(profile11, registry, projection, manifest, profile11Heroes, profile11Label);
  checkPilotItems(fullOwner, profile11, relations, profile11Ids, profile11Items, 20, profile11Path);
  for (const id of profile11Ids) check([...references, ...details, ...relations.materials].some(row => row.heroId === id), false, 'Hero ' + id + ' Fetter existing ownership overlap');
  const after11 = checkOrdinaryBatch(fullOwner.records, after8, profile11, profile11Path, profile11Records, profile11Label, '864b91b7b2360e6845865ed6b865a73cd0761c84fd5a3859478c3a1bc716d9b9');
  const profile11Owner = { ...fullOwner, scope:profile11Scope, records:fullOwner.records.slice(0, after11) };
  check(sha(JSON.stringify(profile11Owner, null, 2) + '\n'), '1d8235e3a8e1d9353d8b0ea16141b9567d9d8cd8b167af1bed470c86bd7a9511', 'Profile 11 Fetter preserved owner byte pin mismatch');
  const final20Ids = [99187,99188,99189,99190,99191,99192,99193,99200,99204,99214,99230,99233,99236,99243,99247,99249,99251,99272,99276,99281];
  const final20Label = 'Heroes 99187/99188/99189/99190/99191/99192/99193/99200/99204/99214/99230/99233/99236/99243/99247/99249/99251/99272/99276/99281 Fetter';
  const final20Heroes = [...fiftyCHeroes, ...fiftyDHeroes, ...tailHeroes].filter(hero => final20Ids.includes(hero.id));
  check(final20Heroes.map(hero => hero.id), final20Ids, final20Label + ' approved order mismatch');
  checkEvidenceHeader(final20, final20Records, final20Label);
  checkProjectedSources(final20, registry, projection, manifest, final20Heroes, final20Label);
  check(final20.itemEndpoints, [], final20Label + ' new ItemInfo definitions mismatch');
  checkItemReferenceGroups(final20, final20Ids, profile11.heroItemReferences[0].itemReferences);
  for (const id of final20Ids) check([...references, ...details, ...relations.materials].some(row => row.heroId === id), false, 'Hero ' + id + ' Fetter existing ownership overlap');
  const after20 = checkOrdinaryBatch(fullOwner.records, after11, final20, final20Path, final20Records, final20Label, 'd4ba092496d22f724cea1b98ee8c7f44af060d15c39220763e3ef40573dcce5c');
  const final20Owner = { ...fullOwner, scope:final20Scope, records:fullOwner.records.slice(0, after20) };
  check(sha(JSON.stringify(final20Owner, null, 2) + '\n'), 'daf52b9cf9f474134f80bc13d2a02e64084aa5684fa3655db37bfda757dcfa19', 'Final 20 Fetter preserved owner byte pin mismatch');

  // Authenticate peer identity, slot order and prior claims before the new evidence byte pin.
  const shared = read(sharedPath);
  const priorClaims = new Map([[tenPath,ten], [thirtyPath,thirty], [fiftyPath,fifty], [fiftyDPath,fiftyD]]);
  // Each group below has already been matched to its original definitions and provenance.
  const pilotRefs = pilot.heroItemReferences[0].itemReferences;
  const profile8Refs = profile8.heroItemReferences[0].itemReferences;
  const expectedItems = new Map([
    [1,pilotRefs], [28,profile11.heroItemReferences[0].itemReferences], [37,hero9.reusedItemEndpoints],
    [84,profile8Refs], [89,hero4.reusedItemEndpoints], [99228,pilotRefs], [99248,profile8Refs],
  ]);
  const { selection, label } = checkSharedSources(shared, registry, projection, manifest,
    final20Owner.records, priorClaims, expectedItems);
  for (const [id,fetter] of selection) {
    check([...references,...details,...relations.materials].some(row => row.heroId === id ||
      (row.endpointNamespace === 'ConfigDataHeroFetterInfo.ID' && (row.fetterId ?? row.endpointId) === fetter)),
      false, 'Hero ' + id + ' Fetter existing ownership overlap');
  }
  const end = checkOrdinaryBatch(fullOwner.records, after20, shared, sharedPath, selection, label,
    '5be0a0dd4331a456fceda70118512f9ccd2dbaf1508844bd7484983f491f64a8');
  checkOrdinaryCoverage(registry, fullOwner.records, relations);
  check(end, fullOwner.records.length, 'Hero Fetter approved owner record population mismatch');
  const oldOwner = { ...owner, scope:lanceScope, records:owner.records.slice(0,afterLance) };
  check(sha(JSON.stringify(oldOwner, null, 2) + '\n'), 'e9f6738ad271e48f547c04978b67387ea3f7fa7d7367e3b64a079cdc76d468bb',
    'Hero 16 Fetter preserved owner byte pin mismatch');
  const previousOwner = { ...owner, scope:leonLanaScope, records:owner.records.slice(0,afterLeonLana) };
  check(sha(JSON.stringify(previousOwner, null, 2) + '\n'), '15160a34cf8eae6187b84b23de5b6f7d5409e0d53043bf67604ed7895c26dd6b',
    'Heroes 6/8 Fetter preserved owner byte pin mismatch');
  for (const [path, pin] of pins) check(sha(inputs.get(path)), pin, 'Hero 16 Fetter byte pin mismatch for ' + path);
}

try {
  validate();
  console.log('Hero 16 Fetter 74/75 internal raw materials: PASS (2 Fetter endpoints; 36 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)');
  console.log('Heroes 6/8 Fetter 1–3 internal raw materials: PASS (6 Fetter endpoints; 100 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Heroes 3/4/5/7/9 Fetter 1–3 internal raw materials: PASS (15 Fetter endpoints; 250 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Heroes 1/10/11/12/13/14/17/18/19/20 Fetter 1–3 internal raw materials: PASS (30 Fetter endpoints; 500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Heroes 21–45/47–49/51–52 Fetter 1–3 internal raw materials: PASS (90 Fetter endpoints; 1500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Heroes 53–67/69–89/91–104 Fetter 1–3 internal raw materials: PASS (150 Fetter endpoints; 2500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Heroes 105–106/108–116/118–127/129–148/99161–99169 Fetter 1–3 internal raw materials: PASS (150 Fetter endpoints; 2500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Heroes 99170–99219 Fetter 1–3 internal raw materials: PASS (150 Fetter endpoints; 2500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Heroes 99220–99269 Fetter 1–3 internal raw materials: PASS (150 Fetter endpoints; 2500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Heroes 99270–99287 Fetter 1–3 internal raw materials: PASS (54 Fetter endpoints; 900 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)');
  console.log('Hero 9 Fetter 4–5 internal raw materials: PASS (2 Fetter endpoints; 36 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)');
  console.log('Heroes 19/25/26/39/41 Fetter 4–5 internal raw materials: PASS (10 Fetter endpoints; 180 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)');
  console.log('Heroes 45/52/66/76/87/97/98/103/110/112 Fetter 4–5 internal raw materials: PASS (20 Fetter endpoints; 360 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)');
  console.log('Heroes 127/131/99202/99203/99212/99213/99216/99227/99241/99242/99246/99254/99255/99275/99277/99278/99287 Fetter 4–5 internal raw materials: PASS (34 Fetter endpoints; 612 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)');
  console.log('Hero 4 Fetter 4–5 internal raw materials: PASS (2 Fetter endpoints; 36 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)');
  console.log('Heroes 5/29/31/43/51 Fetter 4–5 internal raw materials: PASS (10 Fetter endpoints; 180 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)');
  console.log('Heroes 54/57/74/81/92/96/104/109/111/114/120/132/99207/99229/99232/99237/99238/99239/99258/99279/99283 Fetter 4–5 internal raw materials: PASS (42 Fetter endpoints; 756 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)');
  console.log('Heroes 3/7/10/12/21 Fetter 4–5 internal raw materials: PASS (10 Fetter endpoints; 180 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)');
  console.log('Heroes 34/40/48/58/60/62/64/69/75/77/82/86/91/118/124/126/130/133/139/140/99194/99195/99201/99208/99211/99217/99218/99221/99223/99224/99226/99235/99245/99250/99252/99253/99256/99263/99264/99266/99267/99268/99269/99270/99271 Fetter 4–5 internal raw materials: PASS (90 Fetter endpoints; 1620 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)');
  console.log('Heroes 6/20/24/32/38/42/44/47/53/65/72/79/80/85/101/106/115/122/123/135/137/99198/99206/99215/99225/99259/99260/99262/99265/99273/99282/99284/99286 Fetter 4–5 internal raw materials: PASS (66 Fetter endpoints; 1188 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)');
  console.log('Heroes 8/13/17/18/22/30/35/56/59/61/63/71/83/93/94/99/100/102/108/113/116/119/125/129/134/99161/99163/99196/99197/99199/99205/99209/99210/99219/99220/99222/99231/99234/99240/99244/99257/99261/99274/99280/99285 Fetter 4–5 internal raw materials: PASS (90 Fetter endpoints; 1620 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)');
  console.log('Heroes 11/14/23/27/33/36/49/55/67/70/73/78/88/95/105/121/136/138/141/142/143/144/145/146/147/148/99162/99164/99165/99166/99167/99168/99169/99170/99171/99172/99173/99174/99175/99176/99177/99178/99179/99180/99181/99182/99183/99184/99185/99186 Fetter 4–5 internal raw materials: PASS (100 Fetter endpoints; 1800 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)');
  console.log('Heroes 99187/99188/99189/99190/99191/99192/99193/99200/99204/99214/99230/99233/99236/99243/99247/99249/99251/99272/99276/99281 Fetter 4–5 internal raw materials: PASS (40 Fetter endpoints; 720 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)');
  console.log('Heroes 1/28/37/84/89/99228/99248 Fetter 4–5 internal raw materials: PASS (14 Fetter endpoints; 252 ordered tuples; 26 ItemInfo endpoints: 26 reused, 0 new)');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
