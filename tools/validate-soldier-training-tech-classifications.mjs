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
const GROWTH_FOLLOWUP_PATH = 'evidence/source/configdata/soldier-training-tech-classification-soldier-growth-first65.v1.json';
const GROWTH_FOLLOWUP_SHA256 = 'c768aa121dc42c286f08bf85559e1f597337095c82ccd05034d0f2666af72a8f';
const GROWTH_FOLLOWUP_EXPECTED = new Map([
  [116,{"soldierIds":[216,5216],"sourceRow":15,"fks":[[1160,130],[1161,131],[1162,132],[1163,133],[1164,134],[1165,135],[1166,136],[1167,137],[1168,138],[1169,139]]}],
  [117,{"soldierIds":[231,5231],"sourceRow":16,"fks":[[1170,140],[1171,141],[1172,142],[1173,143],[1174,144],[1175,145],[1176,146],[1177,147],[1178,148],[1179,149]]}],
  [125,{"soldierIds":[203,5203],"sourceRow":24,"fks":[[1250,255],[1251,256],[1252,257],[1253,258],[1254,259],[1255,260],[1256,261],[1257,262],[1258,263],[1259,264]]}],
  [126,{"soldierIds":[225,5225],"sourceRow":25,"fks":[[1260,265],[1261,266],[1262,267],[1263,268],[1264,269],[1265,270],[1266,271],[1267,272],[1268,273],[1269,274]]}],
  [132,{"soldierIds":[244,5244],"sourceRow":31,"fks":[[1320,325],[1321,326],[1322,327],[1323,328],[1324,329],[1325,330],[1326,331],[1327,332],[1328,333],[1329,334]]}],
  [133,{"soldierIds":[245,5245],"sourceRow":32,"fks":[[1330,335],[1331,336],[1332,337],[1333,338],[1334,339],[1335,340],[1336,341],[1337,342],[1338,343],[1339,344]]}],
  [135,{"soldierIds":[246],"sourceRow":34,"fks":[[1350,355],[1351,356],[1352,357],[1353,358],[1354,359],[1355,360],[1356,361],[1357,362],[1358,363],[1359,364]]}],
  [136,{"soldierIds":[247],"sourceRow":35,"fks":[[1360,365],[1361,366],[1362,367],[1363,368],[1364,369],[1365,370],[1366,371],[1367,372],[1368,373],[1369,374]]}],
  [137,{"soldierIds":[248,5248],"sourceRow":36,"fks":[[1370,375],[1371,376],[1372,377],[1373,378],[1374,379],[1375,380],[1376,381],[1377,382],[1378,383],[1379,384]]}],
  [138,{"soldierIds":[249],"sourceRow":37,"fks":[[1380,385],[1381,386],[1382,387],[1383,388],[1384,389],[1385,390],[1386,391],[1387,392],[1388,393],[1389,394]]}],
  [139,{"soldierIds":[250],"sourceRow":38,"fks":[[1390,395],[1391,396],[1392,397],[1393,398],[1394,399],[1395,400],[1396,401],[1397,402],[1398,403],[1399,404]]}],
  [140,{"soldierIds":[251],"sourceRow":39,"fks":[[1400,405],[1401,406],[1402,407],[1403,408],[1404,409],[1405,410],[1406,411],[1407,412],[1408,413],[1409,414]]}],
  [207,{"soldierIds":[102],"sourceRow":46,"fks":[[2070,460],[2071,461],[2072,462],[2073,463],[2074,464],[2075,465],[2076,466],[2077,467],[2078,468],[2079,469]]}],
  [208,{"soldierIds":[106],"sourceRow":47,"fks":[[2080,470],[2081,471],[2082,472],[2083,473],[2084,474],[2085,475],[2086,476],[2087,477],[2088,478],[2089,479]]}],
  [214,{"soldierIds":[121,5121],"sourceRow":53,"fks":[[2140,530],[2141,531],[2142,532],[2143,533],[2144,534],[2145,535],[2146,536],[2147,537],[2148,538],[2149,539]]}],
  [215,{"soldierIds":[105],"sourceRow":54,"fks":[[2150,540],[2151,541],[2152,542],[2153,543],[2154,544],[2155,545],[2156,546],[2157,547],[2158,548],[2159,549]]}],
  [216,{"soldierIds":[112],"sourceRow":55,"fks":[[2160,550],[2161,551],[2162,552],[2163,553],[2164,554],[2165,555],[2166,556],[2167,557],[2168,558],[2169,559]]}],
  [223,{"soldierIds":[115,5115],"sourceRow":62,"fks":[[2230,655],[2231,656],[2232,657],[2233,658],[2234,659],[2235,660],[2236,661],[2237,662],[2238,663],[2239,664]]}],
  [224,{"soldierIds":[118,5118],"sourceRow":63,"fks":[[2240,665],[2241,666],[2242,667],[2243,668],[2244,669],[2245,670],[2246,671],[2247,672],[2248,673],[2249,674]]}],
  [230,{"soldierIds":[128],"sourceRow":69,"fks":[[2300,725],[2301,726],[2302,727],[2303,728],[2304,729],[2305,730],[2306,731],[2307,732],[2308,733],[2309,734]]}],
  [231,{"soldierIds":[129,5129],"sourceRow":70,"fks":[[2310,735],[2311,736],[2312,737],[2313,738],[2314,739],[2315,740],[2316,741],[2317,742],[2318,743],[2319,744]]}],
  [233,{"soldierIds":[130,5130],"sourceRow":72,"fks":[[2330,755],[2331,756],[2332,757],[2333,758],[2334,759],[2335,760],[2336,761],[2337,762],[2338,763],[2339,764]]}],
  [234,{"soldierIds":[131],"sourceRow":73,"fks":[[2340,765],[2341,766],[2342,767],[2343,768],[2344,769],[2345,770],[2346,771],[2347,772],[2348,773],[2349,774]]}],
  [235,{"soldierIds":[132,5132],"sourceRow":74,"fks":[[2350,775],[2351,776],[2352,777],[2353,778],[2354,779],[2355,780],[2356,781],[2357,782],[2358,783],[2359,784]]}],
  [236,{"soldierIds":[133],"sourceRow":75,"fks":[[2360,785],[2361,786],[2362,787],[2363,788],[2364,789],[2365,790],[2366,791],[2367,792],[2368,793],[2369,794]]}],
  [237,{"soldierIds":[134],"sourceRow":76,"fks":[[2370,795],[2371,796],[2372,797],[2373,798],[2374,799],[2375,800],[2376,801],[2377,802],[2378,803],[2379,804]]}],
  [238,{"soldierIds":[135],"sourceRow":77,"fks":[[2380,805],[2381,806],[2382,807],[2383,808],[2384,809],[2385,810],[2386,811],[2387,812],[2388,813],[2389,814]]}],
  [307,{"soldierIds":[302],"sourceRow":85,"fks":[[3070,870],[3071,871],[3072,872],[3073,873],[3074,874],[3075,875],[3076,876],[3077,877],[3078,878],[3079,879]]}],
  [308,{"soldierIds":[308,5308],"sourceRow":86,"fks":[[3080,880],[3081,881],[3082,882],[3083,883],[3084,884],[3085,885],[3086,886],[3087,887],[3088,888],[3089,889]]}],
  [314,{"soldierIds":[311,5311],"sourceRow":92,"fks":[[3140,940],[3141,941],[3142,942],[3143,943],[3144,944],[3145,945],[3146,946],[3147,947],[3148,948],[3149,949]]}],
  [315,{"soldierIds":[326,5326],"sourceRow":93,"fks":[[3150,950],[3151,951],[3152,952],[3153,953],[3154,954],[3155,955],[3156,956],[3157,957],[3158,958],[3159,959]]}],
  [316,{"soldierIds":[314,5314],"sourceRow":94,"fks":[[3160,960],[3161,961],[3162,962],[3163,963],[3164,964],[3165,965],[3166,966],[3167,967],[3168,968],[3169,969]]}],
  [323,{"soldierIds":[317],"sourceRow":101,"fks":[[3230,1065],[3231,1066],[3232,1067],[3233,1068],[3234,1069],[3235,1070],[3236,1071],[3237,1072],[3238,1073],[3239,1074]]}],
  [324,{"soldierIds":[324,5324],"sourceRow":102,"fks":[[3240,1075],[3241,1076],[3242,1077],[3243,1078],[3244,1079],[3245,1080],[3246,1081],[3247,1082],[3248,1083],[3249,1084]]}],
  [325,{"soldierIds":[320,5320],"sourceRow":103,"fks":[[3250,1085],[3251,1086],[3252,1087],[3253,1088],[3254,1089],[3255,1090],[3256,1091],[3257,1092],[3258,1093],[3259,1094]]}],
  [331,{"soldierIds":[333],"sourceRow":109,"fks":[[3310,1145],[3311,1146],[3312,1147],[3313,1148],[3314,1149],[3315,1150],[3316,1151],[3317,1152],[3318,1153],[3319,1154]]}],
  [332,{"soldierIds":[334],"sourceRow":110,"fks":[[3320,1155],[3321,1156],[3322,1157],[3323,1158],[3324,1159],[3325,1160],[3326,1161],[3327,1162],[3328,1163],[3329,1164]]}],
  [333,{"soldierIds":[336],"sourceRow":111,"fks":[[3330,1165],[3331,1166],[3332,1167],[3333,1168],[3334,1169],[3335,1170],[3336,1171],[3337,1172],[3338,1173],[3339,1174]]}],
  [335,{"soldierIds":[337],"sourceRow":113,"fks":[[3350,1185],[3351,1186],[3352,1187],[3353,1188],[3354,1189],[3355,1190],[3356,1191],[3357,1192],[3358,1193],[3359,1194]]}],
  [336,{"soldierIds":[338],"sourceRow":114,"fks":[[3360,1195],[3361,1196],[3362,1197],[3363,1198],[3364,1199],[3365,1200],[3366,1201],[3367,1202],[3368,1203],[3369,1204]]}],
  [337,{"soldierIds":[339],"sourceRow":115,"fks":[[3370,1205],[3371,1206],[3372,1207],[3373,1208],[3374,1209],[3375,1210],[3376,1211],[3377,1212],[3378,1213],[3379,1214]]}],
  [338,{"soldierIds":[340],"sourceRow":116,"fks":[[3380,1215],[3381,1216],[3382,1217],[3383,1218],[3384,1219],[3385,1220],[3386,1221],[3387,1222],[3388,1223],[3389,1224]]}],
  [339,{"soldierIds":[341],"sourceRow":117,"fks":[[3390,1225],[3391,1226],[3392,1227],[3393,1228],[3394,1229],[3395,1230],[3396,1231],[3397,1232],[3398,1233],[3399,1234]]}],
  [408,{"soldierIds":[402,5402],"sourceRow":125,"fks":[[4080,1285],[4081,1286],[4082,1287],[4083,1288],[4084,1289],[4085,1290],[4086,1291],[4087,1292],[4088,1293],[4089,1294]]}],
  [409,{"soldierIds":[502],"sourceRow":126,"fks":[[4090,1295],[4091,1296],[4092,1297],[4093,1298],[4094,1299],[4095,1300],[4096,1301],[4097,1302],[4098,1303],[4099,1304]]}],
  [410,{"soldierIds":[510],"sourceRow":127,"fks":[[4100,1305],[4101,1306],[4102,1307],[4103,1308],[4104,1309],[4105,1310],[4106,1311],[4107,1312],[4108,1313],[4109,1314]]}],
  [417,{"soldierIds":[410,5410],"sourceRow":134,"fks":[[4170,1370],[4171,1371],[4172,1372],[4173,1373],[4174,1374],[4175,1375],[4176,1376],[4177,1377],[4178,1378],[4179,1379]]}],
  [418,{"soldierIds":[419,5419],"sourceRow":135,"fks":[[4180,1380],[4181,1381],[4182,1382],[4183,1383],[4184,1384],[4185,1385],[4186,1386],[4187,1387],[4188,1388],[4189,1389]]}],
  [419,{"soldierIds":[504,5504],"sourceRow":136,"fks":[[4190,1390],[4191,1391],[4192,1392],[4193,1393],[4194,1394],[4195,1395],[4196,1396],[4197,1397],[4198,1398],[4199,1399]]}],
  [427,{"soldierIds":[507,5507],"sourceRow":144,"fks":[[4270,1505],[4271,1506],[4272,1507],[4273,1508],[4274,1509],[4275,1510],[4276,1511],[4277,1512],[4278,1513],[4279,1514]]}],
  [428,{"soldierIds":[403],"sourceRow":145,"fks":[[4280,1515],[4281,1516],[4282,1517],[4283,1518],[4284,1519],[4285,1520],[4286,1521],[4287,1522],[4288,1523],[4289,1524]]}],
  [429,{"soldierIds":[413,5413],"sourceRow":146,"fks":[[4290,1525],[4291,1526],[4292,1527],[4293,1528],[4294,1529],[4295,1530],[4296,1531],[4297,1532],[4298,1533],[4299,1534]]}],
  [435,{"soldierIds":[511,5511],"sourceRow":152,"fks":[[4350,1585],[4351,1586],[4352,1587],[4353,1588],[4354,1589],[4355,1590],[4356,1591],[4357,1592],[4358,1593],[4359,1594]]}],
  [436,{"soldierIds":[420],"sourceRow":153,"fks":[[4360,1595],[4361,1596],[4362,1597],[4363,1598],[4364,1599],[4365,1600],[4366,1601],[4367,1602],[4368,1603],[4369,1604]]}],
  [439,{"soldierIds":[512],"sourceRow":156,"fks":[[4390,1625],[4391,1626],[4392,1627],[4393,1628],[4394,1629],[4395,1630],[4396,1631],[4397,1632],[4398,1633],[4399,1634]]}],
  [440,{"soldierIds":[422,5422],"sourceRow":157,"fks":[[4400,1635],[4401,1636],[4402,1637],[4403,1638],[4404,1639],[4405,1640],[4406,1641],[4407,1642],[4408,1643],[4409,1644]]}],
  [441,{"soldierIds":[423,5423],"sourceRow":158,"fks":[[4410,1645],[4411,1646],[4412,1647],[4413,1648],[4414,1649],[4415,1650],[4416,1651],[4417,1652],[4418,1653],[4419,1654]]}],
  [442,{"soldierIds":[513],"sourceRow":159,"fks":[[4420,1655],[4421,1656],[4422,1657],[4423,1658],[4424,1659],[4425,1660],[4426,1661],[4427,1662],[4428,1663],[4429,1664]]}],
  [443,{"soldierIds":[514,5514],"sourceRow":160,"fks":[[4430,1665],[4431,1666],[4432,1667],[4433,1668],[4434,1669],[4435,1670],[4436,1671],[4437,1672],[4438,1673],[4439,1674]]}],
  [444,{"soldierIds":[424],"sourceRow":161,"fks":[[4440,1675],[4441,1676],[4442,1677],[4443,1678],[4444,1679],[4445,1680],[4446,1681],[4447,1682],[4448,1683],[4449,1684]]}],
  [445,{"soldierIds":[515],"sourceRow":162,"fks":[[4450,1685],[4451,1686],[4452,1687],[4453,1688],[4454,1689],[4455,1690],[4456,1691],[4457,1692],[4458,1693],[4459,1694]]}],
  [446,{"soldierIds":[425],"sourceRow":163,"fks":[[4460,1695],[4461,1696],[4462,1697],[4463,1698],[4464,1699],[4465,1700],[4466,1701],[4467,1702],[4468,1703],[4469,1704]]}],
  [447,{"soldierIds":[426],"sourceRow":164,"fks":[[4470,1705],[4471,1706],[4472,1707],[4473,1708],[4474,1709],[4475,1710],[4476,1711],[4477,1712],[4478,1713],[4479,1714]]}],
  [448,{"soldierIds":[516],"sourceRow":165,"fks":[[4480,1715],[4481,1716],[4482,1717],[4483,1718],[4484,1719],[4485,1720],[4486,1721],[4487,1722],[4488,1723],[4489,1724]]}],
  [449,{"soldierIds":[517],"sourceRow":166,"fks":[[4490,1725],[4491,1726],[4492,1727],[4493,1728],[4494,1729],[4495,1730],[4496,1731],[4497,1732],[4498,1733],[4499,1734]]}],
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

export function parseGrowthFollowupClassificationEvidence(bytes) {
  return parsePinnedClassificationEvidence(bytes, GROWTH_FOLLOWUP_SHA256);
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
  validateGrowthRecords(owner.records.slice(priorIds.length), growth, soldiers, spRelations, GROWTH_EXPECTED, GROWTH_PATH);
}

function validateGrowthRecords(records, growth, soldiers, spRelations, expectedById, evidencePath) {
  const ids = [...expectedById.keys()];
  assert.ok(Array.isArray(growth?.records), 'classification growth source records');
  assert.deepEqual(growth.records.map(row => row?.techId), ids, 'classification growth source ordered IDs');
  assert.ok(Array.isArray(soldiers?.records) && Array.isArray(spRelations?.records), 'classification growth target authority records');
  for (const [index, record] of records.entries()) {
    const source = growth.records[index];
    const expected = expectedById.get(record.techId);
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
    assert.equal(record.provenance, `${evidencePath}#techId=${record.techId}`, 'classification growth source link');
    assert.ok(Array.isArray(source.levelRefs), 'classification growth ordered physical FK');
    for (const fk of source.levelRefs) assertKeys(fk, ['id', 'rawRow'], 'classification growth FK fields');
    assert.deepEqual(source.levelRefs.map(fk => [fk.id, fk.rawRow]), expected.fks, 'classification growth ordered physical FK');
  }
}

export function validateTrainingTechClassificationGrowthFollowup(owner, pilot, followup, crossArmy, residual, passive, passiveFollowup,
  specific, specificFollowup, growth, growthFollowup, soldiers, spRelations) {
  assertKeys(owner, ['schemaVersion', 'scope', 'records'], 'classification owner fields');
  assert.ok(Array.isArray(owner?.records), 'classification owner records');
  const ids = [...GROWTH_FOLLOWUP_EXPECTED.keys()];
  const priorCount = owner.records.length - ids.length;
  validateTrainingTechClassificationGrowthPilot({ ...owner, records: owner.records.slice(0, priorCount) },
    pilot, followup, crossArmy, residual, passive, passiveFollowup, specific, specificFollowup, growth, soldiers, spRelations);
  const records = owner.records.slice(priorCount);
  assert.deepEqual(records.map(row => row?.techId), ids, 'classification growth follow-up admission ordered IDs');
  validateGrowthRecords(records, growthFollowup, soldiers, spRelations, GROWTH_FOLLOWUP_EXPECTED, GROWTH_FOLLOWUP_PATH);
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
  const growthFollowup = parseGrowthFollowupClassificationEvidence(load(GROWTH_FOLLOWUP_PATH));
  validateTrainingTechClassificationGrowthFollowup(owner, pilot, followup, crossArmy, residual, passive, passiveFollowup,
    specific, specificFollowup, growth, growthFollowup, soldiers, spRelations);
  console.log('TrainingTech classification admission validated (227 internal records)');
}
