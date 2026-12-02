import assert from 'node:assert/strict';
import { copyFile, cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { buildSite, validatePublicSiteDirectory } from './build.mjs';
import { TRAINING_TECH_DECISION_RECORD_PATH } from './soldier-training-tech-presentation-contract.mjs';
import { EXCLUSIVE_EQUIPMENT_HERO_PUBLICATION_PATH } from './exclusive-equipment-hero-navigation-contract.mjs';
import { HERO_15_INTEGRATED_PUBLICATION_PATH } from './hero-15-integrated-publication-contract.mjs';
import { HERO_16_INTEGRATED_PUBLICATION_PATH } from './hero-16-integrated-publication-contract.mjs';
import { HERO_MINIMAL_DETAIL_BATCH_PUBLICATION_PATH } from './hero-minimal-detail-batch-contract.mjs';
import { HERO_MINIMAL_DETAIL_TEN_BATCH_PUBLICATION_PATH } from './hero-minimal-detail-ten-batch-contract.mjs';
import { HERO_MINIMAL_DETAIL_TWENTY_BATCH_PUBLICATION_PATH } from './hero-minimal-detail-twenty-batch-contract.mjs';
import { HERO_MINIMAL_DETAIL_THIRTY_BATCH_PUBLICATION_PATH } from './hero-minimal-detail-thirty-batch-contract.mjs';
import { HERO_MINIMAL_DETAIL_THIRTY_ONE_BATCH_PUBLICATION_PATH } from './hero-minimal-detail-thirty-one-batch-contract.mjs';
import { HERO_MINIMAL_DETAIL_FORTY_BATCH_PUBLICATION_PATH } from './hero-minimal-detail-forty-batch-contract.mjs';
import { BATCH_EVIDENCE, NEXT_BATCH_EVIDENCE, DETAIL_BATCH_EVIDENCE, DETAIL50_EVIDENCE, CANONICAL, EVIDENCE, LANCE_EVIDENCE, loadInputs, validateHero15SoldierCommandBase } from './validate-hero-15-soldier-command-base.mjs';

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

const inputPaths = [EVIDENCE, LANCE_EVIDENCE, BATCH_EVIDENCE, NEXT_BATCH_EVIDENCE, DETAIL_BATCH_EVIDENCE, DETAIL50_EVIDENCE, CANONICAL, 'canonical/hero-identities.v1.json'];
async function diskCase(name, paths, mutate, expected, checkEdited) {
  const root = await mkdtemp(join(tmpdir(), 'command-base-inputs-'));
  try {
    for (const input of inputPaths) {
      const file = join(root, input);
      await mkdir(dirname(file), { recursive: true });
      await copyFile(input, file);
    }
    const before = await loadInputs(root);
    validateHero15SoldierCommandBase(before);
    const targets = (Array.isArray(paths) ? paths : [paths]).map(path => join(root, path));
    const originals = await Promise.all(targets.map(path => readFile(path)));
    const edits = originals.map(bytes => JSON.parse(bytes));
    mutate(...edits);
    for (const [index, target] of targets.entries()) {
      await writeFile(target, JSON.stringify(edits[index], null, 2) + '\n');
    }
    const changed = await loadInputs(root);
    if (checkEdited) checkEdited(changed);
    assert.throws(() => validateHero15SoldierCommandBase(changed), rejection(name, expected));
    for (const [index, target] of targets.entries()) {
      await writeFile(target, originals[index]);
      assert.deepEqual(await readFile(target), originals[index]);
    }
    const restored = await loadInputs(root);
    assert.deepEqual(restored, before);
    validateHero15SoldierCommandBase(restored);
    assert.equal(restored.canonical.records.length, 97);
    assert.equal(restored.canonical.records[46].heroId, 49);
    assert.equal(restored.detailBatchEvidence.records[29].rawRecord.ID, 49);
    assert.equal(restored.canonical.records[96].heroId, 102);
    assert.equal(restored.detail50Evidence.records[49].rawRecord.ID, 102);
    console.log(name + ' restored input passed (97 heroes, final Hero 102)');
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
const admittedIds = [
  15, 16, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 17, 18,
  19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36,
  37, 38, 39, 40, 41, 42, 43, 44, 45, 47, 48, 49,
  51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66,
  67, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83,
  84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100,
  101, 102,
];
assert.deepEqual(ids(originalRows), admittedIds);
for (const [index, heroId, expected] of [
  [6, 6, /missing #399 canonical row for Hero 6; records\[6\] got heroId=7/],
  [16, 18, /missing #400 canonical row for Hero 18; records\[16\] got heroId=19/],
  [46, 49, /missing #401 canonical row for Hero 49; records\[46\] got heroId=51/],
  [96, 102, /missing detail50 canonical row for Hero 102; records\[96\]/],
]) {
  await diskCase('missing Hero ' + heroId, CANONICAL, ({ records }) => {
    assert.equal(records[index].heroId, heroId);
    records.splice(index, 1);
    assert.deepEqual(records, originalRows.filter(row => row.heroId !== heroId));
  }, expected);
}
for (const [index, expected] of [
  [6, /canonical records\[6\] expected heroId=6, got heroId=7/],
  [46, /canonical records\[46\] expected heroId=49, got heroId=51/],
  [16, /canonical records\[16\] expected heroId=18, got heroId=19/],
]) {
  await diskCase('transposed rows at ' + index, CANONICAL, ({ records }) => {
    [records[index], records[index + 1]] = [records[index + 1], records[index]];
    for (const [position, row] of records.entries()) {
      const original = position === index ? index + 1 : position === index + 1 ? index : position;
      assert.deepEqual(row, originalRows[original]);
    }
    assert.equal(new Set(ids(records)).size, 97);
  }, expected);
}

const registryPath = 'canonical/hero-identities.v1.json';
const detailFiles = [DETAIL_BATCH_EVIDENCE, CANONICAL];
function ownerAt(row, path, position) {
  const pointer = path + '#/records/' + position + '/rawRecord/';
  const raw = Object.fromEntries(Object.entries(row.provenance.raw).map(([stat, locator]) =>
    [stat, pointer + locator.split('/').at(-1)]));
  return { ...row, provenance: { raw, heroIdentity: pointer + 'ID', transformation: path + '#/transformation' } };
}
await diskCase('exchange Heroes 49 and 51 across admissions', [DETAIL_BATCH_EVIDENCE, DETAIL50_EVIDENCE, CANONICAL],
  (previous, current, canonical) => {
    [previous.records[29], current.records[0]] = [current.records[0], previous.records[29]];
    canonical.records[46] = ownerAt(originalRows[47], DETAIL_BATCH_EVIDENCE, 29);
    canonical.records[47] = ownerAt(originalRows[46], DETAIL50_EVIDENCE, 0);
  }, /^canonical records\[46\] expected heroId=49, got heroId=51(?:\n|$)/, inputs => {
    assert.deepEqual(inputs.detailBatchEvidence.records[29], baseline.detail50Evidence.records[0]);
    assert.deepEqual(inputs.detail50Evidence.records[0], baseline.detailBatchEvidence.records[29]);
    assert.equal(new Set(ids(inputs.canonical.records)).size, 97);
  });

const detail50Files = [DETAIL50_EVIDENCE, CANONICAL];
const record49 = DETAIL50_EVIDENCE + '#/records/49/rawRecord/';
const silinka = {
  recordIndex: 100, recordLocator: 'data/configdata/ConfigDataHeroInfo.json#/100',
  heroIdentity: registryPath + '#heroId=103',
  rawRecord: { ID: 103, HPCmd_INI: 1500, ATCmd_INI: 1000, MagicDFCmd_INI: 500 },
  absentFields: ['DFCmd_INI'],
};
const silinkaOwner = {
  heroId: 103, raw: { hp: 1500, at: 1000, magicDf: 500 }, base: { hp: 15, at: 10, magicDf: 5 },
  provenance: {
    raw: { hp: record49 + 'HPCmd_INI', at: record49 + 'ATCmd_INI', magicDf: record49 + 'MagicDFCmd_INI' },
    heroIdentity: record49 + 'ID', transformation: DETAIL50_EVIDENCE + '#/transformation',
  },
};
await diskCase('next eligible Hero 103 replaces Hero 102', detail50Files, (evidence, canonical) => {
  evidence.records[49] = silinka;
  canonical.records[96] = silinkaOwner;
}, /^canonical records\[96\] expected heroId=102, got heroId=103(?:\n|$)/, inputs => {
  assert.deepEqual(inputs.detail50Evidence, { ...baseline.detail50Evidence,
    records: [...baseline.detail50Evidence.records.slice(0, 49), silinka] });
  assert.deepEqual(inputs.canonical, { ...baseline.canonical, records: [...originalRows.slice(0, 96), silinkaOwner] });
  assert.equal(new Set(ids(inputs.canonical.records)).size, 97);
  assert.equal(inputs.identities.records[97].heroId, 103);
});

await diskCase('detail30 SHA-256', DETAIL_BATCH_EVIDENCE, evidence => {
  evidence.source.sha256 = '0'.repeat(64);
}, /19-20-21.*48-49\.v1\.json batch source pin sha256/);
await diskCase('Hero 19 same-value HP misattribution', CANONICAL, ({ records }) => {
  assert.equal(records[17].raw.hp, records[17].raw.df);
  records[17].provenance.raw.hp = records[17].provenance.raw.df;
}, /Hero 19 hp expected .*records\/0\/rawRecord\/HPCmd_INI, got .*records\/0\/rawRecord\/DFCmd_INI/);
await diskCase('Hero 49 coordinated attack edit', detailFiles, (evidence, canonical) => {
  evidence.records[29].rawRecord.ATCmd_INI = 500;
  canonical.records[46].raw.at = 500;
  canonical.records[46].base.at = 5;
}, /Hero 49 ATCmd_INI source value: \/48\/ATCmd_INI=1000/);
await diskCase('Hero 47 moved to source row 45', DETAIL_BATCH_EVIDENCE, ({ records }) => {
  records[27].recordIndex = 45;
  records[27].recordLocator = 'data/configdata/ConfigDataHeroInfo.json#/45';
}, /Hero 47 source index: expected \/46\/ID=47, got \/45\/ID=46/);
await diskCase('Hero 19 HP attributed to Hero 20', CANONICAL, ({ records }) => {
  records[17].provenance.raw.hp = records[18].provenance.raw.hp;
}, /Hero 19 hp expected .*records\/0\/rawRecord\/HPCmd_INI, got .*records\/1\/rawRecord\/HPCmd_INI/);
await diskCase('absent Hero 19 attack becomes zero', DETAIL_BATCH_EVIDENCE, ({ records }) => {
  records[0].rawRecord.ATCmd_INI = 0;
}, /Hero 19 source field set[\s\S]*ATCmd_INI/);
await diskCase('absent Hero 49 magic defense becomes null', CANONICAL, ({ records }) => {
  records[46].raw.magicDf = null;
}, /Hero 49 raw keys[\s\S]*magicDf/);
await diskCase('Hero 19 attack absence omitted', DETAIL_BATCH_EVIDENCE, ({ records }) => {
  records[0].absentFields = records[0].absentFields.filter(field => field !== 'ATCmd_INI');
}, /Hero 19 absent fields[\s\S]*ATCmd_INI/);
await diskCase('Hero 20 HP and attack swapped', DETAIL_BATCH_EVIDENCE, ({ records }) => {
  const row = records[1].rawRecord;
  [row.HPCmd_INI, row.ATCmd_INI] = [row.ATCmd_INI, row.HPCmd_INI];
}, /Hero 20 HPCmd_INI source value: \/19\/HPCmd_INI=1000/);
await diskCase('Hero 20 string HP', DETAIL_BATCH_EVIDENCE, ({ records }) => {
  records[1].rawRecord.HPCmd_INI = '1000';
}, /Hero 20 HPCmd_INI integer/);
await diskCase('Hero 20 raw percentage', CANONICAL, ({ records }) => {
  records[18].base.hp = records[18].raw.hp;
}, /Hero 20 hp normalized percentage/);
for (const position of [0, 1, 17]) {
  await diskCase('duplicate Hero ' + admittedIds[position], CANONICAL, ({ records }) => {
    records[46] = records[position];
  }, /duplicate canonical heroId/);
}
await diskCase('Hero 49 registry endpoint removed', registryPath, registry => {
  registry.records = registry.records.filter(row => row.heroId !== 49);
}, /Hero 49 registered endpoint/);
for (const field of ['bondContributions', 'finalModifiers', 'appliesToSp', 'publication']) {
  await diskCase('Hero 19 ' + field, CANONICAL, ({ records }) => {
    records[17][field] = {};
  }, /Hero 19 canonical schema/);
}

await diskCase('detail50 SHA-256', DETAIL50_EVIDENCE, evidence => {
  evidence.source.sha256 = '0'.repeat(64);
}, /51-52-53.*101-102\.v1\.json batch source pin sha256/);
await diskCase('Hero 51 same-value attack pointer for HP', CANONICAL, ({ records }) => {
  assert.equal(records[47].raw.hp, records[47].raw.at);
  records[47].provenance.raw.hp = records[47].provenance.raw.at;
}, /Hero 51 hp expected .*records\/0\/rawRecord\/HPCmd_INI, got .*records\/0\/rawRecord\/ATCmd_INI/);
await diskCase('Hero 102 coordinated attack edit', detail50Files, (evidence, canonical) => {
  evidence.records[49].rawRecord.ATCmd_INI = 1000;
  canonical.records[96].raw.at = 1000;
  canonical.records[96].base.at = 10;
}, /Hero 102 ATCmd_INI source value: \/99\/ATCmd_INI=500/);
await diskCase('Hero 69 source index', DETAIL50_EVIDENCE, ({ records }) => {
  records[17].recordIndex = 66;
  records[17].recordLocator = 'data/configdata/ConfigDataHeroInfo.json#/66';
}, /Hero 69 source index: expected \/67\/ID=69, got \/66\/ID=67/);
await diskCase('Hero 51 HP attributed to Hero 52', CANONICAL, ({ records }) => {
  records[47].provenance.raw.hp = records[48].provenance.raw.hp;
}, /Hero 51 hp expected .*records\/0\/rawRecord\/HPCmd_INI, got .*records\/1\/rawRecord\/HPCmd_INI/);
await diskCase('Hero 51 absent defense becomes zero', DETAIL50_EVIDENCE, ({ records }) => {
  records[0].rawRecord.DFCmd_INI = 0;
}, /Hero 51 source field set[\s\S]*DFCmd_INI/);
await diskCase('Hero 52 absent magic defense becomes null', CANONICAL, ({ records }) => {
  records[48].raw.magicDf = null;
}, /Hero 52 raw keys[\s\S]*magicDf/);
await diskCase('Hero 51 absent defense omitted', DETAIL50_EVIDENCE, ({ records }) => {
  records[0].absentFields = [];
}, /Hero 51 absent fields[\s\S]*DFCmd_INI/);
await diskCase('Hero 54 HP and magic defense exchanged', DETAIL50_EVIDENCE, ({ records }) => {
  const row = records[3].rawRecord;
  [row.HPCmd_INI, row.MagicDFCmd_INI] = [row.MagicDFCmd_INI, row.HPCmd_INI];
}, /Hero 54 HPCmd_INI source value: \/53\/HPCmd_INI=500/);
await diskCase('Hero 54 string HP', DETAIL50_EVIDENCE, ({ records }) => {
  records[3].rawRecord.HPCmd_INI = '500';
}, /Hero 54 HPCmd_INI integer/);
await diskCase('Hero 83 raw percentage', CANONICAL, ({ records }) => {
  records[78].base.at = 2000;
}, /Hero 83 at normalized percentage: raw \/ 100/);
for (const position of [0, 1, 47]) {
  await diskCase('duplicate intake Hero ' + admittedIds[position], CANONICAL, ({ records }) => {
    records[96] = records[position];
  }, /duplicate canonical heroId/);
}
await diskCase('missing Hero 102 registry endpoint', registryPath, registry => {
  registry.records = registry.records.filter(row => row.heroId !== 102);
}, /Hero 102 registered endpoint/);
for (const field of ['bondContributions', 'appliesToSp', 'finalModifiers', 'publication']) {
  await diskCase('Hero 102 ' + field, CANONICAL, ({ records }) => {
    records[96][field] = {};
  }, /Hero 102 canonical schema/);
}

const packageRoot = await mkdtemp(join(tmpdir(), 'command-base-package-'));
try {
  const output = join(packageRoot, 'baseline');
  await buildSite({ outputDir: output });
  // Exercise the same directory and source-byte check used by the full build.
  // Its publication inputs are constant across these isolated output mutations.
  const readJson = async path => JSON.parse(await readFile(path, 'utf8'));
  const [heroes, indexDecision, trainingDecision, ...detailDecisions] = await Promise.all([
    'canonical/heroes.v1.json', 'docs/decisions/hero-index-publication.v1.json',
    TRAINING_TECH_DECISION_RECORD_PATH,
    EXCLUSIVE_EQUIPMENT_HERO_PUBLICATION_PATH,
    HERO_15_INTEGRATED_PUBLICATION_PATH,
    HERO_16_INTEGRATED_PUBLICATION_PATH,
    HERO_MINIMAL_DETAIL_BATCH_PUBLICATION_PATH,
    HERO_MINIMAL_DETAIL_TEN_BATCH_PUBLICATION_PATH,
    HERO_MINIMAL_DETAIL_TWENTY_BATCH_PUBLICATION_PATH,
    HERO_MINIMAL_DETAIL_THIRTY_BATCH_PUBLICATION_PATH,
    HERO_MINIMAL_DETAIL_THIRTY_ONE_BATCH_PUBLICATION_PATH,
    HERO_MINIMAL_DETAIL_FORTY_BATCH_PUBLICATION_PATH,
  ].map(readJson));
  const verify = directory => validatePublicSiteDirectory(
    directory, heroes, indexDecision, trainingDecision, process.cwd(), ...detailDecisions,
  );
  const packageCases = [
    ['same-length change', async dir => {
      const path = join(dir, 'skin-asset-publication-contract.mjs');
      const bytes = await readFile(path);
      bytes[0] ^= 1;
      await writeFile(path, bytes);
    }, /bytes differ.*skin-asset-publication-contract\.mjs/],
    ['renamed path', dir => rename(join(dir, 'skin-asset-publication-contract.mjs'), join(dir, 'renamed.js')), /allowlist mismatch/],
    ['detail50 internal evidence added', async dir => {
      const target = join(dir, DETAIL50_EVIDENCE);
      await mkdir(dirname(target), { recursive: true });
      await copyFile(DETAIL50_EVIDENCE, target);
    }, /Unexpected public directory: evidence/],
    ['detail30 internal evidence added', async dir => {
      const target = join(dir, DETAIL_BATCH_EVIDENCE);
      await mkdir(dirname(target), { recursive: true });
      await copyFile(DETAIL_BATCH_EVIDENCE, target);
    }, /Unexpected public directory: evidence/],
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
