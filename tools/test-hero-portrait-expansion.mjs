import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const source = process.cwd();
const temp = await mkdtemp(join(tmpdir(), 'hero-portrait-expansion-'));
const repo = join(temp, 'repo');
await cp(source, repo, { recursive: true, filter: (path) => !path.split('/').includes('.git') });
const run = () => spawnSync(process.execPath, ['tools/validate-hero-portrait-expansion.mjs'], { cwd: repo, encoding: 'utf8' });
const runSelection = () => spawnSync(process.execPath, ['tools/validate-hero-portrait-selection.mjs'], { cwd: repo, encoding: 'utf8' });
function success(r) { assert.equal(r.error, undefined); assert.equal(r.signal, null); assert.equal(r.status, 0, r.stderr || r.stdout); assert.match(r.stdout, /7 portrait evidence IDs; 29 approved presentation IDs/); }
function failure(r,re) { assert.equal(r.error,undefined); assert.equal(r.signal,null); assert.notEqual(r.status,0,r.stdout); assert.match(r.stderr,re); }
async function mutate(path,change,re) { const p=join(repo,path),old=await readFile(p,'utf8');try{const d=JSON.parse(old);change(d);await writeFile(p,JSON.stringify(d,null,2)+'\n');failure(run(),re)}finally{await writeFile(p,old)} }
async function mutateSelection(path,change,re) { const p=join(repo,path),old=await readFile(p,'utf8');try{const d=JSON.parse(old);change(d);await writeFile(p,JSON.stringify(d,null,2)+'\n');failure(runSelection(),re)}finally{await writeFile(p,old)} }

async function testBasicSourceAssets() {
  const decision = 'docs/decisions/hero-basic-portrait-source-asset-admission.v1.json';
  const identities = 'canonical/hero-identities.v1.json';
  const first = 'assets/portraits/hero-16.png';
  const other = await readFile(join(repo, 'assets/portraits/hero-18.png'));
  const original = await readFile(join(repo, first));
  const document = await readFile(join(repo, decision));
  const encode = (path, change) => async () => {
    const data = JSON.parse(await readFile(join(repo, path), 'utf8'));
    change(data);
    return JSON.stringify(data) + '\n';
  };
  async function reject(label, edits, reason, prefix = 'Hero portrait expansion validation failed: ') {
    const backups = new Map();
    try {
      for (const [path, edit] of Object.entries(edits)) {
        const file = join(repo, path);
        const before = await readFile(file).catch(err => {
          if (err.code !== 'ENOENT') throw err;
          return null;
        });
        backups.set(file, before);
        const after = await edit();
        if (after === null) await rm(file);
        else await writeFile(file, after);
      }
      const result = run();
      assert.ifError(result.error);
      assert.equal(result.signal, null);
      assert.equal(result.status, 1, label);
      const firstError = result.stderr.match(/^Error: (.+)$/m)?.[1];
      assert.equal(firstError, prefix + reason, result.stderr);
      assert.doesNotMatch(result.stdout, /Hero portrait expansion: PASS/);
      console.log('Basic source rejected ' + label + ' — ' + firstError);
    } finally {
      for (const [file, before] of backups) {
        if (before === null) await rm(file, { force: true });
        else await writeFile(file, before);
      }
    }
  }
  const editDecision = fn => encode(decision, fn);
  const cases = [
    ['missing ID', d => d.records.pop(), 'basic source ID order'],
    ['duplicate ID', d => { d.records[1].heroId = 16; }, 'basic source ID order'],
    ['outside ID', d => { d.records[4].heroId = 22; }, 'basic source ID order'],
    ['order', d => d.records.reverse(), 'basic source ID order'],
    ['foreign key', d => { d.records[0].charImageId = 18; }, 'basic source FK or physical index for 16'],
    ['HeroInfo index', d => { d.records[0].heroInfoIndex++; }, 'basic source FK or physical index for 16'],
    ['CharImageInfo index', d => { d.records[0].charImageInfoIndex++; }, 'basic source FK or physical index for 16'],
    ['source path', d => { d.records[0].sourcePng.path = d.records[1].sourcePng.path; }, 'basic source PNG path for 16'],
    ['target path', d => { d.records[0].targetPng = '../hero-16.png'; }, 'basic source PNG path for 16'],
    ['object ID type', d => { d.records[0].extractionSelection.spritePathId = 1; }, 'basic source selection for 16'],
    ['selection', d => { d.records[0].extractionSelection.selectionStatus = 'AMBIGUOUS'; }, 'basic source selection for 16'],
    ['launch', d => { delete d.priorPrivatePilotLaunch; }, 'basic source decision SHA-256'],
    ['raw source', d => { d.sourceExtraction.rawIdentityInputs.reverse(); }, 'basic source decision SHA-256'],
    ['shard', d => { d.records[0].extractionSelection.hA5Shard.ref = 'main'; }, 'basic source decision SHA-256'],
    ['render', d => { d.sourceExtraction.hA6Manifest.path = 'other'; }, 'basic source decision SHA-256'],
    ['limitations', d => { d.sourceExtraction.historicalLimitations = []; }, 'basic source decision SHA-256'],
    ['metadata', d => { d.records[0].sourcePng.sha256 = '0'.repeat(64); }, 'basic source decision SHA-256'],
  ];
  for (const [label, change, reason] of cases) await reject(label, { [decision]: editDecision(change) }, reason);
  for (const key of ['publicBuildEligible', 'portraitPublicationApproved', 'fullDetailPublicationApproved', 'runtimeConsumesThisDecision']) {
    await reject(key, { [decision]: editDecision(d => { d[key] = true; }) }, 'basic source publication boundary');
  }
  await reject('exact bytes', { [decision]: () => document.toString().trimEnd() }, 'basic source decision SHA-256');
  await reject('wrong owner', { [identities]: encode(identities, d => { d.records.find(r => r.heroId === 16).provenance = 'wrong'; }) }, 'basic source identity for 16');
  await reject('duplicate owner', { [identities]: encode(identities, d => d.records.push({ heroId: 16 })) }, 'basic source identity for 16');
  await reject('missing file', { [first]: () => null }, 'basic source portrait inventory');
  await reject('extra file', { 'assets/portraits/hero-999999.png': () => original }, 'basic source portrait inventory');
  await reject('replacement of prior file', { 'assets/portraits/hero-1.png': () => original }, 'prior 30 portrait assets changed');
  await reject('other valid PNG', { [first]: () => other }, 'basic PNG dimensions for 16');
  for (const [offset, reason] of [[0,'signature or IHDR'], [12,'signature or IHDR'], [19,'dimensions'], [original.length - 1,'byte identity']]) {
    const bytes = Buffer.from(original);
    bytes[offset] ^= 1;
    await reject('PNG byte ' + offset, { [first]: () => bytes }, 'basic PNG ' + reason + ' for 16');
  }
  await reject('coordinated PNG and decision', {
    [first]: () => other,
    [decision]: editDecision(d => { d.records[0].sourcePng = { ...d.records[1].sourcePng, path: d.records[0].sourcePng.path }; }),
  }, 'basic source decision SHA-256');
  const canonical = 'canonical/heroes.v1.json';
  const generated = 'generated/hero-slice.v1.json';
  const index = 'generated/hero-index.v1.json';
  const publication = 'docs/decisions/hero-index-publication.v1.json';
  await reject('Canonical addition', { [canonical]: encode(canonical, d => d.records.push({ id: 16, portrait: first })) }, 'basic source Canonical exposure for 16');
  await reject('Canonical path', { [canonical]: encode(canonical, d => { d.records[0].portrait = first; }) }, 'basic source Canonical exposure for 16');
  await reject('generated path', { [generated]: encode(generated, d => { d.heroes[0].portrait = first; }) }, 'basic source public exposure for 16');
  await reject('index path', { [index]: encode(index, d => { d.heroes.find(h => h.heroId === 16).portrait = first; }) }, 'basic source public exposure for 16');
  await reject('publication', { [publication]: encode(publication, d => d.approvedScope.detailHeroIds.push(16)) },
    'the current approved Full Detail endpoint set changed; a separate reviewed Full Detail publication scope is required', 'Full Detail public population projection: ');
  const batch = 'docs/decisions/hero-basic-portrait-source-asset-first65.v1.json';
  const next = 'assets/portraits/hero-22.png';
  const nextBytes = await readFile(join(repo, next));
  await reject('first65 wrong order', { [batch]: encode(batch, d => d.records.reverse()) }, 'basic first65 source ID order');
  await reject('first65 held ID', { [batch]: encode(batch, d => { d.records[0].heroId = 17; }) }, 'basic first65 source ID order');
  await reject('first65 publication flag', { [batch]: encode(batch, d => { d.publicBuildEligible = true; }) }, 'basic first65 source publication boundary');
  await reject('first65 altered raw row', { [batch]: encode(batch, d => { d.records[0].heroInfoIndex++; }) }, 'basic first65 source decision SHA-256');
  await reject('first65 coerced Unity ID', { [batch]: encode(batch, d => { d.records[0].extractionSelection.spritePathId = 1; }) }, 'basic first65 source decision SHA-256');
  await reject('first65 missing PNG', { [next]: () => null }, 'basic source portrait inventory');
  const changedNext = Buffer.from(nextBytes);
  changedNext[changedNext.length - 1] ^= 1;
  await reject('first65 substituted bytes', { [next]: () => changedNext }, 'basic PNG byte identity for 22');
  await reject('first65 wrong identity', { [identities]: encode(identities, d => { d.records.find(r => r.heroId === 22).provenance = 'wrong'; }) },
    'basic first65 source identity for 22');
  await reject('first65 generated reference', { [generated]: encode(generated, d => { d.heroes[0].portrait = next; }) },
    'basic first65 source public exposure for 22');
  const second = 'docs/decisions/hero-basic-portrait-source-asset-second65.v1.json';
  const secondPng = 'assets/portraits/hero-118.png';
  const secondBytes = await readFile(join(repo, secondPng));
  for (const [label, change] of [
    ['wrong order', d => d.records.reverse()],
    ['overlap with prior batch', d => { d.records[0].heroId = 22; }],
    ['held alternate', d => { d.records[0].heroId = 17; }],
  ]) {
    await reject('second65 ' + label, { [second]: encode(second, change) }, 'basic second65 source ID order');
  }
  await reject('second65 publication flag', { [second]: encode(second, d => { d.publicBuildEligible = true; }) },
    'basic second65 source publication boundary');
  await reject('second65 raw locator', { [second]: encode(second, d => { d.records[0].heroInfoIndex++; }) },
    'basic second65 source decision SHA-256');
  await reject('second65 missing PNG', { [secondPng]: () => null }, 'basic source portrait inventory');
  const corruptSecond = Buffer.from(secondBytes);
  corruptSecond[corruptSecond.length - 1] ^= 1;
  await reject('second65 substituted bytes', { [secondPng]: () => corruptSecond }, 'basic PNG byte identity for 118');
  await reject('second65 wrong identity', { [identities]: encode(identities, d => { d.records.find(r => r.heroId === 118).provenance = 'wrong'; }) },
    'basic second65 source identity for 118');
  await reject('second65 generated reference', { [generated]: encode(generated, d => { d.heroes[0].portrait = secondPng; }) },
    'basic second65 source public exposure for 118');
  const third = 'docs/decisions/hero-basic-portrait-source-asset-third65.v1.json';
  const thirdPng = 'assets/portraits/hero-99206.png';
  const thirdBytes = await readFile(join(repo, thirdPng));
  for (const [label, change] of [
    ['wrong order', d => d.records.reverse()],
    ['overlap with prior batch', d => { d.records[0].heroId = 118; }],
    ['held alternate', d => { d.records[0].heroId = 99208; }],
  ]) {
    await reject('third65 ' + label, { [third]: encode(third, change) }, 'basic third65 source ID order');
  }
  await reject('third65 publication flag', { [third]: encode(third, d => { d.publicBuildEligible = true; }) },
    'basic third65 source publication boundary');
  await reject('third65 raw locator', { [third]: encode(third, d => { d.records[0].heroInfoIndex++; }) },
    'basic third65 source decision SHA-256');
  await reject('third65 missing PNG', { [thirdPng]: () => null }, 'basic source portrait inventory');
  const corruptThird = Buffer.from(thirdBytes);
  corruptThird[corruptThird.length - 1] ^= 1;
  await reject('third65 substituted bytes', { [thirdPng]: () => corruptThird }, 'basic PNG byte identity for 99206');
  await reject('third65 wrong identity', { [identities]: encode(identities, d => { d.records.find(r => r.heroId === 99206).provenance = 'wrong'; }) },
    'basic third65 source identity for 99206');
  await reject('third65 generated reference', { [generated]: encode(generated, d => { d.heroes[0].portrait = thirdPng; }) },
    'basic third65 source public exposure for 99206');
  const finalBatch = 'docs/decisions/hero-basic-portrait-source-asset-residual7.v1.json';
  const finalPng = 'assets/portraits/hero-99279.png';
  const finalBytes = await readFile(join(repo, finalPng));
  for (const [label, change] of [
    ['wrong order', d => d.records.reverse()],
    ['overlap with prior batch', d => { d.records[0].heroId = 99206; }],
    ['held alternate', d => { d.records[0].heroId = 99208; }],
  ]) {
    await reject('residual7 ' + label, { [finalBatch]: encode(finalBatch, change) }, 'basic residual7 source ID order');
  }
  await reject('residual7 publication flag', { [finalBatch]: encode(finalBatch, d => { d.publicBuildEligible = true; }) },
    'basic residual7 source publication boundary');
  await reject('residual7 raw locator', { [finalBatch]: encode(finalBatch, d => { d.records[0].heroInfoIndex++; }) },
    'basic residual7 source decision SHA-256');
  await reject('residual7 missing PNG', { [finalPng]: () => null }, 'basic source portrait inventory');
  const corruptFinal = Buffer.from(finalBytes);
  corruptFinal[corruptFinal.length - 1] ^= 1;
  await reject('residual7 substituted bytes', { [finalPng]: () => corruptFinal }, 'basic PNG byte identity for 99279');
  await reject('residual7 wrong identity', { [identities]: encode(identities, d => { d.records.find(r => r.heroId === 99279).provenance = 'wrong'; }) },
    'basic residual7 source identity for 99279');
  await reject('residual7 generated reference', { [generated]: encode(generated, d => { d.heroes[0].portrait = finalPng; }) },
    'basic residual7 source public exposure for 99279');
  const dominant = 'docs/decisions/hero-basic-portrait-source-asset-dominant-pilot5.v1.json';
  const dominantPng = 'assets/portraits/hero-98.png';
  for (const [label, change, error] of [
    ['wrong order', d => d.records.reverse(), 'source ID order'],
    ['unique batch', d => { d.selectionType = 'UNIQUE_REFERENCED_SPRITE'; }, 'batch selection'],
    ['unique record', d => { d.records[0].extractionSelection.selectionStatus = 'UNIQUE_REFERENCED_SPRITE'; }, 'record selection for 98'],
    ['external record', d => { d.records[0].extractionSelection.selectionStatus = 'EXTERNAL_DEPENDENCY_SPRITE_FILEID1'; }, 'record selection for 98'],
    ['rounded as number', d => {
      const row = d.records[0].extractionSelection;
      row.prefabPathId = Number(row.prefabPathId);
    }, 'exact signed PathIDs for 98'],
    ['rounded decimal string', d => {
      const row = d.records[0].extractionSelection;
      row.spritePathId = String(Number(row.spritePathId));
    }, 'exact signed PathIDs for 98'],
    ['different exact decimal string', d => {
      const row = d.records[0].extractionSelection;
      row.texturePathIds[0] = String(BigInt(row.texturePathIds[0]) + 1n);
    }, 'exact signed PathIDs for 98'],
    ['winning area mismatch', d => { d.records[0].extractionSelection.winnerPixelArea--; }, 'recorded winning area for 98'],
    ['rank order', d => { d.records[0].extractionSelection.rankedSprites.reverse(); }, 'coherent physical ranking for 98'],
    ['runner-up mismatch', d => { d.records[0].extractionSelection.runnerUpPixelArea++; }, 'physical winner and runner-up for 98'],
    ['runner-up ratio below threshold', d => {
      const selection = d.records[0].extractionSelection;
      const item = selection.rankedSprites[1];
      item.width = selection.rankedSprites[0].width;
      item.height = selection.rankedSprites[0].height - 1;
      item.area = item.width * item.height;
      selection.runnerUpPixelArea = item.area;
    }, 'physical winner and runner-up for 98'],
    ['publication flag', d => { d.publicBuildEligible = true; }, 'source publication boundary'],
  ]) {
    await reject('dominant5 ' + label, { [dominant]: encode(dominant, change) }, 'basic dominant5 ' + error);
  }
  await reject('dominant5 missing PNG', { [dominantPng]: () => null }, 'basic source portrait inventory');
  await reject('dominant5 generated reference', { [generated]: encode(generated, d => { d.heroes[0].portrait = dominantPng; }) },
    'basic dominant5 source public exposure for 98');
  const dominantRemaining = 'docs/decisions/hero-basic-portrait-source-asset-dominant-remaining18.v1.json';
  const dominantRemainingPng = 'assets/portraits/hero-99164.png';
  for (const [label, change, error] of [
    ['wrong order', d => d.records.reverse(), 'source ID order'],
    ['unique batch', d => { d.selectionType = 'UNIQUE_REFERENCED_SPRITE'; }, 'batch selection'],
    ['unique record', d => { d.records[0].extractionSelection.selectionStatus = 'UNIQUE_REFERENCED_SPRITE'; }, 'record selection for 99164'],
    ['external record', d => { d.records[0].extractionSelection.selectionStatus = 'EXTERNAL_DEPENDENCY_SPRITE_FILEID1'; }, 'record selection for 99164'],
    ['rounded as number', d => {
      const row = d.records[0].extractionSelection;
      row.prefabPathId = Number(row.prefabPathId);
    }, 'exact signed PathIDs for 99164'],
    ['rounded decimal string', d => {
      const row = d.records[0].extractionSelection;
      row.spritePathId = String(Number(row.spritePathId));
    }, 'exact signed PathIDs for 99164'],
    ['different exact decimal string', d => {
      const row = d.records[0].extractionSelection;
      row.texturePathIds[0] = String(BigInt(row.texturePathIds[0]) + 1n);
    }, 'exact signed PathIDs for 99164'],
    ['winning area mismatch', d => { d.records[0].extractionSelection.winnerPixelArea--; }, 'recorded winning area for 99164'],
    ['rank order', d => { d.records[0].extractionSelection.rankedSprites.reverse(); }, 'coherent physical ranking for 99164'],
    ['runner-up mismatch', d => { d.records[0].extractionSelection.runnerUpPixelArea++; }, 'physical winner and runner-up for 99164'],
    ['runner-up ratio below threshold', d => {
      const selection = d.records[0].extractionSelection;
      const item = selection.rankedSprites[1];
      item.width = selection.rankedSprites[0].width;
      item.height = selection.rankedSprites[0].height - 1;
      item.area = item.width * item.height;
      selection.runnerUpPixelArea = item.area;
    }, 'physical winner and runner-up for 99164'],
    ['publication flag', d => { d.publicBuildEligible = true; }, 'source publication boundary'],
  ]) {
    await reject('dominant18 ' + label, { [dominantRemaining]: encode(dominantRemaining, change) }, 'basic dominant18 ' + error);
  }
  await reject('dominant18 missing PNG', { [dominantRemainingPng]: () => null }, 'basic source portrait inventory');
  await reject('dominant18 generated reference', { [generated]: encode(generated, d => { d.heroes[0].portrait = dominantRemainingPng; }) },
    'basic dominant18 source public exposure for 99164');
  const dominantRemainingOriginal = await readFile(join(repo, dominantRemainingPng));
  const corruptedDominantRemaining = Buffer.from(dominantRemainingOriginal);
  corruptedDominantRemaining[corruptedDominantRemaining.length - 1] ^= 1;
  await reject('dominant18 changed PNG bytes', { [dominantRemainingPng]: () => corruptedDominantRemaining },
    'basic PNG byte identity for 99164');
  const external = 'docs/decisions/hero-basic-portrait-source-asset-external-pilot5.v1.json';
  const externalPng = 'assets/portraits/hero-17.png';
  for (const [label, change, error] of [
    ['wrong order', d => d.records.reverse(), 'source ID order'],
    ['unique batch', d => { d.selectionType = 'UNIQUE_REFERENCED_SPRITE'; }, 'batch selection'],
    ['unique record', d => { d.records[0].extractionSelection.selectionStatus = 'UNIQUE_REFERENCED_SPRITE'; }, 'record selection for 17'],
    ['dominant record', d => { d.records[0].extractionSelection.selectionStatus = 'DOMINANT_REFERENCED_SPRITE'; }, 'record selection for 17'],
    ['wrong fileID', d => { d.records[0].extractionSelection.externalFileId = 0; }, 'fileID for 17'],
    ['string fileID', d => { d.records[0].extractionSelection.externalFileId = '1'; }, 'fileID for 17'],
    ['owner as render bundle', d => { const q = d.records[0].extractionSelection; q.dependencyBundleName = q.bundleName; }, 'owner/dependency bundle for 17'],
    ['wrong dependency hash', d => { const q = d.records[0].extractionSelection; q.dependencyBundleSha256 = q.recordedBundleSha256; }, 'owner/dependency bundle for 17'],
    ['rounded as number', d => {
      const row = d.records[0].extractionSelection;
      row.prefabPathId = Number(row.prefabPathId);
    }, 'exact signed PathIDs for 17'],
    ['rounded decimal string', d => {
      const row = d.records[0].extractionSelection;
      row.spritePathId = String(Number(row.spritePathId));
    }, 'exact signed PathIDs for 17'],
    ['different exact decimal string', d => {
      const row = d.records[0].extractionSelection;
      row.texturePathIds[0] = String(BigInt(row.texturePathIds[0]) + 1n);
    }, 'exact signed PathIDs for 17'],
    ['off-by-one dependency slot', d => { d.records[0].extractionSelection.dependencySlot = 1; }, 'dependency slot for 17'],
    ['removed dependency list', d => { delete d.records[0].extractionSelection.assetBundleDependencies; }, 'dependency slot for 17'],
    ['foreign owner CAB', d => { const q = d.records[0].extractionSelection; q.ownerCAB = q.dependencyCAB; }, 'owner/dependency bundle for 17'],
    ['altered serialized CAB', d => { const q = d.records[0].extractionSelection; q.serializedExternal.name = q.ownerCAB; }, 'owner/dependency bundle for 17'],
    ['wrong texture FileID', d => { d.records[0].extractionSelection.textureFileId = 1; }, 'serialized references for 17'],
    ['publication flag', d => { d.publicBuildEligible = true; }, 'source publication boundary'],
  ]) {
    await reject('external5 ' + label, { [external]: encode(external, change) }, 'basic external5 ' + error);
  }
  await reject('external5 missing PNG', { [externalPng]: () => null }, 'basic source portrait inventory');
  await reject('external5 generated reference', { [generated]: encode(generated, d => { d.heroes[0].portrait = externalPng; }) },
    'basic external5 source public exposure for 17');
  const externalFinal = 'docs/decisions/hero-basic-portrait-source-asset-external-final2.v1.json';
  const externalFinalPng = 'assets/portraits/hero-66.png';
  for (const [label, change, error] of [
    ['wrong order', d => d.records.reverse(), 'source ID order'],
    ['unique batch', d => { d.selectionType = 'UNIQUE_REFERENCED_SPRITE'; }, 'batch selection'],
    ['unique record', d => { d.records[0].extractionSelection.selectionStatus = 'UNIQUE_REFERENCED_SPRITE'; }, 'record selection for 66'],
    ['dominant record', d => { d.records[0].extractionSelection.selectionStatus = 'DOMINANT_REFERENCED_SPRITE'; }, 'record selection for 66'],
    ['wrong fileID', d => { d.records[0].extractionSelection.externalFileId = 0; }, 'fileID for 66'],
    ['string fileID', d => { d.records[0].extractionSelection.externalFileId = '1'; }, 'fileID for 66'],
    ['owner as render bundle', d => { const q = d.records[0].extractionSelection; q.dependencyBundleName = q.bundleName; }, 'owner/dependency bundle for 66'],
    ['wrong dependency hash', d => { const q = d.records[0].extractionSelection; q.dependencyBundleSha256 = q.recordedBundleSha256; }, 'owner/dependency bundle for 66'],
    ['rounded as number', d => {
      const row = d.records[0].extractionSelection;
      row.prefabPathId = Number(row.prefabPathId);
    }, 'exact signed PathIDs for 66'],
    ['rounded decimal string', d => {
      const row = d.records[0].extractionSelection;
      row.spritePathId = String(Number(row.spritePathId));
    }, 'exact signed PathIDs for 66'],
    ['different exact decimal string', d => {
      const row = d.records[0].extractionSelection;
      row.texturePathIds[0] = String(BigInt(row.texturePathIds[0]) + 1n);
    }, 'exact signed PathIDs for 66'],
    ['off-by-one dependency slot', d => { d.records[0].extractionSelection.dependencySlot = 1; }, 'dependency slot for 66'],
    ['removed dependency list', d => { delete d.records[0].extractionSelection.assetBundleDependencies; }, 'dependency slot for 66'],
    ['foreign owner CAB', d => { const q = d.records[0].extractionSelection; q.ownerCAB = q.dependencyCAB; }, 'owner/dependency bundle for 66'],
    ['altered serialized CAB', d => { const q = d.records[0].extractionSelection; q.serializedExternal.name = q.ownerCAB; }, 'owner/dependency bundle for 66'],
    ['wrong texture FileID', d => { d.records[0].extractionSelection.textureFileId = 1; }, 'serialized references for 66'],
    ['publication flag', d => { d.publicBuildEligible = true; }, 'source publication boundary'],
  ]) {
    await reject('external2 ' + label, { [externalFinal]: encode(externalFinal, change) }, 'basic external2 ' + error);
  }
  await reject('external2 missing PNG', { [externalFinalPng]: () => null }, 'basic source portrait inventory');
  await reject('external2 generated reference', { [generated]: encode(generated, d => { d.heroes[0].portrait = externalFinalPng; }) },
    'basic external2 source public exposure for 66');
  const sp = 'docs/decisions/hero-sp-portrait-source-asset-admission.v1.json';
  const sp1 = 'assets/portraits/sp/hero-1.webp';
  const sp3 = 'assets/portraits/sp/hero-3.webp';
  const spImage = await readFile(join(repo, sp1));
  const spOther = await readFile(join(repo, sp3));
  const basicOne = await readFile(join(repo, 'assets/portraits/hero-1.png'));
  for (const [label, change, reason] of [
    ['wrong order', d => d.records.reverse(), 'SP source ordered IDs'],
    ['duplicate ID', d => { d.records[1].heroId = 1; }, 'SP source ordered IDs'],
    ['physical SP row', d => { d.records[0].spHeroRow++; }, 'SP source physical join for 1'],
    ['foreign CharImage', d => { d.records[0].charImageId = d.records[1].charImageId; }, 'SP source physical join for 1'],
    ['physical CharImage row', d => { d.records[0].charImageRow++; }, 'SP source physical join for 1'],
    ['wrong Spine', d => { d.records[0].spine = d.records[1].spine; }, 'SP source physical join for 1'],
    ['wrong renderer pose', d => { d.records[0].pose.time = 1; }, 'SP source physical join for 1'],
    ['duplicate asset path', d => { d.records[0].target = sp3; }, 'SP source exact paths for 1'],
    ['literal case change', d => { d.records[0].target = sp1.toUpperCase(); }, 'SP source exact paths for 1'],
    ['traversal', d => { d.records[0].target = '../hero-1.webp'; }, 'SP source exact paths for 1'],
    ['public approval', d => { d.publicBuildEligible = true; }, 'SP source publication boundary'],
    ['receipt alpha change', d => { d.records[0].source.alphaExtrema = [255, 255]; }, 'SP source decision SHA-256'],
    ['coordinated foreign metadata', d => { d.records[0].source.sha256 = d.records[1].source.sha256; }, 'SP source decision SHA-256'],
  ]) await reject('SP ' + label, { [sp]: encode(sp, change) }, reason);
  await reject('SP absent WebP', { [sp1]: () => null }, 'SP source portrait inventory');
  await reject('SP additional WebP', { 'assets/portraits/sp/hero-999999.webp': () => spImage }, 'SP source portrait inventory');
  await reject('SP PNG substitution', { [sp1]: () => basicOne }, 'SP source WebP header for 1');
  await reject('SP other native WebP substitution', { [sp1]: () => spOther }, 'SP source WebP exact bytes for 1');
  const changedSpImage = Buffer.from(spImage);
  changedSpImage[changedSpImage.length - 1] ^= 1;
  await reject('SP byte mutation', { [sp1]: () => changedSpImage }, 'SP source WebP exact bytes for 1');
  await reject('SP generated index leakage', { [index]: encode(index, d => { d.heroes[0].spPortrait = sp1; }) }, 'SP source public reference');
  const finalSp = 'docs/decisions/hero-sp-portrait-source-asset-final20.v1.json';
  const sp8 = 'assets/portraits/sp/hero-8.webp';
  const finalImage = await readFile(join(repo, sp8));
  for (const [label, change, reason] of [
    ['missing last ID', d => d.records.pop(), 'SP source ordered IDs'],
    ['prior ID included', d => { d.records[0].heroId = 1; }, 'SP source ordered IDs'],
    ['swapped native IDs', d => { [d.records[0], d.records[1]] = [d.records[1], d.records[0]]; }, 'SP source ordered IDs'],
    ['physical SP row', d => { d.records[0].spHeroRow++; }, 'SP source physical join for 8'],
    ['foreign CharImage and Spine', d => {
      const next = d.records[1];
      Object.assign(d.records[0], { charImageId: next.charImageId, charImageRow: next.charImageRow, spine: next.spine });
    }, 'SP source physical join for 8'],
    ['foreign frozen WebP path', d => { d.records[0].source.path = d.records[1].source.path; }, 'SP source exact paths for 8'],
    ['old pilot target path', d => { d.records[0].target = sp1; }, 'SP source exact paths for 8'],
    ['publication approval', d => { d.portraitPublicationApproved = true; }, 'SP source publication boundary'],
    ['changed RGBA receipt', d => { d.records[0].source.rgbaSha256 = '0'.repeat(64); }, 'SP source decision SHA-256'],
  ]) await reject('SP final ' + label, { [finalSp]: encode(finalSp, change) }, reason);
  await reject('SP final missing WebP', { [sp8]: () => null }, 'SP source portrait inventory');
  await reject('SP final substituted by pilot WebP', { [sp8]: () => spImage }, 'SP source WebP exact bytes for 8');
  await reject('SP pilot substituted by final WebP', { [sp1]: () => finalImage }, 'SP source WebP exact bytes for 1');
  await reject('SP final generated index leakage', { [index]: encode(index, d => { d.heroes[0].spPortrait = sp8; }) },
    'SP source public reference');
  const clean = run();
  success(clean);
  assert.match(clean.stdout, /5 source-only portraits; 65 additional source-only portraits; 65 further source-only portraits; 65 third-batch source-only portraits; 7 remaining same-type source-only portraits; 5 dominant source-only portraits; 18 remaining dominant source-only portraits; 5 external-dependency source-only portraits; 2 final external-dependency source-only portraits/);
}

try {
 success(run());
 const selection = runSelection();
 assert.equal(selection.error, undefined); assert.equal(selection.signal, null); assert.equal(selection.status, 0, selection.stderr || selection.stdout);
 assert.match(selection.stdout, /3 inherited source joins; \d+ direct raw joins; \d+ exact H-A5 Sprite selections; \d+ PNG byte\/hash\/dimension matches; 29-Hero Generated parity/);
 await mutate('evidence/source/portraits/hero-portrait-expansion.v1.json',d=>{d.records=d.records.filter(x=>x.heroId!==28)},/portrait evidence population must contain exactly/);
 await mutate('canonical/heroes.v1.json',d=>{d.records.push({id:28})},/Canonical Full Detail records contain a malformed or duplicate ID/);
 const p=join(repo,'assets/portraits/hero-28.png'),old=await readFile(p);
 try{const b=Buffer.from(old);b[b.length-1]^=1;await writeFile(p,b);failure(run(),/PNG SHA-256 mismatch for 28/)}finally{await writeFile(p,old)}
 await mutateSelection('evidence/source/portraits/hero-portrait-selection.v1.json',d=>{d.records[0].charImageId=2},/frozen HeroInfo\.CharImage_ID claim mismatch for 1/);
 await mutateSelection('evidence/source/portraits/hero-portrait-selection.v1.json',d=>{d.records.find(r=>r.heroId===10).heroPainting='UI/HeroPainting/SSR_ABS/Prefab/Other.prefab'},/frozen CharImageInfo\.HeroPainting claim mismatch for 10/);
 await mutateSelection('evidence/source/portraits/hero-portrait-selection.v1.json',d=>{d.records.find(r=>r.heroId===25).charImageInfoLocator='wrong'},/frozen report locator mismatch for 25/);
 await mutateSelection('evidence/source/portraits/hero-portrait-selection.v1.json',d=>{d.records.find(r=>r.heroId===3).directSource.heroInfo.record.CharImage_ID=4},/direct source foreign-key\/field mismatch for 3/);
 await mutateSelection('evidence/source/portraits/hero-portrait-selection.v1.json',d=>{d.records.find(r=>r.heroId===3).directSource.charImageInfo.rawRecordDirectlyInspected=false},/direct inspection record\/index mismatch for 3/);
 await mutateSelection('evidence/source/portraits/hero-portrait-selection.v1.json',d=>{d.records.find(r=>r.heroId===3).relationClass='B'},/claim-scoped evidence class drift for 3/);
 await mutateSelection('evidence/source/portraits/hero-portrait-selection.v1.json',d=>{d.records.find(r=>r.heroId===1).relationClass='A'},/inherited evidence class drift for 1/);
 await mutateSelection('evidence/source/portraits/hero-portrait-selection.v1.json',d=>{d.records.find(r=>r.heroId===3).predecessorPng.gitBlobSha1='0'.repeat(40)},/H-A6 source PNG manifest mismatch for 3/);
 await mutateSelection('evidence/source/portraits/hero-portrait-selection.v1.json',d=>{d.records.find(r=>r.heroId===3).directSource.spriteReextractionPerformed=true},/extraction reuse limitation missing for 3/);
 const selectionPng=join(repo,'assets/portraits/hero-10.png'),selectionPngOld=await readFile(selectionPng);
 try{const b=Buffer.from(selectionPngOld);b[b.length-1]^=1;await writeFile(selectionPng,b);failure(runSelection(),/PNG SHA-256 mismatch for 10/)}finally{await writeFile(selectionPng,selectionPngOld)}
 const generatedPath=join(repo,'generated/hero-slice.v1.json'),generatedOld=await readFile(generatedPath);
 try{const data=JSON.parse(generatedOld.toString('utf8'));data.heroes.find(h=>h.id===3).nameKo='mutated';await writeFile(generatedPath,JSON.stringify(data,null,2)+'\n');failure(runSelection(),/Prior Hero 3 generated record parity mismatch/)}finally{await writeFile(generatedPath,generatedOld)}
 await testBasicSourceAssets();
 process.stdout.write('Hero portrait expansion and selection regression tests: PASS (population, inherited source locators, source joins, exact PNG bytes, and prior Hero record parity negatives)\\n');
} finally { await rm(temp,{recursive:true,force:true}); }
