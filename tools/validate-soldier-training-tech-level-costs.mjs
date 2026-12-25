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

export function loadAndValidateSoldierTrainingTechLevelCosts(root = process.cwd()) {
  const read = relativePath => fs.readFileSync(path.resolve(root, relativePath));
  const evidenceBytes = read(COST_EVIDENCE_PATH);
  const evidence = JSON.parse(evidenceBytes);
  const ownerBytes = read(COST_CANONICAL_PATH);
  const owner = JSON.parse(ownerBytes);
  const soldiers = JSON.parse(read('canonical/soldiers.v1.json'));
  const spRelations = JSON.parse(read('canonical/sp-soldier-normal-relations.v1.json'));
  const canonical = object(owner) ? {...owner} : owner;
  if (object(canonical)) {
    if (same(canonical.scope, PILOT_SCOPE)) canonical.scope = EXPECTED_SCOPE;
    if (Array.isArray(canonical.records)) canonical.records = canonical.records.slice(0, EXPECTED_IDS.length);
  }
  const legacy = validateSoldierTrainingTechLevelCosts({evidence, canonical, soldiers, spRelations});
  requirePilot(same(owner.scope, PILOT_SCOPE), 'canonical pilot scope mismatch');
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
  validatePilotOwner(owner.records, proof.rawLevelInfoCostRecords);
  requirePilot(sha256(bytes) === '89e6acf2f3c722ac4fcac5bfe85edb756c3bc7fc1252c2bef40abe8789c10e5d', 'pilot proof bytes mismatch');
  requirePilot(sha256(ownerBytes) === '460e01653d621cf0fa9e7524e170aedf25d24af36f6e3f87644fe516cee9430e', 'full owner bytes mismatch');
  return {legacy, pilotCount:LEVELS.length, total:owner.records.length};
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  try {
    const {legacy, pilotCount, total} = loadAndValidateSoldierTrainingTechLevelCosts();
    process.stdout.write('Soldier TrainingTech 223 raw costs: PASS (' + legacy.recordCount + ' records; source field types, values, order, provenance and scope)\\n\n');
    process.stdout.write('Soldier NORMAL T3 TrainingTech raw costs: PASS (' + pilotCount + ' records; ' + total + ' total)\n');
  } catch (error) {
    process.stderr.write(error.message + '\n');
    process.exitCode = 1;
  }
}
