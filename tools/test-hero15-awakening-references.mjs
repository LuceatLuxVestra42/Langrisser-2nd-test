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
const run = cwd => spawnSync(process.execPath, [validator], { cwd, encoding: 'utf8' });
function assertCoverage(result) {
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(result.stdout.split('\n').includes(
    `Awakening pilot: PASS (Heroes=3, levels=6, Goods=18, Skills=2) ${pilotPath}`), 'Required Awakening pilot packet');
}
assertCoverage(run(process.cwd()));
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
assert.deepEqual(owner.records.map(row => row.heroId), [15, 4, 19, 44]);
assert.equal(digest(owner.records[0]), '1e8c7dafdab483b78f553bd56a042da7aee1cbf8d842d0fb0695b4ce2a91267d');
assert.equal(digest(owner.records.slice(1)), '859865cfeccc521e06baebf2ccb8eec6acca887885e4f7aae2a6ccb9f0e391b8');
const pilot = await read(pilotPath);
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
  const changeHero = (heroIndex, mutate, failure) =>
    rejectMutation(pilotPath, pilot, packet => mutate(packet.heroes[heroIndex]), failure);
  await changeHero(0, hero => {
    // Hero 5's verified Goods match Hero 4's at both stages. Substitute its actual references and endpoints.
    Object.assign(hero.awakenInfo.fields, { Awaken1LevelID: 1005, Awaken2LevelID: 2005, Level2SkillID: 12078 });
    hero.levelEndpoints = [{ ID: 1005, sourceArrayIndex: 3 }, { ID: 2005, sourceArrayIndex: 286 }];
    hero.skillEndpoint = { ID: 12078, sourceArrayIndex: 2125 };
  }, /AwakenInfo source fields or ordered Goods differ for Hero 4/);
  for (const field of ['Awaken2LevelID', 'Awaken2Material']) {
    await changeHero(1, hero => { delete hero.awakenInfo.fields[field]; }, /AwakenInfo source fields or ordered Goods differ for Hero 19/);
  }
  for (const value of [null, 0, 12155]) {
    await changeHero(1, hero => { hero.awakenInfo.fields.Level2SkillID = value; }, /AwakenInfo source fields or ordered Goods differ for Hero 19/);
  }
  await rejectMutation(canonicalPath, owner, data => {
    data.records[2].stage2SkillReference = data.records[1].stage2SkillReference;
  }, /Ordered pilot Awakening references or provenance differ/);
  for (const value of [null, false]) {
    await changeHero(2, hero => { hero.awakenInfo.fields.Awaken2Unlock = value; }, /AwakenInfo source fields or ordered Goods differ for Hero 44/);
  }
  await changeHero(2, hero => { hero.awakenInfo.fields.Awaken2Material.reverse(); }, /AwakenInfo source fields or ordered Goods differ for Hero 44/);
  await changeHero(0, hero => { hero.itemEndpoints[0].sourceArrayIndex = 440; }, /physical endpoints differ for Hero 4/);
  await changeHero(0, hero => { hero.levelEndpoints[1].sourceArrayIndex = 286; }, /physical endpoints differ for Hero 4/);
  await changeHero(2, hero => { hero.skillEndpoint.sourceArrayIndex = 2218; }, /physical endpoints differ for Hero 44/);
  await rejectMutation(pilotPath, pilot, data => { data.sourceFiles.itemEndpoints.sha256 = '0'.repeat(64); }, /Awakening pilot source pins differ/);
  await rejectMutation(canonicalPath, owner, data => { data.records.reverse(); }, /Awakening Canonical Hero order or population differs/);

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

  await rm(join(fixture, pilotPath));
  rejected(/ENOENT[^\n]*hero-awakening-references-pilot-4-19-44\.v1\.json/);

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
