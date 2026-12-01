import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { BATCH_EVIDENCE, TEN_HERO_EVIDENCE, THIRTY_HERO_EVIDENCE, FIFTY_HERO_EVIDENCE, AFTER_386_EVIDENCE, AFTER_388_EVIDENCE, AFTER_389_EVIDENCE, AFTER_390_EVIDENCE, validateFromRoot, validateHero15ProfileCvInternal } from './validate-hero-15-profile-cv-internal.mjs';

const read = async (path) => JSON.parse(await readFile(path, 'utf8'));
const ownerPath = 'canonical/hero-profile-cv-names.v1.json';
const baseline = {
  after390Evidence: await read(AFTER_390_EVIDENCE),
  after389Evidence: await read(AFTER_389_EVIDENCE),
  after388Evidence: await read(AFTER_388_EVIDENCE),
  after386Evidence: await read(AFTER_386_EVIDENCE),
  fiftyHeroEvidence: await read(FIFTY_HERO_EVIDENCE),
  thirtyHeroEvidence: await read(THIRTY_HERO_EVIDENCE),
  tenHeroEvidence: await read(TEN_HERO_EVIDENCE),
  batchEvidence: await read(BATCH_EVIDENCE),
  evidence: await read('evidence/source/configdata/ConfigDataCharImageInfo.record-hero-15-cv-name.v1.json'),
  canonical: await read(ownerPath),
  identities: await read('canonical/hero-identities.v1.json'),
  portraitEvidence: await read('evidence/source/portraits/hero-portrait-hero15.v1.json'),
  fullDetailDecision: await read('docs/decisions/hero-15-full-detail-publication.v1.json'),
  generatedText: await readFile('generated/hero-15-profile-cv-internal.v1.json', 'utf8'),
};
assert.equal(validateHero15ProfileCvInternal(baseline), true);
await validateFromRoot();
const prefix = { ...baseline.canonical, records: baseline.canonical.records.slice(0, 97) };
assert.equal(createHash('sha256').update(JSON.stringify(prefix, null, 2) + '\n').digest('hex'),
  'd3eafd92ff54fce12ccd89e2c5dfc687da5e888be13559a4add136012ae5ef9a', 'Owner metadata and ordered Base prefix');
const after388Prefix = { ...baseline.canonical, records: baseline.canonical.records.slice(0, 147) };
assert.equal(createHash('sha256').update(JSON.stringify(after388Prefix, null, 2) + '\n').digest('hex'),
  '5afc16dd2c6a169a8552a204d53ab03221a601f51b2e15f678cf319b2d32b50d', 'Preserve the complete ordered #388 owner');
const reordered = structuredClone(baseline);
reordered.canonical.records.reverse();
assert.equal(validateHero15ProfileCvInternal(reordered), true);
const cases = [
  ['Hero ID changed', (x) => { x.evidence.claim.heroId = 16; }],
  ['CharImage endpoint changed', (x) => { x.evidence.claim.charImageId = 16; }],
  ['CVName source value changed', (x) => { x.evidence.source.fields.CVName = 'another'; }],
  ['wrong Source locator', (x) => { x.evidence.source.fieldLocators.CVName = '#records[14]/CVName'; }],
  ['source blob pin changed', (x) => { x.evidence.source.gitBlobSha1 = '0'.repeat(40); }],
  ['Hero foreign key changed', (x) => { x.evidence.relation.charImageId = 16; }],
  ['Canonical name changed', (x) => { x.canonical.records.find(row => row.heroId === 15).cvNameRaw = 'another'; }],
  ['Canonical Hero ID changed', (x) => { x.canonical.records.find(row => row.heroId === 15).heroId = 16; }],
  ['Canonical provenance detached', (x) => { x.canonical.records.find(row => row.heroId === 15).provenance.cvNameRaw = 'legacy-output'; }],
  ['identity endpoint removed', (x) => { x.identities.records = x.identities.records.filter((row) => row.heroId !== 15); }],
  ['portrait FK relation changed', (x) => { x.portraitEvidence.source.heroInfo.fields.CharImage_ID = 16; }],
  ['public Full Detail approved', (x) => { x.fullDetailDecision.publication.fullDetailStatus = 'APPROVED'; }],
  ['CV published in Full Detail', (x) => { x.fullDetailDecision.fieldGroups.find((g) => g.id === 'profile').publicationApprovedFields.push('cv'); }],
  ['public population expanded', (x) => { x.fullDetailDecision.population.generatedPopulationCount = 30; }],
  ['Generated value changed', (x) => { x.generatedText = x.generatedText.replace('小清水亚美', 'changed'); }],
];
for (const [label, mutate] of cases) {
  const fixture = structuredClone(baseline);
  mutate(fixture);
  assert.throws(() => validateHero15ProfileCvInternal(fixture), undefined, label);
}
process.stdout.write(`Hero 15 profile CV internal negative tests: PASS (${cases.length} cases)\n`);

const batchCases = [
  [/Hero 99191 endpoint expected 99191, actual 143/, ({ after386Evidence: { records } }) => {
    records[27].charImageInfo = structuredClone(records[42].charImageInfo);
  }],
  [/HeroInfo #\/173\/CharImage_ID expected 99191, actual 143/, ({ after386Evidence: { records } }) => {
    records[27].heroInfo.fields.CharImage_ID = 143;
  }],
  [/Hero 99191 endpoint row expected 173/, ({ after386Evidence: { records } }) => {
    records[27].charImageInfo.recordIndex = 137;
  }],
  [/Hero 99191 raw locator mismatch for CVName/, ({ after386Evidence: { records } }) => {
    records[27].charImageInfo.fieldLocators.CVName = '#/137/CVName';
  }],
  ...['cvNameRaw', 'heroToCharImageRelation'].map(field => [
    /Hero 99191 canonical provenance mismatch/, ({ canonical: { records } }) => {
      records.find(row => row.heroId === 99191).provenance[field] = records.find(row => row.heroId === 143).provenance[field];
    },
  ]),
  [/Batch evidence missing Hero 99195 at index 49/, ({ after386Evidence, canonical }) => {
    after386Evidence.records.pop();
    canonical.records = canonical.records.filter(row => row.heroId !== 99195);
  }],
  [/Batch evidence missing Hero 99195 at index 49/, ({ after386Evidence }) => { after386Evidence.records.pop(); }],
  [/duplicate, missing or unadmitted Hero ID/, ({ canonical }) => { canonical.records = canonical.records.filter(row => row.heroId !== 99195); }],
  [/duplicate, missing or unadmitted Hero ID/, ({ canonical }) => { canonical.records.find(row => row.heroId === 99195).heroId = 99194; }],
  [/duplicate, missing or unadmitted Hero ID/, ({ canonical }) => { canonical.records.find(row => row.heroId === 99195).heroId = 99235; }],
  [/Hero 99193 source CVName mismatch/, ({ after386Evidence }) => {
    after386Evidence.records[29].charImageInfo.fields.CVName = '丰永利行＆久保百合花';
  }],
  [/Hero 99195 canonical value mismatch/, ({ canonical }) => { canonical.records.find(row => row.heroId === 99195).cvNameRaw = 'changed'; }],
  [/Hero 113 endpoint expected 113, actual 71/, ({ fiftyHeroEvidence }) => {
    fiftyHeroEvidence.records[11].charImageInfo = structuredClone(fiftyHeroEvidence.records[33].charImageInfo);
  }],
  [/HeroInfo #\/109\/CharImage_ID expected 113, actual 71/, ({ fiftyHeroEvidence }) => {
    fiftyHeroEvidence.records[11].heroInfo.fields.CharImage_ID = 71;
  }],
  [/Hero 113 raw locator mismatch for CVName/, ({ fiftyHeroEvidence }) => {
    fiftyHeroEvidence.records[11].charImageInfo.fieldLocators.CVName = '#/68/CVName';
  }],
  [/Hero 113 canonical provenance mismatch/, ({ canonical }) => {
    canonical.records.find(row => row.heroId === 113).provenance.cvNameRaw =
      `${FIFTY_HERO_EVIDENCE}#/records/33/charImageInfo/fields/CVName`;
  }],
  [/Batch evidence missing Hero 131 at index 49/, ({ fiftyHeroEvidence, canonical }) => {
    fiftyHeroEvidence.records.pop();
    canonical.records = canonical.records.filter(row => row.heroId !== 131);
  }],
  [/Batch evidence missing Hero 131 at index 49/, ({ fiftyHeroEvidence }) => {
    fiftyHeroEvidence.records.pop();
  }],
  [/Canonical owner has duplicate, missing or unadmitted Hero ID/, ({ canonical }) => {
    canonical.records = canonical.records.filter(row => row.heroId !== 131);
  }],
  [/Batch evidence missing Hero 57 at index 9/, ({ tenHeroEvidence, canonical }) => {
    tenHeroEvidence.records.pop();
    canonical.records = canonical.records.filter(row => row.heroId !== 57);
  }],
  [/Canonical owner has duplicate, missing or unadmitted Hero ID/, ({ canonical }) => {
    canonical.records = canonical.records.filter(row => row.heroId !== 57);
  }],
  [/Hero 39 endpoint expected 39, actual 49/, ({ tenHeroEvidence }) => {
    tenHeroEvidence.records[5].charImageInfo = structuredClone(tenHeroEvidence.records[6].charImageInfo);
  }],
  [/Hero 39 canonical provenance mismatch/, ({ canonical }) => {
    canonical.records.find(row => row.heroId === 39).provenance.cvNameRaw =
      `${TEN_HERO_EVIDENCE}#/records/6/charImageInfo/fields/CVName`;
  }],
  [/Batch evidence missing Hero 47 at index 29/, ({ thirtyHeroEvidence, canonical }) => {
    thirtyHeroEvidence.records.pop();
    canonical.records = canonical.records.filter(row => row.heroId !== 47);
  }],
  [/Canonical owner has duplicate, missing or unadmitted Hero ID/, ({ canonical }) => {
    canonical.records = canonical.records.filter(row => row.heroId !== 47);
  }],
  [/Hero 61 endpoint expected 61, actual 97/, ({ thirtyHeroEvidence }) => {
    thirtyHeroEvidence.records[2].charImageInfo = structuredClone(thirtyHeroEvidence.records[16].charImageInfo);
  }],
  [/Hero 61 canonical provenance mismatch/, ({ canonical }) => {
    canonical.records.find(row => row.heroId === 61).provenance.cvNameRaw =
      `${THIRTY_HERO_EVIDENCE}#/records/16/charImageInfo/fields/CVName`;
  }],
  [/Hero 20 endpoint expected 20, actual 30/, ({ batchEvidence }) => {
    batchEvidence.records[2].charImageInfo = structuredClone(batchEvidence.records[4].charImageInfo);
  }],
  [/HeroInfo #\/16\/CharImage_ID expected 17, actual 18/, ({ batchEvidence }) => {
    batchEvidence.records[0].heroInfo.fields.CharImage_ID = 18;
  }],
  [/Hero 18 raw locator mismatch for CVName/, ({ batchEvidence }) => {
    batchEvidence.records[1].charImageInfo.fieldLocators.CVName = '#/17/CVName';
  }],
  [/Hero 21 canonical provenance mismatch/, ({ canonical }) => {
    canonical.records.find(row => row.heroId === 21).provenance = canonical.records.find(row => row.heroId === 16).provenance;
  }],
  [/duplicate, missing or unadmitted Hero ID/, ({ canonical }) => {
    canonical.records[2] = structuredClone(canonical.records[3]);
  }],
  [/Hero 18 canonical value mismatch/, ({ canonical }) => {
    canonical.records.find(row => row.heroId === 18).cvNameRaw = '高梁碧';
  }],
];
for (const [diagnostic, mutate] of batchCases) {
  const fixture = structuredClone(baseline);
  mutate(fixture);
  assert.throws(() => validateHero15ProfileCvInternal(fixture), diagnostic);
}

const root = await mkdtemp(join(tmpdir(), 'cv-source-pin-'));
try {
  const paths = [
    BATCH_EVIDENCE, TEN_HERO_EVIDENCE, THIRTY_HERO_EVIDENCE, FIFTY_HERO_EVIDENCE, AFTER_386_EVIDENCE, AFTER_388_EVIDENCE, AFTER_389_EVIDENCE, AFTER_390_EVIDENCE, ownerPath, 'canonical/hero-identities.v1.json',
    'evidence/source/configdata/ConfigDataCharImageInfo.record-hero-15-cv-name.v1.json',
    'evidence/source/portraits/hero-portrait-hero15.v1.json', 'docs/decisions/hero-15-full-detail-publication.v1.json',
    'generated/hero-15-profile-cv-internal.v1.json',
  ];
  for (const path of paths) {
    const target = join(root, path);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(path, target);
  }
  await validateFromRoot(root);
  for (const [path, source] of [
    [BATCH_EVIDENCE, 'HeroInfo'], [TEN_HERO_EVIDENCE, 'HeroInfo'], [TEN_HERO_EVIDENCE, 'CharImageInfo'],
    [THIRTY_HERO_EVIDENCE, 'HeroInfo'], [THIRTY_HERO_EVIDENCE, 'CharImageInfo'],
    [AFTER_386_EVIDENCE, 'HeroInfo'], [AFTER_386_EVIDENCE, 'CharImageInfo'],
    [AFTER_388_EVIDENCE, 'HeroInfo'], [AFTER_388_EVIDENCE, 'CharImageInfo'],
    [FIFTY_HERO_EVIDENCE, 'HeroInfo'], [FIFTY_HERO_EVIDENCE, 'CharImageInfo'],
  ]) {
    const evidencePath = join(root, path);
    const changed = await read(path);
    changed.sources[source].sha256 = '0'.repeat(64);
    await writeFile(evidencePath, JSON.stringify(changed));
    await assert.rejects(validateFromRoot(root), new RegExp(`${source} source pin: sha256 mismatch`));
    await copyFile(path, evidencePath);
    await validateFromRoot(root);
  }

  // The two Heroes share a CVName. Swap entire on-disk records so only
  // the independently reviewed order and endpoint identity distinguish them.
  const owner = structuredClone(baseline.canonical);
  const evidence = structuredClone(baseline.after386Evidence);
  const a = owner.records.findIndex(row => row.heroId === 99191);
  const b = owner.records.findIndex(row => row.heroId === 143);
  [owner.records[a], owner.records[b]] = [owner.records[b], owner.records[a]];
  const writeOwner = () => writeFile(join(root, ownerPath), JSON.stringify(owner));
  await writeOwner();
  await assert.rejects(validateFromRoot(root), /Owner order at batch index 27: expected 99191, actual 143/);
  await copyFile(ownerPath, join(root, ownerPath));
  [evidence.records[27], evidence.records[42]] = [evidence.records[42], evidence.records[27]];
  await writeFile(join(root, AFTER_386_EVIDENCE), JSON.stringify(evidence));
  await assert.rejects(validateFromRoot(root), /HeroInfo #\/173\/ID expected 99191/);
  [owner.records[a].provenance, owner.records[b].provenance] = [owner.records[b].provenance, owner.records[a].provenance];
  await writeOwner();
  await assert.rejects(validateFromRoot(root), /HeroInfo #\/173\/ID expected 99191/);

  // Restore the #388 fixture before testing the next batch in the same directory.
  await copyFile(ownerPath, join(root, ownerPath));
  await copyFile(AFTER_386_EVIDENCE, join(root, AFTER_386_EVIDENCE));
  await validateFromRoot(root);

  const diskCase = async (mutate, diagnostic, evidencePath = AFTER_388_EVIDENCE) => {
    const owners = structuredClone(baseline.canonical);
    const excerpts = await read(evidencePath);
    mutate(owners.records, excerpts.records, owners, excerpts);
    await writeFile(join(root, ownerPath), JSON.stringify(owners));
    await writeFile(join(root, evidencePath), JSON.stringify(excerpts));
    await assert.rejects(validateFromRoot(root), diagnostic);
    await copyFile(ownerPath, join(root, ownerPath));
    await copyFile(evidencePath, join(root, evidencePath));
    await validateFromRoot(root);
  };
  const swap = (records, a, b) => { [records[a], records[b]] = [records[b], records[a]]; };
  const first = baseline.canonical.records.findIndex(row => row.heroId === 99241);
  const second = baseline.canonical.records.findIndex(row => row.heroId === 99201);
  await diskCase(owners => swap(owners, first, second), /Owner order at batch index 30: expected 99241, actual 99201/);
  await diskCase((owners, excerpts) => swap(excerpts, 30, 42), /HeroInfo #\/223\/ID expected 99241/);
  await diskCase((owners, excerpts) => {
    swap(owners, first, second);
    swap(excerpts, 30, 42);
    [owners[first].provenance, owners[second].provenance] = [owners[second].provenance, owners[first].provenance];
  }, /HeroInfo #\/223\/ID expected 99241/);
  await diskCase(owners => { owners[first].cvNameKo = 'extra'; }, { code: 'ERR_ASSERTION', message: /cvNameKo/ });
  await diskCase(owners => { owners[first].provenance.extraKey = 'extra'; }, { code: 'ERR_ASSERTION', message: /extraKey/ });
  await diskCase((owners, excerpts) => { excerpts[30].heroInfo.fields.CharImage_ID = 99201; }, /#\/223\/CharImage_ID expected 99241, actual 99201/);
  await diskCase((owners, excerpts) => { excerpts[30].charImageInfo.fields.ID = 99201; }, /Hero 99241 endpoint expected 99241, actual 99201 at #\/223\/ID/);
  await diskCase((owners, excerpts) => { excerpts[30].heroInfo.recordIndex = 183; }, /HeroInfo #\/223\/ID expected 99241/);
  await diskCase((owners, excerpts) => { excerpts[30].charImageInfo.recordIndex = 183; }, /Hero 99241 endpoint row expected 223/);
  for (const [part, field] of [['heroInfo', 'ID'], ['heroInfo', 'CharImage_ID'], ['charImageInfo', 'ID'], ['charImageInfo', 'CVName']]) {
    await diskCase((owners, excerpts) => {
      excerpts[30][part].fieldLocators[field] = `#/183/${field}`;
    }, new RegExp(`Hero 99241 raw locator mismatch for ${field}: expected #/223/${field}`));
  }
  for (const [field, path] of [['cvNameRaw', 'charImageInfo/fields/CVName'], ['heroToCharImageRelation', 'heroInfo/fields/CharImage_ID']]) {
    await diskCase(owners => { owners[first].provenance[field] = owners[second].provenance[field]; },
      new RegExp(`Hero 99241 canonical provenance mismatch for ${field}: expected .*#/records/30/${path}`));
  }
  await diskCase(owners => { owners.find(row => row.heroId === 99224).heroId = 99195; }, /duplicate, missing or unadmitted Hero ID/);
  await diskCase(owners => { owners.find(row => row.heroId === 99224).heroId = 99235; }, /duplicate, missing or unadmitted Hero ID/);
  await diskCase(owners => owners.splice(owners.findIndex(row => row.heroId === 99224), 1), /duplicate, missing or unadmitted Hero ID/);
  await diskCase((owners, excerpts) => excerpts.splice(excerpts.findIndex(row => row.heroInfo.fields.ID === 99224), 1), /Batch evidence missing Hero 99224 at index 49/);
  await diskCase((owners, excerpts) => { owners.splice(owners.findIndex(row => row.heroId === 99224), 1); excerpts.splice(excerpts.findIndex(row => row.heroInfo.fields.ID === 99224), 1); }, /Batch evidence missing Hero 99224 at index 49/);

  const test389 = (mutate, diagnostic) => diskCase(mutate, diagnostic, AFTER_389_EVIDENCE);
  const start = baseline.canonical.records.findIndex(row => row.heroId === 1);
  const other = baseline.canonical.records.findIndex(row => row.heroId === 99258);
  // Selecting CharImageInfo by HeroInfo's row number silently selects Hero 3.
  await test389((owners, records) => {
    records[0].charImageInfo = structuredClone(records[1].charImageInfo);
  }, /Hero 1 endpoint expected 1, actual 3 at #\/0\/ID/);
  const swapOwners = owners => swap(owners, start, other);
  const swapEvidence = records => swap(records, 0, 39);
  await test389(swapOwners, /Owner order at batch index 0: expected 1, actual 99258/);
  await test389((owners, records) => swapEvidence(records), /HeroInfo #\/1\/ID expected 1/);
  for (const redirect of [false, true]) {
    await test389((owners, records) => {
      swapOwners(owners);
      swapEvidence(records);
      if (redirect) {
        [owners[start].provenance, owners[other].provenance] = [owners[other].provenance, owners[start].provenance];
      }
    }, /HeroInfo #\/1\/ID expected 1/);
  }
  for (const source of ['HeroInfo', 'CharImageInfo']) {
    for (const field of ['repository', 'commit', 'path', 'bytes', 'gitBlobSha1', 'sha256']) {
      await test389((owners, records, canonical, evidence) => { evidence.sources[source][field] = null; },
        new RegExp(`${source} source pin: ${field} mismatch`));
    }
  }
  for (const [part, key, wrong, diagnostic] of [
    ['heroInfo', 'recordIndex', 0, /HeroInfo #\/1\/ID expected 1/],
    ['heroInfo', 'ID', 3, /HeroInfo #\/1\/ID expected 1/],
    ['heroInfo', 'CharImage_ID', 3, /#\/1\/CharImage_ID expected 1, actual 3/],
    ['charImageInfo', 'recordIndex', 1, /Hero 1 endpoint row expected 0/],
    ['charImageInfo', 'ID', 3, /Hero 1 endpoint expected 1, actual 3 at #\/0\/ID/],
    ['charImageInfo', 'CVName', '立花慎之介', /Hero 1 source CVName mismatch at #\/0\/CVName/],
  ]) {
    await test389((owners, records) => {
      const row = records[0][part];
      (key === 'recordIndex' ? row : row.fields)[key] = wrong;
    }, diagnostic);
  }
  for (const [part, field, index] of [
    ['heroInfo', 'ID', 1], ['heroInfo', 'CharImage_ID', 1],
    ['charImageInfo', 'ID', 0], ['charImageInfo', 'CVName', 0],
  ]) {
    await test389((owners, records) => { records[0][part].fieldLocators[field] = `#/240/${field}`; },
      new RegExp(`Hero 1 raw locator mismatch for ${field}: expected #/${index}/${field}`));
  }
  for (const field of ['cvNameRaw', 'heroToCharImageRelation']) {
    await test389(owners => { owners[start].provenance[field] = owners[other].provenance[field]; },
      new RegExp(`Hero 1 canonical provenance mismatch for ${field}: expected .*#/records/0/`));
  }
  for (const field of ['charImageId', 'cvNameRaw']) {
    await test389(owners => { owners[start][field] = null; }, /Hero 1 canonical value mismatch/);
  }
  await test389(owners => { owners[start].cvNameKo = 'extra'; }, { code: 'ERR_ASSERTION', message: /cvNameKo/ });
  await test389(owners => { owners[start].provenance.extraKey = 'extra'; }, { code: 'ERR_ASSERTION', message: /extraKey/ });
  for (const id of [99258, 99235]) {
    await test389(owners => { owners[start].heroId = id; }, /duplicate, missing or unadmitted Hero ID \(missing: 1\)/);
    await test389((owners, records) => { records[0].heroInfo.fields.ID = id; }, /HeroInfo #\/1\/ID expected 1/);
  }
  await test389(owners => owners.splice(start, 1), /duplicate, missing or unadmitted Hero ID \(missing: 1\)/);
  await test389((owners, records) => records.splice(49, 1), /Batch evidence missing Hero 99269 at index 49/);
  await test389((owners, records) => {
    owners.splice(start + 49, 1);
    records.splice(49, 1);
  }, /Batch evidence missing Hero 99269 at index 49/);
  await test389(owners => { owners[0].extra = true; }, /Ordered #389 owner prefix or metadata changed/);
  await test389((owners, records, canonical) => { canonical.extra = true; }, /Ordered #389 owner prefix or metadata changed/);

  const test390 = (mutate, diagnostic) => diskCase(mutate, diagnostic, AFTER_390_EVIDENCE);
  const left = baseline.canonical.records.findIndex(row => row.heroId === 99278);
  const right = baseline.canonical.records.findIndex(row => row.heroId === 99284);
  const heroIdMismatch = /HeroInfo #\/260\/ID expected 99278/;
  await test390(owners => swap(owners, left, right), /Owner order at batch index 7: expected 99278, actual 99284/);
  await test390((owners, records) => swap(records, 7, 13), heroIdMismatch);
  await test390((owners, records) => {
    swap(owners, left, right);
    swap(records, 7, 13);
    [owners[left].provenance, owners[right].provenance] = [owners[right].provenance, owners[left].provenance];
  }, heroIdMismatch);
  await test390((owners, records) => { records[7].charImageInfo = records[13].charImageInfo; },
    /Hero 99278 endpoint expected 99278, actual 99284/);
  await test390((owners, records) => { records[7].charImageInfo.fields.CVName = '森川智之'; },
    /Hero 99278 source CVName mismatch at #\/260\/CVName/);
  await test390((owners, records) => { owners.pop(); records.pop(); }, /Batch evidence missing Hero 99287 at index 16/);
  for (const [id, row] of [[99235, 217], [99236, 218], [99276, 258]]) {
    await test390((owners, records) => {
      Object.assign(owners[left], { heroId: id, charImageId: id, cvNameRaw: '■■■■' });
      for (const [part, fields] of [['heroInfo', { ID: id, CharImage_ID: id }], ['charImageInfo', { ID: id, CVName: '■■■■' }]]) {
        records[7][part] = { recordIndex: row, fields, fieldLocators: Object.fromEntries(Object.keys(fields).map(k => [k, `#/${row}/${k}`])) };
      }
    }, heroIdMismatch);
  }
  for (const [part, key, wrong, diagnostic] of [
    ['heroInfo', 'recordIndex', 266, heroIdMismatch], ['heroInfo', 'ID', 99284, heroIdMismatch],
    ['heroInfo', 'CharImage_ID', 99284, /#\/260\/CharImage_ID expected 99278, actual 99284/],
    ['charImageInfo', 'recordIndex', 266, /Hero 99278 endpoint row expected 260/],
    ['charImageInfo', 'ID', 99284, /Hero 99278 endpoint expected 99278, actual 99284/],
  ]) {
    await test390((owners, records) => {
      const row = records[7][part];
      (key === 'recordIndex' ? row : row.fields)[key] = wrong;
    }, diagnostic);
  }
  for (const [part, fields] of [['heroInfo', ['ID', 'CharImage_ID']], ['charImageInfo', ['ID', 'CVName']]]) {
    for (const field of fields) {
      await test390((owners, records) => { records[7][part].fieldLocators[field] = `#/266/${field}`; },
        new RegExp(`Hero 99278 raw locator mismatch for ${field}`));
    }
  }
  for (const field of ['cvNameRaw', 'heroToCharImageRelation']) {
    await test390(owners => { owners[left].provenance[field] = owners[right].provenance[field]; },
      new RegExp(`Hero 99278 canonical provenance mismatch for ${field}`));
  }
  for (const source of ['HeroInfo', 'CharImageInfo']) {
    for (const key of ['repository', 'commit', 'path', 'bytes', 'gitBlobSha1', 'sha256']) {
      await test390((owners, records, canonical, evidence) => { evidence.sources[source][key] = null; },
        new RegExp(`${source} source pin: ${key} mismatch`));
    }
  }
  const evidenceShapes = [
    [[], 'sources', 'after #390 evidence'], [['sources'], 'HeroInfo', 'after #390 sources'],
    [['records', 7], 'heroInfo', 'evidence record 7'],
  ];
  for (const source of ['HeroInfo', 'CharImageInfo']) {
    evidenceShapes.push([['sources', source], 'commit', `${source} source pin`]);
  }
  for (const part of ['heroInfo', 'charImageInfo']) {
    evidenceShapes.push([['records', 7, part], 'recordIndex', `evidence record 7 ${part}`]);
    for (const child of ['fields', 'fieldLocators']) {
      evidenceShapes.push([['records', 7, part, child], 'ID', `evidence record 7 ${part} ${child}`]);
    }
  }
  for (const [path, required, label] of evidenceShapes) {
    for (const remove of [false, true]) {
      await test390((owners, records, canonical, evidence) => {
        const object = path.reduce((node, key) => node[key], evidence);
        if (remove) delete object[required];
        else object.extra = true;
      }, new RegExp(`Unexpected or missing keys in ${label}`));
    }
  }
  for (const field of ['scope', 'transformation']) {
    await test390((owners, records, canonical, evidence) => { evidence[field] = ''; }, /After #390 evidence scope or transformation/);
  }
  await test390(owners => { owners[left].extra = true; }, { code: 'ERR_ASSERTION', message: /extra/ });
  await test390(owners => { owners[left].provenance.extra = true; }, { code: 'ERR_ASSERTION', message: /extra/ });
  await test390(owners => { delete owners[left].cvNameRaw; }, /Hero 99278 canonical value mismatch/);
  await test390(owners => { delete owners[left].provenance.cvNameRaw; }, /Hero 99278 canonical provenance mismatch for cvNameRaw/);
  await test390(owners => { owners.find(row => row.heroId === 99269).extra = true; }, { code: 'ERR_ASSERTION', message: /extra/ });
} finally {
  await rm(root, { recursive: true, force: true });
}
process.stdout.write('Source-native CVName batches: PASS (attribution, locators, owner, on-disk source pin)\n');
