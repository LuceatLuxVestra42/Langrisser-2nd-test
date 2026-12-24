import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { validateGeneralSsrEquipmentLv50Stats } from './validate-general-ssr-equipment-lv50-stats.mjs';
import { loadAndValidateGeneralSsrPublication } from './validate-general-ssr-equipment-publication.mjs';

const owner = 'canonical/general-ssr-equipment-lv50-stats.v1.json';
const proof = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-pilot.v1.json';
const identity = 'canonical/general-ssr-equipment.v1.json';
const decision = 'docs/decisions/general-ssr-equipment-publication.v1.json';
const cli = resolve('tools/validate-general-ssr-equipment-lv50-stats.mjs');
const prefix = 'General SSR Equipment Lv50 validation failed: ';
const inputs = [owner, proof, identity, decision, 'canonical/general-ssr-equipment-localizations-ko.v1.json',
  'evidence/source/equipment/general-ssr-equipment-population-contract.v1.json',
  'evidence/source/equipment/general-ssr-equipment-population.v1.json', 'evidence/localization/general-ssr-equipment-ko.v1.json'];
const originals = new Map(inputs.map(path => [path, readFileSync(path)]));
const read = path => JSON.parse(originals.get(path));
const expected = [
  [6, [[2, 96], [6, 54]]], [52, [[2, 107], [6, 43]]], [73, [[3, 54], [1, 583]]],
  [115, [[4, 75], [5, 43]]], [134, [[1, 1102]]],
];
assert.deepEqual(read(owner).records.map(r => [r.equipmentId, r.properties.map(p => [p.propertyId, p.maxValue])]), expected);
assert.deepEqual(read(proof).records.map(r => r.recordLocator), ['/5', '/51', '/72', '/114', '/133']);
const { approvedPublicIds } = await loadAndValidateGeneralSsrPublication();
const wrongPopulation = read(identity);
wrongPopulation.records.find(r => r.id === 6).population = 'EXCLUSIVE';
assert.throws(() => validateGeneralSsrEquipmentLv50Stats(read(owner), read(proof), wrongPopulation, approvedPublicIds),
  { message: prefix + 'owner identity mismatch for ID=6' });

let count = 0;
function run(reason, changes = {}, errorPrefix = prefix) {
  const cwd = mkdtempSync(join(tmpdir(), 'ssr-lv50-'));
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
    assert.equal(result.stdout, reason ? '' : 'General SSR Equipment Lv50: PASS (5 records)\n');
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
  change(label + ' ID set or order mismatch', rows => rows.pop());
  change(label + ' ID set or order mismatch', rows => { [rows[0], rows[1]] = [rows[1], rows[0]]; });
}
run('owner JSON invalid', { [owner]: '{', [proof]: null });
run('proof source pin mismatch', { [proof]: changed(proof, doc => { doc.source.commit = '0'.repeat(40); }) });
run('proof bytes mismatch', { [proof]: originals.get(proof) + '\n', [owner]: originals.get(owner) + '\n' });
run('General SSR Equipment identity validation failed: canonical identity record malformed',
  { [identity]: JSON.stringify(wrongPopulation), [owner]: null }, '');
run('General SSR publication: excluded ID set mismatch',
  { [decision]: changed(decision, doc => doc.excludedIds.pop()), [proof]: null }, '');
changeOwner('owner identity mismatch for ID=304', rows => { rows[0].equipmentId = 304; });
changeOwner('owner public eligibility mismatch for ID=265', rows => { rows[0].equipmentId = 265; });
changeOwner('owner ID set or order mismatch', rows => { rows[0].equipmentId = 13; });
changeOwner('owner schema mismatch', rows => { rows[0].extra = true; });
raw(0, 'proof schema mismatch', r => { delete r.ID; });
raw(0, 'proof schema mismatch', r => { r.Label = 1; });
changeProof('frozen physical locator mismatch for ID=52', rows => { rows[1].recordLocator = '/12'; });
changeProof('proof ID set or order mismatch', rows => {
  rows[1].recordLocator = '/12';
  rows[1].rawFields.ID = 13;
});
raw(0, 'frozen Rank mismatch for ID=6', r => { r.Rank = 3; });
for (const mutate of [
  r => { delete r.Property1_ID; }, r => { delete r.Property2_Value; }, r => { r.Property2_ID = null; },
  r => { r.Property1_ID = 7; }, r => { r.Property1_Value = '8'; }, r => { r.Property1_LevelUpValue = -1; },
  r => { r.Property1_Value = Number.MAX_SAFE_INTEGER + 1; },
]) raw(0, 'frozen slot shape mismatch for ID=6', mutate);
for (const extra of [
  { Property2_Value: null }, { Property2_ID: 2 },
  { Property2_ID: 2, Property2_Value: 0, Property2_LevelUpValue: 0 },
]) raw(4, 'frozen slot shape mismatch for ID=134', r => Object.assign(r, extra));
raw(0, 'frozen property literal mismatch for ID=6', r => { r.Property2_ID = 5; });
run('frozen property literal mismatch for ID=6', {
  [proof]: changed(proof, (_, rows) => { rows[0].rawFields.Property1_Value++; }),
  [owner]: changed(owner, (_, rows) => { rows[0].properties[0].maxValue++; }),
});
for (const pointer of ['other.json#/records/0', proof + '#/records/1']) {
  changeOwner('owner proof pointer mismatch for ID=6', rows => { rows[0].provenance = pointer; });
}
for (const mutate of [
  p => p.reverse(), p => p.pop(), p => { p[0].slot = 2; }, p => { p[0].propertyId = 1; },
]) changeOwner('owner property slot mismatch for ID=6', rows => mutate(rows[0].properties));
changeOwner('owner property slot mismatch for ID=134', rows => rows[4].properties.push(rows[0].properties[1]));
for (const value of [106, 96.2, '96', -1]) {
  changeOwner('owner level-50 value mismatch for ID=6', rows => { rows[0].properties[0].maxValue = value; });
}
changeOwner('owner level-50 value mismatch for ID=73', rows => { rows[2].properties[1].maxValue = 582; });
console.log(`General SSR Equipment Lv50: PASS (${count} isolated CLI cases, 1 injected identity case)`);
