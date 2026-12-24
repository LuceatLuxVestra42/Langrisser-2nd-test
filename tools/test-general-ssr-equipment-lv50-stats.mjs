import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { validateGeneralSsrEquipmentLv50Stats } from './validate-general-ssr-equipment-lv50-stats.mjs';
import { loadAndValidateGeneralSsrPublication } from './validate-general-ssr-equipment-publication.mjs';

const owner = 'canonical/general-ssr-equipment-lv50-stats.v1.json';
const proof = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-pilot.v1.json';
const nextProof = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json';
const lastProof = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json';
const finalProof = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json';
const identity = 'canonical/general-ssr-equipment.v1.json';
const decision = 'docs/decisions/general-ssr-equipment-publication.v1.json';
const cli = resolve('tools/validate-general-ssr-equipment-lv50-stats.mjs');
const prefix = 'General SSR Equipment Lv50 validation failed: ';
const inputs = [owner, proof, nextProof, lastProof, finalProof, identity, decision, 'canonical/general-ssr-equipment-localizations-ko.v1.json',
  'evidence/source/equipment/general-ssr-equipment-population-contract.v1.json',
  'evidence/source/equipment/general-ssr-equipment-population.v1.json', 'evidence/localization/general-ssr-equipment-ko.v1.json'];
const originals = new Map(inputs.map(path => [path, readFileSync(path)]));
const read = path => JSON.parse(originals.get(path));
const expected = [
  [6, [[2, 96], [6, 54]]], [52, [[2, 107], [6, 43]]], [73, [[3, 54], [1, 583]]],
  [115, [[4, 75], [5, 43]]], [134, [[1, 1102]]],
];
assert.deepEqual(read(owner).records.slice(0,5).map(r => [r.equipmentId, r.properties.map(p => [p.propertyId, p.maxValue])]), expected);
assert.deepEqual(read(owner).records.slice(5,70).map(r => [r.equipmentId, r.properties.map(p => [p.propertyId, p.maxValue])]), [[7,[[2,96],[6,54]]],[8,[[2,96],[6,54]]],[13,[[2,107],[6,43]]],[14,[[2,107],[1,437]]],[15,[[2,107],[6,43]]],[22,[[2,118],[1,364]]],[23,[[2,118],[1,364]]],[24,[[2,118],[1,364]]],[30,[[2,85],[1,583]]],[31,[[2,85],[1,583]]],[32,[[2,85],[1,583]]],[38,[[2,85],[1,583]]],[39,[[2,85],[1,583]]],[40,[[2,85],[1,583]]],[46,[[4,107],[1,437]]],[47,[[4,107],[1,437]]],[48,[[4,107],[1,437]]],[53,[[2,107],[6,43]]],[59,[[3,65],[1,437]]],[60,[[3,65],[1,437]]],[66,[[3,59],[1,509]]],[67,[[3,59],[1,509]]],[74,[[3,54],[1,583]]],[80,[[5,48],[1,583]]],[81,[[5,48],[1,583]]],[87,[[5,59],[1,437]]],[88,[[5,59],[1,437]]],[94,[[5,65],[1,364]]],[95,[[5,65],[1,364]]],[99,[[2,75],[3,43]]],[100,[[3,48],[1,509]]],[106,[[2,75],[1,509]]],[107,[[4,75],[5,43]]],[108,[[4,75],[5,43]]],[114,[[2,75],[1,509]]],[116,[[4,75],[1,509]]],[120,[[5,48],[1,509]]],[121,[[4,75],[1,509]]],[122,[[2,75],[1,509]]],[126,[[5,48],[1,509]]],[127,[[4,75],[1,509]]],[128,[[4,75],[5,43]]],[132,[[3,48],[1,509]]],[133,[[4,75],[5,43]]],[137,[[2,96],[6,54]]],[140,[[2,107],[1,437]]],[144,[[2,118],[1,364]]],[147,[[4,85],[1,583]]],[150,[[2,85],[1,583]]],[153,[[4,107],[1,437]]],[157,[[2,107],[6,43]]],[158,[[2,107],[6,43]]],[163,[[3,65],[1,437]]],[164,[[3,65],[1,437]]],[165,[[3,65],[1,437]]],[166,[[3,65],[1,437]]],[171,[[3,59],[1,509]]],[172,[[3,59],[1,509]]],[173,[[3,59],[1,509]]],[174,[[3,59],[1,509]]],[179,[[3,54],[1,583]]],[180,[[3,54],[1,583]]],[181,[[3,54],[1,583]]],[182,[[3,54],[1,583]]],[187,[[5,48],[1,583]]]]);
assert.deepEqual(read(owner).records.slice(70,135).map(r => [r.equipmentId, r.properties.map(p => [p.propertyId, p.maxValue])]), [[188,[[5,48],[1,583]]],[189,[[5,48],[1,583]]],[190,[[5,48],[1,583]]],[195,[[5,59],[1,437]]],[196,[[5,59],[1,437]]],[197,[[5,59],[1,437]]],[198,[[5,59],[1,437]]],[203,[[5,65],[1,364]]],[204,[[5,65],[1,364]]],[205,[[5,65],[1,364]]],[206,[[5,65],[1,364]]],[209,[[4,85],[1,583]]],[210,[[4,107],[1,437]]],[212,[[4,107],[1,437]]],[213,[[4,107],[1,437]]],[214,[[4,107],[1,437]]],[256,[[3,48],[1,509]]],[257,[[3,48],[1,509]]],[258,[[2,75],[1,509]]],[260,[[2,75],[3,43]]],[261,[[2,75],[3,43]]],[262,[[4,75],[5,43]]],[263,[[3,48],[1,509]]],[264,[[4,75],[5,43]]],[269,[[5,65],[1,364]]],[270,[[2,75],[5,43]]],[271,[[3,65],[1,437]]],[272,[[4,85],[1,583]]],[282,[[2,107],[6,43]]],[283,[[4,107],[1,437]]],[284,[[2,85],[1,583]]],[285,[[3,48],[5,43]]],[299,[[2,107],[6,43]]],[400,[[3,59],[1,509]]],[401,[[5,59],[1,437]]],[402,[[4,75],[1,509]]],[407,[[5,48],[1,583]]],[408,[[2,85],[1,583]]],[409,[[3,65],[1,437]]],[410,[[3,54],[1,583]]],[419,[[3,59],[1,509]]],[420,[[5,65],[1,364]]],[421,[[2,75],[4,75]]],[422,[[2,118],[1,364]]],[430,[[3,65],[1,437]]],[431,[[5,65],[1,364]]],[432,[[4,107],[1,437]]],[433,[[2,75],[6,37]]],[442,[[5,59],[1,437]]],[443,[[3,54],[1,583]]],[444,[[2,96],[6,53]]],[445,[[2,75],[3,43]]],[456,[[2,107],[1,437]]],[457,[[3,65],[1,437]]],[458,[[5,65],[1,364]]],[459,[[2,75],[1,509]]],[468,[[4,107],[1,437]]],[469,[[3,54],[1,583]]],[470,[[5,65],[1,364]]],[471,[[3,48],[5,43]]],[480,[[4,75],[5,43]]],[481,[[5,65],[1,364]]],[482,[[3,59],[1,509]]],[483,[[2,85],[1,583]]],[491,[[2,85],[1,583]]]]);
assert.deepEqual(read(owner).records.slice(135).map(r => [r.equipmentId, r.properties.map(p => [p.propertyId, p.maxValue])]), [[492,[[3,65],[1,437]]],[493,[[5,48],[1,583]]],[494,[[2,75],[3,43]]],[503,[[3,54],[1,583]]],[504,[[4,75],[1,509]]],[505,[[5,59],[1,437]]],[506,[[2,107],[6,43]]],[515,[[2,85],[1,583]]],[516,[[3,59],[1,509]]],[517,[[5,65],[1,364]]],[518,[[4,75],[1,509]]],[527,[[4,107],[1,437]]],[528,[[3,65],[1,437]]],[529,[[5,48],[1,583]]],[530,[[3,48],[1,509]]],[541,[[2,107],[6,43]]],[542,[[3,54],[1,583]]],[543,[[5,59],[1,437]]],[544,[[2,75],[3,43]]],[553,[[2,107],[1,437]]],[554,[[3,59],[1,509]]],[555,[[5,65],[1,364]]],[556,[[2,75],[4,75]]],[563,[[2,85],[1,583]]],[564,[[3,65],[1,437]]],[565,[[5,48],[1,583]]],[566,[[2,75],[1,509]]],[574,[[2,107],[6,43]]],[575,[[3,54],[1,583]]],[576,[[5,59],[1,437]]],[577,[[3,48],[5,43]]],[583,[[4,107],[1,437]]],[584,[[3,59],[1,509]]],[585,[[5,48],[1,583]]],[586,[[2,75],[4,75]]],[591,[[2,96],[6,53]]],[592,[[3,65],[1,437]]],[593,[[5,65],[1,364]]],[594,[[1,509],[4,75]]],[599,[[2,75],[3,43]]],[600,[[5,59],[1,437]]],[601,[[3,54],[1,583]]],[602,[[2,107],[1,437]]],[607,[[2,75],[4,75]]],[608,[[5,48],[1,583]]],[609,[[3,59],[1,509]]],[610,[[2,85],[1,583]]],[615,[[2,118],[1,364]]],[616,[[5,59],[1,437]]],[617,[[3,54],[1,583]]],[618,[[2,75],[4,75]]],[623,[[2,85],[1,583]]],[624,[[3,65],[1,437]]],[625,[[5,65],[1,364]]],[626,[[2,75],[4,75]]],[630,[[2,107],[1,437]]],[631,[[3,59],[1,509]]],[632,[[5,48],[1,583]]],[633,[[3,48],[5,43]]],[639,[[2,96],[6,53]]],[640,[[3,59],[1,509]]],[641,[[5,65],[1,364]]],[642,[[2,75],[4,75]]]]);
assert.deepEqual(read(proof).records.map(r => r.recordLocator), ['/5', '/51', '/72', '/114', '/133']);
const { approvedPublicIds } = await loadAndValidateGeneralSsrPublication();
const wrongPopulation = read(identity);
wrongPopulation.records.find(r => r.id === 6).population = 'EXCLUSIVE';
assert.throws(() => validateGeneralSsrEquipmentLv50Stats(read(owner), read(proof), read(nextProof), read(lastProof), read(finalProof), wrongPopulation, approvedPublicIds),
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
    assert.equal(result.stdout, reason ? '' : 'General SSR Equipment Lv50: PASS (198 records)\n');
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
  change(label + ' ID set or order mismatch', rows => rows.splice(4,1));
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
changeOwner('owner ID set or order mismatch', rows => { [rows[0],rows[135]]=[rows[135],rows[0]]; });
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


run('first65 proof file missing', { [nextProof]: null });
run('first65 proof JSON invalid', { [nextProof]: '{' });
run('first65 proof bytes mismatch', { [nextProof]: originals.get(nextProof) + '\n' });
run('first65 frozen physical locator mismatch for ID=7', { [nextProof]: changed(nextProof, (_,rows) => { rows[0].recordLocator='/7'; }) });
run('pilot owner restoration mismatch', { [owner]: changed(owner, (_,rows) => { const r=rows[0]; rows[0]={properties:r.properties,equipmentId:r.equipmentId,provenance:r.provenance}; }) });

run('duplicate first65 proof Equipment ID=7', { [nextProof]: changed(nextProof, (_,r) => {r[1]=r[0];}) });
run('first65 proof ID set or order mismatch', { [nextProof]: changed(nextProof, (_,r) => { [r[0],r[1]]=[r[1],r[0]]; }) });
run('first65 proof ID set or order mismatch', { [nextProof]: changed(nextProof, (_,r) => r.pop()) });
run('first65 frozen Rank mismatch for ID=7', { [nextProof]: changed(nextProof, (_,r) => {r[0].rawFields.Rank=3;}) });
run('first65 frozen slot shape mismatch for ID=7', { [nextProof]: changed(nextProof, (_,r) => {delete r[0].rawFields.Property2_ID;}) });
run('first65 frozen property literal mismatch for ID=7', { [nextProof]: changed(nextProof, (_,r) => {r[0].rawFields.Property1_Value++;}), [owner]: changed(owner,(_,r)=>{r[5].properties[0].maxValue++;}) });
run('owner proof pointer mismatch for ID=7', { [owner]: changed(owner, (_,r) => {r[5].provenance=proof+'#/records/0';}) });
run('owner ID set or order mismatch', { [owner]: changed(owner, (_,r) => {[r[4],r[5]]=[r[5],r[4]];}) });
run('first65 proof schema mismatch', { [nextProof]: changed(nextProof,d=>{d.schemaVersion++;}) });
run('first65 proof source pin mismatch', { [nextProof]: changed(nextProof,d=>{d.source.commit='0'.repeat(40);}) });
run('duplicate owner Equipment ID=7', { [owner]: changed(owner,(_,r)=>{r[0]=r[5];}) });
run('owner proof pointer mismatch for ID=7', { [owner]: changed(owner,(_,r)=>{r[5].provenance=nextProof+'#/records/1';}) });
run('owner proof pointer mismatch for ID=6', { [owner]: changed(owner,(_,r)=>{r[0].provenance=nextProof+'#/records/0';}) });
run('owner level-50 value mismatch for ID=7', { [owner]: changed(owner,(_,r)=>{r[5].properties[0].maxValue++;}) });
run('owner property slot mismatch for ID=7', { [owner]: changed(owner,(_,r)=>{r[5].properties.reverse();}) });
run('first65 frozen physical locator mismatch for ID=8', { [nextProof]: changed(nextProof,(_,r)=>{r[1].recordLocator='/6';}) });
run('owner ID set or order mismatch', { [owner]: changed(owner,(_,r)=>{[r[5],r[135]]=[r[135],r[5]];}) });
run('first65 proof ID set or order mismatch', { [nextProof]: changed(nextProof,(_,r)=>{r[0].rawFields.ID=188;}) });
run('second65 proof file missing', { [lastProof]: null });
run('second65 proof JSON invalid', { [lastProof]: '{' });
run('second65 proof schema mismatch', { [lastProof]: changed(lastProof,d=>{d.schemaVersion++;}) });
run('second65 proof source pin mismatch', { [lastProof]: changed(lastProof,d=>{d.source.commit='0'.repeat(40);}) });
run('second65 proof bytes mismatch', { [lastProof]: originals.get(lastProof) + '\n' });
run('duplicate second65 proof Equipment ID=188', { [lastProof]: changed(lastProof,(_,r)=>{r[1]=r[0];}) });
run('second65 proof ID set or order mismatch', { [lastProof]: changed(lastProof,(_,r)=>{[r[0],r[1]]=[r[1],r[0]];}) });
run('second65 proof ID set or order mismatch', { [lastProof]: changed(lastProof,(_,r)=>r.pop()) });
run('second65 frozen physical locator mismatch for ID=188', { [lastProof]: changed(lastProof,(_,r)=>{r[0].recordLocator='/187';}) });
run('second65 frozen physical locator mismatch for ID=189', { [lastProof]: changed(lastProof,(_,r)=>{r[1].recordLocator='/186';}) });
run('second65 frozen Rank mismatch for ID=188', { [lastProof]: changed(lastProof,(_,r)=>{r[0].rawFields.Rank=3;}) });
run('second65 frozen slot shape mismatch for ID=188', { [lastProof]: changed(lastProof,(_,r)=>{delete r[0].rawFields.Property2_ID;}) });
run('second65 frozen property literal mismatch for ID=188', { [lastProof]: changed(lastProof,(_,r)=>{r[0].rawFields.Property1_Value++;}), [owner]: changed(owner,(_,r)=>{r[70].properties[0].maxValue++;}) });
run('owner level-50 value mismatch for ID=188', { [owner]: changed(owner,(_,r)=>{r[70].properties[0].maxValue++;}) });
run('owner property slot mismatch for ID=188', { [owner]: changed(owner,(_,r)=>{r[70].properties.reverse();}) });
run('owner proof pointer mismatch for ID=188', { [owner]: changed(owner,(_,r)=>{r[70].provenance=nextProof+'#/records/0';}) });
run('owner proof pointer mismatch for ID=188', { [owner]: changed(owner,(_,r)=>{r[70].provenance=lastProof+'#/records/1';}) });
run('owner proof pointer mismatch for ID=7', { [owner]: changed(owner,(_,r)=>{r[5].provenance=lastProof+'#/records/0';}) });
run('owner ID set or order mismatch', { [owner]: changed(owner,(_,r)=>{[r[69],r[70]]=[r[70],r[69]];}) });
run('owner ID set or order mismatch', { [owner]: changed(owner,(_,r)=>r.splice(69,1)) });
run('duplicate owner Equipment ID=188', { [owner]: changed(owner,(_,r)=>{r[5]=r[70];}) });
run('first65 owner restoration mismatch', { [owner]: changed(owner,(_,r)=>{const x=r[5];r[5]={properties:x.properties,equipmentId:x.equipmentId,provenance:x.provenance};}) });
run('final63 proof file missing', { [finalProof]: null });
run('final63 proof JSON invalid', { [finalProof]: '{' });
run('final63 proof schema mismatch', { [finalProof]: changed(finalProof,d=>{d.schemaVersion++;}) });
run('final63 proof source pin mismatch', { [finalProof]: changed(finalProof,d=>{d.source.commit='0'.repeat(40);}) });
run('final63 proof bytes mismatch', { [finalProof]: originals.get(finalProof) + '\n' });
run('duplicate final63 proof Equipment ID=492', { [finalProof]: changed(finalProof,(_,r)=>{r[1]=r[0];}) });
run('final63 proof ID set or order mismatch', { [finalProof]: changed(finalProof,(_,r)=>{[r[0],r[1]]=[r[1],r[0]];}) });
run('final63 proof ID set or order mismatch', { [finalProof]: changed(finalProof,(_,r)=>r.pop()) });
run('final63 proof ID set or order mismatch', { [finalProof]: changed(finalProof,(_,r)=>{r[0].rawFields.ID=491;}) });
run('final63 frozen physical locator mismatch for ID=492', { [finalProof]: changed(finalProof,(_,r)=>{r[0].recordLocator='/385';}) });
run('final63 frozen physical locator mismatch for ID=528', { [finalProof]: changed(finalProof,(_,r)=>{r.find(x=>x.rawFields.ID===528).recordLocator='/349';}) });
run('final63 frozen Rank mismatch for ID=492', { [finalProof]: changed(finalProof,(_,r)=>{r[0].rawFields.Rank=3;}) });
run('final63 frozen slot shape mismatch for ID=492', { [finalProof]: changed(finalProof,(_,r)=>{delete r[0].rawFields.Property2_ID;}) });
run('final63 frozen property literal mismatch for ID=492', { [finalProof]: changed(finalProof,(_,r)=>{r[0].rawFields.Property1_Value++;}), [owner]: changed(owner,(_,r)=>{r[135].properties[0].maxValue++;}) });
run('owner level-50 value mismatch for ID=492', { [owner]: changed(owner,(_,r)=>{r[135].properties[0].maxValue++;}) });
run('owner property slot mismatch for ID=594', { [owner]: changed(owner,(_,r)=>{r.find(x=>x.equipmentId===594).properties.reverse();}) });
run('owner proof pointer mismatch for ID=492', { [owner]: changed(owner,(_,r)=>{r[135].provenance=lastProof+'#/records/0';}) });
run('owner proof pointer mismatch for ID=492', { [owner]: changed(owner,(_,r)=>{r[135].provenance=finalProof+'#/records/1';}) });
run('owner ID set or order mismatch', { [owner]: changed(owner,(_,r)=>{[r[134],r[135]]=[r[135],r[134]];}) });
run('owner ID set or order mismatch', { [owner]: changed(owner,(_,r)=>r.splice(135,1)) });
run('duplicate owner Equipment ID=492', { [owner]: changed(owner,(_,r)=>{r[5]=r[135];}) });
run('second65 owner restoration mismatch', { [owner]: changed(owner,(_,r)=>{const x=r[70];r[70]={properties:x.properties,equipmentId:x.equipmentId,provenance:x.provenance};}) });
console.log(`General SSR Equipment Lv50: PASS (${count} isolated CLI cases, 1 injected identity case)`);
