import assert from 'node:assert/strict';
import { copyFile, cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { buildSite } from './build.mjs';
import { BATCH_EVIDENCE, CANONICAL, EVIDENCE, LANCE_EVIDENCE, loadInputs, validateHero15SoldierCommandBase } from './validate-hero-15-soldier-command-base.mjs';

const baseline = await loadInputs();
validateHero15SoldierCommandBase(baseline);

const cases = [
  ['Lance absent magic defense materialized', ({lanceEvidence}) => { lanceEvidence.rawRecord.MagicDFCmd_INI = 0; }],
  ['wrong HeroInfo ID', ({ evidence }) => { evidence.rawRecord.ID = 16; }],
  ['missing Canonical Hero endpoint', ({ identities }) => {
    identities.records = identities.records.filter(({ heroId }) => heroId !== 15);
  }],
  ['wrong source index', ({ evidence }) => { evidence.source.recordIndex = 15; }],
  ['source integer coerced to string', ({ evidence }) => { evidence.rawRecord.HPCmd_INI = '1500'; }],
  ['absent attack materialized as raw zero', ({ evidence }) => { evidence.rawRecord.ATCmd_INI = 0; }],
  ['incorrect protobuf field number', ({ evidence }) => { evidence.fieldContract.fieldNumbers.HPCmd_INI = 23; }],
  ['scale moved to a different predecessor', ({ evidence }) => { evidence.transformationEvidence.commit = '0'.repeat(40); }],
  ['source and Canonical agree on a wrong raw value', ({ evidence, canonical }) => {
    evidence.rawRecord.HPCmd_INI = 1600;
    canonical.records[0].raw.hp = 1600;
    canonical.records[0].base.hp = 16;
  }],
  ['raw value used as a base percentage', ({ canonical }) => { canonical.records[0].base.hp = 1500; }],
  ['missing defense turned into a zero modifier', ({ canonical }) => { canonical.records[0].base.df = 0; }],
  ['SP applicability inferred', ({ canonical }) => { canonical.records[0].appliesToSp = true; }],
  ['final formula added', ({ canonical }) => { canonical.records[0].finalModifiers = { hp: 15 }; }],
  ['additional Hero record', ({ canonical }) => { canonical.records.push({ ...canonical.records[0], heroId: 16 }); }],
];

for (const [name, mutate] of cases) {
  const inputs = structuredClone(baseline);
  mutate(inputs);
  assert.throws(() => validateHero15SoldierCommandBase(inputs), name);
}
console.log(`Hero 15 Soldier Command base regression: PASS (${cases.length} mutations rejected)`);

const batchCases = [
  ['coordinated Matthew attack edit', ({ batchEvidence, canonical }) => {
    batchEvidence.records[0].rawRecord.ATCmd_INI = 500;
    canonical.records[2].raw.at = 500;
    canonical.records[2].base.at = 5;
  }, /Hero 1 ATCmd_INI source value/],
  ['Almeda source index', ({ batchEvidence }) => { batchEvidence.records[2].recordIndex = 4; }, /Hero 4 source index/],
  ['Grenier pointer moved to Almeda', ({ canonical }) => {
    canonical.records[3].provenance.raw.hp = canonical.records[4].provenance.raw.hp;
  }, /Hero 3 hp expected .*records\/1\/rawRecord\/HPCmd_INI, got .*records\/2\/rawRecord\/HPCmd_INI/],
  ['Leon absent defense zero', ({ canonical }) => { canonical.records[6].raw.df = 0; }, /Hero 6 raw keys/],
  ['Chris absent HP null', ({ canonical }) => { canonical.records[5].base.hp = null; }, /Hero 5 base keys/],
  ['Chris absent HP pointer', ({ canonical }) => { canonical.records[5].provenance.raw.hp = null; }, /Hero 5 raw pointer keys/],
  ['Leon absence omitted', ({ batchEvidence }) => { batchEvidence.records[4].absentFields.pop(); }, /Hero 6 absent fields/],
  ['Grenier attack and defense swapped', ({ batchEvidence }) => {
    const row = batchEvidence.records[1].rawRecord;
    [row.ATCmd_INI, row.DFCmd_INI] = [row.DFCmd_INI, row.ATCmd_INI];
  }, /Hero 3 ATCmd_INI source value/],
  ['explicit integer as string', ({ batchEvidence }) => { batchEvidence.records[0].rawRecord.HPCmd_INI = '500'; }, /Hero 1 HPCmd_INI integer/],
  ['raw as percentage', ({ canonical }) => { canonical.records[2].base.hp = 500; }, /Hero 1 hp normalized percentage/],
  ['duplicate ID', ({ canonical }) => { canonical.records[3].heroId = 1; }, /batch canonical IDs/],
  ['missing row', ({ canonical }) => { canonical.records.pop(); }, /batch canonical IDs/],
  ['sixth candidate', ({ canonical }) => { canonical.records.push({ heroId: 7 }); }, /batch canonical IDs/],
  ['missing registry endpoint', ({ identities }) => {
    identities.records = identities.records.filter(r => r.heroId !== 3);
  }, /Hero 3 registered endpoint/],
  ['Liana old provenance', ({ canonical }) => { canonical.records[0].provenance.transformation = ''; }, /original Hero 15 and 16/],
  ['Lance old raw value', ({ canonical }) => { canonical.records[1].raw.hp = 0; }, /original Hero 15 and 16/],
  ['identity pointer to different hero', ({ canonical }) => {
    canonical.records[3].provenance.heroIdentity = canonical.records[2].provenance.heroIdentity;
  }, /Hero 3 identity pointer/],
  ['normalization pointer to old proof', ({ canonical }) => {
    canonical.records[2].provenance.transformation = canonical.records[0].provenance.transformation;
  }, /Hero 1 normalization pointer/],
  ['wrong denominator', ({ batchEvidence }) => { batchEvidence.transformation.divisor = 10; }, /batch normalization contract/],
];
for (const field of ['bondContributions', 'finalModifiers', 'appliesToSp', 'publication']) {
  batchCases.push([field, ({ canonical }) => { canonical.records[2][field] = { hp: 5 }; }, /Hero 1 canonical schema/]);
}
for (const key of ['repository', 'commit', 'path', 'byteLength', 'gitBlobSha1']) {
  batchCases.push([key, ({ batchEvidence }) => { batchEvidence.source[key] = null; }, new RegExp('batch source pin ' + key)]);
}
for (const [name, mutate, expected] of batchCases) {
  const inputs = structuredClone(baseline);
  mutate(inputs);
  assert.throws(() => validateHero15SoldierCommandBase(inputs), expected, name);
  console.log(name + ' rejected at ' + expected.source);
}

const inputPaths = [EVIDENCE, LANCE_EVIDENCE, BATCH_EVIDENCE, CANONICAL, 'canonical/hero-identities.v1.json'];
async function diskCase(name, path, mutate, expected) {
  const root = await mkdtemp(join(tmpdir(), 'command-base-inputs-'));
  const validate = async () => validateHero15SoldierCommandBase(await loadInputs(root));
  try {
    for (const input of inputPaths) {
      const file = join(root, input);
      await mkdir(dirname(file), { recursive: true });
      await copyFile(input, file);
    }
    await validate();
    const target = join(root, path);
    const original = await readFile(target);
    const edited = JSON.parse(original);
    mutate(edited);
    await writeFile(target, JSON.stringify(edited, null, 2) + '\n');
    await assert.rejects(validate, expected, name);
    await writeFile(target, original);
    await validate();
    console.log(name + ' rejected at ' + expected.source + ' and restored input passed');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
await diskCase('source SHA-256', BATCH_EVIDENCE, evidence => {
  evidence.source.sha256 = '0'.repeat(64);
}, /batch source pin sha256/);
await diskCase('same-value HP misattribution', CANONICAL, canonical => {
  const pointers = canonical.records[2].provenance.raw;
  pointers.hp = pointers.df;
}, /Hero 1 hp expected .*\/HPCmd_INI, got .*\/DFCmd_INI/);

const packageRoot = await mkdtemp(join(tmpdir(), 'command-base-package-'));
try {
  const output = join(packageRoot, 'baseline');
  await buildSite({ outputDir: output });
  const verify = directory => buildSite({ verifyDir: directory });
  const packageCases = [
    ['same-length change', async dir => {
      const path = join(dir, 'skin-asset-publication-contract.mjs');
      const bytes = await readFile(path);
      bytes[0] ^= 1;
      await writeFile(path, bytes);
    }, /bytes differ.*skin-asset-publication-contract\.mjs/],
    ['renamed path', dir => rename(join(dir, 'skin-asset-publication-contract.mjs'), join(dir, 'renamed.js')), /allowlist mismatch/],
    ['internal evidence added', async dir => {
      const target = join(dir, BATCH_EVIDENCE);
      await mkdir(dirname(target), { recursive: true });
      await copyFile(BATCH_EVIDENCE, target);
    }, /Unexpected public directory: evidence/],
  ];
  for (const [name, mutate, expected] of packageCases) {
    const dir = join(packageRoot, name);
    await cp(output, dir, { recursive: true });
    await mutate(dir);
    await assert.rejects(() => verify(dir), expected, name);
    console.log(name + ' rejected at ' + expected.source);
  }
} finally {
  await rm(packageRoot, { recursive: true, force: true });
}
