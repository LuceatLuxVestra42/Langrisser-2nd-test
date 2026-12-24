import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { projectRestrictionDisplay, validateGeneralSsrEquipmentRestrictions } from './validate-general-ssr-equipment-restrictions.mjs';
import { loadAndValidateGeneralSsrPublication } from './validate-general-ssr-equipment-publication.mjs';

const owner = 'canonical/general-ssr-equipment-restrictions.v1.json';
const proof = 'evidence/source/equipment/general-ssr-equipment-restrictions-pilot.v1.json';
const nextProof = 'evidence/source/equipment/general-ssr-equipment-restrictions-first65.v1.json';
const lastProof = 'evidence/source/equipment/general-ssr-equipment-restrictions-second65.v1.json';
const finalProof = 'evidence/source/equipment/general-ssr-equipment-restrictions-final62.v1.json';
const armyOnlyProof = 'evidence/source/equipment/general-ssr-equipment-restrictions-army-only-599.v1.json';
const identity = 'canonical/general-ssr-equipment.v1.json';
const decision = 'docs/decisions/general-ssr-equipment-publication.v1.json';
const cli = resolve('tools/validate-general-ssr-equipment-restrictions.mjs');
const prefix = 'General SSR Equipment restrictions validation failed: ';
const inputs = [owner, proof, nextProof, lastProof, finalProof, armyOnlyProof, identity, decision, 'canonical/general-ssr-equipment-localizations-ko.v1.json',
  'evidence/source/equipment/general-ssr-equipment-population-contract.v1.json',
  'evidence/source/equipment/general-ssr-equipment-population.v1.json', 'evidence/localization/general-ssr-equipment-ko.v1.json'];
const originals = new Map(inputs.map(path => [path, readFileSync(path)]));
const read = path => JSON.parse(originals.get(path));
const { approvedPublicIds } = await loadAndValidateGeneralSsrPublication();
const wrongPopulation = read(identity);
wrongPopulation.records.find(r => r.id === 6).population = 'EXCLUSIVE';
assert.throws(() => validateGeneralSsrEquipmentRestrictions(read(owner), read(proof), read(nextProof), read(lastProof), read(finalProof), read(armyOnlyProof), wrongPopulation, approvedPublicIds),
  { message: prefix + 'owner identity mismatch for ID=6' });

let count = 0;
function run(reason, changes = {}, errorPrefix = prefix) {
  const cwd = mkdtempSync(join(tmpdir(), 'ssr-restrictions-'));
  try {
    for (const [path, bytes] of originals) {
      const value = Object.hasOwn(changes, path) ? changes[path] : bytes;
      if (value === null) continue;
      const target = join(cwd, path);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, value);
    }
    const result = spawnSync(process.execPath, [cli], { cwd, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, reason ? 1 : 0, reason || result.stderr);
    assert.equal(result.stdout, reason ? '' : 'General SSR Equipment restrictions: PASS (198 records)\n');
    assert.equal(result.stderr, reason ? errorPrefix + reason + '\n' : '');
    count++;
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

function changed(path, mutate) {
  const doc = read(path);
  mutate(doc, doc.records);
  const text = JSON.stringify(doc, null, 2) + '\n';
  assert.notEqual(text, originals.get(path).toString());
  return text;
}
const changeOwner = (reason, fn) => run(reason, { [owner]: changed(owner, (_, rows) => fn(rows)) });
const changeProof = (reason, fn) => run(reason, { [proof]: changed(proof, (_, rows) => fn(rows)) });
const raw = (index, reason, fn) => changeProof(reason, rows => fn(rows[index].rawFields));

run();
for (const [path, label] of [[owner, 'owner'], [proof, 'proof']]) {
  run(label + ' file missing', { [path]: null });
  run(label + ' JSON invalid', { [path]: '{' });
  run(label + ' schema mismatch', { [path]: changed(path, doc => { doc.schemaVersion++; }) });
  run(label + ' bytes mismatch', { [path]: originals.get(path) + '\n' });
  const change = path === owner ? changeOwner : changeProof;
  change(`duplicate ${label} Equipment ID=6`, rows => { rows[1] = rows[0]; });
  change((path === owner ? 'owner' : 'proof Equipment') + ' ID set or order mismatch', rows => rows.splice(4,1));
  change((path === owner ? 'owner' : 'proof Equipment') + ' ID set or order mismatch', rows => { [rows[0], rows[1]] = [rows[1], rows[0]]; });
}
run('General SSR Equipment identity validation failed: canonical identity record malformed',
  { [identity]: JSON.stringify(wrongPopulation), [owner]: null }, '');
run('General SSR publication: excluded ID set mismatch',
  { [decision]: changed(decision, doc => doc.excludedIds.pop()), [proof]: null }, '');
changeOwner('owner identity mismatch for ID=304', rows => { rows[0].equipmentId = 304; });
changeOwner('owner public eligibility mismatch for ID=265', rows => { rows[0].equipmentId = 265; });
changeOwner('owner schema mismatch', rows => { rows[0].extra = true; });
raw(0, 'proof schema mismatch', r => { delete r.ID; });
raw(0, 'proof schema mismatch', r => { r.Label = 1; });
run('owner JSON invalid', { [owner]: '{', [proof]: null });
run('proof source pin mismatch', { [proof]: changed(proof, doc => { doc.sources.job.commit = '0'.repeat(40); }) });
run('proof bytes mismatch', { [proof]: originals.get(proof) + '\n', [owner]: originals.get(owner) + '\n' });
changeOwner('owner ID set or order mismatch', rows => { [rows[4],rows[135]] = [rows[135],rows[4]]; });
changeProof('equipment physical locator mismatch for ID=115', rows => { rows[4].recordLocator = '/133'; });
raw(4, 'equipment Rank mismatch for ID=115', r => { r.Rank = 3; });
for (const key of ['ArmyIds', 'JobIds']) {
  raw(4, 'equipment restriction field shape mismatch for ID=115', r => { r[key] = []; });
  raw(0, 'equipment restriction field shape mismatch for ID=6', r => { delete r[key]; });
}
raw(1, 'equipment restriction field shape mismatch for ID=52', r => { r.JobIds[0] = '1008'; });
raw(0, 'equipment restriction literal mismatch for ID=6', r => r.JobIds.reverse());
raw(3, 'equipment restriction literal mismatch for ID=100', r => r.JobIds.push(1204));
run('equipment restriction literal mismatch for ID=52', {
  [proof]: changed(proof, (_, rows) => rows[1].rawFields.ArmyIds.reverse()),
  [owner]: changed(owner, (_, rows) => rows[1].generalArmyIds.reverse())
});

for (const [key, label, id] of [['jobs', 'Job', 388], ['armies', 'Army', 1]]) {
  const dependency = (reason, fn) => run(reason, { [proof]: changed(proof, doc => fn(doc[key])) });
  const orderError = label + ' dependency ID set or order mismatch';
  dependency(`duplicate ${label} dependency ID=${id}`, rows => rows.push(rows[0]));
  dependency(orderError, rows => rows.pop());
  dependency(orderError, rows => rows.reverse());
  dependency(orderError, rows => rows.push({ recordLocator: '/9999', rawFields: { ...rows[0].rawFields, ID: 99999 } }));
}
run('Job physical locator mismatch for ID=1008', {
  [proof]: changed(proof, doc => {
    const row = id => doc.jobs.find(r => r.rawFields.ID === id);
    assert.equal(row(1008).rawFields.Army_ID, row(1009).rawFields.Army_ID);
    [row(1008).recordLocator, row(1009).recordLocator] = [row(1009).recordLocator, row(1008).recordLocator];
  })
});
run('Army physical locator mismatch for ID=2', {
  [proof]: changed(proof, doc => { doc.armies[1].recordLocator = doc.armies[5].recordLocator; })
});
run('Job Army_ID mismatch for ID=1204', {
  [proof]: changed(proof, doc => { doc.jobs.find(r => r.rawFields.ID === 1204).rawFields.Army_ID = 3; }),
  [owner]: changed(owner, (_, rows) => {
    Object.assign(rows[3], { mode: 'army-plus-job-exceptions', specialJobIds: [1204], redundantJobIdsCount: 2 });
  })
});
changeOwner('owner proof pointer mismatch for ID=6', rows => { rows[0].provenance = rows[1].provenance; });
changeOwner('owner display projection mismatch for ID=100', rows => { rows[3].redundantJobIdsCount = 0; });
changeOwner('owner display projection mismatch for ID=100', rows => { rows[3].specialJobIds = [1204, 1207, 1220]; });
changeOwner('owner display projection mismatch for ID=115', rows => { rows[4].mode = 'army-only'; });
changeOwner('owner display projection mismatch for ID=73', rows => rows[2].specialJobIds.reverse());
changeOwner('owner display projection mismatch for ID=52', rows => rows[1].generalArmyIds.push(6));


run('first65 proof file missing', { [nextProof]: null });
run('first65 proof JSON invalid', { [nextProof]: '{' });
run('first65 proof schema mismatch', { [nextProof]: changed(nextProof, d => { d.schemaVersion++; }) });
run('first65 proof source pin mismatch', { [nextProof]: changed(nextProof, d => { d.sources.job.commit = '0'.repeat(40); }) });
run('first65 proof dependency proof pin mismatch', { [nextProof]: changed(nextProof, d => { d.dependencyProof.sha256 = '0'.repeat(64); }) });
run('first65 proof bytes mismatch', { [nextProof]: originals.get(nextProof) + '\n' });
run('duplicate first65 proof Equipment ID=7', { [nextProof]: changed(nextProof, (_,r) => { r[1]=r[0]; }) });
run('first65 proof Equipment ID set or order mismatch', { [nextProof]: changed(nextProof, (_,r) => { [r[0],r[1]]=[r[1],r[0]]; }) });
run('first65 proof Equipment ID set or order mismatch', { [nextProof]: changed(nextProof, (_,r) => r.pop()) });
run('first65 equipment physical locator mismatch for ID=7', { [nextProof]: changed(nextProof, (_,r) => { r[0].recordLocator='/7'; }) });
run('first65 equipment physical locator mismatch for ID=8', { [nextProof]: changed(nextProof, (_,r) => { r[1].recordLocator='/6'; }) });
run('first65 equipment Rank mismatch for ID=7', { [nextProof]: changed(nextProof, (_,r) => { r[0].rawFields.Rank=3; }) });
run('first65 equipment restriction field shape mismatch for ID=7', { [nextProof]: changed(nextProof, (_,r) => { delete r[0].rawFields.JobIds; }) });
run('first65 equipment restriction literal mismatch for ID=7', { [nextProof]: changed(nextProof, (_,r) => r[0].rawFields.JobIds.reverse()), [owner]: changed(owner,(_,r)=>r[5].specialJobIds.reverse()) });
run('equipment restriction literal mismatch for ID=6', { [proof]: changed(proof, (_,r) => r[0].rawFields.JobIds.push(1107)) });
run('first65 Job physical locator mismatch for ID=286', { [nextProof]: changed(nextProof, d => { d.jobs.find(r=>r.rawFields.ID===286).recordLocator='/131'; }) });
run('first65 Job Army_ID mismatch for ID=286', { [nextProof]: changed(nextProof, d => { d.jobs.find(r=>r.rawFields.ID===286).rawFields.Army_ID=3; }) });
run('duplicate first65 Job dependency ID=244', { [nextProof]: changed(nextProof,d=>d.jobs.push(d.jobs[0])) });
run('first65 Job dependency ID set or order mismatch', { [nextProof]: changed(nextProof,d=>d.jobs.reverse()) });
run('first65 Army dependency ID set or order mismatch', { [nextProof]: changed(nextProof,d=>d.armies.push(read(proof).armies[0])) });
changeOwner('duplicate owner Equipment ID=7', r => { r[0]=r[5]; });
changeOwner('owner ID set or order mismatch', r => { [r[4],r[5]]=[r[5],r[4]]; });
changeOwner('owner proof pointer mismatch for ID=7', r => { r[5].provenance=proof+'#/records/0'; });
changeOwner('owner proof pointer mismatch for ID=6', r => { r[0].provenance=nextProof+'#/records/0'; });
changeOwner('pilot owner restoration mismatch', r => { const x=r[0]; r[0]={mode:x.mode,equipmentId:x.equipmentId,generalArmyIds:x.generalArmyIds,specialJobIds:x.specialJobIds,redundantJobIdsCount:x.redundantJobIdsCount,provenance:x.provenance}; });

run('second65 proof file missing', { [lastProof]: null });
run('second65 proof JSON invalid', { [lastProof]: '{' });
run('second65 proof schema mismatch', { [lastProof]: changed(lastProof, d => { d.schemaVersion++; }) });
run('second65 proof source pin mismatch', { [lastProof]: changed(lastProof, d => { d.sources.job.commit = '0'.repeat(40); }) });
run('second65 proof dependency proofs pin mismatch', { [lastProof]: changed(lastProof, d => d.dependencyProofs.reverse()) });
run('second65 proof dependency proofs pin mismatch', { [lastProof]: changed(lastProof, d => { d.dependencyProofs[1].path='wrong'; }) });
run('second65 proof dependency proofs pin mismatch', { [lastProof]: changed(lastProof, d => { d.dependencyProofs[0].sha256='0'.repeat(64); }) });
run('second65 proof bytes mismatch', { [lastProof]: originals.get(lastProof) + '\n' });
run('duplicate second65 proof Equipment ID=188', { [lastProof]: changed(lastProof, (_,r) => { r[1]=r[0]; }) });
run('second65 proof Equipment ID set or order mismatch', { [lastProof]: changed(lastProof, (_,r) => { [r[0],r[1]]=[r[1],r[0]]; }) });
run('second65 proof Equipment ID set or order mismatch', { [lastProof]: changed(lastProof, (_,r) => r.pop()) });
run('second65 equipment physical locator mismatch for ID=188', { [lastProof]: changed(lastProof, (_,r) => { r[0].recordLocator='/187'; }) });
run('second65 equipment physical locator mismatch for ID=189', { [lastProof]: changed(lastProof, (_,r) => { r[1].recordLocator='/186'; }) });
run('second65 equipment Rank mismatch for ID=188', { [lastProof]: changed(lastProof, (_,r) => { r[0].rawFields.Rank=3; }) });
run('second65 equipment restriction field shape mismatch for ID=263', { [lastProof]: changed(lastProof, (_,r) => { delete r.find(x=>x.rawFields.ID===263).rawFields.JobIds; }) });
run('second65 equipment restriction literal mismatch for ID=188', { [lastProof]: changed(lastProof, (_,r) => r[0].rawFields.JobIds.reverse()), [owner]: changed(owner,(_,r)=>r[70].specialJobIds.reverse()) });
run('second65 Job dependency ID set or order mismatch', { [lastProof]: changed(lastProof,d=>d.jobs.push(read(proof).jobs[0])) });
run('second65 Army dependency ID set or order mismatch', { [lastProof]: changed(lastProof,d=>d.armies.push(read(proof).armies[0])) });
changeOwner('owner ID set or order mismatch', r => { [r[4], r[197]] = [r[197], r[4]]; });
changeOwner('duplicate owner Equipment ID=188', r => { r[5]=r[70]; });
changeOwner('owner ID set or order mismatch', r => { [r[69],r[70]]=[r[70],r[69]]; });
changeOwner('owner proof pointer mismatch for ID=188', r => { r[70].provenance=nextProof+'#/records/0'; });
changeOwner('owner proof pointer mismatch for ID=7', r => { r[5].provenance=lastProof+'#/records/0'; });
changeOwner('first65 owner restoration mismatch', r => { const x=r[5]; r[5]={mode:x.mode,equipmentId:x.equipmentId,generalArmyIds:x.generalArmyIds,specialJobIds:x.specialJobIds,redundantJobIdsCount:x.redundantJobIdsCount,provenance:x.provenance}; });
assert.deepEqual(read(owner).records.find(r=>r.equipmentId===263).specialJobIds, []);
assert.equal(read(owner).records.find(r=>r.equipmentId===263).redundantJobIdsCount,3);
assert.deepEqual(read(owner).records.find(r=>r.equipmentId===270).specialJobIds,[1204,1207,1220]);
assert.equal(read(owner).records.find(r=>r.equipmentId===270).redundantJobIdsCount,0);

run('final62 proof file missing', { [finalProof]: null });
run('final62 proof JSON invalid', { [finalProof]: '{' });
run('final62 proof schema mismatch', { [finalProof]: changed(finalProof, d => { d.schemaVersion++; }) });
run('final62 proof source pin mismatch', { [finalProof]: changed(finalProof, d => { d.sources.job.commit='0'.repeat(40); }) });
run('final62 proof dependency proofs pin mismatch', { [finalProof]: changed(finalProof, d => d.dependencyProofs.reverse()) });
run('final62 proof dependency proofs pin mismatch', { [finalProof]: changed(finalProof, d => { d.dependencyProofs[1].path='wrong'; }) });
run('final62 proof dependency proofs pin mismatch', { [finalProof]: changed(finalProof, d => { d.dependencyProofs[0].sha256='0'.repeat(64); }) });
run('final62 proof bytes mismatch', { [finalProof]: originals.get(finalProof) + '\n' });
run('duplicate final62 proof Equipment ID=492', { [finalProof]: changed(finalProof, (_,r) => { r[1]=r[0]; }) });
run('final62 proof Equipment ID set or order mismatch', { [finalProof]: changed(finalProof, (_,r) => { [r[0],r[1]]=[r[1],r[0]]; }) });
run('final62 proof Equipment ID set or order mismatch', { [finalProof]: changed(finalProof, (_,r) => r.pop()) });
run('final62 equipment physical locator mismatch for ID=492', { [finalProof]: changed(finalProof, (_,r) => { r[0].recordLocator='/350'; }) });
run('final62 equipment physical locator mismatch for ID=493', { [finalProof]: changed(finalProof, (_,r) => { r[1].recordLocator='/349'; }) });
run('final62 equipment Rank mismatch for ID=492', { [finalProof]: changed(finalProof, (_,r) => { r[0].rawFields.Rank=3; }) });
run('final62 equipment restriction field shape mismatch for ID=566', { [finalProof]: changed(finalProof, (_,r) => { delete r.find(x=>x.rawFields.ID===566).rawFields.JobIds; }) });
run('final62 equipment restriction literal mismatch for ID=492', { [finalProof]: changed(finalProof, (_,r) => r[0].rawFields.JobIds.reverse()), [owner]: changed(owner,(_,r)=>r[135].specialJobIds.reverse()) });
run('final62 Job dependency ID set or order mismatch', { [finalProof]: changed(finalProof,d=>d.jobs.push(read(proof).jobs[0])) });
run('final62 Army dependency ID set or order mismatch', { [finalProof]: changed(finalProof,d=>d.armies.push(read(proof).armies[0])) });
changeOwner('duplicate owner Equipment ID=492', r => { r[5]=r[135]; });
changeOwner('owner ID set or order mismatch', r => { [r[134],r[135]]=[r[135],r[134]]; });
changeOwner('owner ID set or order mismatch', r => r.splice(135,1));
changeOwner('owner proof pointer mismatch for ID=492', r => { r[135].provenance=lastProof+'#/records/0'; });
changeOwner('owner proof pointer mismatch for ID=492', r => { r[135].provenance=finalProof+'#/records/1'; });
changeOwner('owner proof pointer mismatch for ID=188', r => { r[70].provenance=finalProof+'#/records/0'; });
changeOwner('second65 owner restoration mismatch', r => { const x=r[70]; r[70]={mode:x.mode,equipmentId:x.equipmentId,generalArmyIds:x.generalArmyIds,specialJobIds:x.specialJobIds,redundantJobIdsCount:x.redundantJobIdsCount,provenance:x.provenance}; });
assert.deepEqual(read(owner).records.find(r=>r.equipmentId===566).specialJobIds, []);
assert.equal(read(owner).records.find(r=>r.equipmentId===566).redundantJobIdsCount,3);

const armyIds = [1, 2, 3, 4, 5, 6, 11, 27];
assert.deepEqual(read(armyOnlyProof).records, [{ recordLocator: '/456', rawFields: { ID: 599, Rank: 4, ArmyIds: armyIds } }]);
assert.deepEqual(read(owner).records.filter(r => r.equipmentId === 599), [{
  equipmentId: 599, mode: 'army-only', generalArmyIds: armyIds, specialJobIds: [],
  redundantJobIdsCount: 0, provenance: armyOnlyProof + '#/records/0'
}]);

const change599 = (reason, mutate) => run('army-only-599 ' + reason, { [armyOnlyProof]: changed(armyOnlyProof, mutate) });
run('army-only-599 proof file missing', { [armyOnlyProof]: null });
run('army-only-599 proof JSON invalid', { [armyOnlyProof]: '{' });
change599('proof schema mismatch', doc => { doc.schemaVersion++; });
change599('proof source pin mismatch', doc => { doc.sources.equipment.commit = '0'.repeat(40); });
change599('proof dependency proofs pin mismatch', doc => { doc.dependencyProofs[0].sha256 = '0'.repeat(64); });
change599('proof Equipment ID set or order mismatch', (_, rows) => { rows[0].rawFields.ID = 566; });
change599('equipment physical locator mismatch for ID=599', (_, rows) => { rows[0].recordLocator = '/423'; });
change599('equipment Rank mismatch for ID=599', (_, rows) => { rows[0].rawFields.Rank = 3; });
change599('equipment restriction field shape mismatch for ID=599', (_, rows) => { rows[0].rawFields.JobIds = []; });
change599('equipment restriction field shape mismatch for ID=599', (_, rows) => { delete rows[0].rawFields.ArmyIds; });
run('army-only-599 equipment restriction literal mismatch for ID=599', {
  [armyOnlyProof]: changed(armyOnlyProof, (_, rows) => rows[0].rawFields.ArmyIds.reverse()),
  [owner]: changed(owner, (_, rows) => rows[197].generalArmyIds.reverse())
});
change599('Job dependency ID set or order mismatch', doc => doc.jobs.push(read(proof).jobs[0]));
change599('Army dependency ID set or order mismatch', doc => doc.armies.push(read(proof).armies[0]));
run('Army physical locator mismatch for ID=27', {
  [proof]: changed(proof, doc => { doc.armies.find(r => r.rawFields.ID === 27).recordLocator = '/10'; })
});
changeOwner('owner ID set or order mismatch', rows => { [rows[196], rows[197]] = [rows[197], rows[196]]; });
changeOwner('duplicate owner Equipment ID=599', rows => { rows[196] = rows[197]; });
changeOwner('owner ID set or order mismatch', rows => rows.splice(197, 1));
changeOwner('owner proof pointer mismatch for ID=599', rows => { rows[197].provenance = finalProof + '#/records/0'; });
changeOwner('owner proof pointer mismatch for ID=599', rows => { rows[197].provenance = armyOnlyProof + '#/records/197'; });
changeOwner('owner display projection mismatch for ID=599', rows => { rows[197].redundantJobIdsCount = 3; });
run('army-only-599 proof bytes mismatch', { [armyOnlyProof]: originals.get(armyOnlyProof) + '\n' });
changeOwner('final62 owner restoration mismatch', rows => {
  const { equipmentId, ...rest } = rows[135];
  rows[135] = { ...rest, equipmentId };
});

// Synthetic logic-only example: repeated IDs and mixed redundant/special jobs.
assert.deepEqual(projectRestrictionDisplay(
  { ArmyIds: [6, 2, 6], JobIds: [13, 11, 13, 12, 11] },
  new Map([[11, 2], [12, 9], [13, 9]])
), {
  mode: 'army-plus-job-exceptions', generalArmyIds: [6, 2],
  specialJobIds: [13, 12], redundantJobIdsCount: 1
});
console.log(`General SSR Equipment restrictions: PASS (${count} isolated CLI cases, 1 injected identity case, 1 synthetic projection case)`);
