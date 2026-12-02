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
import { BATCH_EVIDENCE, NEXT_BATCH_EVIDENCE, DETAIL_BATCH_EVIDENCE, DETAIL50_EVIDENCE, DETAIL50B_EVIDENCE, DETAIL50C_EVIDENCE, DETAIL50D_EVIDENCE, DETAIL50E_EVIDENCE, CANONICAL, EVIDENCE, LANCE_EVIDENCE, loadInputs, validateHero15SoldierCommandBase } from './validate-hero-15-soldier-command-base.mjs';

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

const inputPaths = [EVIDENCE, LANCE_EVIDENCE, BATCH_EVIDENCE, NEXT_BATCH_EVIDENCE, DETAIL_BATCH_EVIDENCE, DETAIL50_EVIDENCE, DETAIL50B_EVIDENCE, DETAIL50C_EVIDENCE, DETAIL50D_EVIDENCE, DETAIL50E_EVIDENCE, CANONICAL, 'canonical/hero-identities.v1.json'];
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
      assert.notDeepEqual(edits[index], JSON.parse(originals[index]), name);
      await writeFile(target, JSON.stringify(edits[index], null, 2) + '\n');
      assert.deepEqual(JSON.parse(await readFile(target)), edits[index], name);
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
    assert.equal(restored.canonical.records.length, 267);
    assert.equal(restored.canonical.records[46].heroId, 49);
    assert.equal(restored.detailBatchEvidence.records[29].rawRecord.ID, 49);
    assert.equal(restored.canonical.records[96].heroId, 102);
    assert.equal(restored.detail50Evidence.records[49].rawRecord.ID, 102);
    assert.equal(restored.canonical.records[146].heroId, 99167);
    assert.equal(restored.detail50bEvidence.records[49].rawRecord.ID, 99167);
    assert.equal(restored.canonical.records[196].heroId, 99217);
    assert.equal(restored.detail50cEvidence.records[49].rawRecord.ID, 99217);
    assert.equal(restored.canonical.records[246].heroId, 99267);
    assert.equal(restored.detail50dEvidence.records[49].rawRecord.ID, 99267);
    assert.equal(restored.canonical.records[266].heroId, 99287);
    assert.equal(restored.detail50eEvidence.records[19].rawRecord.ID, 99287);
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
  103, 104, 105, 106, 108, 109, 110, 111, 112, 113, 114, 115,
  116, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 129,
  130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141,
  142, 143, 144, 145, 146, 147, 148, 99161, 99162, 99163, 99164, 99165,
  99166, 99167,
  99168, 99169, 99170, 99171, 99172, 99173, 99174, 99175, 99176, 99177,
  99178, 99179, 99180, 99181, 99182, 99183, 99184, 99185, 99186, 99187,
  99188, 99189, 99190, 99191, 99192, 99193, 99194, 99195, 99196, 99197,
  99198, 99199, 99200, 99201, 99202, 99203, 99204, 99205, 99206, 99207,
  99208, 99209, 99210, 99211, 99212, 99213, 99214, 99215, 99216, 99217,
  99218, 99219, 99220, 99221, 99222, 99223, 99224, 99225, 99226, 99227,
  99228, 99229, 99230, 99231, 99232, 99233, 99234, 99235, 99236, 99237,
  99238, 99239, 99240, 99241, 99242, 99243, 99244, 99245, 99246, 99247,
  99248, 99249, 99250, 99251, 99252, 99253, 99254, 99255, 99256, 99257,
  99258, 99259, 99260, 99261, 99262, 99263, 99264, 99265, 99266, 99267,
  99268, 99269, 99270, 99271, 99272, 99273, 99274, 99275, 99276, 99277,
  99278, 99279, 99280, 99281, 99282, 99283, 99284, 99285, 99286, 99287,
];
assert.deepEqual(ids(originalRows), admittedIds);
for (const [index, heroId, expected] of [
  [6, 6, /missing #399 canonical row for Hero 6; records\[6\] got heroId=7/],
  [16, 18, /missing #400 canonical row for Hero 18; records\[16\] got heroId=19/],
  [46, 49, /missing #401 canonical row for Hero 49; records\[46\] got heroId=51/],
  [96, 102, /missing detail50 canonical row for Hero 102; records\[96\]/],
  [197, 99218, /missing detail50d canonical row for Hero 99218; records\[197\] got heroId=99219/],
  [147, 99168, /missing detail50c canonical row for Hero 99168; records\[147\] got heroId=99169/],
  [97, 103, /missing detail50b canonical row for Hero 103; records\[97\] got heroId=104/],
]) {
  await diskCase('missing Hero ' + heroId, CANONICAL, ({ records }) => {
    assert.equal(records[index].heroId, heroId);
    records.splice(index, 1);
    assert.deepEqual(records, originalRows.filter(row => row.heroId !== heroId));
  }, expected);
}
for (const [index, expected] of [
  [6, /canonical records\[6\] expected heroId=6, got heroId=7/],
  [197, /canonical records\[197\] expected heroId=99218, got heroId=99219/],
  [151, /canonical records\[151\] expected heroId=99172, got heroId=99173/],
  [101, /canonical records\[101\] expected heroId=108, got heroId=109/],
  [46, /canonical records\[46\] expected heroId=49, got heroId=51/],
  [16, /canonical records\[16\] expected heroId=18, got heroId=19/],
]) {
  await diskCase('transposed rows at ' + index, CANONICAL, ({ records }) => {
    [records[index], records[index + 1]] = [records[index + 1], records[index]];
    for (const [position, row] of records.entries()) {
      const original = position === index ? index + 1 : position === index + 1 ? index : position;
      assert.deepEqual(row, originalRows[original]);
    }
    assert.equal(new Set(ids(records)).size, admittedIds.length);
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
    assert.equal(new Set(ids(inputs.canonical.records)).size, admittedIds.length);
  });

const detail50Files = [DETAIL50_EVIDENCE, CANONICAL];
await diskCase('exchange Heroes 102 and 103 across admissions', [DETAIL50_EVIDENCE, DETAIL50B_EVIDENCE, CANONICAL],
  (previous, current, canonical) => {
    [previous.records[49], current.records[0]] = [current.records[0], previous.records[49]];
    canonical.records[96] = ownerAt(originalRows[97], DETAIL50_EVIDENCE, 49);
    canonical.records[97] = ownerAt(originalRows[96], DETAIL50B_EVIDENCE, 0);
  }, /^canonical records\[96\] expected heroId=102, got heroId=103(?:\n|$)/, inputs => {
    assert.deepEqual(inputs.detail50Evidence.records[49], baseline.detail50bEvidence.records[0]);
    assert.deepEqual(inputs.detail50bEvidence.records[0], baseline.detail50Evidence.records[49]);
    assert.equal(inputs.canonical.records.length, admittedIds.length);
    assert.deepEqual(new Set(ids(inputs.canonical.records)), new Set(admittedIds));
  });

await diskCase('exchange Heroes 99167 and 99168 across admissions', [DETAIL50B_EVIDENCE, DETAIL50C_EVIDENCE, CANONICAL],
  (previous, current, canonical) => {
    [previous.records[49], current.records[0]] = [current.records[0], previous.records[49]];
    canonical.records[146] = ownerAt(originalRows[147], DETAIL50B_EVIDENCE, 49);
    canonical.records[147] = ownerAt(originalRows[146], DETAIL50C_EVIDENCE, 0);
  }, /^canonical records\[146\] expected heroId=99167, got heroId=99168(?:\n|$)/, inputs => {
    assert.deepEqual(inputs.detail50bEvidence.records[49], baseline.detail50cEvidence.records[0]);
    assert.deepEqual(inputs.detail50cEvidence.records[0], baseline.detail50bEvidence.records[49]);
    assert.equal(inputs.canonical.records.length, admittedIds.length);
    assert.deepEqual(new Set(ids(inputs.canonical.records)), new Set(admittedIds));
  });

await diskCase('exchange Heroes 99217 and 99218 across admissions', [DETAIL50C_EVIDENCE, DETAIL50D_EVIDENCE, CANONICAL],
  (previous, current, canonical) => {
    [previous.records[49], current.records[0]] = [current.records[0], previous.records[49]];
    canonical.records[196] = ownerAt(originalRows[197], DETAIL50C_EVIDENCE, 49);
    canonical.records[197] = ownerAt(originalRows[196], DETAIL50D_EVIDENCE, 0);
  }, /^canonical records\[196\] expected heroId=99217, got heroId=99218(?:\n|$)/, inputs => {
    assert.deepEqual(inputs.detail50cEvidence.records[49], baseline.detail50dEvidence.records[0]);
    assert.deepEqual(inputs.detail50dEvidence.records[0], baseline.detail50cEvidence.records[49]);
    assert.equal(inputs.canonical.records.length, admittedIds.length);
    assert.deepEqual(new Set(ids(inputs.canonical.records)), new Set(admittedIds));
  });

await diskCase('exchange Heroes 99267 and 99268 across admissions', [DETAIL50D_EVIDENCE, DETAIL50E_EVIDENCE, CANONICAL],
  (previous, current, canonical) => {
    [previous.records[49], current.records[0]] = [current.records[0], previous.records[49]];
    canonical.records[246] = ownerAt(originalRows[247], DETAIL50D_EVIDENCE, 49);
    canonical.records[247] = ownerAt(originalRows[246], DETAIL50E_EVIDENCE, 0);
  }, /^canonical records\[246\] expected heroId=99267, got heroId=99268(?:\n|$)/, inputs => {
    assert.deepEqual(inputs.detail50dEvidence.records[49], baseline.detail50eEvidence.records[0]);
    assert.deepEqual(inputs.detail50eEvidence.records[0], baseline.detail50dEvidence.records[49]);
    assert.equal(inputs.canonical.records.length, admittedIds.length);
    assert.deepEqual(new Set(ids(inputs.canonical.records)), new Set(admittedIds));
  });

const finalFiles = [DETAIL50E_EVIDENCE, CANONICAL];
const unregisteredEvidence = {
  recordIndex: 270, recordLocator: 'data/configdata/ConfigDataHeroInfo.json#/270',
  heroIdentity: registryPath + '#heroId=150',
  rawRecord: { ID: 150, HPCmd_INI: 1000, ATCmd_INI: 1000, DFCmd_INI: 1000, MagicDFCmd_INI: 1000 },
  absentFields: [],
};
const pointer = DETAIL50E_EVIDENCE + '#/records/19/rawRecord/';
const unregisteredOwner = {
  heroId: 150, raw: { hp: 1000, at: 1000, df: 1000, magicDf: 1000 }, base: { hp: 10, at: 10, df: 10, magicDf: 10 },
  provenance: {
    raw: { hp: pointer + 'HPCmd_INI', at: pointer + 'ATCmd_INI', df: pointer + 'DFCmd_INI', magicDf: pointer + 'MagicDFCmd_INI' },
    heroIdentity: pointer + 'ID', transformation: DETAIL50E_EVIDENCE + '#/transformation',
  },
};
await diskCase('unregistered Hero 150 replaces final Hero 99287', finalFiles, (evidence, canonical) => {
  evidence.records[19] = unregisteredEvidence;
  canonical.records[266] = unregisteredOwner;
}, /^canonical records\[266\] expected heroId=99287, got heroId=150(?:\n|$)/, inputs => {
  assert.deepEqual(inputs.detail50eEvidence.records, [...baseline.detail50eEvidence.records.slice(0, 19), unregisteredEvidence]);
  assert.deepEqual(inputs.canonical.records, [...originalRows.slice(0, 266), unregisteredOwner]);
  assert.equal(new Set(ids(inputs.canonical.records)).size, admittedIds.length);
  assert.ok(!inputs.identities.records.some(row => row.heroId === 150));
});
await diskCase('final Hero 99287 omitted from both inputs', finalFiles, (evidence, canonical) => {
  evidence.records.pop();
  canonical.records.pop();
}, /^missing detail50e canonical row for Hero 99287; records\[266\] got heroId=undefined(?:\n|$)/, inputs => {
  assert.deepEqual(inputs.canonical.records, originalRows.slice(0, -1));
  assert.deepEqual(inputs.detail50eEvidence.records, baseline.detail50eEvidence.records.slice(0, -1));
});
await diskCase('final slot repeats Hero 99286', finalFiles, (evidence, canonical) => {
  evidence.records[19] = evidence.records[18];
  canonical.records[266] = ownerAt(originalRows[265], DETAIL50E_EVIDENCE, 19);
}, /^duplicate canonical heroId(?:\n|$)/, inputs => {
  assert.deepEqual(inputs.detail50eEvidence.records[19], baseline.detail50eEvidence.records[18]);
  assert.equal(inputs.canonical.records.length, admittedIds.length);
  assert.equal(inputs.canonical.records.filter(row => row.heroId === 99286).length, 2);
});
await diskCase('Hero 99268 at equal-valued Hero 99280 source position', DETAIL50E_EVIDENCE, ({ records }) => {
  records[0].recordIndex = records[12].recordIndex;
  records[0].recordLocator = records[12].recordLocator;
}, /Hero 99268 source index: expected \/250\/ID=99268, got \/262\/ID=99280/);
await diskCase('Hero 99268 attack attributed to Hero 99280', CANONICAL, ({ records }) => {
  assert.deepEqual(records[247].raw, records[259].raw);
  records[247].provenance.raw.at = records[259].provenance.raw.at;
}, /Hero 99268 at expected .*records\/0\/rawRecord\/ATCmd_INI, got .*records\/12\/rawRecord\/ATCmd_INI/);

await diskCase('Hero 108 at equal-valued Hero 109 source position', DETAIL50B_EVIDENCE, ({ records }) => {
  const row = records[4];
  row.recordIndex = records[5].recordIndex;
  row.recordLocator = records[5].recordLocator;
}, /Hero 108 source index: expected \/104\/ID=108, got \/105\/ID=109/);
await diskCase('Hero 108 HP attributed to equal-valued Hero 109', CANONICAL, ({ records }) => {
  assert.deepEqual(records[101].raw, records[102].raw);
  records[101].provenance.raw.hp = records[102].provenance.raw.hp;
}, /Hero 108 hp expected .*records\/4\/rawRecord\/HPCmd_INI, got .*records\/5\/rawRecord\/HPCmd_INI/);
for (const { id, index, position, evidencePath, pinError, stat, field, value, missingStat, missingField } of [
  { id: 103, index: 100, position: 97, evidencePath: DETAIL50B_EVIDENCE,
    pinError: /99166-99167\.v1\.json batch source pin sha256/, stat: 'hp', field: 'HPCmd_INI', value: 1500, missingStat: 'df', missingField: 'DFCmd_INI' },
  { id: 99168, index: 150, position: 147, evidencePath: DETAIL50C_EVIDENCE,
    pinError: /99168-through-99217\.v1\.json batch source pin sha256/, stat: 'hp', field: 'HPCmd_INI', value: 1000, missingStat: 'at', missingField: 'ATCmd_INI' },
  { id: 99218, index: 200, position: 197, evidencePath: DETAIL50D_EVIDENCE,
    pinError: /99218-through-99267\.v1\.json batch source pin sha256/, stat: 'at', field: 'ATCmd_INI', value: 1500, missingStat: 'hp', missingField: 'HPCmd_INI' },
  { id: 99268, index: 250, position: 247, evidencePath: DETAIL50E_EVIDENCE,
    pinError: /99268-through-99287\.v1\.json batch source pin sha256/, stat: 'at', field: 'ATCmd_INI', value: 1500, missingStat: 'magicDf', missingField: 'MagicDFCmd_INI' },
]) {
  const label = 'Hero ' + id;
  await diskCase('duplicate ' + label, CANONICAL, ({ records }) => {
    records[position + 1] = records[position];
  }, /duplicate canonical heroId/);
  await diskCase('missing ' + label + ' registry endpoint', registryPath, registry => {
    registry.records = registry.records.filter(row => row.heroId !== id);
  }, new RegExp(label + ' registered endpoint'));
  await diskCase(label + ' batch source SHA-256', evidencePath, evidence => {
    evidence.source.sha256 = '0'.repeat(64);
  }, pinError);
  await diskCase(label + ' coordinated ' + stat + ' edit', [evidencePath, CANONICAL], (evidence, canonical) => {
    evidence.records[0].rawRecord[field] = value + 100;
    canonical.records[position].raw[stat] = value + 100;
    canonical.records[position].base[stat] = (value + 100) / 100;
  }, new RegExp(label + ' ' + field + ' source value: /' + index + '/' + field + '=' + value));
  await diskCase(label + ' string ' + stat, evidencePath, ({ records }) => {
    records[0].rawRecord[field] = String(value);
  }, new RegExp(label + ' ' + field + ' integer'));
  await diskCase(label + ' wrong normalization', CANONICAL, ({ records }) => {
    records[position].base[stat] = value / 10;
  }, new RegExp(label + ' ' + stat + ' normalized percentage: raw / 100'));
  await diskCase(label + ' absent ' + missingStat + ' becomes zero', evidencePath, ({ records }) => {
    records[0].rawRecord[missingField] = 0;
  }, new RegExp(label + ' source field set.*' + missingField));
  await diskCase(label + ' absent ' + missingStat + ' becomes null', CANONICAL, ({ records }) => {
    records[position].raw[missingStat] = null;
  }, new RegExp(label + ' raw keys.*' + missingStat));
  await diskCase(label + ' absence omitted', evidencePath, ({ records }) => {
    records[0].absentFields = [];
  }, new RegExp(label + ' absent fields.*' + missingField));
}
await diskCase('Hero 99172 at equal-valued Hero 99180 source position', DETAIL50C_EVIDENCE, ({ records }) => {
  records[4].recordIndex = records[12].recordIndex;
  records[4].recordLocator = records[12].recordLocator;
}, /Hero 99172 source index: expected \/154\/ID=99172, got \/162\/ID=99180/);
await diskCase('Hero 99172 HP attributed to Hero 99180', CANONICAL, ({ records }) => {
  assert.deepEqual(records[151].raw, records[159].raw);
  records[151].provenance.raw.hp = records[159].provenance.raw.hp;
}, /Hero 99172 hp expected .*records\/4\/rawRecord\/HPCmd_INI, got .*records\/12\/rawRecord\/HPCmd_INI/);
await diskCase('Hero 99169 attack attributed to equal-valued defense', CANONICAL, ({ records }) => {
  const row = records[148];
  assert.equal(row.raw.at, row.raw.df);
  row.provenance.raw.at = row.provenance.raw.df;
}, /Hero 99169 at expected .*records\/1\/rawRecord\/ATCmd_INI, got .*records\/1\/rawRecord\/DFCmd_INI/);

await diskCase('Hero 99218 at equal-valued Hero 99236 source position', DETAIL50D_EVIDENCE, ({ records }) => {
  records[0].recordIndex = records[18].recordIndex;
  records[0].recordLocator = records[18].recordLocator;
}, /Hero 99218 source index: expected \/200\/ID=99218, got \/218\/ID=99236/);
await diskCase('Hero 99218 attack attributed to Hero 99236', CANONICAL, ({ records }) => {
  assert.deepEqual(records[197].raw, records[215].raw);
  records[197].provenance.raw.at = records[215].provenance.raw.at;
}, /Hero 99218 at expected .*records\/0\/rawRecord\/ATCmd_INI, got .*records\/18\/rawRecord\/ATCmd_INI/);
await diskCase('Hero 99219 HP attributed to equal-valued attack', CANONICAL, ({ records }) => {
  const row = records[198];
  assert.equal(row.raw.hp, row.raw.at);
  row.provenance.raw.hp = row.provenance.raw.at;
}, /Hero 99219 hp expected .*records\/1\/rawRecord\/HPCmd_INI, got .*records\/1\/rawRecord\/ATCmd_INI/);
await diskCase('duplicate Hero 99218 registry endpoint', registryPath, ({ records }) => {
  records.push(records.find(row => row.heroId === 99218));
}, /Hero 99218 registered endpoint/);
await diskCase('Hero 99218 fractional attack', DETAIL50D_EVIDENCE, ({ records }) => {
  records[0].rawRecord.ATCmd_INI = 1500.5;
}, /Hero 99218 ATCmd_INI integer/);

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
    ...[BATCH_EVIDENCE, NEXT_BATCH_EVIDENCE, DETAIL_BATCH_EVIDENCE, DETAIL50_EVIDENCE, DETAIL50B_EVIDENCE, DETAIL50C_EVIDENCE, DETAIL50D_EVIDENCE, DETAIL50E_EVIDENCE]
      .map(path => [path.split('/').at(-1), async dir => {
        const target = join(dir, path);
        await mkdir(dirname(target), { recursive: true });
        await copyFile(path, target);
        assert.deepEqual(await readFile(target), await readFile(path));
      }, /Unexpected public directory: evidence/]),
  ];
  for (const [name, mutate, expected] of packageCases) {
    const dir = join(packageRoot, name);
    await cp(output, dir, { recursive: true });
    await verify(dir);
    await mutate(dir);
    await assert.rejects(() => verify(dir), rejection(name, expected));
    await rm(dir, { recursive: true });
    await cp(output, dir, { recursive: true });
    await verify(dir);
  }
} finally {
  await rm(packageRoot, { recursive: true, force: true });
}
