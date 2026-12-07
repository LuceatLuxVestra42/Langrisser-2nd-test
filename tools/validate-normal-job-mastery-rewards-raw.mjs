import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const ownerPath = 'canonical/normal-job-mastery-rewards-raw-internal.v1.json';
const evidencePath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-6-8.v1.json';
const excerptPath = 'evidence/source/configdata/ConfigDataJobInfo.records-hero-5-6-8.json';
const excerptHash = 'c9bae5656a25d040154009b2af545a1582b412f92ecd7ed600b64d86b3460775';
const relationPath = 'canonical/hero-job-relations.v1.json';
const providerPath = 'evidence/source/jobs/hero-job-connection-slice.v1.json';
const scope = 'Ordered ConfigDataJobInfo property ID and value fields for Normal Jobs referenced by Heroes 6 and 8.';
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

function check(condition, code, message) {
  if (!condition) throw new Error(`[${code}] ${message}`);
}

function keys(record, expected, code, label) {
  check(record && typeof record === 'object' && !Array.isArray(record)
    && isDeepStrictEqual(Object.keys(record).sort(), [...expected].sort()), code, label);
}

function rewardsFromSource(fields, target, expected, jobId) {
  const rewards = [];
  const admitted = ['ID', 'Rank'];
  for (let slot = 1; slot <= 3; slot++) {
    const id = `Property${slot}_ID`;
    const value = `Property${slot}_Value`;
    const pair = expected[slot - 1];
    for (const key of [id, value]) {
      check(Object.hasOwn(fields, key) === Boolean(pair) && Object.hasOwn(target, key) === Boolean(pair),
        'FIELD_PRESENCE', `Job ${jobId} field ${key} presence differs`);
    }
    if (!pair) continue;
    check(isDeepStrictEqual([fields[id], fields[value]], pair) && target[id] === fields[id] && target[value] === fields[value],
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

function resolveEvidence(locator, evidence, jobId, index) {
  const prefix = `${evidencePath}#/jobRecords/`;
  const suffix = typeof locator === 'string' && locator.startsWith(prefix) ? locator.slice(prefix.length) : '';
  const position = /^(0|[1-9][0-9]*)$/.test(suffix) ? Number(suffix) : -1;
  const record = evidence.jobRecords[position];
  check(record?.fields?.ID === jobId && position === index, 'EVIDENCE_OWNER', `Job ${jobId} evidence ownership differs`);
  return record;
}

export async function validateNormalJobMasteryRewards(root = process.cwd()) {
  const read = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [owner, evidence, bytes, relations, provider] = await Promise.all([
    read(ownerPath), read(evidencePath), readFile(resolve(root, excerptPath)), read(relationPath), read(providerPath),
  ]);
  keys(owner, ['schemaVersion', 'scope', 'records'], 'SCHEMA', 'Canonical fields differ');
  keys(evidence, ['schemaVersion', 'source', 'targetExcerpt', 'jobRecords', 'propertyEndpoints'], 'SCHEMA', 'Evidence fields differ');
  check(owner.schemaVersion === 1 && evidence.schemaVersion === 1 && owner.scope === scope, 'SCOPE', 'Normal Job scope differs');
  check(isDeepStrictEqual(evidence.source, source)
    && isDeepStrictEqual(evidence.targetExcerpt, { path: excerptPath, sha256: excerptHash })
    && createHash('sha256').update(bytes).digest('hex') === excerptHash, 'SOURCE_PIN', 'Source or Target excerpt pin differs');
  const excerpt = JSON.parse(bytes);
  const ids = jobs.map(([id]) => id);
  check(Array.isArray(owner.records) && isDeepStrictEqual(owner.records.map(row => row?.jobId), ids)
    && Array.isArray(evidence.jobRecords) && isDeepStrictEqual(evidence.jobRecords.map(row => row?.fields?.ID), ids),
  'NORMAL_POPULATION', 'Normal Job population or order differs');

  const endpoints = [87, 88, 89, 90, 91, 92].map(ID =>
    ({ sourceArrayIndex: ID, fields: { ID, PropertyModifyType: ID, IsAddType: true } }));
  check(isDeepStrictEqual(evidence.propertyEndpoints, endpoints), 'PROPERTY_ENDPOINT', 'PropertyModifyInfo endpoints differ');
  const propertyIds = new Set(evidence.propertyEndpoints.map(row => row.fields.ID));
  let pairCount = 0;
  for (const [index, [jobId, heroId, connectionId, physical, rank, pairs]] of jobs.entries()) {
    const row = owner.records[index];
    keys(row, ['jobId', 'rewards', 'provenance'], 'SCHEMA', `Canonical Job ${jobId} fields differ`);
    const record = resolveEvidence(row.provenance, evidence, jobId, index);
    keys(record, ['sourceArrayIndex', 'fields', 'normalRelation'], 'SCHEMA', `Evidence Job ${jobId} fields differ`);
    check(record.sourceArrayIndex === physical, 'JOB_PHYSICAL', `Job ${jobId} physical row differs`);
    checkRelation(record.normalRelation, relations, provider, heroId, connectionId, jobId);
    const matches = excerpt.filter(item => item.ID === jobId);
    check(matches.length === 1 && matches[0].Rank === rank && record.fields.Rank === rank,
      'JOB_SOURCE', `Job ${jobId} source identity or Rank differs`);
    const rewards = rewardsFromSource(record.fields, matches[0], pairs, jobId);
    check(rewards.every((reward, i) => propertyIds.has(reward[`Property${i + 1}_ID`])),
      'PROPERTY_ENDPOINT', `Job ${jobId} Property ID does not resolve`);
    check(isDeepStrictEqual(row.rewards, rewards), 'CANONICAL_VALUE', `Job ${jobId} ordered canonical rewards differ`);
    pairCount += rewards.length;
  }
  return { jobs: owner.records.length, pairs: pairCount };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await validateNormalJobMasteryRewards();
  console.log(`Normal Job mastery raw rewards: PASS (Jobs=${result.jobs}, pairs=${result.pairs})`);
}
