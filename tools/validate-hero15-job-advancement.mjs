import { isDeepStrictEqual } from 'node:util';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const fail = (message) => { throw new Error(`Hero 15 Job advancement validation failed: ${message}`); };
const check = (value, message) => { if (!value) fail(message); };
const expectedConnections = [
  { id: 150, jobId: 802, index: 98, pre: null, rank: 2, unlock: '精通前置职业后可以转职', jobIndex: 490 },
  { id: 151, jobId: 803, index: 99, pre: [150], rank: 3, unlock: '精通前置职业后可以转职', jobIndex: 491 },
  { id: 152, jobId: 806, index: 100, pre: [150], rank: 3, unlock: '精通前置职业后可以转职', jobIndex: 494 },
  { id: 153, jobId: 703, index: 101, pre: [150], rank: 3, unlock: '精通前置职业后可以转职', jobIndex: 377 },
  { id: 154, jobId: 811, index: 102, pre: [152], rank: 4, unlock: '精通前置职业后可以转职', jobIndex: 499 },
  { id: 155, jobId: 707, index: 103, pre: [153], rank: 4, unlock: '精通前置职业后可以转职', jobIndex: 381 },
];
const expectedEdges = [
  [15,150,802,151,803,'data/configdata/ConfigDataJobConnectionInfo.json#ID=151/PreJobConnectionList'],
  [15,150,802,152,806,'data/configdata/ConfigDataJobConnectionInfo.json#ID=152/PreJobConnectionList'],
  [15,150,802,153,703,'data/configdata/ConfigDataJobConnectionInfo.json#ID=153/PreJobConnectionList'],
  [15,152,806,154,811,'data/configdata/ConfigDataJobConnectionInfo.json#ID=154/PreJobConnectionList'],
  [15,153,703,155,707,'data/configdata/ConfigDataJobConnectionInfo.json#ID=155/PreJobConnectionList'],
];
const sourcePin = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
  connectionBlob: 'cdad8d6fda6edd30c92fbcda53e0f63af1903139',
  connectionSha256: '990009e6d751920173a7ec5aea47a8c89954aa7dacb7ef13c9ab40bbc6b6bb3a',
  jobBlob: '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133',
  jobSha256: '2e522fc464549cfe7ed1f5974e166b3952fa7398e07d0610ec2a90b950e094cf',
};

const jobsDirectory = 'evidence/source/jobs/';
const connectionFile = 'data/configdata/ConfigDataJobConnectionInfo.json';

function directEdge(heroId, from, to, sourceLocator) {
  return { heroId, predecessorConnectionId: from.ID, predecessorJobId: from.Job_ID,
    successorConnectionId: to.ID, successorJobId: to.Job_ID, sourceLocator };
}

// Physical ConfigData rows can be open even when they are absent from a Hero's usable slots.
const normalPrerequisites = new Map([
  // Hero 3
  [30, null], [31, [30]], [32, [31]], [33, [31]], [34, [31]], [35, [33]], [36, [34]],
  // Hero 4
  [40, null], [41, [40]], [42, [41]], [43, [41]], [44, [41]], [45, [43]], [46, [42]],
  // Hero 5
  [50, null], [51, [50]], [52, [50]], [53, [50]], [54, [52]], [55, [53]],
  // Hero 6
  [60, null], [61, [60]], [62, [60]], [63, [60]], [64, [61]], [65, [62]],
  // Hero 7
  [70, null], [71, [70]], [72, [70]], [73, [70]], [74, [71]], [75, [72]],
  // Hero 8
  [80, null], [81, [80]], [82, [80]], [83, [80]], [84, [81]], [85, [82]],
  // Hero 9
  [90, null], [91, [90]], [92, [90]], [93, [90]], [94, [91]], [95, [92]],
  // Hero 10
  [100, null], [101, [100]], [102, [100]], [103, [100]], [104, [102]], [105, [103]],
  // Hero 11
  [110, null], [111, [110]], [112, [110]], [113, [110]], [114, [112]], [115, [113]],
  // Hero 12
  [120, null], [121, [120]], [122, [120]], [123, [120]], [124, [122]], [125, [123]],
  // Hero 13
  [130, null], [131, [130]], [132, [130]], [133, [130]], [134, [132]], [135, [131]],
  // Hero 14
  [140, null], [141, [140]], [142, [140]], [143, [140]], [144, [142]], [145, [143]],
  // Hero 17
  [170, null], [171, [170]], [172, [170]], [173, [170]], [174, [171]], [175, [172]],
  // Hero 18
  [180, null], [181, [180]], [182, [180]], [183, [180]], [184, [182]], [185, [181]],
  // Hero 19
  [190, null], [191, [190]], [192, [190]], [193, [190]], [194, [192]],
  // Hero 20
  [200, null], [201, [200]], [202, [200]], [203, [200]], [204, [202]], [205, [201]],
  // Hero 21
  [210, null], [211, [210]], [212, [210]], [213, [210]], [214, [212]], [215, [211]],
  // Hero 22
  [220, null], [221, [220]], [222, [220]], [223, [220]], [224, [223]],
  // Hero 23
  [230, null], [231, [230]], [232, [230]], [233, [230]], [234, [232]],
  // Hero 24
  [240, null], [241, [240]], [242, [240]], [243, [240]], [244, [242]],
  // Hero 25
  [250, null], [251, [250]], [252, [250]], [253, [250]], [254, [251]], [255, [252]],
  // Hero 26
  [260, null], [261, [260]], [262, [260]], [263, [260]], [264, [261]], [265, [262]],
  // Hero 27
  [270, null], [271, [270]], [272, [270]], [273, [270]], [274, [271]], [275, [272]],
  // Hero 28
  [280, null], [281, [280]], [282, [280]], [284, [281]], [285, [282]],
  // Hero 29
  [290, null], [291, [290]], [292, [290]], [293, [290]], [294, [292]], [295, [293]],
  // Hero 30
  [300, null], [301, [300]], [302, [300]], [303, [300]], [304, [302]], [305, [301]],
  // Hero 31
  [310, null], [311, [310]], [312, [310]], [313, [310]], [314, [312]], [315, [313]],
  // Hero 32
  [320, null], [321, [320]], [322, [320]], [323, [320]], [324, [322]], [325, [321]],
  // Hero 33
  [330, null], [331, [330]], [332, [330]], [333, [330]], [334, [332]], [335, [331]],
  // Hero 34
  [340, null], [341, [340]], [342, [340]], [343, [340]], [344, [342]], [345, [341]],
]);

const nextNormalPrerequisites = new Map([
  // Hero 35
  [350, null], [351, [350]], [352, [350]], [353, [350]], [354, [351]], [355, [352]],
  // Hero 36
  [360, null], [361, [360]], [362, [360]], [363, [360]], [364, [362]], [365, [363]],
  // Hero 37
  [370, null], [371, [370]], [372, [370]], [373, [370]], [374, [371]], [375, [372]], [376, [373]],
  // Hero 38
  [380, null], [381, [380]], [382, [380]], [383, [381]], [384, [382]],
  // Hero 39
  [390, null], [391, [390]], [392, [390]], [393, [390]], [394, [391]], [395, [392]],
  // Hero 40
  [400, null], [401, [400]], [402, [400]], [403, [400]], [404, [402]],
  // Hero 41
  [410, null], [411, [410]], [412, [410]], [413, [410]], [414, [412]],
  // Hero 42
  [420, null], [421, [420]], [422, [420]], [423, [420]], [424, [422]],
  // Hero 43
  [430, null], [431, [430]], [432, [430]], [433, [430]], [434, [432]],
  // Hero 44
  [440, null], [441, [440]], [442, [440]], [443, [440]], [444, [442]],
  // Hero 45
  [450, null], [451, [450]], [452, [450]], [453, [450]], [454, [452]],
  // Hero 47
  [470, null], [471, [470]], [472, [470]], [473, [470]], [474, [472]],
  // Hero 48
  [480, null], [481, [480]], [482, [480]], [483, [480]], [484, [482]],
  // Hero 49
  [490, null], [491, [490]], [492, [490]], [493, [490]], [494, [491]], [495, [492]],
  // Hero 51
  [510, null], [511, [510]], [512, [510]], [513, [510]], [514, [511]], [515, [512]],
  // Hero 52
  [520, null], [521, [520]], [522, [520]], [523, [520]], [524, [521]], [525, [522]],
  // Hero 53
  [530, null], [531, [530]], [532, [530]], [533, [530]], [534, [531]], [535, [532]],
  // Hero 54
  [540, null], [541, [540]], [542, [540]], [543, [540]], [544, [541]], [545, [542]],
  // Hero 55
  [550, null], [551, [550]], [552, [550]], [553, [550]], [554, [551]], [555, [552]],
  // Hero 56
  [560, null], [561, [560]], [562, [560]], [563, [560]], [564, [561]], [565, [562]],
  // Hero 57
  [570, null], [571, [570]], [572, [570]], [573, [570]], [574, [572]], [575, [573]],
  // Hero 58
  [580, null], [581, [580]], [582, [580]], [583, [580]], [584, [581]], [585, [582]],
  // Hero 59
  [590, null], [591, [590]], [592, [590]], [593, [590]], [594, [591]], [595, [592]],
  // Hero 60
  [600, null], [601, [600]], [602, [600]], [603, [600]], [604, [601]], [605, [602]],
  // Hero 61
  [610, null], [611, [610]], [612, [610]], [613, [610]], [614, [611]], [615, [612]],
  // Hero 62
  [620, null], [621, [620]], [622, [620]], [623, [620]], [624, [621]], [625, [622]],
  // Hero 63
  [630, null], [631, [630]], [632, [630]], [633, [630]], [634, [631]], [635, [632]],
  // Hero 64
  [640, null], [641, [640]], [642, [640]], [643, [640]], [644, [641]], [645, [642]],
  // Hero 65
  [650, null], [651, [650]], [652, [650]], [653, [650]], [654, [651]], [655, [652]],
  // Hero 66
  [660, null], [661, [660]], [662, [660]], [663, [660]], [664, [661]], [665, [662]],
]);

const thirdNormalPrerequisites = new Map([
  // Hero 67
  [670, null], [671, [670]], [672, [670]], [673, [670]], [674, [671]], [675, [672]],
  // Hero 69
  [690, null], [691, [690]], [692, [690]], [693, [691]], [694, [692]],
  // Hero 70
  [700, null], [701, [700]], [702, [700]], [703, [701]], [704, [702]],
  // Hero 71
  [710, null], [711, [710]], [712, [710]], [713, [711]], [714, [712]],
  // Hero 72
  [720, null], [721, [720]], [722, [720]], [723, [721]], [724, [722]],
  // Hero 73
  [730, null], [731, [730]], [732, [730]], [733, [731]], [734, [732]],
  // Hero 74
  [740, null], [741, [740]], [742, [740]], [743, [741]], [744, [742]],
  // Hero 75
  [750, null], [751, [750]], [752, [750]], [753, [751]], [754, [752]],
  // Hero 76
  [760, null], [761, [760]], [762, [760]], [763, [761]], [764, [762]],
  // Hero 77
  [770, null], [771, [770]], [772, [770]], [773, [771]], [774, [772]],
  // Hero 78
  [780, null], [781, [780]], [782, [780]], [783, [781]], [784, [782]],
  // Hero 79
  [790, null], [791, [790]], [792, [790]], [793, [791]], [794, [792]],
  // Hero 80
  [800, null], [801, [800]], [802, [800]], [803, [801]], [804, [802]],
  // Hero 81
  [810, null], [811, [810]], [812, [810]], [813, [811]], [814, [812]],
  // Hero 82
  [820, null], [821, [820]], [822, [820]], [823, [821]], [824, [822]],
  // Hero 83
  [830, null], [831, [830]], [832, [830]], [833, [831]], [834, [832]],
  // Hero 84
  [840, null], [841, [840]], [842, [840]], [843, [841]], [844, [842]],
  // Hero 85
  [850, null], [851, [850]], [852, [850]], [853, [851]], [854, [852]],
  // Hero 86
  [860, null], [861, [860]], [862, [860]], [863, [861]], [864, [862]],
  // Hero 87
  [870, null], [871, [870]], [872, [870]], [873, [870]], [874, [871]], [875, [872]],
  // Hero 88
  [880, null], [881, [880]], [882, [880]], [883, [881]], [884, [882]],
  // Hero 89
  [890, null], [891, [890]], [892, [890]], [893, [891]], [894, [892]],
  // Hero 91
  [910, null], [911, [910]], [912, [910]], [913, [910]], [914, [911]], [915, [912]],
  // Hero 92
  [920, null], [921, [920]], [922, [920]], [923, [920]], [924, [922]], [925, [923]],
  // Hero 93
  [930, null], [931, [930]], [932, [930]], [933, [931]], [934, [932]],
  // Hero 94
  [940, null], [941, [940]], [942, [940]], [943, [941]], [944, [942]],
  // Hero 95
  [950, null], [951, [950]], [952, [950]], [953, [951]], [954, [952]],
  // Hero 96
  [960, null], [961, [960]], [962, [960]], [963, [961]], [964, [962]],
  // Hero 97
  [970, null], [971, [970]], [972, [970]], [973, [971]], [974, [972]],
  // Hero 98
  [980, null], [981, [980]], [982, [980]], [983, [981]], [984, [982]],
]);

const fourthNormalPrerequisites = new Map([
  // Hero 99
  [990, null], [991, [990]], [992, [990]], [993, [991]], [994, [992]],
  // Hero 100
  [1000, null], [1001, [1000]], [1002, [1000]], [1003, [1001]], [1004, [1002]],
  // Hero 101
  [1010, null], [1011, [1010]], [1012, [1010]], [1013, [1011]], [1014, [1012]],
  // Hero 102
  [1020, null], [1021, [1020]], [1022, [1020]], [1023, [1021]], [1024, [1022]],
  // Hero 103
  [1030, null], [1031, [1030]], [1032, [1030]], [1033, [1031]], [1034, [1032]],
  // Hero 104
  [1040, null], [1041, [1040]], [1042, [1040]], [1043, [1041]], [1044, [1042]],
  // Hero 105
  [1050, null], [1051, [1050]], [1052, [1050]], [1053, [1051]], [1054, [1052]],
  // Hero 106
  [1060, null], [1061, [1060]], [1062, [1060]], [1063, [1061]], [1064, [1062]],
  // Hero 108
  [1080, null], [1081, [1080]], [1082, [1080]], [1083, [1081]], [1084, [1082]],
  // Hero 109
  [1090, null], [1091, [1090]], [1092, [1090]], [1093, [1091]], [1094, [1092]],
  // Hero 110
  [1100, null], [1101, [1100]], [1102, [1100]], [1103, [1100]], [1104, [1101]], [1105, [1102]],
  // Hero 111
  [1110, null], [1111, [1110]], [1112, [1110]], [1113, [1110]], [1114, [1111]], [1115, [1112]],
  // Hero 112
  [1120, null], [1121, [1120]], [1122, [1120]], [1123, [1120]], [1124, [1121]], [1125, [1122]],
  // Hero 113
  [1130, null], [1131, [1130]], [1132, [1130]], [1133, [1130]], [1134, [1132]], [1135, [1133]],
  // Hero 114
  [1140, null], [1141, [1140]], [1142, [1140]], [1143, [1140]], [1144, [1142]], [1145, [1143]],
  // Hero 115
  [1150, null], [1151, [1150]], [1152, [1150]], [1153, [1150]], [1154, [1151]], [1155, [1152]],
  // Hero 116
  [1160, null], [1161, [1160]], [1162, [1160]], [1163, [1160]], [1164, [1161]], [1165, [1162]],
  // Hero 118
  [1180, null], [1181, [1180]], [1182, [1180]], [1183, [1180]], [1184, [1181]], [1185, [1182]],
  // Hero 119
  [1190, null], [1191, [1190]], [1192, [1190]], [1193, [1190]], [1194, [1191]], [1195, [1192]],
  // Hero 120
  [1200, null], [1201, [1200]], [1202, [1200]], [1203, [1200]], [1204, [1202]], [1205, [1203]],
  // Hero 121
  [1210, null], [1211, [1210]], [1212, [1210]], [1213, [1210]], [1214, [1212]], [1215, [1213]],
  // Hero 122
  [1220, null], [1221, [1220]], [1222, [1220]], [1223, [1220]], [1224, [1221]], [1225, [1222]],
  // Hero 123
  [1230, null], [1231, [1230]], [1232, [1230]], [1233, [1230]], [1234, [1231]], [1235, [1232]],
  // Hero 124
  [1240, null], [1241, [1240]], [1242, [1240]], [1243, [1240]], [1244, [1241]], [1245, [1242]],
  // Hero 125
  [1250, null], [1251, [1250]], [1252, [1250]], [1253, [1250]], [1254, [1251]], [1255, [1252]],
  // Hero 126
  [1260, null], [1261, [1260]], [1262, [1260]], [1263, [1260]], [1264, [1262]], [1265, [1263]],
  // Hero 127
  [1270, null], [1271, [1270]], [1272, [1270]], [1273, [1270]], [1274, [1271]], [1275, [1272]],
  // Hero 129
  [1290, null], [1291, [1290]], [1292, [1290]], [1293, [1290]], [1294, [1292]], [1295, [1293]],
  // Hero 130
  [1300, null], [1301, [1300]], [1302, [1300]], [1303, [1300]], [1304, [1302]], [1305, [1303]],
  // Hero 131
  [1310, null], [1311, [1310]], [1312, [1310]], [1313, [1311]], [1314, [1312]],
]);

const fifthNormalPrerequisites = new Map([
  // Hero 132
  [1320, null], [1321, [1320]], [1322, [1320]], [1323, [1321]], [1324, [1322]],
  // Hero 133
  [1330, null], [1331, [1330]], [1332, [1330]], [1333, [1331]], [1334, [1332]],
  // Hero 134
  [1340, null], [1341, [1340]], [1342, [1340]], [1343, [1341]], [1344, [1342]],
  // Hero 135
  [1350, null], [1351, [1350]], [1352, [1350]], [1353, [1351]], [1354, [1352]],
  // Hero 136
  [1360, null], [1361, [1360]], [1362, [1360]], [1363, [1361]], [1364, [1362]],
  // Hero 137
  [1370, null], [1371, [1370]], [1372, [1370]], [1373, [1371]], [1374, [1372]],
  // Hero 138
  [1380, null], [1381, [1380]], [1382, [1380]], [1383, [1381]], [1384, [1382]],
  // Hero 139
  [1390, null], [1391, [1390]], [1392, [1390]], [1393, [1391]], [1394, [1392]],
  // Hero 140
  [1400, null], [1401, [1400]], [1402, [1400]], [1403, [1401]], [1404, [1402]],
  // Hero 141
  [1410, null], [1411, [1410]], [1412, [1410]], [1413, [1411]], [1414, [1412]],
  // Hero 142
  [1420, null], [1421, [1420]], [1422, [1420]], [1423, [1421]], [1424, [1422]],
  // Hero 143
  [1430, null], [1431, [1430]], [1432, [1430]], [1433, [1431]], [1434, [1432]],
  // Hero 144
  [1440, null], [1441, [1440]], [1442, [1440]], [1443, [1441]], [1444, [1442]],
  // Hero 145
  [1450, null], [1451, [1450]], [1452, [1450]], [1453, [1451]], [1454, [1452]],
  // Hero 146
  [1460, null], [1461, [1460]], [1462, [1460]], [1463, [1461]], [1464, [1462]],
  // Hero 147
  [1470, null], [1471, [1470]], [1472, [1470]], [1473, [1471]], [1474, [1472]],
  // Hero 148
  [1480, null], [1481, [1480]], [1482, [1480]], [1483, [1481]], [1484, [1482]],
  // Hero 99161
  [991610, null], [991611, [991610]], [991612, [991610]], [991613, [991611]], [991614, [991612]],
  // Hero 99162
  [991620, null], [991621, [991620]], [991622, [991620]], [991623, [991620]], [991624, [991621]], [991625, [991622]],
  // Hero 99163
  [991630, null], [991631, [991630]], [991632, [991630]], [991633, [991631]], [991634, [991632]],
  // Hero 99164
  [991640, null], [991641, [991640]], [991642, [991640]], [991643, [991641]], [991644, [991642]],
  // Hero 99165
  [991650, null], [991651, [991650]], [991652, [991650]], [991653, [991651]], [991654, [991652]],
  // Hero 99166
  [991660, null], [991661, [991660]], [991662, [991660]], [991663, [991661]], [991664, [991662]],
  // Hero 99167
  [991670, null], [991671, [991670]], [991672, [991670]], [991673, [991671]], [991674, [991672]],
  // Hero 99168
  [991680, null], [991681, [991680]], [991682, [991680]], [991683, [991680]], [991684, [991681]], [991685, [991682]],
  // Hero 99169
  [991690, null], [991691, [991690]], [991692, [991690]], [991693, [991690]], [991694, [991691]], [991695, [991692]],
  // Hero 99170
  [991700, null], [991701, [991700]], [991702, [991700]], [991703, [991701]], [991704, [991702]],
  // Hero 99171
  [991710, null], [991711, [991710]], [991712, [991710]], [991713, [991711]], [991714, [991712]],
  // Hero 99172
  [991720, null], [991721, [991720]], [991722, [991720]], [991723, [991721]], [991724, [991722]],
  // Hero 99173
  [991730, null], [991731, [991730]], [991732, [991730]], [991733, [991731]], [991734, [991732]],
]);

const sixthNormalPrerequisites = new Map([
  // Hero 99174
  [991740, null], [991741, [991740]], [991742, [991740]], [991743, [991741]], [991744, [991742]],
  // Hero 99175
  [991750, null], [991751, [991750]], [991752, [991750]], [991753, [991751]], [991754, [991752]],
  // Hero 99176
  [991760, null], [991761, [991760]], [991762, [991760]], [991763, [991761]], [991764, [991762]],
  // Hero 99177
  [991770, null], [991771, [991770]], [991772, [991770]], [991773, [991771]], [991774, [991772]],
  // Hero 99178
  [991780, null], [991781, [991780]], [991782, [991780]], [991783, [991781]], [991784, [991782]],
  // Hero 99179
  [991790, null], [991791, [991790]], [991792, [991790]], [991793, [991791]], [991794, [991792]],
  // Hero 99180
  [991800, null], [991801, [991800]], [991802, [991800]], [991803, [991801]], [991804, [991802]],
  // Hero 99181
  [991810, null], [991811, [991810]], [991812, [991810]], [991813, [991811]], [991814, [991812]],
  // Hero 99182
  [991820, null], [991821, [991820]], [991822, [991820]], [991823, [991820]], [991824, [991822]], [991825, [991823]],
  // Hero 99183
  [991830, null], [991831, [991830]], [991832, [991830]], [991833, [991830]], [991834, [991832]], [991835, [991833]],
  // Hero 99184
  [991840, null], [991841, [991840]], [991842, [991840]], [991843, [991841]], [991844, [991842]],
  // Hero 99185
  [991850, null], [991851, [991850]], [991852, [991850]], [991853, [991851]], [991854, [991852]],
  // Hero 99186
  [991860, null], [991861, [991860]], [991862, [991860]], [991863, [991861]], [991864, [991862]],
  // Hero 99187
  [991870, null], [991871, [991870]], [991872, [991870]], [991873, [991871]], [991874, [991872]],
  // Hero 99188
  [991880, null], [991881, [991880]], [991882, [991880]], [991883, [991881]], [991884, [991882]],
  // Hero 99189
  [991890, null], [991891, [991890]], [991892, [991890]], [991893, [991891]], [991894, [991892]],
  // Hero 99190
  [991900, null], [991901, [991900]], [991902, [991900]], [991903, [991900]], [991904, [991901]], [991905, [991902]],
  // Hero 99191
  [991910, null], [991911, [991910]], [991912, [991910]], [991913, [991910]], [991914, [991911]], [991915, [991912]],
  // Hero 99192
  [991920, null], [991921, [991920]], [991922, [991920]], [991923, [991921]], [991924, [991922]],
  // Hero 99193
  [991930, null], [991931, [991930]], [991932, [991930]], [991933, [991930]], [991934, [991931]], [991935, [991932]],
  // Hero 99194
  [991940, null], [991941, [991940]], [991942, [991940]], [991943, [991941]], [991944, [991942]],
  // Hero 99195
  [991950, null], [991951, [991950]], [991952, [991950]], [991953, [991951]], [991954, [991952]],
  // Hero 99196
  [991960, null], [991961, [991960]], [991962, [991960]], [991963, [991961]], [991964, [991962]],
  // Hero 99197
  [991970, null], [991971, [991970]], [991972, [991970]], [991973, [991971]], [991974, [991972]],
  // Hero 99198
  [991980, null], [991981, [991980]], [991982, [991980]], [991983, [991981]], [991984, [991982]],
  // Hero 99199
  [991990, null], [991991, [991990]], [991992, [991990]], [991993, [991991]], [991994, [991992]],
  // Hero 99200
  [992000, null], [992001, [992000]], [992002, [992000]], [992003, [992001]], [992004, [992002]],
  // Hero 99201
  [992010, null], [992011, [992010]], [992012, [992010]], [992013, [992011]], [992014, [992012]],
  // Hero 99202
  [992020, null], [992021, [992020]], [992022, [992020]], [992023, [992021]], [992024, [992022]],
  // Hero 99203
  [992030, null], [992031, [992030]], [992032, [992030]], [992033, [992031]], [992034, [992032]],
]);

const seventhNormalPrerequisites = new Map([
  // Hero 99204
  [992040, null], [992041, [992040]], [992042, [992040]], [992043, [992041]], [992044, [992042]],
  // Hero 99205
  [992050, null], [992051, [992050]], [992052, [992050]], [992053, [992051]], [992054, [992052]],
  // Hero 99206
  [992060, null], [992061, [992060]], [992062, [992060]], [992063, [992061]], [992064, [992062]],
  // Hero 99207
  [992070, null], [992071, [992070]], [992072, [992070]], [992073, [992071]], [992074, [992072]],
  // Hero 99208
  [992080, null], [992081, [992080]], [992082, [992080]], [992083, [992081]], [992084, [992082]],
  // Hero 99209
  [992090, null], [992091, [992090]], [992092, [992090]], [992093, [992091]], [992094, [992092]],
  // Hero 99210
  [992100, null], [992101, [992100]], [992102, [992100]], [992103, [992101]], [992104, [992102]],
  // Hero 99211
  [992110, null], [992111, [992110]], [992112, [992110]], [992113, [992111]], [992114, [992112]],
  // Hero 99212
  [992120, null], [992121, [992120]], [992122, [992120]], [992123, [992121]], [992124, [992122]],
  // Hero 99213
  [992130, null], [992131, [992130]], [992132, [992130]], [992133, [992131]], [992134, [992132]],
  // Hero 99214
  [992140, null], [992141, [992140]], [992142, [992140]], [992143, [992141]], [992144, [992142]],
  // Hero 99215
  [992150, null], [992151, [992150]], [992152, [992150]], [992153, [992151]], [992154, [992152]],
  // Hero 99216
  [992160, null], [992161, [992160]], [992162, [992160]], [992163, [992161]], [992164, [992162]],
  // Hero 99217
  [992170, null], [992171, [992170]], [992172, [992170]], [992173, [992171]], [992174, [992172]],
  // Hero 99218
  [992180, null], [992181, [992180]], [992182, [992180]], [992183, [992181]], [992184, [992182]],
  // Hero 99219
  [992190, null], [992191, [992190]], [992192, [992190]], [992193, [992191]], [992194, [992192]],
  // Hero 99220
  [992200, null], [992201, [992200]], [992202, [992200]], [992203, [992201]], [992204, [992202]],
  // Hero 99221
  [992210, null], [992211, [992210]], [992212, [992210]], [992213, [992211]], [992214, [992212]],
  // Hero 99222
  [992220, null], [992221, [992220]], [992222, [992221]],
  // Hero 99223
  [992230, null], [992231, [992230]], [992232, [992231]],
  // Hero 99224
  [992240, null], [992241, [992240]], [992242, [992241]],
  // Hero 99225
  [992250, null], [992251, [992250]], [992252, [992250]], [992253, [992251]], [992254, [992252]],
  // Hero 99226
  [992260, null], [992261, [992260]], [992262, [992260]], [992263, [992261]], [992264, [992262]],
  // Hero 99227
  [992270, null], [992271, [992270]], [992272, [992270]], [992273, [992271]], [992274, [992272]],
  // Hero 99228
  [992280, null], [992281, [992280]], [992282, [992280]], [992283, [992281]], [992284, [992282]],
  // Hero 99229
  [992290, null], [992291, [992290]], [992292, [992290]], [992293, [992291]], [992294, [992292]],
  // Hero 99230
  [992300, null], [992301, [992300]], [992302, [992300]], [992303, [992301]], [992304, [992302]],
  // Hero 99231
  [992310, null], [992311, [992310]], [992312, [992310]], [992313, [992311]], [992314, [992312]],
  // Hero 99232
  [992320, null], [992321, [992320]], [992322, [992320]], [992323, [992321]], [992324, [992322]],
  // Hero 99233
  [992330, null], [992331, [992330]], [992332, [992330]], [992333, [992331]], [992334, [992332]],
]);

const eighthNormalPrerequisites = new Map([
  // Hero 99234
  [992340, null], [992341, [992340]], [992342, [992340]], [992343, [992341]], [992344, [992342]],
  // Hero 99235
  [992350, null], [992351, [992350]], [992352, [992350]], [992353, [992351]], [992354, [992352]],
  // Hero 99236
  [992360, null], [992361, [992360]], [992362, [992360]], [992363, [992361]], [992364, [992362]],
  // Hero 99237
  [992370, null], [992371, [992370]], [992372, [992370]], [992373, [992371]], [992374, [992372]],
  // Hero 99238
  [992380, null], [992381, [992380]], [992382, [992380]], [992383, [992381]], [992384, [992382]],
  // Hero 99239
  [992390, null], [992391, [992390]], [992392, [992390]], [992393, [992391]], [992394, [992392]],
  // Hero 99240
  [992400, null], [992401, [992400]], [992402, [992400]], [992403, [992401]], [992404, [992402]],
  // Hero 99241
  [992410, null], [992411, [992410]], [992412, [992410]], [992413, [992411]], [992414, [992412]],
  // Hero 99242
  [992420, null], [992421, [992420]], [992422, [992420]], [992423, [992421]], [992424, [992422]],
  // Hero 99243
  [992430, null], [992431, [992430]], [992432, [992430]], [992433, [992431]], [992434, [992432]],
  // Hero 99244
  [992440, null], [992441, [992440]], [992442, [992440]], [992443, [992441]], [992444, [992442]],
  // Hero 99245
  [992450, null], [992451, [992450]], [992452, [992451]],
  // Hero 99246
  [992460, null], [992461, [992460]], [992462, [992461]],
  // Hero 99247
  [992470, null], [992471, [992470]], [992472, [992471]],
  // Hero 99248
  [992480, null], [992481, [992480]], [992482, [992480]], [992483, [992481]], [992484, [992482]],
  // Hero 99249
  [992490, null], [992491, [992490]], [992492, [992490]], [992493, [992491]], [992494, [992492]],
  // Hero 99250
  [992500, null], [992501, [992500]], [992502, [992500]], [992503, [992501]], [992504, [992502]],
  // Hero 99251
  [992510, null], [992511, [992510]], [992512, [992510]], [992513, [992511]], [992514, [992512]],
  // Hero 99252
  [992520, null], [992521, [992520]], [992522, [992520]], [992523, [992521]], [992524, [992522]],
  // Hero 99253
  [992530, null], [992531, [992530]], [992532, [992530]], [992533, [992531]], [992534, [992532]],
  // Hero 99254
  [992540, null], [992541, [992540]], [992542, [992540]], [992543, [992541]], [992544, [992542]],
  // Hero 99255
  [992550, null], [992551, [992550]], [992552, [992550]], [992553, [992551]], [992554, [992552]],
  // Hero 99256
  [992560, null], [992561, [992560]], [992562, [992561]],
  // Hero 99257
  [992570, null], [992571, [992570]], [992572, [992571]],
  // Hero 99258
  [992580, null], [992581, [992580]], [992582, [992581]],
  // Hero 99259
  [992590, null], [992591, [992590]], [992592, [992590]], [992593, [992591]], [992594, [992592]],
  // Hero 99260
  [992600, null], [992601, [992600]], [992602, [992600]], [992603, [992601]], [992604, [992602]],
  // Hero 99261
  [992610, null], [992611, [992610]], [992612, [992610]], [992613, [992611]], [992614, [992612]],
  // Hero 99262
  [992620, null], [992621, [992620]], [992622, [992620]], [992623, [992621]], [992624, [992622]],
  // Hero 99263
  [992630, null], [992631, [992630]], [992632, [992630]], [992633, [992631]], [992634, [992632]],
]);

const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

async function normalAdvancements(read, path, prerequisites, hashes) {
  const evidence = await read(jobsDirectory + path);
  const { heroInfo, connections, jobInfo, ...header } = evidence;
  assert.deepEqual(header, { schemaVersion: 1, source: {
    repository: sourcePin.repository, commit: sourcePin.commit, files: [
      { path: 'data/configdata/ConfigDataHeroInfo.json', bytes: 16894185, records: 28789,
        blob: '728daab3370f0c7779449663ea02e638677944d4', sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b' },
      { path: connectionFile, bytes: 11498868, records: 30066,
        blob: sourcePin.connectionBlob, sha256: sourcePin.connectionSha256 },
      { path: 'data/configdata/ConfigDataJobInfo.json', bytes: 2424034, records: 3295,
        blob: sourcePin.jobBlob, sha256: sourcePin.jobSha256 },
    ],
  } });
  const byConnection = new Map(connections.map(row => [row.ID, row]));
  const jobIds = new Set(jobInfo.map(row => row.ID));
  const edges = [];
  for (const hero of heroInfo) {
    const { heroId, JobConnection_ID: root, UseableJobConnections_ID: usable } = hero;
    assert.equal(hero.ID, heroId);
    assert.equal(hero.Useable, true);
    const members = new Set([root, ...usable]);
    assert.equal(members.size, usable.length + 1, 'Duplicate advancement membership');
    for (const id of members) {
      const to = byConnection.get(id);
      assert.ok(to?.IsJobOpen === true && jobIds.has(to.Job_ID), 'Advancement requires an open Connection and Job endpoint');
      const expected = prerequisites.get(id);
      if (id === root) {
        assert.equal(expected, null);
        assert.ok(!Object.hasOwn(to, 'PreJobConnectionList'), 'Advancement root prerequisite must be absent');
        continue;
      }
      const actual = to.PreJobConnectionList;
      assert.ok(Array.isArray(actual) && Array.isArray(expected), 'Advancement predecessor array missing');
      assert.equal(actual.length, expected.length, 'Advancement predecessor slot count mismatch');
      const seen = new Set();
      for (const [slot, predecessor] of actual.entries()) {
        if (!members.has(predecessor)) {
          throw new Error(`Advancement predecessor is outside Hero ${heroId} membership: ${id}[${slot}]=${predecessor}`);
        }
        const from = byConnection.get(predecessor);
        assert.equal(from?.IsJobOpen, true, 'Advancement predecessor must be open');
        if (predecessor !== expected[slot]) {
          throw new Error(`Advancement source slot mismatch: Hero ${heroId} connection ${id}[${slot}] expected ${expected[slot]}`);
        }
        assert.ok(!seen.has(predecessor), 'Duplicate direct advancement edge');
        seen.add(predecessor);
        edges.push(directEdge(heroId, from, to, connectionFile + '#/' + to.recordIndex + '/PreJobConnectionList/' + slot));
      }
    }
  }
  assert.equal(digest(heroInfo), hashes.heroes, 'Advancement HeroInfo excerpts');
  assert.equal(digest(connections), hashes.connections, 'Advancement ConnectionInfo excerpts');
  assert.equal(digest(jobInfo), hashes.jobs, 'Advancement JobInfo excerpts');
  assert.equal(digest(edges), hashes.edges, 'Ordered Normal advancement edges');
  return edges;
}

export async function expectedAdvancements(read) {
  const [liana, first, finals, branches] = await Promise.all([
    read(jobsDirectory + 'hero-job-tree-hero15.v1.json'),
    read(jobsDirectory + 'hero16-job-advancement-direct.v1.json'),
    read(jobsDirectory + 'hero16-final-job-advancement-direct.v1.json'),
    read(jobsDirectory + 'hero16-first-job-branches-direct.v1.json'),
  ]);
  const lianaConnections = liana.records.jobConnections.map(record => record.fields);
  const lianaEdges = lianaConnections.flatMap(to => (to.PreJobConnectionList ?? []).map(id =>
    directEdge(15, lianaConnections.find(from => from.ID === id), to,
      connectionFile + '#ID=' + to.ID + '/PreJobConnectionList')));
  assert.deepEqual(lianaEdges.map(edge => Object.values(edge)), expectedEdges, 'Liana direct advancement evidence');
  const sourceFiles = {
    'data/configdata/ConfigDataHeroInfo.json': '728daab3370f0c7779449663ea02e638677944d4',
    [connectionFile]: sourcePin.connectionBlob,
    'data/configdata/ConfigDataJobInfo.json': sourcePin.jobBlob,
  };
  for (const evidence of [first, finals, branches]) {
    assert.equal(evidence.repository, sourcePin.repository);
    assert.equal(evidence.commit, sourcePin.commit);
    assert.deepEqual(evidence.sourceFiles, sourceFiles);
  }
  assert.deepEqual(first.connections.map(row => [row.recordIndex, row.ID, row.Job_ID, row.PreJobConnectionList]),
    [[104,160,401,undefined], [106,162,302,[160]]], 'Hero 16 original job path evidence');
  assert.deepEqual(first.hero, {recordIndex:15, ID:16, JobConnection_ID:160, 'UseableJobConnections_ID/1':162});
  assert.deepEqual(finals.hero, {recordIndex:15, ID:16, UseableJobConnections_ID:[161,162,163,164,165]});
  assert.deepEqual(finals.connections.map(row => [row.recordIndex,row.ID,row.Job_ID]),
    [[105,161,403],[106,162,302],[108,164,405],[109,165,306]], 'Hero 16 final connection endpoints');
  assert.deepEqual(finals.jobs.map(row => [row.recordIndex,row.ID,row.Name]),
    [[254,403,'龙骑士'],[256,405,'龙骑统帅'],[191,302,'骑士长'],[195,306,'皇家骑士']], 'Hero 16 final Job source');
  function lanceEdge(evidence, successor, prerequisite) {
    const to = evidence.connections.find(row => row.ID === successor);
    if (to.PreJobConnectionList?.length !== 1 || to.PreJobConnectionList[0] !== prerequisite) {
      throw new Error('Hero 16 predecessor mismatch for successor ' + successor);
    }
    const from = evidence.connections.find(row => row.ID === to.PreJobConnectionList[0]);
    return directEdge(evidence.hero.ID, from, to, connectionFile + '#/' + to.recordIndex + '/PreJobConnectionList/0');
  }
  assert.deepEqual(branches.hero, {recordIndex:15, ID:16, JobConnection_ID:160,
    'UseableJobConnections_ID/0':161, 'UseableJobConnections_ID/2':163}, 'Lance first branch Hero selection');
  assert.deepEqual(branches.connections.map(row => [row.recordIndex, row.ID, row.Job_ID]),
    [[104,160,401], [105,161,403], [107,163,202]], 'Lance first branch Connection endpoints');
  assert.deepEqual(branches.jobs.map(row => [row.recordIndex, row.ID, row.Name]),
    [[252,401,'鹰骑士'], [254,403,'龙骑士'], [46,202,'剑士']], 'Lance first branch Job endpoints');
  const firstBranches = branches.connections.slice(1).map(to => {
    if (to.PreJobConnectionList?.length !== 1 || to.PreJobConnectionList[0] !== branches.hero.JobConnection_ID) {
      throw new Error('Lance first branch ' + to.ID + '/' + to.Job_ID + ' requires predecessor 160/401');
    }
    const edge = lanceEdge(branches, to.ID, branches.hero.JobConnection_ID);
    if (edge.sourceLocator !== to.sourceLocator) throw new Error('Lance first branch source locator ' + to.ID);
    return edge;
  });
  const selected = [...lianaEdges, lanceEdge(first,162,160), lanceEdge(finals,164,161), lanceEdge(finals,165,162), ...firstBranches];
  const firstNormal = await normalAdvancements(read, 'hero-job-advancement-normal-3-14-17-34.v1.json', normalPrerequisites, {
    heroes: '3367656a979aa228d1e392231d6a97bf83b3a4649611e8811dcc0a70a32fd14b',
    connections: 'a6d7ef3076492d68275ad9a51007699474c985161098d786345a0a286b1e32e3',
    jobs: 'aa9c0194895dfb2580cb24144fe3db3627ae2cd4783246250b300336c10cbd66',
    edges: '5388576739909b02f44a7e2dc06d595391a37edf72924aecd75d5acc12aa9223',
  });
  const nextNormal = await normalAdvancements(read, 'hero-job-advancement-normal-35-45-47-49-51-66.v1.json', nextNormalPrerequisites, {
    heroes: 'e6cc410895d021bbc905f919afade5a1f170eb39689949992b2cbeffc57d97e4',
    connections: '577472a3f43daae7c3e846ff36cd32c17811be74a9ac3bb6df4a233f10951409',
    jobs: 'd2b264291665c2293c44a606a97217b0b6affe9abe30c89834d6bb8584d315e9',
    edges: '0fe416d903c417ad6d800d63cfcb1d7c9c14bdb28614b76bf1e9fd728b7cac3e',
  });
  const thirdNormal = await normalAdvancements(read, 'hero-job-advancement-normal-67-69-89-91-98.v1.json', thirdNormalPrerequisites, {
    heroes: 'b5e65b622b743453f5bd8d603ae7335f85dff9639f50784f9dc663dccd154732',
    connections: 'eb833c8af47940f52e6314562107c36fb1262e4100ad67967a17817c277c3a93',
    jobs: 'bcf307266977af793e341b2914a3e6b9a68ea9861c9793134e30bcbd23a55d82',
    edges: '55706714ec01862e5e1952ed793d6bf1ada0767f96290b7c8ea8a41c11b741fd',
  });
  const fourthNormal = await normalAdvancements(read, 'hero-job-advancement-normal-99-106-108-116-118-127-129-131.v1.json', fourthNormalPrerequisites, {
    heroes: '924d0893e9c42f083037d2a0895de117092f7a4e4e6a36ddf02ea29351c4d715',
    connections: '1a2997fd142d13d4a8ec9ed2fa67167a55324ac7bd2aac491d1a597c353354aa',
    jobs: '6b01e8409a5423ef619cf9af2e7dafa8da93c22875ac6424c112268155dcd2ce',
    edges: '0b5e003f6d1c84a8e8260a9ba552115764794769316a5f5bf0c6863e14fc63e9',
  });
  const fifthNormal = await normalAdvancements(read, 'hero-job-advancement-normal-132-148-99161-99173.v1.json', fifthNormalPrerequisites, {
    heroes: '8508e0765a262d1da1a593589fc304e859c4b38b9da26f2d425a8cfa2c59c099',
    connections: 'c23d10716370150dc69c488f3622c3c6f1afb8a61f5128caff4ce07e881386c1',
    jobs: '6fd24b08e25cccdf8ab22d677ae741d574ab1fe25356cd5467fed26e75ef42b4',
    edges: '64fad9d10e33940b38ac4da3d8154031564253937eb6b6212b068da3748e73ac',
  });
  const sixthNormal = await normalAdvancements(read, 'hero-job-advancement-normal-99174-99203.v1.json', sixthNormalPrerequisites, {
    heroes: '90ddd061458caa32b011652e6aa367bd926e267d358284a6621192cab575f644',
    connections: 'aabaec0f1bd69738bee2a2bbd549d40dcb3f2a8e7b2fac47854f2c64265c0f88',
    jobs: '599efc2755bde7199ccfc07a9417a3ac04ad650ed9588ea3d47fc6258112f452',
    edges: 'c67b9fda3a229d9f9653377fcf97747d5989e683450a81852bfd1189ee93373f',
  });
  const seventhNormal = await normalAdvancements(read, 'hero-job-advancement-normal-99204-99233.v1.json', seventhNormalPrerequisites, {
    heroes: '105d8efcf2d5aa2af9da5b0a352a27c43dada1b572b0365b44268a80865ddce3',
    connections: '2ba005a3fb9c467df75e614e7aa874642909173f257378bdc7bd8dbeca265f8c',
    jobs: '75e5be273ecbf9845f854e7d2e155ecbe02686b1baf8dcd49e28930516c0d440',
    edges: '07f063fd3e36e1057ba9e757e90677fcdffa970fce87aa00ca26216b46f5254b',
  });
  const eighthNormal = await normalAdvancements(read, 'hero-job-advancement-normal-99234-99263.v1.json', eighthNormalPrerequisites, {
    heroes: '6ecc5e95fb30e38158dc63671d8cab1342e57352643e99f2fb656c6c4cc53dba',
    connections: '21e9df24cfa9ab1c2f72d19ad1e4aaee2841d574ef4084cc82921c640c9689f4',
    jobs: '2d02f9986aace68b3db0f50df55a869b65b31cb72cc1a895914929028aaf106d',
    edges: 'baece33c561c85c8580b40ef1ae7a2345b429e96cad4b5b52299de83f9cdf6c8',
  });
  return [...selected, ...firstNormal, ...nextNormal, ...thirdNormal, ...fourthNormal, ...fifthNormal, ...sixthNormal, ...seventhNormal, ...eighthNormal];
}

function validateAdvancementSchema(canonical) {
  check(canonical?.schemaVersion === 1 && canonical.scope === 'Direct prerequisite JobConnection edges for Hero 15 and five selected Hero 16 paths, derived from exact ConfigDataJobConnectionInfo.PreJobConnectionList references; no reachability or UI publication. Includes internal direct prerequisites for Normal Heroes 3–14 and 17–34. Includes internal direct prerequisites for Normal Heroes 35–45, 47–49 and 51–66. Includes internal direct prerequisites for Normal Heroes 67, 69–89 and 91–98. Includes internal direct prerequisites for Normal Heroes 99–106, 108–116, 118–127 and 129–131. Includes internal direct prerequisites for Normal Heroes 132–148 and 99161–99173. Includes internal direct prerequisites for Normal Heroes 99174–99203. Includes internal direct prerequisites for Normal Heroes 99204–99233. Includes internal direct prerequisites for Normal Heroes 99234–99263.', 'Canonical schema/scope');
  check(JSON.stringify(Object.keys(canonical).sort()) === JSON.stringify(['records','schemaVersion','scope']), 'Canonical must not add unlock, mastery, or presentation fields');
}

export function validateAdvancementUnion(canonical, expected) {
  validateAdvancementSchema(canonical);
  if (!isDeepStrictEqual(canonical.records, expected)) {
    throw new Error('Direct advancement union differs from source endpoints or locators');
  }
  // #350 admitted these eight rows, including their ordered source locators.
  assert.equal(createHash('sha256').update(JSON.stringify(canonical.records.slice(0, 8))).digest('hex'),
    'f4bcffc6e1a92caf23aa49eb4019a12ee3aec52e6902754f29f6b4d402b45b8b', 'Preserved #350 advancement rows');
  assert.equal(digest(canonical.records.slice(0, 10)),
    '72f0d113984ef693be4a84e5db44309becea185ccf9636b2b8b2b5e4314bf3f1', 'Preserved Liana and Lance advancement rows');
  assert.equal(digest(canonical.records.slice(0, 157)),
    'f2f4c2ac1143fed076ccd072943678e23f1f8289d344904917130ea0cc86ca9f', 'Preserved first Normal advancement batch');
  assert.equal(digest(canonical.records.slice(0, 299)),
    'bae0b29e843de8f9bc65b203677d02e9898bf028c0ceb937d105ded146169e5a', 'Preserved second Normal advancement batch');
  assert.equal(digest(canonical.records.slice(0, 924)),
    '978a696acc1d1e14d039ca571ec52ef760fc04d2b9c5930d4baa6e9e915a4aa0', 'Preserved seventh Normal advancement batch');
  assert.equal(digest(canonical.records.slice(0, 810)),
    '565efcf432abbdf0e31bfa7e18a30c8103c2f50cfadbdfa49e2e1e2c6cebd4c5', 'Preserved sixth Normal advancement batch');
  assert.equal(digest(canonical.records.slice(0, 685)),
    '1034d94343b7dc91971d564a5b87d7dc90898cee2db857546166b600e56b978d', 'Preserved fifth Normal advancement batch');
  assert.equal(digest(canonical.records.slice(0, 562)),
    '19ef63998be7e1429c9591597944d820bd68c7c116c0d450800ec934da659ab2', 'Preserved fourth Normal advancement batch');
  assert.equal(digest(canonical.records.slice(0, 423)),
    'cd735299adaac2f0eb329e9ce47dced8890c705427f04c312c7a8a7802c467ad', 'Preserved third Normal advancement batch');
}

export function validateHero15JobAdvancement({ evidence, canonical, heroJobRelations, jobLevelCanonical, integratedDecision, talentDecision } = {}) {
  check(evidence?.schemaVersion === 1 && evidence.canonical === false && evidence.generated === false && evidence.productionRuntimeDependency === false, 'evidence metadata');
  const src = evidence.source;
  check(src.repository === sourcePin.repository && src.commit === sourcePin.commit && src.tree === sourcePin.tree, 'Legacy Source commit/tree');
  check(src.jobConnectionInfo.gitBlobSha1 === sourcePin.connectionBlob && src.jobConnectionInfo.sha256 === sourcePin.connectionSha256 && src.jobConnectionInfo.path === 'data/configdata/ConfigDataJobConnectionInfo.json' && src.jobConnectionInfo.bytes === 11498868, 'JobConnectionInfo source pin');
  check(src.jobInfo.gitBlobSha1 === sourcePin.jobBlob && src.jobInfo.sha256 === sourcePin.jobSha256 && src.jobInfo.path === 'data/configdata/ConfigDataJobInfo.json' && src.jobInfo.bytes === 2424034, 'JobInfo source pin');
  check(src.heroInfo.gitBlobSha1 === '728daab3370f0c7779449663ea02e638677944d4' && src.heroInfo.hero15RecordIndex === 14 && src.heroInfo.fields.ID === 15 && src.heroInfo.fields.JobConnection_ID === 150 && JSON.stringify(src.heroInfo.fields.UseableJobConnections_ID) === JSON.stringify([151,152,153,154,155]), 'HeroInfo membership Source locator');
  const connections = evidence.records.jobConnections;
  const jobs = evidence.records.jobs;
  check(Array.isArray(connections) && connections.length === 6 && Array.isArray(jobs) && jobs.length === 6, 'exact six source records');
  const membership = [150,151,152,153,154,155];
  const connectionMap = new Map();
  for (let i = 0; i < expectedConnections.length; i++) {
    const expected = expectedConnections[i], record = connections[i], job = jobs[i];
    check(record.connectionId === expected.id && record.recordIndex === expected.index && record.fields.ID === expected.id && record.fields.Job_ID === expected.jobId, `Connection endpoint/locator ${expected.id}`);
    check(record.locator === `data/configdata/ConfigDataJobConnectionInfo.json#records[${expected.index}]/ID=${expected.id}`, `Connection record locator ${expected.id}`);
    check(record.fields.PreJobConnectionListPresent === (expected.pre !== null), `PreJobConnectionList presence ${expected.id}`);
    check(JSON.stringify(record.fields.PreJobConnectionList) === JSON.stringify(expected.pre), `PreJobConnectionList value ${expected.id}`);
    check(record.fields.PreJobConnectionListType === (expected.pre === null ? null : 'JSON array'), `PreJobConnectionList type ${expected.id}`);
    check(record.fieldLocators.PreJobConnectionList === (expected.pre === null ? null : `#records[${expected.index}]/PreJobConnectionList`), `PreJobConnectionList field locator ${expected.id}`);
    check(job.jobId === expected.jobId && job.recordIndex === expected.jobIndex && job.fields.ID === expected.jobId && job.fields.Rank === expected.rank && job.fields.UnlockText === expected.unlock, `JobInfo endpoint/field ${expected.jobId}`);
    check(job.locator === `data/configdata/ConfigDataJobInfo.json#records[${expected.jobIndex}]/ID=${expected.jobId}` && job.fieldLocators.UnlockText === `#records[${expected.jobIndex}]/UnlockText`, `JobInfo locator ${expected.jobId}`);
    connectionMap.set(expected.id, record);
  }
  check(evidence.claims.rawPreJobConnectionList.evidenceClass === 'A' && evidence.claims.rawPreJobConnectionList.status === 'SOURCE_VERIFIED', 'raw reference claim class');
  check(evidence.claims.rawPreJobConnectionList.referenceNamespace === 'ConfigDataJobConnectionInfo.ID' && evidence.claims.rawPreJobConnectionList.endpointResolution.includes('exactly one'), 'Connection ID namespace and endpoint resolution');
  check(evidence.claims.unlockText.status === 'RAW_TEXT_VERIFIED_NOT_STRUCTURED' && evidence.claims.unlockText.exactText === '精通前置职业后可以转职', 'unlock text remains raw and unstructured');
  check(evidence.claims.directEdges.evidenceClass === 'A' && evidence.claims.directEdges.status === 'ADMITTED', 'direct edge admission basis');
  check(evidence.claims.directEdges.direction === 'PreJobConnectionList value on a successor connection identifies the prerequisite/predecessor JobConnection; canonical edge is predecessorConnection -> successorConnection.', 'edge direction contract');
  check(evidence.claims.directEdges.limitations.some((x) => x.includes('No reachability')), 'reachability limitation');
  check(evidence.claims.officialCorroboration?.url === 'https://us-news.zlongame.com/heroSSR/858.jhtml' && evidence.claims.officialCorroboration.scope.includes('does not provide machine-verifiable edge topology') && evidence.claims.officialCorroboration.notUsedAs === 'It is not used to assign ConfigData IDs or independently prove each edge.', 'official corroboration scope/limitation');
  const projected = evidence.derivedEdgeProjection;
  check(JSON.stringify(projected) === JSON.stringify(evidence.claims.directEdges.records), 'evidence edge projection parity');
  const edgeTuples = projected.map((e) => [e.heroId,e.predecessorConnectionId,e.predecessorJobId,e.successorConnectionId,e.successorJobId,e.sourceLocator]);
  check(JSON.stringify(edgeTuples) === JSON.stringify(expectedEdges), 'expected five direct edges only');
  for (const edge of projected) {
    check(edge.heroId === 15 && membership.includes(edge.predecessorConnectionId) && membership.includes(edge.successorConnectionId), 'Hero 15 membership endpoint');
    check(connectionMap.get(edge.predecessorConnectionId)?.fields.Job_ID === edge.predecessorJobId && connectionMap.get(edge.successorConnectionId)?.fields.Job_ID === edge.successorJobId, 'Connection-to-Job endpoint parity');
    check(connectionMap.get(edge.successorConnectionId)?.fields.PreJobConnectionList?.includes(edge.predecessorConnectionId), 'source edge reference exists');
  }
  validateAdvancementSchema(canonical);
  check(JSON.stringify(canonical.records.filter(row => row.heroId === 15)) === JSON.stringify(projected), 'Canonical exact Source Projection parity');
  const relationRows = heroJobRelations.records.filter((r) => r.heroId === 15);
  check(JSON.stringify(relationRows.map(r => [r.heroId,r.jobId]).sort((a,b)=>a[1]-b[1])) === JSON.stringify([[15,703],[15,707],[15,802],[15,803],[15,806],[15,811]]), 'Hero 15 six relation parity');
  const statRows = jobLevelCanonical.records.filter((r) => r.heroId === 15);
  check(jobLevelCanonical.records.length === 75 && statRows.length === 25 && JSON.stringify([...new Set(statRows.map(r=>r.jobConnectionId))].sort((a,b)=>a-b)) === JSON.stringify(membership), 'existing Hero 15 JobLevel 25 / six connections parity');
  check(JSON.stringify(Object.keys(integratedDecision).sort()) === JSON.stringify(['approval','approvedScope','decisionType','effect','schemaVersion','status']) && integratedDecision?.status === 'APPROVED' && integratedDecision.approvedScope.heroId === 15 && JSON.stringify(integratedDecision.approvedScope.surfaces) === JSON.stringify(['HERO_MINIMAL_DETAIL','HERO_INDEX_LIST','EXCLUSIVE_EQUIPMENT_LIST']) && integratedDecision.approvedScope.excluded.includes('Job') && integratedDecision.approvedScope.excluded.includes('New Semantic Admission'), 'existing integrated publication decision scope remains unchanged');
  check(JSON.stringify(Object.keys(talentDecision).sort()) === JSON.stringify(['approval','approvedScope','decisionType','effect','schemaVersion','status']) && talentDecision?.status === 'APPROVED' && talentDecision.approvedScope.heroId === 15 && talentDecision.approvedScope.surface === 'hero-minimal-detail-15' && talentDecision.approvedScope.excluded.includes('new Semantic relation') && !JSON.stringify(talentDecision).toLowerCase().includes('job tree'), 'existing Talent Publication decision excludes Job Tree');
  return { edges: projected.length, rawConnectionRecords: connections.length, unlockTextRecords: jobs.length, heroJobRelations: heroJobRelations.records.length, hero15JobLevels: statRows.length, unlockRule: 'raw text only; no structured threshold admitted', publication: 'NOT_APPROVED' };
}

export async function validateHero15JobAdvancementFromRoot(root = process.cwd()) {
  const read = (path) => readFile(resolve(root, path), 'utf8').then(JSON.parse);
  const [evidence, canonical, heroJobRelations, jobLevelCanonical, integratedDecision, talentDecision] = await Promise.all([
    read('evidence/source/jobs/hero-job-tree-hero15.v1.json'),
    read('canonical/hero-job-advancement-relations.v1.json'),
    read('canonical/hero-job-relations.v1.json'),
    read('canonical/hero-job-level-raw-stats.v1.json'),
    read('docs/decisions/hero-15-integrated-publication.v1.json'),
    read('docs/decisions/hero-15-talent-publication.v1.json'),
  ]);
  return validateHero15JobAdvancement({ evidence, canonical, heroJobRelations, jobLevelCanonical, integratedDecision, talentDecision });
}
if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) {
  const result = await validateHero15JobAdvancementFromRoot();
  process.stdout.write(`Hero 15 Job advancement: PASS (${result.edges} direct edges; ${result.rawConnectionRecords} exact Connections; unlock text raw only; no publication)\n`);
}
