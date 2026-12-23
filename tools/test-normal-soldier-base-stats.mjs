import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { loadValidatedNormalSoldierKoLocalization } from './validate-normal-soldier-ko-localization.mjs';
import {
  validateNormalSoldierBaseStats, loadAndValidateNormalSoldierBaseStats, projectPublicNormalStats, validatePilotLookup,
} from './validate-normal-soldier-base-stats.mjs';

const read = async path => JSON.parse(await readFile(resolve(path), 'utf8'));
const [soldiers, relations, document, evidence, endpoints, manifest] = await Promise.all([
  read('canonical/soldiers.v1.json'), read('canonical/sp-soldier-normal-relations.v1.json'),
  read('canonical/normal-soldier-base-stats.v1.json'),
  read('evidence/source/configdata/ConfigDataSoldierInfo.records-normal-soldier-base-stats.v1.json'),
  read('evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json'),
  read('evidence/source/configdata/ConfigDataSoldierInfo.records-normal-soldier-base-stats.source-manifest.v1.json'),
]);
const owners = await loadValidatedNormalSoldierKoLocalization(process.cwd());
const stats = projectPublicNormalStats(document, owners.population.identities);
const restored = Buffer.from(JSON.stringify(stats, null, 2) + '\n');
assert.equal(restored.length, 18385);
assert.equal(createHash('sha256').update(restored).digest('hex'), 'b25cabc68820053ea4be639d280daccd7eaf8db29083e8b1ef93c688c010ffe6');
const args = { soldiers, relations, stats, evidence, endpoints, manifest, endpointSha256: manifest.artifact.preservedEndpointSha256, evidenceSha256: manifest.artifact.preservedSha256 };
assert.equal(validateNormalSoldierBaseStats(args).canonicalCount, 56);
const mutate = (key, change) => { const copy = structuredClone(args); change(copy[key]); return copy; };
const fails = (key, change, pattern) => assert.throws(() => validateNormalSoldierBaseStats(mutate(key, change)), pattern);

fails('stats', x => x.records.pop(), /canonical ID set mismatch/);
fails('stats', x => x.records.push(structuredClone(x.records[0])), /duplicate canonical record/);
fails('stats', x => { x.records[0].id = 999999; }, /canonical ID set mismatch/);
fails('stats', x => { x.records[0].id = 136; }, /canonical ID set mismatch/);
for (const [field, re] of [['hp', /canonical hp differs/], ['attack', /canonical attack differs/], ['defense', /canonical defense differs/], ['magicDefense', /canonical magicDefense differs/]]) {
  fails('stats', x => { x.records[0].baseStats[field] += 1; }, re);
}
fails('evidence', x => { x.records = x.records.slice(1); }, /claim-scoped evidence ID set mismatch/);
fails('evidence', x => { x.records[0].HP_INI += 1; }, /evidence HP_INI differs/);
fails('endpoints', x => { x.records = x.records.filter(row => row.ID !== 115); }, /pinned endpoint evidence population mismatch/);
fails('endpoints', x => { x.records.find(row => row.ID === 115).HP_INI += 1; }, /evidence HP_INI differs from pinned source for 115/);
fails('stats', x => { x.records[0].provenance += '/wrong'; }, /provenance locator mismatch/);
fails('stats', x => { x.records[0].baseStats.hp = '46'; }, /canonical hp malformed/);
fails('stats', x => { x.records[0].baseStats.unsupported = 1; }, /canonical baseStats schema mismatch/);
assert.throws(() => validateNormalSoldierBaseStats({ ...args, evidenceSha256: '0'.repeat(64) }), /selected evidence hash\/path mismatch/);
fails('manifest', x => { x.artifact.sourceSha256 = '0'.repeat(64); }, /pinned source sourceSha256 mismatch/);
fails('relations', x => { x.records[0].normalSoldierId = 136; }, /relation target set malformed or duplicated|relation target is not in NORMAL identity owner|NORMAL identity set differs/);
process.stdout.write('NORMAL Soldier base stats negatives: PASS (missing/duplicate/wrong/non-target IDs; each stat; missing/changed source row; provenance; nonnumeric/extra field; source hash; relation target)\n');

const { lookup } = await loadAndValidateNormalSoldierBaseStats();
assert.deepEqual(lookup(102), {
  normalSoldierId: 102, nameKo: '중장 창병', baseStats: { hp: 48, attack: 37, defense: 26, magicDefense: 16 },
});
assert.equal(document.internalT3Pilot.records.length, 71);
for (const row of document.internalT3Pilot.records) {
  assert.deepEqual(lookup(row.id).baseStats, row.baseStats);
  assert.ok(!stats.records.some(r => r.id === row.id));
}
assert.ok(stats.records.some(r => r.id === 115));
for (const id of [126, 115]) assert.equal(lookup(id), undefined);

function rejectPilot(change, message, source = false) {
  const doc = structuredClone(document);
  const input = structuredClone(owners);
  const proof = JSON.parse(owners.pilotBytes);
  change(doc.internalT3Pilot.records, proof.records[0], input, doc);
  input.pilotBytes = Buffer.from(JSON.stringify(proof, null, 2) + '\n');
  const prefix = source ? 'Soldier identity' : 'NORMAL Soldier base stats';
  assert.throws(() => validatePilotLookup(doc, input), { message: `${prefix} validation failed: ${message}` });
}

rejectPilot((r, p, a, doc) => { delete doc.internalT3Pilot; }, 'canonical schema mismatch');
rejectPilot((r, p, a, doc) => { doc.unapproved = []; }, 'canonical schema mismatch');
rejectPilot((r, p, a, doc) => { doc.records.push(r[0]); }, 'public NORMAL stats ID set or order mismatch');
rejectPilot((r, p, a, doc) => { doc.records[0] = doc.records[1]; }, 'public NORMAL stats ID set or order mismatch');
for (const change of [
  r => { r.splice(4, 1); }, r => { r[1] = r[0]; }, r => { r[0].id = 126; },
  r => { [r[0], r[1]] = [r[1], r[0]]; },
]) rejectPilot(change, 'T3 pilot NORMAL ID set or order mismatch');
rejectPilot(r => { r[0].id = 115; }, 'T3 pilot ID overlaps public NORMAL endpoint');
rejectPilot(r => { r[0].id = 340; }, 'T3 pilot ID overlaps existing private NORMAL endpoint');
rejectPilot((r, p, a) => { a.soldiers.records = a.soldiers.records.filter(row => row.id !== 102); },
  'T3 pilot NORMAL identity mismatch ID=102');
rejectPilot((r, p, a) => { a.canonical.records.find(x => x.soldierId === 102).provenance = a.canonical.records.find(x => x.soldierId === 105).provenance; },
  'T3 pilot NORMAL localization mismatch ID=102');
rejectPilot(r => { r[0].provenance = r[1].provenance; }, 'T3 pilot schema or provenance mismatch ID=102');
rejectPilot(r => { r[0].baseStats.hp++; }, 'T3 pilot canonical stats mismatch ID=102');
rejectPilot(r => { r[0].baseStats.speed = 3; }, 'T3 pilot canonical stats mismatch ID=102');
// Same four stats, but /14 belongs to Soldier 126, not Soldier 102 at /2.
rejectPilot((r, p) => { p.recordLocator = '/14'; }, 'T3 pilot physical locator mismatch ID=102', true);
rejectPilot((r, p) => { p.rawFields.Rank = 2; }, 'T3 pilot Rank or Useable mismatch ID=102', true);
rejectPilot((r, p) => { p.rawFields.Useable = false; }, 'T3 pilot Rank or Useable mismatch ID=102', true);
rejectPilot((r, p) => { p.rawFields.AT_INI++; }, 'T3 pilot raw stats mismatch ID=102', true);
rejectPilot((r, p) => { p.rawFields.HP_INI++; r[0].baseStats.hp++; }, 'T3 pilot raw stats mismatch ID=102', true);
assert.throws(() => validatePilotLookup(document, { ...owners, pilotBytes: Buffer.concat([owners.pilotBytes, Buffer.from(' ')]) }),
  { message: 'Soldier identity validation failed: T3 pilot evidence SHA-256 mismatch' });
console.log('T3 NORMAL lookup and isolation: PASS (5 pilot and 62 batch; unchanged public projection; physical row and aligned mutations)');

function rejectBatch(change, message, source = false) {
 const doc = structuredClone(document), input = structuredClone(owners), proof = JSON.parse(owners.batchBytes);
 input.pilotBytes = owners.pilotBytes;
 change(doc.internalT3Pilot.records, proof.records[0], input, doc);
 input.batchBytes = Buffer.from(JSON.stringify(proof, null, 2)+'\n');
 const prefix = source ? 'Soldier identity' : 'NORMAL Soldier base stats';
 assert.throws(() => validatePilotLookup(doc, input), { message: `${prefix} validation failed: ${message}` });
}
for (const row of ['/74','/78']) rejectBatch((r,p) => {p.recordLocator=row;}, 'T3 batch physical locator mismatch ID=131',true);
rejectBatch((r,p) => {p.rawFields.Rank=2;}, 'T3 batch Rank or Useable mismatch ID=131',true);
rejectBatch((r,p) => {p.rawFields.Useable=false;}, 'T3 batch Rank or Useable mismatch ID=131',true);
rejectBatch((r,p) => {p.rawFields.HP_INI++;r[5].baseStats.hp++;}, 'T3 batch raw stats mismatch ID=131',true);
for (const [id,msg] of [[115,'public NORMAL endpoint'],[340,'existing private NORMAL endpoint'],[102,'pilot NORMAL endpoint']]) rejectBatch(r => {r[5].id=id;}, `T3 batch ID overlaps ${msg}`);
for (const change of [r => {r.splice(5,1)}, r => {r[5]=r[6]}, r => {[r[5],r[6]]=[r[6],r[5]]}, r => {r[5].id=136}]) rejectBatch(change,'T3 batch NORMAL ID set or order mismatch');
rejectBatch((r,p,a) => {a.soldiers.records=a.soldiers.records.filter(x=>x.id!==131)}, 'T3 batch NORMAL identity mismatch ID=131');
rejectBatch((r,p,a) => {a.canonical.records.find(x=>x.soldierId===131).provenance+='x'}, 'T3 batch NORMAL localization mismatch ID=131');
rejectBatch(r => {r[5].provenance+='x'}, 'T3 batch schema or provenance mismatch ID=131');
rejectBatch(r => {r[5].baseStats.hp++}, 'T3 batch canonical stats mismatch ID=131');
assert.throws(() => validatePilotLookup(document,{...owners,batchBytes:undefined}), /T3 batch evidence missing/);
assert.throws(() => validatePilotLookup(document,{...owners,batchBytes:Buffer.concat([owners.batchBytes,Buffer.from(' ')])}), /T3 batch evidence SHA-256 mismatch/);
assert.equal(lookup(640).nameKo,'요정 예언자');
for (const id of [136,1039]) assert.equal(lookup(id),undefined);
console.log('T3 batch isolated controls: PASS (62 records)');
const badSource = JSON.parse(owners.batchBytes);
badSource.source.commit = 'invalid';
assert.throws(() => validatePilotLookup(document, {...owners,batchBytes:Buffer.from(JSON.stringify(badSource))}), /T3 batch frozen source or proof schema mismatch/);
for (const mutate of [r => r.pop(), r => {r[1]=r[0]}, r => {[r[0],r[1]]=[r[1],r[0]]}]) {
  const proof = JSON.parse(owners.batchBytes); mutate(proof.records);
  assert.throws(() => validatePilotLookup(document, {...owners,batchBytes:Buffer.from(JSON.stringify(proof))}), /T3 batch evidence ID set or order mismatch/);
}

const privateStatsPath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-t3-existing-private4-base-stats.v1.json';
const privateBytes = await readFile(privateStatsPath);
const pretty = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const previous = structuredClone(document);
assert.deepEqual(previous.internalT2Pilot.records.splice(5).map(r => r.id), [103, 104, 213, 228, 234, 304, 323, 407, 416, 501, 503, 603, 604, 618, 619, 628, 801, 808, 1003, 1012, 1100, 1108]);
assert.equal(createHash('sha256').update(pretty(previous)).digest('hex'), 'c6e01a3aeb8584965629a7ff4e9c8fc94f374cc2855c7d80f6285ae560adda6f');
assert.deepEqual(previous.internalT2Pilot.records.map(r => r.id), [101, 201, 301, 401, 601]);
delete previous.internalT2Pilot;
assert.equal(createHash('sha256').update(pretty(previous)).digest('hex'),
  '53ff7fd58ca207a2cd2c88fa5982d9153f84b3ca3b4e2f1b942cdcc5ea804eb3');
for (const section of [previous, previous.internalT1T2Pilot, previous.internalT3Pilot]) {
  assert.ok(!section.records.some(r => r.id === 101));
}
assert.deepEqual(previous.internalT1T2Pilot.records.splice(5).map(r => r.id), [500, 600, 617, 625, 800, 1000, 1102]);
assert.equal(createHash('sha256').update(pretty(previous)).digest('hex'),
  '2c1c867d78b099e3f6c9fbcb6302c82e2c51909daca70ffc0f389db037ec657e');
assert.deepEqual(previous.internalT1T2Pilot.records.map(r => r.id), [100, 200, 300, 303, 400]);
delete previous.internalT1T2Pilot;
assert.equal(createHash('sha256').update(pretty(previous)).digest('hex'),
  'de6be364b0ab693cf545726150db6fac2e8f13968a05dd938a4d8a721065b756');
assert.deepEqual(previous.internalT3Pilot.records.splice(67).map(r => r.id), [340, 806, 817, 819]);
assert.equal(createHash('sha256').update(pretty(previous)).digest('hex'),
  '881d76c48e0cf3d5b3267430dafb61c9ee758665161bee2af91394d0421a9a0e');
for (const [id, nameKo, hp, attack, defense, magicDefense] of [
  [340, '상아 굴복자', 43, 45, 24, 17],
  [806, '무녀', 36, 31, 17, 28],
  [817, '바람과 꽃을 찬송하는 자', 40, 34, 22, 22],
  [819, '산별 구조대', 40, 37, 22, 24],
]) {
  assert.deepEqual(lookup(id), { normalSoldierId: id, nameKo, baseStats: { hp, attack, defense, magicDefense } });
}

const diagnostic = detail => `NORMAL Soldier base stats validation failed: T3 existing private ${detail}`;
function rejectPrivate(change, detail) {
  const doc = structuredClone(document);
  const input = { ...structuredClone(owners), pilotBytes: owners.pilotBytes, batchBytes: owners.batchBytes };
  const proof = JSON.parse(privateBytes);
  change(doc.internalT3Pilot.records, proof, input);
  assert.throws(() => validatePilotLookup(doc, input, pretty(proof)), { message: diagnostic(detail) });
}
for (const [id, group] of [[115, 'public'], [102, 'pilot'], [131, 'batch']]) {
  rejectPrivate(rows => { rows[67].id = id; }, `ID overlaps ${group} NORMAL endpoint`);
}
for (const change of [
  rows => { rows.splice(67, 1); },
  rows => { rows[68] = rows[67]; },
  rows => { [rows[67], rows[68]] = [rows[68], rows[67]]; },
  rows => { rows[67].id = 136; },
  rows => { rows.push(structuredClone(rows[70])); },
]) rejectPrivate(change, 'NORMAL ID set or order mismatch');

rejectPrivate((_, p) => { p.source.commit = 'invalid'; }, 'frozen source mismatch');
rejectPrivate((_, p) => { p.schemaVersion = 2; }, 'evidence schema mismatch');
for (const change of [
  r => { r.splice(1, 1); },
  r => { r[1] = r[0]; },
  r => { [r[1], r[2]] = [r[2], r[1]]; },
]) rejectPrivate((_, p) => change(p.records), 'evidence ID set or order mismatch');
// 1034 at /203 has the same values as 819 at /171.
rejectPrivate((_, p) => { p.records[3].recordLocator = '/203'; }, 'physical locator mismatch ID=819');
rejectPrivate((_, p) => { p.records[0].rawFields.Rank = 2; }, 'Rank or Useable mismatch ID=340');
rejectPrivate((_, p) => { p.records[0].rawFields.Useable = false; }, 'Rank or Useable mismatch ID=340');
rejectPrivate((_, p) => { p.records[0].rawFields.HP_INI++; }, 'raw stats mismatch ID=340');
rejectPrivate((_, p) => { p.records[0].rawFields.extra = 1; }, 'raw stats mismatch ID=340');
rejectPrivate((rows, p) => { p.records[0].rawFields.DF_INI++; rows[67].baseStats.defense++; }, 'raw stats mismatch ID=340');
assert.throws(() => validatePilotLookup(document, owners, Buffer.concat([privateBytes, Buffer.from(' ')])),
  { message: diagnostic('evidence SHA-256 mismatch') });
rejectPrivate((_, p, input) => {
  const identity = id => input.soldiers.records.find(r => r.id === id);
  identity(806).provenance = identity(817).provenance;
}, 'NORMAL identity mismatch ID=806');
rejectPrivate((_, p, input) => {
  const name = id => input.canonical.records.find(r => r.soldierId === id);
  name(806).provenance = name(817).provenance;
}, 'NORMAL localization mismatch ID=806');
rejectPrivate(rows => { rows[68].provenance = rows[69].provenance; }, 'schema or provenance mismatch ID=806');
rejectPrivate(rows => { rows[68].baseStats.magicDefense++; }, 'canonical stats mismatch ID=806');

const scratch = await mkdtemp(resolve(tmpdir(), 'normal-stats-'));
try {
  for (const dir of ['canonical', 'evidence']) {
    await cp(resolve(dir), resolve(scratch, dir), { recursive: true, filter: path => path !== resolve(privateStatsPath) });
  }
  const result = spawnSync(process.execPath, [resolve('tools/validate-normal-soldier-base-stats.mjs')],
    { cwd: scratch, encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr.split('\n').find(line => line.startsWith('Error: ')), 'Error: ' + diagnostic('evidence missing'));
} finally {
  await rm(scratch, { recursive: true, force: true });
}
console.log('T3 existing private controls: PASS (4 historical identities; separate stats proof; unchanged public projection)');

for (const [id, nameKo, hp, attack, defense, magicDefense] of [
  [100, '창병', 31, 24, 17, 10], [200, '보병', 28, 26, 15, 12], [300, '기병', 26, 28, 14, 11],
  [303, '늑대', 22, 29, 14, 11], [400, '히포그리프', 26, 29, 13, 15],
]) {
  assert.deepEqual(lookup(id), { normalSoldierId: id, nameKo, baseStats: { hp, attack, defense, magicDefense } });
  assert.ok(!stats.records.some(r => r.id === id));
}
for (const id of [124, 125, 1018, 1019, 5115]) assert.equal(lookup(id), undefined);
function rejectLow(change, detail, source = false) {
  const doc = structuredClone(document);
  const input = { ...structuredClone(owners), pilotBytes: owners.pilotBytes, batchBytes: owners.batchBytes };
  const proof = JSON.parse(owners.lowTierBytes);
  change(doc.internalT1T2Pilot.records, proof.records, input, doc);
  input.lowTierBytes = pretty(proof);
  const prefix = source ? 'Soldier identity' : 'NORMAL Soldier base stats';
  assert.throws(() => validatePilotLookup(doc, input, privateBytes),
    { message: `${prefix} validation failed: Low-tier pilot ${detail}` });
}
rejectLow((r, p, a, doc) => { delete doc.internalT1T2Pilot; }, 'section missing');
for (const [id, target] of [[115, 'public NORMAL'], [5115, 'SP'], [102, 'T3 NORMAL'], [340, 'T3 NORMAL']]) {
  rejectLow(r => { r[0].id = id; }, `overlaps ${target} endpoint`);
}
for (const change of [
  r => { r.splice(0, 1); }, r => { r[1] = r[0]; }, r => { r[0].id = 101; },
  r => { [r[0], r[1]] = [r[1], r[0]]; },
]) rejectLow(change, 'NORMAL ID set or order mismatch');
rejectLow((r, p) => { p[1].recordLocator = '/106'; }, 'physical locator mismatch ID=200', true);
rejectLow((r, p) => { p[0].rawFields.HP_INI++; r[0].baseStats.hp++; }, 'raw stats mismatch ID=100', true);
rejectLow((r, p, a) => { a.soldiers.records.find(x => x.id === 100).provenance = r[1].provenance; },
  'NORMAL identity mismatch ID=100');
rejectLow((r, p, a) => {
  const name = id => a.canonical.records.find(x => x.soldierId === id);
  name(100).provenance = name(200).provenance;
}, 'NORMAL localization mismatch ID=100');
rejectLow(r => { r[0].provenance = r[1].provenance; }, 'schema or provenance mismatch ID=100');
rejectLow(r => { r[0].baseStats.hp++; }, 'canonical stats mismatch ID=100');
console.log('Low-tier NORMAL lookup and isolation: PASS (5 T1, 71 T3, unchanged public projection)');

for (const [id, nameKo, hp, attack, defense, magicDefense] of [[500, "머맨", 28, 26, 15, 12], [600, "궁수", 22, 26, 12, 15], [617, "마법 견습생", 22, 24, 12, 15], [625, "궁기병", 23, 24, 13, 13], [800, "승병", 22, 20, 12, 18], [1000, "해골병사", 28, 26, 14, 12], [1102, "도적", 26, 26, 13, 13]]) {
  assert.deepEqual(lookup(id), { normalSoldierId: id, nameKo, baseStats: { hp, attack, defense, magicDefense } });
}
rejectLow((r,p) => { p[0].recordLocator = '/12'; }, 'physical locator mismatch ID=100', true);
rejectLow((r,p) => { p[5].recordLocator = '/25'; }, 'physical locator mismatch ID=500', true);
rejectLow((r,p) => { p[5].recordLocator = '/42'; }, 'physical locator mismatch ID=500', true);
rejectLow((r,p) => { p[10].recordLocator = '/196'; }, 'physical locator mismatch ID=1000', true);
rejectLow(r => { r[5].id = 124; }, 'NORMAL ID set or order mismatch');
rejectLow(r => { r.splice(5, 1); }, 'NORMAL ID set or order mismatch');
rejectLow(r => { r[6] = r[5]; }, 'NORMAL ID set or order mismatch');
rejectLow(r => { [r[5],r[6]] = [r[6],r[5]]; }, 'NORMAL ID set or order mismatch');
rejectLow((r,p) => { r[5].baseStats.hp++; p[5].rawFields.HP_INI++; }, 'raw stats mismatch ID=500', true);
rejectLow(r => { r[5].provenance = r[6].provenance; }, 'schema or provenance mismatch ID=500');

for (const [id, nameKo, hp, attack, defense, magicDefense] of [
  [101, '정예 창병', 37, 29, 20, 12], [201, '정예 보병', 34, 31, 18, 14],
  [301, '정예 기병', 31, 34, 17, 13], [401, '그리폰', 31, 35, 16, 18], [601, '엘프', 26, 31, 14, 18],
]) {
  assert.deepEqual(lookup(id), { normalSoldierId: id, nameKo, baseStats: { hp, attack, defense, magicDefense } });
  assert.ok(!stats.records.some(r => r.id === id));
}
function rejectT2(change, detail, source = false) {
  const doc = structuredClone(document);
  const input = { ...owners, soldiers: structuredClone(owners.soldiers), canonical: structuredClone(owners.canonical) };
  const proof = JSON.parse(owners.t2Bytes);
  change(doc.internalT2Pilot.records, proof.records, input, doc);
  input.t2Bytes = pretty(proof);
  const prefix = source ? 'Soldier identity' : 'NORMAL Soldier base stats';
  assert.throws(() => validatePilotLookup(doc, input, privateBytes),
    { message: `${prefix} validation failed: T2 pilot ${detail}` });
}
rejectT2((r, p, a, doc) => { delete doc.internalT2Pilot; }, 'section missing');
rejectT2((r, p, a, doc) => { doc.internalT2Pilot.extra = 1; }, 'section schema mismatch');
for (const [id, target] of [[115, 'public NORMAL'], [5115, 'SP'], [102, 'T3 NORMAL'], [100, 'T1 NORMAL']]) {
  rejectT2(r => { r[0].id = id; }, `overlaps ${target} endpoint`);
}
for (const change of [
  r => r.splice(0, 1), r => { r[1] = r[0]; }, r => { [r[0], r[1]] = [r[1], r[0]]; },
]) rejectT2(change, 'NORMAL ID set or order mismatch');
// Direct lookup examines projection membership before proof, unlike native identity loading.
for (const [id, locator, rank] of [[125, '/13', 2], [1018, '/190', 2], [1019, '/191', 3]]) {
  rejectT2((r, p, a) => {
    p[0].recordLocator = locator;
    Object.assign(p[0].rawFields, { ID: id, Rank: rank });
    for (const row of [r[0], a.soldiers.records.find(x => x.id === 101)]) {
      row.id = id;
      row.provenance = row.provenance.replace('#ID=101', '#ID=' + id);
    }
  }, 'NORMAL ID set or order mismatch');
}
rejectT2((r, p) => { r[0].baseStats.hp++; p[0].rawFields.HP_INI++; }, 'raw stats mismatch ID=101', true);
rejectT2((r, p, a) => { a.soldiers.records.find(x => x.id === 101).provenance = r[1].provenance; },
  'NORMAL identity mismatch ID=101');
rejectT2((r, p, a) => { a.canonical.records.find(x => x.soldierId === 101).evidenceClass = 'B'; },
  'NORMAL localization mismatch ID=101');
rejectT2(r => { r[0].provenance = r[1].provenance; }, 'schema or provenance mismatch ID=101');
rejectT2(r => { r[0].baseStats.hp++; }, 'canonical stats mismatch ID=101');
console.log('T2 pilot lookup and isolation: PASS (5 T2, unchanged public projection)');

rejectT2((r,p) => { p[14].recordLocator = '/26'; }, 'physical locator mismatch ID=501', true);

for (const [id, nameKo, hp, attack, defense, magicDefense] of [[103, "아마존", 31, 34, 17, 16], [104, "바위 골렘", 37, 26, 22, 12], [213, "오크", 34, 31, 17, 13], [228, "투사", 31, 34, 17, 14], [234, "메이드", 28, 31, 18, 18], [304, "본디노", 28, 35, 16, 14], [323, "팔라딘", 31, 31, 17, 20], [407, "그렘린", 34, 35, 17, 17], [416, "페가수스", 31, 34, 18, 18], [501, "마스터 머맨", 34, 31, 18, 14], [503, "랍스터", 34, 29, 20, 12], [603, "발리스타", 24, 29, 13, 16], [604, "다크 엘프", 24, 31, 13, 20], [618, "마법 수련생", 26, 29, 14, 18], [619, "견습 마녀", 26, 31, 13, 22], [628, "샤프슈터", 28, 29, 16, 16], [801, "전도사", 26, 24, 14, 22], [808, "무투승", 31, 29, 17, 16], [1003, "해골 전사", 34, 31, 17, 14], [1012, "해골 사수", 26, 31, 16, 14], [1100, "로그", 31, 31, 16, 16], [1108, "쿠노이치", 31, 29, 17, 20]]) {
 assert.deepEqual(lookup(id), {normalSoldierId:id, nameKo, baseStats:{hp,attack,defense,magicDefense}});
}
rejectT2(r => { r.splice(5,1); }, 'NORMAL ID set or order mismatch');
rejectT2(r => { r[6]=r[5]; }, 'NORMAL ID set or order mismatch');
rejectT2(r => { [r[5],r[6]]=[r[6],r[5]]; }, 'NORMAL ID set or order mismatch');
rejectT2((r,p) => {r[5].baseStats.hp++;p[5].rawFields.HP_INI++;}, 'raw stats mismatch ID=103', true);
rejectT2(r => { r[5].provenance=r[6].provenance; }, 'schema or provenance mismatch ID=103');
