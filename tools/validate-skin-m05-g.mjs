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

const DIRECT_NATIVE_SKIN = {
  ids: [501, 502, 503, 504, 701, 703, 801, 802, 899, 804, 806, 901, 903, 1001, 1003, 1101, 1102, 1103, 1201, 1205, 1301, 1499, 1404, 1407, 1501, 1503, 1504, 1505, 1801, 1899, 2002, 2501, 2503, 2504, 2602, 2603, 2604, 2605, 2701, 2802, 2899, 2805, 2901, 2903, 2904, 2905, 3001, 3103, 3303, 3601, 3799, 3902, 4801, 4901, 4902, 5102, 5199, 5103, 5104, 5105, 5299, 5203, 5204, 5404, 5503],
  directory: 'assets/skin-admissions/native-type4-direct65',
  evidencePath: 'evidence/assets/skin-native-type4-source-direct65.v1.json',
  evidenceSHA256: '4942e036d5f4bfbc2bd97ade8ad64c115418cb0f5d9aa28fcb757651758107e8',
  bindings: {
    501: [5, 1, 501, 5, "Spine/Char/Chris_ABS/Chris_Skin_Prefab.prefab"],
    502: [5, 2, 502, 5, "Spine/Char/Chris_ABS/Chris_Skin02_Prefab.prefab"],
    503: [5, 3, 503, 5, "Spine/Char/Chris_ABS/Chris_Skin03_Prefab.prefab"],
    504: [5, 4, 504, 5, "Spine/Char/Chris_ABS/Chris_Skin04_Prefab.prefab"],
    701: [7, 1, 701, 7, "Spine/Char/Bernhardt_ABS/Bernhardt_skin_Prefab.prefab"],
    703: [7, 3, 703, 7, "Spine/Char/Bernhardt_ABS/Bernhart_Skin03_Prefab.prefab"],
    801: [8, 1, 801, 8, "Spine/Char/Lana_ABS/Lana_Skin_Prefab.prefab"],
    802: [8, 2, 802, 8, "Spine/Char/Lana_ABS/Lana_Skin3_Prefab.prefab"],
    899: [8, 4, 899, 8, "Spine/Char/Lana_ABS/Lana_Skin4_Prefab.prefab"],
    804: [8, 5, 804, 8, "Spine/Char/Lana_ABS/Lana_Skin5_Prefab.prefab"],
    806: [8, 7, 806, 8, "Spine/Char/Lana_ABS/Lana_Skin7_Prefab.prefab"],
    901: [9, 1, 901, 9, "Spine/Char/Bozel_ABS/Bozel_Skin_Prefab.prefab"],
    903: [9, 3, 903, 9, "Spine/Char/Bozel_ABS/Bozel_Skin03_Prefab.prefab"],
    1001: [10, 1, 1001, 10, "Spine/Char/Ledin_ABS/Ledin_Skin_Prefab.prefab"],
    1003: [10, 3, 1003, 10, "Spine/Char/Ledin_ABS/Ledin_Skin03_Prefab.prefab"],
    1101: [11, 1, 1101, 11, "Spine/Char/Nahm_ABS/Nahm_Skin02_Prefab.prefab"],
    1102: [11, 2, 1102, 11, "Spine/Char/Nahm_ABS/Nahm_Skin_Prefab.prefab"],
    1103: [11, 3, 1103, 11, "Spine/Char/Nahm_ABS/Nahm_Skin03_Prefab.prefab"],
    1201: [12, 1, 1201, 12, "Spine/Char/Elwin_ABS/Elwin_Skin_Prefab.prefab"],
    1205: [12, 5, 1205, 12, "Spine/Char/Elwin_ABS/Elwin_Skin05_Prefab.prefab"],
    1301: [13, 1, 1301, 13, "Spine/Char/Hein_ABS/Hein_Skin_Prefab.prefab"],
    1499: [14, 3, 1499, 14, "Spine/Char/Sherry_ABS/Sherry_Skin05_Prefab.prefab"],
    1404: [14, 4, 1404, 14, "Spine/Char/Sherry_ABS/Sherry_Skin06_Prefab.prefab"],
    1407: [14, 7, 1407, 14, "Spine/Char/Sherry_ABS/Sherry_Skin09_Prefab.prefab"],
    1501: [15, 1, 1501, 15, "Spine/Char/Riana_ABS/Riana_Skin_Prefab.prefab"],
    1503: [15, 3, 1503, 15, "Spine/Char/Riana_ABS/Riana_Skin03_Prefab.prefab"],
    1504: [15, 4, 1504, 15, "Spine/Char/Riana_ABS/Riana_SkinKFC_Prefab.prefab"],
    1505: [15, 5, 1505, 15, "Spine/Char/Riana_ABS/Riana_Skin04_Prefab.prefab"],
    1801: [18, 1, 1801, 18, "Spine/Char/Imelda_ABS/Imelda_Skin_Prefab.prefab"],
    1899: [18, 2, 1899, 18, "Spine/Char/Imelda_ABS/Imelda_Skin02_Prefab.prefab"],
    2002: [20, 2, 2002, 20, "Spine/Char/Sonia_ABS/Sonia_Skin02_Prefab.prefab"],
    2501: [25, 1, 2501, 25, "Spine/Char/Alutemurat_ABS/Alutemurat_Skin_Prefab.prefab"],
    2503: [25, 3, 2503, 25, "Spine/Char/Alutemurat_ABS/Alutemurat_Skin03_Prefab.prefab"],
    2504: [25, 4, 2504, 25, "Spine/Char/Alutemurat_ABS/Alutemurat_Skin04_Prefab.prefab"],
    2602: [26, 2, 2602, 26, "Spine/Char/Luna_ABS/Luna_Skin02_Prefab.prefab"],
    2603: [26, 3, 2603, 26, "Spine/Char/Luna_ABS/Luna_Skin03_Prefab.prefab"],
    2604: [26, 4, 2604, 26, "Spine/Char/Luna_ABS/Luna_Skin05_Prefab.prefab"],
    2605: [26, 5, 2605, 26, "Spine/Char/Luna_ABS/Luna_Skin06_Prefab.prefab"],
    2701: [27, 1, 2701, 27, "Spine/Char/Dehault_ABS/Dehault_Skin_Prefab.prefab"],
    2802: [28, 2, 2802, 28, "Spine/Char/Zalrahda_ABS/Zalrahda_Skin02_Prefab.prefab"],
    2899: [28, 5, 2899, 28, "Spine/Char/Zalrahda_ABS/Zalrahda_Skin04_Prefab.prefab"],
    2805: [28, 6, 2805, 28, "Spine/Char/Zalrahda_ABS/Zalrahda_Skin06_Prefab.prefab"],
    2901: [29, 1, 2901, 29, "Spine/Char/Tialice_ABS/Tialice_Skin01_Prefab.prefab"],
    2903: [29, 3, 2903, 29, "Spine/Char/Tialice_ABS/Tialice_Skin03_Prefab.prefab"],
    2904: [29, 4, 2904, 29, "Spine/Char/Tialice_ABS/Tialice_Skin04_Prefab.prefab"],
    2905: [29, 5, 2905, 29, "Spine/Char/Tialice_ABS/Tialice_Skin05_Prefab.prefab"],
    3001: [30, 1, 3001, 30, "Spine/Char/Leafani_ABS/Leafani_Skin01_Prefab.prefab"],
    3103: [31, 3, 3103, 31, "Spine/Char/Sofia_ABS/Sofia_Skin03_Prefab.prefab"],
    3303: [33, 3, 3303, 33, "Spine/Char/Freya_ABS/Freya_Skin03_Prefab.prefab"],
    3601: [36, 1, 3601, 36, "Spine/Char/SilverWolf_ABS/SilverWolf_Skin_Prefab.prefab"],
    3799: [37, 2, 3799, 37, "Spine/Char/Zigodlla_ABS/Zigodlla_Skin02_Prefab.prefab"],
    3902: [39, 2, 3902, 39, "Spine/Char/Flakia_ABS/Flakia_Skin02_Prefab.prefab"],
    4801: [48, 1, 4801, 48, "Spine/Char/Alan_ABS/Alan_Skin01_Prefab.prefab"],
    4901: [49, 1, 4901, 49, "Spine/Char/Fana_ABS/Fana_Skin_Prefab.prefab"],
    4902: [49, 2, 4902, 49, "Spine/Char/Fana_ABS/Fana_Skin02_Prefab.prefab"],
    5102: [51, 2, 5102, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin02_Prefab.prefab"],
    5199: [51, 3, 5199, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin03_Prefab.prefab"],
    5103: [51, 4, 5103, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin04_Prefab.prefab"],
    5104: [51, 5, 5104, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin05_Prefab.prefab"],
    5105: [51, 6, 5105, 51, "Spine/Char/Schelfaniel_ABS/Schelfaniel_Skin06_Prefab.prefab"],
    5299: [52, 3, 5299, 52, "Spine/Char/Angelina_ABS/Angelina_Skin03_Prefab.prefab"],
    5203: [52, 4, 5203, 52, "Spine/Char/Angelina_ABS/Angelina_Skin04_Prefab.prefab"],
    5204: [52, 5, 5204, 52, "Spine/Char/Angelina_ABS/Angelina_Skin05_Prefab.prefab"],
    5404: [54, 4, 5404, 54, "Spine/Char/Listell_ABS/Listell_Skin04_Prefab.prefab"],
    5503: [55, 3, 5503, 55, "Spine/Char/Landius_ABS/Landius_Skin03_Prefab.prefab"],
  },
};
const PILOT_NATIVE_SKIN = {
  ids: NATIVE_SKIN_IDS,
  directory: NATIVE_SKIN_DIR,
  evidencePath: NATIVE_SKIN_EVIDENCE,
  evidenceSHA256: NATIVE_SKIN_EVIDENCE_SHA256,
  bindings: NATIVE_BINDINGS,
};
const NATIVE_SKIN_BATCHES = [PILOT_NATIVE_SKIN, DIRECT_NATIVE_SKIN];

function nativeSkinPath(directory, skinId) {
  return `${directory}/skin-${skinId}.webp`;
}

function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

export function loadNativeSkinAssets(root = process.cwd()) {
  return loadNativeSkinBatch(root, PILOT_NATIVE_SKIN);
}

export function loadDirectNativeSkinAssets(root = process.cwd()) {
  return loadNativeSkinBatch(root, DIRECT_NATIVE_SKIN);
}

async function loadNativeSkinBatch(root, { ids, directory }) {
  const absoluteRoot = resolve(root);
  for (const path of ['assets', 'assets/skin-admissions', directory]) {
    assert.ok((await lstat(resolve(absoluteRoot, path))).isDirectory(), 'native skin source directory must be real');
  }
  const entries = await readdir(resolve(absoluteRoot, directory), { withFileTypes: true });
  same(entries.filter((entry) => entry.isFile()).map((entry) => entry.name).sort(),
    ids.map((id) => `skin-${id}.webp`).sort(), 'native skin source file inventory');
  assert.ok(entries.every((entry) => entry.isFile()), 'native skin source files must be regular');
  const actual = {};
  for (const id of ids) {
    const path = resolve(absoluteRoot, nativeSkinPath(directory, id));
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
    heroIdentities, nativeSkinEvidenceText, nativeSkinAssets, directNativeSkinEvidenceText, directNativeSkinAssets } = input;
  const ids = NATIVE_SKIN_BATCHES.flatMap((batch) => batch.ids);
  const excluded = new Set(ids);
  assert.equal(excluded.size, ids.length, 'native skin source-only batch overlap');
  same(assetRegistry.sourceOnlyRecords, NATIVE_SKIN_BATCHES.flatMap((batch) => batch.ids.map((skinId) => ({
    skinId, assetRecordSkinId: skinId, assetEvidence: batch.evidencePath,
    admissionStatus: 'SOURCE_ONLY', assetValidator: 'tools/validate-skin-m05-g.mjs',
  }))), 'native skin source-only registry and ID order');
  for (const rows of [assetRegistry.records, admissions.admissions, publication.approvals,
    composed.skins, publicConsumer.skins, publicAssets.assets, m03Consumer.skins]) {
    assert.ok(rows.every((row) => !excluded.has(row.skinId)), 'native skin source-only owner or publication overlap');
  }
  assert.ok([publication.approvals, publicAssets.assets].every((rows) =>
    NATIVE_SKIN_BATCHES.every((batch) => !JSON.stringify(rows).includes(batch.directory + '/'))),
  'native skin source-only public path exposure');

  const pilotCount = validateNativeSkinBatch(PILOT_NATIVE_SKIN, nativeSkinEvidenceText, nativeSkinAssets, heroIdentities);
  const directCount = validateNativeSkinBatch(DIRECT_NATIVE_SKIN, directNativeSkinEvidenceText, directNativeSkinAssets, heroIdentities);
  return pilotCount + directCount;
}

function validateNativeSkinBatch({ ids, directory, bindings, evidenceSHA256 }, nativeSkinEvidenceText, nativeSkinAssets, heroIdentities) {
  const evidence = JSON.parse(nativeSkinEvidenceText);
  assert.ok(evidence.schemaVersion === 1 && evidence.scope === 'NATIVE_TYPE4_SOURCE_ONLY'
    && evidence.publicationApproved === false && evidence.semanticAdmissionApproved === false
    && evidence.includedInBuild === false && evidence.clientReleaseSynchronization === 'UNPROVEN',
  'native skin source-only evidence boundary');
  same(evidence.records.map((row) => row.skinId), ids, 'native skin evidence ID order');
  same(Object.keys(nativeSkinAssets).map(Number).sort((a, b) => a - b),
    [...ids].sort((a, b) => a - b), 'native skin actual ID inventory');
  for (const row of evidence.records) {
    const id = row.skinId;
    assert.equal(row.encodedType, 4, `native skin encoded type ${id}`);
    same([row.heroId, row.sourceOrder, row.skinResourceId, row.heroCharImageId, row.prefab],
      bindings[id], `native skin owner/order/resource ${id}`);
    assert.equal(heroIdentities.records.filter((hero) => hero.heroId === row.heroId).length, 1,
      `native skin existing Hero identity ${id}`);
    assert.equal(row.sourcePath, nativeSkinPath(directory, id), `native skin exact source path ${id}`);
    same(row.decode.alphaExtrema, [0, 255], `native skin recorded alpha ${id}`);
    assert.equal(nativeSkinAssets[id].alphaChannel, true, `native skin WebP alpha ${id}`);
    same(nativeSkinAssets[id].dimensions, row.decode.dimensions, `native skin WebP canvas ${id}`);
    same([nativeSkinAssets[id].bytes, nativeSkinAssets[id].sha256, nativeSkinAssets[id].gitBlob],
      [row.transfer.image.bytes, row.transfer.image.sha256, row.transfer.image.gitBlob],
      `native skin exact image identity ${id}`);
  }
  assert.equal(sha256(nativeSkinEvidenceText), evidenceSHA256, 'native skin exact evidence SHA-256');
  return ids.length;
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
  input.directNativeSkinEvidenceText = await readFile(resolve(root, DIRECT_NATIVE_SKIN.evidencePath), 'utf8');
  input.directNativeSkinAssets = await loadDirectNativeSkinAssets(root);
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
