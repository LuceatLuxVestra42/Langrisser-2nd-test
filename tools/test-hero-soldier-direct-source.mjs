import { lanceEvidencePath, lancePrivateEvidencePath, validateLanceDirectRelations, rank3DirectPilotPath, validateRank3DirectPilot, rank3DirectFirst65Path, validateRank3DirectFirst65, rank3DirectSecond65Path, validateRank3DirectSecond65, rank3DirectThird65Path, validateRank3DirectThird65, rank3DirectLast36Path, validateRank3DirectLast36, rank1DirectPilot5Path, validateRank1DirectPilot5, rank1DirectFirst65Path, validateRank1DirectFirst65, rank1DirectSecond65Path, validateRank1DirectSecond65, rank1DirectThird65Path, validateRank1DirectThird65, rank1DirectLast28Path, validateRank1DirectLast28, rank2DirectPilot5Path, validateRank2DirectPilot5, rank2DirectFirst65Path, validateRank2DirectFirst65, rank2DirectSecond65Path, validateRank2DirectSecond65, rank2DirectThird65Path, validateRank2DirectThird65, rank2DirectLast36Path, validateRank2DirectLast36 } from './validate-hero-soldier-relations.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cp, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';

const source = process.cwd();
const temp = await mkdtemp(join(tmpdir(), 'hero-soldier-direct-primary-'));
const repo = join(temp, 'repo');
await cp(source, repo, { recursive: true, filter: (path) => !path.split('/').includes('.git') });

const directManifestPath = 'evidence/source/configdata/hero-soldier-direct-source-evidence.v1.json';
const semanticsPath = 'evidence/source/configdata/hero-soldier-source-semantics.v1.json';
const rewardPath = 'evidence/source/configdata/ConfigDataSPHeroInfo.records-hero-soldier-reward.v1.json';
const rewardManifestPath = 'evidence/source/configdata/ConfigDataSPHeroInfo.records-hero-soldier-reward.source-manifest.v1.json';
const soldierPath = 'evidence/source/configdata/ConfigDataSoldierInfo.records-sp-soldier-endpoints.v1.json';
const spSoldierPath = 'evidence/source/configdata/ConfigDataSPSoldierInfo.records-all-sp-soldiers.v1.json';
const canonicalPath = 'canonical/hero-soldier-relations.v1.json';
const hero15SpAdmissionPath = 'evidence/source/configdata/hero-soldier-sp-inheritance-hero15.v1.json';
const hero15DirectAdmissionPath = 'evidence/source/configdata/hero-soldier-normal-direct-hero15.v1.json';
const sourceValidator = 'tools/validate-sp-hero-reward-source.mjs';
const primaryValidator = 'tools/validate-hero-soldier-relations.mjs';
const full = (path) => join(repo, path);
const run = (script, ...args) => spawnSync(process.execPath, [script, ...args], { cwd: repo, encoding: 'utf8' });

function assertExecution(result, label) {
  if (result.error !== undefined && result.error !== null) {
    throw new Error(`${label}: validator process spawn failed: ${result.error.message}`);
  }
  if (result.signal !== null) {
    throw new Error(`${label}: validator process terminated by signal ${result.signal}`);
  }
  if (!Number.isInteger(result.status)) {
    throw new Error(`${label}: validator process did not return an integer exit status`);
  }
}

function expectFailureResult(result, label, expectedDiagnostic) {
  assertExecution(result, label);
  if (result.status === 0) throw new Error(`${label}: expected validator rejection`);
  const diagnostic = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
  if (!expectedDiagnostic.test(diagnostic)) {
    throw new Error(`${label}: expected diagnostic ${expectedDiagnostic}; received:\n${diagnostic}`);
  }
}

function expectSuccess(result, label, expectedDiagnostic) {
  assertExecution(result, label);
  if (result.status !== 0) throw new Error(`${label}: expected validator success; received:\n${result.stdout ?? ''}\n${result.stderr ?? ''}`);
  const diagnostic = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
  if (!expectedDiagnostic.test(diagnostic)) {
    throw new Error(`${label}: expected success diagnostic ${expectedDiagnostic}; received:\n${diagnostic}`);
  }
}

function testExpectFailureIntegrity() {
  const targetDiagnostic = /TARGET_REJECTION_FIXTURE/;
  expectFailure({
    error: undefined, signal: null, status: 1, stdout: '',
    stderr: 'TARGET_REJECTION_FIXTURE',
  }, 'helper target-rejection fixture', targetDiagnostic);
  assert.throws(() => expectFailure({
    error: Object.assign(new Error('missing executable'), { code: 'ENOENT' }),
    signal: null, status: null, stdout: '', stderr: '',
  }, 'helper spawn-error fixture', targetDiagnostic), /spawn failed/);
  assert.throws(() => expectFailure({
    error: undefined, signal: 'SIGTERM', status: null, stdout: '', stderr: '',
  }, 'helper signal fixture', targetDiagnostic), /terminated by signal/);
  assert.throws(() => expectFailure({
    error: undefined, signal: null, status: null, stdout: '', stderr: '',
  }, 'helper missing-status fixture', targetDiagnostic), /integer exit status/);
  assert.throws(() => expectFailure({
    error: undefined, signal: null, status: 0, stdout: '',
    stderr: 'TARGET_REJECTION_FIXTURE',
  }, 'helper zero-status fixture', targetDiagnostic), /expected validator rejection/);
  assert.throws(() => expectFailure({
    error: undefined, signal: null, status: 1, stdout: '',
    stderr: 'unrelated validation failed',
  }, 'helper unrelated-diagnostic fixture', targetDiagnostic), /expected diagnostic/);
}


function expectFailure(script, label, expectedDiagnostic, ...args) {
  if (typeof script !== 'string') {
    return expectFailureResult(script, label, expectedDiagnostic);
  }
  expectFailureResult(run(script, ...args), label, expectedDiagnostic);
}

testExpectFailureIntegrity();
async function snapshotDirectory(root) {
  const entries = [];
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (entry.name === '.git') continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (entry.isFile()) {
        const bytes = await readFile(path);
        entries.push([relative(root, path).replaceAll('\\', '/'), bytes.length, createHash('sha256').update(bytes).digest('hex')]);
      }
    }
  }
  await walk(root);
  entries.sort((a, b) => a[0].localeCompare(b[0]));
  return JSON.stringify(entries);
}
async function editJson(path, change) {
  const target = full(path);
  const original = await readFile(target, 'utf8');
  const value = JSON.parse(original);
  change(value);
  await writeFile(target, `${JSON.stringify(value, null, 2)}\n`);
  return async () => writeFile(target, original);
}
async function editRewardAndRefreshManifest(change) {
  const rewardTarget = full(rewardPath);
  const manifestTarget = full(rewardManifestPath);
  const rewardOriginal = await readFile(rewardTarget, 'utf8');
  const manifestOriginal = await readFile(manifestTarget, 'utf8');
  const rows = JSON.parse(rewardOriginal);
  change(rows);
  const nextReward = `${JSON.stringify(rows, null, 2)}\n`;
  const manifest = JSON.parse(manifestOriginal);
  manifest.recordsSha256 = createHash('sha256').update(nextReward).digest('hex');
  await writeFile(rewardTarget, nextReward);
  await writeFile(manifestTarget, `${JSON.stringify(manifest, null, 2)}\n`);
  return async () => {
    await writeFile(rewardTarget, rewardOriginal);
    await writeFile(manifestTarget, manifestOriginal);
  };
}

const restores = [];
try {
  const before = await snapshotDirectory(repo);
  expectSuccess(run(sourceValidator), 'clean SP Hero reward source validator', /SP Hero reward source evidence: PASS/);
  expectSuccess(run(primaryValidator), 'clean Hero-Soldier relation validator', /\d+ admitted relations; \d+ admitted provenance; 7 Hero 15 SP inherited admissions; 0 deferred Hero 15 SP candidates/);
  const after = await snapshotDirectory(repo);
  if (after !== before) throw new Error('Hero-Soldier validators mutated repository content');

  // The normal validator above authenticated both source artifacts. Exercise its actual
  // relation boundary with fresh copies so these tests cannot pass on file hash errors.
  const readDocument = async path => JSON.parse(await readFile(full(path), 'utf8'));
  const inputs = {
    records: (await readDocument(canonicalPath)).records,
    evidence: await readDocument(lanceEvidencePath),
    privateEvidence: await readDocument(lancePrivateEvidencePath),
    heroes: (await readDocument('canonical/hero-identities.v1.json')).records,
    retained: (await readDocument(soldierPath)).records,
    identities: (await readDocument('canonical/soldiers.v1.json')).records,
    names: (await readDocument('canonical/normal-soldier-localizations-ko.v1.json')).records,
  };
  const verify = ({records, evidence, privateEvidence, retained, identities, names, heroes}) =>
    validateLanceDirectRelations(records, { evidence, privateEvidence }, retained, identities, names, heroes);
  const lanceRow = (doc, id) => doc.records.find(row => row.heroId === 16 && row.soldierId === id);
  const accepted = verify(inputs);
  assert(accepted.some(row => row.heroId === 16 && row.soldierId === 340));
  for (const [mutate, diagnostic] of [
    [doc => {
      const claims = doc.evidence.records.map(row => row.claim);
      const first = claims.find(row => row.soldierId === 419);
      const second = claims.find(row => row.soldierId === 402);
      [first.fieldLocator, second.fieldLocator] = [second.fieldLocator, first.fieldLocator];
    }, /original field locator for 16:402/],
    [doc => { doc.retained.find(row => row.ID === 115).GetSoldierHeros_ID[4] = 15; }, /Soldier 115 must reference Hero 16/],
    [doc => { lanceRow(doc, 115).evidenceClass = 'B'; }, /A-class direct relation required for 16:115/],
    [doc => { lanceRow(doc, 419).provenance[0].origin.recordId = 402; }, /single direct Soldier provenance for 16:419/],
    [doc => { doc.identities.find(row => row.id === 115).variant = 'SP'; }, /NORMAL identity for 16:115/],
    ...[5115, 422].map(id => [doc => { lanceRow(doc, 115).soldierId = id; }, /unapproved Hero 16 relation/]),
    [doc => {
      const inherited = structuredClone(doc.records.find(row => row.soldierId === 5115
        && row.provenance.some(item => item.sourceKind === 'SP_SOLDIER_INHERIT')));
      inherited.heroId = 16;
      inherited.evidencePoolLocator = directManifestPath + '#heroId=16&soldierId=5115';
      inherited.provenance[0].parentEdge.heroId = 16;
      doc.records.push(inherited);
    }, /unapproved Hero 16 relation/],
  ]) {
    const copy = structuredClone(inputs);
    mutate(copy);
    assert.throws(() => verify(copy), diagnostic);
  }
  const sortRelations = records => records.sort((a, b) => a.heroId - b.heroId || a.soldierId - b.soldierId);
  for (const [label, mutate, error] of [
    ['duplicate before selection', doc => doc.records.push(structuredClone(lanceRow(doc, 340))), /duplicate canonical pair 16:340 before Hero selection/],
    ['missing approved relation', doc => { doc.records = doc.records.filter(row => row !== lanceRow(doc, 340)); }, /missing approved direct relation 16:340/],
    ['wrong Hero key', doc => {
      lanceRow(doc, 340).heroId = 14;
      sortRelations(doc.records);
    }, /approved Hero attribution mismatch for 14:340/],
    ['wrong Hero at another real source element', doc => {
      const row = lanceRow(doc, 340);
      row.heroId = 14;
      row.evidencePoolLocator = directManifestPath + '#heroId=14&soldierId=340';
      row.provenance[0].origin.fieldLocator = '/81/GetSoldierHeros_ID/1';
      assert.equal(inputs.privateEvidence.records[0].rawFields.GetSoldierHeros_ID[1], 14);
      sortRelations(doc.records);
    }, /approved Hero attribution mismatch for 14:340/],
    ['locator for another source Hero', doc => {
      lanceRow(doc, 340).provenance[0].origin.fieldLocator = '/81/GetSoldierHeros_ID/3';
    }, /source locator mismatch for 16:340: .*GetSoldierHeros_ID\/3 points to 20/],
  ]) {
    const copy = structuredClone(inputs);
    mutate(copy);
    assert.throws(() => verify(copy), error, label);
    const restore = await editJson(canonicalPath, doc => { doc.records = copy.records; });
    restores.push(restore);
    expectFailure(primaryValidator, label, error);
    await restore(); restores.pop();
  }

  // In the isolated checkout the same pinned bytes and canonical candidate are
  // used for both trials. Only the copy of the Owner's approval changes.
  const originalEvidenceBytes = await readFile(full(lancePrivateEvidencePath));
  await rm(full(lancePrivateEvidencePath));
  expectFailure(primaryValidator, 'missing private evidence', /ENOENT.*hero-soldier-normal-direct-hero16-340/);
  await writeFile(full(lancePrivateEvidencePath), Buffer.concat([originalEvidenceBytes, Buffer.from(' ')]));
  expectFailure(primaryValidator, 'private evidence byte drift', /Hero 16 private evidence SHA-256 mismatch/);
  await writeFile(full(lancePrivateEvidencePath), originalEvidenceBytes);

  const originalOwner = await readFile(full(primaryValidator), 'utf8');
  const sha = bytes => createHash('sha256').update(bytes).digest('hex');
  const normalOutput = join(temp, 'normal-site');
  const fixtureOutput = join(temp, 'fixture-site');
  expectSuccess(run('tools/build.mjs', '--output-dir', normalOutput), 'normal public output', /Static build: PASS/);
  const record = inputs.retained.find(row => row.ID === 422);
  assert.equal(record.Rank, 3);
  assert.equal(record.GetSoldierHeros_ID[2], 16);
  const fieldLocator = '/100/GetSoldierHeros_ID/2';
  const restoreFixtureEvidence = await editJson(lancePrivateEvidencePath, doc => doc.records.push({
    recordLocator: '/100', rawFields: { ID: record.ID, Rank: record.Rank, GetSoldierHeros_ID: record.GetSoldierHeros_ID },
    claim: { heroId: 16, soldierId: record.ID, fieldLocator },
  }));
  const restoreFixtureManifest = await editJson(directManifestPath, doc => { doc.hero16PrivateDirectEvidence.claimCount++; });
  const restoreFixtureRows = await editJson(canonicalPath, doc => {
    const row = structuredClone(lanceRow(doc, 340));
    row.soldierId = record.ID;
    row.provenance[0].origin.recordId = record.ID;
    row.provenance[0].origin.fieldLocator = fieldLocator;
    row.evidencePoolLocator = directManifestPath + '#heroId=16&soldierId=422';
    doc.records.push(row);
    sortRelations(doc.records);
  });
  const pinnedOwner = originalOwner.replace(sha(originalEvidenceBytes), sha(await readFile(full(lancePrivateEvidencePath))));
  assert.notEqual(pinnedOwner, originalOwner);
  const declaration = 'const privateDirectClaims = [';
  const admittedOwner = pinnedOwner.replace(declaration, declaration +
    '\n  { heroId: 16, soldierId: 422, recordIndex: 100, elementIndex: 2 },');
  assert.notEqual(admittedOwner, pinnedOwner);
  await writeFile(full(primaryValidator), admittedOwner);
  expectSuccess(run(primaryValidator), 'independently approved fixture pair', /Hero-Soldier direct-source validation: PASS/);
  expectSuccess(run('tools/build.mjs', '--output-dir', fixtureOutput), 'private fixture through real Build', /Static build: PASS/);
  const publicPaths = async dir => (await readdir(dir, { recursive: true, withFileTypes: true }))
    .filter(entry => entry.isFile()).map(entry => relative(dir, join(entry.parentPath, entry.name))).sort();
  const paths = await publicPaths(normalOutput);
  assert.deepEqual(await publicPaths(fixtureOutput), paths);
  for (const path of paths) {
    assert((await readFile(join(normalOutput, path))).equals(await readFile(join(fixtureOutput, path))), path);
  }
  await writeFile(full(primaryValidator), pinnedOwner);
  expectFailure(primaryValidator, 'pinned fixture without admission', /unapproved Hero 16 relation 16:422/);
  // Run the shared Build check with the same isolated Owner and authenticated evidence.
  const sharedFixtureCheck = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import { readLanceDirectEvidence, validateLanceDirectRelations } from './tools/validate-hero-soldier-relations.mjs';
    import { readFileSync } from 'node:fs';
    const records = path => JSON.parse(readFileSync(path, 'utf8')).records;
    validateLanceDirectRelations(records(${JSON.stringify(canonicalPath)}), await readLanceDirectEvidence(),
      records(${JSON.stringify(soldierPath)}), records('canonical/soldiers.v1.json'),
      records('canonical/normal-soldier-localizations-ko.v1.json'), records('canonical/hero-identities.v1.json'));
  `], { cwd: repo, encoding: 'utf8' });
  expectFailure(sharedFixtureCheck, 'Build check with pinned fixture without admission', /unapproved Hero 16 relation 16:422/);
  await writeFile(full(primaryValidator), originalOwner);
  await restoreFixtureRows(); await restoreFixtureManifest(); await restoreFixtureEvidence();

  const prior = inputs.records.find(row => row.soldierId === 115 && row.heroId !== 16);
  const restorePrior = await editJson(canonicalPath, doc => {
    const row = doc.records.find(row => row.heroId === prior.heroId && row.soldierId === 115);
    row.provenance[0].origin.recordId = 324;
  });
  restores.push(restorePrior);
  expectFailure(primaryValidator, 'other Hero with same NORMAL Soldier changed',
    new RegExp('#347 preserved provenance mismatches: ' + prior.heroId + ':115'));
  await restorePrior(); restores.pop();

  const scopedSource = JSON.parse(await readFile(full(hero15DirectAdmissionPath), 'utf8'));
  for (const [heroId, soldierId, elementIndex] of [[13, 806, 0], [4, 817, 0], [4, 819, 0], [29, 817, 3], [29, 819, 2]]) {
    const sourceRow = scopedSource.records.find(row => row.rawFields.ID === soldierId);
    assert.equal(sourceRow.rawFields.GetSoldierHeros_ID[elementIndex], heroId);
    const restore = await editJson(canonicalPath, doc => {
      const row = doc.records.find(row => row.heroId === 15 && row.soldierId === soldierId);
      row.heroId = heroId;
      row.evidenceClass = 'B';
      row.evidencePoolLocator = `${directManifestPath}#heroId=${heroId}&soldierId=${soldierId}`;
      doc.records.sort((a, b) => a.heroId - b.heroId || a.soldierId - b.soldierId);
      assert.equal(doc.records.length, inputs.records.length);
    });
    restores.push(restore);
    expectFailure(primaryValidator, `unapproved source relationship ${heroId}:${soldierId}`,
      new RegExp(`outside approved Hero 15 NORMAL relation keys: ${heroId}:${soldierId}`));
    await restore(); restores.pop();
  }

  for (const [label, mutate] of [
    ['wrong source ID', doc => { doc.records[0].rawFields.ID = 115; }],
    ['wrong element locator and forged in-file hash', doc => {
      doc.records[0].claim.fieldLocator = '/161/GetSoldierHeros_ID/0';
      doc.sha256 = createHash('sha256').update(JSON.stringify(doc)).digest('hex');
    }],
    ['missing approved evidence', doc => { doc.records.pop(); }],
    ['duplicated approved evidence', doc => { doc.records[1] = structuredClone(doc.records[0]); }],
    ['non-approved evidence', doc => { doc.records[0].claim.heroId = 13; }],
    ['truncated source array', doc => { doc.records[0].rawFields.GetSoldierHeros_ID = [13, 15]; }],
  ]) {
    const restore = await editJson(hero15DirectAdmissionPath, mutate);
    restores.push(restore);
    expectFailure(primaryValidator, label, /Hero 15 NORMAL direct admission evidence SHA-256 mismatch/);
    await restore(); restores.pop();
  }

  let restore = await editJson(canonicalPath, doc => {
    doc.records = doc.records.filter(row => !(row.heroId === 15 && row.soldierId === 806));
  });
  restores.push(restore);
  expectFailure(primaryValidator, 'missing scoped NORMAL pair', /Hero 15 Canonical NORMAL admission set drift/);
  await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => {
    doc.records = doc.records.filter((row) => !(row.heroId === 15 && row.soldierId === 210));
  });
  restores.push(restore); expectFailure(primaryValidator, 'missing Hero 15 NORMAL admission', /approved NORMAL parent or explicit SP_FORM_LINK/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => {
    const row = structuredClone(doc.records.find((item) => item.heroId === 15 && item.soldierId === 5210));
    row.soldierId = 5216;
    row.evidencePoolLocator = `${directManifestPath}#heroId=15&soldierId=5216`;
    row.provenance[0].origin.recordId = 216;
    row.provenance[0].parentEdge.soldierId = 216;
    row.provenance[0].supportRelation.recordId = 5216;
    row.provenance[0].supportRelation.normalSoldierId = 216;
    row.provenance[0].supportRelation.spSoldierId = 5216;
    doc.records.push(row);
    doc.records.sort((a, b) => a.heroId - b.heroId || a.soldierId - b.soldierId);
  });
  restores.push(restore); expectFailure(primaryValidator, 'unapproved Hero 15 SP inheritance admission', /Hero 15 Canonical SP admission set drift/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => {
    doc.records = doc.records.filter((row) => !(row.heroId === 15 && row.soldierId === 5210));
  });
  restores.push(restore); expectFailure(primaryValidator, 'missing Hero 15 SP inherited admission', /Hero 15 SP canonical admission or complete parent\/support provenance drift/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => {
    const row = doc.records.find((item) => item.heroId === 15 && item.soldierId === 5210);
    row.evidenceClass = 'A';
  });
  restores.push(restore); expectFailure(primaryValidator, 'SP derived evidence promoted to direct A class', /A-class canonical pair 15:5210 is outside the approved NORMAL direct-source slice/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => {
    const row = doc.records.find((item) => item.heroId === 15 && item.soldierId === 5210);
    row.provenance[0].supportRelation.normalSoldierId = 326;
  });
  restores.push(restore); expectFailure(primaryValidator, 'SP_FORM_LINK support endpoint mismatch', /complete parent\/support provenance drift: 15:5210/); await restore(); restores.pop();

  restore = await editJson(hero15SpAdmissionPath, (doc) => {
    doc.records = doc.records.filter((row) => row.spSoldierId !== 5210);
  });
  restores.push(restore); expectFailure(primaryValidator, 'missing claim-scoped SP admission evidence', /Hero 15 SP inherited evidence claim set drift/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => {
    doc.records.push({
      heroId: 15, soldierId: 216, evidenceClass: 'A',
      evidencePoolLocator: `${directManifestPath}#heroId=15&soldierId=216`,
      provenance: [{ sourceKind: 'BASE_SOLDIER_HERO', sourceClass: 'DIRECT', origin: { table: 'ConfigDataSoldierInfo', recordId: 216, recordKeyField: 'ID', field: 'GetSoldierHeros_ID' } }],
    });
    doc.records.sort((a, b) => a.heroId - b.heroId || a.soldierId - b.soldierId);
  });
  restores.push(restore); expectFailure(primaryValidator, 'NORMAL relation absent from direct source', /Hero 15 Canonical NORMAL admission set drift/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => { doc.records.splice(0, 1); });
  restores.push(restore); expectFailure(primaryValidator, 'missing canonical edge', /extra direct-source edges within current admitted target: 1:210/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => {
    doc.records.push({ ...doc.records[0], provenance: doc.records[0].provenance.map((p) => structuredClone(p)) });
  });
  restores.push(restore); expectFailure(primaryValidator, 'duplicate canonical edge', /duplicate canonical pair/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => {
    const heroIds = [...new Set(doc.records.map((row) => row.heroId))];
    const soldierIds = [...new Set(doc.records.map((row) => row.soldierId))];
    const pairs = new Set(doc.records.map((row) => `${row.heroId}:${row.soldierId}`));
    let candidate;
    for (const heroId of heroIds) {
      for (const soldierId of soldierIds) {
        if (!pairs.has(`${heroId}:${soldierId}`)) { candidate = { heroId, soldierId }; break; }
      }
      if (candidate) break;
    }
    if (!candidate) throw new Error('failed to construct extra canonical edge fixture');
    const row = structuredClone(doc.records[0]);
    row.heroId = candidate.heroId;
    row.soldierId = candidate.soldierId;
    row.evidencePoolLocator = `${directManifestPath}#heroId=${candidate.heroId}&soldierId=${candidate.soldierId}`;
    doc.records.push(row);
    doc.records.sort((a, b) => a.heroId - b.heroId || a.soldierId - b.soldierId);
  });
  restores.push(restore); expectFailure(primaryValidator, 'extra canonical edge', /missing canonical-supported edges: 1:121/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => {
    doc.records[0].heroId = 999999;
    doc.records[0].evidencePoolLocator = `${directManifestPath}#heroId=999999&soldierId=${doc.records[0].soldierId}`;
  });
  restores.push(restore); expectFailure(primaryValidator, 'invalid Hero endpoint', /canonical pair 999999:\d+ references missing Hero endpoint/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => {
    doc.records[0].soldierId = 999999;
    doc.records[0].evidencePoolLocator = `${directManifestPath}#heroId=${doc.records[0].heroId}&soldierId=999999`;
  });
  restores.push(restore); expectFailure(primaryValidator, 'invalid Soldier endpoint', /canonical pair \d+:999999 references missing Soldier endpoint/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => { doc.records[0].provenance[0].origin.recordId += 1; });
  restores.push(restore); expectFailure(primaryValidator, 'canonical provenance mismatch', /provenance mismatches:/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => { doc.records[0].provenance[0].sourceKind = 'UNSUPPORTED_SOURCE_KIND'; });
  restores.push(restore); expectFailure(primaryValidator, 'unsupported source kind', /provenance mismatches:/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => { delete doc.records[0].evidenceClass; });
  restores.push(restore); expectFailure(primaryValidator, 'malformed canonical record', /canonical Hero-Soldier 1:210 has unexpected or missing fields/); await restore(); restores.pop();

  restore = await editJson(canonicalPath, (doc) => { doc.records[0].evidencePoolLocator = `${directManifestPath}#heroId=999&soldierId=999`; });
  restores.push(restore); expectFailure(primaryValidator, 'direct-source locator mismatch', /direct-source evidence locator drift/); await restore(); restores.pop();

  restore = await editJson(directManifestPath, (manifest) => { manifest.sources.BASE_SOLDIER_HERO.artifactGitBlobSha1 = '0000000000000000000000000000000000000000'; });
  restores.push(restore); expectFailure(primaryValidator, 'direct-source manifest artifact hash mismatch', /direct-source artifact\/provenance mapping drift/); await restore(); restores.pop();

  restore = await editRewardAndRefreshManifest((rows) => { rows.splice(0, 1); });
  restores.push(restore); expectFailure(sourceValidator, 'reward row missing', /preserved reward source must contain exactly five source rows/); await restore(); restores.pop();

  restore = await editRewardAndRefreshManifest((rows) => { rows[0].SecondStageRewardSoldiers[0] = 999999; });
  restores.push(restore); expectFailure(primaryValidator, 'reward Soldier ID mutation', /missing canonical-supported edges: 60:1113, 60:6113/); await restore(); restores.pop();

  restore = await editRewardAndRefreshManifest((rows) => { rows[1].ID = rows[0].ID; });
  restores.push(restore); expectFailure(sourceValidator, 'duplicate reward Hero ID', /duplicate reward source Hero ID/); await restore(); restores.pop();

  restore = await editRewardAndRefreshManifest((rows) => { rows[0].SecondStageRewardSoldiers = '1113'; });
  restores.push(restore); expectFailure(sourceValidator, 'malformed reward field', /has malformed SecondStageRewardSoldiers/); await restore(); restores.pop();

  restore = await editJson(rewardManifestPath, (manifest) => { manifest.selection.selectedIds[0] = 999999; });
  restores.push(restore); expectFailure(sourceValidator, 'manifest selected-ID mismatch', /selected source IDs mismatch/); await restore(); restores.pop();

  restore = await editJson(rewardManifestPath, (manifest) => { manifest.source.gitBlobSha1 = '0000000000000000000000000000000000000000'; });
  restores.push(restore); expectFailure(sourceValidator, 'pinned source hash mismatch', /pinned source Git blob mismatch/); await restore(); restores.pop();

  const canonical = JSON.parse(await readFile(full(canonicalPath), 'utf8'));
  const baseEdge = canonical.records.find((row) => row.provenance.some((p) => p.sourceKind === 'BASE_SOLDIER_HERO'));
  restore = await editJson(soldierPath, (doc) => {
    const row = doc.records.find((item) => item.ID === baseEdge.soldierId);
    row.GetSoldierHeros_ID = row.GetSoldierHeros_ID.filter((heroId) => heroId !== baseEdge.heroId);
  });
  restores.push(restore); expectFailure(primaryValidator, 'BASE relation source mutation', /preserved SoldierInfo artifact bytes drift/); await restore(); restores.pop();

  const expandEdge = canonical.records.find((row) => row.provenance.some((p) => p.sourceKind === 'SP_SOLDIER_EXPAND'));
  restore = await editJson(spSoldierPath, (doc) => {
    const row = doc.records.find((item) => item.ID === expandEdge.soldierId);
    row.SecondStageExpandHeroList = row.SecondStageExpandHeroList.filter((heroId) => heroId !== expandEdge.heroId);
  });
  restores.push(restore); expectFailure(primaryValidator, 'SP expand source mutation', /preserved SPSoldierInfo artifact bytes drift/); await restore(); restores.pop();

  const inheritEdge = canonical.records.find((row) => row.provenance.some((p) => p.sourceKind === 'SP_SOLDIER_INHERIT'));
  const inheritProvenance = inheritEdge.provenance.find((p) => p.sourceKind === 'SP_SOLDIER_INHERIT');
  restore = await editJson(spSoldierPath, (doc) => {
    const row = doc.records.find((item) => item.ID === inheritEdge.soldierId);
    row.NormalSoliderId = inheritProvenance.supportRelation.normalSoldierId + 999999;
  });
  restores.push(restore); expectFailure(primaryValidator, 'NormalSoliderId support mutation', /preserved SPSoldierInfo artifact bytes drift/); await restore(); restores.pop();

  restore = await editJson(semanticsPath, (semantics) => {
    semantics.edgeSourceKinds.SP_SOLDIER_INHERIT.allowedParentKinds = ['BASE_SOLDIER_HERO'];
  });
  restores.push(restore); expectFailure(primaryValidator, 'source-semantics inheritance eligibility mutation', /SP inheritance\/support semantics drift/); await restore(); restores.pop();

  const pilotProof = await readDocument(rank3DirectPilotPath);
  const pilotKeys = new Set(pilotProof.records.map(({claim}) => claim.heroId + ':' + claim.soldierId));
  const pilotInput = {
    records: inputs.records.filter(row => pilotKeys.has(row.heroId + ':' + row.soldierId)),
    evidence: pilotProof,
    heroIds: new Set(inputs.heroes.map(row => row.heroId)),
    variants: new Map(inputs.identities.map(row => [row.id,row.variant])),
    names: inputs.names,
    publicIds: new Set((await readDocument('docs/decisions/hero-index-publication.v1.json')).approvedScope.detailHeroIds),
  };
  const verifyPilot = p => validateRank3DirectPilot(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyPilot(pilotInput).length, 62);
  for (const [mutate, diagnostic] of [
    [p => p.evidence.records.pop(), /Rank3 pilot claim population/],
    [p => p.records.pop(), /Rank3 pilot canonical population/],
    [p => p.records[1] = structuredClone(p.records[0]), /Rank3 pilot canonical pair\/provenance 17:610/],
    [p => p.evidence.records[0].rawFields.Rank = 2, /Rank3 pilot original Rank\/element 17:203/],
    [p => p.evidence.records[0].rawFields.ID = 610, /Rank3 pilot original Rank\/element 17:203/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID[10] = 21, /Rank3 pilot original Rank\/element 17:203/],
    [p => p.evidence.records[0].claim.fieldLocator = '/28/GetSoldierHeros_ID/3', /Rank3 pilot physical locator 17:203/],
    [p => p.evidence.records[0].recordLocator = '/130', /Rank3 pilot physical locator 17:203/],
    [p => p.variants.set(203, 'SP'), /Rank3 pilot identity 17:203/],
    [p => p.heroIds.delete(17), /Rank3 pilot identity 17:203/],
    [p => p.publicIds.add(17), /Rank3 pilot public Hero 17/],
    [p => p.names = p.names.filter(r => r.soldierId !== 203), /Rank3 pilot localization 17:203/],
    [p => p.records[0].provenance[0].sourceClass = 'INHERITED', /Rank3 pilot canonical pair\/provenance 17:203/],
  ]) {
    const fixture = structuredClone(pilotInput);
    mutate(fixture);
    assert.throws(() => verifyPilot(fixture), diagnostic);
  }
  let pilotRestore = await editJson(rank3DirectPilotPath, doc => { doc.records.pop(); });
  restores.push(pilotRestore);
  expectFailure(primaryValidator, 'Rank3 pilot evidence byte drift', /Rank3 pilot evidence SHA-256 mismatch/);
  const earlierRestore = await editJson(canonicalPath, doc => { delete doc.records[0].evidenceClass; });
  restores.push(earlierRestore);
  expectFailure(primaryValidator, 'prior canonical guard before damaged pilot evidence', /canonical Hero-Soldier 1:210 has unexpected or missing fields/);
  await earlierRestore(); restores.pop();
  await pilotRestore(); restores.pop();

  const first65Proof = await readDocument(rank3DirectFirst65Path);
  const first65Keys = new Set(first65Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const first65Input = { ...pilotInput, evidence: first65Proof,
    records: inputs.records.filter(row => first65Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifyFirst65 = p => validateRank3DirectFirst65(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyFirst65(first65Input).length, 652);
  for (const [fixture, diagnostic] of [
    [p => p.records.pop(), /Rank3 first65 canonical population/],
    [p => p.records[1] = p.records[0], /Rank3 first65 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 2, /Rank3 first65 original Rank/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank3 first65 physical locator/],
    [p => p.publicIds.add(22), /Rank3 first65 public Hero 22/],
  ]) {
    const changed = structuredClone(first65Input);
    fixture(changed);
    assert.throws(() => verifyFirst65(changed), diagnostic);
  }
  const restoreNewProof = await editJson(rank3DirectFirst65Path, doc => { doc.records.pop(); });
  restores.push(restoreNewProof);
  expectFailure(primaryValidator, 'first65 proof byte drift', /Rank3 first65 evidence SHA-256 mismatch/);
  const restoreEarlierProof = await editJson(rank3DirectPilotPath, doc => { doc.records.pop(); });
  restores.push(restoreEarlierProof);
  expectFailure(primaryValidator, 'earlier Rank3 proof checked before damaged first65 proof', /Rank3 pilot evidence SHA-256 mismatch/);
  await restoreEarlierProof(); restores.pop();
  await restoreNewProof(); restores.pop();

  const second65Proof = await readDocument(rank3DirectSecond65Path);
  const second65Keys = new Set(second65Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const second65Input = { ...pilotInput, evidence: second65Proof,
    records: inputs.records.filter(row => second65Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifySecond65 = p => validateRank3DirectSecond65(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifySecond65(second65Input).length, 702);
  for (const [fixture, diagnostic] of [
    [p => p.records.pop(), /Rank3 second65 canonical population/],
    [p => p.records[1] = p.records[0], /Rank3 second65 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 2, /Rank3 second65 original Rank/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank3 second65 physical locator/],
    [p => p.publicIds.add(108), /Rank3 second65 public Hero 108/],
  ]) {
    const changed = structuredClone(second65Input);
    fixture(changed);
    assert.throws(() => verifySecond65(changed), diagnostic);
  }
  const restoreSecond65Proof = await editJson(rank3DirectSecond65Path, doc => { doc.records.pop(); });
  restores.push(restoreSecond65Proof);
  expectFailure(primaryValidator, 'second65 proof byte drift', /Rank3 second65 evidence SHA-256 mismatch/);
  const restoreEarlierProof2 = await editJson(rank3DirectFirst65Path, doc => { doc.records.pop(); });
  restores.push(restoreEarlierProof2);
  expectFailure(primaryValidator, 'first65 proof checked before damaged second65 proof', /Rank3 first65 evidence SHA-256 mismatch/);
  await restoreEarlierProof2(); restores.pop();
  await restoreSecond65Proof(); restores.pop();

  const third65Proof = await readDocument(rank3DirectThird65Path);
  const third65Keys = new Set(third65Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const third65Input = { ...pilotInput, evidence: third65Proof,
    records: inputs.records.filter(row => third65Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifyThird65 = p => validateRank3DirectThird65(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyThird65(third65Input).length, 666);
  for (const [fixture, diagnostic] of [
    [p => p.records.pop(), /Rank3 third65 canonical population/],
    [p => p.records[1] = p.records[0], /Rank3 third65 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 2, /Rank3 third65 original Rank/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank3 third65 physical locator/],
    [p => p.publicIds.add(99187), /Rank3 third65 public Hero 99187/],
  ]) {
    const changed = structuredClone(third65Input);
    fixture(changed);
    assert.throws(() => verifyThird65(changed), diagnostic);
  }
  const restoreThird65Proof = await editJson(rank3DirectThird65Path, doc => { doc.records.pop(); });
  restores.push(restoreThird65Proof);
  expectFailure(primaryValidator, 'third65 proof byte drift', /Rank3 third65 evidence SHA-256 mismatch/);
  const restoreEarlierProof3 = await editJson(rank3DirectSecond65Path, doc => { doc.records.pop(); });
  restores.push(restoreEarlierProof3);
  expectFailure(primaryValidator, 'second65 proof checked before damaged third65 proof', /Rank3 second65 evidence SHA-256 mismatch/);
  await restoreEarlierProof3(); restores.pop();
  await restoreThird65Proof(); restores.pop();

  const last36Proof = await readDocument(rank3DirectLast36Path);
  const last36Keys = new Set(last36Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const last36Input = { ...pilotInput, evidence: last36Proof,
    records: inputs.records.filter(row => last36Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifyLast36 = p => validateRank3DirectLast36(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyLast36(last36Input).length, 304);
  for (const [fixture, diagnostic] of [
    [p => p.records.pop(), /Rank3 last36 canonical population/],
    [p => p.records[1] = p.records[0], /Rank3 last36 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 2, /Rank3 last36 original Rank/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank3 last36 physical locator/],
    [p => p.publicIds.add(99252), /Rank3 last36 public Hero 99252/],
  ]) {
    const changed = structuredClone(last36Input);
    fixture(changed);
    assert.throws(() => verifyLast36(changed), diagnostic);
  }
  const restoreLast36Proof = await editJson(rank3DirectLast36Path, doc => { doc.records.pop(); });
  restores.push(restoreLast36Proof);
  expectFailure(primaryValidator, 'last36 proof byte drift', /Rank3 last36 evidence SHA-256 mismatch/);
  const restoreEarlierProof4 = await editJson(rank3DirectThird65Path, doc => { doc.records.pop(); });
  restores.push(restoreEarlierProof4);
  expectFailure(primaryValidator, 'third65 proof checked before damaged last36 proof', /Rank3 third65 evidence SHA-256 mismatch/);
  await restoreEarlierProof4(); restores.pop();
  await restoreLast36Proof(); restores.pop();

  const rank1PilotProof = await readDocument(rank1DirectPilot5Path);
  const rank1PilotKeys = new Set(rank1PilotProof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const rank1PilotInput = { ...pilotInput, evidence: rank1PilotProof,
    records: inputs.records.filter(row => rank1PilotKeys.has(row.heroId + ':' + row.soldierId)) };
  const verifyRank1Pilot5 = p => validateRank1DirectPilot5(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyRank1Pilot5(rank1PilotInput).length, 5);
  for (const [fixture, diagnostic] of [
    [p => p.records.pop(), /Rank1 pilot5 canonical population/],
    [p => p.records[1] = p.records[0], /Rank1 pilot5 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 3, /Rank1 pilot5 original Rank/],
    [p => p.evidence.records[0].rawFields.ID = 616, /Rank1 pilot5 original Rank\/element 17:617/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank1 pilot5 physical locator/],
    [p => p.evidence.records[0].recordLocator = '/132', /Rank1 pilot5 physical locator 17:617/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID[3] = 18, /Rank1 pilot5 original Rank\/element 17:617/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID.push(17), /Rank1 pilot5 original Rank\/element 17:617/],
    [p => p.heroIds.delete(17), /Rank1 pilot5 identity 17:617/],
    [p => p.variants.set(617, 'SP'), /Rank1 pilot5 identity 17:617/],
    [p => p.publicIds.add(17), /Rank1 pilot5 public Hero 17/],
  ]) {
    const changed = structuredClone(rank1PilotInput);
    fixture(changed);
    assert.throws(() => verifyRank1Pilot5(changed), diagnostic);
  }
  const restoreRank1PilotProof = await editJson(rank1DirectPilot5Path, doc => { doc.records.pop(); });
  restores.push(restoreRank1PilotProof);
  expectFailure(primaryValidator, 'Rank1 pilot proof byte drift', /Rank1 pilot5 evidence SHA-256 mismatch/);
  const restorePriorRank3ForRank1 = await editJson(rank3DirectLast36Path, doc => { doc.records.pop(); });
  restores.push(restorePriorRank3ForRank1);
  expectFailure(primaryValidator, 'last36 Rank3 proof checked before damaged Rank1 pilot proof', /Rank3 last36 evidence SHA-256 mismatch/);
  await restorePriorRank3ForRank1(); restores.pop();
  await restoreRank1PilotProof(); restores.pop();

  const rank1First65Proof = await readDocument(rank1DirectFirst65Path);
  const rank1First65Keys = new Set(rank1First65Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const rank1First65Input = { ...pilotInput, evidence: rank1First65Proof,
    records: inputs.records.filter(row => rank1First65Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifyRank1First65 = p => validateRank1DirectFirst65(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyRank1First65(rank1First65Input).length, 65);
  for (const [fixture, diagnostic] of [
    [p => p.records.pop(), /Rank1 first65 canonical population/],
    [p => p.records[1] = p.records[0], /Rank1 first65 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 3, /Rank1 first65 original Rank/],
    [p => p.evidence.records[0].rawFields.ID = 616, /Rank1 first65 original Rank\/element 22:600/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank1 first65 physical locator/],
    [p => p.evidence.records[0].recordLocator = '/122', /Rank1 first65 physical locator 22:600/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID[1] = 23, /Rank1 first65 original Rank\/element 22:600/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID.push(22), /Rank1 first65 original Rank\/element 22:600/],
    [p => p.heroIds.delete(22), /Rank1 first65 identity 22:600/],
    [p => p.variants.set(600, 'SP'), /Rank1 first65 identity 22:600/],
    [p => p.publicIds.add(22), /Rank1 first65 public Hero 22/],
  ]) {
    const changed = structuredClone(rank1First65Input);
    fixture(changed);
    assert.throws(() => verifyRank1First65(changed), diagnostic);
  }
  const restoreRank1First65Proof = await editJson(rank1DirectFirst65Path, doc => { doc.records.pop(); });
  restores.push(restoreRank1First65Proof);
  expectFailure(primaryValidator, 'Rank1 first65 proof byte drift', /Rank1 first65 evidence SHA-256 mismatch/);
  const restorePriorRank1Pilot = await editJson(rank1DirectPilot5Path, doc => { doc.records.pop(); });
  restores.push(restorePriorRank1Pilot);
  expectFailure(primaryValidator, 'Rank1 pilot proof checked before damaged first65 proof', /Rank1 pilot5 evidence SHA-256 mismatch/);
  await restorePriorRank1Pilot(); restores.pop();
  await restoreRank1First65Proof(); restores.pop();

  const rank1Second65Proof = await readDocument(rank1DirectSecond65Path);
  const rank1Second65Keys = new Set(rank1Second65Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const rank1Second65Input = { ...pilotInput, evidence: rank1Second65Proof,
    records: inputs.records.filter(row => rank1Second65Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifyRank1Second65 = p => validateRank1DirectSecond65(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyRank1Second65(rank1Second65Input).length, 65);
  for (const [fixture, diagnostic] of [
    [p => p.records.pop(), /Rank1 second65 canonical population/],
    [p => p.records[1] = p.records[0], /Rank1 second65 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 3, /Rank1 second65 original Rank/],
    [p => p.evidence.records[0].rawFields.ID = 616, /Rank1 second65 original Rank\/element 109:800/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank1 second65 physical locator/],
    [p => p.evidence.records[0].recordLocator = '/155', /Rank1 second65 physical locator 109:800/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID[11] = 111, /Rank1 second65 original Rank\/element 109:800/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID.push(109), /Rank1 second65 original Rank\/element 109:800/],
    [p => p.heroIds.delete(109), /Rank1 second65 identity 109:800/],
    [p => p.variants.set(800, 'SP'), /Rank1 second65 identity 109:800/],
    [p => p.publicIds.add(109), /Rank1 second65 public Hero 109/],
  ]) {
    const changed = structuredClone(rank1Second65Input);
    fixture(changed);
    assert.throws(() => verifyRank1Second65(changed), diagnostic);
  }
  const restoreRank1Second65Proof = await editJson(rank1DirectSecond65Path, doc => { doc.records.pop(); });
  restores.push(restoreRank1Second65Proof);
  expectFailure(primaryValidator, 'Rank1 second65 proof byte drift', /Rank1 second65 evidence SHA-256 mismatch/);
  const restorePriorRank1First65 = await editJson(rank1DirectFirst65Path, doc => { doc.records.pop(); });
  restores.push(restorePriorRank1First65);
  expectFailure(primaryValidator, 'Rank1 first65 proof checked before damaged second65 proof', /Rank1 first65 evidence SHA-256 mismatch/);
  await restorePriorRank1First65(); restores.pop();
  await restoreRank1Second65Proof(); restores.pop();

  const rank1Third65Proof = await readDocument(rank1DirectThird65Path);
  const rank1Third65Keys = new Set(rank1Third65Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const rank1Third65Input = { ...pilotInput, evidence: rank1Third65Proof,
    records: inputs.records.filter(row => rank1Third65Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifyRank1Third65 = p => validateRank1DirectThird65(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyRank1Third65(rank1Third65Input).length, 65);
  for (const [fixture, diagnostic] of [
    [p => p.records.pop(), /Rank1 third65 canonical population/],
    [p => p.records[1] = p.records[0], /Rank1 third65 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 3, /Rank1 third65 original Rank/],
    [p => p.evidence.records[0].rawFields.ID = 616, /Rank1 third65 original Rank\/element 99194:200/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank1 third65 physical locator/],
    [p => p.evidence.records[0].recordLocator = '/24', /Rank1 third65 physical locator 99194:200/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID[33] = 99195, /Rank1 third65 original Rank\/element 99194:200/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID.push(99194), /Rank1 third65 original Rank\/element 99194:200/],
    [p => p.heroIds.delete(99194), /Rank1 third65 identity 99194:200/],
    [p => p.variants.set(200, 'SP'), /Rank1 third65 identity 99194:200/],
    [p => p.publicIds.add(99194), /Rank1 third65 public Hero 99194/],
  ]) {
    const changed = structuredClone(rank1Third65Input);
    fixture(changed);
    assert.throws(() => verifyRank1Third65(changed), diagnostic);
  }
  const restoreRank1Third65Proof = await editJson(rank1DirectThird65Path, doc => { doc.records.pop(); });
  restores.push(restoreRank1Third65Proof);
  expectFailure(primaryValidator, 'Rank1 third65 proof byte drift', /Rank1 third65 evidence SHA-256 mismatch/);
  const restorePriorRank1Second65 = await editJson(rank1DirectSecond65Path, doc => { doc.records.pop(); });
  restores.push(restorePriorRank1Second65);
  expectFailure(primaryValidator, 'Rank1 second65 proof checked before damaged third65 proof', /Rank1 second65 evidence SHA-256 mismatch/);
  await restorePriorRank1Second65(); restores.pop();
  await restoreRank1Third65Proof(); restores.pop();

  const rank1Last28Proof = await readDocument(rank1DirectLast28Path);
  const rank1Last28Keys = new Set(rank1Last28Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const rank1Last28Input = { ...pilotInput, evidence: rank1Last28Proof,
    records: inputs.records.filter(row => rank1Last28Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifyRank1Last28 = p => validateRank1DirectLast28(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyRank1Last28(rank1Last28Input).length, 28);
  for (const [fixture, diagnostic] of [
    [p => p.records.pop(), /Rank1 last28 canonical population/],
    [p => p.records[1] = p.records[0], /Rank1 last28 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 3, /Rank1 last28 original Rank/],
    [p => p.evidence.records[0].rawFields.ID = 616, /Rank1 last28 original Rank\/element 99260:600/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank1 last28 physical locator/],
    [p => p.evidence.records[0].recordLocator = '/122', /Rank1 last28 physical locator 99260:600/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID[16] = 99261, /Rank1 last28 original Rank\/element 99260:600/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID.push(99260), /Rank1 last28 original Rank\/element 99260:600/],
    [p => p.heroIds.delete(99260), /Rank1 last28 identity 99260:600/],
    [p => p.variants.set(600, 'SP'), /Rank1 last28 identity 99260:600/],
    [p => p.publicIds.add(99260), /Rank1 last28 public Hero 99260/],
  ]) {
    const changed = structuredClone(rank1Last28Input);
    fixture(changed);
    assert.throws(() => verifyRank1Last28(changed), diagnostic);
  }
  const restoreRank1Last28Proof = await editJson(rank1DirectLast28Path, doc => { doc.records.pop(); });
  restores.push(restoreRank1Last28Proof);
  expectFailure(primaryValidator, 'Rank1 last28 proof byte drift', /Rank1 last28 evidence SHA-256 mismatch/);
  const restorePriorRank1Third65 = await editJson(rank1DirectThird65Path, doc => { doc.records.pop(); });
  restores.push(restorePriorRank1Third65);
  expectFailure(primaryValidator, 'Rank1 third65 proof checked before damaged last28 proof', /Rank1 third65 evidence SHA-256 mismatch/);
  await restorePriorRank1Third65(); restores.pop();
  await restoreRank1Last28Proof(); restores.pop();

  const rank2PilotProof = await readDocument(rank2DirectPilot5Path);
  const rank2PilotKeys = new Set(rank2PilotProof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const rank2PilotInput = { ...pilotInput, evidence: rank2PilotProof,
    records: inputs.records.filter(row => rank2PilotKeys.has(row.heroId + ':' + row.soldierId)) };
  const verifyRank2Pilot5 = p => validateRank2DirectPilot5(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyRank2Pilot5(rank2PilotInput).length, 29);
  for (const [fixture, diagnostic] of [
    [p => p.records[0].heroId = 18, /Rank2 pilot5 canonical pair/],
    [p => p.records[0].provenance[0].origin.recordId = 213, /Rank2 pilot5 canonical pair/],
    [p => p.records.pop(), /Rank2 pilot5 canonical population/],
    [p => p.records[1] = p.records[0], /Rank2 pilot5 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 3, /Rank2 pilot5 original Rank/],
    [p => p.evidence.records[0].rawFields.ID = 616, /Rank2 pilot5 original Rank\/element 17:104/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank2 pilot5 physical locator/],
    [p => p.evidence.records[0].recordLocator = '/5', /Rank2 pilot5 physical locator 17:104/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID[4] = 18, /Rank2 pilot5 original Rank\/element 17:104/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID.push(17), /Rank2 pilot5 original Rank\/element 17:104/],
    [p => p.heroIds.delete(17), /Rank2 pilot5 identity 17:104/],
    [p => p.variants.set(104, 'SP'), /Rank2 pilot5 identity 17:104/],
    [p => p.publicIds.add(17), /Rank2 pilot5 public Hero 17/],
  ]) {
    const changed = structuredClone(rank2PilotInput);
    fixture(changed);
    assert.throws(() => verifyRank2Pilot5(changed), diagnostic);
  }
  const restoreRank2PilotProof = await editJson(rank2DirectPilot5Path, doc => { doc.records.pop(); });
  restores.push(restoreRank2PilotProof);
  expectFailure(primaryValidator, 'Rank2 pilot5 proof byte drift', /Rank2 pilot5 evidence SHA-256 mismatch/);
  const restorePriorRank1Last28 = await editJson(rank1DirectLast28Path, doc => { doc.records.pop(); });
  restores.push(restorePriorRank1Last28);
  expectFailure(primaryValidator, 'Rank1 last28 proof checked before damaged Rank2 proof', /Rank1 last28 evidence SHA-256 mismatch/);
  await restorePriorRank1Last28(); restores.pop();
  await restoreRank2PilotProof(); restores.pop();

  const rank2First65Proof = await readDocument(rank2DirectFirst65Path);
  const rank2First65Keys = new Set(rank2First65Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const rank2First65Input = { ...pilotInput, evidence: rank2First65Proof,
    records: inputs.records.filter(row => rank2First65Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifyRank2First65 = p => validateRank2DirectFirst65(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyRank2First65(rank2First65Input).length, 321);
  for (const [fixture, diagnostic] of [
    [p => p.records[0].heroId = 18, /Rank2 first65 canonical pair/],
    [p => p.records[0].provenance[0].origin.recordId = 213, /Rank2 first65 canonical pair/],
    [p => p.records.pop(), /Rank2 first65 canonical population/],
    [p => p.records[1] = p.records[0], /Rank2 first65 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 3, /Rank2 first65 original Rank/],
    [p => p.evidence.records[0].rawFields.ID = 616, /Rank2 first65 original Rank\/element 22:601/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank2 first65 physical locator/],
    [p => p.evidence.records[0].recordLocator = '/125', /Rank2 first65 physical locator 22:601/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID[4] = 23, /Rank2 first65 original Rank\/element 22:601/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID.push(22), /Rank2 first65 original Rank\/element 22:601/],
    [p => p.heroIds.delete(22), /Rank2 first65 identity 22:601/],
    [p => p.variants.set(601, 'SP'), /Rank2 first65 identity 22:601/],
    [p => p.publicIds.add(22), /Rank2 first65 public Hero 22/],
  ]) {
    const changed = structuredClone(rank2First65Input);
    fixture(changed);
    assert.throws(() => verifyRank2First65(changed), diagnostic);
  }
  const restoreRank2First65Proof = await editJson(rank2DirectFirst65Path, doc => { doc.records.pop(); });
  restores.push(restoreRank2First65Proof);
  expectFailure(primaryValidator, 'Rank2 first65 proof byte drift', /Rank2 first65 evidence SHA-256 mismatch/);
  const restorePriorRank2Pilot = await editJson(rank2DirectPilot5Path, doc => { doc.records.pop(); });
  restores.push(restorePriorRank2Pilot);
  expectFailure(primaryValidator, 'Rank2 pilot proof checked before damaged first65 proof', /Rank2 pilot5 evidence SHA-256 mismatch/);
  await restorePriorRank2Pilot(); restores.pop();
  await restoreRank2First65Proof(); restores.pop();

  const rank2Second65Proof = await readDocument(rank2DirectSecond65Path);
  const rank2Second65Keys = new Set(rank2Second65Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const rank2Second65Input = { ...pilotInput, evidence: rank2Second65Proof,
    records: inputs.records.filter(row => rank2Second65Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifyRank2Second65 = p => validateRank2DirectSecond65(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyRank2Second65(rank2Second65Input).length, 308);
  for (const [fixture, diagnostic] of [
    [p => p.records[0].heroId = 18, /Rank2 second65 canonical pair/],
    [p => p.records[0].provenance[0].origin.recordId = 213, /Rank2 second65 canonical pair/],
    [p => p.records.pop(), /Rank2 second65 canonical population/],
    [p => p.records[1] = p.records[0], /Rank2 second65 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 3, /Rank2 second65 original Rank/],
    [p => p.evidence.records[0].rawFields.ID = 616, /Rank2 second65 original Rank\/element 108:104/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank2 second65 physical locator/],
    [p => p.evidence.records[0].recordLocator = '/5', /Rank2 second65 physical locator 108:104/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID[21] = 109, /Rank2 second65 original Rank\/element 108:104/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID.push(108), /Rank2 second65 original Rank\/element 108:104/],
    [p => p.heroIds.delete(108), /Rank2 second65 identity 108:104/],
    [p => p.variants.set(104, 'SP'), /Rank2 second65 identity 108:104/],
    [p => p.publicIds.add(108), /Rank2 second65 public Hero 108/],
  ]) {
    const changed = structuredClone(rank2Second65Input);
    fixture(changed);
    assert.throws(() => verifyRank2Second65(changed), diagnostic);
  }
  const restoreRank2Second65Proof = await editJson(rank2DirectSecond65Path, doc => { doc.records.pop(); });
  restores.push(restoreRank2Second65Proof);
  expectFailure(primaryValidator, 'Rank2 second65 proof byte drift', /Rank2 second65 evidence SHA-256 mismatch/);
  const restorePriorRank2First65 = await editJson(rank2DirectFirst65Path, doc => { doc.records.pop(); });
  restores.push(restorePriorRank2First65);
  expectFailure(primaryValidator, 'Rank2 first65 proof checked before damaged second65 proof', /Rank2 first65 evidence SHA-256 mismatch/);
  await restorePriorRank2First65(); restores.pop();
  await restoreRank2Second65Proof(); restores.pop();

  const rank2Third65Proof = await readDocument(rank2DirectThird65Path);
  const rank2Third65Keys = new Set(rank2Third65Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const rank2Third65Input = { ...pilotInput, evidence: rank2Third65Proof,
    records: inputs.records.filter(row => rank2Third65Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifyRank2Third65 = p => validateRank2DirectThird65(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyRank2Third65(rank2Third65Input).length, 254);
  for (const [fixture, diagnostic] of [
    [p => p.records[0].heroId = 18, /Rank2 third65 canonical pair/],
    [p => p.records[0].provenance[0].origin.recordId = 213, /Rank2 third65 canonical pair/],
    [p => p.records.pop(), /Rank2 third65 canonical population/],
    [p => p.records[1] = p.records[0], /Rank2 third65 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 3, /Rank2 third65 original Rank/],
    [p => p.evidence.records[0].rawFields.ID = 616, /Rank2 third65 original Rank\/element 99187:503/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank2 third65 physical locator/],
    [p => p.evidence.records[0].recordLocator = '/108', /Rank2 third65 physical locator 99187:503/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID[10] = 99252, /Rank2 third65 original Rank\/element 99187:503/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID.push(99187), /Rank2 third65 original Rank\/element 99187:503/],
    [p => p.heroIds.delete(99187), /Rank2 third65 identity 99187:503/],
    [p => p.variants.set(503, 'SP'), /Rank2 third65 identity 99187:503/],
    [p => p.publicIds.add(99187), /Rank2 third65 public Hero 99187/],
  ]) {
    const changed = structuredClone(rank2Third65Input);
    fixture(changed);
    assert.throws(() => verifyRank2Third65(changed), diagnostic);
  }
  const restoreRank2Third65Proof = await editJson(rank2DirectThird65Path, doc => { doc.records.pop(); });
  restores.push(restoreRank2Third65Proof);
  expectFailure(primaryValidator, 'Rank2 third65 proof byte drift', /Rank2 third65 evidence SHA-256 mismatch/);
  const restorePriorRank2Second65 = await editJson(rank2DirectSecond65Path, doc => { doc.records.pop(); });
  restores.push(restorePriorRank2Second65);
  expectFailure(primaryValidator, 'Rank2 second65 proof checked before damaged third65 proof', /Rank2 second65 evidence SHA-256 mismatch/);
  await restorePriorRank2Second65(); restores.pop();
  await restoreRank2Third65Proof(); restores.pop();

  const rank2Last36Proof = await readDocument(rank2DirectLast36Path);
  const rank2Last36Keys = new Set(rank2Last36Proof.records.map(({ claim }) => claim.heroId + ':' + claim.soldierId));
  const rank2Last36Input = { ...pilotInput, evidence: rank2Last36Proof,
    records: inputs.records.filter(row => rank2Last36Keys.has(row.heroId + ':' + row.soldierId)) };
  const verifyRank2Last36 = p => validateRank2DirectLast36(p.records, p.evidence, p.heroIds, p.variants, p.names, p.publicIds);
  assert.equal(verifyRank2Last36(rank2Last36Input).length, 120);
  for (const [fixture, diagnostic] of [
    [p => p.records[0].heroId = 18, /Rank2 last36 canonical pair/],
    [p => p.records[0].provenance[0].origin.recordId = 213, /Rank2 last36 canonical pair/],
    [p => p.records.pop(), /Rank2 last36 canonical population/],
    [p => p.records[1] = p.records[0], /Rank2 last36 canonical pair/],
    [p => p.evidence.records[0].rawFields.Rank = 3, /Rank2 last36 original Rank/],
    [p => p.evidence.records[0].rawFields.ID = 616, /Rank2 last36 original Rank\/element 99252:101/],
    [p => p.evidence.records[0].claim.fieldLocator = '/0/GetSoldierHeros_ID/0', /Rank2 last36 physical locator/],
    [p => p.evidence.records[0].recordLocator = '/108', /Rank2 last36 physical locator 99252:101/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID[68] = 99187, /Rank2 last36 original Rank\/element 99252:101/],
    [p => p.evidence.records[0].rawFields.GetSoldierHeros_ID.push(99252), /Rank2 last36 original Rank\/element 99252:101/],
    [p => p.heroIds.delete(99252), /Rank2 last36 identity 99252:101/],
    [p => p.variants.set(101, 'SP'), /Rank2 last36 identity 99252:101/],
    [p => p.publicIds.add(99252), /Rank2 last36 public Hero 99252/],
  ]) {
    const changed = structuredClone(rank2Last36Input);
    fixture(changed);
    assert.throws(() => verifyRank2Last36(changed), diagnostic);
  }
  const restoreRank2Last36Proof = await editJson(rank2DirectLast36Path, doc => { doc.records.pop(); });
  restores.push(restoreRank2Last36Proof);
  expectFailure(primaryValidator, 'Rank2 last36 proof byte drift', /Rank2 last36 evidence SHA-256 mismatch/);
  const restorePriorRank2Third65 = await editJson(rank2DirectThird65Path, doc => { doc.records.pop(); });
  restores.push(restorePriorRank2Third65);
  expectFailure(primaryValidator, 'Rank2 third65 proof checked before damaged last36 proof', /Rank2 third65 evidence SHA-256 mismatch/);
  await restorePriorRank2Third65(); restores.pop();
  await restoreRank2Last36Proof(); restores.pop();

  expectFailure(primaryValidator, 'validator argument misuse', /Usage: node tools\/validate-hero-soldier-relations\.mjs/, 'sync', '--apply');

  process.stdout.write('Hero-Soldier direct-source primary cases: PASS (canonical/source/provenance/locator negatives; argument rejection; read-only snapshot)\n');
} finally {
  for (const restore of restores.reverse()) await restore().catch(() => {});
  await rm(temp, { recursive: true, force: true });
}
