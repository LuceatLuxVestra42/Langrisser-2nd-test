import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { loadAwakeningInputs } from './hero-15-awakening-internal-consumer.mjs';
import { validateSkillIdentities } from './validate-skill-identities.mjs';
import { validateHero15AwakeningReferencesData } from './validate-hero15-awakening-references.mjs';

const read = async path => JSON.parse(await readFile(path, 'utf8'));
const canonicalPath = 'canonical/hero-awakening-references.v1.json';
const pilotPath = 'evidence/source/awakening/hero-awakening-references-pilot-4-19-44.v1.json';
const raw48ePath = 'evidence/source/awakening/hero-awakening-references-99240-99287.v1.json';
const raw50dPath = 'evidence/source/awakening/hero-awakening-references-99190-99239.v1.json';
const raw50cPath = 'evidence/source/awakening/hero-awakening-references-127-99189.v1.json';
const raw50bPath = 'evidence/source/awakening/hero-awakening-references-74-126.v1.json';
const raw50Path = 'evidence/source/awakening/hero-awakening-references-20-73.v1.json';
const followupPath = 'evidence/source/awakening/hero-awakening-references-8-18.v1.json';
const nextPath = 'evidence/source/awakening/hero-awakening-references-1-3-5-6-7.v1.json';
const [evidence, owner] = await Promise.all([
  read('evidence/source/awakening/hero15-awakening-references.v1.json'),
  read(canonicalPath),
]);
const canonical = { ...owner, records: owner.records.filter(row => row.heroId === 15) };
const fresh = () => ({ evidence: structuredClone(evidence), canonical: structuredClone(canonical) });
const expected = { heroId: 15, sourceAwakenInfoId: 15, stageReferences: 2, skillReferences: 1, sourceGoodsEntries: 6, awakeningSkillIdentityAdmitted: false, unlockOrConsumptionSemantics: false, publication: false };
assert.deepEqual(validateHero15AwakeningReferencesData(fresh()), expected);

const cases = [
  [d => { d.evidence.sourceSnapshot.commit = '0'.repeat(40); }, 'source commit'],
  [d => { d.evidence.sourceSnapshot.tree = '0'.repeat(40); }, 'source tree'],
  [d => { d.evidence.sourceRecords.awakenInfo.blobSha1 = '0'.repeat(40); }, 'AwakenInfo blob'],
  [d => { d.evidence.sourceRecords.awakenInfo.sha256 = '0'.repeat(64); }, 'AwakenInfo SHA-256'],
  [d => { d.evidence.sourceRecords.awakenInfo.sourceArrayIndex = 12; }, 'Hero record locator'],
  [d => { d.evidence.sourceRecords.awakenInfo.fields.ID = 8; }, 'Hero to AwakenInfo endpoint'],
  [d => { d.evidence.sourceRecords.awakenInfo.fields.Awaken1LevelID = 1014; }, 'stage-one reference'],
  [d => { d.evidence.sourceRecords.awakenInfo.fields.Awaken1Material.reverse(); }, 'stage-one source order'],
  [d => { d.evidence.sourceRecords.awakenInfo.fields.Awaken1Material[0].Count = 4; }, 'stage-one raw count'],
  [d => { d.evidence.sourceRecords.awakenInfo.fields.Awaken2LevelID = 2014; }, 'stage-two reference'],
  [d => { d.evidence.sourceRecords.awakenInfo.fields.Level2SkillID = 12351; }, 'Skill reference'],
  [d => { d.evidence.sourceRecords.awakenInfo.fields.Awaken2Material[0].GoodsType = 5; }, 'Goods namespace'],
  [d => { d.evidence.sourceRecords.awakenLevelEndpoints.records.pop(); }, 'missing level endpoint'],
  [d => { d.evidence.sourceRecords.skillEndpoint.records[0].fields.ID = 12351; }, 'Skill endpoint'],
  [d => { d.evidence.sourceRecords.itemEndpoints.records[0].recordLocator = 'ConfigDataItemInfo#ID=3247'; }, 'Item endpoint locator'],
  [d => { d.canonical.records[0].stage2SourceGoods.reverse(); }, 'Canonical Goods order'],
  [d => { d.canonical.records[0].stage2SkillReference.skillId = 12351; }, 'Canonical Skill reference'],
  [d => { d.canonical.records[0].stage1SourceGoods[0].endpointNamespace = 'ConfigDataSkillInfo.ID'; }, 'Item namespace confusion'],
  [d => { d.canonical.records[0].stage1LevelReference.evidenceProvenance = 'wrong.json#field'; }, 'field provenance'],
  [d => { d.canonical.records[0].unlockCondition = true; }, 'unlock semantics escalation'],
  [d => { d.canonical.records[0].materialConsumptionRule = 'automatic'; }, 'consumption semantics escalation'],
  [d => { d.canonical.records[0].combatEffect = 'invented'; }, 'combat semantics escalation'],
  [d => { d.canonical.records.push(structuredClone(d.canonical.records[0])); }, 'duplicate Hero record'],
];
for (const [mutate, label] of cases) {
  const data = fresh();
  mutate(data);
  assert.throws(() => validateHero15AwakeningReferencesData(data), undefined, `must reject ${label}`);
}
console.log(`Hero 15 Awakening reference negative controls: PASS (${cases.length})`);

const validator = resolve('tools/validate-hero15-awakening-references.mjs');
const run = (cwd, cli = validator) => spawnSync(process.execPath, [cli], { cwd, encoding: 'utf8' });
function assertCoverage(result) {
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  const summaries = result.stdout.trim().split('\n').filter(line => line.startsWith('Awakening '));
  assert.equal(summaries[0], `Awakening pilot: PASS (Heroes=3, levels=6, Goods=18, Skills=2) ${pilotPath}`, 'Required Awakening pilot packet');
  assert.deepEqual(summaries.slice(1, 2), [
    `Awakening next: PASS (Heroes=5, levels=10, Goods=30, Skills=5) ${nextPath}`,
  ], 'Required Awakening second packet');
  assert.deepEqual(summaries.slice(2, 3), [`Awakening followup: PASS (Heroes=10, levels=20, Goods=60, Skills=10) ${followupPath}`], 'Required Awakening third packet');
  assert.equal(summaries[3], `Awakening raw50: PASS (Heroes=50, levels=100, Goods=300, Skills=41) ${raw50Path}`, 'Required Awakening fourth packet');
  assert.equal(summaries[4], `Awakening raw50b: PASS (Heroes=50, levels=100, Goods=300, Skills=50) ${raw50bPath}`, 'Required Awakening fifth packet');
  assert.equal(summaries[5], `Awakening raw50c: PASS (Heroes=50, levels=100, Goods=300, Skills=50) ${raw50cPath}`, 'Required Awakening sixth packet');
  assert.equal(summaries[6], `Awakening raw50d: PASS (Heroes=50, levels=100, Goods=300, Skills=50) ${raw50dPath}`, 'Required Awakening seventh packet');
  assert.equal(summaries[7], `Awakening raw48e: PASS (Heroes=48, levels=96, Goods=288, Skills=48) ${raw48ePath}`, 'Required Awakening eighth packet');
  assert.equal(summaries.length, 8);
  assert.equal(result.stdout.trim().split('\n').length, 9);
  assert.equal(result.stdout.trim().split('\n')[0], 'Hero 15 Awakening source references: PASS (2 level endpoints, 1 Skill reference, 6 ordered source Goods entries; no unlock, consumption, or publication semantics admitted)');
}
assertCoverage(run(process.cwd()));
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
assert.equal(owner.scope, 'Internal source-linked Awakening references for the existing 219 Heroes and the 48 Heroes in the 99240-99287 packet. Stage, Skill, and Goods values are ordered source references.');
assert.deepEqual(owner.records.map(row => row.heroId), [15, 4, 19, 44, 1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 45, 47, 48, 49, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 108, 109, 110, 111, 112, 113, 114, 115, 116, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 99161, 99162, 99163, 99164, 99165, 99166, 99167, 99168, 99169, 99170, 99171, 99172, 99173, 99174, 99175, 99176, 99177, 99178, 99179, 99180, 99181, 99182, 99183, 99184, 99185, 99186, 99187, 99188, 99189, 99190, 99191, 99192, 99193, 99194, 99195, 99196, 99197, 99198, 99199, 99200, 99201, 99202, 99203, 99204, 99205, 99206, 99207, 99208, 99209, 99210, 99211, 99212, 99213, 99214, 99215, 99216, 99217, 99218, 99219, 99220, 99221, 99222, 99223, 99224, 99225, 99226, 99227, 99228, 99229, 99230, 99231, 99232, 99233, 99234, 99235, 99236, 99237, 99238, 99239, 99240, 99241, 99242, 99243, 99244, 99245, 99246, 99247, 99248, 99249, 99250, 99251, 99252, 99253, 99254, 99255, 99256, 99257, 99258, 99259, 99260, 99261, 99262, 99263, 99264, 99265, 99266, 99267, 99268, 99269, 99270, 99271, 99272, 99273, 99274, 99275, 99276, 99277, 99278, 99279, 99280, 99281, 99282, 99283, 99284, 99285, 99286, 99287]);
assert.equal(digest(owner.records[0]), '1e8c7dafdab483b78f553bd56a042da7aee1cbf8d842d0fb0695b4ce2a91267d');
assert.equal(digest(owner.records.slice(1, 4)), '859865cfeccc521e06baebf2ccb8eec6acca887885e4f7aae2a6ccb9f0e391b8');
assert.equal(digest(owner.records.slice(0, 4)), '224cb04e31f9863e5e8e1472a8b7948c10ec5fae9d1d2ddbbc7e0295a9d75f36');
assert.equal(digest(owner.records.slice(4, 9)), '173b8bdeadaf1287c3fb3d4089abb1574a6c454e088c5af403587e379b048f2a');
assert.equal(digest(owner.records.slice(0, 9)), '4bf2ff106217577b52b2496f7d69c48cddf07ceba0eee52857204e8b6d586e3e');
for (const [path, expectedHash] of [
  ['evidence/source/awakening/hero15-awakening-references.v1.json', '4056069d0955a3e3cb015ca91aa6212bd8a600dc498071a312c02356d84e1afe'],
  [pilotPath, '46dd736a537d7a122d2079b46ac228d7fb544f11aedea26e6c2e0cf0c326ae7c'],
  [nextPath, 'd8e6b59e2e539adba8b1a246058010387ed0d4d756d06371b076aa20f5d609e4'],
  [followupPath, 'd01c240459fa6fb9d64e3d3cf925b5d306067b08bd5fc0c0744174613f72e809'],
  [raw50Path, '9750a259aa44964e124f9f671e4490ab4bfbcc29311482baeb8b5bf4413fc277'],
  [raw50bPath, 'aa434fe5c2154b86f10330825e3080e1c394c3f25651bd34d00da2601d47b06c'],
  [raw50cPath, '6b258a181a24c454885cbeec20d0a52638435ab73eaf0bea859cabb1018de4dc'],
  [raw50dPath, '2c8e6b0b066fc68b38d4709d4af837d9d6f50bab2db3651202682b5e0c36dda5'],
  ['canonical/skills.v1.json', 'fa2c4d94b651673e0338fc843e9802943d09ec76849a0fa15b62964a695f4f8b'],
]) {
  assert.equal(createHash('sha256').update(await readFile(path)).digest('hex'), expectedHash, path);
}
const [pilot, next, followup, raw50, raw50b, raw50c, raw50d, raw48e] = await Promise.all([read(pilotPath), read(nextPath), read(followupPath), read(raw50Path), read(raw50bPath), read(raw50cPath), read(raw50dPath), read(raw48ePath)]);
assert.equal(digest(owner.records.slice(219)), '6c7e7d9c20533b61675f30238d9aa9f3c7e8c2d4ee985b1ce910751e5aaa9d4a');
assert.equal(digest(owner.records), '55e65f1e0f3bdea4fd81f4120f5f7b5ddf31a4b6e5ea15bfa9a6b33a2bdddeff');
assert.equal(digest(owner.records.slice(169, 219)), 'db7145f839ae1302716653b5b1df729828ad5ed815c2e24436b1e6aafbdb157b');
assert.equal(digest(owner.records.slice(0, 219)), '16095cfd22dc09f8b1e81693f14cb46415f135d28e15666d8123538158050d3e');
assert.equal(digest(owner.records.slice(119, 169)), '4fab54c872e529246f921e627ab09c327f81262e8050aa1e884eb356d417759a');
assert.equal(digest(owner.records.slice(0, 169)), '64a81b61562d775238e2402f0b7a9a946ad7124e46fe3d651d4b062a84f3983c');
assert.equal(digest(owner.records.slice(69, 119)), '13e3c62154c2899f5654386be51c68753e28c93fe15ac109623c3fb0412e00f9');
assert.equal(digest(owner.records.slice(0, 119)), '1ca2449eecf2d2edc6712bb162a21f84b7da927e030367782e724ef2634b1383');
assert.equal(digest(owner.records.slice(19, 69)), '04ad0891064c2bc4e8c7938d1192ab3b3d2271b11d654a0b8ca75b7e179fadaf');
assert.equal(digest(owner.records.slice(0, 69)), '3f6e8df156a3da1b86b5fe573da05b48c20dbf484d09af4bef01a10ef3d46c48');
assert.equal(digest(owner.records.slice(9, 19)), '0f6b81e1e44a7532a3e160b8ebb6383b81a90f3d0b4827701b98bd39d2997ee4');
assert.equal(digest(owner.records.slice(0, 19)), '614152c3adcf7ec9f08f61a030aefe72f27ad6fc09bd44c6659f8ea8eba5f08a');
assert.deepEqual(next.heroes.map(hero => hero.heroId), [1, 3, 5, 6, 7]);
assert.deepEqual(pilot.heroes.map(hero => hero.heroId), [4, 19, 44]);
assert.deepEqual((await loadAwakeningInputs()).references.records, [owner.records[0]]);

const fixture = await mkdtemp(join(tmpdir(), 'awakening-reference-pilot-'));
const save = (path, value) => writeFile(join(fixture, path), JSON.stringify(value));
function rejected(pattern) {
  const result = run(fixture);
  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, pattern);
}
async function rejectMutation(path, original, mutate, pattern) {
  const data = structuredClone(original);
  mutate(data);
  await save(path, data);
  try { rejected(pattern); }
  finally { await save(path, original); }
}
try {
  // Reuse one isolated copy, including the other inputs of the real Skill Identity validator.
  await Promise.all(['canonical', 'evidence'].map(path => cp(path, join(fixture, path), { recursive: true })));
  assertCoverage(run(fixture));
  const changeHero = (path, packet, heroIndex, mutate, failure) =>
    rejectMutation(path, packet, data => mutate(data.heroes[heroIndex]), failure);
  await changeHero(pilotPath, pilot, 0, hero => {
    // Hero 5's verified Goods match Hero 4's at both stages. Substitute its actual references and endpoints.
    Object.assign(hero.awakenInfo.fields, { Awaken1LevelID: 1005, Awaken2LevelID: 2005, Level2SkillID: 12078 });
    hero.levelEndpoints = [{ ID: 1005, sourceArrayIndex: 3 }, { ID: 2005, sourceArrayIndex: 286 }];
    hero.skillEndpoint = { ID: 12078, sourceArrayIndex: 2125 };
  }, /AwakenInfo source fields or ordered Goods differ for Hero 4/);
  for (const field of ['Awaken2LevelID', 'Awaken2Material']) {
    await changeHero(pilotPath, pilot, 1, hero => { delete hero.awakenInfo.fields[field]; }, /AwakenInfo source fields or ordered Goods differ for Hero 19/);
  }
  for (const value of [null, 0, 12155]) {
    await changeHero(pilotPath, pilot, 1, hero => { hero.awakenInfo.fields.Level2SkillID = value; }, /AwakenInfo source fields or ordered Goods differ for Hero 19/);
  }
  await rejectMutation(canonicalPath, owner, data => {
    data.records[2].stage2SkillReference = data.records[1].stage2SkillReference;
  }, /Ordered Awakening references or provenance differ/);
  for (const value of [null, false]) {
    await changeHero(pilotPath, pilot, 2, hero => { hero.awakenInfo.fields.Awaken2Unlock = value; }, /AwakenInfo source fields or ordered Goods differ for Hero 44/);
  }
  await changeHero(pilotPath, pilot, 2, hero => { hero.awakenInfo.fields.Awaken2Material.reverse(); }, /AwakenInfo source fields or ordered Goods differ for Hero 44/);
  await changeHero(pilotPath, pilot, 0, hero => { hero.itemEndpoints[0].sourceArrayIndex = 440; }, /physical endpoints differ for Hero 4/);
  await changeHero(pilotPath, pilot, 0, hero => { hero.levelEndpoints[1].sourceArrayIndex = 286; }, /physical endpoints differ for Hero 4/);
  await changeHero(pilotPath, pilot, 2, hero => { hero.skillEndpoint.sourceArrayIndex = 2218; }, /physical endpoints differ for Hero 44/);
  await rejectMutation(pilotPath, pilot, data => { data.sourceFiles.itemEndpoints.sha256 = '0'.repeat(64); }, /Awakening pilot source pins differ/);
  await rejectMutation(canonicalPath, owner, data => { data.records.reverse(); }, /Awakening Canonical Hero order or population differs/);

  // Each donor has exactly the same ordered Goods as its recipient in both stages.
  for (const [index, donor] of [[0, next.heroes[1]], [3, pilot.heroes[2]]]) {
    const heroId = next.heroes[index].heroId;
    for (const field of ['Awaken1Material', 'Awaken2Material']) {
      assert.deepEqual(next.heroes[index].awakenInfo.fields[field], donor.awakenInfo.fields[field]);
    }
    await changeHero(nextPath, next, index, hero => {
      for (const field of ['Awaken1LevelID', 'Awaken2LevelID', 'Level2SkillID']) {
        hero.awakenInfo.fields[field] = donor.awakenInfo.fields[field];
      }
      hero.levelEndpoints = donor.levelEndpoints;
      hero.skillEndpoint = donor.skillEndpoint;
    }, new RegExp(`AwakenInfo source fields or ordered Goods differ for Hero ${heroId}\\b`));
  }
  await changeHero(nextPath, next, 3, hero => { delete hero.awakenInfo.fields.Awaken2Unlock; }, /AwakenInfo source fields or ordered Goods differ for Hero 6/);
  await changeHero(nextPath, next, 0, hero => {
    const goods = hero.awakenInfo.fields.Awaken1Material;
    [goods[1], goods[2]] = [goods[2], goods[1]];
  }, /AwakenInfo source fields or ordered Goods differ for Hero 1/);
  await changeHero(nextPath, next, 0, hero => {
    const item = hero.itemEndpoints.find(row => row.ID === 3251);
    assert.equal(item.sourceArrayIndex, 442);
    item.sourceArrayIndex = 443;
  }, /physical endpoints differ for Hero 1/);
  await rejectMutation(pilotPath, pilot, data => { data.heroes.reverse(); }, /Awakening pilot Hero order differs/);
  await rejectMutation(canonicalPath, owner, data => {
    data.records = [data.records[0], ...data.records.slice(4), ...data.records.slice(1, 4)];
  }, /Awakening Canonical Hero order or population differs/);
  await rejectMutation(nextPath, next, data => { data.heroes.reverse(); }, /Awakening next Hero order differs/);
  await rejectMutation(canonicalPath, owner, data => {
    [data.records[4], data.records[5]] = [data.records[5], data.records[4]];
  }, /Awakening Canonical Hero order or population differs/);
  await rejectMutation(canonicalPath, owner, data => {
    data.records[4].evidenceProvenance = data.records[1].evidenceProvenance;
  }, /Ordered Awakening references or provenance differ/);

  for (const records of [owner.records.slice(1), [...owner.records, owner.records[0]]]) {
    await save(canonicalPath, { ...owner, records });
    await assert.rejects(loadAwakeningInputs(fixture), /Expected one Hero 15 Awakening reference/);
    await assert.rejects(validateSkillIdentities(fixture), /\[HERO15_AWAKENING_REFERENCE\]/);
  }
  const wrongSkill = structuredClone(owner);
  wrongSkill.records[0].stage2SkillReference.skillId = 12155;
  await save(canonicalPath, wrongSkill);
  await assert.rejects(validateSkillIdentities(fixture), /\[HERO15_AWAKENING_REFERENCE\]/);
  await save(canonicalPath, owner);

  const registration = 'const approvedPackets = [pilotPacket, nextPacket, followupPacket, raw50Packet, raw50bPacket, raw50cPacket, raw50dPacket, raw48ePacket];';
  const implementation = await readFile(validator, 'utf8');
  assert.ok(implementation.includes(registration));
  const fixtureCli = join(fixture, 'validate-awakening.mjs');
  await writeFile(fixtureCli, implementation.replace(registration, 'const approvedPackets = [nextPacket, pilotPacket, followupPacket, raw50Packet, raw50bPacket, raw50cPacket, raw50dPacket, raw48ePacket];'));
  const reordered = run(fixture, fixtureCli);
  assert.equal(reordered.status, 1);
  assert.match(reordered.stderr, /Awakening Canonical Hero order or population differs/);

  await changeHero(followupPath, followup, 1, hero => {
    const donor = pilot.heroes[1];
    for (const field of ['Awaken1LevelID', 'Awaken2LevelID']) hero.awakenInfo.fields[field] = donor.awakenInfo.fields[field];
    delete hero.awakenInfo.fields.Level2SkillID;
    delete hero.awakenInfo.fields.Awaken2Unlock;
    hero.levelEndpoints = donor.levelEndpoints;
    delete hero.skillEndpoint;
  }, /AwakenInfo source fields or ordered Goods differ for Hero 9/);
  await changeHero(followupPath, followup, 0, hero => { hero.awakenInfo.fields.Awaken1Material.reverse(); }, /AwakenInfo source fields or ordered Goods differ for Hero 8/);
  await rejectMutation(followupPath, followup, data => { data.heroes.reverse(); }, /Awakening followup Hero order differs/);
  await rm(join(fixture, followupPath));
  rejected(/ENOENT[^\n]*hero-awakening-references-8-18\.v1\.json/);
  await save(canonicalPath, { ...owner, records: owner.records.slice(0, 9) });
  rejected(/Awakening Canonical Hero order or population differs/);
  await save(canonicalPath, owner);
  await save(followupPath, followup);





  await rejectMutation(raw48ePath, raw48e, data => { [data.heroes[0], data.heroes[1]] = [data.heroes[1], data.heroes[0]]; }, /Awakening raw48e Hero order differs/);
  await changeHero(raw48ePath, raw48e, 0, hero => {
    const donor = raw48e.heroes[4];
    for (const field of ['Awaken1LevelID', 'Awaken2LevelID', 'Level2SkillID']) hero.awakenInfo.fields[field] = donor.awakenInfo.fields[field];
    hero.levelEndpoints = donor.levelEndpoints; hero.skillEndpoint = donor.skillEndpoint;
  }, /AwakenInfo source fields or ordered Goods differ for Hero 99240/);
  await changeHero(raw48ePath, raw48e, 0, hero => { hero.skillEndpoint.sourceArrayIndex = 2959; }, /Awakening evidence shape or physical endpoints differ for Hero 99240/);
  await rm(join(fixture, raw48ePath));
  rejected(/ENOENT[^\n]*hero-awakening-references-99240-99287\.v1\.json/);
  await save(raw48ePath, raw48e);
  await save(canonicalPath, { ...owner, records: owner.records.slice(0, 219) });
  rejected(/Awakening Canonical Hero order or population differs/);
  const seventhScope = 'Internal source-linked Awakening references for the existing 169 Heroes and the 50 Heroes in the 99190-99239 packet. Stage, Skill, and Goods values are ordered source references.';
  const eStart = implementation.indexOf('const raw48ePacket = ');
  const eEnd = implementation.indexOf(registration, eStart);
  assert.ok(eStart >= 0 && eEnd > eStart);
  const sevenCli = (implementation.slice(0, eStart) + implementation.slice(eEnd)).replace(registration, 'const approvedPackets = [pilotPacket, nextPacket, followupPacket, raw50Packet, raw50bPacket, raw50cPacket, raw50dPacket];').replace(owner.scope, seventhScope);
  assert.equal(Buffer.byteLength(sevenCli), 69275);
  assert.equal(createHash('sha256').update(sevenCli).digest('hex'), '787a1053da62f454585aee7a5c0858a19b0eb48950e1024572071c752d3f169f');
  assert.equal(createHash('sha1').update('blob 69275\0').update(sevenCli).digest('hex'), 'c1bfd3aa4ad8e988c2e6102f21a9ea53d83025b7');
  await writeFile(fixtureCli, sevenCli); await rm(join(fixture, raw48ePath));
  await save(canonicalPath, { ...owner, scope: seventhScope, records: owner.records.slice(0, 219) });
  const sevenPackets = run(fixture, fixtureCli);
  assert.equal(sevenPackets.status, 0, sevenPackets.stderr);
  assert.match(sevenPackets.stdout, /Awakening raw50d: PASS/);
  assert.throws(() => assertCoverage(sevenPackets), /Required Awakening eighth packet/);
  await save(canonicalPath, owner); await save(raw48ePath, raw48e);

  await changeHero(raw50dPath, raw50d, 0, hero => {
    const donor = raw50d.heroes[4];
    for (const field of ['Awaken1LevelID', 'Awaken2LevelID', 'Level2SkillID']) hero.awakenInfo.fields[field] = donor.awakenInfo.fields[field];
    hero.levelEndpoints = donor.levelEndpoints; hero.skillEndpoint = donor.skillEndpoint;
  }, /AwakenInfo source fields or ordered Goods differ for Hero 99190/);
  await changeHero(raw50cPath, raw50c, 3, hero => {
    const donor = pilot.heroes[1];
    for (const field of ['Awaken1LevelID', 'Awaken2LevelID']) hero.awakenInfo.fields[field] = donor.awakenInfo.fields[field];
    delete hero.awakenInfo.fields.Level2SkillID; delete hero.awakenInfo.fields.Awaken2Unlock;
    hero.levelEndpoints = donor.levelEndpoints; delete hero.skillEndpoint;
  }, /AwakenInfo source fields or ordered Goods differ for Hero 131/);

  await changeHero(raw50dPath, raw50d, 0, hero => {
    const donor = raw50d.heroes[4];
    for (const field of ['Awaken1LevelID', 'Awaken2LevelID', 'Level2SkillID']) hero.awakenInfo.fields[field] = donor.awakenInfo.fields[field];
    hero.levelEndpoints = donor.levelEndpoints; hero.skillEndpoint = donor.skillEndpoint;
  }, /AwakenInfo source fields or ordered Goods differ for Hero 99190/);
  await changeHero(raw50dPath, raw50d, 0, hero => { hero.skillEndpoint.sourceArrayIndex = 2687; }, /Awakening evidence shape or physical endpoints differ for Hero 99190/);
  await rm(join(fixture, raw50dPath));
  rejected(/ENOENT[^\n]*hero-awakening-references-99190-99239\.v1\.json/);
  await save(raw50dPath, raw50d);
  await save(canonicalPath, { ...owner, records: owner.records.slice(0, 169) });
  rejected(/Awakening Canonical Hero order or population differs/);
  const sixthScope = 'Internal source-linked Awakening references for the existing 119 Heroes and the 50 Heroes in the 127-99189 packet. Stage, Skill, and Goods values are ordered source references.';
  const dStart = implementation.indexOf('const raw50dPacket = ');
  const dEnd = implementation.indexOf(registration, dStart);
  assert.ok(dStart >= 0 && dEnd > dStart);
  const sixCli = (implementation.slice(0, dStart) + implementation.slice(dEnd)).replace(registration, 'const approvedPackets = [pilotPacket, nextPacket, followupPacket, raw50Packet, raw50bPacket, raw50cPacket];').replace(owner.scope, sixthScope);
  assert.equal(Buffer.byteLength(sixCli), 56674);
  assert.equal(createHash('sha256').update(sixCli).digest('hex'), 'f57912c0be71422e72255ccfb5f4570b4e679f068bfdea8b8d94efcafd1bcd45');
  assert.equal(createHash('sha1').update('blob 56674\0').update(sixCli).digest('hex'), '25a56a08a1b8cf3952bbbabcfdc33baf786c5e39');
  await writeFile(fixtureCli, sixCli); await rm(join(fixture, raw50dPath));
  await save(canonicalPath, { ...owner, scope: sixthScope, records: owner.records.slice(0, 169) });
  const sixPackets = run(fixture, fixtureCli);
  assert.equal(sixPackets.status, 0, sixPackets.stderr);
  assert.match(sixPackets.stdout, /Awakening raw50c: PASS/);
  assert.throws(() => assertCoverage(sixPackets), /Required Awakening seventh packet/);
  await save(canonicalPath, owner); await save(raw50dPath, raw50d);

  await changeHero(raw50cPath, raw50c, 3, hero => { hero.skillEndpoint.sourceArrayIndex = 2203; }, /Awakening evidence shape or physical endpoints differ for Hero 131/);
  await rm(join(fixture, raw50cPath));
  rejected(/ENOENT[^\n]*hero-awakening-references-127-99189\.v1\.json/);
  await save(raw50cPath, raw50c);
  await save(canonicalPath, { ...owner, records: owner.records.slice(0, 119) });
  rejected(/Awakening Canonical Hero order or population differs/);
  const fifthScope = 'Internal source-linked Awakening references for the existing 69 Heroes and the 50 Heroes in the 74-126 packet. Stage, Skill, and Goods values are ordered source references.';
  const cStart = implementation.indexOf('const raw50cPacket = ');
  const cEnd = implementation.indexOf(registration, cStart);
  assert.ok(cStart >= 0 && cEnd > cStart);
  const fiveCli = (implementation.slice(0, cStart) + implementation.slice(cEnd)).replace(registration, 'const approvedPackets = [pilotPacket, nextPacket, followupPacket, raw50Packet, raw50bPacket];').replace(owner.scope, fifthScope);
  assert.equal(Buffer.byteLength(fiveCli), 44115);
  assert.equal(createHash('sha256').update(fiveCli).digest('hex'), 'c2908b61a326e1b3446f76e45625c50528202bdb625607b5b59f68fad72bc522');
  assert.equal(createHash('sha1').update('blob 44115\0').update(fiveCli).digest('hex'), '292cbf15dce0931d9c313b8a7a968b8f9174e043');
  await writeFile(fixtureCli, fiveCli);
  await rm(join(fixture, raw50cPath));
  await save(canonicalPath, { ...owner, scope: fifthScope, records: owner.records.slice(0, 119) });
  const fivePackets = run(fixture, fixtureCli);
  assert.equal(fivePackets.status, 0, fivePackets.stderr);
  assert.match(fivePackets.stdout, /Awakening raw50b: PASS/);
  assert.throws(() => assertCoverage(fivePackets), /Required Awakening sixth packet/);
  await save(canonicalPath, owner);
  await save(raw50cPath, raw50c);

  await changeHero(raw50bPath, raw50b, 0, hero => {
    const donor = raw50.heroes.find(row => row.heroId === 29);
    for (const field of ['Awaken1LevelID', 'Awaken2LevelID', 'Level2SkillID']) hero.awakenInfo.fields[field] = donor.awakenInfo.fields[field];
    hero.levelEndpoints = donor.levelEndpoints; hero.skillEndpoint = donor.skillEndpoint;
  }, /AwakenInfo source fields or ordered Goods differ for Hero 74/);
  for (const value of [null, 0, false]) await changeHero(raw50Path, raw50, 23, hero => {
    hero.awakenInfo.fields.Level2SkillID = value;
  }, /AwakenInfo source fields or ordered Goods differ for Hero 43/);
  for (const value of [null, 0, false]) await changeHero(raw50Path, raw50, 23, hero => {
    hero.awakenInfo.fields.Awaken2Unlock = value;
  }, /AwakenInfo source fields or ordered Goods differ for Hero 43/);
  await rm(join(fixture, raw50bPath));
  rejected(/ENOENT[^\n]*hero-awakening-references-74-126\.v1\.json/);
  await save(canonicalPath, { ...owner, records: owner.records.slice(0, 69) });
  rejected(/Awakening Canonical Hero order or population differs/);
  const exactScope = 'Internal source-linked Awakening references for the existing 19 Heroes and the 50 Heroes in the 20-73 packet. Stage, Skill, and Goods values are ordered source references.';
  const raw50bStart = implementation.indexOf('const raw50bPacket = ');
  const raw50bEnd = implementation.indexOf(registration, raw50bStart);
  assert.ok(raw50bStart >= 0 && raw50bEnd > raw50bStart);
  const fourCli = (implementation.slice(0, raw50bStart) + implementation.slice(raw50bEnd)).replace(registration, 'const approvedPackets = [pilotPacket, nextPacket, followupPacket, raw50Packet];').replace(owner.scope, exactScope);
  assert.equal(Buffer.byteLength(fourCli), 31732);
  assert.equal(createHash('sha256').update(fourCli).digest('hex'), 'e7479f5edafad68dbd29dcd3b731c3d2d7151f1fa801d855858783f68f7986bc');
  assert.equal(createHash('sha1').update('blob 31732\0').update(fourCli).digest('hex'), 'e5d3c963860754048e17a8bfd184994c4f1ff6d0');
  await writeFile(fixtureCli, fourCli);
  await save(canonicalPath, { ...owner, scope: exactScope, records: owner.records.slice(0, 69) });
  const fourPackets = run(fixture, fixtureCli);
  assert.equal(fourPackets.status, 0, fourPackets.stderr);
  assert.match(fourPackets.stdout, /Awakening raw50: PASS/);
  assert.throws(() => assertCoverage(fourPackets), /Required Awakening fifth packet/);
  await save(canonicalPath, owner);
  await save(raw50bPath, raw50b);

  await changeHero(raw50Path, raw50, 0, hero => {
    const donor = pilot.heroes[2];
    for (const field of ['Awaken1LevelID', 'Awaken2LevelID', 'Level2SkillID']) hero.awakenInfo.fields[field] = donor.awakenInfo.fields[field];
    delete hero.awakenInfo.fields.Awaken2Unlock;
    hero.levelEndpoints = donor.levelEndpoints; hero.skillEndpoint = donor.skillEndpoint;
  }, /AwakenInfo source fields or ordered Goods differ for Hero 20/);
  for (const value of [null, 0]) await changeHero(raw50Path, raw50, 4, hero => { hero.awakenInfo.fields.Level2SkillID = value; }, /AwakenInfo source fields or ordered Goods differ for Hero 24/);
  for (const value of [null, false]) await changeHero(raw50Path, raw50, 4, hero => { hero.awakenInfo.fields.Awaken2Unlock = value; }, /AwakenInfo source fields or ordered Goods differ for Hero 24/);
  await rm(join(fixture, raw50Path));
  rejected(/ENOENT[^\n]*hero-awakening-references-20-73\.v1\.json/);
  await save(canonicalPath, { ...owner, records: owner.records.slice(0, 19) });
  rejected(/Awakening Canonical Hero order or population differs/);
  const lastScope = 'Internal source-linked Awakening references for Heroes 15, 4, 19, 44, 1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, and 18. Stage, Skill, and Goods values are ordered source references.';
  const rawStart = implementation.indexOf('const raw50Packet = ');
  const rawEnd = implementation.indexOf(registration, rawStart);
  assert.ok(rawStart >= 0 && rawEnd > rawStart);
  const threePacketsCli = (implementation.slice(0, rawStart) + implementation.slice(rawEnd)).replace(registration, 'const approvedPackets = [pilotPacket, nextPacket, followupPacket];').replace(owner.scope, lastScope);
  assert.equal(Buffer.byteLength(threePacketsCli), 19846);
  assert.equal(createHash('sha256').update(threePacketsCli).digest('hex'), '037d7ea4d0aaa530142aef6b4f1790676f60b3f4130dc3bda7557f25a4432cbb');
  await writeFile(fixtureCli, threePacketsCli);
  await save(canonicalPath, { ...owner, scope: lastScope, records: owner.records.slice(0, 19) });
  const threePackets = run(fixture, fixtureCli);
  assert.equal(threePackets.status, 0, threePackets.stderr);
  assert.match(threePackets.stdout, /Awakening followup: PASS/);
  assert.throws(() => assertCoverage(threePackets), /Required Awakening fourth packet/);
  await save(canonicalPath, owner);
  await save(raw50Path, raw50);

  // Reconstruct the exact two-packet validator shipped at the prior baseline.
  const priorScope = 'Internal source-linked Awakening references for Heroes 15, 4, 19, 44, 1, 3, 5, 6, and 7. Stage, Skill, and Goods values are ordered source references.';
  const descriptorStart = implementation.indexOf('const followupPacket = ');
  const descriptorEnd = implementation.indexOf(registration, descriptorStart);
  assert.ok(descriptorStart >= 0 && descriptorEnd > descriptorStart);
  const withoutFollowup = implementation.slice(0, descriptorStart) + implementation.slice(descriptorEnd);
  const stale = withoutFollowup.replace(registration, 'const approvedPackets = [pilotPacket, nextPacket];').replace(owner.scope, priorScope);
  assert.equal(Buffer.byteLength(stale), 17244, 'Prior validator length');
  assert.equal(createHash('sha256').update(stale).digest('hex'), '54a47b711e4572d53c7f2799fb7313f5b9408310fe0bb7f0c9f3c4eef2838aaa', 'Prior validator SHA-256');
  await writeFile(fixtureCli, stale);
  await rm(join(fixture, followupPath));
  await save(canonicalPath, { ...owner, scope: priorScope, records: owner.records.slice(0, 9) });
  const twoPackets = run(fixture, fixtureCli);
  assert.equal(twoPackets.status, 0, twoPackets.stderr);
  assert.match(twoPackets.stdout, /Awakening pilot: PASS \(Heroes=3, levels=6, Goods=18, Skills=2\)/);
  assert.match(twoPackets.stdout, /Awakening next: PASS \(Heroes=5, levels=10, Goods=30, Skills=5\)/);
  assert.throws(() => assertCoverage(twoPackets), /Required Awakening third packet/);
  await save(canonicalPath, owner);
  await save(followupPath, followup);

  // Exercise the real CLI with only the first packet admitted and its previous scope restored.
  await rm(join(fixture, nextPath));
  rejected(/ENOENT[^\n]*hero-awakening-references-1-3-5-6-7\.v1\.json/);
  await save(canonicalPath, { ...owner, records: owner.records.slice(0, 4) });
  rejected(/Awakening Canonical Hero order or population differs/);
  const pilotScope = 'Internal source-linked Awakening references for Heroes 15, 4, 19, and 44. Stage, Skill, and Goods values are ordered source references.';
  assert.ok(implementation.includes(owner.scope));
  await writeFile(fixtureCli, implementation.replace(registration, 'const approvedPackets = [pilotPacket];').replace(owner.scope, pilotScope));
  await save(canonicalPath, { ...owner, scope: pilotScope, records: owner.records.slice(0, 4) });
  const pilotOnly = run(fixture, fixtureCli);
  assert.equal(pilotOnly.status, 0, pilotOnly.stderr);
  assert.match(pilotOnly.stdout, /Awakening pilot: PASS/);
  assert.throws(() => assertCoverage(pilotOnly), /Required Awakening second packet/);

  await save(canonicalPath, owner);
  await save(nextPath, next);
  await rm(join(fixture, pilotPath));
  rejected(/ENOENT[^\n]*hero-awakening-references-pilot-4-19-44\.v1\.json/);
  await save(canonicalPath, { ...owner, records: [owner.records[0], ...owner.records.slice(4)] });
  rejected(/Awakening Canonical Hero order or population differs/);

  await rm(join(fixture, nextPath));

  // Replay the prior CLI's single-owner read and validator on the reduced fixture.
  const previousScope = 'One Hero 15 source-linked Awakening projection. Stage, Skill, and Goods values are source references only; no unlock, completion, consumption, acquisition, equip, combat, or publication semantics.';
  await save(canonicalPath, { ...owner, scope: previousScope, records: [owner.records[0]] });
  const priorCli = `
    import { readFileSync } from 'node:fs';
    import { validateHero15AwakeningReferencesData } from ${JSON.stringify(validator)};
    const read = path => JSON.parse(readFileSync(path, 'utf8'));
    validateHero15AwakeningReferencesData({
      evidence: read('evidence/source/awakening/hero15-awakening-references.v1.json'),
      canonical: read(${JSON.stringify(canonicalPath)}),
    });
    console.log('Hero 15 Awakening source references: PASS');
  `;
  const reduced = spawnSync(process.execPath, ['--input-type=module', '-e', priorCli], { cwd: fixture, encoding: 'utf8' });
  assert.equal(reduced.status, 0, reduced.stderr);
  assert.match(reduced.stdout, /Hero 15 Awakening source references: PASS/);
  assert.throws(() => assertCoverage(reduced), /Required Awakening pilot packet/);
} finally {
  await rm(fixture, { recursive: true, force: true });
}
console.log('Awakening pilot source, optional fields, physical endpoints, Liana consumers and required packet controls: PASS');
