import assert from 'node:assert/strict';
import { copyFile, cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { buildSite } from './build.mjs';
import { BATCH_EVIDENCE, NEXT_BATCH_EVIDENCE, CANONICAL, EVIDENCE, LANCE_EVIDENCE, loadInputs, validateHero15SoldierCommandBase } from './validate-hero-15-soldier-command-base.mjs';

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
  validateHero15SoldierCommandBase(inputs);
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
  ['duplicate ID', ({ canonical }) => { canonical.records[3].heroId = 1; }, /duplicate canonical heroId/],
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
const newCases = [
  ['coordinated Hero 18 attack edit', ({ nextBatchEvidence, canonical }) => {
    nextBatchEvidence.records[9].rawRecord.ATCmd_INI = 1000;
    canonical.records[16].raw.at = 1000;
    canonical.records[16].base.at = 10;
  }, /Hero 18 ATCmd_INI source value/],
  ['Hero 17 at Hero 16 source index', ({ nextBatchEvidence }) => {
    nextBatchEvidence.records[8].recordIndex = 15;
  }, /Hero 17 source index/],
  ['Hero 18 HP attributed to Hero 17', ({ canonical }) => {
    canonical.records[16].provenance.raw.hp = canonical.records[15].provenance.raw.hp;
  }, /Hero 18 hp expected .*records\/9\/rawRecord\/HPCmd_INI, got .*records\/8\/rawRecord\/HPCmd_INI/],
  ['absent Hero 8 HP materialized', ({ nextBatchEvidence }) => {
    nextBatchEvidence.records[1].rawRecord.HPCmd_INI = 0;
  }, /Hero 8 source field set/],
  ['absent Hero 18 defense materialized', ({ canonical }) => { canonical.records[16].raw.df = null; }, /Hero 18 raw keys/],
  ['Hero 8 absence omitted', ({ nextBatchEvidence }) => { nextBatchEvidence.records[1].absentFields.pop(); }, /Hero 8 absent fields/],
  ['Hero 11 attack and defense swapped', ({ nextBatchEvidence }) => {
    const row = nextBatchEvidence.records[4].rawRecord;
    [row.ATCmd_INI, row.DFCmd_INI] = [row.DFCmd_INI, row.ATCmd_INI];
  }, /Hero 11 ATCmd_INI source value/],
  ['Hero 7 string HP', ({ nextBatchEvidence }) => { nextBatchEvidence.records[0].rawRecord.HPCmd_INI = '1000'; }, /Hero 7 HPCmd_INI integer/],
  ['Hero 7 raw percentage', ({ canonical }) => { canonical.records[7].base.hp = 1000; }, /Hero 7 hp normalized percentage/],
  ['duplicate new owner', ({ canonical }) => { canonical.records.push(canonical.records[7]); }, /duplicate canonical heroId/],
  ['missing new owner', ({ canonical }) => { canonical.records.splice(16, 1); }, /records\[16\] expected heroId=18, got heroId=undefined/],
  ['missing new endpoint', ({ identities }) => {
    identities.records = identities.records.filter(r => r.heroId !== 18);
  }, /Hero 18 registered endpoint/],
];
for (const index of [0, 1]) {
  newCases.push(['readmitted original owner', ({ canonical }) => {
    canonical.records.push(canonical.records[index]);
  }, /duplicate canonical heroId/]);
}
for (const field of ['bondContributions', 'finalModifiers', 'appliesToSp', 'publication']) {
  newCases.push([field, ({ canonical }) => { canonical.records[7][field] = {}; }, /Hero 7 canonical schema/]);
}
for (const key of ['repository', 'commit', 'path', 'byteLength', 'gitBlobSha1']) {
  newCases.push(['new source ' + key, ({ nextBatchEvidence }) => { nextBatchEvidence.source[key] = null; },
    new RegExp('7-8-9-10-11-12-13-14-17-18.*batch source pin ' + key)]);
}
function rejection(name, expected) {
  return error => {
    assert.match(error.message, expected, name);
    console.log(name + ' rejected: ' + error.message.split('\n')[0]);
    return true;
  };
}
for (const [name, mutate, expected] of [...batchCases, ...newCases]) {
  const inputs = structuredClone(baseline);
  validateHero15SoldierCommandBase(inputs);
  mutate(inputs);
  assert.throws(() => validateHero15SoldierCommandBase(inputs), rejection(name, expected));
}

const inputPaths = [EVIDENCE, LANCE_EVIDENCE, BATCH_EVIDENCE, NEXT_BATCH_EVIDENCE, CANONICAL, 'canonical/hero-identities.v1.json'];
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
    await assert.rejects(validate, rejection(name, expected));
    await writeFile(target, original);
    await validate();
    console.log(name + ' restored input passed');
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

await diskCase('new source SHA-256', NEXT_BATCH_EVIDENCE, evidence => {
  evidence.source.sha256 = '0'.repeat(64);
}, /7-8-9-10-11-12-13-14-17-18.*batch source pin sha256/);
await diskCase('Hero 7 same-value HP misattribution', CANONICAL, canonical => {
  const pointers = canonical.records[7].provenance.raw;
  assert.equal(canonical.records[7].raw.hp, canonical.records[7].raw.at);
  pointers.hp = pointers.at;
}, /Hero 7 hp expected .*records\/0\/rawRecord\/HPCmd_INI, got .*records\/0\/rawRecord\/ATCmd_INI/);

const originalRows = baseline.canonical.records;
const ids = rows => rows.map(row => row.heroId);
assert.deepEqual(ids(originalRows), [15, 16, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 17, 18]);
await diskCase('missing #399 Hero 6 row', CANONICAL, ({ records }) => {
  assert.equal(records[6].heroId, 6);
  records.splice(6, 1);
  assert.deepEqual(ids(records), [15, 16, 1, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 17, 18]);
  assert.deepEqual(records, originalRows.filter(row => row.heroId !== 6));
}, /missing #399 canonical row for Hero 6/);
await diskCase('complete Hero 6 and 7 rows transposed', CANONICAL, ({ records }) => {
  [records[6], records[7]] = [records[7], records[6]];
  assert.deepEqual(ids(records), [15, 16, 1, 3, 4, 5, 7, 6, 8, 9, 10, 11, 12, 13, 14, 17, 18]);
  for (const row of records) assert.deepEqual(row, originalRows.find(original => original.heroId === row.heroId));
}, /canonical records\[6\] expected heroId=6, got heroId=7/);
await diskCase('next eligible Hero 19 replaces Hero 18', CANONICAL, ({ records }) => {
  const pointer = NEXT_BATCH_EVIDENCE + '#/records/9/rawRecord/';
  records[16] = {
    heroId: 19, raw: { hp: 1000, df: 1000 }, base: { hp: 10, df: 10 },
    provenance: {
      raw: { hp: pointer + 'HPCmd_INI', df: pointer + 'DFCmd_INI' },
      heroIdentity: pointer + 'ID', transformation: NEXT_BATCH_EVIDENCE + '#/transformation',
    },
  };
  assert.deepEqual(records.slice(0, 16), originalRows.slice(0, 16));
}, /canonical records\[16\] expected heroId=18, got heroId=19 \(new candidate 10\)/);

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
    ['new internal evidence added', async dir => {
      const target = join(dir, NEXT_BATCH_EVIDENCE);
      await mkdir(dirname(target), { recursive: true });
      await copyFile(NEXT_BATCH_EVIDENCE, target);
    }, /Unexpected public directory: evidence/],
    ['internal evidence added', async dir => {
      const target = join(dir, BATCH_EVIDENCE);
      await mkdir(dirname(target), { recursive: true });
      await copyFile(BATCH_EVIDENCE, target);
    }, /Unexpected public directory: evidence/],
  ];
  for (const [name, mutate, expected] of packageCases) {
    const dir = join(packageRoot, name);
    await cp(output, dir, { recursive: true });
    await verify(dir);
    await mutate(dir);
    await assert.rejects(() => verify(dir), rejection(name, expected));

  }
} finally {
  await rm(packageRoot, { recursive: true, force: true });
}
