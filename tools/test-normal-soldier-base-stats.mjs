import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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
for (const row of document.internalT3Pilot.records) {
  assert.deepEqual(lookup(row.id).baseStats, row.baseStats);
  assert.ok(!stats.records.some(r => r.id === row.id));
}
assert.ok(stats.records.some(r => r.id === 115));
for (const id of [126, 115, 340, 806, 817, 819]) assert.equal(lookup(id), undefined);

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
rejectPilot((r, p, a) => { a.canonical.records[0].provenance = a.canonical.records[1].provenance; },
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
