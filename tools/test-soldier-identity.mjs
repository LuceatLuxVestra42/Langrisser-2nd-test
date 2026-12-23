import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadPublicSoldierPopulation } from './validate-sp-soldier-relation.mjs';
import { validateSoldierIdentity, readSoldier340Evidence, readPilotEvidence, readBatchEvidence, readLowTierEvidence, readT2Evidence, batchIds, verifySoldier340Fields } from './validate-soldier-identity.mjs';

const read = async (path) => JSON.parse(await readFile(resolve(path), 'utf8'));
const [canonical, soldierInfo, spPopulationBytes, privateIdentityBytes, soldier340Bytes, pilotBytes, batchBytes, lowTierBytes, t2Bytes, manifest] = await Promise.all([
  read('canonical/soldiers.v1.json'),
  read('evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json'),
  readFile('evidence/source/configdata/ConfigDataSPSoldierInfo.records-all-sp-soldiers.v1.json'),
  readFile('evidence/source/configdata/ConfigDataSoldierInfo.records-hero-15-normal-identities.v1.json'),
  readSoldier340Evidence(process.cwd()),
  readPilotEvidence(process.cwd()),
  readBatchEvidence(process.cwd()),
  readLowTierEvidence(process.cwd()),
  readT2Evidence(process.cwd()),
  read('evidence/source/configdata/sp-soldier-population.source-manifest.v1.json'),
]);
const args = { canonical, soldierInfo, spPopulationBytes, privateIdentityBytes, soldier340Bytes, pilotBytes, batchBytes, lowTierBytes, t2Bytes, manifest };
const result = validateSoldierIdentity(args);
assert.equal(createHash('sha256').update(spPopulationBytes).digest('hex'),
  'ba41a6a37c873a5cc6196bd3135d2b656896e808741cd2b1df56a555ab888500');
const spSoldierInfo = JSON.parse(spPopulationBytes.toString('utf8'));
const existingKeys = spSoldierInfo.records.flatMap(({ ID, NormalSoliderId }) => [`SP:${ID}`, `NORMAL:${NormalSoliderId}`]);
const privateKeys = ['NORMAL:103', 'NORMAL:104', 'NORMAL:213', 'NORMAL:228', 'NORMAL:234', 'NORMAL:304', 'NORMAL:323', 'NORMAL:407', 'NORMAL:416', 'NORMAL:501', 'NORMAL:503', 'NORMAL:603', 'NORMAL:604', 'NORMAL:618', 'NORMAL:619', 'NORMAL:628', 'NORMAL:801', 'NORMAL:808', 'NORMAL:1003', 'NORMAL:1012', 'NORMAL:1100', 'NORMAL:1108', 'NORMAL:101', 'NORMAL:201', 'NORMAL:301', 'NORMAL:401', 'NORMAL:601', 'NORMAL:500', 'NORMAL:600', 'NORMAL:617', 'NORMAL:625', 'NORMAL:800', 'NORMAL:1000', 'NORMAL:1102', 'NORMAL:100', 'NORMAL:200', 'NORMAL:300', 'NORMAL:303', 'NORMAL:400', ...batchIds.map(id => `NORMAL:${id}`), 'NORMAL:102', 'NORMAL:105', 'NORMAL:106', 'NORMAL:112', 'NORMAL:128', 'NORMAL:806', 'NORMAL:817', 'NORMAL:819', 'NORMAL:340'];
const keys = rows => rows.map(({ variant, id }) => `${variant}:${id}`).sort();
assert.equal(new Set(existingKeys).size, 112);
assert.equal(result.privateNormalIdentityCount, 110);
assert.equal(result.totalIdentityCount, 222);
assert.deepEqual(keys(canonical.records), [...existingKeys, ...privateKeys].sort());
const publicPopulation = await loadPublicSoldierPopulation();
assert.deepEqual(keys(publicPopulation.identities.records), existingKeys.sort());
assert.equal(result.spIdentityCount, spSoldierInfo.records.length);
assert.equal(result.normalEndpointIdentityCount, new Set(spSoldierInfo.records.map(row => row.NormalSoliderId)).size);
assert.equal(canonical.records.some(row => row.variant === 'SP' && row.id === 5115), true);
assert.equal(canonical.records.some(row => row.variant === 'NORMAL' && row.id === 115), true);

const legacy = { ...canonical, scope: 'Explicitly admitted NORMAL identity endpoints and the full pinned SP Soldier identity population; each SP to NORMAL correspondence is owned by a separate relation canonical. Includes four independently verified NORMAL identities for internal registration only.', records: canonical.records.slice(0, 116) };
assert.equal(validateSoldierIdentity({ ...args, canonical: legacy, pilotBytes: undefined, t2Bytes: undefined }, { legacyFixture: true }).totalIdentityCount, 116);
assert.throws(() => validateSoldierIdentity({ ...args, canonical: { ...canonical, scope: legacy.scope } }), /canonical scope mismatch/);
assert.throws(() => validateSoldierIdentity({ ...args, pilotBytes: undefined }), /T3 pilot evidence missing/);
const changedCommit = structuredClone(manifest);
changedCommit.source.commit = '0000000000000000000000000000000000000000';
assert.throws(() => validateSoldierIdentity({ ...args, manifest: changedCommit }), /pinned source commit mismatch/);
const failsCanonical = (mutate, reason) => {
  const changed = structuredClone(canonical);
  mutate(changed.records);
  assert.throws(() => validateSoldierIdentity({ ...args, canonical: changed }), reason);
};
failsCanonical(rows => { rows.find(row => row.id === 340).variant = 'SP'; }, /NORMAL 340 namespace mismatch/);
failsCanonical(rows => { rows.push({ ...rows.find(row => row.id === 340) }); }, /duplicate canonical Soldier identity NORMAL:340/);

// Recheck the retained projection when the original pinned SoldierInfo file is supplied.
if (process.argv[2]) {
  const bytes = await readFile(process.argv[2]);
  const evidence = JSON.parse(soldier340Bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), evidence.source.sha256);
  const original = JSON.parse(bytes);
  assert.equal(original.filter(row => row.ID === 340).length, 1);
  function compareSourceRecord({ recordLocator, rawFields }) {
    assert.match(recordLocator, /^\/\d+$/);
    const row = original[Number(recordLocator.slice(1))];
    verifySoldier340Fields(row);
    assert.deepEqual({ ID: row.ID, Rank: row.Rank, Useable: row.Useable }, rawFields);
  }
  const [record] = evidence.records;
  compareSourceRecord(record);
  const wrongLocator = { ...structuredClone(record), recordLocator: '/80' };
  assert.throws(() => compareSourceRecord(wrongLocator), /expected SoldierInfo ID 340, found 339/);
  console.log('Pinned SoldierInfo: /81 matched; /80 rejected (expected ID 340, found 339)');
}

const locate = rows => rows.find(row => row.id === 806);
failsCanonical(rows => { locate(rows).id = 999999; }, /not source-derived/);
failsCanonical(rows => { rows.find(r => r.id === 102).variant = 'SP'; }, /not source-derived: SP:102/);
failsCanonical(rows => { rows.find(r => r.id === 102).provenance = rows.find(r => r.id === 105).provenance; },
  /private NORMAL identity schema or provenance mismatch for 102/);
failsCanonical(rows => { rows.push({ ...locate(rows), id: 999999 }); }, /not source-derived/);
failsCanonical(rows => { rows.splice(rows.indexOf(locate(rows)), 1); }, /canonical identity set differs/);
failsCanonical(rows => { rows.push({ ...locate(rows) }); }, /duplicate canonical Soldier identity/);
failsCanonical(rows => { locate(rows).variant = 'SP'; }, /not source-derived/);
failsCanonical(rows => { locate(rows).provenance = locate(rows).provenance.replace('806', '817'); }, /private NORMAL identity schema or provenance/);
failsCanonical(rows => { locate(rows).Rank = 3; }, /private NORMAL identity schema or provenance/);
for (const mutate of [
  row => { row.rawFields.Rank = 2; },
  row => { row.rawFields.Useable = false; },
  row => { row.recordLocator = '/162'; },
]) {
  const changed = JSON.parse(privateIdentityBytes.toString('utf8'));
  mutate(changed.records[0]);
  assert.throws(() => validateSoldierIdentity({ ...args, privateIdentityBytes: Buffer.from(JSON.stringify(changed)) }),
    /preserved evidence SHA-256 mismatch.*hero-15-normal-identities/);
}
process.stdout.write('Soldier identity population regression: PASS (222 identities, public endpoints 112, private NORMAL 110; pinned source and negative cases)\n');
assert.throws(() => validateSoldierIdentity({ ...args, batchBytes: undefined }), /T3 batch evidence missing/);
failsCanonical(rows => { rows.find(r => r.id === 131).provenance += 'x'; }, /private NORMAL identity schema or provenance mismatch for 131/);

const pretty = doc => Buffer.from(JSON.stringify(doc, null, 2) + '\n');
const previous = structuredClone(canonical);
assert.deepEqual(previous.records.splice(200).map(r => r.id), [103, 104, 213, 228, 234, 304, 323, 407, 416, 501, 503, 603, 604, 618, 619, 628, 801, 808, 1003, 1012, 1100, 1108]);
previous.scope = previous.scope.replace('110', 'eighty-eight');
assert.equal(createHash('sha256').update(pretty(previous)).digest('hex'), 'b5c0be447b7e58eb1ecef39a83e634e2cdf905c0332c2681dc4b31bba2e65079');

assert.deepEqual(previous.records.splice(195).map(row => row.id), [101, 201, 301, 401, 601]);
previous.scope = previous.scope.replace('eighty-eight', 'eighty-three');
assert.ok(!previous.records.some(row => row.id === 101));
assert.equal(createHash('sha256').update(pretty(previous)).digest('hex'),
  'e1b5323c7846831ed2419df2ab1a29f17c4bf0e1d652fa8dc1478026475d2398');
assert.deepEqual(previous.records.splice(188).map(row => row.id), [500, 600, 617, 625, 800, 1000, 1102]);
previous.scope = previous.scope.replace('eighty-three', 'seventy-six');
assert.equal(createHash('sha256').update(pretty(previous)).digest('hex'),
  '39af0304b88c848f980e2d9a4c5c7bb0d16c9b7e6e1a4cb0b5feef4979ea0ba2');
assert.deepEqual(previous.records.splice(183).map(row => row.id), [100, 200, 300, 303, 400]);
previous.scope = previous.scope.replace('seventy-six', 'seventy-one');
assert.equal(createHash('sha256').update(pretty(previous)).digest('hex'),
  'fe956fe62a1519c0b9cf625bbab801c1948775027e752fd5d2f61da614869e18');
function rejectLow(change, message) {
  const doc = structuredClone(canonical);
  const proof = JSON.parse(lowTierBytes);
  change(proof, doc.records);
  assert.throws(() => validateSoldierIdentity({ ...args, canonical: doc, lowTierBytes: pretty(proof) }),
    { message: 'Soldier identity validation failed: Low-tier pilot ' + message });
}
rejectLow(p => { p.schemaVersion = 2; }, 'evidence schema mismatch');
rejectLow(p => { p.source.commit = 'invalid'; }, 'frozen source mismatch');
for (const change of [
  rows => { rows.splice(1, 1); }, rows => { rows[1] = rows[0]; },
  rows => { [rows[1], rows[2]] = [rows[2], rows[1]]; },
]) rejectLow(p => change(p.records), 'evidence ID set or order mismatch');
// ID 500 at /106 has the same four stats as ID 200 at /25.
rejectLow(p => { p.records[1].recordLocator = '/106'; }, 'physical locator mismatch ID=200');
rejectLow(p => { p.records[0].rawFields.Rank = 2; }, 'Rank or Useable mismatch ID=100');
rejectLow(p => { p.records[0].rawFields.Useable = false; }, 'Rank or Useable mismatch ID=100');
rejectLow(p => { p.records[0].rawFields.AT_INI++; }, 'raw stats mismatch ID=100');
rejectLow((p, rows) => {
  // Actual T2 ID 101, still outside the T1 pilot when both owners agree.
  p.records[0] = { recordLocator: '/1', rawFields: {
    ID: 101, Rank: 2, Useable: true, HP_INI: 37, AT_INI: 29, DF_INI: 20, MagicDF_INI: 12,
  } };
  rows[183].id = 101;
  rows[183].provenance = rows[183].provenance.replace('#ID=100', '#ID=101');
}, 'evidence ID set or order mismatch');
failsCanonical(r => { r.splice(183, 1); }, /canonical identity set differs/);
failsCanonical(r => { [r[183], r[184]] = [r[184], r[183]]; }, /Low-tier pilot identity suffix mismatch/);
failsCanonical(r => { r[183].provenance = r[184].provenance; }, /private NORMAL identity schema or provenance mismatch for 100/);
for (const id of [102, 115, 5115, 200]) {
  failsCanonical(r => { r[183] = r.find(x => x.id === id); }, /duplicate canonical Soldier identity/);
}
console.log('Low-tier pilot identity controls: PASS (T1 suffix, T2 exclusion, physical rows and restored prefix)');

rejectLow(p => { p.records[0].recordLocator = '/12'; }, 'physical locator mismatch ID=100');
rejectLow(p => { p.records[5].recordLocator = '/25'; }, 'physical locator mismatch ID=500');
rejectLow(p => { p.records[5].recordLocator = '/42'; }, 'physical locator mismatch ID=500');
rejectLow(p => { p.records[10].recordLocator = '/196'; }, 'physical locator mismatch ID=1000');
rejectLow((p, rows) => {
  p.records[5].recordLocator = '/12'; p.records[5].rawFields.ID = 124;
  rows[188].id = 124; rows[188].provenance = rows[188].provenance.replace('#ID=500', '#ID=124');
}, 'evidence ID set or order mismatch');
rejectLow(p => { p.records.splice(5, 1); }, 'evidence ID set or order mismatch');
rejectLow(p => { p.records[6] = p.records[5]; }, 'evidence ID set or order mismatch');
rejectLow(p => { [p.records[5], p.records[6]] = [p.records[6], p.records[5]]; }, 'evidence ID set or order mismatch');
const restoredProof = JSON.parse(lowTierBytes);
assert.deepEqual(restoredProof.records.splice(5).map(r => r.rawFields.ID), [500, 600, 617, 625, 800, 1000, 1102]);
assert.equal(createHash('sha256').update(pretty(restoredProof)).digest('hex'),
  '1f6e51c2cf1b0ea9e95bd29d779f1191db8aacea6e91ffd10865f7b70c03bbb1');

function rejectT2(change, reason) {
  const doc = structuredClone(canonical);
  const proof = JSON.parse(t2Bytes);
  change(proof, doc.records);
  assert.throws(() => validateSoldierIdentity({ ...args, canonical: doc, t2Bytes: pretty(proof) }),
    { message: `Soldier identity validation failed: T2 pilot ${reason}` });
}
rejectT2(p => { p.source.commit = '0'.repeat(40); }, 'frozen source mismatch');
rejectT2(p => { p.extra = true; }, 'evidence schema mismatch');
for (const mutate of [
  rows => rows.splice(0, 1), rows => { rows[1] = rows[0]; },
  rows => { [rows[0], rows[1]] = [rows[1], rows[0]]; },
]) rejectT2(p => mutate(p.records), 'evidence ID set or order mismatch');
for (const [id, locator, rank] of [[125, '/13', 2], [1018, '/190', 2], [1019, '/191', 3]]) {
  rejectT2(p => { p.records[0].recordLocator = locator; }, 'physical locator mismatch ID=101');
  rejectT2((p, rows) => {
    p.records[0].recordLocator = locator;
    Object.assign(p.records[0].rawFields, { ID: id, Rank: rank });
    rows[195].id = id;
    rows[195].provenance = rows[195].provenance.replace('#ID=101', '#ID=' + id);
  }, 'evidence ID set or order mismatch');
}
rejectT2(p => { p.records[1].recordLocator = '/107'; }, 'physical locator mismatch ID=201');
rejectT2(p => { p.records[0].rawFields.Rank = 3; }, 'Rank or Useable mismatch ID=101');
rejectT2(p => { p.records[0].rawFields.Useable = false; }, 'Rank or Useable mismatch ID=101');
rejectT2(p => { p.records[0].rawFields.AT_INI++; }, 'raw stats mismatch ID=101');
failsCanonical(r => r.splice(195, 1), /canonical identity set differs/);
failsCanonical(r => { [r[195], r[196]] = [r[196], r[195]]; }, /T2 pilot identity suffix mismatch$/);
failsCanonical(r => { r[195].provenance = r[196].provenance; }, /private NORMAL identity schema or provenance mismatch for 101$/);
failsCanonical(r => { r[196] = r[195]; }, /duplicate canonical Soldier identity NORMAL:101$/);
console.log('T2 pilot identity controls: PASS (Rank 2, physical rows and restored 195 identities)');

rejectT2(p => { p.records[14].recordLocator = '/26'; }, 'physical locator mismatch ID=501');

const restoredT2 = JSON.parse(t2Bytes);
assert.deepEqual(restoredT2.records.splice(5).map(r => r.rawFields.ID), [103, 104, 213, 228, 234, 304, 323, 407, 416, 501, 503, 603, 604, 618, 619, 628, 801, 808, 1003, 1012, 1100, 1108]);
assert.equal(createHash('sha256').update(pretty(restoredT2)).digest('hex'), '315e5cb0ef0fe8c9c9f9b1e07fbcd1b9b9d5910b460ac51fa25bf52e7ba45c3f');
rejectT2(p => { p.records.splice(5, 1); }, 'evidence ID set or order mismatch');
rejectT2(p => { p.records[6] = p.records[5]; }, 'evidence ID set or order mismatch');
rejectT2(p => { [p.records[5], p.records[6]] = [p.records[6], p.records[5]]; }, 'evidence ID set or order mismatch');
rejectT2(p => { p.records[5].rawFields.HP_INI++; }, 'raw stats mismatch ID=103');
failsCanonical(r => { r.splice(200, 1); }, /canonical identity set differs/);
