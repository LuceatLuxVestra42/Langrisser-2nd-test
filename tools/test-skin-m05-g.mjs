import assert from 'node:assert/strict';
import { loadM05GInputs, loadNativeSkinAssets, loadDirectNativeSkinAssets, loadFinalNativeSkinAssets, loadMixedNativeSkinAssets, loadMixedNativeFirst65Assets, loadMixedNativeSecond65Assets, loadMixedNativeThird65Assets, loadMixedNativeFinal16Assets, loadAlternateBustAssets, loadAlternateBustRepeat65Assets, loadAlternateBustResidual18Assets, loadLegacyReceiptPilot5Assets, loadLegacyReceiptRepeat18Assets, loadLegacyReceiptNoAltPilot5Assets, loadLegacyReceiptNoAltRepeat29Assets, loadModernChangeCharsPilot5Assets, loadLegacyAltBgPilot3Assets, loadLegacyAltNoBgRepeat2Assets, loadSpecialNonSkinPilot2Assets, loadSpecialNullAltBgPilot2Assets, loadModernAltNoBgPilot1Assets, validateM05GData } from './validate-skin-m05-g.mjs';
import { generateSkinM05G } from './generate-skin-m05-g.mjs';
import { constants } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const input = await loadM05GInputs();
const baselineResult = validateM05GData(input);
assert.equal(baselineResult.status, 'PASS');
assert.equal(baselineResult.frozen, 4);
assert.ok(baselineResult.composed >= 5, 'composed Consumer must retain the Frozen + M05-C baseline');
assert.ok(baselineResult.assets >= 5, 'Asset Registry must retain the M04 + M05-D baseline');
assert.ok(baselineResult.published >= 5, 'publication must retain the M04 + M05-E baseline');
for (const row of input.assetRegistry.records.filter((row) => [102, 103, 104, 105, 601].includes(row.skinId))) {
  assert.equal(row.admissionStatus, 'APPROVED', `M04/M05 baseline Asset ${row.skinId} must remain approved`);
}
for (const row of input.publication.approvals.filter((row) => [102, 103, 104, 105, 601].includes(row.skinId))) {
  assert.equal(row.status, 'APPROVED', `M04/M05 baseline Publication ${row.skinId} must remain approved`);
}
for (const skinId of [102, 103, 104, 105, 601]) {
  assert.ok(input.publicConsumer.skins.some((row) => row.skinId === skinId), `baseline public Consumer ${skinId} must remain`);
  assert.ok(input.publicAssets.assets.some((row) => row.skinId === skinId), `baseline public URL ${skinId} must remain`);
}
assert.equal(input.publicAssets.assets.find((row) => row.skinId === 601).imageUrl, './assets/skin-admissions/m05-d/skin-601.webp');
const generatedBefore = await Promise.all([
  readFile('generated/skin-consumer-composed-m05-g.v1.json', 'utf8'),
  readFile('generated/skin-consumer-public-m05-g.v1.json', 'utf8'),
  readFile('generated/skin-assets-public-m05-g.v1.json', 'utf8'),
]);
await generateSkinM05G();
const generatedAfter = await Promise.all([
  readFile('generated/skin-consumer-composed-m05-g.v1.json', 'utf8'),
  readFile('generated/skin-consumer-public-m05-g.v1.json', 'utf8'),
  readFile('generated/skin-assets-public-m05-g.v1.json', 'utf8'),
]);
assert.deepEqual(generatedAfter, generatedBefore, 'same inputs must produce byte-identical projections');
const rejects = (mutate, pattern) => {
  const value = structuredClone(input); mutate(value); assert.throws(() => validateM05GData(value), pattern);
};
rejects((v) => v.composed.skins.push(v.composed.skins[0]), /does not match Owner inputs/);
rejects((v) => { v.composed.skins[0].heroId = 999; }, /does not match Owner inputs/);
rejects((v) => { v.admissions.admissions[0].order.records[0].sourceOrder = 2; }, /strictly equal|duplicate Source Order|does not match Owner inputs/);
rejects((v) => { v.assetRegistry.records.push(v.assetRegistry.records[0]); }, /duplicate Asset Registry/);
rejects((v) => { v.publication.approvals.pop(); }, /Public Consumer is not Semantic/);
rejects((v) => { v.publication.approvals[0].approvedUrl = v.publication.approvals[1].approvedUrl; }, /URL/);
rejects((v) => { v.publication.approvals.find((row) => row.skinId === 601).approvedUrl = './../assets/skins/skin-601.webp'; }, /supported Asset paths|URL/);
rejects((v) => { v.publication.approvals.find((row) => row.skinId === 601).approvedUrl = './assets/skins/skin-601.webp'; }, /differs from admitted Asset path/);
rejects((v) => { v.publication.approvals.find((row) => row.skinId === 601).approvedUrl = 'https://example.invalid/skin-601.webp'; }, /supported Asset paths|URL/);
rejects((v) => { v.assetRegistry.records[0].admissionStatus = 'PROPOSED'; }, /APPROVED/);
rejects((v) => { v.actualAssetDigests[102] = '0'.repeat(64); }, /Asset hash mismatch/);
rejects((v) => { v.frozenIdentity.records.push(v.frozenIdentity.records[0]); }, /Frozen scope drift/);
rejects((v) => { v.m03Consumer.skins[0].sourceOrder = 99; }, /M03 frozen public consumer changed/);
rejects((v) => { v.publicConsumer.skins[0].skinId = 601; }, /Public Consumer is not Semantic/);
rejects((v) => { v.admissions.admissions[0].status = 'REVIEW'; }, /does not match Owner inputs/);
process.stdout.write('M05-G failure controls: PASS (14 isolated mutations; frozen/public boundaries, manifest paths and approval intersection)\n');

assert.equal(baselineResult.assets, 11);
assert.equal(baselineResult.published, 11);
assert.equal(baselineResult.sourceOnlyAssets, 517);
const editNativeEvidence = (fn) => (value) => {
  const doc = JSON.parse(value.nativeSkinEvidenceText);
  fn(doc);
  value.nativeSkinEvidenceText = JSON.stringify(doc);
};
rejects((v) => { v.assetRegistry.sourceOnlyRecords[0].skinId = 401; }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[0].assetEvidence = '../other.json'; }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.records.push({ ...v.assetRegistry.sourceOnlyRecords[0] }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.admissions.admissions.push({ skinId: 499, status: 'REVIEW' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publication.approvals.push({ skinId: 499, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.composed.skins.push({ skinId: 499 }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets.push({ skinId: 499 }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-type4-pilot5/skin-499.webp'; },
  /native skin source-only public path exposure/);
rejects(editNativeEvidence((d) => { d.records[0].encodedType = 3; }), /native skin encoded type 301/);
rejects(editNativeEvidence((d) => { d.records[0].skinId = d.records[1].skinId; }), /native skin evidence ID order/);
rejects(editNativeEvidence((d) => { d.records[0].skinResourceId = 401; }), /native skin owner\/order\/resource 301/);
rejects(editNativeEvidence((d) => { d.records[0].sourcePath = '../skin-301.webp'; }), /native skin exact source path 301/);
rejects(editNativeEvidence((d) => { d.records[0].decode.alphaExtrema = [255, 255]; }), /native skin recorded alpha 301/);
rejects(editNativeEvidence((d) => { d.publicationApproved = true; }), /native skin source-only evidence boundary/);
rejects((v) => { v.nativeSkinAssets[301].alphaChannel = false; }, /native skin WebP alpha 301/);
rejects((v) => { v.nativeSkinAssets[301].sha256 = '0'.repeat(64); }, /native skin exact image identity 301/);
rejects((v) => { v.nativeSkinAssets[499] = structuredClone(v.nativeSkinAssets[402]); }, /native skin WebP canvas 499/);
rejects((v) => {
  const doc = JSON.parse(v.nativeSkinEvidenceText);
  doc.records[0].transfer.image.sha256 = '0'.repeat(64);
  v.nativeSkinAssets[301].sha256 = '0'.repeat(64);
  v.nativeSkinEvidenceText = JSON.stringify(doc);
}, /native skin exact evidence SHA-256/);

const fixture = await mkdtemp(join(tmpdir(), 'native-skin-type4-'));
const nativeDir = 'assets/skin-admissions/native-type4-pilot5';
const fixtureDir = join(fixture, nativeDir);
try {
  await mkdir(fixtureDir, { recursive: true });
  for (const skinId of Object.keys(input.nativeSkinAssets)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(nativeDir, name), join(fixtureDir, name));
  }
  assert.deepEqual(await loadNativeSkinAssets(fixture), input.nativeSkinAssets);
  const extra = join(fixtureDir, 'skin-999999.webp');
  await copyFile(join(fixtureDir, 'skin-301.webp'), extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadNativeSkinAssets(fixture), /native skin source file inventory/);
  await rm(extra);
  const compact = join(fixtureDir, 'skin-499.webp');
  await rm(compact);
  await assert.rejects(loadNativeSkinAssets(fixture), /native skin source file inventory/);
  await symlink(join(fixtureDir, 'skin-301.webp'), compact);
  await assert.rejects(loadNativeSkinAssets(fixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(fixture, { recursive: true, force: true });
}
process.stdout.write('M05-G native skin source-only failure controls: PASS (21 isolated cases)\n');

const editDirectEvidence = (fn) => (value) => {
  const doc = JSON.parse(value.directNativeSkinEvidenceText);
  fn(doc);
  value.directNativeSkinEvidenceText = JSON.stringify(doc);
};
const directRows = (v) => v.assetRegistry.sourceOnlyRecords;
rejects((v) => { directRows(v).pop(); }, /native skin source-only registry and ID order/);
rejects((v) => { directRows(v).push({ ...directRows(v).at(-1), skinId: 999999 }); }, /native skin source-only registry and ID order/);
rejects((v) => { directRows(v)[5] = directRows(v)[0]; }, /native skin source-only registry and ID order/);
rejects((v) => { directRows(v)[5].assetEvidence = directRows(v)[0].assetEvidence; }, /native skin source-only registry and ID order/);
rejects(editDirectEvidence((d) => {
  const a = d.records.findIndex((row) => row.skinId === 899);
  [d.records[a], d.records[a + 1]] = [d.records[a + 1], d.records[a]];
}), /native skin evidence ID order/);
rejects(editDirectEvidence((d) => { d.records.find((r) => r.skinId === 1205).sourceOrder = 2; }), /native skin owner\/order\/resource 1205/);
rejects(editDirectEvidence((d) => { d.records[0].encodedType = 3; }), /native skin encoded type 501/);
rejects(editDirectEvidence((d) => { d.records[0].skinResourceId = 502; }), /native skin owner\/order\/resource 501/);
rejects(editDirectEvidence((d) => { d.records[0].sourcePath = './assets/skin-admissions/native-type4-direct65/skin-501.webp'; }),
  /native skin exact source path 501/);
rejects(editDirectEvidence((d) => { d.records[0].decode.alphaExtrema = [255, 255]; }), /native skin recorded alpha 501/);
rejects((v) => { v.directNativeSkinAssets[501].sha256 = '0'.repeat(64); }, /native skin exact image identity 501/);
rejects((v) => { v.nativeSkinAssets[499].sha256 = v.directNativeSkinAssets[501].sha256; }, /native skin exact image identity 499/);
rejects((v) => { v.nativeSkinEvidenceText += ' '; }, /native skin exact evidence SHA-256/);
rejects((v) => { v.directNativeSkinEvidenceText += ' '; }, /native skin exact evidence SHA-256/);
rejects((v) => { v.publication.approvals.push({ skinId: 501, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-type4-direct65/skin-501.webp'; },
  /native skin source-only public path exposure/);

const directFixture = await mkdtemp(join(tmpdir(), 'native-skin-type4-direct65-'));
const directDir = 'assets/skin-admissions/native-type4-direct65';
const directFixtureDir = join(directFixture, directDir);
try {
  await mkdir(directFixtureDir, { recursive: true });
  for (const skinId of Object.keys(input.directNativeSkinAssets)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(directDir, name), join(directFixtureDir, name));
  }
  assert.deepEqual(await loadDirectNativeSkinAssets(directFixture), input.directNativeSkinAssets);
  const extra = join(directFixtureDir, 'skin-999999.webp');
  await copyFile(join(directFixtureDir, 'skin-501.webp'), extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadDirectNativeSkinAssets(directFixture), /native skin source file inventory/);
  await rm(extra);
  const first = join(directFixtureDir, 'skin-501.webp');
  await rm(first);
  await assert.rejects(loadDirectNativeSkinAssets(directFixture), /native skin source file inventory/);
  await symlink(join(directFixtureDir, 'skin-502.webp'), first);
  await assert.rejects(loadDirectNativeSkinAssets(directFixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(directFixture, { recursive: true, force: true });
}
process.stdout.write('M05-G direct native skin source-only failure controls: PASS (19 isolated cases)\n');

const editFinalEvidence = (edit) => (value) => {
  const doc = JSON.parse(value.finalNativeSkinEvidenceText);
  edit(doc);
  value.finalNativeSkinEvidenceText = JSON.stringify(doc);
};
rejects((v) => { v.assetRegistry.sourceOnlyRecords.pop(); }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[70] = v.assetRegistry.sourceOnlyRecords[5]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[70].assetEvidence = v.assetRegistry.sourceOnlyRecords[5].assetEvidence; },
  /native skin source-only registry and ID order/);
rejects(editFinalEvidence((doc) => { [doc.records[0], doc.records[1]] = [doc.records[1], doc.records[0]]; }), /native skin evidence ID order/);
rejects(editFinalEvidence((doc) => { doc.records[0].encodedType = 3; }), /native skin encoded type 5505/);
rejects(editFinalEvidence((doc) => { doc.records[0].sourceOrder = 1 + doc.records[0].sourceOrder; }), /native skin owner\/order\/resource 5505/);
rejects(editFinalEvidence((doc) => { doc.records[0].skinResourceId = 5602; }), /native skin owner\/order\/resource 5505/);
rejects(editFinalEvidence((doc) => { doc.records[0].sourcePath = '../skin-5505.webp'; }), /native skin exact source path 5505/);
rejects(editFinalEvidence((doc) => { doc.records[0].decode.alphaExtrema = [255, 255]; }), /native skin recorded alpha 5505/);
rejects((v) => { v.finalNativeSkinAssets[5505].sha256 = '0'.repeat(64); }, /native skin exact image identity 5505/);
rejects((v) => { delete v.finalNativeSkinAssets[5505]; }, /native skin actual ID inventory/);
rejects((v) => { v.finalNativeSkinEvidenceText += ' '; }, /native skin exact evidence SHA-256/);
rejects((v) => { v.directNativeSkinAssets[501].sha256 = '0'.repeat(64); }, /native skin exact image identity 501/);
rejects((v) => { v.nativeSkinEvidenceText += ' '; }, /native skin exact evidence SHA-256/);
rejects((v) => { v.publication.approvals.push({ skinId: 5505, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-type4-direct49/skin-5505.webp'; },
  /native skin source-only public path exposure/);

const finalFixture = await mkdtemp(join(tmpdir(), 'native-skin-type4-direct49-'));
const finalDir = 'assets/skin-admissions/native-type4-direct49';
const finalFixtureDir = join(finalFixture, finalDir);
try {
  await mkdir(finalFixtureDir, { recursive: true });
  for (const skinId of Object.keys(input.finalNativeSkinAssets)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(finalDir, name), join(finalFixtureDir, name));
  }
  assert.deepEqual(await loadFinalNativeSkinAssets(finalFixture), input.finalNativeSkinAssets);
  const extra = join(finalFixtureDir, 'skin-999999.webp');
  await copyFile(join(finalFixtureDir, 'skin-5505.webp'), extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadFinalNativeSkinAssets(finalFixture), /native skin source file inventory/);
  await rm(extra);
  const first = join(finalFixtureDir, 'skin-5505.webp');
  await rm(first);
  await assert.rejects(loadFinalNativeSkinAssets(finalFixture), /native skin source file inventory/);
  await symlink(join(finalFixtureDir, 'skin-5602.webp'), first);
  await assert.rejects(loadFinalNativeSkinAssets(finalFixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(finalFixture, { recursive: true, force: true });
}
process.stdout.write('M05-G final direct-native type4 source-only failure controls: PASS (19 isolated cases)\n');

const editMixedEvidence = (mutate) => (input) => {
  const proof = JSON.parse(input.mixedNativeSkinEvidenceText);
  mutate(proof);
  input.mixedNativeSkinEvidenceText = JSON.stringify(proof);
};
const mixedProof = JSON.parse(input.mixedNativeSkinEvidenceText);
assert.deepEqual(mixedProof.records.map((row) => row.skinId), [302, 403, 406, 803, 805]);
assert.deepEqual(mixedProof.records.map((row) => row.rawAcquisition), [{}, {}, {}, { GetPathType: 2 }, { GetPathType: 2 }]);
assert.ok(mixedProof.records[0].jobModelResourceIds.includes(3021));
rejects((v) => { v.assetRegistry.sourceOnlyRecords[119] = v.assetRegistry.sourceOnlyRecords[0]; }, /native skin source-only registry and ID order/);
rejects(editMixedEvidence((d) => { d.records[0].rawAcquisition.GetPathType = null; }), /mixed skin raw GetPathType 302/);
rejects(editMixedEvidence((d) => { d.records[0].rawAcquisition.GetPathType = 0; }), /mixed skin raw GetPathType 302/);
rejects(editMixedEvidence((d) => { d.records[0].rawAcquisition.GetPathType = 2; }), /mixed skin raw GetPathType 302/);
rejects(editMixedEvidence((d) => { delete d.records[3].rawAcquisition.GetPathType; }), /mixed skin raw GetPathType 803/);
rejects(editMixedEvidence((d) => { d.records[3].rawAcquisition.GetPathType = '2'; }), /mixed skin raw GetPathType 803/);
rejects(editMixedEvidence((d) => { d.records[3].rawAcquisition.GetPathType = 4; }), /mixed skin raw GetPathType 803/);
rejects(editMixedEvidence((d) => { d.records[0].rawPrimaryResource = {"ID":9922502,"Name":"云穹誓约","Image":"UI/Icon/HeroSkin2_ABS/Skin/Skin_SovereignOfIceAbyss_Skin02.png","SpineAssetPath":"Spine/Char/IceAbyssMonarch_ABS/IceAbyssMonarch_Skin02_Prefab.prefab","Spine2AssetPath":"Spine/Char/IceAbyssMonarch_ABS/Bust_IceAbyssMonarch_Skin02_Prefab.prefab","SpineBackground":"Spine/Char/IceAbyssMonarch_ABS/IceAbyssMonarch_Skin02_BG_Prefab.prefab"}; }), /mixed skin direct primary resource shape 302/);
for (const key of ['Spine2AssetPath', 'SpineBackground', 'ChangeChars', 'SummonSkins', 'FX']) {
  rejects(editMixedEvidence((d) => { d.records[0].rawPrimaryResource[key] = 'fixture'; }), /mixed skin direct primary resource shape 302/);
}
rejects(editMixedEvidence((d) => { d.records[0].renderProof.skinResourceId = 3021; }), /mixed skin direct render receipt 302/);
rejects(editMixedEvidence((d) => { d.records[0].renderProof.prefab = 'fixture/alternate.prefab'; }), /mixed skin direct render receipt 302/);
for (const purpose of ['Bust portrait', 'background composite', 'summon portrait', 'FX render', 'legacy 540 asset']) {
  rejects(editMixedEvidence((d) => { d.records[0].renderProof.purpose = purpose; }), /mixed skin direct render receipt 302/);
}
rejects(editMixedEvidence((d) => { d.records[0].rawAcquisition.GetPathDesc = 'inferred acquisition'; }), /mixed skin raw GetPathType 302/);
rejects((v) => {
  const d = JSON.parse(v.finalNativeSkinEvidenceText);
  d.records[0].encodedType = 2;
  v.finalNativeSkinEvidenceText = JSON.stringify(d);
}, /native skin encoded type 5505/);
rejects((v) => { v.mixedNativeSkinAssets[302].sha256 = '0'.repeat(64); }, /native skin exact image identity 302/);
rejects((v) => { v.publication.approvals.push({ skinId: 302, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-mixed-direct-pilot5/skin-302.webp'; },
  /native skin source-only public path exposure/);
rejects((v) => { v.mixedNativeSkinEvidenceText += ' '; }, /native skin exact evidence SHA-256/);

const mixedFixture = await mkdtemp(join(tmpdir(), 'native-mixed-direct-pilot5-'));
const mixedDir = 'assets/skin-admissions/native-mixed-direct-pilot5';
const mixedFixtureDir = join(mixedFixture, mixedDir);
try {
  await mkdir(mixedFixtureDir, { recursive: true });
  for (const skinId of Object.keys(input.mixedNativeSkinAssets)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(mixedDir, name), join(mixedFixtureDir, name));
  }
  assert.deepEqual(await loadMixedNativeSkinAssets(mixedFixture), input.mixedNativeSkinAssets);
  const extra = join(mixedFixtureDir, 'skin-999999.webp');
  await copyFile(join(mixedFixtureDir, 'skin-302.webp'), extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadMixedNativeSkinAssets(mixedFixture), /native skin source file inventory/);
  await rm(extra);
  const first = join(mixedFixtureDir, 'skin-302.webp');
  await rm(first);
  await assert.rejects(loadMixedNativeSkinAssets(mixedFixture), /native skin source file inventory/);
  await symlink(join(mixedFixtureDir, 'skin-403.webp'), first);
  await assert.rejects(loadMixedNativeSkinAssets(mixedFixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(mixedFixture, { recursive: true, force: true });
}

const first65Proof = JSON.parse(input.mixedNativeFirst65EvidenceText);
assert.deepEqual(first65Proof.records.map(row => row.skinId), [702, 902, 1002, 1202, 1203, 1204, 1206, 1207, 1302, 1401, 1403, 1405, 1406, 1502, 1506, 1507, 1601, 1701, 1702, 1802, 1901, 2001, 2101, 2102, 2201, 2301, 2502, 2601, 2702, 2803, 2804, 2902, 3002, 3101, 3102, 3201, 3301, 3302, 3401, 3501, 3602, 3702, 3901, 4001, 4301, 4401, 4701, 5101, 5201, 5202, 5401, 5402, 5403, 5501, 5502, 5504, 5601, 5604, 5701, 5702, 5801, 6001, 6002, 6101, 6102]);
assert.equal(first65Proof.records.filter(row => !Object.hasOwn(row.rawAcquisition, 'GetPathType')).length, 52);
assert.equal(first65Proof.records.filter(row => row.rawAcquisition.GetPathType === 2).length, 13);
const withFirst65Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.mixedNativeFirst65EvidenceText);
  mutate(doc);
  value.mixedNativeFirst65EvidenceText = JSON.stringify(doc);
};
const rowForFirst65 = (doc, id) => doc.records.find(row => row.skinId === id);
rejects(withFirst65Evidence(d => d.records.reverse()), /native skin evidence ID order/);
rejects(withFirst65Evidence(d => { rowForFirst65(d, 702).rawAcquisition = { GetPathType: null }; }), /mixed skin raw GetPathType 702/);
rejects(withFirst65Evidence(d => { rowForFirst65(d, 702).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 702/);
rejects(withFirst65Evidence(d => { rowForFirst65(d, 1002).rawAcquisition = {}; }), /mixed skin raw GetPathType 1002/);
rejects(withFirst65Evidence(d => { rowForFirst65(d, 1002).rawAcquisition = { GetPathType: '2' }; }), /mixed skin raw GetPathType 1002/);
rejects(withFirst65Evidence(d => { rowForFirst65(d, 1002).rawAcquisition = { GetPathType: 4 }; }), /mixed skin raw GetPathType 1002/);
rejects(withFirst65Evidence(d => { rowForFirst65(d, 702).rawPrimaryResource.Spine2AssetPath = 'fixture'; }), /mixed skin direct primary resource shape 702/);
rejects(withFirst65Evidence(d => { rowForFirst65(d, 702).renderProof.purpose = 'legacy 540 asset'; }), /mixed skin direct render receipt 702/);
rejects(withFirst65Evidence(d => { rowForFirst65(d, 702).sourceOrder++; }), /native skin owner\/order\/resource 702/);
rejects(withFirst65Evidence(d => { rowForFirst65(d, 702).heroId++; }), /native skin owner\/order\/resource 702/);
rejects(withFirst65Evidence(d => { rowForFirst65(d, 702).sourcePath = './assets/fake.webp'; }), /native skin exact source path 702/);
rejects((v) => { v.mixedNativeFirst65Assets[702].alphaChannel = false; }, /native skin WebP alpha 702/);
rejects((v) => { v.mixedNativeFirst65Assets[702].dimensions[0]++; }, /native skin WebP canvas 702/);
rejects((v) => { v.mixedNativeFirst65Assets[702].gitBlob = '0'.repeat(40); }, /native skin exact image identity 702/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[124] = v.assetRegistry.sourceOnlyRecords[119]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[119] = v.assetRegistry.sourceOnlyRecords[124]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.publication.approvals.push({ skinId: 702, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-mixed-direct-first65/skin-702.webp'; }, /native skin source-only public path exposure/);
rejects((v) => { v.mixedNativeFirst65EvidenceText += ' '; }, /native skin exact evidence SHA-256/);
const first65Fixture = await mkdtemp(join(tmpdir(), 'native-mixed-direct-first65-'));
const first65Dir = 'assets/skin-admissions/native-mixed-direct-first65';
const first65FixtureDir = join(first65Fixture, first65Dir);
try {
  await mkdir(first65FixtureDir, { recursive: true });
  for (const skinId of first65Proof.records.map(row => row.skinId)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(first65Dir, name), join(first65FixtureDir, name));
  }
  assert.deepEqual(await loadMixedNativeFirst65Assets(first65Fixture), input.mixedNativeFirst65Assets);
  const extra = join(first65FixtureDir, 'skin-999999.webp');
  const first = join(first65FixtureDir, 'skin-702.webp');
  await copyFile(first, extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadMixedNativeFirst65Assets(first65Fixture), /native skin source file inventory/);
  await rm(extra);
  await rm(first);
  await assert.rejects(loadMixedNativeFirst65Assets(first65Fixture), /native skin source file inventory/);
  await symlink(join(first65FixtureDir, 'skin-1002.webp'), first);
  await assert.rejects(loadMixedNativeFirst65Assets(first65Fixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(first65Fixture, { recursive: true, force: true });
}

const second65Proof = JSON.parse(input.mixedNativeSecond65EvidenceText);
assert.deepEqual(second65Proof.records.map(row => row.skinId), [6201, 6301, 6302, 6401, 6402, 6501, 6502, 6601, 6602, 6603, 6701, 6702, 7001, 7201, 7501, 7701, 7901, 8001, 8201, 8701, 8702, 8801, 8802, 8902, 9101, 9301, 9302, 9501, 9701, 9702, 9801, 9802, 9901, 9902, 10001, 10002, 10003, 10101, 10102, 10201, 10301, 10302, 10401, 10501, 10601, 10602, 10802, 10901, 11001, 11101, 11102, 11201, 11202, 11301, 11302, 11401, 11402, 11403, 11501, 11502, 11601, 11602, 11801, 11802, 12101]);
assert.equal(second65Proof.records.filter(row => !Object.hasOwn(row.rawAcquisition, 'GetPathType')).length, 29);
assert.equal(second65Proof.records.filter(row => row.rawAcquisition.GetPathType === 2).length, 36);
const withSecond65Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.mixedNativeSecond65EvidenceText);
  mutate(doc);
  value.mixedNativeSecond65EvidenceText = JSON.stringify(doc);
};
const rowForSecond65 = (doc, id) => doc.records.find(row => row.skinId === id);
rejects(withSecond65Evidence(d => d.records.reverse()), /native skin evidence ID order/);
rejects(withSecond65Evidence(d => { rowForSecond65(d, 6201).rawAcquisition = { GetPathType: null }; }), /mixed skin raw GetPathType 6201/);
rejects(withSecond65Evidence(d => { rowForSecond65(d, 6201).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 6201/);
rejects(withSecond65Evidence(d => { rowForSecond65(d, 6301).rawAcquisition = {}; }), /mixed skin raw GetPathType 6301/);
rejects(withSecond65Evidence(d => { rowForSecond65(d, 6301).rawAcquisition = { GetPathType: '2' }; }), /mixed skin raw GetPathType 6301/);
rejects(withSecond65Evidence(d => { rowForSecond65(d, 6301).rawAcquisition = { GetPathType: 4 }; }), /mixed skin raw GetPathType 6301/);
rejects(withSecond65Evidence(d => { rowForSecond65(d, 6201).rawPrimaryResource.Spine2AssetPath = 'fixture'; }), /mixed skin direct primary resource shape 6201/);
rejects(withSecond65Evidence(d => { rowForSecond65(d, 6201).renderProof.purpose = 'legacy 540 asset'; }), /mixed skin direct render receipt 6201/);
rejects(withSecond65Evidence(d => { rowForSecond65(d, 6201).sourceOrder++; }), /native skin owner\/order\/resource 6201/);
rejects(withSecond65Evidence(d => { rowForSecond65(d, 6201).heroId++; }), /native skin owner\/order\/resource 6201/);
rejects(withSecond65Evidence(d => { rowForSecond65(d, 6201).sourcePath = './assets/fake.webp'; }), /native skin exact source path 6201/);
rejects((v) => { v.mixedNativeSecond65Assets[6201].alphaChannel = false; }, /native skin WebP alpha 6201/);
rejects((v) => { v.mixedNativeSecond65Assets[6201].dimensions[0]++; }, /native skin WebP canvas 6201/);
rejects((v) => { v.mixedNativeSecond65Assets[6201].gitBlob = '0'.repeat(40); }, /native skin exact image identity 6201/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[189] = v.assetRegistry.sourceOnlyRecords[124]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[124] = v.assetRegistry.sourceOnlyRecords[189]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.publication.approvals.push({ skinId: 6201, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-mixed-direct-second65/skin-6201.webp'; }, /native skin source-only public path exposure/);
rejects((v) => { v.mixedNativeSecond65EvidenceText += ' '; }, /native skin exact evidence SHA-256/);
const second65Fixture = await mkdtemp(join(tmpdir(), 'native-mixed-direct-second65-'));
const second65Dir = 'assets/skin-admissions/native-mixed-direct-second65';
const second65FixtureDir = join(second65Fixture, second65Dir);
try {
  await mkdir(second65FixtureDir, { recursive: true });
  for (const skinId of second65Proof.records.map(row => row.skinId)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(second65Dir, name), join(second65FixtureDir, name));
  }
  assert.deepEqual(await loadMixedNativeSecond65Assets(second65Fixture), input.mixedNativeSecond65Assets);
  const extra = join(second65FixtureDir, 'skin-999999.webp');
  const first = join(second65FixtureDir, 'skin-6201.webp');
  await copyFile(first, extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadMixedNativeSecond65Assets(second65Fixture), /native skin source file inventory/);
  await rm(extra);
  await rm(first);
  await assert.rejects(loadMixedNativeSecond65Assets(second65Fixture), /native skin source file inventory/);
  await symlink(join(second65FixtureDir, 'skin-6301.webp'), first);
  await assert.rejects(loadMixedNativeSecond65Assets(second65Fixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(second65Fixture, { recursive: true, force: true });
}

const third65Proof = JSON.parse(input.mixedNativeThird65EvidenceText);
assert.deepEqual(third65Proof.records.map(row => row.skinId), [12001, 12002, 12201, 12202, 12301, 12302, 12401, 12601, 12602, 12701, 12901, 13001, 13002, 13101, 13401, 13501, 13601, 14001, 14301, 14401, 14601, 14701, 9916101, 9916102, 9916201, 9916301, 9916302, 9916401, 9916402, 9916403, 9916501, 9916701, 9916901, 9916902, 9917001, 9917002, 9917101, 9917102, 9917201, 9917301, 9917302, 9917401, 9917402, 9917403, 9917601, 9917701, 9917801, 9917802, 9917901, 9917902, 9918001, 9918002, 9918101, 9918102, 9918201, 9918202, 9918301, 9918302, 9918401, 9918402, 9918501, 9918502, 9918701, 9918702, 9918803]);
assert.equal(third65Proof.records.filter(row => !Object.hasOwn(row.rawAcquisition, 'GetPathType')).length, 26);
assert.equal(third65Proof.records.filter(row => row.rawAcquisition.GetPathType === 2).length, 39);
const withThird65Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.mixedNativeThird65EvidenceText);
  mutate(doc);
  value.mixedNativeThird65EvidenceText = JSON.stringify(doc);
};
const rowForThird65 = (doc, id) => doc.records.find(row => row.skinId === id);
rejects(withThird65Evidence(d => d.records.reverse()), /native skin evidence ID order/);
rejects(withThird65Evidence(d => { rowForThird65(d, 12002).rawAcquisition = { GetPathType: null }; }), /mixed skin raw GetPathType 12002/);
rejects(withThird65Evidence(d => { rowForThird65(d, 12002).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 12002/);
rejects(withThird65Evidence(d => { rowForThird65(d, 12001).rawAcquisition = {}; }), /mixed skin raw GetPathType 12001/);
rejects(withThird65Evidence(d => { rowForThird65(d, 12001).rawAcquisition = { GetPathType: '2' }; }), /mixed skin raw GetPathType 12001/);
rejects(withThird65Evidence(d => { rowForThird65(d, 12001).rawAcquisition = { GetPathType: 4 }; }), /mixed skin raw GetPathType 12001/);
rejects(withThird65Evidence(d => { rowForThird65(d, 12002).rawPrimaryResource.Spine2AssetPath = 'fixture'; }), /mixed skin direct primary resource shape 12002/);
rejects(withThird65Evidence(d => { rowForThird65(d, 12002).renderProof.purpose = 'legacy 540 asset'; }), /mixed skin direct render receipt 12002/);
rejects(withThird65Evidence(d => { rowForThird65(d, 12002).sourceOrder++; }), /native skin owner\/order\/resource 12002/);
rejects(withThird65Evidence(d => { rowForThird65(d, 12002).heroId++; }), /native skin owner\/order\/resource 12002/);
rejects(withThird65Evidence(d => { rowForThird65(d, 12002).sourcePath = './assets/fake.webp'; }), /native skin exact source path 12002/);
rejects((v) => { v.mixedNativeThird65Assets[12002].alphaChannel = false; }, /native skin WebP alpha 12002/);
rejects((v) => { v.mixedNativeThird65Assets[12002].dimensions[0]++; }, /native skin WebP canvas 12002/);
rejects((v) => { v.mixedNativeThird65Assets[12002].gitBlob = '0'.repeat(40); }, /native skin exact image identity 12002/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[254] = v.assetRegistry.sourceOnlyRecords[189]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[189] = v.assetRegistry.sourceOnlyRecords[254]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.publication.approvals.push({ skinId: 12002, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-mixed-direct-third65/skin-12002.webp'; }, /native skin source-only public path exposure/);
rejects((v) => { v.mixedNativeThird65EvidenceText += ' '; }, /native skin exact evidence SHA-256/);
const third65Fixture = await mkdtemp(join(tmpdir(), 'native-mixed-direct-third65-'));
const third65Dir = 'assets/skin-admissions/native-mixed-direct-third65';
const third65FixtureDir = join(third65Fixture, third65Dir);
try {
  await mkdir(third65FixtureDir, { recursive: true });
  for (const skinId of third65Proof.records.map(row => row.skinId)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(third65Dir, name), join(third65FixtureDir, name));
  }
  assert.deepEqual(await loadMixedNativeThird65Assets(third65Fixture), input.mixedNativeThird65Assets);
  const extra = join(third65FixtureDir, 'skin-999999.webp');
  const first = join(third65FixtureDir, 'skin-12002.webp');
  await copyFile(first, extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadMixedNativeThird65Assets(third65Fixture), /native skin source file inventory/);
  await rm(extra);
  await rm(first);
  await assert.rejects(loadMixedNativeThird65Assets(third65Fixture), /native skin source file inventory/);
  await symlink(join(third65FixtureDir, 'skin-12001.webp'), first);
  await assert.rejects(loadMixedNativeThird65Assets(third65Fixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(third65Fixture, { recursive: true, force: true });
}

const final16Proof = JSON.parse(input.mixedNativeFinal16EvidenceText);
assert.deepEqual(final16Proof.records.map(row => row.skinId), [9919002, 9919202, 9919501, 9919601, 9919801, 9920001, 9920101, 9920401, 9920901, 9921101, 9921301, 9921401, 9921801, 9921901, 9922101, 9922301]);
assert.equal(final16Proof.records.filter(row => !Object.hasOwn(row.rawAcquisition, 'GetPathType')).length, 2);
assert.equal(final16Proof.records.filter(row => row.rawAcquisition.GetPathType === 2).length, 14);
const withFinal16Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.mixedNativeFinal16EvidenceText);
  mutate(doc);
  value.mixedNativeFinal16EvidenceText = JSON.stringify(doc);
};
const rowForFinal16 = (doc, id) => doc.records.find(row => row.skinId === id);
rejects(withFinal16Evidence(d => d.records.reverse()), /native skin evidence ID order/);
rejects(withFinal16Evidence(d => { rowForFinal16(d, 9919002).rawAcquisition = { GetPathType: null }; }), /mixed skin raw GetPathType 9919002/);
rejects(withFinal16Evidence(d => { rowForFinal16(d, 9919002).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 9919002/);
rejects(withFinal16Evidence(d => { rowForFinal16(d, 9919501).rawAcquisition = {}; }), /mixed skin raw GetPathType 9919501/);
rejects(withFinal16Evidence(d => { rowForFinal16(d, 9919501).rawAcquisition = { GetPathType: '2' }; }), /mixed skin raw GetPathType 9919501/);
rejects(withFinal16Evidence(d => { rowForFinal16(d, 9919501).rawAcquisition = { GetPathType: 4 }; }), /mixed skin raw GetPathType 9919501/);
rejects(withFinal16Evidence(d => { rowForFinal16(d, 9919002).rawPrimaryResource.Spine2AssetPath = 'fixture'; }), /mixed skin direct primary resource shape 9919002/);
rejects(withFinal16Evidence(d => { rowForFinal16(d, 9919002).renderProof.purpose = 'legacy 540 asset'; }), /mixed skin direct render receipt 9919002/);
rejects(withFinal16Evidence(d => { rowForFinal16(d, 9919002).sourceOrder++; }), /native skin owner\/order\/resource 9919002/);
rejects(withFinal16Evidence(d => { rowForFinal16(d, 9919002).heroId++; }), /native skin owner\/order\/resource 9919002/);
rejects(withFinal16Evidence(d => { rowForFinal16(d, 9919002).sourcePath = './assets/fake.webp'; }), /native skin exact source path 9919002/);
rejects((v) => { v.mixedNativeFinal16Assets[9919002].alphaChannel = false; }, /native skin WebP alpha 9919002/);
rejects((v) => { v.mixedNativeFinal16Assets[9919002].dimensions[0]++; }, /native skin WebP canvas 9919002/);
rejects((v) => { v.mixedNativeFinal16Assets[9919002].gitBlob = '0'.repeat(40); }, /native skin exact image identity 9919002/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[319] = v.assetRegistry.sourceOnlyRecords[254]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[254] = v.assetRegistry.sourceOnlyRecords[319]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.publication.approvals.push({ skinId: 9919002, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-mixed-direct-final16/skin-9919002.webp'; }, /native skin source-only public path exposure/);
rejects((v) => { v.mixedNativeFinal16EvidenceText += ' '; }, /native skin exact evidence SHA-256/);
const final16Fixture = await mkdtemp(join(tmpdir(), 'native-mixed-direct-final16-'));
const final16Dir = 'assets/skin-admissions/native-mixed-direct-final16';
const final16FixtureDir = join(final16Fixture, final16Dir);
try {
  await mkdir(final16FixtureDir, { recursive: true });
  for (const skinId of final16Proof.records.map(row => row.skinId)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(final16Dir, name), join(final16FixtureDir, name));
  }
  assert.deepEqual(await loadMixedNativeFinal16Assets(final16Fixture), input.mixedNativeFinal16Assets);
  const extra = join(final16FixtureDir, 'skin-999999.webp');
  const first = join(final16FixtureDir, 'skin-9919002.webp');
  await copyFile(first, extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadMixedNativeFinal16Assets(final16Fixture), /native skin source file inventory/);
  await rm(extra);
  await rm(first);
  await assert.rejects(loadMixedNativeFinal16Assets(final16Fixture), /native skin source file inventory/);
  await symlink(join(final16FixtureDir, 'skin-9919501.webp'), first);
  await assert.rejects(loadMixedNativeFinal16Assets(final16Fixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(final16Fixture, { recursive: true, force: true });
}

const alternateBustProof = JSON.parse(input.alternateBustEvidenceText);
assert.deepEqual(alternateBustProof.records.map(row => row.skinId), [1408, 1602, 11103, 12205, 9917903]);
assert.deepEqual(alternateBustProof.records.map(row => row.rawAcquisition), [{}, {}, { GetPathType: 4 }, { GetPathType: 2 }, { GetPathType: 2 }]);
const withAlternateBustEvidence = (mutate) => (value) => {
  const doc = JSON.parse(value.alternateBustEvidenceText);
  mutate(doc);
  value.alternateBustEvidenceText = JSON.stringify(doc);
};
const rowForAlternateBust = (doc, id) => doc.records.find(row => row.skinId === id);
rejects(withAlternateBustEvidence(d => d.records.reverse()), /native skin evidence ID order/);
rejects(withAlternateBustEvidence(d => { rowForAlternateBust(d, 1408).rawAcquisition = { GetPathType: null }; }), /mixed skin raw GetPathType 1408/);
rejects(withAlternateBustEvidence(d => { rowForAlternateBust(d, 1408).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 1408/);
rejects(withAlternateBustEvidence(d => { rowForAlternateBust(d, 12205).rawAcquisition = {}; }), /mixed skin raw GetPathType 12205/);
rejects(withAlternateBustEvidence(d => { rowForAlternateBust(d, 12205).rawAcquisition = { GetPathType: '2' }; }), /mixed skin raw GetPathType 12205/);
rejects(withAlternateBustEvidence(d => { rowForAlternateBust(d, 12205).rawAcquisition = { GetPathType: 4 }; }), /mixed skin raw GetPathType 12205/);
rejects(withAlternateBustEvidence(d => { delete rowForAlternateBust(d, 1408).rawPrimaryResource.Spine2AssetPath; }), /alternate Bust primary resource shape 1408/);
rejects(withAlternateBustEvidence(d => { rowForAlternateBust(d, 1408).rawPrimaryResource.SpineBackground = 'fixture'; }), /alternate Bust primary resource shape 1408/);
rejects(withAlternateBustEvidence(d => {
  const resource = rowForAlternateBust(d, 1408).rawPrimaryResource;
  resource.Spine2AssetPath = resource.SpineAssetPath;
}), /alternate Bust exact distinct prefab 1408/);
rejects(withAlternateBustEvidence(d => {
  const resource = rowForAlternateBust(d, 1408).rawPrimaryResource;
  resource.Spine2AssetPath = rowForAlternateBust(d, 1602).rawPrimaryResource.Spine2AssetPath;
}), /alternate Bust exact distinct prefab 1408/);
rejects(withAlternateBustEvidence(d => {
  const row = rowForAlternateBust(d, 1408);
  row.renderProof.prefab = row.rawPrimaryResource.Spine2AssetPath;
}), /alternate Bust primary render receipt 1408/);
rejects(withAlternateBustEvidence(d => { rowForAlternateBust(d, 11103).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 11103/);
rejects(withAlternateBustEvidence(d => { rowForAlternateBust(d, 1408).renderProof.purpose = 'legacy 540 asset'; }), /alternate Bust primary render receipt 1408/);
rejects(withAlternateBustEvidence(d => { rowForAlternateBust(d, 1408).sourceOrder++; }), /native skin owner\/order\/resource 1408/);
rejects(withAlternateBustEvidence(d => { rowForAlternateBust(d, 1408).heroId++; }), /native skin owner\/order\/resource 1408/);
rejects(withAlternateBustEvidence(d => { rowForAlternateBust(d, 1408).sourcePath = './assets/fake.webp'; }), /native skin exact source path 1408/);
rejects((v) => { v.alternateBustAssets[1408].alphaChannel = false; }, /native skin WebP alpha 1408/);
rejects((v) => { v.alternateBustAssets[1408].dimensions[0]++; }, /native skin WebP canvas 1408/);
rejects((v) => { v.alternateBustAssets[1408].gitBlob = '0'.repeat(40); }, /native skin exact image identity 1408/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[335] = v.assetRegistry.sourceOnlyRecords[319]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[319] = v.assetRegistry.sourceOnlyRecords[335]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.publication.approvals.push({ skinId: 1408, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-alternate-bust-pilot5/skin-1408.webp'; }, /native skin source-only public path exposure/);
rejects((v) => { v.alternateBustEvidenceText += ' '; }, /native skin exact evidence SHA-256/);
const alternateBustFixture = await mkdtemp(join(tmpdir(), 'native-alternate-bust-pilot5-'));
const alternateBustDir = 'assets/skin-admissions/native-alternate-bust-pilot5';
const alternateBustFixtureDir = join(alternateBustFixture, alternateBustDir);
try {
  await mkdir(alternateBustFixtureDir, { recursive: true });
  for (const skinId of alternateBustProof.records.map(row => row.skinId)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(alternateBustDir, name), join(alternateBustFixtureDir, name));
  }
  assert.deepEqual(await loadAlternateBustAssets(alternateBustFixture), input.alternateBustAssets);
  const extra = join(alternateBustFixtureDir, 'skin-999999.webp');
  const first = join(alternateBustFixtureDir, 'skin-1408.webp');
  await copyFile(first, extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadAlternateBustAssets(alternateBustFixture), /native skin source file inventory/);
  await rm(extra);
  await rm(first);
  await assert.rejects(loadAlternateBustAssets(alternateBustFixture), /native skin source file inventory/);
  await symlink(join(alternateBustFixtureDir, 'skin-12205.webp'), first);
  await assert.rejects(loadAlternateBustAssets(alternateBustFixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(alternateBustFixture, { recursive: true, force: true });
}

const alternateBustRepeat65Proof = JSON.parse(input.alternateBustRepeat65EvidenceText);
assert.deepEqual(alternateBustRepeat65Proof.records.map(row => row.skinId), [2202, 2606, 2907, 4402, 8907, 10004, 11603, 9917703, 9918403, 9918603, 9918604, 9918703, 9919102, 9919203, 9919703, 9919802, 9920302, 9920502, 9920602, 9921302, 9921502, 9921504, 9921802, 9921803, 9922601, 9922701, 9922902, 9922903, 9922904, 9923001, 9923002, 9923101, 9923102, 9923301, 9923401, 9923402, 9923701, 9923702, 9923801, 9923802, 9923901, 9924001, 9924002, 9924101, 9924301, 9924302, 9924401, 9924402, 9924403, 9924501, 9924601, 9924802, 9924901, 9924902, 9925001, 9925201, 9925301, 9925401, 9925402, 9925501, 9925502, 9925601, 9925701, 9925901, 9926201]);
assert.deepEqual(alternateBustRepeat65Proof.records.map(row => row.rawAcquisition), [{}, {}, {}, {}, {}, {}, {"GetPathType": 4}, {"GetPathType": 4}, {}, {"GetPathType": 4}, {}, {"GetPathType": 4}, {}, {"GetPathType": 4}, {}, {}, {}, {}, {}, {}, {"GetPathType": 4}, {"GetPathType": 4}, {"GetPathType": 4}, {"GetPathType": 4}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 4}, {"GetPathType": 4}, {"GetPathType": 4}, {"GetPathType": 2}, {}, {"GetPathType": 2}, {"GetPathType": 4}, {"GetPathType": 2}, {"GetPathType": 2}, {}, {"GetPathType": 2}, {}, {"GetPathType": 2}, {"GetPathType": 4}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 4}, {"GetPathType": 2}, {"GetPathType": 2}, {}, {"GetPathType": 2}, {}, {"GetPathType": 4}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 4}, {"GetPathType": 2}, {"GetPathType": 4}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 4}, {"GetPathType": 2}, {"GetPathType": 4}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 2}]);
const withAlternateBustRepeat65Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.alternateBustRepeat65EvidenceText);
  mutate(doc);
  value.alternateBustRepeat65EvidenceText = JSON.stringify(doc);
};
const rowForAlternateBustRepeat65 = (doc, id) => doc.records.find(row => row.skinId === id);
rejects(withAlternateBustRepeat65Evidence(d => d.records.reverse()), /native skin evidence ID order/);
rejects(withAlternateBustRepeat65Evidence(d => { rowForAlternateBustRepeat65(d, 2202).rawAcquisition = { GetPathType: null }; }), /mixed skin raw GetPathType 2202/);
rejects(withAlternateBustRepeat65Evidence(d => { rowForAlternateBustRepeat65(d, 2202).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 2202/);
rejects(withAlternateBustRepeat65Evidence(d => { rowForAlternateBustRepeat65(d, 9922601).rawAcquisition = {}; }), /mixed skin raw GetPathType 9922601/);
rejects(withAlternateBustRepeat65Evidence(d => { rowForAlternateBustRepeat65(d, 9922601).rawAcquisition = { GetPathType: '2' }; }), /mixed skin raw GetPathType 9922601/);
rejects(withAlternateBustRepeat65Evidence(d => { rowForAlternateBustRepeat65(d, 9922601).rawAcquisition = { GetPathType: 4 }; }), /mixed skin raw GetPathType 9922601/);
rejects(withAlternateBustRepeat65Evidence(d => { delete rowForAlternateBustRepeat65(d, 2202).rawPrimaryResource.Spine2AssetPath; }), /alternate Bust primary resource shape 2202/);
rejects(withAlternateBustRepeat65Evidence(d => { rowForAlternateBustRepeat65(d, 2202).rawPrimaryResource.SpineBackground = 'fixture'; }), /alternate Bust primary resource shape 2202/);
rejects(withAlternateBustRepeat65Evidence(d => {
  const resource = rowForAlternateBustRepeat65(d, 2202).rawPrimaryResource;
  resource.Spine2AssetPath = resource.SpineAssetPath;
}), /alternate Bust exact distinct prefab 2202/);
rejects(withAlternateBustRepeat65Evidence(d => {
  const resource = rowForAlternateBustRepeat65(d, 2202).rawPrimaryResource;
  resource.Spine2AssetPath = rowForAlternateBustRepeat65(d, 2606).rawPrimaryResource.Spine2AssetPath;
}), /alternate Bust exact distinct prefab 2202/);
rejects(withAlternateBustRepeat65Evidence(d => {
  const row = rowForAlternateBustRepeat65(d, 2202);
  row.renderProof.prefab = row.rawPrimaryResource.Spine2AssetPath;
}), /alternate Bust primary render receipt 2202/);
rejects(withAlternateBustRepeat65Evidence(d => { rowForAlternateBustRepeat65(d, 11603).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 11603/);
rejects(withAlternateBustRepeat65Evidence(d => { rowForAlternateBustRepeat65(d, 2202).renderProof.purpose = 'legacy 540 asset'; }), /alternate Bust primary render receipt 2202/);
rejects(withAlternateBustRepeat65Evidence(d => { rowForAlternateBustRepeat65(d, 2202).sourceOrder++; }), /native skin owner\/order\/resource 2202/);
rejects(withAlternateBustRepeat65Evidence(d => { rowForAlternateBustRepeat65(d, 2202).heroId++; }), /native skin owner\/order\/resource 2202/);
rejects(withAlternateBustRepeat65Evidence(d => { rowForAlternateBustRepeat65(d, 2202).sourcePath = './assets/fake.webp'; }), /native skin exact source path 2202/);
rejects((v) => { v.alternateBustRepeat65Assets[2202].alphaChannel = false; }, /native skin WebP alpha 2202/);
rejects((v) => { v.alternateBustRepeat65Assets[2202].dimensions[0]++; }, /native skin WebP canvas 2202/);
rejects((v) => { v.alternateBustRepeat65Assets[2202].gitBlob = '0'.repeat(40); }, /native skin exact image identity 2202/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[340] = v.assetRegistry.sourceOnlyRecords[319]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[319] = v.assetRegistry.sourceOnlyRecords[340]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.publication.approvals.push({ skinId: 2202, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-alternate-bust-repeat65/skin-2202.webp'; }, /native skin source-only public path exposure/);
rejects((v) => { v.alternateBustRepeat65EvidenceText += ' '; }, /native skin exact evidence SHA-256/);
const alternateBustRepeat65Fixture = await mkdtemp(join(tmpdir(), 'native-alternate-bust-repeat65-'));
const alternateBustRepeat65Dir = 'assets/skin-admissions/native-alternate-bust-repeat65';
const alternateBustRepeat65FixtureDir = join(alternateBustRepeat65Fixture, alternateBustRepeat65Dir);
try {
  await mkdir(alternateBustRepeat65FixtureDir, { recursive: true });
  for (const skinId of alternateBustRepeat65Proof.records.map(row => row.skinId)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(alternateBustRepeat65Dir, name), join(alternateBustRepeat65FixtureDir, name));
  }
  assert.deepEqual(await loadAlternateBustRepeat65Assets(alternateBustRepeat65Fixture), input.alternateBustRepeat65Assets);
  const extra = join(alternateBustRepeat65FixtureDir, 'skin-999999.webp');
  const first = join(alternateBustRepeat65FixtureDir, 'skin-2202.webp');
  await copyFile(first, extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadAlternateBustRepeat65Assets(alternateBustRepeat65Fixture), /native skin source file inventory/);
  await rm(extra);
  await rm(first);
  await assert.rejects(loadAlternateBustRepeat65Assets(alternateBustRepeat65Fixture), /native skin source file inventory/);
  await symlink(join(alternateBustRepeat65FixtureDir, 'skin-9922601.webp'), first);
  await assert.rejects(loadAlternateBustRepeat65Assets(alternateBustRepeat65Fixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(alternateBustRepeat65Fixture, { recursive: true, force: true });
}

const alternateBustResidual18Proof = JSON.parse(input.alternateBustResidual18EvidenceText);
assert.deepEqual(alternateBustResidual18Proof.records.map(row => row.skinId), [9926001, 9926002, 9926101, 9926103, 9926301, 9926302, 9926501, 9926701, 9927001, 9927101, 9927201, 9927401, 9927501, 9927601, 9927702, 9927802, 9928001, 9928701]);
assert.deepEqual(alternateBustResidual18Proof.records.map(row => row.rawAcquisition), [{"GetPathType": 2}, {}, {"GetPathType": 2}, {"GetPathType": 4}, {"GetPathType": 2}, {"GetPathType": 4}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 2}, {"GetPathType": 2}, {}, {}, {}, {"GetPathType": 2}, {"GetPathType": 2}]);
const withAlternateBustResidual18Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.alternateBustResidual18EvidenceText);
  mutate(doc);
  value.alternateBustResidual18EvidenceText = JSON.stringify(doc);
};
const rowForAlternateBustResidual18 = (doc, id) => doc.records.find(row => row.skinId === id);
rejects(withAlternateBustResidual18Evidence(d => d.records.reverse()), /native skin evidence ID order/);
rejects(withAlternateBustResidual18Evidence(d => { rowForAlternateBustResidual18(d, 9926002).rawAcquisition = { GetPathType: null }; }), /mixed skin raw GetPathType 9926002/);
rejects(withAlternateBustResidual18Evidence(d => { rowForAlternateBustResidual18(d, 9926002).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 9926002/);
rejects(withAlternateBustResidual18Evidence(d => { rowForAlternateBustResidual18(d, 9926001).rawAcquisition = {}; }), /mixed skin raw GetPathType 9926001/);
rejects(withAlternateBustResidual18Evidence(d => { rowForAlternateBustResidual18(d, 9926001).rawAcquisition = { GetPathType: '2' }; }), /mixed skin raw GetPathType 9926001/);
rejects(withAlternateBustResidual18Evidence(d => { rowForAlternateBustResidual18(d, 9926001).rawAcquisition = { GetPathType: 4 }; }), /mixed skin raw GetPathType 9926001/);
rejects(withAlternateBustResidual18Evidence(d => { delete rowForAlternateBustResidual18(d, 9926002).rawPrimaryResource.Spine2AssetPath; }), /alternate Bust primary resource shape 9926002/);
rejects(withAlternateBustResidual18Evidence(d => { rowForAlternateBustResidual18(d, 9926002).rawPrimaryResource.SpineBackground = 'fixture'; }), /alternate Bust primary resource shape 9926002/);
rejects(withAlternateBustResidual18Evidence(d => {
  const resource = rowForAlternateBustResidual18(d, 9926002).rawPrimaryResource;
  resource.Spine2AssetPath = resource.SpineAssetPath;
}), /alternate Bust exact distinct prefab 9926002/);
rejects(withAlternateBustResidual18Evidence(d => {
  const resource = rowForAlternateBustResidual18(d, 9926002).rawPrimaryResource;
  resource.Spine2AssetPath = rowForAlternateBustResidual18(d, 9926101).rawPrimaryResource.Spine2AssetPath;
}), /alternate Bust exact distinct prefab 9926002/);
rejects(withAlternateBustResidual18Evidence(d => {
  const row = rowForAlternateBustResidual18(d, 9926002);
  row.renderProof.prefab = row.rawPrimaryResource.Spine2AssetPath;
}), /alternate Bust primary render receipt 9926002/);
rejects(withAlternateBustResidual18Evidence(d => { rowForAlternateBustResidual18(d, 9926103).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 9926103/);
rejects(withAlternateBustResidual18Evidence(d => { rowForAlternateBustResidual18(d, 9926002).renderProof.purpose = 'legacy 540 asset'; }), /alternate Bust primary render receipt 9926002/);
rejects(withAlternateBustResidual18Evidence(d => { rowForAlternateBustResidual18(d, 9926002).sourceOrder++; }), /native skin owner\/order\/resource 9926002/);
rejects(withAlternateBustResidual18Evidence(d => { rowForAlternateBustResidual18(d, 9926002).heroId++; }), /native skin owner\/order\/resource 9926002/);
rejects(withAlternateBustResidual18Evidence(d => { rowForAlternateBustResidual18(d, 9926002).sourcePath = './assets/fake.webp'; }), /native skin exact source path 9926002/);
rejects((v) => { v.alternateBustResidual18Assets[9926002].alphaChannel = false; }, /native skin WebP alpha 9926002/);
rejects((v) => { v.alternateBustResidual18Assets[9926002].dimensions[0]++; }, /native skin WebP canvas 9926002/);
rejects((v) => { v.alternateBustResidual18Assets[9926002].gitBlob = '0'.repeat(40); }, /native skin exact image identity 9926002/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[405] = v.assetRegistry.sourceOnlyRecords[404]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[404] = v.assetRegistry.sourceOnlyRecords[405]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.publication.approvals.push({ skinId: 9926002, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-alternate-bust-residual18/skin-9926002.webp'; }, /native skin source-only public path exposure/);
rejects((v) => { v.alternateBustResidual18EvidenceText += ' '; }, /native skin exact evidence SHA-256/);
const alternateBustResidual18Fixture = await mkdtemp(join(tmpdir(), 'native-alternate-bust-residual18-'));
const alternateBustResidual18Dir = 'assets/skin-admissions/native-alternate-bust-residual18';
const alternateBustResidual18FixtureDir = join(alternateBustResidual18Fixture, alternateBustResidual18Dir);
try {
  await mkdir(alternateBustResidual18FixtureDir, { recursive: true });
  for (const skinId of alternateBustResidual18Proof.records.map(row => row.skinId)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(alternateBustResidual18Dir, name), join(alternateBustResidual18FixtureDir, name));
  }
  assert.deepEqual(await loadAlternateBustResidual18Assets(alternateBustResidual18Fixture), input.alternateBustResidual18Assets);
  const extra = join(alternateBustResidual18FixtureDir, 'skin-999999.webp');
  const first = join(alternateBustResidual18FixtureDir, 'skin-9926002.webp');
  await copyFile(first, extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadAlternateBustResidual18Assets(alternateBustResidual18Fixture), /native skin source file inventory/);
  await rm(extra);
  await rm(first);
  await assert.rejects(loadAlternateBustResidual18Assets(alternateBustResidual18Fixture), /native skin source file inventory/);
  await symlink(join(alternateBustResidual18FixtureDir, 'skin-9926001.webp'), first);
  await assert.rejects(loadAlternateBustResidual18Assets(alternateBustResidual18Fixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(alternateBustResidual18Fixture, { recursive: true, force: true });
}

const legacyReceiptPilot5Proof = JSON.parse(input.legacyReceiptPilot5EvidenceText);
assert.deepEqual(legacyReceiptPilot5Proof.records.map(row => row.skinId), [5106, 12504, 9920402, 9920802, 9921503]);
assert.deepEqual(legacyReceiptPilot5Proof.records.map(row => row.rawAcquisition), [{}, {}, {}, {"GetPathType": 4}, {}]);
const withLegacyReceiptPilot5Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.legacyReceiptPilot5EvidenceText);
  mutate(doc);
  value.legacyReceiptPilot5EvidenceText = JSON.stringify(doc);
};
const rowForLegacyReceiptPilot5 = (doc, id) => doc.records.find(row => row.skinId === id);
rejects(withLegacyReceiptPilot5Evidence(d => d.records.reverse()), /native skin evidence ID order/);
rejects(withLegacyReceiptPilot5Evidence(d => { rowForLegacyReceiptPilot5(d, 5106).rawAcquisition = { GetPathType: null }; }), /mixed skin raw GetPathType 5106/);
rejects(withLegacyReceiptPilot5Evidence(d => { rowForLegacyReceiptPilot5(d, 5106).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 5106/);
rejects(withLegacyReceiptPilot5Evidence(d => { delete rowForLegacyReceiptPilot5(d, 5106).rawPrimaryResource.Spine2AssetPath; }), /alternate Bust primary resource shape 5106/);
rejects(withLegacyReceiptPilot5Evidence(d => { rowForLegacyReceiptPilot5(d, 5106).rawPrimaryResource.SpineBackground = 'fixture'; }), /alternate Bust primary resource shape 5106/);
rejects(withLegacyReceiptPilot5Evidence(d => {
  const resource = rowForLegacyReceiptPilot5(d, 5106).rawPrimaryResource;
  resource.Spine2AssetPath = resource.SpineAssetPath;
}), /alternate Bust exact distinct prefab 5106/);
rejects(withLegacyReceiptPilot5Evidence(d => {
  const resource = rowForLegacyReceiptPilot5(d, 5106).rawPrimaryResource;
  resource.Spine2AssetPath = rowForLegacyReceiptPilot5(d, 12504).rawPrimaryResource.Spine2AssetPath;
}), /alternate Bust exact distinct prefab 5106/);
rejects(withLegacyReceiptPilot5Evidence(d => { rowForLegacyReceiptPilot5(d, 5106).sourceOrder++; }), /native skin owner\/order\/resource 5106/);
rejects(withLegacyReceiptPilot5Evidence(d => { const row = rowForLegacyReceiptPilot5(d, 5106); row.heroId++; row.legacyReceipt.heroId = row.heroId; }), /native skin owner\/order\/resource 5106/);
rejects(withLegacyReceiptPilot5Evidence(d => { rowForLegacyReceiptPilot5(d, 5106).sourcePath = './assets/fake.webp'; }), /native skin exact source path 5106/);
rejects((v) => { v.legacyReceiptPilot5Assets[5106].alphaChannel = false; }, /native skin WebP alpha 5106/);
rejects((v) => { v.legacyReceiptPilot5Assets[5106].dimensions[0]++; }, /native skin WebP canvas 5106/);
rejects((v) => { v.legacyReceiptPilot5Assets[5106].gitBlob = '0'.repeat(40); }, /native skin exact image identity 5106/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[423] = v.assetRegistry.sourceOnlyRecords[422]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.assetRegistry.sourceOnlyRecords[422] = v.assetRegistry.sourceOnlyRecords[423]; }, /native skin source-only registry and ID order/);
rejects((v) => { v.publication.approvals.push({ skinId: 5106, status: 'APPROVED' }); }, /native skin source-only owner or publication overlap/);
rejects((v) => { v.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-legacy-receipt-pilot5/skin-5106.webp'; }, /native skin source-only public path exposure/);
rejects((v) => { v.legacyReceiptPilot5EvidenceText += ' '; }, /native skin exact evidence SHA-256/);
const legacyReceiptPilot5Fixture = await mkdtemp(join(tmpdir(), 'native-legacy-receipt-pilot5-'));
const legacyReceiptPilot5Dir = 'assets/skin-admissions/native-legacy-receipt-pilot5';
const legacyReceiptPilot5FixtureDir = join(legacyReceiptPilot5Fixture, legacyReceiptPilot5Dir);
try {
  await mkdir(legacyReceiptPilot5FixtureDir, { recursive: true });
  for (const skinId of legacyReceiptPilot5Proof.records.map(row => row.skinId)) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(legacyReceiptPilot5Dir, name), join(legacyReceiptPilot5FixtureDir, name));
  }
  assert.deepEqual(await loadLegacyReceiptPilot5Assets(legacyReceiptPilot5Fixture), input.legacyReceiptPilot5Assets);
  const extra = join(legacyReceiptPilot5FixtureDir, 'skin-999999.webp');
  const first = join(legacyReceiptPilot5FixtureDir, 'skin-5106.webp');
  await copyFile(first, extra, constants.COPYFILE_EXCL);
  await assert.rejects(loadLegacyReceiptPilot5Assets(legacyReceiptPilot5Fixture), /native skin source file inventory/);
  await rm(extra);
  await rm(first);
  await assert.rejects(loadLegacyReceiptPilot5Assets(legacyReceiptPilot5Fixture), /native skin source file inventory/);
  await symlink(join(legacyReceiptPilot5FixtureDir, 'skin-9920802.webp'), first);
  await assert.rejects(loadLegacyReceiptPilot5Assets(legacyReceiptPilot5Fixture), /native skin source file inventory|native skin source files must be regular/);
} finally {
  await rm(legacyReceiptPilot5Fixture, { recursive: true, force: true });
}

for (const key of ['purpose', 'heroSkinRow', 'resourceRow', 'skinResourceId', 'alternateBustPrefab']) {
  rejects(withLegacyReceiptPilot5Evidence(d => { rowForLegacyReceiptPilot5(d, 5106).legacyReceipt[key] = 'fabricated'; }), /legacy receipt exact fields 5106/);
}
rejects(withLegacyReceiptPilot5Evidence(d => { delete rowForLegacyReceiptPilot5(d, 5106).legacyReceipt.charImageId; }), /legacy receipt exact fields 5106/);
for (const key of ['skinId', 'heroCharImageId']) {
  rejects(withLegacyReceiptPilot5Evidence(d => {
    const row = rowForLegacyReceiptPilot5(d, 5106);
    row.legacyReceipt.charImageId = row[key];
  }), /legacy receipt distinct image locator 5106/);
}
for (const key of ['Spine', 'Spine2']) {
  rejects(withLegacyReceiptPilot5Evidence(d => { rowForLegacyReceiptPilot5(d, 5106).legacyImageLocator[key] = 'fixture/other.prefab'; }), /legacy receipt locator paths 5106/);
}
rejects(withLegacyReceiptPilot5Evidence(d => {
  const row = rowForLegacyReceiptPilot5(d, 5106);
  row.legacyReceipt.prefab = row.rawPrimaryResource.Spine2AssetPath;
}), /legacy receipt primary output identity 5106/);
for (const key of ['outputSHA256', 'outputBytes', 'width', 'height', 'alphaExtrema']) {
  rejects(withLegacyReceiptPilot5Evidence(d => { rowForLegacyReceiptPilot5(d, 5106).legacyReceipt[key] = null; }), /legacy receipt image receipt 5106/);
}
rejects(withLegacyReceiptPilot5Evidence(d => { rowForLegacyReceiptPilot5(d, 9920802).rawAcquisition = { GetPathType: 2 }; }), /mixed skin raw GetPathType 9920802/);

const legacyReceiptRepeat18Proof = JSON.parse(input.legacyReceiptRepeat18EvidenceText);
assert.deepEqual(legacyReceiptRepeat18Proof.records.map(row => row.skinId), [9921602, 9921603, 9922002, 9922801, 9922802, 9923902, 9924801, 9924803, 9925902, 9926102, 9926601, 9926801, 9927202, 9927901, 9928201, 9928301, 9928401, 9928501]);
const withLegacyReceiptRepeat18Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.legacyReceiptRepeat18EvidenceText);
  mutate(doc.records[0]);
  value.legacyReceiptRepeat18EvidenceText = JSON.stringify(doc);
};
rejects(withLegacyReceiptRepeat18Evidence(row => {
  row.heroId++;
  row.legacyReceipt.heroId = row.heroId;
}), /native skin owner\/order\/resource 9921602/);
rejects(withLegacyReceiptRepeat18Evidence(row => {
  row.legacyReceipt.charImageId = row.heroCharImageId;
}), /legacy receipt distinct image locator 9921602/);
rejects(withLegacyReceiptRepeat18Evidence(row => {
  row.legacyReceipt.purpose = 'fixture';
}), /legacy receipt exact fields 9921602/);
rejects(withLegacyReceiptRepeat18Evidence(row => {
  row.legacyReceipt.prefab = row.rawPrimaryResource.Spine2AssetPath;
}), /legacy receipt primary output identity 9921602/);
rejects((value) => {
  value.assetRegistry.sourceOnlyRecords[428] = value.assetRegistry.sourceOnlyRecords[427];
}, /native skin source-only registry and ID order/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-legacy-receipt-repeat18/skin-9921602.webp';
}, /native skin source-only public path exposure/);

const legacyReceiptNoAltPilot5Proof = JSON.parse(input.legacyReceiptNoAltPilot5EvidenceText);
assert.deepEqual(legacyReceiptNoAltPilot5Proof.records.map(row => row.skinId), [505, 904, 2801, 2806, 2906]);
const withLegacyReceiptNoAltPilot5Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.legacyReceiptNoAltPilot5EvidenceText);
  mutate(doc.records[0]);
  value.legacyReceiptNoAltPilot5EvidenceText = JSON.stringify(doc);
};
for (const field of ['Spine2AssetPath', 'SpineBackground']) {
  rejects(withLegacyReceiptNoAltPilot5Evidence(row => { row.rawPrimaryResource[field] = null; }),
    /legacy no-alt resource exact fields 505/);
}
rejects(withLegacyReceiptNoAltPilot5Evidence(row => { row.legacyImageLocator.Spine2 = null; }),
  /legacy receipt locator paths 505/);
rejects(withLegacyReceiptNoAltPilot5Evidence(row => { row.legacyReceipt.alternateBustPrefab = null; }),
  /legacy receipt exact fields 505/);
rejects(withLegacyReceiptNoAltPilot5Evidence(row => { row.legacyReceipt.charImageId = row.heroCharImageId; }),
  /legacy receipt distinct image locator 505/);
rejects(withLegacyReceiptNoAltPilot5Evidence(row => {
  row.heroId++;
  row.legacyReceipt.heroId = row.heroId;
}), /native skin owner\/order\/resource 505/);
rejects(withLegacyReceiptNoAltPilot5Evidence(row => {
  row.legacyReceipt.prefab = 'Spine/Char/fixture/alternate.prefab';
}), /legacy receipt primary output identity 505/);
rejects(withLegacyReceiptNoAltPilot5Evidence(row => { row.legacyReceipt.outputSHA256 = '0'.repeat(64); }),
  /legacy receipt image receipt 505/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-legacy-receipt-noalt-pilot5/skin-505.webp';
}, /native skin source-only public path exposure/);

const legacyReceiptNoAltRepeat29Proof = JSON.parse(input.legacyReceiptNoAltRepeat29EvidenceText);
assert.deepEqual(legacyReceiptNoAltRepeat29Proof.records.map(row => row.skinId), [3502, 8901, 10801, 12204, 12902, 9916803, 9917103, 9917202, 9917303, 9917602, 9918601, 9918602, 9918801, 9918901, 9918902, 9919001, 9919101, 9919201, 9919301, 9919701, 9920301, 9920501, 9920601, 9920801, 9921501, 9921601, 9921701, 9922001, 9922201]);
const withLegacyReceiptNoAltRepeat29Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.legacyReceiptNoAltRepeat29EvidenceText);
  mutate(doc.records[0]);
  value.legacyReceiptNoAltRepeat29EvidenceText = JSON.stringify(doc);
};
for (const field of ['Spine2AssetPath', 'SpineBackground']) {
  rejects(withLegacyReceiptNoAltRepeat29Evidence(row => { row.rawPrimaryResource[field] = null; }),
    /legacy no-alt resource exact fields 3502/);
}
rejects(withLegacyReceiptNoAltRepeat29Evidence(row => { row.legacyImageLocator.Spine2 = null; }),
  /legacy receipt locator paths 3502/);
rejects(withLegacyReceiptNoAltRepeat29Evidence(row => { row.legacyReceipt.alternateBustPrefab = null; }),
  /legacy receipt exact fields 3502/);
rejects(withLegacyReceiptNoAltRepeat29Evidence(row => { row.legacyReceipt.charImageId = row.heroCharImageId; }),
  /legacy receipt distinct image locator 3502/);
rejects(withLegacyReceiptNoAltRepeat29Evidence(row => {
  row.heroId++;
  row.legacyReceipt.heroId = row.heroId;
}), /native skin owner\/order\/resource 3502/);
rejects(withLegacyReceiptNoAltRepeat29Evidence(row => {
  row.legacyReceipt.prefab = 'Spine/Char/fixture/alternate.prefab';
}), /legacy receipt primary output identity 3502/);
rejects(withLegacyReceiptNoAltRepeat29Evidence(row => { row.legacyReceipt.outputSHA256 = '0'.repeat(64); }),
  /legacy receipt image receipt 3502/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-legacy-receipt-noalt-repeat29/skin-3502.webp';
}, /native skin source-only public path exposure/);

const modernChangeCharsPilot5Proof = JSON.parse(input.modernChangeCharsPilot5EvidenceText);
assert.deepEqual(modernChangeCharsPilot5Proof.records.map(row => row.skinId), [3801, 5302, 9201, 12503, 9920701]);
const withModernChangeCharsPilot5Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.modernChangeCharsPilot5EvidenceText);
  mutate(doc.records[0], doc.records[1]);
  value.modernChangeCharsPilot5EvidenceText = JSON.stringify(doc);
};
rejects(withModernChangeCharsPilot5Evidence(row => { delete row.rawChangeChars; }),
  /modern ChangeChars exact ordered raw list 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.rawChangeChars[0].NewJobConnectionId++; }),
  /modern ChangeChars exact ordered raw list 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.rawChangeChars.push(row.rawChangeChars[0]); }),
  /modern ChangeChars exact ordered raw list 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.rawChangeChars.reverse(); }),
  /modern ChangeChars exact ordered raw list 3801/);
rejects(withModernChangeCharsPilot5Evidence((row, foreign) => { row.rawChangeChars = foreign.rawChangeChars; }),
  /modern ChangeChars exact ordered raw list 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.modernReceipt.changeChars.reverse(); }),
  /modern ChangeChars receipt list 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { delete row.modernReceipt.changeChars; }),
  /modern ChangeChars exact receipt fields 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.changeCharsEvidenceOnly = false; }),
  /modern ChangeChars evidence-only boundary 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.modernReceipt.heroSkinRow++; }),
  /modern ChangeChars physical source rows 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.originals.CharImageSkinResourceInfo.row++; }),
  /modern ChangeChars physical source rows 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => {
  row.heroId++;
  row.modernReceipt.heroId = row.heroId;
}), /native skin owner\/order\/resource 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.modernReceipt.heroId++; }),
  /modern ChangeChars receipt identity and primary-only 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.modernReceipt.alternateBustPrefab = row.prefab; }),
  /modern ChangeChars receipt identity and primary-only 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.rawPrimaryResource.Spine2AssetPath = null; }),
  /modern ChangeChars primary-only resource fields 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.rawPrimaryResource.SpineBackground = null; }),
  /modern ChangeChars primary-only resource fields 3801/);
rejects(withModernChangeCharsPilot5Evidence(row => { row.modernReceipt.outputBytes++; }),
  /modern ChangeChars image receipt 3801/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-modern-changechars-pilot5/skin-3801.webp';
}, /native skin source-only public path exposure/);

const modernChangeCharsRepeat12Proof = JSON.parse(input.modernChangeCharsRepeat12EvidenceText);
assert.deepEqual(modernChangeCharsRepeat12Proof.records.map(row => row.skinId), [5301, 5303, 9202, 9203, 9204, 12501, 12502, 13301, 9917501, 9917502, 9917503, 9921201]);
const withModernChangeCharsRepeat12Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.modernChangeCharsRepeat12EvidenceText);
  mutate(doc.records[0]);
  value.modernChangeCharsRepeat12EvidenceText = JSON.stringify(doc);
};
rejects(withModernChangeCharsRepeat12Evidence(row => { row.rawChangeChars[0].NewJobConnectionId++; }),
  /modern ChangeChars exact ordered raw list 5301/);
rejects(withModernChangeCharsRepeat12Evidence(row => { row.modernReceipt.changeChars[0].NewJobConnectionId++; }),
  /modern ChangeChars receipt list 5301/);
rejects(withModernChangeCharsRepeat12Evidence(row => { row.modernReceipt.resourceRow++; }),
  /modern ChangeChars physical source rows 5301/);
rejects(withModernChangeCharsRepeat12Evidence(row => { row.changeCharsEvidenceOnly = false; }),
  /modern ChangeChars evidence-only boundary 5301/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-modern-changechars-repeat12/skin-5301.webp';
}, /native skin source-only public path exposure/);

const modernSummonsPilot5Proof = JSON.parse(input.modernSummonsPilot5EvidenceText);
assert.deepEqual(modernSummonsPilot5Proof.records.map(row => row.skinId), [5901, 9401, 11903, 9916802, 9919901]);
const withModernSummonsPilot5Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.modernSummonsPilot5EvidenceText);
  mutate(doc.records[0]);
  value.modernSummonsPilot5EvidenceText = JSON.stringify(doc);
};
rejects(withModernSummonsPilot5Evidence(row => { delete row.rawSummonSkins; }),
  /modern SummonSkins exact ordered raw list 5901/);
rejects(withModernSummonsPilot5Evidence(row => { row.rawSummonSkins.reverse(); }),
  /modern SummonSkins exact ordered raw list 5901/);
rejects(withModernSummonsPilot5Evidence(row => { row.rawSummonSkins.push(row.rawSummonSkins[0]); }),
  /modern SummonSkins exact ordered raw list 5901/);
rejects(withModernSummonsPilot5Evidence(row => { row.modernReceipt.summonSkins[0].SkinId++; }),
  /modern SummonSkins receipt list 5901/);
rejects(withModernSummonsPilot5Evidence(row => { row.modernReceipt.resourceRow++; }),
  /modern SummonSkins physical source rows 5901/);
rejects(withModernSummonsPilot5Evidence(row => {
  row.heroId = row.rawSummonSkins[0].HeroId;
  row.modernReceipt.heroId = row.heroId;
}), /native skin owner\/order\/resource 5901/);
rejects(withModernSummonsPilot5Evidence(row => { row.modernReceipt.heroId = row.rawSummonSkins[0].HeroId; }),
  /modern SummonSkins receipt identity and primary-only 5901/);
rejects(withModernSummonsPilot5Evidence(row => { row.modernReceipt.purpose = 'main Hero with composite'; }),
  /modern SummonSkins receipt identity and primary-only 5901/);
rejects(withModernSummonsPilot5Evidence(row => { row.summonSkinsEvidenceOnly = false; }),
  /modern SummonSkins evidence-only boundary 5901/);
rejects(withModernSummonsPilot5Evidence(row => { row.rawChangeChars = []; }),
  /modern SummonSkins evidence-only boundary 5901/);
rejects(withModernSummonsPilot5Evidence(row => { row.rawPrimaryResource.Spine2AssetPath = null; }),
  /modern SummonSkins primary-only resource fields 5901/);
rejects(withModernSummonsPilot5Evidence(row => { row.modernReceipt.outputBytes++; }),
  /modern SummonSkins image receipt 5901/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-modern-summons-pilot5/skin-5901.webp';
}, /native skin source-only public path exposure/);

const modernSummonsRepeat5Proof = JSON.parse(input.modernSummonsRepeat5EvidenceText);
assert.deepEqual(modernSummonsRepeat5Proof.records.map(row => row.skinId), [5902, 9402, 11901, 11902, 9916801]);
const withModernSummonsRepeat5Evidence = (mutate) => (value) => {
  const doc = JSON.parse(value.modernSummonsRepeat5EvidenceText);
  mutate(doc.records[0]);
  value.modernSummonsRepeat5EvidenceText = JSON.stringify(doc);
};
rejects(withModernSummonsRepeat5Evidence(row => { row.rawSummonSkins.reverse(); }),
  /modern SummonSkins exact ordered raw list 5902/);
rejects(withModernSummonsRepeat5Evidence(row => { row.modernReceipt.summonSkins[0].SkinId++; }),
  /modern SummonSkins receipt list 5902/);
rejects(withModernSummonsRepeat5Evidence(row => { row.modernReceipt.resourceRow++; }),
  /modern SummonSkins physical source rows 5902/);
rejects(withModernSummonsRepeat5Evidence(row => { row.modernReceipt.alternateBustPrefab = row.prefab; }),
  /modern SummonSkins receipt identity and primary-only 5902/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-modern-summons-repeat5/skin-5902.webp';
}, /native skin source-only public path exposure/);

const legacyAltBgPilot3Proof = JSON.parse(input.legacyAltBgPilot3EvidenceText);
assert.deepEqual(legacyAltBgPilot3Proof.records.map(row => row.skinId), [9922501, 9926401, 9928101]);
const mutateLegacyAltBg = (mutate) => (value) => {
  const doc = JSON.parse(value.legacyAltBgPilot3EvidenceText);
  mutate(doc.records[0]);
  value.legacyAltBgPilot3EvidenceText = JSON.stringify(doc);
};
rejects(mutateLegacyAltBg(row => { row.rawPrimaryResource.SpineBackground = row.prefab; }),
  /legacy alt\/BG exact resource paths 9922501/);
rejects(mutateLegacyAltBg(row => { row.legacyImageLocator.SpineBackground = row.legacyImageLocator.Spine2; }),
  /legacy alt\/BG exact locator paths 9922501/);
rejects(mutateLegacyAltBg(row => { row.legacyReceipt.charImageId = row.heroCharImageId; }),
  /legacy alt\/BG distinct locator 9922501/);
rejects(mutateLegacyAltBg(row => { row.legacyReceipt.prefab = row.legacyImageLocator.SpineBackground; }),
  /legacy alt\/BG primary output identity 9922501/);
rejects(mutateLegacyAltBg(row => { row.originals.HeroSkinInfo.row++; }),
  /legacy alt\/BG physical source rows 9922501/);
rejects(mutateLegacyAltBg(row => { row.sourceOrder++; }),
  /native skin owner\/order\/resource 9922501/);
rejects(mutateLegacyAltBg(row => { row.rawAcquisition.GetPathType = 4; }),
  /mixed skin raw GetPathType 9922501/);
rejects(mutateLegacyAltBg(row => { row.legacyReceipt.outputBytes++; }),
  /legacy alt\/BG image receipt 9922501/);
rejects(mutateLegacyAltBg(row => { row.alternateAndBackgroundEvidenceOnly = false; }),
  /legacy alt\/BG evidence-only boundary 9922501/);
rejects((value) => {
  value.legacyAltBgPilot3Assets[9922501].sha256 = '0'.repeat(64);
}, /native skin exact image identity 9922501/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-legacy-alt-bg-pilot3/skin-9922501.webp';
}, /native skin source-only public path exposure/);
const legacyAltBgFixture = await mkdtemp(join(tmpdir(), 'native-legacy-alt-bg-pilot3-'));
const legacyAltBgDir = 'assets/skin-admissions/native-legacy-alt-bg-pilot3';
const legacyAltBgFixtureDir = join(legacyAltBgFixture, legacyAltBgDir);
try {
  await mkdir(legacyAltBgFixtureDir, { recursive: true });
  for (const { skinId } of legacyAltBgPilot3Proof.records) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(legacyAltBgDir, name), join(legacyAltBgFixtureDir, name));
  }
  assert.deepEqual(await loadLegacyAltBgPilot3Assets(legacyAltBgFixture), input.legacyAltBgPilot3Assets);
  await copyFile(join(legacyAltBgFixtureDir, 'skin-9922501.webp'), join(legacyAltBgFixtureDir, 'skin-999999.webp'));
  await assert.rejects(loadLegacyAltBgPilot3Assets(legacyAltBgFixture), /native skin source file inventory/);
} finally {
  await rm(legacyAltBgFixture, { recursive: true, force: true });
}

const legacyAltNoBgRepeat2Proof = JSON.parse(input.legacyAltNoBgRepeat2EvidenceText);
assert.deepEqual(legacyAltNoBgRepeat2Proof.records.map(row => row.skinId), [704, 905]);
const mutateLegacyAltNoBg = (mutate) => (value) => {
  const doc = JSON.parse(value.legacyAltNoBgRepeat2EvidenceText);
  mutate(doc.records[0]);
  value.legacyAltNoBgRepeat2EvidenceText = JSON.stringify(doc);
};
rejects(mutateLegacyAltNoBg(row => { row.rawAcquisition.GetPathType = 2; }),
  /mixed skin raw GetPathType 704/);
rejects(mutateLegacyAltNoBg(row => { row.rawPrimaryResource.SpineBackground = row.prefab; }),
  /alternate Bust primary resource shape 704/);
rejects(mutateLegacyAltNoBg(row => { row.legacyReceipt.charImageId = row.heroCharImageId; }),
  /legacy receipt distinct image locator 704/);
rejects(mutateLegacyAltNoBg(row => { row.legacyImageLocator.Spine2 = row.prefab; }),
  /legacy receipt locator paths 704/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-legacy-alt-no-bg-repeat2/skin-704.webp';
}, /native skin source-only public path exposure/);
const legacyAltNoBgFixture = await mkdtemp(join(tmpdir(), 'native-legacy-alt-no-bg-repeat2-'));
const legacyAltNoBgDir = 'assets/skin-admissions/native-legacy-alt-no-bg-repeat2';
const legacyAltNoBgFixtureDir = join(legacyAltNoBgFixture, legacyAltNoBgDir);
try {
  await mkdir(legacyAltNoBgFixtureDir, { recursive: true });
  for (const { skinId } of legacyAltNoBgRepeat2Proof.records) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(legacyAltNoBgDir, name), join(legacyAltNoBgFixtureDir, name));
  }
  assert.deepEqual(await loadLegacyAltNoBgRepeat2Assets(legacyAltNoBgFixture), input.legacyAltNoBgRepeat2Assets);
  await rm(join(legacyAltNoBgFixtureDir, 'skin-704.webp'));
  await assert.rejects(loadLegacyAltNoBgRepeat2Assets(legacyAltNoBgFixture), /native skin source file inventory/);
} finally {
  await rm(legacyAltNoBgFixture, { recursive: true, force: true });
}

const specialNonSkinPilot2Proof = JSON.parse(input.specialNonSkinPilot2EvidenceText);
assert.deepEqual(specialNonSkinPilot2Proof.records.map(row => row.skinId), [3703, 8401]);
const mutateSpecialNonSkin = (mutate) => (value) => {
  const doc = JSON.parse(value.specialNonSkinPilot2EvidenceText);
  mutate(doc.records[0]);
  value.specialNonSkinPilot2EvidenceText = JSON.stringify(doc);
};
rejects(mutateSpecialNonSkin(row => { row.rawAcquisition.GetPathType = null; }),
  /mixed skin raw GetPathType 3703/);
rejects((value) => {
  const doc = JSON.parse(value.specialNonSkinPilot2EvidenceText);
  doc.records[1].rawAcquisition.GetPathType = '2';
  value.specialNonSkinPilot2EvidenceText = JSON.stringify(doc);
}, /mixed skin raw GetPathType 8401/);
rejects(mutateSpecialNonSkin(row => { row.locatorReceipt.explicitNonSkinCharImageId = row.skinId; }),
  /non-skin locator distinct identity 3703/);
rejects(mutateSpecialNonSkin(row => { row.locatorReceipt.explicitNonSkinCharImageId = row.heroCharImageId; }),
  /non-skin locator distinct identity 3703/);
rejects(mutateSpecialNonSkin(row => { row.explicitNonSkinLocator.Spine = row.prefab; }),
  /non-skin locator exact base Spine 3703/);
rejects(mutateSpecialNonSkin(row => { row.prefab = row.heroBasePrefab; row.rawPrimaryResource.SpineAssetPath = row.prefab; }),
  /non-skin locator evidence-only separation 3703/);
rejects(mutateSpecialNonSkin(row => { delete row.locatorReceipt.backgroundPrefab; }),
  /non-skin locator exact receipt fields 3703/);
rejects(mutateSpecialNonSkin(row => { row.locatorReceipt.backgroundPrefab = row.prefab; }),
  /non-skin locator primary-only receipt identity 3703/);
rejects(mutateSpecialNonSkin(row => { row.locatorReceipt.heroSkinOrder++; }),
  /non-skin locator receipt source rows and order 3703/);
rejects((value) => {
  value.specialNonSkinPilot2Assets[3703].sha256 = '0'.repeat(64);
}, /native skin exact image identity 3703/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-special-nonskin-noalt-pilot2/skin-3703.webp';
}, /native skin source-only public path exposure/);
const specialNonSkinFixture = await mkdtemp(join(tmpdir(), 'native-special-nonskin-noalt-pilot2-'));
const specialNonSkinDir = 'assets/skin-admissions/native-special-nonskin-noalt-pilot2';
const specialNonSkinFixtureDir = join(specialNonSkinFixture, specialNonSkinDir);
try {
  await mkdir(specialNonSkinFixtureDir, { recursive: true });
  for (const { skinId } of specialNonSkinPilot2Proof.records) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(specialNonSkinDir, name), join(specialNonSkinFixtureDir, name));
  }
  assert.deepEqual(await loadSpecialNonSkinPilot2Assets(specialNonSkinFixture), input.specialNonSkinPilot2Assets);
  await rm(join(specialNonSkinFixtureDir, 'skin-3703.webp'));
  await assert.rejects(loadSpecialNonSkinPilot2Assets(specialNonSkinFixture), /native skin source file inventory/);
} finally {
  await rm(specialNonSkinFixture, { recursive: true, force: true });
}

const specialNullAltBgPilot2Proof = JSON.parse(input.specialNullAltBgPilot2EvidenceText);
assert.deepEqual(specialNullAltBgPilot2Proof.records.map(row => row.skinId), [9922502, 9925101]);
const mutateSpecialNullAltBg = (mutate) => (value) => {
  const doc = JSON.parse(value.specialNullAltBgPilot2EvidenceText);
  mutate(doc.records[0]);
  value.specialNullAltBgPilot2EvidenceText = JSON.stringify(doc);
};
rejects(mutateSpecialNullAltBg(row => { delete row.locatorReceipt.explicitNonSkinCharImageId; }),
  /null locator exact receipt fields 9922502/);
rejects(mutateSpecialNullAltBg(row => { row.locatorReceipt.explicitNonSkinCharImageId = row.heroCharImageId; }),
  /null locator receipt and raw separation 9922502/);
rejects(mutateSpecialNullAltBg(row => { row.rawHeroSkinLocatorPresent = true; row.rawHeroSkinCharImageId = null; }),
  /null locator receipt and raw separation 9922502/);
rejects(mutateSpecialNullAltBg(row => { row.rawAcquisition.GetPathType = 2; }),
  /mixed skin raw GetPathType 9922502/);
rejects(mutateSpecialNullAltBg(row => { row.rawPrimaryResource.Spine2AssetPath = row.prefab; }),
  /null locator exact resource paths 9922502/);
rejects(mutateSpecialNullAltBg(row => { row.locatorReceipt.backgroundPrefab = null; }),
  /null locator primary-only receipt identity 9922502/);
rejects(mutateSpecialNullAltBg(row => { row.locatorReceipt.prefab = row.locatorReceipt.backgroundPrefab; }),
  /null locator primary-only receipt identity 9922502/);
rejects(mutateSpecialNullAltBg(row => { row.alternateAndBackgroundEvidenceOnly = false; }),
  /null locator evidence-only boundary 9922502/);
rejects(mutateSpecialNullAltBg(row => { row.rawChangeChars = []; }), /null locator evidence-only boundary 9922502/);
rejects(mutateSpecialNullAltBg(row => { row.rawSummonSkins = []; }), /null locator evidence-only boundary 9922502/);
rejects(mutateSpecialNullAltBg(row => { row.locatorReceipt.heroSkinOrder++; }),
  /null locator receipt source rows and order 9922502/);
rejects((value) => {
  value.specialNullAltBgPilot2Assets[9922502].sha256 = '0'.repeat(64);
}, /native skin exact image identity 9922502/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-special-null-alt-bg-pilot2/skin-9922502.webp';
}, /native skin source-only public path exposure/);
const specialNullAltBgFixture = await mkdtemp(join(tmpdir(), 'native-special-null-alt-bg-pilot2-'));
const specialNullAltBgDir = 'assets/skin-admissions/native-special-null-alt-bg-pilot2';
const specialNullAltBgFixtureDir = join(specialNullAltBgFixture, specialNullAltBgDir);
try {
  await mkdir(specialNullAltBgFixtureDir, { recursive: true });
  for (const { skinId } of specialNullAltBgPilot2Proof.records) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(specialNullAltBgDir, name), join(specialNullAltBgFixtureDir, name));
  }
  assert.deepEqual(await loadSpecialNullAltBgPilot2Assets(specialNullAltBgFixture), input.specialNullAltBgPilot2Assets);
  await rm(join(specialNullAltBgFixtureDir, 'skin-9922502.webp'));
  await assert.rejects(loadSpecialNullAltBgPilot2Assets(specialNullAltBgFixture), /native skin source file inventory/);
} finally {
  await rm(specialNullAltBgFixture, { recursive: true, force: true });
}

const modernAltNoBgPilot2Proof = JSON.parse(input.modernAltNoBgPilot1EvidenceText);
assert.deepEqual(modernAltNoBgPilot2Proof.records.map(row => row.skinId), [3003]);
const mutateModernAltNoBg = (mutate) => (value) => {
  const doc = JSON.parse(value.modernAltNoBgPilot1EvidenceText);
  mutate(doc.records[0]);
  value.modernAltNoBgPilot1EvidenceText = JSON.stringify(doc);
};
rejects(mutateModernAltNoBg(row => { row.rawAcquisition.GetPathType = 0; }),
  /mixed skin raw GetPathType 3003/);
rejects(mutateModernAltNoBg(row => { row.rawHeroSkinCharImageId = null; }),
  /modern alt source locator absence 3003/);
rejects(mutateModernAltNoBg(row => { row.locatorReceipt.charImageId = 3003; }),
  /modern alt exact receipt fields 3003/);
rejects(mutateModernAltNoBg(row => { row.rawPrimaryResource.SpineBackground = row.prefab; }),
  /modern alt exact resource fields 3003/);
rejects(mutateModernAltNoBg(row => { row.rawPrimaryResource.ID++; }),
  /modern alt exact resource paths 3003/);
rejects(mutateModernAltNoBg(row => { row.locatorReceipt.prefab = row.locatorReceipt.alternateBustPrefab; }),
  /modern alt primary-only receipt identity 3003/);
rejects(mutateModernAltNoBg(row => { row.locatorReceipt.alternateBustPrefab = row.prefab; }),
  /modern alt primary-only receipt identity 3003/);
rejects(mutateModernAltNoBg(row => { row.locatorReceipt.heroSkinRow++; }),
  /modern alt receipt source rows 3003/);
rejects(mutateModernAltNoBg(row => { row.heroId++; row.locatorReceipt.heroId = row.heroId; }),
  /native skin owner\/order\/resource 3003/);
rejects(mutateModernAltNoBg(row => { row.alternateAndModelReferencesEvidenceOnly = false; }),
  /modern alt evidence-only boundary 3003/);
rejects(mutateModernAltNoBg(row => { row.rawChangeChars = []; }), /modern alt evidence-only boundary 3003/);
rejects(mutateModernAltNoBg(row => { row.rawSummonSkins = []; }), /modern alt evidence-only boundary 3003/);
rejects((value) => {
  value.modernAltNoBgPilot1Assets[3003].sha256 = '0'.repeat(64);
}, /native skin exact image identity 3003/);
rejects((value) => {
  value.publicAssets.assets[0].imageUrl = './assets/skin-admissions/native-modern-alt-no-bg-pilot1/skin-3003.webp';
}, /native skin source-only public path exposure/);
const modernAltNoBgFixture = await mkdtemp(join(tmpdir(), 'native-modern-alt-no-bg-pilot1-'));
const modernAltNoBgDir = 'assets/skin-admissions/native-modern-alt-no-bg-pilot1';
const modernAltNoBgFixtureDir = join(modernAltNoBgFixture, modernAltNoBgDir);
try {
  await mkdir(modernAltNoBgFixtureDir, { recursive: true });
  for (const { skinId } of modernAltNoBgPilot2Proof.records) {
    const name = `skin-${skinId}.webp`;
    await copyFile(join(modernAltNoBgDir, name), join(modernAltNoBgFixtureDir, name));
  }
  assert.deepEqual(await loadModernAltNoBgPilot1Assets(modernAltNoBgFixture), input.modernAltNoBgPilot1Assets);
  const extra = join(modernAltNoBgFixtureDir, 'skin-999999.webp');
  await copyFile(join(modernAltNoBgFixtureDir, 'skin-3003.webp'), extra);
  await assert.rejects(loadModernAltNoBgPilot1Assets(modernAltNoBgFixture), /native skin source file inventory/);
  await rm(extra);
  await rm(join(modernAltNoBgFixtureDir, 'skin-3003.webp'));
  await assert.rejects(loadModernAltNoBgPilot1Assets(modernAltNoBgFixture), /native skin source file inventory/);
} finally {
  await rm(modernAltNoBgFixture, { recursive: true, force: true });
}
