import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const source = process.cwd();
const temp = await mkdtemp(join(tmpdir(), 'langrisser-hero-canonicals-'));
const repo = join(temp, 'repo');
await cp(source, repo, { recursive: true, filter: (path) => !path.split('/').includes('.git') });
const generatedBaselineText = await readFile(join(repo, 'generated/hero-slice.v1.json'), 'utf8');

function run() {
  return spawnSync(process.execPath, ['tools/validate-hero-semantic-canonicals.mjs'], { cwd: repo, encoding: 'utf8' });
}
function assertExecution(result, label) {
  if (result.error !== undefined && result.error !== null) {
    throw new Error(`${label}: validator process spawn failed: ${result.error.message}`);
  }
  if (result.signal !== null) {
    throw new Error(`${label}: validator process terminated by signal ${result.signal}`);
  }
  if (!Number.isInteger(result.status)) {
    throw new Error(`${label}: validator process did not return an integer exit status`);
  }
}

function expectFailure(result, label, expectedDiagnostic) {
  assertExecution(result, label);
  if (result.status === 0) throw new Error(`${label}: expected validator rejection`);
  const diagnostic = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
  if (!expectedDiagnostic.test(diagnostic)) {
    throw new Error(`${label}: expected diagnostic ${expectedDiagnostic}; received:\n${diagnostic}`);
  }
}

function expectSuccess(result, label, expectedDiagnostic) {
  assertExecution(result, label);
  if (result.status !== 0) throw new Error(`${label}: expected validator success; received:\n${result.stdout ?? ''}\n${result.stderr ?? ''}`);
  const diagnostic = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
  if (!expectedDiagnostic.test(diagnostic)) {
    throw new Error(`${label}: expected success diagnostic ${expectedDiagnostic}; received:\n${diagnostic}`);
  }
}

function testExpectFailureIntegrity() {
  const targetDiagnostic = /TARGET_REJECTION_FIXTURE/;
  expectFailure({
    error: undefined, signal: null, status: 1, stdout: '',
    stderr: 'TARGET_REJECTION_FIXTURE',
  }, 'helper target-rejection fixture', targetDiagnostic);
  assert.throws(() => expectFailure({
    error: Object.assign(new Error('missing executable'), { code: 'ENOENT' }),
    signal: null, status: null, stdout: '', stderr: '',
  }, 'helper spawn-error fixture', targetDiagnostic), /spawn failed/);
  assert.throws(() => expectFailure({
    error: undefined, signal: 'SIGTERM', status: null, stdout: '', stderr: '',
  }, 'helper signal fixture', targetDiagnostic), /terminated by signal/);
  assert.throws(() => expectFailure({
    error: undefined, signal: null, status: null, stdout: '', stderr: '',
  }, 'helper missing-status fixture', targetDiagnostic), /integer exit status/);
  assert.throws(() => expectFailure({
    error: undefined, signal: null, status: 0, stdout: '',
    stderr: 'TARGET_REJECTION_FIXTURE',
  }, 'helper zero-status fixture', targetDiagnostic), /expected validator rejection/);
  assert.throws(() => expectFailure({
    error: undefined, signal: null, status: 1, stdout: '',
    stderr: 'unrelated validation failed',
  }, 'helper unrelated-diagnostic fixture', targetDiagnostic), /expected diagnostic/);
}

testExpectFailureIntegrity();


async function withJsonMutation(path, change, runTest) {
  const fullPath = join(repo, path);
  const original = await readFile(fullPath, 'utf8');
  try {
    const value = JSON.parse(original);
    change(value);
    await writeFile(fullPath, JSON.stringify(value, null, 2) + '\n');
    await runTest();
  } finally {
    await writeFile(fullPath, original);
  }
}

async function mutateAndExpectFailure(path, change, label, expectedDiagnostic, script = 'tools/validate-hero-semantic-canonicals.mjs') {
  await withJsonMutation(path, change, () => {
    const result = spawnSync(process.execPath, [script], { cwd: repo, encoding: 'utf8' });
    expectFailure(result, label, expectedDiagnostic);
  });
}

try {
  const baseline = run();
  expectSuccess(baseline, 'Hero semantic canonical baseline', /267 playable identities; 1413 relations; 181 selected-slice parity pairs/);
  if (!baseline.stdout.includes('267 playable identities; 1413 relations; 181 selected-slice parity pairs')) throw new Error('baseline must retain 267 identities, 1413 evidence-backed relations, and 181 Full Detail parity pairs');
  await mutateAndExpectFailure('evidence/source/jobs/hero16-job-advancement-direct.v1.json',
    doc => { doc.connections[1].PreJobConnectionList = [161]; }, 'Hero 16 prerequisite source mismatch',
    /Hero 16 Job source fields or locators mismatch/);
  for (const [label, mutate] of [
    ['missing edge', rows => rows.pop()],
    ['duplicate edge', rows => rows.push(rows.at(-1))],
    ['unapproved edge', rows => rows.push({...rows.at(-1), predecessorConnectionId:160})],
    ['successors exchanged', rows => {
      for (const key of ['successorJobId','successorConnectionId']) [rows[6][key],rows[7][key]] = [rows[7][key],rows[6][key]];
    }],
    ['locators exchanged', rows => { [rows[6].sourceLocator,rows[7].sourceLocator] = [rows[7].sourceLocator,rows[6].sourceLocator]; }],
  ]) {
    await mutateAndExpectFailure('canonical/hero-job-advancement-relations.v1.json', doc => mutate(doc.records),
      label, /Direct advancement union differs from source endpoints or locators/);
  }
  const matthewAdvancementSource = 'evidence/source/jobs/hero-job-advancement-normal-matthew.v1.json';
  const advancementSource = 'evidence/source/jobs/hero-job-advancement-normal-3-14-17-34.v1.json';
  // Compare the admitted memberships after the normal semantic validator has checked each owner.
  const [registry, memberships] = await Promise.all([
    'canonical/hero-identities.v1.json', 'canonical/hero-job-relations.v1.json',
  ].map(path => readFile(join(repo, path), 'utf8').then(JSON.parse)));
  for (const [path, expectedHash] of [
    [advancementSource, '67c3e91e902dcc5df73ec49997adeb6307ba8a593408cf1b65b42530d563808c'],
    ['evidence/source/jobs/hero-job-advancement-normal-35-45-47-49-51-66.v1.json', '2ea60900fa722d733c5c5d41b7dde420064625f59a0ef89205d96e327118d269'],
    ['evidence/source/jobs/hero-job-advancement-normal-67-69-89-91-98.v1.json', '3558f5a8d719e79d9f4f35e2e646a284c8969d21f113bbe280ff866b8dca3b67'],
    ['evidence/source/jobs/hero-job-advancement-normal-99-106-108-116-118-127-129-131.v1.json', '5221d9d3edc19b75aa6d305e67b2c6eaa540842f31821713a4378c0477bd65b3'],
    ['evidence/source/jobs/hero-job-advancement-normal-132-148-99161-99173.v1.json', '06cf9a3eba4a26bfa78f89869583eeacd1088a3db97cb8e72b8fb09c981fc851'],
    ['evidence/source/jobs/hero-job-advancement-normal-99174-99203.v1.json', 'b556c46e00b84552e29adb94d71f9631f5772ba2f42d05fea456d01b4c1863e6'],
    ['evidence/source/jobs/hero-job-advancement-normal-99204-99233.v1.json', 'f5137d0f1303d1a243eb779c801d22d024581916356b100e4d66d24994ff8e9c'],
    ['evidence/source/jobs/hero-job-advancement-normal-99234-99263.v1.json', '3a65953e7964245cbaa284921bee99ef47af74c64ce856eb789c4bc569d19ccd'],
    ['evidence/source/jobs/hero-job-advancement-normal-99264-99287.v1.json', '53f92fd297311395d0c6f61b08a964e6cbe613966e17edd2191c7037bf7c9813'],
    [matthewAdvancementSource, 'b16994badc52be080b2b06b1bbb82268ed9ca0134f8e4062d3b6ff8173e268de'],
  ]) {
    const advancementEvidence = JSON.parse(await readFile(join(repo, path), 'utf8'));
    const advancementConnections = new Map(advancementEvidence.connections.map(row => [row.ID, row]));
    const membershipLocators = [];
    for (const hero of advancementEvidence.heroInfo) {
      assert.equal(registry.records[hero.registryIndex].heroId, hero.heroId, 'Advancement registry position mismatch');
      for (const id of [hero.JobConnection_ID, ...hero.UseableJobConnections_ID]) {
        const jobId = advancementConnections.get(id).Job_ID;
        const matches = memberships.records.filter(row => row.heroId === hero.heroId && row.jobId === jobId);
        assert.equal(matches.length, 1, 'Advancement Hero/Job relation mismatch');
        assert.equal(matches[0].provenance.split('#')[1], 'heroId=' + hero.heroId + '&connectionId=' + id,
          'Advancement Hero/Connection attribution mismatch');
        membershipLocators.push(matches[0].provenance);
      }
    }
    assert.equal(createHash('sha256').update(JSON.stringify(membershipLocators)).digest('hex'),
      expectedHash, 'Advancement relation provenance');
  }
  await mutateAndExpectFailure(advancementSource,
    doc => { doc.connections.find(row => row.ID === 35).PreJobConnectionList[0] = 123; },
    'foreign predecessor with the same Job', /Advancement predecessor is outside Hero 3 membership: 35\[0\]=123/);
  await mutateAndExpectFailure(advancementSource,
    doc => { doc.connections.find(row => row.ID === 35).PreJobConnectionList[0] = 34; },
    'wrong predecessor inside Hero membership', /Advancement source slot mismatch: Hero 3 connection 35\[0\] expected 33/);
  await mutateAndExpectFailure(matthewAdvancementSource,
    doc => { doc.connections.find(row => row.ID === 17).PreJobConnectionList[0] = 13; },
    'wrong Normal predecessor for Matthew connection 17', /Advancement source slot mismatch: Hero 1 connection 17\[0\] expected 12/);
  const relationPath = 'canonical/hero-job-relations.v1.json';
  const identityPath = 'canonical/hero-identities.v1.json';
  const identityEvidencePath = 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json';
  const expansionHeroPath = 'evidence/source/configdata/ConfigDataHeroInfo.records-hero-expansion.v1.json';
  const expansionConnectionPath = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-expansion.v1.json';
  const expansionEvidencePath = 'evidence/source/jobs/hero-job-connection-expansion.v1.json';

  const normalRelations = 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json';
  await withJsonMutation(normalRelations, evidence => {
    evidence.heroInfo[0].UseableJobConnections_ID[0] = 182;
    const other = evidence.records.find(row => row.heroId === 18 && row.connectionId === 182);
    Object.assign(evidence.records[1], { connectionId: other.connectionId, recordIndex: other.recordIndex });
  }, () => mutateAndExpectFailure(relationPath, owner => {
    owner.records[218].provenance = normalRelations + '#heroId=17&connectionId=182';
  }, 'shared Job 702 attributed to the wrong Hero connection', /Hero 17 slot 0 connection attribution mismatch/));
  await mutateAndExpectFailure(normalRelations, evidence => {
    evidence.jobInfo = evidence.jobInfo.filter(row => row.ID !== 501);
  }, 'missing root Job 501 physical excerpt', /Job 501 physical excerpt missing/);
  await mutateAndExpectFailure(relationPath, owner => {
    [owner.records[217], owner.records[218]] = [owner.records[218], owner.records[217]];
  }, 'intact root and slot zero exchanged', /Normal relation appended root\/slot order mismatch/);

  const nextNormalRelations = 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json';
  await withJsonMutation(nextNormalRelations, evidence => {
    evidence.heroInfo[0].UseableJobConnections_ID[0] = 311;
    const other = evidence.records.find(row => row.heroId === 31 && row.connectionId === 311);
    Object.assign(evidence.records[1], { connectionId: other.connectionId, recordIndex: other.recordIndex });
  }, () => mutateAndExpectFailure(relationPath, owner => {
    owner.records[247].provenance = nextNormalRelations + '#heroId=22&connectionId=311';
  }, 'shared Job 803 attributed to the wrong Hero connection', /Hero 22 slot 0 connection attribution mismatch/));
  await mutateAndExpectFailure(nextNormalRelations, evidence => {
    evidence.jobInfo = evidence.jobInfo.filter(row => row.ID !== 353);
  }, 'missing Job 353 physical excerpt', /Job 353 physical excerpt missing/);
  await mutateAndExpectFailure(relationPath, owner => {
    const root = owner.records.findIndex(row => row.heroId === 30 && row.jobId === 701);
    const slot = owner.records.findIndex(row => row.heroId === 30 && row.jobId === 702);
    [owner.records[root], owner.records[slot]] = [owner.records[slot], owner.records[root]];
  }, 'Hero 30 root and slot zero exchanged', /New normal relation appended root\/slot order mismatch/);

  const trialNormalRelations = 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json';
  await withJsonMutation(trialNormalRelations, evidence => {
    evidence.heroInfo[0].UseableJobConnections_ID[1] = 421;
    const other = evidence.records.find(row => row.heroId === 42 && row.connectionId === 421);
    Object.assign(evidence.records[2], { connectionId: other.connectionId, recordIndex: other.recordIndex });
  }, () => mutateAndExpectFailure(relationPath, owner => {
    owner.records[304].provenance = trialNormalRelations + '#heroId=41&connectionId=421';
  }, 'shared Job 502 attributed to the wrong Hero connection', /Hero 41 slot 1 connection attribution mismatch/));
  await mutateAndExpectFailure(relationPath, owner => {
    [owner.records[302], owner.records[303]] = [owner.records[303], owner.records[302]];
  }, 'Hero 41 root and slot zero exchanged', /Trial normal relation appended root\/slot order mismatch/);
  await mutateAndExpectFailure(trialNormalRelations, evidence => {
    evidence.jobInfo = evidence.jobInfo.filter(row => row.ID !== 606);
  }, 'missing root Job 606 physical excerpt', /Job 606 physical excerpt missing/);

  const expandedNormalRelations = 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json';
  await withJsonMutation(expandedNormalRelations, evidence => {
    const hero = evidence.heroInfo.find(row => row.heroId === 92);
    hero.UseableJobConnections_ID[2] = 961;
    const original = evidence.records.find(row => row.heroId === 92 && row.connectionId === 923);
    const other = evidence.records.find(row => row.heroId === 96 && row.connectionId === 961);
    Object.assign(original, { connectionId: other.connectionId, recordIndex: other.recordIndex });
  }, () => mutateAndExpectFailure(relationPath, owner => {
    const row = owner.records.find(row => row.heroId === 92 && row.jobId === 702);
    row.provenance = expandedNormalRelations + '#heroId=92&connectionId=961';
  }, 'Hero 92 shared Job 702 attributed to the wrong Hero connection', /Hero 92 slot 2 connection attribution mismatch/));
  await mutateAndExpectFailure(relationPath, owner => {
    [owner.records[464], owner.records[465]] = [owner.records[465], owner.records[464]];
  }, 'Hero 80 root and slot zero exchanged', /Next normal relation appended root\/slot order mismatch/);
  await mutateAndExpectFailure(expandedNormalRelations, evidence => {
    evidence.jobInfo = evidence.jobInfo.filter(row => row.ID !== 109);
  }, 'missing Job 109 physical excerpt', /Job 109 physical excerpt missing/);

  const finalNormalRelations = 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json';
  await withJsonMutation(finalNormalRelations, evidence => {
    evidence.heroInfo.find(row => row.heroId === 113).UseableJobConnections_ID[0] = 1162;
    const row = evidence.records.find(row => row.heroId === 113 && row.connectionId === 1131);
    Object.assign(row, { connectionId: 1162, recordIndex: 649 });
  }, () => mutateAndExpectFailure(relationPath, owner => {
    owner.records.find(row => row.heroId === 113 && row.jobId === 702).provenance = finalNormalRelations + '#heroId=113&connectionId=1162';
  }, 'Hero 113 shared Job 702 attribution', /Hero 113 slot 0 connection attribution mismatch/));
  await mutateAndExpectFailure(relationPath, owner => {
    [owner.records[620], owner.records[621]] = [owner.records[621], owner.records[620]];
  }, 'Hero 113 root and slot exchanged', /Normal 113–144 relation appended root\/slot order mismatch/);
  await mutateAndExpectFailure(finalNormalRelations, evidence => {
    evidence.jobInfo = evidence.jobInfo.filter(row => row.ID !== 739);
  }, 'missing Job 739 physical excerpt', /Job 739 physical excerpt missing/);

  const nextCohortRelations = 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json';
  await withJsonMutation(nextCohortRelations, evidence => {
    evidence.heroInfo.find(row => row.heroId === 145).UseableJobConnections_ID[0] = 991642;
    const row = evidence.records.find(row => row.heroId === 145 && row.connectionId === 1451);
    Object.assign(row, { connectionId: 991642, recordIndex: 833 });
  }, () => mutateAndExpectFailure(relationPath, owner => {
    owner.records.find(row => row.heroId === 145 && row.jobId === 202).provenance = nextCohortRelations + '#heroId=145&connectionId=991642';
  }, 'Hero 145 shared Job 202 attribution', /Hero 145 slot 0 connection attribution mismatch/));
  await mutateAndExpectFailure(relationPath, owner => {
    [owner.records[786], owner.records[787]] = [owner.records[787], owner.records[786]];
  }, 'Hero 145 root and slot exchanged', /Normal 145–99186 relation appended root\/slot order mismatch/);
  await mutateAndExpectFailure(nextCohortRelations, evidence => {
    evidence.jobInfo = evidence.jobInfo.filter(row => row.ID !== 623);
  }, 'missing Job 623 physical excerpt', /Job 623 physical excerpt missing/);
  await mutateAndExpectFailure(nextCohortRelations, evidence => {
    evidence.jobEndpoints.find(row => row.jobId === 1103).provenance = 'evidence/source/jobs/hero-job-connection-presentation-hero-60.v1.json#/inspectedSourceRows/jobInfo/5/ID';
  }, 'Job 1103 later provider', /Normal relation Job endpoint position or provenance mismatch/);

  const jobRel30DRelations = 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json';
  await withJsonMutation(jobRel30DRelations, evidence => {
    evidence.heroInfo.find(row => row.heroId === 99187).UseableJobConnections_ID[1] = 991881;
    const row = evidence.records.find(row => row.heroId === 99187 && row.connectionId === 991872);
    Object.assign(row, { connectionId: 991881, recordIndex: 956 });
  }, () => mutateAndExpectFailure(relationPath, owner => {
    owner.records.find(row => row.heroId === 99187 && row.jobId === 702).provenance = jobRel30DRelations + '#heroId=99187&connectionId=991881';
  }, 'Hero 99187 shared Job 702 attribution', /Hero 99187 slot 1 connection attribution mismatch/));
  await mutateAndExpectFailure(relationPath, owner => {
    [owner.records[941], owner.records[942]] = [owner.records[942], owner.records[941]];
  }, 'Hero 99187 root and slot exchanged', /Normal 99187–99216 relation appended root\/slot order mismatch/);
  await mutateAndExpectFailure(jobRel30DRelations, evidence => {
    evidence.jobInfo = evidence.jobInfo.filter(row => row.ID !== 752);
  }, 'missing Job 752 physical excerpt', /Job 752 physical excerpt missing/);
  await mutateAndExpectFailure(jobRel30DRelations, evidence => {
    evidence.jobEndpoints.find(row => row.jobId === 1103).provenance = 'evidence/source/jobs/hero-job-connection-presentation-hero-60.v1.json#/inspectedSourceRows/jobInfo/5/ID';
  }, 'Job 1103 later provider', /Normal relation Job endpoint position or provenance mismatch/);

  const jobRel30ERelations = 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json';
  await withJsonMutation(jobRel30ERelations, evidence => {
    evidence.heroInfo.find(row => row.heroId === 99217).JobConnection_ID = 992330;
    const row = evidence.records.find(row => row.heroId === 99217 && row.connectionId === 992170);
    Object.assign(row, { connectionId: 992330, recordIndex: 1177 });
  }, () => mutateAndExpectFailure(relationPath, owner => {
    owner.records.find(row => row.heroId === 99217 && row.jobId === 201).provenance = jobRel30ERelations + '#heroId=99217&connectionId=992330';
  }, 'Hero 99217 shared Job 201 attribution', /Hero 99217 root connection attribution mismatch/));
  await mutateAndExpectFailure(relationPath, owner => {
    [owner.records[1094], owner.records[1095]] = [owner.records[1095], owner.records[1094]];
  }, 'Hero 99217 root and slot exchanged', /Normal 99217–99246 relation appended root\/slot order mismatch/);
  await mutateAndExpectFailure(jobRel30ERelations, evidence => {
    evidence.jobInfo = evidence.jobInfo.filter(row => row.ID !== 136);
  }, 'missing Job 136 physical excerpt', /Job 136 physical excerpt missing/);
  await mutateAndExpectFailure(jobRel30ERelations, evidence => {
    evidence.jobEndpoints.find(row => row.jobId === 702).provenance = 'evidence/source/jobs/hero-job-connection-presentation-hero-13.v1.json#/inspectedSourceRows/jobInfo/2/ID';
  }, 'Job 702 later provider', /Normal relation Job endpoint position or provenance mismatch/);

  const jobRel30FRelations = 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json';
  await withJsonMutation(jobRel30FRelations, evidence => {
    evidence.heroInfo.find(row => row.heroId === 99253).JobConnection_ID = 992330;
    const row = evidence.records.find(row => row.heroId === 99253 && row.connectionId === 992530);
    Object.assign(row, { connectionId: 992330, recordIndex: 1177 });
  }, () => mutateAndExpectFailure(relationPath, owner => {
    owner.records.find(row => row.heroId === 99253 && row.jobId === 201).provenance = jobRel30FRelations + '#heroId=99253&connectionId=992330';
  }, 'Hero 99253 shared Job 201 attribution', /Hero 99253 root connection attribution mismatch/));
  await mutateAndExpectFailure(relationPath, owner => {
    [owner.records[1234], owner.records[1235]] = [owner.records[1235], owner.records[1234]];
  }, 'Hero 99247 root and slot exchanged', /Normal 99247–99276 relation appended root\/slot order mismatch/);
  await mutateAndExpectFailure(jobRel30FRelations, evidence => {
    evidence.jobInfo = evidence.jobInfo.filter(row => row.ID !== 139);
  }, 'missing Job 139 physical excerpt', /Job 139 physical excerpt missing/);
  await mutateAndExpectFailure(jobRel30FRelations, evidence => {
    evidence.jobEndpoints.find(row => row.jobId === 201).provenance = 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json#/inspectedSourceRows/jobInfo/4/ID';
  }, 'Job 201 later provider', /Normal relation Job endpoint position or provenance mismatch/);

  await mutateAndExpectFailure(identityEvidencePath, (doc) => { doc.records = doc.records.filter((row) => row.ID !== 1); }, 'playable identity source missing', /playable Hero identity manifest\/source pin drift/);
  await mutateAndExpectFailure(identityPath, (doc) => { doc.records.push({ heroId: 999999, provenance: identityEvidencePath + '#ID=999999' }); }, 'unexpected extra Hero ID', /Hero 999999 identity evidence locator\/value mismatch/);
  await mutateAndExpectFailure(identityPath, (doc) => { doc.records[1].heroId = doc.records[0].heroId; }, 'duplicate heroId', /malformed or duplicate Hero ID \d+/);
  await mutateAndExpectFailure(identityPath, (doc) => { doc.records[0].heroId = 'not-an-id'; }, 'malformed Hero ID', /malformed or duplicate Hero ID not-an-id/);
  await mutateAndExpectFailure(identityPath, (doc) => { doc.records[0].provenance = identityEvidencePath + '#ID=999'; }, 'provenance locator mismatch', /Hero 1 identity evidence locator\/value mismatch/);
  await mutateAndExpectFailure(identityPath, (doc) => { doc.records[0].displayName = 'unexpected'; }, 'unsupported canonical field', /Hero identity 1 has unexpected or missing fields/);
  await mutateAndExpectFailure(identityPath, (doc) => { delete doc.records[0].provenance; }, 'missing Hero identity provenance', /Hero identity 1 has unexpected or missing fields/);
  await mutateAndExpectFailure(identityPath, (doc) => { doc.records = doc.records.filter((row) => row.heroId !== 1); }, 'missing playable Hero identity', /Hero identity count differs from the playable source identity scope/);

  await mutateAndExpectFailure(relationPath, (doc) => { doc.records[0].heroId = 999999; }, 'relation Hero absent from identity owner', /relation Hero 999999 has no canonical identity/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records[0].jobId = 999999; }, 'unsupported Job ID', /relation Job 999999 has no preserved JobInfo evidence/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records[1] = { ...doc.records[0] }; }, 'duplicate Hero/Job pair', /duplicate Hero→Job relation pair/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records[0].jobId = 368; }, 'relation pair mutation', /relation pair\/evidence locator mismatch for 1:368/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records.push({ heroId: 15, jobId: 368, provenance: 'evidence/not-authorized.json#record=1' }); }, 'identity expansion must not expand Hero→Job relations', /relation pair\/evidence locator mismatch for 15:368/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records.find((row) => row.heroId === 1 && row.jobId === 262).provenance = 'evidence/wrong.json#record=1'; }, 'relation provenance mismatch', /relation pair\/evidence locator mismatch for 1:262/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records.find((row) => row.heroId === 15 && row.jobId === 802).jobId = 803; }, 'Hero 15 inherited relation endpoint mismatch', /relation pair\/evidence locator mismatch for 15:803/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records.find((row) => row.heroId === 15 && row.jobId === 811).provenance = 'evidence/wrong.json#record=1'; }, 'Hero 15 inherited relation provenance mismatch', /relation pair\/evidence locator mismatch for 15:811/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records = doc.records.filter((row) => !(row.heroId === 15 && row.jobId === 707)); }, 'missing Hero 15 inherited relation', /Hero→Job relation count differs from the current evidence-backed scope/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records = doc.records.filter((row) => !(row.heroId === 5 && row.jobId === 817)); }, 'missing selected relation', /Hero→Job relation count differs from the current evidence-backed scope/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records = doc.records.filter((row) => !(row.heroId === 6 && row.jobId === 377)); }, 'missing SP relation', /Hero→Job relation count differs from the current evidence-backed scope/);

  await mutateAndExpectFailure(expansionHeroPath, (doc) => { doc.find((row) => row.ID === 28).JobConnection_ID = 999999; }, 'expansion HeroInfo explicit connection corruption', /expansion connection ID set differs from HeroInfo refs/);
  await mutateAndExpectFailure(expansionConnectionPath, (doc) => { doc.find((row) => row.ID === 280).Job_ID = 999999; }, 'expansion JobConnectionInfo target corruption', /expansion JobInfo ID set differs from JobConnectionInfo targets/);
  await mutateAndExpectFailure(expansionEvidencePath, (doc) => { doc.records.find((row) => row.heroId === 28 && row.connectionId === 280).jobInfoLocator = 'evidence/source/configdata/ConfigDataJobInfo.records-hero-expansion.v1.json#ID=999999'; }, 'expansion provenance locator corruption', /expansion source locator mismatch for 28:280/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records = doc.records.filter((row) => !(row.heroId === 28 && row.jobId === 1101)); }, 'missing additive expansion relation', /Hero→Job relation count differs from the current evidence-backed scope/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records.find((row) => row.heroId === 53 && row.jobId === 426).provenance = 'evidence/wrong.json#heroId=53'; }, 'Hero 53 SP provenance protection', /relation pair\/evidence locator mismatch for 53:426/);

  const batch5Path = 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json';
  await mutateAndExpectFailure(batch5Path, (doc) => { doc.records.find((row) => row.heroId === 9 && row.connectionId === 91).jobId = 999999; },
    'batch 5 explicit connection target corruption', /batch 5 explicit source join mismatch 9:91/);
  await mutateAndExpectFailure(relationPath, (doc) => { doc.records = doc.records.filter((row) => !(row.heroId === 89 && row.jobId === 219)); },
    'missing batch 5 relation', /Hero→Job relation count differs from the current evidence-backed scope/);

  const hero15JobPath = 'evidence/source/jobs/hero-job-connection-hero-15-inherited.v1.json';
  await mutateAndExpectFailure(hero15JobPath, (doc) => { doc.claims.heroFieldToConnection = 'A'; },
    'Hero 15 inherited evidence class boundary corruption', /Hero 15 inherited Job evidence source\/validation boundary drift/);
  await mutateAndExpectFailure(hero15JobPath, (doc) => { doc.selectedRelations[0].jobId = 999999; },
    'Hero 15 inherited endpoint claim corruption', /Hero 15 inherited Job claim set drift/);
  await mutateAndExpectFailure(hero15JobPath, (doc) => { doc.selectedRelations[0].connectionId = 151; },
    'Hero 15 duplicate source connection claim', /Hero 15 inherited Job claim set drift/);
  await mutateAndExpectFailure(hero15JobPath, (doc) => { doc.jobInfoRecordIdsInspected[0].ID = 999999; },
    'Hero 15 missing exact JobInfo endpoint evidence', /Hero 15 pinned JobInfo source record ID set drift/);
  await mutateAndExpectFailure(hero15JobPath, (doc) => { doc.source.files['ConfigDataJobConnectionInfo.json'].blobSha1 = '0000000000000000000000000000000000000000'; },
    'Hero 15 source Blob pin corruption', /Hero 15 inherited Job evidence source\/validation boundary drift/);

  const selectedPath = 'canonical/heroes.v1.json';
  await mutateAndExpectFailure(selectedPath, (doc) => { doc.records.find((row) => row.id === 5).jobConnections[0].jobId = 999999; }, 'selected-slice parity mutation', /selected slice relation 5:999999 is absent from the general relation owner/);
  await mutateAndExpectFailure(selectedPath, (doc) => { doc.records.find((row) => row.id === 28).jobConnections[0].jobId = 999999; }, 'expanded selected-slice parity mutation', /selected slice relation 28:999999 is absent from the general relation owner/);

  const relationDoc = JSON.parse(await readFile(join(repo, relationPath), 'utf8'));
  for (const jobId of [1220, 20243, 20707]) {
    if (!relationDoc.records.some((row) => row.jobId === jobId)) throw new Error(`status-only Job ${jobId} missing from relation owner`);
  }
  const localizationPath = join(repo, 'canonical/job-localizations-ko.v1.json');
  const originalLocalization = await readFile(localizationPath, 'utf8');
  try {
    await writeFile(localizationPath, '{}\n');
    const independent = run();
    expectSuccess(independent, 'Hero→Job localization independence', /Hero semantic canonicals: PASS/);
  } finally {
    await writeFile(localizationPath, originalLocalization);
  }

  const rarityValidation = spawnSync(process.execPath, ['tools/validate.mjs'], { cwd: repo, encoding: 'utf8' });
  assertExecution(rarityValidation, 'Hero Rarity ownership validation');
  if (rarityValidation.status !== 0) throw new Error(`Hero Rarity ownership validation failed:\n${rarityValidation.stdout ?? ''}\n${rarityValidation.stderr ?? ''}`);
  const generatedRarityText = await readFile(join(repo, 'generated/hero-slice.v1.json'), 'utf8');
  assert.equal(generatedRarityText, generatedBaselineText,
    'off-slice Rarity changes must not alter the current Generated Hero consumer');
  const generatedRarity = JSON.parse(generatedRarityText);
  assert.deepEqual(generatedRarity.heroes.map((hero) => hero.id), [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 25, 26, 27, 28, 29, 32, 33, 37, 40, 52, 53, 55, 56, 60, 67, 89],
    'off-slice Rarity Canonical records must not expand Generated Hero population');
  assert.equal(generatedRarity.heroes.some((hero) => hero.id === 15), false, 'Hero 15 Rarity admission must not publish Minimal Detail');
  await mutateAndExpectFailure('evidence/source/hero-rarity-hero16.v1.json', doc => { doc.record.Rank = 4; },
    'Hero 16 source Rank mismatch', /Hero 16 rarity source or endpoint mismatch/, 'tools/validate.mjs');
  const hero15RarityEvidencePath = 'evidence/source/hero-rarity-hero15-inherited.v1.json';
  await mutateAndExpectFailure(hero15RarityEvidencePath, (doc) => { doc.records[0].rank = 3; },
    'Hero 15 rank mismatch rejected by required validation entry point', /Hero 15 inherited rarity Claim or boundary drift/, 'tools/validate.mjs');
  await mutateAndExpectFailure(hero15RarityEvidencePath, (doc) => { doc.records[0].validationLocator = 'data/validation/other.json#heroId=15'; },
    'Hero 15 provenance locator mismatch rejected by required validation entry point', /Hero 15 inherited rarity Claim or boundary drift/, 'tools/validate.mjs');
  await mutateAndExpectFailure(hero15RarityEvidencePath, (doc) => { doc.records[0].heroId = 14; },
    'Hero 15 supplemental evidence cannot collide with existing Canonical ID', /Hero 15 inherited rarity Claim or boundary drift/, 'tools/validate.mjs');
  await mutateAndExpectFailure('canonical/hero-rarities.v1.json', (doc) => { doc.records.find((row) => row.heroId === 15).heroId = 999999; },
    'unknown Hero 15 rarity endpoint rejected by required validation entry point', /Hero rarity canonical scope drift/, 'tools/validate.mjs');
  await mutateAndExpectFailure('canonical/hero-rarities.v1.json', (doc) => { doc.records.push(structuredClone(doc.records.find((row) => row.heroId === 15))); },
    'duplicate Hero 15 rarity endpoint rejected by required validation entry point', /Hero rarity canonical scope drift/, 'tools/validate.mjs');
  for (const [change, label, command, diagnostic] of [
    [(doc) => { doc.records.push({ ...doc.records[0] }); }, 'duplicate Hero Rarity rejected', 'tools/generate.mjs', /Duplicate Hero rarity for Hero 5/],
    [(doc) => { doc.records[7].heroId = 999999; }, 'unknown Hero Rarity identity endpoint rejected', 'tools/generate.mjs', /Hero rarity references unknown Hero identity 999999/],
    [(doc) => { doc.records[7].rankId = 99; }, 'Hero Rarity source Rank mismatch rejected', 'tools/validate.mjs', /rarity rank differs from its supported HeroInfo.Rank claim/],
    [(doc) => { doc.records[7].label = 'SSR'; }, 'Hero Rarity label mismatch rejected', 'tools/validate.mjs', /rarity label differs from RankInfo.Desc/],
    [(doc) => { doc.records[7].provenance.rank = 'evidence/wrong.json#ID=1'; }, 'Hero Rarity provenance mismatch rejected', 'tools/validate.mjs', /rarity provenance locator drift/],
  ]) {
    const fullPath = join(repo, 'canonical/hero-rarities.v1.json');
    const original = await readFile(fullPath, 'utf8');
    try {
      const doc = JSON.parse(original);
      change(doc);
      await writeFile(fullPath, `${JSON.stringify(doc, null, 2)}\n`);
      const result = spawnSync(process.execPath, [command], { cwd: repo, encoding: 'utf8' });
      expectFailure(result, label, diagnostic);
    } finally {
      await writeFile(fullPath, original);
    }
  }

  await mutateAndExpectFailure('evidence/source/hero-rarity-17-18-20-21-30.v1.json', doc => {
    doc.records[0].rankLocator = '#/17/Rank';
  }, 'adjacent source locator', /Hero 17 base rarity source locator mismatch/, 'tools/validate.mjs');
  await mutateAndExpectFailure('canonical/hero-rarities.v1.json', doc => {
    doc.records.find(row => row.heroId === 17).provenance.rank = doc.records.find(row => row.heroId === 18).provenance.rank;
  }, 'adjacent Owner provenance', /Hero 17 base rarity Owner attribution mismatch/, 'tools/validate.mjs');
  await mutateAndExpectFailure('evidence/source/hero-rarity-31-34-35-36-38-39-49-51-54-57.v1.json', doc => {
    const a = doc.records.find(row => row.ID === 34), b = doc.records.find(row => row.ID === 54);
    [a.Rank, b.Rank] = [b.Rank, a.Rank];
  }, 'swapped source Rank values', /Hero 34 source Rank expected 3, actual 4/, 'tools/validate.mjs');

  await mutateAndExpectFailure('evidence/source/hero-rarity-thirty-batch.v1.json', doc => {
    doc.records[0].Rank = 3;
  }, 'Hero 101 wrong numeric source Rank', /Hero 101 source Rank expected 4, actual 3/, 'tools/validate.mjs');
  await mutateAndExpectFailure('canonical/hero-rarities.v1.json', doc => {
    doc.records.find(row => row.heroId === 101).provenance.rank = doc.records.find(row => row.heroId === 99161).provenance.rank;
  }, 'cross-Hero excerpt pointer', /Hero 101 rarity Owner rank attribution mismatch/, 'tools/validate.mjs');
  await mutateAndExpectFailure('evidence/source/hero-rarity-twenty-and-thirty-one-subset.v1.json', doc => {
    const a = doc.records.find(row => row.ID === 59);
    const b = doc.records.find(row => row.ID === 99167);
    [a.Rank, b.Rank] = [b.Rank, a.Rank];
  }, 'cross-Hero source Ranks', /Hero 59 source Rank expected 4, actual 3/, 'tools/validate.mjs');
  await mutateAndExpectFailure('canonical/hero-rarities.v1.json', doc => {
    doc.records.find(row => row.heroId === 58).provenance.rank = doc.records.find(row => row.heroId === 99167).provenance.rank;
  }, 'cross-batch source pointer', /Hero 58 rarity Owner rank attribution mismatch/, 'tools/validate.mjs');
  await mutateAndExpectFailure('evidence/source/hero-rarity-99197-and-forty-batch.v1.json', doc => {
    const a = doc.records.find(row => row.ID === 99197);
    const b = doc.records.find(row => row.ID === 99225);
    [a.Rank, b.Rank] = [b.Rank, a.Rank];
  }, 'swapped Rank on two three-star Heroes', /Hero 99197 source Rank expected 4, actual 6/, 'tools/validate.mjs');
  await mutateAndExpectFailure('canonical/hero-rarities.v1.json', doc => {
    doc.records.find(row => row.heroId === 99225).provenance.label = doc.records.find(row => row.heroId === 99197).provenance.label;
  }, 'LLR label provenance points to SSR', /Hero 99225 rarity Owner label attribution mismatch/, 'tools/validate.mjs');
  const indexOnlyExcerpt = 'evidence/source/hero-rarity-index-only-batch-1.v1.json';
  const rarityOwner = 'canonical/hero-rarities.v1.json';
  await mutateAndExpectFailure(indexOnlyExcerpt, doc => { doc.records.find(row => row.ID === 22).ID = 19; },
    'duplicate index-only excerpt ID', /excerpt duplicate Hero 19 at position 1, expected 22/, 'tools/validate.mjs');
  await mutateAndExpectFailure(indexOnlyExcerpt, doc => { doc.records.find(row => row.ID === 19).rankLocator = '#/21/Rank'; },
    'adjacent index-only source locator', /source locator mismatch for Hero 19/, 'tools/validate.mjs');
  await mutateAndExpectFailure(indexOnlyExcerpt, doc => {
    const a = doc.records.find(row => row.ID === 19), b = doc.records.find(row => row.ID === 69);
    [a.Rank, b.Rank] = [b.Rank, a.Rank];
  }, 'swapped index-only source Ranks', /Hero 19 source Rank expected 2, actual 4/, 'tools/validate.mjs');
  await mutateAndExpectFailure(rarityOwner, doc => {
    doc.records.find(row => row.heroId === 19).provenance.rank = doc.records.find(row => row.heroId === 22).provenance.rank;
  }, 'index-only Owner points at another excerpt row', /Owner rank attribution mismatch for Hero 19/, 'tools/validate.mjs');
  await mutateAndExpectFailure(indexOnlyExcerpt, doc => { doc.rankInfo.definitions.find(row => row.ID === 2).ID = 99; },
    'wrong excerpt definition ID', /RankInfo definition mismatch for Rank 2/, 'tools/validate.mjs');
  await mutateAndExpectFailure('evidence/source/configdata/ConfigDataRankInfo.json', doc => { doc[2].ID = 99; },
    'wrong retained definition ID', /RankInfo definition mismatch for Rank 2/, 'tools/validate.mjs');
  await mutateAndExpectFailure(rarityOwner, doc => { doc.records.find(row => row.heroId === 22).heroId = 19; },
    'duplicate index-only Owner ID', /canonical scope drift at position \d+: expected Hero 22, actual 19/, 'tools/validate.mjs');
  const remainingExcerpt = 'evidence/source/hero-rarity-index-only-batch-2.v1.json';
  await mutateAndExpectFailure(remainingExcerpt, doc => {
    const a = doc.records.find(row => row.ID === 99200), b = doc.records.find(row => row.ID === 99232);
    [a.Rank, b.Rank] = [b.Rank, a.Rank];
  }, 'swapped SSR and LLR source Ranks', /Hero 99200 source Rank expected 4, actual 6/, 'tools/validate.mjs');
  await mutateAndExpectFailure(remainingExcerpt, doc => { doc.records[0].rankLocator = '#/183/Rank'; },
    'neighboring Hero Rank locator', /source locator mismatch for Hero 99200/, 'tools/validate.mjs');
  await mutateAndExpectFailure(rarityOwner, doc => {
    const a = doc.records.find(row => row.heroId === 99200), b = doc.records.find(row => row.heroId === 99201);
    [a.provenance.rank, b.provenance.rank] = [b.provenance.rank, a.provenance.rank];
  }, 'swapped same-rank Owner provenance', /Owner rank attribution mismatch for Hero 99200/, 'tools/validate.mjs');
  await mutateAndExpectFailure(remainingExcerpt, doc => { doc.records[1] = structuredClone(doc.records[0]); },
    'duplicate remaining excerpt row', /excerpt duplicate Hero 99200 at position 1, expected 99201/, 'tools/validate.mjs');
  await mutateAndExpectFailure(rarityOwner, doc => { doc.records.find(row => row.heroId === 99201).heroId = 99200; },
    'duplicate remaining Owner ID', /canonical scope drift at position \d+: expected Hero 99201, actual 99200/, 'tools/validate.mjs');
  await mutateAndExpectFailure(remainingExcerpt, doc => { doc.rankInfo.definitions.find(row => row.ID === 6).Desc = 'SSR'; },
    'LLR excerpt definition mislabeled SSR', /RankInfo definition mismatch for Rank 6/, 'tools/validate.mjs');
  const factionRelationTests = spawnSync(process.execPath, ['tools/test-hero-faction-relations.mjs'], { cwd: repo, encoding: 'utf8' });
  assertExecution(factionRelationTests, 'Hero–Faction relation regression tests');
  if (factionRelationTests.status !== 0) throw new Error(`Hero–Faction relation regression tests failed:\n${factionRelationTests.stdout ?? ''}\n${factionRelationTests.stderr ?? ''}`);

  process.stdout.write('Hero semantic canonical tests: PASS (playable identity source/canonical negatives, Hero Rarity sources and per-Hero provenance, 1413 Hero→Job relations including the selected Hero 16 pair, 181-pair Full Detail parity, inherited evidence negatives, status-only Jobs, localization independence)\n');
} finally {
  await rm(temp, { recursive: true, force: true });
}

await import('./test-hero-biography-introduction-references.mjs');

await import('./test-hero-final-job-base-mobility.mjs');

const recovery = spawnSync('python3', ['-I', '-B', 'tools/verify-public-byte-parity.py', 'test-recovery'],
  { cwd: source, encoding: 'utf8' });
expectSuccess(recovery, 'Public byte recovery integration', /Recovery 417 integration: PASS/);
process.stdout.write(recovery.stdout);
