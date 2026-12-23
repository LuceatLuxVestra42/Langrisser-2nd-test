import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { appendFile, copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { loadAndValidateSoldierIdentity, privateNormalIdentityEvidencePath, soldier340EvidencePath, pilotEvidencePath, batchEvidencePath, lowTierEvidencePath, t2EvidencePath } from './validate-soldier-identity.mjs';
import { validateSoldierProvenance } from './validate-soldier-provenance.mjs';

const paths = [
  'canonical/soldiers.v1.json',
  privateNormalIdentityEvidencePath,
  soldier340EvidencePath,
  pilotEvidencePath,
  batchEvidencePath,
  lowTierEvidencePath,
  t2EvidencePath,
  'canonical/sp-soldier-normal-relations.v1.json',
  'canonical/sp-soldier-base-stats.v1.json',
  'canonical/sp-soldier-localizations-ko.v1.json',
  'evidence/source/configdata/ConfigDataSoldierInfo.records-identity-115.v1.json',
  'evidence/source/configdata/ConfigDataSPSoldierInfo.record-5115.v1.json',
  'evidence/source/configdata/ConfigDataSPSoldierInfo.records-all-sp-soldiers.v1.json',
  'evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json',
  'evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-base-stats.v1.json',
  'evidence/source/configdata/soldier-identity-115.source-manifest.v1.json',
  'evidence/source/configdata/sp-soldier-population.source-manifest.v1.json',
  'evidence/source/configdata/sp-soldier-base-stats.source-manifest.v1.json',
];

const makeCopy = async () => {
  const root = await mkdtemp(resolve(tmpdir(), 'soldier-provenance-'));
  for (const path of paths) {
    const target = resolve(root, path);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(resolve(path), target);
  }
  return root;
};
const editJson = async (root, path, edit) => {
  const full = resolve(root, path);
  const json = JSON.parse(await readFile(full, 'utf8'));
  edit(json);
  await writeFile(full, `${JSON.stringify(json, null, 2)}\n`);
};
const expectRejected = async (edit, pattern) => {
  const root = await makeCopy();
  try {
    await edit(root);
    await assert.rejects(validateSoldierProvenance(root), pattern);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
};

const current = await validateSoldierProvenance();
assert.equal(current.t2Count, 27);
assert.equal(current.lowTierCount, 12);
assert.equal(current.identityCount, 222);
assert.equal((await loadAndValidateSoldierIdentity()).totalIdentityCount, 222);
for (const [label, edit, reason] of [
  ['missing', path => rm(path), /NORMAL 340 evidence missing/],
  ['trailing JSON space', path => appendFile(path, ' '), /NORMAL 340 evidence SHA-256 mismatch/],
]) {
  const root = await makeCopy();
  try {
    await edit(resolve(root, soldier340EvidencePath));
    for (const validate of [loadAndValidateSoldierIdentity, validateSoldierProvenance]) {
      await assert.rejects(validate(root), reason);
      console.log(`${validate.name}: rejected ${label} (${reason.source})`);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
for (const [edit, reason] of [
  [path => rm(path), /T3 pilot evidence missing/],
  [path => appendFile(path, ' '), /T3 pilot evidence SHA-256 mismatch/],
]) {
  const root = await makeCopy();
  try {
    await edit(resolve(root, pilotEvidencePath));
    for (const validate of [loadAndValidateSoldierIdentity, validateSoldierProvenance]) {
      await assert.rejects(validate(root), reason);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
for (const [edit, reason] of [
  [path => rm(path), /T3 batch evidence missing/],
  [path => appendFile(path, ' '), /T3 batch evidence SHA-256 mismatch/],
]) {
  const root = await makeCopy();
  try {
    await edit(resolve(root, batchEvidencePath));
    for (const validate of [loadAndValidateSoldierIdentity, validateSoldierProvenance]) await assert.rejects(validate(root), reason);
  } finally { await rm(root, { recursive: true, force: true }); }
}
for (const [edit, reason] of [
  [path => rm(path), /Low-tier pilot evidence missing/],
  [path => appendFile(path, ' '), /Low-tier pilot evidence SHA-256 mismatch/],
]) {
  const root = await makeCopy();
  try {
    await edit(resolve(root, lowTierEvidencePath));
    for (const validate of [loadAndValidateSoldierIdentity, validateSoldierProvenance]) await assert.rejects(validate(root), reason);
  } finally { await rm(root, { recursive: true, force: true }); }
}
for (const [edit, reason] of [
  [path => rm(path), /T2 pilot evidence missing/],
  [path => appendFile(path, ' '), /T2 pilot evidence SHA-256 mismatch/],
]) {
  const root = await makeCopy();
  try {
    await edit(resolve(root, t2EvidencePath));
    for (const validate of [loadAndValidateSoldierIdentity, validateSoldierProvenance]) await assert.rejects(validate(root), reason);
  } finally { await rm(root, { recursive: true, force: true }); }
}
const tamperedRoot = await makeCopy();
try {
  await editJson(tamperedRoot, privateNormalIdentityEvidencePath, doc => {
    doc.records[0].recordLocator = '/162';
    doc.preservedSha256 = createHash('sha256').update(JSON.stringify(doc)).digest('hex');
  });
  const mismatch = /preserved evidence SHA-256 mismatch.*hero-15-normal-identities/;
  await assert.rejects(loadAndValidateSoldierIdentity(tamperedRoot), mismatch);
  await assert.rejects(validateSoldierProvenance(tamperedRoot), mismatch);
} finally {
  await rm(tamperedRoot, { recursive: true, force: true });
}

const canonical = JSON.parse(await readFile(resolve('canonical/soldiers.v1.json'), 'utf8'));
assert.equal(canonical.records.find(row => row.variant === 'SP' && row.id === 5115)?.provenance,
  'evidence/source/configdata/ConfigDataSPSoldierInfo.records-all-sp-soldiers.v1.json#ID=5115/ID');
assert.equal(canonical.records.find(row => row.variant === 'NORMAL' && row.id === 115)?.provenance,
  'evidence/source/configdata/ConfigDataSoldierInfo.records-identity-115.v1.json#ID=115');

await expectRejected(root => editJson(root, 'canonical/soldiers.v1.json', json => {
  json.records.find(row => row.variant === 'SP' && row.id === 5115).provenance =
    'evidence/source/configdata/ConfigDataSoldierInfo.records-identity-115.v1.json#ID=5115';
}), /SP identity provenance mismatch for 5115/);
await expectRejected(root => editJson(root,
  'evidence/source/configdata/ConfigDataSPSoldierInfo.records-all-sp-soldiers.v1.json',
  json => { json.records = json.records.filter(row => row.ID !== 5115); }),
/preserved evidence SHA-256 mismatch/);
await expectRejected(async root => {
  const { unlink } = await import('node:fs/promises');
  await unlink(resolve(root, 'evidence/source/configdata/ConfigDataSoldierInfo.records-identity-115.v1.json'));
}, /referenced evidence artifact missing/);
await expectRejected(root => editJson(root,
  'evidence/source/configdata/ConfigDataSPSoldierInfo.records-all-sp-soldiers.v1.json',
  json => { json.records.find(row => row.ID === 5115).NormalSoliderId = 114; }),
/preserved evidence SHA-256 mismatch/);
await expectRejected(root => editJson(root,
  'evidence/source/configdata/sp-soldier-population.source-manifest.v1.json',
  json => { json.artifacts.soldierInfoEndpoints.repoPreservedPath = '../missing.json'; }),
/endpoint artifact path mismatch/);
await expectRejected(root => editJson(root,
  'canonical/sp-soldier-normal-relations.v1.json',
  json => { json.records.find(row => row.spSoldierId === 5115).normalSoldierId = 114; }),
/relation NORMAL target is dangling|canonical relation set differs from explicit source fields/);

process.stdout.write('Soldier provenance negatives: PASS (missing historical artifact; changed preserved relation source; invalid manifest path; canonical endpoint mismatch; private locator and in-file hash tampering)\\n');
