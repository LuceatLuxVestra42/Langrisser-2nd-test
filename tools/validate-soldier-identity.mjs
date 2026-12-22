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

export function validateSoldierIdentity({ canonical, soldierInfo, spPopulationBytes, privateIdentityBytes, soldier340Bytes, pilotBytes, manifest }, { legacyFixture = false } = {}) {
  const spSoldierInfo = parsePinnedSpPopulation(spPopulationBytes);
  check(canonical.schemaVersion === 1 && Array.isArray(canonical.records), 'canonical schema mismatch');
  const scope = legacyFixture
    ? 'Explicitly admitted NORMAL identity endpoints and the full pinned SP Soldier identity population; each SP to NORMAL correspondence is owned by a separate relation canonical. Includes four independently verified NORMAL identities for internal registration only.'
    : 'Explicitly admitted NORMAL identity endpoints and the full pinned SP Soldier identity population; each SP to NORMAL correspondence is owned by a separate relation canonical. Includes nine independently verified NORMAL identities for internal registration only.';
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
      const evidencePath = pilotIds.includes(row.id) ? pilotEvidencePath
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

  return { spIdentityCount: spSet.size, normalEndpointIdentityCount: targetSet.size, privateNormalIdentityCount: privateNormalIds.size, totalIdentityCount: actual.size };
}

export async function loadSoldierIdentityInputs(root) {
  const read = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [canonical, soldierInfo, spPopulationBytes, privateIdentityBytes, soldier340Bytes, pilotBytes, manifest] = await Promise.all([
    read('canonical/soldiers.v1.json'),
    read('evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json'),
    readFile(resolve(root, spPopulationEvidencePath)),
    readFile(resolve(root, privateNormalIdentityEvidencePath)),
    readSoldier340Evidence(root),
    readPilotEvidence(root),
    read('evidence/source/configdata/sp-soldier-population.source-manifest.v1.json'),
  ]);
  return { canonical, soldierInfo, spPopulationBytes, privateIdentityBytes, soldier340Bytes, pilotBytes, manifest };
}

export async function loadAndValidateSoldierIdentity(root = process.cwd()) {
  return validateSoldierIdentity(await loadSoldierIdentityInputs(root));
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const result = await loadAndValidateSoldierIdentity();
  process.stdout.write(`Soldier identity population: PASS (${result.spIdentityCount} SP; ${result.normalEndpointIdentityCount} NORMAL endpoints; ${result.privateNormalIdentityCount} private NORMAL)\\n`);
}
