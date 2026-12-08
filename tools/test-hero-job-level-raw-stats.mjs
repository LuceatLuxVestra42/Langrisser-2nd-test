import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { copyFile, mkdir, mkdtemp, readFile, rm, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { generalMaterialInputs, isHero15TerminalMaterialLevel, loadAndValidateInternalJobLevelRawStats, validateHero15JobLevelRawStats, validateHeroJobLevelRawStats } from './validate-hero-job-level-raw-stats.mjs';
import { load as loadHero15JobLevels, render as renderHero15JobLevels, OUTPUT as hero15JobLevelOutput } from './hero-15-job-level-internal.mjs';
import { projectHeroJobLevelSourceStats } from './generate.mjs';
import { extractFunction } from './test-app-function-source.mjs';
import { runInNewContext } from 'node:vm';

const root = process.cwd();
const json = async file => JSON.parse(await readFile(resolve(root, file), 'utf8'));
const evidenceBytes = await readFile(resolve(root, 'evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-6-8-raw-stats.v1.json'));
const base = {
  heroIdentities: await json('canonical/hero-identities.v1.json'),
  heroJobRelations: await json('canonical/hero-job-relations.v1.json'),
  connections: await json('evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-5-6-8.json'),
  jobs: await json('evidence/source/configdata/ConfigDataJobInfo.records-hero-5-6-8.json'),
  manifest: await json('evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-6-8-raw-stats.source-manifest.v1.json'),
  evidence: JSON.parse(evidenceBytes.toString('utf8')),
  canonical: await json('canonical/hero-job-level-raw-stats.v1.json'),
  heroes: await json('canonical/heroes.v1.json'),
  evidenceSha256: createHash('sha256').update(evidenceBytes).digest('hex'),
};

base.legacyCanonical = { ...base.canonical, scope: 'Raw ConfigDataJobLevel stat fields for every JobLevel_ID explicitly referenced by the 12 normal JobConnections of Hero 6 and 8. Values remain Job/JobLevel source facts; no Hero-level, Star, Hero-rank modifier, formula, mastery, bond effect, derived stat, or final combat stat is asserted. The selected 50 records contain DEX_INI but no DEX_UP field; no Dexterity growth value is inferred.', records: base.canonical.records.filter(row => [6, 8].includes(row.heroId)) };
const [hero15SourceManifest, hero15ConnectionEvidence, hero15JobEvidence, hero15LevelEvidence, hero15ManifestBytes, hero15ConnectionBytes, hero15JobBytes, hero15LevelBytes] = await Promise.all([
  json('evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-15-raw-stats.source-manifest.v1.json'),
  json('evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-15-job-level-raw-stats.v1.json'),
  json('evidence/source/configdata/ConfigDataJobInfo.records-hero-15-job-level-raw-stats.v1.json'),
  json('evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-15-raw-stats.v1.json'),
  readFile('evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-15-raw-stats.source-manifest.v1.json'),
  readFile('evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-15-job-level-raw-stats.v1.json'),
  readFile('evidence/source/configdata/ConfigDataJobInfo.records-hero-15-job-level-raw-stats.v1.json'),
  readFile('evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-15-raw-stats.v1.json'),
]);
base.hero15Validation = {
  heroIdentities: base.heroIdentities, heroJobRelations: base.heroJobRelations, canonical: base.canonical,
  sourceManifest: hero15SourceManifest, connectionEvidence: hero15ConnectionEvidence, jobEvidence: hero15JobEvidence,
  levelEvidence: hero15LevelEvidence,
  evidenceHashes: Object.fromEntries([
    ['manifest', hero15ManifestBytes], ['connection', hero15ConnectionBytes], ['job', hero15JobBytes], ['level', hero15LevelBytes],
  ].map(([key, bytes]) => [key, createHash('sha256').update(bytes).digest('hex')])),
};

validateHeroJobLevelRawStats({ ...base, canonical: base.legacyCanonical });
validateHero15JobLevelRawStats(base.hero15Validation);
let rejected = 0;
const reject = (label, mutate) => {
  const fixture = structuredClone(base);
  mutate(fixture);
  assert.throws(() => validateHeroJobLevelRawStats({ ...fixture, canonical: fixture.legacyCanonical }), undefined, `${label} must be rejected`);
  rejected += 1;
};

reject('duplicate Canonical JobLevel ID', x => x.legacyCanonical.records.push(structuredClone(x.legacyCanonical.records[0])));
reject('Canonical Source value mismatch', x => { x.legacyCanonical.records[0].rawStats.HP_INI += 1; });
reject('unapproved Hero ID', x => { x.legacyCanonical.records[0].heroId = 9; });
reject('wrong Job endpoint', x => { x.legacyCanonical.records[0].jobId = 999; });
reject('invented DEX_UP field', x => { x.legacyCanonical.records[0].rawStats.DEX_UP = 0; });
reject('wrong Source locator', x => { x.legacyCanonical.records[0].provenance.jobLevel = 'data/configdata/guessed.json#ID=601'; });
reject('wrong Source commit pin', x => { x.manifest.source.commit = '0000000000000000000000000000000000000000'; });
reject('unmatched preserved Evidence value', x => { x.evidence.records[0].HP_INI += 1; });
reject('missing JobLevel Endpoint', x => { x.evidence.records.pop(); });
reject('missing Hero–Job endpoint', x => { x.heroJobRelations.records = x.heroJobRelations.records.filter(r => !(r.heroId === 6 && r.jobId === 301)); });
reject('wrong JobInfo rank', x => { x.jobs.find(r => r.ID === 301).Rank += 1; });

const projected = projectHeroJobLevelSourceStats(base.heroes, base.canonical);
assert.deepEqual([...projected.keys()].sort(), [6, 8]);
assert.equal(projected.get(6).length, 25);
assert.equal(projected.get(8).length, 25);
for (const heroId of [6, 8]) {
  const expectedRows = base.canonical.records.filter((row) => row.heroId === heroId).map((row) => ({
    jobConnectionId: row.jobConnectionId,
    jobId: row.jobId,
    jobRank: row.jobRank,
    jobLevelId: row.jobLevelId,
    jobLevelUpHeroLevel: row.jobLevelUpHeroLevel,
    rankCode: row.rankCode,
    rawStats: row.rawStats,
  }));
  assert.deepEqual(projected.get(heroId), expectedRows, `Hero ${heroId} projection preserves the exact admitted raw fields`);
}
const publicHeroes = (await json('generated/hero-slice.v1.json')).heroes;
assert.equal(publicHeroes.some(({ id }) => id === 15), false);
for (const hero of publicHeroes) {
  assert.deepEqual(hero.jobLevelSourceStats, projected.get(hero.id), `Hero ${hero.id} must follow the admitted raw JobLevel scope`);
}
const rejectProjection = (label, mutateHeroes, mutateStats) => {
  const heroes = structuredClone(base.heroes);
  const stats = structuredClone(base.canonical);
  mutateHeroes?.(heroes);
  mutateStats?.(stats);
  assert.throws(() => projectHeroJobLevelSourceStats(heroes, stats), undefined, label);
  rejected += 1;
};
rejectProjection('projection rejects an out-of-scope Hero', null, x => { x.records[0].heroId = 9; });
rejectProjection('projection rejects a wrong Job endpoint', null, x => { x.records[0].jobId = 999; });
rejectProjection('projection rejects a wrong JobConnection endpoint', null, x => { x.records[0].jobConnectionId = 999; });
rejectProjection('projection rejects a duplicate JobLevel endpoint', null, x => x.records.push(structuredClone(x.records[0])));
rejectProjection('projection rejects a missing JobLevel record', null, x => x.records.pop());
rejectProjection('projection rejects a missing JobConnection coverage', null, x => {
  const rows = x.records.filter(row => row.heroId === 6 && row.jobConnectionId === 60);
  const target = base.heroes.records.find(row => row.id === 6).jobConnections.find(row => row.connectionId === 61);
  for (const row of rows) { row.jobConnectionId = target.connectionId; row.jobId = target.jobId; }
});
rejectProjection('projection rejects an extra raw field', null, x => { x.records[0].rawStats.DEX_UP = 0; });
rejectProjection('projection rejects a missing raw field', null, x => { delete x.records[0].rawStats.HP_INI; });
rejectProjection('projection rejects a missing canonical Hero endpoint', x => { x.records = x.records.filter(row => row.id !== 8); });
rejectProjection('projection rejects a duplicate canonical connection', x => { x.records.find(row => row.id === 6).jobConnections.push(structuredClone(x.records.find(row => row.id === 6).jobConnections[0])); });

const rejectHero15 = (label, mutate) => {
  const fixture = structuredClone(base.hero15Validation);
  mutate(fixture);
  assert.throws(() => validateHero15JobLevelRawStats(fixture), undefined, `${label} must be rejected`);
  rejected += 1;
};
rejectHero15('Hero 15 JobLevels_ID endpoint mismatch', x => { x.connectionEvidence.records[0].JobLevels_ID[0] = 802; });
rejectHero15('shared Job ID cannot inherit Hero 8 Connection 83 JobLevels_ID', x => { x.connectionEvidence.records[3].JobLevels_ID = [831, 832, 833, 834]; });
rejectHero15('Hero 15 Connection omitted', x => { x.connectionEvidence.records.pop(); });
rejectHero15('Hero 15 Job_ID mismatch', x => { x.connectionEvidence.records[3].Job_ID = 7030; });
rejectHero15('Hero 15 JobInfo Rank mismatch', x => { x.jobEvidence.records[0].Rank += 1; });
rejectHero15('Hero 15 JobLevel record omitted', x => { x.levelEvidence.records.pop(); });
rejectHero15('Hero 15 raw stat tampering', x => { x.levelEvidence.records[0].HP_INI += 1; });
rejectHero15('Hero 15 source pin tampering', x => { x.sourceManifest.source.connection.gitBlobSha1 = '0'.repeat(40); });
rejectHero15('Hero 15 source locator tampering', x => { x.connectionEvidence.source.path = 'guessed.json'; });
rejectHero15('Hero 15 Provenance tampering', x => { x.canonical.records.find(row => row.heroId === 15).provenance.jobConnection = 'guessed.json#ID=150'; });
rejectHero15('Hero 15 unapproved relation endpoint', x => { x.heroJobRelations.records = x.heroJobRelations.records.filter(row => !(row.heroId === 15 && row.jobId === 802)); });
rejectHero15('Hero 15 DEX_UP inference', x => { x.canonical.records.find(row => row.heroId === 15).rawStats.DEX_UP = 0; });
rejectHero15('Hero 15 duplicated Canonical endpoint', x => { x.canonical.records.push(structuredClone(x.canonical.records.find(row => row.heroId === 15))); });
rejectHero15('Hero 15 Canonical raw field tampering', x => { x.canonical.records.find(row => row.heroId === 15).rawStats.HP_INI += 1; });
rejectHero15('Hero 15 Evidence digest tampering', x => { x.evidenceHashes.level = '0'.repeat(64); });
rejectHero15('Hero 15 Generation scope expansion', x => { x.canonical.records.find(row => row.heroId === 15).heroId = 6; });
assert.deepEqual([...projected.keys()].sort(), [6, 8], 'Hero 15 Semantic admission must not expand the public generated projection');

const [appSource, generatedHeroData] = await Promise.all([
  readFile('app.js', 'utf8'),
  json('generated/hero-slice.v1.json'),
]);
const makeElement = (tagName = '#text') => ({
  tagName, children: [], className: '', textContent: '', attributes: {},
  append(...children) { this.children.push(...children); },
  setAttribute(key, value) { this.attributes[key] = value; },
});
const document = { createElement: (tag) => makeElement(tag) };
const uiFunction = extractFunction(appSource, 'makeJobLevelSourceStatsPresentation');
const makePresentation = runInNewContext(`(() => { ${uiFunction}; return makeJobLevelSourceStatsPresentation; })()`, { document, Error, Number, Object, Map });
for (const heroId of [6, 8]) {
  const hero = generatedHeroData.heroes.find((row) => row.id === heroId);
  const details = makePresentation(hero);
  assert.equal(details.tagName, 'details');
  assert.equal(details.className, 'job-level-source-stats');
  assert.equal(details.children[0].textContent, 'CN ConfigData 원본 JobLevel 필드 · 최종 전투 능력치 아님');
  assert.match(details.children[1].textContent, /전투 능력치 환산·성장 적용이나 나열 순서의 의미는 주장하지 않습니다/);
  assert.equal(details.children.length, hero.jobConnections.length + 2, 'one disclosure, one note, and exact JobConnection groups');
  assert.ok(details.children.slice(2).every((group) => group.tagName === 'details'));
}
assert.equal(makePresentation(generatedHeroData.heroes.find((row) => row.id === 5)), null);
assert.ok(!uiFunction.includes('innerHTML'), 'raw source fields are rendered through textContent only');

// The required CI step runs this test from the candidate checkout.
const cli = execFileSync(process.execPath, ['tools/validate-hero-job-level-raw-stats.mjs'], { cwd: root, encoding: 'utf8' });
assert.match(cli, /Hero JobLevel raw stats: PASS \(18 normal JobConnections, 75 JobLevel records/);
assert.match(cli, /Internal Hero JobLevel raw stats: PASS \(1370 normal JobConnections, 5712 JobLevel records\)/);
const materialSummary = 'Hero 15 Normal JobLevel raw materials: PASS (6 connections, 25 levels, 73 tuples, 21 endpoints, 6 terminal markers)';
const totalMaterialSummary = 'Internal Normal JobLevel raw materials: PASS (267 heroes, 1388 connections, 5787 levels, 16763 tuples, 53 endpoints, 1388 terminal markers)';
assert.deepEqual(cli.trimEnd().split('\n').slice(0, 2), [
  'Hero JobLevel raw stats: PASS (18 normal JobConnections, 75 JobLevel records; public projection remains Heroes 6/8 only; no derived stats)',
  'Internal Hero JobLevel raw stats: PASS (1370 normal JobConnections, 5712 JobLevel records)',
]);
assert.equal(cli.trimEnd().split('\n').length, 4);
assert.equal(cli.trimEnd().split('\n')[2], materialSummary);
assert.equal(cli.trimEnd().split('\n')[3], totalMaterialSummary);
process.stdout.write(cli);

const marker = { GoodsType: 5, Id: 40, Count: 999 };
const sourceOrder = [1501, 1502, 1503];
assert.equal(isHero15TerminalMaterialLevel([marker], 1503, sourceOrder), true);
assert.equal(isHero15TerminalMaterialLevel([{ ...marker, Count: 998 }], 1503, sourceOrder), false);
assert.equal(isHero15TerminalMaterialLevel([{ ...marker, Id: 4 }], 1503, sourceOrder), false);
assert.equal(isHero15TerminalMaterialLevel([{ ...marker, GoodsType: 6 }], 1503, sourceOrder), false);
assert.equal(isHero15TerminalMaterialLevel([marker], 1502, sourceOrder), false);
assert.equal(isHero15TerminalMaterialLevel([marker, { GoodsType: 5, Id: 4, Count: 3 }], 1503, sourceOrder), false);

const internalCanonical = 'canonical/hero-job-level-raw-stats-internal.v1.json';
const internalEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-3-4-5-7-9.v1.json';
const nextEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-10-11-12-13-14-17-18-19-20-21.v1.json';
const thirtyEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-22-53.v1.json';
const fourthEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-54-84.v1.json';
const fifthEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-85-138.v1.json';
const sixthEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-139-99200.v1.json';
const seventhEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-99201-99250.v1.json';
const eighthEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-99251-99287.v1.json';
const ninthEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-matthew.v1.json';
const lanceEvidence = 'evidence/source/configdata/hero-job-level-raw-stats-normal-lance.v1.json';
const lanceAdvancement = 'evidence/source/jobs/hero16-job-advancement-direct.v1.json';
const lanceTalent = 'evidence/source/configdata/hero-16-talent.v1.json';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function assertInternalCoverage(records, summary) {
  const paths = [...new Set(records.map(row => row.provenance.jobLevel.split('#')[0]))];
  assert.deepEqual(paths, [internalEvidence, nextEvidence, thirtyEvidence, fourthEvidence, fifthEvidence, sixthEvidence, seventhEvidence, eighthEvidence, ninthEvidence, lanceEvidence], 'Required internal evidence packets');
  assert.deepEqual(summary, { connectionCount: 1370, jobLevelCount: 5712 });
  const pilot = records.slice(0, 129);
  const next = records.slice(129, 374);
  const thirty = records.slice(374, 1066);
  const fourth = records.slice(1066, 1752);
  const fifth = records.slice(1752, 2890);
  const sixth = records.slice(2890, 3972);
  const seventh = records.slice(3972, 4968);
  const eighth = records.slice(4968, 5637);
  const ninth = records.slice(5637, 5687);
  const lance = records.slice(5687);
  assert.deepEqual([pilot.length, next.length, thirty.length, fourth.length, fifth.length, sixth.length, seventh.length, eighth.length, ninth.length, lance.length], [129, 245, 692, 686, 1138, 1082, 996, 669, 50, 25]);
  assert.equal(digest(JSON.stringify(pilot)), '104fa5973d99d2c5fd4e83122e50a87e03b080d8fd4cfef173ae9c2d5276ef6b');
  assert.equal(digest(JSON.stringify(next)), '634ce0cb6eae0a8ee943a37425a71e615bd6c6dc0fa1e828427827a747de7f60');
  assert.equal(digest(JSON.stringify(records.slice(0, 374))), 'a7a28db604f993821ef0a7c52980811007ba9bb075b4fb14d5705e8be5db7563');
  assert.equal(digest(JSON.stringify(thirty)), '282d0e823dd75005764e490c79b20765a9905f78dd118520c0ddae1142010331');
  assert.equal(digest(JSON.stringify(records.slice(0, 1066))), '2c9b0fea0b0329965eed5e01ad2cb4095211e56827ae76b272c86c8960bd26ee');
  assert.equal(digest(JSON.stringify(fourth)), '573025209ac8ceb5d8411e56230ebf82cf16c7d4846547473818682f20e5653e');
  assert.equal(digest(JSON.stringify(records.slice(0, 1752))), '90aff9e98ca067149783af5007bfcdfac2c2febcf20bcffd2f66acb5f6257dc5');
  assert.equal(digest(JSON.stringify(fifth)), 'cb2aa3b4f9c4f60d14a95e2da5d4bbbb1bbf2d33315e7b9c5a86b5cf7df0f8dc');
  assert.equal(digest(JSON.stringify(records.slice(0, 2890))), '4e546df4bbd666a30fc6a288c5c37ca37b92aee76c839d188aa0bc4eec01e5ec');
  assert.equal(digest(JSON.stringify(sixth)), '141a2986e064fd2ae2c30ece267874f5a1c1421beccd94b99914bae27cd4b923');
  assert.equal(digest(JSON.stringify(records.slice(0, 3972))), '2a631a508d3a0b4b4042aa9d891cdff2401331f9dde44642bcf9fad6144e163b');
  assert.equal(digest(JSON.stringify(seventh)), '0b8750d37b5fd435979fb47873ab80b167c7aac81ed929be1156e51a882dd496');
  assert.equal(digest(JSON.stringify(records.slice(0, 4968))), 'b5666efd13c61fe6deb586bda57ff373443ba684041529ae81c8636a7422c51a');
  assert.equal(digest(JSON.stringify(eighth)), 'adf2bb2447788101fc67753fc28d903e72d2b4e6003b8a50d4f0367a49dacd42');
  assert.equal(digest(JSON.stringify(records.slice(0, 5637))), 'fcddf4b546d9595d4a0d40178781f38fcd24b9983ee69ee276b6a597580d749a');
  assert.equal(digest(JSON.stringify(ninth)), '8ad9900e9c875d0b27dc99ae427d01e23d26310a91f0a202161632926f619baa');
  assert.equal(digest(JSON.stringify(records.slice(0, 5687))), '7d559bd43d93bd719f7cf99910af9e264dbeb11625c32198cb620114feba31b1');
  assert.equal(digest(JSON.stringify(lance)), '9d66146623de5320b644fd111f878697f689f934f71f481eae161963e8b2ff31');
  assert.equal(digest(JSON.stringify(records)), 'ea0bd86542e912f636ab7ab8d608ef023e2db70e2b316fbadad37c258e48b040');
}
assertInternalCoverage((await json(internalCanonical)).records, await loadAndValidateInternalJobLevelRawStats(root));
assert.equal(digest(await readFile('generated/hero-slice.v1.json')), '14eda57d80deea846e39c8d6de3ca5e4e8df0cd8412495f6e1ec8a8f4c4005cc');
const hero15Bytes = renderHero15JobLevels(await loadHero15JobLevels(root));
assert.equal(hero15Bytes, await readFile(hero15JobLevelOutput, 'utf8'));
assert.equal(digest(hero15Bytes), '6a37f381de0f12c9a0a1a1bea15fe5127906e96441758f9885bce222369a9792');

const materialEvidence = 'evidence/source/configdata/hero-15-normal-job-level-materials-raw.v1.json';
const leonLanaEvidence = 'evidence/source/configdata/hero-6-8-normal-job-level-materials-raw.v1.json';
const nextMaterialEvidence = 'evidence/source/configdata/hero-3-4-5-7-9-normal-job-level-materials-raw.v1.json';
const hero4Presentation = 'evidence/source/jobs/hero-job-connection-presentation-hero-4.v1.json';
const generalMaterialEvidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-general-17-84.v1.json';
const secondGeneralEvidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-general-85-139.v1.json';
const thirdGeneralEvidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-general-140-99201.v1.json';
const fourthGeneralEvidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-general-99202-99251.v1.json';
const tailEvidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-general-99252-99287.v1.json';
const pilotEvidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-1-10-25.v1.json';
const hero11Evidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-11.v1.json';
const batch1255Evidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-12-55.v1.json';
const batch1255Provider = 'evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json';
const presentation13Evidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-13.v1.json';
const presentation14Evidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-14.v1.json';
const presentation26Evidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-26.v1.json';
const presentation13Provider = 'evidence/source/jobs/hero-job-connection-presentation-hero-13.v1.json';
const remainderEvidence = ['27-67', '29-33-37-40-56-89', '60'].map(name => `evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-${name}.v1.json`);
const archivedEvidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-presentation-archived-28-32-52-53.v1.json';
const lanceMaterialEvidence = 'evidence/source/configdata/hero-normal-job-level-materials-raw-lance-16.v1.json';
const archivedProvider = 'evidence/source/jobs/hero-job-connection-expansion.v1.json';
const archivedHeroInfo = 'evidence/source/configdata/ConfigDataHeroInfo.records-hero-expansion.v1.json';
const archivedConnections = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-expansion.v1.json';
const archivedJobs = 'evidence/source/configdata/ConfigDataJobInfo.records-hero-expansion.v1.json';
const provider2767 = 'evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json';
const provider60 = 'evidence/source/jobs/hero-job-connection-presentation-hero-60.v1.json';
const hero11Provider = 'evidence/source/jobs/hero-job-connection-presentation-hero-11.v1.json';
const pilotProvider = 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json';
const sharedGeneralProvider = 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json';
const generalProvider = 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json';
const sliceProvider = 'evidence/source/jobs/hero-job-connection-slice.v1.json';
const materialConnectionExcerpt = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-5-6-8.json';
const materialOwner = 'canonical/hero-job-level-materials-raw-internal.v1.json';
const materialProvider = 'evidence/source/jobs/hero-job-connection-hero-15-inherited.v1.json';
const materialRelationPath = 'canonical/hero-job-relations.v1.json';
// Registration conflicts must be rejected before reading any files.
const firstRegistration = { id: 'first', evidencePath: 'first.json', groups: [{ path: 'provider', hash: 'common', heroes: [1] }], stats: [] };
const secondRegistration = { id: 'second', evidencePath: 'second.json', groups: [{ path: 'provider', hash: 'common', heroes: [2] }], stats: [] };
assert.equal(generalMaterialInputs([firstRegistration, secondRegistration]).size, 3);
for (const [change, diagnostic] of [
  [{ id: 'first' }, /Duplicate General material batch ID/],
  [{ evidencePath: 'first.json' }, /Duplicate General material evidence path/],
  [{ groups: firstRegistration.groups }, /Duplicate General material Hero/],
  [{ groups: [{ path: 'provider', hash: 'conflict', heroes: [2] }] }, /Conflicting General material input pin/],
]) {
  assert.throws(() => generalMaterialInputs([firstRegistration, { ...secondRegistration, ...change }]), diagnostic);
  rejected++;
}
for (const group of [{ path: pilotProvider, heroes: [11] }, { path: hero11Provider, heroes: [10] }]) {
  assert.throws(() => generalMaterialInputs([{ ...firstRegistration, id: 'presentation-11', groups: [group] }]),
    /Presentation material registration differs for presentation-11/);
  rejected++;
}
const scratch = await mkdtemp(join(tmpdir(), 'raw-joblevel-'));
try {
  for (const path of new Set([internalCanonical, internalEvidence, nextEvidence, thirtyEvidence, fourthEvidence, fifthEvidence, sixthEvidence, seventhEvidence, eighthEvidence, ninthEvidence, lanceEvidence, lanceAdvancement, lanceTalent, 'canonical/hero-job-level-raw-stats.v1.json',
    'canonical/hero-identities.v1.json', materialRelationPath, materialEvidence, materialOwner, materialProvider, leonLanaEvidence, sliceProvider,
    ...generalMaterialInputs().keys(),
    nextMaterialEvidence, hero4Presentation, pilotProvider,
    'evidence/source/jobs/hero-job-connection-presentation-hero-7.v1.json', 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
    'evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-6-8-raw-stats.source-manifest.v1.json',
    'evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-6-8-raw-stats.v1.json',
    materialConnectionExcerpt,
    'evidence/source/configdata/ConfigDataJobInfo.records-hero-5-6-8.json',
    'evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-15-raw-stats.source-manifest.v1.json',
    'evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-15-raw-stats.v1.json',
    'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-15-job-level-raw-stats.v1.json',
    'evidence/source/configdata/ConfigDataJobInfo.records-hero-15-job-level-raw-stats.v1.json'])) {
    const target = resolve(scratch, path);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(resolve(root, path), target);
  }
  const runMaterialCli = () => spawnSync(process.execPath, [resolve(root, 'tools/validate-hero-job-level-raw-stats.mjs')],
    { cwd: scratch, encoding: 'utf8' });
  const baseline = runMaterialCli();
  assert.ifError(baseline.error);
  assert.equal(baseline.status, 0, baseline.stderr);
  assert.equal(baseline.stdout, cli);
  function rejectMaterialCli(message) {
    const result = runMaterialCli();
    assert.ifError(result.error);
    assert.equal(result.status, 1, result.stdout);
    assert.ok(result.stderr.includes(message), result.stderr);
    assert.ok(!result.stdout.includes(materialSummary), result.stdout);
    assert.ok(!result.stdout.includes(totalMaterialSummary), result.stdout);
    rejected++;
  }
  async function mutateMaterials(path, change, diagnostic) {
    const data = await json(path);
    change(data);
    await writeFile(resolve(scratch, path), JSON.stringify(data));
    rejectMaterialCli(diagnostic);
    await copyFile(resolve(root, path), resolve(scratch, path));
  }

  // Move just the canonical fragment. The two Job endpoints, provider and material rows stay intact.
  const relationText = await readFile(resolve(root, materialRelationPath), 'utf8');
  const original = materialProvider + '#heroId=15&connectionId=151';
  assert.equal(relationText.split(original).length, 2);
  const altered = relationText.replace(original, materialProvider + '#heroId=15&connectionId=152');
  const expected = JSON.parse(relationText);
  const row803 = expected.records.find(row => row.heroId === 15 && row.jobId === 803);
  assert.equal(row803.provenance, original);
  row803.provenance = materialProvider + '#heroId=15&connectionId=152';
  assert.deepEqual(JSON.parse(altered), expected);
  await writeFile(resolve(scratch, materialRelationPath), altered);
  rejectMaterialCli('Hero 15 material relation attribution differs for Connection 151, Job 803');
  await copyFile(resolve(root, materialRelationPath), resolve(scratch, materialRelationPath));
  await mutateMaterials(materialProvider, data => {
    data.legacyValidation.selectedRelations = data.selectedRelations;
    delete data.selectedRelations;
  }, 'Hero 15 material relation population differs');
  await mutateMaterials(materialProvider, data => { data.selectedRelations.push({ ...data.selectedRelations[1] }); },
    'Hero 15 material relation population differs');
  await mutateMaterials(materialProvider, data => { data.selectedRelations[1].jobId = 806; },
    'Hero 15 material relation attribution differs for Connection 151, Job 803');

  await mutateMaterials(materialOwner, data => {
    const row1511 = data.records.find(row => row.jobLevelId === 1511);
    const row1521 = data.records.find(row => row.jobLevelId === 1521);
    assert.deepEqual(row1511.materials, row1521.materials);
    row1511.provenance = row1521.provenance;
  }, 'Hero 15 material evidence locator differs for level 1511');
  await mutateMaterials(materialEvidence, data => {
    const level = data.levels.find(row => row.ID === 1511);
    assert.equal(level.recordIndex, 573);
    level.recordIndex = 578;
  }, 'Hero 15 material JobLevel physical row differs for level 1511');
  await mutateMaterials(materialOwner, data => { data.records[3].materials.reverse(); },
    'Hero 15 ordered owner materials or attribution differ for level 1511');
  await mutateMaterials(materialEvidence, data => { data.levels[3].Materials[0].Id = 9; },
    'Hero 15 ordered source materials differ for level 1511');
  await mutateMaterials(materialEvidence, data => { data.levels[3].Materials[0].Count++; },
    'Hero 15 ordered source materials differ for level 1511');
  await mutateMaterials(materialEvidence, data => { data.levels[3].Materials[0].GoodsType = 6; },
    'Hero 15 ordered source materials differ for level 1511');
  await mutateMaterials(materialEvidence, data => { data.source.files.material.path = 'data/configdata/ConfigDataItemInfo.json'; },
    'Hero 15 material source table or pin differs');
  await mutateMaterials(materialEvidence, data => { data.endpoints[0].recordIndex++; },
    'Hero 15 JobMaterialInfo endpoint ID or physical row differs');
  for (const changed of [{ ...marker, Count: 998 }, { ...marker, Id: 4 }, { ...marker, GoodsType: 6 }]) {
    await mutateMaterials(materialEvidence, data => { data.levels[2].Materials = [changed]; },
      'Hero 15 ordered source materials differ for level 1503');
  }
  await mutateMaterials(materialEvidence, data => { data.levels[1].Materials = [marker]; },
    'Hero 15 ordered source materials differ for level 1502');
  await mutateMaterials(materialEvidence, data => { data.levels[2].Materials.push({ GoodsType: 5, Id: 4, Count: 3 }); },
    'Hero 15 ordered source materials differ for level 1503');
  for (const [path, diagnostic] of [
    ...[batch1255Evidence, presentation13Evidence, presentation14Evidence, presentation26Evidence].map(path => [path, `General material evidence bytes differ for ${path}`]),
    [archivedConnections, `General material archived subset bytes differ for ${archivedConnections}`],
    [archivedEvidence, `General material evidence bytes differ for ${archivedEvidence}`],
    ...remainderEvidence.map(path => [path, `General material evidence bytes differ for ${path}`]),
    [hero11Evidence, `General material evidence bytes differ for ${hero11Evidence}`],
    [materialEvidence, 'Hero 15 material evidence bytes differ'],
    [leonLanaEvidence, 'Hero 6/8 material evidence bytes differ'],
    [nextMaterialEvidence, 'Next five Heroes material evidence bytes differ'],
    [generalMaterialEvidence, `General material evidence bytes differ for ${generalMaterialEvidence}`],
    [sharedGeneralProvider, `General material provider bytes differ for ${sharedGeneralProvider}`],
    [thirdGeneralEvidence, `General material evidence bytes differ for ${thirdGeneralEvidence}`],
    [fourthGeneralEvidence, `General material evidence bytes differ for ${fourthGeneralEvidence}`],
    [tailEvidence, `General material evidence bytes differ for ${tailEvidence}`],
    [pilotEvidence, `General material evidence bytes differ for ${pilotEvidence}`],
  ]) {
    const priorEvidenceBytes = await readFile(resolve(root, path));
    const spacedEvidence = Buffer.concat([priorEvidenceBytes, Buffer.from([0x20])]);
    assert.deepEqual(JSON.parse(spacedEvidence), JSON.parse(priorEvidenceBytes));
    await writeFile(resolve(scratch, path), spacedEvidence);
    rejectMaterialCli(diagnostic);
    await writeFile(resolve(scratch, path), priorEvidenceBytes);
  }

  await mutateMaterials(materialRelationPath, data => {
    const row = data.records.find(row => row.heroId === 6 && row.jobId === 303);
    assert.equal(row.provenance, sliceProvider + '#heroId=6&connectionId=61');
    row.provenance = sliceProvider + '#heroId=6&connectionId=62';
  }, 'Hero 6 material provider attribution differs for Connection 61, Job 303');
  await mutateMaterials(sliceProvider, data => {
    const row = data.records[7];
    assert.deepEqual([row.heroId, row.connectionId, row.jobId], [6, 61, 303]);
    row.jobId = 302;
  }, 'Hero 6 material provider attribution differs for Connection 61, Job 303');
  await mutateMaterials(materialConnectionExcerpt, data => {
    const row = data[7];
    assert.equal(row.ID, 61);
    assert.equal(row.IsJobOpen, true);
    row.IsJobOpen = false;
  }, 'Hero 6 material Connection source row is not open for Connection 61');
  await mutateMaterials(materialOwner, data => {
    const source = data.records.find(row => row.jobLevelId === 611);
    const other = data.records.find(row => row.jobLevelId === 621);
    assert.deepEqual(source.materials, other.materials);
    source.provenance = other.provenance;
  }, 'Hero 6 material evidence locator differs for level 611');
  await mutateMaterials(materialOwner, data => {
    const lana = data.records.find(row => row.heroId === 8 && row.jobConnectionId === 83 && row.jobId === 703 && row.jobLevelId === 831);
    const liana = data.records.find(row => row.heroId === 15 && row.jobConnectionId === 153 && row.jobId === 703 && row.jobLevelId === 1531);
    assert.deepEqual(lana.materials, liana.materials);
    lana.provenance = liana.provenance;
  }, 'Hero 8 material evidence locator differs for level 831');
  await mutateMaterials(materialOwner, data => {
    const source = data.records.find(row => row.heroId === 3 && row.jobConnectionId === 33 && row.jobId === 102 && row.jobLevelId === 331);
    const other = data.records.find(row => row.heroId === 7 && row.jobConnectionId === 73 && row.jobId === 102 && row.jobLevelId === 731);
    assert.deepEqual(source.materials, other.materials);
    source.provenance = other.provenance;
  }, 'Hero 3 material evidence locator differs for level 331');
  await mutateMaterials(hero4Presentation, data => {
    const row = data.records[2];
    assert.deepEqual([row.heroId, row.connectionId, row.jobId], [4, 42, 803]);
    row.jobId = 805;
  }, 'Hero 4 material provider attribution differs for Connection 42, Job 803');
  await mutateMaterials(sliceProvider, data => {
    const row = data.records[0];
    assert.deepEqual([row.heroId, row.connectionId, row.jobId], [5, 50, 817]);
    row.jobId = 806;
  }, 'Hero 5 material provider attribution differs for Connection 50, Job 817');
  await mutateMaterials(internalEvidence, data => {
    const row = data.connections.find(row => row.ID === 55);
    assert.equal(row.IsJobOpen, true);
    row.IsJobOpen = false;
  }, 'Hero 5 material Connection source row is not open for Connection 55');
  const chrisLevels = (await json(nextMaterialEvidence)).levels;
  const order55 = (await json(internalEvidence)).connections.find(row => row.ID === 55).JobLevels_ID;
  const ordinary = chrisLevels.find(row => row.ID === 554);
  const terminal = chrisLevels.find(row => row.ID === 555);
  assert.deepEqual(ordinary.Materials.map(tuple => [tuple.Id, tuple.Count]), [[37, 22], [40, 22], [29, 20], [30, 20]]);
  assert.deepEqual(terminal.Materials, [marker]);
  assert.equal(isHero15TerminalMaterialLevel(ordinary.Materials, ordinary.ID, order55), false);
  assert.equal(isHero15TerminalMaterialLevel(terminal.Materials, terminal.ID, order55), true);
  await mutateMaterials(nextMaterialEvidence, data => {
    const row = data.levels.find(row => row.ID === 554);
    assert.equal(row.recordIndex, 287);
    row.Materials.splice(1, 1);
  }, 'Hero 5 ordered source materials differ for level 554');
  await mutateMaterials(nextMaterialEvidence, data => {
    const tuples = data.levels.find(row => row.ID === 554).Materials;
    [tuples[0], tuples[1]] = [tuples[1], tuples[0]];
  }, 'Hero 5 ordered source materials differ for level 554');
  await mutateMaterials(nextMaterialEvidence, data => {
    const endpoint = data.endpoints.find(row => row.ID === 40);
    assert.equal(endpoint.recordIndex, 39);
    endpoint.recordIndex = 40;
  }, 'Next five Heroes JobMaterialInfo endpoint ID or physical row differs');
  await mutateMaterials(generalProvider, data => {
    const row = data.records[1];
    assert.deepEqual([row.heroId, row.connectionId, row.sourceArrayIndex], [17, 171, 0]);
    row.sourceArrayIndex = 1;
  }, 'General material usable sourceArrayIndex differs for 17/171');

  function firstSharedJobLevel(data, heroId) {
    const levelId = heroId === 17 ? 1701 : 1801;
    return data.records.find(row => row.heroId === heroId && row.jobConnectionId === heroId * 10
      && row.jobId === 701 && row.jobLevelId === levelId);
  }
  await mutateMaterials(internalCanonical, data => {
    const source = firstSharedJobLevel(data, 17);
    const other = firstSharedJobLevel(data, 18);
    assert.notEqual(source.provenance.jobLevel, other.provenance.jobLevel);
    source.provenance.jobLevel = other.provenance.jobLevel;
  }, 'General material stats jobLevel pointer attribution differs for 17/170/701/1701');
  await mutateMaterials(materialOwner, data => {
    const source = firstSharedJobLevel(data, 17);
    const other = firstSharedJobLevel(data, 18);
    assert.deepEqual(source.materials, [{ GoodsType: 5, Id: 5, Count: 3 }]);
    assert.deepEqual(source.materials, other.materials);
    source.provenance = other.provenance;
  }, 'General material owner evidence locator differs for 17/170/701/1701');
  await mutateMaterials(generalProvider, data => {
    const row = data.records[0];
    assert.deepEqual([row.heroId, row.connectionId, row.Job_ID], [17, 170, 701]);
    row.Job_ID = 702;
  }, 'General material provider attribution differs for 17/170/701');
  await mutateMaterials(generalProvider, data => {
    const row = data.records[0];
    assert.equal(row.IsJobOpen, true);
    row.IsJobOpen = false;
  }, 'General material provider connection is not open for 17/170/701');
  await mutateMaterials(generalMaterialEvidence, data => {
    const row = data.levels.find(row => row.ID === 1711);
    assert.equal(row.recordIndex, 633);
    assert.deepEqual(row.Materials.map(t => [t.GoodsType, t.Id, t.Count]), [[5, 9, 6], [5, 5, 3], [5, 4, 3]]);
    [row.Materials[0], row.Materials[1]] = [row.Materials[1], row.Materials[0]];
  }, 'General material ordered source tuples or owner attribution differ for 17/171/702/1711');
  await mutateMaterials(materialOwner, data => { data.records.length = 204; }, 'General material owner or stats population differs');
  await mutateMaterials(sharedGeneralProvider, data => {
    const row = data.records.find(row => row.heroId === 85 && row.connectionId === 851);
    assert.equal(row.sourceArrayIndex, 0);
    row.sourceArrayIndex = 1;
  }, 'General material usable sourceArrayIndex differs for 85/851');
  await mutateMaterials(materialOwner, data => {
    const row = data.records[1331];
    assert.equal(row.jobLevelId, 8501);
    assert.equal(row.provenance, secondGeneralEvidence + '#/levels/0');
    row.provenance = generalMaterialEvidence + '#/levels/0';
  }, 'General material owner evidence locator differs for 85/850/360/8501');
  await mutateMaterials(materialOwner, data => {
    const source = data.records.find(row => row.jobLevelId === 8511);
    const other = data.records.find(row => row.jobLevelId === 8521);
    assert.deepEqual(source.materials, other.materials);
    source.provenance = other.provenance;
  }, 'General material owner evidence locator differs for 85/851/1025/8511');
  const alteredEvidence = await json(secondGeneralEvidence);
  const alteredOwner = await json(materialOwner);
  const firstLevel = alteredEvidence.levels[0];
  assert.deepEqual([firstLevel.heroId, firstLevel.jobConnectionId, firstLevel.jobId, firstLevel.ID, firstLevel.recordIndex], [85, 850, 360, 8501, 2490]);
  assert.deepEqual(firstLevel.Materials, [{ GoodsType: 5, Id: 3, Count: 3 }]);
  assert.deepEqual(alteredOwner.records[1331].materials, firstLevel.Materials);
  firstLevel.Materials[0].Count = 4;
  alteredOwner.records[1331].materials[0].Count = 4;
  await writeFile(resolve(scratch, secondGeneralEvidence), JSON.stringify(alteredEvidence));
  await writeFile(resolve(scratch, materialOwner), JSON.stringify(alteredOwner));
  rejectMaterialCli('General material ordered source tuples or level rows differ for 85-139');
  for (const path of [secondGeneralEvidence, materialOwner]) await copyFile(resolve(root, path), resolve(scratch, path));
  await mutateMaterials(materialOwner, data => { data.records.length = 1331; }, 'General material owner or stats population differs');
  await mutateMaterials(materialOwner, data => { data.records.length = 2469; }, 'General material owner or stats population differs');
  await mutateMaterials(materialOwner, data => {
    const source = data.records.find(row => row.jobLevelId === 14001);
    const other = data.records.find(row => row.jobLevelId === 9920101);
    assert.deepEqual(source.materials, other.materials);
    source.provenance = other.provenance;
  }, 'General material owner evidence locator differs for 140/1400/244/14001');
  await mutateMaterials(materialOwner, data => { data.records.length = 3551; }, 'General material owner or stats population differs');
  await mutateMaterials(materialOwner, data => {
    const source = data.records.find(row => row.jobLevelId === 9925101);
    const other = data.records.find(row => row.jobLevelId === 9924901);
    assert.deepEqual(source.materials, other.materials);
    source.provenance = other.provenance;
  }, 'General material owner evidence locator differs for 99251/992510/1089/9925101');
  await mutateMaterials(internalCanonical, data => {
    const source = data.records.find(row => row.jobLevelId === 9925101);
    const other = data.records.find(row => row.jobLevelId === 9924901);
    source.provenance.jobLevel = other.provenance.jobLevel;
  }, 'General material stats jobLevel pointer attribution differs for 99251/992510/1089/9925101');
  await mutateMaterials(materialOwner, data => { data.records.length = 4547; }, 'General material owner or stats population differs');
  await mutateMaterials(materialOwner, data => {
    const source = data.records.find(row => row.jobLevelId === 9927701);
    const other = data.records.find(row => row.jobLevelId === 9927601);
    assert.equal(source.provenance, tailEvidence + '#/levels/462');
    assert.equal(other.provenance, tailEvidence + '#/levels/450');
    assert.deepEqual(source.materials, other.materials);
    source.provenance = other.provenance;
  }, 'General material owner evidence locator differs for 99277/992770/20239/9927701');
  await mutateMaterials(internalCanonical, data => {
    const source = data.records.find(row => row.jobLevelId === 9927701);
    const other = data.records.find(row => row.jobLevelId === 9927601);
    assert.ok(source.provenance.jobLevel.endsWith('#/levels/483'));
    assert.ok(other.provenance.jobLevel.endsWith('#/levels/471'));
    source.provenance.jobLevel = other.provenance.jobLevel;
  }, 'General material stats jobLevel pointer attribution differs for 99277/992770/20239/9927701');
  // The pilot evidence follows source order. The same real stats rows have a different storage order.
  const pilotHeroes = [1, 10, 25];
  const pilotStats = (await json(internalCanonical)).records.filter(row => pilotHeroes.includes(row.heroId));
  assert.equal(pilotStats.length, 100);
  assert.deepEqual([...new Set(pilotStats.map(row => row.heroId))], [10, 25, 1]);
  const pilotRows = (await json(materialOwner)).records.slice(5195, 5295);
  assert.deepEqual([...new Set(pilotRows.map(row => row.heroId))], pilotHeroes);
  const pilotLevels = (await json(pilotEvidence)).levels;
  for (const [heroId, jobConnectionId, jobId, jobLevelId, index, physical, statsPath, statIndex] of [
    [1, 12, 303, 121, 5, 136, ninthEvidence, 5],
    [25, 251, 403, 2511, 78, 853, thirtyEvidence, 63],
  ]) {
    const [stat] = pilotStats.filter(row => row.heroId === heroId && row.jobConnectionId === jobConnectionId
      && row.jobId === jobId && row.jobLevelId === jobLevelId);
    assert.equal(stat.provenance.jobLevel, `${statsPath}#/levels/${statIndex}`);
    const statsLevel = (await json(statsPath)).levels[statIndex];
    assert.deepEqual([statsLevel.ID, statsLevel.recordIndex], [jobLevelId, physical]);
    assert.deepEqual(pilotRows[index], { heroId, jobConnectionId, jobId, jobLevelId,
      materials: pilotLevels[index].Materials, provenance: `${pilotEvidence}#/levels/${index}` });
    assert.deepEqual([pilotLevels[index].ID, pilotLevels[index].recordIndex], [jobLevelId, physical]);
  }
  assert.deepEqual(pilotLevels[5].Materials, pilotLevels[78].Materials);
  assert.deepEqual(pilotLevels[5].Materials.map(t => [t.GoodsType, t.Id, t.Count]), [[5, 8, 6], [5, 3, 3], [5, 1, 3]]);
  for (const [field, original, alternate, diagnostic] of [
    ['sourceHeroInfoLocator', 'data/configdata/ConfigDataHeroInfo.json#[ID=1].UseableJobConnections_ID',
      'data/configdata/ConfigDataHeroInfo.json#[ID=10].UseableJobConnections_ID', 'HeroInfo locator'],
    ['jobConnectionInfoLocator', 'data/configdata/ConfigDataJobConnectionInfo.json#[ID=12]',
      'data/configdata/ConfigDataJobConnectionInfo.json#[ID=14]', 'Connection locator'],
    ['jobInfoLocator', 'data/configdata/ConfigDataJobInfo.json#[ID=303]',
      'data/configdata/ConfigDataJobInfo.json#[ID=403]', 'JobInfo locator'],
    ['sourceField', 'UseableJobConnections_ID', 'JobConnection_ID', 'sourceField'],
  ]) {
    await mutateMaterials(pilotProvider, data => {
      const row = data.records[2];
      assert.deepEqual([row.heroId, row.connectionId, row.jobId, row[field]], [1, 12, 303, original]);
      row[field] = alternate;
    }, `Presentation material ${diagnostic} attribution differs for 1/12/303`);
  }
  await mutateMaterials(pilotProvider, data => {
    assert.equal(data.version, 1);
    data.schemaVersion = data.version;
    delete data.version;
  }, 'Presentation material provider header differs');
  await mutateMaterials(pilotProvider, data => { data.source.commit = '0'.repeat(40); }, 'Presentation material provider source differs');
  await mutateMaterials(materialOwner, data => {
    data.records[5195 + 5].provenance = pilotRows[78].provenance;
  }, 'General material owner evidence locator differs for 1/12/303/121');
  await mutateMaterials(internalCanonical, data => {
    const matthew = data.records.find(row => row.heroId === 1 && row.jobLevelId === 121);
    const other = data.records.find(row => row.heroId === 25 && row.jobLevelId === 2511);
    matthew.provenance.jobLevel = other.provenance.jobLevel;
  }, 'General material stats jobLevel pointer attribution differs for 1/12/303/121');
  await mutateMaterials(materialOwner, data => {
    assert.equal(data.records[5195].heroId, 1);
    data.records[5195].heroId = 3;
  }, 'Presentation material unapproved Hero 3');
  await mutateMaterials(materialOwner, data => { data.records.length = 5195; }, 'General material owner or stats population differs');
  await mutateMaterials(materialOwner, data => { data.records.length = 5295; }, 'General material owner or stats population differs');
  await mutateMaterials(materialOwner, data => {
    const owner = data.records[5295];
    const other = pilotRows[2];
    assert.deepEqual([owner.heroId, owner.jobConnectionId, owner.jobId, owner.jobLevelId], [11, 110, 601, 1101]);
    assert.deepEqual([other.heroId, other.jobConnectionId, other.jobId, other.jobLevelId], [1, 11, 201, 111]);
    assert.equal(owner.provenance, hero11Evidence + '#/levels/0');
    assert.equal(other.provenance, pilotEvidence + '#/levels/2');
    assert.deepEqual(owner.materials, [{ GoodsType: 5, Id: 1, Count: 3 }]);
    assert.deepEqual(other.materials, owner.materials);
    owner.provenance = other.provenance;
  }, 'General material owner evidence locator differs for 11/110/601/1101');
  await mutateMaterials(internalCanonical, data => {
    const stat = data.records.find(row => row.heroId === 11 && row.jobLevelId === 1101);
    const other = data.records.find(row => row.heroId === 1 && row.jobLevelId === 111);
    assert.equal(stat.provenance.jobLevel, nextEvidence + '#/levels/25');
    assert.equal(other.provenance.jobLevel, ninthEvidence + '#/levels/2');
    stat.provenance.jobLevel = other.provenance.jobLevel;
  }, 'General material stats jobLevel pointer attribution differs for 11/110/601/1101');
  await mutateMaterials(hero11Provider, data => {
    assert.deepEqual(data.selection.heroIds, [11]);
    data.selection.heroIds = [10];
  }, 'Presentation material provider header differs for presentation-11');
  await mutateMaterials(hero11Provider, data => {
    const row = data.records[0];
    assert.deepEqual([row.heroId, row.connectionId, row.jobId], [11, 110, 601]);
    assert.equal(row.jobInfoLocator, 'data/configdata/ConfigDataJobInfo.json#[ID=601]');
    row.jobInfoLocator = 'data/configdata/ConfigDataJobInfo.json#[ID=602]';
  }, 'Presentation material JobInfo locator attribution differs for 11/110/601');
  await mutateMaterials(materialOwner, data => { data.records.length = 5320; }, 'General material owner or stats population differs');
  await mutateMaterials(materialOwner, data => {
    const row = data.records.find(row => row.heroId === 12 && row.jobLevelId === 1231);
    const other = data.records.find(row => row.heroId === 55 && row.jobLevelId === 5511);
    assert.deepEqual(row.materials, other.materials);
    assert.equal(row.provenance, batch1255Evidence + '#/levels/11');
    assert.equal(other.provenance, batch1255Evidence + '#/levels/28');
    row.provenance = other.provenance;
  }, 'General material owner evidence locator differs for 12/123/102/1231');
  await mutateMaterials(internalCanonical, data => {
    const row = data.records.find(row => row.heroId === 12 && row.jobLevelId === 1231);
    const other = data.records.find(row => row.heroId === 55 && row.jobLevelId === 5511);
    assert.equal(row.provenance.jobLevel, nextEvidence + '#/levels/61');
    assert.equal(other.provenance.jobLevel, fourthEvidence + '#/levels/28');
    row.provenance.jobLevel = other.provenance.jobLevel;
  }, 'General material stats jobLevel pointer attribution differs for 12/123/102/1231');
  await mutateMaterials(batch1255Provider, data => {
    const row = data.records[3];
    assert.deepEqual([row.heroId, row.connectionId, row.jobId], [12, 123, 102]);
    row.jobInfoLocator = 'data/configdata/ConfigDataJobInfo.json#[ID=104]';
  }, 'Presentation material JobInfo locator attribution differs for 12/123/102');
  await mutateMaterials(materialOwner, data => { data.records.length = 5370; }, 'General material owner or stats population differs');
  await mutateMaterials(presentation13Provider, data => {
    const row = data.records[0];
    assert.deepEqual([row.heroId, row.connectionId, row.jobId], [13, 130, 701]);
    row.jobInfoLocator = 'data/configdata/ConfigDataJobInfo.json#[ID=702]';
  }, 'Presentation material JobInfo locator attribution differs for 13/130/701');
  await mutateMaterials(materialOwner, data => {
    const row = data.records.find(row => row.heroId === 14 && row.jobLevelId === 1401);
    const other = data.records.find(row => row.heroId === 26 && row.jobLevelId === 2601);
    assert.deepEqual(row.materials, other.materials);
    assert.equal(other.provenance, presentation26Evidence + '#/levels/0');
    row.provenance = other.provenance;
  }, 'General material owner evidence locator differs for 14/140/401/1401');
  await mutateMaterials(internalCanonical, data => {
    const row = data.records.find(row => row.heroId === 26 && row.jobLevelId === 2601);
    const other = data.records.find(row => row.heroId === 14 && row.jobLevelId === 1401);
    assert.equal(row.provenance.jobLevel, thirtyEvidence + '#/levels/85');
    assert.equal(other.provenance.jobLevel, nextEvidence + '#/levels/100');
    row.provenance.jobLevel = other.provenance.jobLevel;
  }, 'General material stats jobLevel pointer attribution differs for 26/260/402/2601');
  for (const [index, hero, diagnosis] of [[5445, 60, 60], [5495, 9, 9], [5641, 67, 67]]) {
    await mutateMaterials(materialOwner, data => { data.records[index].heroId = hero; }, `Presentation material unapproved Hero ${diagnosis}`);
  }
  await mutateMaterials(provider2767, data => {
    const row = data.records[0]; assert.deepEqual([row.heroId, row.connectionId, row.jobId], [27, 270, 301]);
    row.jobInfoLocator = 'data/configdata/ConfigDataJobInfo.json#[ID=302]';
  }, 'Presentation material JobInfo locator attribution differs for 27/270/301');
  await mutateMaterials(provider60, data => {
    const row = data.records[0]; assert.deepEqual([row.heroId, row.connectionId, row.jobId], [60, 600, 601]);
    row.sourceHeroInfoLocator = 'data/configdata/ConfigDataHeroInfo.json#[ID=67].JobConnection_ID';
  }, 'Presentation material HeroInfo locator attribution differs for 60/600/601');
  await mutateMaterials(internalCanonical, data => {
    const row = data.records.find(row => row.heroId === 29 && row.jobLevelId === 2911);
    const other = data.records.find(row => row.heroId === 56 && row.jobLevelId === 5621);
    assert.equal(row.provenance.jobLevel, thirtyEvidence + '#/levels/159');
    assert.equal(other.provenance.jobLevel, fourthEvidence + '#/levels/57');
    row.provenance.jobLevel = other.provenance.jobLevel;
  }, 'General material stats jobLevel pointer attribution differs for 29/291/803/2911');
  await mutateMaterials(materialOwner, data => {
    const row = data.records.find(row => row.heroId === 29 && row.jobLevelId === 2911);
    const other = data.records.find(row => row.heroId === 56 && row.jobLevelId === 5621);
    assert.deepEqual(row.materials, other.materials);
    assert.equal(row.provenance, remainderEvidence[1] + '#/levels/3');
    assert.equal(other.provenance, remainderEvidence[1] + '#/levels/107');
    row.provenance = other.provenance;
  }, 'General material owner evidence locator differs for 29/291/803/2911');
  await mutateMaterials(materialRelationPath, data => {
    const relation = data.records.find(row => row.heroId === 28 && row.jobId === 1006);
    assert.equal(relation.provenance, archivedProvider + '#heroId=28&connectionId=282');
    relation.provenance = archivedProvider + '#heroId=28&connectionId=283';
  }, 'Archived material canonical owner provenance differs for 28/282/1006');
  await mutateMaterials(archivedProvider, data => {
    const row = data.records.find(row => row.heroId === 28 && row.connectionId === 282);
    assert.equal(row.jobConnectionInfoLocator, archivedConnections + '#ID=282');
    row.jobConnectionInfoLocator = archivedConnections + '#ID=283';
  }, 'Archived material Connection locator attribution differs for 28/282/1006');
  for (const duplicate of [false, true]) {
    await mutateMaterials(archivedConnections, rows => {
      const index = rows.findIndex(row => row.ID === 282);
      assert.ok(index >= 0);
      if (duplicate) rows.push({ ...rows[index] });
      else rows.splice(index, 1);
    }, 'Archived material Connection subset ID 282 missing or nonunique for 28/282/1006');
  }
  await mutateMaterials(archivedHeroInfo, rows => {
    const hero = rows.find(row => row.ID === 28);
    assert.deepEqual(hero.UseableJobConnections_ID, [281, 282, 284, 285]);
    hero.UseableJobConnections_ID = [282, 281, 284, 285];
  }, 'Archived material HeroInfo subset ID 28 usable order differs');
  await mutateMaterials(archivedJobs, rows => {
    const job = rows.find(row => row.ID === 301);
    assert.equal(job.Rank, 2);
    job.Rank = 3;
  }, 'Archived material JobInfo subset ID 301 Rank differs for 32/320/301');
  await mutateMaterials(archivedProvider, data => {
    const row = data.records.find(row => row.heroId === 53 && row.connectionId === 530);
    assert.equal(row.jobInfoLocator, archivedJobs + '#ID=301');
    row.jobInfoLocator = archivedJobs + '#ID=426';
  }, 'Archived material JobInfo locator attribution differs for 53/530/301');
  await mutateMaterials(internalCanonical, data => {
    const source = data.records.find(row => row.heroId === 28 && row.jobLevelId === 2812);
    const other = data.records.find(row => row.heroId === 32 && row.jobLevelId === 3232);
    assert.equal(source.provenance.jobLevel, thirtyEvidence + '#/levels/139');
    assert.equal(other.provenance.jobLevel, thirtyEvidence + '#/levels/243');
    source.provenance.jobLevel = other.provenance.jobLevel;
  }, 'General material stats jobLevel pointer attribution differs for 28/281/1102/2812');
  await mutateMaterials(materialOwner, data => {
    const source = data.records.find(row => row.heroId === 28 && row.jobLevelId === 2812);
    const other = data.records.find(row => row.heroId === 32 && row.jobLevelId === 3232);
    assert.deepEqual(source.materials, other.materials);
    assert.equal(source.provenance, archivedEvidence + '#/levels/4');
    assert.equal(other.provenance, archivedEvidence + '#/levels/33');
    source.provenance = other.provenance;
  }, 'General material owner evidence locator differs for 28/281/1102/2812');
  await mutateMaterials(internalCanonical, data => {
    const row = data.records.find(row => row.heroId === 16 && row.jobLevelId === 1621);
    assert.equal(row.provenance.jobLevel, lanceEvidence + '#/levels/7');
    row.provenance.jobLevel = lanceEvidence + '#/levels/0';
  }, 'General material stats jobLevel pointer attribution differs for 16/162/302/1621');
  await mutateMaterials(materialOwner, data => {
    const row = data.records.find(row => row.heroId === 16 && row.jobLevelId === 1621);
    assert.equal(row.provenance, lanceMaterialEvidence + '#/levels/7');
    row.provenance = lanceMaterialEvidence + '#/levels/0';
  }, 'General material owner evidence locator differs for 16/162/302/1621');
  for (const n of [5445, 5495, 5641, 5666, 5762]) {
    await mutateMaterials(materialOwner, data => { data.records.length = n; }, 'General material owner or stats population differs');
  }
  await mutateMaterials(materialOwner, data => { data.records.pop(); }, 'General material owner or stats population differs');
  await mutateMaterials(materialOwner, data => { data.records.push(data.records.at(-1)); }, 'General material owner has unexpected trailing rows');
  for (const path of [materialOwner, materialEvidence, leonLanaEvidence, nextMaterialEvidence, generalMaterialEvidence, secondGeneralEvidence, thirdGeneralEvidence, fourthGeneralEvidence, tailEvidence, pilotEvidence, hero11Evidence, batch1255Evidence, presentation13Evidence, presentation14Evidence, presentation26Evidence, ...remainderEvidence, archivedEvidence, lanceMaterialEvidence]) {
    await unlink(resolve(scratch, path));
    rejectMaterialCli(`ENOENT: no such file or directory, open '${resolve(scratch, path)}'`);
    await copyFile(resolve(root, path), resolve(scratch, path));
  }
  for (const path of [internalCanonical, internalEvidence, nextEvidence, thirtyEvidence, fourthEvidence, fifthEvidence, sixthEvidence, seventhEvidence, eighthEvidence, ninthEvidence, lanceEvidence, lanceAdvancement, lanceTalent]) {
    const target = resolve(scratch, path);
    await unlink(target);
    await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), { code: 'ENOENT', path: target });
    await copyFile(resolve(root, path), target);
    rejected++;
  }

  const checkedIn = await json(internalCanonical);
  assert.throws(() => projectHeroJobLevelSourceStats(base.heroes, { ...base.canonical, records: [...base.canonical.records, ...checkedIn.records] }),
    /Only the separately admitted Hero 15 raw JobLevel scope may remain outside the public Hero 6\/8 projection/);
  rejected++;
  const level312 = checkedIn.records.find(row => row.jobLevelId === 312);
  assert.equal(level312.rawStats.HP_INI, 294);
  level312.rawStats.HP_INI = 295;
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(checkedIn));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Ordered internal canonical differs from exact JobLevel source rows/);
  rejected++;
  await copyFile(resolve(root, internalCanonical), resolve(scratch, internalCanonical));

  const changedSlots = await json(internalEvidence);
  const slots = changedSlots.connections.find(row => row.ID === 31).JobLevels_ID;
  assert.deepEqual(slots, [311, 312, 313]);
  [slots[1], slots[2]] = [slots[2], slots[1]];
  await writeFile(resolve(scratch, internalEvidence), JSON.stringify(changedSlots));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal JobLevels_ID slot mismatch for connection 31/);
  rejected++;

  const changedPosition = await json(internalEvidence);
  const excerpt = changedPosition.levels.find(row => row.ID === 312);
  assert.equal(excerpt.recordIndex, 193);
  excerpt.recordIndex = 194;
  await writeFile(resolve(scratch, internalEvidence), JSON.stringify(changedPosition));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal physical JobLevel row mismatch for 312/);
  rejected++;
  await copyFile(resolve(root, internalEvidence), resolve(scratch, internalEvidence));

  const nextSlots = await json(nextEvidence);
  const connection101 = nextSlots.connections.find(row => row.ID === 101);
  assert.deepEqual(connection101.JobLevels_ID, [1011, 1012, 1013, 1014]);
  connection101.JobLevels_ID.splice(2, 2, 1014, 1013);
  await writeFile(resolve(scratch, nextEvidence), JSON.stringify(nextSlots));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal JobLevels_ID slot mismatch for connection 101/);
  rejected++;

  const nextPosition = await json(nextEvidence);
  const level1013 = nextPosition.levels.find(row => row.ID === 1013);
  assert.equal(level1013.recordIndex, 420);
  level1013.recordIndex = 421;
  await writeFile(resolve(scratch, nextEvidence), JSON.stringify(nextPosition));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal physical JobLevel row mismatch for 1013/);
  rejected++;
  await copyFile(resolve(root, nextEvidence), resolve(scratch, nextEvidence));

  const nextCanonical = await json(internalCanonical);
  const changedStats = nextCanonical.records.find(row => row.jobLevelId === 1013).rawStats;
  assert.equal(changedStats.HP_INI, 395);
  changedStats.HP_INI = 396;
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(nextCanonical));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Ordered internal canonical differs from exact JobLevel source rows/);
  rejected++;

  await copyFile(resolve(root, internalCanonical), resolve(scratch, internalCanonical));
  const thirdSlots = await json(thirtyEvidence);
  const connection221 = thirdSlots.connections.find(row => row.ID === 221).JobLevels_ID;
  assert.deepEqual(connection221, [2211, 2212, 2213, 2214]);
  connection221.splice(2, 2, 2214, 2213);
  await writeFile(resolve(scratch, thirtyEvidence), JSON.stringify(thirdSlots));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal JobLevels_ID slot mismatch for connection 221/);
  rejected++;
  const thirdPosition = await json(thirtyEvidence);
  assert.equal(thirdPosition.levels.find(row => row.ID === 2213).recordIndex, 780);
  thirdPosition.levels.find(row => row.ID === 2213).recordIndex = 781;
  await writeFile(resolve(scratch, thirtyEvidence), JSON.stringify(thirdPosition));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal physical JobLevel row mismatch for 2213/);
  rejected++;
  await copyFile(resolve(root, thirtyEvidence), resolve(scratch, thirtyEvidence));
  const thirdCanonical = await json(internalCanonical);
  assert.equal(thirdCanonical.records.find(row => row.jobLevelId === 2213).rawStats.HP_INI, 280);
  thirdCanonical.records.find(row => row.jobLevelId === 2213).rawStats.HP_INI = 281;
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(thirdCanonical));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Ordered internal canonical differs from exact JobLevel source rows/);
  rejected++;

  const source = await readFile(resolve(root, 'tools/validate-hero-job-level-raw-stats.mjs'), 'utf8');
  const twoPacketSource = source.replace('const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET, NEXT_FIFTY_C_PACKET, LAST_THIRTY_SEVEN_PACKET, MATTHEW_PACKET, LANCE_PACKET];', 'const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET];');
  assert.notEqual(twoPacketSource, source);
  const twoPacketPath = resolve(scratch, 'two-packet.mjs');
  await writeFile(twoPacketPath, twoPacketSource);
  const twoPacket = await import(pathToFileURL(twoPacketPath).href);
  const withoutThird = await json(internalCanonical);
  withoutThird.records = withoutThird.records.slice(0, 374);
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(withoutThird));
  const twoPacketResult = await twoPacket.loadAndValidateInternalJobLevelRawStats(scratch);
  assert.deepEqual(twoPacketResult, { connectionCount: 91, jobLevelCount: 374 });
  assert.throws(() => assertInternalCoverage(withoutThird.records, twoPacketResult), /Required internal evidence packets/);
  rejected++;

  await copyFile(resolve(root, internalCanonical), resolve(scratch, internalCanonical));
  const fourthSlots = await json(fourthEvidence);
  const connection541 = fourthSlots.connections.find(row => row.ID === 541).JobLevels_ID;
  assert.deepEqual(connection541, [5411, 5412, 5413, 5414]);
  connection541.splice(2, 2, 5414, 5413);
  await writeFile(resolve(scratch, fourthEvidence), JSON.stringify(fourthSlots));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal JobLevels_ID slot mismatch for connection 541/);
  rejected++;
  const fourthPosition = await json(fourthEvidence);
  assert.equal(fourthPosition.levels.find(row => row.ID === 5413).recordIndex, 1673);
  fourthPosition.levels.find(row => row.ID === 5413).recordIndex = 1674;
  await writeFile(resolve(scratch, fourthEvidence), JSON.stringify(fourthPosition));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal physical JobLevel row mismatch for 5413/);
  rejected++;
  await copyFile(resolve(root, fourthEvidence), resolve(scratch, fourthEvidence));
  const fourthCanonical = await json(internalCanonical);
  assert.equal(fourthCanonical.records.find(row => row.jobLevelId === 5413).rawStats.HP_INI, 395);
  fourthCanonical.records.find(row => row.jobLevelId === 5413).rawStats.HP_INI = 396;
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(fourthCanonical));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Ordered internal canonical differs from exact JobLevel source rows/);
  rejected++;

  const fourthSource = await readFile(resolve(root, 'tools/validate-hero-job-level-raw-stats.mjs'), 'utf8');
  const threePacketSource = fourthSource.replace('const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET, NEXT_FIFTY_C_PACKET, LAST_THIRTY_SEVEN_PACKET, MATTHEW_PACKET, LANCE_PACKET];', 'const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET];');
  assert.notEqual(threePacketSource, fourthSource);
  const threePacketPath = resolve(scratch, 'three-packet.mjs');
  await writeFile(threePacketPath, threePacketSource);
  const threePacket = await import(pathToFileURL(threePacketPath).href);
  const withoutFourth = await json(internalCanonical);
  withoutFourth.records = withoutFourth.records.slice(0, 1066);
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(withoutFourth));
  const threePacketResult = await threePacket.loadAndValidateInternalJobLevelRawStats(scratch);
  assert.deepEqual(threePacketResult, { connectionCount: 259, jobLevelCount: 1066 });
  assert.throws(() => assertInternalCoverage(withoutFourth.records, threePacketResult), /Required internal evidence packets/);
  rejected++;

  await copyFile(resolve(root, internalCanonical), resolve(scratch, internalCanonical));
  const fifthSlots = await json(fifthEvidence);
  const connection851 = fifthSlots.connections.find(row => row.ID === 851).JobLevels_ID;
  assert.deepEqual(connection851, [8511, 8512, 8513, 8514]);
  connection851.splice(2, 2, 8514, 8513);
  await writeFile(resolve(scratch, fifthEvidence), JSON.stringify(fifthSlots));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal JobLevels_ID slot mismatch for connection 851/);
  rejected++;
  const fifthPosition = await json(fifthEvidence);
  assert.equal(fifthPosition.levels.find(row => row.ID === 8513).recordIndex, 2497);
  fifthPosition.levels.find(row => row.ID === 8513).recordIndex = 2498;
  await writeFile(resolve(scratch, fifthEvidence), JSON.stringify(fifthPosition));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal physical JobLevel row mismatch for 8513/);
  rejected++;
  await copyFile(resolve(root, fifthEvidence), resolve(scratch, fifthEvidence));
  const fifthCanonical = await json(internalCanonical);
  assert.equal(fifthCanonical.records.find(row => row.jobLevelId === 8513).rawStats.HP_INI, 280);
  fifthCanonical.records.find(row => row.jobLevelId === 8513).rawStats.HP_INI = 281;
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(fifthCanonical));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Ordered internal canonical differs from exact JobLevel source rows/);
  rejected++;

  const fifthSource = await readFile(resolve(root, 'tools/validate-hero-job-level-raw-stats.mjs'), 'utf8');
  const fourPacketSource = fifthSource.replace('const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET, NEXT_FIFTY_C_PACKET, LAST_THIRTY_SEVEN_PACKET, MATTHEW_PACKET, LANCE_PACKET];', 'const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET];');
  assert.notEqual(fourPacketSource, fifthSource);
  const fourPacketPath = resolve(scratch, 'four-packet.mjs');
  await writeFile(fourPacketPath, fourPacketSource);
  const fourPacket = await import(pathToFileURL(fourPacketPath).href);
  const withoutFifth = await json(internalCanonical);
  withoutFifth.records = withoutFifth.records.slice(0, 1752);
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(withoutFifth));
  const fourPacketResult = await fourPacket.loadAndValidateInternalJobLevelRawStats(scratch);
  assert.deepEqual(fourPacketResult, { connectionCount: 423, jobLevelCount: 1752 });
  assert.throws(() => assertInternalCoverage(withoutFifth.records, fourPacketResult), /Required internal evidence packets/);
  rejected++;

  await copyFile(resolve(root, internalCanonical), resolve(scratch, internalCanonical));
  const sixthSlots = await json(sixthEvidence);
  const connection1391 = sixthSlots.connections.find(row => row.ID === 1391).JobLevels_ID;
  assert.deepEqual(connection1391, [13911, 13912, 13913, 13914]);
  connection1391.splice(2, 2, 13914, 13913);
  await writeFile(resolve(scratch, sixthEvidence), JSON.stringify(sixthSlots));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal JobLevels_ID slot mismatch for connection 1391/);
  rejected++;
  const sixthPosition = await json(sixthEvidence);
  assert.equal(sixthPosition.levels.find(row => row.ID === 13913).recordIndex, 3858);
  sixthPosition.levels.find(row => row.ID === 13913).recordIndex = 3859;
  await writeFile(resolve(scratch, sixthEvidence), JSON.stringify(sixthPosition));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal physical JobLevel row mismatch for 13913/);
  rejected++;
  await copyFile(resolve(root, sixthEvidence), resolve(scratch, sixthEvidence));
  const sixthCanonical = await json(internalCanonical);
  assert.equal(sixthCanonical.records.find(row => row.jobLevelId === 13913).rawStats.HP_INI, 364);
  sixthCanonical.records.find(row => row.jobLevelId === 13913).rawStats.HP_INI = 365;
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(sixthCanonical));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Ordered internal canonical differs from exact JobLevel source rows/);
  rejected++;

  const sixthSource = await readFile(resolve(root, 'tools/validate-hero-job-level-raw-stats.mjs'), 'utf8');
  const fivePacketSource = sixthSource.replace('const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET, NEXT_FIFTY_C_PACKET, LAST_THIRTY_SEVEN_PACKET, MATTHEW_PACKET, LANCE_PACKET];', 'const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET];');
  assert.notEqual(fivePacketSource, sixthSource);
  const fivePacketPath = resolve(scratch, 'five-packet.mjs');
  await writeFile(fivePacketPath, fivePacketSource);
  const fivePacket = await import(pathToFileURL(fivePacketPath).href);
  const withoutSixth = await json(internalCanonical);
  withoutSixth.records = withoutSixth.records.slice(0, 2890);
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(withoutSixth));
  const fivePacketResult = await fivePacket.loadAndValidateInternalJobLevelRawStats(scratch);
  assert.deepEqual(fivePacketResult, { connectionCount: 695, jobLevelCount: 2890 });
  assert.throws(() => assertInternalCoverage(withoutSixth.records, fivePacketResult), /Required internal evidence packets/);
  rejected++;

  await copyFile(resolve(root, internalCanonical), resolve(scratch, internalCanonical));
  const seventhSlots = await json(seventhEvidence);
  const connection992011 = seventhSlots.connections.find(row => row.ID === 992011).JobLevels_ID;
  assert.deepEqual(connection992011, [9920111, 9920112, 9920113, 9920114]);
  connection992011.splice(2, 2, 9920114, 9920113);
  await writeFile(resolve(scratch, seventhEvidence), JSON.stringify(seventhSlots));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal JobLevels_ID slot mismatch for connection 992011/);
  rejected++;
  const seventhPosition = await json(seventhEvidence);
  assert.equal(seventhPosition.levels.find(row => row.ID === 9920113).recordIndex, 5148);
  seventhPosition.levels.find(row => row.ID === 9920113).recordIndex = 5149;
  await writeFile(resolve(scratch, seventhEvidence), JSON.stringify(seventhPosition));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal physical JobLevel row mismatch for 9920113/);
  rejected++;
  await copyFile(resolve(root, seventhEvidence), resolve(scratch, seventhEvidence));
  const seventhCanonical = await json(internalCanonical);
  assert.equal(seventhCanonical.records.find(row => row.jobLevelId === 9920113).rawStats.HP_INI, 395);
  seventhCanonical.records.find(row => row.jobLevelId === 9920113).rawStats.HP_INI = 396;
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(seventhCanonical));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Ordered internal canonical differs from exact JobLevel source rows/);
  rejected++;

  const seventhSource = await readFile(resolve(root, 'tools/validate-hero-job-level-raw-stats.mjs'), 'utf8');
  const sixPacketSource = seventhSource.replace('const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET, NEXT_FIFTY_C_PACKET, LAST_THIRTY_SEVEN_PACKET, MATTHEW_PACKET, LANCE_PACKET];', 'const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET];');
  assert.notEqual(sixPacketSource, seventhSource);
  const sixPacketPath = resolve(scratch, 'six-packet.mjs');
  await writeFile(sixPacketPath, sixPacketSource);
  const sixPacket = await import(pathToFileURL(sixPacketPath).href);
  const withoutSeventh = await json(internalCanonical);
  withoutSeventh.records = withoutSeventh.records.slice(0, 3972);
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(withoutSeventh));
  const sixPacketResult = await sixPacket.loadAndValidateInternalJobLevelRawStats(scratch);
  assert.deepEqual(sixPacketResult, { connectionCount: 953, jobLevelCount: 3972 });
  assert.throws(() => assertInternalCoverage(withoutSeventh.records, sixPacketResult), /Required internal evidence packets/);
  rejected++;

  await copyFile(resolve(root, internalCanonical), resolve(scratch, internalCanonical));
  const eighthSlots = await json(eighthEvidence);
  const connection992510 = eighthSlots.connections.find(row => row.ID === 992510).JobLevels_ID;
  assert.deepEqual(connection992510, [9925101, 9925102, 9925103]);
  connection992510[2] = 9925104;
  await writeFile(resolve(scratch, eighthEvidence), JSON.stringify(eighthSlots));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal JobLevels_ID slot mismatch for connection 992510/);
  rejected++;
  const eighthPosition = await json(eighthEvidence);
  assert.equal(eighthPosition.levels.find(row => row.ID === 9925103).recordIndex, 6333);
  eighthPosition.levels.find(row => row.ID === 9925103).recordIndex = 6334;
  await writeFile(resolve(scratch, eighthEvidence), JSON.stringify(eighthPosition));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal physical JobLevel row mismatch for 9925103/);
  rejected++;
  await copyFile(resolve(root, eighthEvidence), resolve(scratch, eighthEvidence));
  const eighthCanonical = await json(internalCanonical);
  assert.equal(eighthCanonical.records.find(row => row.jobLevelId === 9925103).rawStats.HP_INI, 292);
  eighthCanonical.records.find(row => row.jobLevelId === 9925103).rawStats.HP_INI = 293;
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(eighthCanonical));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Ordered internal canonical differs from exact JobLevel source rows/);
  rejected++;

  const eighthSource = await readFile(resolve(root, 'tools/validate-hero-job-level-raw-stats.mjs'), 'utf8');
  const sevenPacketSource = eighthSource.replace('const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET, NEXT_FIFTY_C_PACKET, LAST_THIRTY_SEVEN_PACKET, MATTHEW_PACKET, LANCE_PACKET];', 'const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET, NEXT_FIFTY_C_PACKET];');
  assert.notEqual(sevenPacketSource, eighthSource);
  const sevenPacketPath = resolve(scratch, 'seven-packet.mjs');
  await writeFile(sevenPacketPath, sevenPacketSource);
  const sevenPacket = await import(pathToFileURL(sevenPacketPath).href);
  const withoutEighth = await json(internalCanonical);
  withoutEighth.records = withoutEighth.records.slice(0, 4968);
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(withoutEighth));
  const sevenPacketResult = await sevenPacket.loadAndValidateInternalJobLevelRawStats(scratch);
  assert.deepEqual(sevenPacketResult, { connectionCount: 1191, jobLevelCount: 4968 });
  assert.throws(() => assertInternalCoverage(withoutEighth.records, sevenPacketResult), /Required internal evidence packets/);
  rejected++;

  await copyFile(resolve(root, internalCanonical), resolve(scratch, internalCanonical));
  const ninthSlots = await json(ninthEvidence);
  const connection10 = ninthSlots.connections.find(row => row.ID === 10).JobLevels_ID;
  assert.deepEqual(connection10, [101, 102]);
  connection10.splice(0, 2, 102, 101);
  await writeFile(resolve(scratch, ninthEvidence), JSON.stringify(ninthSlots));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal JobLevels_ID slot mismatch for connection 10/);
  rejected++;
  const ninthPosition = await json(ninthEvidence);
  assert.equal(ninthPosition.levels.find(row => row.ID === 101).recordIndex, 126);
  ninthPosition.levels.find(row => row.ID === 101).recordIndex = 127;
  await writeFile(resolve(scratch, ninthEvidence), JSON.stringify(ninthPosition));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Internal physical JobLevel row mismatch for 101/);
  rejected++;
  await copyFile(resolve(root, ninthEvidence), resolve(scratch, ninthEvidence));
  const ninthCanonical = await json(internalCanonical);
  assert.equal(ninthCanonical.records.find(row => row.jobLevelId === 101).rawStats.HP_INI, 220);
  ninthCanonical.records.find(row => row.jobLevelId === 101).rawStats.HP_INI = 221;
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(ninthCanonical));
  await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), /Ordered internal canonical differs from exact JobLevel source rows/);
  rejected++;

  const ninthSource = await readFile(resolve(root, 'tools/validate-hero-job-level-raw-stats.mjs'), 'utf8');
  const eightPacketSource = ninthSource.replace('const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET, NEXT_FIFTY_C_PACKET, LAST_THIRTY_SEVEN_PACKET, MATTHEW_PACKET, LANCE_PACKET];', 'const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET, NEXT_FIFTY_C_PACKET, LAST_THIRTY_SEVEN_PACKET];');
  assert.notEqual(eightPacketSource, ninthSource);
  const eightPacketPath = resolve(scratch, 'eight-packet.mjs');
  await writeFile(eightPacketPath, eightPacketSource);
  const eightPacket = await import(pathToFileURL(eightPacketPath).href);
  const withoutNinth = await json(internalCanonical);
  withoutNinth.records = withoutNinth.records.slice(0, 5637);
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(withoutNinth));
  const eightPacketResult = await eightPacket.loadAndValidateInternalJobLevelRawStats(scratch);
  assert.deepEqual(eightPacketResult, { connectionCount: 1352, jobLevelCount: 5637 });
  assert.throws(() => assertInternalCoverage(withoutNinth.records, eightPacketResult), /Required internal evidence packets/);
  rejected++;

  await copyFile(resolve(root, internalCanonical), resolve(scratch, internalCanonical));
  async function rejectLanceMutation(path, mutate, error) {
    const input = await json(path);
    mutate(input);
    await writeFile(resolve(scratch, path), JSON.stringify(input));
    await assert.rejects(loadAndValidateInternalJobLevelRawStats(scratch), error);
    await copyFile(resolve(root, path), resolve(scratch, path));
    rejected++;
  }

  const relationPath = 'canonical/hero-job-relations.v1.json';
  await rejectLanceMutation(relationPath, input => {
    const relation = input.records.find(row => row.heroId === 16 && row.jobId === 401);
    assert.equal(relation.provenance, lanceAdvancement + '#/connections/0/Job_ID');
    relation.provenance = lanceAdvancement + '#/connections/1/Job_ID';
  }, /Lance relation parent row mismatch for 160/);
  // Both parents resolve the same values. Only advancement owns this connection.
  const parentIdentity = ({ ID, Job_ID, recordIndex }) => [ID, Job_ID, recordIndex];
  assert.deepEqual(parentIdentity((await json(lanceAdvancement)).connections[1]), [162, 302, 106]);
  assert.deepEqual(parentIdentity((await json(lanceTalent)).connections[2]), [162, 302, 106]);
  const lanceRelations = await json(relationPath);
  const relation162 = lanceRelations.records.find(row => row.heroId === 16 && row.jobId === 302);
  assert.equal(relation162.provenance, lanceAdvancement + '#/connections/1/Job_ID');
  relation162.provenance = lanceTalent + '#/connections/2/Job_ID';
  await writeFile(resolve(scratch, relationPath), JSON.stringify(lanceRelations));
  const sharedFailure = 'Lance relation evidence path mismatch for 162';
  const statsFailure = 'Hero JobLevel raw stats validation failed: ' + sharedFailure;
  const topError = result => {
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    return result.stderr.match(/^Error: ([^\r\n]+)$/m)?.[1];
  };
  const assertMaterialFailure = result => assert.equal(topError(result), 'Normal JobLevel materials Lance split authority: ' + sharedFailure);
  const materialFailure = runMaterialCli();
  assertMaterialFailure(materialFailure);
  assert.ok(materialFailure.stderr.includes('[cause]: Error: ' + statsFailure));
  rejected++;
  const statsModule = new URL('./validate-hero-job-level-raw-stats.mjs', import.meta.url);
  const statsOnly = spawnSync(process.execPath, ['--input-type=module', '--eval',
    `import { loadAndValidateInternalJobLevelRawStats } from ${JSON.stringify(statsModule.href)}; await loadAndValidateInternalJobLevelRawStats();`],
  { cwd: scratch, encoding: 'utf8' });
  assert.equal(topError(statsOnly), statsFailure);
  assert.throws(() => assertMaterialFailure(statsOnly), assert.AssertionError);
  rejected++;
  await copyFile(resolve(root, relationPath), resolve(scratch, relationPath));
  await rejectLanceMutation(lanceAdvancement, input => {
    assert.equal(input.connections[0].ID, 160);
    input.connections[0].ID = 162;
  }, /Lance relation parent row mismatch for 160/);
  await rejectLanceMutation(lanceEvidence, input => {
    const slots = input.connections.find(row => row.ID === 160).JobLevels_ID;
    assert.deepEqual(slots, [1601, 1602, 1603]);
    [slots[1], slots[2]] = [slots[2], slots[1]];
  }, /Internal JobLevels_ID slot mismatch for connection 160/);
  await rejectLanceMutation(lanceEvidence, input => {
    const level = input.levels.find(row => row.ID === 1602);
    assert.equal(level.recordIndex, 599);
    level.recordIndex = 600;
  }, /Internal physical JobLevel row mismatch for 1602/);
  await rejectLanceMutation(internalCanonical, input => {
    const level = input.records.find(row => row.jobLevelId === 1602);
    assert.equal(level.rawStats.HP_INI, 245);
    level.rawStats.HP_INI = 246;
  }, /Ordered internal canonical differs from exact JobLevel source rows/);

  const ninePacketSource = ninthSource.replace('MATTHEW_PACKET, LANCE_PACKET];', 'MATTHEW_PACKET];');
  assert.notEqual(ninePacketSource, ninthSource);
  const ninePacketPath = resolve(scratch, 'nine-packet.mjs');
  await writeFile(ninePacketPath, ninePacketSource);
  const ninePacket = await import(pathToFileURL(ninePacketPath).href);
  const withoutLance = await json(internalCanonical);
  withoutLance.records = withoutLance.records.slice(0, 5687);
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(withoutLance));
  const withoutLanceSummary = await ninePacket.loadAndValidateInternalJobLevelRawStats(scratch);
  assert.deepEqual(withoutLanceSummary, { connectionCount: 1364, jobLevelCount: 5687 });
  assert.throws(() => assertInternalCoverage(withoutLance.records, withoutLanceSummary), /Required internal evidence packets/);
  rejected++;

  // A candidate could drop the second admission and its matching canonical tail together.
  const moduleSource = await readFile(resolve(root, 'tools/validate-hero-job-level-raw-stats.mjs'), 'utf8');
  const pilotOnlySource = moduleSource.replace('const INTERNAL_PACKETS = [PILOT_PACKET, NEXT_TEN_PACKET, NEXT_THIRTY_PACKET, NEXT_THIRTY_B_PACKET, NEXT_FIFTY_PACKET, NEXT_FIFTY_B_PACKET, NEXT_FIFTY_C_PACKET, LAST_THIRTY_SEVEN_PACKET, MATTHEW_PACKET, LANCE_PACKET];', 'const INTERNAL_PACKETS = [PILOT_PACKET];');
  assert.notEqual(pilotOnlySource, moduleSource);
  const pilotOnlyPath = resolve(scratch, 'pilot-only.mjs');
  await writeFile(pilotOnlyPath, pilotOnlySource);
  const pilotOnly = await import(pathToFileURL(pilotOnlyPath).href);
  const shortened = await json(internalCanonical);
  shortened.records = shortened.records.slice(0, 129);
  await writeFile(resolve(scratch, internalCanonical), JSON.stringify(shortened));
  const shortenedResult = await pilotOnly.loadAndValidateInternalJobLevelRawStats(scratch);
  assert.deepEqual(shortenedResult, { connectionCount: 32, jobLevelCount: 129 });
  assert.throws(() => assertInternalCoverage(shortened.records, shortenedResult), /Required internal evidence packets/);
  rejected++;
} finally {
  await rm(scratch, { recursive: true, force: true });
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  process.stdout.write(`Hero JobLevel raw stats negative tests: PASS (${rejected} rejection controls)\n`);
}
