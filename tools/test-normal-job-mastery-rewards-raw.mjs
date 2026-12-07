import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const validator = resolve('tools/validate-normal-job-mastery-rewards-raw.mjs');
const run = cwd => spawnSync(process.execPath, [validator], { cwd, encoding: 'utf8' });
const expectedOutput = 'Normal Job mastery raw rewards: PASS (Jobs=12, pairs=28)';
const actual = run(process.cwd());
assert.ifError(actual.error);
assert.equal(actual.status, 0, actual.stderr);
assert.equal(actual.stdout.trim(), expectedOutput);
console.log(actual.stdout.trim());

const ownerPath = 'canonical/normal-job-mastery-rewards-raw-internal.v1.json';
const evidencePath = 'evidence/source/configdata/normal-job-mastery-rewards-raw-6-8.v1.json';
const providerPath = 'evidence/source/jobs/hero-job-connection-slice.v1.json';
const inputs = [ownerPath, evidencePath, providerPath, 'canonical/hero-job-relations.v1.json',
  'evidence/source/configdata/ConfigDataJobInfo.records-hero-5-6-8.json'];
const ids = [202, 301, 302, 303, 306, 307, 701, 702, 703, 706, 805, 810];
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const owner = await read(ownerPath);
const evidence = await read(evidencePath);
assert.deepEqual(owner.records.map(row => row.jobId), ids);
assert.deepEqual(evidence.jobRecords.map(row => row.fields.ID), ids);
assert.deepEqual(owner.records.map(row => row.rewards.length), [2, 2, 2, 2, 3, 3, 2, 2, 2, 3, 2, 3]);

const fixture = await mkdtemp(join(tmpdir(), 'normal-job-mastery-'));
const save = (path, data) => writeFile(join(fixture, path), JSON.stringify(data));
function rejected(control, diagnostic) {
  const result = run(fixture);
  assert.ifError(result.error);
  assert.equal(result.status, 1, `${control}: invalid checkout was accepted`);
  const first = result.stderr.split('\n').find(line => line.startsWith('Error: '));
  assert.ok(first?.startsWith('Error: ' + diagnostic), `${control}: ${first ?? result.stderr}`);
}

async function mutate(path, original, change, diagnostic) {
  const copy = structuredClone(original);
  change(copy);
  await save(path, copy);
  rejected(diagnostic, diagnostic);
  await save(path, original);
}

try {
  for (const path of inputs) {
    await mkdir(dirname(join(fixture, path)), { recursive: true });
    await copyFile(path, join(fixture, path));
  }

  // Jobs 302 and 303 share reward values but have distinct source rows and Normal connections.
  assert.deepEqual(owner.records[2].rewards, owner.records[3].rewards);
  await mutate(ownerPath, owner, data => { data.records[2] = data.records[3]; },
    '[NORMAL_POPULATION] Normal Job population or order differs');
  await mutate(ownerPath, owner, data => { data.records.splice(2, 1); },
    '[NORMAL_POPULATION] Normal Job population or order differs');
  await mutate(ownerPath, owner, data => {
    data.records[2].provenance = data.records[3].provenance;
  }, '[EVIDENCE_OWNER] Job 302 evidence ownership differs');
  await mutate(evidencePath, evidence, data => {
    data.jobRecords[2].sourceArrayIndex = 192;
  }, '[JOB_PHYSICAL] Job 302 physical row differs');
  await mutate(evidencePath, evidence, data => {
    const target = data.jobRecords[9].fields;
    const other = data.jobRecords[11].fields;
    for (const key of ['Property2_ID', 'Property2_Value', 'Property3_ID', 'Property3_Value']) target[key] = other[key];
  }, '[RAW_ORDER] Job 706 ordered raw pair differs at slot 2');
  for (const replacement of [0, null]) {
    await mutate(evidencePath, evidence, data => {
      data.jobRecords[0].fields.Property3_ID = replacement;
      data.jobRecords[0].fields.Property3_Value = replacement;
    }, '[FIELD_PRESENCE] Job 202 field Property3_ID presence differs');
  }
  for (const [slot, spJob] of [[0, 377], [6, 864]]) {
    await mutate(ownerPath, owner, data => { data.records[slot].jobId = spJob; },
      '[NORMAL_POPULATION] Normal Job population or order differs');
  }
  await mutate(evidencePath, evidence, data => {
    const other = data.jobRecords[3].normalRelation.provenance;
    assert.equal(other, `${providerPath}#heroId=6&connectionId=61`);
    data.jobRecords[2].normalRelation.provenance = other;
  }, '[NORMAL_RELATION] Job 302 Normal relation differs');
  await mutate(ownerPath, owner, data => {
    assert.equal(data.records[0].rewards[0].Property1_Value, 80);
    data.records[0].rewards[0].Property1_Value = 81;
  }, '[CANONICAL_VALUE] Job 202 ordered canonical rewards differ');
  await mutate(evidencePath, evidence, data => {
    data.propertyEndpoints[0].sourceArrayIndex = 88;
  }, '[PROPERTY_ENDPOINT] PropertyModifyInfo endpoints differ');

  for (const path of [ownerPath, evidencePath]) {
    await rm(join(fixture, path));
    const result = run(fixture);
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    const first = result.stderr.split('\n').find(line => line.startsWith('Error: '));
    assert.ok(first?.startsWith('Error: ENOENT:') && first.includes(join(fixture, path)), result.stderr);
    await copyFile(path, join(fixture, path));
  }
} finally {
  await rm(fixture, { recursive: true, force: true });
}
console.log('Normal Job mastery raw rewards tests: PASS (checked-in population, source attribution, field presence and required inputs)');
