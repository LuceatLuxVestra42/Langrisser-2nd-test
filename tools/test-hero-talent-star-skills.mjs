import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const source = process.cwd();
const temp = await mkdtemp(join(tmpdir(), 'hero-talent-star-skills-'));
const repo = join(temp, 'repo');
const run = (cwd = repo) => spawnSync(process.execPath, ['tools/validate-hero-talent-star-skills.mjs'], { cwd, encoding: 'utf8' });
const assertPass = (result, label) => {
  if (result.error || result.signal || result.status !== 0) throw new Error(`${label} failed: ${result.error?.message || result.signal || result.stderr}`);
  assert.match(result.stdout, /relations=17/);
};
const assertReject = (result, label, pattern) => {
  if (result.error || result.signal || result.status === 0) throw new Error(`${label} was unexpectedly accepted: ${result.error?.message || result.stdout}`);
  assert.match(`${result.stdout}\n${result.stderr}`, pattern, label);
};
async function mutateJson(path, mutate, label, pattern) {
  const full = join(repo, path);
  const original = await readFile(full, 'utf8');
  try {
    const value = JSON.parse(original);
    mutate(value);
    await writeFile(full, `${JSON.stringify(value, null, 2)}\n`);
    assertReject(run(), label, pattern);
  } finally {
    await writeFile(full, original);
  }
}

const internalCanonical = 'canonical/hero-talent-star-skills-internal.v1.json';
const internalEvidence = 'evidence/source/hero-talent-star-skills-internal-5-7.v1.json';
const assertInternalCoverage = result => {
  assertPass(result, 'candidate talent CLI');
  const packets = result.stdout.trim().split('\n').filter(line => line.startsWith('Internal Normal talent:'));
  assert.deepEqual(packets, [`Internal Normal talent: PASS (Heroes=2, relations=9) ${internalCanonical} ${internalEvidence}`], 'Required internal Normal talent packet');
};
try {
  assertInternalCoverage(run(source));
  const checkedIn = JSON.parse(await readFile(join(source, internalCanonical), 'utf8'));
  assert.deepEqual(checkedIn.records.map(({ heroId, star, skillId }) => [heroId, star, skillId]), [
    [5, 2, 3247], [5, 3, 3249], [5, 4, 3251], [5, 5, 3253], [5, 6, 3255],
    [7, 3, 3029], [7, 4, 3030], [7, 5, 3031], [7, 6, 3032],
  ]);
  await cp(source, repo, { recursive: true, filter: (path) => !path.split('/').includes('.git') });
  assertInternalCoverage(run());
  const c = 'canonical/hero-talent-star-skills.v1.json';
  const e = 'evidence/source/hero-talent-star-skills.v1.json';
  const r = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-5-6-8.json';
  await mutateJson(c, (v) => { v.records.pop(); }, 'missing relation', /\[CANONICAL\]/);
  await mutateJson(c, (v) => { v.records[11] = { ...v.records[0] }; }, 'duplicate Hero/star', /\[CANONICAL\].*duplicate/);
  await mutateJson(c, (v) => { v.records[0].skillId = 9999; }, 'wrong Skill ID', /\[CANONICAL\].*mismatch/);
  await mutateJson(c, (v) => { v.records[0].heroId = 999; }, 'unregistered Hero endpoint', /\[SCOPE\]|\[ENDPOINT\]/);
  await mutateJson(c, (v) => { v.records[0].star = 7; }, 'out-of-range star', /\[SCOPE\]/);
  await mutateJson(e, (v) => { v.claims[0].star = 0; }, 'array index out of range', /\[SCOPE\]/);
  await mutateJson(r, (v) => { v.find((row) => row.ID === 60).TalentSkill_IDs[3] = 7777; }, 'source array differs from admitted projection', /\[SOURCE\].*mismatch/);
  await mutateJson(r, (v) => { v.find((row) => row.ID === 61).TalentSkill_IDs[3] = 7777; }, 'JobConnection arrays disagree', /\[SOURCE\].*mismatch/);
  await mutateJson(c, (v) => { v.records[0].provenance = 'evidence/source/other.json#heroId=6&star=3'; }, 'invalid provenance locator', /\[PROVENANCE\]/);
  await mutateJson(e, (v) => { v.selectionRule.frozenParity.role = 'INITIAL_RULE_VALIDATION'; }, 'Stage 7 mislabeled as rule origin', /\[PROVENANCE\]/);
  await mutateJson(e, (v) => { v.claims[0].selectionRuleLocator = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-5-6-8.json#ID=60'; }, 'array evidence substituted for interpretation evidence', /\[PROVENANCE\]/);
  await mutateJson(e, (v) => { v.sourceArrays.records[0].field = 'Skill_IDs'; }, 'wrong source field', /\[SOURCE\]/);
  await mutateJson(e, (v) => { v.claims[0].sourceArrayLocators.pop(); }, 'incomplete connection array provenance', /\[PROVENANCE\]/);
  const h15 = 'evidence/source/configdata/ConfigDataHeroInfo.records-hero-15-talent.v1.json';
  const j15 = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-15-talent.v1.json';
  const rel15 = 'evidence/source/jobs/hero-job-connection-hero-15-inherited.v1.json';
  await mutateJson(j15, (v) => { v[0].TalentSkill_IDs[2] = 1; }, 'Hero 15 source mismatch', /\[SOURCE\]/);
  await mutateJson(j15, (v) => { v.pop(); }, 'Hero 15 missing connection', /\[SOURCE\]/);
  await mutateJson(j15, (v) => { v[1].Job_ID = 1; }, 'Hero 15 wrong Job endpoint', /\[RELATION\]/);
  await mutateJson(h15, (v) => { v[0].Star = 4; }, 'Hero 15 initial star', /\[SOURCE\]/);
  await mutateJson(rel15, (v) => { v.selectedRelations[0].jobId = 1; }, 'Hero 15 relation endpoint', /\[RELATION\]/);
  await mutateJson(e, (v) => { v.claims.find(r => r.heroId === 15).initialStarLocator = 'wrong'; }, 'Hero 15 initial star provenance', /\[PROVENANCE\]/);
  await mutateJson(e, (v) => { v.hero15Source.heroSource.blobSha1 = 'wrong'; }, 'Hero 15 source pin', /\[PROVENANCE\]/);
  await mutateJson(c, (v) => { v.records.find(r => r.heroId === 15).skillId = 1; }, 'Hero 15 wrong skill', /\[CANONICAL\]/);
  await mutateJson(c, (v) => { v.records.find(r => r.heroId === 15).star = 2; }, 'Hero 15 wrong star', /\[SCOPE\]/);
  console.log('Hero Talent star-skill tests: PASS (normal fixture and 22 negative controls)');
  await mutateJson(internalCanonical, value => {
    const row = value.records.find(row => row.heroId === 5 && row.star === 2);
    row.star = 1;
  }, 'Hero 5 before initial star', /\[SCOPE\]: Star outside initial-to-six range for 5/);
  await mutateJson(internalEvidence, value => {
    const connections = value.heroes[1].connections;
    assert.equal(connections[0].ID, 70);
    connections[0] = { recordIndex: 48, ID: 76, Job_ID: 1214, IsJobOpen: true, TalentSkill_IDs: [4240, 4240, 4240, 4241, 4242, 4243] };
  }, 'Hero 7 SP Connection', /\[RELATION\]: Normal Connection membership differs for 7/);
  await mutateJson(internalCanonical, value => {
    value.records.find(row => row.heroId === 7 && row.star === 3).skillId = 4240;
  }, 'Hero 7 SP talent in Normal row', /\[CANONICAL\]: Ordered internal star relations differ from source/);
  await mutateJson(internalEvidence, value => {
    const connections = value.heroes[0].connections;
    assert.equal(connections.length, 6);
    for (const row of connections) {
      const slots = row.TalentSkill_IDs;
      assert.deepEqual(slots.slice(2, 4), [3249, 3251]);
      [slots[2], slots[3]] = [slots[3], slots[2]];
    }
  }, 'all Hero 5 Connections swap the same two slots', /\[SOURCE\]: Frozen ordered Connection rows differ for 5/);
  await mutateJson(internalEvidence, value => {
    const skill = value.heroes[0].skills.find(row => row.ID === 3247);
    assert.equal(skill.recordIndex, 320);
    skill.recordIndex = 321;
  }, 'Hero 5 endpoint physical row', /\[ENDPOINT\]: Frozen physical SkillInfo rows differ for 5/);
  const shared = JSON.parse(await readFile(join(source, c), 'utf8'));
  assert.equal(createHash('sha256').update(JSON.stringify(shared.records)).digest('hex'), '44d7ea7d74946f1468561573e07dc407bbe44b2464fb05ad3db75a9115d603b4');
  await mutateJson(internalCanonical, value => {
    value.records.push(shared.records.find(row => row.heroId === 6 && row.star === 3));
  }, 'Hero/star belongs to both owners', /\[CANONICAL\]: Duplicate Hero\/star across talent records 6:3/);
  for (const path of [internalCanonical, internalEvidence]) {
    await rm(join(repo, path));
    const missing = run();
    assertReject(missing, 'missing ' + path, /ENOENT/);
    assert.ok(missing.stderr.includes(join(repo, path)), 'Expected required read of ' + path);
    await cp(join(source, path), join(repo, path));
  }

  const validator = join(repo, 'tools/validate-hero-talent-star-skills.mjs');
  const implementation = await readFile(validator, 'utf8');
  const declaration = 'const internalPackets = [internalPilot];';
  assert.ok(implementation.includes(declaration));
  await writeFile(validator, implementation.replace(declaration, 'const internalPackets = [];'));
  await rm(join(repo, internalCanonical));
  await rm(join(repo, internalEvidence));
  const reduced = run();
  assertPass(reduced, 'old owner without pilot approval or files');
  assert.throws(() => assertInternalCoverage(reduced), /Required internal Normal talent packet/);
  console.log('Internal Normal talent tests: PASS (9 ordered relations, 9 negative controls)');
} finally {
  await rm(temp, { recursive: true, force: true });
}
