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
const nextEvidence = 'evidence/source/hero-talent-star-skills-internal-1-3-4-9-10.v1.json';
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const assertInternalCoverage = result => {
  assertPass(result, 'candidate talent CLI');
  const packets = result.stdout.trim().split('\n').filter(line => line.startsWith('Internal Normal talent:'));
  assert.deepEqual(packets, [
    `Internal Normal talent: PASS (Heroes=2, relations=9) ${internalCanonical} ${internalEvidence}`,
    `Internal Normal talent: PASS (Heroes=5, relations=26) ${internalCanonical} ${nextEvidence}`,
  ], 'Required internal Normal talent packet');
  assert.match(result.stdout, /Internal Normal talent total: PASS \(Heroes=7, relations=35\)/);
};
try {
  assertInternalCoverage(run(source));
  const checkedIn = JSON.parse(await readFile(join(source, internalCanonical), 'utf8'));
  assert.deepEqual(checkedIn.records.slice(0, 9).map(({ heroId, star, skillId }) => [heroId, star, skillId]), [
    [5, 2, 3247], [5, 3, 3249], [5, 4, 3251], [5, 5, 3253], [5, 6, 3255],
    [7, 3, 3029], [7, 4, 3030], [7, 5, 3031], [7, 6, 3032],
  ]);
  const pilotBytes = await readFile(join(source, internalEvidence));
  assert.equal(createHash('sha256').update(pilotBytes).digest('hex'), '349bdac478741ac3b03644879e28807a1cef0b0680b7e201bfd7729c16e7901a');
  assert.equal(digest(JSON.parse(pilotBytes)), '1c45a92fe8c97151f6b46a0727dcfec030dd4204eb3b1136f503e4de42c69f00');
  const newRows = checkedIn.records.slice(9);
  assert.equal(checkedIn.records.length, 35);
  assert.equal(newRows.length, 26);
  assert.equal(digest(checkedIn.records.slice(0, 9)), 'd46d0185f2329cff310b913292a48e967a9bcc54bd0f86fb420131acbfc64797');
  assert.equal(digest(newRows.map(({ heroId, star, skillId }) => [heroId, star, skillId])), '39f08c45d54fe68585a83f7f753942cc61929592bef2a47d93c6d39fb97cce7d');
  assert.equal(digest(newRows), '7662e2a8e570c7ab5c7bbc67e1dbd2339c66c20c59fd926a02fed61514d4fcb0');
  assert.equal(digest(checkedIn.records), '81d63d3d193e2f57154a1c3c1ba4796eaf21a88b04ea249108782e346bc8b11b');
  assert.ok(newRows.some(row => row.heroId === 4 && row.star === 1 && row.skillId === 3313));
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
  for (const path of [internalCanonical, internalEvidence, nextEvidence]) {
    await rm(join(repo, path));
    const missing = run();
    assertReject(missing, 'missing ' + path, /ENOENT/);
    assert.ok(missing.stderr.includes(join(repo, path)), 'Expected required read of ' + path);
    await cp(join(source, path), join(repo, path));
  }

  await mutateJson(internalCanonical, value => {
    value.records[0].provenance = value.records[1].provenance;
  }, 'changed pilot provenance', /\[CANONICAL\]: Ordered internal star relations differ from source/);
  await mutateJson(internalCanonical, value => {
    value.records = [...value.records.slice(0, 9), ...value.records.slice(9).reverse()];
  }, 'reversed new rows', /\[CANONICAL\]: Ordered internal star relations differ from source/);
  await mutateJson(internalCanonical, value => {
    value.records = [...value.records.slice(9), ...value.records.slice(0, 9)];
  }, 'reversed packet blocks', /\[CANONICAL\]: Ordered internal star relations differ from source/);

  await mutateJson(internalCanonical, value => {
    const oneStar = value.records.find(row => row.heroId === 4 && row.star === 1);
    value.records.push({ ...oneStar });
  }, 'duplicate key inside internal union', /\[CANONICAL\]: Duplicate Hero\/star across talent records 4:1/);

  const authorizedPath = 'evidence/source/jobs/hero-job-connection-presentation-hero-4.v1.json';
  const alternatePath = 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json';
  const alternateFile = join(repo, alternatePath);
  const alternateBytes = await readFile(alternateFile);
  const alternate = JSON.parse(alternateBytes);
  const authorized = JSON.parse(await readFile(join(repo, authorizedPath), 'utf8'));
  const relation = authorized.records.find(row => row.heroId === 4 && row.connectionId === 40);
  assert.equal(relation.jobId, 899);
  assert.equal(relation.sourceField, 'JobConnection_ID');
  alternate.records.push(relation);
  try {
    await writeFile(alternateFile, JSON.stringify(alternate));
    await mutateJson('canonical/hero-job-relations.v1.json', value => {
      const row = value.records.find(row => row.heroId === 4 && row.jobId === 899);
      assert.equal(row.provenance, authorizedPath + '#heroId=4&connectionId=40');
      row.provenance = alternatePath + '#heroId=4&connectionId=40';
    }, 'same Hero 4 relation at alternate provider', /\[RELATION\]: Normal Job attribution differs for 40/);
  } finally {
    await writeFile(alternateFile, alternateBytes);
  }
  await mutateJson(internalCanonical, value => {
    const row = value.records.find(row => row.heroId === 4 && row.star === 6);
    assert.equal(row.skillId, 93318);
    row.skillId = 3318;
  }, 'Hero 4 incorrect six-star Skill', /\[CANONICAL\]: Ordered internal star relations differ from source/);
  await mutateJson(nextEvidence, value => {
    const skill = value.heroes[2].skills.find(row => row.ID === 93318);
    assert.equal(skill.recordIndex, 360);
    skill.recordIndex = 359;
  }, 'Hero 4 wrong physical SkillInfo row', /\[ENDPOINT\]: Frozen physical SkillInfo rows differ for 4/);
  await mutateJson(nextEvidence, value => {
    const connections = value.heroes[2].connections;
    assert.equal(connections[0].ID, 40);
    connections[0] = { recordIndex: 28, ID: 47, Job_ID: 769, IsJobOpen: true, TalentSkill_IDs: [4260, 4261, 4262, 4263, 4264, 4265] };
  }, 'Hero 4 SP replaces Normal Connection', /\[RELATION\]: Normal Connection membership differs for 4/);
  await mutateJson(internalCanonical, value => {
    value.records.find(row => row.heroId === 9 && row.star === 3).star = 1;
  }, 'Hero 9 before initial star', /\[SCOPE\]: Star outside initial-to-six range for 9/);

  const implementationPath = join(repo, 'tools/validate-hero-talent-star-skills.mjs');
  const implementation = await readFile(implementationPath, 'utf8');
  const declaration = 'const internalPackets = [internalPilot, internalNext];';
  assert.ok(implementation.includes(declaration));
  for (const [duplicate, evidence] of [['internalPilot', internalEvidence], ['internalNext', nextEvidence]]) {
    await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [internalPilot, internalNext, ' + duplicate + '];'));
    await rm(join(repo, evidence));
    try {
      const result = run();
      assertReject(result, 'duplicate approved evidence before file read', /\[SCOPE\]: Duplicate approved talent packet/);
      assert.ok(result.stderr.includes(evidence));
    } finally {
      await cp(join(source, evidence), join(repo, evidence));
    }
  }
  await writeFile(implementationPath, implementation.replace(declaration,
    'const internalPackets = [internalPilot, { ...internalNext, heroes: [...internalNext.heroes, internalPilot.heroes[0]] }];'));
  assertReject(run(), 'same approved Hero in two packets', /\[SCOPE\]: Duplicate approved Hero 5/);
  const priorScope = 'Internal Normal talent Skill references for Heroes 5 and 7 from initial star through star 6.';
  assert.ok(implementation.includes(checkedIn.scope));
  await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [internalPilot];').replace(checkedIn.scope, priorScope));
  await writeFile(join(repo, internalCanonical), JSON.stringify({ ...checkedIn, scope: priorScope, records: checkedIn.records.slice(0, 9) }));
  await rm(join(repo, nextEvidence));
  const prior = run();
  assertPass(prior, 'self-consistent pilot-only admission');
  assert.match(prior.stdout, /Internal Normal talent total: PASS \(Heroes=2, relations=9\)/);
  assert.throws(() => assertInternalCoverage(prior), /Required internal Normal talent packet/);
  await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [];'));
  await rm(join(repo, internalCanonical));
  await rm(join(repo, internalEvidence));
  const reduced = run();
  assertPass(reduced, 'old owner without pilot approval or files');
  assert.throws(() => assertInternalCoverage(reduced), /Required internal Normal talent packet/);
  console.log('Internal Normal talent tests: PASS (2 packets, 35 ordered relations, source and admission controls)');
} finally {
  await rm(temp, { recursive: true, force: true });
}
