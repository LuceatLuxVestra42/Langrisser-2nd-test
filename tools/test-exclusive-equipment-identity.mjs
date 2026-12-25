import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateExclusiveEquipmentIdentity } from './validate-exclusive-equipment-identity.mjs';

const canonical = JSON.parse(await readFile('canonical/exclusive-equipment.v1.json', 'utf8'));
const evidence = JSON.parse(await readFile('evidence/exclusive-equipment-identity.v1.json', 'utf8'));
assert.deepEqual(validateExclusiveEquipmentIdentity({ canonical, evidence }), {
  canonicalCount: evidence.claims.claimB.records.length,
  claimAObservedCount: evidence.claims.claimA.records.length,
  claimBObservedCount: evidence.claims.claimB.records.length,
  exactMatch: evidence.claims.claimB.records.length,
  missing: 0,
  unexpected: 0,
  duplicates: 0
});

const expectFailure = (code, mutateCanonical, mutateEvidence) => {
  const c = structuredClone(canonical);
  const e = structuredClone(evidence);
  if (mutateCanonical) mutateCanonical(c);
  if (mutateEvidence) mutateEvidence(e);
  assert.throws(
    () => validateExclusiveEquipmentIdentity({ canonical: c, evidence: e }),
    error => String(error?.message).includes('[' + code + ']')
  );
};

expectFailure('CANONICAL_ID_SET_MISMATCH', x => x.records.pop());
expectFailure('CANONICAL_ID_SET_MISMATCH', x => x.records.push({ equipmentId: 999999 }));
expectFailure('CANONICAL_DUPLICATE_ID', x => { x.records[1].equipmentId = x.records[0].equipmentId; });

expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimB.records.pop(); });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimB.records.push(structuredClone(x.claims.claimB.records[0])); x.claims.claimB.records.at(-1).equipmentId = 999999; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimB.records[0].acquisitionClass = 'generic-equipment'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimB.records[0].classificationBasis = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimA.provenance.commit = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimA.provenance.path = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimA.provenance.gitBlobSha1 = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.semanticDecision.commit = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.semanticDecision.path = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.semanticDecision.gitBlobSha1 = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.semanticDecision.classification = 'generic-equipment'; });

expectFailure('CANONICAL_SCOPE_LEAKAGE', x => { x.records[0].heroId = 1; });
expectFailure('CANONICAL_SCOPE_LEAKAGE', x => { x.records[0].nameKo = '...'; });
expectFailure('CANONICAL_SCOPE_LEAKAGE', x => { x.records[0].effectText = '...'; });
expectFailure('CANONICAL_SCOPE_LEAKAGE', x => { x.records[0].releaseStatus = 'released'; });

process.stdout.write('Exclusive Equipment identity negatives: PASS (canonical/evidence set tamper, pinned provenance tamper, class tamper, and scope leakage)\n');

// Run the real stats CLI against isolated data, preserving the identity suite above.
const { spawnSync } = await import('node:child_process');
const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises');
const { tmpdir } = await import('node:os');
const { join, resolve } = await import('node:path');
const cli = resolve('tools/validate-exclusive-equipment-lv50-stats.mjs');
const paths = {
  identity: 'canonical/exclusive-equipment.v1.json',
  evidence: 'evidence/exclusive-equipment-identity.v1.json',
  owner: 'canonical/exclusive-equipment-lv50-stats.v1.json',
  proof: 'evidence/source/equipment/exclusive-equipment-lv50-stats-pilot5.v1.json'
};
const original = {};
for (const [key, path] of Object.entries(paths)) original[key] = await readFile(path, 'utf8');
const owner = JSON.parse(original.owner);
const proof = JSON.parse(original.proof);
assert.deepEqual(owner.records.map(row => [row.equipmentId, ...row.properties.map(
  ({ slot, propertyId, maxValue }) => [slot, propertyId, maxValue])]), [
  [273, [1, 2, 107], [2, 1, 437]],
  [638, [1, 2, 107], [2, 1, 437]],
  [274, [1, 5, 48], [2, 1, 583]],
  [275, [1, 3, 54], [2, 1, 583]],
  [276, [1, 5, 65], [2, 1, 364]]
]);
assert.deepEqual(proof.records.map(row => [row.rawFields.ID, row.recordLocator]),
  [[273, '/230'], [638, '/495'], [274, '/231'], [275, '/232'], [276, '/233']]);

const prefix = 'Exclusive Equipment Lv50 stats validation failed: ';
const success = 'Exclusive Equipment Lv50 stats: PASS (5 records; 10 properties)\n';
let checks = 0;
async function runCli(stderr, overrides = {}) {
  const cwd = await mkdtemp(join(tmpdir(), 'exclusive-lv50-'));
  try {
    await mkdir(join(cwd, 'canonical'));
    await mkdir(join(cwd, 'evidence/source/equipment'), { recursive: true });
    for (const [key, text] of Object.entries({ ...original, ...overrides })) {
      if (text !== null) await writeFile(join(cwd, paths[key]), text);
    }
    const result = spawnSync(process.execPath, [cli], { cwd, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, stderr ? 1 : 0, stderr || success);
    assert.equal(result.stdout, stderr ? '' : success);
    assert.equal(result.stderr, stderr);
    checks++;
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}
const json = value => JSON.stringify(value, null, 2) + '\n';
async function reject(reason, mutate) {
  const o = structuredClone(owner);
  const p = structuredClone(proof);
  mutate(o, p);
  await runCli(prefix + reason + '\n', { owner: json(o), proof: json(p) });
}

await runCli('');
await runCli('Exclusive Equipment identity validation failed [EVIDENCE_INTEGRITY_MISMATCH]: preserved predecessor evidence blob does not match its pinned content\n',
  { evidence: original.evidence + '\n', proof: null });
for (const role of ['owner', 'proof']) {
  await runCli(prefix + role + ' file missing\n', { [role]: null });
  await runCli(prefix + role + ' JSON invalid\n', { [role]: '{' });
}
await reject('owner schema mismatch', o => { o.level = 49; });
await reject('owner schema mismatch', o => { o.scope = 'General SSR'; });
await reject('owner schema mismatch', o => { o.records[0].extra = true; });
await reject('owner schema mismatch', o => { o.records[0].properties.pop(); });
await reject('owner schema mismatch', o => { delete o.records[0].properties[0].slot; });
await reject('owner schema mismatch', o => { o.records[0].properties[0].extra = 1; });
await reject('proof schema mismatch', (_, p) => { p.schemaVersion = 2; });
await reject('proof schema mismatch', (_, p) => { delete p.records[0].recordLocator; });
await reject('proof schema mismatch', (_, p) => { delete p.records[0].rawFields.Property2_ID; });
await reject('proof source pin mismatch', (_, p) => { p.sources.consumer.ref = 'main'; });
await reject('duplicate owner Equipment ID=273', o => { o.records[1].equipmentId = 273; });
await reject('owner ID set or order mismatch', o => { o.records.pop(); });
await reject('owner ID set or order mismatch', o => { [o.records[0], o.records[1]] = [o.records[1], o.records[0]]; });
await reject('owner Equipment ID is not approved Exclusive Equipment: 6', o => { o.records[0].equipmentId = 6; });
await reject('duplicate proof Equipment ID=273', (_, p) => { p.records[1].rawFields.ID = 273; });
await reject('proof Equipment ID set or order mismatch', (_, p) => { p.records.pop(); });
await reject('proof Equipment ID set or order mismatch', (_, p) => {
  p.records[0].rawFields.ID = 638;
  p.records[1].rawFields.ID = 273;
});
await reject('equipment physical locator mismatch for ID=273', (_, p) => {
  p.records[0].recordLocator = '/495';
  p.records[1].recordLocator = '/230';
});
await reject('equipment Rank mismatch for ID=273', (_, p) => { p.records[0].rawFields.Rank = 3; });
for (const value of [null, '9']) {
  await reject('equipment raw integer mismatch for ID=273', (_, p) => { p.records[0].rawFields.Property1_Value = value; });
}
await reject('proof ordered raw projection digest mismatch', (_, p) => { p.records[0].rawFields.Property1_Value++; });
await reject('proof ordered raw projection digest mismatch', (o, p) => {
  const raw = p.records[0].rawFields;
  for (const field of ['ID', 'Value', 'LevelUpValue']) {
    const a = 'Property1_' + field;
    const b = 'Property2_' + field;
    [raw[a], raw[b]] = [raw[b], raw[a]];
  }
  o.records[0].properties.reverse().forEach((property, i) => { property.slot = i + 1; });
});
await reject('owner typed Lv50 stats mismatch for ID=273', o => { o.records[0].properties.reverse(); });
for (const key of ['slot', 'propertyId', 'maxValue']) {
  await reject('owner typed Lv50 stats mismatch for ID=273', o => { o.records[0].properties[0][key]++; });
}
// Rounding 0.9 per level before multiplying by 49 would produce 53 instead of 48.
await reject('owner typed Lv50 stats mismatch for ID=274', o => { o.records[2].properties[0].maxValue = 53; });
await reject('owner proof pointer mismatch for ID=273', o => { o.records[0].provenance = o.records[1].provenance; });
await runCli(prefix + 'proof bytes mismatch\n', { proof: original.proof + '\n', owner: original.owner + '\n' });
await runCli(prefix + 'owner bytes mismatch\n', { owner: original.owner + '\n' });
assert.equal(checks, 37);
process.stdout.write('Exclusive Equipment Lv50 stats tests: PASS (' + checks + ' checks)\n');
