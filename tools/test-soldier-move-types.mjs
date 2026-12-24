import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const cli = resolve('tools/validate-soldier-move-types.mjs');
const files = {
  owner: 'canonical/soldier-move-types.v1.json',
  proof: 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-move-types-internal-pilot.v1.json',
  batch: 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-move-types-internal-first65.v1.json',
  final: 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-move-types-internal-final40.v1.json',
  identity: 'canonical/soldiers.v1.json',
  movement: 'canonical/soldier-bf-move-points.v1.json',
};
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const serialize = doc => JSON.stringify(doc, null, 2) + '\n';
const movementHash = '6ee129958b4dfb6517d5bb6b6c4f87d8206f2612ec7351ff263b5f7f5d05d72e';
const inputs = {};
for (const [key, path] of Object.entries(files)) {
  const bytes = await readFile(path);
  inputs[key] = JSON.parse(bytes);
  if (key === 'movement') assert.equal(digest(bytes), movementHash);
  if (key === 'owner' || key === 'proof') assert.deepEqual(Buffer.from(serialize(inputs[key])), bytes);
  if (key === 'proof') {
    assert.equal(bytes.length, 1209);
    assert.equal(digest(bytes), '22d3859005ac878b42339a974c138de9ccbd3fdc94426364cb3d2bc1990309ea');
  }
}
const rows = x => x.owner.internalNormal.records;
const claims = x => x.proof.records;
const members = x => x.movement.internalNormal.records;
const expected = [[102, '/2', 2], [302, '/56', 1], [338, '/79', 5], [403, '/86', 4], [510, '/115', 3]];
assert.deepEqual(rows(inputs).slice(0, 5).map(r => [r.soldierId, r.moveType]), expected.map(([id, , type]) => [id, type]));
assert.deepEqual(claims(inputs).map(r => [r.rawFields.ID, r.recordLocator, r.rawFields.MoveType]), expected);
for (const [id, variant] of [[115, 'NORMAL'], [5115, 'SP'], [317, 'NORMAL']]) {
  assert.deepEqual(inputs.identity.records.filter(r => r.id === id).map(r => r.variant), [variant]);
  assert.equal(inputs.movement.records.some(r => r.soldierId === id), id !== 317);
}
for (const id of [302, 317]) assert.deepEqual(members(inputs).filter(r => r.soldierId === id).map(r => r.bfMovePoint), [5]);

const prefix = 'Soldier MoveType validation failed: ';
let count = 0;
async function runCase(reason, mutate = () => {}, errorPrefix = prefix) {
  const root = await mkdtemp(join(tmpdir(), 'soldier-move-type-'));
  try {
    const data = structuredClone(inputs);
    mutate(data);
    for (const [key, path] of Object.entries(files)) {
      if (!Object.hasOwn(data, key)) continue;
      const file = join(root, path);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, data.invalid === key ? '{' : serialize(data[key]) + (key === 'proof' ? data.suffix ?? '' : key === 'batch' ? data.batchSuffix ?? '' : key === 'final' ? data.finalSuffix ?? '' : key === 'owner' ? data.ownerSuffix ?? '' : ''));
    }
    const result = spawnSync(process.execPath, [cli], { cwd: root, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, reason ? 1 : 0, result.stderr);
    assert.equal(result.stdout, reason ? '' : 'Internal NORMAL MoveType: PASS (110 records)\n');
    assert.equal(result.stderr, reason ? errorPrefix + reason + '\n' : '');
    count++;
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

await runCase(null);
let parserMessage;
try { JSON.parse('{'); } catch (error) { parserMessage = error.message; }
assert.ok(parserMessage);
for (const [file, label] of Object.entries({
  owner: 'canonical owner', proof: 'evidence', identity: 'Soldier identity', movement: 'Soldier movement owner',
})) {
  await runCase(label + ' missing', x => delete x[file]);
  await runCase(parserMessage, x => x.invalid = file, '');
}
await runCase('owner schema mismatch', x => x.owner.records = []);
await runCase('owner schema mismatch', x => x.owner.scope += ' extra');
await runCase('owner schema mismatch', x => x.owner.schemaVersion = 2);
await runCase('owner schema mismatch', x => delete x.owner.internalNormal);
await runCase('internalNormal schema mismatch', x => x.owner.internalNormal.schemaVersion = 2);
await runCase('evidence schema mismatch', x => x.proof.schemaVersion = 2);
for (const key of ['commit', 'gitBlob', 'sha256']) {
  await runCase('frozen source pin mismatch', x => x.proof.source[key] = '0'.repeat(x.proof.source[key].length));
}
await runCase('canonical record schema mismatch', x => delete rows(x)[0].moveType);
await runCase('canonical Soldier ID malformed', x => rows(x)[0].soldierId = '102');
await runCase('duplicate canonical Soldier ID=102', x => rows(x)[1].soldierId = 102);
await runCase('Soldier identity schema mismatch', x => x.identity.schemaVersion = 2);
await runCase('unique NORMAL identity required for ID=5115', x => rows(x)[0].soldierId = 5115);
const identity = x => x.identity.records.find(r => r.id === 102);
for (const mutate of [
  x => identity(x).variant = 'SP',
  x => identity(x).entity = 'Hero',
  x => x.identity.records.splice(x.identity.records.indexOf(identity(x)), 1),
  x => x.identity.records.push(identity(x)),
]) await runCase('unique NORMAL identity required for ID=102', mutate);
await runCase('internal movement membership schema mismatch', x => x.movement.internalNormal.records = null);
await runCase('owner keys or order mismatch', x => x.movement.extra = 1, 'Soldier BF_MovePoint validation failed: ');
await runCase('public overlap for ID=115', x => rows(x)[0].soldierId = 115);
const member = x => members(x).find(r => r.soldierId === 102);
await runCase('unique internal movement membership required for ID=102', x => members(x).splice(members(x).indexOf(member(x)), 1));
await runCase('unique internal movement membership required for ID=102', x => members(x).push(member(x)));
await runCase('canonical ID set or order mismatch', x => rows(x).splice(0, 70, ...rows(x).slice(0,70).reverse()));
await runCase('canonical ID set or order mismatch', x => rows(x).splice(4, 1));
await runCase('canonical ID set or order mismatch', x => rows(x).splice(2, 0, rows(x).splice(70, 1)[0]));
await runCase('evidence record schema mismatch', x => delete claims(x)[0].recordLocator);
await runCase('evidence rawFields schema mismatch', x => delete claims(x)[0].rawFields.MoveType);
await runCase('evidence Soldier ID malformed', x => claims(x)[0].rawFields.ID = '102');
await runCase('duplicate evidence Soldier ID=102', x => claims(x)[1].rawFields.ID = 102);
await runCase('evidence ID set or order mismatch', x => claims(x).reverse());
await runCase('evidence ID set or order mismatch', x => claims(x).pop());
await runCase('evidence ID set or order mismatch', x => claims(x).splice(2, 0,
  { recordLocator: '/65', rawFields: { ID: 317, Rank: 3, Useable: true, MoveType: 1 } }));
// ID 317 has the same MoveType and movement points as 302, but a different source row.
await runCase('frozen physical locator mismatch for ID=302', x => claims(x)[1].recordLocator = '/65');
await runCase('frozen rank or Useable mismatch for ID=102', x => claims(x)[0].rawFields.Rank = 2);
await runCase('frozen rank or Useable mismatch for ID=102', x => claims(x)[0].rawFields.Useable = false);
for (const value of [1, '2', 0, 6, 2.5]) {
  await runCase('frozen MoveType mismatch for ID=102', x => claims(x)[0].rawFields.MoveType = value);
  await runCase('canonical MoveType mismatch for ID=102', x => rows(x)[0].moveType = value);
}
await runCase('frozen MoveType mismatch for ID=102', x => {
  claims(x)[0].rawFields.MoveType = rows(x)[0].moveType = 3;
});
await runCase('canonical evidence locator mismatch for ID=102', x => {
  const [a, b] = rows(x);
  [a.provenance, b.provenance] = [b.provenance, a.provenance];
});
await runCase('evidence bytes mismatch', x => x.suffix = '\n');
const batch = x => x.batch.records;
assert.equal(rows(inputs).length, 110);
assert.deepEqual(rows(inputs).slice(5,70).map(r => [r.soldierId, r.moveType]), batch(inputs).map(r => [r.rawFields.ID, r.rawFields.MoveType]));
await runCase('first65 evidence missing', x => delete x.batch);
await runCase(parserMessage, x => x.invalid = 'batch', '');
await runCase('first65 evidence schema mismatch', x => x.batch.schemaVersion = 2);
await runCase('first65 frozen source pin mismatch', x => x.batch.source.commit = '0'.repeat(40));
await runCase('first65 evidence record schema mismatch', x => delete batch(x)[0].recordLocator);
await runCase('first65 evidence rawFields schema mismatch', x => delete batch(x)[0].rawFields.MoveType);
await runCase('first65 evidence Soldier ID malformed', x => batch(x)[0].rawFields.ID = '100');
await runCase('duplicate first65 evidence Soldier ID=100', x => batch(x)[1].rawFields.ID = 100);
await runCase('first65 evidence ID set or order mismatch', x => batch(x).reverse());
await runCase('first65 evidence ID set or order mismatch', x => batch(x).pop());
await runCase('first65 evidence ID set or order mismatch', x => batch(x)[0].rawFields.ID = 426);
await runCase('canonical ID set or order mismatch', x => { [rows(x)[5], rows(x)[70]] = [rows(x)[70], rows(x)[5]]; });
await runCase('canonical ID set or order mismatch', x => rows(x).splice(69, 1));
await runCase('duplicate canonical Soldier ID=100', x => rows(x)[6].soldierId = 100);
await runCase('first65 frozen physical locator mismatch for ID=100', x => batch(x)[0].recordLocator = '/1');
await runCase('first65 frozen physical locator mismatch for ID=425', x => batch(x)[64].recordLocator = '/104');
await runCase('first65 frozen rank or Useable mismatch for ID=100', x => batch(x)[0].rawFields.Rank = 2);
await runCase('first65 frozen rank or Useable mismatch for ID=100', x => batch(x)[0].rawFields.Useable = false);
for (const value of ['2', 0, 6, 1]) {
  await runCase('first65 frozen MoveType mismatch for ID=100', x => batch(x)[0].rawFields.MoveType = value);
  await runCase('first65 canonical MoveType mismatch for ID=100', x => rows(x)[5].moveType = value);
}
await runCase('first65 frozen MoveType mismatch for ID=100', x => batch(x)[0].rawFields.MoveType = rows(x)[5].moveType = 1);
await runCase('first65 canonical evidence locator mismatch for ID=100', x => rows(x)[5].provenance = rows(x)[0].provenance);
await runCase('first65 canonical evidence locator mismatch for ID=100', x => rows(x)[5].provenance = rows(x)[6].provenance);
await runCase('first65 evidence bytes mismatch', x => x.batchSuffix = '\n');
await runCase('unique NORMAL identity required for ID=100', x => x.identity.records.find(r => r.id === 100).variant = 'SP');
await runCase('unique internal movement membership required for ID=100', x => members(x).splice(members(x).findIndex(r => r.soldierId === 100), 1));
const final = x => x.final.records;
assert.deepEqual(rows(inputs).slice(70).map(r => [r.soldierId, r.moveType]), [[426,4],[427,4],[502,3],[512,3],[513,3],[515,3],[516,3],[517,3],[613,2],[616,2],[635,2],[639,2],[640,4],[642,2],[643,5],[645,2],[646,2],[647,2],[648,4],[806,2],[813,2],[814,2],[817,2],[818,2],[819,2],[1006,2],[1009,1],[1032,2],[1033,5],[1035,2],[1036,2],[1037,5],[1038,2],[1104,2],[1112,2],[1114,2],[1115,2],[1116,2],[1117,2],[1118,2]]);

assert.deepEqual(rows(inputs).slice(70).map(r => [r.soldierId, r.moveType]), final(inputs).map(r => [r.rawFields.ID, r.rawFields.MoveType]));
await runCase('final40 evidence missing', x => delete x.final);
await runCase(parserMessage, x => x.invalid = 'final', '');
await runCase('final40 evidence schema mismatch', x => x.final.schemaVersion = 2);
await runCase('final40 frozen source pin mismatch', x => x.final.source.commit = '0'.repeat(40));
await runCase('final40 evidence record schema mismatch', x => delete final(x)[0].recordLocator);
await runCase('final40 evidence rawFields schema mismatch', x => delete final(x)[0].rawFields.MoveType);
await runCase('final40 evidence Soldier ID malformed', x => final(x)[0].rawFields.ID = '426');
await runCase('duplicate final40 evidence Soldier ID=426', x => final(x)[1].rawFields.ID = 426);
await runCase('final40 evidence ID set or order mismatch', x => final(x).reverse());
await runCase('final40 evidence ID set or order mismatch', x => final(x).pop());
await runCase('final40 evidence ID set or order mismatch', x => final(x)[0].rawFields.ID = 425);
await runCase('duplicate canonical Soldier ID=426', x => rows(x).push(rows(x)[70]));
await runCase('canonical ID set or order mismatch', x => rows(x).pop());
for (const [i,id,locator] of [[0,426,'/105'],[1,427,'/104'],[8,613,'/132'],[9,616,'/131'],[0,426,'/103']])
  await runCase('final40 frozen physical locator mismatch for ID='+id, x => final(x)[i].recordLocator = locator);
await runCase('final40 frozen rank or Useable mismatch for ID=426', x => final(x)[0].rawFields.Rank = 2);
await runCase('final40 frozen rank or Useable mismatch for ID=426', x => final(x)[0].rawFields.Useable = false);
for (const value of ['4',0,6,2]) {
 await runCase('final40 frozen MoveType mismatch for ID=426', x => final(x)[0].rawFields.MoveType = value);
 await runCase('final40 canonical MoveType mismatch for ID=426', x => rows(x)[70].moveType = value);
}
await runCase('final40 frozen MoveType mismatch for ID=426', x => final(x)[0].rawFields.MoveType = rows(x)[70].moveType = 2);
await runCase('final40 canonical evidence locator mismatch for ID=426', x => rows(x)[70].provenance = rows(x)[71].provenance);
await runCase('final40 canonical evidence locator mismatch for ID=426', x => rows(x)[70].provenance = rows(x)[5].provenance);
await runCase('final40 evidence bytes mismatch', x => x.finalSuffix = '\n');
await runCase('final40 owner bytes mismatch', x => x.ownerSuffix = '\n');
await runCase('unique NORMAL identity required for ID=426', x => x.identity.records.find(r => r.id === 426).variant = 'SP');
await runCase('unique NORMAL identity required for ID=426', x => x.identity.records.push(x.identity.records.find(r => r.id === 426)));
await runCase('unique internal movement membership required for ID=426', x => members(x).splice(members(x).findIndex(r => r.soldierId === 426),1));
await runCase('unique internal movement membership required for ID=426', x => members(x).push(members(x).find(r => r.soldierId === 426)));
// Membership is independent of movement points. The same mutation breaks the pinned movement bytes.
await runCase(null, x => {
  member(x).bfMovePoint = 5;
  assert.notEqual(digest(serialize(x.movement)), movementHash);
});
console.log('Internal NORMAL MoveType isolated CLI checks: PASS (' + count + ' cases)');
