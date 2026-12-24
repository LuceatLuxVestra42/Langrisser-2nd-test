import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const PINNED = Object.freeze({
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  sourcePath: 'data/configdata/ConfigDataSoldierInfo.json',
  sourceBlobSha1: '23649493c4d4c602e8d990db7bb5fade11747cc3',
  sourceSha256: '8a73b178be5b2f15ebcc84e83741d42e242ea4650f1d590fb2c1bcee8b8bbcc4',
  sourceContractCommit: '57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff',
  sourceContractBlobSha1: '0a7c58140f7c5f44a7aedbedbc950ef0f1bb4a0d',
  sourceContractSha256: '5ae5443a7533760c9048d04355ad9445bb1f89812c10abced1c23d019d38df4d',
  endpointPath: 'evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json',
  endpointSha256: '0710ba87cd15f205cdcfbbbe89a2662e35b5acb4441fbd7aa3c8ebba223c6b46',
  endpointCount: 112,
  sourceRecordCount: 777,
});
const CANONICAL_SCOPE = 'Source-level Soldier BF_MovePoint values for IDs already admitted by canonical/soldiers.v1.json. This owner does not admit Soldier identities, define Soldier population or relations, or include MoveType or runtime movement semantics.';
const fail = message => { throw new Error(`Soldier BF_MovePoint validation failed: ${message}`); };
const check = (condition, message) => { if (!condition) fail(message); };
const exactKeys = (value, expected, label) => {
  check(value && typeof value === 'object' && !Array.isArray(value), `${label} must be an object`);
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  check(JSON.stringify(actual) === JSON.stringify(wanted), `${label} schema mismatch`);
};

export function validateSoldierBfMovePoints({ soldiers, canonical, endpoints, manifest, endpointSha256 }) {
  check(soldiers?.schemaVersion === 1 && Array.isArray(soldiers.records), 'Soldier identity schema mismatch');
  check(canonical?.schemaVersion === 1 && canonical.scope === CANONICAL_SCOPE && Array.isArray(canonical.records), 'canonical schema/scope mismatch');
  check(Array.isArray(endpoints?.records), 'preserved endpoint evidence missing');

  check(manifest?.source?.repository === PINNED.repository && manifest.source.commit === PINNED.commit, 'pinned source repository/commit mismatch');
  check(manifest.source.sourceVersionStatus === 'unknown', 'source version status must remain unknown');
  const contract = manifest.source.sourceContract;
  check(contract?.repository === PINNED.repository
    && contract.commit === PINNED.sourceContractCommit
    && contract.path === 'data/contracts/configdata-source-pack-contract.v1.json'
    && contract.gitBlobSha1 === PINNED.sourceContractBlobSha1
    && contract.sha256 === PINNED.sourceContractSha256, 'pinned source-pack contract mismatch');

  const artifact = manifest.artifacts?.soldierInfoEndpoints;
  check(artifact?.sourcePath === PINNED.sourcePath
    && artifact.gitBlobSha1 === PINNED.sourceBlobSha1
    && artifact.sha256 === PINNED.sourceSha256
    && artifact.repoPreservedPath === PINNED.endpointPath
    && artifact.selectedFields === 'complete source records; values preserved without semantic normalization'
    && artifact.sourceTableTopLevelRecordCount === PINNED.sourceRecordCount
    && artifact.selectedRecordCount === PINNED.endpointCount
    && artifact.exactSingleRecordPerEndpoint === true, 'pinned Soldier endpoint provenance mismatch');
  check(endpoints.records.length === artifact.selectedRecordCount, 'preserved endpoint record count mismatch');
  check(endpointSha256 === PINNED.endpointSha256, 'preserved endpoint evidence hash mismatch');

  const identityRows = soldiers.records.filter(row => row?.entity === 'Soldier');
  const identityIds = identityRows.map(row => row.id);
  const identitySet = new Set(identityIds);
  const canonicalIds = new Set();

  for (const record of canonical.records) {
    exactKeys(record, ['soldierId', 'bfMovePoint', 'provenance'], 'canonical Soldier BF_MovePoint record');
    check(Number.isInteger(record.soldierId), 'canonical Soldier ID malformed');
    check(!canonicalIds.has(record.soldierId), `duplicate canonical Soldier ID ${record.soldierId}`);
    canonicalIds.add(record.soldierId);

    check(identitySet.has(record.soldierId), `Soldier ID=${record.soldierId} is not admitted by Soldier identity owner`);
    check(identityIds.filter(id => id === record.soldierId).length === 1, `Soldier ID=${record.soldierId} identity is ambiguous`);

    const sourceRows = endpoints.records.filter(row => row?.ID === record.soldierId);
    check(sourceRows.length === 1, `pinned Soldier source row must occur exactly once for ID=${record.soldierId}`);
    const sourceRow = sourceRows[0];
    check(Object.hasOwn(sourceRow, 'BF_MovePoint'), `BF_MovePoint missing for Soldier ID=${record.soldierId}`);
    check(JSON.stringify(record.bfMovePoint) === JSON.stringify(sourceRow.BF_MovePoint),
      `canonical BF_MovePoint differs from pinned source for ID=${record.soldierId}`);
    check(record.provenance === `${PINNED.endpointPath}#ID=${record.soldierId}/BF_MovePoint`,
      `BF_MovePoint provenance locator mismatch for ID=${record.soldierId}`);
  }

  return { canonicalCount: canonical.records.length, fieldCoverage: canonical.records.length, endpointCount: endpoints.records.length };
}

const internalEvidencePath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-move-points-internal-pilot.v1.json';
// Frozen SoldierInfo ID, zero-based physical row and raw BF_MovePoint.
const internalRows = [[102, 2, 3], [105, 5, 3], [112, 8, 3], [302, 56, 5], [403, 86, 5]];
const first65Path = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-move-points-internal-first65.v1.json';
const first65Rows = [[100,0,3],[200,25,3],[300,54,5],[303,57,5],[400,83,5],[500,106,3],[600,123,3],[617,133,3],[625,138,5],[800,156,3],[1000,180,3],[1102,211,3],[101,1,3],[103,3,3],[104,4,3],[201,26,3],[213,34,3],[228,38,3],[234,40,3],[301,55,5],[304,58,5],[323,67,5],[401,84,5],[407,90,5],[416,96,5],[501,107,3],[503,109,3],[601,124,3],[603,126,3],[604,127,3],[618,134,3],[619,135,5],[628,139,5],[801,157,3],[808,162,3],[1003,183,3],[1012,188,3],[1100,209,3],[1108,214,3],[106,6,3],[128,16,3],[131,19,3],[133,21,3],[134,22,3],[135,23,3],[202,27,3],[219,36,3],[246,48,3],[247,49,3],[249,51,5],[250,52,3],[251,53,3],[317,65,5],[333,74,5],[334,75,5],[336,77,5],[337,78,5],[338,79,5],[339,80,5],[340,81,5],[341,82,5],[420,98,5],[424,102,5],[425,103,5],[426,104,5]];
const final40Path = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-move-points-internal-final40.v1.json';
const final40Rows = [[427,105,5],[502,108,3],[510,115,3],[512,117,3],[513,118,3],[515,120,4],[516,121,3],[517,122,3],[613,131,3],[616,132,3],[635,142,3],[639,146,3],[640,147,5],[642,149,3],[643,150,3],[645,152,3],[646,153,3],[647,154,3],[648,155,3],[806,161,3],[813,165,3],[814,166,3],[817,169,3],[818,170,3],[819,171,3],[1006,184,3],[1009,186,5],[1032,201,5],[1033,202,3],[1035,204,5],[1036,205,5],[1037,206,5],[1038,207,3],[1104,212,3],[1112,216,5],[1114,218,3],[1115,219,3],[1116,220,3],[1117,221,3],[1118,222,3]];
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

export function projectPublicSoldierBfMovePoints(owner) {
  check(Object.hasOwn(owner, 'internalNormal'), 'internalNormal missing');
  check(Object.keys(owner).join(',') === 'schemaVersion,scope,records,internalNormal', 'owner keys or order mismatch');
  const { schemaVersion, scope, records } = owner;
  return { schemaVersion, scope, records };
}

function validateInternalNormal(soldiers, owner, bytes) {
  const proof = JSON.parse(bytes);
  exactKeys(proof, ['schemaVersion', 'source', 'records'], 'internal evidence');
  check(proof.schemaVersion === 1 && Array.isArray(proof.records), 'internal evidence schema mismatch');
  const source = {
    repository: PINNED.repository, commit: PINNED.commit, path: PINNED.sourcePath,
    gitBlob: PINNED.sourceBlobSha1, sha256: PINNED.sourceSha256, bytes: 1078582, records: PINNED.sourceRecordCount,
  };
  check(JSON.stringify(proof.source) === JSON.stringify(source), 'internal frozen source mismatch');
  check(proof.records.length === internalRows.length
    && internalRows.every(([id], i) => proof.records[i]?.rawFields?.ID === id), 'internal evidence ID set or order mismatch');
  for (const [i, [id, row, value]] of internalRows.entries()) {
    const claim = proof.records[i];
    exactKeys(claim, ['recordLocator', 'rawFields'], 'internal evidence record');
    check(claim.recordLocator === '/' + row, `internal physical locator mismatch for ID=${id}`);
    check(Object.hasOwn(claim.rawFields, 'BF_MovePoint'), `internal BF_MovePoint missing for ID=${id}`);
    exactKeys(claim.rawFields, ['ID', 'BF_MovePoint'], 'internal rawFields');
    check(claim.rawFields.BF_MovePoint === value, `internal frozen value mismatch for ID=${id}`);
  }

  const section = owner.internalNormal;
  exactKeys(section, ['schemaVersion', 'records'], 'internalNormal');
  check(section.schemaVersion === 1 && Array.isArray(section.records), 'internalNormal schema mismatch');
  check(section.records.length === 110
    && internalRows.every(([id], i) => section.records[i]?.soldierId === id), 'internalNormal ID set or order mismatch');
  for (const [i, [id, , value]] of internalRows.entries()) {
    const record = section.records[i];
    exactKeys(record, ['soldierId', 'bfMovePoint', 'provenance'], 'internalNormal record');
    const identities = soldiers.records.filter(row => row.id === id);
    check(identities.length === 1 && identities[0].entity === 'Soldier' && identities[0].variant === 'NORMAL',
      `unique NORMAL identity required for ID=${id}`);
    check(!owner.records.some(row => row.soldierId === id), `public overlap for ID=${id}`);
    check(record.provenance === `${internalEvidencePath}#/records/${i}/rawFields/BF_MovePoint`,
      `internal provenance mismatch for ID=${id}`);
    check(record.bfMovePoint === value, `internal canonical value mismatch for ID=${id}`);
  }
  check(digest(bytes) === '936be040641dba8f8d0d207dac7eb76506b16af823a5cc33638e3ea5fb52ed39',
    'internal evidence bytes mismatch');
  return section.records.length;
}

function validateFirst65(soldiers, owner, bytes) {
  const proof = JSON.parse(bytes);
  exactKeys(proof, ['schemaVersion', 'source', 'records'], 'first65 internal evidence');
  check(proof.schemaVersion === 1 && Array.isArray(proof.records), 'first65 internal evidence schema mismatch');
  const source = { repository: PINNED.repository, commit: PINNED.commit, path: PINNED.sourcePath,
    gitBlob: PINNED.sourceBlobSha1, sha256: PINNED.sourceSha256, bytes: 1078582, records: PINNED.sourceRecordCount };
  check(JSON.stringify(proof.source) === JSON.stringify(source), 'first65 internal frozen source mismatch');
  check(proof.records.length === 65 && first65Rows.every(([id],i) => proof.records[i]?.rawFields?.ID === id), 'first65 internal evidence ID set or order mismatch');
  for (const [i,[id,row,value]] of first65Rows.entries()) {
    const claim = proof.records[i];
    exactKeys(claim, ['recordLocator','rawFields'], 'first65 internal evidence record');
    check(claim.recordLocator === '/' + row, `first65 internal physical locator mismatch for ID=${id}`);
    check(Object.hasOwn(claim.rawFields, 'BF_MovePoint'), `first65 internal BF_MovePoint missing for ID=${id}`);
    exactKeys(claim.rawFields, ['ID','BF_MovePoint'], 'first65 internal rawFields');
    check(claim.rawFields.BF_MovePoint === value, `first65 internal frozen value mismatch for ID=${id}`);
  }
  const rows = owner.internalNormal.records.slice(5,70);
  check(rows.length === 65 && first65Rows.every(([id],i) => rows[i]?.soldierId === id), 'first65 internalNormal ID set or order mismatch');
  for (const [i,[id,,value]] of first65Rows.entries()) {
    const row = rows[i];
    exactKeys(row, ['soldierId','bfMovePoint','provenance'], 'first65 internalNormal record');
    const identities = soldiers.records.filter(r => r.id === id);
    check(identities.length === 1 && identities[0].entity === 'Soldier' && identities[0].variant === 'NORMAL', `first65 unique NORMAL identity required for ID=${id}`);
    check(!owner.records.some(r => r.soldierId === id), `first65 public overlap for ID=${id}`);
    check(row.provenance === `${first65Path}#/records/${i}/rawFields/BF_MovePoint`, `first65 internal provenance mismatch for ID=${id}`);
    check(row.bfMovePoint === value, `first65 internal canonical value mismatch for ID=${id}`);
  }
  check(digest(bytes) === '345f5151c1c854af3c911ba0e4f3c83b1dfc6b780a81a252911bba275cd9803b', 'first65 internal evidence bytes mismatch');
}

function validateFinal40(soldiers, owner, bytes) {
  const proof = JSON.parse(bytes);
  exactKeys(proof, ['schemaVersion', 'source', 'records'], 'final40 internal evidence');
  check(proof.schemaVersion === 1 && Array.isArray(proof.records), 'final40 internal evidence schema mismatch');
  const source = { repository: PINNED.repository, commit: PINNED.commit, path: PINNED.sourcePath,
    gitBlob: PINNED.sourceBlobSha1, sha256: PINNED.sourceSha256, bytes: 1078582, records: PINNED.sourceRecordCount };
  check(JSON.stringify(proof.source) === JSON.stringify(source), 'final40 internal frozen source mismatch');
  check(proof.records.length === 40 && final40Rows.every(([id],i) => proof.records[i]?.rawFields?.ID === id), 'final40 internal evidence ID set or order mismatch');
  for (const [i,[id,row,value]] of final40Rows.entries()) {
    const claim = proof.records[i];
    exactKeys(claim, ['recordLocator','rawFields'], 'final40 internal evidence record');
    check(claim.recordLocator === '/' + row, `final40 internal physical locator mismatch for ID=${id}`);
    check(Object.hasOwn(claim.rawFields, 'BF_MovePoint'), `final40 internal BF_MovePoint missing for ID=${id}`);
    exactKeys(claim.rawFields, ['ID','BF_MovePoint'], 'final40 internal rawFields');
    check(claim.rawFields.BF_MovePoint === value, `final40 internal frozen value mismatch for ID=${id}`);
  }
  const rows = owner.internalNormal.records.slice(70);
  check(rows.length === 40 && final40Rows.every(([id],i) => rows[i]?.soldierId === id), 'final40 internalNormal ID set or order mismatch');
  for (const [i,[id,,value]] of final40Rows.entries()) {
    const row = rows[i];
    exactKeys(row, ['soldierId','bfMovePoint','provenance'], 'final40 internalNormal record');
    const identities = soldiers.records.filter(r => r.id === id);
    check(identities.length === 1 && identities[0].entity === 'Soldier' && identities[0].variant === 'NORMAL', `final40 unique NORMAL identity required for ID=${id}`);
    check(!owner.records.some(r => r.soldierId === id), `final40 public overlap for ID=${id}`);
    check(row.provenance === `${final40Path}#/records/${i}/rawFields/BF_MovePoint`, `final40 internal provenance mismatch for ID=${id}`);
    check(row.bfMovePoint === value, `final40 internal canonical value mismatch for ID=${id}`);
  }
  check(digest(bytes) === '85d7cad5d007847adfa62eab9bcb39397e588b979bba4f034ffbb1d2efc978b3', 'final40 internal evidence bytes mismatch');
}

export async function loadAndValidateSoldierBfMovePoints(root = process.cwd()) {
  const json = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const endpointPath = PINNED.endpointPath;
  const [soldiers, owner, endpoints, manifest, endpointBytes] = await Promise.all([
    json('canonical/soldiers.v1.json'),
    json('canonical/soldier-bf-move-points.v1.json'),
    json(endpointPath),
    json('evidence/source/configdata/sp-soldier-population.source-manifest.v1.json'),
    readFile(resolve(root, endpointPath)),
  ]);
  const endpointSha256 = createHash('sha256').update(endpointBytes).digest('hex');
  const canonical = projectPublicSoldierBfMovePoints(owner);
  const result = validateSoldierBfMovePoints({ soldiers, canonical, endpoints, manifest, endpointSha256 });
  check(digest(JSON.stringify(canonical, null, 2) + '\n') === 'bffcb25b750538d4e00118a5dfb3e015da02d4eed734158120481cd39c05967f',
    'public projection bytes mismatch');
  const bytes = await readFile(resolve(root, internalEvidencePath)).catch(error => {
    if (error.code === 'ENOENT') fail('internal evidence missing');
    throw error;
  });
  const internalCount = validateInternalNormal(soldiers, owner, bytes);
  const batch = await readFile(resolve(root, first65Path)).catch(error => {
    if (error.code === 'ENOENT') fail('first65 internal evidence missing');
    throw error;
  });
  validateFirst65(soldiers, owner, batch);
  const restored = structuredClone(owner); restored.internalNormal.records = restored.internalNormal.records.slice(0, 5);
  check(digest(JSON.stringify(restored, null, 2) + '\n') === '61b6c8cada2bf64d7eb162c00bbfcdb420f3bd59132ddce4f31c6744496de5b4', 'pilot owner bytes mismatch');
  const restored70 = structuredClone(owner); restored70.internalNormal.records = restored70.internalNormal.records.slice(0, 70);
  check(digest(JSON.stringify(restored70, null, 2) + '\n') === 'c15940229204df9b07d43b2030ca9aba66681f4979c34977406b9d2e5d4afb51', 'first65 owner bytes mismatch');
  const final = await readFile(resolve(root, final40Path)).catch(error => {
    if (error.code === 'ENOENT') fail('final40 internal evidence missing');
    throw error;
  });
  validateFinal40(soldiers, owner, final);
  return { ...result, internalCount };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const result = await loadAndValidateSoldierBfMovePoints().catch(error => {
    console.error(error.message);
    process.exit(1);
  });
  process.stdout.write(`Soldier BF_MovePoint: PASS (${result.canonicalCount} canonical records; ${result.endpointCount} preserved endpoints)\\n`);
  process.stdout.write(`Internal NORMAL BF_MovePoint: PASS (${result.internalCount} records)\n`);
}
