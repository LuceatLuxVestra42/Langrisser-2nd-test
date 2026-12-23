import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { parsePinnedSpPopulation, spPopulationEvidencePath } from './validate-sp-soldier-relation.mjs';

export const privateNormalIdentityEvidencePath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-hero-15-normal-identities.v1.json';
const privateNormalIdentityEvidenceSha256 = 'f5facc70a31c40fe15b09f7bd597dcb298ac820184ada0f6f2f91dc64728c788';
export const soldier340EvidencePath = 'evidence/source/configdata/ConfigDataSoldierInfo.record-normal-340.v1.json';
const soldier340EvidenceSha256 = '6b4d73f68799d91589800587db244891b66fdd7c89489c733e1330edefdf8ea9';
const privateNormalIdentities = [[806, '/161'], [817, '/169'], [819, '/171']];
const PINNED_COMMIT = '6475e63ee23d18adf733756c26a14fa9e3ed662c';
const fail = (message) => { throw new Error(`Soldier identity validation failed: ${message}`); };
const check = (condition, message) => { if (!condition) fail(message); };
const key = (variant, id) => `${variant}:${id}`;

function verifyPrivateNormalIdentityEvidence(bytes, spIds, normalTargets) {
  check(Buffer.isBuffer(bytes) && createHash('sha256').update(bytes).digest('hex') === privateNormalIdentityEvidenceSha256,
    `preserved evidence SHA-256 mismatch: ${privateNormalIdentityEvidencePath}`);
  const evidence = JSON.parse(bytes.toString('utf8'));
  const expectedRecords = privateNormalIdentities.map(([ID, recordLocator]) => ({
    recordLocator, rawFields: { ID, Rank: 3, Useable: true },
  }));
  check(evidence.schemaVersion === 1 && evidence.spPopulation.preservedPath === spPopulationEvidencePath
    && isDeepStrictEqual(evidence.records, expectedRecords), 'private NORMAL evidence records or locators mismatch');
  const ids = evidence.records.map(row => row.rawFields.ID);
  check(ids.every(id => !spIds.has(id) && !normalTargets.has(id)), 'private NORMAL identity overlaps the SP population or its targets');
  return new Set(ids);
}

export async function readSoldier340Evidence(root) {
  try {
    return await readFile(resolve(root, soldier340EvidencePath));
  } catch (error) {
    if (error.code === 'ENOENT') fail('NORMAL 340 evidence missing: ' + soldier340EvidencePath);
    throw error;
  }
}

export function verifySoldier340Fields(row) {
  check(row?.ID === 340, `expected SoldierInfo ID 340, found ${row?.ID}`);
  check(row.Rank === 3 && row.Useable === true, 'NORMAL 340 Rank or Useable mismatch');
}

function verifySoldier340Evidence(bytes, spIds, normalTargets) {
  check(Buffer.isBuffer(bytes) && createHash('sha256').update(bytes).digest('hex') === soldier340EvidenceSha256,
    'NORMAL 340 evidence SHA-256 mismatch: ' + soldier340EvidencePath);
  const evidence = JSON.parse(bytes);
  check(evidence.records.length === 1 && evidence.records[0].recordLocator === '/81', 'NORMAL 340 evidence record locator mismatch');
  const fields = evidence.records[0].rawFields;
  verifySoldier340Fields(fields);
  check(!spIds.has(fields.ID) && !normalTargets.has(fields.ID), 'NORMAL 340 overlaps SP IDs or NORMAL targets');
  return fields.ID;
}

export const pilotEvidencePath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-t3-pilot-identities-and-base-stats.v1.json';
const pilotDigest = '771d363eb18e5931372370044c7c1cb4d5c412ad998285ac9e2f4a12d04516d8';
// Frozen SoldierInfo ID, physical row, HP_INI, AT_INI, DF_INI, MagicDF_INI.
const pilotRows = [
  [102, 2, 48, 37, 26, 16],
  [105, 5, 48, 34, 28, 16],
  [106, 6, 48, 37, 23, 17],
  [112, 8, 53, 34, 26, 19],
  [128, 16, 48, 34, 22, 22],
];
export const pilotIds = Object.freeze(pilotRows.map(([id]) => id));

export async function readPilotEvidence(root) {
  try {
    return await readFile(resolve(root, pilotEvidencePath));
  } catch (error) {
    if (error.code === 'ENOENT') fail('T3 pilot evidence missing');
    throw error;
  }
}

export function verifyPilotEvidence(bytes) {
  check(Buffer.isBuffer(bytes), 'T3 pilot evidence missing');
  const proof = JSON.parse(bytes);
  check(proof.schemaVersion === 1 && isDeepStrictEqual(proof.source, {
    repository: 'LuceatLuxVestra42/langrisser-future-guide', commit: PINNED_COMMIT,
    path: 'data/configdata/ConfigDataSoldierInfo.json', gitBlob: '23649493c4d4c602e8d990db7bb5fade11747cc3',
    sha256: '8a73b178be5b2f15ebcc84e83741d42e242ea4650f1d590fb2c1bcee8b8bbcc4', bytes: 1078582, records: 777,
  }), 'T3 pilot frozen source mismatch');
  check(Array.isArray(proof.records) && isDeepStrictEqual(proof.records.map(r => r?.rawFields?.ID), pilotIds),
    'T3 pilot evidence ID set or order mismatch');
  for (const [index, [ID, row, HP_INI, AT_INI, DF_INI, MagicDF_INI]] of pilotRows.entries()) {
    const { recordLocator, rawFields } = proof.records[index];
    check(recordLocator === `/${row}`, `T3 pilot physical locator mismatch ID=${ID}`);
    check(rawFields.Rank === 3 && rawFields.Useable === true, `T3 pilot Rank or Useable mismatch ID=${ID}`);
    check(isDeepStrictEqual(rawFields, { ID, Rank: 3, Useable: true, HP_INI, AT_INI, DF_INI, MagicDF_INI }),
      `T3 pilot raw stats mismatch ID=${ID}`);
  }
  check(createHash('sha256').update(bytes).digest('hex') === pilotDigest, 'T3 pilot evidence SHA-256 mismatch');
  return proof.records;
}

export const batchEvidencePath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-t3-next62-identities-and-base-stats.v1.json';
const batchRows = [[131,19,43,43,22,22],[133,21,45,40,22,20],[134,22,45,43,23,20],[135,23,45,43,19,19],[202,27,43,40,23,19],[219,36,48,43,20,19],[246,48,48,43,20,19],[247,49,45,43,22,20],[249,51,40,43,22,20],[250,52,46,43,23,20],[251,53,47,43,24,20],[302,56,40,43,22,17],[317,65,43,40,23,17],[333,74,43,43,22,22],[334,75,43,43,23,17],[336,77,43,43,22,20],[337,78,43,43,22,22],[338,79,43,43,24,19],[339,80,43,45,23,19],[341,82,43,45,22,17],[403,86,43,43,22,26],[420,98,43,45,22,22],[424,102,45,47,24,23],[425,103,45,43,22,22],[426,104,45,45,23,22],[427,105,43,43,20,20],[502,108,43,40,23,19],[510,115,40,43,22,19],[512,117,43,40,22,22],[513,118,43,40,22,24],[515,120,43,43,23,22],[516,121,43,40,23,24],[517,122,43,40,22,24],[613,131,34,40,19,23],[616,132,31,37,17,20],[635,142,34,37,17,20],[639,146,34,41,19,21],[640,147,37,41,17,22],[642,149,40,45,22,20],[643,150,40,43,20,22],[645,152,40,37,20,24],[646,153,38,43,18,22],[647,154,38,38,17,23],[648,155,40,43,21,21],[813,165,40,31,20,23],[814,166,48,34,22,22],[818,170,38,40,22,22],[1006,184,43,40,22,19],[1009,186,40,40,22,20],[1032,201,48,40,23,19],[1033,202,40,42,24,18],[1035,204,48,40,23,23],[1036,205,48,40,20,23],[1037,206,48,42,23,21],[1038,207,40,40,22,24],[1104,212,40,40,22,22],[1112,216,36,43,20,20],[1114,218,38,43,20,20],[1115,219,38,43,23,18],[1116,220,36,45,20,18],[1117,221,38,43,20,20],[1118,222,40,44,20,20]];
export const batchIds = Object.freeze(batchRows.map(([id]) => id));
export async function readBatchEvidence(root) {
  try { return await readFile(resolve(root, batchEvidencePath)); }
  catch (error) { if (error.code === 'ENOENT') fail('T3 batch evidence missing'); throw error; }
}
export function verifyBatchEvidence(bytes) {
  check(Buffer.isBuffer(bytes), 'T3 batch evidence missing');
  const proof = JSON.parse(bytes);
  check(isDeepStrictEqual(Object.keys(proof), ['schemaVersion','source','records']) && proof.schemaVersion === 1
    && isDeepStrictEqual(proof.source, {"repository":"LuceatLuxVestra42/langrisser-future-guide","commit":"6475e63ee23d18adf733756c26a14fa9e3ed662c","path":"data/configdata/ConfigDataSoldierInfo.json","gitBlob":"23649493c4d4c602e8d990db7bb5fade11747cc3","sha256":"8a73b178be5b2f15ebcc84e83741d42e242ea4650f1d590fb2c1bcee8b8bbcc4","bytes":1078582,"records":777}) && Array.isArray(proof.records), 'T3 batch frozen source or proof schema mismatch');
  check(isDeepStrictEqual(proof.records.map(r => r?.rawFields?.ID), batchIds), 'T3 batch evidence ID set or order mismatch');
  for (const [i,[ID,row,HP_INI,AT_INI,DF_INI,MagicDF_INI]] of batchRows.entries()) {
    const { recordLocator, rawFields } = proof.records[i];
    check(recordLocator === `/${row}`, `T3 batch physical locator mismatch ID=${ID}`);
    check(rawFields.Rank === 3 && rawFields.Useable === true, `T3 batch Rank or Useable mismatch ID=${ID}`);
    check(isDeepStrictEqual(rawFields, { ID, Rank: 3, Useable: true, HP_INI, AT_INI, DF_INI, MagicDF_INI }), `T3 batch raw stats mismatch ID=${ID}`);
  }
  check(createHash('sha256').update(bytes).digest('hex') === 'f5302162d9f14d48ae0b6a392b5f6ee09c995718cc9f5e4d30c7a29e56c6defb', 'T3 batch evidence SHA-256 mismatch');
  return proof.records;
}

export const lowTierEvidencePath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-t1-t2-pilot.v1.json';
// Frozen SoldierInfo ID, physical row, HP_INI, AT_INI, DF_INI, MagicDF_INI.
const lowTierRows = [
  [100, 0, 31, 24, 17, 10],
  [200, 25, 28, 26, 15, 12],
  [300, 54, 26, 28, 14, 11],
  [303, 57, 22, 29, 14, 11],
  [400, 83, 26, 29, 13, 15],
  [500, 106, 28, 26, 15, 12],
  [600, 123, 22, 26, 12, 15],
  [617, 133, 22, 24, 12, 15],
  [625, 138, 23, 24, 13, 13],
  [800, 156, 22, 20, 12, 18],
  [1000, 180, 28, 26, 14, 12],
  [1102, 211, 26, 26, 13, 13],
];
export const lowTierIds = Object.freeze(lowTierRows.map(([id]) => id));

export async function readLowTierEvidence(root) {
  try {
    return await readFile(resolve(root, lowTierEvidencePath));
  } catch (error) {
    if (error.code === 'ENOENT') fail('Low-tier pilot evidence missing');
    throw error;
  }
}

export function verifyLowTierEvidence(bytes) {
  check(Buffer.isBuffer(bytes), 'Low-tier pilot evidence missing');
  let proof;
  try {
    proof = JSON.parse(bytes);
  } catch {
    fail('Low-tier pilot evidence schema mismatch');
  }
  check(proof?.schemaVersion === 1 && Array.isArray(proof.records)
    && isDeepStrictEqual(Object.keys(proof), ['schemaVersion', 'source', 'records']),
  'Low-tier pilot evidence schema mismatch');
  check(isDeepStrictEqual(proof.source, {
    repository: 'LuceatLuxVestra42/langrisser-future-guide', commit: PINNED_COMMIT,
    path: 'data/configdata/ConfigDataSoldierInfo.json', gitBlob: '23649493c4d4c602e8d990db7bb5fade11747cc3',
    sha256: '8a73b178be5b2f15ebcc84e83741d42e242ea4650f1d590fb2c1bcee8b8bbcc4', bytes: 1078582, records: 777,
  }), 'Low-tier pilot frozen source mismatch');
  check(isDeepStrictEqual(proof.records.map(r => r?.rawFields?.ID), lowTierIds),
    'Low-tier pilot evidence ID set or order mismatch');
  for (const [index, [ID, row, HP_INI, AT_INI, DF_INI, MagicDF_INI]] of lowTierRows.entries()) {
    const claim = proof.records[index];
    check(claim.recordLocator === `/${row}`, `Low-tier pilot physical locator mismatch ID=${ID}`);
    check(claim.rawFields.Rank === 1 && claim.rawFields.Useable === true, `Low-tier pilot Rank or Useable mismatch ID=${ID}`);
    check(isDeepStrictEqual(claim, {
      recordLocator: `/${row}`, rawFields: { ID, Rank: 1, Useable: true, HP_INI, AT_INI, DF_INI, MagicDF_INI },
    }), `Low-tier pilot raw stats mismatch ID=${ID}`);
  }
  check(createHash('sha256').update(bytes).digest('hex') === '67750b676a5592d252f26731affd94c4b43cf737fda07f1f43be6f5213fa5afb',
    'Low-tier pilot evidence SHA-256 mismatch');
  return proof.records;
}

export const t2EvidencePath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-t2-pilot.v1.json';
// Frozen physical row, then HP_INI, AT_INI, DF_INI, MagicDF_INI.
const t2Rows = [
  [101, 1, 37, 29, 20, 12],
  [201, 26, 34, 31, 18, 14],
  [301, 55, 31, 34, 17, 13],
  [401, 84, 31, 35, 16, 18],
  [601, 124, 26, 31, 14, 18],
  [103, 3, 31, 34, 17, 16],
  [104, 4, 37, 26, 22, 12],
  [213, 34, 34, 31, 17, 13],
  [228, 38, 31, 34, 17, 14],
  [234, 40, 28, 31, 18, 18],
  [304, 58, 28, 35, 16, 14],
  [323, 67, 31, 31, 17, 20],
  [407, 90, 34, 35, 17, 17],
  [416, 96, 31, 34, 18, 18],
  [501, 107, 34, 31, 18, 14],
  [503, 109, 34, 29, 20, 12],
  [603, 126, 24, 29, 13, 16],
  [604, 127, 24, 31, 13, 20],
  [618, 134, 26, 29, 14, 18],
  [619, 135, 26, 31, 13, 22],
  [628, 139, 28, 29, 16, 16],
  [801, 157, 26, 24, 14, 22],
  [808, 162, 31, 29, 17, 16],
  [1003, 183, 34, 31, 17, 14],
  [1012, 188, 26, 31, 16, 14],
  [1100, 209, 31, 31, 16, 16],
  [1108, 214, 31, 29, 17, 20],
];
export const t2Ids = Object.freeze(t2Rows.map(([id]) => id));

export async function readT2Evidence(root) {
  try {
    return await readFile(resolve(root, t2EvidencePath));
  } catch (error) {
    if (error.code === 'ENOENT') fail('T2 pilot evidence missing');
    throw error;
  }
}

export function verifyT2Evidence(bytes) {
  check(Buffer.isBuffer(bytes), 'T2 pilot evidence missing');
  let proof;
  try {
    proof = JSON.parse(bytes);
  } catch {
    fail('T2 pilot evidence schema mismatch');
  }
  check(proof?.schemaVersion === 1 && Array.isArray(proof.records)
    && isDeepStrictEqual(Object.keys(proof), ['schemaVersion', 'source', 'records']),
  'T2 pilot evidence schema mismatch');
  check(isDeepStrictEqual(proof.source, {
    repository: 'LuceatLuxVestra42/langrisser-future-guide', commit: PINNED_COMMIT,
    path: 'data/configdata/ConfigDataSoldierInfo.json', gitBlob: '23649493c4d4c602e8d990db7bb5fade11747cc3',
    sha256: '8a73b178be5b2f15ebcc84e83741d42e242ea4650f1d590fb2c1bcee8b8bbcc4', bytes: 1078582, records: 777,
  }), 'T2 pilot frozen source mismatch');
  check(isDeepStrictEqual(proof.records.map(r => r?.rawFields?.ID), t2Ids),
    'T2 pilot evidence ID set or order mismatch');
  for (const [index, [ID, row, HP_INI, AT_INI, DF_INI, MagicDF_INI]] of t2Rows.entries()) {
    const claim = proof.records[index];
    check(claim.recordLocator === `/${row}`, `T2 pilot physical locator mismatch ID=${ID}`);
    check(claim.rawFields.Rank === 2 && claim.rawFields.Useable === true, `T2 pilot Rank or Useable mismatch ID=${ID}`);
    check(isDeepStrictEqual(claim, {
      recordLocator: `/${row}`, rawFields: { ID, Rank: 2, Useable: true, HP_INI, AT_INI, DF_INI, MagicDF_INI },
    }), `T2 pilot raw stats mismatch ID=${ID}`);
  }
  check(createHash('sha256').update(bytes).digest('hex') === 'af661b8e79c1073e68848f0b0482982edd37e6f9415007a7c14677049a3606c5',
    'T2 pilot evidence SHA-256 mismatch');
  return proof.records;
}

export function validateSoldierIdentity({ canonical, soldierInfo, spPopulationBytes, privateIdentityBytes, soldier340Bytes, pilotBytes, batchBytes, lowTierBytes, t2Bytes, manifest }, { legacyFixture = false } = {}) {
  const spSoldierInfo = parsePinnedSpPopulation(spPopulationBytes);
  check(canonical.schemaVersion === 1 && Array.isArray(canonical.records), 'canonical schema mismatch');
  const scope = legacyFixture
    ? 'Explicitly admitted NORMAL identity endpoints and the full pinned SP Soldier identity population; each SP to NORMAL correspondence is owned by a separate relation canonical. Includes four independently verified NORMAL identities for internal registration only.'
    : 'Explicitly admitted NORMAL identity endpoints and the full pinned SP Soldier identity population; each SP to NORMAL correspondence is owned by a separate relation canonical. Includes 110 independently verified NORMAL identities for internal registration only.';
  check(canonical.scope === scope, 'canonical scope mismatch');
  check(Array.isArray(spSoldierInfo.records) && spSoldierInfo.records.length > 0, 'complete SPSoldierInfo evidence missing');
  check(Array.isArray(soldierInfo.records), 'SoldierInfo endpoint evidence missing');

  const sourceSpIds = [];
  const targetIds = [];
  const targetBySp = new Map();
  for (const row of spSoldierInfo.records) {
    check(row && Number.isInteger(row.ID), 'SPSoldierInfo.ID missing or malformed');
    check(Number.isInteger(row.NormalSoliderId), `NormalSoliderId missing or malformed for SP ${row.ID}`);
    check(!targetBySp.has(row.ID), `duplicate SP ID ${row.ID}`);
    sourceSpIds.push(row.ID);
    targetIds.push(row.NormalSoliderId);
    targetBySp.set(row.ID, row.NormalSoliderId);
  }
  const spSet = new Set(sourceSpIds);
  const targetSet = new Set(targetIds);
  check(spSet.size === sourceSpIds.length, 'duplicate SP identity in source evidence');
  check(spSoldierInfo.records.length === manifest.sourceDerivedPopulation?.recordCount, 'source population count differs from manifest');
  check(spSet.size === manifest.sourceDerivedPopulation?.uniqueSpIdCount, 'unique SP count differs from manifest');
  check(targetSet.size === manifest.sourceDerivedPopulation?.uniqueNormalTargetCount, 'unique NORMAL target count differs from manifest');

  const requiredEndpointIds = new Set([...spSet, ...targetSet]);
  const endpointCounts = new Map();
  for (const row of soldierInfo.records) {
    check(row && Number.isInteger(row.ID), 'SoldierInfo endpoint evidence has malformed ID');
    endpointCounts.set(row.ID, (endpointCounts.get(row.ID) ?? 0) + 1);
  }
  check(soldierInfo.records.length === requiredEndpointIds.size, 'unexpected or missing SoldierInfo endpoint records');
  for (const id of requiredEndpointIds) check(endpointCounts.get(id) === 1, `SoldierInfo.ID=${id} endpoint must occur exactly once`);
  for (const id of endpointCounts.keys()) check(requiredEndpointIds.has(id), `unexpected SoldierInfo endpoint ID ${id}`);

  check(manifest.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide', 'pinned source repository mismatch');
  check(manifest.source?.commit === PINNED_COMMIT, 'pinned source commit mismatch');
  check(manifest.source?.sourceVersionStatus === 'unknown', 'source version must remain unknown');
  check(manifest.artifacts?.spSoldierInfo?.sourcePath === 'data/configdata/ConfigDataSPSoldierInfo.json', 'SPSoldierInfo source path mismatch');
  check(manifest.artifacts?.spSoldierInfo?.gitBlobSha1 === '93dd784a7de913daa6d72f5df6cf6890a710c58a', 'SPSoldierInfo pinned blob mismatch');
  check(manifest.artifacts?.spSoldierInfo?.repoPreservedPath === 'evidence/source/configdata/ConfigDataSPSoldierInfo.records-all-sp-soldiers.v1.json', 'SPSoldierInfo evidence locator mismatch');
  check(manifest.artifacts?.soldierInfoEndpoints?.sourcePath === 'data/configdata/ConfigDataSoldierInfo.json', 'SoldierInfo source path mismatch');
  check(manifest.artifacts?.soldierInfoEndpoints?.gitBlobSha1 === '23649493c4d4c602e8d990db7bb5fade11747cc3', 'SoldierInfo pinned blob mismatch');
  check(manifest.artifacts?.soldierInfoEndpoints?.repoPreservedPath === 'evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json', 'SoldierInfo evidence locator mismatch');
  check(manifest.artifacts.spSoldierInfo.selector === 'entire top-level source array; no record inclusion or exclusion filter', 'SP evidence is not a full-table extraction');
  check(manifest.artifacts.spSoldierInfo.preservedRecordCount === spSoldierInfo.records.length, 'preserved SP record count mismatch');

  const privateNormalIds = verifyPrivateNormalIdentityEvidence(privateIdentityBytes, spSet, targetSet);
  const soldier340Id = verifySoldier340Evidence(soldier340Bytes, spSet, targetSet);
  privateNormalIds.add(soldier340Id);
  if (!legacyFixture) {
    for (const { rawFields: { ID } } of verifyPilotEvidence(pilotBytes)) {
      check(!spSet.has(ID) && !targetSet.has(ID) && !privateNormalIds.has(ID), `T3 pilot identity overlaps existing endpoint ID=${ID}`);
      privateNormalIds.add(ID);
    }
  }
  if (!legacyFixture) for (const { rawFields: { ID } } of verifyBatchEvidence(batchBytes)) {
    check(!spSet.has(ID) && !targetSet.has(ID) && !privateNormalIds.has(ID), `T3 batch identity overlaps existing endpoint ID=${ID}`);
    privateNormalIds.add(ID);
  }
  if (!legacyFixture) for (const { rawFields: { ID } } of verifyLowTierEvidence(lowTierBytes)) {
    check(!spSet.has(ID) && !targetSet.has(ID) && !privateNormalIds.has(ID),
      `Low-tier pilot identity overlaps existing endpoint ID=${ID}`);
    privateNormalIds.add(ID);
  }
  if (!legacyFixture) for (const { rawFields: { ID } } of verifyT2Evidence(t2Bytes)) {
    check(!spSet.has(ID) && !targetSet.has(ID) && !privateNormalIds.has(ID),
      `T2 pilot identity overlaps existing endpoint ID=${ID}`);
    privateNormalIds.add(ID);
  }
  const expected = new Set();
  for (const id of spSet) expected.add(key('SP', id));
  for (const id of targetSet) expected.add(key('NORMAL', id));
  for (const id of privateNormalIds) expected.add(key('NORMAL', id));
  const actual = new Set();
  for (const row of canonical.records) {
    check(row?.entity === 'Soldier' && Number.isInteger(row.id) && ['SP', 'NORMAL'].includes(row.variant), 'malformed canonical Soldier identity');
    if (row.id === soldier340Id) check(row.variant === 'NORMAL', 'NORMAL 340 namespace mismatch');
    const identityKey = key(row.variant, row.id);
    check(!actual.has(identityKey), `duplicate canonical Soldier identity ${identityKey}`);
    actual.add(identityKey);
    check(expected.has(identityKey), `canonical Soldier identity is not source-derived: ${identityKey}`);
    if (row.variant === 'SP') {
      const expectedProvenance = `evidence/source/configdata/ConfigDataSPSoldierInfo.records-all-sp-soldiers.v1.json#ID=${row.id}/ID`;
      check(row.provenance === expectedProvenance, `SP identity provenance mismatch for ${row.id}`);
    } else if (privateNormalIds.has(row.id)) {
      const evidencePath = t2Ids.includes(row.id) ? t2EvidencePath
        : lowTierIds.includes(row.id) ? lowTierEvidencePath
        : batchIds.includes(row.id) ? batchEvidencePath : pilotIds.includes(row.id) ? pilotEvidencePath
        : row.id === soldier340Id ? soldier340EvidencePath : privateNormalIdentityEvidencePath;
      check(isDeepStrictEqual(row, {
        entity: 'Soldier', id: row.id, variant: 'NORMAL', provenance: `${evidencePath}#ID=${row.id}`,
      }), `private NORMAL identity schema or provenance mismatch for ${row.id}`);
    } else {
      const expectedProvenance = row.id === 115
        ? 'evidence/source/configdata/ConfigDataSoldierInfo.records-identity-115.v1.json#ID=115'
        : `evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json#ID=${row.id}`;
      check(row.provenance === expectedProvenance, `NORMAL identity provenance mismatch for ${row.id}`);
    }
  }
  check(actual.size === expected.size && [...expected].every(item => actual.has(item)), 'canonical identity set differs from source-derived public endpoints and approved private NORMAL identities');
  check(actual.has(key('SP', 5115)) && actual.has(key('NORMAL', 115)), '5115 → 115 regression identities missing');

  if (!legacyFixture) {
    check(isDeepStrictEqual(canonical.records.slice(183, 195).map(r => r.id), lowTierIds),
      'Low-tier pilot identity suffix mismatch');
    check(isDeepStrictEqual(canonical.records.slice(195).map(r => r.id), t2Ids),
      'T2 pilot identity suffix mismatch');
    const baseline = { ...canonical, scope: scope.replace('110', 'eighty-eight'), records: canonical.records.slice(0, 200) };
    check(createHash('sha256').update(JSON.stringify(baseline, null, 2) + '\n').digest('hex')
      === 'b5c0be447b7e58eb1ecef39a83e634e2cdf905c0332c2681dc4b31bba2e65079', 'prior T2 identity bytes mismatch');
    const beforeT2 = { ...canonical, scope: scope.replace('110', 'eighty-three'), records: canonical.records.slice(0, 195) };
    check(createHash('sha256').update(JSON.stringify(beforeT2, null, 2) + '\n').digest('hex')
      === 'e1b5323c7846831ed2419df2ab1a29f17c4bf0e1d652fa8dc1478026475d2398', 'pre-T2 identity bytes mismatch');
    const previous = { ...canonical, scope: scope.replace('110', 'seventy-six'), records: canonical.records.slice(0, 188) };
    check(createHash('sha256').update(JSON.stringify(previous, null, 2) + '\n').digest('hex')
      === '39af0304b88c848f980e2d9a4c5c7bb0d16c9b7e6e1a4cb0b5feef4979ea0ba2', 'prior T1 identity bytes mismatch');
    const prior = { ...canonical, scope: scope.replace('110', 'seventy-one'), records: canonical.records.slice(0, 183) };
    check(createHash('sha256').update(JSON.stringify(prior, null, 2) + '\n').digest('hex')
      === 'fe956fe62a1519c0b9cf625bbab801c1948775027e752fd5d2f61da614869e18', 'pre-pilot identity bytes mismatch');
  }
  return { spIdentityCount: spSet.size, normalEndpointIdentityCount: targetSet.size, privateNormalIdentityCount: privateNormalIds.size, totalIdentityCount: actual.size };
}

export async function loadSoldierIdentityInputs(root) {
  const read = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [canonical, soldierInfo, spPopulationBytes, privateIdentityBytes, soldier340Bytes, pilotBytes, batchBytes, lowTierBytes, t2Bytes, manifest] = await Promise.all([
    read('canonical/soldiers.v1.json'),
    read('evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json'),
    readFile(resolve(root, spPopulationEvidencePath)),
    readFile(resolve(root, privateNormalIdentityEvidencePath)),
    readSoldier340Evidence(root),
    readPilotEvidence(root),
    readBatchEvidence(root),
    readLowTierEvidence(root),
    readT2Evidence(root),
    read('evidence/source/configdata/sp-soldier-population.source-manifest.v1.json'),
  ]);
  return { canonical, soldierInfo, spPopulationBytes, privateIdentityBytes, soldier340Bytes, pilotBytes, batchBytes, lowTierBytes, t2Bytes, manifest };
}

export async function loadAndValidateSoldierIdentity(root = process.cwd()) {
  return validateSoldierIdentity(await loadSoldierIdentityInputs(root));
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const result = await loadAndValidateSoldierIdentity();
  process.stdout.write(`Soldier identity population: PASS (${result.spIdentityCount} SP; ${result.normalEndpointIdentityCount} NORMAL endpoints; ${result.privateNormalIdentityCount} private NORMAL)\\n`);
  console.log('\nLow-tier pilot identity: PASS (12 T1 NORMAL)');
  console.log('T2 pilot identity: PASS (27 T2 NORMAL)');
}
