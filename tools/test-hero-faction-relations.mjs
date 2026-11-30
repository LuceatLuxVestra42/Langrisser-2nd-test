import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const source = process.cwd();
const temp = await mkdtemp(join(tmpdir(), 'langrisser-hero-faction-relations-'));
const repo = join(temp, 'repo');
await cp(source, repo, { recursive: true, filter: (path) => !path.split('/').includes('.git') });

function run(script) {
  return spawnSync(process.execPath, [script], { cwd: repo, encoding: 'utf8' });
}
function expectSuccess(result, label, diagnostic) {
  if (result.error || result.signal !== null || result.status !== 0) {
    throw new Error(`${label}: expected success; status=${result.status}; error=${result.error?.message ?? ''}; output=\n${result.stdout ?? ''}\n${result.stderr ?? ''}`);
  }
  if (!diagnostic.test(`${result.stdout ?? ''}\n${result.stderr ?? ''}`)) throw new Error(`${label}: success diagnostic mismatch`);
}
function expectFailure(result, label, diagnostic) {
  if (result.error || result.signal !== null || !Number.isInteger(result.status) || result.status === 0) {
    throw new Error(`${label}: expected failure; status=${result.status}; error=${result.error?.message ?? ''}; output=\n${result.stdout ?? ''}\n${result.stderr ?? ''}`);
  }
  if (!diagnostic.test(`${result.stdout ?? ''}\n${result.stderr ?? ''}`)) throw new Error(`${label}: failure diagnostic mismatch; output=\n${result.stdout ?? ''}\n${result.stderr ?? ''}`);
}
async function mutateAndRun(path, change, script, label, diagnostic) {
  const fullPath = join(repo, path);
  const original = await readFile(fullPath, 'utf8');
  try {
    const document = JSON.parse(original);
    change(document);
    await writeFile(fullPath, `${JSON.stringify(document, null, 2)}\n`);
    expectFailure(run(script), label, diagnostic);
  } finally {
    await writeFile(fullPath, original);
  }
}

const canonicalPath = 'canonical/hero-faction-relations.v1.json';
const evidencePath = 'evidence/source/hero-faction.v1.json';
const hero15EvidencePath = 'evidence/source/hero-faction-hero15.v1.json';
const relationValidator = 'tools/validate-hero-faction-relations.mjs';
const identityValidator = 'tools/validate-faction-identities.mjs';
const identityPath = 'canonical/faction-identities.v1.json';
try {
  expectSuccess(run(relationValidator), 'Faction relation baseline', /Hero–Faction relation owner: PASS/);

  const generatedPath = join(repo, 'generated/hero-slice.v1.json');
  const generatedBefore = await readFile(generatedPath, 'utf8');
  expectSuccess(run('tools/generate.mjs'), 'Generator with independent Hero 15 relation claims', /Generated .*hero-slice\.v1\.json/);
  const generatedAfter = await readFile(generatedPath, 'utf8');
  assert.equal(generatedAfter, generatedBefore, 'deterministic generation changed bytes on its second run');
  const generated = JSON.parse(generatedAfter);
  assert.deepEqual(generated.heroes.map((hero) => hero.id), [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 25, 26, 27, 28, 29, 32, 33, 37, 40, 52, 53, 55, 56, 60, 67, 89]);
  assert.deepEqual(generated.heroes.find((hero) => hero.id === 26).factions.map((x) => x.factionId), [3, 6, 7]);
  assert.deepEqual(generated.heroes.find((hero) => hero.id === 27).factions.map((x) => x.factionId), [1, 3, 8]);
  for (const id of [9, 29, 33, 37, 40, 56, 89]) assert.equal(generated.heroes.some((hero) => hero.id === id), true, `admitted Hero ${id} must appear in Presentation`);

  await mutateAndRun(canonicalPath, (doc) => { doc.records[0].heroId = 999999; }, 'tools/generate.mjs',
    'Generator rejects Hero endpoint absent from Identity owner', /unknown Hero identity 999999/);
  await mutateAndRun(canonicalPath, (doc) => { doc.records[0].factionId = 999999; doc.records[0].provenance = 'evidence/source/hero-faction.v1.json#ID=999999/RelatedHeros_ID&contains=5'; }, 'tools/generate.mjs',
    'Generator rejects missing Faction endpoint', /unknown Faction 999999/);
  await mutateAndRun(canonicalPath, (doc) => { doc.records.push({ ...doc.records[0] }); }, relationValidator,
    'duplicate Canonical pair', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records[0] = { heroId: 999999, factionId: 2, provenance: `${evidencePath}#ID=2/RelatedHeros_ID&contains=999999` };
  }, relationValidator, 'Hero outside the admitted relation scope', /Hero endpoint 999999 is out of scope/);
  await mutateAndRun(identityPath, (doc) => {
    doc.records.find((row) => row.factionId === 10).nameCn = '梦幻转生';
  }, identityValidator, 'Faction 10 CN name belongs to its own source row', /canonical Name differs from source for faction 10/);
  await mutateAndRun(identityPath, (doc) => {
    doc.records.find((row) => row.factionId === 12).provenance = `${evidencePath}#ID=10/Name`;
  }, identityValidator, 'Faction 12 source locator identifies its own name', /canonical source locator drift for faction 12/);
  for (const factionId of [10, 12]) {
    await mutateAndRun(evidencePath, (doc) => {
      const members = doc.records.find((row) => row.ID === factionId).RelatedHeros_ID;
      [members[0], members[1]] = [members[1], members[0]];
    }, identityValidator, `Faction ${factionId} source member order`, new RegExp(`RelatedHeros_ID digest mismatch for faction ${factionId}`));
    const replaceRelation = (doc) => {
      const row = doc.records.find((entry) => entry.heroId === 5 && entry.factionId === 1);
      row.factionId = factionId;
      row.provenance = `${evidencePath}#ID=${factionId}/RelatedHeros_ID&contains=5`;
    };
    await mutateAndRun(canonicalPath, replaceRelation, relationValidator,
      `Unapproved relation 5:${factionId}`, new RegExp(`unexpected or duplicate relation 5:${factionId}`));
    await mutateAndRun(canonicalPath, replaceRelation, 'tools/generate.mjs',
      `Public renderer rejects Faction ${factionId}`, new RegExp(`Faction ${factionId} has no admitted Korean localization or explicit untranslated status`));
  }
  await mutateAndRun(canonicalPath, (doc) => { doc.records = doc.records.filter((row) => !(row.heroId === 40 && row.factionId === 3)); }, relationValidator,
    'Hero 40 admitted relation cannot be removed', /relation count must be exactly/);
  await mutateAndRun('canonical/hero-identities.v1.json', (doc) => { doc.records = doc.records.filter((row) => row.heroId !== 40); }, relationValidator,
    'Hero 40 endpoint must exist in the Identity owner', /Hero endpoint 40 missing/);
  await mutateAndRun('canonical/faction-identities.v1.json', (doc) => { doc.records.find((row) => row.factionId === 3).nameCn = '错误名称'; }, 'tools/validate-faction-identities.mjs',
    'Faction 3 identity name must match its source record', /canonical Name differs from source/);
  await mutateAndRun(canonicalPath, (doc) => { doc.records[0].provenance = 'evidence/wrong.json#record=1'; }, relationValidator,
    'Canonical provenance mismatch', /source locator drift/);
  await mutateAndRun(canonicalPath, (doc) => { doc.records = doc.records.filter((row) => !(row.heroId === 5 && row.factionId === 1)); }, relationValidator,
    'existing visible relation cannot be removed', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find((entry) => entry.heroId === 15 && entry.factionId === 1);
    row.factionId = 3;
    row.provenance = 'evidence/source/hero-faction-hero15.v1.json#heroId=15&factionId=3';
  }, relationValidator, 'Hero 15 unsupported Faction relation is rejected', /unexpected or duplicate relation 15:3/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records.find((entry) => entry.heroId === 15 && entry.factionId === 1).provenance = 'evidence/wrong.json#15:1';
  }, relationValidator, 'Hero 15 supplemental provenance mismatch is rejected', /relation source locator drift for 15:1/);
  await mutateAndRun(hero15EvidencePath, (doc) => {
    doc.records.find((entry) => entry.factionId === 1).factionId = 3;
  }, relationValidator, 'Hero 15 unsupported source claim is rejected', /Hero 15 Faction source locator or membership mismatch/);
  await mutateAndRun(hero15EvidencePath, (doc) => {
    doc.records.find((entry) => entry.factionId === 1).sourceLocator = 'evidence/wrong.json#faction=1';
  }, relationValidator, 'Hero 15 source locator mismatch is rejected', /Hero 15 Faction source locator or membership mismatch/);
  await mutateAndRun(hero15EvidencePath, (doc) => {
    doc.records.push(structuredClone(doc.records[0]));
  }, relationValidator, 'duplicate Hero 15 Faction Claim is rejected', /duplicate Hero 15 Faction claim/);
  await mutateAndRun(evidencePath, (doc) => {
    doc.records.find((record) => record.ID === 3).RelatedHeros_ID.push(999999);
  }, relationValidator, 'Faction 3 source packet must preserve exact pinned membership', /pinned source record/);
  await mutateAndRun(evidencePath, (doc) => {
    doc.records.find((record) => record.ID === 3).SuperHero_ID = [26];
  }, relationValidator, 'SuperHero_ID cannot be used as membership evidence', /fields drift/);

  await mutateAndRun(evidencePath, (doc) => {
    const row = doc.records.find((record) => record.ID === 1);
    row.RelatedHeros_ID = row.RelatedHeros_ID.filter((heroId) => heroId !== 1);
  }, relationValidator, 'Canonical cannot outgrow source membership', /source RelatedHeros_ID target projection differs/);

  await mutateAndRun(canonicalPath, (doc) => {
    doc.records = doc.records.filter(row => !(row.heroId === 30 && row.factionId === 6));
  }, relationValidator, 'missing 30:6 reduces the relation count', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const i = doc.records.findIndex(row => row.heroId === 30 && row.factionId === 6);
    doc.records[i] = { ...doc.records.find(row => row.heroId === 30 && row.factionId === 3) };
  }, relationValidator, 'duplicate 30:3 replaces 30:6', /unexpected or duplicate relation 30:3/);
  await mutateAndRun(evidencePath, (doc) => {
    const members = doc.records.find(row => row.ID === 4).RelatedHeros_ID;
    [members[7], members[8]] = [members[8], members[7]];
  }, relationValidator, 'Faction 4 preserves membership offsets', /Faction 4 source position \/3\/RelatedHeros_ID\/7 must contain Hero 18/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find(row => row.heroId === 18 && row.factionId === 4);
    row.provenance = doc.records.find(row => row.heroId === 21 && row.factionId === 4).provenance;
  }, relationValidator, 'neighboring Hero locator on 18:4', /relation source locator drift for 18:4/);
  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.findIndex(row => row.heroId === 17 && row.factionId === 4);
    const second = doc.records.findIndex(row => row.heroId === 17 && row.factionId === 5);
    [doc.records[first], doc.records[second]] = [doc.records[second], doc.records[first]];
  }, relationValidator, 'complete admitted rows exchanged', /relation suffix index 0: expected 17:4, actual 17:5/);

  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.findIndex(row => row.heroId === 58 && row.factionId === 7);
    const second = doc.records.findIndex(row => row.heroId === 58 && row.factionId === 9);
    [doc.records[first], doc.records[second]] = [doc.records[second], doc.records[first]];
  }, relationValidator, 'ten-Hero batch rows exchanged', /relation suffix index 12: expected 58:7, actual 58:9/);
  await mutateAndRun(evidencePath, (doc) => {
    const members = doc.records.find(row => row.ID === 11).RelatedHeros_ID;
    [members[7], members[6]] = [members[6], members[7]];
  }, relationValidator, 'Faction 11 membership offsets exchanged', /Faction 11 source position \/10\/RelatedHeros_ID\/7 must contain Hero 59, actual 61/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records = doc.records.filter(row => !(row.heroId === 58 && row.factionId === 9));
  }, relationValidator, 'missing 58:9 reduces the relation count', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const i = doc.records.findIndex(row => row.heroId === 58 && row.factionId === 9);
    doc.records[i] = { ...doc.records.find(row => row.heroId === 58 && row.factionId === 7) };
  }, relationValidator, 'duplicate 58:7 replaces 58:9', /unexpected or duplicate relation 58:7/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find(row => row.heroId === 59 && row.factionId === 11);
    row.provenance = doc.records.find(row => row.heroId === 61 && row.factionId === 11).provenance;
  }, relationValidator, 'neighboring Hero locator on 59:11', /relation source locator drift for 59:11/);

  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.findIndex(row => row.heroId === 91 && row.factionId === 4);
    const second = doc.records.findIndex(row => row.heroId === 91 && row.factionId === 6);
    [doc.records[first], doc.records[second]] = [doc.records[second], doc.records[first]];
  }, relationValidator, 'thirty-Hero batch rows exchanged', /relation suffix index 37: expected 91:4, actual 91:6/);
  await mutateAndRun(evidencePath, (doc) => {
    const members = doc.records.find(row => row.ID === 11).RelatedHeros_ID;
    [members[12], members[13]] = [members[13], members[12]];
  }, relationValidator, 'Faction 11 membership offsets exchanged', /Faction 11 source position \/10\/RelatedHeros_ID\/12 must contain Hero 92, actual 94/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records = doc.records.filter(row => !(row.heroId === 91 && row.factionId === 6));
  }, relationValidator, 'missing 91:6 reduces the relation count', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const i = doc.records.findIndex(row => row.heroId === 91 && row.factionId === 6);
    doc.records[i] = { ...doc.records.find(row => row.heroId === 91 && row.factionId === 4) };
  }, relationValidator, 'duplicate 91:4 replaces 91:6', /unexpected or duplicate relation 91:4/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find(row => row.heroId === 92 && row.factionId === 11);
    row.provenance = doc.records.find(row => row.heroId === 94 && row.factionId === 11).provenance;
  }, relationValidator, 'neighboring Hero locator on 92:11', /relation source locator drift for 92:11/);

  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.findIndex(row => row.heroId === 34 && row.factionId === 3);
    const second = doc.records.findIndex(row => row.heroId === 34 && row.factionId === 8);
    [doc.records[first], doc.records[second]] = [doc.records[second], doc.records[first]];
  }, relationValidator, 'fifty-Hero batch rows exchanged', /relation suffix index 116: expected 34:3, actual 34:8/);
  await mutateAndRun(evidencePath, (doc) => {
    const members = doc.records.find(row => row.ID === 11).RelatedHeros_ID;
    [members[32], members[33]] = [members[33], members[32]];
  }, relationValidator, 'Faction 11 membership offsets exchanged', /Faction 11 source position \/10\/RelatedHeros_ID\/32 must contain Hero 99177, actual 99178/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records = doc.records.filter(row => !(row.heroId === 34 && row.factionId === 8));
  }, relationValidator, 'missing 34:8 reduces the relation count', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const i = doc.records.findIndex(row => row.heroId === 34 && row.factionId === 8);
    doc.records[i] = { ...doc.records.find(row => row.heroId === 34 && row.factionId === 3) };
  }, relationValidator, 'duplicate 34:3 replaces 34:8', /unexpected or duplicate relation 34:3/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find(row => row.heroId === 99177 && row.factionId === 11);
    row.provenance = doc.records.find(row => row.heroId === 99178 && row.factionId === 11).provenance;
  }, relationValidator, 'neighboring Hero locator on 99177:11', /relation source locator drift for 99177:11/);

  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.findIndex(row => row.heroId === 31 && row.factionId === 3);
    const second = doc.records.findIndex(row => row.heroId === 31 && row.factionId === 6);
    [doc.records[first], doc.records[second]] = [doc.records[second], doc.records[first]];
  }, relationValidator, 'seven-Hero batch rows exchanged', /relation suffix index 264: expected 31:3, actual 31:6/);
  await mutateAndRun(evidencePath, (doc) => {
    const members = doc.records.find(row => row.ID === 11).RelatedHeros_ID;
    [members[0], members[1]] = [members[1], members[0]];
  }, relationValidator, 'Faction 11 membership offsets exchanged', /Faction 11 source position \/10\/RelatedHeros_ID\/0 must contain Hero 31, actual 4/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records = doc.records.filter(row => !(row.heroId === 31 && row.factionId === 6));
  }, relationValidator, 'missing 31:6 reduces the relation count', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const i = doc.records.findIndex(row => row.heroId === 31 && row.factionId === 6);
    doc.records[i] = { ...doc.records.find(row => row.heroId === 31 && row.factionId === 3) };
  }, relationValidator, 'duplicate 31:3 replaces 31:6', /unexpected or duplicate relation 31:3/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find(row => row.heroId === 31 && row.factionId === 3);
    row.provenance = doc.records.find(row => row.heroId === 38 && row.factionId === 3).provenance;
  }, relationValidator, 'neighboring Hero locator on 31:3', /relation source locator drift for 31:3/);

  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.findIndex(row => row.heroId === 19 && row.factionId === 2);
    const second = doc.records.findIndex(row => row.heroId === 19 && row.factionId === 8);
    [doc.records[first], doc.records[second]] = [doc.records[second], doc.records[first]];
  }, relationValidator, 'Index-only pilot rows exchanged', /relation suffix index 279: expected 19:2, actual 19:8/);
  await mutateAndRun(evidencePath, (doc) => {
    const members = doc.records.find(row => row.ID === 11).RelatedHeros_ID;
    [members[3], members[4]] = [members[4], members[3]];
  }, relationValidator, 'Faction 11 membership offsets exchanged', /Faction 11 source position \/10\/RelatedHeros_ID\/3 must contain Hero 22, actual 28/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records = doc.records.filter(row => !(row.heroId === 19 && row.factionId === 8));
  }, relationValidator, 'missing 19:8 reduces the relation count', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const i = doc.records.findIndex(row => row.heroId === 19 && row.factionId === 8);
    doc.records[i] = { ...doc.records.find(row => row.heroId === 19 && row.factionId === 2) };
  }, relationValidator, 'duplicate 19:2 replaces 19:8', /unexpected or duplicate relation 19:2/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find(row => row.heroId === 22 && row.factionId === 3);
    row.provenance = doc.records.find(row => row.heroId === 41 && row.factionId === 3).provenance;
  }, relationValidator, 'neighboring Hero locator on 22:3', /relation source locator drift for 22:3/);

  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.findIndex(row => row.heroId === 42 && row.factionId === 3);
    const second = doc.records.findIndex(row => row.heroId === 42 && row.factionId === 7);
    [doc.records[first], doc.records[second]] = [doc.records[second], doc.records[first]];
  }, relationValidator, 'ten-Hero Index-only batch rows exchanged', /relation suffix index 290: expected 42:3, actual 42:7/);
  await mutateAndRun(evidencePath, (doc) => {
    const members = doc.records.find(row => row.ID === 11).RelatedHeros_ID;
    [members[53], members[54]] = [members[54], members[53]];
  }, relationValidator, 'Faction 11 membership offsets exchanged', /Faction 11 source position \/10\/RelatedHeros_ID\/53 must contain Hero 99232, actual 99237/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records = doc.records.filter(row => !(row.heroId === 99248 && row.factionId === 9));
  }, relationValidator, 'missing 99248:9 reduces the relation count', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const i = doc.records.findIndex(row => row.heroId === 42 && row.factionId === 7);
    doc.records[i] = { ...doc.records.find(row => row.heroId === 42 && row.factionId === 3) };
  }, relationValidator, 'duplicate 42:3 replaces 42:7', /unexpected or duplicate relation 42:3/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find(row => row.heroId === 99232 && row.factionId === 11);
    row.provenance = doc.records.find(row => row.heroId === 99237 && row.factionId === 11).provenance;
  }, relationValidator, 'neighboring Hero locator on 99232:11', /relation source locator drift for 99232:11/);

  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.findIndex(row => row.heroId === 99251 && row.factionId === 5);
    const second = doc.records.findIndex(row => row.heroId === 99251 && row.factionId === 8);
    [doc.records[first], doc.records[second]] = [doc.records[second], doc.records[first]];
  }, relationValidator, 'fourteen-Hero Index-only batch rows exchanged', /relation suffix index 312: expected 99251:5, actual 99251:8/);
  await mutateAndRun(evidencePath, (doc) => {
    const members = doc.records.find(row => row.ID === 11).RelatedHeros_ID;
    [members[60], members[61]] = [members[61], members[60]];
  }, relationValidator, 'Faction 11 membership offsets exchanged', /Faction 11 source position \/10\/RelatedHeros_ID\/60 must contain Hero 99261, actual 99275/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records = doc.records.filter(row => !(row.heroId === 99283 && row.factionId === 11));
  }, relationValidator, 'missing 99283:11 reduces the relation count', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const i = doc.records.findIndex(row => row.heroId === 99251 && row.factionId === 8);
    doc.records[i] = { ...doc.records.find(row => row.heroId === 99251 && row.factionId === 5) };
  }, relationValidator, 'duplicate 99251:5 replaces 99251:8', /unexpected or duplicate relation 99251:5/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find(row => row.heroId === 99261 && row.factionId === 11);
    row.provenance = doc.records.find(row => row.heroId === 99275 && row.factionId === 11).provenance;
  }, relationValidator, 'neighboring Hero locator on 99261:11', /relation source locator drift for 99261:11/);

  await mutateAndRun(evidencePath, (doc) => {
    const members = doc.records.find((row) => row.ID === 10).RelatedHeros_ID;
    [members[0], members[20]] = [members[20], members[0]];
  }, relationValidator, 'Faction 10 source offsets exchanged', /Faction 10 source position \/9\/RelatedHeros_ID\/0 must contain Hero 69, actual 132/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records = doc.records.filter((row) => !(row.heroId === 132 && row.factionId === 12));
  }, relationValidator, 'missing 132:12 reduces the relation count', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.find((row) => row.heroId === 69 && row.factionId === 1);
    const second = doc.records.findIndex((row) => row.heroId === 69 && row.factionId === 2);
    doc.records[second] = { ...first };
  }, relationValidator, 'duplicate 69:1 replaces 69:2', /unexpected or duplicate relation 69:1/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find((entry) => entry.heroId === 132 && entry.factionId === 12);
    row.provenance = row.provenance.replace('contains=132', 'contains=110');
  }, relationValidator, 'wrong Hero in 132:12 locator', /relation source locator drift for 132:12/);
  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.findIndex((row) => row.heroId === 69 && row.factionId === 1);
    const second = doc.records.findIndex((row) => row.heroId === 69 && row.factionId === 2);
    [doc.records[first], doc.records[second]] = [doc.records[second], doc.records[first]];
  }, relationValidator, 'ordered pilot relations exchanged', /relation suffix index 354: expected 69:1, actual 69:2/);

  await mutateAndRun(evidencePath, (doc) => {
    const members = doc.records.find((row) => row.ID === 12).RelatedHeros_ID;
    [members[9], members[10]] = [members[10], members[9]];
  }, relationValidator, 'Faction 12 source offsets exchanged', /Faction 12 source position \/11\/RelatedHeros_ID\/10 must contain Hero 134, actual 135/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records = doc.records.filter((row) => !(row.heroId === 99246 && row.factionId === 11));
  }, relationValidator, 'missing 99246:11 reduces the relation count', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.find((row) => row.heroId === 70 && row.factionId === 6);
    const second = doc.records.findIndex((row) => row.heroId === 70 && row.factionId === 8);
    doc.records[second] = { ...first };
  }, relationValidator, 'duplicate 70:6 replaces 70:8', /unexpected or duplicate relation 70:6/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find((entry) => entry.heroId === 134 && entry.factionId === 12);
    row.provenance = row.provenance.replace('contains=134', 'contains=135');
  }, relationValidator, 'wrong Hero in 134:12 locator', /relation source locator drift for 134:12/);
  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.findIndex((row) => row.heroId === 70 && row.factionId === 6);
    const second = doc.records.findIndex((row) => row.heroId === 70 && row.factionId === 8);
    [doc.records[first], doc.records[second]] = [doc.records[second], doc.records[first]];
  }, relationValidator, 'ordered Index-only relations exchanged', /relation suffix index 369: expected 70:6, actual 70:8/);

  await mutateAndRun(evidencePath, (doc) => {
    const members = doc.records.find((row) => row.ID === 12).RelatedHeros_ID;
    [members[1], members[2]] = [members[2], members[1]];
  }, relationValidator, 'Faction 12 offsets for Heroes 111 and 125 exchanged', /Faction 12 source position \/11\/RelatedHeros_ID\/1 must contain Hero 111, actual 125/);
  await mutateAndRun(canonicalPath, (doc) => {
    doc.records = doc.records.filter((row) => !(row.heroId === 99287 && row.factionId === 12));
  }, relationValidator, 'missing 99287:12 reduces the relation count', /relation count must be exactly/);
  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.find((row) => row.heroId === 35 && row.factionId === 2);
    const second = doc.records.findIndex((row) => row.heroId === 35 && row.factionId === 10);
    doc.records[second] = { ...first };
  }, relationValidator, 'duplicate 35:2 replaces 35:10', /unexpected or duplicate relation 35:2/);
  await mutateAndRun(canonicalPath, (doc) => {
    const row = doc.records.find((entry) => entry.heroId === 111 && entry.factionId === 12);
    row.provenance = row.provenance.replace('contains=111', 'contains=125');
  }, relationValidator, 'wrong Hero in 111:12 locator', /relation source locator drift for 111:12/);
  await mutateAndRun(canonicalPath, (doc) => {
    const first = doc.records.findIndex((row) => row.heroId === 35 && row.factionId === 2);
    const second = doc.records.findIndex((row) => row.heroId === 35 && row.factionId === 10);
    [doc.records[first], doc.records[second]] = [doc.records[second], doc.records[first]];
  }, relationValidator, 'ordered final batch relations exchanged', /relation suffix index 515: expected 35:2, actual 35:10/);

  process.stdout.write('Hero–Faction relation regression tests: PASS (ordered internal admissions including Heroes 15 and 16, approved Faction 3 edges, rejected unapproved membership, endpoint/provenance negatives, 29-Hero Presentation parity, and deterministic generation)\n');
} finally {
  await rm(temp, { recursive: true, force: true });
}
