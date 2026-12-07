import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const ownerPath = 'canonical/normal-job-mastery-rewards-raw-internal.v1.json';
const evidencePath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-6-8.v1.json';
const nextEvidencePath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-3-4-5-7-9.v1.json';
const registryPath = 'canonical/hero-identities.v1.json';
const excerptPath = 'evidence/source/configdata/ConfigDataJobInfo.records-hero-5-6-8.json';
const excerptHash = 'c9bae5656a25d040154009b2af545a1582b412f92ecd7ed600b64d86b3460775';
const relationPath = 'canonical/hero-job-relations.v1.json';
const providerPath = 'evidence/source/jobs/hero-job-connection-slice.v1.json';
const scope = 'Ordered ConfigDataJobInfo property ID and value fields for Normal Jobs referenced by Heroes 3, 4, 5, 6, 7, 8, and 9.';
const source = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
  files: {
    ConfigDataJobInfo: {
      path: 'data/configdata/ConfigDataJobInfo.json', blob: '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133',
      sha256: '2e522fc464549cfe7ed1f5974e166b3952fa7398e07d0610ec2a90b950e094cf', byteLength: 2424034, recordCount: 3295,
    },
    ConfigDataPropertyModifyInfo: {
      path: 'data/configdata/ConfigDataPropertyModifyInfo.json', blob: 'a445111130e9110fe330f5869e4e9fe27da1a010',
      sha256: '50138a56ffa9f9ac2986682c162bf7ec95d910847481cf64fb618fd556ac0c2b', byteLength: 17115, recordCount: 156,
    },
  },
};

// Job ID, Normal Hero and Connection, physical JobInfo index, Rank, then ordered raw pairs.
const jobs = [
  [202, 6, 63, 46, 3, [[87, 80], [92, 5]]],
  [301, 6, 60, 190, 2, [[88, 9], [87, 36]]],
  [302, 6, 62, 191, 3, [[88, 12], [87, 48]]],
  [303, 6, 61, 192, 3, [[88, 12], [87, 48]]],
  [306, 6, 65, 195, 4, [[87, 150], [89, 10], [88, 15]]],
  [307, 6, 64, 196, 4, [[88, 25], [87, 90], [91, 10]]],
  [701, 8, 80, 375, 2, [[90, 9], [91, 4]]],
  [702, 8, 82, 376, 3, [[90, 12], [87, 48]]],
  [703, 8, 83, 377, 3, [[87, 80], [89, 5]]],
  [706, 8, 85, 380, 4, [[90, 25], [87, 90], [91, 10]]],
  [805, 8, 81, 493, 3, [[91, 8], [90, 7]]],
  [810, 8, 84, 498, 4, [[90, 25], [91, 10], [87, 90]]],
];

// Job ID, physical JobInfo index, Rank and ordered source pairs.
const nextJobs = [
  [101, 0, 2, [[89, 6], [88, 5]]],
  [102, 1, 3, [[87, 80], [88, 7]]],
  [104, 3, 4, [[87, 150], [88, 15], [89, 10]]],
  [199, 44, 1, [[89, 2], [87, 11]]],
  [201, 45, 2, [[88, 9], [87, 36]]],
  [203, 47, 3, [[89, 8], [87, 48]]],
  [205, 49, 4, [[88, 25], [91, 10], [89, 10]]],
  [208, 52, 4, [[89, 16], [88, 15], [87, 90]]],
  [603, 326, 3, [[87, 80], [91, 5]]],
  [605, 328, 4, [[87, 150], [91, 10], [88, 15]]],
  [802, 490, 2, [[91, 6], [90, 5]]],
  [803, 491, 3, [[91, 8], [87, 48]]],
  [806, 494, 3, [[91, 8], [87, 48]]],
  [807, 495, 3, [[90, 12], [89, 5]]],
  [808, 496, 4, [[91, 16], [87, 90], [90, 15]]],
  [812, 500, 4, [[90, 25], [89, 10], [87, 90]]],
  [813, 501, 4, [[90, 25], [91, 10], [87, 90]]],
  [817, 505, 2, [[90, 9], [89, 4]]],
  [899, 617, 1, [[90, 3], [91, 1]]],
  [902, 618, 3, [[91, 8], [87, 48]]],
  [903, 619, 4, [[91, 16], [89, 10], [87, 90]]],
  [1002, 620, 3, [[87, 80], [89, 5]]],
  [1003, 621, 4, [[87, 150], [89, 10], [91, 10]]],
];

// Each connection tuple pins the connection ID, Job ID and physical provider record index.
const nextGroups = [
  { heroId: 3, registryIndex: 1, provider: 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json',
    connections: [[30, 199, 12], [31, 101, 13], [32, 302, 14], [33, 102, 15], [34, 603, 16], [35, 104, 17], [36, 605, 18]] },
  { heroId: 4, registryIndex: 2, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-4.v1.json',
    connections: [[40, 899, 0], [41, 802, 1], [42, 803, 2], [43, 805, 3], [44, 806, 4], [45, 810, 5], [46, 808, 6]] },
  { heroId: 5, registryIndex: 3, provider: 'evidence/source/jobs/hero-job-connection-slice.v1.json',
    connections: [[50, 817, 0], [51, 806, 1], [52, 807, 2], [53, 803, 3], [54, 812, 4], [55, 813, 5]] },
  { heroId: 7, registryIndex: 5, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-7.v1.json',
    connections: [[70, 201, 0], [71, 202, 1], [72, 203, 2], [73, 102, 3], [74, 205, 4], [75, 208, 5]] },
  { heroId: 9, registryIndex: 7, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
    connections: [[90, 701, 0], [91, 902, 1], [92, 1002, 2], [93, 703, 3], [94, 903, 4], [95, 1003, 5]] },
];

function check(condition, code, message) {
  if (!condition) throw new Error(`[${code}] ${message}`);
}

function keys(record, expected, code, label) {
  check(record && typeof record === 'object' && !Array.isArray(record)
    && isDeepStrictEqual(Object.keys(record).sort(), [...expected].sort()), code, label);
}

function rewardsFromSource(fields, expected, jobId, target) {
  const rewards = [];
  const admitted = ['ID', 'Rank'];
  for (let slot = 1; slot <= 3; slot++) {
    const id = `Property${slot}_ID`;
    const value = `Property${slot}_Value`;
    const pair = expected[slot - 1];
    for (const key of [id, value]) {
      check(Object.hasOwn(fields, key) === Boolean(pair) && (target === undefined || Object.hasOwn(target, key) === Boolean(pair)),
        'FIELD_PRESENCE', `Job ${jobId} field ${key} presence differs`);
    }
    if (!pair) continue;
    check(isDeepStrictEqual([fields[id], fields[value]], pair)
      && (target === undefined || (target[id] === fields[id] && target[value] === fields[value])),
      'RAW_ORDER', `Job ${jobId} ordered raw pair differs at slot ${slot}`);
    admitted.push(id, value);
    rewards.push({ [id]: fields[id], [value]: fields[value] });
  }
  keys(fields, admitted, 'FIELD_PRESENCE', `Job ${jobId} excerpt fields differ`);
  return rewards;
}

function checkRelation(relation, relations, provider, heroId, connectionId, jobId) {
  const sourceField = [60, 80].includes(connectionId) ? 'JobConnection_ID' : 'UseableJobConnections_ID';
  const provenance = `${providerPath}#heroId=${heroId}&connectionId=${connectionId}`;
  const matches = relations.records.filter(row => row.heroId === heroId && row.jobId === jobId);
  const links = provider.records.filter(row => row.heroId === heroId && row.connectionId === connectionId);
  check(isDeepStrictEqual(relation, { heroId, connectionId, sourceField, provenance })
    && matches.length === 1 && matches[0].provenance === provenance
    && links.length === 1 && links[0].jobId === jobId && links[0].sourceField === sourceField,
  'NORMAL_RELATION', `Job ${jobId} Normal relation differs`);
}

function resolveEvidence(locator, path, evidence, jobId, index) {
  const prefix = `${path}#/jobRecords/`;
  const suffix = typeof locator === 'string' && locator.startsWith(prefix) ? locator.slice(prefix.length) : '';
  const position = /^(0|[1-9][0-9]*)$/.test(suffix) ? Number(suffix) : -1;
  const record = evidence.jobRecords[position];
  check(record?.fields?.ID === jobId && position === index, 'EVIDENCE_OWNER', `Job ${jobId} evidence ownership differs`);
  return record;
}

function checkJob(row, path, evidence, index, jobId, physical) {
  keys(row, ['jobId', 'rewards', 'provenance'], 'SCHEMA', `Canonical Job ${jobId} fields differ`);
  const record = resolveEvidence(row.provenance, path, evidence, jobId, index);
  const fields = path === evidencePath ? ['sourceArrayIndex', 'fields', 'normalRelation'] : ['sourceArrayIndex', 'fields'];
  keys(record, fields, 'SCHEMA', `Evidence Job ${jobId} fields differ`);
  check(record.sourceArrayIndex === physical, 'JOB_PHYSICAL', `Job ${jobId} physical row differs`);
  return record;
}

function checkRewards(row, record, rank, pairs, propertyIds, target) {
  const { jobId } = row;
  check(record.fields.Rank === rank && (target === undefined || target.Rank === rank),
    'JOB_SOURCE', `Job ${jobId} source identity or Rank differs`);
  const rewards = rewardsFromSource(record.fields, pairs, jobId, target);
  check(rewards.every((reward, i) => propertyIds.has(reward[`Property${i + 1}_ID`])),
    'PROPERTY_ENDPOINT', `Job ${jobId} Property ID does not resolve`);
  check(isDeepStrictEqual(row.rewards, rewards), 'CANONICAL_VALUE', `Job ${jobId} ordered canonical rewards differ`);
  return rewards.length;
}

function checkNextRelations(witnesses, relations, registry, providers) {
  const expectedCount = nextGroups.reduce((total, group) => total + group.connections.length, 0);
  check(Array.isArray(witnesses) && witnesses.length === expectedCount, 'NORMAL_RELATION', 'Normal witness population differs');
  let index = 0;
  for (const { heroId, registryIndex, provider, connections } of nextGroups) {
    check(registry.records[registryIndex]?.heroId === heroId && registry.records.filter(row => row.heroId === heroId).length === 1,
      'NORMAL_RELATION', `Hero ${heroId} registry position differs`);
    const rows = providers.get(provider).records;
    for (const [slot, [connectionId, jobId, providerIndex]] of connections.entries()) {
      const sourceField = slot === 0 ? 'JobConnection_ID' : 'UseableJobConnections_ID';
      const provenance = `${provider}#heroId=${heroId}&connectionId=${connectionId}`;
      const expected = { heroId, registryIndex, connectionId, jobId, sourceField, providerIndex, provenance };
      const link = rows[providerIndex];
      const matches = relations.records.filter(row => row.heroId === heroId && row.jobId === jobId);
      check(isDeepStrictEqual(witnesses[index], expected) && matches.length === 1 && matches[0].provenance === provenance
        && link?.heroId === heroId && link.connectionId === connectionId && link.jobId === jobId && link.sourceField === sourceField
        && rows.filter(row => row.heroId === heroId && row.connectionId === connectionId).length === 1,
      'NORMAL_RELATION', `Hero ${heroId} Connection ${connectionId} Normal relation differs`);
      index++;
    }
  }
}

export async function validateNormalJobMasteryRewards(root = process.cwd()) {
  const read = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [owner, pilotBytes, bytes, relations, next, registry, providerEntries] = await Promise.all([
    read(ownerPath), readFile(resolve(root, evidencePath)), readFile(resolve(root, excerptPath)),
    read(relationPath), read(nextEvidencePath), read(registryPath),
    Promise.all(nextGroups.map(async group => [group.provider, await read(group.provider)])),
  ]);
  const evidence = JSON.parse(pilotBytes);
  const providers = new Map(providerEntries);
  keys(owner, ['schemaVersion', 'scope', 'records'], 'SCHEMA', 'Canonical fields differ');
  keys(evidence, ['schemaVersion', 'source', 'targetExcerpt', 'jobRecords', 'propertyEndpoints'], 'SCHEMA', 'Evidence fields differ');
  check(owner.schemaVersion === 1 && evidence.schemaVersion === 1 && owner.scope === scope, 'SCOPE', 'Normal Job scope differs');
  check(isDeepStrictEqual(evidence.source, source)
    && isDeepStrictEqual(evidence.targetExcerpt, { path: excerptPath, sha256: excerptHash })
    && createHash('sha256').update(bytes).digest('hex') === excerptHash, 'SOURCE_PIN', 'Source or Target excerpt pin differs');
  const excerpt = JSON.parse(bytes);
  keys(next, ['schemaVersion', 'source', 'jobRecords', 'normalRelations'], 'SCHEMA', 'Next evidence fields differ');
  check(next.schemaVersion === 1 && isDeepStrictEqual(next.source, source), 'SOURCE_PIN', 'Next source pins differ');
  const pilotIds = jobs.map(([id]) => id);
  const nextIds = nextJobs.map(([id]) => id);
  const ids = [...pilotIds, ...nextIds];
  check(Array.isArray(owner.records) && isDeepStrictEqual(owner.records.map(row => row?.jobId), ids)
    && Array.isArray(evidence.jobRecords) && isDeepStrictEqual(evidence.jobRecords.map(row => row?.fields?.ID), pilotIds)
    && Array.isArray(next.jobRecords) && isDeepStrictEqual(next.jobRecords.map(row => row?.fields?.ID), nextIds),
  'NORMAL_POPULATION', 'Normal Job population or order differs');

  const endpoints = [87, 88, 89, 90, 91, 92].map(ID =>
    ({ sourceArrayIndex: ID, fields: { ID, PropertyModifyType: ID, IsAddType: true } }));
  check(isDeepStrictEqual(evidence.propertyEndpoints, endpoints), 'PROPERTY_ENDPOINT', 'PropertyModifyInfo endpoints differ');
  const propertyIds = new Set(evidence.propertyEndpoints.map(row => row.fields.ID));
  let pairCount = 0;
  for (const [index, [jobId, heroId, connectionId, physical, rank, pairs]] of jobs.entries()) {
    const row = owner.records[index];
    const record = checkJob(row, evidencePath, evidence, index, jobId, physical);
    checkRelation(record.normalRelation, relations, providers.get(providerPath), heroId, connectionId, jobId);
    const matches = excerpt.filter(item => item.ID === jobId);
    check(matches.length === 1, 'JOB_SOURCE', `Job ${jobId} source identity or Rank differs`);
    pairCount += checkRewards(row, record, rank, pairs, propertyIds, matches[0]);
  }
  check(createHash('sha256').update(pilotBytes).digest('hex') === '1e378eff9f31359a4727f2a7188514f0f6484038041c6d85b7ddcf8395978442',
    'SOURCE_PIN', 'Pilot evidence bytes differ');
  check(createHash('sha256').update(JSON.stringify(owner.records.slice(0, jobs.length))).digest('hex')
    === '7e9077e02d18f434dc894a6077839cde38d60abcf45dc628f5b2de4dc5c49018', 'CANONICAL_VALUE', 'Pilot ordered records differ');

  for (const [index, [jobId, physical, rank, pairs]] of nextJobs.entries()) {
    const row = owner.records[jobs.length + index];
    const record = checkJob(row, nextEvidencePath, next, index, jobId, physical);
    pairCount += checkRewards(row, record, rank, pairs, propertyIds);
  }
  checkNextRelations(next.normalRelations, relations, registry, providers);
  return { jobs: owner.records.length, pairs: pairCount };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await validateNormalJobMasteryRewards();
  console.log(`Normal Job mastery raw rewards: PASS (Jobs=${result.jobs}, pairs=${result.pairs})`);
}
