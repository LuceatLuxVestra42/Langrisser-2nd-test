import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { validateSoldierIdentity, readSoldier340Evidence, readPilotEvidence, readBatchEvidence, readLowTierEvidence, readT2Evidence, batchIds } from './validate-soldier-identity.mjs';
import { selectPublicSoldierIdentities } from './validate-sp-soldier-relation.mjs';
import { projectPublicSoldierBfMovePoints, validateSoldierBfMovePoints } from './validate-soldier-bf-move-points.mjs';

const read = async path => JSON.parse(await readFile(path, 'utf8'));
const [soldiers, owner, endpoints, manifest, endpointBytes, spPopulationBytes, privateIdentityBytes, soldier340Bytes, pilotBytes, batchBytes, lowTierBytes, t2Bytes, relations] = await Promise.all([
  read('canonical/soldiers.v1.json'),
  read('canonical/soldier-bf-move-points.v1.json'),
  read('evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json'),
  read('evidence/source/configdata/sp-soldier-population.source-manifest.v1.json'),
  readFile('evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json'),
  readFile('evidence/source/configdata/ConfigDataSPSoldierInfo.records-all-sp-soldiers.v1.json'),
  readFile('evidence/source/configdata/ConfigDataSoldierInfo.records-hero-15-normal-identities.v1.json'),
  readSoldier340Evidence(process.cwd()),
  readPilotEvidence(process.cwd()),
  readBatchEvidence(process.cwd()),
  readLowTierEvidence(process.cwd()),
  readT2Evidence(process.cwd()),
  read('canonical/sp-soldier-normal-relations.v1.json'),
]);
const canonical = projectPublicSoldierBfMovePoints(owner);
const args = { soldiers, canonical, endpoints, manifest, endpointSha256: createHash('sha256').update(endpointBytes).digest('hex') };
// The preserved full table was compared against the pinned Legacy blob byte source.
assert.equal(createHash('sha256').update(spPopulationBytes).digest('hex'),
  'ba41a6a37c873a5cc6196bd3135d2b656896e808741cd2b1df56a555ab888500');
const spSoldierInfo = JSON.parse(spPopulationBytes.toString('utf8'));
assert.equal(spSoldierInfo.records.length, 56);
const expectedEndpoints = spSoldierInfo.records.flatMap(({ ID, NormalSoliderId }) =>
  [['SP', ID], ['NORMAL', NormalSoliderId]]);
const endpointKeys = rows => rows.map(([variant, id]) => `${variant}:${id}`).sort();
assert.equal(new Set(endpointKeys(expectedEndpoints)).size, 112);
const requiredIds = expectedEndpoints.map(([, id]) => id);
assert.equal(new Set(requiredIds).size, 112);
for (const id of requiredIds) {
  const sourceRows = endpoints.records.filter(record => record.ID === id);
  assert.equal(sourceRows.length, 1, `pinned endpoint row must occur exactly once for ID=${id}`);
  assert.ok(Number.isFinite(sourceRows[0].BF_MovePoint), `BF_MovePoint must be explicit and finite for ID=${id}`);
}
const synthetic = { entity: 'Soldier', id: 999999, variant: 'NORMAL', provenance: 'test-only' };
const extended = { ...soldiers, records: [...soldiers.records, synthetic] };
const selectionInputs = { soldiers: extended, relations, soldierInfo: endpoints, spPopulationBytes, manifest };
const publicIdentities = selectPublicSoldierIdentities(selectionInputs);
assert.deepEqual(endpointKeys(publicIdentities.records.map(({ variant, id }) => [variant, id])),
  endpointKeys(expectedEndpoints));
assert.deepEqual(validateSoldierBfMovePoints(args), validateSoldierBfMovePoints({ ...args, soldiers: publicIdentities }));
assert.deepEqual(validateSoldierBfMovePoints({ ...args, soldiers: extended }), validateSoldierBfMovePoints(args));
assert.throws(() => validateSoldierIdentity({ canonical: extended, soldierInfo: endpoints, spPopulationBytes, privateIdentityBytes, soldier340Bytes, pilotBytes, batchBytes, lowTierBytes, t2Bytes, manifest }), /not source-derived/);

const swapped = structuredClone(relations);
swapped.records.find(row => row.spSoldierId === 5203).normalSoldierId = 216;
swapped.records.find(row => row.spSoldierId === 5216).normalSoldierId = 203;
assert.throws(() => selectPublicSoldierIdentities({ ...selectionInputs, relations: swapped }), /canonical relation set differs/);
const swappedSource = structuredClone(spSoldierInfo);
swappedSource.records.find(row => row.ID === 5203).NormalSoliderId = 216;
swappedSource.records.find(row => row.ID === 5216).NormalSoliderId = 203;
assert.throws(() => selectPublicSoldierIdentities({
  ...selectionInputs, relations: swapped, spPopulationBytes: Buffer.from(JSON.stringify(swappedSource)),
}), /preserved evidence SHA-256 mismatch/);

for (const records of [
  extended.records.filter(row => row.id !== 203),
  extended.records.map(row => row.id === 203 ? { ...row, variant: 'SP' } : row),
  [...extended.records, extended.records.find(row => row.id === 203)],
]) {
  assert.throws(() => selectPublicSoldierIdentities({ ...selectionInputs, soldiers: { ...extended, records } }),
    /NORMAL target canonical identity missing|public Soldier endpoints/);
}
const nonTarget = structuredClone(relations);
nonTarget.records.find(row => row.spSoldierId === 5203).normalSoldierId = synthetic.id;
assert.throws(() => selectPublicSoldierIdentities({ ...selectionInputs, relations: nonTarget }), /canonical relation set differs/);

const result = validateSoldierBfMovePoints(args);

// General owner acceptance: the validator accepts the complete current source-backed fact set.
assert.equal(result.canonicalCount, requiredIds.length);
assert.equal(result.fieldCoverage, requiredIds.length);

// Exact full-population scope: canonical IDs must match the current admitted, source-backed target.
const assertCurrentMigrationScope = records => {
  const actualIds = records.map(record => record.soldierId);
  const actualIdSet = new Set(actualIds);
  assert.equal(actualIds.length, actualIdSet.size, 'canonical migration scope must not contain duplicate IDs');
  assert.equal(actualIds.length, requiredIds.length, 'canonical migration scope must have the exact target count');
  for (const id of requiredIds) {
    assert.equal(actualIdSet.has(id), true, `canonical migration scope is missing Soldier ID=${id}`);
  }
};
assertCurrentMigrationScope(canonical.records);

for (const record of canonical.records) {
  const sourceRow = endpoints.records.find(row => row.ID === record.soldierId);
  assert.equal(record.bfMovePoint, sourceRow.BF_MovePoint, `canonical/source field parity for ID=${record.soldierId}`);
  assert.equal(record.provenance, `${manifest.artifacts.soldierInfoEndpoints.repoPreservedPath}#ID=${record.soldierId}/BF_MovePoint`);
}

// The former canonical-outside positive fixture was specific to partial migration.
// The full current target has no eligible outside fixture; owner acceptance above uses
// the actual complete population. These independent mutations exercise exact scope rejection.
assert.throws(() => assertCurrentMigrationScope(canonical.records.slice(1)), /target count/);
const duplicatedPopulation = [...canonical.records, structuredClone(canonical.records[0])];
assert.throws(() => assertCurrentMigrationScope(duplicatedPopulation), /duplicate IDs/);
const extraRecord = { ...structuredClone(canonical.records[0]), soldierId: 9999 };
assert.throws(() => assertCurrentMigrationScope([...canonical.records, extraRecord]), /target count/);
const substitutedPopulation = [...canonical.records.slice(1), extraRecord];
assert.throws(() => assertCurrentMigrationScope(substitutedPopulation), /target count|missing Soldier ID/);

// Owner-validator negative cases.
const withRecords = records => ({ ...canonical, records });
assert.throws(() => validateSoldierBfMovePoints({ ...args, canonical: withRecords([...canonical.records, structuredClone(canonical.records[0])]) }), /duplicate canonical Soldier ID/);
assert.throws(() => validateSoldierBfMovePoints({ ...args, canonical: withRecords([{ ...canonical.records[0], soldierId: 9999 }]) }), /not admitted by Soldier identity owner/);
assert.throws(() => validateSoldierBfMovePoints({ ...args, canonical: withRecords([{ ...canonical.records[0], bfMovePoint: 4 }]) }), /differs from pinned source/);
assert.throws(() => validateSoldierBfMovePoints({ ...args, canonical: withRecords([{ ...canonical.records[0], provenance: 'evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json#ID=115/MoveType' }]) }), /provenance locator mismatch/);
assert.throws(() => validateSoldierBfMovePoints({ ...args, endpointSha256: '0'.repeat(64) }), /evidence hash mismatch/);
assert.throws(() => validateSoldierBfMovePoints({ ...args, manifest: { ...manifest, source: { ...manifest.source, commit: '0'.repeat(40) } } }), /repository\/commit mismatch/);

process.stdout.write(`Soldier BF_MovePoint pinned public endpoints and separate registration guard: PASS (${result.canonicalCount}/${requiredIds.length})\\n`);

const serialize = value => JSON.stringify(value, null, 2) + '\n';
const publicBytes = Buffer.from(serialize(canonical));
assert.equal(publicBytes.length, 21586);
assert.equal(createHash('sha256').update(publicBytes).digest('hex'),
  'bffcb25b750538d4e00118a5dfb3e015da02d4eed734158120481cd39c05967f');
const proofPath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-move-points-internal-pilot.v1.json';
const proofBytes = await readFile(proofPath);
const proof = JSON.parse(proofBytes);
assert.equal(proofBytes.length, 1006);
assert.deepEqual(owner.internalNormal.records.slice(0,5).map(r => [r.soldierId, r.bfMovePoint]),
  [[102, 3], [105, 3], [112, 3], [302, 5], [403, 5]]);

// A fresh input directory per CLI case keeps byte-only mutations independent.
const batchPath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-move-points-internal-first65.v1.json';
const batch = JSON.parse(await readFile(batchPath));
assert.equal(owner.internalNormal.records.length, 110);
assert.deepEqual(owner.internalNormal.records.slice(5,70).map(r => r.soldierId), batch.records.map(r => r.rawFields.ID));
const finalPath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-normal-bf-move-points-internal-final40.v1.json';
const final = JSON.parse(await readFile(finalPath));
assert.deepEqual(owner.internalNormal.records.slice(70).map(r => r.soldierId), final.records.map(r => r.rawFields.ID));
const cli = resolve('tools/validate-soldier-bf-move-points.mjs');
async function runCase(expected, mutate) {
  const root = await mkdtemp(join(tmpdir(), 'soldier-move-'));
  try {
    const copy = structuredClone({ owner, proof, batch, final, soldiers });
    mutate(copy);
    await mkdir(join(root, 'canonical'));
    await mkdir(join(root, 'evidence/source/configdata'), { recursive: true });
    await writeFile(join(root, 'canonical/soldiers.v1.json'), serialize(copy.soldiers));
    await writeFile(join(root, 'canonical/soldier-bf-move-points.v1.json'), serialize(copy.owner));
    await writeFile(join(root, manifest.artifacts.soldierInfoEndpoints.repoPreservedPath), endpointBytes);
    await writeFile(join(root, 'evidence/source/configdata/sp-soldier-population.source-manifest.v1.json'), serialize(manifest));
    if (copy.proof) await writeFile(join(root, proofPath), serialize(copy.proof) + (copy.suffix ?? ''));
    if (copy.batch) await writeFile(join(root, batchPath), serialize(copy.batch) + (copy.batchSuffix ?? ''));
    if (copy.final) await writeFile(join(root, finalPath), serialize(copy.final) + (copy.finalSuffix ?? ''));
    const run = spawnSync(process.execPath, [cli], { cwd: root, encoding: 'utf8' });
    assert.equal(run.status, expected ? 1 : 0, run.stderr);
    assert.equal(run.stderr, expected ? 'Soldier BF_MovePoint validation failed: ' + expected + '\n' : '');
    assert.equal(run.stdout, expected ? '' :
      'Soldier BF_MovePoint: PASS (112 canonical records; 112 preserved endpoints)\\nInternal NORMAL BF_MovePoint: PASS (110 records)\n');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
await runCase(null, () => {});
await runCase('internalNormal missing', x => delete x.owner.internalNormal);
await runCase('internalNormal schema mismatch', x => x.owner.internalNormal.schemaVersion = 2);
await runCase('owner keys or order mismatch', x => x.owner.extra = {});
await runCase('internal evidence missing', x => delete x.proof);
await runCase('internal frozen source mismatch', x => x.proof.source.commit = '0'.repeat(40));
for (const [a, b] of [[0, 1], [1, 0], [3, 4], [4, 3]]) {
  const { ID, BF_MovePoint } = proof.records[a].rawFields;
  assert.equal(BF_MovePoint, proof.records[b].rawFields.BF_MovePoint);
  await runCase('internal physical locator mismatch for ID=' + ID,
    x => x.proof.records[a].recordLocator = proof.records[b].recordLocator);
}
await runCase('internal BF_MovePoint missing for ID=102', x => delete x.proof.records[0].rawFields.BF_MovePoint);
await runCase('internal frozen value mismatch for ID=102', x => {
  x.proof.records[0].rawFields.BF_MovePoint = x.owner.internalNormal.records[0].bfMovePoint = 4;
});
await runCase('internal provenance mismatch for ID=102',
  x => x.owner.internalNormal.records[0].provenance = owner.internalNormal.records[1].provenance);
await runCase('internal canonical value mismatch for ID=102', x => x.owner.internalNormal.records[0].bfMovePoint = 4);
await runCase('unique NORMAL identity required for ID=102', x => x.soldiers.records.find(r => r.id === 102).variant = 'SP');
await runCase('unique NORMAL identity required for ID=102', x => x.soldiers.records.push(soldiers.records.find(r => r.id === 102)));
for (const mutate of [rows => rows.splice(1, 1), rows => rows[1] = rows[0], rows => rows.reverse()]) {
  await runCase('internal evidence ID set or order mismatch', x => mutate(x.proof.records));
  await runCase('internalNormal ID set or order mismatch', x => mutate(x.owner.internalNormal.records));
}
// Coordinated substitutions fail at the proof set. Owner-only ones reach the separate canonical check.
for (const [id, locator, value] of [[115, '/9', 3], [5115, '/766', 3], [515, '/120', 4], [999999, '/2', 3]]) {
  const replace = x => Object.assign(x.owner.internalNormal.records[0], { soldierId: id, bfMovePoint: value });
  await runCase('internalNormal ID set or order mismatch', replace);
  await runCase('internal evidence ID set or order mismatch', x => {
    replace(x);
    x.proof.records[0] = { recordLocator: locator, rawFields: { ID: id, BF_MovePoint: value } };
  });
}
await runCase('internal evidence bytes mismatch', x => x.suffix = '\n');
await runCase('public projection bytes mismatch', x => x.owner.records.reverse());
await runCase('public projection bytes mismatch', x => x.owner.records.splice(0, 1));
await runCase('canonical BF_MovePoint differs from pinned source for ID=115', x => x.owner.records[0].bfMovePoint = 4);
await runCase('first65 internal evidence missing', x => delete x.batch);
await runCase('first65 internal physical locator mismatch for ID=100', x => x.batch.records[0].recordLocator = '/1');
await runCase('first65 internal evidence ID set or order mismatch', x => { x.batch.records[64].rawFields.ID = 427; x.owner.internalNormal.records[69].soldierId = 427; });
await runCase('first65 internalNormal ID set or order mismatch', x => x.owner.internalNormal.records[69].soldierId = 427);
await runCase('internalNormal ID set or order mismatch', x => x.owner.internalNormal.records.splice(69,1));
await runCase('first65 internal provenance mismatch for ID=100', x => x.owner.internalNormal.records[5].provenance = x.owner.internalNormal.records[6].provenance);
await runCase('first65 internal canonical value mismatch for ID=100', x => x.owner.internalNormal.records[5].bfMovePoint = 5);
await runCase('first65 internal evidence bytes mismatch', x => x.batchSuffix = '\n');
await runCase('final40 internal evidence missing', x => delete x.final);
const row502 = final.records.findIndex(r => r.rawFields.ID === 502);
const row515 = final.records.findIndex(r => r.rawFields.ID === 515);
assert.equal(final.records[row515].rawFields.BF_MovePoint, 4);
assert.equal(owner.internalNormal.records[70+row515].bfMovePoint, 4);
await runCase('final40 internal physical locator mismatch for ID=502', x => x.final.records[row502].recordLocator = '/115');
await runCase('final40 internal frozen value mismatch for ID=515', x => x.final.records[row515].rawFields.BF_MovePoint = 3);
await runCase('final40 internal canonical value mismatch for ID=515', x => x.owner.internalNormal.records[70+row515].bfMovePoint = 3);
await runCase('final40 internal evidence ID set or order mismatch', x => { x.final.records[0].rawFields.ID=426; x.owner.internalNormal.records[70].soldierId=426; });
await runCase('final40 internalNormal ID set or order mismatch', x => x.owner.internalNormal.records[70].soldierId=426);
await runCase('final40 internal evidence ID set or order mismatch', x => x.final.records.pop());
await runCase('internalNormal ID set or order mismatch', x => x.owner.internalNormal.records.pop());
await runCase('final40 internal provenance mismatch for ID=427', x => x.owner.internalNormal.records[70].provenance = `${finalPath}#/records/70/rawFields/BF_MovePoint`);
await runCase('final40 internal provenance mismatch for ID=427', x => x.owner.internalNormal.records[70].provenance = `${batchPath}#/records/0/rawFields/BF_MovePoint`);
await runCase('final40 internal evidence bytes mismatch', x => x.finalSuffix = '\n');
await runCase('first65 owner bytes mismatch', x => { const r=x.owner.internalNormal.records[5]; x.owner.internalNormal.records[5] = { bfMovePoint:r.bfMovePoint, soldierId:r.soldierId, provenance:r.provenance }; });
process.stdout.write('Internal NORMAL BF_MovePoint isolated CLI checks: PASS (110 records)\n');
