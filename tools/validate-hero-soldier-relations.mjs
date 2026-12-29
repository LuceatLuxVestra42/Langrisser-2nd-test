import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { validateSpHeroRewardSource } from './validate-sp-hero-reward-source.mjs';

const root = process.cwd();
const canonicalPath = 'canonical/hero-soldier-relations.v1.json';
const heroOwnerPath = 'canonical/hero-identities.v1.json';
const soldierOwnerPath = 'canonical/soldiers.v1.json';
const directManifestPath = 'evidence/source/configdata/hero-soldier-direct-source-evidence.v1.json';
const soldierSourcePath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json';
const spSoldierSourcePath = 'evidence/source/configdata/ConfigDataSPSoldierInfo.records-all-sp-soldiers.v1.json';
const soldierSourceManifestPath = 'evidence/source/configdata/sp-soldier-population.source-manifest.v1.json';
const sourceSemanticsPath = 'evidence/source/configdata/hero-soldier-source-semantics.v1.json';
const hero15SpAdmissionPath = 'evidence/source/configdata/hero-soldier-sp-inheritance-hero15.v1.json';
export const hero15DirectAdmissionPath = 'evidence/source/configdata/hero-soldier-normal-direct-hero15.v1.json';
const hero15DirectAdmissionSha256 = '9fcc9d88ac995b6f1b840e91cc7c26c9ec724bf51c8165ff1c836e7476b155e4';
const hero15PrivateIdentityPath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-hero-15-normal-identities.v1.json';
const priorRelationBaselineSha256 = 'd25882c2bea350146fa45c8b4372832be884e7b5931c9f46bdc880b6f264746f';
const hero15PriorNormalIds = [210, 326, 602, 621, 802, 811, 815];
const hero15DirectClaims = [
  { heroId: 15, soldierId: 806, fieldLocator: '/161/GetSoldierHeros_ID/1' },
  { heroId: 15, soldierId: 817, fieldLocator: '/169/GetSoldierHeros_ID/1' },
  { heroId: 15, soldierId: 819, fieldLocator: '/171/GetSoldierHeros_ID/1' },
];
const hero15DirectIds = new Set(hero15DirectClaims.map(row => row.soldierId));
export const HERO15_NORMAL_SOLDIER_IDS = Object.freeze([...hero15PriorNormalIds, ...hero15DirectIds].sort((a, b) => a - b));
export const lanceEvidencePath = 'evidence/source/configdata/hero-soldier-normal-direct-hero16.v1.json';
const lanceEvidenceSha256 = 'eca8b52c51cc9b3e13fdf199ba6ee1e6981e3bc0bbc463b8a25b36065832a7ba';
const lanceClaims = [
  { soldierId: 115, recordIndex: 9, elementIndex: 4, nameKo: '근위창병' },
  { soldierId: 324, recordIndex: 68, elementIndex: 1, nameKo: '천상의 수호자' },
  { soldierId: 402, recordIndex: 85, elementIndex: 3, nameKo: '로열 그리폰' },
  { soldierId: 419, recordIndex: 97, elementIndex: 0, nameKo: '홀리 페가수스' },
  { soldierId: 423, recordIndex: 101, elementIndex: 1, nameKo: '메카 드래곤 나이트' },
];
export const lancePrivateEvidencePath = 'evidence/source/configdata/hero-soldier-normal-direct-hero16-340.v1.json';
const lancePrivateEvidenceSha256 = '70bcb04de1bf092840d9cc22aa14b1a55ae7b1fb9fc3e699135a78e0ef1af4fb';
const privateDirectClaims = [
  { heroId: 16, soldierId: 340, recordIndex: 81, elementIndex: 2 },
];
const preHero15SpBaselineSha256 = 'fd8a44f3f3ebf6b2d5d1f0a7562b40b1f577e64d7747eb3c2bbacd1356f010ec';
const hero15SpAdmissionPairs = [[15, 5210], [15, 5326], [15, 5602], [15, 5621], [15, 5802], [15, 5811], [15, 5815]];
export const HERO15_SP_SOLDIER_IDS = Object.freeze(hero15SpAdmissionPairs.map(([, soldierId]) => soldierId));
const check = (condition, message) => { if (!condition) throw new Error(`Hero-Soldier direct-source validation failed: ${message}`); };
const readBytes = (path) => readFile(resolve(root, path));
const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
const gitBlobSha1 = (bytes) => createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`), bytes])).digest('hex');
const pairKey = (heroId, soldierId) => `${heroId}:${soldierId}`;
const exactKeys = (value, expected, label) => check(isDeepStrictEqual(Object.keys(value).sort(), [...expected].sort()), `${label} has unexpected or missing fields`);

function addProvenance(byPair, targetHeroIds, targetSoldierIds, heroId, soldierId, provenance) {
  if (!targetHeroIds.has(heroId) || !targetSoldierIds.has(soldierId)) return;
  const key = pairKey(heroId, soldierId);
  let edge = byPair.get(key);
  if (!edge) {
    edge = { heroId, soldierId, provenance: [] };
    byPair.set(key, edge);
  }
  if (!edge.provenance.some((candidate) => isDeepStrictEqual(candidate, provenance))) edge.provenance.push(provenance);
}

function verifyHero15DirectAdmission(bytes, soldierOwner) {
  check(createHash('sha256').update(bytes).digest('hex') === hero15DirectAdmissionSha256,
    'Hero 15 NORMAL direct admission evidence SHA-256 mismatch');
  const evidence = JSON.parse(bytes.toString('utf8'));
  check(evidence.schemaVersion === 1 && evidence.claimType === 'hero-soldier-normal-direct-relations'
    && evidence.evidenceClass === 'A' && evidence.identityEvidence === hero15PrivateIdentityPath
    && evidence.canonical === false && evidence.generated === false && evidence.productionRuntimeDependency === false,
  'Hero 15 NORMAL direct evidence boundary drift');
  check(isDeepStrictEqual(evidence.records.map(row => row.claim), hero15DirectClaims), 'Hero 15 NORMAL direct evidence approved claims or locator drift');
  return hero15DirectClaims.map((claim, index) => {
    const { heroId, soldierId, fieldLocator } = claim;
    const row = evidence.records[index];
    const [, recordIndex, , elementIndex] = fieldLocator.split('/');
    check(row.recordLocator === `/${recordIndex}` && row.rawFields.ID === soldierId
      && Array.isArray(row.rawFields.GetSoldierHeros_ID)
      && row.rawFields.GetSoldierHeros_ID[Number(elementIndex)] === heroId
      && row.rawFields.GetSoldierHeros_ID.filter(id => id === heroId).length === 1,
    `Hero 15 NORMAL source record or exact array element mismatch: ${heroId}:${soldierId}`);
    const endpoints = soldierOwner.records.filter(row => row.id === soldierId);
    check(isDeepStrictEqual(endpoints, [{
      entity: 'Soldier', id: soldierId, variant: 'NORMAL', provenance: `${hero15PrivateIdentityPath}#ID=${soldierId}`,
    }]), `Hero 15 NORMAL identity endpoint mismatch: ${soldierId}`);
    return { heroId, soldierId, provenance: [{
      sourceKind: 'BASE_SOLDIER_HERO', sourceClass: 'DIRECT',
      origin: { table: 'ConfigDataSoldierInfo', recordId: soldierId, recordKeyField: 'ID', field: 'GetSoldierHeros_ID' },
    }] };
  });
}

export async function readLanceDirectEvidence() {
  const [original, supplement] = await Promise.all([readBytes(lanceEvidencePath), readBytes(lancePrivateEvidencePath)]);
  check(createHash('sha256').update(original).digest('hex') === lanceEvidenceSha256, 'Hero 16 scoped evidence SHA-256 mismatch');
  check(createHash('sha256').update(supplement).digest('hex') === lancePrivateEvidenceSha256, 'Hero 16 private evidence SHA-256 mismatch');
  const evidence = JSON.parse(original);
  const privateEvidence = JSON.parse(supplement);
  check(isDeepStrictEqual(privateEvidence.source, evidence.source), 'Hero 16 private SoldierInfo source pin drift');
  return { evidence, privateEvidence };
}

export function validateLanceDirectRelations(records, { evidence, privateEvidence }, retainedRows, identities, names, heroes) {
  const seen = new Set();
  for (const row of records) {
    const key = pairKey(row.heroId, row.soldierId);
    check(!seen.has(key), `duplicate canonical pair ${key} before Hero selection`);
    seen.add(key);
  }
  const approved = [
    ...lanceClaims.map(claim => ({ ...claim, heroId: 16, document: evidence })),
    ...privateDirectClaims.map(claim => ({ ...claim, document: privateEvidence })),
  ];
  const approvedKeys = new Set(approved.map(row => pairKey(row.heroId, row.soldierId)));
  check(approvedKeys.size === approved.length, 'duplicate Hero 16 Owner admission');
  const privateSoldiers = new Set(privateDirectClaims.map(row => row.soldierId));
  for (const row of records) {
    const key = pairKey(row.heroId, row.soldierId);
    if (row.heroId === 16) check(approvedKeys.has(key), `unapproved Hero 16 relation ${key}`);
    else if (privateSoldiers.has(row.soldierId) && row.provenance?.some(item => item.origin?.fieldLocator)) {
      check(approvedKeys.has(key), `approved Hero attribution mismatch for ${key}`);
    }
  }
  return approved.map(({ heroId, soldierId, recordIndex, elementIndex, nameKo, document }) => {
    const key = pairKey(heroId, soldierId);
    const relation = records.find(row => row.heroId === heroId && row.soldierId === soldierId);
    check(relation, `missing approved direct relation ${key}`);
    check(heroes.filter(row => row.heroId === heroId).length === 1, `Hero identity for ${key}`);
    const fieldLocator = `/${recordIndex}/GetSoldierHeros_ID/${elementIndex}`;
    const claims = document.records.filter(row => row.claim.soldierId === soldierId);
    check(claims.length === 1 && claims[0].recordLocator === '/' + recordIndex
      && isDeepStrictEqual(claims[0].claim, { heroId, soldierId, fieldLocator }), `original field locator for ${key}`);
    const raw = claims[0].rawFields;
    const retained = retainedRows.filter(row => row.ID === soldierId);
    if (document === evidence || retained.length) {
      check(retained.length === 1 && retained[0].Rank === 3, `unique retained Rank 3 Soldier ${soldierId}`);
      check(retained[0].GetSoldierHeros_ID?.[elementIndex] === heroId, `retained element ${fieldLocator} for Soldier ${soldierId} must reference Hero ${heroId}`);
      check(isDeepStrictEqual(raw, { ID: soldierId, Rank: 3, GetSoldierHeros_ID: retained[0].GetSoldierHeros_ID }), `retained source fields for ${key}`);
    }
    const heroList = raw.GetSoldierHeros_ID;
    check(raw.ID === soldierId && raw.Rank === 3 && Array.isArray(heroList)
      && heroList[elementIndex] === heroId && heroList.filter(id => id === heroId).length === 1, `source element ${fieldLocator} for ${key}`);
    const endpoints = identities.filter(row => row.id === raw.ID);
    check(endpoints.length === 1 && endpoints[0].entity === 'Soldier' && endpoints[0].variant === 'NORMAL', `NORMAL identity for ${key}`);
    const labels = names.filter(row => row.soldierId === soldierId);
    check(labels.length === 1 && labels[0].evidenceClass === 'A' && labels[0].nameKo?.trim()
      && (nameKo === undefined || labels[0].nameKo === nameKo), `reviewed NORMAL name for ${key}`);
    check(relation.evidenceClass === 'A', `A-class direct relation required for ${key}`);
    check(relation.evidencePoolLocator === `${directManifestPath}#heroId=${heroId}&soldierId=${soldierId}`, `evidence pool locator for ${key}`);
    const actualLocator = relation.provenance?.[0]?.origin?.fieldLocator;
    if (actualLocator !== fieldLocator) {
      const match = /^\/(\d+)\/GetSoldierHeros_ID\/(\d+)$/.exec(actualLocator);
      const value = match && Number(match[1]) === recordIndex ? heroList[Number(match[2])] : undefined;
      check(false, `source locator mismatch for ${key}: ${actualLocator} points to ${value}, expected ${fieldLocator}`);
    }
    const provenance = [{ sourceKind: 'BASE_SOLDIER_HERO', sourceClass: 'DIRECT',
      origin: { table: 'ConfigDataSoldierInfo', recordId: raw.ID, recordKeyField: 'ID', field: 'GetSoldierHeros_ID', fieldLocator } }];
    check(isDeepStrictEqual(relation.provenance, provenance), `single direct Soldier provenance for ${key}`);
    return { heroId: heroList[elementIndex], soldierId: raw.ID, provenance };
  });
}

function verifyPreLanceBaseline(canonical, records, sourceEdges, baseline) {
  // Rebuild the old rows from their source edges and the frozen pre-Lance endpoint scope.
  // Only the independent reference is sorted. Candidate rows retain their stored order.
  const reference = sourceEdges.map(({ heroId, soldierId, provenance }) => ({
    heroId, soldierId, evidenceClass: heroId === 15 && provenance[0].sourceKind === 'BASE_SOLDIER_HERO' ? 'A' : 'B',
    evidencePoolLocator: `${directManifestPath}#heroId=${heroId}&soldierId=${soldierId}`, provenance,
  })).sort((a, b) => a.heroId - b.heroId || a.soldierId - b.soldierId);
  check(reference.length === 396 && reference.reduce((n, r) => n + r.provenance.length, 0) === 397
    && createHash('sha256').update(JSON.stringify(reference)).digest('hex') === baseline.recordsSha256,
  'source reconstruction differs from the pinned #347 ordered records');
  const serialized = JSON.stringify({ ...canonical, records: reference }, null, 2) + '\n';
  check(createHash('sha256').update(serialized).digest('hex') === baseline.sha256,
    'reconstructed document differs from the pinned #347 canonical file');
  check(records.length === reference.length, '#347 preserved population mismatch');
  for (const [index, prior] of reference.entries()) {
    const row = records[index];
    const key = pairKey(prior.heroId, prior.soldierId);
    check(isDeepStrictEqual(row.provenance, prior.provenance), `#347 preserved provenance mismatches: ${key}`);
    check(isDeepStrictEqual(row, prior), `#347 preserved record or order mismatch: ${key}`);
  }
}

export const rank3DirectPilotPath = 'evidence/source/configdata/hero-soldier-normal-rank3-direct-heroes17-21.v1.json';
const rank3DirectPilotSha256 = '86a974e06734b9e40df854f3b257f806182e411064fa98d7db62993b364b7e85';
const rank3DirectPilotRows = [[17,203,28,10],[17,610,130,14],[17,616,132,1],[17,621,136,3],[17,639,146,1],[17,641,148,2],[17,644,151,2],[17,647,154,2],[17,1006,184,2],[17,1015,189,2],[17,1031,200,0],[17,1034,203,1],[17,1037,206,1],[17,1038,207,2],[18,610,130,2],[18,613,131,1],[18,621,136,4],[18,631,140,7],[18,635,142,1],[18,644,151,3],[18,802,158,8],[18,805,160,0],[18,815,167,16],[19,231,39,1],[19,502,108,1],[19,504,110,0],[19,510,115,0],[19,511,116,0],[19,512,117,1],[19,513,118,7],[19,514,119,0],[19,515,120,0],[20,311,62,1],[20,314,64,0],[20,324,68,4],[20,338,79,1],[20,340,81,3],[20,341,82,1],[20,410,93,2],[20,426,104,2],[20,427,105,2],[20,610,130,10],[20,631,140,8],[20,1009,186,1],[20,1031,200,2],[20,1032,201,2],[20,1034,203,2],[20,1035,204,0],[20,1037,206,2],[21,105,5,6],[21,112,8,2],[21,115,9,2],[21,130,18,2],[21,203,28,3],[21,216,35,1],[21,219,36,1],[21,249,51,3],[21,250,52,1],[21,334,75,3],[21,338,79,2],[21,1033,202,0],[21,1036,205,2]];
const rank3DirectPilotManifest = {"artifactPath":"evidence/source/configdata/hero-soldier-normal-rank3-direct-heroes17-21.v1.json","claimType":"hero-soldier-normal-rank3-direct-heroes17-21","claimCount":62,"admissionAuthority":false};
const rank3DirectPilotSource = {"commit":"6475e63ee23d18adf733756c26a14fa9e3ed662c","path":"data/configdata/ConfigDataSoldierInfo.json","bytes":1078582,"sha256":"8a73b178be5b2f15ebcc84e83741d42e242ea4650f1d590fb2c1bcee8b8bbcc4","gitBlob":"23649493c4d4c602e8d990db7bb5fade11747cc3"};

export const rank3DirectFirst65Path = 'evidence/source/configdata/hero-soldier-normal-rank3-direct-first65.v1.json';
const rank3DirectFirst65Sha256 = 'd8a602960e34987ba64f11022c95a4fdd1785cda204c481d45db04d159bc3e0e';
const rank3DirectFirst65Rows = [[22,602,125,4],[22,616,132,2],[22,621,136,5],[22,622,137,2],[22,636,143,1],[22,639,146,2],[22,640,147,11],[22,645,152,1],[22,817,169,2],[23,250,52,2],[23,602,125,5],[23,607,128,1],[23,1101,210,2],[23,1105,213,1],[23,1112,216,3],[23,1113,217,3],[23,1114,218,0],[23,1118,222,1],[24,302,56,2],[24,326,69,1],[24,333,74,3],[24,337,78,2],[24,339,80,1],[24,402,85,4],[24,413,95,1],[30,203,28,8],[30,602,125,10],[30,607,128,5],[30,610,130,13],[30,621,136,6],[30,622,137,3],[30,635,142,2],[30,639,146,4],[30,640,147,1],[30,642,149,0],[30,645,152,2],[31,602,125,9],[31,621,136,7],[31,802,158,5],[31,806,161,2],[31,811,163,3],[31,812,164,2],[31,815,167,3],[31,817,169,4],[34,102,2,7],[34,202,27,5],[34,231,39,2],[34,246,48,1],[34,248,50,2],[34,249,51,5],[34,251,53,3],[34,334,75,4],[34,338,79,3],[34,610,130,6],[34,1101,210,6],[34,1104,212,0],[34,1114,218,2],[35,106,6,5],[35,112,8,5],[35,610,130,24],[35,621,136,16],[35,636,143,3],[35,642,149,1],[35,811,163,22],[35,817,169,5],[35,1111,215,7],[36,250,52,3],[36,602,125,12],[36,610,130,4],[36,616,132,3],[36,631,140,5],[36,646,153,2],[36,1101,210,4],[36,1104,212,1],[36,1111,215,1],[36,1113,217,1],[36,1115,219,0],[38,311,62,4],[38,336,77,3],[38,410,93,5],[38,610,130,8],[38,621,136,9],[38,622,137,6],[38,638,145,5],[38,640,147,2],[38,805,160,2],[38,1009,186,3],[38,1031,200,1],[38,1034,203,3],[39,507,113,1],[39,610,130,5],[39,622,137,4],[39,641,148,3],[39,647,154,3],[39,1006,184,6],[39,1015,189,4],[39,1034,203,4],[39,1038,207,4],[39,1101,210,5],[39,1111,215,5],[39,1113,217,2],[39,1117,221,1],[39,1118,222,3],[41,106,6,1],[41,128,16,3],[41,502,108,2],[41,504,110,1],[41,510,115,1],[41,512,117,2],[41,513,118,8],[41,514,119,2],[41,1118,222,4],[42,302,56,6],[42,507,113,0],[42,631,140,3],[42,634,141,3],[42,635,142,3],[42,637,144,5],[43,105,5,3],[43,112,8,3],[43,802,158,6],[43,813,165,1],[43,814,166,2],[43,815,167,4],[43,816,168,4],[43,1015,189,3],[44,317,65,4],[44,320,66,2],[44,336,77,4],[44,337,78,3],[44,339,80,6],[44,402,85,8],[44,413,95,3],[45,102,2,10],[45,118,10,2],[45,402,85,9],[45,419,97,2],[45,420,98,3],[45,422,100,3],[45,424,102,4],[47,317,65,5],[47,320,66,3],[47,324,68,3],[47,336,77,5],[47,337,78,4],[47,420,98,0],[47,631,140,4],[48,102,2,9],[48,106,6,2],[48,133,21,0],[48,302,56,7],[48,326,69,3],[49,225,37,2],[49,402,85,11],[49,410,93,6],[49,413,95,4],[49,423,101,5],[49,425,103,3],[49,607,128,4],[49,610,130,7],[49,631,140,6],[49,646,153,3],[51,502,108,3],[51,507,113,2],[51,511,116,2],[51,513,118,1],[51,602,125,11],[51,607,128,3],[51,621,136,8],[51,645,152,3],[51,802,158,7],[51,806,161,3],[54,105,5,5],[54,112,8,4],[54,129,17,0],[54,311,62,5],[54,410,93,7],[54,413,95,6],[54,1006,184,5],[54,1009,186,5],[54,1033,202,1],[54,1035,204,2],[54,1036,205,3],[57,210,33,5],[57,602,125,16],[57,616,132,6],[57,621,136,12],[57,639,146,5],[57,645,152,4],[57,802,158,12],[57,806,161,4],[57,812,164,6],[57,813,165,2],[57,815,167,6],[58,118,10,5],[58,121,11,6],[58,202,27,12],[58,302,56,13],[58,308,61,4],[58,811,163,7],[58,812,164,8],[58,816,168,5],[59,216,35,4],[59,219,36,5],[59,244,46,1],[59,504,110,4],[59,507,113,4],[59,513,118,2],[59,621,136,13],[59,644,151,4],[59,1009,186,7],[59,1015,189,7],[59,1033,202,2],[59,1038,207,5],[61,602,125,15],[61,610,130,16],[61,616,132,5],[61,621,136,11],[61,622,137,10],[61,635,142,4],[61,639,146,6],[61,640,147,4],[61,645,152,5],[61,802,158,11],[61,812,164,5],[61,816,168,6],[61,818,170,0],[62,202,27,23],[62,210,33,6],[62,247,49,0],[62,302,56,19],[62,317,65,10],[62,326,69,9],[62,502,108,7],[62,510,115,3],[62,512,117,3],[62,513,118,4],[62,514,119,4],[62,515,120,2],[63,202,27,16],[63,231,39,7],[63,244,46,2],[63,247,49,1],[63,602,125,20],[63,613,131,6],[63,811,163,11],[63,1101,210,12],[63,1104,212,3],[64,102,2,14],[64,121,11,10],[64,131,19,5],[64,210,33,8],[64,231,39,9],[64,248,50,4],[64,249,51,7],[64,250,52,4],[64,308,61,8],[64,317,65,12],[64,338,79,5],[64,341,82,3],[64,413,95,9],[64,423,101,8],[64,426,104,5],[65,115,9,10],[65,121,11,9],[65,131,19,1],[65,134,22,4],[65,202,27,17],[65,231,39,8],[65,247,49,2],[65,251,53,4],[65,502,108,8],[65,510,115,4],[65,811,163,13],[66,202,27,11],[66,231,39,6],[66,237,41,4],[66,245,47,2],[66,302,56,12],[66,324,68,7],[66,340,81,5],[66,402,85,13],[66,419,97,6],[66,424,102,5],[66,425,103,4],[69,102,2,11],[69,106,6,4],[69,121,11,5],[69,202,27,7],[69,231,39,5],[69,247,49,3],[69,811,163,5],[69,812,164,3],[70,203,28,7],[70,219,36,4],[70,610,130,12],[70,613,131,4],[70,1101,210,8],[70,1105,213,3],[70,1111,215,4],[70,1118,222,7],[71,105,5,7],[71,118,10,3],[71,621,136,10],[71,622,137,8],[71,641,148,4],[71,644,151,5],[71,647,154,4],[71,1006,184,7],[71,1009,186,6],[71,1015,189,6],[71,1034,203,5],[71,1037,206,3],[72,115,9,7],[72,118,10,4],[72,203,28,9],[72,210,33,4],[72,225,37,4],[72,317,65,8],[72,320,66,5],[73,237,41,3],[73,403,86,7],[73,602,125,13],[73,607,128,7],[73,622,137,9],[73,642,149,3],[73,1111,215,6],[74,102,2,12],[74,202,27,8],[74,210,33,3],[74,502,108,5],[74,811,163,6],[74,812,164,4],[74,816,168,7],[75,132,20,2],[75,202,27,18],[75,247,49,4],[75,326,69,10],[75,333,74,5],[75,602,125,23],[75,621,136,21],[75,636,143,4],[75,646,153,5],[75,813,165,4],[76,216,35,9],[76,308,61,10],[76,311,62,10],[76,337,78,6],[76,339,80,8],[76,410,93,10],[76,413,95,10],[76,422,100,5],[76,423,101,9],[76,426,104,6],[76,1006,184,12],[76,1009,186,10],[76,1032,201,3],[77,202,27,19],[77,210,33,9],[77,231,39,10],[77,248,50,5],[77,302,56,15],[77,308,61,11],[77,402,85,14],[77,420,98,5],[77,423,101,10],[77,424,102,6],[78,507,113,8],[78,610,130,21],[78,637,144,6],[78,1006,184,13],[78,1015,189,11],[78,1105,213,7],[78,1111,215,8],[78,1113,217,6],[78,1114,218,3],[79,202,27,10],[79,225,37,5],[79,246,48,3],[79,247,49,5],[79,248,50,6],[79,302,56,11],[79,311,62,6],[79,324,68,6],[79,811,163,8],[79,812,164,7],[80,102,2,13],[80,105,5,8],[80,121,11,7],[80,135,23,1],[80,317,65,9],[80,326,69,6],[80,602,125,18],[80,607,128,8],[80,637,144,7],[81,621,136,15],[81,622,137,11],[81,631,140,10],[81,634,141,4],[81,802,158,13],[81,805,160,3],[81,819,171,3],[82,202,27,14],[82,216,35,5],[82,219,36,6],[82,250,52,5],[82,811,163,10],[82,812,164,10],[82,1006,184,9],[82,1009,186,8],[82,1033,202,3],[83,504,110,5],[83,507,113,6],[83,513,118,5],[83,610,130,19],[83,616,132,9],[83,1015,189,9],[83,1101,210,10],[83,1105,213,6],[83,1116,220,3],[84,602,125,19],[84,621,136,17],[84,622,137,12],[84,638,145,3],[84,640,147,5],[84,643,150,1],[84,1006,184,10],[84,1015,189,10],[84,1034,203,6],[84,1037,206,4],[84,1101,210,11],[84,1104,212,2],[84,1116,220,4],[85,216,35,6],[85,308,61,6],[85,311,62,8],[85,337,78,7],[85,338,79,6],[85,410,93,8],[85,413,95,8],[85,1006,184,11],[85,1009,186,9],[85,1032,201,4],[85,1036,205,4],[86,106,6,6],[86,115,9,8],[86,135,23,2],[86,202,27,15],[86,203,28,11],[86,237,41,6],[86,248,50,7],[86,251,53,5],[86,302,56,14],[87,105,5,9],[87,118,10,6],[87,128,16,0],[87,133,21,2],[87,203,28,12],[87,210,33,7],[87,216,35,7],[87,249,51,8],[87,308,61,7],[87,317,65,11],[88,132,20,3],[88,308,61,5],[88,311,62,7],[88,338,79,7],[88,413,95,7],[88,419,97,5],[88,610,130,17],[88,616,132,8],[88,631,140,11],[88,637,144,0],[88,646,153,6],[91,105,5,10],[91,115,9,9],[91,129,17,2],[91,132,20,4],[91,216,35,8],[91,219,36,7],[91,249,51,9],[91,250,52,6],[91,811,163,12],[91,812,164,11],[91,816,168,8],[92,602,125,21],[92,610,130,20],[92,616,132,10],[92,621,136,19],[92,622,137,13],[92,639,146,7],[92,640,147,6],[92,645,152,6],[92,802,158,14],[92,813,165,3],[92,815,167,7],[92,817,169,6],[92,818,170,1],[92,819,171,4],[93,324,68,9],[93,333,74,4],[93,419,97,7],[93,420,98,4],[93,622,137,14],[93,634,141,7],[93,1112,216,4],[94,105,5,11],[94,129,17,3],[94,132,20,5],[94,311,62,9],[94,334,75,5],[94,338,79,8],[94,410,93,9],[94,621,136,20],[94,1031,200,3],[94,1032,201,6],[95,308,61,9],[95,324,68,10],[95,340,81,6],[95,507,113,7],[95,602,125,22],[95,631,140,12],[95,637,144,3],[95,1101,210,13],[95,1112,216,5],[95,1115,219,3],[95,1116,220,5],[96,602,125,31],[96,607,128,12],[96,621,136,29],[96,802,158,18],[96,806,161,5],[96,811,163,19],[96,815,167,8],[97,105,5,12],[97,112,8,6],[97,134,22,5],[97,210,33,10],[97,302,56,17],[97,314,64,3],[97,502,108,9],[97,511,116,3],[97,512,117,0],[97,513,118,3],[97,514,119,5],[97,515,120,3],[97,516,121,1],[97,517,122,2],[98,302,56,22],[98,314,64,5],[98,402,85,19],[98,410,93,14],[98,420,98,8],[98,1006,184,17],[98,1009,186,13],[98,1035,204,3],[98,1036,205,5],[99,115,9,14],[99,202,27,24],[99,203,28,15],[99,225,37,7],[99,231,39,13],[99,247,49,6],[99,251,53,6],[99,811,163,20],[99,812,164,15],[100,245,47,4],[100,419,97,11],[100,602,125,32],[100,607,128,13],[100,622,137,18],[100,802,158,19],[100,806,161,6],[100,815,167,9],[100,819,171,5],[101,203,28,13],[101,210,33,12],[101,311,62,11],[101,317,65,16],[101,320,66,6],[101,338,79,9],[101,341,82,4],[101,403,86,9],[101,419,97,10],[101,425,103,5],[101,427,105,3],[102,115,9,12],[102,129,17,4],[102,132,20,6],[102,602,125,28],[102,621,136,26],[102,636,143,6],[102,811,163,17],[102,812,164,14],[102,815,167,15],[102,819,171,6],[103,202,27,21],[103,244,46,3],[103,602,125,25],[103,607,128,9],[103,613,131,7],[103,1006,184,14],[103,1033,202,4],[103,1038,207,7],[103,1101,210,14],[103,1113,217,5],[103,1114,218,4],[103,1118,222,8],[104,102,2,19],[104,105,5,19],[104,112,8,11],[104,128,16,7],[104,131,19,4],[104,133,21,3],[104,134,22,6],[104,216,35,12],[104,225,37,9],[104,231,39,17],[104,246,48,5],[104,247,49,7],[104,250,52,7],[104,338,79,10],[105,121,11,19],[105,129,17,5],[105,132,20,7],[105,602,125,36],[105,607,128,17],[105,621,136,33],[105,622,137,26],[105,637,144,8],[105,640,147,7],[105,643,150,2],[105,648,155,2],[105,802,158,24],[105,815,167,10],[105,817,169,7],[105,818,170,2],[106,202,27,31],[106,231,39,16],[106,244,46,4],[106,250,52,8],[106,410,93,15],[106,413,95,14],[106,426,104,7],[106,1006,184,20],[106,1009,186,15],[106,1033,202,5],[106,1035,204,4],[106,1036,205,6],[106,1038,207,8],[106,1104,212,7],[106,1117,221,4]];
const rank3DirectFirst65Manifest = {"artifactPath":"evidence/source/configdata/hero-soldier-normal-rank3-direct-first65.v1.json","claimType":"hero-soldier-normal-rank3-direct-first65","claimCount":652,"admissionAuthority":false};
export function validateRank3DirectFirst65(records, evidence, heroIds, soldierVariants, names, publicIds) {
  return validateRank3DirectBatch(records, evidence, heroIds, soldierVariants, names, publicIds,
    rank3DirectFirst65Rows, rank3DirectFirst65Manifest.claimType, 'Rank3 first65');
}

export const rank3DirectSecond65Path = 'evidence/source/configdata/hero-soldier-normal-rank3-direct-second65.v1.json';
const rank3DirectSecond65Sha256 = '06bbef0492b47b053a15ab11ec75802e54e9d54e3bc05c66fbbd7a929ec8b7b4';
const rank3DirectSecond65Rows = [[108,105,5,17],[108,112,8,8],[108,621,136,31],[108,622,137,21],[108,636,143,7],[108,644,151,6],[108,645,152,7],[108,1006,184,18],[108,1015,189,13],[109,102,2,17],[109,106,6,9],[109,613,131,9],[109,616,132,13],[109,622,137,23],[109,639,146,8],[109,642,149,4],[109,802,158,21],[109,806,161,7],[109,813,165,6],[109,815,167,11],[109,817,169,8],[109,819,171,7],[110,202,27,20],[110,231,39,11],[110,237,41,7],[110,251,53,7],[110,302,56,16],[110,324,68,11],[110,339,80,10],[110,403,86,8],[110,420,98,6],[110,424,102,7],[110,426,104,8],[110,427,105,4],[111,237,41,8],[111,602,125,24],[111,621,136,22],[111,635,142,5],[111,638,145,1],[111,639,146,9],[111,811,163,14],[111,812,164,12],[111,815,167,13],[111,1104,212,4],[112,121,11,16],[112,130,18,6],[112,203,28,18],[112,308,61,13],[112,317,65,21],[112,338,79,11],[112,402,85,20],[112,419,97,12],[112,422,100,8],[112,423,101,11],[112,425,103,6],[113,602,125,33],[113,610,130,23],[113,616,132,12],[113,621,136,30],[113,622,137,19],[113,635,142,7],[113,640,147,8],[113,642,149,5],[113,646,153,7],[113,802,158,20],[113,817,169,9],[113,818,170,3],[113,819,171,8],[114,115,9,15],[114,121,11,14],[114,202,27,25],[114,210,33,13],[114,811,163,21],[114,812,164,16],[114,814,166,3],[114,816,168,9],[115,302,56,20],[115,317,65,15],[115,324,68,12],[115,326,69,12],[115,337,78,8],[115,402,85,16],[115,419,97,9],[115,425,103,7],[115,811,163,16],[116,602,125,27],[116,613,131,8],[116,621,136,25],[116,622,137,17],[116,635,142,6],[116,640,147,9],[116,802,158,16],[116,1031,200,4],[118,112,8,10],[118,131,19,2],[118,133,21,4],[118,202,27,30],[118,225,37,8],[118,231,39,15],[118,249,51,10],[118,317,65,22],[118,320,66,9],[118,1006,184,19],[118,1009,186,14],[118,1033,202,6],[119,511,116,5],[119,610,130,27],[119,613,131,10],[119,616,132,15],[119,621,136,32],[119,622,137,25],[119,644,151,7],[119,647,154,5],[119,802,158,23],[119,818,170,4],[119,1015,189,15],[119,1038,207,9],[120,121,11,12],[120,132,20,8],[120,602,125,29],[120,607,128,11],[120,621,136,27],[120,639,146,10],[120,802,158,17],[120,811,163,18],[120,813,165,5],[120,815,167,14],[121,602,125,30],[121,616,132,11],[121,631,140,13],[121,639,146,11],[121,642,149,6],[121,1101,210,15],[121,1105,213,8],[121,1111,215,9],[121,1112,216,6],[121,1113,217,4],[121,1114,218,5],[121,1115,219,4],[121,1116,220,6],[121,1118,222,9],[122,102,2,16],[122,105,5,16],[122,128,16,5],[122,130,18,5],[122,133,21,5],[122,317,65,18],[122,320,66,7],[122,326,69,13],[123,203,28,16],[123,302,56,21],[123,311,62,12],[123,317,65,19],[123,320,66,8],[123,334,75,7],[123,336,77,7],[123,337,78,9],[124,102,2,18],[124,121,11,20],[124,134,22,7],[124,203,28,19],[124,210,33,16],[124,245,47,6],[124,249,51,11],[124,326,69,14],[124,402,85,22],[124,403,86,11],[125,410,93,11],[125,507,113,9],[125,511,116,4],[125,513,118,0],[125,514,119,6],[125,621,136,23],[125,622,137,15],[125,636,143,5],[125,644,151,8],[125,802,158,15],[126,105,5,18],[126,112,8,9],[126,607,128,15],[126,610,130,25],[126,622,137,22],[126,636,143,8],[126,641,148,5],[126,644,151,9],[126,1015,189,14],[126,1034,203,7],[126,1037,206,5],[126,1111,215,11],[127,105,5,13],[127,112,8,7],[127,131,19,7],[127,135,23,3],[127,216,35,10],[127,317,65,13],[127,334,75,6],[127,340,81,7],[127,410,93,12],[127,413,95,11],[127,422,100,4],[127,423,101,12],[127,424,102,8],[129,118,10,7],[129,610,130,31],[129,621,136,36],[129,622,137,31],[129,636,143,13],[129,639,146,15],[129,641,148,6],[129,645,152,8],[129,647,154,6],[129,1006,184,24],[129,1015,189,17],[129,1034,203,8],[129,1037,206,6],[129,1038,207,10],[130,102,2,21],[130,105,5,21],[130,112,8,13],[130,131,19,10],[130,133,21,6],[130,135,23,4],[130,202,27,36],[130,237,41,10],[130,245,47,7],[130,317,65,23],[131,413,95,12],[131,419,97,8],[131,602,125,26],[131,607,128,10],[131,621,136,24],[131,622,137,16],[131,641,148,7],[131,642,149,7],[132,106,6,8],[132,115,9,11],[132,121,11,11],[132,134,22,8],[132,302,56,18],[132,326,69,11],[132,811,163,15],[132,812,164,13],[132,816,168,10],[133,202,27,22],[133,210,33,11],[133,225,37,6],[133,231,39,12],[133,317,65,14],[133,402,85,15],[133,420,98,7],[134,216,35,11],[134,510,115,5],[134,610,130,22],[134,621,136,28],[134,641,148,8],[134,647,154,7],[134,1006,184,15],[134,1009,186,11],[134,1015,189,12],[134,1031,200,5],[134,1034,203,9],[134,1037,206,7],[134,1038,207,11],[135,102,2,15],[135,105,5,14],[135,128,16,4],[135,203,28,14],[135,245,47,3],[135,314,64,4],[135,317,65,17],[135,1033,202,7],[135,1036,205,7],[136,105,5,15],[136,115,9,13],[136,121,11,13],[136,130,18,4],[136,131,19,6],[136,135,23,5],[136,250,52,9],[136,410,93,13],[136,413,95,13],[136,422,100,6],[136,1006,184,16],[136,1009,186,12],[136,1032,201,5],[136,1035,204,5],[137,202,27,26],[137,203,28,17],[137,248,50,9],[137,308,61,12],[137,317,65,20],[137,324,68,13],[137,338,79,12],[137,402,85,17],[137,403,86,10],[137,422,100,7],[138,602,125,34],[138,607,128,14],[138,622,137,20],[138,1101,210,16],[138,1104,212,5],[138,1111,215,10],[138,1112,216,7],[139,121,11,15],[139,131,19,8],[139,135,23,6],[139,202,27,27],[139,231,39,14],[139,246,48,4],[139,402,85,18],[139,1032,201,7],[139,1035,204,6],[140,115,9,16],[140,130,18,8],[140,202,27,29],[140,210,33,15],[140,237,41,9],[140,245,47,5],[140,811,163,24],[140,812,164,18],[141,121,11,18],[141,610,130,26],[141,622,137,24],[141,802,158,22],[141,806,161,8],[141,1104,212,6],[141,1111,215,12],[141,1113,217,7],[142,602,125,35],[142,607,128,16],[142,616,132,14],[142,631,140,14],[142,639,146,12],[142,648,155,3],[142,1101,210,17],[142,1105,213,9],[143,102,2,25],[143,130,18,11],[143,202,27,44],[143,231,39,24],[143,247,49,13],[143,249,51,12],[143,419,97,17],[143,420,98,11],[143,1104,212,11],[144,121,11,26],[144,129,17,9],[144,135,23,7],[144,231,39,22],[144,246,48,8],[144,311,62,15],[144,324,68,16],[144,333,74,8],[144,338,79,13],[144,340,81,8],[144,402,85,27],[144,403,86,14],[145,102,2,24],[145,231,39,23],[145,245,47,8],[145,324,68,17],[145,326,69,17],[145,811,163,28],[145,812,164,21],[146,231,39,19],[146,602,125,43],[146,610,130,33],[146,642,149,8],[146,643,150,3],[146,646,153,8],[146,648,155,4],[146,1101,210,21],[146,1104,212,8],[146,1111,215,13],[146,1113,217,9],[146,1114,218,8],[146,1115,219,5],[147,202,27,40],[147,602,125,44],[147,610,130,34],[147,613,131,13],[147,635,142,9],[147,639,146,17],[147,642,149,9],[147,1101,210,22],[147,1104,212,9],[148,308,61,14],[148,317,65,24],[148,337,78,10],[148,402,85,24],[148,423,101,14],[148,610,130,35],[148,631,140,15],[148,635,142,10],[99161,121,11,17],[99161,130,18,7],[99161,133,21,7],[99161,202,27,28],[99161,210,33,14],[99161,402,85,21],[99161,419,97,13],[99161,811,163,23],[99161,812,164,17],[99162,202,27,32],[99162,602,125,37],[99162,610,130,28],[99162,613,131,11],[99162,616,132,16],[99162,635,142,8],[99162,639,146,13],[99162,642,149,10],[99162,1101,210,18],[99162,1105,213,10],[99162,1114,218,6],[99163,105,5,20],[99163,128,16,6],[99163,410,93,16],[99163,413,95,15],[99163,602,125,38],[99163,607,128,18],[99163,622,137,27],[99163,636,143,9],[99163,641,148,9],[99163,1033,202,8],[99163,1034,203,10],[99164,121,11,21],[99164,131,19,9],[99164,132,20,9],[99164,133,21,8],[99164,135,23,8],[99164,202,27,33],[99164,244,46,5],[99164,249,51,13],[99164,250,52,10],[99164,602,125,39],[99164,613,131,12],[99164,643,150,4],[99164,1101,210,19],[99164,1113,217,8],[99164,1115,219,6],[99164,1116,220,7],[99164,1117,221,5],[99164,1118,222,10],[99165,102,2,20],[99165,129,17,6],[99165,132,20,10],[99165,602,125,40],[99165,607,128,19],[99165,622,137,28],[99165,636,143,10],[99165,640,147,10],[99165,643,150,5],[99165,802,158,25],[99165,815,167,12],[99165,816,168,11],[99165,818,170,5],[99165,819,171,9],[99166,216,35,13],[99166,246,48,6],[99166,251,53,8],[99166,302,56,23],[99166,314,64,6],[99166,410,93,17],[99166,413,95,16],[99166,426,104,9],[99166,1006,184,21],[99166,1032,201,8],[99166,1035,204,7],[99166,1036,205,8],[99167,202,27,37],[99167,247,49,9],[99167,250,52,11],[99167,338,79,14],[99167,602,125,42],[99167,610,130,32],[99167,639,146,16],[99167,643,150,6],[99167,648,155,5],[99167,1101,210,20],[99167,1112,216,8],[99167,1114,218,7],[99167,1115,219,7],[99167,1116,220,8],[99168,202,27,34],[99168,210,33,17],[99168,602,125,41],[99168,802,158,26],[99168,806,161,9],[99168,811,163,25],[99168,813,165,7],[99168,815,167,17],[99168,819,171,10],[99169,112,8,12],[99169,610,130,29],[99169,621,136,34],[99169,622,137,29],[99169,636,143,11],[99169,641,148,10],[99169,644,151,10],[99169,646,153,9],[99169,647,154,8],[99169,1006,184,22],[99169,1015,189,16],[99169,1031,200,6],[99170,202,27,35],[99170,231,39,18],[99170,247,49,8],[99170,302,56,24],[99170,333,74,6],[99170,338,79,15],[99170,341,82,5],[99170,402,85,23],[99170,403,86,12],[99170,423,101,13],[99170,424,102,9],[99170,426,104,10],[99171,610,130,30],[99171,621,136,35],[99171,622,137,30],[99171,636,143,12],[99171,638,145,6],[99171,639,146,14],[99171,641,148,11],[99171,644,151,11],[99171,1006,184,23],[99171,1031,200,7],[99171,1034,203,11],[99172,115,9,17],[99172,131,19,11],[99172,134,22,9],[99172,202,27,38],[99172,203,28,20],[99172,502,108,10],[99172,510,115,6],[99172,512,117,4],[99172,513,118,9],[99172,514,119,7],[99172,515,120,4],[99172,516,121,2],[99172,517,122,3],[99173,121,11,22],[99173,133,21,9],[99173,202,27,39],[99173,210,33,18],[99173,247,49,10],[99173,326,69,15],[99173,333,74,7],[99173,811,163,26],[99173,812,164,19],[99174,121,11,23],[99174,129,17,7],[99174,131,19,12],[99174,324,68,14],[99174,326,69,16],[99174,338,79,16],[99174,419,97,14],[99174,811,163,27],[99174,812,164,20],[99174,815,167,18],[99174,816,168,12],[99175,106,6,10],[99175,118,10,8],[99175,121,11,24],[99175,133,21,10],[99175,231,39,20],[99175,402,85,25],[99175,419,97,15],[99175,420,98,9],[99175,422,100,9],[99176,302,56,25],[99176,311,62,13],[99176,317,65,25],[99176,320,66,10],[99176,324,68,15],[99176,336,77,8],[99176,341,82,6],[99176,403,86,13],[99176,419,97,16],[99176,427,105,5],[99177,115,9,18],[99177,129,17,8],[99177,132,20,11],[99177,602,125,45],[99177,613,131,14],[99177,622,137,32],[99177,640,147,14],[99177,645,152,9],[99177,802,158,27],[99177,806,161,10],[99177,818,170,6],[99177,819,171,11],[99178,602,125,46],[99178,607,128,20],[99178,610,130,36],[99178,613,131,15],[99178,622,137,33],[99178,634,141,8],[99178,640,147,15],[99178,643,150,7],[99178,802,158,28],[99179,115,9,19],[99179,130,18,9],[99179,202,27,41],[99179,246,48,7],[99179,247,49,11],[99179,251,53,9],[99179,610,130,37],[99179,643,150,8],[99179,1101,210,23],[99179,1105,213,11],[99179,1113,217,10],[99179,1116,220,9],[99180,102,2,22],[99180,130,18,10],[99180,134,22,10],[99180,135,23,9],[99180,231,39,21],[99180,308,61,15],[99180,311,62,14],[99180,338,79,17],[99180,402,85,26],[99180,420,98,10],[99180,422,100,10],[99180,423,101,15],[99180,424,102,10],[99180,427,105,6],[99181,610,130,38],[99181,613,131,16],[99181,616,132,17],[99181,648,155,6],[99181,1009,186,16],[99181,1015,189,18],[99181,1101,210,24],[99181,1105,213,12],[99181,1112,216,9],[99181,1113,217,11],[99181,1115,219,8],[99181,1117,221,6],[99181,1118,222,11],[99182,102,2,23],[99182,121,11,25],[99182,128,16,8],[99182,131,19,13],[99182,134,22,11],[99182,135,23,10],[99182,202,27,42],[99182,203,28,21],[99182,237,41,11],[99182,247,49,12],[99182,249,51,14],[99182,250,52,12],[99182,338,79,18],[99182,339,80,11],[99182,341,82,7],[99183,202,27,43],[99183,244,46,6],[99183,251,53,10],[99183,502,108,11],[99183,510,115,7],[99183,512,117,5],[99183,513,118,10],[99183,514,119,8],[99183,515,120,5],[99183,516,121,3],[99183,610,130,39],[99183,643,150,9],[99183,1101,210,25],[99183,1104,212,10],[99184,102,2,26],[99184,129,17,10],[99184,131,19,14],[99184,134,22,12],[99184,203,28,22],[99184,245,47,9],[99184,249,51,15],[99184,326,69,18],[99184,811,163,29],[99184,812,164,22],[99184,815,167,20],[99184,816,168,13],[99185,610,130,40],[99185,613,131,17],[99185,621,136,37],[99185,622,137,34],[99185,636,143,14],[99185,640,147,16],[99185,642,149,11],[99185,802,158,29],[99185,815,167,19],[99185,818,170,7],[99185,819,171,12],[99186,202,27,45],[99186,246,48,9],[99186,248,50,10],[99186,251,53,11],[99186,302,56,26],[99186,340,81,9],[99186,410,93,18],[99186,413,95,17],[99186,1006,184,25],[99186,1032,201,9],[99186,1036,205,9]];
const rank3DirectSecond65Manifest = {"artifactPath":"evidence/source/configdata/hero-soldier-normal-rank3-direct-second65.v1.json","claimType":"hero-soldier-normal-rank3-direct-second65","claimCount":702,"admissionAuthority":false};
export function validateRank3DirectSecond65(records, evidence, heroIds, soldierVariants, names, publicIds) {
  return validateRank3DirectBatch(records, evidence, heroIds, soldierVariants, names, publicIds,
    rank3DirectSecond65Rows, rank3DirectSecond65Manifest.claimType, 'Rank3 second65');
}

export function validateRank3DirectPilot(records, evidence, heroIds, soldierVariants, names, publicIds) {
  return validateRank3DirectBatch(records, evidence, heroIds, soldierVariants, names, publicIds,
    rank3DirectPilotRows, rank3DirectPilotManifest.claimType, 'Rank3 pilot');
}

function validateRank3DirectBatch(records, evidence, heroIds, soldierVariants, names, publicIds, expected, claimType, labelPrefix) {
  check(evidence?.schemaVersion === 1 && evidence.claimType === claimType
    && evidence.canonical === false && evidence.generated === false && evidence.productionRuntimeDependency === false
    && isDeepStrictEqual(evidence.source, rank3DirectPilotSource), `${labelPrefix} source or evidence boundary`);
  check(Array.isArray(evidence.records) && evidence.records.length === expected.length, `${labelPrefix} claim population`);
  check(records.length === expected.length, `${labelPrefix} canonical population`);
  const labels = new Map();
  for (const name of names) {
    if (!labels.has(name.soldierId)) labels.set(name.soldierId, []);
    labels.get(name.soldierId).push(name);
  }
  return expected.map(([heroId, soldierId, i, e], index) => {
    const key = pairKey(heroId, soldierId);
    check(heroIds.has(heroId) && soldierVariants.get(soldierId) === 'NORMAL', `${labelPrefix} identity ${key}`);
    check(!publicIds.has(heroId), `${labelPrefix} public Hero ${heroId}`);
    const label = labels.get(soldierId);
    check(label?.length === 1 && label[0].evidenceClass === 'A' && label[0].nameKo?.trim(), `${labelPrefix} localization ${key}`);
    const source = evidence.records[index];
    check(source?.recordLocator === `/${i}` && isDeepStrictEqual(source.claim, {
      heroId, soldierId, fieldLocator: `/${i}/GetSoldierHeros_ID/${e}`,
    }), `${labelPrefix} physical locator ${key}`);
    const raw = source.rawFields;
    check(raw?.ID === soldierId && raw.Rank === 3 && Array.isArray(raw.GetSoldierHeros_ID)
      && raw.GetSoldierHeros_ID[e] === heroId && raw.GetSoldierHeros_ID.filter(id => id === heroId).length === 1,
    `${labelPrefix} original Rank/element ${key}`);
    const provenance = [{ sourceKind: 'BASE_SOLDIER_HERO', sourceClass: 'DIRECT',
      origin: { table: 'ConfigDataSoldierInfo', recordId: soldierId, recordKeyField: 'ID', field: 'GetSoldierHeros_ID' } }];
    check(isDeepStrictEqual(records[index], { heroId, soldierId, evidenceClass: 'A',
      evidencePoolLocator: `${directManifestPath}#heroId=${heroId}&soldierId=${soldierId}`, provenance,
    }), `${labelPrefix} canonical pair/provenance ${key}`);
    return { heroId, soldierId, provenance };
  });
}

export async function validateHeroSoldierRelations() {
  const rewardEvidence = await validateSpHeroRewardSource();
  const [
    directManifest,
    canonicalWithPilot,
    heroOwner,
    soldierOwner,
    lanceDocuments,
    normalNames,
    spSoldierSourceDoc,
    soldierSourceManifest,
    sourceSemantics,
    hero15SpAdmission,
    hero15DirectBytes,
    soldierSourceBytes,
    spSoldierSourceBytes,
  ] = await Promise.all([
    readJson(directManifestPath),
    readJson(canonicalPath),
    readJson(heroOwnerPath),
    readJson(soldierOwnerPath),
    readLanceDirectEvidence(),
    readJson('canonical/normal-soldier-localizations-ko.v1.json'),
    readJson(spSoldierSourcePath),
    readJson(soldierSourceManifestPath),
    readJson(sourceSemanticsPath),
    readJson(hero15SpAdmissionPath),
    readBytes(hero15DirectAdmissionPath),
    readBytes(soldierSourcePath),
    readBytes(spSoldierSourcePath),
  ]);

  exactKeys(directManifest, [
    'schemaVersion','sourceRole','canonical','generated','productionRuntimeDependency','canonicalTarget',
    'claimScope','locatorFormat','locatorSemantics','sourceSemanticsContract','sources',
    'preservedBaselineRegression','knownLimitations','claimScopedAdmissionEvidence','claimScopedDirectAdmissionEvidence','hero16DirectAdmissionEvidence','hero16PrivateDirectEvidence','rank3DirectPilotEvidence','rank3DirectFirst65Evidence','rank3DirectSecond65Evidence'
  ], 'direct-source provenance manifest');
  check(directManifest.schemaVersion === 1
    && directManifest.sourceRole === 'hero_soldier_direct_source_provenance'
    && directManifest.canonical === false
    && directManifest.generated === false
    && directManifest.productionRuntimeDependency === false,
  'direct-source manifest authority boundary changed');
  check(directManifest.canonicalTarget === canonicalPath, 'direct-source manifest canonical target drift');
  check(directManifest.sourceSemanticsContract === sourceSemanticsPath, 'direct-source semantics contract locator drift');
  check(directManifest.locatorFormat === `${directManifestPath}#heroId=<HeroID>&soldierId=<SoldierID>`, 'direct-source locator format drift');
  check(directManifest.claimScope === 'Current admitted Hero-Soldier relation claims only; this manifest resolves provenance to retained direct source evidence and does not define future relation completeness or admission.', 'direct-source manifest scope must remain admission-bounded');
  check(directManifest.locatorSemantics === 'The fragment identifies one current canonical Hero-Soldier claim. Its support is resolved by applying the retained source-kind semantics to the listed pinned ConfigData artifacts and, for scoped derived claims, the linked claim-scoped evidence artifact; this manifest contains no relation rows and is not a relation population or admission authority.', 'direct-source locator semantics drift');
  check(isDeepStrictEqual(directManifest.claimScopedAdmissionEvidence, {
    artifactPath: hero15SpAdmissionPath,
    claimType: 'hero-soldier-sp-inherited-relations',
    evidenceClass: 'B',
    sourceKind: 'SP_SOLDIER_INHERIT',
    claimCount: 7,
    locatorFormat: `${directManifestPath}#heroId=<HeroID>&soldierId=<SP SoldierID>`,
    admissionAuthority: false,
  }), 'claim-scoped derived admission evidence link drift');

  check(isDeepStrictEqual(directManifest.claimScopedDirectAdmissionEvidence, {
    artifactPath: hero15DirectAdmissionPath,
    claimType: 'hero-soldier-normal-direct-relations',
    evidenceClass: 'A',
    sourceKind: 'BASE_SOLDIER_HERO',
    claimCount: 3,
    locatorFormat: `${directManifestPath}#heroId=<HeroID>&soldierId=<SoldierID>`,
    admissionAuthority: false,
  }), 'claim-scoped NORMAL direct admission evidence link drift');
  check(isDeepStrictEqual(directManifest.hero16DirectAdmissionEvidence, {
    ...directManifest.claimScopedDirectAdmissionEvidence, artifactPath: lanceEvidencePath, claimCount: 5,
  }), 'Hero 16 claim-scoped direct evidence link drift');
  const { evidence: lanceEvidence, privateEvidence } = lanceDocuments;
  check(isDeepStrictEqual(directManifest.hero16PrivateDirectEvidence, {
    ...directManifest.claimScopedDirectAdmissionEvidence, artifactPath: lancePrivateEvidencePath, claimCount: privateEvidence.records.length,
  }), 'Hero 16 private direct evidence link drift');
  const scopedDirectEdges = verifyHero15DirectAdmission(hero15DirectBytes, soldierOwner);

  const sources = directManifest.sources;
  const expectedSourceSpecs = {
    BASE_SOLDIER_HERO: {
      artifactPath: soldierSourcePath,
      artifactGitBlobSha1: 'bcfcd84df8647646aa42ab95793b0bae58cb0edd',
      manifestPath: soldierSourceManifestPath,
      originalSourcePath: 'data/configdata/ConfigDataSoldierInfo.json',
      originalSourceGitBlobSha1: '23649493c4d4c602e8d990db7bb5fade11747cc3',
      sourceTable: 'ConfigDataSoldierInfo',
      sourceField: 'GetSoldierHeros_ID',
    },
    SP_HERO_REWARD: {
      artifactPath: rewardEvidence.sourcePath,
      artifactGitBlobSha1: 'faec10b937b8bd8678415df83ccacdba10848778',
      manifestPath: rewardEvidence.manifestPath,
      originalSourcePath: 'data/configdata/ConfigDataSPHeroInfo.json',
      originalSourceGitBlobSha1: 'c3dc00ad0e1454481715ade378f56104febed9a3',
      sourceTable: 'ConfigDataSPHeroInfo',
      sourceField: 'SecondStageRewardSoldiers',
    },
    SP_SOLDIER_EXPAND: {
      artifactPath: spSoldierSourcePath,
      artifactGitBlobSha1: 'f1d5ba516c38f20d71a07e9f26e565c1ff8e04dd',
      manifestPath: soldierSourceManifestPath,
      originalSourcePath: 'data/configdata/ConfigDataSPSoldierInfo.json',
      originalSourceGitBlobSha1: '93dd784a7de913daa6d72f5df6cf6890a710c58a',
      sourceTable: 'ConfigDataSPSoldierInfo',
      sourceField: 'SecondStageExpandHeroList',
    },
    SP_SOLDIER_INHERIT: {
      artifactPath: spSoldierSourcePath,
      artifactGitBlobSha1: 'f1d5ba516c38f20d71a07e9f26e565c1ff8e04dd',
      manifestPath: soldierSourceManifestPath,
      originalSourcePath: 'data/configdata/ConfigDataSPSoldierInfo.json',
      originalSourceGitBlobSha1: '93dd784a7de913daa6d72f5df6cf6890a710c58a',
      sourceTable: 'ConfigDataSPSoldierInfo',
      supportField: 'NormalSoliderId',
      spIdField: 'ID',
    },
  };
  check(isDeepStrictEqual(sources, expectedSourceSpecs), 'direct-source artifact/provenance mapping drift');
  check(gitBlobSha1(soldierSourceBytes) === sources.BASE_SOLDIER_HERO.artifactGitBlobSha1, 'preserved SoldierInfo artifact bytes drift');
  check(gitBlobSha1(spSoldierSourceBytes) === sources.SP_SOLDIER_EXPAND.artifactGitBlobSha1, 'preserved SPSoldierInfo artifact bytes drift');

  check(soldierSourceManifest.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && soldierSourceManifest.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  'pinned Soldier source repository/commit drift');
  exactKeys(hero15SpAdmission, [
    'schemaVersion','claimType','evidenceClass','canonical','generated','productionRuntimeDependency',
    'claimScope','source','parentRelation','supportRelation','transformation','admissionBasis','records'
  ], 'Hero 15 SP inherited relation evidence');
  check(hero15SpAdmission.schemaVersion === 1
    && hero15SpAdmission.claimType === 'hero-soldier-sp-inherited-relations'
    && hero15SpAdmission.evidenceClass === 'B'
    && hero15SpAdmission.canonical === false
    && hero15SpAdmission.generated === false
    && hero15SpAdmission.productionRuntimeDependency === false,
  'Hero 15 SP inherited evidence authority or class drift');
  check(hero15SpAdmission.source?.repository === soldierSourceManifest.source.repository
    && hero15SpAdmission.source?.commit === soldierSourceManifest.source.commit
    && hero15SpAdmission.source?.tree === soldierSourceManifest.source.commitTree
    && hero15SpAdmission.source?.configDataSubtree === soldierSourceManifest.source.configDataSubtree
    && hero15SpAdmission.source?.sourceVersionStatus === 'unknown'
    && hero15SpAdmission.source?.originalPath === soldierSourceManifest.artifacts.spSoldierInfo.sourcePath
    && hero15SpAdmission.source?.originalBlobSha1 === soldierSourceManifest.artifacts.spSoldierInfo.gitBlobSha1
    && hero15SpAdmission.source?.preservedArtifactPath === spSoldierSourcePath
    && hero15SpAdmission.source?.preservedArtifactBlobSha1 === sources.SP_SOLDIER_INHERIT.artifactGitBlobSha1
    && hero15SpAdmission.source?.sourceManifestPath === soldierSourceManifestPath,
  'Hero 15 SP inherited source pin drift');
  check(hero15SpAdmission.parentRelation?.canonicalPath === canonicalPath
    && hero15SpAdmission.parentRelation?.sourceKind === 'BASE_SOLDIER_HERO'
    && hero15SpAdmission.parentRelation?.sourceTable === 'ConfigDataSoldierInfo'
    && hero15SpAdmission.parentRelation?.sourceField === 'GetSoldierHeros_ID'
    && hero15SpAdmission.parentRelation?.sourceArtifactPath === soldierSourcePath,
  'Hero 15 SP inherited parent evidence contract drift');
  check(hero15SpAdmission.supportRelation?.kind === 'SP_FORM_LINK'
    && hero15SpAdmission.supportRelation?.sourceTable === 'ConfigDataSPSoldierInfo'
    && hero15SpAdmission.supportRelation?.spKeyField === 'ID'
    && hero15SpAdmission.supportRelation?.normalField === 'NormalSoliderId'
    && hero15SpAdmission.supportRelation?.sourceArtifactPath === spSoldierSourcePath,
  'Hero 15 SP_FORM_LINK evidence contract drift');
  check(hero15SpAdmission.transformation?.sourceKind === 'SP_SOLDIER_INHERIT'
    && hero15SpAdmission.transformation?.sourceClass === 'DERIVED'
    && hero15SpAdmission.transformation?.contractPath === `${sourceSemanticsPath}#edgeSourceKinds.SP_SOLDIER_INHERIT`
    && hero15SpAdmission.transformation?.requiresSupportRelation === 'SP_FORM_LINK'
    && hero15SpAdmission.transformation?.rule === sourceSemantics.edgeSourceKinds?.SP_SOLDIER_INHERIT?.interpretation,
  'Hero 15 SP inheritance transformation drift');
  check(hero15SpAdmission.admissionBasis?.priorValidatedTransformationClaims === 175
    && hero15SpAdmission.admissionBasis?.owningValidator === 'tools/validate-hero-soldier-relations.mjs'
    && hero15SpAdmission.admissionBasis?.priorCanonicalBaseline?.relationCount === 386
    && hero15SpAdmission.admissionBasis?.priorCanonicalBaseline?.provenanceCount === 387
    && hero15SpAdmission.admissionBasis?.priorCanonicalBaseline?.recordsSha256 === preHero15SpBaselineSha256
    && typeof hero15SpAdmission.admissionBasis?.limitation === 'string'
    && hero15SpAdmission.admissionBasis.limitation.includes('source-version label remains unknown'),
  'Hero 15 SP inheritance admission basis or limitation drift');
  check(Array.isArray(hero15SpAdmission.records)
    && isDeepStrictEqual(hero15SpAdmission.records.map((row) => [row.heroId, row.spSoldierId]), hero15SpAdmissionPairs),
  'Hero 15 SP inherited evidence claim set drift');
  for (const row of hero15SpAdmission.records) {
    exactKeys(row, ['heroId','normalSoldierId','spSoldierId','evidenceClass','parentLocator','supportLocator','normalValue','transformation'], `Hero 15 SP inherited evidence ${row.spSoldierId}`);
    check(row.heroId === 15 && row.evidenceClass === 'B'
      && row.parentLocator === `${canonicalPath}#heroId=15&soldierId=${row.normalSoldierId}`
      && row.supportLocator === `ConfigDataSPSoldierInfo#ID=${row.spSoldierId}/NormalSoliderId`
      && row.normalValue === row.normalSoldierId
      && row.transformation === 'SP_SOLDIER_INHERIT',
    `Hero 15 SP inherited evidence locator or transformation drift for ${row.spSoldierId}`);
  }
  check(soldierSourceManifest.artifacts?.soldierInfoEndpoints?.repoPreservedPath === soldierSourcePath
    && soldierSourceManifest.artifacts.soldierInfoEndpoints.gitBlobSha1 === sources.BASE_SOLDIER_HERO.originalSourceGitBlobSha1,
  'SoldierInfo direct-source provenance mismatch');
  check(soldierSourceManifest.artifacts?.spSoldierInfo?.repoPreservedPath === spSoldierSourcePath
    && soldierSourceManifest.artifacts.spSoldierInfo.gitBlobSha1 === sources.SP_SOLDIER_EXPAND.originalSourceGitBlobSha1,
  'SPSoldierInfo direct-source provenance mismatch');

  const soldierSourceDoc = JSON.parse(soldierSourceBytes);
  check(lanceEvidence.source.gitBlobSha1 === sources.BASE_SOLDIER_HERO.originalSourceGitBlobSha1
    && lanceEvidence.source.path === sources.BASE_SOLDIER_HERO.originalSourcePath
    && lanceEvidence.preservedArtifact === soldierSourcePath
    && lanceEvidence.source.commit === soldierSourceManifest.source.commit, 'Hero 16 SoldierInfo source pin drift');
  exactKeys(sourceSemantics, [
    'schemaVersion','responsibility','canonical','generated','productionRuntimeDependency',
    'supportedClaim','claimScope','edgeSourceKinds','supportRelationKinds','compositionRules','limitations'
  ], 'Hero-Soldier source semantics');
  check(sourceSemantics.schemaVersion === 1
    && sourceSemantics.responsibility === 'Hero-Soldier direct-source interpretation'
    && sourceSemantics.canonical === false
    && sourceSemantics.generated === false
    && sourceSemantics.productionRuntimeDependency === false,
  'Hero-Soldier source-semantics authority boundary changed');
  check(sourceSemantics.claimScope.includes('current Hero-Soldier canonical claims')
    && sourceSemantics.claimScope.includes('not a source-population inventory')
    && sourceSemantics.claimScope.includes('not') && sourceSemantics.claimScope.includes('admission authority'),
  'Hero-Soldier source-semantics scope drift');

  const kinds = sourceSemantics.edgeSourceKinds;
  const directKinds = sourceSemantics.compositionRules?.directSourceKinds;
  const derivedKinds = sourceSemantics.compositionRules?.derivedSourceKinds;
  check(isDeepStrictEqual(directKinds, ['BASE_SOLDIER_HERO', 'SP_HERO_REWARD', 'SP_SOLDIER_EXPAND'])
    && isDeepStrictEqual(derivedKinds, ['SP_SOLDIER_INHERIT']),
  'Hero-Soldier source-kind set drift');
  for (const kind of directKinds) {
    const spec = kinds?.[kind];
    const carrierSpec = sources?.[kind];
    check(spec?.class === 'DIRECT' && carrierSpec, `missing direct source semantics for ${kind}`);
    check(spec.sourceArtifactPath === carrierSpec.artifactPath
      && spec.table === carrierSpec.sourceTable
      && spec.field === carrierSpec.sourceField,
    `direct-source carrier differs from current-native semantics for ${kind}`);
    check(spec.recordKeyField === 'ID', `unsupported record-key field for ${kind}`);
  }
  const inheritSpec = kinds?.SP_SOLDIER_INHERIT;
  const link = sourceSemantics.supportRelationKinds?.[inheritSpec?.requiresSupportRelation];
  check(inheritSpec?.class === 'DERIVED'
    && isDeepStrictEqual(inheritSpec.allowedParentKinds, ['BASE_SOLDIER_HERO', 'SP_HERO_REWARD'])
    && link?.class === 'SUPPORT_ONLY'
    && link.sourceArtifactPath === sources.SP_SOLDIER_INHERIT.artifactPath
    && link.table === sources.SP_SOLDIER_INHERIT.sourceTable
    && link.normalField === sources.SP_SOLDIER_INHERIT.supportField
    && link.spField === sources.SP_SOLDIER_INHERIT.spIdField
    && link.createsHeroSoldierEdge === false
    && link.inferenceForbidden === true,
  'SP inheritance/support semantics drift');
  check(sourceSemantics.compositionRules.duplicatePairBehavior === 'MERGE_PROVENANCE'
    && sourceSemantics.compositionRules.multipleIndependentProvenanceAllowed === true
    && sourceSemantics.compositionRules.spExpandIsAdditiveNotFullList === true
    && sourceSemantics.compositionRules.spFormLinkAloneCreatesNoEdge === true,
  'Hero-Soldier composition semantics drift');

  check(Array.isArray(canonicalWithPilot?.records), 'canonical records are missing');
  const pilotKeys = new Set(rank3DirectPilotRows.map(([h,s]) => pairKey(h,s)));
  const pilotRows = canonicalWithPilot.records.filter(row => pilotKeys.has(pairKey(row.heroId,row.soldierId)));
  const first65Keys = new Set(rank3DirectFirst65Rows.map(([h,s]) => pairKey(h,s)));
  const first65Rows = canonicalWithPilot.records.filter(row => first65Keys.has(pairKey(row.heroId,row.soldierId)));
  const second65Keys = new Set(rank3DirectSecond65Rows.map(([h,s]) => pairKey(h,s)));
  const second65Rows = canonicalWithPilot.records.filter(row => second65Keys.has(pairKey(row.heroId,row.soldierId)));
  const canonical = { ...canonicalWithPilot, records: canonicalWithPilot.records.filter(row => {
    const key = pairKey(row.heroId,row.soldierId);
    return !pilotKeys.has(key) && !first65Keys.has(key) && !second65Keys.has(key);
  }) };

  exactKeys(canonical, ['schemaVersion','scope','heroEndpointOwner','soldierEndpointOwner','evidencePool','records'], 'canonical Hero-Soldier document');
  check(canonical.schemaVersion === 1, 'unsupported canonical schemaVersion');
  check(canonical.evidencePool === directManifestPath, 'canonical direct-source evidence manifest locator drift');
  check(Array.isArray(canonical.records), 'canonical records are missing');
  check(Array.isArray(heroOwner.records) && Array.isArray(soldierOwner.records), 'canonical endpoint owners are malformed');
  check(Array.isArray(soldierSourceDoc.records) && Array.isArray(spSoldierSourceDoc.records), 'preserved Soldier source records are malformed');

  const heroIds = new Set();
  for (const row of heroOwner.records) {
    check(Number.isInteger(row.heroId) && !heroIds.has(row.heroId), `malformed or duplicate Hero endpoint ${row.heroId}`);
    heroIds.add(row.heroId);
  }
  const soldierVariant = new Map();
  for (const row of soldierOwner.records) {
    check(Number.isInteger(row.id) && !soldierVariant.has(row.id), `malformed or duplicate Soldier endpoint ${row.id}`);
    check(row.variant === 'NORMAL' || row.variant === 'SP', `unsupported Soldier variant for ${row.id}`);
    soldierVariant.set(row.id, row.variant);
  }

  check(heroIds.has(16), 'missing Hero 16 identity');
  const lanceEdges = validateLanceDirectRelations(canonical.records, lanceDocuments, soldierSourceDoc.records,
    soldierOwner.records, normalNames.records, heroOwner.records);
  const lanceKeys = new Set(lanceEdges.map(row => pairKey(row.heroId, row.soldierId)));
  const previousRecords = canonical.records.filter(row => !lanceKeys.has(pairKey(row.heroId, row.soldierId)));
  const canonicalByPair = new Map();
  let previousHeroId = -Infinity;
  let previousSoldierId = -Infinity;
  for (const row of canonical.records) {
    exactKeys(row, ['heroId','soldierId','evidenceClass','evidencePoolLocator','provenance'], `canonical Hero-Soldier ${row.heroId}:${row.soldierId}`);
    check(Number.isInteger(row.heroId) && Number.isInteger(row.soldierId), 'malformed canonical relation endpoints');
    const key = pairKey(row.heroId, row.soldierId);
    check(!canonicalByPair.has(key), `duplicate canonical pair ${key}`);
    check(!hero15DirectIds.has(row.soldierId) || row.heroId === 15,
      `canonical pair outside approved Hero 15 NORMAL relation keys: ${key}`);
    check(row.heroId > previousHeroId || (row.heroId === previousHeroId && row.soldierId > previousSoldierId), `canonical relation ordering drift at ${key}`);
    previousHeroId = row.heroId;
    previousSoldierId = row.soldierId;
    check(heroIds.has(row.heroId), `canonical pair ${key} references missing Hero endpoint`);
    check(soldierVariant.has(row.soldierId), `canonical pair ${key} references missing Soldier endpoint`);
    check(row.evidenceClass === 'B' || ((row.heroId === 15 || lanceKeys.has(key)) && row.evidenceClass === 'A'), `canonical pair ${key} evidence class drift`);
    if (row.evidenceClass === 'A') {
      check((row.heroId === 15 || lanceKeys.has(key)) && row.provenance.every((item) => item.sourceKind === 'BASE_SOLDIER_HERO' && item.sourceClass === 'DIRECT'), `A-class canonical pair ${key} is outside the approved NORMAL direct-source slice`);
    }
    check(row.evidencePoolLocator === `${directManifestPath}#heroId=${row.heroId}&soldierId=${row.soldierId}`, `canonical pair ${key} direct-source evidence locator drift`);
    check(Array.isArray(row.provenance) && row.provenance.length > 0, `canonical pair ${key} has no provenance`);
    canonicalByPair.set(key, row);
  }

  // Keep the earlier source reconstruction within its original endpoint scope.
  // Lance direct claims are checked separately and never seed SP inheritance.
  const priorAdmission = previousRecords.filter(row => !hero15DirectIds.has(row.soldierId));
  const { reconstructionScope } = lanceEvidence.preservationBaseline;
  const targetHeroIds = new Set(reconstructionScope.heroIds);
  const targetSoldierIds = new Set(reconstructionScope.soldierIds);
  const byPair = new Map();

  for (const row of soldierSourceDoc.records) {
    if (!targetSoldierIds.has(row.ID) || soldierVariant.get(row.ID) !== 'NORMAL') continue;
    const spec = kinds.BASE_SOLDIER_HERO;
    const heroList = row[spec.field];
    check(Array.isArray(heroList), `${spec.table}.ID=${row.ID} has malformed ${spec.field}`);
    for (const heroId of heroList) {
      addProvenance(byPair, targetHeroIds, targetSoldierIds, heroId, row.ID, {
        sourceKind: 'BASE_SOLDIER_HERO',
        sourceClass: spec.class,
        origin: { table: spec.table, recordId: row.ID, recordKeyField: spec.recordKeyField, field: spec.field },
      });
    }
  }

  for (const row of rewardEvidence.records) {
    const spec = kinds.SP_HERO_REWARD;
    for (const soldierId of row[spec.field]) {
      addProvenance(byPair, targetHeroIds, targetSoldierIds, row[spec.recordKeyField], soldierId, {
        sourceKind: 'SP_HERO_REWARD',
        sourceClass: spec.class,
        origin: { table: spec.table, recordId: row[spec.recordKeyField], recordKeyField: spec.recordKeyField, field: spec.field },
      });
    }
  }

  for (const row of spSoldierSourceDoc.records) {
    if (!targetSoldierIds.has(row.ID) || soldierVariant.get(row.ID) !== 'SP') continue;
    const spec = kinds.SP_SOLDIER_EXPAND;
    const expandedHeroes = row[spec.field] ?? [];
    check(Array.isArray(expandedHeroes), `${spec.table}.ID=${row.ID} has malformed ${spec.field}`);
    for (const heroId of expandedHeroes) {
      addProvenance(byPair, targetHeroIds, targetSoldierIds, heroId, row[spec.recordKeyField], {
        sourceKind: 'SP_SOLDIER_EXPAND',
        sourceClass: spec.class,
        origin: { table: spec.table, recordId: row[spec.recordKeyField], recordKeyField: spec.recordKeyField, field: spec.field },
      });
    }
  }

  const directEdges = [...byPair.values()].map((edge) => ({ heroId: edge.heroId, soldierId: edge.soldierId, provenance: [...edge.provenance] }));
  for (const row of spSoldierSourceDoc.records) {
    if (!targetSoldierIds.has(row.ID) || soldierVariant.get(row.ID) !== 'SP') continue;
    if (!targetSoldierIds.has(row[link.normalField])) continue;
    check(Number.isInteger(row[link.normalField]), `ConfigDataSPSoldierInfo.ID=${row.ID} has malformed NormalSoliderId`);
    for (const parent of directEdges) {
      if (parent.soldierId !== row[link.normalField]) continue;
      for (const provenance of parent.provenance) {
        if (!kinds.SP_SOLDIER_INHERIT.allowedParentKinds.includes(provenance.sourceKind)) continue;
        addProvenance(byPair, targetHeroIds, targetSoldierIds, parent.heroId, row.ID, {
          sourceKind: 'SP_SOLDIER_INHERIT',
          sourceClass: inheritSpec.class,
          origin: provenance.origin,
          parentEdge: { heroId: parent.heroId, soldierId: row[link.normalField], parentSourceKind: provenance.sourceKind },
          supportRelation: {
            kind: inheritSpec.requiresSupportRelation,
            table: link.table,
            recordId: row[link.spField],
            normalSoldierId: row[link.normalField],
            spSoldierId: row[link.spField],
          },
        });
      }
    }
  }

  const reconstructed = [...byPair.values()].sort((a, b) => a.heroId - b.heroId || a.soldierId - b.soldierId);
  const hero15NormalAdmissions = reconstructed.filter((row) => row.heroId === 15
    && row.provenance.length > 0
    && row.provenance.every((item) => item.sourceKind === 'BASE_SOLDIER_HERO'));
  const hero15SpInheritanceCandidates = reconstructed.filter((row) => row.heroId === 15
    && row.provenance.some((item) => item.sourceKind === 'SP_SOLDIER_INHERIT'));
  check(hero15NormalAdmissions.length === 7, `expected seven source-supported Hero 15 NORMAL admissions; found ${hero15NormalAdmissions.length}`);
  check(isDeepStrictEqual(hero15NormalAdmissions.map((row) => row.soldierId), hero15PriorNormalIds), 'Hero 15 NORMAL source-derived admission set drift');
  check(hero15SpInheritanceCandidates.length === hero15SpAdmission.records.length
    && isDeepStrictEqual(hero15SpInheritanceCandidates.map((row) => [row.heroId, row.soldierId]), hero15SpAdmission.records.map((row) => [row.heroId, row.spSoldierId])),
  'Hero 15 source-derived SP candidates differ from the independently recorded admission claims');
  for (const record of hero15SpAdmission.records) {
    const candidate = hero15SpInheritanceCandidates.find((row) => row.heroId === record.heroId && row.soldierId === record.spSoldierId);
    const parent = canonicalByPair.get(pairKey(record.heroId, record.normalSoldierId));
    const spSource = spSoldierSourceDoc.records.find((row) => row.ID === record.spSoldierId);
    check(parent?.evidenceClass === 'A'
      && parent.provenance.length === 1
      && parent.provenance[0].sourceKind === 'BASE_SOLDIER_HERO'
      && candidate?.provenance.length === 1
      && candidate.provenance[0].sourceKind === 'SP_SOLDIER_INHERIT'
      && spSource?.ID === record.spSoldierId
      && spSource?.[link.normalField] === record.normalSoldierId
      && record.normalValue === spSource?.[link.normalField],
    `Hero 15 SP inherited claim lacks its approved NORMAL parent or explicit SP_FORM_LINK: ${record.heroId}:${record.spSoldierId}`);
    const canonicalRow = canonicalByPair.get(pairKey(record.heroId, record.spSoldierId));
    check(canonicalRow?.evidenceClass === record.evidenceClass
      && isDeepStrictEqual(canonicalRow.provenance, candidate.provenance),
    `Hero 15 SP canonical admission or complete parent/support provenance drift: ${record.heroId}:${record.spSoldierId}`);
  }

  const preLanceEdges = [...reconstructed, ...scopedDirectEdges];
  const admittedReconstructed = [...preLanceEdges, ...lanceEdges];
  const admittedByPair = new Map(admittedReconstructed.map((row) => [pairKey(row.heroId, row.soldierId), row]));
  check(admittedByPair.size === admittedReconstructed.length, 'duplicate reconstructed relation key');
  const missing = [...canonicalByPair.keys()].filter((key) => !admittedByPair.has(key));
  const extra = [...admittedByPair.keys()].filter((key) => !canonicalByPair.has(key));
  const provenanceMismatches = [];
  for (const [key, canonicalRow] of canonicalByPair) {
    const sourceRow = admittedByPair.get(key);
    if (sourceRow && !isDeepStrictEqual(canonicalRow.provenance, sourceRow.provenance)) provenanceMismatches.push(key);
  }

  const provenanceCount = admittedReconstructed.reduce((sum, row) => sum + row.provenance.length, 0);
  const sourceKindCounts = { BASE_SOLDIER_HERO: 0, SP_HERO_REWARD: 0, SP_SOLDIER_EXPAND: 0, SP_SOLDIER_INHERIT: 0 };
  for (const row of admittedReconstructed) for (const provenance of row.provenance) {
    check(Object.hasOwn(sourceKindCounts, provenance.sourceKind), `unsupported reconstructed source kind ${provenance.sourceKind}`);
    sourceKindCounts[provenance.sourceKind] += 1;
  }
  const multiProvenance = admittedReconstructed.filter((row) => row.provenance.length > 1);

  const hero15Canonical = canonical.records.filter((row) => row.heroId === 15);
  const hero15NormalCanonical = hero15Canonical.filter((row) => soldierVariant.get(row.soldierId) === 'NORMAL');
  const hero15SpCanonical = hero15Canonical.filter((row) => soldierVariant.get(row.soldierId) === 'SP');
  check(isDeepStrictEqual(hero15NormalCanonical.map((row) => row.soldierId), HERO15_NORMAL_SOLDIER_IDS), 'Hero 15 Canonical NORMAL admission set drift');
  check(hero15NormalCanonical.every((row) => row.evidenceClass === 'A' && row.provenance.length === 1 && row.provenance[0].sourceKind === 'BASE_SOLDIER_HERO'), 'Hero 15 NORMAL Canonical contains an unsupported relation');
  check(isDeepStrictEqual(hero15SpCanonical.map((row) => row.soldierId), HERO15_SP_SOLDIER_IDS), 'Hero 15 Canonical SP admission set drift');
  check(hero15SpCanonical.every((row) => row.evidenceClass === 'B' && row.provenance.length === 1 && row.provenance[0].sourceKind === 'SP_SOLDIER_INHERIT'), 'Hero 15 SP Canonical contains an unsupported or promoted direct-source claim');

  check(missing.length === 0, `missing canonical-supported edges: ${missing.join(', ') || 'none'}`);
  check(extra.length === 0, `extra direct-source edges within current admitted target: ${extra.join(', ') || 'none'}`);
  verifyPreLanceBaseline(canonical, previousRecords, preLanceEdges, lanceEvidence.preservationBaseline);
  check(provenanceMismatches.length === 0, `provenance mismatches: ${provenanceMismatches.join(', ') || 'none'}`);
  const priorRecords = previousRecords.filter((row) => row.heroId !== 15);
  const priorRecordsSha256 = createHash('sha256').update(JSON.stringify(priorRecords)).digest('hex');
  check(priorRecordsSha256 === directManifest.preservedBaselineRegression.baselineRecordsSha256, 'existing 379 canonical relation Pair/Provenance set changed');
  const spAdmissionPairKeys = new Set(hero15SpAdmissionPairs.map(([heroId, soldierId]) => pairKey(heroId, soldierId)));
  check(priorAdmission.length === 393
    && priorAdmission.reduce((sum, row) => sum + row.provenance.length, 0) === 394
    && createHash('sha256').update(JSON.stringify(priorAdmission)).digest('hex') === priorRelationBaselineSha256,
  'pre-Hero-15-NORMAL canonical Pair/Type/Provenance baseline changed');
  const preSpAdmissionRecords = priorAdmission.filter((row) => !spAdmissionPairKeys.has(pairKey(row.heroId, row.soldierId)));
  check(preSpAdmissionRecords.length === 386
    && preSpAdmissionRecords.reduce((sum, row) => sum + row.provenance.length, 0) === 387
    && createHash('sha256').update(JSON.stringify(preSpAdmissionRecords)).digest('hex') === preHero15SpBaselineSha256
    && hero15SpAdmission.admissionBasis.priorCanonicalBaseline.recordsSha256 === preHero15SpBaselineSha256,
  'pre-Hero-15-SP canonical Pair/Type/Provenance/meaning baseline changed');
  check(isDeepStrictEqual(directManifest.preservedBaselineRegression, {
    relationCount: 379,
    provenanceCount: 380,
    sourceKindCounts: {
      BASE_SOLDIER_HERO: 170,
      SP_HERO_REWARD: 5,
      SP_SOLDIER_EXPAND: 30,
      SP_SOLDIER_INHERIT: 175,
    },
    baselineRecordsSha256: '61ea23215c88306ef9cc842477afc36e6e52ab808aaccead27fe0c01045be974',
    multiProvenanceEdges: [{ heroId: 37, soldierId: 5423, provenanceCount: 2 }],
  }), 'direct-source manifest current regression metadata drift');
  const priorMulti = priorRecords.filter(row => row.provenance.length > 1)
    .map(({ heroId, soldierId, provenance }) => ({ heroId, soldierId, provenanceCount: provenance.length }));
  check(isDeepStrictEqual(priorMulti, directManifest.preservedBaselineRegression.multiProvenanceEdges),
    'preserved dual-provenance edge regression drift');

  check(isDeepStrictEqual(directManifest.rank3DirectPilotEvidence, rank3DirectPilotManifest), 'Rank3 pilot manifest link drift');
  const pilotBytes = await readBytes(rank3DirectPilotPath);
  check(createHash('sha256').update(pilotBytes).digest('hex') === rank3DirectPilotSha256, 'Rank3 pilot evidence SHA-256 mismatch');
  const publication = await readJson('docs/decisions/hero-index-publication.v1.json');
  const publicIds = new Set(publication.approvedScope.detailHeroIds);
  const pilotEdges = validateRank3DirectPilot(pilotRows, JSON.parse(pilotBytes), heroIds, soldierVariant, normalNames.records, publicIds);
  check(isDeepStrictEqual(directManifest.rank3DirectFirst65Evidence, rank3DirectFirst65Manifest), 'Rank3 first65 manifest link drift');
  const first65Bytes = await readBytes(rank3DirectFirst65Path);
  check(createHash('sha256').update(first65Bytes).digest('hex') === rank3DirectFirst65Sha256, 'Rank3 first65 evidence SHA-256 mismatch');
  const first65Edges = validateRank3DirectFirst65(first65Rows, JSON.parse(first65Bytes), heroIds, soldierVariant, normalNames.records, publicIds);
  check(isDeepStrictEqual(directManifest.rank3DirectSecond65Evidence, rank3DirectSecond65Manifest), 'Rank3 second65 manifest link drift');
  const second65Bytes = await readBytes(rank3DirectSecond65Path);
  check(createHash('sha256').update(second65Bytes).digest('hex') === rank3DirectSecond65Sha256, 'Rank3 second65 evidence SHA-256 mismatch');
  const second65Edges = validateRank3DirectSecond65(second65Rows, JSON.parse(second65Bytes), heroIds, soldierVariant, normalNames.records, publicIds);
  const rank3Count = pilotEdges.length + first65Edges.length + second65Edges.length;
  const all = canonicalWithPilot.records;
  check(all.length === admittedReconstructed.length + rank3Count && all.every((row,i) => i === 0 || row.heroId > all[i-1].heroId
    || (row.heroId === all[i-1].heroId && row.soldierId > all[i-1].soldierId)), 'Rank3 pilot full owner ordering');
  sourceKindCounts.BASE_SOLDIER_HERO += rank3Count;

  return {
    relationCount: admittedReconstructed.length + rank3Count,
    provenanceCount: provenanceCount + rank3Count,
    sourceKindCounts,
    admittedHero15SpInheritanceRelations: hero15SpCanonical.length,
    deferredSpInheritanceCandidates: 0,
    sourceReconstructionCandidateCount: admittedReconstructed.length + rank3Count,
    missingEdges: missing.length,
    extraEdges: extra.length,
    provenanceMismatches: provenanceMismatches.length,
    multiProvenanceEdges: multiProvenance.length,
  };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  check(process.argv.slice(2).length === 0, 'Usage: node tools/validate-hero-soldier-relations.mjs');
  const result = await validateHeroSoldierRelations();
  process.stdout.write(`Hero-Soldier direct-source validation: PASS (${result.relationCount} admitted relations; ${result.provenanceCount} admitted provenance; ${result.admittedHero15SpInheritanceRelations} Hero 15 SP inherited admissions; ${result.deferredSpInheritanceCandidates} deferred Hero 15 SP candidates; missing ${result.missingEdges}; extra ${result.extraEdges}; provenance mismatches ${result.provenanceMismatches})\n`);
}
