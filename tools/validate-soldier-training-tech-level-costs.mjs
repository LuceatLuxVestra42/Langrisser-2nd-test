import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const COST_EVIDENCE_PATH = 'evidence/source/configdata/soldier-training-tech-223-level-costs.v1.json';
export const COST_CANONICAL_PATH = 'canonical/soldier-training-tech-level-costs.v1.json';

const EXPECTED_IDS = [2230,2231,2232,2233,2234,2235,2236,2237,2238,2239];
const EXPECTED_SOURCE = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  trainingTechPath: 'data/configdata/ConfigDataTrainingTechInfo.json',
  trainingTechBlob: 'ad8b290f0e34de24b6eab9538894068a06e086d4',
  levelInfoPath: 'data/configdata/ConfigDataTrainingTechLevelInfo.json',
  levelInfoBlob: '30789c3e4fb0d79b56514e720bb71a053df78c72',
  levelInfoSha256: '4d4afb874c0540bf4999cd5aa7c2f8a6ce5d3fa5838a7522c343365e165e8905',
  levelInfoBytes: 1862920,
  levelInfoPopulation: 2945,
};
const TECH_PROJECTION_SHA256 = 'cc42dd3ef0d3867ca3ece5fbcf54e3e600db94b9e241735b354a242668cbb28e';
const COST_PROJECTION_SHA256 = 'f60a7d5150db2e0714f8e0ed704e8f850564af0f059d955c67a12d71fa36d125';
const EXPECTED_SCOPE = {
  sourceScope: 'Pinned CN ConfigData at 6475e63ee23d18adf733756c26a14fa9e3ed662c',
  claim: 'Preserve the two raw cost fields for the ten LevelInfo IDs explicitly referenced by TrainingTech 223.',
  excluded: ['Actual game level mapping','NORMAL/SP application costs','SP slot/application stage','Prerequisite or unlock interpretation','Skill reference semantics','Material item identity','Cumulative costs','Other TrainingTech records'],
};
const EXPECTED_EVIDENCE_SCOPE = {
  claim: 'Preserve the raw LevelupGoldCost and LevelupMaterialsCost fields on the ten LevelInfo records explicitly listed by source TrainingTech 223.',
  admitted: ['TrainingTech 223 source ID and explicit SoldierIDRelated and TechLevelupInfoList fields as selection support','LevelInfo source IDs and raw cost field values, JSON types, field presence, material array order and duplicates'],
  excluded: ['Actual game level mapping','NORMAL/SP cost application','SP slot or application stage','Unlock or prerequisite semantics','SoldierSkillID or SoldierSkillLevelup meaning','Skill effects','Material item identity, names or icons','Cumulative cost calculations','Other TrainingTech records'],
};

const fail = (message) => { throw new Error('Soldier TrainingTech 223 raw cost validation failed: ' + message); };
const check = (condition, message) => { if (!condition) fail(message); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const hashJson = (value) => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
function exactKeys(value, keys, label) {
  check(value && typeof value === 'object' && !Array.isArray(value), label + ' must be an object');
  check(same(Object.keys(value).sort(), [...keys].sort()), label + ' has unexpected or missing fields');
}
function sourceType(value) {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}
function assertFieldState(state, present, value, label) {
  exactKeys(state, ['present','jsonType'], label + ' state');
  check(state.present === present, label + ' presence state mismatch');
  check(state.jsonType === (present ? sourceType(value) : 'absent'), label + ' JSON type state mismatch');
}
function provenance(id) {
  const base = COST_EVIDENCE_PATH + '#LevelInfoID=' + id;
  return {
    sourceCostRecord: base + '/LevelupGoldCost&LevelupMaterialsCost',
    trainingTechLink: COST_EVIDENCE_PATH + '#TrainingTechID=223/TechLevelupInfoList&contains=' + id,
  };
}

export function validateSoldierTrainingTechLevelCosts({ evidence, canonical, soldiers, spRelations }) {
  exactKeys(evidence, ['schemaVersion','responsibility','scope','source','sources','selection','rawLevelInfoCostRecords','interpretation'], 'cost source evidence');
  check(evidence.schemaVersion === 1 && evidence.responsibility === 'soldier-training-tech-level-cost-source-slice', 'evidence owner/schema mismatch');
  check(same(evidence.scope, EXPECTED_EVIDENCE_SCOPE), 'evidence scope or admission boundary changed');
  check(evidence.source?.repository === EXPECTED_SOURCE.repository && evidence.source?.commit === EXPECTED_SOURCE.commit
    && evidence.source?.sourceVersionStatus === 'unknown'
    && evidence.source?.authority === 'PINNED_UNITYDATATOOL_PARSED_CONFIGDATA_SNAPSHOT', 'source identity/scope mismatch');
  const techSource = evidence.sources?.trainingTech;
  const levelSource = evidence.sources?.levelInfo;
  exactKeys(techSource, ['path','gitBlobSha1','locator','sourceBytes','sourceTopLevelRecordCount'], 'TrainingTech source anchor');
  exactKeys(levelSource, ['path','gitBlobSha1','sha256','sourceBytes','sourceTopLevelRecordCount'], 'LevelInfo source anchor');
  check(techSource.path === EXPECTED_SOURCE.trainingTechPath && techSource.gitBlobSha1 === EXPECTED_SOURCE.trainingTechBlob
    && techSource.locator === 'ID=223' && techSource.sourceBytes === 109874 && techSource.sourceTopLevelRecordCount === 287,
    'TrainingTech pinned source anchor mismatch');
  check(levelSource.path === EXPECTED_SOURCE.levelInfoPath && levelSource.gitBlobSha1 === EXPECTED_SOURCE.levelInfoBlob
    && levelSource.sha256 === EXPECTED_SOURCE.levelInfoSha256 && levelSource.sourceBytes === EXPECTED_SOURCE.levelInfoBytes
    && levelSource.sourceTopLevelRecordCount === EXPECTED_SOURCE.levelInfoPopulation, 'LevelInfo pinned source anchor mismatch');

  exactKeys(evidence.selection, ['trainingTechId','trainingTechRecord','levelInfoIds','extractionRule'], 'source selection');
  check(evidence.selection.trainingTechId === 223 && same(evidence.selection.levelInfoIds, EXPECTED_IDS), 'selected source ID set/order mismatch');
  const techRecord = evidence.selection.trainingTechRecord;
  exactKeys(techRecord, ['ID','SoldierIDRelated','TechLevelupInfoList'], 'TrainingTech 223 source projection');
  check(techRecord.ID === 223 && same(techRecord.SoldierIDRelated, [115,5115])
    && same(techRecord.TechLevelupInfoList, EXPECTED_IDS), 'TrainingTech 223 explicit endpoint/link mismatch');
  check(hashJson(techRecord) === TECH_PROJECTION_SHA256, 'TrainingTech selection evidence digest mismatch');

  const raw = evidence.rawLevelInfoCostRecords;
  check(Array.isArray(raw) && raw.length === EXPECTED_IDS.length, 'source cost evidence must contain exactly ten rows');
  for (let i = 0; i < EXPECTED_IDS.length; i++) {
    const row = raw[i], id = EXPECTED_IDS[i];
    exactKeys(row, ['ID','sourceFieldStates','LevelupGoldCost','LevelupMaterialsCost'], 'raw LevelInfo ' + id);
    check(row.ID === id, 'raw LevelInfo source ID/order mismatch at ' + id);
    const states = row.sourceFieldStates;
    exactKeys(states, ['LevelupGoldCost','LevelupMaterialsCost'], 'raw LevelInfo field states ' + id);
    assertFieldState(states.LevelupGoldCost, true, row.LevelupGoldCost, 'LevelInfo ' + id + ' LevelupGoldCost');
    exactKeys(states.LevelupMaterialsCost, ['present','jsonType','items'], 'LevelInfo ' + id + ' LevelupMaterialsCost state');
    check(states.LevelupMaterialsCost.present === true && states.LevelupMaterialsCost.jsonType === 'array', 'LevelInfo ' + id + ' materials presence/type state mismatch');
    check(typeof row.LevelupGoldCost === 'number' && Number.isSafeInteger(row.LevelupGoldCost), 'gold cost must remain a source JSON integer at ' + id);
    check(Array.isArray(row.LevelupMaterialsCost), 'materials field must remain a source array at ' + id);
    const itemStates = states.LevelupMaterialsCost.items;
    check(Array.isArray(itemStates) && itemStates.length === row.LevelupMaterialsCost.length, 'material item state count mismatch at ' + id);
    for (let j = 0; j < row.LevelupMaterialsCost.length; j++) {
      const item = row.LevelupMaterialsCost[j], itemState = itemStates[j];
      exactKeys(item, ['GoodsType','Id','Count'], 'raw LevelInfo ' + id + ' material ' + j);
      exactKeys(itemState, ['GoodsType','Id','Count'], 'raw LevelInfo ' + id + ' material state ' + j);
      for (const key of ['GoodsType','Id','Count']) {
        assertFieldState(itemState[key], true, item[key], 'LevelInfo ' + id + ' material ' + j + ' ' + key);
        check(typeof item[key] === 'number' && Number.isSafeInteger(item[key]), 'material source field must remain a JSON integer at ' + id + '/' + j + '/' + key);
      }
    }
  }
  const projectedCosts = raw.map(({ID,LevelupGoldCost,LevelupMaterialsCost}) => ({ID,LevelupGoldCost,LevelupMaterialsCost}));
  check(hashJson(projectedCosts) === COST_PROJECTION_SHA256, 'raw selected cost projection digest mismatch');
  check(evidence.interpretation?.goldCost?.sourceField === 'LevelupGoldCost'
    && evidence.interpretation.goldCost.meaning === 'Opaque source numeric cost field on the named LevelInfo record only.'
    && evidence.interpretation?.materialsCost?.sourceField === 'LevelupMaterialsCost'
    && evidence.interpretation.materialsCost.meaning === 'Opaque source ordered array of raw GoodsType, Id and Count fields. No item identity semantics asserted.',
    'cost field interpretation boundary changed');
  check(same(evidence.interpretation?.limitations, ['Source Version remains unknown.','Selected raw values are stored as JSON values, so lexical JSON token formatting is not byte-preserved; runtime JSON value and type parity is checked.']),
    'source evidence limitations changed');

  exactKeys(canonical, ['schemaVersion','responsibility','scope','records'], 'cost canonical');
  check(canonical.schemaVersion === 1 && canonical.responsibility === 'soldier-training-tech-level-costs'
    && same(canonical.scope, EXPECTED_SCOPE), 'canonical owner/schema/scope mismatch');
  exactKeys(canonical.scope, ['sourceScope','claim','excluded'], 'canonical scope');
  check(Array.isArray(canonical.records) && canonical.records.length === EXPECTED_IDS.length, 'canonical must contain exactly ten cost rows');
  for (let i = 0; i < EXPECTED_IDS.length; i++) {
    const source = raw[i], row = canonical.records[i], id = EXPECTED_IDS[i];
    exactKeys(row, ['trainingTechId','levelInfoId','levelupGoldCost','levelupMaterialsCost','provenance'], 'canonical LevelInfo ' + id);
    check(row.trainingTechId === 223 && row.levelInfoId === id, 'canonical source key/order mismatch at ' + id);
    check(typeof row.levelupGoldCost === 'number' && same(row.levelupGoldCost, source.LevelupGoldCost), 'canonical gold value/type differs from source at ' + id);
    check(Array.isArray(row.levelupMaterialsCost) && same(row.levelupMaterialsCost, source.LevelupMaterialsCost), 'canonical materials value/type/order differs from source at ' + id);
    check(same(row.provenance, provenance(id)), 'canonical provenance mismatch at ' + id);
  }

  // Description integrity belongs to the description owner, not the raw cost claim.
  check(soldiers?.schemaVersion === 1 && Array.isArray(soldiers.records), 'Soldier identity owner missing');
  for (const [id, variant] of [[115, 'NORMAL'], [5115, 'SP']]) {
    const endpoints = soldiers.records.filter(row => row.entity === 'Soldier' && row.id === id);
    check(endpoints.length === 1 && endpoints[0].variant === variant, 'source endpoint identity context is missing/ambiguous at ' + id);
  }
  check(spRelations?.schemaVersion === 1 && Array.isArray(spRelations.records)
    && spRelations.records.filter(row => row.spSoldierId === 5115).length === 1
    && spRelations.records.find(row => row.spSoldierId === 5115).normalSoldierId === 115,
    'existing explicit SP-to-NORMAL endpoint context is missing/ambiguous');
  return {recordCount:canonical.records.length,levelInfoIds:EXPECTED_IDS,materialRowCount:raw.reduce((sum,row)=>sum+row.LevelupMaterialsCost.length,0)};
}

export const PILOT_PATH = 'evidence/source/configdata/soldier-training-tech-normal-t3-pilot5-level-costs.v1.json';
const PILOT_SCOPE = {
  sourceScope: EXPECTED_SCOPE.sourceScope,
  claim: 'Preserve the two raw cost fields for explicit TrainingTech 223 and five admitted NORMAL T3 source reference lists.',
  excluded: [...EXPECTED_SCOPE.excluded.slice(0, -1), 'TrainingTech records outside the admitted cost slices'],
};
const PILOT_SOURCES = {
  "trainingTech": {
    "repository": "LuceatLuxVestra42/langrisser-future-guide",
    "ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c",
    "path": "data/configdata/ConfigDataTrainingTechInfo.json",
    "bytes": 109874,
    "sha256": "dd871099d14a32be0bb7f0658420a3f1a0190dc32627989f6d7b9c6f63ddc6c2",
    "gitBlob": "ad8b290f0e34de24b6eab9538894068a06e086d4"
  },
  "levelInfo": {
    "repository": "LuceatLuxVestra42/langrisser-future-guide",
    "ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c",
    "path": "data/configdata/ConfigDataTrainingTechLevelInfo.json",
    "bytes": 1862920,
    "sha256": "4d4afb874c0540bf4999cd5aa7c2f8a6ce5d3fa5838a7522c343365e165e8905",
    "gitBlob": "30789c3e4fb0d79b56514e720bb71a053df78c72"
  },
  "soldier": {
    "repository": "LuceatLuxVestra42/langrisser-future-guide",
    "ref": "6475e63ee23d18adf733756c26a14fa9e3ed662c",
    "path": "data/configdata/ConfigDataSoldierInfo.json",
    "bytes": 1078582,
    "sha256": "8a73b178be5b2f15ebcc84e83741d42e242ea4650f1d590fb2c1bcee8b8bbcc4",
    "gitBlob": "23649493c4d4c602e8d990db7bb5fade11747cc3"
  }
};

// Frozen config rows. LevelInfo IDs are explicit TechLevelupInfoList entries, paired
// with their physical LevelInfo rows. Neither list is inferred from an ID sequence.
const PILOT = [
  {soldier:102, soldierRow:2, tech:207, techRow:46, related:[102],
    levels:[[2070,460],[2071,461],[2072,462],[2073,463],[2074,464],[2075,465],[2076,466],[2077,467],[2078,468],[2079,469]]},
  {soldier:105, soldierRow:5, tech:215, techRow:54, related:[105],
    levels:[[2150,540],[2151,541],[2152,542],[2153,543],[2154,544],[2155,545],[2156,546],[2157,547],[2158,548],[2159,549]]},
  {soldier:106, soldierRow:6, tech:208, techRow:47, related:[106],
    levels:[[2080,470],[2081,471],[2082,472],[2083,473],[2084,474],[2085,475],[2086,476],[2087,477],[2088,478],[2089,479]]},
  {soldier:112, soldierRow:8, tech:216, techRow:55, related:[112],
    levels:[[2160,550],[2161,551],[2162,552],[2163,553],[2164,554],[2165,555],[2166,556],[2167,557],[2168,558],[2169,559]]},
  {soldier:118, soldierRow:10, tech:224, techRow:63, related:[118, 5118],
    levels:[[2240,665],[2241,666],[2242,667],[2243,668],[2244,669],[2245,670],[2246,671],[2247,672],[2248,673],[2249,674]]},
];
const LEVELS = PILOT.flatMap(({tech, levels}, selection) =>
  levels.map(([id, physical], offset) => ({tech, id, physical, selection, offset})));

// UTF-8 JSON.stringify of the two arrays alone, without indentation or LF.
// selections: soldierLocator, soldier(ID,Rank,Useable), trainingTechLocator,
// trainingTech(ID,SoldierIDRelated,TechLevelupInfoList), in frozen link order.
// rawLevelInfoCostRecords: recordLocator, rawFields(ID,LevelupGoldCost,
// LevelupMaterialsCost[{GoodsType,Id,Count}]), in the explicit list order.
const SELECTION_HASH = 'fa305b4158b81bca874c63ed07f78f242a989ca1283a8bd60e189024aa8fe557';
const ROWS_HASH = '702278df936cc4f733394af0638e5a3eb9a5b12bf289e86acb956b5e7bf3fe47';
const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const keysAre = (value, keys) => object(value) && Object.keys(value).length === keys.length
  && keys.every(key => Object.hasOwn(value, key));
function requirePilot(condition, reason) {
  if (!condition) throw new Error('Soldier NORMAL T3 TrainingTech raw cost validation failed: ' + reason);
}

function validateSelections(selections, soldiers) {
  requirePilot(Array.isArray(selections) && same(selections.map(x => [x?.soldier?.ID, x?.trainingTech?.ID]),
    PILOT.map(x => [x.soldier, x.tech])), 'pilot Tech selection set or order mismatch');
  for (const [i, {soldier, soldierRow, tech, techRow, related, levels}] of PILOT.entries()) {
    const matches = soldiers.records.filter(x => x.entity === 'Soldier' && x.id === soldier);
    requirePilot(matches.length === 1 && matches[0].variant === 'NORMAL', 'NORMAL Soldier identity mismatch for ID=' + soldier);
    const link = selections[i];
    requirePilot(keysAre(link, ['soldierLocator','soldier','trainingTechLocator','trainingTech']), 'pilot proof schema mismatch');
    requirePilot(link.soldierLocator === '/' + soldierRow && same(link.soldier, {ID:soldier, Rank:3, Useable:true}),
      'Soldier source binding mismatch for ID=' + soldier);
    requirePilot(link.trainingTechLocator === '/' + techRow
      && same(link.trainingTech, {ID:tech, SoldierIDRelated:related, TechLevelupInfoList:levels.map(([id]) => id)}),
      'TrainingTech source binding mismatch for ID=' + tech);
  }
  requirePilot(hashJson(selections) === SELECTION_HASH, 'pilot selection digest mismatch');
}

function validateRawCosts(rows) {
  requirePilot(Array.isArray(rows) && same(rows.map(row => row?.rawFields?.ID), LEVELS.map(x => x.id)),
    'LevelInfo ID set or order mismatch');
  const itemKeys = ['GoodsType','Id','Count'];
  for (const [i, {id, physical}] of LEVELS.entries()) {
    const row = rows[i], fields = row.rawFields;
    requirePilot(row.recordLocator === '/' + physical, 'LevelInfo physical locator mismatch for ID=' + id);
    requirePilot(keysAre(row, ['recordLocator','rawFields']) && keysAre(fields, ['ID','LevelupGoldCost','LevelupMaterialsCost']),
      'LevelInfo schema mismatch for ID=' + id);
    requirePilot(Number.isSafeInteger(fields.LevelupGoldCost), 'gold source integer mismatch for ID=' + id);
    requirePilot(Array.isArray(fields.LevelupMaterialsCost), 'materials source array mismatch for ID=' + id);
    for (const [j, item] of fields.LevelupMaterialsCost.entries()) {
      requirePilot(keysAre(item, itemKeys), 'material source schema mismatch for ID=' + id + '/' + j);
      for (const key of itemKeys) {
        requirePilot(Number.isSafeInteger(item[key]), 'material source integer mismatch for ID=' + id + '/' + j + '/' + key);
      }
    }
  }
  requirePilot(hashJson(rows) === ROWS_HASH, 'raw cost projection digest mismatch');
}

function validatePilotOwner(records, rows) {
  requirePilot(records.length === EXPECTED_IDS.length + LEVELS.length, 'canonical pilot row count mismatch');
  const suffix = records.slice(EXPECTED_IDS.length);
  requirePilot(same(suffix.map(r => [r?.trainingTechId, r?.levelInfoId]), LEVELS.map(x => [x.tech, x.id])),
    'canonical pilot key set or order mismatch');
  for (const [i, {id, selection, offset}] of LEVELS.entries()) {
    const record = suffix[i], source = rows[i].rawFields;
    requirePilot(record.levelupGoldCost === source.LevelupGoldCost
      && same(record.levelupMaterialsCost, source.LevelupMaterialsCost), 'canonical pilot cost mismatch for ID=' + id);
    requirePilot(same(record.provenance, {
      sourceCostRecord: PILOT_PATH + '#/rawLevelInfoCostRecords/' + i + '/rawFields',
      trainingTechLink: PILOT_PATH + '#/selections/' + selection + '/trainingTech/TechLevelupInfoList/' + offset,
    }), 'canonical pilot provenance mismatch for ID=' + id);
    requirePilot(keysAre(record, ['trainingTechId','levelInfoId','levelupGoldCost','levelupMaterialsCost','provenance']),
      'canonical pilot row schema mismatch for ID=' + id);
  }
}

const FIRST_PATH = "evidence/source/configdata/soldier-training-tech-normal-t3-first65-level-costs.v1.json";
const FIRST_SCOPE = {"sourceScope": "Pinned CN ConfigData at 6475e63ee23d18adf733756c26a14fa9e3ed662c", "claim": "Preserve the two raw cost fields for explicit TrainingTech 223 and admitted NORMAL T3 pilot and first batch source reference lists.", "excluded": ["Actual game level mapping", "NORMAL/SP application costs", "SP slot/application stage", "Prerequisite or unlock interpretation", "Skill reference semantics", "Material item identity", "Cumulative costs", "TrainingTech records outside the admitted cost slices"]};
const FIRST = [{"soldier":202,"soldierRow":27,"tech":107,"techRow":6,"related":[202],"levels":[[1070,45],[1071,46],[1072,47],[1073,48],[1074,49],[1075,50],[1076,51],[1077,52],[1078,53],[1079,54]]},{"soldier":210,"soldierRow":33,"tech":108,"techRow":7,"related":[210,5210],"levels":[[1080,55],[1081,56],[1082,57],[1083,58],[1084,59],[1085,60],[1086,61],[1087,62],[1088,63],[1089,64]]},{"soldier":237,"soldierRow":41,"tech":115,"techRow":14,"related":[237,5237],"levels":[[1150,120],[1151,121],[1152,122],[1153,123],[1154,124],[1155,125],[1156,126],[1157,127],[1158,128],[1159,129]]},{"soldier":216,"soldierRow":35,"tech":116,"techRow":15,"related":[216,5216],"levels":[[1160,130],[1161,131],[1162,132],[1163,133],[1164,134],[1165,135],[1166,136],[1167,137],[1168,138],[1169,139]]},{"soldier":231,"soldierRow":39,"tech":117,"techRow":16,"related":[231,5231],"levels":[[1170,140],[1171,141],[1172,142],[1173,143],[1174,144],[1175,145],[1176,146],[1177,147],[1178,148],[1179,149]]},{"soldier":219,"soldierRow":36,"tech":124,"techRow":23,"related":[219],"levels":[[1240,245],[1241,246],[1242,247],[1243,248],[1244,249],[1245,250],[1246,251],[1247,252],[1248,253],[1249,254]]},{"soldier":203,"soldierRow":28,"tech":125,"techRow":24,"related":[203,5203],"levels":[[1250,255],[1251,256],[1252,257],[1253,258],[1254,259],[1255,260],[1256,261],[1257,262],[1258,263],[1259,264]]},{"soldier":225,"soldierRow":37,"tech":126,"techRow":25,"related":[225,5225],"levels":[[1260,265],[1261,266],[1262,267],[1263,268],[1264,269],[1265,270],[1266,271],[1267,272],[1268,273],[1269,274]]},{"soldier":244,"soldierRow":46,"tech":132,"techRow":31,"related":[244,5244],"levels":[[1320,325],[1321,326],[1322,327],[1323,328],[1324,329],[1325,330],[1326,331],[1327,332],[1328,333],[1329,334]]},{"soldier":245,"soldierRow":47,"tech":133,"techRow":32,"related":[245,5245],"levels":[[1330,335],[1331,336],[1332,337],[1333,338],[1334,339],[1335,340],[1336,341],[1337,342],[1338,343],[1339,344]]},{"soldier":246,"soldierRow":48,"tech":135,"techRow":34,"related":[246],"levels":[[1350,355],[1351,356],[1352,357],[1353,358],[1354,359],[1355,360],[1356,361],[1357,362],[1358,363],[1359,364]]},{"soldier":247,"soldierRow":49,"tech":136,"techRow":35,"related":[247],"levels":[[1360,365],[1361,366],[1362,367],[1363,368],[1364,369],[1365,370],[1366,371],[1367,372],[1368,373],[1369,374]]},{"soldier":248,"soldierRow":50,"tech":137,"techRow":36,"related":[248,5248],"levels":[[1370,375],[1371,376],[1372,377],[1373,378],[1374,379],[1375,380],[1376,381],[1377,382],[1378,383],[1379,384]]},{"soldier":249,"soldierRow":51,"tech":138,"techRow":37,"related":[249],"levels":[[1380,385],[1381,386],[1382,387],[1383,388],[1384,389],[1385,390],[1386,391],[1387,392],[1388,393],[1389,394]]},{"soldier":250,"soldierRow":52,"tech":139,"techRow":38,"related":[250],"levels":[[1390,395],[1391,396],[1392,397],[1393,398],[1394,399],[1395,400],[1396,401],[1397,402],[1398,403],[1399,404]]},{"soldier":251,"soldierRow":53,"tech":140,"techRow":39,"related":[251],"levels":[[1400,405],[1401,406],[1402,407],[1403,408],[1404,409],[1405,410],[1406,411],[1407,412],[1408,413],[1409,414]]},{"soldier":121,"soldierRow":11,"tech":214,"techRow":53,"related":[121,5121],"levels":[[2140,530],[2141,531],[2142,532],[2143,533],[2144,534],[2145,535],[2146,536],[2147,537],[2148,538],[2149,539]]},{"soldier":128,"soldierRow":16,"tech":230,"techRow":69,"related":[128],"levels":[[2300,725],[2301,726],[2302,727],[2303,728],[2304,729],[2305,730],[2306,731],[2307,732],[2308,733],[2309,734]]},{"soldier":129,"soldierRow":17,"tech":231,"techRow":70,"related":[129,5129],"levels":[[2310,735],[2311,736],[2312,737],[2313,738],[2314,739],[2315,740],[2316,741],[2317,742],[2318,743],[2319,744]]},{"soldier":130,"soldierRow":18,"tech":233,"techRow":72,"related":[130,5130],"levels":[[2330,755],[2331,756],[2332,757],[2333,758],[2334,759],[2335,760],[2336,761],[2337,762],[2338,763],[2339,764]]},{"soldier":131,"soldierRow":19,"tech":234,"techRow":73,"related":[131],"levels":[[2340,765],[2341,766],[2342,767],[2343,768],[2344,769],[2345,770],[2346,771],[2347,772],[2348,773],[2349,774]]},{"soldier":132,"soldierRow":20,"tech":235,"techRow":74,"related":[132,5132],"levels":[[2350,775],[2351,776],[2352,777],[2353,778],[2354,779],[2355,780],[2356,781],[2357,782],[2358,783],[2359,784]]},{"soldier":133,"soldierRow":21,"tech":236,"techRow":75,"related":[133],"levels":[[2360,785],[2361,786],[2362,787],[2363,788],[2364,789],[2365,790],[2366,791],[2367,792],[2368,793],[2369,794]]},{"soldier":134,"soldierRow":22,"tech":237,"techRow":76,"related":[134],"levels":[[2370,795],[2371,796],[2372,797],[2373,798],[2374,799],[2375,800],[2376,801],[2377,802],[2378,803],[2379,804]]},{"soldier":135,"soldierRow":23,"tech":238,"techRow":77,"related":[135],"levels":[[2380,805],[2381,806],[2382,807],[2383,808],[2384,809],[2385,810],[2386,811],[2387,812],[2388,813],[2389,814]]},{"soldier":302,"soldierRow":56,"tech":307,"techRow":85,"related":[302],"levels":[[3070,870],[3071,871],[3072,872],[3073,873],[3074,874],[3075,875],[3076,876],[3077,877],[3078,878],[3079,879]]},{"soldier":308,"soldierRow":61,"tech":308,"techRow":86,"related":[308,5308],"levels":[[3080,880],[3081,881],[3082,882],[3083,883],[3084,884],[3085,885],[3086,886],[3087,887],[3088,888],[3089,889]]},{"soldier":311,"soldierRow":62,"tech":314,"techRow":92,"related":[311,5311],"levels":[[3140,940],[3141,941],[3142,942],[3143,943],[3144,944],[3145,945],[3146,946],[3147,947],[3148,948],[3149,949]]},{"soldier":326,"soldierRow":69,"tech":315,"techRow":93,"related":[326,5326],"levels":[[3150,950],[3151,951],[3152,952],[3153,953],[3154,954],[3155,955],[3156,956],[3157,957],[3158,958],[3159,959]]},{"soldier":314,"soldierRow":64,"tech":316,"techRow":94,"related":[314,5314],"levels":[[3160,960],[3161,961],[3162,962],[3163,963],[3164,964],[3165,965],[3166,966],[3167,967],[3168,968],[3169,969]]},{"soldier":317,"soldierRow":65,"tech":323,"techRow":101,"related":[317],"levels":[[3230,1065],[3231,1066],[3232,1067],[3233,1068],[3234,1069],[3235,1070],[3236,1071],[3237,1072],[3238,1073],[3239,1074]]},{"soldier":324,"soldierRow":68,"tech":324,"techRow":102,"related":[324,5324],"levels":[[3240,1075],[3241,1076],[3242,1077],[3243,1078],[3244,1079],[3245,1080],[3246,1081],[3247,1082],[3248,1083],[3249,1084]]},{"soldier":320,"soldierRow":66,"tech":325,"techRow":103,"related":[320,5320],"levels":[[3250,1085],[3251,1086],[3252,1087],[3253,1088],[3254,1089],[3255,1090],[3256,1091],[3257,1092],[3258,1093],[3259,1094]]},{"soldier":333,"soldierRow":74,"tech":331,"techRow":109,"related":[333],"levels":[[3310,1145],[3311,1146],[3312,1147],[3313,1148],[3314,1149],[3315,1150],[3316,1151],[3317,1152],[3318,1153],[3319,1154]]},{"soldier":334,"soldierRow":75,"tech":332,"techRow":110,"related":[334],"levels":[[3320,1155],[3321,1156],[3322,1157],[3323,1158],[3324,1159],[3325,1160],[3326,1161],[3327,1162],[3328,1163],[3329,1164]]},{"soldier":336,"soldierRow":77,"tech":333,"techRow":111,"related":[336],"levels":[[3330,1165],[3331,1166],[3332,1167],[3333,1168],[3334,1169],[3335,1170],[3336,1171],[3337,1172],[3338,1173],[3339,1174]]},{"soldier":337,"soldierRow":78,"tech":335,"techRow":113,"related":[337],"levels":[[3350,1185],[3351,1186],[3352,1187],[3353,1188],[3354,1189],[3355,1190],[3356,1191],[3357,1192],[3358,1193],[3359,1194]]},{"soldier":338,"soldierRow":79,"tech":336,"techRow":114,"related":[338],"levels":[[3360,1195],[3361,1196],[3362,1197],[3363,1198],[3364,1199],[3365,1200],[3366,1201],[3367,1202],[3368,1203],[3369,1204]]},{"soldier":339,"soldierRow":80,"tech":337,"techRow":115,"related":[339],"levels":[[3370,1205],[3371,1206],[3372,1207],[3373,1208],[3374,1209],[3375,1210],[3376,1211],[3377,1212],[3378,1213],[3379,1214]]},{"soldier":340,"soldierRow":81,"tech":338,"techRow":116,"related":[340],"levels":[[3380,1215],[3381,1216],[3382,1217],[3383,1218],[3384,1219],[3385,1220],[3386,1221],[3387,1222],[3388,1223],[3389,1224]]},{"soldier":341,"soldierRow":82,"tech":339,"techRow":117,"related":[341],"levels":[[3390,1225],[3391,1226],[3392,1227],[3393,1228],[3394,1229],[3395,1230],[3396,1231],[3397,1232],[3398,1233],[3399,1234]]},{"soldier":402,"soldierRow":85,"tech":408,"techRow":125,"related":[402,5402],"levels":[[4080,1285],[4081,1286],[4082,1287],[4083,1288],[4084,1289],[4085,1290],[4086,1291],[4087,1292],[4088,1293],[4089,1294]]},{"soldier":502,"soldierRow":108,"tech":409,"techRow":126,"related":[502],"levels":[[4090,1295],[4091,1296],[4092,1297],[4093,1298],[4094,1299],[4095,1300],[4096,1301],[4097,1302],[4098,1303],[4099,1304]]},{"soldier":510,"soldierRow":115,"tech":410,"techRow":127,"related":[510],"levels":[[4100,1305],[4101,1306],[4102,1307],[4103,1308],[4104,1309],[4105,1310],[4106,1311],[4107,1312],[4108,1313],[4109,1314]]},{"soldier":410,"soldierRow":93,"tech":417,"techRow":134,"related":[410,5410],"levels":[[4170,1370],[4171,1371],[4172,1372],[4173,1373],[4174,1374],[4175,1375],[4176,1376],[4177,1377],[4178,1378],[4179,1379]]},{"soldier":419,"soldierRow":97,"tech":418,"techRow":135,"related":[419,5419],"levels":[[4180,1380],[4181,1381],[4182,1382],[4183,1383],[4184,1384],[4185,1385],[4186,1386],[4187,1387],[4188,1388],[4189,1389]]},{"soldier":504,"soldierRow":110,"tech":419,"techRow":136,"related":[504,5504],"levels":[[4190,1390],[4191,1391],[4192,1392],[4193,1393],[4194,1394],[4195,1395],[4196,1396],[4197,1397],[4198,1398],[4199,1399]]},{"soldier":507,"soldierRow":113,"tech":427,"techRow":144,"related":[507,5507],"levels":[[4270,1505],[4271,1506],[4272,1507],[4273,1508],[4274,1509],[4275,1510],[4276,1511],[4277,1512],[4278,1513],[4279,1514]]},{"soldier":403,"soldierRow":86,"tech":428,"techRow":145,"related":[403],"levels":[[4280,1515],[4281,1516],[4282,1517],[4283,1518],[4284,1519],[4285,1520],[4286,1521],[4287,1522],[4288,1523],[4289,1524]]},{"soldier":413,"soldierRow":95,"tech":429,"techRow":146,"related":[413,5413],"levels":[[4290,1525],[4291,1526],[4292,1527],[4293,1528],[4294,1529],[4295,1530],[4296,1531],[4297,1532],[4298,1533],[4299,1534]]},{"soldier":511,"soldierRow":116,"tech":435,"techRow":152,"related":[511,5511],"levels":[[4350,1585],[4351,1586],[4352,1587],[4353,1588],[4354,1589],[4355,1590],[4356,1591],[4357,1592],[4358,1593],[4359,1594]]},{"soldier":420,"soldierRow":98,"tech":436,"techRow":153,"related":[420],"levels":[[4360,1595],[4361,1596],[4362,1597],[4363,1598],[4364,1599],[4365,1600],[4366,1601],[4367,1602],[4368,1603],[4369,1604]]},{"soldier":512,"soldierRow":117,"tech":439,"techRow":156,"related":[512],"levels":[[4390,1625],[4391,1626],[4392,1627],[4393,1628],[4394,1629],[4395,1630],[4396,1631],[4397,1632],[4398,1633],[4399,1634]]},{"soldier":422,"soldierRow":100,"tech":440,"techRow":157,"related":[422,5422],"levels":[[4400,1635],[4401,1636],[4402,1637],[4403,1638],[4404,1639],[4405,1640],[4406,1641],[4407,1642],[4408,1643],[4409,1644]]},{"soldier":423,"soldierRow":101,"tech":441,"techRow":158,"related":[423,5423],"levels":[[4410,1645],[4411,1646],[4412,1647],[4413,1648],[4414,1649],[4415,1650],[4416,1651],[4417,1652],[4418,1653],[4419,1654]]},{"soldier":513,"soldierRow":118,"tech":442,"techRow":159,"related":[513],"levels":[[4420,1655],[4421,1656],[4422,1657],[4423,1658],[4424,1659],[4425,1660],[4426,1661],[4427,1662],[4428,1663],[4429,1664]]},{"soldier":514,"soldierRow":119,"tech":443,"techRow":160,"related":[514,5514],"levels":[[4430,1665],[4431,1666],[4432,1667],[4433,1668],[4434,1669],[4435,1670],[4436,1671],[4437,1672],[4438,1673],[4439,1674]]},{"soldier":424,"soldierRow":102,"tech":444,"techRow":161,"related":[424],"levels":[[4440,1675],[4441,1676],[4442,1677],[4443,1678],[4444,1679],[4445,1680],[4446,1681],[4447,1682],[4448,1683],[4449,1684]]},{"soldier":515,"soldierRow":120,"tech":445,"techRow":162,"related":[515],"levels":[[4450,1685],[4451,1686],[4452,1687],[4453,1688],[4454,1689],[4455,1690],[4456,1691],[4457,1692],[4458,1693],[4459,1694]]},{"soldier":425,"soldierRow":103,"tech":446,"techRow":163,"related":[425],"levels":[[4460,1695],[4461,1696],[4462,1697],[4463,1698],[4464,1699],[4465,1700],[4466,1701],[4467,1702],[4468,1703],[4469,1704]]},{"soldier":426,"soldierRow":104,"tech":447,"techRow":164,"related":[426],"levels":[[4470,1705],[4471,1706],[4472,1707],[4473,1708],[4474,1709],[4475,1710],[4476,1711],[4477,1712],[4478,1713],[4479,1714]]},{"soldier":516,"soldierRow":121,"tech":448,"techRow":165,"related":[516],"levels":[[4480,1715],[4481,1716],[4482,1717],[4483,1718],[4484,1719],[4485,1720],[4486,1721],[4487,1722],[4488,1723],[4489,1724]]},{"soldier":517,"soldierRow":122,"tech":449,"techRow":166,"related":[517],"levels":[[4490,1725],[4491,1726],[4492,1727],[4493,1728],[4494,1729],[4495,1730],[4496,1731],[4497,1732],[4498,1733],[4499,1734]]},{"soldier":427,"soldierRow":105,"tech":450,"techRow":167,"related":[427],"levels":[[4500,1735],[4501,1736],[4502,1737],[4503,1738],[4504,1739],[4505,1740],[4506,1741],[4507,1742],[4508,1743],[4509,1744]]},{"soldier":607,"soldierRow":128,"tech":507,"techRow":174,"related":[607,5607],"levels":[[5070,1790],[5071,1791],[5072,1792],[5073,1793],[5074,1794],[5075,1795],[5076,1796],[5077,1797],[5078,1798],[5079,1799]]}];
const FIRST_LEVELS = FIRST.flatMap(({tech, levels}, selection) => levels.map(([id, physical], offset) => ({tech,id,physical,selection,offset})));
const FIRST_SELECTION_HASH = "58b7dceb7bf9e9f7210b10032639c42beb85717f3052f9fa25231ae5ad5ee503";
const FIRST_ROWS_HASH = "c5dd476cff9c5c824a59fed91a8f1c3718908211b05cd49f6fe7493f9e36295a";
function validateFirstSelections(selections, soldiers) {
  requirePilot(Array.isArray(selections) && same(selections.map(x => [x?.soldier?.ID, x?.trainingTech?.ID]),
    FIRST.map(x => [x.soldier, x.tech])), 'first65 Tech selection set or order mismatch');
  for (const [i, {soldier, soldierRow, tech, techRow, related, levels}] of FIRST.entries()) {
    const matches = soldiers.records.filter(x => x.entity === 'Soldier' && x.id === soldier);
    requirePilot(matches.length === 1 && matches[0].variant === 'NORMAL', 'first65 NORMAL Soldier identity mismatch for ID=' + soldier);
    const link = selections[i];
    requirePilot(keysAre(link, ['soldierLocator','soldier','trainingTechLocator','trainingTech']), 'first65 proof schema mismatch');
    requirePilot(link.soldierLocator === '/' + soldierRow && same(link.soldier, {ID:soldier, Rank:3, Useable:true}),
      'first65 Soldier source binding mismatch for ID=' + soldier);
    requirePilot(link.trainingTechLocator === '/' + techRow
      && same(link.trainingTech, {ID:tech, SoldierIDRelated:related, TechLevelupInfoList:levels.map(([id]) => id)}),
      'first65 TrainingTech source binding mismatch for ID=' + tech);
  }
  requirePilot(hashJson(selections) === FIRST_SELECTION_HASH, 'first65 selection digest mismatch');
}

function validateFirstRawCosts(rows) {
  requirePilot(Array.isArray(rows) && same(rows.map(row => row?.rawFields?.ID), FIRST_LEVELS.map(x => x.id)),
    'first65 LevelInfo ID set or order mismatch');
  const itemKeys = ['GoodsType','Id','Count'];
  for (const [i, {id, physical}] of FIRST_LEVELS.entries()) {
    const row = rows[i], fields = row.rawFields;
    requirePilot(row.recordLocator === '/' + physical, 'first65 LevelInfo physical locator mismatch for ID=' + id);
    requirePilot(keysAre(row, ['recordLocator','rawFields']) && keysAre(fields, ['ID','LevelupGoldCost','LevelupMaterialsCost']),
      'first65 LevelInfo schema mismatch for ID=' + id);
    requirePilot(Number.isSafeInteger(fields.LevelupGoldCost), 'first65 gold source integer mismatch for ID=' + id);
    requirePilot(Array.isArray(fields.LevelupMaterialsCost), 'first65 materials source array mismatch for ID=' + id);
    for (const [j, item] of fields.LevelupMaterialsCost.entries()) {
      requirePilot(keysAre(item, itemKeys), 'first65 material source schema mismatch for ID=' + id + '/' + j);
      for (const key of itemKeys) {
        requirePilot(Number.isSafeInteger(item[key]), 'first65 material source integer mismatch for ID=' + id + '/' + j + '/' + key);
      }
    }
  }
  requirePilot(hashJson(rows) === FIRST_ROWS_HASH, 'first65 raw cost projection digest mismatch');
}

function validateFirstOwner(records, rows) {
  requirePilot(records.length === 60 + FIRST_LEVELS.length, 'canonical first65 row count mismatch');
  const suffix = records.slice(60);
  requirePilot(same(suffix.map(r => [r?.trainingTechId, r?.levelInfoId]), FIRST_LEVELS.map(x => [x.tech, x.id])),
    'canonical first65 key set or order mismatch');
  for (const [i, {id, selection, offset}] of FIRST_LEVELS.entries()) {
    const record = suffix[i], source = rows[i].rawFields;
    requirePilot(record.levelupGoldCost === source.LevelupGoldCost
      && same(record.levelupMaterialsCost, source.LevelupMaterialsCost), 'canonical first65 cost mismatch for ID=' + id);
    requirePilot(same(record.provenance, {
      sourceCostRecord: FIRST_PATH + '#/rawLevelInfoCostRecords/' + i + '/rawFields',
      trainingTechLink: FIRST_PATH + '#/selections/' + selection + '/trainingTech/TechLevelupInfoList/' + offset,
    }), 'canonical first65 provenance mismatch for ID=' + id);
    requirePilot(keysAre(record, ['trainingTechId','levelInfoId','levelupGoldCost','levelupMaterialsCost','provenance']),
      'canonical first65 row schema mismatch for ID=' + id);
  }
}

const FINAL_PATH = "evidence/source/configdata/soldier-training-tech-normal-t3-final56-level-costs.v1.json";
const FINAL_SCOPE = {"sourceScope": "Pinned CN ConfigData at 6475e63ee23d18adf733756c26a14fa9e3ed662c", "claim": "Preserve the two raw cost fields for explicit TrainingTech 223 and all admitted NORMAL T3 source reference lists.", "excluded": ["Actual game level mapping", "NORMAL/SP application costs", "SP slot/application stage", "Prerequisite or unlock interpretation", "Skill reference semantics", "Material item identity", "Cumulative costs", "TrainingTech records outside the admitted cost slices"]};
const FINAL = [{"soldier":602,"soldierRow":125,"tech":508,"techRow":175,"related":[602,5602],"levels":[[5080,1800],[5081,1801],[5082,1802],[5083,1803],[5084,1804],[5085,1805],[5086,1806],[5087,1807],[5088,1808],[5089,1809]]},{"soldier":610,"soldierRow":130,"tech":514,"techRow":181,"related":[610,5610],"levels":[[5140,1850],[5141,1851],[5142,1852],[5143,1853],[5144,1854],[5145,1855],[5146,1856],[5147,1857],[5148,1858],[5149,1859]]},{"soldier":616,"soldierRow":132,"tech":515,"techRow":182,"related":[616],"levels":[[5150,1860],[5151,1861],[5152,1862],[5153,1863],[5154,1864],[5155,1865],[5156,1866],[5157,1867],[5158,1868],[5159,1869]]},{"soldier":1101,"soldierRow":210,"tech":516,"techRow":183,"related":[1101,6101],"levels":[[5160,1870],[5161,1871],[5162,1872],[5163,1873],[5164,1874],[5165,1875],[5166,1876],[5167,1877],[5168,1878],[5169,1879]]},{"soldier":631,"soldierRow":140,"tech":521,"techRow":188,"related":[631,5631],"levels":[[5210,1920],[5211,1921],[5212,1922],[5213,1923],[5214,1924],[5215,1925],[5216,1926],[5217,1927],[5218,1928],[5219,1929]]},{"soldier":1111,"soldierRow":215,"tech":523,"techRow":190,"related":[1111,6111],"levels":[[5230,1940],[5231,1941],[5232,1942],[5233,1943],[5234,1944],[5235,1945],[5236,1946],[5237,1947],[5238,1948],[5239,1949]]},{"soldier":634,"soldierRow":141,"tech":524,"techRow":191,"related":[634,5634],"levels":[[5240,1950],[5241,1951],[5242,1952],[5243,1953],[5244,1954],[5245,1955],[5246,1956],[5247,1957],[5248,1958],[5249,1959]]},{"soldier":1104,"soldierRow":212,"tech":530,"techRow":197,"related":[1104],"levels":[[5300,2040],[5301,2041],[5302,2042],[5303,2043],[5304,2044],[5305,2045],[5306,2046],[5307,2047],[5308,2048],[5309,2049]]},{"soldier":613,"soldierRow":131,"tech":531,"techRow":198,"related":[613],"levels":[[5310,2050],[5311,2051],[5312,2052],[5313,2053],[5314,2054],[5315,2055],[5316,2056],[5317,2057],[5318,2058],[5319,2059]]},{"soldier":1105,"soldierRow":213,"tech":532,"techRow":199,"related":[1105,6105],"levels":[[5320,2060],[5321,2061],[5322,2062],[5323,2063],[5324,2064],[5325,2065],[5326,2066],[5327,2067],[5328,2068],[5329,2069]]},{"soldier":1112,"soldierRow":216,"tech":538,"techRow":205,"related":[1112],"levels":[[5380,2120],[5381,2121],[5382,2122],[5383,2123],[5384,2124],[5385,2125],[5386,2126],[5387,2127],[5388,2128],[5389,2129]]},{"soldier":635,"soldierRow":142,"tech":539,"techRow":206,"related":[635],"levels":[[5390,2130],[5391,2131],[5392,2132],[5393,2133],[5394,2134],[5395,2135],[5396,2136],[5397,2137],[5398,2138],[5399,2139]]},{"soldier":637,"soldierRow":144,"tech":542,"techRow":209,"related":[637,5637],"levels":[[5420,2160],[5421,2161],[5422,2162],[5423,2163],[5424,2164],[5425,2165],[5426,2166],[5427,2167],[5428,2168],[5429,2169]]},{"soldier":1113,"soldierRow":217,"tech":543,"techRow":210,"related":[1113,6113],"levels":[[5430,2170],[5431,2171],[5432,2172],[5433,2173],[5434,2174],[5435,2175],[5436,2176],[5437,2177],[5438,2178],[5439,2179]]},{"soldier":639,"soldierRow":146,"tech":544,"techRow":211,"related":[639],"levels":[[5440,2180],[5441,2181],[5442,2182],[5443,2183],[5444,2184],[5445,2185],[5446,2186],[5447,2187],[5448,2188],[5449,2189]]},{"soldier":1114,"soldierRow":218,"tech":545,"techRow":212,"related":[1114],"levels":[[5450,2190],[5451,2191],[5452,2192],[5453,2193],[5454,2194],[5455,2195],[5456,2196],[5457,2197],[5458,2198],[5459,2199]]},{"soldier":1115,"soldierRow":219,"tech":546,"techRow":213,"related":[1115],"levels":[[5460,2200],[5461,2201],[5462,2202],[5463,2203],[5464,2204],[5465,2205],[5466,2206],[5467,2207],[5468,2208],[5469,2209]]},{"soldier":642,"soldierRow":149,"tech":547,"techRow":214,"related":[642],"levels":[[5470,2210],[5471,2211],[5472,2212],[5473,2213],[5474,2214],[5475,2215],[5476,2216],[5477,2217],[5478,2218],[5479,2219]]},{"soldier":643,"soldierRow":150,"tech":548,"techRow":215,"related":[643],"levels":[[5480,2220],[5481,2221],[5482,2222],[5483,2223],[5484,2224],[5485,2225],[5486,2226],[5487,2227],[5488,2228],[5489,2229]]},{"soldier":1116,"soldierRow":220,"tech":549,"techRow":216,"related":[1116],"levels":[[5490,2230],[5491,2231],[5492,2232],[5493,2233],[5494,2234],[5495,2235],[5496,2236],[5497,2237],[5498,2238],[5499,2239]]},{"soldier":1117,"soldierRow":221,"tech":550,"techRow":217,"related":[1117],"levels":[[5500,2240],[5501,2241],[5502,2242],[5503,2243],[5504,2244],[5505,2245],[5506,2246],[5507,2247],[5508,2248],[5509,2249]]},{"soldier":646,"soldierRow":153,"tech":551,"techRow":218,"related":[646],"levels":[[5510,2250],[5511,2251],[5512,2252],[5513,2253],[5514,2254],[5515,2255],[5516,2256],[5517,2257],[5518,2258],[5519,2259]]},{"soldier":648,"soldierRow":155,"tech":552,"techRow":219,"related":[648],"levels":[[5520,2260],[5521,2261],[5522,2262],[5523,2263],[5524,2264],[5525,2265],[5526,2266],[5527,2267],[5528,2268],[5529,2269]]},{"soldier":1118,"soldierRow":222,"tech":553,"techRow":220,"related":[1118],"levels":[[5530,2270],[5531,2271],[5532,2272],[5533,2273],[5534,2274],[5535,2275],[5536,2276],[5537,2277],[5538,2278],[5539,2279]]},{"soldier":802,"soldierRow":158,"tech":607,"techRow":227,"related":[802,5802],"levels":[[6070,2325],[6071,2326],[6072,2327],[6073,2328],[6074,2329],[6075,2330],[6076,2331],[6077,2332],[6078,2333],[6079,2334]]},{"soldier":805,"soldierRow":160,"tech":608,"techRow":228,"related":[805,5805],"levels":[[6080,2335],[6081,2336],[6082,2337],[6083,2338],[6084,2339],[6085,2340],[6086,2341],[6087,2342],[6088,2343],[6089,2344]]},{"soldier":812,"soldierRow":164,"tech":609,"techRow":229,"related":[812,5812],"levels":[[6090,2345],[6091,2346],[6092,2347],[6093,2348],[6094,2349],[6095,2350],[6096,2351],[6097,2352],[6098,2353],[6099,2354]]},{"soldier":1006,"soldierRow":184,"tech":615,"techRow":235,"related":[1006],"levels":[[6150,2395],[6151,2396],[6152,2397],[6153,2398],[6154,2399],[6155,2400],[6156,2401],[6157,2402],[6158,2403],[6159,2404]]},{"soldier":811,"soldierRow":163,"tech":616,"techRow":236,"related":[811,5811],"levels":[[6160,2405],[6161,2406],[6162,2407],[6163,2408],[6164,2409],[6165,2410],[6166,2411],[6167,2412],[6168,2413],[6169,2414]]},{"soldier":1015,"soldierRow":189,"tech":617,"techRow":237,"related":[1015,6015],"levels":[[6170,2415],[6171,2416],[6172,2417],[6173,2418],[6174,2419],[6175,2420],[6176,2421],[6177,2422],[6178,2423],[6179,2424]]},{"soldier":621,"soldierRow":136,"tech":624,"techRow":244,"related":[621,5621],"levels":[[6240,2485],[6241,2486],[6242,2487],[6243,2488],[6244,2489],[6245,2490],[6246,2491],[6247,2492],[6248,2493],[6249,2494]]},{"soldier":622,"soldierRow":137,"tech":625,"techRow":245,"related":[622,5622],"levels":[[6250,2495],[6251,2496],[6252,2497],[6253,2498],[6254,2499],[6255,2500],[6256,2501],[6257,2502],[6258,2503],[6259,2504]]},{"soldier":806,"soldierRow":161,"tech":633,"techRow":253,"related":[806],"levels":[[6330,2605],[6331,2606],[6332,2607],[6333,2608],[6334,2609],[6335,2610],[6336,2611],[6337,2612],[6338,2613],[6339,2614]]},{"soldier":1009,"soldierRow":186,"tech":634,"techRow":254,"related":[1009],"levels":[[6340,2615],[6341,2616],[6342,2617],[6343,2618],[6344,2619],[6345,2620],[6346,2621],[6347,2622],[6348,2623],[6349,2624]]},{"soldier":1031,"soldierRow":200,"tech":641,"techRow":261,"related":[1031,6031],"levels":[[6410,2685],[6411,2686],[6412,2687],[6413,2688],[6414,2689],[6415,2690],[6416,2691],[6417,2692],[6418,2693],[6419,2694]]},{"soldier":636,"soldierRow":143,"tech":642,"techRow":262,"related":[636,5636],"levels":[[6420,2695],[6421,2696],[6422,2697],[6423,2698],[6424,2699],[6425,2700],[6426,2701],[6427,2702],[6428,2703],[6429,2704]]},{"soldier":813,"soldierRow":165,"tech":643,"techRow":263,"related":[813],"levels":[[6430,2705],[6431,2706],[6432,2707],[6433,2708],[6434,2709],[6435,2710],[6436,2711],[6437,2712],[6438,2713],[6439,2714]]},{"soldier":814,"soldierRow":166,"tech":644,"techRow":264,"related":[814],"levels":[[6440,2715],[6441,2716],[6442,2717],[6443,2718],[6444,2719],[6445,2720],[6446,2721],[6447,2722],[6448,2723],[6449,2724]]},{"soldier":638,"soldierRow":145,"tech":648,"techRow":268,"related":[638,5638],"levels":[[6480,2755],[6481,2756],[6482,2757],[6483,2758],[6484,2759],[6485,2760],[6486,2761],[6487,2762],[6488,2763],[6489,2764]]},{"soldier":1032,"soldierRow":201,"tech":649,"techRow":269,"related":[1032],"levels":[[6490,2765],[6491,2766],[6492,2767],[6493,2768],[6494,2769],[6495,2770],[6496,2771],[6497,2772],[6498,2773],[6499,2774]]},{"soldier":815,"soldierRow":167,"tech":650,"techRow":270,"related":[815,5815],"levels":[[6500,2775],[6501,2776],[6502,2777],[6503,2778],[6504,2779],[6505,2780],[6506,2781],[6507,2782],[6508,2783],[6509,2784]]},{"soldier":1033,"soldierRow":202,"tech":651,"techRow":271,"related":[1033],"levels":[[6510,2785],[6511,2786],[6512,2787],[6513,2788],[6514,2789],[6515,2790],[6516,2791],[6517,2792],[6518,2793],[6519,2794]]},{"soldier":640,"soldierRow":147,"tech":652,"techRow":272,"related":[640],"levels":[[6520,2795],[6521,2796],[6522,2797],[6523,2798],[6524,2799],[6525,2800],[6526,2801],[6527,2802],[6528,2803],[6529,2804]]},{"soldier":641,"soldierRow":148,"tech":653,"techRow":273,"related":[641,5641],"levels":[[6530,2805],[6531,2806],[6532,2807],[6533,2808],[6534,2809],[6535,2810],[6536,2811],[6537,2812],[6538,2813],[6539,2814]]},{"soldier":1034,"soldierRow":203,"tech":654,"techRow":274,"related":[1034,6034],"levels":[[6540,2815],[6541,2816],[6542,2817],[6543,2818],[6544,2819],[6545,2820],[6546,2821],[6547,2822],[6548,2823],[6549,2824]]},{"soldier":816,"soldierRow":168,"tech":655,"techRow":275,"related":[816,5816],"levels":[[6550,2825],[6551,2826],[6552,2827],[6553,2828],[6554,2829],[6555,2830],[6556,2831],[6557,2832],[6558,2833],[6559,2834]]},{"soldier":1035,"soldierRow":204,"tech":656,"techRow":276,"related":[1035],"levels":[[6560,2835],[6561,2836],[6562,2837],[6563,2838],[6564,2839],[6565,2840],[6566,2841],[6567,2842],[6568,2843],[6569,2844]]},{"soldier":817,"soldierRow":169,"tech":657,"techRow":277,"related":[817],"levels":[[6570,2845],[6571,2846],[6572,2847],[6573,2848],[6574,2849],[6575,2850],[6576,2851],[6577,2852],[6578,2853],[6579,2854]]},{"soldier":644,"soldierRow":151,"tech":658,"techRow":278,"related":[644,5644],"levels":[[6580,2855],[6581,2856],[6582,2857],[6583,2858],[6584,2859],[6585,2860],[6586,2861],[6587,2862],[6588,2863],[6589,2864]]},{"soldier":645,"soldierRow":152,"tech":659,"techRow":279,"related":[645],"levels":[[6590,2865],[6591,2866],[6592,2867],[6593,2868],[6594,2869],[6595,2870],[6596,2871],[6597,2872],[6598,2873],[6599,2874]]},{"soldier":818,"soldierRow":170,"tech":660,"techRow":280,"related":[818],"levels":[[6600,2875],[6601,2876],[6602,2877],[6603,2878],[6604,2879],[6605,2880],[6606,2881],[6607,2882],[6608,2883],[6609,2884]]},{"soldier":1036,"soldierRow":205,"tech":661,"techRow":281,"related":[1036],"levels":[[6610,2885],[6611,2886],[6612,2887],[6613,2888],[6614,2889],[6615,2890],[6616,2891],[6617,2892],[6618,2893],[6619,2894]]},{"soldier":647,"soldierRow":154,"tech":662,"techRow":282,"related":[647],"levels":[[6620,2895],[6621,2896],[6622,2897],[6623,2898],[6624,2899],[6625,2900],[6626,2901],[6627,2902],[6628,2903],[6629,2904]]},{"soldier":1037,"soldierRow":206,"tech":663,"techRow":283,"related":[1037],"levels":[[6630,2905],[6631,2906],[6632,2907],[6633,2908],[6634,2909],[6635,2910],[6636,2911],[6637,2912],[6638,2913],[6639,2914]]},{"soldier":1038,"soldierRow":207,"tech":664,"techRow":284,"related":[1038],"levels":[[6640,2915],[6641,2916],[6642,2917],[6643,2918],[6644,2919],[6645,2920],[6646,2921],[6647,2922],[6648,2923],[6649,2924]]},{"soldier":819,"soldierRow":171,"tech":665,"techRow":285,"related":[819],"levels":[[6650,2925],[6651,2926],[6652,2927],[6653,2928],[6654,2929],[6655,2930],[6656,2931],[6657,2932],[6658,2933],[6659,2934]]}];
const FINAL_LEVELS = FINAL.flatMap(({tech, levels}, selection) => levels.map(([id, physical], offset) => ({tech,id,physical,selection,offset})));
const FINAL_SELECTION_HASH = "f9ad8dd734b6a76fcd7359f94f3050b13eed920d7e6c3828282d2d409616f030";
const FINAL_ROWS_HASH = "28dbd3b08a701337be84a8c0a2c29bf6dfce678564094aec51572e6cb8346a3f";
function validateFinalSelections(selections, soldiers) {
  requirePilot(Array.isArray(selections) && same(selections.map(x => [x?.soldier?.ID, x?.trainingTech?.ID]),
    FINAL.map(x => [x.soldier, x.tech])), 'final56 Tech selection set or order mismatch');
  for (const [i, {soldier, soldierRow, tech, techRow, related, levels}] of FINAL.entries()) {
    const matches = soldiers.records.filter(x => x.entity === 'Soldier' && x.id === soldier);
    requirePilot(matches.length === 1 && matches[0].variant === 'NORMAL', 'final56 NORMAL Soldier identity mismatch for ID=' + soldier);
    const link = selections[i];
    requirePilot(keysAre(link, ['soldierLocator','soldier','trainingTechLocator','trainingTech']), 'final56 proof schema mismatch');
    requirePilot(link.soldierLocator === '/' + soldierRow && same(link.soldier, {ID:soldier, Rank:3, Useable:true}),
      'final56 Soldier source binding mismatch for ID=' + soldier);
    requirePilot(link.trainingTechLocator === '/' + techRow
      && same(link.trainingTech, {ID:tech, SoldierIDRelated:related, TechLevelupInfoList:levels.map(([id]) => id)}),
      'final56 TrainingTech source binding mismatch for ID=' + tech);
  }
  requirePilot(hashJson(selections) === FINAL_SELECTION_HASH, 'final56 selection digest mismatch');
}

function validateFinalRawCosts(rows) {
  requirePilot(Array.isArray(rows) && same(rows.map(row => row?.rawFields?.ID), FINAL_LEVELS.map(x => x.id)),
    'final56 LevelInfo ID set or order mismatch');
  const itemKeys = ['GoodsType','Id','Count'];
  for (const [i, {id, physical}] of FINAL_LEVELS.entries()) {
    const row = rows[i], fields = row.rawFields;
    requirePilot(row.recordLocator === '/' + physical, 'final56 LevelInfo physical locator mismatch for ID=' + id);
    requirePilot(keysAre(row, ['recordLocator','rawFields']) && keysAre(fields, ['ID','LevelupGoldCost','LevelupMaterialsCost']),
      'final56 LevelInfo schema mismatch for ID=' + id);
    requirePilot(Number.isSafeInteger(fields.LevelupGoldCost), 'final56 gold source integer mismatch for ID=' + id);
    requirePilot(Array.isArray(fields.LevelupMaterialsCost), 'final56 materials source array mismatch for ID=' + id);
    for (const [j, item] of fields.LevelupMaterialsCost.entries()) {
      requirePilot(keysAre(item, itemKeys), 'final56 material source schema mismatch for ID=' + id + '/' + j);
      for (const key of itemKeys) {
        requirePilot(Number.isSafeInteger(item[key]), 'final56 material source integer mismatch for ID=' + id + '/' + j + '/' + key);
      }
    }
  }
  requirePilot(hashJson(rows) === FINAL_ROWS_HASH, 'final56 raw cost projection digest mismatch');
}

function validateFinalOwner(records, rows) {
  requirePilot(records.length === 710 + FINAL_LEVELS.length, 'canonical final56 row count mismatch');
  const suffix = records.slice(710);
  requirePilot(same(suffix.map(r => [r?.trainingTechId, r?.levelInfoId]), FINAL_LEVELS.map(x => [x.tech, x.id])),
    'canonical final56 key set or order mismatch');
  for (const [i, {id, selection, offset}] of FINAL_LEVELS.entries()) {
    const record = suffix[i], source = rows[i].rawFields;
    requirePilot(record.levelupGoldCost === source.LevelupGoldCost
      && same(record.levelupMaterialsCost, source.LevelupMaterialsCost), 'canonical final56 cost mismatch for ID=' + id);
    requirePilot(same(record.provenance, {
      sourceCostRecord: FINAL_PATH + '#/rawLevelInfoCostRecords/' + i + '/rawFields',
      trainingTechLink: FINAL_PATH + '#/selections/' + selection + '/trainingTech/TechLevelupInfoList/' + offset,
    }), 'canonical final56 provenance mismatch for ID=' + id);
    requirePilot(keysAre(record, ['trainingTechId','levelInfoId','levelupGoldCost','levelupMaterialsCost','provenance']),
      'canonical final56 row schema mismatch for ID=' + id);
  }
}

export function loadAndValidateSoldierTrainingTechLevelCosts(root = process.cwd()) {
  const read = relativePath => fs.readFileSync(path.resolve(root, relativePath));
  const evidenceBytes = read(COST_EVIDENCE_PATH);
  const evidence = JSON.parse(evidenceBytes);
  const ownerBytes = read(COST_CANONICAL_PATH);
  const owner = JSON.parse(ownerBytes);
  const soldiers = JSON.parse(read('canonical/soldiers.v1.json'));
  const spRelations = JSON.parse(read('canonical/sp-soldier-normal-relations.v1.json'));
  const firstView = object(owner) ? {...owner} : owner;
  if (object(firstView) && same(firstView.scope, FINAL_SCOPE)) { firstView.scope = FIRST_SCOPE; if (Array.isArray(firstView.records)) firstView.records = firstView.records.slice(0,710); }
  const prior = object(firstView) ? {...firstView} : firstView;
  if (object(prior) && same(prior.scope, FIRST_SCOPE)) { prior.scope = PILOT_SCOPE; if (Array.isArray(prior.records)) prior.records = prior.records.slice(0,60); }
  const canonical = object(prior) ? {...prior} : prior;
  if (object(canonical)) {
    if (same(canonical.scope, PILOT_SCOPE)) canonical.scope = EXPECTED_SCOPE;
    if (Array.isArray(canonical.records)) canonical.records = canonical.records.slice(0, EXPECTED_IDS.length);
  }
  const legacy = validateSoldierTrainingTechLevelCosts({evidence, canonical, soldiers, spRelations});
  requirePilot(same(prior.scope, PILOT_SCOPE), 'canonical pilot scope mismatch');
  requirePilot(sha256(evidenceBytes) === 'd35faa0f2c543e50a34086f756190627fb1e2a23ae9818a3a5232d115894645c', '223 proof bytes mismatch');
  requirePilot(sha256(JSON.stringify(canonical, null, 2) + '\n') === '313a09703df235f045c9de2a914004bb32ac419ec99a3c5c5a64685e3525cf6f',
    '223 owner restore bytes mismatch');

  let bytes, proof;
  try {
    bytes = read(PILOT_PATH);
    proof = JSON.parse(bytes);
  } catch (error) {
    requirePilot(error.code !== 'ENOENT', 'pilot proof file missing');
    requirePilot(!(error instanceof SyntaxError), 'pilot proof JSON invalid');
    throw error;
  }
  requirePilot(keysAre(proof, ['schemaVersion','responsibility','sources','selections','rawLevelInfoCostRecords'])
    && proof.schemaVersion === 1 && proof.responsibility === 'soldier-training-tech-level-cost-source-slice',
    'pilot proof schema mismatch');
  requirePilot(same(proof.sources, PILOT_SOURCES), 'pilot proof source pin mismatch');
  validateSelections(proof.selections, soldiers);
  validateRawCosts(proof.rawLevelInfoCostRecords);
  validatePilotOwner(prior.records, proof.rawLevelInfoCostRecords);
  requirePilot(sha256(bytes) === '89e6acf2f3c722ac4fcac5bfe85edb756c3bc7fc1252c2bef40abe8789c10e5d', 'pilot proof bytes mismatch');
  requirePilot(sha256(JSON.stringify(prior,null,2)+'\n') === '460e01653d621cf0fa9e7524e170aedf25d24af36f6e3f87644fe516cee9430e', 'pilot owner restore bytes mismatch');
  requirePilot(same(firstView.scope, FIRST_SCOPE), 'canonical first65 scope mismatch');
  requirePilot(Array.isArray(firstView.records), 'canonical first65 records schema mismatch');
  let firstBytes, firstProof;
  try { firstBytes = read(FIRST_PATH); firstProof = JSON.parse(firstBytes); }
  catch(error) { requirePilot(error.code !== 'ENOENT','first65 proof file missing'); requirePilot(!(error instanceof SyntaxError),'first65 proof JSON invalid'); throw error; }
  requirePilot(keysAre(firstProof,['schemaVersion','responsibility','sources','selections','rawLevelInfoCostRecords']) && firstProof.schemaVersion===1 && firstProof.responsibility==='soldier-training-tech-level-cost-source-slice','first65 proof schema mismatch');
  requirePilot(same(firstProof.sources,PILOT_SOURCES),'first65 proof source pin mismatch');
  validateFirstSelections(firstProof.selections,soldiers);
  validateFirstRawCosts(firstProof.rawLevelInfoCostRecords);
  validateFirstOwner(firstView.records,firstProof.rawLevelInfoCostRecords);
  requirePilot(sha256(firstBytes)==='c5c5fe60ebd12510040305e9dbd4748e7be0fd4defd067eff3939073150eacb5','first65 proof bytes mismatch');
  requirePilot(sha256(JSON.stringify(firstView,null,2)+'\n')==='57832ef170032459844015fb2fba5c7949e3ec8484cd60c198d0c03c81045882','first65 owner restore bytes mismatch');
  requirePilot(same(owner.scope,FINAL_SCOPE),'canonical final56 scope mismatch');
  requirePilot(Array.isArray(owner.records),'canonical final56 records schema mismatch');
  let finalBytes, finalProof;
  try { finalBytes=read(FINAL_PATH); finalProof=JSON.parse(finalBytes); }
  catch(error) { requirePilot(error.code!=='ENOENT','final56 proof file missing'); requirePilot(!(error instanceof SyntaxError),'final56 proof JSON invalid'); throw error; }
  requirePilot(keysAre(finalProof,['schemaVersion','responsibility','sources','selections','rawLevelInfoCostRecords']) && finalProof.schemaVersion===1 && finalProof.responsibility==='soldier-training-tech-level-cost-source-slice','final56 proof schema mismatch');
  requirePilot(same(finalProof.sources,PILOT_SOURCES),'final56 proof source pin mismatch');
  validateFinalSelections(finalProof.selections,soldiers);
  validateFinalRawCosts(finalProof.rawLevelInfoCostRecords);
  validateFinalOwner(owner.records,finalProof.rawLevelInfoCostRecords);
  requirePilot(sha256(finalBytes)==='2a660b9e10644986751a2e9bd532e15b489dd4d065021dd7e9a0bab05d38645d','final56 proof bytes mismatch');
  requirePilot(sha256(ownerBytes)==='dc6d8a345912962d7e56722d7bd8ef83d82d65d8a7880df9903fd0b9ae664c16','full owner bytes mismatch');
  return {legacy, pilotCount:LEVELS.length, total:owner.records.length};
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  try {
    const {legacy, pilotCount, total} = loadAndValidateSoldierTrainingTechLevelCosts();
    process.stdout.write('Soldier TrainingTech 223 raw costs: PASS (' + legacy.recordCount + ' records; source field types, values, order, provenance and scope)\\n\n');
    process.stdout.write('Soldier NORMAL T3 TrainingTech raw costs: PASS (' + pilotCount + ' records; ' + total + ' total)\n');
    process.stdout.write('Soldier NORMAL T3 first65 TrainingTech raw costs: PASS (650 records; ' + total + ' total)\n');
    process.stdout.write('Soldier NORMAL T3 final56 TrainingTech raw costs: PASS (560 records; ' + total + ' total)\n');
  } catch (error) {
    process.stderr.write(error.message + '\n');
    process.exitCode = 1;
  }
}
