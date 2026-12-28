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

export function validateRank3DirectPilot(records, evidence, heroIds, soldierVariants, names, publicIds) {
  check(evidence?.schemaVersion === 1 && evidence.claimType === 'hero-soldier-normal-rank3-direct-heroes17-21'
    && evidence.canonical === false && evidence.generated === false && evidence.productionRuntimeDependency === false
    && isDeepStrictEqual(evidence.source, rank3DirectPilotSource), 'Rank3 pilot source or evidence boundary');
  check(Array.isArray(evidence.records) && evidence.records.length === rank3DirectPilotRows.length, 'Rank3 pilot claim population');
  check(records.length === rank3DirectPilotRows.length, 'Rank3 pilot canonical population');
  const labels = new Map();
  for (const name of names) {
    if (!labels.has(name.soldierId)) labels.set(name.soldierId, []);
    labels.get(name.soldierId).push(name);
  }
  return rank3DirectPilotRows.map(([heroId, soldierId, i, e], index) => {
    const key = pairKey(heroId, soldierId);
    check(heroIds.has(heroId) && soldierVariants.get(soldierId) === 'NORMAL', `Rank3 pilot identity ${key}`);
    check(!publicIds.has(heroId), `Rank3 pilot public Hero ${heroId}`);
    const label = labels.get(soldierId);
    check(label?.length === 1 && label[0].evidenceClass === 'A' && label[0].nameKo?.trim(), `Rank3 pilot localization ${key}`);
    const source = evidence.records[index];
    check(source?.recordLocator === `/${i}` && isDeepStrictEqual(source.claim, {
      heroId, soldierId, fieldLocator: `/${i}/GetSoldierHeros_ID/${e}`,
    }), `Rank3 pilot physical locator ${key}`);
    const raw = source.rawFields;
    check(raw?.ID === soldierId && raw.Rank === 3 && Array.isArray(raw.GetSoldierHeros_ID)
      && raw.GetSoldierHeros_ID[e] === heroId && raw.GetSoldierHeros_ID.filter(id => id === heroId).length === 1,
    `Rank3 pilot original Rank/element ${key}`);
    const provenance = [{ sourceKind: 'BASE_SOLDIER_HERO', sourceClass: 'DIRECT',
      origin: { table: 'ConfigDataSoldierInfo', recordId: soldierId, recordKeyField: 'ID', field: 'GetSoldierHeros_ID' } }];
    check(isDeepStrictEqual(records[index], { heroId, soldierId, evidenceClass: 'A',
      evidencePoolLocator: `${directManifestPath}#heroId=${heroId}&soldierId=${soldierId}`, provenance,
    }), `Rank3 pilot canonical pair/provenance ${key}`);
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
    'preservedBaselineRegression','knownLimitations','claimScopedAdmissionEvidence','claimScopedDirectAdmissionEvidence','hero16DirectAdmissionEvidence','hero16PrivateDirectEvidence','rank3DirectPilotEvidence'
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
  const canonical = { ...canonicalWithPilot, records: canonicalWithPilot.records.filter(row => !pilotKeys.has(pairKey(row.heroId,row.soldierId))) };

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
  const all = canonicalWithPilot.records;
  check(all.length === admittedReconstructed.length + pilotEdges.length && all.every((row,i) => i === 0 || row.heroId > all[i-1].heroId
    || (row.heroId === all[i-1].heroId && row.soldierId > all[i-1].soldierId)), 'Rank3 pilot full owner ordering');
  sourceKindCounts.BASE_SOLDIER_HERO += pilotEdges.length;

  return {
    relationCount: admittedReconstructed.length + pilotEdges.length,
    provenanceCount: provenanceCount + pilotEdges.length,
    sourceKindCounts,
    admittedHero15SpInheritanceRelations: hero15SpCanonical.length,
    deferredSpInheritanceCandidates: 0,
    sourceReconstructionCandidateCount: admittedReconstructed.length + pilotEdges.length,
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
