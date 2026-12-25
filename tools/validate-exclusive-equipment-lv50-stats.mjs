import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual as equal } from 'node:util';
import { validateExclusiveEquipmentIdentity } from './validate-exclusive-equipment-identity.mjs';

const ownerPath = 'canonical/exclusive-equipment-lv50-stats.v1.json';
const proofPath = 'evidence/source/equipment/exclusive-equipment-lv50-stats-pilot5.v1.json';
const scope = 'Internal Exclusive Equipment level-50 numeric stats pilot';
const sources = {
  equipment: {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    ref: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
    path: 'data/configdata/ConfigDataEquipmentInfo.json',
    bytes: 1343806,
    sha256: 'b4e4a27c68a7038c1b282140b82a634c9d18c348f79b9e6d411840c7ffe54e70',
    gitBlob: '353c4f00b44a2ba0f8eb32dd03a76c3224635d04'
  },
  consumer: {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    ref: '7318905d9bc95f058b9599823a199f54793ebe26',
    path: 'data/generated/equipment_stage3_5_exclusive_consumer.json',
    bytes: 685033,
    sha256: 'a10c2a7e1c4f5ff5d4d15d6a2526bcf72216ca508c6ae8f5735217063278b56a',
    gitBlob: '014885f23a507f6c0171172290f010a351e015c5'
  },
  formula: {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    ref: '7318905d9bc95f058b9599823a199f54793ebe26',
    path: 'scripts/build-equipment-stage2-4-stats.mjs',
    bytes: 3266,
    sha256: '9554947a60659405d4ec0d4d7622a81cb421b4e0c02f01767f829f9d8c6d7589',
    gitBlob: '1497d9f37d5299ad7019c7c50e2cdc6661ed58b4'
  }
};
// The two identical stat pairs on 273 and 638 still have distinct physical rows.
const pilot = [[273, '/230'], [638, '/495'], [274, '/231'], [275, '/232'], [276, '/233']];
const ids = pilot.map(([id]) => id);
const rawKeys = ['ID', 'Rank', 'Property1_ID', 'Property1_Value', 'Property1_LevelUpValue',
  'Property2_ID', 'Property2_Value', 'Property2_LevelUpValue'];
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const exactKeys = (value, keys) => value !== null && typeof value === 'object' &&
  !Array.isArray(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
function check(ok, reason) {
  if (!ok) throw new Error('Exclusive Equipment Lv50 stats validation failed: ' + reason);
}

async function load(path, role) {
  let bytes;
  try {
    bytes = await readFile(path);
  } catch (error) {
    check(error.code !== 'ENOENT', role + ' file missing');
    throw error;
  }
  try {
    return { bytes, data: JSON.parse(bytes.toString('utf8')) };
  } catch (error) {
    check(!(error instanceof SyntaxError), role + ' JSON invalid');
    throw error;
  }
}

function unique(values, role) {
  const seen = new Set();
  for (const id of values) {
    check(!seen.has(id), 'duplicate ' + role + ' Equipment ID=' + id);
    seen.add(id);
  }
}

function validatePilot(owner, proof, approved) {
  check(exactKeys(owner, ['schemaVersion', 'scope', 'level', 'records']) &&
    owner.schemaVersion === 1 && owner.scope === scope && owner.level === 50 &&
    Array.isArray(owner.records) && owner.records.every(row =>
      exactKeys(row, ['equipmentId', 'properties', 'provenance']) && Number.isSafeInteger(row.equipmentId) &&
      Array.isArray(row.properties) && row.properties.length === 2 &&
      row.properties.every(property => exactKeys(property, ['slot', 'propertyId', 'maxValue']))),
  'owner schema mismatch');
  check(exactKeys(proof, ['schemaVersion', 'sources', 'records']) && proof.schemaVersion === 1 &&
    Array.isArray(proof.records) && proof.records.every(row =>
      exactKeys(row, ['recordLocator', 'rawFields']) && exactKeys(row.rawFields, rawKeys) &&
      Number.isSafeInteger(row.rawFields.ID)), 'proof schema mismatch');
  check(equal(proof.sources, sources), 'proof source pin mismatch');

  const ownerIds = owner.records.map(row => row.equipmentId);
  unique(ownerIds, 'owner');
  for (const id of ownerIds) check(approved.has(id), 'owner Equipment ID is not approved Exclusive Equipment: ' + id);
  check(equal(ownerIds, ids), 'owner ID set or order mismatch');
  const proofIds = proof.records.map(row => row.rawFields.ID);
  unique(proofIds, 'proof');
  check(equal(proofIds, ids), 'proof Equipment ID set or order mismatch');

  for (const [i, [id, locator]] of pilot.entries()) {
    const { recordLocator, rawFields } = proof.records[i];
    check(recordLocator === locator, 'equipment physical locator mismatch for ID=' + id);
    check(rawFields.Rank === 4, 'equipment Rank mismatch for ID=' + id);
    check(rawKeys.every(key => Number.isSafeInteger(rawFields[key]) && rawFields[key] >= 0),
      'equipment raw integer mismatch for ID=' + id);
  }
  // Frozen ordered raw projection, independent of the submitted values and their derived totals.
  check(sha256(JSON.stringify(proof.records)) === '360ac9bc4e3ba7167fbdec7d6a541279efadd8f1e632ed51bd3dd2941921b0ab',
    'proof ordered raw projection digest mismatch');
  for (const [i, row] of owner.records.entries()) {
    const raw = proof.records[i].rawFields;
    const properties = [1, 2].map(slot => {
      const key = 'Property' + slot;
      return {
        slot,
        propertyId: raw[key + '_ID'],
        maxValue: Math.round(raw[key + '_Value'] + raw[key + '_LevelUpValue'] * 49 / 10)
      };
    });
    check(equal(row.properties, properties), 'owner typed Lv50 stats mismatch for ID=' + row.equipmentId);
    check(row.provenance === proofPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + row.equipmentId);
  }
}

export async function loadAndValidateExclusiveEquipmentLv50Stats(root) {
  const canonical = JSON.parse(await readFile(resolve(root, 'canonical/exclusive-equipment.v1.json'), 'utf8'));
  const evidenceText = await readFile(resolve(root, 'evidence/exclusive-equipment-identity.v1.json'), 'utf8');
  validateExclusiveEquipmentIdentity({ canonical, evidence: JSON.parse(evidenceText), evidenceText });
  const owner = await load(resolve(root, ownerPath), 'owner');
  const proof = await load(resolve(root, proofPath), 'proof');
  validatePilot(owner.data, proof.data, new Set(canonical.records.map(row => row.equipmentId)));
  check(sha256(proof.bytes) === 'dd7ef6215fa024dd52c8a0ce71e745f15957ae86928091e91f0b8f3169fe5a67', 'proof bytes mismatch');
  check(sha256(owner.bytes) === 'f261a93b429287d1ec89c1c4e0c1f1ed926d9205cf80ba1438f3c9461b3060d3', 'owner bytes mismatch');
  return owner.data.records;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const records = await loadAndValidateExclusiveEquipmentLv50Stats(process.cwd());
    const count = records.reduce((sum, row) => sum + row.properties.length, 0);
    process.stdout.write('Exclusive Equipment Lv50 stats: PASS (' + records.length + ' records; ' + count + ' properties)\n');
  } catch (error) {
    process.stderr.write(error.message + '\n');
    process.exitCode = 1;
  }
}
