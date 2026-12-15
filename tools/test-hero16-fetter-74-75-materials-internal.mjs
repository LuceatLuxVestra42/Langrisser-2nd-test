import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bondKeyAssets } from './hero-15-integrated-publication-contract.mjs';
import { keyDecisionPath, lianaMaterialInput, materialPath, readLanceKeyDisplay } from './lance-bond-keys.mjs';
import { fetterDetails, fetterReferences, lanceFetterEvidence, readLanceFetterSource } from './lance-fetter-gold.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const cli = 'tools/validate-hero16-fetter-74-75-materials-internal.mjs';
const owner = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json';
const evidence = 'evidence/source/bonds/hero16-fetter-74-75-levelup-materials-raw.v1.json';
const leonLana = 'evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json';
const excerpt = 'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json';
const five = 'evidence/source/bonds/hero3-4-5-7-9-fetter-1-3-levelup-materials-raw.v1.json';
const registry = 'canonical/hero-identities.v1.json';
const projection = 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json';
const manifest = 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.source-manifest.v1.json';
const success = 'Hero 16 Fetter 74/75 internal raw materials: PASS (2 Fetter endpoints; 36 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)\n' +
  'Heroes 6/8 Fetter 1–3 internal raw materials: PASS (6 Fetter endpoints; 100 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)\n' +
  'Heroes 3/4/5/7/9 Fetter 1–3 internal raw materials: PASS (15 Fetter endpoints; 250 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)\nHeroes 1/10/11/12/13/14/17/18/19/20 Fetter 1–3 internal raw materials: PASS (30 Fetter endpoints; 500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)\nHeroes 21–45/47–49/51–52 Fetter 1–3 internal raw materials: PASS (90 Fetter endpoints; 1500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)\nHeroes 53–67/69–89/91–104 Fetter 1–3 internal raw materials: PASS (150 Fetter endpoints; 2500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)\nHeroes 105–106/108–116/118–127/129–148/99161–99169 Fetter 1–3 internal raw materials: PASS (150 Fetter endpoints; 2500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)\nHeroes 99170–99219 Fetter 1–3 internal raw materials: PASS (150 Fetter endpoints; 2500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)\nHeroes 99220–99269 Fetter 1–3 internal raw materials: PASS (150 Fetter endpoints; 2500 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)\nHeroes 99270–99287 Fetter 1–3 internal raw materials: PASS (54 Fetter endpoints; 900 ordered tuples; 4 ItemInfo endpoints: 4 reused, 0 new)\n' +
  'Hero 9 Fetter 4–5 internal raw materials: PASS (2 Fetter endpoints; 36 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)\n' +
  'Heroes 19/25/26/39/41 Fetter 4–5 internal raw materials: PASS (10 Fetter endpoints; 180 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)\n' +
  'Heroes 45/52/66/76/87/97/98/103/110/112 Fetter 4–5 internal raw materials: PASS (20 Fetter endpoints; 360 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)\n' +
  'Heroes 127/131/99202/99203/99212/99213/99216/99227/99241/99242/99246/99254/99255/99275/99277/99278/99287 Fetter 4–5 internal raw materials: PASS (34 Fetter endpoints; 612 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)\n' +
  'Hero 4 Fetter 4–5 internal raw materials: PASS (2 Fetter endpoints; 36 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)\n' +
  'Heroes 5/29/31/43/51 Fetter 4–5 internal raw materials: PASS (10 Fetter endpoints; 180 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)\n' +
  'Heroes 54/57/74/81/92/96/104/109/111/114/120/132/99207/99229/99232/99237/99238/99239/99258/99279/99283 Fetter 4–5 internal raw materials: PASS (42 Fetter endpoints; 756 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)\n' +
  'Heroes 3/7/10/12/21 Fetter 4–5 internal raw materials: PASS (10 Fetter endpoints; 180 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)\n' +
  'Heroes 34/40/48/58/60/62/64/69/75/77/82/86/91/118/124/126/130/133/139/140/99194/99195/99201/99208/99211/99217/99218/99221/99223/99224/99226/99235/99245/99250/99252/99253/99256/99263/99264/99266/99267/99268/99269/99270/99271 Fetter 4–5 internal raw materials: PASS (90 Fetter endpoints; 1620 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)\n' +
  'Heroes 6/20/24/32/38/42/44/47/53/65/72/79/80/85/101/106/115/122/123/135/137/99198/99206/99215/99225/99259/99260/99262/99265/99273/99282/99284/99286 Fetter 4–5 internal raw materials: PASS (66 Fetter endpoints; 1188 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)\n' +
  'Heroes 8/13/17/18/22/30/35/56/59/61/63/71/83/93/94/99/100/102/108/113/116/119/125/129/134/99161/99163/99196/99197/99199/99205/99209/99210/99219/99220/99222/99231/99234/99240/99244/99257/99261/99274/99280/99285 Fetter 4–5 internal raw materials: PASS (90 Fetter endpoints; 1620 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)\n' +
  'Heroes 11/14/23/27/33/36/49/55/67/70/73/78/88/95/105/121/136/138/141/142/143/144/145/146/147/148/99162/99164/99165/99166/99167/99168/99169/99170/99171/99172/99173/99174/99175/99176/99177/99178/99179/99180/99181/99182/99183/99184/99185/99186 Fetter 4–5 internal raw materials: PASS (100 Fetter endpoints; 1800 ordered tuples; 6 ItemInfo endpoints: 1 reused, 5 new)\n' +
  'Heroes 99187/99188/99189/99190/99191/99192/99193/99200/99204/99214/99230/99233/99236/99243/99247/99249/99251/99272/99276/99281 Fetter 4–5 internal raw materials: PASS (40 Fetter endpoints; 720 ordered tuples; 6 ItemInfo endpoints: 6 reused, 0 new)\n' +
  'Heroes 1/28/37/84/89/99228/99248 Fetter 4–5 internal raw materials: PASS (14 Fetter endpoints; 252 ordered tuples; 26 ItemInfo endpoints: 26 reused, 0 new)\n';
function run(cwd) {
  const result = spawnSync(process.execPath, [cli], {cwd, encoding:'utf8'});
  if (result.error) throw result.error;
  return result;
}
const actual = run(root);
assert.equal(actual.status, 0, actual.stderr);
assert.equal(actual.stderr, '');
assert.equal(actual.stdout, success);
process.stdout.write(actual.stdout);

const readJson = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
const groups = await readLanceFetterSource(readJson);
assert.deepEqual(groups.slice(3).map(g => [g.kind,g.endpointId,g.total]),
  [['FETTER',74,1186000],['FETTER',75,1523000],['HEART_FETTER',16,650000]]);
const materials = readJson(materialPath);
const liana = lianaMaterialInput(materials);
assert.deepEqual([materials.materials.length,liana.materials.length,liana.goldLocators.length,liana.itemEndpoints.length],
  [154,104,54,18]);
const keyGroups = readLanceKeyDisplay({
  references:readJson(fetterReferences).records, details:readJson(fetterDetails).records, materials,
  decision:readJson(keyDecisionPath),
}, bondKeyAssets);
assert.deepEqual(keyGroups.map(g => g.totals.map(([id]) => id)), [[3200,3201],[3200,3201,3202],[3201,3202,3203]]);

const ten = 'evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json';
const thirty = 'evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json';
const fifty = 'evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json';
const fiftyB = 'evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json';
const fiftyC = 'evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json';
const fiftyD = 'evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json';
const tail = 'evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json';
const hero9 = 'evidence/source/bonds/hero9-fetter-4-5-levelup-materials-raw.v1.json';
const fiveFetter45 = 'evidence/source/bonds/hero19-25-26-39-41-fetter-4-5-levelup-materials-raw.v1.json';
const same10 = 'evidence/source/bonds/hero45-52-66-76-87-97-98-103-110-112-fetter-4-5-levelup-materials-raw.v1.json';
const same17 = 'evidence/source/bonds/hero127-99287-fetter-4-5-levelup-materials-raw.v1.json';
const hero4 = 'evidence/source/bonds/hero4-fetter-4-5-levelup-materials-raw.v1.json';
const relationFive = 'evidence/source/bonds/hero5-29-31-43-51-fetter-4-5-levelup-materials-raw.v1.json';
const relation21 = 'evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json';
const pilot = 'evidence/source/bonds/hero3-7-10-12-21-fetter-4-5-levelup-materials-raw.v1.json';
const batch45 = 'evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json';
const profile33 = 'evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json';
const profile8 = 'evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json';
const profile11 = 'evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json';
const final20 = 'evidence/source/bonds/hero99187-to-99281-selected20-fetter-4-5-levelup-materials-raw.v1.json';
const shared = 'evidence/source/bonds/hero1-to-99248-shared7-fetter-4-5-levelup-materials-raw.v1.json';
const fixture = mkdtempSync(join(tmpdir(), 'hero16-fetter-materials-'));
const paths = [cli,owner,evidence,leonLana,excerpt,five,ten,thirty,fifty,fiftyB,fiftyC,fiftyD,tail,hero9,fiveFetter45,same10,same17,hero4,relationFive,relation21,pilot,batch45,profile33,profile8,profile11,final20,shared,registry,projection,manifest,fetterDetails,fetterReferences,materialPath,lanceFetterEvidence];
function restore(path) {
  copyFileSync(join(root,path), join(fixture,path));
}
function mutate(path, edit) {
  const document = readJson(path);
  edit(document);
  writeFileSync(join(fixture,path), JSON.stringify(document, null, 2) + '\n');
}
function reject(diagnostic, ...changes) {
  try {
    for (const [path, edit] of changes) mutate(path,edit);
    const result = run(fixture);
    assert.equal(result.status, 1, diagnostic);
    assert.equal(result.stderr, diagnostic + '\n');
    assert.equal(result.stdout, '');
  } finally {
    for (const [path] of changes) restore(path);
  }
}
try {
  for (const path of paths) {
    mkdirSync(dirname(join(fixture,path)), {recursive:true});
    restore(path);
  }
  reject('Hero 16 Fetter ItemInfo provenance physical row mismatch for ID 3204: expected 395, got 401',
    [evidence, d => { d.itemEndpoints[0].sourceRecordIndex = 401; }]);
  reject('Hero 16 Fetter 16/74 evidence owner attribution mismatch',
    [owner, d => { d.records[0].provenance = d.records[1].provenance; }]);
  reject('Hero 16 Fetter 16/74 frozen physical row mismatch',
    [owner, d => { d.records[0].sourceRecordLocator = d.records[1].sourceRecordLocator; }]);
  reject('Hero 16 Fetter 16/74 approved slot attribution mismatch',
    [fetterReferences, d => { d.records.find(r => r.heroId === 16 && r.fetterId === 74).provenance =
      lanceFetterEvidence + '#/information/fields/HeroFetters_ID/4'; }]);
  reject('Hero 16 Fetter 16/74 ordered tuple population mismatch',
    [owner, d => { d.records[0].LevelUpMaterials.pop(); }]);
  reject('Hero 16 Fetter 16/75 ordered tuple population mismatch',
    [evidence, d => { const rows = d.records[1].materials; rows.push(rows[0]); }]);
  reject('Hero 16 Fetter 16/75 source order mismatch',
    [evidence, d => { const rows = d.records[1].materials; [rows[0],rows[1]] = [rows[1],rows[0]]; }]);
  reject('Hero 16 Fetter ordered tuples differ from frozen source',
    [owner, d => { d.records[0].LevelUpMaterials[0].Count++; }],
    [evidence, d => { d.records[0].materials[0].value.Count++; }]);
  reject('Hero 16 Fetter reused ItemInfo 3203 locator mismatch',
    [owner, d => { d.reusedItemEndpoint = materialPath + '#/itemEndpoints/2'; }]);
  reject('Hero 6 Fetter HeroInformation_ID foreign key mismatch: expected 6, got 8',
    [leonLana, d => { d.heroInfo[0].HeroInformation_ID = 8; }]);
  reject('Hero 6 Fetter 21 evidence owner attribution mismatch',
    [owner, d => { d.records[2].provenance = d.records[5].provenance; }]);
  reject('Hero 6 Fetter 21 frozen physical row mismatch',
    [leonLana, d => { d.records[0].sourceRecordLocator = d.records[3].sourceRecordLocator; }]);
  reject('Hero 8 Fetter 31 source slot mismatch',
    [leonLana, d => { d.records[3].heroFetterSlot = 1; }]);
  reject('Heroes 6/8 Fetter approved record population mismatch',
    [leonLana, d => { d.records.pop(); }]);
  reject('Hero 6 Fetter 22 identity mismatch',
    [leonLana, d => { d.records[1] = d.records[0]; }]);
  reject('Hero 6 Fetter 21 identity mismatch',
    [owner, d => { [d.records[2],d.records[5]] = [d.records[5],d.records[2]]; }]);
  reject('Hero 6 Fetter 21 source order mismatch',
    [leonLana, d => { const rows = d.records[0].materials; [rows[0],rows[1]] = [rows[1],rows[0]]; }]);
  reject('Heroes 6/8 Fetter ordered tuples differ from frozen source',
    [owner, d => { d.records[2].LevelUpMaterials[0].Count++; }],
    [leonLana, d => { d.records[0].materials[0].value.Count++; }]);
  reject('Hero 6/8 Fetter reused ItemInfo 3200 locator mismatch',
    [leonLana, d => { d.reusedItemEndpoints[0].ownerLocator = d.reusedItemEndpoints[1].ownerLocator; }]);
  reject('Hero 3 Fetter HeroInformation_ID foreign key mismatch: expected 3, got 4',
    [five, d => { d.heroInfo[0].HeroInformation_ID = 4; }]);
  reject('Hero 3 Fetter 6 evidence owner attribution mismatch',
    [owner, d => { d.records[8].provenance = d.records[11].provenance; }]);
  reject('Hero 3 Fetter HeroInformation_ID source locator mismatch',
    [five, d => { d.heroInfo[0].foreignKeySourceLocator = d.heroInfo[1].foreignKeySourceLocator; }]);
  reject('Hero 3 Fetter registry provenance locator mismatch',
    [registry, d => { d.records.find(r => r.heroId === 3).provenance = projection + '#ID=4'; }]);
  reject('Hero 1 Fetter HeroInformation_ID foreign key mismatch: expected 1, got 10',
    [ten, d => { d.heroInfo[0].HeroInformation_ID = 10; }]);
  reject('Hero 1 Fetter HeroInformation_ID source locator mismatch',
    [ten, d => { d.heroInfo[0].foreignKeySourceLocator = d.heroInfo[1].foreignKeySourceLocator; }]);
  reject('Hero 1 Fetter registry provenance locator mismatch',
    [registry, d => { d.records.find(r => r.heroId === 1).provenance = projection + '#ID=10'; }]);
  reject('Hero 1 Fetter 1 evidence owner attribution mismatch',
    [owner, d => { d.records[23].provenance = d.records[26].provenance; }]);
  reject('Hero 38 Fetter HeroInformation_ID foreign key mismatch: expected 38, got 39',
    [thirty, d => { d.heroInfo[17].HeroInformation_ID = 39; }]);
  reject('Hero 38 Fetter HeroInformation_ID source locator mismatch',
    [thirty, d => { d.heroInfo[17].foreignKeySourceLocator = d.heroInfo[18].foreignKeySourceLocator; }]);
  reject('Hero 38 Fetter registry provenance locator mismatch',
    [registry, d => { d.records.find(r => r.heroId === 38).provenance = projection + '#ID=39'; }]);
  reject('Hero 38 Fetter 181 evidence owner attribution mismatch',
    [owner, d => { d.records[104].provenance = d.records[107].provenance; }]);
  reject('Hero 53 Fetter HeroInformation_ID foreign key mismatch: expected 53, got 54',
    [fifty, d => { d.heroInfo[0].HeroInformation_ID = 54; }]);
  reject('Hero 53 Fetter HeroInformation_ID source locator mismatch',
    [fifty, d => { d.heroInfo[0].foreignKeySourceLocator = d.heroInfo[1].foreignKeySourceLocator; }]);
  reject('Hero 53 Fetter registry provenance locator mismatch',
    [registry, d => { d.records.find(r => r.heroId === 53).provenance = projection + '#ID=54'; }]);
  reject('Hero 53 Fetter 256 evidence owner attribution mismatch',
    [owner, d => { d.records[143].provenance = d.records[146].provenance; }]);
  reject('Hero 99161 Fetter HeroInformation_ID foreign key mismatch: expected 99161, got 99162',
    [fiftyB, d => { d.heroInfo[41].HeroInformation_ID = 99162; }]);
  reject('Hero 99161 Fetter HeroInformation_ID source locator mismatch',
    [fiftyB, d => { d.heroInfo[41].foreignKeySourceLocator = d.heroInfo[42].foreignKeySourceLocator; }]);
  reject('Hero 99161 Fetter registry provenance locator mismatch',
    [registry, d => { d.records.find(r => r.heroId === 99161).provenance = projection + '#ID=99162'; }]);
  reject('Hero 99161 Fetter 796 evidence owner attribution mismatch',
    [owner, d => { d.records[416].provenance = d.records[419].provenance; }]);
  reject('Hero 99170 Fetter HeroInformation_ID foreign key mismatch: expected 99170, got 99171',
    [fiftyC, d => { d.heroInfo[0].HeroInformation_ID = 99171; }]);
  reject('Hero 99170 Fetter HeroInformation_ID source locator mismatch',
    [fiftyC, d => { d.heroInfo[0].foreignKeySourceLocator = d.heroInfo[1].foreignKeySourceLocator; }]);
  reject('Hero 99170 Fetter registry provenance locator mismatch',
    [registry, d => { d.records.find(r => r.heroId === 99170).provenance = projection + '#ID=99171'; }]);
  reject('Hero 99170 Fetter 841 evidence owner attribution mismatch',
    [owner, d => { d.records[443].provenance = d.records[446].provenance; }]);
  reject('Hero 99220 Fetter HeroInformation_ID foreign key mismatch: expected 99220, got 99221',
    [fiftyD, d => { d.heroInfo[0].HeroInformation_ID = 99221; }]);
  reject('Hero 99220 Fetter HeroInformation_ID source locator mismatch',
    [fiftyD, d => { d.heroInfo[0].foreignKeySourceLocator = d.heroInfo[1].foreignKeySourceLocator; }]);
  reject('Hero 99220 Fetter registry provenance locator mismatch',
    [registry, d => { d.records.find(r => r.heroId === 99220).provenance = projection + '#ID=99221'; }]);
  reject('Hero 99220 Fetter 1091 evidence owner attribution mismatch',
    [owner, d => { d.records[593].provenance = d.records[596].provenance; }]);
  reject('Hero 99270 Fetter HeroInformation_ID foreign key mismatch: expected 99270, got 99271',
    [tail, d => { d.heroInfo[0].HeroInformation_ID = 99271; }]);
  reject('Hero 99270 Fetter HeroInformation_ID source locator mismatch',
    [tail, d => { d.heroInfo[0].foreignKeySourceLocator = d.heroInfo[1].foreignKeySourceLocator; }]);
  reject('Hero 99270 Fetter registry provenance locator mismatch',
    [registry, d => { d.records.find(r => r.heroId === 99270).provenance = projection + '#ID=99271'; }]);
  reject('Hero 99270 Fetter 1341 evidence owner attribution mismatch',
    [owner, d => { d.records[743].provenance = d.records[746].provenance; }]);
  reject('Hero 9 Fetter 39 frozen physical row mismatch',
    [hero9, d => { d.records[0].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/73'; }]);
  reject('Hero 9 Fetter 39 frozen physical row mismatch',
    [hero9, d => { d.records[0].sourceRecordLocator = d.records[1].sourceRecordLocator; }]);
  reject('Hero 9 Fetter 39 source slot mismatch',
    [hero9, d => { d.records[0].heroFetterSlot = 4; }]);
  reject('Hero 9 Fetter 39 evidence owner attribution mismatch',
    [owner, d => { d.records[797].provenance = d.records[798].provenance; }]);
  reject('Hero 9 Fetter reused ItemInfo 3222 internal owner locator mismatch',
    [hero9, d => { d.reusedItemEndpoints[4].ownerLocator = materialPath + '#/itemEndpoints/3'; }]);
  reject('Hero 9 Fetter reused ItemInfo 3203 relation owner locator mismatch',
    [hero9, d => { d.reusedItemEndpoints[0].ownerLocator = owner + '#/itemEndpoints/3'; }]);
  reject('Hero 9 Fetter reused ItemInfo 3222 endpoint evidence provenance mismatch',
    [hero9, d => { d.reusedItemEndpoints[4].evidenceProvenance = evidence + '#/itemEndpoints/2'; }]);
  reject('Hero 19 Fetter 89 frozen physical row mismatch',
    [fiveFetter45, d => { d.records[0].sourceRecordLocator = d.records[2].sourceRecordLocator; }]);
  reject('Hero 19 Fetter 89 frozen physical row mismatch',
    [fiveFetter45, d => { d.records[0].sourceRecordLocator = d.records[1].sourceRecordLocator; }]);
  reject('Hero 19 Fetter 89 source slot mismatch',
    [fiveFetter45, d => { d.records[0].heroFetterSlot = 4; }]);
  reject('Hero 19 Fetter 89 evidence owner attribution mismatch',
    [owner, d => { d.records[799].provenance = d.records[800].provenance; }]);
  reject('Heroes 19/25/26/39/41 Fetter reused ItemInfo 3222 internal owner locator mismatch',
    [fiveFetter45, d => { d.reusedItemEndpoints[4].ownerLocator = materialPath + '#/itemEndpoints/3'; }]);
  reject('Heroes 19/25/26/39/41 Fetter reused ItemInfo 3203 relation owner locator mismatch',
    [fiveFetter45, d => { d.reusedItemEndpoints[0].ownerLocator = owner + '#/itemEndpoints/3'; }]);
  reject('Heroes 19/25/26/39/41 Fetter reused ItemInfo 3222 endpoint evidence provenance mismatch',
    [fiveFetter45, d => { d.reusedItemEndpoints[4].evidenceProvenance = evidence + '#/itemEndpoints/2'; }]);
  reject('Hero 39 Fetter HeroInformation source attribution mismatch',
    [fiveFetter45, d => { d.heroInformation[3].sourceRecordLocator = 'data/configdata/ConfigDataHeroInformationInfo.json#/38'; }]);
  reject('Hero 45 Fetter 219 frozen physical row mismatch',
    [same10, d => { d.records[0].sourceRecordLocator = d.records[2].sourceRecordLocator; }]);
  reject('Hero 45 Fetter 219 frozen physical row mismatch',
    [same10, d => { d.records[0].sourceRecordLocator = d.records[1].sourceRecordLocator; }]);
  reject('Hero 45 Fetter 219 source slot mismatch',
    [same10, d => { d.records[0].heroFetterSlot = 4; }]);
  reject('Hero 45 Fetter 219 evidence owner attribution mismatch',
    [owner, d => { d.records[809].provenance = d.records[810].provenance; }]);
  reject('Heroes 45/52/66/76/87/97/98/103/110/112 Fetter reused ItemInfo 3222 internal owner locator mismatch',
    [same10, d => { d.reusedItemEndpoints[4].ownerLocator = materialPath + '#/itemEndpoints/3'; }]);
  reject('Heroes 45/52/66/76/87/97/98/103/110/112 Fetter reused ItemInfo 3203 relation owner locator mismatch',
    [same10, d => { d.reusedItemEndpoints[0].ownerLocator = owner + '#/itemEndpoints/3'; }]);
  reject('Heroes 45/52/66/76/87/97/98/103/110/112 Fetter reused ItemInfo 3222 endpoint evidence provenance mismatch',
    [same10, d => { d.reusedItemEndpoints[4].evidenceProvenance = evidence + '#/itemEndpoints/2'; }]);
  reject('Hero 110 Fetter HeroInformation source attribution mismatch',
    [same10, d => { d.heroInformation[8].sourceRecordLocator = 'data/configdata/ConfigDataHeroInformationInfo.json#/110'; }]);
  reject('Hero 127 Fetter 629 frozen physical row mismatch',
    [same17, d => { d.records[0].sourceRecordLocator = d.records[2].sourceRecordLocator; }]);
  reject('Hero 127 Fetter 629 frozen physical row mismatch',
    [same17, d => { d.records[0].sourceRecordLocator = d.records[1].sourceRecordLocator; }]);
  reject('Hero 127 Fetter 629 source slot mismatch',
    [same17, d => { d.records[0].heroFetterSlot = 4; }]);
  reject('Hero 127 Fetter 629 evidence owner attribution mismatch',
    [owner, d => { d.records[829].provenance = d.records[830].provenance; }]);
  reject('Heroes 127/131/99202/99203/99212/99213/99216/99227/99241/99242/99246/99254/99255/99275/99277/99278/99287 Fetter reused ItemInfo 3222 internal owner locator mismatch',
    [same17, d => { d.reusedItemEndpoints[4].ownerLocator = materialPath + '#/itemEndpoints/3'; }]);
  reject('Heroes 127/131/99202/99203/99212/99213/99216/99227/99241/99242/99246/99254/99255/99275/99277/99278/99287 Fetter reused ItemInfo 3203 relation owner locator mismatch',
    [same17, d => { d.reusedItemEndpoints[0].ownerLocator = owner + '#/itemEndpoints/3'; }]);
  reject('Heroes 127/131/99202/99203/99212/99213/99216/99227/99241/99242/99246/99254/99255/99275/99277/99278/99287 Fetter reused ItemInfo 3222 endpoint evidence provenance mismatch',
    [same17, d => { d.reusedItemEndpoints[4].evidenceProvenance = evidence + '#/itemEndpoints/2'; }]);
  reject('Hero 127 Fetter HeroInformation source attribution mismatch',
    [same17, d => { d.heroInformation[0].sourceRecordLocator = 'data/configdata/ConfigDataHeroInformationInfo.json#/127'; }]);
  reject('Hero 4 Fetter reused ItemInfo 3206 relation owner locator mismatch',
    [hero4, d => { d.reusedItemEndpoints[1].ownerLocator = owner + '#/itemEndpoints/4'; }]);
  reject('Hero 4 Fetter 14 frozen physical row mismatch',
    [hero4, d => { d.records[0].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/68'; }]);
  reject('Hero 4 Fetter reused ItemInfo 3206 endpoint evidence provenance mismatch',
    [hero4, d => { d.reusedItemEndpoints[1].evidenceProvenance = 'evidence/source/bonds/hero15-fetter-material-relations.v1.json#claims/itemEndpoints/5'; }]);
  reject('Hero 5 Fetter reused ItemInfo 3206 relation owner locator mismatch',
    [relationFive, d => { d.heroItemReferences[0].reusedItemEndpoints[1].ownerLocator = owner + '#/itemEndpoints/4'; }]);
  reject('Hero 51 Fetter reused ItemInfo 3206 endpoint evidence provenance mismatch',
    [relationFive, d => {
      d.heroItemReferences[4].reusedItemEndpoints[1].evidenceProvenance =
        'evidence/source/bonds/hero15-fetter-material-relations.v1.json#claims/itemEndpoints/5';
    }]);
  reject('Hero 31 Fetter relation endpoint reference group attribution mismatch',
    [relationFive, d => { d.heroItemReferences[2].heroId = 29; }]);
  reject('Hero 29 Fetter relation endpoint reference group attribution mismatch',
    [relationFive, d => {
      const groups = d.heroItemReferences;
      [groups[1], groups[2]] = [groups[2], groups[1]];
    }]);
  reject('Hero 29 Fetter 139 frozen physical row mismatch',
    [relationFive, d => { d.records[2].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/148'; }]);
  reject('Hero 43 Fetter 209 evidence owner attribution mismatch',
    [owner, d => { d.records[871].provenance = relationFive + '#/records/8'; }]);
  reject('Hero 54 Fetter reused ItemInfo 3206 relation owner locator mismatch',
    [relation21, d => { d.heroItemReferences[0].reusedItemEndpoints[1].ownerLocator = owner + '#/itemEndpoints/4'; }]);
  reject('Hero 99283 Fetter reused ItemInfo 3206 endpoint evidence provenance mismatch',
    [relation21, d => {
      d.heroItemReferences[20].reusedItemEndpoints[1].evidenceProvenance =
        'evidence/source/bonds/hero15-fetter-material-relations.v1.json#claims/itemEndpoints/5';
    }]);
  reject('Hero 74 Fetter relation endpoint reference group attribution mismatch',
    [relation21, d => { d.heroItemReferences[2].heroId = 57; }]);
  reject('Hero 57 Fetter relation endpoint reference group attribution mismatch',
    [relation21, d => {
      const groups = d.heroItemReferences;
      [groups[1], groups[2]] = [groups[2], groups[1]];
    }]);
  reject('Hero 57 Fetter 279 frozen physical row mismatch',
    [relation21, d => { d.records[2].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/363'; }]);
  reject('Hero 99279 Fetter 1389 evidence owner attribution mismatch',
    [owner, d => { d.records[913].provenance = relation21 + '#/records/40'; }]);
  reject('Fetter internal ItemInfo population mismatch',
    [owner, d => { d.itemEndpoints.push(d.itemEndpoints[5]); }]);
  reject('Fetter ItemInfo 3208 frozen physical row mismatch',
    [pilot, d => { d.itemEndpoints[0].sourceRecordIndex = 405; }]);
  reject('Fetter ItemInfo 3232 owner attribution mismatch',
    [owner, d => { d.itemEndpoints[9].provenance = pilot + '#/itemEndpoints/3'; }]);
  reject('Hero 3 Fetter ItemInfo 3203 relation owner locator mismatch',
    [pilot, d => { d.heroItemReferences[0].itemReferences[0].ownerLocator = owner + '#/itemEndpoints/3'; }]);
  reject('Hero 21 Fetter ItemInfo 3208 internal owner locator mismatch',
    [pilot, d => { d.heroItemReferences[4].itemReferences[1].ownerLocator = owner + '#/itemEndpoints/0'; }]);
  reject('Hero 7 Fetter item reference group attribution mismatch',
    [pilot, d => {
      const groups = d.heroItemReferences;
      [groups[1], groups[2]] = [groups[2], groups[1]];
    }]);
  reject('Hero 7 Fetter 29 frozen physical row mismatch',
    [pilot, d => { d.records[2].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/43'; }]);
  reject('Hero 12 Fetter 54 evidence owner attribution mismatch',
    [owner, d => { d.records[923].provenance = pilot + '#/records/8'; }]);
  reject('Heroes 3/7/10/12/21 Fetter ordered tuples differ from frozen source',
    [owner, d => { d.records[917].LevelUpMaterials[1].Count = 5; }],
    [pilot, d => { d.records[0].materials[1].value.Count = 5; }]);
  reject('Hero 34 Fetter ItemInfo 3203 relation owner locator mismatch', [batch45, d => { d.heroItemReferences[0].itemReferences[0].ownerLocator = owner + '#/itemEndpoints/3'; }]);
  reject('Hero 99271 Fetter ItemInfo 3208 internal owner locator mismatch', [batch45, d => { d.heroItemReferences[44].itemReferences[1].ownerLocator = owner + '#/itemEndpoints/0'; }]);
  reject('Hero 99271 Fetter ItemInfo 3208 reference attribution mismatch', [batch45, d => { d.heroItemReferences[44].itemReferences[1].evidenceProvenance = pilot + '#/itemEndpoints/1'; }]);
  reject('Hero 34 Fetter item reference group attribution mismatch', [batch45, d => { [d.heroItemReferences[0],d.heroItemReferences[1]] = [d.heroItemReferences[1],d.heroItemReferences[0]]; }]);
  reject('Hero 34 Fetter 164 frozen physical row mismatch', [batch45, d => { d.records[0].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/193'; }]);
  reject('Hero 99271 Fetter 1350 evidence owner attribution mismatch', [owner, d => { d.records[1016].provenance = batch45 + '#/records/88'; }]);
  reject('Heroes 34/40/48/58/60/62/64/69/75/77/82/86/91/118/124/126/130/133/139/140/99194/99195/99201/99208/99211/99217/99218/99221/99223/99224/99226/99235/99245/99250/99252/99253/99256/99263/99264/99266/99267/99268/99269/99270/99271 Fetter ordered tuples differ from frozen source', [owner, d => { d.records[927].LevelUpMaterials[1].Count = 5; }], [batch45, d => { d.records[0].materials[1].value.Count = 5; }]);
  reject('Fetter ItemInfo 3205 frozen physical row mismatch', [profile33, d => { d.itemEndpoints[0].sourceRecordIndex = 402; }]);
  reject('Fetter ItemInfo 3229 owner attribution mismatch', [owner, d => { d.itemEndpoints[14].provenance = profile33 + '#/itemEndpoints/3'; }]);
  reject('Hero 6 Fetter ItemInfo 3203 relation owner locator mismatch', [profile33, d => { d.heroItemReferences[0].itemReferences[0].ownerLocator = owner + '#/itemEndpoints/3'; }]);
  reject('Hero 99286 Fetter ItemInfo 3205 internal owner locator mismatch', [profile33, d => { d.heroItemReferences[32].itemReferences[1].ownerLocator = owner + '#/itemEndpoints/0'; }]);
  reject('Hero 6 Fetter item reference group attribution mismatch', [profile33, d => { [d.heroItemReferences[0],d.heroItemReferences[1]] = [d.heroItemReferences[1],d.heroItemReferences[0]]; }]);
  reject('Hero 6 Fetter 24 frozen physical row mismatch', [profile33, d => { d.records[0].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/93'; }]);
  reject('Hero 99286 Fetter 1425 evidence owner attribution mismatch', [owner, d => { d.records[1082].provenance = profile33 + '#/records/64'; }]);
  reject('Heroes 6/20/24/32/38/42/44/47/53/65/72/79/80/85/101/106/115/122/123/135/137/99198/99206/99215/99225/99259/99260/99262/99265/99273/99282/99284/99286 Fetter ordered tuples differ from frozen source', [owner, d => { d.records[1017].LevelUpMaterials[1].Count = 5; }], [profile33, d => { d.records[0].materials[1].value.Count = 5; }]);
  reject('Fetter ItemInfo 3207 frozen physical row mismatch', [profile8, d => { d.itemEndpoints[0].sourceRecordIndex = 404; }]);
  reject('Fetter ItemInfo 3231 owner attribution mismatch', [owner, d => { d.itemEndpoints[19].provenance = profile8 + '#/itemEndpoints/3'; }]);
  reject('Hero 8 Fetter ItemInfo 3203 relation owner locator mismatch', [profile8, d => { d.heroItemReferences[0].itemReferences[0].ownerLocator = owner + '#/itemEndpoints/3'; }]);
  reject('Hero 99285 Fetter ItemInfo 3207 internal owner locator mismatch', [profile8, d => { d.heroItemReferences[44].itemReferences[1].ownerLocator = owner + '#/itemEndpoints/10'; }]);
  reject('Hero 99285 Fetter ItemInfo 3207 reference attribution mismatch', [profile8, d => { d.heroItemReferences[44].itemReferences[1].evidenceProvenance = profile8 + '#/itemEndpoints/1'; }]);
  reject('Hero 8 Fetter item reference group attribution mismatch', [profile8, d => { [d.heroItemReferences[0],d.heroItemReferences[1]] = [d.heroItemReferences[1],d.heroItemReferences[0]]; }]);
  reject('Hero 8 Fetter 34 frozen physical row mismatch', [profile8, d => { d.records[0].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/58'; }]);
  reject('Hero 99285 Fetter 1420 evidence owner attribution mismatch', [owner, d => { d.records[1172].provenance = profile8 + '#/records/88'; }]);
  reject('Heroes 8/13/17/18/22/30/35/56/59/61/63/71/83/93/94/99/100/102/108/113/116/119/125/129/134/99161/99163/99196/99197/99199/99205/99209/99210/99219/99220/99222/99231/99234/99240/99244/99257/99261/99274/99280/99285 Fetter ordered tuples differ from frozen source', [owner, d => { d.records[1083].LevelUpMaterials[1].Count = 5; }], [profile8, d => { d.records[0].materials[1].value.Count = 5; }]);
  reject('Fetter internal ItemInfo population mismatch', [owner, d => { d.itemEndpoints.push(d.itemEndpoints[20]); }]);
  reject('Fetter ItemInfo 3209 frozen physical row mismatch', [profile11, d => { d.itemEndpoints[0].sourceRecordIndex = 406; }]);
  reject('Fetter ItemInfo 3233 owner attribution mismatch', [owner, d => { d.itemEndpoints[24].provenance = profile11 + '#/itemEndpoints/3'; }]);
  reject('Hero 11 Fetter ItemInfo 3203 relation owner locator mismatch', [profile11, d => { d.heroItemReferences[0].itemReferences[0].ownerLocator = owner + '#/itemEndpoints/3'; }]);
  reject('Hero 99186 Fetter ItemInfo 3209 internal owner locator mismatch', [profile11, d => { d.heroItemReferences[49].itemReferences[1].ownerLocator = owner + '#/itemEndpoints/15'; }]);
  reject('Hero 99186 Fetter ItemInfo 3209 reference attribution mismatch', [profile11, d => { d.heroItemReferences[49].itemReferences[1].evidenceProvenance = profile11 + '#/itemEndpoints/1'; }]);
  reject('Hero 11 Fetter item reference group attribution mismatch', [profile11, d => { [d.heroItemReferences[0],d.heroItemReferences[1]] = [d.heroItemReferences[1],d.heroItemReferences[0]]; }]);
  reject('Hero 11 Fetter 49 frozen physical row mismatch', [profile11, d => { d.records[0].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/63'; }]);
  reject('Hero 99186 Fetter 925 evidence owner attribution mismatch', [owner, d => { d.records[1272].provenance = profile11 + '#/records/98'; }]);
  reject('Heroes 11/14/23/27/33/36/49/55/67/70/73/78/88/95/105/121/136/138/141/142/143/144/145/146/147/148/99162/99164/99165/99166/99167/99168/99169/99170/99171/99172/99173/99174/99175/99176/99177/99178/99179/99180/99181/99182/99183/99184/99185/99186 Fetter ordered tuples differ from frozen source', [owner, d => { d.records[1173].LevelUpMaterials[1].Count = 5; }], [profile11, d => { d.records[0].materials[1].value.Count = 5; }]);
  reject('Hero 99187 Fetter ItemInfo 3203 relation owner locator mismatch', [final20, d => { d.heroItemReferences[0].itemReferences[0].ownerLocator = owner + '#/itemEndpoints/3'; }]);
  reject('Hero 99281 Fetter ItemInfo 3209 internal owner locator mismatch', [final20, d => { d.heroItemReferences[19].itemReferences[1].ownerLocator = owner + '#/itemEndpoints/15'; }]);
  reject('Hero 99281 Fetter ItemInfo 3209 reference attribution mismatch', [final20, d => { d.heroItemReferences[19].itemReferences[1].evidenceProvenance = profile11 + '#/itemEndpoints/1'; }]);
  reject('Hero 99187 Fetter item reference group attribution mismatch', [final20, d => { [d.heroItemReferences[0],d.heroItemReferences[1]] = [d.heroItemReferences[1],d.heroItemReferences[0]]; }]);
  reject('Hero 99187 Fetter 929 frozen physical row mismatch', [final20, d => { d.records[0].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/933'; }]);
  reject('Hero 99281 Fetter 1400 evidence owner attribution mismatch', [owner, d => { d.records[1312].provenance = final20 + '#/records/38'; }]);
  reject('Heroes 99187/99188/99189/99190/99191/99192/99193/99200/99204/99214/99230/99233/99236/99243/99247/99249/99251/99272/99276/99281 Fetter ordered tuples differ from frozen source', [owner, d => { d.records[1273].LevelUpMaterials[1].Count = 5; }], [final20, d => { d.records[0].materials[1].value.Count = 5; }]);
  reject('Hero 28 Fetter shared peer source authority mismatch', [shared, d => {
    d.sharedSources[1].peer.sourceRecordLocator = 'data/configdata/ConfigDataHeroInfo.json#/49';
  }]);
  reject('Hero 1 Fetter shared peer attribution mismatch', [shared, d => {
    const sources = d.sharedSources;
    [sources[0].peer,sources[5].peer] = [sources[5].peer,sources[0].peer];
  }]);
  reject('Hero 28 Fetter prior ordinary provenance mismatch', [shared, d => {
    d.sharedSources[1].priorProvenance[0] = thirty + '#/records/48';
  }]);
  assert.equal(materials.itemEndpoints[15].itemId, 3240);
  reject('Hero 84 Fetter ItemInfo 3207 internal owner locator mismatch', [shared, d => {
    d.heroItemReferences[3].itemReferences[1].ownerLocator = materialPath + '#/itemEndpoints/15';
  }]);
  reject('Heroes 1/28/37/84/89/99228/99248 Fetter ordered tuples differ from frozen source',
    [owner, d => { d.records[1321].LevelUpMaterials[0].Count += 1; }],
    [shared, d => { d.records[8].materials[0].value.Count += 1; }]);
  // Only the shared evidence copy at #/sharedSources/1/peer/HeroFetters_ID is edited.
  reject('Hero 28 Fetter shared peer slot attribution mismatch', [shared, d => {
    const ids = d.sharedSources[1].peer.HeroFetters_ID;
    assert.deepEqual(ids.slice(3), [134,135]);
    [ids[3],ids[4]] = [ids[4],ids[3]];
  }]);
  writeFileSync(join(fixture,evidence), Buffer.concat([readFileSync(join(root,evidence)),Buffer.from(' ')]));
  const bytes = run(fixture);
  assert.equal(bytes.status, 1);
  assert.equal(bytes.stderr, 'Hero 16 Fetter byte pin mismatch for ' + evidence + '\n');
  assert.equal(bytes.stdout, '');
} finally {
  rmSync(fixture, {recursive:true, force:true});
}
