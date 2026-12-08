import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const PIN = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  sourcePath: 'data/configdata/ConfigDataJobLevelInfo.json',
  sourceGitBlobSha1: 'e9c978f78a96372db6e7b142512b69a8d0ab3182',
  sourceSha256: '0f02531a2b4244683b6a56f7d7b8ce607bf454f324a45312f20569983d2ed948',
  sourceBytes: 4177994,
  sourceTopLevelRecordCount: 7459,
};
const EVIDENCE_PATH = 'evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-6-8-raw-stats.v1.json';
const MANIFEST_PATH = 'evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-6-8-raw-stats.source-manifest.v1.json';
const CANONICAL_PATH = 'canonical/hero-job-level-raw-stats.v1.json';
const CONNECTION_PATH = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-5-6-8.json';
const JOB_PATH = 'evidence/source/configdata/ConfigDataJobInfo.records-hero-5-6-8.json';
const HERO_15_CONNECTION_PATH = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-15-job-level-raw-stats.v1.json';
const HERO_15_JOB_PATH = 'evidence/source/configdata/ConfigDataJobInfo.records-hero-15-job-level-raw-stats.v1.json';
const HERO_15_EVIDENCE_PATH = 'evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-15-raw-stats.v1.json';
const HERO_15_MANIFEST_PATH = 'evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-15-raw-stats.source-manifest.v1.json';
const STAT_FIELDS = ['HP_INI', 'HP_UP', 'AT_INI', 'AT_UP', 'Magic_INI', 'Magic_UP', 'DF_INI', 'DF_UP', 'MagicDF_INI', 'MagicDF_UP', 'DEX_INI'];
const EVIDENCE_FIELDS = ['ID', 'JobLevelUpHeroLevel', 'rank_code', ...STAT_FIELDS];
const STAT_KEY_SET = [...STAT_FIELDS];
const CONNECTIONS = [
  { heroId: 6, connectionId: 60, jobId: 301 }, { heroId: 6, connectionId: 61, jobId: 303 },
  { heroId: 6, connectionId: 62, jobId: 302 }, { heroId: 6, connectionId: 63, jobId: 202 },
  { heroId: 6, connectionId: 64, jobId: 307 }, { heroId: 6, connectionId: 65, jobId: 306 },
  { heroId: 8, connectionId: 80, jobId: 701 }, { heroId: 8, connectionId: 81, jobId: 805 },
  { heroId: 8, connectionId: 82, jobId: 702 }, { heroId: 8, connectionId: 83, jobId: 703 },
  { heroId: 8, connectionId: 84, jobId: 810 }, { heroId: 8, connectionId: 85, jobId: 706 },
];
const SCOPE = 'Raw ConfigDataJobLevel stat fields for every JobLevel_ID explicitly referenced by the 12 normal JobConnections of Hero 6 and 8. Values remain Job/JobLevel source facts; no Hero-level, Star, Hero-rank modifier, formula, mastery, bond effect, derived stat, or final combat stat is asserted. The selected 50 records contain DEX_INI but no DEX_UP field; no Dexterity growth value is inferred.';
const fail = message => { throw new Error(`Hero JobLevel raw stats validation failed: ${message}`); };
const check = (condition, message) => { if (!condition) fail(message); };
const exactKeys = (value, keys, label) => check(value && typeof value === 'object' && !Array.isArray(value)
  && JSON.stringify(Object.keys(value).sort()) === JSON.stringify([...keys].sort()), `${label} schema mismatch`);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const HERO_15_CONNECTIONS = [
  { heroId: 15, connectionId: 150, jobId: 802, jobRank: 2, jobLevelIds: [1501, 1502, 1503] },
  { heroId: 15, connectionId: 151, jobId: 803, jobRank: 3, jobLevelIds: [1511, 1512, 1513, 1514] },
  { heroId: 15, connectionId: 152, jobId: 806, jobRank: 3, jobLevelIds: [1521, 1522, 1523, 1524] },
  { heroId: 15, connectionId: 153, jobId: 703, jobRank: 3, jobLevelIds: [1531, 1532, 1533, 1534] },
  { heroId: 15, connectionId: 154, jobId: 811, jobRank: 4, jobLevelIds: [1541, 1542, 1543, 1544, 1545] },
  { heroId: 15, connectionId: 155, jobId: 707, jobRank: 4, jobLevelIds: [1551, 1552, 1553, 1554, 1555] },
];
const HERO_15_JOBLEVEL_IDS = HERO_15_CONNECTIONS.flatMap(row => row.jobLevelIds);
const HERO_15_SCOPE = 'Raw ConfigDataJobLevel stat fields for every JobLevels_ID explicitly referenced by the 18 normal JobConnections of Heroes 6, 8, and 15. Values remain Job/JobLevel source facts; no Hero-level, Star, Hero-rank modifier, formula, mastery, bond effect, derived stat, or final combat stat is asserted. Selected records contain DEX_INI but no DEX_UP field; no Dexterity growth value is inferred.';
const HERO_15_SOURCE_PINS = {
  connection: { path: 'data/configdata/ConfigDataJobConnectionInfo.json', blob: 'cdad8d6fda6edd30c92fbcda53e0f63af1903139', sha256: '990009e6d751920173a7ec5aea47a8c89954aa7dacb7ef13c9ab40bbc6b6bb3a', bytes: 11498868, count: 30066 },
  job: { path: 'data/configdata/ConfigDataJobInfo.json', blob: '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133', sha256: '2e522fc464549cfe7ed1f5974e166b3952fa7398e07d0610ec2a90b950e094cf', bytes: 2424034, count: 3295 },
  level: { path: PIN.sourcePath, blob: PIN.sourceGitBlobSha1, sha256: PIN.sourceSha256, bytes: PIN.sourceBytes, count: PIN.sourceTopLevelRecordCount },
};
const HERO_15_EVIDENCE_HASHES = {
  connection: '484bf632baf8a4ec797362c2a9801a9dd24bb022cfd0792be3e187c5f7b85f4b',
  job: 'deaf7b19755497a344c6e01121c92b8f3b7fa95e7d1f9611920ced7b8b197da9',
  level: 'aeedc5712fbc6f1bced9477c0877846a59c740f070e4239d635e6e7f752ef823',
  manifest: '5ad3d8746dbae249763ac146c09a385e438e073ebff917d26ab2a2e8a286dbea',
};

export function validateHeroJobLevelRawStats({ heroIdentities, heroJobRelations, connections, jobs, manifest, evidence, canonical, evidenceSha256 }) {
  exactKeys(heroIdentities, ['schemaVersion', 'scope', 'records'], 'Hero identities');
  exactKeys(heroJobRelations, ['schemaVersion', 'scope', 'records'], 'Hero-Job Canonical');
  exactKeys(manifest, ['schemaVersion', 'purpose', 'source', 'artifact', 'claimScope', 'limitations'], 'Source manifest');
  exactKeys(manifest.source, ['repository', 'commit', 'sourcePath', 'sourceGitBlobSha1', 'sourceSha256', 'sourceBytes', 'sourceTopLevelRecordCount', 'sourceVersionStatus'], 'Manifest source');
  exactKeys(manifest.artifact, ['evidencePath', 'evidenceSha256', 'selectedHeroIds', 'selectedJobConnectionIds', 'selectedJobLevelIds', 'selectedRecordCount', 'selectedFields', 'extractionRule'], 'Manifest artifact');
  exactKeys(evidence, ['schemaVersion', 'scope', 'source', 'extraction', 'records'], 'Evidence');
  exactKeys(evidence.source, ['repository', 'commit', 'path'], 'Evidence source');
  exactKeys(evidence.extraction, ['selectedHeroIds', 'selectedJobConnectionIds', 'selectedJobLevelIds', 'selectedFields', 'observedAbsentSourceFields', 'rule'], 'Evidence extraction');
  exactKeys(canonical, ['schemaVersion', 'scope', 'records'], 'Canonical');
  check(heroIdentities.schemaVersion === 1 && Array.isArray(heroIdentities.records), 'Hero Identity Canonical malformed');
  check(heroJobRelations.schemaVersion === 1 && Array.isArray(heroJobRelations.records), 'Hero-Job Canonical malformed');
  check(manifest.schemaVersion === 1 && evidence.schemaVersion === 1 && canonical.schemaVersion === 1, 'schemaVersion mismatch');
  for (const key of Object.keys(PIN)) check(manifest.source[key] === PIN[key], `Source pin ${key} mismatch`);
  check(manifest.source.sourceVersionStatus === 'unknown', 'source version status must remain unknown');
  check(manifest.artifact.evidencePath === EVIDENCE_PATH && manifest.artifact.evidenceSha256 === evidenceSha256, 'Evidence path or digest mismatch');
  check(evidence.scope === SCOPE && manifest.claimScope === SCOPE && canonical.scope === SCOPE, 'claim scope mismatch');
  check(evidence.source.repository === PIN.repository && evidence.source.commit === PIN.commit && evidence.source.path === PIN.sourcePath, 'Evidence Source locator mismatch');
  check(evidenceSha256 === manifest.artifact.evidenceSha256, 'preserved Evidence digest mismatch');

  const expectedHeroIds = [6, 8];
  const expectedConnectionIds = CONNECTIONS.map(row => row.connectionId);
  check(same(manifest.artifact.selectedHeroIds, expectedHeroIds) && same(evidence.extraction.selectedHeroIds, expectedHeroIds), 'selected Hero ID scope mismatch');
  check(same(manifest.artifact.selectedJobConnectionIds, expectedConnectionIds) && same(evidence.extraction.selectedJobConnectionIds, expectedConnectionIds), 'selected JobConnection scope mismatch');
  check(same(manifest.artifact.selectedFields, EVIDENCE_FIELDS) && same(evidence.extraction.selectedFields, EVIDENCE_FIELDS), 'selected Source field set mismatch');
  check(same(evidence.extraction.observedAbsentSourceFields, ['DEX_UP']), 'DEX_UP absence observation mismatch');
  check(manifest.artifact.extractionRule === evidence.extraction.rule, 'extraction rule mismatch');
  check(same(evidence.extraction.selectedJobLevelIds, manifest.artifact.selectedJobLevelIds), 'selected JobLevel ID list mismatch');
  check(evidence.extraction.selectedJobLevelIds.length === new Set(evidence.extraction.selectedJobLevelIds).size, 'duplicate selected JobLevel ID');
  check(Array.isArray(evidence.records) && evidence.records.length === 50 && manifest.artifact.selectedRecordCount === 50, 'expected exactly 50 selected JobLevel records');

  const identityIds = new Set(heroIdentities.records.map(row => row.heroId));
  for (const heroId of expectedHeroIds) check(identityIds.has(heroId), `missing Hero Identity endpoint ${heroId}`);

  const connectionById = new Map();
  for (const row of connections) {
    check(Number.isInteger(row.ID) && !connectionById.has(row.ID), `duplicate/malformed JobConnection ${row?.ID}`);
    connectionById.set(row.ID, row);
  }
  const jobById = new Map();
  for (const row of jobs) {
    check(Number.isInteger(row.ID) && !jobById.has(row.ID), `duplicate/malformed JobInfo ${row?.ID}`);
    jobById.set(row.ID, row);
  }
  const canonicalRelationSet = new Set(heroJobRelations.records.map(row => `${row.heroId}:${row.jobId}`));
  const expectedLevelIds = [];
  const expectedPairs = new Set();
  for (const expected of CONNECTIONS) {
    const connection = connectionById.get(expected.connectionId);
    check(connection && connection.Job_ID === expected.jobId && Array.isArray(connection.JobLevels_ID), `JobConnection endpoint mismatch for ${expected.connectionId}`);
    const job = jobById.get(expected.jobId);
    check(job && Number.isInteger(job.Rank), `JobInfo Rank endpoint missing for ${expected.jobId}`);
    check(canonicalRelationSet.has(`${expected.heroId}:${expected.jobId}`), `Hero-Job Canonical endpoint missing for ${expected.heroId}/${expected.jobId}`);
    expectedPairs.add(`${expected.heroId}:${expected.jobId}`);
    expectedLevelIds.push(...connection.JobLevels_ID);
  }
  const actualNormalPairs = heroJobRelations.records.filter(row => [6, 8].includes(row.heroId)
    && CONNECTIONS.some(expected => expected.heroId === row.heroId && expected.jobId === row.jobId)).map(row => `${row.heroId}:${row.jobId}`);
  check(actualNormalPairs.length === expectedPairs.size && actualNormalPairs.every(pair => expectedPairs.has(pair)), 'Hero 6/8 normal Job relation set changed');
  check(expectedLevelIds.length === 50 && expectedLevelIds.length === new Set(expectedLevelIds).size, 'JobConnection level endpoint set malformed');
  check(same([...expectedLevelIds].sort((a, b) => a - b), [...manifest.artifact.selectedJobLevelIds].sort((a, b) => a - b)), 'selected JobLevel IDs differ from JobConnection endpoints');

  const evidenceById = new Map();
  for (const row of evidence.records) {
    exactKeys(row, EVIDENCE_FIELDS, `Source Evidence record ${row?.ID}`);
    check(Number.isSafeInteger(row.ID) && !evidenceById.has(row.ID), `malformed/duplicate Source Evidence ID ${row?.ID}`);
    for (const field of EVIDENCE_FIELDS.slice(1)) check(Number.isFinite(row[field]), `Source field ${field} is not numeric for ${row.ID}`);
    check(!Object.hasOwn(row, 'DEX_UP'), `unsupported DEX_UP value present for ${row.ID}`);
    evidenceById.set(row.ID, row);
  }
  check(same([...evidenceById.keys()].sort((a, b) => a - b), [...expectedLevelIds].sort((a, b) => a - b)), 'Source Evidence ID set differs from JobConnection endpoints');
  check(same(evidence.extraction.selectedJobLevelIds, [...evidenceById.keys()]), 'Evidence record order differs from the declared selected IDs');

  check(Array.isArray(canonical.records) && canonical.records.length === 50, 'Canonical record count mismatch');
  const canonicalByLevel = new Map();
  for (const row of canonical.records) {
    exactKeys(row, ['heroId', 'jobConnectionId', 'jobId', 'jobRank', 'jobLevelId', 'jobLevelUpHeroLevel', 'rankCode', 'rawStats', 'provenance'], `Canonical row ${row?.jobLevelId}`);
    exactKeys(row.provenance, ['jobLevel', 'jobConnection', 'job'], `Canonical provenance ${row?.jobLevelId}`);
    exactKeys(row.rawStats, STAT_KEY_SET, `Canonical raw stats ${row?.jobLevelId}`);
    check(Number.isInteger(row.jobLevelId) && !canonicalByLevel.has(row.jobLevelId), `malformed/duplicate Canonical JobLevel ID ${row?.jobLevelId}`);
    canonicalByLevel.set(row.jobLevelId, row);
  }
  check(same([...canonicalByLevel.keys()], expectedLevelIds), 'Canonical JobLevel IDs/order differ from selected JobConnection endpoints');

  const expectedRows = [];
  for (const expected of CONNECTIONS) {
    const connection = connectionById.get(expected.connectionId);
    const job = jobById.get(expected.jobId);
    for (const jobLevelId of connection.JobLevels_ID) {
      const source = evidenceById.get(jobLevelId);
      const rawStats = Object.fromEntries(STAT_FIELDS.map(field => [field, source[field]]));
      const expectedRow = {
        heroId: expected.heroId,
        jobConnectionId: expected.connectionId,
        jobId: expected.jobId,
        jobRank: job.Rank,
        jobLevelId,
        jobLevelUpHeroLevel: source.JobLevelUpHeroLevel,
        rankCode: source.rank_code,
        rawStats,
        provenance: {
          jobLevel: `${EVIDENCE_PATH}#ID=${jobLevelId}`,
          jobConnection: `${CONNECTION_PATH}#ID=${expected.connectionId}`,
          job: `${JOB_PATH}#ID=${expected.jobId}`,
        },
      };
      expectedRows.push(expectedRow);
      check(same(canonicalByLevel.get(jobLevelId), expectedRow), `Canonical row differs from exact Source/Endpoint facts for JobLevel ${jobLevelId}`);
    }
  }
  check(same(canonical.records.map(row => row.jobLevelId), expectedRows.map(row => row.jobLevelId)), 'Canonical ordering mismatch');
  return { heroIds: expectedHeroIds, connectionCount: CONNECTIONS.length, jobLevelCount: expectedRows.length, heroCounts: { 6: 25, 8: 25 }, statFields: STAT_FIELDS, derivedStatsAdmitted: false };
}

export function validateHero15JobLevelRawStats({ heroIdentities, heroJobRelations, canonical, sourceManifest, connectionEvidence, jobEvidence, levelEvidence, evidenceHashes }) {
  check(heroIdentities?.schemaVersion === 1 && Array.isArray(heroIdentities.records), 'Hero Identity Canonical malformed');
  check(heroJobRelations?.schemaVersion === 1 && Array.isArray(heroJobRelations.records), 'Hero-Job Canonical malformed');
  check(canonical?.schemaVersion === 1 && canonical.scope === HERO_15_SCOPE && Array.isArray(canonical.records), 'combined Canonical scope/schema mismatch');
  check(heroIdentities.records.some(row => row.heroId === 15), 'Hero Identity endpoint 15 missing');
  check(sourceManifest?.schemaVersion === 1 && sourceManifest.purpose === 'Claim-scoped fixed-source pins and extraction provenance for Hero 15 JobLevel raw stat admission.', 'Hero 15 Source manifest schema/purpose mismatch');
  check(sourceManifest.source && sourceManifest.artifacts && Array.isArray(sourceManifest.limitations), 'Hero 15 Source manifest malformed');
  const expectedSourceNames = ['connection', 'job', 'level'];
  check(same(Object.keys(sourceManifest.source).sort(), expectedSourceNames), 'Hero 15 Source manifest source set mismatch');
  for (const key of expectedSourceNames) {
    const source = sourceManifest.source[key];
    const pin = HERO_15_SOURCE_PINS[key];
    exactKeys(source, ['repository', 'commit', 'tree', 'path', 'gitBlobSha1', 'sourceSha256', 'sourceBytes', 'sourceTopLevelRecordCount', 'sourceVersionStatus'], `Hero 15 ${key} Source pin`);
    check(source.repository === PIN.repository && source.commit === PIN.commit && source.tree === '08e1e6c2773730e60b258940e31494f68d65f86a'
      && source.path === pin.path && source.gitBlobSha1 === pin.blob && source.sourceSha256 === pin.sha256
      && source.sourceBytes === pin.bytes && source.sourceTopLevelRecordCount === pin.count && source.sourceVersionStatus === 'unknown', `Hero 15 ${key} Source pin mismatch`);
  }
  const evidenceByName = { connection: connectionEvidence, job: jobEvidence, level: levelEvidence };
  const expectedPaths = { connection: HERO_15_CONNECTION_PATH, job: HERO_15_JOB_PATH, level: HERO_15_EVIDENCE_PATH };
  check(evidenceHashes.manifest === HERO_15_EVIDENCE_HASHES.manifest, 'Hero 15 manifest digest mismatch');
  for (const key of expectedSourceNames) {
    check(evidenceHashes[key] === HERO_15_EVIDENCE_HASHES[key], `Hero 15 ${key} Evidence digest mismatch`);
    const artifact = sourceManifest.artifacts[expectedPaths[key]];
    check(artifact && artifact.sha256 === evidenceHashes[key], `Hero 15 ${key} Evidence manifest digest mismatch`);
    check(artifact.recordCount === evidenceByName[key].records?.length, `Hero 15 ${key} Evidence record count mismatch`);
    const ids = key === 'connection' ? HERO_15_CONNECTIONS.map(row => row.connectionId)
      : key === 'job' ? HERO_15_CONNECTIONS.map(row => row.jobId).sort((a, b) => a - b) : HERO_15_JOBLEVEL_IDS;
    const fields = key === 'connection' ? ['ID', 'Job_ID', 'JobLevels_ID'] : key === 'job' ? ['ID', 'Rank'] : EVIDENCE_FIELDS;
    check(same(artifact.selectedRecordIds, ids) && same(artifact.selectedFields, fields), `Hero 15 ${key} manifest selection mismatch`);
    const ev = evidenceByName[key];
    check(ev.schemaVersion === 1 && ev.source?.repository === PIN.repository && ev.source.commit === PIN.commit
      && ev.source.tree === '08e1e6c2773730e60b258940e31494f68d65f86a' && ev.source.path === HERO_15_SOURCE_PINS[key].path
      && ev.source.gitBlobSha1 === HERO_15_SOURCE_PINS[key].blob, `Hero 15 ${key} Evidence Source locator mismatch`);
  }
  check(same(Object.keys(sourceManifest.artifacts).sort(), Object.values(expectedPaths).sort()), 'Hero 15 artifact path set mismatch');

  exactKeys(connectionEvidence, ['schemaVersion', 'scope', 'source', 'extraction', 'records'], 'Hero 15 JobConnection Evidence');
  check(connectionEvidence.scope === 'Source-native JobConnection ID, Job_ID, and explicit JobLevels_ID fields for Hero 15 connections 150–155; no Talent or presentation fields admitted.', 'Hero 15 JobConnection scope mismatch');
  check(same(connectionEvidence.extraction.selectedRecordIds, HERO_15_CONNECTIONS.map(row => row.connectionId))
    && same(connectionEvidence.extraction.selectedFields, ['ID', 'Job_ID', 'JobLevels_ID']), 'Hero 15 JobConnection locator/field set mismatch');
  const expectedConnections = HERO_15_CONNECTIONS.map(({ connectionId, jobId, jobLevelIds }) => ({ ID: connectionId, Job_ID: jobId, JobLevels_ID: jobLevelIds }));
  check(same(connectionEvidence.records, expectedConnections), 'Hero 15 JobConnection source records differ from fixed locators/endpoints');

  exactKeys(jobEvidence, ['schemaVersion', 'scope', 'source', 'extraction', 'records'], 'Hero 15 JobInfo Evidence');
  const sourceOrderJobIds = HERO_15_CONNECTIONS.map(row => row.jobId).sort((a, b) => a - b);
  check(same(jobEvidence.extraction.selectedRecordIds, sourceOrderJobIds)
    && same(jobEvidence.extraction.selectedFields, ['ID', 'Rank']), 'Hero 15 JobInfo locator/field set mismatch');
  const expectedJobs = [...HERO_15_CONNECTIONS].sort((a, b) => a.jobId - b.jobId).map(({ jobId, jobRank }) => ({ ID: jobId, Rank: jobRank }));
  check(same(jobEvidence.records, expectedJobs), 'Hero 15 JobInfo ID/Rank records mismatch');

  exactKeys(levelEvidence, ['schemaVersion', 'scope', 'source', 'extraction', 'records'], 'Hero 15 JobLevel Evidence');
  check(levelEvidence.scope === 'Raw JobLevel source fields explicitly referenced by Hero 15 JobConnections 150–155. No derived/final stats, DEX_UP, mastery, or growth formula is asserted.', 'Hero 15 JobLevel Evidence scope mismatch');
  check(same(levelEvidence.extraction.selectedHeroIds, [15])
    && same(levelEvidence.extraction.selectedJobConnectionIds, HERO_15_CONNECTIONS.map(row => row.connectionId))
    && same(levelEvidence.extraction.selectedJobLevelIds, HERO_15_JOBLEVEL_IDS)
    && same(levelEvidence.extraction.selectedFields, EVIDENCE_FIELDS)
    && same(levelEvidence.extraction.observedAbsentSourceFields, ['DEX_UP']), 'Hero 15 JobLevel Evidence locator/field set mismatch');
  check(levelEvidence.records.length === 25, 'Hero 15 must have exactly 25 endpoint-selected JobLevel source records');
  const levelById = new Map();
  for (const row of levelEvidence.records) {
    exactKeys(row, EVIDENCE_FIELDS, `Hero 15 JobLevel Evidence ${row?.ID}`);
    check(Number.isSafeInteger(row.ID) && !levelById.has(row.ID), `malformed/duplicate Hero 15 JobLevel Evidence ${row?.ID}`);
    for (const field of EVIDENCE_FIELDS.slice(1)) check(Number.isSafeInteger(row[field]), `Hero 15 raw source field ${field} malformed for ${row.ID}`);
    levelById.set(row.ID, row);
  }
  check(same([...levelById.keys()], HERO_15_JOBLEVEL_IDS), 'Hero 15 JobLevel Evidence order/IDs differ from explicit endpoints');

  const relationRows = heroJobRelations.records.filter(row => row.heroId === 15);
  const expectedRelationPairs = HERO_15_CONNECTIONS.map(row => `${row.heroId}:${row.jobId}`);
  check(relationRows.length === HERO_15_CONNECTIONS.length && same(relationRows.map(row => `${row.heroId}:${row.jobId}`).sort(), [...expectedRelationPairs].sort()), 'Hero 15 approved Hero-Job Relation endpoints mismatch');
  const expectedRows = [];
  for (const connection of HERO_15_CONNECTIONS) {
    const connectionRow = expectedConnections.find(row => row.ID === connection.connectionId);
    const job = expectedJobs.find(row => row.ID === connection.jobId);
    for (const jobLevelId of connection.jobLevelIds) {
      const source = levelById.get(jobLevelId);
      expectedRows.push({
        heroId: 15, jobConnectionId: connection.connectionId, jobId: connection.jobId, jobRank: job.Rank,
        jobLevelId, jobLevelUpHeroLevel: source.JobLevelUpHeroLevel, rankCode: source.rank_code,
        rawStats: Object.fromEntries(STAT_FIELDS.map(field => [field, source[field]])),
        provenance: {
          jobLevel: `${HERO_15_EVIDENCE_PATH}#ID=${jobLevelId}`,
          jobConnection: `${HERO_15_CONNECTION_PATH}#ID=${connection.connectionId}`,
          job: `${HERO_15_JOB_PATH}#ID=${job.ID}`,
        },
      });
    }
  }
  const rows15 = canonical.records.filter(row => row.heroId === 15);
  check(rows15.length === 25 && same(rows15, expectedRows), 'Hero 15 Canonical rows differ from pinned Evidence/endpoint facts');
  check(canonical.records.length === 75, 'combined Canonical must preserve 50 existing rows and add exactly 25 Hero 15 rows');
  check(new Set(canonical.records.map(row => row.jobLevelId)).size === canonical.records.length, 'combined Canonical has duplicate JobLevel IDs');
  check(!canonical.records.some(row => row.rawStats && Object.hasOwn(row.rawStats, 'DEX_UP')), 'unsupported DEX_UP field present');
  return { heroId: 15, connectionCount: 6, jobLevelCount: 25, jobLevelIds: HERO_15_JOBLEVEL_IDS, derivedStatsAdmitted: false, presentationExpanded: false };
}

export async function loadAndValidateHeroJobLevelRawStats(root = process.cwd()) {
  const bytes = async file => readFile(resolve(root, file));
  const json = async file => JSON.parse((await bytes(file)).toString('utf8'));
  const [heroIdentities, heroJobRelations, manifest, evidence, canonical, connections, jobs, evidenceBytes,
    hero15Manifest, hero15ConnectionEvidence, hero15JobEvidence, hero15LevelEvidence,
    hero15ManifestBytes, hero15ConnectionBytes, hero15JobBytes, hero15LevelBytes] = await Promise.all([
    json('canonical/hero-identities.v1.json'), json('canonical/hero-job-relations.v1.json'), json(MANIFEST_PATH),
    json(EVIDENCE_PATH), json(CANONICAL_PATH), json(CONNECTION_PATH), json(JOB_PATH), bytes(EVIDENCE_PATH),
    json(HERO_15_MANIFEST_PATH), json(HERO_15_CONNECTION_PATH), json(HERO_15_JOB_PATH), json(HERO_15_EVIDENCE_PATH),
    bytes(HERO_15_MANIFEST_PATH), bytes(HERO_15_CONNECTION_PATH), bytes(HERO_15_JOB_PATH), bytes(HERO_15_EVIDENCE_PATH),
  ]);
  const legacyCanonical = { ...canonical, scope: SCOPE, records: canonical.records.filter(row => [6, 8].includes(row.heroId)) };
  const legacyResult = validateHeroJobLevelRawStats({ heroIdentities, heroJobRelations, manifest, evidence, canonical: legacyCanonical, connections, jobs, evidenceSha256: sha256(evidenceBytes) });
  const hero15Result = validateHero15JobLevelRawStats({ heroIdentities, heroJobRelations, canonical, sourceManifest: hero15Manifest,
    connectionEvidence: hero15ConnectionEvidence, jobEvidence: hero15JobEvidence, levelEvidence: hero15LevelEvidence,
    evidenceHashes: { manifest: sha256(hero15ManifestBytes), connection: sha256(hero15ConnectionBytes), job: sha256(hero15JobBytes), level: sha256(hero15LevelBytes) } });
  return { ...legacyResult, heroIds: [6, 8, 15], totalJobLevelCount: canonical.records.length, heroCounts: { 6: 25, 8: 25, 15: 25 }, hero15: hero15Result };
}

const INTERNAL_CANONICAL = 'canonical/hero-job-level-raw-stats-internal.v1.json';
const INTERNAL_SCOPE = 'Internal raw JobLevel source stats for the Normal JobConnections of Heroes 1, 3, 4, 5, 7, 9–14, 16–45, 47–49, 51–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99287.';
const INTERNAL_SOURCE_PINS = [
  { path: 'data/configdata/ConfigDataHeroInfo.json', bytes: 16894185, blob: '728daab3370f0c7779449663ea02e638677944d4', sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b', count: 28789 },
  HERO_15_SOURCE_PINS.connection, HERO_15_SOURCE_PINS.job, HERO_15_SOURCE_PINS.level,
];
// Connection ID -> ordered [JobLevel ID, physical JobLevelInfo row] pairs.
const PILOT_PACKET = {
  path: 'evidence/source/configdata/hero-job-level-raw-stats-normal-3-4-5-7-9.v1.json',
  heroesHash: '9d135b5b59de3759ef71275c24a134ee5c1f56a85e55c881d10214dc6d2a306e',
  connectionsHash: '302d369de1b7d4401b1803f51b33c55c3ddbcc1b079a4e7eff5bfb53ffad9a30',
  jobsHash: '60db17f67e63b24b3f76b19d119d5d8543576201e73fe185e63b74a0169518c0',
  levelsHash: '466b787623309e6ffb1490c0308c10fea66007029544911b03bb9c7ffa3f02a0',
  locatorsHash: '4115728d8b032e996eb3501da9a2dd280b34874a1786a4573217ee849b1763fc',
  levelSlots: new Map([
    [30, [[301, 187], [302, 188]]],
    [31, [[311, 192], [312, 193], [313, 194]]],
    [32, [[321, 197], [322, 198], [323, 199], [324, 200]]],
    [33, [[331, 202], [332, 203], [333, 204], [334, 205]]],
    [34, [[341, 207], [342, 208], [343, 209], [344, 210]]],
    [35, [[351, 212], [352, 213], [353, 214], [354, 215], [355, 216]]],
    [36, [[361, 217], [362, 218], [363, 219], [364, 220], [365, 221]]],
    [40, [[401, 223], [402, 224]]],
    [41, [[411, 228], [412, 229], [413, 230]]],
    [42, [[421, 233], [422, 234], [423, 235], [424, 236]]],
    [43, [[431, 238], [432, 239], [433, 240], [434, 241]]],
    [44, [[441, 243], [442, 244], [443, 245], [444, 246]]],
    [45, [[451, 248], [452, 249], [453, 250], [454, 251], [455, 252]]],
    [46, [[461, 253], [462, 254], [463, 255], [464, 256], [465, 257]]],
    [50, [[501, 259], [502, 260], [503, 261]]],
    [51, [[511, 264], [512, 265], [513, 266], [514, 267]]],
    [52, [[521, 269], [522, 270], [523, 271], [524, 272]]],
    [53, [[531, 274], [532, 275], [533, 276], [534, 277]]],
    [54, [[541, 279], [542, 280], [543, 281], [544, 282], [545, 283]]],
    [55, [[551, 284], [552, 285], [553, 286], [554, 287], [555, 288]]],
    [70, [[701, 320], [702, 321], [703, 322]]],
    [71, [[711, 325], [712, 326], [713, 327], [714, 328]]],
    [72, [[721, 330], [722, 331], [723, 332], [724, 333]]],
    [73, [[731, 335], [732, 336], [733, 337], [734, 338]]],
    [74, [[741, 340], [742, 341], [743, 342], [744, 343], [745, 344]]],
    [75, [[751, 345], [752, 346], [753, 347], [754, 348], [755, 349]]],
    [90, [[901, 382], [902, 383], [903, 384]]],
    [91, [[911, 387], [912, 388], [913, 389], [914, 390]]],
    [92, [[921, 392], [922, 393], [923, 394], [924, 395]]],
    [93, [[931, 397], [932, 398], [933, 399], [934, 400]]],
    [94, [[941, 402], [942, 403], [943, 404], [944, 405], [945, 406]]],
    [95, [[951, 407], [952, 408], [953, 409], [954, 410], [955, 411]]],
  ]),
};

const NEXT_TEN_PACKET = {
  path: 'evidence/source/configdata/hero-job-level-raw-stats-normal-10-11-12-13-14-17-18-19-20-21.v1.json',
  heroesHash: '2f4d22660cf233c509847d4d39fb9183d0912eacbcda2ea16aff3b2a3854d3d1',
  connectionsHash: '203bf88b1f97e3480778b71f0d1650169d357b267de459aa9d032bafc3740684',
  jobsHash: 'ac8472ec02288f226ef45df337fa61d6d562570049a532fb027ec5f5d1648662',
  levelsHash: '302350c7ddcc9b1b26848c430f68a645cdeb603cd5108609a6693ec0913884a4',
  locatorsHash: '5ac9e566a0e5da23bc2c04b1a4a214a1c04f2de923ec0793d4bb2543087bb8d7',
  levelSlots: new Map([
    [100, [[1001, 413], [1002, 414], [1003, 415]]],
    [101, [[1011, 418], [1012, 419], [1013, 420], [1014, 421]]],
    [102, [[1021, 423], [1022, 424], [1023, 425], [1024, 426]]],
    [103, [[1031, 428], [1032, 429], [1033, 430], [1034, 431]]],
    [104, [[1041, 433], [1042, 434], [1043, 435], [1044, 436], [1045, 437]]],
    [105, [[1051, 438], [1052, 439], [1053, 440], [1054, 441], [1055, 442]]],
    [110, [[1101, 444], [1102, 445], [1103, 446]]],
    [111, [[1111, 449], [1112, 450], [1113, 451], [1114, 452]]],
    [112, [[1121, 454], [1122, 455], [1123, 456], [1124, 457]]],
    [113, [[1131, 459], [1132, 460], [1133, 461], [1134, 462]]],
    [114, [[1141, 464], [1142, 465], [1143, 466], [1144, 467], [1145, 468]]],
    [115, [[1151, 469], [1152, 470], [1153, 471], [1154, 472], [1155, 473]]],
    [120, [[1201, 475], [1202, 476], [1203, 477]]],
    [121, [[1211, 480], [1212, 481], [1213, 482], [1214, 483]]],
    [122, [[1221, 485], [1222, 486], [1223, 487], [1224, 488]]],
    [123, [[1231, 490], [1232, 491], [1233, 492], [1234, 493]]],
    [124, [[1241, 495], [1242, 496], [1243, 497], [1244, 498], [1245, 499]]],
    [125, [[1251, 500], [1252, 501], [1253, 502], [1254, 503], [1255, 504]]],
    [130, [[1301, 506], [1302, 507], [1303, 508]]],
    [131, [[1311, 511], [1312, 512], [1313, 513], [1314, 514]]],
    [132, [[1321, 516], [1322, 517], [1323, 518], [1324, 519]]],
    [133, [[1331, 521], [1332, 522], [1333, 523], [1334, 524]]],
    [134, [[1341, 526], [1342, 527], [1343, 528], [1344, 529], [1345, 530]]],
    [135, [[1351, 531], [1352, 532], [1353, 533], [1354, 534], [1355, 535]]],
    [140, [[1401, 537], [1402, 538], [1403, 539]]],
    [141, [[1411, 542], [1412, 543], [1413, 544], [1414, 545]]],
    [142, [[1421, 547], [1422, 548], [1423, 549], [1424, 550]]],
    [143, [[1431, 552], [1432, 553], [1433, 554], [1434, 555]]],
    [144, [[1441, 557], [1442, 558], [1443, 559], [1444, 560], [1445, 561]]],
    [145, [[1451, 562], [1452, 563], [1453, 564], [1454, 565], [1455, 566]]],
    [170, [[1701, 628], [1702, 629], [1703, 630]]],
    [171, [[1711, 633], [1712, 634], [1713, 635], [1714, 636]]],
    [172, [[1721, 638], [1722, 639], [1723, 640], [1724, 641]]],
    [173, [[1731, 643], [1732, 644], [1733, 645], [1734, 646]]],
    [174, [[1741, 648], [1742, 649], [1743, 650], [1744, 651], [1745, 652]]],
    [175, [[1751, 653], [1752, 654], [1753, 655], [1754, 656], [1755, 657]]],
    [180, [[1801, 658], [1802, 659], [1803, 660]]],
    [181, [[1811, 663], [1812, 664], [1813, 665], [1814, 666]]],
    [182, [[1821, 668], [1822, 669], [1823, 670], [1824, 671]]],
    [183, [[1831, 673], [1832, 674], [1833, 675], [1834, 676]]],
    [184, [[1841, 678], [1842, 679], [1843, 680], [1844, 681], [1845, 682]]],
    [185, [[1851, 683], [1852, 684], [1853, 685], [1854, 686], [1855, 687]]],
    [190, [[1901, 688], [1902, 689], [1903, 690]]],
    [191, [[1911, 693], [1912, 694], [1913, 695], [1914, 696]]],
    [192, [[1921, 698], [1922, 699], [1923, 700], [1924, 701]]],
    [193, [[1931, 703], [1932, 704], [1933, 705], [1934, 706]]],
    [194, [[1941, 708], [1942, 709], [1943, 710], [1944, 711], [1945, 712]]],
    [200, [[2001, 713], [2002, 714], [2003, 715]]],
    [201, [[2011, 718], [2012, 719], [2013, 720], [2014, 721]]],
    [202, [[2021, 723], [2022, 724], [2023, 725], [2024, 726]]],
    [203, [[2031, 728], [2032, 729], [2033, 730], [2034, 731]]],
    [204, [[2041, 733], [2042, 734], [2043, 735], [2044, 736], [2045, 737]]],
    [205, [[2051, 738], [2052, 739], [2053, 740], [2054, 741], [2055, 742]]],
    [210, [[2101, 743], [2102, 744], [2103, 745]]],
    [211, [[2111, 748], [2112, 749], [2113, 750], [2114, 751]]],
    [212, [[2121, 753], [2122, 754], [2123, 755], [2124, 756]]],
    [213, [[2131, 758], [2132, 759], [2133, 760], [2134, 761]]],
    [214, [[2141, 763], [2142, 764], [2143, 765], [2144, 766], [2145, 767]]],
    [215, [[2151, 768], [2152, 769], [2153, 770], [2154, 771], [2155, 772]]],
  ]),
};

const NEXT_THIRTY_PACKET = {
  path: 'evidence/source/configdata/hero-job-level-raw-stats-normal-22-53.v1.json',
  heroesHash: '88629b03d251e96ec8e287af5f6ac83cfb73c6cdf72fa26287f54a9056b25ac2',
  connectionsHash: 'e35d1badd93283db0f18d1fafc4a345bd70df22fbf2905252fe0b2decb61fd6a',
  jobsHash: '887c651ba123e2b5ec128bf34049f10c5a75112a677140332a59b488709efd85',
  levelsHash: 'b7a64cae7db508e3dae304a15585897b386ec917d8f8976394794519b6b2f4fb',
  locatorsHash: 'd84d4ef34cc555f42193f90d52eb3c05c70a0c4f462e925a4c1cb31fd0726d8f',
  levelSlots: new Map([
    [220, [[2201, 773], [2202, 774], [2203, 775]]],
    [221, [[2211, 778], [2212, 779], [2213, 780], [2214, 781]]],
    [222, [[2221, 783], [2222, 784], [2223, 785], [2224, 786]]],
    [223, [[2231, 788], [2232, 789], [2233, 790], [2234, 791]]],
    [224, [[2241, 793], [2242, 794], [2243, 795], [2244, 796], [2245, 797]]],
    [230, [[2301, 798], [2302, 799], [2303, 800]]],
    [231, [[2311, 803], [2312, 804], [2313, 805], [2314, 806]]],
    [232, [[2321, 808], [2322, 809], [2323, 810], [2324, 811]]],
    [233, [[2331, 813], [2332, 814], [2333, 815], [2334, 816]]],
    [234, [[2341, 818], [2342, 819], [2343, 820], [2344, 821], [2345, 822]]],
    [240, [[2401, 823], [2402, 824], [2403, 825]]],
    [241, [[2411, 828], [2412, 829], [2413, 830], [2414, 831]]],
    [242, [[2421, 833], [2422, 834], [2423, 835], [2424, 836]]],
    [243, [[2431, 838], [2432, 839], [2433, 840], [2434, 841]]],
    [244, [[2441, 843], [2442, 844], [2443, 845], [2444, 846], [2445, 847]]],
    [250, [[2501, 848], [2502, 849], [2503, 850]]],
    [251, [[2511, 853], [2512, 854], [2513, 855], [2514, 856]]],
    [252, [[2521, 858], [2522, 859], [2523, 860], [2524, 861]]],
    [253, [[2531, 863], [2532, 864], [2533, 865], [2534, 866]]],
    [254, [[2541, 868], [2542, 869], [2543, 870], [2544, 871], [2545, 872]]],
    [255, [[2551, 873], [2552, 874], [2553, 875], [2554, 876], [2555, 877]]],
    [260, [[2601, 879], [2602, 880], [2603, 881]]],
    [261, [[2611, 884], [2612, 885], [2613, 886], [2614, 887]]],
    [262, [[2621, 889], [2622, 890], [2623, 891], [2624, 892]]],
    [263, [[2631, 894], [2632, 895], [2633, 896], [2634, 897]]],
    [264, [[2641, 899], [2642, 900], [2643, 901], [2644, 902], [2645, 903]]],
    [265, [[2651, 904], [2652, 905], [2653, 906], [2654, 907], [2655, 908]]],
    [270, [[2701, 910], [2702, 911], [2703, 912]]],
    [271, [[2711, 915], [2712, 916], [2713, 917], [2714, 918]]],
    [272, [[2721, 920], [2722, 921], [2723, 922], [2724, 923]]],
    [273, [[2731, 925], [2732, 926], [2733, 927], [2734, 928]]],
    [274, [[2741, 930], [2742, 931], [2743, 932], [2744, 933], [2745, 934]]],
    [275, [[2751, 935], [2752, 936], [2753, 937], [2754, 938], [2755, 939]]],
    [280, [[2801, 941], [2802, 942], [2803, 943]]],
    [281, [[2811, 946], [2812, 947], [2813, 948], [2814, 949]]],
    [282, [[2821, 951], [2822, 952], [2823, 953], [2824, 954]]],
    [284, [[2841, 961], [2842, 962], [2843, 963], [2844, 964], [2845, 965]]],
    [285, [[2851, 966], [2852, 967], [2853, 968], [2854, 969], [2855, 970]]],
    [290, [[2901, 971], [2902, 972], [2903, 973]]],
    [291, [[2911, 976], [2912, 977], [2913, 978], [2914, 979]]],
    [292, [[2921, 981], [2922, 982], [2923, 983], [2924, 984]]],
    [293, [[2931, 986], [2932, 987], [2933, 988], [2934, 989]]],
    [294, [[2941, 991], [2942, 992], [2943, 993], [2944, 994], [2945, 995]]],
    [295, [[2951, 996], [2952, 997], [2953, 998], [2954, 999], [2955, 1000]]],
    [300, [[3001, 1002], [3002, 1003], [3003, 1004]]],
    [301, [[3011, 1007], [3012, 1008], [3013, 1009], [3014, 1010]]],
    [302, [[3021, 1012], [3022, 1013], [3023, 1014], [3024, 1015]]],
    [303, [[3031, 1017], [3032, 1018], [3033, 1019], [3034, 1020]]],
    [304, [[3041, 1022], [3042, 1023], [3043, 1024], [3044, 1025], [3045, 1026]]],
    [305, [[3051, 1027], [3052, 1028], [3053, 1029], [3054, 1030], [3055, 1031]]],
    [310, [[3101, 1032], [3102, 1033], [3103, 1034]]],
    [311, [[3111, 1037], [3112, 1038], [3113, 1039], [3114, 1040]]],
    [312, [[3121, 1042], [3122, 1043], [3123, 1044], [3124, 1045]]],
    [313, [[3131, 1047], [3132, 1048], [3133, 1049], [3134, 1050]]],
    [314, [[3141, 1052], [3142, 1053], [3143, 1054], [3144, 1055], [3145, 1056]]],
    [315, [[3151, 1057], [3152, 1058], [3153, 1059], [3154, 1060], [3155, 1061]]],
    [320, [[3201, 1062], [3202, 1063], [3203, 1064]]],
    [321, [[3211, 1067], [3212, 1068], [3213, 1069], [3214, 1070]]],
    [322, [[3221, 1072], [3222, 1073], [3223, 1074], [3224, 1075]]],
    [323, [[3231, 1077], [3232, 1078], [3233, 1079], [3234, 1080]]],
    [324, [[3241, 1082], [3242, 1083], [3243, 1084], [3244, 1085], [3245, 1086]]],
    [325, [[3251, 1087], [3252, 1088], [3253, 1089], [3254, 1090], [3255, 1091]]],
    [330, [[3301, 1092], [3302, 1093], [3303, 1094]]],
    [331, [[3311, 1097], [3312, 1098], [3313, 1099], [3314, 1100]]],
    [332, [[3321, 1102], [3322, 1103], [3323, 1104], [3324, 1105]]],
    [333, [[3331, 1107], [3332, 1108], [3333, 1109], [3334, 1110]]],
    [334, [[3341, 1112], [3342, 1113], [3343, 1114], [3344, 1115], [3345, 1116]]],
    [335, [[3351, 1117], [3352, 1118], [3353, 1119], [3354, 1120], [3355, 1121]]],
    [340, [[3401, 1123], [3402, 1124], [3403, 1125]]],
    [341, [[3411, 1128], [3412, 1129], [3413, 1130], [3414, 1131]]],
    [342, [[3421, 1133], [3422, 1134], [3423, 1135], [3424, 1136]]],
    [343, [[3431, 1138], [3432, 1139], [3433, 1140], [3434, 1141]]],
    [344, [[3441, 1143], [3442, 1144], [3443, 1145], [3444, 1146], [3445, 1147]]],
    [345, [[3451, 1148], [3452, 1149], [3453, 1150], [3454, 1151], [3455, 1152]]],
    [350, [[3501, 1153], [3502, 1154], [3503, 1155]]],
    [351, [[3511, 1158], [3512, 1159], [3513, 1160], [3514, 1161]]],
    [352, [[3521, 1163], [3522, 1164], [3523, 1165], [3524, 1166]]],
    [353, [[3531, 1168], [3532, 1169], [3533, 1170], [3534, 1171]]],
    [354, [[3541, 1173], [3542, 1174], [3543, 1175], [3544, 1176], [3545, 1177]]],
    [355, [[3551, 1178], [3552, 1179], [3553, 1180], [3554, 1181], [3555, 1182]]],
    [360, [[3601, 1183], [3602, 1184], [3603, 1185]]],
    [361, [[3611, 1188], [3612, 1189], [3613, 1190], [3614, 1191]]],
    [362, [[3621, 1193], [3622, 1194], [3623, 1195], [3624, 1196]]],
    [363, [[3631, 1198], [3632, 1199], [3633, 1200], [3634, 1201]]],
    [364, [[3641, 1203], [3642, 1204], [3643, 1205], [3644, 1206], [3645, 1207]]],
    [365, [[3651, 1208], [3652, 1209], [3653, 1210], [3654, 1211], [3655, 1212]]],
    [370, [[3701, 1213], [3702, 1214], [3703, 1215]]],
    [371, [[3711, 1218], [3712, 1219], [3713, 1220], [3714, 1221]]],
    [372, [[3721, 1223], [3722, 1224], [3723, 1225], [3724, 1226]]],
    [373, [[3731, 1228], [3732, 1229], [3733, 1230], [3734, 1231]]],
    [374, [[3741, 1233], [3742, 1234], [3743, 1235], [3744, 1236], [3745, 1237]]],
    [375, [[3751, 1238], [3752, 1239], [3753, 1240], [3754, 1241], [3755, 1242]]],
    [376, [[3761, 1243], [3762, 1244], [3763, 1245], [3764, 1246], [3765, 1247]]],
    [380, [[3801, 1249], [3802, 1250], [3803, 1251]]],
    [381, [[3811, 1254], [3812, 1255], [3813, 1256], [3814, 1257]]],
    [382, [[3821, 1259], [3822, 1260], [3823, 1261], [3824, 1262]]],
    [383, [[3831, 1264], [3832, 1265], [3833, 1266], [3834, 1267], [3835, 1268]]],
    [384, [[3841, 1269], [3842, 1270], [3843, 1271], [3844, 1272], [3845, 1273]]],
    [390, [[3901, 1274], [3902, 1275], [3903, 1276]]],
    [391, [[3911, 1279], [3912, 1280], [3913, 1281], [3914, 1282]]],
    [392, [[3921, 1284], [3922, 1285], [3923, 1286], [3924, 1287]]],
    [393, [[3931, 1289], [3932, 1290], [3933, 1291], [3934, 1292]]],
    [394, [[3941, 1294], [3942, 1295], [3943, 1296], [3944, 1297], [3945, 1298]]],
    [395, [[3951, 1299], [3952, 1300], [3953, 1301], [3954, 1302], [3955, 1303]]],
    [400, [[4001, 1304], [4002, 1305], [4003, 1306]]],
    [401, [[4011, 1309], [4012, 1310], [4013, 1311], [4014, 1312]]],
    [402, [[4021, 1314], [4022, 1315], [4023, 1316], [4024, 1317]]],
    [403, [[4031, 1319], [4032, 1320], [4033, 1321], [4034, 1322]]],
    [404, [[4041, 1324], [4042, 1325], [4043, 1326], [4044, 1327], [4045, 1328]]],
    [410, [[4101, 1330], [4102, 1331], [4103, 1332]]],
    [411, [[4111, 1335], [4112, 1336], [4113, 1337], [4114, 1338]]],
    [412, [[4121, 1340], [4122, 1341], [4123, 1342], [4124, 1343]]],
    [413, [[4131, 1345], [4132, 1346], [4133, 1347], [4134, 1348]]],
    [414, [[4141, 1350], [4142, 1351], [4143, 1352], [4144, 1353], [4145, 1354]]],
    [420, [[4201, 1355], [4202, 1356], [4203, 1357]]],
    [421, [[4211, 1360], [4212, 1361], [4213, 1362], [4214, 1363]]],
    [422, [[4221, 1365], [4222, 1366], [4223, 1367], [4224, 1368]]],
    [423, [[4231, 1370], [4232, 1371], [4233, 1372], [4234, 1373]]],
    [424, [[4241, 1375], [4242, 1376], [4243, 1377], [4244, 1378], [4245, 1379]]],
    [430, [[4301, 1380], [4302, 1381], [4303, 1382]]],
    [431, [[4311, 1385], [4312, 1386], [4313, 1387], [4314, 1388]]],
    [432, [[4321, 1390], [4322, 1391], [4323, 1392], [4324, 1393]]],
    [433, [[4331, 1395], [4332, 1396], [4333, 1397], [4334, 1398]]],
    [434, [[4341, 1400], [4342, 1401], [4343, 1402], [4344, 1403], [4345, 1404]]],
    [440, [[4401, 1405], [4402, 1406], [4403, 1407]]],
    [441, [[4411, 1410], [4412, 1411], [4413, 1412], [4414, 1413]]],
    [442, [[4421, 1415], [4422, 1416], [4423, 1417], [4424, 1418]]],
    [443, [[4431, 1420], [4432, 1421], [4433, 1422], [4434, 1423]]],
    [444, [[4441, 1425], [4442, 1426], [4443, 1427], [4444, 1428], [4445, 1429]]],
    [450, [[4501, 1430], [4502, 1431], [4503, 1432]]],
    [451, [[4511, 1435], [4512, 1436], [4513, 1437], [4514, 1438]]],
    [452, [[4521, 1440], [4522, 1441], [4523, 1442], [4524, 1443]]],
    [453, [[4531, 1445], [4532, 1446], [4533, 1447], [4534, 1448]]],
    [454, [[4541, 1450], [4542, 1451], [4543, 1452], [4544, 1453], [4545, 1454]]],
    [470, [[4701, 1480], [4702, 1481], [4703, 1482]]],
    [471, [[4711, 1485], [4712, 1486], [4713, 1487], [4714, 1488]]],
    [472, [[4721, 1490], [4722, 1491], [4723, 1492], [4724, 1493]]],
    [473, [[4731, 1495], [4732, 1496], [4733, 1497], [4734, 1498]]],
    [474, [[4741, 1500], [4742, 1501], [4743, 1502], [4744, 1503], [4745, 1504]]],
    [480, [[4801, 1505], [4802, 1506], [4803, 1507]]],
    [481, [[4811, 1510], [4812, 1511], [4813, 1512], [4814, 1513]]],
    [482, [[4821, 1515], [4822, 1516], [4823, 1517], [4824, 1518]]],
    [483, [[4831, 1520], [4832, 1521], [4833, 1522], [4834, 1523]]],
    [484, [[4841, 1525], [4842, 1526], [4843, 1527], [4844, 1528], [4845, 1529]]],
    [490, [[4901, 1530], [4902, 1531], [4903, 1532]]],
    [491, [[4911, 1535], [4912, 1536], [4913, 1537], [4914, 1538]]],
    [492, [[4921, 1540], [4922, 1541], [4923, 1542], [4924, 1543]]],
    [493, [[4931, 1545], [4932, 1546], [4933, 1547], [4934, 1548]]],
    [494, [[4941, 1550], [4942, 1551], [4943, 1552], [4944, 1553], [4945, 1554]]],
    [495, [[4951, 1555], [4952, 1556], [4953, 1557], [4954, 1558], [4955, 1559]]],
    [510, [[5101, 1575], [5102, 1576], [5103, 1577]]],
    [511, [[5111, 1580], [5112, 1581], [5113, 1582], [5114, 1583]]],
    [512, [[5121, 1585], [5122, 1586], [5123, 1587], [5124, 1588]]],
    [513, [[5131, 1590], [5132, 1591], [5133, 1592], [5134, 1593]]],
    [514, [[5141, 1595], [5142, 1596], [5143, 1597], [5144, 1598], [5145, 1599]]],
    [515, [[5151, 1600], [5152, 1601], [5153, 1602], [5154, 1603], [5155, 1604]]],
    [520, [[5201, 1605], [5202, 1606], [5203, 1607]]],
    [521, [[5211, 1610], [5212, 1611], [5213, 1612], [5214, 1613]]],
    [522, [[5221, 1615], [5222, 1616], [5223, 1617], [5224, 1618]]],
    [523, [[5231, 1620], [5232, 1621], [5233, 1622], [5234, 1623]]],
    [524, [[5241, 1625], [5242, 1626], [5243, 1627], [5244, 1628], [5245, 1629]]],
    [525, [[5251, 1630], [5252, 1631], [5253, 1632], [5254, 1633], [5255, 1634]]],
    [530, [[5301, 1635], [5302, 1636], [5303, 1637]]],
    [531, [[5311, 1640], [5312, 1641], [5313, 1642], [5314, 1643]]],
    [532, [[5321, 1645], [5322, 1646], [5323, 1647], [5324, 1648]]],
    [533, [[5331, 1650], [5332, 1651], [5333, 1652], [5334, 1653]]],
    [534, [[5341, 1655], [5342, 1656], [5343, 1657], [5344, 1658], [5345, 1659]]],
    [535, [[5351, 1660], [5352, 1661], [5353, 1662], [5354, 1663], [5355, 1664]]],
  ]),
};

const NEXT_THIRTY_B_PACKET = {
  path: 'evidence/source/configdata/hero-job-level-raw-stats-normal-54-84.v1.json',
  heroesHash: 'a3670ac36b98cf9c9378622dd9ac573331e106df06c9b57940546cf2d22954b0',
  connectionsHash: 'b7cbeff9a8ff97110971c20a7dff21a84f59ca24dfdfc86ec07f9858432b1e97',
  jobsHash: '5217fe2da635383642b35452ba8979ae7b6a5be854df3a90a6cf24a3dd69296c',
  levelsHash: '0e9b72346e7fd4e0feed2d758e2b8c0381f0b4d5386ebc2ff365ef9232900c2d',
  locatorsHash: 'd954faef9e93b71cd85497832bb010dae9fcc759916b051f9189f84394b1d0a6',
  levelSlots: new Map([
    [540, [[5401, 1666], [5402, 1667], [5403, 1668]]],
    [541, [[5411, 1671], [5412, 1672], [5413, 1673], [5414, 1674]]],
    [542, [[5421, 1676], [5422, 1677], [5423, 1678], [5424, 1679]]],
    [543, [[5431, 1681], [5432, 1682], [5433, 1683], [5434, 1684]]],
    [544, [[5441, 1686], [5442, 1687], [5443, 1688], [5444, 1689], [5445, 1690]]],
    [545, [[5451, 1691], [5452, 1692], [5453, 1693], [5454, 1694], [5455, 1695]]],
    [550, [[5501, 1696], [5502, 1697], [5503, 1698]]],
    [551, [[5511, 1701], [5512, 1702], [5513, 1703], [5514, 1704]]],
    [552, [[5521, 1706], [5522, 1707], [5523, 1708], [5524, 1709]]],
    [553, [[5531, 1711], [5532, 1712], [5533, 1713], [5534, 1714]]],
    [554, [[5541, 1716], [5542, 1717], [5543, 1718], [5544, 1719], [5545, 1720]]],
    [555, [[5551, 1721], [5552, 1722], [5553, 1723], [5554, 1724], [5555, 1725]]],
    [560, [[5601, 1727], [5602, 1728], [5603, 1729]]],
    [561, [[5611, 1732], [5612, 1733], [5613, 1734], [5614, 1735]]],
    [562, [[5621, 1737], [5622, 1738], [5623, 1739], [5624, 1740]]],
    [563, [[5631, 1742], [5632, 1743], [5633, 1744], [5634, 1745]]],
    [564, [[5641, 1747], [5642, 1748], [5643, 1749], [5644, 1750], [5645, 1751]]],
    [565, [[5651, 1752], [5652, 1753], [5653, 1754], [5654, 1755], [5655, 1756]]],
    [570, [[5701, 1758], [5702, 1759], [5703, 1760]]],
    [571, [[5711, 1763], [5712, 1764], [5713, 1765], [5714, 1766]]],
    [572, [[5721, 1768], [5722, 1769], [5723, 1770], [5724, 1771]]],
    [573, [[5731, 1773], [5732, 1774], [5733, 1775], [5734, 1776]]],
    [574, [[5741, 1778], [5742, 1779], [5743, 1780], [5744, 1781], [5745, 1782]]],
    [575, [[5751, 1783], [5752, 1784], [5753, 1785], [5754, 1786], [5755, 1787]]],
    [580, [[5801, 1788], [5802, 1789], [5803, 1790]]],
    [581, [[5811, 1793], [5812, 1794], [5813, 1795], [5814, 1796]]],
    [582, [[5821, 1798], [5822, 1799], [5823, 1800], [5824, 1801]]],
    [583, [[5831, 1803], [5832, 1804], [5833, 1805], [5834, 1806]]],
    [584, [[5841, 1808], [5842, 1809], [5843, 1810], [5844, 1811], [5845, 1812]]],
    [585, [[5851, 1813], [5852, 1814], [5853, 1815], [5854, 1816], [5855, 1817]]],
    [590, [[5901, 1818], [5902, 1819], [5903, 1820]]],
    [591, [[5911, 1823], [5912, 1824], [5913, 1825], [5914, 1826]]],
    [592, [[5921, 1828], [5922, 1829], [5923, 1830], [5924, 1831]]],
    [593, [[5931, 1833], [5932, 1834], [5933, 1835], [5934, 1836]]],
    [594, [[5941, 1838], [5942, 1839], [5943, 1840], [5944, 1841], [5945, 1842]]],
    [595, [[5951, 1843], [5952, 1844], [5953, 1845], [5954, 1846], [5955, 1847]]],
    [600, [[6001, 1848], [6002, 1849], [6003, 1850]]],
    [601, [[6011, 1853], [6012, 1854], [6013, 1855], [6014, 1856]]],
    [602, [[6021, 1858], [6022, 1859], [6023, 1860], [6024, 1861]]],
    [603, [[6031, 1863], [6032, 1864], [6033, 1865], [6034, 1866]]],
    [604, [[6041, 1868], [6042, 1869], [6043, 1870], [6044, 1871], [6045, 1872]]],
    [605, [[6051, 1873], [6052, 1874], [6053, 1875], [6054, 1876], [6055, 1877]]],
    [610, [[6101, 1879], [6102, 1880], [6103, 1881]]],
    [611, [[6111, 1884], [6112, 1885], [6113, 1886], [6114, 1887]]],
    [612, [[6121, 1889], [6122, 1890], [6123, 1891], [6124, 1892]]],
    [613, [[6131, 1894], [6132, 1895], [6133, 1896], [6134, 1897]]],
    [614, [[6141, 1899], [6142, 1900], [6143, 1901], [6144, 1902], [6145, 1903]]],
    [615, [[6151, 1904], [6152, 1905], [6153, 1906], [6154, 1907], [6155, 1908]]],
    [620, [[6201, 1909], [6202, 1910], [6203, 1911]]],
    [621, [[6211, 1914], [6212, 1915], [6213, 1916], [6214, 1917]]],
    [622, [[6221, 1919], [6222, 1920], [6223, 1921], [6224, 1922]]],
    [623, [[6231, 1924], [6232, 1925], [6233, 1926], [6234, 1927]]],
    [624, [[6241, 1929], [6242, 1930], [6243, 1931], [6244, 1932], [6245, 1933]]],
    [625, [[6251, 1934], [6252, 1935], [6253, 1936], [6254, 1937], [6255, 1938]]],
    [630, [[6301, 1939], [6302, 1940], [6303, 1941]]],
    [631, [[6311, 1944], [6312, 1945], [6313, 1946], [6314, 1947]]],
    [632, [[6321, 1949], [6322, 1950], [6323, 1951], [6324, 1952]]],
    [633, [[6331, 1954], [6332, 1955], [6333, 1956], [6334, 1957]]],
    [634, [[6341, 1959], [6342, 1960], [6343, 1961], [6344, 1962], [6345, 1963]]],
    [635, [[6351, 1964], [6352, 1965], [6353, 1966], [6354, 1967], [6355, 1968]]],
    [640, [[6401, 1969], [6402, 1970], [6403, 1971]]],
    [641, [[6411, 1974], [6412, 1975], [6413, 1976], [6414, 1977]]],
    [642, [[6421, 1979], [6422, 1980], [6423, 1981], [6424, 1982]]],
    [643, [[6431, 1984], [6432, 1985], [6433, 1986], [6434, 1987]]],
    [644, [[6441, 1989], [6442, 1990], [6443, 1991], [6444, 1992], [6445, 1993]]],
    [645, [[6451, 1994], [6452, 1995], [6453, 1996], [6454, 1997], [6455, 1998]]],
    [650, [[6501, 1999], [6502, 2000], [6503, 2001]]],
    [651, [[6511, 2004], [6512, 2005], [6513, 2006], [6514, 2007]]],
    [652, [[6521, 2009], [6522, 2010], [6523, 2011], [6524, 2012]]],
    [653, [[6531, 2014], [6532, 2015], [6533, 2016], [6534, 2017]]],
    [654, [[6541, 2019], [6542, 2020], [6543, 2021], [6544, 2022], [6545, 2023]]],
    [655, [[6551, 2024], [6552, 2025], [6553, 2026], [6554, 2027], [6555, 2028]]],
    [660, [[6601, 2029], [6602, 2030], [6603, 2031]]],
    [661, [[6611, 2034], [6612, 2035], [6613, 2036], [6614, 2037]]],
    [662, [[6621, 2039], [6622, 2040], [6623, 2041], [6624, 2042]]],
    [663, [[6631, 2044], [6632, 2045], [6633, 2046], [6634, 2047]]],
    [664, [[6641, 2049], [6642, 2050], [6643, 2051], [6644, 2052], [6645, 2053]]],
    [665, [[6651, 2054], [6652, 2055], [6653, 2056], [6654, 2057], [6655, 2058]]],
    [670, [[6701, 2059], [6702, 2060], [6703, 2061]]],
    [671, [[6711, 2064], [6712, 2065], [6713, 2066], [6714, 2067]]],
    [672, [[6721, 2069], [6722, 2070], [6723, 2071], [6724, 2072]]],
    [673, [[6731, 2074], [6732, 2075], [6733, 2076], [6734, 2077]]],
    [674, [[6741, 2079], [6742, 2080], [6743, 2081], [6744, 2082], [6745, 2083]]],
    [675, [[6751, 2084], [6752, 2085], [6753, 2086], [6754, 2087], [6755, 2088]]],
    [690, [[6901, 2090], [6902, 2091], [6903, 2092]]],
    [691, [[6911, 2095], [6912, 2096], [6913, 2097], [6914, 2098]]],
    [692, [[6921, 2100], [6922, 2101], [6923, 2102], [6924, 2103]]],
    [693, [[6931, 2105], [6932, 2106], [6933, 2107], [6934, 2108], [6935, 2109]]],
    [694, [[6941, 2110], [6942, 2111], [6943, 2112], [6944, 2113], [6945, 2114]]],
    [700, [[7001, 2115], [7002, 2116], [7003, 2117]]],
    [701, [[7011, 2120], [7012, 2121], [7013, 2122], [7014, 2123]]],
    [702, [[7021, 2125], [7022, 2126], [7023, 2127], [7024, 2128]]],
    [703, [[7031, 2130], [7032, 2131], [7033, 2132], [7034, 2133], [7035, 2134]]],
    [704, [[7041, 2135], [7042, 2136], [7043, 2137], [7044, 2138], [7045, 2139]]],
    [710, [[7101, 2140], [7102, 2141], [7103, 2142]]],
    [711, [[7111, 2145], [7112, 2146], [7113, 2147], [7114, 2148]]],
    [712, [[7121, 2150], [7122, 2151], [7123, 2152], [7124, 2153]]],
    [713, [[7131, 2155], [7132, 2156], [7133, 2157], [7134, 2158], [7135, 2159]]],
    [714, [[7141, 2160], [7142, 2161], [7143, 2162], [7144, 2163], [7145, 2164]]],
    [720, [[7201, 2165], [7202, 2166], [7203, 2167]]],
    [721, [[7211, 2170], [7212, 2171], [7213, 2172], [7214, 2173]]],
    [722, [[7221, 2175], [7222, 2176], [7223, 2177], [7224, 2178]]],
    [723, [[7231, 2180], [7232, 2181], [7233, 2182], [7234, 2183], [7235, 2184]]],
    [724, [[7241, 2185], [7242, 2186], [7243, 2187], [7244, 2188], [7245, 2189]]],
    [730, [[7301, 2190], [7302, 2191], [7303, 2192]]],
    [731, [[7311, 2195], [7312, 2196], [7313, 2197], [7314, 2198]]],
    [732, [[7321, 2200], [7322, 2201], [7323, 2202], [7324, 2203]]],
    [733, [[7331, 2205], [7332, 2206], [7333, 2207], [7334, 2208], [7335, 2209]]],
    [734, [[7341, 2210], [7342, 2211], [7343, 2212], [7344, 2213], [7345, 2214]]],
    [740, [[7401, 2215], [7402, 2216], [7403, 2217]]],
    [741, [[7411, 2220], [7412, 2221], [7413, 2222], [7414, 2223]]],
    [742, [[7421, 2225], [7422, 2226], [7423, 2227], [7424, 2228]]],
    [743, [[7431, 2230], [7432, 2231], [7433, 2232], [7434, 2233], [7435, 2234]]],
    [744, [[7441, 2235], [7442, 2236], [7443, 2237], [7444, 2238], [7445, 2239]]],
    [750, [[7501, 2240], [7502, 2241], [7503, 2242]]],
    [751, [[7511, 2245], [7512, 2246], [7513, 2247], [7514, 2248]]],
    [752, [[7521, 2250], [7522, 2251], [7523, 2252], [7524, 2253]]],
    [753, [[7531, 2255], [7532, 2256], [7533, 2257], [7534, 2258], [7535, 2259]]],
    [754, [[7541, 2260], [7542, 2261], [7543, 2262], [7544, 2263], [7545, 2264]]],
    [760, [[7601, 2265], [7602, 2266], [7603, 2267]]],
    [761, [[7611, 2270], [7612, 2271], [7613, 2272], [7614, 2273]]],
    [762, [[7621, 2275], [7622, 2276], [7623, 2277], [7624, 2278]]],
    [763, [[7631, 2280], [7632, 2281], [7633, 2282], [7634, 2283], [7635, 2284]]],
    [764, [[7641, 2285], [7642, 2286], [7643, 2287], [7644, 2288], [7645, 2289]]],
    [770, [[7701, 2290], [7702, 2291], [7703, 2292]]],
    [771, [[7711, 2295], [7712, 2296], [7713, 2297], [7714, 2298]]],
    [772, [[7721, 2300], [7722, 2301], [7723, 2302], [7724, 2303]]],
    [773, [[7731, 2305], [7732, 2306], [7733, 2307], [7734, 2308], [7735, 2309]]],
    [774, [[7741, 2310], [7742, 2311], [7743, 2312], [7744, 2313], [7745, 2314]]],
    [780, [[7801, 2315], [7802, 2316], [7803, 2317]]],
    [781, [[7811, 2320], [7812, 2321], [7813, 2322], [7814, 2323]]],
    [782, [[7821, 2325], [7822, 2326], [7823, 2327], [7824, 2328]]],
    [783, [[7831, 2330], [7832, 2331], [7833, 2332], [7834, 2333], [7835, 2334]]],
    [784, [[7841, 2335], [7842, 2336], [7843, 2337], [7844, 2338], [7845, 2339]]],
    [790, [[7901, 2340], [7902, 2341], [7903, 2342]]],
    [791, [[7911, 2345], [7912, 2346], [7913, 2347], [7914, 2348]]],
    [792, [[7921, 2350], [7922, 2351], [7923, 2352], [7924, 2353]]],
    [793, [[7931, 2355], [7932, 2356], [7933, 2357], [7934, 2358], [7935, 2359]]],
    [794, [[7941, 2360], [7942, 2361], [7943, 2362], [7944, 2363], [7945, 2364]]],
    [800, [[8001, 2365], [8002, 2366], [8003, 2367]]],
    [801, [[8011, 2370], [8012, 2371], [8013, 2372], [8014, 2373]]],
    [802, [[8021, 2375], [8022, 2376], [8023, 2377], [8024, 2378]]],
    [803, [[8031, 2380], [8032, 2381], [8033, 2382], [8034, 2383], [8035, 2384]]],
    [804, [[8041, 2385], [8042, 2386], [8043, 2387], [8044, 2388], [8045, 2389]]],
    [810, [[8101, 2390], [8102, 2391], [8103, 2392]]],
    [811, [[8111, 2395], [8112, 2396], [8113, 2397], [8114, 2398]]],
    [812, [[8121, 2400], [8122, 2401], [8123, 2402], [8124, 2403]]],
    [813, [[8131, 2405], [8132, 2406], [8133, 2407], [8134, 2408], [8135, 2409]]],
    [814, [[8141, 2410], [8142, 2411], [8143, 2412], [8144, 2413], [8145, 2414]]],
    [820, [[8201, 2415], [8202, 2416], [8203, 2417]]],
    [821, [[8211, 2420], [8212, 2421], [8213, 2422], [8214, 2423]]],
    [822, [[8221, 2425], [8222, 2426], [8223, 2427], [8224, 2428]]],
    [823, [[8231, 2430], [8232, 2431], [8233, 2432], [8234, 2433], [8235, 2434]]],
    [824, [[8241, 2435], [8242, 2436], [8243, 2437], [8244, 2438], [8245, 2439]]],
    [830, [[8301, 2440], [8302, 2441], [8303, 2442]]],
    [831, [[8311, 2445], [8312, 2446], [8313, 2447], [8314, 2448]]],
    [832, [[8321, 2450], [8322, 2451], [8323, 2452], [8324, 2453]]],
    [833, [[8331, 2455], [8332, 2456], [8333, 2457], [8334, 2458], [8335, 2459]]],
    [834, [[8341, 2460], [8342, 2461], [8343, 2462], [8344, 2463], [8345, 2464]]],
    [840, [[8401, 2465], [8402, 2466], [8403, 2467]]],
    [841, [[8411, 2470], [8412, 2471], [8413, 2472], [8414, 2473]]],
    [842, [[8421, 2475], [8422, 2476], [8423, 2477], [8424, 2478]]],
    [843, [[8431, 2480], [8432, 2481], [8433, 2482], [8434, 2483], [8435, 2484]]],
    [844, [[8441, 2485], [8442, 2486], [8443, 2487], [8444, 2488], [8445, 2489]]],
  ]),
};

const NEXT_FIFTY_PACKET = {
  path: 'evidence/source/configdata/hero-job-level-raw-stats-normal-85-138.v1.json',
  heroesHash: '2070c24f00d67323ff9b639f6c2216e6b9751620663fd1a4209c9bd06d988217',
  connectionsHash: '17cbc526384afcc7a95fd6d32549e820d4e9aeea93a761b44c266f66abdf75a1',
  jobsHash: '4b1f15537327f4813e1b0c9f62cbd839c06754a8283824f63687d7ab75463c80',
  levelsHash: 'd83c9dd74687a3d1d9791ff37a7a96bf7af580160c196b278c199dd1d2378737',
  locatorsHash: '8bc23bd76addb3391cde5cab84cf91682828011adf19120fa27f49b599f61e9b',
  levelSlots: new Map([
    [850, [[8501, 2490], [8502, 2491], [8503, 2492]]],
    [851, [[8511, 2495], [8512, 2496], [8513, 2497], [8514, 2498]]],
    [852, [[8521, 2500], [8522, 2501], [8523, 2502], [8524, 2503]]],
    [853, [[8531, 2505], [8532, 2506], [8533, 2507], [8534, 2508], [8535, 2509]]],
    [854, [[8541, 2510], [8542, 2511], [8543, 2512], [8544, 2513], [8545, 2514]]],
    [860, [[8601, 2515], [8602, 2516], [8603, 2517]]],
    [861, [[8611, 2520], [8612, 2521], [8613, 2522], [8614, 2523]]],
    [862, [[8621, 2525], [8622, 2526], [8623, 2527], [8624, 2528]]],
    [863, [[8631, 2530], [8632, 2531], [8633, 2532], [8634, 2533], [8635, 2534]]],
    [864, [[8641, 2535], [8642, 2536], [8643, 2537], [8644, 2538], [8645, 2539]]],
    [870, [[8701, 2540], [8702, 2541], [8703, 2542]]],
    [871, [[8711, 2545], [8712, 2546], [8713, 2547], [8714, 2548]]],
    [872, [[8721, 2550], [8722, 2551], [8723, 2552], [8724, 2553]]],
    [873, [[8731, 2555], [8732, 2556], [8733, 2557], [8734, 2558]]],
    [874, [[8741, 2560], [8742, 2561], [8743, 2562], [8744, 2563], [8745, 2564]]],
    [875, [[8751, 2565], [8752, 2566], [8753, 2567], [8754, 2568], [8755, 2569]]],
    [880, [[8801, 2570], [8802, 2571], [8803, 2572]]],
    [881, [[8811, 2575], [8812, 2576], [8813, 2577], [8814, 2578]]],
    [882, [[8821, 2580], [8822, 2581], [8823, 2582], [8824, 2583]]],
    [883, [[8831, 2585], [8832, 2586], [8833, 2587], [8834, 2588], [8835, 2589]]],
    [884, [[8841, 2590], [8842, 2591], [8843, 2592], [8844, 2593], [8845, 2594]]],
    [890, [[8901, 2595], [8902, 2596], [8903, 2597]]],
    [891, [[8911, 2600], [8912, 2601], [8913, 2602], [8914, 2603]]],
    [892, [[8921, 2605], [8922, 2606], [8923, 2607], [8924, 2608]]],
    [893, [[8931, 2610], [8932, 2611], [8933, 2612], [8934, 2613], [8935, 2614]]],
    [894, [[8941, 2615], [8942, 2616], [8943, 2617], [8944, 2618], [8945, 2619]]],
    [910, [[9101, 2621], [9102, 2622], [9103, 2623]]],
    [911, [[9111, 2626], [9112, 2627], [9113, 2628], [9114, 2629]]],
    [912, [[9121, 2631], [9122, 2632], [9123, 2633], [9124, 2634]]],
    [913, [[9131, 2636], [9132, 2637], [9133, 2638], [9134, 2639]]],
    [914, [[9141, 2641], [9142, 2642], [9143, 2643], [9144, 2644], [9145, 2645]]],
    [915, [[9151, 2646], [9152, 2647], [9153, 2648], [9154, 2649], [9155, 2650]]],
    [920, [[9201, 2651], [9202, 2652], [9203, 2653]]],
    [921, [[9211, 2656], [9212, 2657], [9213, 2658], [9214, 2659]]],
    [922, [[9221, 2661], [9222, 2662], [9223, 2663], [9224, 2664]]],
    [923, [[9231, 2666], [9232, 2667], [9233, 2668], [9234, 2669]]],
    [924, [[9241, 2671], [9242, 2672], [9243, 2673], [9244, 2674], [9245, 2675]]],
    [925, [[9251, 2676], [9252, 2677], [9253, 2678], [9254, 2679], [9255, 2680]]],
    [930, [[9301, 2681], [9302, 2682], [9303, 2683]]],
    [931, [[9311, 2686], [9312, 2687], [9313, 2688], [9314, 2689]]],
    [932, [[9321, 2691], [9322, 2692], [9323, 2693], [9324, 2694]]],
    [933, [[9331, 2696], [9332, 2697], [9333, 2698], [9334, 2699], [9335, 2700]]],
    [934, [[9341, 2701], [9342, 2702], [9343, 2703], [9344, 2704], [9345, 2705]]],
    [940, [[9401, 2706], [9402, 2707], [9403, 2708]]],
    [941, [[9411, 2711], [9412, 2712], [9413, 2713], [9414, 2714]]],
    [942, [[9421, 2716], [9422, 2717], [9423, 2718], [9424, 2719]]],
    [943, [[9431, 2721], [9432, 2722], [9433, 2723], [9434, 2724], [9435, 2725]]],
    [944, [[9441, 2726], [9442, 2727], [9443, 2728], [9444, 2729], [9445, 2730]]],
    [950, [[9501, 2731], [9502, 2732], [9503, 2733]]],
    [951, [[9511, 2736], [9512, 2737], [9513, 2738], [9514, 2739]]],
    [952, [[9521, 2741], [9522, 2742], [9523, 2743], [9524, 2744]]],
    [953, [[9531, 2746], [9532, 2747], [9533, 2748], [9534, 2749], [9535, 2750]]],
    [954, [[9541, 2751], [9542, 2752], [9543, 2753], [9544, 2754], [9545, 2755]]],
    [960, [[9601, 2756], [9602, 2757], [9603, 2758]]],
    [961, [[9611, 2761], [9612, 2762], [9613, 2763], [9614, 2764]]],
    [962, [[9621, 2766], [9622, 2767], [9623, 2768], [9624, 2769]]],
    [963, [[9631, 2771], [9632, 2772], [9633, 2773], [9634, 2774], [9635, 2775]]],
    [964, [[9641, 2776], [9642, 2777], [9643, 2778], [9644, 2779], [9645, 2780]]],
    [970, [[9701, 2781], [9702, 2782], [9703, 2783]]],
    [971, [[9711, 2786], [9712, 2787], [9713, 2788], [9714, 2789]]],
    [972, [[9721, 2791], [9722, 2792], [9723, 2793], [9724, 2794]]],
    [973, [[9731, 2796], [9732, 2797], [9733, 2798], [9734, 2799], [9735, 2800]]],
    [974, [[9741, 2801], [9742, 2802], [9743, 2803], [9744, 2804], [9745, 2805]]],
    [980, [[9801, 2806], [9802, 2807], [9803, 2808]]],
    [981, [[9811, 2811], [9812, 2812], [9813, 2813], [9814, 2814]]],
    [982, [[9821, 2816], [9822, 2817], [9823, 2818], [9824, 2819]]],
    [983, [[9831, 2821], [9832, 2822], [9833, 2823], [9834, 2824], [9835, 2825]]],
    [984, [[9841, 2826], [9842, 2827], [9843, 2828], [9844, 2829], [9845, 2830]]],
    [990, [[9901, 2831], [9902, 2832], [9903, 2833]]],
    [991, [[9911, 2836], [9912, 2837], [9913, 2838], [9914, 2839]]],
    [992, [[9921, 2841], [9922, 2842], [9923, 2843], [9924, 2844]]],
    [993, [[9931, 2846], [9932, 2847], [9933, 2848], [9934, 2849], [9935, 2850]]],
    [994, [[9941, 2851], [9942, 2852], [9943, 2853], [9944, 2854], [9945, 2855]]],
    [1000, [[10001, 2856], [10002, 2857], [10003, 2858]]],
    [1001, [[10011, 2861], [10012, 2862], [10013, 2863], [10014, 2864]]],
    [1002, [[10021, 2866], [10022, 2867], [10023, 2868], [10024, 2869]]],
    [1003, [[10031, 2871], [10032, 2872], [10033, 2873], [10034, 2874], [10035, 2875]]],
    [1004, [[10041, 2876], [10042, 2877], [10043, 2878], [10044, 2879], [10045, 2880]]],
    [1010, [[10101, 2881], [10102, 2882], [10103, 2883]]],
    [1011, [[10111, 2886], [10112, 2887], [10113, 2888], [10114, 2889]]],
    [1012, [[10121, 2891], [10122, 2892], [10123, 2893], [10124, 2894]]],
    [1013, [[10131, 2896], [10132, 2897], [10133, 2898], [10134, 2899], [10135, 2900]]],
    [1014, [[10141, 2901], [10142, 2902], [10143, 2903], [10144, 2904], [10145, 2905]]],
    [1020, [[10201, 2906], [10202, 2907], [10203, 2908]]],
    [1021, [[10211, 2911], [10212, 2912], [10213, 2913], [10214, 2914]]],
    [1022, [[10221, 2916], [10222, 2917], [10223, 2918], [10224, 2919]]],
    [1023, [[10231, 2921], [10232, 2922], [10233, 2923], [10234, 2924], [10235, 2925]]],
    [1024, [[10241, 2926], [10242, 2927], [10243, 2928], [10244, 2929], [10245, 2930]]],
    [1030, [[10301, 2931], [10302, 2932], [10303, 2933]]],
    [1031, [[10311, 2936], [10312, 2937], [10313, 2938], [10314, 2939]]],
    [1032, [[10321, 2941], [10322, 2942], [10323, 2943], [10324, 2944]]],
    [1033, [[10331, 2946], [10332, 2947], [10333, 2948], [10334, 2949], [10335, 2950]]],
    [1034, [[10341, 2951], [10342, 2952], [10343, 2953], [10344, 2954], [10345, 2955]]],
    [1040, [[10401, 2956], [10402, 2957], [10403, 2958]]],
    [1041, [[10411, 2961], [10412, 2962], [10413, 2963], [10414, 2964]]],
    [1042, [[10421, 2966], [10422, 2967], [10423, 2968], [10424, 2969]]],
    [1043, [[10431, 2971], [10432, 2972], [10433, 2973], [10434, 2974], [10435, 2975]]],
    [1044, [[10441, 2976], [10442, 2977], [10443, 2978], [10444, 2979], [10445, 2980]]],
    [1050, [[10501, 2981], [10502, 2982], [10503, 2983]]],
    [1051, [[10511, 2986], [10512, 2987], [10513, 2988], [10514, 2989]]],
    [1052, [[10521, 2991], [10522, 2992], [10523, 2993], [10524, 2994]]],
    [1053, [[10531, 2996], [10532, 2997], [10533, 2998], [10534, 2999], [10535, 3000]]],
    [1054, [[10541, 3001], [10542, 3002], [10543, 3003], [10544, 3004], [10545, 3005]]],
    [1060, [[10601, 3006], [10602, 3007], [10603, 3008]]],
    [1061, [[10611, 3011], [10612, 3012], [10613, 3013], [10614, 3014]]],
    [1062, [[10621, 3016], [10622, 3017], [10623, 3018], [10624, 3019]]],
    [1063, [[10631, 3021], [10632, 3022], [10633, 3023], [10634, 3024], [10635, 3025]]],
    [1064, [[10641, 3026], [10642, 3027], [10643, 3028], [10644, 3029], [10645, 3030]]],
    [1080, [[10801, 3031], [10802, 3032], [10803, 3033]]],
    [1081, [[10811, 3036], [10812, 3037], [10813, 3038], [10814, 3039]]],
    [1082, [[10821, 3041], [10822, 3042], [10823, 3043], [10824, 3044]]],
    [1083, [[10831, 3046], [10832, 3047], [10833, 3048], [10834, 3049], [10835, 3050]]],
    [1084, [[10841, 3051], [10842, 3052], [10843, 3053], [10844, 3054], [10845, 3055]]],
    [1090, [[10901, 3056], [10902, 3057], [10903, 3058]]],
    [1091, [[10911, 3061], [10912, 3062], [10913, 3063], [10914, 3064]]],
    [1092, [[10921, 3066], [10922, 3067], [10923, 3068], [10924, 3069]]],
    [1093, [[10931, 3071], [10932, 3072], [10933, 3073], [10934, 3074], [10935, 3075]]],
    [1094, [[10941, 3076], [10942, 3077], [10943, 3078], [10944, 3079], [10945, 3080]]],
    [1100, [[11001, 3081], [11002, 3082], [11003, 3083]]],
    [1101, [[11011, 3086], [11012, 3087], [11013, 3088], [11014, 3089]]],
    [1102, [[11021, 3091], [11022, 3092], [11023, 3093], [11024, 3094]]],
    [1103, [[11031, 3096], [11032, 3097], [11033, 3098], [11034, 3099]]],
    [1104, [[11041, 3101], [11042, 3102], [11043, 3103], [11044, 3104], [11045, 3105]]],
    [1105, [[11051, 3106], [11052, 3107], [11053, 3108], [11054, 3109], [11055, 3110]]],
    [1110, [[11101, 3111], [11102, 3112], [11103, 3113]]],
    [1111, [[11111, 3116], [11112, 3117], [11113, 3118], [11114, 3119]]],
    [1112, [[11121, 3121], [11122, 3122], [11123, 3123], [11124, 3124]]],
    [1113, [[11131, 3126], [11132, 3127], [11133, 3128], [11134, 3129]]],
    [1114, [[11141, 3131], [11142, 3132], [11143, 3133], [11144, 3134], [11145, 3135]]],
    [1115, [[11151, 3136], [11152, 3137], [11153, 3138], [11154, 3139], [11155, 3140]]],
    [1120, [[11201, 3141], [11202, 3142], [11203, 3143]]],
    [1121, [[11211, 3146], [11212, 3147], [11213, 3148], [11214, 3149]]],
    [1122, [[11221, 3151], [11222, 3152], [11223, 3153], [11224, 3154]]],
    [1123, [[11231, 3156], [11232, 3157], [11233, 3158], [11234, 3159]]],
    [1124, [[11241, 3161], [11242, 3162], [11243, 3163], [11244, 3164], [11245, 3165]]],
    [1125, [[11251, 3166], [11252, 3167], [11253, 3168], [11254, 3169], [11255, 3170]]],
    [1130, [[11301, 3171], [11302, 3172], [11303, 3173]]],
    [1131, [[11311, 3176], [11312, 3177], [11313, 3178], [11314, 3179]]],
    [1132, [[11321, 3181], [11322, 3182], [11323, 3183], [11324, 3184]]],
    [1133, [[11331, 3186], [11332, 3187], [11333, 3188], [11334, 3189]]],
    [1134, [[11341, 3191], [11342, 3192], [11343, 3193], [11344, 3194], [11345, 3195]]],
    [1135, [[11351, 3196], [11352, 3197], [11353, 3198], [11354, 3199], [11355, 3200]]],
    [1140, [[11401, 3201], [11402, 3202], [11403, 3203]]],
    [1141, [[11411, 3206], [11412, 3207], [11413, 3208], [11414, 3209]]],
    [1142, [[11421, 3211], [11422, 3212], [11423, 3213], [11424, 3214]]],
    [1143, [[11431, 3216], [11432, 3217], [11433, 3218], [11434, 3219]]],
    [1144, [[11441, 3221], [11442, 3222], [11443, 3223], [11444, 3224], [11445, 3225]]],
    [1145, [[11451, 3226], [11452, 3227], [11453, 3228], [11454, 3229], [11455, 3230]]],
    [1150, [[11501, 3231], [11502, 3232], [11503, 3233]]],
    [1151, [[11511, 3236], [11512, 3237], [11513, 3238], [11514, 3239]]],
    [1152, [[11521, 3241], [11522, 3242], [11523, 3243], [11524, 3244]]],
    [1153, [[11531, 3246], [11532, 3247], [11533, 3248], [11534, 3249]]],
    [1154, [[11541, 3251], [11542, 3252], [11543, 3253], [11544, 3254], [11545, 3255]]],
    [1155, [[11551, 3256], [11552, 3257], [11553, 3258], [11554, 3259], [11555, 3260]]],
    [1160, [[11601, 3261], [11602, 3262], [11603, 3263]]],
    [1161, [[11611, 3266], [11612, 3267], [11613, 3268], [11614, 3269]]],
    [1162, [[11621, 3271], [11622, 3272], [11623, 3273], [11624, 3274]]],
    [1163, [[11631, 3276], [11632, 3277], [11633, 3278], [11634, 3279]]],
    [1164, [[11641, 3281], [11642, 3282], [11643, 3283], [11644, 3284], [11645, 3285]]],
    [1165, [[11651, 3286], [11652, 3287], [11653, 3288], [11654, 3289], [11655, 3290]]],
    [1180, [[11801, 3291], [11802, 3292], [11803, 3293]]],
    [1181, [[11811, 3296], [11812, 3297], [11813, 3298], [11814, 3299]]],
    [1182, [[11821, 3301], [11822, 3302], [11823, 3303], [11824, 3304]]],
    [1183, [[11831, 3306], [11832, 3307], [11833, 3308], [11834, 3309]]],
    [1184, [[11841, 3311], [11842, 3312], [11843, 3313], [11844, 3314], [11845, 3315]]],
    [1185, [[11851, 3316], [11852, 3317], [11853, 3318], [11854, 3319], [11855, 3320]]],
    [1190, [[11901, 3321], [11902, 3322], [11903, 3323]]],
    [1191, [[11911, 3326], [11912, 3327], [11913, 3328], [11914, 3329]]],
    [1192, [[11921, 3331], [11922, 3332], [11923, 3333], [11924, 3334]]],
    [1193, [[11931, 3336], [11932, 3337], [11933, 3338], [11934, 3339]]],
    [1194, [[11941, 3341], [11942, 3342], [11943, 3343], [11944, 3344], [11945, 3345]]],
    [1195, [[11951, 3346], [11952, 3347], [11953, 3348], [11954, 3349], [11955, 3350]]],
    [1200, [[12001, 3351], [12002, 3352], [12003, 3353]]],
    [1201, [[12011, 3356], [12012, 3357], [12013, 3358], [12014, 3359]]],
    [1202, [[12021, 3361], [12022, 3362], [12023, 3363], [12024, 3364]]],
    [1203, [[12031, 3366], [12032, 3367], [12033, 3368], [12034, 3369]]],
    [1204, [[12041, 3371], [12042, 3372], [12043, 3373], [12044, 3374], [12045, 3375]]],
    [1205, [[12051, 3376], [12052, 3377], [12053, 3378], [12054, 3379], [12055, 3380]]],
    [1210, [[12101, 3381], [12102, 3382], [12103, 3383]]],
    [1211, [[12111, 3386], [12112, 3387], [12113, 3388], [12114, 3389]]],
    [1212, [[12121, 3391], [12122, 3392], [12123, 3393], [12124, 3394]]],
    [1213, [[12131, 3396], [12132, 3397], [12133, 3398], [12134, 3399]]],
    [1214, [[12141, 3401], [12142, 3402], [12143, 3403], [12144, 3404], [12145, 3405]]],
    [1215, [[12151, 3406], [12152, 3407], [12153, 3408], [12154, 3409], [12155, 3410]]],
    [1220, [[12201, 3411], [12202, 3412], [12203, 3413]]],
    [1221, [[12211, 3416], [12212, 3417], [12213, 3418], [12214, 3419]]],
    [1222, [[12221, 3421], [12222, 3422], [12223, 3423], [12224, 3424]]],
    [1223, [[12231, 3426], [12232, 3427], [12233, 3428], [12234, 3429]]],
    [1224, [[12241, 3431], [12242, 3432], [12243, 3433], [12244, 3434], [12245, 3435]]],
    [1225, [[12251, 3436], [12252, 3437], [12253, 3438], [12254, 3439], [12255, 3440]]],
    [1230, [[12301, 3441], [12302, 3442], [12303, 3443]]],
    [1231, [[12311, 3446], [12312, 3447], [12313, 3448], [12314, 3449]]],
    [1232, [[12321, 3451], [12322, 3452], [12323, 3453], [12324, 3454]]],
    [1233, [[12331, 3456], [12332, 3457], [12333, 3458], [12334, 3459]]],
    [1234, [[12341, 3461], [12342, 3462], [12343, 3463], [12344, 3464], [12345, 3465]]],
    [1235, [[12351, 3466], [12352, 3467], [12353, 3468], [12354, 3469], [12355, 3470]]],
    [1240, [[12401, 3471], [12402, 3472], [12403, 3473]]],
    [1241, [[12411, 3476], [12412, 3477], [12413, 3478], [12414, 3479]]],
    [1242, [[12421, 3481], [12422, 3482], [12423, 3483], [12424, 3484]]],
    [1243, [[12431, 3486], [12432, 3487], [12433, 3488], [12434, 3489]]],
    [1244, [[12441, 3491], [12442, 3492], [12443, 3493], [12444, 3494], [12445, 3495]]],
    [1245, [[12451, 3496], [12452, 3497], [12453, 3498], [12454, 3499], [12455, 3500]]],
    [1250, [[12501, 3501], [12502, 3502], [12503, 3503]]],
    [1251, [[12511, 3506], [12512, 3507], [12513, 3508], [12514, 3509]]],
    [1252, [[12521, 3511], [12522, 3512], [12523, 3513], [12524, 3514]]],
    [1253, [[12531, 3516], [12532, 3517], [12533, 3518], [12534, 3519]]],
    [1254, [[12541, 3521], [12542, 3522], [12543, 3523], [12544, 3524], [12545, 3525]]],
    [1255, [[12551, 3526], [12552, 3527], [12553, 3528], [12554, 3529], [12555, 3530]]],
    [1260, [[12601, 3531], [12602, 3532], [12603, 3533]]],
    [1261, [[12611, 3536], [12612, 3537], [12613, 3538], [12614, 3539]]],
    [1262, [[12621, 3541], [12622, 3542], [12623, 3543], [12624, 3544]]],
    [1263, [[12631, 3546], [12632, 3547], [12633, 3548], [12634, 3549]]],
    [1264, [[12641, 3551], [12642, 3552], [12643, 3553], [12644, 3554], [12645, 3555]]],
    [1265, [[12651, 3556], [12652, 3557], [12653, 3558], [12654, 3559], [12655, 3560]]],
    [1270, [[12701, 3561], [12702, 3562], [12703, 3563]]],
    [1271, [[12711, 3566], [12712, 3567], [12713, 3568], [12714, 3569]]],
    [1272, [[12721, 3571], [12722, 3572], [12723, 3573], [12724, 3574]]],
    [1273, [[12731, 3576], [12732, 3577], [12733, 3578], [12734, 3579]]],
    [1274, [[12741, 3581], [12742, 3582], [12743, 3583], [12744, 3584], [12745, 3585]]],
    [1275, [[12751, 3586], [12752, 3587], [12753, 3588], [12754, 3589], [12755, 3590]]],
    [1290, [[12901, 3591], [12902, 3592], [12903, 3593]]],
    [1291, [[12911, 3596], [12912, 3597], [12913, 3598], [12914, 3599]]],
    [1292, [[12921, 3601], [12922, 3602], [12923, 3603], [12924, 3604]]],
    [1293, [[12931, 3606], [12932, 3607], [12933, 3608], [12934, 3609]]],
    [1294, [[12941, 3611], [12942, 3612], [12943, 3613], [12944, 3614], [12945, 3615]]],
    [1295, [[12951, 3616], [12952, 3617], [12953, 3618], [12954, 3619], [12955, 3620]]],
    [1300, [[13001, 3621], [13002, 3622], [13003, 3623]]],
    [1301, [[13011, 3626], [13012, 3627], [13013, 3628], [13014, 3629]]],
    [1302, [[13021, 3631], [13022, 3632], [13023, 3633], [13024, 3634]]],
    [1303, [[13031, 3636], [13032, 3637], [13033, 3638], [13034, 3639]]],
    [1304, [[13041, 3641], [13042, 3642], [13043, 3643], [13044, 3644], [13045, 3645]]],
    [1305, [[13051, 3646], [13052, 3647], [13053, 3648], [13054, 3649], [13055, 3650]]],
    [1310, [[13101, 3651], [13102, 3652], [13103, 3653]]],
    [1311, [[13111, 3656], [13112, 3657], [13113, 3658], [13114, 3659]]],
    [1312, [[13121, 3661], [13122, 3662], [13123, 3663], [13124, 3664]]],
    [1313, [[13131, 3666], [13132, 3667], [13133, 3668], [13134, 3669], [13135, 3670]]],
    [1314, [[13141, 3671], [13142, 3672], [13143, 3673], [13144, 3674], [13145, 3675]]],
    [1320, [[13201, 3676], [13202, 3677], [13203, 3678]]],
    [1321, [[13211, 3681], [13212, 3682], [13213, 3683], [13214, 3684]]],
    [1322, [[13221, 3686], [13222, 3687], [13223, 3688], [13224, 3689]]],
    [1323, [[13231, 3691], [13232, 3692], [13233, 3693], [13234, 3694], [13235, 3695]]],
    [1324, [[13241, 3696], [13242, 3697], [13243, 3698], [13244, 3699], [13245, 3700]]],
    [1330, [[13301, 3701], [13302, 3702], [13303, 3703]]],
    [1331, [[13311, 3706], [13312, 3707], [13313, 3708], [13314, 3709]]],
    [1332, [[13321, 3711], [13322, 3712], [13323, 3713], [13324, 3714]]],
    [1333, [[13331, 3716], [13332, 3717], [13333, 3718], [13334, 3719], [13335, 3720]]],
    [1334, [[13341, 3721], [13342, 3722], [13343, 3723], [13344, 3724], [13345, 3725]]],
    [1340, [[13401, 3726], [13402, 3727], [13403, 3728]]],
    [1341, [[13411, 3731], [13412, 3732], [13413, 3733], [13414, 3734]]],
    [1342, [[13421, 3736], [13422, 3737], [13423, 3738], [13424, 3739]]],
    [1343, [[13431, 3741], [13432, 3742], [13433, 3743], [13434, 3744], [13435, 3745]]],
    [1344, [[13441, 3746], [13442, 3747], [13443, 3748], [13444, 3749], [13445, 3750]]],
    [1350, [[13501, 3751], [13502, 3752], [13503, 3753]]],
    [1351, [[13511, 3756], [13512, 3757], [13513, 3758], [13514, 3759]]],
    [1352, [[13521, 3761], [13522, 3762], [13523, 3763], [13524, 3764]]],
    [1353, [[13531, 3766], [13532, 3767], [13533, 3768], [13534, 3769], [13535, 3770]]],
    [1354, [[13541, 3771], [13542, 3772], [13543, 3773], [13544, 3774], [13545, 3775]]],
    [1360, [[13601, 3776], [13602, 3777], [13603, 3778]]],
    [1361, [[13611, 3781], [13612, 3782], [13613, 3783], [13614, 3784]]],
    [1362, [[13621, 3786], [13622, 3787], [13623, 3788], [13624, 3789]]],
    [1363, [[13631, 3791], [13632, 3792], [13633, 3793], [13634, 3794], [13635, 3795]]],
    [1364, [[13641, 3796], [13642, 3797], [13643, 3798], [13644, 3799], [13645, 3800]]],
    [1370, [[13701, 3801], [13702, 3802], [13703, 3803]]],
    [1371, [[13711, 3806], [13712, 3807], [13713, 3808], [13714, 3809]]],
    [1372, [[13721, 3811], [13722, 3812], [13723, 3813], [13724, 3814]]],
    [1373, [[13731, 3816], [13732, 3817], [13733, 3818], [13734, 3819], [13735, 3820]]],
    [1374, [[13741, 3821], [13742, 3822], [13743, 3823], [13744, 3824], [13745, 3825]]],
    [1380, [[13801, 3826], [13802, 3827], [13803, 3828]]],
    [1381, [[13811, 3831], [13812, 3832], [13813, 3833], [13814, 3834]]],
    [1382, [[13821, 3836], [13822, 3837], [13823, 3838], [13824, 3839]]],
    [1383, [[13831, 3841], [13832, 3842], [13833, 3843], [13834, 3844], [13835, 3845]]],
    [1384, [[13841, 3846], [13842, 3847], [13843, 3848], [13844, 3849], [13845, 3850]]],
  ]),
};

const NEXT_FIFTY_B_PACKET = {
  path: 'evidence/source/configdata/hero-job-level-raw-stats-normal-139-99200.v1.json',
  heroesHash: '94d83cdb86db0779a1deb6aca0cd26c805b4966e2e983806f459be0960feb18f',
  connectionsHash: '7ceec4754e439993ed1965cc18e4aa980e3b59ab73bfadd0ca491cc9147212d9',
  jobsHash: 'edaccfb490578b6db473430b11b75a5a3241ec061f5e48e14e05fbbb34be1ab3',
  levelsHash: 'ad3ad4f772ddc4858b81633178949ea0d67f8e6ddabaa350beb89c8c7d869ada',
  locatorsHash: 'cddef67c1949c543ee57d3eef7b5328d0f095bc7dfa427481fd87759d813e46b',
  levelSlots: new Map([
    [1390, [[13901, 3851], [13902, 3852], [13903, 3853]]],
    [1391, [[13911, 3856], [13912, 3857], [13913, 3858], [13914, 3859]]],
    [1392, [[13921, 3861], [13922, 3862], [13923, 3863], [13924, 3864]]],
    [1393, [[13931, 3866], [13932, 3867], [13933, 3868], [13934, 3869], [13935, 3870]]],
    [1394, [[13941, 3871], [13942, 3872], [13943, 3873], [13944, 3874], [13945, 3875]]],
    [1400, [[14001, 3876], [14002, 3877], [14003, 3878]]],
    [1401, [[14011, 3881], [14012, 3882], [14013, 3883], [14014, 3884]]],
    [1402, [[14021, 3886], [14022, 3887], [14023, 3888], [14024, 3889]]],
    [1403, [[14031, 3891], [14032, 3892], [14033, 3893], [14034, 3894], [14035, 3895]]],
    [1404, [[14041, 3896], [14042, 3897], [14043, 3898], [14044, 3899], [14045, 3900]]],
    [1410, [[14101, 3901], [14102, 3902], [14103, 3903]]],
    [1411, [[14111, 3906], [14112, 3907], [14113, 3908], [14114, 3909]]],
    [1412, [[14121, 3911], [14122, 3912], [14123, 3913], [14124, 3914]]],
    [1413, [[14131, 3916], [14132, 3917], [14133, 3918], [14134, 3919], [14135, 3920]]],
    [1414, [[14141, 3921], [14142, 3922], [14143, 3923], [14144, 3924], [14145, 3925]]],
    [1420, [[14201, 3926], [14202, 3927], [14203, 3928]]],
    [1421, [[14211, 3931], [14212, 3932], [14213, 3933], [14214, 3934]]],
    [1422, [[14221, 3936], [14222, 3937], [14223, 3938], [14224, 3939]]],
    [1423, [[14231, 3941], [14232, 3942], [14233, 3943], [14234, 3944], [14235, 3945]]],
    [1424, [[14241, 3946], [14242, 3947], [14243, 3948], [14244, 3949], [14245, 3950]]],
    [1430, [[14301, 3951], [14302, 3952], [14303, 3953]]],
    [1431, [[14311, 3956], [14312, 3957], [14313, 3958], [14314, 3959]]],
    [1432, [[14321, 3961], [14322, 3962], [14323, 3963], [14324, 3964]]],
    [1433, [[14331, 3966], [14332, 3967], [14333, 3968], [14334, 3969], [14335, 3970]]],
    [1434, [[14341, 3971], [14342, 3972], [14343, 3973], [14344, 3974], [14345, 3975]]],
    [1440, [[14401, 3976], [14402, 3977], [14403, 3978]]],
    [1441, [[14411, 3981], [14412, 3982], [14413, 3983], [14414, 3984]]],
    [1442, [[14421, 3986], [14422, 3987], [14423, 3988], [14424, 3989]]],
    [1443, [[14431, 3991], [14432, 3992], [14433, 3993], [14434, 3994], [14435, 3995]]],
    [1444, [[14441, 3996], [14442, 3997], [14443, 3998], [14444, 3999], [14445, 4000]]],
    [1450, [[14501, 4001], [14502, 4002], [14503, 4003]]],
    [1451, [[14511, 4006], [14512, 4007], [14513, 4008], [14514, 4009]]],
    [1452, [[14521, 4011], [14522, 4012], [14523, 4013], [14524, 4014]]],
    [1453, [[14531, 4016], [14532, 4017], [14533, 4018], [14534, 4019], [14535, 4020]]],
    [1454, [[14541, 4021], [14542, 4022], [14543, 4023], [14544, 4024], [14545, 4025]]],
    [1460, [[14601, 4026], [14602, 4027], [14603, 4028]]],
    [1461, [[14611, 4031], [14612, 4032], [14613, 4033], [14614, 4034]]],
    [1462, [[14621, 4036], [14622, 4037], [14623, 4038], [14624, 4039]]],
    [1463, [[14631, 4041], [14632, 4042], [14633, 4043], [14634, 4044], [14635, 4045]]],
    [1464, [[14641, 4046], [14642, 4047], [14643, 4048], [14644, 4049], [14645, 4050]]],
    [1470, [[14701, 4051], [14702, 4052], [14703, 4053]]],
    [1471, [[14711, 4056], [14712, 4057], [14713, 4058], [14714, 4059]]],
    [1472, [[14721, 4061], [14722, 4062], [14723, 4063], [14724, 4064]]],
    [1473, [[14731, 4066], [14732, 4067], [14733, 4068], [14734, 4069], [14735, 4070]]],
    [1474, [[14741, 4071], [14742, 4072], [14743, 4073], [14744, 4074], [14745, 4075]]],
    [1480, [[14801, 4076], [14802, 4077], [14803, 4078]]],
    [1481, [[14811, 4081], [14812, 4082], [14813, 4083], [14814, 4084]]],
    [1482, [[14821, 4086], [14822, 4087], [14823, 4088], [14824, 4089]]],
    [1483, [[14831, 4091], [14832, 4092], [14833, 4093], [14834, 4094], [14835, 4095]]],
    [1484, [[14841, 4096], [14842, 4097], [14843, 4098], [14844, 4099], [14845, 4100]]],
    [991610, [[9916101, 4101], [9916102, 4102], [9916103, 4103]]],
    [991611, [[9916111, 4106], [9916112, 4107], [9916113, 4108], [9916114, 4109]]],
    [991612, [[9916121, 4111], [9916122, 4112], [9916123, 4113], [9916124, 4114]]],
    [991613, [[9916131, 4116], [9916132, 4117], [9916133, 4118], [9916134, 4119], [9916135, 4120]]],
    [991614, [[9916141, 4121], [9916142, 4122], [9916143, 4123], [9916144, 4124], [9916145, 4125]]],
    [991620, [[9916201, 4126], [9916202, 4127], [9916203, 4128]]],
    [991621, [[9916211, 4131], [9916212, 4132], [9916213, 4133], [9916214, 4134]]],
    [991622, [[9916221, 4136], [9916222, 4137], [9916223, 4138], [9916224, 4139]]],
    [991623, [[9916231, 4141], [9916232, 4142], [9916233, 4143], [9916234, 4144]]],
    [991624, [[9916241, 4146], [9916242, 4147], [9916243, 4148], [9916244, 4149], [9916245, 4150]]],
    [991625, [[9916251, 4151], [9916252, 4152], [9916253, 4153], [9916254, 4154], [9916255, 4155]]],
    [991630, [[9916301, 4156], [9916302, 4157], [9916303, 4158]]],
    [991631, [[9916311, 4161], [9916312, 4162], [9916313, 4163], [9916314, 4164]]],
    [991632, [[9916321, 4166], [9916322, 4167], [9916323, 4168], [9916324, 4169]]],
    [991633, [[9916331, 4171], [9916332, 4172], [9916333, 4173], [9916334, 4174], [9916335, 4175]]],
    [991634, [[9916341, 4176], [9916342, 4177], [9916343, 4178], [9916344, 4179], [9916345, 4180]]],
    [991640, [[9916401, 4181], [9916402, 4182], [9916403, 4183]]],
    [991641, [[9916411, 4186], [9916412, 4187], [9916413, 4188], [9916414, 4189]]],
    [991642, [[9916421, 4191], [9916422, 4192], [9916423, 4193], [9916424, 4194]]],
    [991643, [[9916431, 4196], [9916432, 4197], [9916433, 4198], [9916434, 4199], [9916435, 4200]]],
    [991644, [[9916441, 4201], [9916442, 4202], [9916443, 4203], [9916444, 4204], [9916445, 4205]]],
    [991650, [[9916501, 4206], [9916502, 4207], [9916503, 4208]]],
    [991651, [[9916511, 4211], [9916512, 4212], [9916513, 4213], [9916514, 4214]]],
    [991652, [[9916521, 4216], [9916522, 4217], [9916523, 4218], [9916524, 4219]]],
    [991653, [[9916531, 4221], [9916532, 4222], [9916533, 4223], [9916534, 4224], [9916535, 4225]]],
    [991654, [[9916541, 4226], [9916542, 4227], [9916543, 4228], [9916544, 4229], [9916545, 4230]]],
    [991660, [[9916601, 4231], [9916602, 4232], [9916603, 4233]]],
    [991661, [[9916611, 4236], [9916612, 4237], [9916613, 4238], [9916614, 4239]]],
    [991662, [[9916621, 4241], [9916622, 4242], [9916623, 4243], [9916624, 4244]]],
    [991663, [[9916631, 4246], [9916632, 4247], [9916633, 4248], [9916634, 4249], [9916635, 4250]]],
    [991664, [[9916641, 4251], [9916642, 4252], [9916643, 4253], [9916644, 4254], [9916645, 4255]]],
    [991670, [[9916701, 4256], [9916702, 4257], [9916703, 4258]]],
    [991671, [[9916711, 4261], [9916712, 4262], [9916713, 4263], [9916714, 4264]]],
    [991672, [[9916721, 4266], [9916722, 4267], [9916723, 4268], [9916724, 4269]]],
    [991673, [[9916731, 4271], [9916732, 4272], [9916733, 4273], [9916734, 4274], [9916735, 4275]]],
    [991674, [[9916741, 4276], [9916742, 4277], [9916743, 4278], [9916744, 4279], [9916745, 4280]]],
    [991680, [[9916801, 4281], [9916802, 4282], [9916803, 4283]]],
    [991681, [[9916811, 4286], [9916812, 4287], [9916813, 4288], [9916814, 4289]]],
    [991682, [[9916821, 4291], [9916822, 4292], [9916823, 4293], [9916824, 4294]]],
    [991683, [[9916831, 4296], [9916832, 4297], [9916833, 4298], [9916834, 4299]]],
    [991684, [[9916841, 4301], [9916842, 4302], [9916843, 4303], [9916844, 4304], [9916845, 4305]]],
    [991685, [[9916851, 4306], [9916852, 4307], [9916853, 4308], [9916854, 4309], [9916855, 4310]]],
    [991690, [[9916901, 4311], [9916902, 4312], [9916903, 4313]]],
    [991691, [[9916911, 4316], [9916912, 4317], [9916913, 4318], [9916914, 4319]]],
    [991692, [[9916921, 4321], [9916922, 4322], [9916923, 4323], [9916924, 4324]]],
    [991693, [[9916931, 4326], [9916932, 4327], [9916933, 4328], [9916934, 4329]]],
    [991694, [[9916941, 4331], [9916942, 4332], [9916943, 4333], [9916944, 4334], [9916945, 4335]]],
    [991695, [[9916951, 4336], [9916952, 4337], [9916953, 4338], [9916954, 4339], [9916955, 4340]]],
    [991700, [[9917001, 4341], [9917002, 4342], [9917003, 4343]]],
    [991701, [[9917011, 4346], [9917012, 4347], [9917013, 4348], [9917014, 4349]]],
    [991702, [[9917021, 4351], [9917022, 4352], [9917023, 4353], [9917024, 4354]]],
    [991703, [[9917031, 4356], [9917032, 4357], [9917033, 4358], [9917034, 4359], [9917035, 4360]]],
    [991704, [[9917041, 4361], [9917042, 4362], [9917043, 4363], [9917044, 4364], [9917045, 4365]]],
    [991710, [[9917101, 4366], [9917102, 4367], [9917103, 4368]]],
    [991711, [[9917111, 4371], [9917112, 4372], [9917113, 4373], [9917114, 4374]]],
    [991712, [[9917121, 4376], [9917122, 4377], [9917123, 4378], [9917124, 4379]]],
    [991713, [[9917131, 4381], [9917132, 4382], [9917133, 4383], [9917134, 4384], [9917135, 4385]]],
    [991714, [[9917141, 4386], [9917142, 4387], [9917143, 4388], [9917144, 4389], [9917145, 4390]]],
    [991720, [[9917201, 4391], [9917202, 4392], [9917203, 4393]]],
    [991721, [[9917211, 4396], [9917212, 4397], [9917213, 4398], [9917214, 4399]]],
    [991722, [[9917221, 4401], [9917222, 4402], [9917223, 4403], [9917224, 4404]]],
    [991723, [[9917231, 4406], [9917232, 4407], [9917233, 4408], [9917234, 4409], [9917235, 4410]]],
    [991724, [[9917241, 4411], [9917242, 4412], [9917243, 4413], [9917244, 4414], [9917245, 4415]]],
    [991730, [[9917301, 4416], [9917302, 4417], [9917303, 4418]]],
    [991731, [[9917311, 4421], [9917312, 4422], [9917313, 4423], [9917314, 4424]]],
    [991732, [[9917321, 4426], [9917322, 4427], [9917323, 4428], [9917324, 4429]]],
    [991733, [[9917331, 4431], [9917332, 4432], [9917333, 4433], [9917334, 4434], [9917335, 4435]]],
    [991734, [[9917341, 4436], [9917342, 4437], [9917343, 4438], [9917344, 4439], [9917345, 4440]]],
    [991740, [[9917401, 4441], [9917402, 4442], [9917403, 4443]]],
    [991741, [[9917411, 4446], [9917412, 4447], [9917413, 4448], [9917414, 4449]]],
    [991742, [[9917421, 4451], [9917422, 4452], [9917423, 4453], [9917424, 4454]]],
    [991743, [[9917431, 4456], [9917432, 4457], [9917433, 4458], [9917434, 4459], [9917435, 4460]]],
    [991744, [[9917441, 4461], [9917442, 4462], [9917443, 4463], [9917444, 4464], [9917445, 4465]]],
    [991750, [[9917501, 4466], [9917502, 4467], [9917503, 4468]]],
    [991751, [[9917511, 4471], [9917512, 4472], [9917513, 4473], [9917514, 4474]]],
    [991752, [[9917521, 4476], [9917522, 4477], [9917523, 4478], [9917524, 4479]]],
    [991753, [[9917531, 4481], [9917532, 4482], [9917533, 4483], [9917534, 4484], [9917535, 4485]]],
    [991754, [[9917541, 4486], [9917542, 4487], [9917543, 4488], [9917544, 4489], [9917545, 4490]]],
    [991760, [[9917601, 4491], [9917602, 4492], [9917603, 4493]]],
    [991761, [[9917611, 4496], [9917612, 4497], [9917613, 4498], [9917614, 4499]]],
    [991762, [[9917621, 4501], [9917622, 4502], [9917623, 4503], [9917624, 4504]]],
    [991763, [[9917631, 4506], [9917632, 4507], [9917633, 4508], [9917634, 4509], [9917635, 4510]]],
    [991764, [[9917641, 4511], [9917642, 4512], [9917643, 4513], [9917644, 4514], [9917645, 4515]]],
    [991770, [[9917701, 4516], [9917702, 4517], [9917703, 4518]]],
    [991771, [[9917711, 4521], [9917712, 4522], [9917713, 4523], [9917714, 4524]]],
    [991772, [[9917721, 4526], [9917722, 4527], [9917723, 4528], [9917724, 4529]]],
    [991773, [[9917731, 4531], [9917732, 4532], [9917733, 4533], [9917734, 4534], [9917735, 4535]]],
    [991774, [[9917741, 4536], [9917742, 4537], [9917743, 4538], [9917744, 4539], [9917745, 4540]]],
    [991780, [[9917801, 4541], [9917802, 4542], [9917803, 4543]]],
    [991781, [[9917811, 4546], [9917812, 4547], [9917813, 4548], [9917814, 4549]]],
    [991782, [[9917821, 4551], [9917822, 4552], [9917823, 4553], [9917824, 4554]]],
    [991783, [[9917831, 4556], [9917832, 4557], [9917833, 4558], [9917834, 4559], [9917835, 4560]]],
    [991784, [[9917841, 4561], [9917842, 4562], [9917843, 4563], [9917844, 4564], [9917845, 4565]]],
    [991790, [[9917901, 4566], [9917902, 4567], [9917903, 4568]]],
    [991791, [[9917911, 4571], [9917912, 4572], [9917913, 4573], [9917914, 4574]]],
    [991792, [[9917921, 4576], [9917922, 4577], [9917923, 4578], [9917924, 4579]]],
    [991793, [[9917931, 4581], [9917932, 4582], [9917933, 4583], [9917934, 4584], [9917935, 4585]]],
    [991794, [[9917941, 4586], [9917942, 4587], [9917943, 4588], [9917944, 4589], [9917945, 4590]]],
    [991800, [[9918001, 4591], [9918002, 4592], [9918003, 4593]]],
    [991801, [[9918011, 4596], [9918012, 4597], [9918013, 4598], [9918014, 4599]]],
    [991802, [[9918021, 4601], [9918022, 4602], [9918023, 4603], [9918024, 4604]]],
    [991803, [[9918031, 4606], [9918032, 4607], [9918033, 4608], [9918034, 4609], [9918035, 4610]]],
    [991804, [[9918041, 4611], [9918042, 4612], [9918043, 4613], [9918044, 4614], [9918045, 4615]]],
    [991810, [[9918101, 4616], [9918102, 4617], [9918103, 4618]]],
    [991811, [[9918111, 4621], [9918112, 4622], [9918113, 4623], [9918114, 4624]]],
    [991812, [[9918121, 4626], [9918122, 4627], [9918123, 4628], [9918124, 4629]]],
    [991813, [[9918131, 4631], [9918132, 4632], [9918133, 4633], [9918134, 4634], [9918135, 4635]]],
    [991814, [[9918141, 4636], [9918142, 4637], [9918143, 4638], [9918144, 4639], [9918145, 4640]]],
    [991820, [[9918201, 4641], [9918202, 4642], [9918203, 4643]]],
    [991821, [[9918211, 4646], [9918212, 4647], [9918213, 4648], [9918214, 4649]]],
    [991822, [[9918221, 4651], [9918222, 4652], [9918223, 4653], [9918224, 4654]]],
    [991823, [[9918231, 4656], [9918232, 4657], [9918233, 4658], [9918234, 4659]]],
    [991824, [[9918241, 4661], [9918242, 4662], [9918243, 4663], [9918244, 4664], [9918245, 4665]]],
    [991825, [[9918251, 4666], [9918252, 4667], [9918253, 4668], [9918254, 4669], [9918255, 4670]]],
    [991830, [[9918301, 4671], [9918302, 4672], [9918303, 4673]]],
    [991831, [[9918311, 4676], [9918312, 4677], [9918313, 4678], [9918314, 4679]]],
    [991832, [[9918321, 4681], [9918322, 4682], [9918323, 4683], [9918324, 4684]]],
    [991833, [[9918331, 4686], [9918332, 4687], [9918333, 4688], [9918334, 4689]]],
    [991834, [[9918341, 4691], [9918342, 4692], [9918343, 4693], [9918344, 4694], [9918345, 4695]]],
    [991835, [[9918351, 4696], [9918352, 4697], [9918353, 4698], [9918354, 4699], [9918355, 4700]]],
    [991840, [[9918401, 4701], [9918402, 4702], [9918403, 4703]]],
    [991841, [[9918411, 4706], [9918412, 4707], [9918413, 4708], [9918414, 4709]]],
    [991842, [[9918421, 4711], [9918422, 4712], [9918423, 4713], [9918424, 4714]]],
    [991843, [[9918431, 4716], [9918432, 4717], [9918433, 4718], [9918434, 4719], [9918435, 4720]]],
    [991844, [[9918441, 4721], [9918442, 4722], [9918443, 4723], [9918444, 4724], [9918445, 4725]]],
    [991850, [[9918501, 4726], [9918502, 4727], [9918503, 4728]]],
    [991851, [[9918511, 4731], [9918512, 4732], [9918513, 4733], [9918514, 4734]]],
    [991852, [[9918521, 4736], [9918522, 4737], [9918523, 4738], [9918524, 4739]]],
    [991853, [[9918531, 4741], [9918532, 4742], [9918533, 4743], [9918534, 4744], [9918535, 4745]]],
    [991854, [[9918541, 4746], [9918542, 4747], [9918543, 4748], [9918544, 4749], [9918545, 4750]]],
    [991860, [[9918601, 4751], [9918602, 4752], [9918603, 4753]]],
    [991861, [[9918611, 4756], [9918612, 4757], [9918613, 4758], [9918614, 4759]]],
    [991862, [[9918621, 4761], [9918622, 4762], [9918623, 4763], [9918624, 4764]]],
    [991863, [[9918631, 4766], [9918632, 4767], [9918633, 4768], [9918634, 4769], [9918635, 4770]]],
    [991864, [[9918641, 4771], [9918642, 4772], [9918643, 4773], [9918644, 4774], [9918645, 4775]]],
    [991870, [[9918701, 4776], [9918702, 4777], [9918703, 4778]]],
    [991871, [[9918711, 4781], [9918712, 4782], [9918713, 4783], [9918714, 4784]]],
    [991872, [[9918721, 4786], [9918722, 4787], [9918723, 4788], [9918724, 4789]]],
    [991873, [[9918731, 4791], [9918732, 4792], [9918733, 4793], [9918734, 4794], [9918735, 4795]]],
    [991874, [[9918741, 4796], [9918742, 4797], [9918743, 4798], [9918744, 4799], [9918745, 4800]]],
    [991880, [[9918801, 4801], [9918802, 4802], [9918803, 4803]]],
    [991881, [[9918811, 4806], [9918812, 4807], [9918813, 4808], [9918814, 4809]]],
    [991882, [[9918821, 4811], [9918822, 4812], [9918823, 4813], [9918824, 4814]]],
    [991883, [[9918831, 4816], [9918832, 4817], [9918833, 4818], [9918834, 4819], [9918835, 4820]]],
    [991884, [[9918841, 4821], [9918842, 4822], [9918843, 4823], [9918844, 4824], [9918845, 4825]]],
    [991890, [[9918901, 4826], [9918902, 4827], [9918903, 4828]]],
    [991891, [[9918911, 4831], [9918912, 4832], [9918913, 4833], [9918914, 4834]]],
    [991892, [[9918921, 4836], [9918922, 4837], [9918923, 4838], [9918924, 4839]]],
    [991893, [[9918931, 4841], [9918932, 4842], [9918933, 4843], [9918934, 4844], [9918935, 4845]]],
    [991894, [[9918941, 4846], [9918942, 4847], [9918943, 4848], [9918944, 4849], [9918945, 4850]]],
    [991900, [[9919001, 4851], [9919002, 4852], [9919003, 4853]]],
    [991901, [[9919011, 4856], [9919012, 4857], [9919013, 4858], [9919014, 4859]]],
    [991902, [[9919021, 4861], [9919022, 4862], [9919023, 4863], [9919024, 4864]]],
    [991903, [[9919031, 4866], [9919032, 4867], [9919033, 4868], [9919034, 4869]]],
    [991904, [[9919041, 4871], [9919042, 4872], [9919043, 4873], [9919044, 4874], [9919045, 4875]]],
    [991905, [[9919051, 4876], [9919052, 4877], [9919053, 4878], [9919054, 4879], [9919055, 4880]]],
    [991910, [[9919101, 4881], [9919102, 4882], [9919103, 4883]]],
    [991911, [[9919111, 4886], [9919112, 4887], [9919113, 4888], [9919114, 4889]]],
    [991912, [[9919121, 4891], [9919122, 4892], [9919123, 4893], [9919124, 4894]]],
    [991913, [[9919131, 4896], [9919132, 4897], [9919133, 4898], [9919134, 4899]]],
    [991914, [[9919141, 4901], [9919142, 4902], [9919143, 4903], [9919144, 4904], [9919145, 4905]]],
    [991915, [[9919151, 4906], [9919152, 4907], [9919153, 4908], [9919154, 4909], [9919155, 4910]]],
    [991920, [[9919201, 4911], [9919202, 4912], [9919203, 4913]]],
    [991921, [[9919211, 4916], [9919212, 4917], [9919213, 4918], [9919214, 4919]]],
    [991922, [[9919221, 4921], [9919222, 4922], [9919223, 4923], [9919224, 4924]]],
    [991923, [[9919231, 4926], [9919232, 4927], [9919233, 4928], [9919234, 4929], [9919235, 4930]]],
    [991924, [[9919241, 4931], [9919242, 4932], [9919243, 4933], [9919244, 4934], [9919245, 4935]]],
    [991930, [[9919301, 4936], [9919302, 4937], [9919303, 4938]]],
    [991931, [[9919311, 4941], [9919312, 4942], [9919313, 4943], [9919314, 4944]]],
    [991932, [[9919321, 4946], [9919322, 4947], [9919323, 4948], [9919324, 4949]]],
    [991933, [[9919331, 4951], [9919332, 4952], [9919333, 4953], [9919334, 4954]]],
    [991934, [[9919341, 4956], [9919342, 4957], [9919343, 4958], [9919344, 4959], [9919345, 4960]]],
    [991935, [[9919351, 4961], [9919352, 4962], [9919353, 4963], [9919354, 4964], [9919355, 4965]]],
    [991940, [[9919401, 4966], [9919402, 4967], [9919403, 4968]]],
    [991941, [[9919411, 4971], [9919412, 4972], [9919413, 4973], [9919414, 4974]]],
    [991942, [[9919421, 4976], [9919422, 4977], [9919423, 4978], [9919424, 4979]]],
    [991943, [[9919431, 4981], [9919432, 4982], [9919433, 4983], [9919434, 4984], [9919435, 4985]]],
    [991944, [[9919441, 4986], [9919442, 4987], [9919443, 4988], [9919444, 4989], [9919445, 4990]]],
    [991950, [[9919501, 4991], [9919502, 4992], [9919503, 4993]]],
    [991951, [[9919511, 4996], [9919512, 4997], [9919513, 4998], [9919514, 4999]]],
    [991952, [[9919521, 5001], [9919522, 5002], [9919523, 5003], [9919524, 5004]]],
    [991953, [[9919531, 5006], [9919532, 5007], [9919533, 5008], [9919534, 5009], [9919535, 5010]]],
    [991954, [[9919541, 5011], [9919542, 5012], [9919543, 5013], [9919544, 5014], [9919545, 5015]]],
    [991960, [[9919601, 5016], [9919602, 5017], [9919603, 5018]]],
    [991961, [[9919611, 5021], [9919612, 5022], [9919613, 5023], [9919614, 5024]]],
    [991962, [[9919621, 5026], [9919622, 5027], [9919623, 5028], [9919624, 5029]]],
    [991963, [[9919631, 5031], [9919632, 5032], [9919633, 5033], [9919634, 5034], [9919635, 5035]]],
    [991964, [[9919641, 5036], [9919642, 5037], [9919643, 5038], [9919644, 5039], [9919645, 5040]]],
    [991970, [[9919701, 5041], [9919702, 5042], [9919703, 5043]]],
    [991971, [[9919711, 5046], [9919712, 5047], [9919713, 5048], [9919714, 5049]]],
    [991972, [[9919721, 5051], [9919722, 5052], [9919723, 5053], [9919724, 5054]]],
    [991973, [[9919731, 5056], [9919732, 5057], [9919733, 5058], [9919734, 5059], [9919735, 5060]]],
    [991974, [[9919741, 5061], [9919742, 5062], [9919743, 5063], [9919744, 5064], [9919745, 5065]]],
    [991980, [[9919801, 5066], [9919802, 5067], [9919803, 5068]]],
    [991981, [[9919811, 5071], [9919812, 5072], [9919813, 5073], [9919814, 5074]]],
    [991982, [[9919821, 5076], [9919822, 5077], [9919823, 5078], [9919824, 5079]]],
    [991983, [[9919831, 5081], [9919832, 5082], [9919833, 5083], [9919834, 5084], [9919835, 5085]]],
    [991984, [[9919841, 5086], [9919842, 5087], [9919843, 5088], [9919844, 5089], [9919845, 5090]]],
    [991990, [[9919901, 5091], [9919902, 5092], [9919903, 5093]]],
    [991991, [[9919911, 5096], [9919912, 5097], [9919913, 5098], [9919914, 5099]]],
    [991992, [[9919921, 5101], [9919922, 5102], [9919923, 5103], [9919924, 5104]]],
    [991993, [[9919931, 5106], [9919932, 5107], [9919933, 5108], [9919934, 5109], [9919935, 5110]]],
    [991994, [[9919941, 5111], [9919942, 5112], [9919943, 5113], [9919944, 5114], [9919945, 5115]]],
    [992000, [[9920001, 5116], [9920002, 5117], [9920003, 5118]]],
    [992001, [[9920011, 5121], [9920012, 5122], [9920013, 5123], [9920014, 5124]]],
    [992002, [[9920021, 5126], [9920022, 5127], [9920023, 5128], [9920024, 5129]]],
    [992003, [[9920031, 5131], [9920032, 5132], [9920033, 5133], [9920034, 5134], [9920035, 5135]]],
    [992004, [[9920041, 5136], [9920042, 5137], [9920043, 5138], [9920044, 5139], [9920045, 5140]]],
  ]),
};

const NEXT_FIFTY_C_PACKET = {
  path: 'evidence/source/configdata/hero-job-level-raw-stats-normal-99201-99250.v1.json',
  heroesHash: '4edb604ca80a147074af24df446ac136eda096b4d9ab5c8ea5acc23d1a846e47',
  connectionsHash: 'b5d343ce1babe4444396c926533ff3b241e4250fe1ccae1aa219b022e74efd6e',
  jobsHash: '9d46d3b3062954aa98f395698c4656220cc177bba8adab688d221197af1615be',
  levelsHash: '357cb59722cc2e6d4a66e00d4d17316ab786f1979b93309af6a9ac85b7c52971',
  locatorsHash: '9800eeca7678f74d7c6ef1eb9963a1f4030caa3bea9e706049c058a9f047a9c5',
  levelSlots: new Map([
    [992010, [[9920101, 5141], [9920102, 5142], [9920103, 5143]]],
    [992011, [[9920111, 5146], [9920112, 5147], [9920113, 5148], [9920114, 5149]]],
    [992012, [[9920121, 5151], [9920122, 5152], [9920123, 5153], [9920124, 5154]]],
    [992013, [[9920131, 5156], [9920132, 5157], [9920133, 5158], [9920134, 5159], [9920135, 5160]]],
    [992014, [[9920141, 5161], [9920142, 5162], [9920143, 5163], [9920144, 5164], [9920145, 5165]]],
    [992020, [[9920201, 5166], [9920202, 5167], [9920203, 5168]]],
    [992021, [[9920211, 5171], [9920212, 5172], [9920213, 5173], [9920214, 5174]]],
    [992022, [[9920221, 5176], [9920222, 5177], [9920223, 5178], [9920224, 5179]]],
    [992023, [[9920231, 5181], [9920232, 5182], [9920233, 5183], [9920234, 5184], [9920235, 5185]]],
    [992024, [[9920241, 5186], [9920242, 5187], [9920243, 5188], [9920244, 5189], [9920245, 5190]]],
    [992030, [[9920301, 5191], [9920302, 5192], [9920303, 5193]]],
    [992031, [[9920311, 5196], [9920312, 5197], [9920313, 5198], [9920314, 5199]]],
    [992032, [[9920321, 5201], [9920322, 5202], [9920323, 5203], [9920324, 5204]]],
    [992033, [[9920331, 5206], [9920332, 5207], [9920333, 5208], [9920334, 5209], [9920335, 5210]]],
    [992034, [[9920341, 5211], [9920342, 5212], [9920343, 5213], [9920344, 5214], [9920345, 5215]]],
    [992040, [[9920401, 5216], [9920402, 5217], [9920403, 5218]]],
    [992041, [[9920411, 5221], [9920412, 5222], [9920413, 5223], [9920414, 5224]]],
    [992042, [[9920421, 5226], [9920422, 5227], [9920423, 5228], [9920424, 5229]]],
    [992043, [[9920431, 5231], [9920432, 5232], [9920433, 5233], [9920434, 5234], [9920435, 5235]]],
    [992044, [[9920441, 5236], [9920442, 5237], [9920443, 5238], [9920444, 5239], [9920445, 5240]]],
    [992050, [[9920501, 5241], [9920502, 5242], [9920503, 5243]]],
    [992051, [[9920511, 5246], [9920512, 5247], [9920513, 5248], [9920514, 5249]]],
    [992052, [[9920521, 5251], [9920522, 5252], [9920523, 5253], [9920524, 5254]]],
    [992053, [[9920531, 5256], [9920532, 5257], [9920533, 5258], [9920534, 5259], [9920535, 5260]]],
    [992054, [[9920541, 5261], [9920542, 5262], [9920543, 5263], [9920544, 5264], [9920545, 5265]]],
    [992060, [[9920601, 5266], [9920602, 5267], [9920603, 5268]]],
    [992061, [[9920611, 5271], [9920612, 5272], [9920613, 5273], [9920614, 5274]]],
    [992062, [[9920621, 5276], [9920622, 5277], [9920623, 5278], [9920624, 5279]]],
    [992063, [[9920631, 5281], [9920632, 5282], [9920633, 5283], [9920634, 5284], [9920635, 5285]]],
    [992064, [[9920641, 5286], [9920642, 5287], [9920643, 5288], [9920644, 5289], [9920645, 5290]]],
    [992070, [[9920701, 5291], [9920702, 5292], [9920703, 5293]]],
    [992071, [[9920711, 5296], [9920712, 5297], [9920713, 5298], [9920714, 5299]]],
    [992072, [[9920721, 5301], [9920722, 5302], [9920723, 5303], [9920724, 5304]]],
    [992073, [[9920731, 5306], [9920732, 5307], [9920733, 5308], [9920734, 5309], [9920735, 5310]]],
    [992074, [[9920741, 5311], [9920742, 5312], [9920743, 5313], [9920744, 5314], [9920745, 5315]]],
    [992080, [[9920801, 5316], [9920802, 5317], [9920803, 5318]]],
    [992081, [[9920811, 5321], [9920812, 5322], [9920813, 5323], [9920814, 5324]]],
    [992082, [[9920821, 5326], [9920822, 5327], [9920823, 5328], [9920824, 5329]]],
    [992083, [[9920831, 5331], [9920832, 5332], [9920833, 5333], [9920834, 5334], [9920835, 5335]]],
    [992084, [[9920841, 5336], [9920842, 5337], [9920843, 5338], [9920844, 5339], [9920845, 5340]]],
    [992090, [[9920901, 5341], [9920902, 5342], [9920903, 5343]]],
    [992091, [[9920911, 5346], [9920912, 5347], [9920913, 5348], [9920914, 5349]]],
    [992092, [[9920921, 5351], [9920922, 5352], [9920923, 5353], [9920924, 5354]]],
    [992093, [[9920931, 5356], [9920932, 5357], [9920933, 5358], [9920934, 5359], [9920935, 5360]]],
    [992094, [[9920941, 5361], [9920942, 5362], [9920943, 5363], [9920944, 5364], [9920945, 5365]]],
    [992100, [[9921001, 5366], [9921002, 5367], [9921003, 5368]]],
    [992101, [[9921011, 5371], [9921012, 5372], [9921013, 5373], [9921014, 5374]]],
    [992102, [[9921021, 5376], [9921022, 5377], [9921023, 5378], [9921024, 5379]]],
    [992103, [[9921031, 5381], [9921032, 5382], [9921033, 5383], [9921034, 5384], [9921035, 5385]]],
    [992104, [[9921041, 5386], [9921042, 5387], [9921043, 5388], [9921044, 5389], [9921045, 5390]]],
    [992110, [[9921101, 5391], [9921102, 5392], [9921103, 5393]]],
    [992111, [[9921111, 5396], [9921112, 5397], [9921113, 5398], [9921114, 5399]]],
    [992112, [[9921121, 5401], [9921122, 5402], [9921123, 5403], [9921124, 5404]]],
    [992113, [[9921131, 5406], [9921132, 5407], [9921133, 5408], [9921134, 5409], [9921135, 5410]]],
    [992114, [[9921141, 5411], [9921142, 5412], [9921143, 5413], [9921144, 5414], [9921145, 5415]]],
    [992120, [[9921201, 5416], [9921202, 5417], [9921203, 5418]]],
    [992121, [[9921211, 5421], [9921212, 5422], [9921213, 5423], [9921214, 5424]]],
    [992122, [[9921221, 5426], [9921222, 5427], [9921223, 5428], [9921224, 5429]]],
    [992123, [[9921231, 5431], [9921232, 5432], [9921233, 5433], [9921234, 5434], [9921235, 5435]]],
    [992124, [[9921241, 5436], [9921242, 5437], [9921243, 5438], [9921244, 5439], [9921245, 5440]]],
    [992130, [[9921301, 5441], [9921302, 5442], [9921303, 5443]]],
    [992131, [[9921311, 5446], [9921312, 5447], [9921313, 5448], [9921314, 5449]]],
    [992132, [[9921321, 5451], [9921322, 5452], [9921323, 5453], [9921324, 5454]]],
    [992133, [[9921331, 5456], [9921332, 5457], [9921333, 5458], [9921334, 5459], [9921335, 5460]]],
    [992134, [[9921341, 5461], [9921342, 5462], [9921343, 5463], [9921344, 5464], [9921345, 5465]]],
    [992140, [[9921401, 5466], [9921402, 5467], [9921403, 5468]]],
    [992141, [[9921411, 5471], [9921412, 5472], [9921413, 5473], [9921414, 5474]]],
    [992142, [[9921421, 5476], [9921422, 5477], [9921423, 5478], [9921424, 5479]]],
    [992143, [[9921431, 5481], [9921432, 5482], [9921433, 5483], [9921434, 5484], [9921435, 5485]]],
    [992144, [[9921441, 5486], [9921442, 5487], [9921443, 5488], [9921444, 5489], [9921445, 5490]]],
    [992150, [[9921501, 5491], [9921502, 5492], [9921503, 5493]]],
    [992151, [[9921511, 5496], [9921512, 5497], [9921513, 5498], [9921514, 5499]]],
    [992152, [[9921521, 5501], [9921522, 5502], [9921523, 5503], [9921524, 5504]]],
    [992153, [[9921531, 5506], [9921532, 5507], [9921533, 5508], [9921534, 5509], [9921535, 5510]]],
    [992154, [[9921541, 5511], [9921542, 5512], [9921543, 5513], [9921544, 5514], [9921545, 5515]]],
    [992160, [[9921601, 5516], [9921602, 5517], [9921603, 5518]]],
    [992161, [[9921611, 5521], [9921612, 5522], [9921613, 5523], [9921614, 5524]]],
    [992162, [[9921621, 5526], [9921622, 5527], [9921623, 5528], [9921624, 5529]]],
    [992163, [[9921631, 5531], [9921632, 5532], [9921633, 5533], [9921634, 5534], [9921635, 5535]]],
    [992164, [[9921641, 5536], [9921642, 5537], [9921643, 5538], [9921644, 5539], [9921645, 5540]]],
    [992170, [[9921701, 5541], [9921702, 5542], [9921703, 5543]]],
    [992171, [[9921711, 5546], [9921712, 5547], [9921713, 5548], [9921714, 5549]]],
    [992172, [[9921721, 5551], [9921722, 5552], [9921723, 5553], [9921724, 5554]]],
    [992173, [[9921731, 5556], [9921732, 5557], [9921733, 5558], [9921734, 5559], [9921735, 5560]]],
    [992174, [[9921741, 5561], [9921742, 5562], [9921743, 5563], [9921744, 5564], [9921745, 5565]]],
    [992180, [[9921801, 5566], [9921802, 5567], [9921803, 5568]]],
    [992181, [[9921811, 5571], [9921812, 5572], [9921813, 5573], [9921814, 5574]]],
    [992182, [[9921821, 5576], [9921822, 5577], [9921823, 5578], [9921824, 5579]]],
    [992183, [[9921831, 5581], [9921832, 5582], [9921833, 5583], [9921834, 5584], [9921835, 5585]]],
    [992184, [[9921841, 5586], [9921842, 5587], [9921843, 5588], [9921844, 5589], [9921845, 5590]]],
    [992190, [[9921901, 5591], [9921902, 5592], [9921903, 5593]]],
    [992191, [[9921911, 5596], [9921912, 5597], [9921913, 5598], [9921914, 5599]]],
    [992192, [[9921921, 5601], [9921922, 5602], [9921923, 5603], [9921924, 5604]]],
    [992193, [[9921931, 5606], [9921932, 5607], [9921933, 5608], [9921934, 5609], [9921935, 5610]]],
    [992194, [[9921941, 5611], [9921942, 5612], [9921943, 5613], [9921944, 5614], [9921945, 5615]]],
    [992200, [[9922001, 5616], [9922002, 5617], [9922003, 5618]]],
    [992201, [[9922011, 5621], [9922012, 5622], [9922013, 5623], [9922014, 5624]]],
    [992202, [[9922021, 5626], [9922022, 5627], [9922023, 5628], [9922024, 5629]]],
    [992203, [[9922031, 5631], [9922032, 5632], [9922033, 5633], [9922034, 5634], [9922035, 5635]]],
    [992204, [[9922041, 5636], [9922042, 5637], [9922043, 5638], [9922044, 5639], [9922045, 5640]]],
    [992210, [[9922101, 5641], [9922102, 5642], [9922103, 5643]]],
    [992211, [[9922111, 5646], [9922112, 5647], [9922113, 5648], [9922114, 5649]]],
    [992212, [[9922121, 5651], [9922122, 5652], [9922123, 5653], [9922124, 5654]]],
    [992213, [[9922131, 5656], [9922132, 5657], [9922133, 5658], [9922134, 5659], [9922135, 5660]]],
    [992214, [[9922141, 5661], [9922142, 5662], [9922143, 5663], [9922144, 5664], [9922145, 5665]]],
    [992220, [[9922201, 5666], [9922202, 5667], [9922203, 5668]]],
    [992221, [[9922211, 5671], [9922212, 5672], [9922213, 5673], [9922214, 5674]]],
    [992222, [[9922221, 5676], [9922222, 5677], [9922223, 5678], [9922224, 5679], [9922225, 5680]]],
    [992230, [[9922301, 5681], [9922302, 5682], [9922303, 5683]]],
    [992231, [[9922311, 5686], [9922312, 5687], [9922313, 5688], [9922314, 5689]]],
    [992232, [[9922321, 5691], [9922322, 5692], [9922323, 5693], [9922324, 5694], [9922325, 5695]]],
    [992240, [[9922401, 5696], [9922402, 5697], [9922403, 5698]]],
    [992241, [[9922411, 5701], [9922412, 5702], [9922413, 5703], [9922414, 5704]]],
    [992242, [[9922421, 5706], [9922422, 5707], [9922423, 5708], [9922424, 5709], [9922425, 5710]]],
    [992250, [[9922501, 5711], [9922502, 5712], [9922503, 5713]]],
    [992251, [[9922511, 5716], [9922512, 5717], [9922513, 5718], [9922514, 5719]]],
    [992252, [[9922521, 5721], [9922522, 5722], [9922523, 5723], [9922524, 5724]]],
    [992253, [[9922531, 5726], [9922532, 5727], [9922533, 5728], [9922534, 5729], [9922535, 5730]]],
    [992254, [[9922541, 5731], [9922542, 5732], [9922543, 5733], [9922544, 5734], [9922545, 5735]]],
    [992260, [[9922601, 5736], [9922602, 5737], [9922603, 5738]]],
    [992261, [[9922611, 5741], [9922612, 5742], [9922613, 5743], [9922614, 5744]]],
    [992262, [[9922621, 5746], [9922622, 5747], [9922623, 5748], [9922624, 5749]]],
    [992263, [[9922631, 5751], [9922632, 5752], [9922633, 5753], [9922634, 5754], [9922635, 5755]]],
    [992264, [[9922641, 5756], [9922642, 5757], [9922643, 5758], [9922644, 5759], [9922645, 5760]]],
    [992270, [[9922701, 5761], [9922702, 5762], [9922703, 5763]]],
    [992271, [[9922711, 5766], [9922712, 5767], [9922713, 5768], [9922714, 5769]]],
    [992272, [[9922721, 5771], [9922722, 5772], [9922723, 5773], [9922724, 5774]]],
    [992273, [[9922731, 5776], [9922732, 5777], [9922733, 5778], [9922734, 5779], [9922735, 5780]]],
    [992274, [[9922741, 5781], [9922742, 5782], [9922743, 5783], [9922744, 5784], [9922745, 5785]]],
    [992280, [[9922801, 5786], [9922802, 5787], [9922803, 5788]]],
    [992281, [[9922811, 5791], [9922812, 5792], [9922813, 5793], [9922814, 5794]]],
    [992282, [[9922821, 5796], [9922822, 5797], [9922823, 5798], [9922824, 5799]]],
    [992283, [[9922831, 5801], [9922832, 5802], [9922833, 5803], [9922834, 5804], [9922835, 5805]]],
    [992284, [[9922841, 5806], [9922842, 5807], [9922843, 5808], [9922844, 5809], [9922845, 5810]]],
    [992290, [[9922901, 5811], [9922902, 5812], [9922903, 5813]]],
    [992291, [[9922911, 5816], [9922912, 5817], [9922913, 5818], [9922914, 5819]]],
    [992292, [[9922921, 5821], [9922922, 5822], [9922923, 5823], [9922924, 5824]]],
    [992293, [[9922931, 5826], [9922932, 5827], [9922933, 5828], [9922934, 5829], [9922935, 5830]]],
    [992294, [[9922941, 5831], [9922942, 5832], [9922943, 5833], [9922944, 5834], [9922945, 5835]]],
    [992300, [[9923001, 5836], [9923002, 5837], [9923003, 5838]]],
    [992301, [[9923011, 5841], [9923012, 5842], [9923013, 5843], [9923014, 5844]]],
    [992302, [[9923021, 5846], [9923022, 5847], [9923023, 5848], [9923024, 5849]]],
    [992303, [[9923031, 5851], [9923032, 5852], [9923033, 5853], [9923034, 5854], [9923035, 5855]]],
    [992304, [[9923041, 5856], [9923042, 5857], [9923043, 5858], [9923044, 5859], [9923045, 5860]]],
    [992310, [[9923101, 5861], [9923102, 5862], [9923103, 5863]]],
    [992311, [[9923111, 5866], [9923112, 5867], [9923113, 5868], [9923114, 5869]]],
    [992312, [[9923121, 5871], [9923122, 5872], [9923123, 5873], [9923124, 5874]]],
    [992313, [[9923131, 5876], [9923132, 5877], [9923133, 5878], [9923134, 5879], [9923135, 5880]]],
    [992314, [[9923141, 5881], [9923142, 5882], [9923143, 5883], [9923144, 5884], [9923145, 5885]]],
    [992320, [[9923201, 5886], [9923202, 5887], [9923203, 5888]]],
    [992321, [[9923211, 5891], [9923212, 5892], [9923213, 5893], [9923214, 5894]]],
    [992322, [[9923221, 5896], [9923222, 5897], [9923223, 5898], [9923224, 5899]]],
    [992323, [[9923231, 5901], [9923232, 5902], [9923233, 5903], [9923234, 5904], [9923235, 5905]]],
    [992324, [[9923241, 5906], [9923242, 5907], [9923243, 5908], [9923244, 5909], [9923245, 5910]]],
    [992330, [[9923301, 5911], [9923302, 5912], [9923303, 5913]]],
    [992331, [[9923311, 5916], [9923312, 5917], [9923313, 5918], [9923314, 5919]]],
    [992332, [[9923321, 5921], [9923322, 5922], [9923323, 5923], [9923324, 5924]]],
    [992333, [[9923331, 5926], [9923332, 5927], [9923333, 5928], [9923334, 5929], [9923335, 5930]]],
    [992334, [[9923341, 5931], [9923342, 5932], [9923343, 5933], [9923344, 5934], [9923345, 5935]]],
    [992340, [[9923401, 5936], [9923402, 5937], [9923403, 5938]]],
    [992341, [[9923411, 5941], [9923412, 5942], [9923413, 5943], [9923414, 5944]]],
    [992342, [[9923421, 5946], [9923422, 5947], [9923423, 5948], [9923424, 5949]]],
    [992343, [[9923431, 5951], [9923432, 5952], [9923433, 5953], [9923434, 5954], [9923435, 5955]]],
    [992344, [[9923441, 5956], [9923442, 5957], [9923443, 5958], [9923444, 5959], [9923445, 5960]]],
    [992350, [[9923501, 5961], [9923502, 5962], [9923503, 5963]]],
    [992351, [[9923511, 5966], [9923512, 5967], [9923513, 5968], [9923514, 5969]]],
    [992352, [[9923521, 5971], [9923522, 5972], [9923523, 5973], [9923524, 5974]]],
    [992353, [[9923531, 5976], [9923532, 5977], [9923533, 5978], [9923534, 5979], [9923535, 5980]]],
    [992354, [[9923541, 5981], [9923542, 5982], [9923543, 5983], [9923544, 5984], [9923545, 5985]]],
    [992360, [[9923601, 5986], [9923602, 5987], [9923603, 5988]]],
    [992361, [[9923611, 5991], [9923612, 5992], [9923613, 5993], [9923614, 5994]]],
    [992362, [[9923621, 5996], [9923622, 5997], [9923623, 5998], [9923624, 5999]]],
    [992363, [[9923631, 6001], [9923632, 6002], [9923633, 6003], [9923634, 6004], [9923635, 6005]]],
    [992364, [[9923641, 6006], [9923642, 6007], [9923643, 6008], [9923644, 6009], [9923645, 6010]]],
    [992370, [[9923701, 6011], [9923702, 6012], [9923703, 6013]]],
    [992371, [[9923711, 6016], [9923712, 6017], [9923713, 6018], [9923714, 6019]]],
    [992372, [[9923721, 6021], [9923722, 6022], [9923723, 6023], [9923724, 6024]]],
    [992373, [[9923731, 6026], [9923732, 6027], [9923733, 6028], [9923734, 6029], [9923735, 6030]]],
    [992374, [[9923741, 6031], [9923742, 6032], [9923743, 6033], [9923744, 6034], [9923745, 6035]]],
    [992380, [[9923801, 6036], [9923802, 6037], [9923803, 6038]]],
    [992381, [[9923811, 6041], [9923812, 6042], [9923813, 6043], [9923814, 6044]]],
    [992382, [[9923821, 6046], [9923822, 6047], [9923823, 6048], [9923824, 6049]]],
    [992383, [[9923831, 6051], [9923832, 6052], [9923833, 6053], [9923834, 6054], [9923835, 6055]]],
    [992384, [[9923841, 6056], [9923842, 6057], [9923843, 6058], [9923844, 6059], [9923845, 6060]]],
    [992390, [[9923901, 6061], [9923902, 6062], [9923903, 6063]]],
    [992391, [[9923911, 6066], [9923912, 6067], [9923913, 6068], [9923914, 6069]]],
    [992392, [[9923921, 6071], [9923922, 6072], [9923923, 6073], [9923924, 6074]]],
    [992393, [[9923931, 6076], [9923932, 6077], [9923933, 6078], [9923934, 6079], [9923935, 6080]]],
    [992394, [[9923941, 6081], [9923942, 6082], [9923943, 6083], [9923944, 6084], [9923945, 6085]]],
    [992400, [[9924001, 6086], [9924002, 6087], [9924003, 6088]]],
    [992401, [[9924011, 6091], [9924012, 6092], [9924013, 6093], [9924014, 6094]]],
    [992402, [[9924021, 6096], [9924022, 6097], [9924023, 6098], [9924024, 6099]]],
    [992403, [[9924031, 6101], [9924032, 6102], [9924033, 6103], [9924034, 6104], [9924035, 6105]]],
    [992404, [[9924041, 6106], [9924042, 6107], [9924043, 6108], [9924044, 6109], [9924045, 6110]]],
    [992410, [[9924101, 6111], [9924102, 6112], [9924103, 6113]]],
    [992411, [[9924111, 6116], [9924112, 6117], [9924113, 6118], [9924114, 6119]]],
    [992412, [[9924121, 6121], [9924122, 6122], [9924123, 6123], [9924124, 6124]]],
    [992413, [[9924131, 6126], [9924132, 6127], [9924133, 6128], [9924134, 6129], [9924135, 6130]]],
    [992414, [[9924141, 6131], [9924142, 6132], [9924143, 6133], [9924144, 6134], [9924145, 6135]]],
    [992420, [[9924201, 6136], [9924202, 6137], [9924203, 6138]]],
    [992421, [[9924211, 6141], [9924212, 6142], [9924213, 6143], [9924214, 6144]]],
    [992422, [[9924221, 6146], [9924222, 6147], [9924223, 6148], [9924224, 6149]]],
    [992423, [[9924231, 6151], [9924232, 6152], [9924233, 6153], [9924234, 6154], [9924235, 6155]]],
    [992424, [[9924241, 6156], [9924242, 6157], [9924243, 6158], [9924244, 6159], [9924245, 6160]]],
    [992430, [[9924301, 6161], [9924302, 6162], [9924303, 6163]]],
    [992431, [[9924311, 6166], [9924312, 6167], [9924313, 6168], [9924314, 6169]]],
    [992432, [[9924321, 6171], [9924322, 6172], [9924323, 6173], [9924324, 6174]]],
    [992433, [[9924331, 6176], [9924332, 6177], [9924333, 6178], [9924334, 6179], [9924335, 6180]]],
    [992434, [[9924341, 6181], [9924342, 6182], [9924343, 6183], [9924344, 6184], [9924345, 6185]]],
    [992440, [[9924401, 6186], [9924402, 6187], [9924403, 6188]]],
    [992441, [[9924411, 6191], [9924412, 6192], [9924413, 6193], [9924414, 6194]]],
    [992442, [[9924421, 6196], [9924422, 6197], [9924423, 6198], [9924424, 6199]]],
    [992443, [[9924431, 6201], [9924432, 6202], [9924433, 6203], [9924434, 6204], [9924435, 6205]]],
    [992444, [[9924441, 6206], [9924442, 6207], [9924443, 6208], [9924444, 6209], [9924445, 6210]]],
    [992450, [[9924501, 6211], [9924502, 6212], [9924503, 6213]]],
    [992451, [[9924511, 6216], [9924512, 6217], [9924513, 6218], [9924514, 6219]]],
    [992452, [[9924521, 6221], [9924522, 6222], [9924523, 6223], [9924524, 6224], [9924525, 6225]]],
    [992460, [[9924601, 6226], [9924602, 6227], [9924603, 6228]]],
    [992461, [[9924611, 6231], [9924612, 6232], [9924613, 6233], [9924614, 6234]]],
    [992462, [[9924621, 6236], [9924622, 6237], [9924623, 6238], [9924624, 6239], [9924625, 6240]]],
    [992470, [[9924701, 6241], [9924702, 6242], [9924703, 6243]]],
    [992471, [[9924711, 6246], [9924712, 6247], [9924713, 6248], [9924714, 6249]]],
    [992472, [[9924721, 6251], [9924722, 6252], [9924723, 6253], [9924724, 6254], [9924725, 6255]]],
    [992480, [[9924801, 6256], [9924802, 6257], [9924803, 6258]]],
    [992481, [[9924811, 6261], [9924812, 6262], [9924813, 6263], [9924814, 6264]]],
    [992482, [[9924821, 6266], [9924822, 6267], [9924823, 6268], [9924824, 6269]]],
    [992483, [[9924831, 6271], [9924832, 6272], [9924833, 6273], [9924834, 6274], [9924835, 6275]]],
    [992484, [[9924841, 6276], [9924842, 6277], [9924843, 6278], [9924844, 6279], [9924845, 6280]]],
    [992490, [[9924901, 6281], [9924902, 6282], [9924903, 6283]]],
    [992491, [[9924911, 6286], [9924912, 6287], [9924913, 6288], [9924914, 6289]]],
    [992492, [[9924921, 6291], [9924922, 6292], [9924923, 6293], [9924924, 6294]]],
    [992493, [[9924931, 6296], [9924932, 6297], [9924933, 6298], [9924934, 6299], [9924935, 6300]]],
    [992494, [[9924941, 6301], [9924942, 6302], [9924943, 6303], [9924944, 6304], [9924945, 6305]]],
    [992500, [[9925001, 6306], [9925002, 6307], [9925003, 6308]]],
    [992501, [[9925011, 6311], [9925012, 6312], [9925013, 6313], [9925014, 6314]]],
    [992502, [[9925021, 6316], [9925022, 6317], [9925023, 6318], [9925024, 6319]]],
    [992503, [[9925031, 6321], [9925032, 6322], [9925033, 6323], [9925034, 6324], [9925035, 6325]]],
    [992504, [[9925041, 6326], [9925042, 6327], [9925043, 6328], [9925044, 6329], [9925045, 6330]]],
  ]),
};

const LAST_THIRTY_SEVEN_PACKET = {
  path: 'evidence/source/configdata/hero-job-level-raw-stats-normal-99251-99287.v1.json',
  heroesHash: '5054a96dc874ed8020f9dd195097c9a8929daf78c2944a119f608cc74d40331e',
  connectionsHash: 'e833316af401a3d67ec786d21dd14a4bc067d954e85a2c966e65b71329060d0a',
  jobsHash: '6b9e0befacf76fb3a48de94813a7c5b954b0fd01fb32760b7cf46ae7a27a5afe',
  levelsHash: '2b872273fc032db5f23b1fd9bb8b10ab3c823eb2f07c33fe8b8cf09d39028106',
  locatorsHash: 'dab86f93a3b3dad86a27a7611b08ad19cdc7cc1008abadd58d6f08ce1ce9b1aa',
  levelSlots: new Map([
    [992510, [[9925101, 6331], [9925102, 6332], [9925103, 6333]]],
    [992511, [[9925111, 6336], [9925112, 6337], [9925113, 6338], [9925114, 6339]]],
    [992512, [[9925121, 6341], [9925122, 6342], [9925123, 6343], [9925124, 6344]]],
    [992513, [[9925131, 6346], [9925132, 6347], [9925133, 6348], [9925134, 6349], [9925135, 6350]]],
    [992514, [[9925141, 6351], [9925142, 6352], [9925143, 6353], [9925144, 6354], [9925145, 6355]]],
    [992520, [[9925201, 6356], [9925202, 6357], [9925203, 6358]]],
    [992521, [[9925211, 6361], [9925212, 6362], [9925213, 6363], [9925214, 6364]]],
    [992522, [[9925221, 6366], [9925222, 6367], [9925223, 6368], [9925224, 6369]]],
    [992523, [[9925231, 6371], [9925232, 6372], [9925233, 6373], [9925234, 6374], [9925235, 6375]]],
    [992524, [[9925241, 6376], [9925242, 6377], [9925243, 6378], [9925244, 6379], [9925245, 6380]]],
    [992530, [[9925301, 6381], [9925302, 6382], [9925303, 6383]]],
    [992531, [[9925311, 6386], [9925312, 6387], [9925313, 6388], [9925314, 6389]]],
    [992532, [[9925321, 6391], [9925322, 6392], [9925323, 6393], [9925324, 6394]]],
    [992533, [[9925331, 6396], [9925332, 6397], [9925333, 6398], [9925334, 6399], [9925335, 6400]]],
    [992534, [[9925341, 6401], [9925342, 6402], [9925343, 6403], [9925344, 6404], [9925345, 6405]]],
    [992540, [[9925401, 6406], [9925402, 6407], [9925403, 6408]]],
    [992541, [[9925411, 6411], [9925412, 6412], [9925413, 6413], [9925414, 6414]]],
    [992542, [[9925421, 6416], [9925422, 6417], [9925423, 6418], [9925424, 6419]]],
    [992543, [[9925431, 6421], [9925432, 6422], [9925433, 6423], [9925434, 6424], [9925435, 6425]]],
    [992544, [[9925441, 6426], [9925442, 6427], [9925443, 6428], [9925444, 6429], [9925445, 6430]]],
    [992550, [[9925501, 6431], [9925502, 6432], [9925503, 6433]]],
    [992551, [[9925511, 6436], [9925512, 6437], [9925513, 6438], [9925514, 6439]]],
    [992552, [[9925521, 6441], [9925522, 6442], [9925523, 6443], [9925524, 6444]]],
    [992553, [[9925531, 6446], [9925532, 6447], [9925533, 6448], [9925534, 6449], [9925535, 6450]]],
    [992554, [[9925541, 6451], [9925542, 6452], [9925543, 6453], [9925544, 6454], [9925545, 6455]]],
    [992560, [[9925601, 6456], [9925602, 6457], [9925603, 6458]]],
    [992561, [[9925611, 6461], [9925612, 6462], [9925613, 6463], [9925614, 6464]]],
    [992562, [[9925621, 6466], [9925622, 6467], [9925623, 6468], [9925624, 6469], [9925625, 6470]]],
    [992570, [[9925701, 6471], [9925702, 6472], [9925703, 6473]]],
    [992571, [[9925711, 6476], [9925712, 6477], [9925713, 6478], [9925714, 6479]]],
    [992572, [[9925721, 6481], [9925722, 6482], [9925723, 6483], [9925724, 6484], [9925725, 6485]]],
    [992580, [[9925801, 6486], [9925802, 6487], [9925803, 6488]]],
    [992581, [[9925811, 6491], [9925812, 6492], [9925813, 6493], [9925814, 6494]]],
    [992582, [[9925821, 6496], [9925822, 6497], [9925823, 6498], [9925824, 6499], [9925825, 6500]]],
    [992590, [[9925901, 6501], [9925902, 6502], [9925903, 6503]]],
    [992591, [[9925911, 6506], [9925912, 6507], [9925913, 6508], [9925914, 6509]]],
    [992592, [[9925921, 6511], [9925922, 6512], [9925923, 6513], [9925924, 6514]]],
    [992593, [[9925931, 6516], [9925932, 6517], [9925933, 6518], [9925934, 6519], [9925935, 6520]]],
    [992594, [[9925941, 6521], [9925942, 6522], [9925943, 6523], [9925944, 6524], [9925945, 6525]]],
    [992600, [[9926001, 6526], [9926002, 6527], [9926003, 6528]]],
    [992601, [[9926011, 6531], [9926012, 6532], [9926013, 6533], [9926014, 6534]]],
    [992602, [[9926021, 6536], [9926022, 6537], [9926023, 6538], [9926024, 6539]]],
    [992603, [[9926031, 6541], [9926032, 6542], [9926033, 6543], [9926034, 6544], [9926035, 6545]]],
    [992604, [[9926041, 6546], [9926042, 6547], [9926043, 6548], [9926044, 6549], [9926045, 6550]]],
    [992610, [[9926101, 6551], [9926102, 6552], [9926103, 6553]]],
    [992611, [[9926111, 6556], [9926112, 6557], [9926113, 6558], [9926114, 6559]]],
    [992612, [[9926121, 6561], [9926122, 6562], [9926123, 6563], [9926124, 6564]]],
    [992613, [[9926131, 6566], [9926132, 6567], [9926133, 6568], [9926134, 6569], [9926135, 6570]]],
    [992614, [[9926141, 6571], [9926142, 6572], [9926143, 6573], [9926144, 6574], [9926145, 6575]]],
    [992620, [[9926201, 6576], [9926202, 6577], [9926203, 6578]]],
    [992621, [[9926211, 6581], [9926212, 6582], [9926213, 6583], [9926214, 6584]]],
    [992622, [[9926221, 6586], [9926222, 6587], [9926223, 6588], [9926224, 6589]]],
    [992623, [[9926231, 6591], [9926232, 6592], [9926233, 6593], [9926234, 6594], [9926235, 6595]]],
    [992624, [[9926241, 6596], [9926242, 6597], [9926243, 6598], [9926244, 6599], [9926245, 6600]]],
    [992630, [[9926301, 6601], [9926302, 6602], [9926303, 6603]]],
    [992631, [[9926311, 6606], [9926312, 6607], [9926313, 6608], [9926314, 6609]]],
    [992632, [[9926321, 6611], [9926322, 6612], [9926323, 6613], [9926324, 6614]]],
    [992633, [[9926331, 6616], [9926332, 6617], [9926333, 6618], [9926334, 6619], [9926335, 6620]]],
    [992634, [[9926341, 6621], [9926342, 6622], [9926343, 6623], [9926344, 6624], [9926345, 6625]]],
    [992640, [[9926401, 6626], [9926402, 6627], [9926403, 6628]]],
    [992641, [[9926411, 6631], [9926412, 6632], [9926413, 6633], [9926414, 6634]]],
    [992642, [[9926421, 6636], [9926422, 6637], [9926423, 6638], [9926424, 6639]]],
    [992643, [[9926431, 6641], [9926432, 6642], [9926433, 6643], [9926434, 6644], [9926435, 6645]]],
    [992644, [[9926441, 6646], [9926442, 6647], [9926443, 6648], [9926444, 6649], [9926445, 6650]]],
    [992650, [[9926501, 6651], [9926502, 6652], [9926503, 6653]]],
    [992651, [[9926511, 6656], [9926512, 6657], [9926513, 6658], [9926514, 6659]]],
    [992652, [[9926521, 6661], [9926522, 6662], [9926523, 6663], [9926524, 6664]]],
    [992653, [[9926531, 6666], [9926532, 6667], [9926533, 6668], [9926534, 6669], [9926535, 6670]]],
    [992654, [[9926541, 6671], [9926542, 6672], [9926543, 6673], [9926544, 6674], [9926545, 6675]]],
    [992660, [[9926601, 6676], [9926602, 6677], [9926603, 6678]]],
    [992661, [[9926611, 6681], [9926612, 6682], [9926613, 6683], [9926614, 6684]]],
    [992662, [[9926621, 6686], [9926622, 6687], [9926623, 6688], [9926624, 6689]]],
    [992663, [[9926631, 6691], [9926632, 6692], [9926633, 6693], [9926634, 6694], [9926635, 6695]]],
    [992664, [[9926641, 6696], [9926642, 6697], [9926643, 6698], [9926644, 6699], [9926645, 6700]]],
    [992670, [[9926701, 6701], [9926702, 6702], [9926703, 6703]]],
    [992671, [[9926711, 6706], [9926712, 6707], [9926713, 6708], [9926714, 6709]]],
    [992672, [[9926721, 6711], [9926722, 6712], [9926723, 6713], [9926724, 6714], [9926725, 6715]]],
    [992680, [[9926801, 6716], [9926802, 6717], [9926803, 6718]]],
    [992681, [[9926811, 6721], [9926812, 6722], [9926813, 6723], [9926814, 6724]]],
    [992682, [[9926821, 6726], [9926822, 6727], [9926823, 6728], [9926824, 6729], [9926825, 6730]]],
    [992690, [[9926901, 6731], [9926902, 6732], [9926903, 6733]]],
    [992691, [[9926911, 6736], [9926912, 6737], [9926913, 6738], [9926914, 6739]]],
    [992692, [[9926921, 6741], [9926922, 6742], [9926923, 6743], [9926924, 6744], [9926925, 6745]]],
    [992700, [[9927001, 6746], [9927002, 6747], [9927003, 6748]]],
    [992701, [[9927011, 6751], [9927012, 6752], [9927013, 6753], [9927014, 6754]]],
    [992702, [[9927021, 6756], [9927022, 6757], [9927023, 6758], [9927024, 6759]]],
    [992703, [[9927031, 6761], [9927032, 6762], [9927033, 6763], [9927034, 6764], [9927035, 6765]]],
    [992704, [[9927041, 6766], [9927042, 6767], [9927043, 6768], [9927044, 6769], [9927045, 6770]]],
    [992710, [[9927101, 6771], [9927102, 6772], [9927103, 6773]]],
    [992711, [[9927111, 6776], [9927112, 6777], [9927113, 6778], [9927114, 6779]]],
    [992712, [[9927121, 6781], [9927122, 6782], [9927123, 6783], [9927124, 6784]]],
    [992713, [[9927131, 6786], [9927132, 6787], [9927133, 6788], [9927134, 6789], [9927135, 6790]]],
    [992714, [[9927141, 6791], [9927142, 6792], [9927143, 6793], [9927144, 6794], [9927145, 6795]]],
    [992720, [[9927201, 6796], [9927202, 6797], [9927203, 6798]]],
    [992721, [[9927211, 6801], [9927212, 6802], [9927213, 6803], [9927214, 6804]]],
    [992722, [[9927221, 6806], [9927222, 6807], [9927223, 6808], [9927224, 6809]]],
    [992723, [[9927231, 6811], [9927232, 6812], [9927233, 6813], [9927234, 6814], [9927235, 6815]]],
    [992724, [[9927241, 6816], [9927242, 6817], [9927243, 6818], [9927244, 6819], [9927245, 6820]]],
    [992730, [[9927301, 6821], [9927302, 6822], [9927303, 6823]]],
    [992731, [[9927311, 6826], [9927312, 6827], [9927313, 6828], [9927314, 6829]]],
    [992732, [[9927321, 6831], [9927322, 6832], [9927323, 6833], [9927324, 6834]]],
    [992733, [[9927331, 6836], [9927332, 6837], [9927333, 6838], [9927334, 6839], [9927335, 6840]]],
    [992734, [[9927341, 6841], [9927342, 6842], [9927343, 6843], [9927344, 6844], [9927345, 6845]]],
    [992740, [[9927401, 6846], [9927402, 6847], [9927403, 6848]]],
    [992741, [[9927411, 6851], [9927412, 6852], [9927413, 6853], [9927414, 6854]]],
    [992742, [[9927421, 6856], [9927422, 6857], [9927423, 6858], [9927424, 6859]]],
    [992743, [[9927431, 6861], [9927432, 6862], [9927433, 6863], [9927434, 6864], [9927435, 6865]]],
    [992744, [[9927441, 6866], [9927442, 6867], [9927443, 6868], [9927444, 6869], [9927445, 6870]]],
    [992750, [[9927501, 6871], [9927502, 6872], [9927503, 6873]]],
    [992751, [[9927511, 6876], [9927512, 6877], [9927513, 6878], [9927514, 6879]]],
    [992752, [[9927521, 6881], [9927522, 6882], [9927523, 6883], [9927524, 6884]]],
    [992753, [[9927531, 6886], [9927532, 6887], [9927533, 6888], [9927534, 6889], [9927535, 6890]]],
    [992754, [[9927541, 6891], [9927542, 6892], [9927543, 6893], [9927544, 6894], [9927545, 6895]]],
    [992760, [[9927601, 6896], [9927602, 6897], [9927603, 6898]]],
    [992761, [[9927611, 6901], [9927612, 6902], [9927613, 6903], [9927614, 6904]]],
    [992762, [[9927621, 6906], [9927622, 6907], [9927623, 6908], [9927624, 6909], [9927625, 6910]]],
    [992770, [[9927701, 6911], [9927702, 6912], [9927703, 6913]]],
    [992771, [[9927711, 6916], [9927712, 6917], [9927713, 6918], [9927714, 6919]]],
    [992772, [[9927721, 6921], [9927722, 6922], [9927723, 6923], [9927724, 6924], [9927725, 6925]]],
    [992780, [[9927801, 6926], [9927802, 6927], [9927803, 6928]]],
    [992781, [[9927811, 6931], [9927812, 6932], [9927813, 6933], [9927814, 6934]]],
    [992782, [[9927821, 6936], [9927822, 6937], [9927823, 6938], [9927824, 6939], [9927825, 6940]]],
    [992790, [[9927901, 6941], [9927902, 6942], [9927903, 6943]]],
    [992791, [[9927911, 6946], [9927912, 6947], [9927913, 6948], [9927914, 6949]]],
    [992792, [[9927921, 6951], [9927922, 6952], [9927923, 6953], [9927924, 6954]]],
    [992793, [[9927931, 6956], [9927932, 6957], [9927933, 6958], [9927934, 6959], [9927935, 6960]]],
    [992794, [[9927941, 6961], [9927942, 6962], [9927943, 6963], [9927944, 6964], [9927945, 6965]]],
    [992800, [[9928001, 6966], [9928002, 6967], [9928003, 6968]]],
    [992801, [[9928011, 6971], [9928012, 6972], [9928013, 6973], [9928014, 6974]]],
    [992802, [[9928021, 6976], [9928022, 6977], [9928023, 6978], [9928024, 6979]]],
    [992803, [[9928031, 6981], [9928032, 6982], [9928033, 6983], [9928034, 6984], [9928035, 6985]]],
    [992804, [[9928041, 6986], [9928042, 6987], [9928043, 6988], [9928044, 6989], [9928045, 6990]]],
    [992810, [[9928101, 6991], [9928102, 6992], [9928103, 6993]]],
    [992811, [[9928111, 6996], [9928112, 6997], [9928113, 6998], [9928114, 6999]]],
    [992812, [[9928121, 7001], [9928122, 7002], [9928123, 7003], [9928124, 7004]]],
    [992813, [[9928131, 7006], [9928132, 7007], [9928133, 7008], [9928134, 7009], [9928135, 7010]]],
    [992814, [[9928141, 7011], [9928142, 7012], [9928143, 7013], [9928144, 7014], [9928145, 7015]]],
    [992820, [[9928201, 7016], [9928202, 7017], [9928203, 7018]]],
    [992821, [[9928211, 7021], [9928212, 7022], [9928213, 7023], [9928214, 7024]]],
    [992822, [[9928221, 7026], [9928222, 7027], [9928223, 7028], [9928224, 7029]]],
    [992823, [[9928231, 7031], [9928232, 7032], [9928233, 7033], [9928234, 7034], [9928235, 7035]]],
    [992824, [[9928241, 7036], [9928242, 7037], [9928243, 7038], [9928244, 7039], [9928245, 7040]]],
    [992830, [[9928301, 7041], [9928302, 7042], [9928303, 7043]]],
    [992831, [[9928311, 7046], [9928312, 7047], [9928313, 7048], [9928314, 7049]]],
    [992832, [[9928321, 7051], [9928322, 7052], [9928323, 7053], [9928324, 7054]]],
    [992833, [[9928331, 7056], [9928332, 7057], [9928333, 7058], [9928334, 7059], [9928335, 7060]]],
    [992834, [[9928341, 7061], [9928342, 7062], [9928343, 7063], [9928344, 7064], [9928345, 7065]]],
    [992840, [[9928401, 7066], [9928402, 7067], [9928403, 7068]]],
    [992841, [[9928411, 7071], [9928412, 7072], [9928413, 7073], [9928414, 7074]]],
    [992842, [[9928421, 7076], [9928422, 7077], [9928423, 7078], [9928424, 7079], [9928425, 7080]]],
    [992850, [[9928501, 7081], [9928502, 7082], [9928503, 7083]]],
    [992851, [[9928511, 7086], [9928512, 7087], [9928513, 7088], [9928514, 7089]]],
    [992852, [[9928521, 7091], [9928522, 7092], [9928523, 7093], [9928524, 7094], [9928525, 7095]]],
    [992860, [[9928601, 7096], [9928602, 7097], [9928603, 7098]]],
    [992861, [[9928611, 7101], [9928612, 7102], [9928613, 7103], [9928614, 7104]]],
    [992862, [[9928621, 7106], [9928622, 7107], [9928623, 7108], [9928624, 7109], [9928625, 7110]]],
    [992870, [[9928701, 7111], [9928702, 7112], [9928703, 7113]]],
    [992871, [[9928711, 7116], [9928712, 7117], [9928713, 7118], [9928714, 7119]]],
    [992872, [[9928721, 7121], [9928722, 7122], [9928723, 7123], [9928724, 7124]]],
    [992873, [[9928731, 7126], [9928732, 7127], [9928733, 7128], [9928734, 7129], [9928735, 7130]]],
    [992874, [[9928741, 7131], [9928742, 7132], [9928743, 7133], [9928744, 7134], [9928745, 7135]]],
  ]),
};

const MATTHEW_PACKET = {
  path: 'evidence/source/configdata/hero-job-level-raw-stats-normal-matthew.v1.json',
  heroesHash: '1b36c0355d15685e9b4b4a25e4307a06797f478df30c864216c37f910960af8d',
  connectionsHash: '889007424aacb8629259b271126aae533c0c80e682d5763aad18355e9902d1bf',
  jobsHash: '7bad0c1e813acfe15a34225fce4a7ed80e59df64ddad00561e4c47a397e7055e',
  levelsHash: '58d8a69b10f74c1f2a2a4c796287fd173bce95fc33b597cc8c92b99b4559fff1',
  locatorsHash: 'b16994badc52be080b2b06b1bbb82268ed9ca0134f8e4062d3b6ff8173e268de',
  levelSlots: new Map([
    [10, [[101, 126], [102, 127]]],
    [11, [[111, 131], [112, 132], [113, 133]]],
    [12, [[121, 136], [122, 137], [123, 138], [124, 139]]],
    [13, [[131, 141], [132, 142], [133, 143], [134, 144]]],
    [14, [[141, 146], [142, 147], [143, 148], [144, 149]]],
    [15, [[151, 151], [152, 152], [153, 153], [154, 154]]],
    [16, [[161, 156], [162, 157], [163, 158], [164, 159]]],
    [17, [[171, 161], [172, 162], [173, 163], [174, 164], [175, 165]]],
    [18, [[181, 166], [182, 167], [183, 168], [184, 169], [185, 170]]],
    [19, [[191, 171], [192, 172], [193, 173], [194, 174], [195, 175]]],
    [20, [[201, 176], [202, 177], [203, 178], [204, 179], [205, 180]]],
    [21, [[211, 181], [212, 182], [213, 183], [214, 184], [215, 185]]],
  ]),
};

const LANCE_ADVANCEMENT = 'evidence/source/jobs/hero16-job-advancement-direct.v1.json';
const LANCE_TALENT = 'evidence/source/configdata/hero-16-talent.v1.json';
const LANCE_PACKET = {
  path: 'evidence/source/configdata/hero-job-level-raw-stats-normal-lance.v1.json',
  heroesHash: '3419c7e8a3f47d3673f16ed54d5bc69fe027b5059dbf897c8549777d2b57a1b1',
  connectionsHash: 'ccb69b5cf48fb72b87794d08c68e2c087e2625bd2f189b3a5d0fafdb720677ea',
  jobsHash: '96fa4c93febf047ef44c4f47e9ab2f3728e8c52e31fac98a4f272da02b2dabee',
  levelsHash: '5beb110f86931f110d4610a151bf95fe81bbf94bfb3e1213762ef928310b4867',
  locatorsHash: '7614758ad4c8624aab598f58c2893f6cce5d963fceaff9a1caa58a208def5cad',
  levelSlots: new Map([
    [160, [[1601, 598], [1602, 599], [1603, 600]]],
    [161, [[1611, 603], [1612, 604], [1613, 605], [1614, 606]]],
    [162, [[1621, 608], [1622, 609], [1623, 610], [1624, 611]]],
    [163, [[1631, 613], [1632, 614], [1633, 615], [1634, 616]]],
    [164, [[1641, 618], [1642, 619], [1643, 620], [1644, 621], [1645, 622]]],
    [165, [[1651, 623], [1652, 624], [1653, 625], [1654, 626], [1655, 627]]],
  ]),
  relationPointers: new Map([
    [160, [LANCE_ADVANCEMENT, 0]], [161, [LANCE_TALENT, 1]], [162, [LANCE_ADVANCEMENT, 1]],
    [163, [LANCE_TALENT, 3]], [164, [LANCE_TALENT, 4]], [165, [LANCE_TALENT, 5]],
  ]),
};

const LANCE_RELATION_HASHES = new Map([
  [LANCE_ADVANCEMENT, '8c27fb148062c44e0ed1eaceac070cb8ad6e6d49c4f6f9bb1a81c5af09194cca'],
  [LANCE_TALENT, '97e03748acffe3ffcdd52b44c488f421bb7e15ac49b2affb15029ebbdb393cb9'],
]);

async function loadLanceRelationEvidence(root, sharedPackets) {
  const documents = new Map();
  for (const path of LANCE_RELATION_HASHES.keys()) {
    const shared = sharedPackets?.get(path);
    const bytes = shared?.raw ?? await readFile(resolve(root, path));
    const doc = shared?.doc ?? JSON.parse(bytes);
    check(doc.repository === PIN.repository && doc.commit === PIN.commit, 'Lance relation source mismatch for ' + path);
    check(doc.hero?.ID === 16 && doc.hero.recordIndex === 15 && doc.hero.JobConnection_ID === 160
      && Array.isArray(doc.connections), 'Lance relation Hero mismatch for ' + path);
    const fileKeys = ['Hero', 'JobConnection', 'Job'];
    for (const [index, key] of fileKeys.entries()) {
      const pin = INTERNAL_SOURCE_PINS[index];
      if (path === LANCE_ADVANCEMENT) {
        check(doc.sourceFiles?.[pin.path] === pin.blob, 'Lance advancement source pin mismatch for ' + key);
      } else {
        const file = doc.files?.[key];
        check(file?.path === pin.path && file.gitBlobSha1 === pin.blob, 'Lance talent source pin mismatch for ' + key);
      }
    }
    if (path === LANCE_ADVANCEMENT) {
      check(doc.hero['UseableJobConnections_ID/1'] === 162, 'Lance advancement usable slot mismatch');
    } else {
      check(same(doc.hero.UseableJobConnections_ID, [161, 162, 163, 164, 165]), 'Lance talent usable slots mismatch');
    }
    documents.set(path, { bytes, connections: doc.connections });
  }
  return documents;
}

function validateLanceRelation(provenance, connection, documents) {
  const [expectedPath, expectedIndex] = LANCE_PACKET.relationPointers.get(connection.ID);
  const [path, pointer] = provenance.split('#');
  check(path === expectedPath, 'Lance relation evidence path mismatch for ' + connection.ID);
  const match = /^\/connections\/(0|[1-9][0-9]*)\/Job_ID$/.exec(pointer);
  check(match && provenance === path + '#' + match[0], 'Lance relation pointer format mismatch for ' + connection.ID);
  const index = Number(match[1]);
  const row = documents.get(path).connections[index];
  check(row?.ID === connection.ID && row.recordIndex === connection.recordIndex && row.Job_ID === connection.Job_ID,
    'Lance relation parent row mismatch for ' + connection.ID);
  check(index === expectedIndex, 'Lance relation pointer index mismatch for ' + connection.ID);
}

const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET, NEXT_FIFTY_C_PACKET, LAST_THIRTY_SEVEN_PACKET, MATTHEW_PACKET, LANCE_PACKET];
const digest = rows => sha256(JSON.stringify(rows));

function validateInternalPacket(packet, evidence, registry, relations, usedLevelIds, lanceDocuments) {
  exactKeys(evidence, ['schemaVersion', 'source', 'heroInfo', 'connections', 'jobs', 'levels'], 'Internal evidence');
  const { source, heroInfo, connections, jobs, levels } = evidence;
  exactKeys(source, ['repository', 'commit', 'files'], 'Internal source');
  check(evidence.schemaVersion === 1 && source.repository === PIN.repository && source.commit === PIN.commit
    && source.files.length === INTERNAL_SOURCE_PINS.length, 'Internal evidence source mismatch');
  for (const [index, pin] of INTERNAL_SOURCE_PINS.entries()) {
    const file = source.files[index];
    exactKeys(file, ['path', 'bytes', 'blob', 'sha256', 'records'], 'Internal source file');
    check(file.path === pin.path && file.bytes === pin.bytes && file.blob === pin.blob
      && file.sha256 === pin.sha256 && file.records === pin.count, 'Internal source pin mismatch for ' + pin.path);
  }

  check(digest(heroInfo) === packet.heroesHash, 'Internal HeroInfo selection mismatch');
  const admittedConnections = [];
  const locators = [];
  for (const hero of heroInfo) {
    check(registry.records[hero.registryIndex]?.heroId === hero.heroId, 'Internal Hero registry mismatch');
    for (const id of [hero.JobConnection_ID, ...hero.UseableJobConnections_ID]) {
      const connectionIndex = admittedConnections.length;
      const connection = connections[connectionIndex];
      check(connection?.ID === id && connection.IsJobOpen === true, 'Internal Normal connection mismatch for ' + id);
      const matches = relations.records.filter(row => row.heroId === hero.heroId && row.jobId === connection.Job_ID);
      check(matches.length === 1, 'Internal Hero/Job relation mismatch for ' + id);
      if (packet === LANCE_PACKET && hero.heroId === 16) {
        validateLanceRelation(matches[0].provenance, connection, lanceDocuments);
      } else {
        check(matches[0].provenance.split('#')[1] === 'heroId=' + hero.heroId + '&connectionId=' + id,
          'Internal Hero/Job relation mismatch for ' + id);
      }
      locators.push(matches[0].provenance);
      admittedConnections.push({ heroId: hero.heroId, connection, connectionIndex });
    }
  }
  if (packet === LANCE_PACKET) {
    for (const [path, expectedHash] of LANCE_RELATION_HASHES) {
      check(sha256(lanceDocuments.get(path).bytes) === expectedHash, 'Lance relation evidence bytes mismatch for ' + path);
    }
  }
  check(digest(locators) === packet.locatorsHash, 'Internal relation provenance mismatch');
  for (const { connection } of admittedConnections) {
    const slots = packet.levelSlots.get(connection.ID);
    check(same(connection.JobLevels_ID, slots.map(([id]) => id)), 'Internal JobLevels_ID slot mismatch for connection ' + connection.ID);
  }
  check(digest(connections) === packet.connectionsHash, 'Internal JobConnection excerpts mismatch');
  check(digest(jobs) === packet.jobsHash, 'Internal JobInfo excerpts mismatch');

  const physicalRows = new Map([...packet.levelSlots.values()].flat());
  for (const level of levels) {
    check(physicalRows.has(level.ID) && level.recordIndex === physicalRows.get(level.ID), 'Internal physical JobLevel row mismatch for ' + level.ID);
    exactKeys(level, ['recordIndex', ...EVIDENCE_FIELDS], 'Internal JobLevel ' + level.ID);
    check(EVIDENCE_FIELDS.every(field => Number.isSafeInteger(level[field])), 'Internal JobLevel integer mismatch for ' + level.ID);
  }
  check(digest(levels) === packet.levelsHash, 'Internal JobLevel excerpts mismatch');
  const jobIndexes = new Map(jobs.map((row, index) => [row.ID, index]));
  const levelIndexes = new Map(levels.map((row, index) => [row.ID, index]));
  const expected = [];
  for (const { heroId, connection, connectionIndex } of admittedConnections) {
    const jobIndex = jobIndexes.get(connection.Job_ID);
    for (const jobLevelId of connection.JobLevels_ID) {
      check(!usedLevelIds.has(jobLevelId), 'Duplicate JobLevel ID across admitted rows: ' + jobLevelId);
      usedLevelIds.add(jobLevelId);
      const levelIndex = levelIndexes.get(jobLevelId);
      const level = levels[levelIndex];
      expected.push({
        heroId, jobConnectionId: connection.ID, jobId: connection.Job_ID, jobRank: jobs[jobIndex].Rank,
        jobLevelId, jobLevelUpHeroLevel: level.JobLevelUpHeroLevel, rankCode: level.rank_code,
        rawStats: Object.fromEntries(STAT_FIELDS.map(field => [field, level[field]])),
        provenance: {
          jobLevel: packet.path + '#/levels/' + levelIndex,
          jobConnection: packet.path + '#/connections/' + connectionIndex,
          job: packet.path + '#/jobs/' + jobIndex,
        },
      });
    }
  }
  return expected;
}

export async function loadAndValidateInternalJobLevelRawStats(root = process.cwd()) {
  return validateInternalStatsFromCheckout(root, new Map());
}

async function validateInternalStatsFromCheckout(root, sharedPackets) {
  const json = async path => sharedPackets.has(path) ? sharedPackets.get(path).doc : JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [canonical, primary, registry, relations] = await Promise.all([
    INTERNAL_CANONICAL, CANONICAL_PATH, 'canonical/hero-identities.v1.json', 'canonical/hero-job-relations.v1.json',
  ].map(json));
  exactKeys(canonical, ['schemaVersion', 'scope', 'records'], 'Internal canonical');
  check(canonical.schemaVersion === 1 && canonical.scope === INTERNAL_SCOPE, 'Internal canonical scope mismatch');
  check(digest(primary.records) === 'dbf82fbea4f336f6810967d996791ce67b5a4d5cc3cedab1b70392a6a2751a53', 'Primary 75 JobLevel rows changed');
  const usedLevelIds = new Set(primary.records.map(row => row.jobLevelId));
  const expected = [];
  let connectionCount = 0;
  for (const packet of INTERNAL_PACKETS) {
    const evidence = await json(packet.path);
    const lanceDocuments = packet === LANCE_PACKET ? await loadLanceRelationEvidence(root, sharedPackets) : undefined;
    const rows = validateInternalPacket(packet, evidence, registry, relations, usedLevelIds, lanceDocuments);
    expected.push(...rows);
    connectionCount += evidence.connections.length;
  }
  check(same(canonical.records, expected), 'Ordered internal canonical differs from exact JobLevel source rows');
  return { connectionCount, jobLevelCount: expected.length };
}

const MATERIAL_OWNER_PATH = 'canonical/hero-job-level-materials-raw-internal.v1.json';
const MATERIAL_EVIDENCE_PATH = 'evidence/source/configdata/hero-15-normal-job-level-materials-raw.v1.json';
const MATERIAL_RELATION_PATH = 'evidence/source/jobs/hero-job-connection-hero-15-inherited.v1.json';
const MATERIAL_SCOPE = 'Ordered raw Materials for the Normal JobLevels of Heroes 15, 6, 8, 3, 4, 5, 7, and 9, the approved General Normal cohorts 17-84, 85-139, 140-99201, 99202-99251, and 99252-99287, and the approved Presentation Normal batches for Heroes 1, 10, and 25, for Hero 11, for Heroes 12 and 55, for Heroes 13, 14, and 26, for Heroes 27 and 67, for Heroes 29, 33, 37, 40, 56, and 89, for Hero 60, the approved archived-subset Presentation Normal batch for Heroes 28, 32, 52, and 53, and the approved split-authority Normal batch for Hero 16.';
const MATERIAL_SOURCE = {
  repository: PIN.repository, commit: PIN.commit, tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
  files: {
    connection: HERO_15_SOURCE_PINS.connection,
    level: HERO_15_SOURCE_PINS.level,
    material: { path: 'data/configdata/ConfigDataJobMaterialInfo.json', blob: '3f9efcb9672210280a56b95d4474750b89971da1',
      sha256: '3e2d687ed2b870960a1016e80e6fa7112dd883f9e001a4b76fc6ac26bbf1d485', bytes: 45509, count: 53 },
  },
};
const MATERIAL_CONNECTION_ROWS = [[150, 98], [151, 99], [152, 100], [153, 101], [154, 102], [155, 103]];
// Each row fixes the JobLevel ID, its physical JobLevelInfo index, and the ordered type-5 [Id, Count] pairs.
const MATERIAL_LEVELS = [
  [1501, 568, [[4, 3]]],
  [1502, 569, [[4, 5]]],
  [1503, 570, [[40, 999]]],
  [1511, 573, [[10, 6], [5, 3], [4, 3]]],
  [1512, 574, [[44, 8], [45, 8], [10, 6], [9, 6]]],
  [1513, 575, [[52, 10], [51, 10], [44, 8], [45, 8]]],
  [1514, 576, [[40, 999]]],
  [1521, 578, [[10, 6], [5, 3], [4, 3]]],
  [1522, 579, [[44, 8], [45, 8], [10, 6], [9, 6]]],
  [1523, 580, [[52, 10], [51, 10], [44, 8], [45, 8]]],
  [1524, 581, [[40, 999]]],
  [1531, 583, [[9, 6], [5, 3], [4, 3]]],
  [1532, 584, [[45, 8], [46, 8], [9, 6], [10, 6]]],
  [1533, 585, [[51, 10], [52, 10], [45, 8], [46, 8]]],
  [1534, 586, [[40, 999]]],
  [1541, 588, [[15, 12], [16, 12], [52, 10], [51, 10]]],
  [1542, 589, [[24, 15], [23, 15], [15, 12], [16, 12]]],
  [1543, 590, [[29, 18], [30, 18], [24, 15], [23, 15]]],
  [1544, 591, [[37, 22], [35, 22], [29, 20], [30, 20]]],
  [1545, 592, [[40, 999]]],
  [1551, 593, [[16, 12], [15, 12], [51, 10], [52, 10]]],
  [1552, 594, [[23, 15], [21, 15], [16, 12], [15, 12]]],
  [1553, 595, [[30, 18], [29, 18], [23, 15], [21, 15]]],
  [1554, 596, [[35, 22], [39, 22], [30, 20], [28, 20]]],
  [1555, 597, [[40, 999]]],
];
const MATERIAL_ENDPOINTS = [
  [4, 3], [5, 4], [9, 8], [10, 9], [15, 14], [16, 15], [21, 20],
  [23, 22], [24, 23], [28, 27], [29, 28], [30, 29], [35, 34], [37, 36],
  [39, 38], [40, 39], [44, 43], [45, 44], [46, 45], [51, 50], [52, 51],
];

const MATERIAL_68_EVIDENCE_PATH = 'evidence/source/configdata/hero-6-8-normal-job-level-materials-raw.v1.json';
const MATERIAL_68_PROVIDER_PATH = 'evidence/source/jobs/hero-job-connection-slice.v1.json';
// Connection ID, Legacy index, provider index, excerpt index, and ordered source level IDs.
const MATERIAL_68_CONNECTION_ROWS = [
  [60, 35, 6, 6, [601, 602, 603]],
  [61, 36, 7, 7, [611, 612, 613, 614]],
  [62, 37, 8, 8, [621, 622, 623, 624]],
  [63, 38, 9, 9, [631, 632, 633, 634]],
  [64, 39, 10, 10, [641, 642, 643, 644, 645]],
  [65, 40, 11, 11, [651, 652, 653, 654, 655]],
  [80, 49, 12, 12, [801, 802, 803]],
  [81, 50, 13, 13, [811, 812, 813, 814]],
  [82, 51, 14, 14, [821, 822, 823, 824]],
  [83, 52, 15, 15, [831, 832, 833, 834]],
  [84, 53, 16, 16, [841, 842, 843, 844, 845]],
  [85, 54, 17, 17, [851, 852, 853, 854, 855]],
];
const MATERIAL_68_LEVELS = [
  [601, 289, [[3, 3]]],
  [602, 290, [[3, 5]]],
  [603, 291, [[40, 999]]],
  [611, 294, [[8, 6], [3, 3], [1, 3]]],
  [612, 295, [[43, 8], [42, 8], [8, 6], [6, 6]]],
  [613, 296, [[53, 10], [48, 10], [43, 8], [42, 8]]],
  [614, 297, [[40, 999]]],
  [621, 299, [[8, 6], [3, 3], [1, 3]]],
  [622, 300, [[43, 8], [42, 8], [8, 6], [6, 6]]],
  [623, 301, [[53, 10], [48, 10], [43, 8], [42, 8]]],
  [624, 302, [[40, 999]]],
  [631, 304, [[6, 6], [1, 3], [2, 3]]],
  [632, 305, [[41, 8], [46, 8], [6, 6], [7, 6]]],
  [633, 306, [[48, 10], [49, 10], [41, 8], [46, 8]]],
  [634, 307, [[40, 999]]],
  [641, 309, [[14, 12], [12, 12], [53, 10], [48, 10]]],
  [642, 310, [[22, 15], [17, 15], [14, 12], [12, 12]]],
  [643, 311, [[31, 18], [25, 18], [22, 15], [17, 15]]],
  [644, 312, [[38, 22], [36, 22], [31, 20], [25, 20]]],
  [645, 313, [[40, 999]]],
  [651, 314, [[14, 12], [12, 12], [53, 10], [48, 10]]],
  [652, 315, [[22, 15], [18, 15], [14, 12], [12, 12]]],
  [653, 316, [[31, 18], [25, 18], [22, 15], [18, 15]]],
  [654, 317, [[38, 22], [34, 22], [31, 20], [25, 20]]],
  [655, 318, [[40, 999]]],
  [801, 351, [[5, 3]]],
  [802, 352, [[5, 5]]],
  [803, 353, [[40, 999]]],
  [811, 356, [[10, 6], [5, 3], [4, 3]]],
  [812, 357, [[44, 8], [45, 8], [10, 6], [9, 6]]],
  [813, 358, [[52, 10], [51, 10], [44, 8], [45, 8]]],
  [814, 359, [[40, 999]]],
  [821, 361, [[9, 6], [5, 3], [4, 3]]],
  [822, 362, [[45, 8], [44, 8], [9, 6], [10, 6]]],
  [823, 363, [[51, 10], [52, 10], [45, 8], [44, 8]]],
  [824, 364, [[40, 999]]],
  [831, 366, [[9, 6], [5, 3], [4, 3]]],
  [832, 367, [[45, 8], [46, 8], [9, 6], [10, 6]]],
  [833, 368, [[51, 10], [52, 10], [45, 8], [46, 8]]],
  [834, 369, [[40, 999]]],
  [841, 371, [[15, 12], [16, 12], [52, 10], [51, 10]]],
  [842, 372, [[24, 15], [23, 15], [15, 12], [16, 12]]],
  [843, 373, [[29, 18], [30, 18], [24, 15], [23, 15]]],
  [844, 374, [[37, 22], [35, 22], [29, 20], [30, 20]]],
  [845, 375, [[40, 999]]],
  [851, 376, [[16, 12], [15, 12], [51, 10], [52, 10]]],
  [852, 377, [[23, 15], [20, 15], [16, 12], [15, 12]]],
  [853, 378, [[30, 18], [29, 18], [23, 15], [20, 15]]],
  [854, 379, [[35, 22], [39, 22], [30, 20], [28, 20]]],
  [855, 380, [[40, 999]]],
];
const MATERIAL_68_ENDPOINTS = [
  [1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5], [7, 6],
  [8, 7], [9, 8], [10, 9], [12, 11], [14, 13], [15, 14], [16, 15],
  [17, 16], [18, 17], [20, 19], [22, 21], [23, 22], [24, 23], [25, 24],
  [28, 27], [29, 28], [30, 29], [31, 30], [34, 33], [35, 34], [36, 35],
  [37, 36], [38, 37], [39, 38], [40, 39], [41, 40], [42, 41], [43, 42],
  [44, 43], [45, 44], [46, 45], [48, 47], [49, 48], [51, 50], [52, 51],
  [53, 52],
];

const MATERIAL_NEXT5_PATH = 'evidence/source/configdata/hero-3-4-5-7-9-normal-job-level-materials-raw.v1.json';
const PRESENTATION_PILOT_PROVIDER = 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json';
const PRESENTATION_HERO_11_PROVIDER = 'evidence/source/jobs/hero-job-connection-presentation-hero-11.v1.json';
const PRESENTATION_PILOT_PROVIDER_HASH = '658f77aaa49f938a0184ca30a4e02b09eec0d02cac0ad12ebfb5464ed29444d4';
const MATERIAL_NEXT5_HEROES = [
  { heroId: 3, registryIndex: 1, legacyIndex: 2, path: PRESENTATION_PILOT_PROVIDER,
    hash: PRESENTATION_PILOT_PROVIDER_HASH },
  { heroId: 4, registryIndex: 2, legacyIndex: 3, path: 'evidence/source/jobs/hero-job-connection-presentation-hero-4.v1.json',
    hash: '852b3bbeab2d9b5829b8e4072d31d97980b58d5f5ba465d1f6c85a9bf996f786' },
  { heroId: 5, registryIndex: 3, legacyIndex: 4, path: MATERIAL_68_PROVIDER_PATH,
    hash: '800dfa3e3869cc1f70f325141947d4eea19f4acac53a3ee6bf0e171537133075' },
  { heroId: 7, registryIndex: 5, legacyIndex: 6, path: 'evidence/source/jobs/hero-job-connection-presentation-hero-7.v1.json',
    hash: '7fb248fa2a1ed42805376a2db0537b8819a29ee9c1407683c5b26b646357f61b' },
  { heroId: 9, registryIndex: 7, legacyIndex: 8, path: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
    hash: 'dca648deaf3a17a90048388cda3a06a18df061578934608b152ad63849d25c41' },
];
// Connection ID, physical JobConnectionInfo index, Hero ID, Job ID, and provider record index.
const MATERIAL_NEXT5_CONNECTION_ROWS = [
  [30, 13, 3, 199, 12],
  [31, 14, 3, 101, 13],
  [32, 15, 3, 302, 14],
  [33, 16, 3, 102, 15],
  [34, 17, 3, 603, 16],
  [35, 18, 3, 104, 17],
  [36, 19, 3, 605, 18],
  [40, 21, 4, 899, 0],
  [41, 22, 4, 802, 1],
  [42, 23, 4, 803, 2],
  [43, 24, 4, 805, 3],
  [44, 25, 4, 806, 4],
  [45, 26, 4, 810, 5],
  [46, 27, 4, 808, 6],
  [50, 29, 5, 817, 0],
  [51, 30, 5, 806, 1],
  [52, 31, 5, 807, 2],
  [53, 32, 5, 803, 3],
  [54, 33, 5, 812, 4],
  [55, 34, 5, 813, 5],
  [70, 42, 7, 201, 0],
  [71, 43, 7, 202, 1],
  [72, 44, 7, 203, 2],
  [73, 45, 7, 102, 3],
  [74, 46, 7, 205, 4],
  [75, 47, 7, 208, 5],
  [90, 56, 9, 701, 0],
  [91, 57, 9, 902, 1],
  [92, 58, 9, 1002, 2],
  [93, 59, 9, 703, 3],
  [94, 60, 9, 903, 4],
  [95, 61, 9, 1003, 5],
];
const MATERIAL_NEXT5_LEVELS = [
  [301, 187, [[2, 1]]],
  [302, 188, [[40, 999]]],
  [311, 192, [[2, 3]]],
  [312, 193, [[2, 5]]],
  [313, 194, [[40, 999]]],
  [321, 197, [[8, 6], [3, 3], [1, 3]]],
  [322, 198, [[43, 8], [42, 8], [8, 6], [6, 6]]],
  [323, 199, [[53, 10], [48, 10], [43, 8], [42, 8]]],
  [324, 200, [[40, 999]]],
  [331, 202, [[7, 6], [2, 3], [1, 3]]],
  [332, 203, [[46, 8], [41, 8], [7, 6], [6, 6]]],
  [333, 204, [[49, 10], [53, 10], [46, 8], [41, 8]]],
  [334, 205, [[40, 999]]],
  [341, 207, [[8, 6], [3, 3], [5, 3]]],
  [342, 208, [[42, 8], [41, 8], [8, 6], [11, 6]]],
  [343, 209, [[50, 10], [53, 10], [42, 8], [41, 8]]],
  [344, 210, [[40, 999]]],
  [351, 212, [[47, 12], [14, 12], [49, 10], [53, 10]]],
  [352, 213, [[18, 15], [17, 15], [47, 12], [14, 12]]],
  [353, 214, [[25, 18], [31, 18], [18, 15], [17, 15]]],
  [354, 215, [[33, 22], [32, 22], [25, 20], [31, 20]]],
  [355, 216, [[40, 999]]],
  [361, 217, [[13, 12], [14, 12], [50, 10], [53, 10]]],
  [362, 218, [[19, 15], [22, 15], [13, 12], [14, 12]]],
  [363, 219, [[31, 18], [27, 18], [19, 15], [22, 15]]],
  [364, 220, [[38, 22], [36, 22], [31, 20], [27, 20]]],
  [365, 221, [[40, 999]]],
  [401, 223, [[4, 1]]],
  [402, 224, [[40, 999]]],
  [411, 228, [[4, 3]]],
  [412, 229, [[4, 5]]],
  [413, 230, [[40, 999]]],
  [421, 233, [[10, 6], [5, 3], [4, 3]]],
  [422, 234, [[44, 8], [45, 8], [10, 6], [9, 6]]],
  [423, 235, [[52, 10], [51, 10], [44, 8], [45, 8]]],
  [424, 236, [[40, 999]]],
  [431, 238, [[10, 6], [5, 3], [4, 3]]],
  [432, 239, [[44, 8], [45, 8], [10, 6], [9, 6]]],
  [433, 240, [[52, 10], [51, 10], [44, 8], [45, 8]]],
  [434, 241, [[40, 999]]],
  [441, 243, [[10, 6], [5, 3], [4, 3]]],
  [442, 244, [[44, 8], [45, 8], [10, 6], [9, 6]]],
  [443, 245, [[52, 10], [51, 10], [44, 8], [45, 8]]],
  [444, 246, [[40, 999]]],
  [451, 248, [[15, 12], [16, 12], [52, 10], [51, 10]]],
  [452, 249, [[24, 15], [23, 15], [15, 12], [16, 12]]],
  [453, 250, [[29, 18], [30, 18], [24, 15], [23, 15]]],
  [454, 251, [[37, 22], [35, 22], [29, 20], [30, 20]]],
  [455, 252, [[40, 999]]],
  [461, 253, [[15, 12], [16, 12], [52, 10], [51, 10]]],
  [462, 254, [[24, 15], [23, 15], [15, 12], [16, 12]]],
  [463, 255, [[29, 18], [30, 18], [24, 15], [23, 15]]],
  [464, 256, [[37, 22], [35, 22], [29, 20], [30, 20]]],
  [465, 257, [[40, 999]]],
  [501, 259, [[4, 3]]],
  [502, 260, [[4, 5]]],
  [503, 261, [[40, 999]]],
  [511, 264, [[10, 6], [5, 3], [4, 3]]],
  [512, 265, [[44, 8], [45, 8], [10, 6], [9, 6]]],
  [513, 266, [[52, 10], [51, 10], [44, 8], [45, 8]]],
  [514, 267, [[40, 999]]],
  [521, 269, [[6, 6], [1, 3], [4, 3]]],
  [522, 270, [[41, 8], [44, 8], [6, 6], [10, 6]]],
  [523, 271, [[48, 10], [52, 10], [41, 8], [44, 8]]],
  [524, 272, [[40, 999]]],
  [531, 274, [[10, 6], [5, 3], [4, 3]]],
  [532, 275, [[44, 8], [45, 8], [10, 6], [9, 6]]],
  [533, 276, [[52, 10], [51, 10], [44, 8], [45, 8]]],
  [534, 277, [[40, 999]]],
  [541, 279, [[12, 12], [15, 12], [52, 10], [48, 10]]],
  [542, 280, [[21, 15], [23, 15], [12, 12], [15, 12]]],
  [543, 281, [[29, 18], [25, 18], [21, 15], [23, 15]]],
  [544, 282, [[37, 22], [32, 22], [29, 20], [30, 20]]],
  [545, 283, [[40, 999]]],
  [551, 284, [[15, 12], [16, 12], [52, 10], [51, 10]]],
  [552, 285, [[24, 15], [23, 15], [15, 12], [16, 12]]],
  [553, 286, [[29, 18], [30, 18], [24, 15], [23, 15]]],
  [554, 287, [[37, 22], [40, 22], [29, 20], [30, 20]]],
  [555, 288, [[40, 999]]],
  [701, 320, [[1, 3]]],
  [702, 321, [[1, 5]]],
  [703, 322, [[40, 999]]],
  [711, 325, [[6, 6], [1, 3], [2, 3]]],
  [712, 326, [[41, 8], [46, 8], [6, 6], [7, 6]]],
  [713, 327, [[48, 10], [49, 10], [41, 8], [46, 8]]],
  [714, 328, [[40, 999]]],
  [721, 330, [[6, 6], [1, 3], [2, 3]]],
  [722, 331, [[41, 8], [46, 8], [6, 6], [11, 6]]],
  [723, 332, [[48, 10], [49, 10], [41, 8], [46, 8]]],
  [724, 333, [[40, 999]]],
  [731, 335, [[7, 6], [2, 3], [1, 3]]],
  [732, 336, [[46, 8], [41, 8], [7, 6], [6, 6]]],
  [733, 337, [[49, 10], [53, 10], [46, 8], [41, 8]]],
  [734, 338, [[40, 999]]],
  [741, 340, [[12, 12], [47, 12], [48, 10], [49, 10]]],
  [742, 341, [[17, 15], [18, 15], [12, 12], [47, 12]]],
  [743, 342, [[26, 18], [25, 18], [17, 15], [18, 15]]],
  [744, 343, [[33, 22], [32, 22], [25, 20], [31, 20]]],
  [745, 344, [[40, 999]]],
  [751, 345, [[12, 12], [47, 12], [48, 10], [49, 10]]],
  [752, 346, [[17, 15], [18, 15], [12, 12], [47, 12]]],
  [753, 347, [[26, 18], [25, 18], [17, 15], [18, 15]]],
  [754, 348, [[32, 22], [38, 22], [26, 20], [28, 20]]],
  [755, 349, [[40, 999]]],
  [901, 382, [[5, 3]]],
  [902, 383, [[5, 5]]],
  [903, 384, [[40, 999]]],
  [911, 387, [[9, 6], [5, 3], [1, 3]]],
  [912, 388, [[45, 8], [44, 8], [9, 6], [11, 6]]],
  [913, 389, [[51, 10], [52, 10], [45, 8], [44, 8]]],
  [914, 390, [[40, 999]]],
  [921, 392, [[9, 6], [5, 3], [1, 3]]],
  [922, 393, [[45, 8], [44, 8], [9, 6], [11, 6]]],
  [923, 394, [[51, 10], [52, 10], [45, 8], [44, 8]]],
  [924, 395, [[40, 999]]],
  [931, 397, [[9, 6], [5, 3], [4, 3]]],
  [932, 398, [[45, 8], [46, 8], [9, 6], [10, 6]]],
  [933, 399, [[51, 10], [52, 10], [45, 8], [46, 8]]],
  [934, 400, [[40, 999]]],
  [941, 402, [[16, 12], [15, 12], [51, 10], [52, 10]]],
  [942, 403, [[20, 15], [21, 15], [16, 12], [15, 12]]],
  [943, 404, [[30, 18], [28, 18], [20, 15], [21, 15]]],
  [944, 405, [[39, 22], [34, 22], [30, 20], [28, 20]]],
  [945, 406, [[40, 999]]],
  [951, 407, [[16, 12], [15, 12], [51, 10], [52, 10]]],
  [952, 408, [[20, 15], [21, 15], [16, 12], [15, 12]]],
  [953, 409, [[30, 18], [28, 18], [20, 15], [21, 15]]],
  [954, 410, [[39, 22], [34, 22], [30, 20], [28, 20]]],
  [955, 411, [[40, 999]]],
];
const MATERIAL_NEXT5_ENDPOINTS = [
  [1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5], [7, 6],
  [8, 7], [9, 8], [10, 9], [11, 10], [12, 11], [13, 12], [14, 13],
  [15, 14], [16, 15], [17, 16], [18, 17], [19, 18], [20, 19], [21, 20],
  [22, 21], [23, 22], [24, 23], [25, 24], [26, 25], [27, 26], [28, 27],
  [29, 28], [30, 29], [31, 30], [32, 31], [33, 32], [34, 33], [35, 34],
  [36, 35], [37, 36], [38, 37], [39, 38], [40, 39], [41, 40], [42, 41],
  [43, 42], [44, 43], [45, 44], [46, 45], [47, 46], [48, 47], [49, 48],
  [50, 49], [51, 50], [52, 51], [53, 52],
];

export function isHero15TerminalMaterialLevel(materials, jobLevelId, orderedLevelIds) {
  return orderedLevelIds.length > 0 && jobLevelId === orderedLevelIds.at(-1)
    && isDeepStrictEqual(materials, [{ GoodsType: 5, Id: 40, Count: 999 }]);
}

function checkMaterialRelations(relations, provider) {
  const canonical = relations.records.filter(row => row.heroId === 15);
  const selected = provider.selectedRelations;
  check(canonical.length === HERO_15_CONNECTIONS.length && Array.isArray(selected)
    && selected.length === HERO_15_CONNECTIONS.length, 'Hero 15 material relation population differs');
  for (const [index, { connectionId, jobId }] of HERO_15_CONNECTIONS.entries()) {
    const matches = canonical.filter(row => row.jobId === jobId);
    const link = selected[index];
    const provenance = `${MATERIAL_RELATION_PATH}#heroId=15&connectionId=${connectionId}`;
    check(matches.length === 1 && matches[0].provenance === provenance
      && selected.filter(row => row?.heroId === 15 && row.connectionId === connectionId).length === 1
      && link?.heroId === 15 && link.connectionId === connectionId && link.jobId === jobId
      && link.sourceField === (index === 0 ? 'JobConnection_ID' : 'UseableJobConnections_ID'),
    `Hero 15 material relation attribution differs for Connection ${connectionId}, Job ${jobId}`);
  }
}

function checkMaterialEvidence(evidence, connectionRows, endpointRows, label) {
  exactKeys(evidence, ['schemaVersion', 'source', 'connections', 'levels', 'endpoints'], `${label} materials evidence`);
  check(evidence.schemaVersion === 1 && isDeepStrictEqual(evidence.source, MATERIAL_SOURCE),
    `${label} material source table or pin differs`);
  check(isDeepStrictEqual(evidence.connections, connectionRows.map(([ID, recordIndex]) => ({ ID, recordIndex }))),
    `${label} material Connection ID or physical row differs`);
  check(isDeepStrictEqual(evidence.endpoints, endpointRows.map(([ID, recordIndex]) => ({ ID, recordIndex }))),
    `${label} JobMaterialInfo endpoint ID or physical row differs`);
}

function checkMaterialLevels({ ownerRows, statsRows, evidence, evidencePath, expectedLevels, connections, label }) {
  check(Array.isArray(evidence.levels) && ownerRows.length === expectedLevels.length
    && evidence.levels.length === expectedLevels.length && statsRows.length === expectedLevels.length,
  `${label} material level population differs`);
  const endpoints = new Set(evidence.endpoints.map(row => row.ID));
  let index = 0;
  let tupleCount = 0;
  let terminalCount = 0;
  for (const { heroId, connectionId, jobId, jobLevelIds } of connections) {
    for (const jobLevelId of jobLevelIds) {
      const [ID, recordIndex, pairs] = expectedLevels[index];
      const row = ownerRows[index];
      const level = evidence.levels[index];
      const stat = statsRows[index];
      const identity = { heroId, jobConnectionId: connectionId, jobId, jobLevelId };
      check(stat.heroId === heroId && stat.jobConnectionId === connectionId && stat.jobId === jobId && stat.jobLevelId === jobLevelId,
        `Hero ${heroId} material stat attribution differs for level ${jobLevelId}`);
      const materials = pairs.map(([Id, Count]) => ({ GoodsType: 5, Id, Count }));
      check(ID === jobLevelId && level?.ID === ID && level.recordIndex === recordIndex,
        `Hero ${heroId} material JobLevel physical row differs for level ${jobLevelId}`);
      exactKeys(level, ['ID', 'recordIndex', 'Materials'], `Hero ${heroId} material evidence level ${jobLevelId}`);
      check(isDeepStrictEqual(level.Materials, materials) && level.Materials.every(tuple => endpoints.has(tuple.Id)),
        `Hero ${heroId} ordered source materials differ for level ${jobLevelId}`);
      const provenance = `${evidencePath}#/levels/${index}`;
      check(row?.provenance === provenance, `Hero ${heroId} material evidence locator differs for level ${jobLevelId}`);
      check(isDeepStrictEqual(row, { ...identity, materials: level.Materials, provenance }),
        `Hero ${heroId} ordered owner materials or attribution differ for level ${jobLevelId}`);
      const terminal = isHero15TerminalMaterialLevel(row.materials, jobLevelId, jobLevelIds);
      check(terminal === (jobLevelId === jobLevelIds.at(-1)), `Hero ${heroId} material terminal profile differs for level ${jobLevelId}`);
      if (terminal) terminalCount++;
      tupleCount += row.materials.length;
      index++;
    }
  }
  return { connections: connections.length, levels: index, tuples: tupleCount, endpoints: endpoints.size, terminals: terminalCount };
}

function checkLeonLanaMaterialConnections(relations, provider, excerpt) {
  check(provider.version === 1 && Array.isArray(provider.records) && Array.isArray(excerpt), 'Hero 6/8 material provider shape differs');
  return CONNECTIONS.map(({ heroId, connectionId, jobId }, index) => {
    const [ID, , providerIndex, excerptIndex, jobLevelIds] = MATERIAL_68_CONNECTION_ROWS[index];
    const provenance = `${MATERIAL_68_PROVIDER_PATH}#heroId=${heroId}&connectionId=${connectionId}`;
    const matches = relations.records.filter(row => row.heroId === heroId && row.jobId === jobId);
    const link = provider.records[providerIndex];
    check(matches.length === 1 && matches[0].provenance === provenance && ID === connectionId
      && provider.records.filter(row => row.heroId === heroId && row.connectionId === connectionId).length === 1
      && link?.heroId === heroId && link.connectionId === connectionId && link.jobId === jobId
      && link.sourceField === ([60, 80].includes(connectionId) ? 'JobConnection_ID' : 'UseableJobConnections_ID'),
    `Hero ${heroId} material provider attribution differs for Connection ${connectionId}, Job ${jobId}`);
    const connection = excerpt[excerptIndex];
    check(excerpt.filter(row => row.ID === connectionId).length === 1 && connection?.ID === connectionId
      && connection.Job_ID === jobId && isDeepStrictEqual(connection.JobLevels_ID, jobLevelIds),
    `Hero ${heroId} material source level order differs for Connection ${connectionId}`);
    check(connection.IsJobOpen === true, `Hero ${heroId} material Connection source row is not open for Connection ${connectionId}`);
    return { heroId, connectionId, jobId, jobLevelIds };
  });
}

function checkNextMaterialConnections(registry, relations, providers, packet) {
  check(packet.heroInfo.length === MATERIAL_NEXT5_HEROES.length && packet.connections.length === MATERIAL_NEXT5_CONNECTION_ROWS.length
    && packet.levels.length === MATERIAL_NEXT5_LEVELS.length, 'Next five Heroes material stats packet population differs');
  const connections = [];
  for (const [index, { heroId, registryIndex, legacyIndex, path }] of MATERIAL_NEXT5_HEROES.entries()) {
    const hero = packet.heroInfo[index];
    const rows = MATERIAL_NEXT5_CONNECTION_ROWS.filter(row => row[2] === heroId);
    const connectionIds = rows.map(row => row[0]);
    check(registry.records[registryIndex]?.heroId === heroId && hero?.heroId === heroId && hero.ID === heroId
      && hero.registryIndex === registryIndex && hero.recordIndex === legacyIndex && hero.Useable === true
      && hero.JobConnection_ID === connectionIds[0] && isDeepStrictEqual(hero.UseableJobConnections_ID, connectionIds.slice(1)),
    `Hero ${heroId} material HeroInfo source or connection order differs`);
    const provider = providers.get(path).doc;
    check(provider.version === 1 && Array.isArray(provider.records), `Hero ${heroId} material provider shape differs`);
    for (const [connectionId, recordIndex, , jobId, providerIndex] of rows) {
      const sourceField = connectionId === hero.JobConnection_ID ? 'JobConnection_ID' : 'UseableJobConnections_ID';
      const link = provider.records[providerIndex];
      const canonical = relations.records.filter(row => row.heroId === heroId && row.jobId === jobId);
      const diagnostic = `Hero ${heroId} material provider attribution differs for Connection ${connectionId}, Job ${jobId}`;
      check(canonical.length === 1 && canonical[0].provenance === `${path}#heroId=${heroId}&connectionId=${connectionId}`
        && provider.records.filter(row => row.heroId === heroId && row.connectionId === connectionId).length === 1
        && link?.heroId === heroId && link.connectionId === connectionId && link.jobId === jobId && link.sourceField === sourceField, diagnostic);
      if (path !== MATERIAL_68_PROVIDER_PATH) {
        check(link.sourceHeroInfoLocator === `data/configdata/ConfigDataHeroInfo.json#[ID=${heroId}].${sourceField}`
          && link.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${connectionId}]`
          && link.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${jobId}]`, diagnostic);
      }

      const source = packet.connections[connections.length];
      const jobLevelIds = PILOT_PACKET.levelSlots.get(connectionId).map(([id]) => id);
      check(source?.ID === connectionId && source.recordIndex === recordIndex && source.Job_ID === jobId
        && isDeepStrictEqual(source.JobLevels_ID, jobLevelIds), `Hero ${heroId} material source level order differs for Connection ${connectionId}`);
      check(source.IsJobOpen === true, `Hero ${heroId} material Connection source row is not open for Connection ${connectionId}`);
      connections.push({ heroId, connectionId, jobId, jobLevelIds });
    }
  }
  for (const [index, [id, recordIndex]] of MATERIAL_NEXT5_LEVELS.entries()) {
    const level = packet.levels[index];
    check(level?.ID === id && level.recordIndex === recordIndex, `Material stats packet JobLevel physical row differs for level ${id}`);
  }
  return connections;
}

const PRESENTATION_MATERIAL_PILOT = {
  id: 'presentation-1-10-25',
  evidenceHash: '9c33290a42d6ab26ed3036e4c59980c3824300c294d1e4ef4179eee88ddb2d16',
  prefixHash: '4360c20fa63f67ce92c9b73042afa1dcf36e183f1cc2ed91c2f9ac5f8b8034b6',
  evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-1-10-25.v1.json',
  groups: [{ path: PRESENTATION_PILOT_PROVIDER, hash: PRESENTATION_PILOT_PROVIDER_HASH, heroes: [1, 10, 25] }],
  stats: [
    { path: MATTHEW_PACKET.path, hash: 'aa9c6edf514796502e712f3faf2b8bd1d622192105964dcbe2d133f5cafa0e9d' },
    { path: NEXT_TEN_PACKET.path, hash: '2d8639aee10fec062807aebaf0ad31bdc32188ff1548b3ef24fe21242ad5f9ef' },
    { path: NEXT_THIRTY_PACKET.path, hash: 'b2dab78c2df56ab39419d5d5e52a2ac8639e0ca39d5dffcd7592c88604d4c633' },
  ],
  counts: { heroes: 3, connections: 24, levels: 100, tuples: 296, endpoints: 48, terminals: 24 },
  digests: {
    heroes: 'd808ba812f9c96b6e76b28a45055fded0212bfb45c6d3015d1f1bba4a27a167d',
    connections: 'f66989f2afec6dde74c5af8250efa2c2ed28f6fa41e11e803515f7cd80d9afc7',
    levels: '1345a831cb10a6c141c24946177b081093b087356a9f33874ac4805d6719d75a',
    endpoints: '6e9eff15e711e415d05350f7da78804e14667c1a66392d0658c51d4850ad9295',
  },
};

const ARCHIVED_BATCH_ID = 'presentation-archived-28-32-52-53';
const ARCHIVED_PROVIDER = 'evidence/source/jobs/hero-job-connection-expansion.v1.json';
const ARCHIVED_HEROES = [28, 32, 52, 53];
const ARCHIVED_SUBSETS = {
  HeroInfo: { path: 'evidence/source/configdata/ConfigDataHeroInfo.records-hero-expansion.v1.json', count: 4,
    hash: '360cf54ab6d9d694f8005ff8944bb5eb8cc78e4b73605fdc149a3058e081b7e4' },
  Connection: { path: 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-expansion.v1.json', count: 23,
    hash: '78da82cfe44a0754d8087e6e23c5564739b0e3804e0e21c372aa79f4f0f7d41d' },
  JobInfo: { path: 'evidence/source/configdata/ConfigDataJobInfo.records-hero-expansion.v1.json', count: 18,
    hash: '787cff2c111c85c77cdfc76436f3da8f9ebadb5d728cc62c97d390632ab4dc65' },
};

const LANCE_MATERIAL_BATCH = {
  id: 'lance-16-split',
  evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-lance-16.v1.json',
  groups: [{ heroes: [16] }],
  jobs: new Map([[401, [252, 2]], [403, [254, 3]], [302, [191, 3]], [202, [46, 3]], [405, [256, 4]], [306, [195, 4]]]),
  stats: [{ path: LANCE_PACKET.path, hash: '0c65b5435753524d736564264ecc13304a782a987118cfd977482f19b5bf5728' }],
  counts: { heroes: 1, connections: 6, levels: 25, tuples: 73, endpoints: 29, terminals: 6 },
  digests: {
    heroes: '51d609cb77388c05e7330d4bd74da24b2ca3c7f2a6319c144bcac29042e8602b',
    connections: '0aa2d50f4542b028ef554a5c7dc7d9b55b896284884e7edab477c078346184ab',
    levels: 'c395e37cc912505c168071ef1fafe28fbc99e16df40c77271c7dd5440cb8db0d',
    endpoints: 'bf572fbb28d8056a0db1d6654a6b5fbaca6e6a3c54e538509d35e4275182bdf1',
  },
};

const GENERAL_MATERIAL_BATCHES = [
  {
    id: '17-84',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-general-17-84.v1.json',
    evidenceHash: '96044df67031226b9d0361800277198dbf370008265466827c55205f5c5d3a51',
    prefixHash: '15997c5aa57068e0973fbbacb4c96451ccec1cbc2497592656ada996847eaeda',
    groups: [
      { path: 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json',
        hash: '15593b12225a25ee104f7bad6ae6d5678c0da0bcb1e983dcdeab0da629a615f4', heroes: [17, 18, 19, 20, 21] },
      { path: 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json',
        hash: '779065653e8a2124eec0855240105984e4d9815d90bcde42e29aa23e1e87c2c9', heroes: [22, 23, 24, 30, 31, 34, 35, 36, 38, 39] },
      { path: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
        hash: '264fa349529437e4e4167cff9bb2b97a59da2887a435d8eb572ae89c9e0f4763',
        heroes: [41, 42, 43, 44, 45, 47, 48, 49, 51, 54, 57, 58, 59, 61, 62, 63, 64, 65, 66, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79] },
      { path: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
        hash: '1e9fbc6d91ab79ddf57039e4b016922ad00006f171dc9b1f76048529d616462f', heroes: [80, 81, 82, 83, 84] },
    ],
    stats: [
      { path: NEXT_TEN_PACKET.path, hash: '2d8639aee10fec062807aebaf0ad31bdc32188ff1548b3ef24fe21242ad5f9ef' },
      { path: NEXT_THIRTY_PACKET.path, hash: 'b2dab78c2df56ab39419d5d5e52a2ac8639e0ca39d5dffcd7592c88604d4c633' },
      { path: NEXT_THIRTY_B_PACKET.path, hash: '88cd1ef45a97b50043829780e625e7d6be8c71f5931b7edfe939257ea035ae02' },
    ],
    counts: { heroes: 50, connections: 272, levels: 1127, tuples: 3259, endpoints: 53, terminals: 272 },
    digests: {
      heroes: '8ebec44b39e46014b3928cb0f06cf790bb7b99416b4e7e23b663391b91c758d5',
      connections: '5dd03bbfd454ac10a84c80b5961430213f30b3990df64fc9ffc10d1c690f21af',
      levels: 'b5e925a43055c3056024f6f2823843019b601ed95e99c860b2fdbf19311566a8',
      endpoints: '0fe5e33c7d377a2740c01fdf2f16746a53c544b046880f0fce459350e74ae743',
    },
  },
  {
    id: '85-139',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-general-85-139.v1.json',
    evidenceHash: '6217162fd66f19d43bbf0620cb55b462e3fba5f81bd63f06fd031bf13de15d06',
    prefixHash: 'f95c6116059a020aeddb39b7e09122470e1bf0e5f18d9ad72e5f3bd880476bc7',
    groups: [
      { path: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
        hash: '1e9fbc6d91ab79ddf57039e4b016922ad00006f171dc9b1f76048529d616462f',
        heroes: [85, 86, 87, 88, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 108, 109, 110, 111, 112] },
      { path: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
        hash: 'b63ce9d720486786850cc00b4d3dea82562dec639e4ab05361ac3e4a868a4895',
        heroes: [113, 114, 115, 116, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139] },
    ],
    stats: [
      { path: NEXT_FIFTY_PACKET.path, hash: 'c25cba21c24ce9c205cac08d52b61a5d3a23722b08e5a46514c9e1c79d320470' },
      { path: NEXT_FIFTY_B_PACKET.path, hash: '96728b818ad0db1b4e8d39b46a8dff8fcc170edc62395b1c23839daeddbc82f2' },
    ],
    counts: { heroes: 50, connections: 272, levels: 1138, tuples: 3314, endpoints: 53, terminals: 272 },
    digests: {
      heroes: '70eb89492668994a9dab67391cc7c6d4235edde03b4803282a85c74d76063c6b',
      connections: 'bf3f987d1ee9095352636d8fb9a1e3ca4a8490f0737ed8175b20b526bd47b02f',
      levels: 'f3f7eb2d46a31f6a20ec8a4667ba2150f4f728f6b7165cb798c30939dae47199',
      endpoints: '0fe5e33c7d377a2740c01fdf2f16746a53c544b046880f0fce459350e74ae743',
    },
  },
  {
    id: '140-99201',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-general-140-99201.v1.json',
    evidenceHash: 'fb59de51684922dac6d83b5953c5f1a03eb755a9f536f927fa1866832b57e9d9',
    prefixHash: '693b800b565801a8f454b6cfd5c4ab71f3ee31ba7a680b0feab5bd5e5de7d2a9',
    groups: [
      { path: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
        hash: 'b63ce9d720486786850cc00b4d3dea82562dec639e4ab05361ac3e4a868a4895', heroes: [140, 141, 142, 143, 144] },
      { path: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
        hash: 'bdd1da93bec5188da88b56852f5f282d82bcfcc110beaca882f5f31ca2e51447', heroes: [145, 146, 147, 148, 99161, 99162, 99163, 99164, 99165, 99166, 99167, 99168, 99169, 99170, 99171, 99172, 99173, 99174, 99175, 99176, 99177, 99178, 99179, 99180, 99181, 99182, 99183, 99184, 99185, 99186] },
      { path: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
        hash: '4c8daae7524aa26ee7711c0870db80671f62ec46485779782a93d3bfbc847956', heroes: [99187, 99188, 99189, 99190, 99191, 99192, 99193, 99194, 99195, 99196, 99197, 99198, 99199, 99200, 99201] },
    ],
    stats: [
      { path: NEXT_FIFTY_B_PACKET.path, hash: '96728b818ad0db1b4e8d39b46a8dff8fcc170edc62395b1c23839daeddbc82f2' },
      { path: NEXT_FIFTY_C_PACKET.path, hash: 'b480b141e9a78fe7203adc9721d10af500c2ec0cd05a8c9932bc9c7f1df3b614' },
    ],
    counts: { heroes: 50, connections: 258, levels: 1082, tuples: 3146, endpoints: 53, terminals: 258 },
    digests: {
      heroes: 'd1afc683a0af5139393a739cafa409282703e89603b68c7ad97d885b159d9868',
      connections: 'bb546d23ca622a79ee93646f7aecf90055c0c5e48e41534152abd9e417495aa1',
      levels: '84b02d894ae524ad5d874129d926dd99f4a970023008e472ea2593f7a3c20f7d',
      endpoints: '0fe5e33c7d377a2740c01fdf2f16746a53c544b046880f0fce459350e74ae743',
    },
  },
  {
    id: '99202-99251',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-general-99202-99251.v1.json',
    evidenceHash: '5b0032d96d0bb1100de65fc22a3e6d04ec3abe7977c0dda5226670f01df2367b',
    prefixHash: 'd4a670db2050d5ca8d80895890cef9ec2df42af452dbd169d88bf73b887e97a5',
    groups: [
      { path: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
        hash: '4c8daae7524aa26ee7711c0870db80671f62ec46485779782a93d3bfbc847956', heroes: [99202, 99203, 99204, 99205, 99206, 99207, 99208, 99209, 99210, 99211, 99212, 99213, 99214, 99215, 99216] },
      { path: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
        hash: '981ce4837deb4682e2fc9950a88655dd7c36f199a8b5aa294402d703fe2d5589', heroes: [99217, 99218, 99219, 99220, 99221, 99222, 99223, 99224, 99225, 99226, 99227, 99228, 99229, 99230, 99231, 99232, 99233, 99234, 99235, 99236, 99237, 99238, 99239, 99240, 99241, 99242, 99243, 99244, 99245, 99246] },
      { path: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
        hash: '0212fba5bc3e4c01460735c423015b7d0f6153a00cab4e3e6dc40200fc37ef72', heroes: [99247, 99248, 99249, 99250, 99251] },
    ],
    stats: [
      { path: NEXT_FIFTY_C_PACKET.path, hash: 'b480b141e9a78fe7203adc9721d10af500c2ec0cd05a8c9932bc9c7f1df3b614' },
      { path: LAST_THIRTY_SEVEN_PACKET.path, hash: 'a4e5afd6c2b7dc5f39d02e1fd8eebdefe72d78dd31063058ae81b7669863966b' },
    ],
    counts: { heroes: 50, connections: 238, levels: 996, tuples: 2876, endpoints: 53, terminals: 238 },
    digests: {
      heroes: 'ee517967e00a8ea41bb6000c26ecf8a8757fbd08c7ceb80c66d73e6e4d6d510a',
      connections: '0b62e6fe09cf6007277e1b17d96d00beae7ffcf2dc41913e83ec7e70ae287168',
      levels: '01f9b1628d77581491c747c79ad24a167d244d9549832e6047bff2f7f29a5d0c',
      endpoints: '0fe5e33c7d377a2740c01fdf2f16746a53c544b046880f0fce459350e74ae743',
    },
  },
  {
    id: '99252-99287',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-general-99252-99287.v1.json',
    evidenceHash: '8d7c19ac03a8454aee1cc4b8ac59db53aa9d71e5142d36a5eb43bad13a998d90',
    prefixHash: 'af0a00f6b3c6d532cda46863e9a8a93af8c0f175dfbca687b3d6be2a670d0b4e',
    groups: [
      { path: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
        hash: '0212fba5bc3e4c01460735c423015b7d0f6153a00cab4e3e6dc40200fc37ef72', heroes: [99252, 99253, 99254, 99255, 99256, 99257, 99258, 99259, 99260, 99261, 99262, 99263, 99264, 99265, 99266, 99267, 99268, 99269, 99270, 99271, 99272, 99273, 99274, 99275, 99276] },
      { path: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
        hash: '7b54e4ccefc08f5c4d3b70b445fe8dd82815463f85354b956a93d353acd1e8be', heroes: [99277, 99278, 99279, 99280, 99281, 99282, 99283, 99284, 99285, 99286, 99287] },
    ],
    stats: [
      { path: LAST_THIRTY_SEVEN_PACKET.path, hash: 'a4e5afd6c2b7dc5f39d02e1fd8eebdefe72d78dd31063058ae81b7669863966b' },
    ],
    counts: { heroes: 36, connections: 156, levels: 648, tuples: 1848, endpoints: 49, terminals: 156 },
    digests: {
      heroes: 'e8676f678c5d44ebea0afb3c485bf435a99289a8764082a92a5c00e6c10615b9',
      connections: 'c282b3323c9a4ccc88ae51101797520d561bbf2d82c52fe390efaaead1888fb4',
      levels: 'ea345b34856c81c13142f32921ebac8004e53e2d85005efb15d050bcd3ba0e3e',
      endpoints: 'feb406eb7597ebcd4e2cf3923476db0eed152fd9203adb7a2b6c888e1e46991d',
    },
  },
  PRESENTATION_MATERIAL_PILOT,
  {
    id: 'presentation-11',
    evidenceHash: 'cd397bc1f591dabae8cdd448c7b978c995fde71d66db610bef9d78d4a83b2f7c',
    prefixHash: '21cb067f08b5f2eb4d9808566841c1d52fb847ef4fa5ee1b00912e2cf29d9f0a',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-11.v1.json',
    groups: [{ path: PRESENTATION_HERO_11_PROVIDER, hash: '59ad8ff9e7f2e4340d2e1a71a77cf7a2aa414b51d19b0bf233362ff98b6db16d', heroes: [11] }],
    stats: [{ path: NEXT_TEN_PACKET.path, hash: '2d8639aee10fec062807aebaf0ad31bdc32188ff1548b3ef24fe21242ad5f9ef' }],
    counts: { heroes: 1, connections: 6, levels: 25, tuples: 73, endpoints: 32, terminals: 6 },
    digests: {
      heroes: '1b6762ae38b7fb3cd775f18f78565813b2cc79cd6ae4a77375ba5f74289fc639',
      connections: '99edd6ad1db137d703a176924544e66d28fe680f0cae83fa55196d20333b7e21',
      levels: '4a586bef038c147735e515ec6fa1aaf5e6a0a49e685bf101372e99a9537f0b62',
      endpoints: '46881fbcc9a710063fabe84ea320f0840bd12c524b8fa0d9b94f086c649eaf99',
    },
  },
  {
    id: 'presentation-12-55',
    evidenceHash: '582f84f144408971a81590f832576338114d5c660a3eea3b8f66751817d83355',
    prefixHash: '24e387f2455e8aa7b565d620654e3399c62e16143242262a6432cab5880f1cc7',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-12-55.v1.json',
    groups: [{ path: 'evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json', hash: '6d7d3141e24ce39bbfbc42e05e30276f9be74f82d6e8844ab64b730a5907c5c3', heroes: [12, 55] }],
    stats: [
      { path: NEXT_TEN_PACKET.path, hash: '2d8639aee10fec062807aebaf0ad31bdc32188ff1548b3ef24fe21242ad5f9ef' },
      { path: NEXT_THIRTY_B_PACKET.path, hash: '88cd1ef45a97b50043829780e625e7d6be8c71f5931b7edfe939257ea035ae02' },
    ],
    counts: { heroes: 2, connections: 12, levels: 50, tuples: 146, endpoints: 29, terminals: 12 },
    digests: {
      heroes: 'c17117130d41456912e293275378494b589453f794e7b19e5940670210b2c1cf',
      connections: 'af1eaf472f8da05a0ea6ebd9a14c7c20216e7c2678ee1e5286af296425b76d22',
      levels: '4b07aca93c61f02840d0784c91e8d6563db8628b8f8e7c0d24e0a1f7e4171fc2',
      endpoints: '1ad02331ea5469a9885fd00936d1238067032e6080ebad020ccdba4761550208',
    },
  },
  {
    id: 'presentation-13',
    evidenceHash: '87ac8fc0d9170e297fefdb80de912102cbf42b9e8bd829fc6b6bf4e8877896ed',
    prefixHash: '15976991fac89612b12669509b0d03411ca44ef7cde5529cd815d053583f2f9c',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-13.v1.json',
    groups: [{ path: 'evidence/source/jobs/hero-job-connection-presentation-hero-13.v1.json', hash: '72c6658352bd11b75565402c668b0892c02b13501b37c0e49f5c50ef092100ba', heroes: [13] }],
    stats: [{ path: NEXT_TEN_PACKET.path, hash: '2d8639aee10fec062807aebaf0ad31bdc32188ff1548b3ef24fe21242ad5f9ef' }],
    counts: { heroes: 1, connections: 6, levels: 25, tuples: 73, endpoints: 20, terminals: 6 },
    digests: { heroes: 'd877a34a4c2623eabba6d96fc8747f6fe835401c5f68b8a6bb1a7442a6a09a87', connections: '1d76e6f2749568ab9ae7a94aa4a3fde44408221d34d7055b7916ed248a998e6c', levels: '173f0f7ee8dfd6ab6a369fb7f3ecc273ac87e6d5d64d839ac51089407d745240', endpoints: 'aadd3e28f030576625f36366183b8e307e620a1253d2e9fde1099f1d01ad7ee2' },
  },
  {
    id: 'presentation-14',
    evidenceHash: '23802c6fd96060b6b2a36191955a34b1e79ce1de450a69b86d8536d7d4de548b',
    prefixHash: '16d30635c7796096f5cdd8e225d7977640aaacc79e34cc92abf8fb71e11a9778',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-14.v1.json',
    groups: [{ path: 'evidence/source/jobs/hero-job-connection-presentation-hero-14.v1.json', hash: '4817c64ed9dc1b9a1b73b7b94aac149b5082147b56da839b26444af60c11806e', heroes: [14] }],
    stats: [{ path: NEXT_TEN_PACKET.path, hash: '2d8639aee10fec062807aebaf0ad31bdc32188ff1548b3ef24fe21242ad5f9ef' }],
    counts: { heroes: 1, connections: 6, levels: 25, tuples: 73, endpoints: 30, terminals: 6 },
    digests: { heroes: 'cd2ba461597672bf1d835165679c2b519dc44190a7eb1ddd0bdd881a63360af0', connections: '3c7ef7dc6a804826a2ffb9992d937241b858351b58572ca29dae217a9f9b1abd', levels: '25069affe5af94cd58887557505169008d2842e6069e777f5cb5cd6203ab2da0', endpoints: 'e933d8448e4f747a743731179a4546142d9070e103761afe1787820f1b1201d4' },
  },
  {
    id: 'presentation-26',
    evidenceHash: '3ac8979b9946708cd478d25a8e4b146b3adb06fe411a775e7264223e2ad53630',
    prefixHash: 'b5dd8c6a2eda906354deac34003fe722d7d3c324051bcca28210e9074224f691',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-26.v1.json',
    groups: [{ path: 'evidence/source/jobs/hero-job-connection-presentation-hero-26.v1.json', hash: '50564cc8485fcea9a5d36ddfa23ad6c4bbc9c55088b72e495c216459e4cf662a', heroes: [26] }],
    stats: [{ path: NEXT_THIRTY_PACKET.path, hash: 'b2dab78c2df56ab39419d5d5e52a2ac8639e0ca39d5dffcd7592c88604d4c633' }],
    counts: { heroes: 1, connections: 6, levels: 25, tuples: 73, endpoints: 29, terminals: 6 },
    digests: { heroes: '76c8eb41e7f07499f3208e0e09b66b586e5b1810fcd954a79bf7b7cd669b4b11', connections: '0338801f57492557c38ad91b05b8144544b262016e9a18687c113304caec6c28', levels: '43d1c152f8967e1dc76b6fb3fc8cc54c6a36a5dbe0cacbfe309592c5631c4b69', endpoints: '005a7ad7366880d433c83df2c1b19fb29efaa1f810286f77698bd8bab9ae135f' },
  },
  {
    id: 'presentation-27-67',
    evidenceHash: '3cbee8fc73ed989976bc5a28e1ca854d75d7beb265913e35b0968ddb17ded6bf',
    prefixHash: 'c8f105a47e6cb78e9a84c14bbe21fac1d6ada3c103a8c9bbe5720a65a9aede60',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-27-67.v1.json',
    groups: [{ path: 'evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json', hash: 'fe944dc906836da5fa921e40e3479f89636bad10a636f586359d0b2caa53c342', heroes: [27, 67] }],
    stats: [{ path: NEXT_THIRTY_PACKET.path, hash: 'b2dab78c2df56ab39419d5d5e52a2ac8639e0ca39d5dffcd7592c88604d4c633' }, { path: NEXT_THIRTY_B_PACKET.path, hash: '88cd1ef45a97b50043829780e625e7d6be8c71f5931b7edfe939257ea035ae02' }],
    counts: { heroes: 2, connections: 12, levels: 50, tuples: 146, endpoints: 34, terminals: 12 },
    digests: { heroes: '0cc4e2ed40708beba48ecddbb1b3e32a73e3f5a92cb577e58d8bfd5650c83e47', connections: '60113fe159f1c52fa43d5420d4734157e9cc96f9998e106ea4336acc191e135c', levels: 'd36af61bddb367ca9770bd6409222f32cfdad91479fdeeeed6eebdc3b733e630', endpoints: '88b814c63fa68983548e5cd07dec7c9e0883ae8d8d8634e71c23c6f6aa9a48f0' },
  },
  {
    id: 'presentation-29-33-37-40-56-89',
    evidenceHash: '31b522ac49224d0912e08c431d0ef164301ab2e507e3a1166951c609e4803b9d',
    prefixHash: '42453f0f4f68b77b17323e630862d093694816701cc5cfc65b0edf81e617d1eb',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-29-33-37-40-56-89.v1.json',
    groups: [{ path: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json', hash: 'dca648deaf3a17a90048388cda3a06a18df061578934608b152ad63849d25c41', heroes: [29, 33, 37, 40, 56, 89] }],
    stats: [{ path: NEXT_THIRTY_PACKET.path, hash: 'b2dab78c2df56ab39419d5d5e52a2ac8639e0ca39d5dffcd7592c88604d4c633' }, { path: NEXT_THIRTY_B_PACKET.path, hash: '88cd1ef45a97b50043829780e625e7d6be8c71f5931b7edfe939257ea035ae02' }, { path: NEXT_FIFTY_PACKET.path, hash: 'c25cba21c24ce9c205cac08d52b61a5d3a23722b08e5a46514c9e1c79d320470' }],
    counts: { heroes: 6, connections: 35, levels: 146, tuples: 426, endpoints: 53, terminals: 35 },
    digests: { heroes: '28e51abb9476465724a35d51fae2379ffbb671c715960f3e87d38fd4231f8adc', connections: '14088570eb699a08a5351fdf33cb2c3d4b3e88ca78a874c18d9cec77fd54bcff', levels: '2307007a468be36726ba7584fa4efc852b06d38216b8b06f204dc57ceeef17df', endpoints: '0fe5e33c7d377a2740c01fdf2f16746a53c544b046880f0fce459350e74ae743' },
  },
  {
    id: 'presentation-60',
    evidenceHash: '931ba809ca931e04108dd5619e894ee903f443519befb6a5171418035ed8a204',
    prefixHash: 'e25ce18243bd04d20906e045ea9ef22029cec755cff5bf1d15d0592760ee3043',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-60.v1.json',
    groups: [{ path: 'evidence/source/jobs/hero-job-connection-presentation-hero-60.v1.json', hash: 'dceb945bed2e17393d7537d8d4cd95e280c1df858ddc7a3d46ee4e6a8e77d24e', heroes: [60] }],
    stats: [{ path: NEXT_THIRTY_B_PACKET.path, hash: '88cd1ef45a97b50043829780e625e7d6be8c71f5931b7edfe939257ea035ae02' }],
    counts: { heroes: 1, connections: 6, levels: 25, tuples: 73, endpoints: 24, terminals: 6 },
    digests: { heroes: 'baa96ac5e7dc10325c82e888f7fc0fd2dc14afc886af4936a167af976517f148', connections: '6a90109348ce33ca86a976633b99c16b43ad44bc5db4d1be0171503be91fe4ef', levels: 'aeda948ee7bc93f19f6fcae44388eee7cc02e550fc37c36ab45aa407eb42039f', endpoints: 'b039d0fb2388a1963359b45898647e38e2499357b00a3e2ae61b037263614eb9' },
  },
  {
    id: ARCHIVED_BATCH_ID,
    prefixHash: '2350e74db2ab738f810c8cf1664f2bdedd188cffe1233802533adcfcf0466a70',
    evidenceHash: '209ed053e7e04b8d257c104729fa06b93254626d937e58234aea4f35fc3c610c',
    evidencePath: 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-archived-28-32-52-53.v1.json',
    groups: [{ path: ARCHIVED_PROVIDER, hash: 'e895819005bfa176d0ca653d4d2a67e9f5db2efb3f16e91c4d7faf4503c4ce11', heroes: ARCHIVED_HEROES }],
    stats: [{ path: NEXT_THIRTY_PACKET.path, hash: 'b2dab78c2df56ab39419d5d5e52a2ac8639e0ca39d5dffcd7592c88604d4c633' }],
    counts: { heroes: 4, connections: 23, levels: 96, tuples: 280, endpoints: 43, terminals: 23 },
    digests: {
      heroes: '6a37c3f18726045a2d6cd4b3df16fcadd1f2133c4c64d2ed87bf046c44d4b4b8',
      connections: 'ee6720810ba026ccf4895aed2c78a76c4d0315848bee3df802eb49d22c108731',
      levels: 'aef045ef501c5f63b7a9fcd8033736ca38afb8ec6130c2bd9237b6a55d95ef4e',
      endpoints: '658258e0f7bbd1f1331a3f5542ea17c72f7b6b0343c606eb61f1777376f6d813',
    },
  },
  LANCE_MATERIAL_BATCH,
];

// Each admitted batch binds its provider population and the physical JobInfo rows and ranks it can use.
const PRESENTATION_PROVIDERS = new Map([
  ['presentation-1-10-25', {
    path: PRESENTATION_PILOT_PROVIDER, heroes: [1, 10, 25], selection: [1, 3, 10, 25], recordCount: 31,
    jobs: new Map([
      [102, [1, 3]], [104, [3, 4]], [201, [45, 2]], [202, [46, 3]], [203, [47, 3]],
      [206, [50, 4]], [209, [53, 4]], [299, [189, 1]], [302, [191, 3]], [303, [192, 3]], [307, [196, 4]],
      [401, [252, 2]], [403, [254, 3]], [405, [256, 4]], [602, [325, 3]], [604, [327, 4]],
      [804, [492, 3]], [809, [497, 4]], [1102, [739, 3]], [1104, [741, 4]],
    ]),
  }],
  ['presentation-11', {
    path: PRESENTATION_HERO_11_PROVIDER, heroes: [11], selection: [11], recordCount: 6,
    jobs: new Map([
      [601, [324, 2]], [102, [1, 3]], [602, [325, 3]], [404, [255, 3]], [604, [327, 4]], [406, [257, 4]],
    ]),
  }],
  ['presentation-12-55', {
    path: 'evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json', heroes: [12, 55], selection: [12, 55], recordCount: 12,
    jobs: new Map([
      [201, [45, 2]], [302, [191, 3]], [202, [46, 3]], [102, [1, 3]],
      [206, [50, 4]], [104, [3, 4]], [301, [190, 2]], [306, [195, 4]],
    ]),
  }],
  ['presentation-13', {
    path: 'evidence/source/jobs/hero-job-connection-presentation-hero-13.v1.json', heroes: [13], selection: [13], recordCount: 6,
    jobs: new Map([[701, [375, 2]], [805, [493, 3]], [702, [376, 3]], [803, [491, 3]], [704, [378, 4]], [810, [498, 4]]]),
  }],
  ['presentation-14', {
    path: 'evidence/source/jobs/hero-job-connection-presentation-hero-14.v1.json', heroes: [14], selection: [14], recordCount: 6,
    jobs: new Map([[401, [252, 2]], [404, [255, 3]], [403, [254, 3]], [1103, [740, 3]], [405, [256, 4]], [1105, [742, 4]]]),
  }],
  ['presentation-26', {
    path: 'evidence/source/jobs/hero-job-connection-presentation-hero-26.v1.json', heroes: [26], selection: [26], recordCount: 6,
    jobs: new Map([[402, [253, 2]], [603, [326, 3]], [404, [255, 3]], [351, [198, 3]], [605, [328, 4]], [406, [257, 4]]]),
  }],
  ['presentation-27-67', {
    path: 'evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json', heroes: [27, 67], selection: [27, 67], recordCount: 12,
    jobs: new Map([[301, [190, 2]], [302, [191, 3]], [1103, [740, 3]], [202, [46, 3]], [306, [195, 4]], [1105, [742, 4]], [1101, [738, 2]], [602, [325, 3]], [502, [304, 3]], [604, [327, 4]]]),
  }],
  ['presentation-29-33-37-40-56-89', {
    path: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json', heroes: [29, 33, 37, 40, 56, 89], selection: [9, 29, 33, 37, 40, 56, 89], recordCount: 41,
    jobs: new Map([[802, [490, 2]], [803, [491, 3]], [815, [503, 3]], [351, [198, 3]], [814, [502, 4]], [352, [199, 4]], [101, [0, 2]], [807, [495, 3]], [103, [2, 3]], [105, [4, 4]], [812, [500, 4]], [1201, [814, 2]], [1202, [815, 3]], [1203, [816, 3]], [1204, [817, 3]], [1205, [818, 4]], [1206, [819, 4]], [1207, [820, 4]], [201, [45, 2]], [102, [1, 3]], [202, [46, 3]], [302, [191, 3]], [204, [48, 4]], [711, [385, 3]], [805, [493, 3]], [712, [386, 4]], [808, [496, 4]], [219, [63, 2]], [220, [64, 3]], [829, [517, 3]], [221, [65, 4]], [830, [518, 4]]]),
  }],
  ['presentation-60', {
    path: 'evidence/source/jobs/hero-job-connection-presentation-hero-60.v1.json', heroes: [60], selection: [60], recordCount: 6,
    jobs: new Map([[601, [324, 2]], [213, [57, 3]], [602, [325, 3]], [1103, [740, 3]], [214, [58, 4]], [604, [327, 4]]]),
  }],
  [ARCHIVED_BATCH_ID, {
    path: ARCHIVED_PROVIDER, heroes: ARCHIVED_HEROES, selection: ARCHIVED_HEROES, recordCount: 23,
    jobs: new Map([
      [1101, [738, 2]], [1102, [739, 3]], [1006, [624, 3]], [1104, [741, 4]], [1007, [625, 4]],
      [301, [190, 2]], [102, [1, 3]], [302, [191, 3]], [603, [326, 3]], [304, [193, 4]], [104, [3, 4]],
      [402, [253, 2]], [502, [304, 3]], [403, [254, 3]], [202, [46, 3]], [503, [305, 4]], [405, [256, 4]], [207, [51, 4]],
    ]),
  }],
]);

export function generalMaterialInputs(batches = GENERAL_MATERIAL_BATCHES) {
  const inputs = new Map();
  const ids = new Set();
  const heroes = new Set();
  function register(path, hash, kind) {
    const previous = inputs.get(path);
    check(!previous || (previous.hash === hash && previous.kind === kind), `Conflicting General material input pin or kind for ${path}`);
    inputs.set(path, { hash, kind });
  }
  for (const batch of batches) {
    const presentation = PRESENTATION_PROVIDERS.get(batch.id);
    if (presentation) {
      check(batch.groups.length === 1 && batch.groups[0].path === presentation.path
        && isDeepStrictEqual(batch.groups[0].heroes, presentation.heroes), `Presentation material registration differs for ${batch.id}`);
    }
    check(!ids.has(batch.id), `Duplicate General material batch ID ${batch.id}`);
    ids.add(batch.id);
    check(!inputs.has(batch.evidencePath), `Duplicate General material evidence path ${batch.evidencePath}`);
    register(batch.evidencePath, batch.evidenceHash, 'evidence');
    if (batch.id === LANCE_MATERIAL_BATCH.id) {
      check(batch === LANCE_MATERIAL_BATCH, 'Lance material split registration differs');
      for (const [path, hash] of LANCE_RELATION_HASHES) register(path, hash, 'provider');
    }
    for (const group of batch.groups) {
      if (batch !== LANCE_MATERIAL_BATCH) register(group.path, group.hash, 'provider');
      for (const heroId of group.heroes) {
        check(!heroes.has(heroId), `Duplicate General material Hero ${heroId}`);
        heroes.add(heroId);
      }
    }
    for (const { path, hash } of batch.stats) register(path, hash, 'stats packet');
    if (batch.id === ARCHIVED_BATCH_ID) {
      for (const { path, hash } of Object.values(ARCHIVED_SUBSETS)) register(path, hash, 'archived subset');
    }
  }
  return inputs;
}

async function loadMaterialDocuments(root, paths) {
  return new Map(await Promise.all(Array.from(paths, async path => {
    const raw = await readFile(resolve(root, path));
    return [path, { raw, doc: JSON.parse(raw) }];
  })));
}

function resolveGeneralStatRow(reference, path, packet, array, id, identity, field) {
  const prefix = `${path}#/${array}/`;
  const index = typeof reference === 'string' && reference.startsWith(prefix) ? Number(reference.slice(prefix.length)) : NaN;
  const row = packet[array][index];
  check(Number.isSafeInteger(index) && index >= 0 && reference === prefix + index && row?.ID === id,
    `General material stats ${field} pointer attribution differs for ${identity}`);
  return row;
}

function checkPresentationProviderHeader(id, config, provider) {
  check(provider.version === 1 && !Object.hasOwn(provider, 'schemaVersion') && Array.isArray(provider.records) && provider.records.length === config.recordCount
    && isDeepStrictEqual(provider.selection?.heroIds, config.selection), `Presentation material provider header differs for ${id}`);
  const source = {
    repository: MATERIAL_SOURCE.repository, commit: MATERIAL_SOURCE.commit, commitTree: MATERIAL_SOURCE.tree,
    configDataSubtree: 'b18983f60cb054c2e6e094d64cdb98979211d7fc',
  };
  if (id === ARCHIVED_BATCH_ID) {
    source.commitDate = '2026-09-02T01:45:21Z';
    source.releaseArchive = { name: 'configdata-source-v1-6475e63e.tar', bytes: 308871680,
      sha256: '65855321776cba9523669a2d486c2edbd2908006cf854572b7a87b0b63405c84' };
    const paths = Object.values(ARCHIVED_SUBSETS).map(subset => subset.path);
    check(isDeepStrictEqual(Object.keys(provider.preservedSubsets ?? {}).sort(), paths.sort()), 'Archived material subset paths differ');
  }
  check(isDeepStrictEqual(provider.source, source), 'Presentation material provider source differs');
  for (const pin of INTERNAL_SOURCE_PINS.slice(0, 3)) {
    const name = pin.path.split('/').at(-1);
    check(provider.sourceFiles?.[name]?.gitBlob === pin.blob, `Presentation material provider source blob differs for ${name}`);
  }
}

function resolveArchivedSubset(sharedPackets, kind, locator, id, name) {
  const { path } = ARCHIVED_SUBSETS[kind];
  check(locator === `${path}#ID=${id}`, `Archived material ${kind} locator attribution differs for ${name}`);
  const subset = sharedPackets.get(path).doc;
  check(Array.isArray(subset), `Archived material ${kind} subset is not an array`);
  const matches = subset.filter(row => row.ID === id);
  check(matches.length === 1, `Archived material ${kind} subset ID ${id} missing or nonunique for ${name}`);
  return matches[0];
}

function checkArchivedConnection(sharedPackets, link, hero, sourceConnection, endpoint, name) {
  const heroRow = resolveArchivedSubset(sharedPackets, 'HeroInfo', link.sourceHeroInfoLocator, hero.ID, name);
  check(heroRow.JobConnection_ID === hero.JobConnection_ID, `Archived material HeroInfo subset ID ${hero.ID} default differs`);
  check(isDeepStrictEqual(heroRow.UseableJobConnections_ID, hero.UseableJobConnections_ID),
    `Archived material HeroInfo subset ID ${hero.ID} usable order differs`);
  const connection = resolveArchivedSubset(sharedPackets, 'Connection', link.jobConnectionInfoLocator, sourceConnection.ID, name);
  check(connection.IsJobOpen === true && connection.Job_ID === sourceConnection.Job_ID
    && isDeepStrictEqual(connection.JobLevels_ID, sourceConnection.JobLevels_ID),
  `Archived material Connection subset attribution or level order differs for ${name}`);
  const job = resolveArchivedSubset(sharedPackets, 'JobInfo', link.jobInfoLocator, connection.Job_ID, name);
  check(job.Rank === endpoint?.[1], `Archived material JobInfo subset ID ${job.ID} Rank differs for ${name}`);
}

function presentationConnection({ packet, relations, group, hero, heroId, connectionId, sourceField, link, uniqueLink, evidenceRow }, jobRows, archivedPackets) {
  const matches = packet.connections.filter(row => row.ID === connectionId);
  const sourceConnection = matches[0];
  check(matches.length === 1 && sourceConnection.IsJobOpen === true
    && isDeepStrictEqual(evidenceRow, { ID: connectionId, recordIndex: sourceConnection.recordIndex }),
  `Presentation material source connection physical row or open status differs for ${heroId}/${connectionId}`);
  const jobId = sourceConnection.Job_ID;
  const name = `${heroId}/${connectionId}/${jobId}`;
  const canonical = relations.records.filter(row => row.heroId === heroId && row.jobId === jobId);
  const authority = canonical.length === 1 && canonical[0].provenance === `${group.path}#heroId=${heroId}&connectionId=${connectionId}`;
  if (archivedPackets) check(authority, `Archived material canonical owner provenance differs for ${name}`);
  check(uniqueLink && authority && link?.jobId === jobId, `Presentation material provider attribution differs for ${name}`);
  check(link.sourceField === sourceField, `Presentation material sourceField attribution differs for ${name}`);
  const endpoint = jobRows.get(jobId);
  if (archivedPackets) {
    checkArchivedConnection(archivedPackets, link, hero, sourceConnection, endpoint, name);
  } else {
    check(link.sourceHeroInfoLocator === `data/configdata/ConfigDataHeroInfo.json#[ID=${heroId}].${sourceField}`,
      `Presentation material HeroInfo locator attribution differs for ${name}`);
    check(link.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${connectionId}]`,
      `Presentation material Connection locator attribution differs for ${name}`);
    check(link.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${jobId}]`,
      `Presentation material JobInfo locator attribution differs for ${name}`);
  }
  check(endpoint, `Presentation material Job endpoint missing for ${name}`);
  return { jobId, sourceConnection, jobEndpoint: { recordIndex: endpoint[0], rank: endpoint[1] } };
}

function generalConnection({ stat, path, packet, relations, group, provider, link, uniqueLink, slot, hero, heroId, connectionId, sourceField, evidenceRow }) {
  const jobId = stat?.jobId;
  const name = `${heroId}/${connectionId}/${jobId}`;
  const canonical = relations.records.filter(row => row.heroId === heroId && row.jobId === jobId);
  check(uniqueLink && stat?.heroId === heroId && stat.jobConnectionId === connectionId && link?.Job_ID === jobId && link.sourceField === sourceField
    && canonical.length === 1 && canonical[0].provenance === `${group.path}#heroId=${heroId}&connectionId=${connectionId}`,
  `General material provider attribution differs for ${name}`);
  check(link.IsJobOpen === true, `General material provider connection is not open for ${name}`);
  if (slot > 0) {
    check(link.sourceArrayIndex === slot - 1 && hero.UseableJobConnections_ID[link.sourceArrayIndex] === connectionId,
      `General material usable sourceArrayIndex differs for ${heroId}/${connectionId}`);
  }
  const sourceConnection = resolveGeneralStatRow(stat.provenance?.jobConnection, path, packet, 'connections', connectionId, name, 'jobConnection');
  check(sourceConnection.Job_ID === jobId && sourceConnection.IsJobOpen === true && sourceConnection.recordIndex === link.recordIndex
    && isDeepStrictEqual(evidenceRow, { ID: connectionId, recordIndex: link.recordIndex }),
  `General material source connection attribution, physical row or open status differs for ${name}`);
  const jobEndpoint = provider.jobEndpoints.find(row => row.jobId === jobId);
  check(jobEndpoint, `General material Job endpoint missing for ${name}`);
  return { jobId, sourceConnection, jobEndpoint };
}

function lanceMaterialConnection({ packet, relations, connectionId, evidenceRow }, documents) {
  const matches = packet.connections.filter(row => row.ID === connectionId);
  const sourceConnection = matches[0];
  check(matches.length === 1 && sourceConnection.IsJobOpen === true && LANCE_PACKET.relationPointers.has(connectionId)
    && isDeepStrictEqual(evidenceRow, { ID: connectionId, recordIndex: sourceConnection.recordIndex }),
  `Lance material source connection attribution differs for ${connectionId}`);
  const jobId = sourceConnection.Job_ID;
  const links = relations.records.filter(row => row.heroId === 16 && row.jobId === jobId);
  check(links.length === 1, `Lance material canonical relation differs for ${connectionId}`);
  const provenance = links[0].provenance;
  try {
    validateLanceRelation(provenance, sourceConnection, documents);
  } catch (cause) {
    const authorityError = /^Hero JobLevel raw stats validation failed: (Lance relation (?:evidence path|pointer format|parent row|pointer index) mismatch for \d+)$/;
    const diagnostic = cause instanceof Error && authorityError.exec(cause.message);
    if (!diagnostic) throw cause;
    throw new Error('Normal JobLevel materials Lance split authority: ' + diagnostic[1], { cause });
  }
  const endpoint = LANCE_MATERIAL_BATCH.jobs.get(jobId);
  check(endpoint, `Lance material Job endpoint missing for ${connectionId}`);
  return { jobId, sourceConnection, jobEndpoint: { recordIndex: endpoint[0], rank: endpoint[1] }, authority: [provenance] };
}

function materialConnection(args, presentation, sharedPackets, batch, lanceDocuments) {
  if (lanceDocuments) return lanceMaterialConnection(args, lanceDocuments);
  const { provider, group, heroId, connectionId } = args;
  const matches = provider.records.filter(row => row.heroId === heroId && row.connectionId === connectionId);
  const link = matches[0];
  const providerArgs = { ...args, link, uniqueLink: matches.length === 1 };
  const result = presentation
    ? presentationConnection(providerArgs, presentation.jobs, batch.id === ARCHIVED_BATCH_ID ? sharedPackets : undefined)
    : generalConnection(providerArgs);
  return { ...result, authority: [group.path, provider.records.indexOf(link)] };
}

function validateGeneralMaterials(batch, { sharedPackets, registry, relations, internalStats, evidence, ownerRows, lanceDocuments }) {
  const selected = new Set(batch.groups.flatMap(group => group.heroes));
  const statsRows = internalStats.records.filter(row => selected.has(row.heroId));
  check(statsRows.length === batch.counts.levels && ownerRows.length === batch.counts.levels, 'General material owner or stats population differs');
  const presentation = PRESENTATION_PROVIDERS.get(batch.id);
  const keyed = Boolean(presentation || lanceDocuments);
  const keyedLabel = lanceDocuments ? 'Lance' : 'Presentation';
  const pendingStats = new Map();
  if (keyed) {
    for (const { heroId } of ownerRows) check(selected.has(heroId), `${keyedLabel} material unapproved Hero ${heroId}`);
    for (const row of statsRows) {
      const key = `${row.heroId}/${row.jobConnectionId}/${row.jobId}/${row.jobLevelId}`;
      check(!pendingStats.has(key), `Duplicate ${keyedLabel} material stats identity ${key}`);
      pendingStats.set(key, row);
    }
  }
  exactKeys(evidence, ['schemaVersion', 'source', 'connections', 'levels', 'endpoints'], 'General material evidence');
  check(evidence.schemaVersion === 1 && isDeepStrictEqual(evidence.source, MATERIAL_SOURCE), 'General material source pins differ');
  check(evidence.levels.length === batch.counts.levels && evidence.connections.length === batch.counts.connections && evidence.endpoints.length === batch.counts.endpoints,
    'General material evidence population differs');
  const endpointRows = evidence.endpoints.map(row => {
    exactKeys(row, ['ID', 'recordIndex'], 'General material endpoint');
    return [row.ID, row.recordIndex];
  });
  check(digest(endpointRows) === batch.digests.endpoints, 'General material endpoint physical rows differ');
  const endpointIds = new Set(endpointRows.map(([id]) => id));
  const heroRows = [];
  const connections = [];
  const levels = [];
  let terminals = 0;
  let tuples = 0;
  for (const group of batch.groups) {
    const provider = lanceDocuments ? undefined : sharedPackets.get(group.path).doc;
    if (!keyed) check(provider.schemaVersion === 1 && Array.isArray(provider.records), 'General material provider schema differs');
    for (const heroId of group.heroes) {
      const packets = batch.stats.filter(({ path }) => sharedPackets.get(path).doc.heroInfo.some(row => row.ID === heroId));
      check(packets.length === 1, `General material stats packet selection differs for Hero ${heroId}`);
      const path = packets[0].path;
      const packet = sharedPackets.get(path).doc;
      const hero = packet.heroInfo.find(row => row.ID === heroId);
      const ordered = [hero.JobConnection_ID, ...hero.UseableJobConnections_ID];
      check(hero.heroId === heroId && registry.records[hero.registryIndex]?.heroId === heroId,
        `General material HeroInfo identity or connection order differs for Hero ${heroId}`);
      if (!keyed) {
        const providerHero = provider.heroInfo.find(row => row.heroId === heroId);
        check(providerHero?.registryIndex === hero.registryIndex && providerHero.recordIndex === hero.recordIndex
          && providerHero.JobConnection_ID === hero.JobConnection_ID
          && isDeepStrictEqual(providerHero.UseableJobConnections_ID, hero.UseableJobConnections_ID),
        `General material HeroInfo identity or connection order differs for Hero ${heroId}`);
      }
      heroRows.push([heroId, hero.registryIndex, hero.recordIndex, ordered]);
      for (const [slot, connectionId] of ordered.entries()) {
        const sourceField = slot === 0 ? 'JobConnection_ID' : 'UseableJobConnections_ID';
        const args = { packet, relations, group, hero, heroId, connectionId, sourceField, provider, slot, path,
          stat: statsRows[levels.length], evidenceRow: evidence.connections[connections.length] };
        const { jobId, sourceConnection, jobEndpoint, authority } = materialConnection(args, presentation, sharedPackets, batch, lanceDocuments);
        const name = `${heroId}/${connectionId}/${jobId}`;
        const ids = sourceConnection.JobLevels_ID;
        connections.push([heroId, connectionId, jobId, sourceConnection.recordIndex, ...authority, sourceField, ids]);
        for (const jobLevelId of ids) {
          const index = levels.length;
          const identity = { heroId, jobConnectionId: connectionId, jobId, jobLevelId };
          const label = `${name}/${jobLevelId}`;
          const ownerStat = keyed ? pendingStats.get(label) : statsRows[index];
          if (keyed) check(pendingStats.delete(label), `${keyedLabel} material stats identity missing or reused for ${label}`);
          check(ownerStat?.heroId === heroId && ownerStat.jobConnectionId === connectionId && ownerStat.jobId === jobId
            && ownerStat.jobLevelId === jobLevelId, `General material stats identity or source level order differs for ${label}`);
          const origin = ownerStat.provenance;
          const connection = resolveGeneralStatRow(origin?.jobConnection, path, packet, 'connections', connectionId, label, 'jobConnection');
          const job = resolveGeneralStatRow(origin?.job, path, packet, 'jobs', jobId, label, 'job');
          const level = resolveGeneralStatRow(origin?.jobLevel, path, packet, 'levels', jobLevelId, label, 'jobLevel');
          check(connection === sourceConnection && job.recordIndex === jobEndpoint.recordIndex && job.Rank === jobEndpoint.rank && job.Rank === ownerStat.jobRank,
            `General material stats physical Job or Connection attribution differs for ${label}`);
          const item = evidence.levels[index];
          check(item?.ID === jobLevelId && item.recordIndex === level.recordIndex && item.heroId === heroId
            && item.jobConnectionId === connectionId && item.jobId === jobId, `General material evidence level attribution differs for ${label}`);
          exactKeys(item, ['heroId', 'jobConnectionId', 'jobId', 'ID', 'recordIndex', 'Materials'], `General material evidence level ${jobLevelId}`);
          const raw = item.Materials;
          check(Array.isArray(raw) && raw.every(t => t.GoodsType === 5 && endpointIds.has(t.Id) && Number.isSafeInteger(t.Count)),
            `General material tuple or endpoint differs for ${label}`);
          const projection = raw.map(t => {
            exactKeys(t, ['GoodsType', 'Id', 'Count'], `General material tuple for ${label}`);
            return [t.GoodsType, t.Id, t.Count];
          });
          levels.push([heroId, connectionId, jobId, jobLevelId, level.recordIndex, projection]);
          const provenance = `${batch.evidencePath}#/levels/${index}`;
          check(ownerRows[index]?.provenance === provenance, `General material owner evidence locator differs for ${label}`);
          check(isDeepStrictEqual(ownerRows[index], { ...identity, materials: raw, provenance }),
            `General material ordered source tuples or owner attribution differ for ${label}`);
          const terminal = isHero15TerminalMaterialLevel(raw, jobLevelId, ids);
          check(terminal === (jobLevelId === ids.at(-1)), `General material terminal profile differs for ${label}`);
          if (terminal) terminals++;
          tuples += raw.length;
        }
      }
    }
  }
  if (batch.id === ARCHIVED_BATCH_ID) {
    for (const [kind, { path, count }] of Object.entries(ARCHIVED_SUBSETS)) {
      check(sharedPackets.get(path).doc.length === count, `Archived material ${kind} subset population differs`);
    }
    const authorities = relations.records.filter(row => row.provenance?.startsWith(ARCHIVED_PROVIDER + '#'));
    check(authorities.length === connections.length, 'Archived material canonical authority population differs');
  }
  if (keyed) check(pendingStats.size === 0, `${keyedLabel} material stats rows remain unconsumed`);
  check(digest(heroRows) === batch.digests.heroes, 'General material Hero order or physical rows differ');
  check(digest(connections) === batch.digests.connections, 'General material connection order, attribution or physical rows differ');
  check(digest(levels) === batch.digests.levels, `General material ordered source tuples or level rows differ for ${batch.id}`);
  const counts = { heroes: heroRows.length, connections: connections.length, levels: levels.length, tuples, endpoints: endpointIds.size, terminals };
  check(isDeepStrictEqual(counts, batch.counts), `General material totals differ for ${batch.id}`);
  return counts;
}

async function loadAndValidateMaterials(root, sharedPackets, inputs) {
  const bytes = path => readFile(resolve(root, path));
  const json = async path => JSON.parse(await bytes(path));
  const providers = sharedPackets;
  const [owner, lianaBytes, registry, relations, connectionEvidence, stats, providerBytes, leonLanaBytes, excerptBytes,
    nextBytes, internalStats] = await Promise.all([
    json(MATERIAL_OWNER_PATH), bytes(MATERIAL_EVIDENCE_PATH), json('canonical/hero-identities.v1.json'),
    json('canonical/hero-job-relations.v1.json'), json(HERO_15_CONNECTION_PATH), json(CANONICAL_PATH),
    bytes(MATERIAL_RELATION_PATH), bytes(MATERIAL_68_EVIDENCE_PATH), bytes(CONNECTION_PATH),
    bytes(MATERIAL_NEXT5_PATH), sharedPackets.get(INTERNAL_CANONICAL).doc,
  ]);
  checkMaterialRelations(relations, JSON.parse(providerBytes));
  check(sha256(providerBytes) === 'e5737aa02fb2d0c2909813c00685f8623e4d6a0642ff2ce8ca53c4bdeba925b9',
    'Hero 15 material relation provider bytes differ');
  check(registry.records[13]?.heroId === 15, 'Hero 15 material registry position differs');
  exactKeys(owner, ['schemaVersion', 'scope', 'records'], 'Hero 15 materials owner');
  check(owner.schemaVersion === 1 && owner.scope === MATERIAL_SCOPE && Array.isArray(owner.records), 'Hero 15 material scope differs');

  const evidence = JSON.parse(lianaBytes);
  checkMaterialEvidence(evidence, MATERIAL_CONNECTION_ROWS, MATERIAL_ENDPOINTS, 'Hero 15');
  for (const [position, { connectionId, jobId, jobLevelIds }] of HERO_15_CONNECTIONS.entries()) {
    const connection = connectionEvidence.records[position];
    check(connection?.ID === connectionId && connection.Job_ID === jobId && isDeepStrictEqual(connection.JobLevels_ID, jobLevelIds),
      `Hero 15 material source level order differs for Connection ${connectionId}`);
  }
  const prefix = owner.records.slice(0, MATERIAL_LEVELS.length);
  const liana = checkMaterialLevels({
    ownerRows: prefix, statsRows: stats.records.filter(row => row.heroId === 15), evidence,
    evidencePath: MATERIAL_EVIDENCE_PATH, expectedLevels: MATERIAL_LEVELS, connections: HERO_15_CONNECTIONS, label: 'Hero 15',
  });
  check(sha256(JSON.stringify(prefix)) === '0f43bd749d8dbc772339fa1dc299426095d232cc6b7175dfcc50f7a3a44c4400', 'Hero 15 material owner prefix differs');
  check(sha256(lianaBytes) === '7d3b71da22ba22a4f53191bc54ad30df20c53259d5a81e1d09b0ac631101d90a', 'Hero 15 material evidence bytes differ');

  check(registry.records[4]?.heroId === 6 && registry.records[6]?.heroId === 8, 'Hero 6/8 material registry positions differ');
  const leonLanaEvidence = JSON.parse(leonLanaBytes);
  const connections = checkLeonLanaMaterialConnections(relations, providers.get(MATERIAL_68_PROVIDER_PATH).doc, JSON.parse(excerptBytes));
  const priorLevelCount = prefix.length + MATERIAL_68_LEVELS.length;
  checkMaterialEvidence(leonLanaEvidence, MATERIAL_68_CONNECTION_ROWS, MATERIAL_68_ENDPOINTS, 'Hero 6/8');
  const leonLana = checkMaterialLevels({
    ownerRows: owner.records.slice(prefix.length, priorLevelCount), statsRows: stats.records.filter(row => row.heroId === 6 || row.heroId === 8),
    evidence: leonLanaEvidence, evidencePath: MATERIAL_68_EVIDENCE_PATH, expectedLevels: MATERIAL_68_LEVELS, connections, label: 'Hero 6/8',
  });
  check(sha256(leonLanaBytes) === '1a68204c802b87bdd69df73a91378814b4a136ac0e9974831287aba3bd78206f', 'Hero 6/8 material evidence bytes differ');
  check(digest(owner.records.slice(0, priorLevelCount)) === 'cdd205f57304f59a5641ba4c03969ac425a6c1546d83fc8a48d75cbb368f8a09', 'Prior material owner prefix differs');
  check(sha256(excerptBytes) === 'a0c15a5514cc29c792e2ef2f3d72cddf151fdeeadd3625ee2aa7707cb615a265', 'Hero 6/8 material Connection excerpt bytes differ');
  const { raw: packetBytes, doc: packet } = sharedPackets.get(PILOT_PACKET.path);
  const nextEvidence = JSON.parse(nextBytes);
  for (const [id, config] of PRESENTATION_PROVIDERS) {
    checkPresentationProviderHeader(id, config, providers.get(config.path).doc);
  }
  const nextConnections = checkNextMaterialConnections(registry, relations, providers, packet);
  checkMaterialEvidence(nextEvidence, MATERIAL_NEXT5_CONNECTION_ROWS, MATERIAL_NEXT5_ENDPOINTS, 'Next five Heroes');
  const heroIds = new Set(MATERIAL_NEXT5_HEROES.map(hero => hero.heroId));
  const nextFive = checkMaterialLevels({
    ownerRows: owner.records.slice(priorLevelCount, 204), statsRows: internalStats.records.filter(row => heroIds.has(row.heroId)),
    evidence: nextEvidence, evidencePath: MATERIAL_NEXT5_PATH, expectedLevels: MATERIAL_NEXT5_LEVELS,
    connections: nextConnections, label: 'Next five Heroes',
  });
  for (const { path, hash, heroId } of MATERIAL_NEXT5_HEROES) {
    // The pilot shares Hero 3's provider. Its registered pin runs after both sets of row checks.
    if (path === PRESENTATION_PILOT_PROVIDER) continue;
    const label = path === MATERIAL_68_PROVIDER_PATH ? 'Hero 6/8' : `Hero ${heroId}`;
    check(sha256(providers.get(path).raw) === hash, `${label} material provider bytes differ`);
  }
  check(sha256(packetBytes) === '91ce4188e13f9bdfe721a3361acf5bd39486b25ada324db10a16b8bab466f841', 'Next five Heroes material stats packet bytes differ');
  check(sha256(nextBytes) === '48e404165e7679c181a339af01e7307bde5a6cbad41890ed06031986b12aeefa', 'Next five Heroes material evidence bytes differ');
  check(digest(owner.records.slice(0, 204)) === 'feed85dc0d78514e3b5ce7f5983bec9c83c0606ddbc48f93f3b5497d63a8d18c', 'Prior 204 material owner rows differ');
  const endpointIds = new Set([...evidence.endpoints, ...leonLanaEvidence.endpoints, ...nextEvidence.endpoints].map(row => row.ID));
  let end = 204;
  const total = {
    heroes: new Set(owner.records.slice(0, end).map(row => row.heroId)).size,
    connections: liana.connections + leonLana.connections + nextFive.connections,
    levels: liana.levels + leonLana.levels + nextFive.levels,
    tuples: liana.tuples + leonLana.tuples + nextFive.tuples,
    terminals: liana.terminals + leonLana.terminals + nextFive.terminals,
  };
  for (const batch of GENERAL_MATERIAL_BATCHES) {
    const start = end;
    end += batch.counts.levels;
    const evidence = sharedPackets.get(batch.evidencePath).doc;
    const lanceDocuments = batch === LANCE_MATERIAL_BATCH ? await loadLanceRelationEvidence(root, sharedPackets) : undefined;
    const result = validateGeneralMaterials(batch, { sharedPackets, registry, relations, internalStats, evidence, lanceDocuments,
      ownerRows: owner.records.slice(start, end) });
    if (batch.prefixHash) check(digest(owner.records.slice(0, end)) === batch.prefixHash, `General material owner prefix differs after ${batch.id}`);
    for (const key of Object.keys(total)) total[key] += result[key];
    for (const { ID } of evidence.endpoints) endpointIds.add(ID);
  }
  check(owner.records.length === end, 'General material owner has unexpected trailing rows');
  for (const [path, { hash, kind }] of inputs) {
    if (hash) check(sha256(sharedPackets.get(path).raw) === hash, `General material ${kind} bytes differ for ${path}`);
  }
  return { liana, total: { ...total, endpoints: endpointIds.size } };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const root = process.cwd();
  const inputs = generalMaterialInputs();
  const sharedPackets = await loadMaterialDocuments(root, new Set([INTERNAL_CANONICAL, PILOT_PACKET.path, ...MATERIAL_NEXT5_HEROES.map(hero => hero.path), ...inputs.keys()]));
  const { liana: materials, total } = await loadAndValidateMaterials(root, sharedPackets, inputs);
  const result = await loadAndValidateHeroJobLevelRawStats();
  const internal = await validateInternalStatsFromCheckout(root, sharedPackets);
  process.stdout.write(`Hero JobLevel raw stats: PASS (${result.connectionCount + result.hero15.connectionCount} normal JobConnections, ${result.totalJobLevelCount} JobLevel records; public projection remains Heroes 6/8 only; no derived stats)\n`);
  process.stdout.write(`Internal Hero JobLevel raw stats: PASS (${internal.connectionCount} normal JobConnections, ${internal.jobLevelCount} JobLevel records)\n`);
  process.stdout.write(`Hero 15 Normal JobLevel raw materials: PASS (${materials.connections} connections, ${materials.levels} levels, ${materials.tuples} tuples, ${materials.endpoints} endpoints, ${materials.terminals} terminal markers)\n`);
  process.stdout.write(`Internal Normal JobLevel raw materials: PASS (${total.heroes} heroes, ${total.connections} connections, ${total.levels} levels, ${total.tuples} tuples, ${total.endpoints} endpoints, ${total.terminals} terminal markers)\n`);
}
