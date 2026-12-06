import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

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
const INTERNAL_SCOPE = 'Internal raw JobLevel source stats for the Normal JobConnections of Heroes 3, 4, 5, 7, 9–14, 17–45, 47–49, and 51–53.';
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

const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET];
const digest = rows => sha256(JSON.stringify(rows));

function validateInternalPacket(packet, evidence, registry, relations, usedLevelIds) {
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
      check(matches.length === 1 && matches[0].provenance.split('#')[1] === 'heroId=' + hero.heroId + '&connectionId=' + id,
        'Internal Hero/Job relation mismatch for ' + id);
      locators.push(matches[0].provenance);
      admittedConnections.push({ heroId: hero.heroId, connection, connectionIndex });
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
  const json = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));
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
    const rows = validateInternalPacket(packet, evidence, registry, relations, usedLevelIds);
    expected.push(...rows);
    connectionCount += evidence.connections.length;
  }
  check(same(canonical.records, expected), 'Ordered internal canonical differs from exact JobLevel source rows');
  return { connectionCount, jobLevelCount: expected.length };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const result = await loadAndValidateHeroJobLevelRawStats();
  const internal = await loadAndValidateInternalJobLevelRawStats();
  process.stdout.write(`Hero JobLevel raw stats: PASS (${result.connectionCount + result.hero15.connectionCount} normal JobConnections, ${result.totalJobLevelCount} JobLevel records; public projection remains Heroes 6/8 only; no derived stats)\n`);
  process.stdout.write(`Internal Hero JobLevel raw stats: PASS (${internal.connectionCount} normal JobConnections, ${internal.jobLevelCount} JobLevel records)\n`);
}
