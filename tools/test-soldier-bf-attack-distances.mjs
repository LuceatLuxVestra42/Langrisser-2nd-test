import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const cli = resolve('tools/validate-soldier-bf-attack-distances.mjs');
const files = {
  owner: 'canonical/soldier-bf-attack-distances.v1.json',
  final: 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-attack-distances-internal-final40.v1.json',
  batch: 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-attack-distances-internal-first65.v1.json',
  proof: 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-attack-distances-internal-pilot.v1.json',
  identity: 'canonical/soldiers.v1.json',
  movement: 'canonical/soldier-bf-move-points.v1.json',
};
const inputs = {};
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const serialize = doc => JSON.stringify(doc, null, 2) + '\n';
const movementHash = '6ee129958b4dfb6517d5bb6b6c4f87d8206f2612ec7351ff263b5f7f5d05d72e';
for (const [key, path] of Object.entries(files)) {
  const bytes = await readFile(path);
  inputs[key] = JSON.parse(bytes);
  if (key === 'movement') assert.equal(digest(bytes), movementHash);
  if (key === 'proof') assert.equal(bytes.length, 1254);
}
const canonical = x => x.owner.internalNormal.records;
const claims = x => x.proof.records;
const members = x => x.movement.internalNormal.records;
assert.deepEqual(canonical(inputs).slice(0,5).map(r => [r.soldierId, r.bfAttackDistance]),
  [[102, 1], [105, 1], [302, 1], [613, 2], [616, 2]]);
assert.deepEqual(canonical(inputs).slice(5,70).map(r => r.soldierId), inputs.batch.records.map(r => r.rawFields.ID));
assert.equal(canonical(inputs).length, 110);
assert.deepEqual(claims(inputs).map(r => r.recordLocator), ['/2', '/5', '/56', '/131', '/132']);
for (const [id, variant] of [[115, 'NORMAL'], [5115, 'SP'], [515, 'NORMAL']]) {
  assert.deepEqual(inputs.identity.records.filter(row => row.id === id).map(row => row.variant), [variant]);
  assert.equal(inputs.movement.records.some(row => row.soldierId === id), id !== 515);
}
assert.equal(members(inputs).filter(r => r.soldierId === 515).length, 1);

const prefix = 'Soldier BF_AttackDistance validation failed: ';
let count = 0;
async function runCase(reason, mutate = () => {}, errorPrefix = prefix) {
  const root = await mkdtemp(join(tmpdir(), 'soldier-range-'));
  try {
    const data = structuredClone(inputs);
    if (mutate.synthetic) { data.identity.records.push({entity:'Soldier',id:999999,variant:'NORMAL',provenance:'fixture'}); members(data).push({soldierId:999999,bfMovePoint:3,provenance:'fixture'}); }
    mutate(data);
    for (const [key, path] of Object.entries(files)) {
      if (!Object.hasOwn(data, key)) continue;
      const file = join(root, path);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, serialize(data[key]) + (key === 'proof' ? data.suffix ?? '' : key === 'batch' ? data.batchSuffix ?? '' : key === 'final' ? data.finalSuffix ?? '' : ''));
    }
    const result = spawnSync(process.execPath, [cli], { cwd: root, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, reason ? 1 : 0, result.stderr);
    assert.equal(result.stdout, reason ? '' : 'Internal NORMAL BF_AttackDistance: PASS (110 records)\n');
    assert.equal(result.stderr, reason ? errorPrefix + reason + '\n' : '');
    count++;
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

await runCase(null);
for (const [file, label] of Object.entries({
  owner: 'canonical owner', proof: 'evidence', identity: 'Soldier identity', movement: 'Soldier movement owner',
})) {
  await runCase(label + ' missing', x => delete x[file]);
}
await runCase('owner schema mismatch', x => x.owner.records = []);
await runCase('owner schema mismatch', x => x.owner.scope += ' extra');
await runCase('internalNormal schema mismatch', x => x.owner.internalNormal.schemaVersion = 2);
await runCase('canonical record schema mismatch', x => delete canonical(x)[0].bfAttackDistance);
await runCase('evidence schema mismatch', x => x.proof.schemaVersion = 2);
await runCase('evidence record schema mismatch', x => delete claims(x)[0].recordLocator);
await runCase('evidence rawFields schema mismatch', x => delete claims(x)[0].rawFields.BF_AttackDistance);
await runCase('Soldier identity schema mismatch', x => x.identity.records = {});
await runCase('internal movement membership schema mismatch', x => x.movement.internalNormal.records = {});
await runCase('owner keys or order mismatch', x => x.movement.extra = {}, 'Soldier BF_MovePoint validation failed: ');
await runCase('unique NORMAL identity required for ID=102', x =>
  x.identity.records.push(x.identity.records.find(row => row.id === 102)));
await runCase('public overlap for ID=115', x => canonical(x)[0].soldierId = 115);
await runCase('unique NORMAL identity required for ID=5115', x => canonical(x)[0].soldierId = 5115);
await runCase('unique internal movement membership required for ID=102', x =>
  members(x).splice(members(x).findIndex(row => row.soldierId === 102), 1));
await runCase('unique internal movement membership required for ID=102', x =>
  members(x).push(members(x).find(row => row.soldierId === 102)));
// The independent movement byte check catches a value change. Range must still pass.
await runCase(null, x => {
  members(x).find(row => row.soldierId === 102).bfMovePoint++;
  assert.notEqual(digest(serialize(x.movement)), movementHash);
});

await runCase('canonical Soldier ID malformed', x => canonical(x)[0].soldierId = '102');
await runCase('evidence Soldier ID malformed', x => claims(x)[0].rawFields.ID = '102');
const outsider = { recordLocator: '/120', rawFields: { ID: 515, Rank: 3, Useable: true, BF_AttackDistance: 2 } };
for (const [label, rows, extra] of [
  ['canonical', canonical, { ...canonical(inputs)[0], soldierId: 999999, bfAttackDistance: 2 }],
  ['evidence', claims, outsider],
]) {
  const error = label + ' ID set or order mismatch';
  await runCase(error, x => rows(x).splice(2, 1));
  const append = x => rows(x).push(extra); if (label === 'canonical') append.synthetic = true;
  await runCase(error, append);
  await runCase(error, x => rows(x).reverse());
  await runCase('duplicate ' + label + ' Soldier ID=102', x => rows(x).push(rows(x)[0]));
}
for (const key of ['commit', 'gitBlob']) {
  await runCase('frozen source pin mismatch', x => x.proof.source[key] = '0'.repeat(40));
}
for (const [a, b] of [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [3, 4], [4, 3]]) {
  const from = claims(inputs)[a], to = claims(inputs)[b];
  assert.equal(from.rawFields.BF_AttackDistance, to.rawFields.BF_AttackDistance);
  assert.notEqual(from.recordLocator, to.recordLocator);
  await runCase('frozen physical locator mismatch for ID=' + from.rawFields.ID,
    x => claims(x)[a].recordLocator = to.recordLocator);
}
await runCase('evidence ID set or order mismatch', x => {
  const [a, b] = claims(x);
  [a.rawFields.ID, b.rawFields.ID] = [b.rawFields.ID, a.rawFields.ID];
});
await runCase('canonical evidence locator mismatch for ID=102', x => {
  const [a, b] = canonical(x);
  [a.provenance, b.provenance] = [b.provenance, a.provenance];
});
await runCase('frozen rank or Useable mismatch for ID=102', x => claims(x)[0].rawFields.Rank = 2);
await runCase('frozen rank or Useable mismatch for ID=102', x => claims(x)[0].rawFields.Useable = false);
await runCase('frozen BF_AttackDistance mismatch for ID=102', x => {
  claims(x)[0].rawFields.BF_AttackDistance = canonical(x)[0].bfAttackDistance = 2;
});
await runCase('frozen BF_AttackDistance mismatch for ID=613', x => claims(x)[3].rawFields.BF_AttackDistance = '2');
await runCase('canonical BF_AttackDistance mismatch for ID=102', x => canonical(x)[0].bfAttackDistance = 2);
await runCase('canonical BF_AttackDistance mismatch for ID=616', x => canonical(x)[4].bfAttackDistance = '2');
await runCase('evidence bytes mismatch', x => x.suffix = '\n');

await runCase('first65 evidence missing', x => delete x.batch);
for (const [a,b] of [[100,101],[101,100],[600,601],[601,600],[424,425]]) {
  const index=inputs.batch.records.findIndex(r=>r.rawFields.ID===a);
  const other=b===425 ? '/103' : inputs.batch.records.find(r=>r.rawFields.ID===b).recordLocator;
  await runCase('first65 frozen physical locator mismatch for ID='+a, x=>x.batch.records[index].recordLocator=other);
}
await runCase('first65 frozen rank or Useable mismatch for ID=100',x=>x.batch.records[0].rawFields.Useable=false);
await runCase('first65 frozen rank or Useable mismatch for ID=100',x=>x.batch.records[0].rawFields.Rank=2);
await runCase('first65 frozen BF_AttackDistance mismatch for ID=100',x=>{x.batch.records[0].rawFields.BF_AttackDistance=2;canonical(x)[5].bfAttackDistance=2});
await runCase('first65 canonical BF_AttackDistance mismatch for ID=100',x=>canonical(x)[5].bfAttackDistance=2);
await runCase('first65 canonical evidence locator mismatch for ID=100',x=>canonical(x)[5].provenance=canonical(x)[6].provenance);
await runCase('first65 evidence bytes mismatch',x=>x.batchSuffix='\n');
await runCase('first65 evidence ID set or order mismatch',x=>x.batch.records.pop());
await runCase('canonical ID set or order mismatch',x=>canonical(x).splice(69,1));
await runCase('duplicate canonical Soldier ID=102',x=>canonical(x)[5].soldierId=102);

await runCase('first65 evidence ID set or order mismatch', x=>x.batch.records.reverse());
await runCase('first65 evidence ID set or order mismatch', x=>x.batch.records.push({recordLocator:'/103',rawFields:{ID:425,Rank:3,Useable:true,BF_AttackDistance:1}}));
await runCase('duplicate first65 evidence Soldier ID=100', x=>x.batch.records.push(x.batch.records[0]));
const replaceOutsider = x => canonical(x)[5].soldierId=999999; replaceOutsider.synthetic = true;
await runCase('canonical ID set or order mismatch',replaceOutsider);
await runCase('first65 evidence ID set or order mismatch',x=>{[x.batch.records[0].rawFields.ID,x.batch.records[1].rawFields.ID]=[x.batch.records[1].rawFields.ID,x.batch.records[0].rawFields.ID]});
await runCase('first65 frozen source pin mismatch',x=>x.batch.source.commit='0'.repeat(40));
await runCase('first65 frozen BF_AttackDistance mismatch for ID=100',x=>x.batch.records[0].rawFields.BF_AttackDistance='1');
await runCase('first65 evidence rawFields schema mismatch',x=>delete x.batch.records[0].rawFields.BF_AttackDistance);
await runCase('first65 canonical evidence locator mismatch for ID=100',x=>canonical(x)[5].provenance=canonical(x)[0].provenance);
await runCase('unique NORMAL identity required for ID=100',x=>x.identity.records.find(r=>r.id===100).variant='SP');
await runCase('unique NORMAL identity required for ID=100',x=>x.identity.records.push(x.identity.records.find(r=>r.id===100)));
await runCase('unique internal movement membership required for ID=100',x=>members(x).splice(members(x).findIndex(r=>r.soldierId===100),1));
await runCase('unique internal movement membership required for ID=100',x=>members(x).push(members(x).find(r=>r.soldierId===100)));

const insertOutsider = x => canonical(x).splice(5,0,{...canonical(x)[5],soldierId:999999}); insertOutsider.synthetic = true;
await runCase('canonical ID set or order mismatch',insertOutsider);
await runCase('canonical ID set or order mismatch',x=>canonical(x).splice(5,65,...canonical(x).slice(5,70).reverse()));
await runCase('duplicate canonical Soldier ID=100',x=>canonical(x)[6].soldierId=100);
await runCase('first65 evidence record schema mismatch',x=>delete x.batch.records[0].recordLocator);
await runCase('first65 evidence schema mismatch',x=>x.batch.schemaVersion=2);

assert.deepEqual(canonical(inputs).slice(70).map(r=>r.soldierId), inputs.final.records.map(r=>r.rawFields.ID));
await runCase('final40 evidence missing',x=>delete x.final);
for(const [a,b] of [[425,426],[426,425],[512,515],[515,512],[425,424]]) {
 const index=inputs.final.records.findIndex(r=>r.rawFields.ID===a);
 const loc=b===424?'/102':inputs.final.records.find(r=>r.rawFields.ID===b).recordLocator;
 await runCase('final40 frozen physical locator mismatch for ID='+a,x=>x.final.records[index].recordLocator=loc);
}
await runCase('final40 evidence ID set or order mismatch',x=>x.final.records[0].rawFields.ID=424);
await runCase('final40 evidence ID set or order mismatch',x=>x.final.records.pop());
await runCase('final40 evidence ID set or order mismatch',x=>x.final.records.reverse());
await runCase('duplicate final40 evidence Soldier ID=425',x=>x.final.records.push(x.final.records[0]));
await runCase('final40 frozen rank or Useable mismatch for ID=425',x=>x.final.records[0].rawFields.Useable=false);
await runCase('final40 frozen rank or Useable mismatch for ID=425',x=>x.final.records[0].rawFields.Rank=2);
await runCase('final40 frozen BF_AttackDistance mismatch for ID=425',x=>{x.final.records[0].rawFields.BF_AttackDistance=2;canonical(x)[70].bfAttackDistance=2});
await runCase('final40 canonical BF_AttackDistance mismatch for ID=425',x=>canonical(x)[70].bfAttackDistance=2);
await runCase('final40 canonical evidence locator mismatch for ID=425',x=>canonical(x)[70].provenance=canonical(x)[71].provenance);
await runCase('final40 evidence bytes mismatch',x=>x.finalSuffix='\n');
await runCase('final40 frozen source pin mismatch',x=>x.final.source.commit='0'.repeat(40));
await runCase('canonical ID set or order mismatch',x=>canonical(x).pop());

await runCase('final40 evidence ID set or order mismatch',x=>{[x.final.records[0].rawFields.ID,x.final.records[1].rawFields.ID]=[x.final.records[1].rawFields.ID,x.final.records[0].rawFields.ID]});
await runCase('final40 evidence ID set or order mismatch',x=>x.final.records.push({recordLocator:'/102',rawFields:{ID:424,Rank:3,Useable:true,BF_AttackDistance:1}}));
await runCase('final40 evidence schema mismatch',x=>x.final.schemaVersion=2);
await runCase('final40 evidence record schema mismatch',x=>delete x.final.records[0].recordLocator);
await runCase('final40 evidence rawFields schema mismatch',x=>delete x.final.records[0].rawFields.BF_AttackDistance);
await runCase('final40 frozen BF_AttackDistance mismatch for ID=425',x=>x.final.records[0].rawFields.BF_AttackDistance='1');
await runCase('final40 canonical BF_AttackDistance mismatch for ID=425',x=>canonical(x)[70].bfAttackDistance='1');
await runCase('final40 canonical evidence locator mismatch for ID=425',x=>canonical(x)[70].provenance=canonical(x)[69].provenance);
await runCase('duplicate canonical Soldier ID=424',x=>canonical(x)[70].soldierId=424);
await runCase('canonical ID set or order mismatch',x=>canonical(x).splice(70,40,...canonical(x).slice(70).reverse()));
await runCase('unique NORMAL identity required for ID=425',x=>x.identity.records.find(r=>r.id===425).variant='SP');
await runCase('unique NORMAL identity required for ID=425',x=>x.identity.records.push(x.identity.records.find(r=>r.id===425)));
await runCase('unique internal movement membership required for ID=425',x=>members(x).splice(members(x).findIndex(r=>r.soldierId===425),1));
await runCase('unique internal movement membership required for ID=425',x=>members(x).push(members(x).find(r=>r.soldierId===425)));
await runCase('public overlap for ID=115',x=>canonical(x)[70].soldierId=115);
await runCase('unique NORMAL identity required for ID=5115',x=>canonical(x)[70].soldierId=5115);
console.log(`Internal NORMAL BF_AttackDistance isolated CLI checks: PASS (${count} cases)`);
