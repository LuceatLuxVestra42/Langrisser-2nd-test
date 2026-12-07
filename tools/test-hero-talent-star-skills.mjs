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
const thirdEvidence = 'evidence/source/hero-talent-star-skills-internal-11-14-17-22.v1.json';
const fourthEvidence = 'evidence/source/hero-talent-star-skills-internal-23-54.v1.json';
const fifthEvidence = 'evidence/source/hero-talent-star-skills-internal-55-106.v1.json';
const sixthEvidence = 'evidence/source/hero-talent-star-skills-internal-108-99171.v1.json';
const seventhEvidence = 'evidence/source/hero-talent-star-skills-internal-99172-99221.v1.json';
const eighthEvidence = 'evidence/source/hero-talent-star-skills-internal-99222-99271.v1.json';
const ninthEvidence = 'evidence/source/hero-talent-star-skills-internal-99272-99287.v1.json';
const ranfordEvidence = 'evidence/source/hero-talent-star-skills-internal-53.v1.json';
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const assertInternalCoverage = result => {
  assertPass(result, 'candidate talent CLI');
  const packets = result.stdout.trim().split('\n').filter(line => line.startsWith('Internal Normal talent:'));
  assert.deepEqual(packets, [
    `Internal Normal talent: PASS (Heroes=2, relations=9) ${internalCanonical} ${internalEvidence}`,
    `Internal Normal talent: PASS (Heroes=5, relations=26) ${internalCanonical} ${nextEvidence}`,
    `Internal Normal talent: PASS (Heroes=10, relations=48) ${internalCanonical} ${thirdEvidence}`,
    `Internal Normal talent: PASS (Heroes=29, relations=135) ${internalCanonical} ${fourthEvidence}`,
    `Internal Normal talent: PASS (Heroes=50, relations=210) ${internalCanonical} ${fifthEvidence}`,
    `Internal Normal talent: PASS (Heroes=50, relations=206) ${internalCanonical} ${sixthEvidence}`,
    `Internal Normal talent: PASS (Heroes=50, relations=200) ${internalCanonical} ${seventhEvidence}`,
    `Internal Normal talent: PASS (Heroes=50, relations=200) ${internalCanonical} ${eighthEvidence}`,
    `Internal Normal talent: PASS (Heroes=16, relations=64) ${internalCanonical} ${ninthEvidence}`,
    `Internal Normal talent: PASS (Heroes=1, relations=4) ${internalCanonical} ${ranfordEvidence}`,
  ], 'Required internal Normal talent packet');
  assert.match(result.stdout, /Internal Normal talent total: PASS \(Heroes=263, relations=1102\)/);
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
  const newRows = checkedIn.records.slice(9, 35);
  assert.equal(checkedIn.records.length, 1102);
  assert.equal(newRows.length, 26);
  assert.equal(digest(checkedIn.records.slice(0, 9)), 'd46d0185f2329cff310b913292a48e967a9bcc54bd0f86fb420131acbfc64797');
  assert.equal(digest(newRows.map(({ heroId, star, skillId }) => [heroId, star, skillId])), '39f08c45d54fe68585a83f7f753942cc61929592bef2a47d93c6d39fb97cce7d');
  assert.equal(digest(newRows), '7662e2a8e570c7ab5c7bbc67e1dbd2339c66c20c59fd926a02fed61514d4fcb0');
  assert.equal(digest(checkedIn.records.slice(0, 35)), '81d63d3d193e2f57154a1c3c1ba4796eaf21a88b04ea249108782e346bc8b11b');
  assert.ok(newRows.some(row => row.heroId === 4 && row.star === 1 && row.skillId === 3313));
  const secondBytes = await readFile(join(source, nextEvidence));
  assert.equal(createHash('sha256').update(secondBytes).digest('hex'), '80aec72160e191efb159d52628d2cad7f56d3d9ca7f3c7cd7a3867374d38dc54');
  assert.equal(digest(checkedIn.records.slice(35, 83)), '6cc4d8cc47b461c82b29a1996c5927a675296d30c11e9f4fcf30716e1acbd4d8');
  assert.equal(digest(checkedIn.records.slice(0, 83)), '55a782fe1580cda2ec17fb016ab05c26f4acb61a1b79bda39f8a0a146c51c67f');
  const third = JSON.parse(await readFile(join(source, thirdEvidence), 'utf8'));
  assert.equal(digest(third.heroes), '0c3f1b9da7dd9f009b2cb813cd0d14f5db65cfde10e57452ba0dcbc23177cae1');
  assert.equal(third.heroes.reduce((count, group) => count + group.connections.length, 0), 58);
  assert.equal(createHash('sha256').update(await readFile(join(source, thirdEvidence))).digest('hex'), '36b3fffd16981994c89ca7fdc879d72f85ab32968b0c5313abcd2663a16cffb8');
  assert.equal(digest(checkedIn.records.slice(83, 218)), 'fd94c83bea46e62cda72d37c28de244e68256f1822015ab19f2f3a41db0ecae7');
  assert.equal(digest(checkedIn.records.slice(0, 218)), '89b174e2e4ae9c4ec2731857e0b61d89119b03a96448f208d38c5614706dc37b');
  const fourth = JSON.parse(await readFile(join(source, fourthEvidence), 'utf8'));
  assert.equal(digest(fourth.heroes), '1fd776fd54bc2350dfa927b50f59accbeb1583ec35dd72ac7dc8ca0508623860');
  assert.equal(fourth.heroes.reduce((n, group) => n + group.connections.length, 0), 163);
  assert.equal(createHash('sha256').update(await readFile(join(source, fourthEvidence))).digest('hex'), '5fca4cfcf18eb95fdce3b55be6201fd868fee4017457830e967878c9be595bf1');
  assert.equal(digest(checkedIn.records.slice(218, 428)), '1315a63bdf88414c3fccf027ec8ce15d312ce6101143953ce82da0944a7e80ac');
  assert.equal(digest(checkedIn.records.slice(0, 428)), '0f1acb99f1fe856a320f5140439299302da8b37e38004964f9c598a1c8c550b0');
  const fifth = JSON.parse(await readFile(join(source, fifthEvidence), 'utf8'));
  assert.equal(digest(fifth.heroes), 'c89746029e02bf7cd2dcee86776ae7aacb200530b21cac90458a050ae5bb0a92');
  assert.equal(fifth.heroes.reduce((n, group) => n + group.connections.length, 0), 266);
  assert.equal(createHash('sha256').update(await readFile(join(source, fifthEvidence))).digest('hex'), '776957134425567f1f3380e6495cee47895833b4d436df3b5d73bede1ad89db2');
  assert.equal(digest(checkedIn.records.slice(428, 634).map(({ heroId, star, skillId }) => [heroId, star, skillId])), 'ed273e65e2488f235b44bd1b11602722cd834c073a26eb0d588332ee836154df');
  assert.equal(digest(checkedIn.records.slice(428, 634)), '4fbdb5b10facc3e3efe173b2d8f81d232a14958c4fe8e0c3e09b67c24faa6107');
  assert.equal(digest(checkedIn.records.slice(0, 634)), '8ba6118f24e7092b7832ba2d5fefce2b0749d8e7399ccfbb3d2b326b5faf6106');
  const sixth = JSON.parse(await readFile(join(source, sixthEvidence), 'utf8'));
  assert.equal(digest(sixth.heroes), '4a93e5dbb950a0b1626f6ebc1042c8de5325c2a8020e2214cfe525cb3c6da382');
  assert.equal(sixth.heroes.reduce((n, group) => n + group.connections.length, 0), 272);
  assert.equal(createHash('sha256').update(await readFile(join(source, sixthEvidence))).digest('hex'), '49f882c7c9bcda2ea9db086ae8b138d605e3ef79b3889f9261b2188ab179c93d');
  assert.equal(digest(checkedIn.records.slice(634, 834).map(({ heroId, star, skillId }) => [heroId, star, skillId])), '1badb3567af7b601a1d58fe22b287b9421d41fb14a140359df914563c31abfc5');
  assert.equal(digest(checkedIn.records.slice(634, 834)), '6b53893bfe08ba3081e8a4d2916c9d6d8d94e9f948da33b28f3041424809db7f');
  assert.equal(digest(checkedIn.records.slice(0, 834)), '3047dfbe701ae9972437c937edf2f412941d14e0aa7f5fdfb441b6ec9072bb4b');
  const seventh = JSON.parse(await readFile(join(source, seventhEvidence), 'utf8'));
  assert.equal(digest(seventh.heroes), '7b213d2371591a73c1e89a6242ebdc793d7db07312dc0923996469312daee474');
  assert.equal(seventh.heroes.reduce((n, group) => n + group.connections.length, 0), 255);
  assert.equal(createHash('sha256').update(await readFile(join(source, seventhEvidence))).digest('hex'), '5c0d570be8fdd5a57a48a80b965854cf01cdc3800b001f8a8f71577028ba43a3');
  assert.equal(digest(checkedIn.records.slice(834, 1034).map(({ heroId, star, skillId }) => [heroId, star, skillId])), '24d195880b3023a8551abfad46c22346c46b2da6f41ecbcb105d84022193dc64');
  assert.equal(digest(checkedIn.records.slice(834, 1034)), 'bfa3d6e6488fbdcca900537b8d3521c05a5fe6430a5946e4ee269181d8676852');
  assert.equal(digest(checkedIn.records.slice(0, 1034)), '46c0bafe6b8390bb6a3a3d519f4acd14b07e7fa4fdbe6893466a00c43424b297');
  const eighth = JSON.parse(await readFile(join(source, eighthEvidence), 'utf8'));
  assert.equal(digest(eighth.heroes), '43e039b283b7052105cfa7258769117b7f137c41c4e726e3a8367249eb2cc805');
  assert.equal(eighth.heroes.reduce((n, group) => n + group.connections.length, 0), 226);
  assert.equal(createHash('sha256').update(await readFile(join(source, eighthEvidence))).digest('hex'), 'f912e1e5a55add02a79e711ac6a73cc6f1c870e98f52c3eacf0a38e0558973ec');
  assert.equal(digest(checkedIn.records.slice(1034, 1098).map(({ heroId, star, skillId }) => [heroId, star, skillId])), '592bab68100ca42d2db1c0e51c3d563621cf405cc14bfcee0782541c7a83d181');
  assert.equal(digest(checkedIn.records.slice(1034, 1098)), '6b470dda6e3a1a6c3a7525b609964b99893ca50353777d4f4342156c1532dd8c');
  assert.equal(digest(checkedIn.records.slice(0, 1098)), 'd9945cb0dda518cc4c26c3bc2bbbd9ed4883bef5a51a25f77ef62f876af22fcb');
  const ninth = JSON.parse(await readFile(join(source, ninthEvidence), 'utf8'));
  assert.equal(digest(ninth.heroes), '089a5ed36bf9de8ad36a23ba436d6ed1a37af49dc4f640b4af57af9c5283244a');
  assert.equal(ninth.heroes.reduce((n, group) => n + group.connections.length, 0), 68);
  assert.equal(createHash('sha256').update(await readFile(join(source, ninthEvidence))).digest('hex'), '97e2eba0da1b340c0c0d410446a9ee8dccc24c97874f2d36a8b2fad4d18a8f87');
  assert.equal(digest(checkedIn.records.slice(1098)), '94af23dc193c5eae13b4e6db530b531566a5aa98e19a56f2553e0bc8eedb2752');
  assert.equal(digest(checkedIn.records), '3799cb758cde506e674aff78819e6c94726efc140de576d6177ac85b0b512fa9');
  const ranford = JSON.parse(await readFile(join(source, ranfordEvidence), 'utf8'));
  assert.deepEqual(ranford.heroes.map(group => group.heroInfo.ID), [53]);
  assert.deepEqual(ranford.heroes[0].connections.map(row => row.ID), [530, 531, 532, 533, 534, 535]);
  for (const row of ranford.heroes[0].connections) {
    assert.deepEqual(row.TalentSkill_IDs, [3570, 3570, 3570, 3571, 3572, 3573]);
  }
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
  for (const path of [internalCanonical, internalEvidence, nextEvidence, thirdEvidence, ranfordEvidence]) {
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
    value.records = [...value.records.slice(0, 9), ...value.records.slice(9, 35).reverse(), ...value.records.slice(35)];
  }, 'reversed new rows', /\[CANONICAL\]: Ordered internal star relations differ from source/);
  await mutateJson(internalCanonical, value => {
    value.records = [...value.records.slice(9, 35), ...value.records.slice(0, 9), ...value.records.slice(35)];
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

  const generalPath = 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json';
  const hero22Path = 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json';
  const hero11Path = 'evidence/source/jobs/hero-job-connection-presentation-hero-11.v1.json';
  const generalRoot = value => value.records.find(row => row.heroId === 17 && row.connectionId === 170);
  const presentationRoot = value => value.records.find(row => row.heroId === 11 && row.connectionId === 110);
  const hero22 = JSON.parse(await readFile(join(repo, hero22Path), 'utf8'));
  const copiedRoot = hero22.records.find(row => row.heroId === 22 && row.connectionId === 220);
  assert.equal(copiedRoot.Job_ID, 701);
  const generalFile = join(repo, generalPath);
  const originalGeneral = await readFile(generalFile);
  const withCopy = JSON.parse(originalGeneral);
  withCopy.records.push(copiedRoot);
  try {
    await writeFile(generalFile, JSON.stringify(withCopy));
    await mutateJson('canonical/hero-job-relations.v1.json', value => {
      const row = value.records.find(row => row.heroId === 22 && row.jobId === 701);
      assert.equal(row.provenance, hero22Path + '#heroId=22&connectionId=220');
      row.provenance = generalPath + '#heroId=22&connectionId=220';
    }, 'Hero 22 copied to different Normal provider', /\[RELATION\]: Normal Job attribution differs for 220/);
  } finally {
    await writeFile(generalFile, originalGeneral);
  }
  await mutateJson(generalPath, value => {
    const row = generalRoot(value);
    assert.equal(row.Job_ID, 701);
    row.jobId = row.Job_ID;
    delete row.Job_ID;
  }, 'Normal provider has only lowercase Job field', /\[RELATION\]: Normal provider row differs for 170/);
  await mutateJson(generalPath, value => {
    const row = generalRoot(value);
    row.jobId = row.Job_ID;
  }, 'Normal provider has both Job fields', /\[RELATION\]: Normal provider row differs for 170/);
  await mutateJson(generalPath, value => {
    const row = generalRoot(value);
    assert.equal(row.sourceField, 'JobConnection_ID');
    row.sourceField = 'UseableJobConnections_ID';
  }, 'Normal root reported as usable', /\[RELATION\]: Normal Job attribution differs for 170/);
  await mutateJson(generalPath, value => {
    const row = generalRoot(value);
    assert.equal(row.recordIndex, 110);
    row.recordIndex = 111;
  }, 'Normal provider physical row moved', /\[RELATION\]: Normal provider row differs for 170/);
  await mutateJson(generalPath, value => {
    generalRoot(value).IsJobOpen = false;
  }, 'Normal provider claims closed Connection', /\[RELATION\]: Normal provider row differs for 170/);
  await mutateJson(generalPath, value => {
    value.records.push({ ...generalRoot(value) });
  }, 'duplicated Normal provider row', /\[RELATION\]: Normal Job attribution differs for 170/);
  await mutateJson(hero11Path, value => {
    const row = presentationRoot(value);
    assert.equal(row.jobId, 601);
    row.Job_ID = row.jobId;
    delete row.jobId;
  }, 'presentation provider has only uppercase Job field', /\[RELATION\]: Presentation provider row differs for 110/);
  await mutateJson(hero11Path, value => {
    const row = presentationRoot(value);
    row.Job_ID = row.jobId;
  }, 'presentation provider has both Job fields', /\[RELATION\]: Presentation provider row differs for 110/);
  await mutateJson('evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json', value => {
    const row = value.records.find(row => row.heroId === 12 && row.connectionId === 120);
    assert.equal(row.jobId, 201);
    value.records.push({ ...row });
  }, 'shared presentation provider repeats Hero 12 Connection', /\[RELATION\]: Normal Job attribution differs for 120/);
  await mutateJson(thirdEvidence, value => {
    const skill = value.heroes.find(group => group.heroInfo.ID === 22).skills.find(row => row.ID === 3318);
    assert.equal(skill.recordIndex, 361);
    skill.recordIndex = 360;
  }, 'Hero 22 endpoint physical row', /\[ENDPOINT\]: Frozen physical SkillInfo rows differ for 22/);
  await mutateJson(thirdEvidence, value => {
    const group = value.heroes.find(group => group.heroInfo.ID === 17);
    assert.deepEqual(group.connections.map(row => row.ID), [170, 171, 172, 173, 174, 175]);
    const byId = new Map(group.connections.map(row => [row.ID, row]));
    group.connections = [170, 172, 171, 173, 175, 174].map(id => byId.get(id));
  }, 'Egbert display order supplied as source order', /\[RELATION\]: Normal Connection membership differs for 17/);
  await mutateJson(internalCanonical, value => {
    [value.records[35], value.records[36]] = [value.records[36], value.records[35]];
  }, 'new packet pair out of order', /\[CANONICAL\]: Ordered internal star relations differ from source/);
  await mutateJson(internalCanonical, value => {
    value.records[34].provenance = value.records[33].provenance;
  }, 'prior packet tail provenance changed', /\[CANONICAL\]: Ordered internal star relations differ from source/);

  await mutateJson('canonical/hero-job-relations.v1.json', value => {
    const row = value.records.find(row => row.heroId === 55 && row.jobId === 102);
    assert.ok(row.provenance.endsWith('#heroId=55&connectionId=551'));
    row.provenance = 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json#heroId=57&connectionId=571';
  }, 'Hero 55 same-Job attribution', /\[RELATION\]: Normal Job attribution differs for 551/);
  await mutateJson('evidence/source/jobs/hero-job-connection-normal-41-79.v1.json', value => {
    const row = value.records.find(row => row.heroId === 57 && row.connectionId === 571);
    assert.equal(row.Job_ID, 102); row.jobId = row.Job_ID; delete row.Job_ID;
  }, 'Hero 57 provider case', /\[RELATION\]: Normal provider row differs for 571/);
  await mutateJson(fifthEvidence, value => {
    const row = value.heroes.find(group => group.heroInfo.ID === 72).skills.find(row => row.ID === 3604);
    assert.equal(row.recordIndex, 484); row.recordIndex = 480;
  }, 'Hero 72 physical endpoint', /\[ENDPOINT\]: Frozen physical SkillInfo rows differ for 72/);
  await rm(join(repo, fifthEvidence));
  try { assertReject(run(), 'fifth evidence missing', /ENOENT/); }
  finally { await cp(join(source, fifthEvidence), join(repo, fifthEvidence)); }
  await mutateJson('canonical/hero-job-relations.v1.json', value => {
    const row = value.records.find(row => row.heroId === 120 && row.jobId === 102);
    assert.ok(row.provenance.endsWith('#heroId=120&connectionId=1201'));
    row.provenance = 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json#heroId=99169&connectionId=991693';
  }, 'Hero 120 same-Job attribution', /\[RELATION\]: Normal Job attribution differs for 1201/);
  await mutateJson(sixthEvidence, value => {
    const group = value.heroes.find(group => group.heroInfo.ID === 116);
    assert.equal(group.connections[2].ID, 1162); assert.equal(group.connections[3].ID, 1163);
    [group.connections[2], group.connections[3]] = [group.connections[3], group.connections[2]];
  }, 'Hero 116 source order', /\[RELATION\]: Normal Connection membership differs for 116/);
  await mutateJson(sixthEvidence, value => {
    const row = value.heroes.find(group => group.heroInfo.ID === 116).skills.find(row => row.ID === 3803);
    assert.equal(row.recordIndex, 697); row.recordIndex = 699;
  }, 'Hero 116 physical endpoint', /\[ENDPOINT\]: Frozen physical SkillInfo rows differ for 116/);
  await rm(join(repo, sixthEvidence));
  try { assertReject(run(), 'sixth evidence missing', /ENOENT/); }
  finally { await cp(join(source, sixthEvidence), join(repo, sixthEvidence)); }
  await mutateJson('canonical/hero-job-relations.v1.json', value => {
    const row = value.records.find(row => row.heroId === 99187 && row.jobId === 702);
    assert.ok(row.provenance.endsWith('#heroId=99187&connectionId=991872'));
    row.provenance = 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json#heroId=99219&connectionId=992191';
  }, 'Hero 99187 same-Job attribution', /\[RELATION\]: Normal Job attribution differs for 991872/);
  await mutateJson(seventhEvidence, value => {
    const group = value.heroes.find(group => group.heroInfo.ID === 99172);
    assert.equal(group.connections[1].ID, 991721); assert.equal(group.connections[2].ID, 991722);
    [group.connections[1], group.connections[2]] = [group.connections[2], group.connections[1]];
  }, 'Hero 99172 source order', /\[RELATION\]: Normal Connection membership differs for 99172/);
  await mutateJson(seventhEvidence, value => {
    const row = value.heroes.find(group => group.heroInfo.ID === 99178).skills.find(row => row.ID === 4079);
    assert.equal(row.recordIndex, 1030); row.recordIndex = 1032;
  }, 'Hero 99178 physical endpoint', /\[ENDPOINT\]: Frozen physical SkillInfo rows differ for 99178/);
  await rm(join(repo, seventhEvidence));
  try { assertReject(run(), 'seventh evidence missing', /ENOENT/); }
  finally { await cp(join(source, seventhEvidence), join(repo, seventhEvidence)); }
  await mutateJson('canonical/hero-job-relations.v1.json', value => {
    const row = value.records.find(row => row.heroId === 99227 && row.jobId === 214);
    assert.ok(row.provenance.endsWith('#heroId=99227&connectionId=992274'));
    row.provenance = 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json#heroId=99253&connectionId=992533';
  }, 'Hero 99227 same-Job attribution', /\[RELATION\]: Normal Job attribution differs for 992274/);
  await mutateJson(eighthEvidence, value => {
    const group = value.heroes.find(group => group.heroInfo.ID === 99222);
    assert.equal(group.connections[1].ID, 992221); assert.equal(group.connections[2].ID, 992222);
    [group.connections[1], group.connections[2]] = [group.connections[2], group.connections[1]];
  }, 'Hero 99222 source order', /\[RELATION\]: Normal Connection membership differs for 99222/);
  await mutateJson(eighthEvidence, value => {
    const row = value.heroes.find(group => group.heroInfo.ID === 99222).skills.find(row => row.ID === 4293);
    assert.equal(row.recordIndex, 1313); row.recordIndex = 1315;
  }, 'Hero 99222 physical endpoint', /\[ENDPOINT\]: Frozen physical SkillInfo rows differ for 99222/);
  await rm(join(repo, eighthEvidence));
  try { assertReject(run(), 'eighth evidence missing', /ENOENT/); }
  finally { await cp(join(source, eighthEvidence), join(repo, eighthEvidence)); }
  await mutateJson(ninthEvidence, value => {
    const group = value.heroes.find(group => group.heroInfo.ID === 99277);
    assert.equal(group.connections[1].ID, 992771); assert.equal(group.connections[2].ID, 992772);
    [group.connections[1], group.connections[2]] = [group.connections[2], group.connections[1]];
  }, 'Hero 99277 source order', /\[RELATION\]: Normal Connection membership differs for 99277/);
  await mutateJson(ninthEvidence, value => {
    const row = value.heroes.find(group => group.heroInfo.ID === 99272).skills.find(row => row.ID === 4532);
    assert.equal(row.recordIndex, 1645); row.recordIndex = 1646;
  }, 'Hero 99272 physical endpoint', /\[ENDPOINT\]: Frozen physical SkillInfo rows differ for 99272/);
  await rm(join(repo, ninthEvidence));
  try { assertReject(run(), 'ninth evidence missing', /ENOENT/); }
  finally { await cp(join(source, ninthEvidence), join(repo, ninthEvidence)); }
  await mutateJson(ranfordEvidence, value => {
    const rows = value.heroes[0].connections;
    assert.equal(rows[5].ID, 535);
    rows[5] = { recordIndex: 323, ID: 536, Job_ID: 426, IsJobOpen: true, TalentSkill_IDs: [994306, 994306, 994306, 4306, 4307, 4308] };
  }, 'Ranford SP supplied as Normal', /\[RELATION\]: Normal Connection membership differs for 53/);
  await mutateJson(ranfordEvidence, value => {
    const rows = value.heroes[0].connections;
    assert.deepEqual(rows.slice(1, 3).map(row => row.ID), [531, 532]);
    [rows[1], rows[2]] = [rows[2], rows[1]];
  }, 'Ranford usable connections reordered', /\[RELATION\]: Normal Connection membership differs for 53/);
  await mutateJson(ranfordEvidence, value => {
    const skill = value.heroes[0].skills.find(row => row.ID === 3571);
    assert.equal(skill.recordIndex, 447);
    skill.recordIndex = 448;
  }, 'Ranford physical SkillInfo row changed', /\[ENDPOINT\]: Frozen physical SkillInfo rows differ for 53/);

  const spPath = 'evidence/source/jobs/hero-sp-job-relation.v1.json';
  const jobsPath = 'canonical/hero-job-relations.v1.json';
  const heroesPath = 'canonical/heroes.v1.json';
  const spProvider = row => row.heroId === 53;
  const spJob = row => row.heroId === 53 && row.jobId === 426;
  const spConnection = row => row.connectionId === 536;
  const displayed = value => value.records.find(row => row.id === 53).jobConnections;
  const providerError = /\[RELATION\]: SP provider attribution differs for Hero 53/;
  const jobError = /\[RELATION\]: SP Job attribution differs for Hero 53/;
  const presentationError = /\[RELATION\]: SP presentation attribution differs for Hero 53/;
  await mutateJson(jobsPath, value => {
    value.records.find(spJob).provenance = 'evidence/source/jobs/hero-job-connection-expansion.v1.json#heroId=53&connectionId=536';
  }, 'Ranford SP canonical points to Normal provider', jobError);
  await mutateJson(spPath, value => {
    value.records.find(spProvider).spJobId = 304;
  }, 'Ranford SP provider has a Normal Job', providerError);
  await mutateJson(heroesPath, value => {
    displayed(value).find(spConnection).sourceField = 'UseableJobConnections_ID';
  }, 'Ranford SP presentation has the wrong root field', presentationError);

  for (const [path, rowsOf, matches, expected] of [
    [spPath, value => value.records, spProvider, providerError],
    [jobsPath, value => value.records, spJob, jobError],
    [heroesPath, displayed, spConnection, presentationError],
  ]) {
    await mutateJson(path, value => {
      const rows = rowsOf(value);
      const index = rows.findIndex(matches);
      assert.ok(index >= 0);
      rows.splice(index, 1);
    }, 'Missing Ranford SP row in ' + path, expected);
    await mutateJson(path, value => {
      const rows = rowsOf(value);
      rows.push({ ...rows.find(matches) });
    }, 'Duplicated Ranford SP row in ' + path, expected);
  }
  await mutateJson(heroesPath, value => {
    const rows = displayed(value);
    rows.push({ ...rows[0], connectionId: 537 });
  }, 'Unexpected Ranford presentation connection', /\[RELATION\]: Normal Connection membership differs for 53/);
  const implementationPath = join(repo, 'tools/validate-hero-talent-star-skills.mjs');
  const implementation = await readFile(implementationPath, 'utf8');
  const declaration = 'const internalPackets = [internalPilot, internalNext, internalThird, internalFourth, internalFifth, internalSixth, internalSeventh, internalEighth, internalNinth, internalRanford];';
  assert.ok(implementation.includes(declaration));
  for (const [duplicate, evidence] of [['internalPilot', internalEvidence], ['internalNext', nextEvidence], ['internalThird', thirdEvidence], ['internalFourth', fourthEvidence], ['internalFifth', fifthEvidence], ['internalSixth', sixthEvidence], ['internalSeventh', seventhEvidence], ['internalEighth', eighthEvidence], ['internalNinth', ninthEvidence], ['internalRanford', ranfordEvidence]]) {
    await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [internalPilot, internalNext, internalThird, internalFourth, internalFifth, internalSixth, internalSeventh, internalEighth, internalNinth, internalRanford, ' + duplicate + '];'));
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
  await writeFile(implementationPath, implementation);
  const zelda = fourth.heroes.find(group => group.heroInfo.ID === 28);
  const zeldaSource = zelda.connections.find(row => row.ID === 282);
  await mutateJson(fourthEvidence, value => {
    const group = value.heroes.find(row => row.heroInfo.ID === 28);
    const row = group.connections.find(item => item.ID === 282);
    Object.assign(row, { ...zeldaSource, ID: 283, recordIndex: 178 });
  }, 'Zelda same-value unassigned connection', /\[RELATION\]: Normal Connection membership differs for 28/);
  await mutateJson(fourthEvidence, value => {
    const group = value.heroes.find(row => row.heroInfo.ID === 28);
    group.relationLocators[2] = group.relationLocators[2].replace('connectionId=282', 'connectionId=283');
  }, 'Zelda same-value locator', /\[RELATION\]: Ordered Normal locators differ for 28/);
  await rm(join(repo, fourthEvidence));
  try { assertReject(run(), 'fourth evidence missing', /ENOENT/); }
  finally { await cp(join(source, fourthEvidence), join(repo, fourthEvidence)); }
  const ninthScope = 'Internal Normal talent Skill references for Heroes 1, 3–5, 7, 9–14, 17–45, 47–49, 51, 52, 54–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99287 from initial star through star 6.';
  await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [internalPilot, internalNext, internalThird, internalFourth, internalFifth, internalSixth, internalSeventh, internalEighth, internalNinth];').replace(checkedIn.scope, ninthScope));
  await writeFile(join(repo, internalCanonical), JSON.stringify({ ...checkedIn, scope: ninthScope, records: checkedIn.records.slice(0, 1098) }));
  await rm(join(repo, ranfordEvidence));
  const ninthOnly = run();
  assertPass(ninthOnly, 'self-consistent nine-packet admission');
  assert.match(ninthOnly.stdout, /Internal Normal talent total: PASS \(Heroes=262, relations=1098\)/);
  assert.throws(() => assertInternalCoverage(ninthOnly), /Required internal Normal talent packet/);
  const eighthScope = 'Internal Normal talent Skill references for Heroes 1, 3–5, 7, 9–14, 17–45, 47–49, 51, 52, 54–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99271 from initial star through star 6.';
  await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [internalPilot, internalNext, internalThird, internalFourth, internalFifth, internalSixth, internalSeventh, internalEighth];').replace(checkedIn.scope, eighthScope));
  await writeFile(join(repo, internalCanonical), JSON.stringify({ ...checkedIn, scope: eighthScope, records: checkedIn.records.slice(0, 1034) }));
  await rm(join(repo, ninthEvidence));
  const eighthOnly = run();
  assertPass(eighthOnly, 'self-consistent eight-packet admission');
  assert.throws(() => assertInternalCoverage(eighthOnly), /Required internal Normal talent packet/);
  const seventhScope = 'Internal Normal talent Skill references for Heroes 1, 3–5, 7, 9–14, 17–45, 47–49, 51, 52, 54–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99221 from initial star through star 6.';
  await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [internalPilot, internalNext, internalThird, internalFourth, internalFifth, internalSixth, internalSeventh];').replace(checkedIn.scope, seventhScope));
  await writeFile(join(repo, internalCanonical), JSON.stringify({ ...checkedIn, scope: seventhScope, records: checkedIn.records.slice(0, 834) }));
  await rm(join(repo, eighthEvidence));
  const seventhOnly = run();
  assertPass(seventhOnly, 'self-consistent seven-packet admission');
  assert.throws(() => assertInternalCoverage(seventhOnly), /Required internal Normal talent packet/);
  const sixthScope = 'Internal Normal talent Skill references for Heroes 1, 3–5, 7, 9–14, 17–45, 47–49, 51, 52, 54–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99171 from initial star through star 6.';
  await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [internalPilot, internalNext, internalThird, internalFourth, internalFifth, internalSixth];').replace(checkedIn.scope, sixthScope));
  await writeFile(join(repo, internalCanonical), JSON.stringify({ ...checkedIn, scope: sixthScope, records: checkedIn.records.slice(0, 634) }));
  await rm(join(repo, seventhEvidence));
  const sixthOnly = run();
  assertPass(sixthOnly, 'self-consistent six-packet admission');
  assert.throws(() => assertInternalCoverage(sixthOnly), /Required internal Normal talent packet/);
  const fifthScope = 'Internal Normal talent Skill references for Heroes 1, 3–5, 7, 9–14, 17–45, 47–49, 51, 52, 54–67, 69–89, and 91–106 from initial star through star 6.';
  await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [internalPilot, internalNext, internalThird, internalFourth, internalFifth];').replace(checkedIn.scope, fifthScope));
  await writeFile(join(repo, internalCanonical), JSON.stringify({ ...checkedIn, scope: fifthScope, records: checkedIn.records.slice(0, 428) }));
  await rm(join(repo, sixthEvidence));
  const fifthOnly = run();
  assertPass(fifthOnly, 'self-consistent five-packet admission');
  assert.throws(() => assertInternalCoverage(fifthOnly), /Required internal Normal talent packet/);
  const fourthScope = 'Internal Normal talent Skill references for Heroes 1, 3–5, 7, 9–14, 17–45, 47–49, 51, 52, and 54 from initial star through star 6.';
  await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [internalPilot, internalNext, internalThird, internalFourth];').replace(checkedIn.scope, fourthScope));
  await writeFile(join(repo, internalCanonical), JSON.stringify({ ...checkedIn, scope: fourthScope, records: checkedIn.records.slice(0, 218) }));
  await rm(join(repo, fifthEvidence));
  const fourthOnly = run();
  assertPass(fourthOnly, 'self-consistent four-packet admission');
  assert.throws(() => assertInternalCoverage(fourthOnly), /Required internal Normal talent packet/);
  const thirdScope = 'Internal Normal talent Skill references for Heroes 1, 3–5, 7, 9–14, and 17–22 from initial star through star 6.';
  await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [internalPilot, internalNext, internalThird];').replace(checkedIn.scope, thirdScope));
  await writeFile(join(repo, internalCanonical), JSON.stringify({ ...checkedIn, scope: thirdScope, records: checkedIn.records.slice(0, 83) }));
  await rm(join(repo, fourthEvidence));
  const thirdOnly = run();
  assertPass(thirdOnly, 'self-consistent three-packet admission');
  assert.throws(() => assertInternalCoverage(thirdOnly), /Required internal Normal talent packet/);
  const previousScope = 'Internal Normal talent Skill references for Heroes 1, 3, 4, 5, 7, 9, and 10 from initial star through star 6.';
  assert.ok(implementation.includes(checkedIn.scope));
  await writeFile(implementationPath, implementation.replace(declaration, 'const internalPackets = [internalPilot, internalNext];').replace(checkedIn.scope, previousScope));
  await writeFile(join(repo, internalCanonical), JSON.stringify({ ...checkedIn, scope: previousScope, records: checkedIn.records.slice(0, 35) }));
  await rm(join(repo, thirdEvidence));
  const previous = run();
  assertPass(previous, 'self-consistent two-packet admission');
  assert.match(previous.stdout, /Internal Normal talent total: PASS \(Heroes=7, relations=35\)/);
  assert.throws(() => assertInternalCoverage(previous), /Required internal Normal talent packet/);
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
  console.log('Internal Normal talent tests: PASS (10 packets, 1102 ordered relations, source and admission controls)');
} finally {
  await rm(temp, { recursive: true, force: true });
}
