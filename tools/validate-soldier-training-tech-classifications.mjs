import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OWNER_PATH = 'canonical/soldier-training-tech-classifications.v1.json';
const EVIDENCE_PATH = 'evidence/source/configdata/soldier-training-tech-classification-lancer-stat-pilot5.v1.json';
const EVIDENCE_SHA256 = 'bc2f2836ca483de97ed77e72ec9ed7291e9023077cd05791f7a325ec84f6648f';
const EXPECTED_TECH_IDS = [201, 202, 203, 204, 209];
const FOLLOWUP_PATH = 'evidence/source/configdata/soldier-training-tech-classification-lancer-stat-followup9.v1.json';
const FOLLOWUP_SHA256 = '6f324f238b4c57f1f1571684fa32e566664531d152af88b158351fce209fc30b';
const FOLLOWUP_TECH_IDS = [210, 211, 217, 218, 219, 220, 225, 226, 227];
const CROSS_ARMY_PATH = 'evidence/source/configdata/soldier-training-tech-classification-cross-army-common-stat-pilot5.v1.json';
const CROSS_ARMY_SHA256 = 'b6c9bd12c0d0b614f55d81585faadfc9474bd28a2b9d181f016023f337e073fd';
const CROSS_ARMY_EXPECTED = new Map([
  [101, [2]],
  [303, [3]],
  [412, [4, 5]],
  [527, [6, 11]],
  [602, [8, 9, 7]],
]);
const CROSS_ARMY_TECH_IDS = [...CROSS_ARMY_EXPECTED.keys()];
const RESIDUAL_PATH = 'evidence/source/configdata/soldier-training-tech-classification-cross-army-common-stat-residual65.v1.json';
const RESIDUAL_SHA256 = '16e021c00f775a8b5d9148a44591ec51892ad370abbd418c880fc42e1c583c59';
const RESIDUAL_EXPECTED = new Map([
  [102, [2]],
  [103, [2]],
  [104, [2]],
  [109, [2]],
  [110, [2]],
  [111, [2]],
  [118, [2]],
  [119, [2]],
  [120, [2]],
  [121, [2]],
  [127, [2]],
  [128, [2]],
  [129, [2]],
  [301, [3]],
  [302, [3]],
  [304, [3]],
  [309, [3]],
  [310, [3]],
  [311, [3]],
  [317, [3]],
  [318, [3]],
  [319, [3]],
  [320, [3]],
  [326, [3]],
  [327, [3]],
  [328, [3]],
  [401, [4, 5]],
  [402, [4, 5]],
  [403, [4, 5]],
  [404, [4, 5]],
  [411, [4, 5]],
  [413, [4, 5]],
  [420, [4, 5]],
  [421, [4, 5]],
  [422, [4, 5]],
  [423, [4, 5]],
  [430, [4, 5]],
  [431, [4, 5]],
  [432, [4, 5]],
  [501, [6, 11]],
  [502, [6, 11]],
  [503, [6, 11]],
  [504, [6, 11]],
  [509, [6, 11]],
  [510, [6, 11]],
  [517, [6, 11]],
  [518, [6, 11]],
  [525, [6, 11]],
  [526, [6, 11]],
  [533, [6, 11]],
  [534, [6, 11]],
  [535, [6, 11]],
  [601, [8, 9, 7]],
  [603, [8, 9, 7]],
  [604, [8, 9, 7]],
  [610, [8, 9, 7]],
  [611, [8, 9, 7]],
  [618, [8, 9, 7]],
  [619, [8, 9, 7]],
  [626, [8, 9, 7]],
  [627, [8, 9, 7]],
  [628, [8, 9, 7]],
  [635, [8, 9, 7]],
  [636, [8, 9, 7]],
  [637, [8, 9, 7]],
]);
const RESIDUAL_TECH_IDS = [...RESIDUAL_EXPECTED.keys()];
const PASSIVE_PATH = 'evidence/source/configdata/soldier-training-tech-classification-common-passive-pilot5.v1.json';
const PASSIVE_SHA256 = '30aa3d1269aaa0dc955f807f346ff87fa09e4171c8909c9693a7e076889dbeb5';
const PASSIVE_IDS = [105,122,405,425,528];
const PASSIVE_CLASS = 'COMMON_PASSIVE';
const PASSIVE_EXPECTED_ARMIES = new Map([[105,[2]],[122,[2]],[405,[4,5]],[425,[5]],[528,[11]]]);
const PASSIVE_SOURCE_ROWS = new Map([[105,4],[122,21],[405,122],[425,142],[528,195]]);
const PASSIVE_ORDERED_FKS = new Map([
  [105,[[1050,30],[1051,31],[1052,32],[1053,33],[1054,34],[1055,35],[1056,36],[1057,37],[1058,38],[1059,39]]],
  [122,[[1220,225],[1221,226],[1222,227],[1223,228],[1224,229],[1225,230],[1226,231],[1227,232],[1228,233],[1229,234]]],
  [405,[[4050,1265],[4051,1266],[4052,1267],[4053,1268],[4054,1269],[4055,1270],[4056,1271],[4057,1272],[4058,1273],[4059,1274]]],
  [425,[[4250,1485],[4251,1486],[4252,1487],[4253,1488],[4254,1489],[4255,1490],[4256,1491],[4257,1492],[4258,1493],[4259,1494]]],
  [528,[[5280,2020],[5281,2021],[5282,2022],[5283,2023],[5284,2024],[5285,2025],[5286,2026],[5287,2027],[5288,2028],[5289,2029]]],
]);
const PASSIVE_FOLLOWUP_PATH = 'evidence/source/configdata/soldier-training-tech-classification-common-passive-followup41.v1.json';
const PASSIVE_FOLLOWUP_SHA256 = 'fd1e8d50f6f64896d00120337e66fe8ae304406a8f503474c0f3244e90ff94e8';
const PASSIVE_FOLLOWUP_IDS = [123,130,131,134,205,221,222,228,229,232,305,321,322,329,330,334,424,426,433,434,437,438,505,522,529,536,537,540,541,605,622,623,629,630,631,638,639,640,645,646,647];
const PASSIVE_FOLLOWUP_ARMIES = new Map([[123,[2]],[130,[2]],[131,[2]],[134,[2]],[205,[1]],[221,[1]],[222,[1]],[228,[1]],[229,[1]],[232,[1]],[305,[3]],[321,[3]],[322,[3]],[329,[3]],[330,[3]],[334,[3]],[424,[4,5]],[426,[4]],[433,[5]],[434,[4]],[437,[5]],[438,[4]],[505,[6,11]],[522,[6,11]],[529,[6]],[536,[11]],[537,[6]],[540,[6]],[541,[11]],[605,[8]],[622,[9,7]],[623,[9,7]],[629,[8]],[630,[8,7]],[631,[9]],[638,[9]],[639,[7]],[640,[8]],[645,[7]],[646,[8]],[647,[9]]]);
const PASSIVE_FOLLOWUP_SOURCE_ROWS = new Map([[123,22],[130,29],[131,30],[134,33],[205,44],[221,60],[222,61],[228,67],[229,68],[232,71],[305,83],[321,99],[322,100],[329,107],[330,108],[334,112],[424,141],[426,143],[433,150],[434,151],[437,154],[438,155],[505,172],[522,189],[529,196],[536,203],[537,204],[540,207],[541,208],[605,225],[622,242],[623,243],[629,249],[630,250],[631,251],[638,258],[639,259],[640,260],[645,265],[646,266],[647,267]]);
const PASSIVE_FOLLOWUP_ORDERED_FKS = new Map([
  [123,[[1230,235],[1231,236],[1232,237],[1233,238],[1234,239],[1235,240],[1236,241],[1237,242],[1238,243],[1239,244]]],
  [130,[[1300,305],[1301,306],[1302,307],[1303,308],[1304,309],[1305,310],[1306,311],[1307,312],[1308,313],[1309,314]]],
  [131,[[1310,315],[1311,316],[1312,317],[1313,318],[1314,319],[1315,320],[1316,321],[1317,322],[1318,323],[1319,324]]],
  [134,[[1340,345],[1341,346],[1342,347],[1343,348],[1344,349],[1345,350],[1346,351],[1347,352],[1348,353],[1349,354]]],
  [205,[[2050,445],[2051,446],[2052,447],[2053,448],[2054,449],[2055,450],[2056,451],[2057,452],[2058,453],[2059,454]]],
  [221,[[2210,635],[2211,636],[2212,637],[2213,638],[2214,639],[2215,640],[2216,641],[2217,642],[2218,643],[2219,644]]],
  [222,[[2220,645],[2221,646],[2222,647],[2223,648],[2224,649],[2225,650],[2226,651],[2227,652],[2228,653],[2229,654]]],
  [228,[[2280,705],[2281,706],[2282,707],[2283,708],[2284,709],[2285,710],[2286,711],[2287,712],[2288,713],[2289,714]]],
  [229,[[2290,715],[2291,716],[2292,717],[2293,718],[2294,719],[2295,720],[2296,721],[2297,722],[2298,723],[2299,724]]],
  [232,[[2320,745],[2321,746],[2322,747],[2323,748],[2324,749],[2325,750],[2326,751],[2327,752],[2328,753],[2329,754]]],
  [305,[[3050,855],[3051,856],[3052,857],[3053,858],[3054,859],[3055,860],[3056,861],[3057,862],[3058,863],[3059,864]]],
  [321,[[3210,1045],[3211,1046],[3212,1047],[3213,1048],[3214,1049],[3215,1050],[3216,1051],[3217,1052],[3218,1053],[3219,1054]]],
  [322,[[3220,1055],[3221,1056],[3222,1057],[3223,1058],[3224,1059],[3225,1060],[3226,1061],[3227,1062],[3228,1063],[3229,1064]]],
  [329,[[3290,1125],[3291,1126],[3292,1127],[3293,1128],[3294,1129],[3295,1130],[3296,1131],[3297,1132],[3298,1133],[3299,1134]]],
  [330,[[3300,1135],[3301,1136],[3302,1137],[3303,1138],[3304,1139],[3305,1140],[3306,1141],[3307,1142],[3308,1143],[3309,1144]]],
  [334,[[3340,1175],[3341,1176],[3342,1177],[3343,1178],[3344,1179],[3345,1180],[3346,1181],[3347,1182],[3348,1183],[3349,1184]]],
  [424,[[4240,1475],[4241,1476],[4242,1477],[4243,1478],[4244,1479],[4245,1480],[4246,1481],[4247,1482],[4248,1483],[4249,1484]]],
  [426,[[4260,1495],[4261,1496],[4262,1497],[4263,1498],[4264,1499],[4265,1500],[4266,1501],[4267,1502],[4268,1503],[4269,1504]]],
  [433,[[4330,1565],[4331,1566],[4332,1567],[4333,1568],[4334,1569],[4335,1570],[4336,1571],[4337,1572],[4338,1573],[4339,1574]]],
  [434,[[4340,1575],[4341,1576],[4342,1577],[4343,1578],[4344,1579],[4345,1580],[4346,1581],[4347,1582],[4348,1583],[4349,1584]]],
  [437,[[4370,1605],[4371,1606],[4372,1607],[4373,1608],[4374,1609],[4375,1610],[4376,1611],[4377,1612],[4378,1613],[4379,1614]]],
  [438,[[4380,1615],[4381,1616],[4382,1617],[4383,1618],[4384,1619],[4385,1620],[4386,1621],[4387,1622],[4388,1623],[4389,1624]]],
  [505,[[5050,1775],[5051,1776],[5052,1777],[5053,1778],[5054,1779],[5055,1780],[5056,1781],[5057,1782],[5058,1783],[5059,1784]]],
  [522,[[5220,1930],[5221,1931],[5222,1932],[5223,1933],[5224,1934],[5225,1935],[5226,1936],[5227,1937],[5228,1938],[5229,1939]]],
  [529,[[5290,2030],[5291,2031],[5292,2032],[5293,2033],[5294,2034],[5295,2035],[5296,2036],[5297,2037],[5298,2038],[5299,2039]]],
  [536,[[5360,2100],[5361,2101],[5362,2102],[5363,2103],[5364,2104],[5365,2105],[5366,2106],[5367,2107],[5368,2108],[5369,2109]]],
  [537,[[5370,2110],[5371,2111],[5372,2112],[5373,2113],[5374,2114],[5375,2115],[5376,2116],[5377,2117],[5378,2118],[5379,2119]]],
  [540,[[5400,2140],[5401,2141],[5402,2142],[5403,2143],[5404,2144],[5405,2145],[5406,2146],[5407,2147],[5408,2148],[5409,2149]]],
  [541,[[5410,2150],[5411,2151],[5412,2152],[5413,2153],[5414,2154],[5415,2155],[5416,2156],[5417,2157],[5418,2158],[5419,2159]]],
  [605,[[6050,2310],[6051,2311],[6052,2312],[6053,2313],[6054,2314],[6055,2315],[6056,2316],[6057,2317],[6058,2318],[6059,2319]]],
  [622,[[6220,2465],[6221,2466],[6222,2467],[6223,2468],[6224,2469],[6225,2470],[6226,2471],[6227,2472],[6228,2473],[6229,2474]]],
  [623,[[6230,2475],[6231,2476],[6232,2477],[6233,2478],[6234,2479],[6235,2480],[6236,2481],[6237,2482],[6238,2483],[6239,2484]]],
  [629,[[6290,2565],[6291,2566],[6292,2567],[6293,2568],[6294,2569],[6295,2570],[6296,2571],[6297,2572],[6298,2573],[6299,2574]]],
  [630,[[6300,2575],[6301,2576],[6302,2577],[6303,2578],[6304,2579],[6305,2580],[6306,2581],[6307,2582],[6308,2583],[6309,2584]]],
  [631,[[6310,2585],[6311,2586],[6312,2587],[6313,2588],[6314,2589],[6315,2590],[6316,2591],[6317,2592],[6318,2593],[6319,2594]]],
  [638,[[6380,2655],[6381,2656],[6382,2657],[6383,2658],[6384,2659],[6385,2660],[6386,2661],[6387,2662],[6388,2663],[6389,2664]]],
  [639,[[6390,2665],[6391,2666],[6392,2667],[6393,2668],[6394,2669],[6395,2670],[6396,2671],[6397,2672],[6398,2673],[6399,2674]]],
  [640,[[6400,2675],[6401,2676],[6402,2677],[6403,2678],[6404,2679],[6405,2680],[6406,2681],[6407,2682],[6408,2683],[6409,2684]]],
  [645,[[6450,2725],[6451,2726],[6452,2727],[6453,2728],[6454,2729],[6455,2730],[6456,2731],[6457,2732],[6458,2733],[6459,2734]]],
  [646,[[6460,2735],[6461,2736],[6462,2737],[6463,2738],[6464,2739],[6465,2740],[6466,2741],[6467,2742],[6468,2743],[6469,2744]]],
  [647,[[6470,2745],[6471,2746],[6472,2747],[6473,2748],[6474,2749],[6475,2750],[6476,2751],[6477,2752],[6478,2753],[6479,2754]]],
]);
const SPECIFIC_PATH = 'evidence/source/configdata/soldier-training-tech-classification-soldier-specific-pilot5.v1.json';
const SPECIFIC_SHA256 = '9bc1717b0d5726a3af909b348301aaeaefa1286efed23b0285a63eab508f5886';
const SPECIFIC_CLASS = 'SOLDIER_SPECIFIC_PROGRESSION';
const SPECIFIC_EXPECTED = new Map([
  [106,{"soldierIds":[201],"sourceRow":5,"fks":[[1060,40],[1061,41],[1062,42],[1063,43],[1064,44]]}],
  [206,{"soldierIds":[101],"sourceRow":45,"fks":[[2060,455],[2061,456],[2062,457],[2063,458],[2064,459]]}],
  [306,{"soldierIds":[301],"sourceRow":84,"fks":[[3060,865],[3061,866],[3062,867],[3063,868],[3064,869]]}],
  [406,{"soldierIds":[501],"sourceRow":123,"fks":[[4060,1275],[4061,1276],[4062,1277],[4063,1278],[4064,1279]]}],
  [513,{"soldierIds":[1100],"sourceRow":180,"fks":[[5130,1845],[5131,1846],[5132,1847],[5133,1848],[5134,1849]]}],
]);
const SPECIFIC_FOLLOWUP_PATH = 'evidence/source/configdata/soldier-training-tech-classification-soldier-specific-followup22.v1.json';
const SPECIFIC_FOLLOWUP_SHA256 = 'adcc3a3e22b2a3f5f569b7e88c67c18380d7d401f148ad4060947d58672948a9';
const SPECIFIC_FOLLOWUP_EXPECTED = new Map([
  [112,{"soldierIds":[234],"sourceRow":11,"fks":[[1120,105],[1121,106],[1122,107],[1123,108],[1124,109]]}],
  [113,{"soldierIds":[213],"sourceRow":12,"fks":[[1130,110],[1131,111],[1132,112],[1133,113],[1134,114]]}],
  [114,{"soldierIds":[228],"sourceRow":13,"fks":[[1140,115],[1141,116],[1142,117],[1143,118],[1144,119]]}],
  [212,{"soldierIds":[103],"sourceRow":51,"fks":[[2120,520],[2121,521],[2122,522],[2123,523],[2124,524]]}],
  [213,{"soldierIds":[104],"sourceRow":52,"fks":[[2130,525],[2131,526],[2132,527],[2133,528],[2134,529]]}],
  [312,{"soldierIds":[304],"sourceRow":90,"fks":[[3120,930],[3121,931],[3122,932],[3123,933],[3124,934]]}],
  [313,{"soldierIds":[323],"sourceRow":91,"fks":[[3130,935],[3131,936],[3132,937],[3133,938],[3134,939]]}],
  [407,{"soldierIds":[401],"sourceRow":124,"fks":[[4070,1280],[4071,1281],[4072,1282],[4073,1283],[4074,1284]]}],
  [414,{"soldierIds":[407],"sourceRow":131,"fks":[[4140,1355],[4141,1356],[4142,1357],[4143,1358],[4144,1359]]}],
  [415,{"soldierIds":[416],"sourceRow":132,"fks":[[4150,1360],[4151,1361],[4152,1362],[4153,1363],[4154,1364]]}],
  [416,{"soldierIds":[503],"sourceRow":133,"fks":[[4160,1365],[4161,1366],[4162,1367],[4163,1368],[4164,1369]]}],
  [506,{"soldierIds":[601],"sourceRow":173,"fks":[[5060,1785],[5061,1786],[5062,1787],[5063,1788],[5064,1789]]}],
  [511,{"soldierIds":[604],"sourceRow":178,"fks":[[5110,1835],[5111,1836],[5112,1837],[5113,1838],[5114,1839]]}],
  [512,{"soldierIds":[603],"sourceRow":179,"fks":[[5120,1840],[5121,1841],[5122,1842],[5123,1843],[5124,1844]]}],
  [519,{"soldierIds":[1108],"sourceRow":186,"fks":[[5190,1910],[5191,1911],[5192,1912],[5193,1913],[5194,1914]]}],
  [520,{"soldierIds":[628],"sourceRow":187,"fks":[[5200,1915],[5201,1916],[5202,1917],[5203,1918],[5204,1919]]}],
  [606,{"soldierIds":[801],"sourceRow":226,"fks":[[6060,2320],[6061,2321],[6062,2322],[6063,2323],[6064,2324]]}],
  [612,{"soldierIds":[1012],"sourceRow":232,"fks":[[6120,2380],[6121,2381],[6122,2382],[6123,2383],[6124,2384]]}],
  [613,{"soldierIds":[808],"sourceRow":233,"fks":[[6130,2385],[6131,2386],[6132,2387],[6133,2388],[6134,2389]]}],
  [614,{"soldierIds":[1003],"sourceRow":234,"fks":[[6140,2390],[6141,2391],[6142,2392],[6143,2393],[6144,2394]]}],
  [620,{"soldierIds":[618],"sourceRow":240,"fks":[[6200,2455],[6201,2456],[6202,2457],[6203,2458],[6204,2459]]}],
  [621,{"soldierIds":[619],"sourceRow":241,"fks":[[6210,2460],[6211,2461],[6212,2462],[6213,2463],[6214,2464]]}],
]);
const GROWTH_PATH = 'evidence/source/configdata/soldier-training-tech-classification-soldier-growth-pilot5.v1.json';
const GROWTH_SHA256 = 'ba83f709222c37efa2ecb4753de0a4cdaf0f1db0cbb14ef91a118f7e13b92cf2';
const GROWTH_CLASS = 'SOLDIER_GROWTH';
const GROWTH_EXPECTED = new Map([
  [107,{"soldierIds":[202],"sourceRow":6,"fks":[[1070,45],[1071,46],[1072,47],[1073,48],[1074,49],[1075,50],[1076,51],[1077,52],[1078,53],[1079,54]]}],
  [108,{"soldierIds":[210,5210],"sourceRow":7,"fks":[[1080,55],[1081,56],[1082,57],[1083,58],[1084,59],[1085,60],[1086,61],[1087,62],[1088,63],[1089,64]]}],
  [115,{"soldierIds":[237,5237],"sourceRow":14,"fks":[[1150,120],[1151,121],[1152,122],[1153,123],[1154,124],[1155,125],[1156,126],[1157,127],[1158,128],[1159,129]]}],
  [124,{"soldierIds":[219],"sourceRow":23,"fks":[[1240,245],[1241,246],[1242,247],[1243,248],[1244,249],[1245,250],[1246,251],[1247,252],[1248,253],[1249,254]]}],
  [609,{"soldierIds":[812,5812],"sourceRow":229,"fks":[[6090,2345],[6091,2346],[6092,2347],[6093,2348],[6094,2349],[6095,2350],[6096,2351],[6097,2352],[6098,2353],[6099,2354]]}],
]);
const LABEL = 'COMMON_STAT';

function assertKeys(value, expected, diagnostic) {
  assert.ok(value && typeof value === 'object' && !Array.isArray(value), diagnostic);
  assert.deepEqual(Object.keys(value).sort(), [...expected].sort(), diagnostic);
}

export function parseClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, EVIDENCE_SHA256);
}

export function parseFollowupClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, FOLLOWUP_SHA256);
}

export function parseCrossArmyClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, CROSS_ARMY_SHA256);
}

export function parseResidualClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, RESIDUAL_SHA256);
}

export function parsePassiveClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, PASSIVE_SHA256);
}

export function parsePassiveFollowupClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, PASSIVE_FOLLOWUP_SHA256);
}

export function parseSpecificClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, SPECIFIC_SHA256);
}

export function parseSpecificFollowupClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, SPECIFIC_FOLLOWUP_SHA256);
}

export function parseGrowthClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, GROWTH_SHA256);
}

function parsePinnedClassificationEvidence(bytes, expectedSha256) {
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  assert.equal(sha256, expectedSha256, 'classification evidence digest');
  return JSON.parse(bytes);
}

export function validateTrainingTechClassifications(owner, evidence) {
  validateCohort(owner, evidence, EXPECTED_TECH_IDS, EVIDENCE_PATH);
}

export function validateTrainingTechClassificationCohorts(owner, pilot, followup) {
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  assert.deepEqual(owner.records.map(record => record?.techId), [...EXPECTED_TECH_IDS, ...FOLLOWUP_TECH_IDS],
    'classification admission complete ordered IDs');
  validateTrainingTechClassifications({ ...owner, records: owner.records.slice(0, EXPECTED_TECH_IDS.length) }, pilot);
  validateCohort({ ...owner, records: owner.records.slice(EXPECTED_TECH_IDS.length) },
    followup, FOLLOWUP_TECH_IDS, FOLLOWUP_PATH);
}

export function validateTrainingTechClassificationAdmission(owner, pilot, followup, crossArmy) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  const historicalIds = [...EXPECTED_TECH_IDS, ...FOLLOWUP_TECH_IDS];
  assert.deepEqual(owner.records.map(record => record?.techId), [...historicalIds, ...CROSS_ARMY_TECH_IDS],
    'classification admission complete ordered IDs');
  validateTrainingTechClassificationCohorts(
    { ...owner, records: owner.records.slice(0, historicalIds.length) }, pilot, followup);
  validateCohort({ ...owner, records: owner.records.slice(historicalIds.length) },
    crossArmy, CROSS_ARMY_TECH_IDS, CROSS_ARMY_PATH, CROSS_ARMY_EXPECTED);
}

export function validateTrainingTechClassificationFullAdmission(owner, pilot, followup, crossArmy, residual) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  const previouslyAdmitted = [...EXPECTED_TECH_IDS, ...FOLLOWUP_TECH_IDS, ...CROSS_ARMY_TECH_IDS];
  assert.deepEqual(owner.records.map(record => record?.techId), [...previouslyAdmitted, ...RESIDUAL_TECH_IDS],
    'classification full admission complete ordered IDs');
  validateTrainingTechClassificationAdmission(
    { ...owner, records: owner.records.slice(0, previouslyAdmitted.length) }, pilot, followup, crossArmy);
  validateCohort({ ...owner, records: owner.records.slice(previouslyAdmitted.length) },
    residual, RESIDUAL_TECH_IDS, RESIDUAL_PATH, RESIDUAL_EXPECTED);
}

export function validateTrainingTechClassificationPassivePilot(owner, pilot, followup, crossArmy, residual, passive) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  const priorIds = [...EXPECTED_TECH_IDS, ...FOLLOWUP_TECH_IDS, ...CROSS_ARMY_TECH_IDS, ...RESIDUAL_TECH_IDS];
  assert.deepEqual(owner.records.map(record => record?.techId), [...priorIds, ...PASSIVE_IDS],
    'classification passive admission complete ordered IDs');
  validateTrainingTechClassificationFullAdmission(
    { ...owner, records: owner.records.slice(0, priorIds.length) }, pilot, followup, crossArmy, residual);
  validateCohort({ ...owner, records: owner.records.slice(priorIds.length) },
    passive, PASSIVE_IDS, PASSIVE_PATH, PASSIVE_EXPECTED_ARMIES, PASSIVE_CLASS, 3);
  validatePassivePhysicalReferences(passive.records, PASSIVE_SOURCE_ROWS, PASSIVE_ORDERED_FKS);
}

export function validateTrainingTechClassificationPassiveFollowup(owner, pilot, followup, crossArmy, residual, passive, passiveFollowup) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  const priorIds = [...EXPECTED_TECH_IDS, ...FOLLOWUP_TECH_IDS, ...CROSS_ARMY_TECH_IDS, ...RESIDUAL_TECH_IDS, ...PASSIVE_IDS];
  assert.deepEqual(owner.records.map(record => record?.techId), [...priorIds, ...PASSIVE_FOLLOWUP_IDS],
    'classification passive followup complete ordered IDs');
  validateTrainingTechClassificationPassivePilot(
    { ...owner, records: owner.records.slice(0, priorIds.length) }, pilot, followup, crossArmy, residual, passive);
  validateCohort({ ...owner, records: owner.records.slice(priorIds.length) },
    passiveFollowup, PASSIVE_FOLLOWUP_IDS, PASSIVE_FOLLOWUP_PATH, PASSIVE_FOLLOWUP_ARMIES, PASSIVE_CLASS, 3);
  validatePassivePhysicalReferences(passiveFollowup.records, PASSIVE_FOLLOWUP_SOURCE_ROWS, PASSIVE_FOLLOWUP_ORDERED_FKS);
}

function validatePassivePhysicalReferences(records, physicalRows, orderedFks) {
  for (const record of records) {
    assertKeys(record, ['techId', 'sourceRow', 'techType', 'armyIds', 'label', 'levelRefs'],
      'classification passive proof fields');
    assert.equal(record.sourceRow, physicalRows.get(record.techId), 'classification passive physical Tech row');
    assert.ok(Array.isArray(record.levelRefs), 'classification passive ordered physical FK');
    for (const fk of record.levelRefs) {
      assertKeys(fk, ['id', 'rawRow'], 'classification passive FK fields');
    }
    assert.deepEqual(record.levelRefs.map(fk => [fk.id, fk.rawRow]), orderedFks.get(record.techId),
      'classification passive ordered physical FK');
  }
}

function validateCohort(owner, evidence, ids, path, expectedArmyById, label = LABEL, techType = 1) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.equal(owner.schemaVersion, 1, 'classification owner schema');
  assert.equal(owner.scope, 'INTERNAL_SOURCE_CLASSIFICATION_ONLY', 'classification owner scope');
  assert.ok(Array.isArray(owner.records), 'classification owner records');
  assert.deepEqual(owner.records.map(record => record?.techId), ids,
    'classification admission ordered IDs');
  assert.ok(Array.isArray(evidence.records), 'classification proof records');
  assert.deepEqual(evidence.records.map(record => record?.techId), ids,
    'classification proof ordered IDs');

  for (const [index, record] of owner.records.entries()) {
    const source = evidence.records[index];
    assertKeys(record, ['techId', 'armyIds', 'classification', 'provenance'], 'classification record fields');
    assert.equal(source.techType, techType, 'classification proof TechType');
    assert.equal(source.label, label, 'classification proof label');
    const expectedArmy = expectedArmyById === undefined ? [1] : expectedArmyById.get(record.techId);
    assert.ok(Array.isArray(expectedArmy), 'classification proof Army admission');
    assert.deepEqual(source.armyIds, expectedArmy, 'classification proof Army');
    assert.deepEqual(record.armyIds, source.armyIds, 'classification owner Army');
    assert.equal(record.classification, source.label, 'classification owner label');
    assert.equal(record.provenance, `${path}#techId=${record.techId}`, 'classification source link');
  }
}

export function validateTrainingTechClassificationSpecificPilot(owner, pilot, followup, crossArmy, residual, passive, passiveFollowup,
  specific, soldiers) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  const priorIds = [...EXPECTED_TECH_IDS, ...FOLLOWUP_TECH_IDS, ...CROSS_ARMY_TECH_IDS, ...RESIDUAL_TECH_IDS,
    ...PASSIVE_IDS, ...PASSIVE_FOLLOWUP_IDS];
  const ids = [...SPECIFIC_EXPECTED.keys()];
  assert.deepEqual(owner.records.map(row => row?.techId), [...priorIds, ...ids], 'classification specific admission ordered IDs');
  validateTrainingTechClassificationPassiveFollowup({ ...owner, records: owner.records.slice(0, priorIds.length) },
    pilot, followup, crossArmy, residual, passive, passiveFollowup);
  validateSpecificRecords(owner.records.slice(priorIds.length), specific, soldiers, SPECIFIC_EXPECTED, SPECIFIC_PATH);
}

export function validateTrainingTechClassificationSpecificFollowup(owner, pilot, followup, crossArmy, residual, passive, passiveFollowup,
  specific, specificFollowup, soldiers) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  const priorIds = [...EXPECTED_TECH_IDS, ...FOLLOWUP_TECH_IDS, ...CROSS_ARMY_TECH_IDS, ...RESIDUAL_TECH_IDS,
    ...PASSIVE_IDS, ...PASSIVE_FOLLOWUP_IDS, ...SPECIFIC_EXPECTED.keys()];
  const additionalIds = [...SPECIFIC_FOLLOWUP_EXPECTED.keys()];
  assert.deepEqual(owner.records.map(row => row?.techId), [...priorIds, ...additionalIds], 'classification specific followup admission ordered IDs');
  validateTrainingTechClassificationSpecificPilot({ ...owner, records: owner.records.slice(0, priorIds.length) },
    pilot, followup, crossArmy, residual, passive, passiveFollowup, specific, soldiers);
  validateSpecificRecords(owner.records.slice(priorIds.length), specificFollowup, soldiers, SPECIFIC_FOLLOWUP_EXPECTED, SPECIFIC_FOLLOWUP_PATH);
}

function validateSpecificRecords(records, specific, soldiers, expectedById, path) {
  const ids = [...expectedById.keys()];
  assert.ok(Array.isArray(specific?.records), 'classification specific source records');
  assert.deepEqual(specific.records.map(row => row?.techId), ids, 'classification specific source ordered IDs');
  assert.ok(Array.isArray(soldiers?.records), 'classification specific Soldier authority records');
  for (const [index, record] of records.entries()) {
    const source = specific.records[index];
    const expected = expectedById.get(record.techId);
    assertKeys(record, ['techId', 'soldierIds', 'classification', 'provenance'], 'classification specific owner fields');
    assertKeys(source, ['techId', 'sourceRow', 'techType', 'soldierIds', 'label', 'levelRefs'], 'classification specific proof fields');
    assert.equal(source.techType, 2, 'classification specific proof TechType');
    assert.equal(source.label, SPECIFIC_CLASS, 'classification specific proof label');
    assert.equal(record.classification, SPECIFIC_CLASS, 'classification specific owner label');
    assert.equal(source.sourceRow, expected.sourceRow, 'classification specific physical Tech row');
    assert.deepEqual(source.soldierIds, expected.soldierIds, 'classification specific source Soldier');
    assert.deepEqual(record.soldierIds, source.soldierIds, 'classification specific owner Soldier');
    for (const soldierId of record.soldierIds) {
      assert.equal(soldiers.records.filter(row => row.entity === 'Soldier' && row.variant === 'NORMAL' && row.id === soldierId).length,
        1, 'classification specific unique NORMAL Soldier authority');
    }
    assert.equal(record.provenance, `${path}#techId=${record.techId}`, 'classification specific source link');
    assert.ok(Array.isArray(source.levelRefs), 'classification specific ordered physical FK');
    for (const fk of source.levelRefs) assertKeys(fk, ['id', 'rawRow'], 'classification specific FK fields');
    assert.deepEqual(source.levelRefs.map(fk => [fk.id, fk.rawRow]), expected.fks, 'classification specific ordered physical FK');
  }
}

export function validateTrainingTechClassificationGrowthPilot(owner, pilot, followup, crossArmy, residual, passive, passiveFollowup,
  specific, specificFollowup, growth, soldiers, spRelations) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  const priorIds = [...EXPECTED_TECH_IDS, ...FOLLOWUP_TECH_IDS, ...CROSS_ARMY_TECH_IDS, ...RESIDUAL_TECH_IDS,
    ...PASSIVE_IDS, ...PASSIVE_FOLLOWUP_IDS, ...SPECIFIC_EXPECTED.keys(), ...SPECIFIC_FOLLOWUP_EXPECTED.keys()];
  const ids = [...GROWTH_EXPECTED.keys()];
  assert.deepEqual(owner.records.map(row => row?.techId), [...priorIds, ...ids], 'classification growth admission ordered IDs');
  validateTrainingTechClassificationSpecificFollowup({ ...owner, records: owner.records.slice(0, priorIds.length) },
    pilot, followup, crossArmy, residual, passive, passiveFollowup, specific, specificFollowup, soldiers);
  assert.ok(Array.isArray(growth?.records), 'classification growth source records');
  assert.deepEqual(growth.records.map(row => row?.techId), ids, 'classification growth source ordered IDs');
  assert.ok(Array.isArray(soldiers?.records) && Array.isArray(spRelations?.records), 'classification growth target authority records');
  for (const [index, record] of owner.records.slice(priorIds.length).entries()) {
    const source = growth.records[index];
    const expected = GROWTH_EXPECTED.get(record.techId);
    assertKeys(record, ['techId', 'soldierIds', 'classification', 'provenance'], 'classification growth owner fields');
    assertKeys(source, ['techId', 'sourceRow', 'techType', 'soldierIds', 'label', 'levelRefs'], 'classification growth proof fields');
    assert.equal(source.techType, 2, 'classification growth proof TechType');
    assert.equal(source.label, GROWTH_CLASS, 'classification growth proof label');
    assert.equal(record.classification, GROWTH_CLASS, 'classification growth owner label');
    assert.equal(source.sourceRow, expected.sourceRow, 'classification growth physical Tech row');
    assert.deepEqual(source.soldierIds, expected.soldierIds, 'classification growth source Soldier order');
    assert.deepEqual(record.soldierIds, source.soldierIds, 'classification growth owner Soldier order');
    const [normalId, ...spIds] = record.soldierIds;
    assert.equal(soldiers.records.filter(s => s.entity === 'Soldier' && s.variant === 'NORMAL' && s.id === normalId).length,
      1, 'classification growth unique NORMAL Soldier authority');
    for (const spId of spIds) {
      assert.equal(soldiers.records.filter(s => s.entity === 'Soldier' && s.variant === 'SP' && s.id === spId).length,
        1, 'classification growth unique SP Soldier authority');
      const matches = spRelations.records.filter(relation => relation.spSoldierId === spId);
      assert.deepEqual(matches.map(relation => relation.normalSoldierId), [normalId], 'classification growth direct SP relation');
    }
    assert.equal(record.provenance, `${GROWTH_PATH}#techId=${record.techId}`, 'classification growth source link');
    assert.ok(Array.isArray(source.levelRefs), 'classification growth ordered physical FK');
    for (const fk of source.levelRefs) assertKeys(fk, ['id', 'rawRow'], 'classification growth FK fields');
    assert.deepEqual(source.levelRefs.map(fk => [fk.id, fk.rawRow]), expected.fks, 'classification growth ordered physical FK');
  }
}

function load(relativePath) {
  return readFileSync(new URL(`../${relativePath}`, import.meta.url));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const owner = JSON.parse(load(OWNER_PATH));
  const pilot = parseClassificationEvidence(load(EVIDENCE_PATH));
  const followup = parseFollowupClassificationEvidence(load(FOLLOWUP_PATH));
  const crossArmy = parseCrossArmyClassificationEvidence(load(CROSS_ARMY_PATH));
  const residual = parseResidualClassificationEvidence(load(RESIDUAL_PATH));
  const passive = parsePassiveClassificationEvidence(load(PASSIVE_PATH));
  const passiveFollowup = parsePassiveFollowupClassificationEvidence(load(PASSIVE_FOLLOWUP_PATH));
  const specific = parseSpecificClassificationEvidence(load(SPECIFIC_PATH));
  const soldiers = JSON.parse(load('canonical/soldiers.v1.json'));
  const specificFollowup = parseSpecificFollowupClassificationEvidence(load(SPECIFIC_FOLLOWUP_PATH));
  const growth = parseGrowthClassificationEvidence(load(GROWTH_PATH));
  const spRelations = JSON.parse(load('canonical/sp-soldier-normal-relations.v1.json'));
  validateTrainingTechClassificationGrowthPilot(owner, pilot, followup, crossArmy, residual, passive, passiveFollowup,
    specific, specificFollowup, growth, soldiers, spRelations);
  console.log('TrainingTech classification admission validated (162 internal records)');
}
