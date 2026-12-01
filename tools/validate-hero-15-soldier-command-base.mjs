import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export const CANONICAL = 'canonical/hero-soldier-command-base.v1.json';
export const LANCE_EVIDENCE = 'evidence/source/configdata/hero-16-soldier-command-base.v1.json';
export const EVIDENCE = 'evidence/source/configdata/hero-15-soldier-command-base.v1.json';
export const BATCH_EVIDENCE = 'evidence/source/configdata/hero-soldier-command-base-1-3-4-5-6.v1.json';
export const NEXT_BATCH_EVIDENCE = 'evidence/source/configdata/hero-soldier-command-base-7-8-9-10-11-12-13-14-17-18.v1.json';
const SOURCE_PATH = 'data/configdata/ConfigDataHeroInfo.json';
const HERO_IDENTITY = 'canonical/hero-identities.v1.json';
const SOURCE_FIELDS = { hp: 'HPCmd_INI', magicDf: 'MagicDFCmd_INI' };

const BATCH_FIELDS = { hp: 'HPCmd_INI', at: 'ATCmd_INI', df: 'DFCmd_INI', magicDf: 'MagicDFCmd_INI' };
const BATCH_SOURCE = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  path: SOURCE_PATH,
  byteLength: 16894185,
  gitBlobSha1: '728daab3370f0c7779449663ea02e638677944d4',
  sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b',
};
const BATCH_RECORDS = [
  { index: 1, id: 1, raw: { hp: 500, at: 1000, df: 500, magicDf: 500 } },
  { index: 2, id: 3, raw: { hp: 1000, at: 500, df: 1000 } },
  { index: 3, id: 4, raw: { hp: 1000, df: 500, magicDf: 1000 } },
  { index: 4, id: 5, raw: { df: 1000, magicDf: 1500 } },
  { index: 5, id: 6, raw: { hp: 1500, at: 1500 } },
];

const NEXT_BATCH_RECORDS = [
  { index: 6, id: 7, raw: { hp: 1000, at: 1000, df: 500, magicDf: 500 } },
  { index: 7, id: 8, raw: { at: 1500, magicDf: 1500 } },
  { index: 8, id: 9, raw: { hp: 1500, magicDf: 1500 } },
  { index: 9, id: 10, raw: { hp: 1000, df: 1000, magicDf: 1000 } },
  { index: 10, id: 11, raw: { at: 1500, df: 1000 } },
  { index: 11, id: 12, raw: { hp: 500, at: 1000, df: 1000, magicDf: 500 } },
  { index: 12, id: 13, raw: { at: 1500, magicDf: 1000 } },
  { index: 13, id: 14, raw: { at: 1000, df: 1000, magicDf: 1000 } },
  { index: 16, id: 17, raw: { hp: 1000, df: 500, magicDf: 1000 } },
  { index: 17, id: 18, raw: { hp: 1000, at: 1500 } },
];

function exactKeys(object, keys, label) {
  assert.deepEqual(Object.keys(object).sort(), [...keys].sort(), label);
}

function validateBatch(batch, canonicalRows, identities, transformation, expectedRecords, evidencePath) {
  exactKeys(batch, ['schemaVersion', 'source', 'records', 'transformation'], 'batch evidence schema');
  assert.equal(batch.schemaVersion, 1);
  exactKeys(batch.source, Object.keys(BATCH_SOURCE), 'batch source pin keys');
  for (const [key, expected] of Object.entries(BATCH_SOURCE)) {
    assert.equal(batch.source[key], expected, evidencePath + ' batch source pin ' + key);
  }
  assert.deepEqual(batch.transformation, transformation, 'batch normalization contract');
  assert.deepEqual(batch.records.map(row => row.rawRecord.ID), expectedRecords.map(r => r.id), 'batch evidence IDs');
  assert.deepEqual(canonicalRows.map(row => row.heroId), expectedRecords.map(r => r.id), 'batch canonical IDs');

  for (const [position, { index, id, raw }] of expectedRecords.entries()) {
    const evidenceRow = batch.records[position];
    const row = canonicalRows[position];
    const label = 'Hero ' + id + ' ';
    exactKeys(evidenceRow, ['recordIndex', 'recordLocator', 'heroIdentity', 'rawRecord', 'absentFields'], label + 'evidence schema');
    assert.equal(evidenceRow.recordIndex, index, label + 'source index');
    assert.equal(evidenceRow.recordLocator, SOURCE_PATH + '#/' + index, label + 'source locator');
    assert.equal(evidenceRow.heroIdentity, HERO_IDENTITY + '#heroId=' + id, label + 'registered locator');
    assert.equal(identities.records.filter(r => r.heroId === id).length, 1, label + 'registered endpoint');

    const stats = Object.keys(raw);
    const absent = Object.entries(BATCH_FIELDS).filter(([stat]) => !Object.hasOwn(raw, stat)).map(([, field]) => field);
    assert.deepEqual(evidenceRow.absentFields, absent, label + 'absent fields');
    exactKeys(evidenceRow.rawRecord, ['ID', ...stats.map(stat => BATCH_FIELDS[stat])], label + 'source field set');
    exactKeys(row, ['heroId', 'raw', 'base', 'provenance'], label + 'canonical schema');
    exactKeys(row.provenance, ['heroIdentity', 'raw', 'transformation'], label + 'provenance schema');
    exactKeys(row.raw, stats, label + 'raw keys');
    exactKeys(row.base, stats, label + 'base keys');
    exactKeys(row.provenance.raw, stats, label + 'raw pointer keys');

    const record = evidencePath + '#/records/' + position + '/rawRecord/';
    assert.equal(row.provenance.heroIdentity, record + 'ID', label + 'identity pointer');
    assert.equal(row.provenance.transformation, evidencePath + '#/transformation', label + 'normalization pointer');
    for (const stat of stats) {
      const field = BATCH_FIELDS[stat];
      const value = evidenceRow.rawRecord[field];
      assert.ok(Number.isInteger(value), label + field + ' integer');
      assert.equal(value, raw[stat], label + field + ' source value');
      assert.equal(row.raw[stat], value, label + stat + ' raw value');
      assert.equal(row.base[stat], value / transformation.divisor, label + stat + ' normalized percentage');
      assert.equal(row.provenance.raw[stat], record + field,
        label + stat + ' expected ' + record + field + ', got ' + row.provenance.raw[stat]);
    }
  }
}

export async function loadInputs(root = process.cwd()) {
  const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [evidence, lanceEvidence, batchEvidence, nextBatchEvidence, canonical, identities] = await Promise.all(
    [EVIDENCE, LANCE_EVIDENCE, BATCH_EVIDENCE, NEXT_BATCH_EVIDENCE, CANONICAL, HERO_IDENTITY].map(readJson),
  );
  return { evidence, lanceEvidence, batchEvidence, nextBatchEvidence, canonical, identities };
}

export function validateHero15SoldierCommandBase({ evidence, lanceEvidence, batchEvidence, nextBatchEvidence, canonical, identities }) {
  assert.equal(evidence.schemaVersion, 1);
  assert.deepEqual(evidence.source, {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
    tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
    snapshotDate: '2026-09-02T01:45:21Z',
    path: SOURCE_PATH,
    gitBlobSha1: '728daab3370f0c7779449663ea02e638677944d4',
    sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b',
    recordIndex: 14,
    recordLocator: `${SOURCE_PATH}#ID=15`,
  }, 'HeroInfo snapshot or record locator drift');
  assert.deepEqual(evidence.rawRecord, { ID: 15, HPCmd_INI: 1500, MagicDFCmd_INI: 1500 },
    'Only the exact present HeroInfo integers may be preserved');
  assert.deepEqual(evidence.absentFields, ['ATCmd_INI', 'DFCmd_INI'], 'Source absence drift');
  assert.deepEqual(evidence.fieldContract, {
    path: 'data/metadata/dump.cs',
    gitBlobSha1: '201bc8004792d13c52a26afc79f73e5ed8d1c2ac',
    sha256: '15f2030df8a0d3f9363adfe67113b01065eb70166c13a08f04a96d5e5edb2e31',
    message: 'ConfigDataHeroInfo',
    descriptorType: 'int',
    fieldNumbers: { ID: 2, HPCmd_INI: 21, DFCmd_INI: 22, ATCmd_INI: 23, MagicDFCmd_INI: 24 },
  }, 'HeroInfo descriptor drift');

  const heroId = evidence.rawRecord.ID;
  assert.equal(evidence.heroIdentity, `${HERO_IDENTITY}#heroId=${heroId}`);
  assert.equal(identities.records.filter((record) => record.heroId === heroId).length, 1,
    'The selected HeroInfo ID must resolve to exactly one Canonical Hero');
  assert.deepEqual(evidence.claimEvidence, {
    rawValuesAndHeroIdentity: 'A',
    percentageScaleAndTroopMetadata: 'B',
  });
  assert.equal(evidence.productionRuntimeDependency, false);
  assert.deepEqual(evidence.transformationEvidence, {
    commit: 'a490ba76da27095f3ef9dfe6ad66b0450cc7b24d',
    contract: {
      path: 'data/hero-basic-combat-stage4-5.v1.json',
      gitBlobSha1: '0566bfc26c54694f089fd765a9aefbe83208ca41',
      locator: '#semanticGates/id=heroSoldierModifiers',
    },
    validation: {
      path: 'data/validation/hero-basic-combat-stage4-5-summary.v1.json',
      gitBlobSha1: '1ea45f081238ff41995c4e444bc6f953c73c5e64',
      locator: '#semanticGates/id=heroSoldierModifiers',
    },
    producer: {
      path: 'scripts/prepare_hero_basic_combat_stage45.cjs',
      gitBlobSha1: '5e998a5621950072ed59440a20de551b8b51e676',
      locator: '#soldierModifiers',
    },
    comparison: {
      path: 'data/generated/hero-basic-combat.v1.json',
      gitBlobSha1: '01246ee5da8e988f0e95b6a29d20e6e5caa2c1e6',
      locator: '#heroId=15/soldierModifiers',
      raw: { hp: 1500, at: 0, df: 0, magicDf: 1500 },
      base: { hp: 15, at: 0, df: 0, magicDf: 15 },
    },
    rule: 'raw / 100 = percent',
    appliesTo: 'Hero-owned troop stat base metadata',
  }, 'Predecessor scale, scope, or provenance drift');

  const raw = Object.fromEntries(Object.entries(SOURCE_FIELDS).map(([key, field]) => [key, evidence.rawRecord[field]]));
  const base = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, value / 100]));
  const locators = Object.fromEntries(Object.entries(SOURCE_FIELDS).map(([key, field]) => [key, `${EVIDENCE}#rawRecord/${field}`]));
  const lance = lanceEvidence;
  assert.deepEqual(lance.source, {...evidence.source, recordIndex:15, recordLocator:SOURCE_PATH + '#/15'}, 'Lance base HeroInfo provenance');
  assert.equal(lance.schemaVersion, 1);
  assert.deepEqual(lance.rawRecord, { ID:16, HPCmd_INI:1000, ATCmd_INI:500, DFCmd_INI:1000 }, 'Lance explicit base fields');
  assert.deepEqual(lance.absentFields, ['MagicDFCmd_INI'], 'Lance absent base magic defense');
  assert.equal(identities.records.filter(row => row.heroId === lance.rawRecord.ID).length, 1);
  assert.deepEqual(lance.transformation, {commit:'57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff',
    path:'data/contracts/hero-soldier-command-base.v1.json',gitBlobSha1:'e7f2546945db23d5cc23c7707645100acc10c52f',
    locator:'#projection/normalization',divisor:100}, 'Lance base percentage contract');
  const fields = Object.entries({hp:'HPCmd_INI', at:'ATCmd_INI', df:'DFCmd_INI'});
  const lanceRaw = Object.fromEntries(fields.map(([stat, field]) => [stat,lance.rawRecord[field]]));
  const lanceRow = {heroId:lance.rawRecord.ID, raw:lanceRaw,
    base:Object.fromEntries(Object.entries(lanceRaw).map(([stat,value]) => [stat,value/lance.transformation.divisor])),
    provenance:{raw:Object.fromEntries(fields.map(([stat,field]) => [stat,LANCE_EVIDENCE+'#rawRecord/'+field])),
      heroIdentity:LANCE_EVIDENCE+'#rawRecord/ID',transformation:LANCE_EVIDENCE+'#transformation'}};
  const ids = canonical.records.map(row => row.heroId);
  const expectedIds = [heroId, lance.rawRecord.ID, ...BATCH_RECORDS.map(r => r.id), ...NEXT_BATCH_RECORDS.map(r => r.id)];
  assert.equal(new Set(ids).size, ids.length, 'duplicate canonical heroId');
  for (const { id } of BATCH_RECORDS) {
    assert.ok(ids.includes(id), 'missing #399 canonical row for Hero ' + id);
  }
  const nextStart = 2 + BATCH_RECORDS.length;
  for (const [index, expected] of expectedIds.entries()) {
    const candidate = index >= nextStart ? ' (new candidate ' + (index - nextStart + 1) + ')' : '';
    assert.equal(ids[index], expected,
      'canonical records[' + index + '] expected heroId=' + expected + ', got heroId=' + ids[index] + candidate);
  }
  assert.equal(ids.length, expectedIds.length, 'canonical record count');
  const batchRows = canonical.records.slice(2, nextStart);
  const nextRows = canonical.records.slice(nextStart);
  validateBatch(batchEvidence, batchRows, identities, lance.transformation, BATCH_RECORDS, BATCH_EVIDENCE);
  validateBatch(nextBatchEvidence, nextRows, identities, lance.transformation, NEXT_BATCH_RECORDS, NEXT_BATCH_EVIDENCE);
  assert.deepEqual(canonical, {
    schemaVersion: 1,
    scope: 'Hero-owned troop base modifier metadata for Heroes 15, 16, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 17 and 18. Copy explicit HeroInfo integers and divide by 100 without rounding to express percentages. Absent fields have no admitted value.',
    records: [{ heroId, raw, base, provenance: {
      raw: locators,
      heroIdentity: `${EVIDENCE}#rawRecord/ID`,
      transformation: `${EVIDENCE}#transformationEvidence`,
    } }, lanceRow, ...batchRows, ...nextRows],
  }, 'Canonical must preserve and normalize the original Hero 15 and 16 rows and owner schema');
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('tools/validate-hero-15-soldier-command-base.mjs')) {
  validateHero15SoldierCommandBase(await loadInputs());
  console.log('Hero Soldier Command base validation: PASS (17 heroes)');
}
