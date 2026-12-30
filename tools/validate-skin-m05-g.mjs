import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { skinAssetPathFromPublicUrl } from '../skin-asset-publication-contract.mjs';

const same = (a, b, label) => assert.deepEqual(a, b, label);
const read = async (root, path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));

const NATIVE_SKIN_IDS = [301, 401, 402, 499, 405];
const NATIVE_SKIN_DIR = 'assets/skin-admissions/native-type4-pilot5';
const NATIVE_SKIN_EVIDENCE = 'evidence/assets/skin-native-type4-source-pilot5.v1.json';
const NATIVE_SKIN_EVIDENCE_SHA256 = 'e704e9ecd675eec557464eaf0ad5f9f76aade513461a8df248c319839268bd67';
const NATIVE_BINDINGS = {
  301: [3, 1, 301, 3, "Spine/Char/Grenier_ABS/Grenier_Skin_Prefab.prefab"],
  401: [4, 1, 401, 4, "Spine/Char/Aimeeda_ABS/Aimeeda_Skin01_Prefab.prefab"],
  402: [4, 2, 402, 4, "Spine/Char/Aimeeda_ABS/Aimeeda_Skin02_Prefab.prefab"],
  499: [4, 4, 499, 4, "Spine/Char/Aimeeda_ABS/Aimeeda_Skin04_Prefab.prefab"],
  405: [4, 5, 405, 4, "Spine/Char/Aimeeda_ABS/Aimeeda_Skin05_Prefab.prefab"],
};

function nativeSkinPath(skinId) {
  return `${NATIVE_SKIN_DIR}/skin-${skinId}.webp`;
}

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

export async function loadNativeSkinAssets(root = process.cwd()) {
  const absoluteRoot = resolve(root);
  for (const path of ['assets', 'assets/skin-admissions', NATIVE_SKIN_DIR]) {
    assert.ok((await lstat(resolve(absoluteRoot, path))).isDirectory(), 'native skin source directory must be real');
  }
  const entries = await readdir(resolve(absoluteRoot, NATIVE_SKIN_DIR), { withFileTypes: true });
  same(entries.filter((entry) => entry.isFile()).map((entry) => entry.name).sort(),
    NATIVE_SKIN_IDS.map((id) => `skin-${id}.webp`).sort(), 'native skin source file inventory');
  assert.ok(entries.every((entry) => entry.isFile()), 'native skin source files must be regular');
  const actual = {};
  for (const id of NATIVE_SKIN_IDS) {
    const path = resolve(absoluteRoot, nativeSkinPath(id));
    assert.ok((await lstat(path)).isFile(), 'native skin source files must be regular');
    const bytes = await readFile(path);
    assert.ok(bytes.length >= 30 && bytes.toString('ascii', 0, 4) === 'RIFF'
      && bytes.readUInt32LE(4) + 8 === bytes.length && bytes.toString('ascii', 8, 16) === 'WEBPVP8X'
      && bytes.readUInt32LE(16) === 10, `native skin WebP container ${id}`);
    actual[id] = {
      bytes: bytes.length,
      sha256: sha256(bytes),
      gitBlob: createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex'),
      dimensions: [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1],
      alphaChannel: Boolean(bytes[20] & 0x10),
    };
  }
  return actual;
}

function validateNativeSkinSourceOnly(input) {
  const { assetRegistry, admissions, publication, composed, publicConsumer, publicAssets, m03Consumer,
    heroIdentities, nativeSkinEvidenceText, nativeSkinAssets } = input;
  same(assetRegistry.sourceOnlyRecords, NATIVE_SKIN_IDS.map((skinId) => ({
    skinId, assetRecordSkinId: skinId, assetEvidence: NATIVE_SKIN_EVIDENCE,
    admissionStatus: 'SOURCE_ONLY', assetValidator: 'tools/validate-skin-m05-g.mjs',
  })), 'native skin source-only registry and ID order');
  const excluded = new Set(NATIVE_SKIN_IDS);
  for (const rows of [assetRegistry.records, admissions.admissions, publication.approvals,
    composed.skins, publicConsumer.skins, publicAssets.assets, m03Consumer.skins]) {
    assert.ok(rows.every((row) => !excluded.has(row.skinId)), 'native skin source-only owner or publication overlap');
  }
  assert.ok([publication.approvals, publicAssets.assets].every((rows) =>
    !JSON.stringify(rows).includes(NATIVE_SKIN_DIR + '/')), 'native skin source-only public path exposure');

  const evidence = JSON.parse(nativeSkinEvidenceText);
  assert.ok(evidence.schemaVersion === 1 && evidence.scope === 'NATIVE_TYPE4_SOURCE_ONLY'
    && evidence.publicationApproved === false && evidence.semanticAdmissionApproved === false
    && evidence.includedInBuild === false && evidence.clientReleaseSynchronization === 'UNPROVEN',
  'native skin source-only evidence boundary');
  same(evidence.records.map((row) => row.skinId), NATIVE_SKIN_IDS, 'native skin evidence ID order');
  same(Object.keys(nativeSkinAssets).map(Number).sort((a, b) => a - b),
    [...NATIVE_SKIN_IDS].sort((a, b) => a - b), 'native skin actual ID inventory');
  for (const row of evidence.records) {
    const id = row.skinId;
    assert.equal(row.encodedType, 4, `native skin encoded type ${id}`);
    same([row.heroId, row.sourceOrder, row.skinResourceId, row.heroCharImageId, row.prefab],
      NATIVE_BINDINGS[id], `native skin owner/order/resource ${id}`);
    assert.equal(heroIdentities.records.filter((hero) => hero.heroId === row.heroId).length, 1,
      `native skin existing Hero identity ${id}`);
    assert.equal(row.sourcePath, nativeSkinPath(id), `native skin exact source path ${id}`);
    same(row.decode.alphaExtrema, [0, 255], `native skin recorded alpha ${id}`);
    assert.equal(nativeSkinAssets[id].alphaChannel, true, `native skin WebP alpha ${id}`);
    same(nativeSkinAssets[id].dimensions, row.decode.dimensions, `native skin WebP canvas ${id}`);
    same([nativeSkinAssets[id].bytes, nativeSkinAssets[id].sha256, nativeSkinAssets[id].gitBlob],
      [row.transfer.image.bytes, row.transfer.image.sha256, row.transfer.image.gitBlob],
      `native skin exact image identity ${id}`);
  }
  assert.equal(sha256(nativeSkinEvidenceText), NATIVE_SKIN_EVIDENCE_SHA256, 'native skin exact evidence SHA-256');
  return NATIVE_SKIN_IDS.length;
}

export function validateM05GData(input) {
  const { frozenIdentity, frozenRelations, frozenOrders, heroIdentities, admissions, assetRegistry, assetManifest,
    publication, composed, publicConsumer, publicAssets, m03Consumer, actualAssetDigests } = input;
  const sourceOnlyAssets = validateNativeSkinSourceOnly(input);
  const frozenRows = [
    { skinId: 102, heroId: 1, sourceOrder: 1 }, { skinId: 103, heroId: 1, sourceOrder: 2 },
    { skinId: 104, heroId: 1, sourceOrder: 3 }, { skinId: 105, heroId: 1, sourceOrder: 4 },
  ];
  same(frozenIdentity.records.map((r) => r.skinId), [102, 103, 104, 105], 'M01 Frozen scope drift');
  same(frozenRelations.records.map(({ skinId, heroId }) => ({ skinId, heroId })), frozenRows.map(({ skinId, heroId }) => ({ skinId, heroId })), 'M02 Frozen ownership drift');
  same(frozenOrders.records.map(({ skinId, sourceOrder }) => ({ skinId, sourceOrder })), frozenRows.map(({ skinId, sourceOrder }) => ({ skinId, sourceOrder })), 'M02 Frozen order drift');
  same(m03Consumer.skins, frozenRows, 'M03 frozen public consumer changed');
  assert.equal(admissions.schemaVersion, 1);
  assert.ok(Array.isArray(admissions.admissions));
  const heroIds = new Set(heroIdentities.records.map((row) => row.heroId));
  const rows = [...frozenRows];
  const seenAdmission = new Set();
  for (const admission of admissions.admissions) {
    assert.ok(['APPROVED', 'NOT_APPROVED', 'REVIEW'].includes(admission.status), 'invalid Admission approval status');
    assert.ok(Number.isSafeInteger(admission.skinId));
    assert.ok(!seenAdmission.has(admission.admissionId), 'duplicate Admission registry key');
    seenAdmission.add(admission.admissionId);
    if (admission.status !== 'APPROVED') continue;
    assert.ok(!rows.some((row) => row.skinId === admission.skinId), 'Admission overlaps Frozen SkinID');
    const id = admission.identity.records.find((r) => r.skinId === admission.skinId);
    const relation = admission.relation.records.find((r) => r.skinId === admission.skinId);
    const order = admission.order.records.find((r) => r.skinId === admission.skinId);
    assert.ok(id?.provenance && relation?.provenance && order?.provenance, 'registered claim missing provenance');
    assert.ok(Array.isArray(admission.evidenceRecords) && admission.evidenceRecords.length >= 3, 'registered claim evidence is missing');
    const evidenceByType = new Map(admission.evidenceRecords.map((evidence) => [evidence.claimType, evidence]));
    for (const [claimType, canonicalRecord] of [['skin-identity', id], ['skin-to-hero-ownership', relation], ['skin-source-order', order]]) {
      const evidence = evidenceByType.get(claimType);
      assert.ok(evidence && ['A', 'B'].includes(evidence.evidenceClass), `Claim ${claimType} lacks A/B provenance`);
      assert.ok(evidence.records.some((record) => record.skinId === admission.skinId), `Claim ${claimType} evidence lacks matching SkinID`);
      const evidencePath = canonicalRecord.provenance.split('#')[0];
      assert.ok(admission.evidence.includes(evidencePath) && evidencePath === evidence.path,
        `Claim ${claimType} provenance pointer is outside its Admission registry`);
      assert.ok(canonicalRecord.provenance.endsWith(`#records/skinId=${admission.skinId}`), `Claim ${claimType} pointer locator mismatch`);
      const evidenceRecord = evidence.records.find((record) => record.skinId === admission.skinId);
      if (claimType === 'skin-identity') assert.equal(evidenceRecord.sourceRecord.ID, admission.skinId);
      if (claimType === 'skin-to-hero-ownership') assert.equal(evidenceRecord.heroId, relation.heroId);
      if (claimType === 'skin-source-order') assert.equal(evidenceRecord.sourceOrder, order.sourceOrder);
    }
    rows.push({ skinId: admission.skinId, heroId: relation.heroId, sourceOrder: order.sourceOrder });
  }
  assert.equal(new Set(rows.map((row) => row.skinId)).size, rows.length, 'duplicate composed SkinID');
  const positions = new Set();
  for (const row of rows) {
    assert.ok(heroIds.has(row.heroId), `unresolved Hero FK ${row.heroId}`);
    assert.ok(Number.isSafeInteger(row.sourceOrder) && row.sourceOrder > 0);
    const position = `${row.heroId}:${row.sourceOrder}`;
    assert.ok(!positions.has(position), 'duplicate Source Order within Hero');
    positions.add(position);
  }
  rows.sort((a, b) => a.heroId - b.heroId || a.sourceOrder - b.sourceOrder);
  same(composed, { schemaVersion: 1, skins: rows }, 'composed Generated does not match Owner inputs');

  assert.equal(assetRegistry.schemaVersion, 1);
  const assetIds = new Set();
  const manifestById = new Map();
  for (const record of assetRegistry.records) {
    assert.ok(['APPROVED', 'NOT_APPROVED', 'REVIEW'].includes(record.admissionStatus));
    if (record.admissionStatus !== 'APPROVED') continue;
    assert.ok(rows.some((row) => row.skinId === record.skinId), 'Asset has no admitted Semantic');
    assert.ok(!assetIds.has(record.skinId), 'duplicate Asset Registry record');
    assetIds.add(record.skinId);
    assert.equal(record.assetRecordSkinId, record.skinId);
    assert.ok(record.assetEvidence && record.assetValidator, 'Asset Admission provenance or validator missing');
    const asset = assetManifest[record.assetEvidence]?.records.find((row) => row.skinId === record.assetRecordSkinId);
    assert.ok(asset && asset.skinId === record.skinId);
    manifestById.set(record.skinId, asset);
    assert.equal(asset.output.format, 'image/webp');
    assert.equal(asset.output.alpha.present, true);
    assert.equal(asset.output.alpha.transparentPixelsExist, true);
    assert.match(asset.output.sha256, /^[a-f0-9]{64}$/);
    assert.equal(actualAssetDigests[record.skinId], asset.output.sha256, `Asset hash mismatch ${record.skinId}`);
  }
  assert.ok(publication.approvals.every((row) => ['APPROVED', 'NOT_APPROVED', 'REVIEW'].includes(row.status)));
  const approved = publication.approvals.filter((row) => row.status === 'APPROVED');
  const approvalIds = new Set();
  const urls = new Set();
  for (const approval of approved) {
    assert.ok(rows.some((row) => row.skinId === approval.skinId), 'Publication approval has no Semantic');
    assert.ok(assetIds.has(approval.skinId), 'Publication approval has no Asset');
    assert.ok(!approvalIds.has(approval.skinId), 'duplicate Publication approval');
    assert.ok(!urls.has(approval.approvedUrl), 'duplicate public URL');
    assert.ok(skinAssetPathFromPublicUrl(approval.approvedUrl), 'Publication URL is outside supported Asset paths');
    assert.equal(skinAssetPathFromPublicUrl(approval.approvedUrl), manifestById.get(approval.skinId)?.output?.path,
      'approved URL differs from admitted Asset path');
    assert.ok(approval.approvalRecord);
    assert.equal(Boolean(approval.semanticAdmission), Boolean(approval.assetAdmission),
      'Publication owner references must include both Semantic and Asset Admission when supplied');
    if (approval.semanticAdmission) {
      assert.equal(typeof approval.semanticAdmission, 'string');
      assert.equal(typeof approval.assetAdmission, 'string');
    }
    approvalIds.add(approval.skinId); urls.add(approval.approvedUrl);
  }
  const intersection = rows.filter((row) => assetIds.has(row.skinId) && approvalIds.has(row.skinId));
  same(publicConsumer, { schemaVersion: 1, skins: intersection }, 'Public Consumer is not Semantic ∩ Asset ∩ Publication');
  same(publicAssets, { schemaVersion: 1, assets: intersection.map((row) => ({
    skinId: row.skinId, imageUrl: approved.find((approval) => approval.skinId === row.skinId).approvedUrl,
  })) }, 'Public Asset map is not approval intersection');
  return { status: 'PASS', frozen: frozenRows.length, composed: rows.length, assets: assetIds.size, published: intersection.length, sourceOnlyAssets };
}

export async function loadM05GInputs(root = process.cwd()) {
  const paths = {
    frozenIdentity: 'canonical/skin-identities.v1.json', frozenRelations: 'canonical/skin-hero-relations-m02.v1.json',
    frozenOrders: 'canonical/skin-source-orders-m02.v1.json', heroIdentities: 'canonical/hero-identities.v1.json',
    assetRegistry: 'canonical/skin-asset-registry-m05-g.v1.json',
    admissions: 'canonical/skin-admission-registry-m05-g.v1.json', publication: 'canonical/skin-publication-approvals-m05-g.v1.json',
    composed: 'generated/skin-consumer-composed-m05-g.v1.json', publicConsumer: 'generated/skin-consumer-public-m05-g.v1.json',
    publicAssets: 'generated/skin-assets-public-m05-g.v1.json', m03Consumer: 'generated/skin-consumer.v1.json',
  };
  const input = {};
  for (const [key, path] of Object.entries(paths)) input[key] = await read(root, path);
  input.nativeSkinEvidenceText = await readFile(resolve(root, NATIVE_SKIN_EVIDENCE), 'utf8');
  input.nativeSkinAssets = await loadNativeSkinAssets(root);
  input.assetManifest = {};
  input.actualAssetDigests = {};
  for (const record of input.assetRegistry.records.filter((row) => row.admissionStatus === 'APPROVED')) {
    input.assetManifest[record.assetEvidence] ??= await read(root, record.assetEvidence);
    const asset = input.assetManifest[record.assetEvidence].records.find((row) => row.skinId === record.assetRecordSkinId);
    input.actualAssetDigests[record.skinId] = createHash('sha256').update(await readFile(resolve(root, asset.output.path))).digest('hex');
  }
  const admittedRecords = [];
  for (const admission of input.admissions.admissions.filter((row) => row.status === 'APPROVED')) {
    for (const path of [admission.identityCanonical, admission.relationCanonical, admission.orderCanonical]) {
      admittedRecords.push(await read(root, path));
    }
  }
  let admittedIndex = 0;
  input.admissions = { ...input.admissions, admissions: await Promise.all(input.admissions.admissions.map(async (entry) => {
    if (entry.status !== 'APPROVED') return entry;
    const index = admittedIndex++;
    const evidenceRecords = await Promise.all(entry.evidence.map(async (path) => ({ path, ...await read(root, path) })));
    return { ...entry, identity: admittedRecords[index * 3], relation: admittedRecords[index * 3 + 1], order: admittedRecords[index * 3 + 2], evidenceRecords };
  })) };
  return input;
}

export async function validateM05G(root = process.cwd()) {
  const input = await loadM05GInputs(root);
  return validateM05GData(input);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.stdout.write(`M05-G semantic composition, Asset Registry and publication: PASS ${JSON.stringify(await validateM05G())}\n`);
}
