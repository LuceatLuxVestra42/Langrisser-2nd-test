import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { validateGeneralSsrEquipmentClassification } from './validate-general-ssr-equipment-classification.mjs';
import { loadAndValidateGeneralSsrPublication } from './validate-general-ssr-equipment-publication.mjs';

const owner = 'canonical/general-ssr-equipment-classification.v1.json';
const proof = 'evidence/source/equipment/general-ssr-equipment-classification-pilot.v1.json';
const nextProof = 'evidence/source/equipment/general-ssr-equipment-classification-weapons59.v1.json';
const armorProof = 'evidence/source/equipment/general-ssr-equipment-classification-armor42.v1.json';
const headgearProof = 'evidence/source/equipment/general-ssr-equipment-classification-headgear42.v1.json';
const identity = 'canonical/general-ssr-equipment.v1.json';
const decision = 'docs/decisions/general-ssr-equipment-publication.v1.json';
const cli = resolve('tools/validate-general-ssr-equipment-classification.mjs');
const prefix = 'General SSR Equipment classification validation failed: ';
const inputs = [owner, proof, nextProof, armorProof, headgearProof, identity, decision, 'canonical/general-ssr-equipment-localizations-ko.v1.json',
  'evidence/source/equipment/general-ssr-equipment-population-contract.v1.json',
  'evidence/source/equipment/general-ssr-equipment-population.v1.json', 'evidence/localization/general-ssr-equipment-ko.v1.json'];
const originals = new Map(inputs.map(path => [path, readFileSync(path)]));
const read = path => JSON.parse(originals.get(path));
const { approvedPublicIds } = await loadAndValidateGeneralSsrPublication();
let count = 0;
function run(reason, changes = {}, errorPrefix = prefix) {
  const cwd = mkdtempSync(join(tmpdir(), 'ssr-classification-'));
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
    assert.equal(result.stdout, reason ? '' : 'General SSR Equipment classification: PASS (148 records)\n');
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
const changeProof = (reason, fn) => run(reason, { [proof]: changed(proof, fn) });
const raw = (index, reason, fn) => changeProof(reason, (_, rows) => fn(rows[index].rawFields));
const swap = rows => { [rows[0], rows[1]] = [rows[1], rows[0]]; };

run();
const missingIdentity = read(identity);
missingIdentity.records = missingIdentity.records.filter(r => r.id !== 6);
assert.throws(() => validateGeneralSsrEquipmentClassification(read(owner), read(proof), missingIdentity, approvedPublicIds),
  { message: prefix + 'owner identity mismatch for ID=6' });
run('General SSR Equipment identity validation failed: canonical identity record malformed', {
  [identity]: changed(identity, (_, rows) => { rows.find(r => r.id === 6).population = 'EXCLUSIVE'; }),
  [owner]: null
}, '');
run('General SSR publication: excluded ID set mismatch', {
  [decision]: changed(decision, doc => doc.excludedIds.pop()), [proof]: null
}, '');

for (const [path, name] of [[owner, 'owner'], [proof, 'proof']]) {
  run(name + ' file missing', { [path]: null });
  run(name + ' JSON invalid', { [path]: '{' });
  run(name + ' schema mismatch', { [path]: changed(path, doc => { doc.schemaVersion++; }) });
  run(name + ' bytes mismatch', { [path]: originals.get(path) + '\n' });
}
run('owner JSON invalid', { [owner]: '{', [proof]: null });
changeOwner('owner schema mismatch', rows => { delete rows[0].group; });
raw(0, 'proof schema mismatch', row => { delete row.Label; });
raw(0, 'proof schema mismatch', row => { row.extra = true; });
changeProof('proof schema mismatch', doc => { doc.labels[0].rawFields.extra = true; });
changeProof('proof source pin mismatch', doc => { doc.sources.label.commit = '0'.repeat(40); });

for (const [path, key, name, duplicate] of [
  [owner, 'records', 'owner', 'owner Equipment ID=6'],
  [proof, 'records', 'proof Equipment', 'proof Equipment ID=6'],
  [proof, 'labels', 'Label', 'Label ID=3']
]) {
  run('duplicate ' + duplicate, { [path]: changed(path, doc => { doc[key][1] = doc[key][0]; }) });
  run(name + ' ID set or order mismatch', { [path]: changed(path, doc => doc[key].pop()) });
  run(name + ' ID set or order mismatch', { [path]: changed(path, doc => swap(doc[key])) });
}
changeOwner('owner identity mismatch for ID=304', rows => { rows[0].equipmentId = 304; });
changeOwner('owner public eligibility mismatch for ID=265', rows => { rows[0].equipmentId = 265; });
for (const id of [99]) changeOwner('owner ID set or order mismatch', rows => { rows[1].equipmentId = id; });

// Equipment 13 and 14 have matching Rank, Label and absent EquipmentType.
changeProof('equipment physical locator mismatch for ID=13', (_, rows) => { rows[1].recordLocator = '/13'; });
changeProof('proof Equipment ID set or order mismatch', (_, rows) => {
  rows[1].recordLocator = '/13';
  rows[1].rawFields.ID = 14;
});
raw(1, 'equipment Rank mismatch for ID=13', row => { row.Rank = 3; });
for (const value of [0, null]) raw(0, 'equipment EquipmentType shape mismatch for ID=6', row => { row.EquipmentType = value; });
raw(2, 'equipment EquipmentType shape mismatch for ID=59', row => { delete row.EquipmentType; });
raw(2, 'equipment EquipmentType shape mismatch for ID=59', row => { row.EquipmentType = '1'; });
raw(4, 'equipment EquipmentType literal mismatch for ID=80', row => { row.EquipmentType = 1; });
for (const value of ['3', 14]) raw(1, 'equipment Label literal mismatch for ID=13', row => { row.Label = value; });
run('equipment EquipmentType literal mismatch for ID=80', {
  [proof]: changed(proof, (_, rows) => { rows[4].rawFields.EquipmentType = 1; rows[4].rawFields.Label = 8; }),
  [owner]: changed(owner, (_, rows) => { rows[4].group = 'armor'; rows[4].groupOrder = 1; })
});

changeProof('Label physical locator mismatch for ID=3', doc => { doc.labels[0].recordLocator = '/4'; });
changeProof('Label physical locator mismatch for ID=4', doc => { doc.labels[1].recordLocator = '/3'; });
changeProof('Label ID set or order mismatch', doc => { doc.labels[0].rawFields.ID = 2; });
changeProof('duplicate Label ID=4', doc => { doc.labels[0].rawFields.ID = 4; });
changeProof('duplicate Label ID=3', doc => { doc.labels[1].rawFields.ID = 3; });
changeOwner('owner proof pointer mismatch for ID=6', rows => { rows[0].provenance = proof + '#/records/1'; });
changeOwner('owner proof pointer mismatch for ID=6', rows => { rows[0].provenance = owner + '#/records/0'; });
changeOwner('owner classification mismatch for ID=6', rows => { rows[0].groupOrder = 1; });
changeOwner('owner classification mismatch for ID=6', rows => { rows[0].subtypeOrder = 0; });
changeOwner('owner classification mismatch for ID=6', rows => { rows[0].subtype = 'sword'; });

for (const [change, reason] of [
  [null, 'weapons proof file missing'], ['{', 'weapons proof JSON invalid'],
  [changed(nextProof, d => { d.schemaVersion++; }), 'weapons proof schema mismatch'],
  [changed(nextProof, d => { d.sources.label.commit = '0'.repeat(40); }), 'weapons proof source pin mismatch'],
  [originals.get(nextProof) + '\n', 'weapons proof bytes mismatch'],
  [changed(nextProof, (_,r) => { r[0].recordLocator='/7'; }), 'weapons equipment physical locator mismatch for ID=7'],
  [changed(nextProof, (_,r) => { r[0].rawFields.EquipmentType=0; }), 'weapons equipment EquipmentType shape mismatch for ID=7'],
  [changed(nextProof, (_,r) => { r[0].rawFields.EquipmentType=null; }), 'weapons equipment EquipmentType shape mismatch for ID=7'],
  [changed(nextProof, (_,r) => { r[0].rawFields.Label=5; }), 'weapons equipment Label literal mismatch for ID=7'],
  [changed(nextProof, (_,r) => { r[0].rawFields.Rank=3; }), 'weapons equipment Rank mismatch for ID=7'],
  [changed(nextProof, d => { d.labels[3].recordLocator='/3'; }), 'weapons Label physical locator mismatch for ID=4'],
  [changed(nextProof, (_,r) => { r[1]=r[0]; }), 'duplicate weapons proof Equipment ID=7'],
  [changed(nextProof, (_,r) => swap(r)), 'weapons proof Equipment ID set or order mismatch'],
  [changed(nextProof, (_,r) => r.pop()), 'weapons proof Equipment ID set or order mismatch'],
  [changed(nextProof, d => { d.labels[1]=d.labels[0]; }), 'duplicate weapons Label ID=1'],
  [changed(nextProof, d => swap(d.labels)), 'weapons Label ID set or order mismatch'],
  [changed(nextProof, d => d.labels.pop()), 'weapons Label ID set or order mismatch']
]) run(reason, {[nextProof]:change});
run('equipment physical locator mismatch for ID=13', {[nextProof]:null,[proof]:changed(proof,(_,r)=>{r[1].recordLocator='/13';})});
run('owner proof pointer mismatch for ID=6', {[nextProof]:null,[owner]:changed(owner,(_,r)=>{r[0].provenance='wrong';})});
run('owner classification mismatch for ID=6', {[nextProof]:null,[owner]:changed(owner,(_,r)=>{r[0].groupOrder=1;})});
changeOwner('owner proof pointer mismatch for ID=7', r=>{r[5].provenance=proof+'#/records/0';});
changeOwner('owner classification mismatch for ID=7', r=>{r[5].subtypeOrder=0;});
changeOwner('owner bytes mismatch', r=>{const {equipmentId,...rest}=r[0];r[0]={...rest,equipmentId};});
run('weapons equipment Label literal mismatch for ID=7', {[nextProof]:changed(nextProof,(_,r)=>{r[0].rawFields.Label=5;}),[owner]:changed(owner,(_,r)=>{r[5].subtype='hammer';r[5].subtypeOrder=4;})});

for (const [change, reason] of [
  [null, 'armor proof file missing'], ['{', 'armor proof JSON invalid'],
  [changed(armorProof, d => { d.schemaVersion++; }), 'armor proof schema mismatch'],
  [changed(armorProof, d => { d.sources.label.commit='0'.repeat(40); }), 'armor proof source pin mismatch'],
  [originals.get(armorProof)+'\n', 'armor proof bytes mismatch'],
  [changed(armorProof, (_,r) => { r[0].recordLocator='/161'; }), 'armor equipment physical locator mismatch for ID=60'],
  [changed(armorProof, (_,r) => { r[0].rawFields.Rank=3; }), 'armor equipment Rank mismatch for ID=60'],
  [changed(armorProof, (_,r) => { delete r[0].rawFields.EquipmentType; }), 'armor equipment EquipmentType shape mismatch for ID=60'],
  [changed(armorProof, (_,r) => { r[0].rawFields.EquipmentType=null; }), 'armor equipment EquipmentType shape mismatch for ID=60'],
  [changed(armorProof, (_,r) => { r[0].rawFields.EquipmentType='1'; }), 'armor equipment EquipmentType shape mismatch for ID=60'],
  [changed(armorProof, (_,r) => { r[0].rawFields.EquipmentType=2; }), 'armor equipment EquipmentType literal mismatch for ID=60'],
  [changed(armorProof, (_,r) => { r[0].rawFields.Label=9; }), 'armor equipment Label literal mismatch for ID=60'],
  [changed(armorProof, d => { d.labels[0].recordLocator='/9'; }), 'armor Label physical locator mismatch for ID=8'],
  [changed(armorProof, (_,r) => { r[1]=r[0]; }), 'duplicate armor proof Equipment ID=60'],
  [changed(armorProof, (_,r) => swap(r)), 'armor proof Equipment ID set or order mismatch'],
  [changed(armorProof, (_,r) => r.pop()), 'armor proof Equipment ID set or order mismatch'],
  [changed(armorProof, d => { d.labels[1]=d.labels[0]; }), 'duplicate armor Label ID=8'],
  [changed(armorProof, d => swap(d.labels)), 'armor Label ID set or order mismatch'],
  [changed(armorProof, d => d.labels.pop()), 'armor Label ID set or order mismatch']
]) run(reason, {[armorProof]:change});
run('armor equipment Label literal mismatch for ID=60', {[armorProof]:changed(armorProof,(_,r)=>{r[0].rawFields.Label=9;}),[owner]:changed(owner,(_,r)=>{r[64].subtype='light';r[64].subtypeOrder=1;})});
run('equipment physical locator mismatch for ID=13',{[armorProof]:null,[proof]:changed(proof,(_,r)=>{r[1].recordLocator='/13';})});
run('weapons equipment physical locator mismatch for ID=7',{[armorProof]:null,[nextProof]:changed(nextProof,(_,r)=>{r[0].recordLocator='/7';})});
run('owner proof pointer mismatch for ID=6',{[armorProof]:null,[owner]:changed(owner,(_,r)=>{r[0].provenance='wrong';})});
run('owner classification mismatch for ID=6',{[armorProof]:null,[owner]:changed(owner,(_,r)=>{r[0].groupOrder=1;})});
run('owner bytes mismatch',{[armorProof]:null,[owner]:changed(owner,(_,r)=>{const {equipmentId,...rest}=r[5];r[5]={...rest,equipmentId};})});
run('owner bytes mismatch',{[nextProof]:null,[owner]:changed(owner,(_,r)=>{const {equipmentId,...rest}=r[0];r[0]={...rest,equipmentId};})});
run('weapons proof bytes mismatch',{[armorProof]:null,[nextProof]:originals.get(nextProof)+'\n'});
changeOwner('owner proof pointer mismatch for ID=60', r=>{r[64].provenance=nextProof+'#/records/0';});
changeOwner('owner classification mismatch for ID=60', r=>{r[64].subtype='light';});
changeOwner('duplicate owner Equipment ID=60', r=>{r[1].equipmentId=60;});

for (const [change, reason] of [
  [null, 'headgear proof file missing'], ['{', 'headgear proof JSON invalid'],
  [changed(headgearProof, d => { d.schemaVersion++; }), 'headgear proof schema mismatch'],
  [changed(headgearProof, d => { d.sources.label.commit='0'.repeat(40); }), 'headgear proof source pin mismatch'],
  [originals.get(headgearProof)+'\n', 'headgear proof bytes mismatch'],
  [changed(headgearProof, (_,r) => { r[1].recordLocator='/87'; }), 'headgear equipment physical locator mismatch for ID=87'],
  [changed(headgearProof, (_,r) => { r[1].recordLocator='/247'; }), 'headgear equipment physical locator mismatch for ID=87'],
  [changed(headgearProof, (_,r) => { r[1].rawFields.ID=290; }), 'headgear proof Equipment ID set or order mismatch'],
  [changed(headgearProof, (_,r) => { r[1].rawFields.Rank=3; }), 'headgear equipment Rank mismatch for ID=87'],
  [changed(headgearProof, (_,r) => { delete r[1].rawFields.EquipmentType; }), 'headgear equipment EquipmentType shape mismatch for ID=87'],
  [changed(headgearProof, (_,r) => { r[1].rawFields.EquipmentType=null; }), 'headgear equipment EquipmentType shape mismatch for ID=87'],
  [changed(headgearProof, (_,r) => { r[1].rawFields.EquipmentType='2'; }), 'headgear equipment EquipmentType shape mismatch for ID=87'],
  [changed(headgearProof, (_,r) => { r[1].rawFields.EquipmentType=1; }), 'headgear equipment EquipmentType literal mismatch for ID=87'],
  [changed(headgearProof, (_,r) => { r[1].rawFields.Label=13; }), 'headgear equipment Label literal mismatch for ID=87'],
  [changed(headgearProof, d => { d.labels[1].recordLocator='/13'; }), 'headgear Label physical locator mismatch for ID=12'],
  [changed(headgearProof, (_,r) => { r[1]=r[0]; }), 'duplicate headgear proof Equipment ID=81'],
  [changed(headgearProof, (_,r) => swap(r)), 'headgear proof Equipment ID set or order mismatch'],
  [changed(headgearProof, (_,r) => r.pop()), 'headgear proof Equipment ID set or order mismatch'],
  [changed(headgearProof, d => { d.labels[1]=d.labels[0]; }), 'duplicate headgear Label ID=11'],
  [changed(headgearProof, d => swap(d.labels)), 'headgear Label ID set or order mismatch'],
  [changed(headgearProof, d => d.labels.pop()), 'headgear Label ID set or order mismatch']
]) run(reason, {[headgearProof]:change});
run('headgear equipment Label literal mismatch for ID=87',{[headgearProof]:changed(headgearProof,(_,r)=>{r[1].rawFields.Label=13;}),[owner]:changed(owner,(_,r)=>{r[107].subtype='cloth';r[107].subtypeOrder=2;})});
run('equipment physical locator mismatch for ID=13',{[headgearProof]:null,[proof]:changed(proof,(_,r)=>{r[1].recordLocator='/13';})});
run('weapons equipment physical locator mismatch for ID=7',{[headgearProof]:null,[nextProof]:changed(nextProof,(_,r)=>{r[0].recordLocator='/7';})});
run('armor equipment physical locator mismatch for ID=60',{[headgearProof]:null,[armorProof]:changed(armorProof,(_,r)=>{r[0].recordLocator='/161';})});
run('proof bytes mismatch',{[nextProof]:null,[proof]:originals.get(proof)+'\n'});
run('armor proof bytes mismatch',{[headgearProof]:null,[armorProof]:originals.get(armorProof)+'\n'});
run('headgear proof bytes mismatch',{[headgearProof]:originals.get(headgearProof)+'\n',[owner]:originals.get(owner)+'\n'});
for (const i of [0,5,64]) run('owner bytes mismatch',{[headgearProof]:null,[owner]:changed(owner,(_,r)=>{const {equipmentId,...rest}=r[i];r[i]={...rest,equipmentId};})});
changeOwner('owner public eligibility mismatch for ID=290',r=>{r[107].equipmentId=290;});
changeOwner('duplicate owner Equipment ID=81',r=>{r[1].equipmentId=81;});
changeOwner('owner proof pointer mismatch for ID=87',r=>{r[107].provenance=armorProof+'#/records/0';});
changeOwner('owner classification mismatch for ID=87',r=>{r[107].group='armor';r[107].groupOrder=1;});
console.log('General SSR Equipment classification: PASS (' + count + ' isolated CLI cases, 1 injected identity case)');
