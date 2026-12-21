import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lianaFetterInput } from './lance-fetter-gold.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateHero15FetterRawDetailsData, validateInternalGold, validateBatchCompletionRow, validateNextCompletionRow, validateThirdCompletionRow, validateFinalCompletionRow } from './validate-hero15-fetter-raw-details.mjs';
const read=async p=>lianaFetterInput(p, JSON.parse(await readFile(p,'utf8')));
const [evidence,canonical,references]=await Promise.all([read('evidence/source/bonds/hero15-fetter-raw-details.v1.json'),read('canonical/hero-fetter-raw-details.v1.json'),read('canonical/hero-fetter-references.v1.json')]);
const fresh=()=>({evidence:structuredClone(evidence),canonical:structuredClone(canonical),references:structuredClone(references)});
assert.equal(validateHero15FetterRawDetailsData(fresh()).endpoints,5);
const cases=[
[d=>d.evidence.selection.records[0].recordId=67,'record endpoint'],[d=>d.evidence.selection.records[0].recordIndex++,'record locator'],[d=>d.evidence.source.commit='0'.repeat(40),'source commit'],[d=>d.evidence.source.tree='0'.repeat(40),'source tree'],[d=>d.evidence.source.blobSha1='0'.repeat(40),'source blob'],[d=>d.evidence.source.sha256='0'.repeat(64),'source hash'],[d=>delete d.evidence.selection.records[0].fields.CompletionConditions,'raw field deletion'],[d=>d.evidence.selection.records[0].fields.MaxLevel=9,'scalar mutation'],[d=>d.evidence.selection.records[0].fields.GotSkills_ID.reverse(),'array order'],[d=>d.evidence.selection.records[0].fields.GotSkills_ID.pop(),'array length'],[d=>d.evidence.selection.records[0].fields.GotSkills_ID.push(70009),'duplicate array member'],[d=>d.evidence.selection.records[0].fields.LevelUpMaterials[0].Count++,'nested field'],[d=>d.evidence.selection.records[0].fieldStates.LevelUpGold.state='EMPTY_ARRAY','null/empty/zero state'],[d=>d.evidence.selection.records[0].fields.LevelUpGold=null,'array to null'],[d=>d.evidence.selection.records[0].fields.LevelUpGold=[],'array to empty'],[d=>d.evidence.selection.records[0].fields.LevelUpGold=[0],'empty-to-zero array'],[d=>d.evidence.selection.records[0].fields.MaxLevel=0,'number to zero'],[d=>d.canonical.records[0].heroId=8,'hero association'],[d=>d.canonical.records[0].fields.Reward[0].Count++,'canonical parity'],[d=>d.canonical.records[0].provenance='wrong.json','provenance'],[d=>d.canonical.records[0].unlockCondition='approved','semantic escalation'],[d=>d.canonical.records[0].battleEffect='approved','combat escalation'],[d=>d.references.records.pop(),'existing references regression']
];
for(const [mutate,label] of cases){const d=fresh();mutate(d);assert.throws(()=>validateHero15FetterRawDetailsData(d),undefined,`must reject ${label}`);}
console.log(`Hero 15 Fetter detail negative controls: PASS (${cases.length})`);

// Run the actual CLI against isolated inputs. The build imports only the legacy export.
const cli = resolve('tools/validate-hero15-fetter-raw-details.mjs');
const detail = 'canonical/hero-fetter-raw-details.v1.json';
const gold = 'evidence/source/bonds/hero3-4-5-7-9-fetter-4-5-levelup-gold-raw.v1.json';
const material = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json';
const relations = 'canonical/hero-fetter-material-relations.v1.json';
const heart = 'canonical/hero-heart-fetter-raw-details.v1.json';
const extra = ["evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero19-25-26-39-41-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero3-7-10-12-21-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero45-52-66-76-87-97-98-103-110-112-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero5-29-31-43-51-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero6-to-63-selected50-fetter-4-5-levelup-gold-raw.v1.json"];
const batchExtra = ["evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero45-52-66-76-87-97-98-103-110-112-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero64-to-119-selected50-fetter-4-5-levelup-gold-raw.v1.json"];
const thirdExtra = ["evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero127-99287-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero120-to-99182-selected50-fetter-4-5-levelup-gold-raw.v1.json"];
const fourthExtra = ["evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero127-99287-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99187-to-99281-selected20-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99183-to-99233-selected50-fetter-4-5-levelup-gold-raw.v1.json"];
const fifthExtra = ["evidence/source/bonds/hero127-99287-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero34-to-99271-selected45-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero54-to-99283-selected21-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99187-to-99281-selected20-fetter-4-5-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99234-to-99284-selected50-fetter-4-5-levelup-gold-raw.v1.json"];
const finalEvidence = 'evidence/source/bonds/hero99285-99286-99287-fetter-4-5-levelup-gold-raw.v1.json';
const sharedMaterial = 'evidence/source/bonds/hero1-to-99248-shared7-fetter-4-5-levelup-materials-raw.v1.json';
const sharedGold = 'evidence/source/bonds/hero1-to-99248-shared7-fetter-4-5-levelup-gold-raw.v1.json';
const fourGold = 'evidence/source/bonds/hero3-5-7-9-fetter-1-3-levelup-gold-raw.v1.json';
const sharedGold13 = 'evidence/source/bonds/hero1-to-99248-shared7-fetter-1-3-levelup-gold-raw.v1.json';
const finalGold13 = 'evidence/source/bonds/hero99285-99286-99287-fetter-1-3-levelup-gold-raw.v1.json';
const fifthGold13 = 'evidence/source/bonds/hero99234-to-99284-selected50-fetter-1-3-levelup-gold-raw.v1.json';
const hero99270Source = 'evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json';
const fourthGold13 = 'evidence/source/bonds/hero99183-to-99233-selected50-fetter-1-3-levelup-gold-raw.v1.json';
const hero99220Source = 'evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json';
const thirdGold13 = 'evidence/source/bonds/hero120-to-99182-selected50-fetter-1-3-levelup-gold-raw.v1.json';
const hero99170Source = 'evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json';
const secondGold = 'evidence/source/bonds/hero64-to-119-selected50-fetter-1-3-levelup-gold-raw.v1.json';
const hero105Source = 'evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json';
const fiftyGold = 'evidence/source/bonds/hero6-to-63-selected50-fetter-1-3-levelup-gold-raw.v1.json';
const excerpt = 'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json';
const hero4Gold = 'evidence/source/bonds/hero4-fetter-1-3-levelup-gold-raw.v1.json';
const gotProof = 'evidence/source/bonds/hero3-4-5-7-9-fetter-1-3-got-skills-raw.v1.json';
const got45Proof = 'evidence/source/bonds/hero3-4-5-7-9-fetter-4-5-got-skills-raw.v1.json';
const batch45Proof='evidence/source/bonds/hero6-to-79-first65-fetter-4-5-got-skills-raw.v1.json';
const second45Proof='evidence/source/bonds/hero80-to-99162-second65-fetter-4-5-got-skills-raw.v1.json';
const third45Proof='evidence/source/bonds/hero99163-to-99227-third65-fetter-4-5-got-skills-raw.v1.json';
const tail45Proof='evidence/source/bonds/hero99229-to-99287-final58-fetter-4-5-got-skills-raw.v1.json';
const sharedGotProof = "evidence/source/bonds/hero1-89-shared5-fetter-1-3-got-skills-raw.v1.json";
const sharedFinalProof = "evidence/source/bonds/hero99228-99248-shared2-fetter-1-3-got-skills-raw.v1.json";
const lanceGotProof = "evidence/source/bonds/hero16-fetter-1-3-got-skills-raw.v1.json";
const lanceGoldProof = "evidence/source/bonds/hero16-fetter-gold.v1.json";
const skillRelations='canonical/hero-fetter-skill-references.v1.json';
const shared45Proof="evidence/source/bonds/hero1-to-99248-shared7-fetter-4-5-got-skills-raw.v1.json";
const lance45Proof="evidence/source/bonds/hero16-fetter-4-5-got-skills-raw.v1.json";
const completionProof='evidence/source/bonds/hero3-4-5-7-9-fetter-1-5-completion-conditions-raw.v1.json';
const batchCompletionProof='evidence/source/bonds/hero6-to-79-first65-fetter-1-5-completion-conditions-raw.v1.json';
const nextCompletionProof='evidence/source/bonds/hero80-to-99162-second65-fetter-1-5-completion-conditions-raw.v1.json';
const thirdCompletionProof='evidence/source/bonds/hero99163-to-99227-third65-fetter-1-5-completion-conditions-raw.v1.json';
const finalCompletionProof='evidence/source/bonds/hero99229-to-99287-final58-fetter-1-5-completion-conditions-raw.v1.json';
const lanceCompletionProof = 'evidence/source/bonds/hero16-fetter-1-5-completion-conditions-raw.v1.json';
const sharedCompletionProof = 'evidence/source/bonds/hero1-to-99248-shared7-fetter-1-5-completion-conditions-raw.v1.json';
const rewardProof = 'evidence/source/bonds/hero3-4-5-7-9-fetter-1-5-reward-raw.v1.json';
const first65RewardProof = 'evidence/source/bonds/hero6-to-79-first65-fetter-1-5-reward-raw.v1.json';
const second65RewardProof = 'evidence/source/bonds/hero80-to-99162-second65-fetter-1-5-reward-raw.v1.json';
const third65RewardProof = 'evidence/source/bonds/hero99163-to-99227-third65-fetter-1-5-reward-raw.v1.json';
const final58RewardProof = 'evidence/source/bonds/hero99229-to-99287-final58-fetter-1-5-reward-raw.v1.json';
const sharedRewardProof = 'evidence/source/bonds/hero1-to-99248-shared7-fetter-1-5-reward-raw.v1.json';
const lanceRewardProof = 'evidence/source/bonds/hero16-fetter-1-5-reward-raw.v1.json';
const input = [lanceRewardProof, sharedRewardProof, final58RewardProof, third65RewardProof, second65RewardProof, first65RewardProof, rewardProof, lanceCompletionProof, sharedCompletionProof, finalCompletionProof, thirdCompletionProof, nextCompletionProof, batchCompletionProof, completionProof, lance45Proof, shared45Proof, skillRelations, tail45Proof, third45Proof, second45Proof, batch45Proof, got45Proof, lanceGotProof, lanceGoldProof, sharedFinalProof, sharedGotProof, gotProof,
  hero4Gold, fourGold, fiftyGold, secondGold, thirdGold13, fourthGold13, fifthGold13, finalGold13, sharedGold13, excerpt,
  ...[hero99270Source].filter(x=>![...extra,...batchExtra,...thirdExtra,...fourthExtra,...fifthExtra].includes(x)),
  ...[hero99220Source].filter(x=>![...extra,...batchExtra,...thirdExtra,...fourthExtra,...fifthExtra].includes(x)),
  ...[hero99170Source].filter(x=>![...extra,...batchExtra,...thirdExtra,...fourthExtra,...fifthExtra].includes(x)),
  ...[hero105Source].filter(x=>![...extra,...batchExtra,...thirdExtra,...fourthExtra,...fifthExtra].includes(x)),
  ...['evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json',
      'evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json',
      'evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json',
      'evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json'].filter(x=>![...extra,...batchExtra,...thirdExtra,...fourthExtra,...fifthExtra].includes(x)),
  sharedMaterial, sharedGold,
  finalEvidence,
  ...new Set(fifthExtra.filter(x=>!extra.includes(x)&&!batchExtra.includes(x)&&!thirdExtra.includes(x)&&!fourthExtra.includes(x))),
  ...new Set(fourthExtra.filter(x=>!extra.includes(x)&&!batchExtra.includes(x)&&!thirdExtra.includes(x))),
  ...new Set(thirdExtra.filter(x=>!extra.includes(x)&&!batchExtra.includes(x))),
  ...new Set(batchExtra.filter(x=>!extra.includes(x))),
  ...extra,
  detail, gold, material, relations, heart, 'canonical/hero-identities.v1.json',
  'canonical/hero-fetter-references.v1.json', 'evidence/source/bonds/hero15-fetter-raw-details.v1.json',
  'evidence/source/bonds/hero3-4-5-7-9-fetter-1-3-levelup-materials-raw.v1.json',
  'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json',
];
const oldPass = 'Hero 15 Fetter raw details: PASS (5 endpoints; six raw fields each; no gameplay rules/publication)\n';
const newPass = 'Heroes 3/4/5/7/9 Fetter 4–5 internal LevelUpGold: PASS (10 Fetter endpoints; 90 ordered raw values; no publication)\n';
const nextPass = 'Heroes 6/8/10/11/12/13/14/17/18/19/20/21/22/23/24/25/26/27/29/30/31/32/33/34/35/36/38/39/40/41/42/43/44/45/47/48/49/51/52/53/54/55/56/57/58/59/60/61/62/63 Fetter 4–5 internal LevelUpGold: PASS (100 Fetter endpoints; 900 ordered raw values; no publication)\n';
const batchPass = "Heroes 64/65/66/67/69/70/71/72/73/74/75/76/77/78/79/80/81/82/83/85/86/87/88/91/92/93/94/95/96/97/98/99/100/101/102/103/104/105/106/108/109/110/111/112/113/114/115/116/118/119 Fetter 4\u20135 internal LevelUpGold: PASS (100 Fetter endpoints; 900 ordered raw values; no publication)\n";
const thirdPass = "Heroes 120/121/122/123/124/125/126/127/129/130/131/132/133/134/135/136/137/138/139/140/141/142/143/144/145/146/147/148/99161/99162/99163/99164/99165/99166/99167/99168/99169/99170/99171/99172/99173/99174/99175/99176/99177/99178/99179/99180/99181/99182 Fetter 4\u20135 internal LevelUpGold: PASS (100 Fetter endpoints; 900 ordered raw values; no publication)\n";
const fourthPass = "Heroes 99183/99184/99185/99186/99187/99188/99189/99190/99191/99192/99193/99194/99195/99196/99197/99198/99199/99200/99201/99202/99203/99204/99205/99206/99207/99208/99209/99210/99211/99212/99213/99214/99215/99216/99217/99218/99219/99220/99221/99222/99223/99224/99225/99226/99227/99229/99230/99231/99232/99233 Fetter 4\u20135 internal LevelUpGold: PASS (100 Fetter endpoints; 900 ordered raw values; no publication)\n";
const fifthPass = "Heroes 99234/99235/99236/99237/99238/99239/99240/99241/99242/99243/99244/99245/99246/99247/99249/99250/99251/99252/99253/99254/99255/99256/99257/99258/99259/99260/99261/99262/99263/99264/99265/99266/99267/99268/99269/99270/99271/99272/99273/99274/99275/99276/99277/99278/99279/99280/99281/99282/99283/99284 Fetter 4\u20135 internal LevelUpGold: PASS (100 Fetter endpoints; 900 ordered raw values; no publication)\n";
const finalPass = 'Heroes 99285/99286/99287 Fetter 4–5 internal LevelUpGold: PASS (6 Fetter endpoints; 54 ordered raw values; no publication)\n';
const sharedPass = 'Heroes 1/28/37/84/89/99228/99248 Fetter 4–5 internal LevelUpGold: PASS (14 Fetter endpoints; 126 ordered raw values; no publication)\n';
const fourPass = 'Heroes 3/5/7/9 Fetter 1–3 internal LevelUpGold: PASS (12 Fetter endpoints; 108 ordered raw values; no publication)\n';
const sharedPass13 = 'Heroes 1/28/37/84/89/99228/99248 Fetter 1–3 internal LevelUpGold: PASS (21 Fetter endpoints; 189 ordered raw values; no publication)\n';
const finalPass13 = 'Heroes 99285/99286/99287 Fetter 1–3 internal LevelUpGold: PASS (9 Fetter endpoints; 81 ordered raw values; no publication)\n';
const fifthPass13 = 'Heroes 99234–99247/99249–99284 Fetter 1–3 internal LevelUpGold: PASS (150 Fetter endpoints; 1350 ordered raw values; no publication)\n';
const fourthPass13 = 'Heroes 99183–99227/99229–99233 Fetter 1–3 internal LevelUpGold: PASS (150 Fetter endpoints; 1350 ordered raw values; no publication)\n';
const thirdPass13 = 'Heroes 120–127/129–148/99161–99182 Fetter 1–3 internal LevelUpGold: PASS (150 Fetter endpoints; 1350 ordered raw values; no publication)\n';
const secondPass = 'Heroes 64–67/69–83/85–88/91–106/108–116/118–119 Fetter 1–3 internal LevelUpGold: PASS (150 Fetter endpoints; 1350 ordered raw values; no publication)\n';
const fiftyPass = 'Heroes 6/8/10–14/17–27/29–36/38–45/47–49/51–63 Fetter 1–3 internal LevelUpGold: PASS (150 Fetter endpoints; 1350 ordered raw values; no publication)\n';
const hero4Pass = 'Hero 4 Fetter 1–3 internal LevelUpGold: PASS (3 Fetter endpoints; 27 ordered raw values; no publication)\n';
const pretty = data => JSON.stringify(data, null, 2) + '\n';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const original = path => JSON.parse(readFileSync(path, 'utf8'));
const {internalLevelUpGold, internalGotSkillsIds, internalCompletionConditions, internalReward, ...legacy} = original(detail);
assert.equal(Buffer.byteLength(pretty(legacy)), 29088);
assert.equal(sha(pretty(legacy)), 'd89c962ac5b805accb1f75dc7a715f90300405ac78bc90420341ef45934bbae9');
assert.equal(sha(JSON.stringify(legacy.records)), '4fb44bfda16a15bfd61d2c32817d215b8fc952ed7e1544b6bc1ac8e6a38c4872');
assert.deepEqual(lianaFetterInput(detail, legacy), canonical);
assert.equal(Buffer.byteLength(pretty(canonical)), 19823);
assert.equal(sha(pretty(canonical)), 'd3f79780ce4e8fb5f5326054a85e36b78e33f3e1002ab7afe6e7d530e4a0b2a2');
assert.equal(sha(JSON.stringify(canonical.records)), '3c366be2ae33a31e7cc32a452cbc7a7ffa0eed5bac26438773b57224749a0e2f');
const regular15 = internalLevelUpGold.records[3], heart15 = original(heart).records[0];
assert.deepEqual([regular15.heroId, regular15.endpointId, regular15.endpointNamespace], [4,15,'ConfigDataHeroFetterInfo.ID']);
assert.deepEqual([heart15.heroId, heart15.endpointId, heart15.endpointNamespace], [15,15,'ConfigDataHeroHeartFetterInfo.ID']);

const cwd = mkdtempSync(join(tmpdir(), 'fetter-gold-'));
const fixture = path => join(cwd, path);
const restore = path => copyFileSync(path, fixture(path));
const run = args => spawnSync(process.execPath, args, {cwd, encoding:'utf8'});
const imported = ['--input-type=module', '-e', `
  import { validateHero15FetterRawDetails } from ${JSON.stringify(pathToFileURL(cli).href)};
  import assert from 'node:assert/strict';
  try {
    assert.deepEqual(await validateHero15FetterRawDetails(), {
      endpoints:5, fieldsPerEndpoint:6, sourcePin:'1beec024e3d82e57923e59c70048c5abefd92d06',
      gameplayRules:'NOT_ADMITTED', publication:false
    });
  } catch (error) { console.error(error.message); process.exitCode = 1; }
`];
function verify(args, stdout, diagnostic = '') {
  const result = run(args);
  assert.ifError(result.error);
  assert.equal(result.status, diagnostic ? 1 : 0, result.stderr || diagnostic);
  assert.equal(result.stderr, diagnostic ? diagnostic + '\n' : '');
  assert.equal(result.stdout, stdout);
}
const label = 'Hero 3 Fetter 9 LevelUpGold ';
const mutations = [
  ['Missing internalLevelUpGold', d => delete d.internalLevelUpGold, true],
  ['Lance Fetter shared owner keys mismatch', d => d.extra = true, false, true],
  ['LevelUpGold section keys mismatch', d => d.internalLevelUpGold.extra = 1],
  ['LevelUpGold section population mismatch', (d,r) => r.pop()],
  [label+'owner keys or attribution mismatch', (d,r) => r[0].total = 1],
  [label+'array length mismatch', (d,r) => r[0].LevelUpGold.pop()],
  [label+'invalid raw value', (d,r) => r[0].LevelUpGold[0] = -1, true],
  [label+'invalid raw value', (d,r) => r[0].LevelUpGold[0] = 1.5],
  [label+'invalid raw value', (d,r) => r[0].LevelUpGold[0] = 2**53],
  ['Duplicate internal LevelUpGold ownership', (d,r) => r[1] = r[0]],
  ['LevelUpGold overlaps existing ownership', (d,r) => Object.assign(r[0], {heroId:15, endpointId:66})],
  ['Hero 4 Fetter 15 LevelUpGold owner namespace mismatch', (d,r) => r[3].endpointNamespace = heart15.endpointNamespace],
  [label+'owner provenance mismatch', (d,r) => r[0].provenance = r[6].provenance],
  [label+'owner locator mismatch', (d,r) => [r[0],r[1]] = [r[1],r[0]]],
  [label+'owner locator mismatch', (d,r) => {
    [r[0].sourceRecordLocator,r[6].sourceRecordLocator] = [r[6].sourceRecordLocator,r[0].sourceRecordLocator];
  }],
  [label+'owner keys or attribution mismatch', (d,r) => r[0].heroFetterSlot = 4],
  [label+'source claim mismatch', (d,r,e) => e.records[0].values[0].sourceLocator = e.records[6].values[0].sourceLocator],
  [label+'source claim mismatch', (d,r) => [r[0].LevelUpGold,r[1].LevelUpGold] = [r[1].LevelUpGold,r[0].LevelUpGold]],
  ['LevelUpGold source pins mismatch', (d,r,e) => e.commit = '0'.repeat(40), true],
  ['LevelUpGold frozen tuple digest mismatch', (d,r,e) => {
    r[0].LevelUpGold[0]++;
    e.records[0].values[0].rawGold++;
  }],
  ['Fetter canonical population or values drift', d => d.records[0].fields.LevelUpGold[0]++, false, true],
  ['Lance Fetter shared owner Lance rows mismatch', d => d.records[5].fields.LevelUpGold[0]++, false, true],
  ['Lance Fetter shared owner scope mismatch', (d,r) => d.records.push(r[0]), false, true],
];

try {
  for (const path of new Set(input)) {
    mkdirSync(dirname(fixture(path)), {recursive:true});
    restore(path);
  }
  const completionPrefix=oldPass + newPass + nextPass + batchPass + thirdPass + fourthPass + fifthPass + finalPass + sharedPass + hero4Pass + fourPass + fiftyPass + secondPass + thirdPass13 + fourthPass13 + fifthPass13 + finalPass13 + sharedPass13 + 'Heroes 3/4/5/7/9 Fetter 1–3 internal GotSkills_ID: PASS (15 arrays; 150 ordered raw values; no publication)\nFirst 65 Fetter 1–3 internal GotSkills_ID: PASS (195 arrays; 1950 ordered raw values; no publication)\nSecond 65 Fetter 1–3 internal GotSkills_ID: PASS (195 arrays; 1950 ordered raw values; no publication)\nThird 65 Fetter 1–3 internal GotSkills_ID: PASS (195 arrays; 1950 ordered raw values; no publication)\nFinal 58 Fetter 1–3 internal GotSkills_ID: PASS (174 arrays; 1740 ordered raw values; no publication)\nShared 5 Fetter 1–3 internal GotSkills_ID: PASS (15 arrays; 150 ordered raw values; no publication)\nShared 2 Fetter 1–3 internal GotSkills_ID: PASS (6 arrays; 60 ordered raw values; no publication)\nHero 16 Fetter 1–3 internal GotSkills_ID: PASS (3 arrays; 30 ordered raw values; no publication)\nHeroes 3/4/5/7/9 Fetter 4–5 internal GotSkills_ID: PASS (10 arrays; 100 ordered raw values; no publication)\nFirst 65 Fetter 4–5 internal GotSkills_ID: PASS (130 arrays; 1300 ordered raw values; no publication)\nSecond 65 Fetter 4–5 internal GotSkills_ID: PASS (130 arrays; 1300 ordered raw values; no publication)\nThird 65 Fetter 4–5 internal GotSkills_ID: PASS (130 arrays; 1300 ordered raw values; no publication)\nFinal 58 Fetter 4–5 internal GotSkills_ID: PASS (116 arrays; 1160 ordered raw values; no publication)\nShared 7 Fetter 4–5 internal GotSkills_ID: PASS (14 arrays; 140 ordered raw values; no publication)\nHero 16 Fetter 4–5 internal GotSkills_ID: PASS (2 arrays; 20 ordered raw values; no publication)\n';
  const pilotCompletionPass='Heroes 3/4/5/7/9 Fetter 1–5 internal CompletionConditions: PASS (25 arrays; 45 ordered objects; 20 Mission references; no publication)\n';
  const batchCompletionPass='First 65 Fetter 1–5 internal CompletionConditions: PASS (325 arrays; 585 ordered objects; 260 Mission references; no publication)\n';
  const nextCompletionPass='Second 65 Fetter 1–5 internal CompletionConditions: PASS (325 arrays; 585 ordered objects; 260 Mission references; no publication)\n';
  const thirdCompletionPass='Third 65 Fetter 1–5 internal CompletionConditions: PASS (325 arrays; 585 ordered objects; 260 Mission references; no publication)\n';
  const finalCompletionPass='Final 58 Fetter 1–5 internal CompletionConditions: PASS (290 arrays; 522 ordered objects; 232 Mission references; no publication)\n';
  const beforeSharedCompletion = completionPrefix+pilotCompletionPass+batchCompletionPass+nextCompletionPass+thirdCompletionPass+finalCompletionPass;
  const sharedCompletionPass = 'Shared 7 Fetter 1–5 internal CompletionConditions: PASS (35 arrays; 59 ordered objects; 24 Mission references; no publication)\n';
  const beforeLanceCompletion = beforeSharedCompletion + sharedCompletionPass;
  const beforeReward = beforeLanceCompletion +
    'Hero 16 Fetter 1–5 internal CompletionConditions: PASS (5 arrays; 9 ordered objects; 4 Mission references; no publication)\n';
  const throughFinal58 = beforeReward +
    'Heroes 3/4/5/7/9 Fetter 1–5 internal Reward: PASS (25 arrays; 25 raw objects; no publication)\n' +
    'First 65 Fetter 1–5 internal Reward: PASS (325 arrays; 325 raw objects; no publication)\n' +
    'Second 65 Fetter 1–5 internal Reward: PASS (325 arrays; 325 raw objects; no publication)\n' +
    'Third 65 Fetter 1–5 internal Reward: PASS (325 arrays; 325 raw objects; no publication)\n' +
    'Final 58 Fetter 1–5 internal Reward: PASS (290 arrays; 290 raw objects; no publication)\n';
  const throughShared = throughFinal58 + 'Shared 7 Fetter 1–5 internal Reward: PASS (35 arrays; 35 raw objects; no publication)\n';
  verify([cli], throughShared + 'Hero 16 Fetter 1–5 internal Reward: PASS (5 arrays; 5 raw objects; no publication)\n');
  rmSync(fixture(gold));
  verify(imported, oldPass);
  verify([cli], oldPass, 'Missing LevelUpGold evidence');
  for (const [diagnostic, mutate, exportValid, exportInvalid] of mutations) {
    const d = original(detail), e = original(gold);
    mutate(d, d.internalLevelUpGold.records, e);
    writeFileSync(fixture(detail), pretty(d));
    writeFileSync(fixture(gold), pretty(e));
    verify([cli], exportInvalid ? '' : oldPass, diagnostic);
    if (exportValid) verify(imported, oldPass);
    if (exportInvalid) verify(imported, '', diagnostic);
  }
  restore(detail);
  const m = original(material);
  m.records[865].provenance = m.records[866].provenance;
  writeFileSync(fixture(material), pretty(m));
  verify([cli], oldPass, 'Hero 5 Fetter 19 LevelUpGold material attribution mismatch');
  restore(material);
  // New controls use two independently altered copies and inspect the actual CLI.
  const next = extra.at(-1);
  const cases50 = [
    ['Hero 6 LevelUpGold FK mismatch', (d,e,f) => { const row=f.heroInfo.find(x=>x.ID===6); assert.deepEqual([row.ID,row.recordIndex,row.HeroInformation_ID,row.foreignKeySourceLocator],[6,5,6,'data/configdata/ConfigDataHeroInfo.json#/5/HeroInformation_ID']); row.HeroInformation_ID=8; }, 'F'],
    ['Hero 6 LevelUpGold FK evidence uniqueness mismatch', (d,e,f) => { f.heroInfo = f.heroInfo.filter(x=>x.ID!==6); }, 'F'],
    ['Hero 6 LevelUpGold Fetter 24 owner locator mismatch', (d) => { const r=d.internalLevelUpGold.records; [r[10].sourceRecordLocator,r[12].sourceRecordLocator]=[r[12].sourceRecordLocator,r[10].sourceRecordLocator]; }],
    ['Duplicate internal LevelUpGold ownership', (d) => {d.internalLevelUpGold.records[10]=structuredClone(d.internalLevelUpGold.records[0]);}],
    ['Hero 6 LevelUpGold Fetter 24 owner namespace mismatch', (d) => {d.internalLevelUpGold.records[10].endpointNamespace='ConfigDataHeroHeartFetterInfo.ID';}],
    ['Hero 6 LevelUpGold Fetter 24 owner locator mismatch', (d) => {const r=d.internalLevelUpGold.records; [r[10],r[11]]=[r[11],r[10]];}],
    ['Hero 6 LevelUpGold Fetter 24 source claim mismatch', (d,e) => { [e.records[0].values[0].sourceLocator,e.records[0].values[1].sourceLocator]=[e.records[0].values[1].sourceLocator,e.records[0].values[0].sourceLocator]; }],
    ['Next LevelUpGold frozen tuple digest mismatch', (d,e) => {d.internalLevelUpGold.records[10].LevelUpGold[0]++;e.records[0].values[0].rawGold++;}],
  ];
  for (const [diagnostic,mutate,kind] of cases50) {
    const d=original(detail), e=original(next), fk=original(extra.find(x=>x.includes('hero6-to-99286')));
    mutate(d,e,fk);
    writeFileSync(fixture(detail),pretty(d));
    writeFileSync(fixture(next),pretty(e));
    if(kind==='F') writeFileSync(fixture(extra.find(x=>x.includes('hero6-to-99286'))),pretty(fk));
    // Attribution diagnostics precede the fixed prior evidence byte-hash check.
    verify([cli],oldPass,diagnostic);
    if(kind==='F') restore(extra.find(x=>x.includes('hero6-to-99286')));
  }
  restore(detail); restore(next);
  const batch = batchExtra.at(-1), fk64=batchExtra.find(x=>x.includes('hero53-104-fetter-1-3'));
  const casesBatch = [
    ['Hero 64 LevelUpGold FK mismatch', (d,e,f) => {const row=f.heroInfo.find(x=>x.ID===64); assert.equal(row.HeroInformation_ID,64); row.HeroInformation_ID=65;}, 'F'],
    ['Hero 64 LevelUpGold Fetter 314 owner locator mismatch', d => {const r=d.internalLevelUpGold.records; [r[110].sourceRecordLocator,r[112].sourceRecordLocator]=[r[112].sourceRecordLocator,r[110].sourceRecordLocator];}],
    ['Hero 64 LevelUpGold Fetter 314 owner namespace mismatch', d => {d.internalLevelUpGold.records[110].endpointNamespace='ConfigDataHeroHeartFetterInfo.ID';}],
    ['Duplicate internal LevelUpGold ownership', d => {d.internalLevelUpGold.records[110]=structuredClone(d.internalLevelUpGold.records[0]);}],
    ['Hero 64 LevelUpGold Fetter 314 owner locator mismatch', d => {const r=d.internalLevelUpGold.records;[r[110],r[111]]=[r[111],r[110]];}],
    ['Hero 64 LevelUpGold Fetter 314 source claim mismatch', (d,e) => {[e.records[0].values[0].sourceLocator,e.records[0].values[1].sourceLocator]=[e.records[0].values[1].sourceLocator,e.records[0].values[0].sourceLocator];}],
    ['Next LevelUpGold frozen tuple digest mismatch', (d,e) => {d.internalLevelUpGold.records[110].LevelUpGold[0]++;e.records[0].values[0].rawGold++;}],
    ['Hero 6 LevelUpGold Fetter 24 source claim mismatch', d => {d.internalLevelUpGold.records[10].LevelUpGold[0]++;}],
  ];
  for (const [diagnostic,mutate,kind] of casesBatch) {
    const d=original(detail), e=original(batch), fk=original(fk64);
    mutate(d,e,fk);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(batch),pretty(e));
    if(kind==='F') {
      writeFileSync(fixture(fk64),pretty(fk));
      // This evidence is also pinned by the preceding batch. Re-pin only this
      // isolated validator copy to exercise the next batch's FK diagnostic.
      cpSync('tools', fixture('tools'), {recursive:true});
      const scoped=fixture('tools/validate-hero15-fetter-raw-details.mjs');
      const previous='6553c5172af77c75c582cbe720037fa9f0c987276a480debe1610b6b015a0c4b';
      const script=readFileSync(cli,'utf8');
      assert.equal(script.split(previous).length,5);
      writeFileSync(scoped,script.replaceAll(previous,sha(pretty(fk))));
      verify([scoped],oldPass,diagnostic);
      restore(fk64);
    } else verify([cli],oldPass,diagnostic);
  }
  restore(detail); restore(batch);
  const third = thirdExtra.at(-1), fk99182=thirdExtra.find(x=>x.includes('hero99170-99219-fetter-1-3'));
  const casesThird = [
    ['Hero 99182 LevelUpGold FK mismatch', (d,e,f) => {const row=f.heroInfo.find(x=>x.ID===99182); assert.equal(row.HeroInformation_ID,99182); row.HeroInformation_ID=99181;}, 'F'],
    ['Hero 120 LevelUpGold Fetter 594 owner locator mismatch', d => {const r=d.internalLevelUpGold.records; [r[210].sourceRecordLocator,r[212].sourceRecordLocator]=[r[212].sourceRecordLocator,r[210].sourceRecordLocator];}],
    ['Hero 120 LevelUpGold Fetter 594 owner namespace mismatch', d => {d.internalLevelUpGold.records[210].endpointNamespace='ConfigDataHeroHeartFetterInfo.ID';}],
    ['Duplicate internal LevelUpGold ownership', d => {d.internalLevelUpGold.records[210]=structuredClone(d.internalLevelUpGold.records[0]);}],
    ['Hero 120 LevelUpGold Fetter 594 owner locator mismatch', d => {const r=d.internalLevelUpGold.records;[r[210],r[211]]=[r[211],r[210]];}],
    ['Hero 120 LevelUpGold Fetter 594 source claim mismatch', (d,e) => {[e.records[0].values[0].sourceLocator,e.records[0].values[1].sourceLocator]=[e.records[0].values[1].sourceLocator,e.records[0].values[0].sourceLocator];}],
    ['Next LevelUpGold frozen tuple digest mismatch', (d,e) => {d.internalLevelUpGold.records[210].LevelUpGold[0]++;e.records[0].values[0].rawGold++;}],
    ['Hero 64 LevelUpGold Fetter 314 source claim mismatch', d => {d.internalLevelUpGold.records[110].LevelUpGold[0]++;}],
  ];
  for (const [diagnostic,mutate,kind] of casesThird) {
    const d=original(detail), e=original(third), fk=original(fk99182);
    mutate(d,e,fk);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(third),pretty(e));
    if(kind==='F') writeFileSync(fixture(fk99182),pretty(fk));
    verify([cli],oldPass,diagnostic);
    if(kind==='F') restore(fk99182);
  }
  restore(detail); restore(third);
  const fourth = fourthExtra.at(-1), fk99233=fourthExtra.find(x=>x.includes('hero99220-99269-fetter-1-3'));
  const casesFourth = [
    ['Hero 99233 LevelUpGold FK mismatch', (d,e,f) => {const row=f.heroInfo.find(x=>x.ID===99233); assert.equal(row.HeroInformation_ID,99233); row.HeroInformation_ID=99232;}, 'F'],
    ['Hero 99183 LevelUpGold Fetter 909 owner locator mismatch', d => {const r=d.internalLevelUpGold.records; [r[310].sourceRecordLocator,r[312].sourceRecordLocator]=[r[312].sourceRecordLocator,r[310].sourceRecordLocator];}],
    ['Hero 99183 LevelUpGold Fetter 909 owner namespace mismatch', d => {d.internalLevelUpGold.records[310].endpointNamespace='ConfigDataHeroHeartFetterInfo.ID';}],
    ['Duplicate internal LevelUpGold ownership', d => {d.internalLevelUpGold.records[310]=structuredClone(d.internalLevelUpGold.records[0]);}],
    ['Hero 99183 LevelUpGold Fetter 909 owner locator mismatch', d => {const r=d.internalLevelUpGold.records;[r[310],r[311]]=[r[311],r[310]];}],
    ['Hero 99183 LevelUpGold Fetter 909 source claim mismatch', (d,e) => {[e.records[0].values[0].sourceLocator,e.records[0].values[1].sourceLocator]=[e.records[0].values[1].sourceLocator,e.records[0].values[0].sourceLocator];}],
    ['Next LevelUpGold frozen tuple digest mismatch', (d,e) => {d.internalLevelUpGold.records[310].LevelUpGold[0]++;e.records[0].values[0].rawGold++;}],
    ['Hero 120 LevelUpGold Fetter 594 source claim mismatch', d => {d.internalLevelUpGold.records[210].LevelUpGold[0]++;}],
  ];
  for (const [diagnostic,mutate,kind] of casesFourth) {
    const d=original(detail), e=original(fourth), fk=original(fk99233);
    mutate(d,e,fk);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(fourth),pretty(e));
    if(kind==='F') writeFileSync(fixture(fk99233),pretty(fk));
    verify([cli],oldPass,diagnostic);
    if(kind==='F') restore(fk99233);
  }
  restore(detail); restore(fourth);
  const fifth = fifthExtra.at(-1), fk99284=fifthExtra.find(x=>x.includes('hero99270-99287-fetter-1-3'));
  const casesFifth = [
    ['Hero 99284 LevelUpGold FK mismatch', (d,e,f) => {const row=f.heroInfo.find(x=>x.ID===99284); assert.equal(row.HeroInformation_ID,99284); row.HeroInformation_ID=99283;}, 'F'],
    ['Hero 99234 LevelUpGold Fetter 1164 owner locator mismatch', d => {const r=d.internalLevelUpGold.records; [r[410].sourceRecordLocator,r[412].sourceRecordLocator]=[r[412].sourceRecordLocator,r[410].sourceRecordLocator];}],
    ['Hero 99234 LevelUpGold Fetter 1164 owner namespace mismatch', d => {d.internalLevelUpGold.records[410].endpointNamespace='ConfigDataHeroHeartFetterInfo.ID';}],
    ['Duplicate internal LevelUpGold ownership', d => {d.internalLevelUpGold.records[410]=structuredClone(d.internalLevelUpGold.records[0]);}],
    ['Hero 99234 LevelUpGold Fetter 1164 owner locator mismatch', d => {const r=d.internalLevelUpGold.records;[r[410],r[411]]=[r[411],r[410]];}],
    ['Hero 99234 LevelUpGold Fetter 1164 source claim mismatch', (d,e) => {[e.records[0].values[0].sourceLocator,e.records[0].values[1].sourceLocator]=[e.records[0].values[1].sourceLocator,e.records[0].values[0].sourceLocator];}],
    ['Next LevelUpGold frozen tuple digest mismatch', (d,e) => {d.internalLevelUpGold.records[410].LevelUpGold[0]++;e.records[0].values[0].rawGold++;}],
    ['Hero 99183 LevelUpGold Fetter 909 source claim mismatch', d => {d.internalLevelUpGold.records[310].LevelUpGold[0]++;}],
  ];
  for (const [diagnostic,mutate,kind] of casesFifth) {
    const d=original(detail), e=original(fifth), fk=original(fk99284);
    mutate(d,e,fk);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(fifth),pretty(e));
    if(kind==='F') writeFileSync(fixture(fk99284),pretty(fk));
    verify([cli],oldPass,diagnostic);
    if(kind==='F') restore(fk99284);
  }
  restore(detail); restore(fifth);
  const last = finalEvidence;
  const casesFinal = [
    ['Hero 99285 LevelUpGold Fetter 1419 owner locator mismatch', (d,e) => {const r=d.internalLevelUpGold.records; [r[510].sourceRecordLocator,r[512].sourceRecordLocator]=[r[512].sourceRecordLocator,r[510].sourceRecordLocator];}],
    ['Hero 99285 LevelUpGold Fetter 1419 owner locator mismatch', (d,e) => {const r=d.internalLevelUpGold.records; [r[510],r[511]]=[r[511],r[510]];}],
    ['Duplicate internal LevelUpGold ownership', (d,e) => {d.internalLevelUpGold.records[510]=structuredClone(d.internalLevelUpGold.records[0]);}],
    ['LevelUpGold section population mismatch', (d,e) => {d.internalLevelUpGold.records.pop();}],
    ['LevelUpGold section population mismatch', (d,e) => {d.internalLevelUpGold.records.push(structuredClone(d.internalLevelUpGold.records[510]));}],
    ['Next LevelUpGold population mismatch', (d,e) => {e.records.pop();}],
    ['Next LevelUpGold population mismatch', (d,e) => {e.records.push(structuredClone(e.records[0]));}],
    ['Duplicate internal LevelUpGold ownership', (d,e) => {const r=d.internalLevelUpGold.records; for(let i=0;i<6;i++)r[510+i]=structuredClone(r[10+i]);}],
    ['Hero 99285 LevelUpGold Fetter 1419 source claim mismatch', (d,e) => {[e.records[0].values[0].sourceLocator,e.records[0].values[1].sourceLocator]=[e.records[0].values[1].sourceLocator,e.records[0].values[0].sourceLocator];}],
    ['Next LevelUpGold frozen tuple digest mismatch', (d,e) => {d.internalLevelUpGold.records[510].LevelUpGold[0]++;e.records[0].values[0].rawGold++;}],
  ];
  for (const [diagnostic,mutate] of casesFinal) {
    const d=original(detail), e=original(last);mutate(d,e);
    writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(last),pretty(e));
    verify([cli],oldPass,diagnostic);
  }
  restore(detail); restore(last);
  const oldFifth=original(fifth);oldFifth.records.pop();writeFileSync(fixture(fifth),pretty(oldFifth));
  verify([cli],oldPass,'Next LevelUpGold population mismatch');restore(fifth);
  // Each mutation starts from clean source and owner bytes. The Fetter numbers
  // in owner diagnostics are source IDs. Attribution must fail before byte pins.
  const sharedFailures = [
    ['Hero 1 LevelUpGold shared peer attribution mismatch', sources => {
      [sources[0].peer, sources[5].peer] = [sources[5].peer, sources[0].peer];
    }],
    ['Hero 28 LevelUpGold shared peer source authority mismatch', sources => {
      sources[1].peer.sourceRecordLocator = 'data/configdata/ConfigDataHeroInfo.json#/49';
    }],
    ['Hero 28 LevelUpGold shared peer slot attribution mismatch', sources => {
      const ids = sources[1].peer.HeroFetters_ID;
      [ids[3], ids[4]] = [ids[4], ids[3]];
    }],
    ['Hero 28 LevelUpGold shared prior provenance mismatch', sources => {
      sources[1].priorProvenance[0] = sources[2].priorProvenance[0];
    }],
    ['Hero 1 LevelUpGold Fetter 4 owner locator mismatch', (_, rows) => {
      [rows[516].sourceRecordLocator, rows[526].sourceRecordLocator] = [rows[526].sourceRecordLocator, rows[516].sourceRecordLocator];
    }],
    ['Hero 1 LevelUpGold Fetter 4 owner locator mismatch', (_, rows) => {
      [rows[516], rows[517]] = [rows[517], rows[516]];
    }],
    ['Duplicate internal LevelUpGold ownership', (_, rows) => { rows[516] = structuredClone(rows[0]); }],
    // Matching owner and claim must still fail the frozen tuple digest before the gold file hash.
    ['Next LevelUpGold frozen tuple digest mismatch', (_, rows, claims) => {
      rows[516].LevelUpGold[0]++;
      claims[0].values[0].rawGold++;
    }],
  ];
  for (const [diagnostic, mutate] of sharedFailures) {
    const m = original(sharedMaterial), d = original(detail), g = original(sharedGold);
    mutate(m.sharedSources, d.internalLevelUpGold.records, g.records);
    writeFileSync(fixture(sharedMaterial), pretty(m));
    writeFileSync(fixture(detail), pretty(d));
    writeFileSync(fixture(sharedGold), pretty(g));
    verify([cli], oldPass, diagnostic);
  }
  restore(sharedMaterial); restore(detail); restore(sharedGold);
  const hero4Failures = [
    ['Hero 4 Fetter 11 LevelUpGold frozen physical row mismatch', (_, claims) => {
      claims[0].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/15';
    }],
    ['Hero 4 Fetter 12 LevelUpGold slot attribution mismatch', (_, claims) => { claims[1].heroFetterSlot = 2; }],
    ['Hero 4 Fetter 13 LevelUpGold evidence owner attribution mismatch', rows => {
      rows[532].provenance = hero4Gold + '#/records/1';
    }],
    ['Hero 4 Fetter 11 LevelUpGold ordered source values mismatch', (rows, claims) => {
      const values = rows[530].LevelUpGold;
      [values[0], values[1]] = [values[1], values[0]];
      [claims[0].values[0].rawGold, claims[0].values[1].rawGold] = values;
    }],
    ['Hero 4 Fetter 1–3 LevelUpGold endpoint set or order mismatch', rows => {
      rows[532] = structuredClone(rows[531]);
    }],
  ];
  for (const [diagnostic, mutate] of hero4Failures) {
    const d = original(detail), e = original(hero4Gold);
    mutate(d.internalLevelUpGold.records, e.records);
    writeFileSync(fixture(detail), pretty(d));
    writeFileSync(fixture(hero4Gold), pretty(e));
    verify([cli], oldPass, diagnostic);
  }
  restore(detail); restore(hero4Gold);
  const fourFailures = [
    ['Hero 3 Fetter 6 LevelUpGold frozen physical row mismatch', (_, claims) => {
      claims[0].sourceRecordLocator = claims[3].sourceRecordLocator;
    }],
    ['Hero 3 Fetter 6 LevelUpGold evidence owner attribution mismatch', rows => {
      rows[533].provenance = rows[536].provenance;
    }],
    ['Hero 5 Fetter 17 LevelUpGold slot attribution mismatch', (_, claims) => { claims[4].heroFetterSlot = 2; }],
    ['Hero 7 Fetter 26 LevelUpGold ordered source values mismatch', (rows, claims) => {
      const values = rows[539].LevelUpGold;
      [values[0], values[1]] = [values[1], values[0]];
      [claims[6].values[0].rawGold, claims[6].values[1].rawGold] = values;
    }],
    ['Heroes 3/5/7/9 Fetter 1–3 LevelUpGold endpoint set or order mismatch', rows => {
      rows[544] = structuredClone(rows[543]);
    }],
  ];
  for (const [diagnostic, mutate] of fourFailures) {
    const d = original(detail), e = original(fourGold);
    mutate(d.internalLevelUpGold.records, e.records);
    writeFileSync(fixture(detail), pretty(d));
    writeFileSync(fixture(fourGold), pretty(e));
    verify([cli], oldPass, diagnostic);
  }
  restore(detail); restore(fourGold);
  const fiftyFailures = [
   ['Hero 6 Fetter 21 LevelUpGold frozen physical row mismatch', (_,claims)=>{claims[0].sourceRecordLocator=claims[3].sourceRecordLocator;}],
   ['Hero 6 Fetter 21 LevelUpGold evidence owner attribution mismatch', rows=>{rows[545].provenance=rows[548].provenance;}],
   ['Hero 8 Fetter 32 LevelUpGold slot attribution mismatch', (_,claims)=>{claims[4].heroFetterSlot=2;}],
   ['Hero 6 Fetter 21 LevelUpGold ordered source values mismatch', (rows,claims)=>{
    const v=rows[545].LevelUpGold; [v[0],v[1]]=[v[1],v[0]];[claims[0].values[0].rawGold,claims[0].values[1].rawGold]=v;
   }],
   ['First 50 Fetter 1–3 LevelUpGold endpoint set or order mismatch',rows=>{rows[694]=structuredClone(rows[693]);}],
  ];
  for(const [diagnostic,mutate] of fiftyFailures){
   const d=original(detail),e=original(fiftyGold);mutate(d.internalLevelUpGold.records,e.records);
   writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(fiftyGold),pretty(e));verify([cli],oldPass,diagnostic);
  }
  restore(detail);restore(fiftyGold);
  const secondFailures = [
   ['Hero 64 Fetter 311 LevelUpGold frozen physical row mismatch', (_,claims)=>{claims[0].sourceRecordLocator=claims[3].sourceRecordLocator;}],
   ['Hero 64 Fetter 311 LevelUpGold evidence owner attribution mismatch', rows=>{rows[695].provenance=rows[698].provenance;}],
   ['Hero 64 Fetter 312 LevelUpGold slot attribution mismatch', (_,claims)=>{claims[1].heroFetterSlot=2;}],
   ['Hero 64 Fetter 311 LevelUpGold ordered source values mismatch', (rows,claims)=>{
    const v=rows[695].LevelUpGold; [v[0],v[1]]=[v[1],v[0]];[claims[0].values[0].rawGold,claims[0].values[1].rawGold]=v;
   }],
   ['Second 50 Fetter 1–3 LevelUpGold endpoint set or order mismatch',rows=>{rows[844]=structuredClone(rows[843]);}],
  ];
  for(const [diagnostic,mutate] of secondFailures){
   const d=original(detail),e=original(secondGold);mutate(d.internalLevelUpGold.records,e.records);
   writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(secondGold),pretty(e));verify([cli],oldPass,diagnostic);
  }
  restore(detail);restore(secondGold);
  const thirdFailures13 = [
   ['Hero 99170 Fetter 841 LevelUpGold frozen physical row mismatch', (_,claims)=>{claims[111].sourceRecordLocator=claims[108].sourceRecordLocator;}],
   ['Hero 99170 Fetter 841 LevelUpGold evidence owner attribution mismatch', rows=>{rows[956].provenance=rows[953].provenance;}],
   ['Hero 99170 Fetter 842 LevelUpGold slot attribution mismatch', (_,claims)=>{claims[112].heroFetterSlot=2;}],
   ['Hero 99170 Fetter 841 LevelUpGold ordered source values mismatch', (rows,claims)=>{
    const v=rows[956].LevelUpGold;[v[0],v[1]]=[v[1],v[0]];[claims[111].values[0].rawGold,claims[111].values[1].rawGold]=v;
   }],
   ['Third 50 Fetter 1–3 LevelUpGold endpoint set or order mismatch',rows=>{rows[994]=structuredClone(rows[993]);}],
  ];
  for(const [diagnostic,mutate] of thirdFailures13){
   const d=original(detail),e=original(thirdGold13);mutate(d.internalLevelUpGold.records,e.records);
   writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(thirdGold13),pretty(e));verify([cli],oldPass,diagnostic);
  }
  restore(detail);restore(thirdGold13);
  const fourthFailures13 = [
   ['Hero 99220 Fetter 1091 LevelUpGold frozen physical row mismatch', (_,claims)=>{claims[111].sourceRecordLocator=claims[108].sourceRecordLocator;}],
   ['Hero 99220 Fetter 1091 LevelUpGold evidence owner attribution mismatch', rows=>{rows[1106].provenance=rows[1103].provenance;}],
   ['Hero 99220 Fetter 1092 LevelUpGold slot attribution mismatch', (_,claims)=>{claims[112].heroFetterSlot=2;}],
   ['Hero 99220 Fetter 1091 LevelUpGold ordered source values mismatch', (rows,claims)=>{
    const v=rows[1106].LevelUpGold;[v[0],v[1]]=[v[1],v[0]];[claims[111].values[0].rawGold,claims[111].values[1].rawGold]=v;
   }],
   ['Fourth 50 Fetter 1–3 LevelUpGold endpoint set or order mismatch',rows=>{rows[1144]=structuredClone(rows[1143]);}],
  ];
  for(const [diagnostic,mutate] of fourthFailures13){
   const d=original(detail),e=original(fourthGold13);mutate(d.internalLevelUpGold.records,e.records);
   writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(fourthGold13),pretty(e));verify([cli],oldPass,diagnostic);
  }
  restore(detail);restore(fourthGold13);
  const fifthFailures13 = [
   ['Hero 99270 Fetter 1341 LevelUpGold frozen physical row mismatch', (_,claims)=>{claims[105].sourceRecordLocator=claims[102].sourceRecordLocator;}],
   ['Hero 99270 Fetter 1341 LevelUpGold evidence owner attribution mismatch', rows=>{rows[1250].provenance=rows[1247].provenance;}],
   ['Hero 99270 Fetter 1342 LevelUpGold slot attribution mismatch', (_,claims)=>{claims[106].heroFetterSlot=2;}],
   ['Hero 99270 Fetter 1341 LevelUpGold ordered source values mismatch', (rows,claims)=>{
    const v=rows[1250].LevelUpGold;[v[0],v[1]]=[v[1],v[0]];[claims[105].values[0].rawGold,claims[105].values[1].rawGold]=v;
   }],
   ['Fifth 50 Fetter 1–3 LevelUpGold endpoint set or order mismatch',rows=>{rows[1294]=structuredClone(rows[1293]);}],
  ];
  for(const [diagnostic,mutate] of fifthFailures13){
   const d=original(detail),e=original(fifthGold13);mutate(d.internalLevelUpGold.records,e.records);
   writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(fifthGold13),pretty(e));verify([cli],oldPass,diagnostic);
  }
  restore(detail);restore(fifthGold13);
  const finalFailures13 = [
   ['Hero 99285 Fetter 1416 LevelUpGold frozen physical row mismatch', (_,claims)=>{claims[0].sourceRecordLocator=claims[3].sourceRecordLocator;}],
   ['Hero 99285 Fetter 1416 LevelUpGold evidence owner attribution mismatch', rows=>{rows[1295].provenance=rows[1298].provenance;}],
   ['Hero 99286 Fetter 1422 LevelUpGold slot attribution mismatch', (_,claims)=>{claims[4].heroFetterSlot=2;}],
   ['Hero 99287 Fetter 1426 LevelUpGold ordered source values mismatch', (rows,claims)=>{
    const v=rows[1301].LevelUpGold;[v[0],v[1]]=[v[1],v[0]];[claims[6].values[0].rawGold,claims[6].values[1].rawGold]=v;
   }],
   ['Final 3 Fetter 1–3 LevelUpGold endpoint set or order mismatch',rows=>{rows[1303]=structuredClone(rows[1302]);}],
  ];
  for(const [diagnostic,mutate] of finalFailures13){
   const d=original(detail),e=original(finalGold13);mutate(d.internalLevelUpGold.records,e.records);
   writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(finalGold13),pretty(e));verify([cli],oldPass,diagnostic);
  }
  restore(detail);restore(finalGold13);
  const sharedFailures13 = [
    ['Hero 1 Fetter 1 LevelUpGold shared primary attribution mismatch', (_, e) => {
      const {ID, recordIndex, sourceRecordLocator} = original(sharedMaterial).sharedSources[0].peer;
      e.sharedSources[0].primary = {ID, recordIndex, sourceRecordLocator};
    }],
    ['Hero 28 Fetter 131 LevelUpGold frozen physical row mismatch', (_, e) => {
      e.records[3].sourceRecordLocator = e.records[6].sourceRecordLocator;
    }],
    ['Hero 84 Fetter 411 LevelUpGold evidence owner attribution mismatch', rows => {
      rows[9].provenance = rows[12].provenance;
    }],
    ['Hero 99228 Fetter 1132 LevelUpGold slot attribution mismatch', (_, e) => {
      e.records[16].heroFetterSlot = 2;
    }],
    ['Hero 99248 Fetter 1231 LevelUpGold ordered source values mismatch', (rows, e) => {
      const values = rows[18].LevelUpGold;
      [values[0], values[1]] = [values[1], values[0]];
      [e.records[18].values[0].rawGold, e.records[18].values[1].rawGold] = values;
    }],
    ['Shared 7 Fetter 1–3 LevelUpGold endpoint set or order mismatch', rows => {
      rows[20] = structuredClone(rows[19]);
    }],
  ];
  for (const [diagnostic, mutate] of sharedFailures13) {
    const d = original(detail), e = original(sharedGold13);
    const rows = d.internalLevelUpGold.records.splice(1304);
    mutate(rows, e);
    d.internalLevelUpGold.records.push(...rows);
    writeFileSync(fixture(detail), pretty(d));
    writeFileSync(fixture(sharedGold13), pretty(e));
    verify([cli], oldPass, diagnostic);
  }
  restore(detail); restore(sharedGold13);
  const rel = original(relations);
  Object.assign(rel.goldLocators[0], {heroId:3, endpointId:9});
  writeFileSync(fixture(relations), pretty(rel));
  verify([cli], oldPass, 'LevelUpGold overlaps existing ownership');
  restore(relations);restore(detail);restore(gotProof);
  const baseOutput=oldPass+newPass+nextPass+batchPass+thirdPass+fourthPass+fifthPass+finalPass+sharedPass+hero4Pass+fourPass+fiftyPass+secondPass+thirdPass13+fourthPass13+fifthPass13+finalPass13+sharedPass13;
  const failure='Fetter internalGotSkillsIds endpoint set or order mismatch';
  const cases=[
    [failure,(r,c)=>{
      assert.equal(r.length,1330);
      assert.equal(new Set(r.map(row=>row.endpointId)).size,1330);
      assert.deepEqual([r[211].heroId,r[211].heroFetterSlot,r[211].endpointId],[80,1,392]);
      r[211]={...r[211],heroId:46,heroInformationId:46,endpointId:222,sourceRecordLocator:'data/configdata/ConfigDataHeroFetterInfo.json#/221'};
      assert.equal(r.length,1330);
      assert.equal(new Set(r.map(row=>row.endpointId)).size,1330);
    }],
    ['Hero 80 Fetter 392 GotSkills_ID '+'frozen physical row mismatch',(r,c)=>{c[211].sourceRecordLocator=c[214].sourceRecordLocator;}],
    ['Hero 80 Fetter 392 GotSkills_ID '+'ordered value mismatch at 1',(r,c)=>{r[211].GotSkills_ID[1]=c[211].values[1].rawSkillId=70071;}],
    ['Hero 99163 Fetter 807 GotSkills_ID '+'frozen physical row mismatch',(r,c)=>{c[406].sourceRecordLocator=c[409].sourceRecordLocator;}],
    ['Hero 99163 Fetter 807 GotSkills_ID '+'ordered value mismatch at 1',(r,c)=>{r[406].GotSkills_ID[1]=c[406].values[1].rawSkillId=70071;}],
    ['Hero 99229 Fetter 1137 GotSkills_ID '+'frozen physical row mismatch',(r,c)=>{c[601].sourceRecordLocator=c[604].sourceRecordLocator;}],
    ['Hero 99229 Fetter 1137 GotSkills_ID '+'ordered value mismatch at 1',(r,c)=>{r[601].GotSkills_ID[1]=c[601].values[1].rawSkillId=70071;}],
    ['Hero 6 Fetter 22 GotSkills_ID frozen physical row mismatch',(r,c)=>{c[16].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/31';}],
    ['Hero 6 Fetter 22 GotSkills_ID ordered value mismatch at 1',(r,c)=>{r[16].GotSkills_ID[1]=c[16].values[1].rawSkillId=70071;}],
    ['Hero 3 Fetter 6 GotSkills_ID owner attribution mismatch',(r,c)=>r[0].provenance=r[6].provenance],
    ['Hero 3 Fetter 6 GotSkills_ID frozen physical row mismatch',(r,c)=>c[0].sourceRecordLocator=c[6].sourceRecordLocator],
    ['Hero 4 Fetter 13 GotSkills_ID frozen physical row mismatch',(r,c)=>c[5].sourceRecordLocator=c[8].sourceRecordLocator],
    ['Hero 3 Fetter 6 GotSkills_ID ordered value mismatch at 0',(r,c)=>{[r[0].GotSkills_ID[0],r[0].GotSkills_ID[1]]=[r[0].GotSkills_ID[1],r[0].GotSkills_ID[0]];[c[0].values[0].rawSkillId,c[0].values[1].rawSkillId]=[c[0].values[1].rawSkillId,c[0].values[0].rawSkillId];}],
    ['Hero 3 Fetter 6 GotSkills_ID ordered value mismatch at 5',(r,c)=>{r[0].GotSkills_ID[5]=c[0].values[5].rawSkillId=99999;}],
    ['Hero 3 Fetter 6 GotSkills_ID value type mismatch',(r,c)=>{r[0].GotSkills_ID[0]=c[0].values[0].rawSkillId='70000';}],
    ['Hero 3 Fetter 6 GotSkills_ID array length mismatch',(r,c)=>{r[0].GotSkills_ID.pop();c[0].values.pop();}],
    ['Hero 3 Fetter 6 GotSkills_ID array length mismatch',(r,c)=>{r[0].GotSkills_ID.push(1);c[0].values.push(c[0].values[0]);}],
    [failure,(r,c)=>{r[1]=structuredClone(r[0]);}],
    [failure,(r,c)=>{r.splice(0,1);}],
  ];
  for(const [diagnostic,mutate] of cases){const d=original(detail),e=original(gotProof);mutate(d.internalGotSkillsIds.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(gotProof),pretty(e));verify([cli],baseOutput,diagnostic);}
  restore(detail);restore(gotProof);
  const pilot45Cases=[
    ['Hero 3 Fetter 9 GotSkills_ID frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator=c[4].sourceRecordLocator;}],
    ['Hero 3 Fetter 9 GotSkills_ID FK attribution mismatch',(r,c)=>{c[0].fetterReferenceLocator='data/configdata/ConfigDataHeroInformationInfo.json#/4/HeroFetters_ID/3';}],
    ['Hero 3 Fetter 9 GotSkills_ID owner attribution mismatch',(r,c)=>{r[798].provenance=r[802].provenance;}],
    ['Hero 3 Fetter 9 GotSkills_ID ordered value mismatch at 0',(r,c)=>{[r[798].GotSkills_ID[0],r[798].GotSkills_ID[1]]=[r[798].GotSkills_ID[1],r[798].GotSkills_ID[0]];[c[0].values[0].rawSkillId,c[0].values[1].rawSkillId]=r[798].GotSkills_ID;}],
    ['Hero 3 Fetter 9 GotSkills_ID ordered value mismatch at 0',(r,c)=>{r[798].GotSkills_ID[0]=c[0].values[0].rawSkillId=79999;}],
    ['Hero 3 Fetter 9 GotSkills_ID value type mismatch',(r,c)=>{r[798].GotSkills_ID[0]=c[0].values[0].rawSkillId='70090';}],
    ['Hero 3 Fetter 9 GotSkills_ID array length mismatch',(r,c)=>{r[798].GotSkills_ID.pop();c[0].values.pop();}],
    [failure,(r,c)=>{r.push({...r[798],heroId:46,endpointId:222});}],
    [failure,(r,c)=>{r.pop();}],
    ['Pilot Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{r[807]=structuredClone(r[806]);}],
  ];
  for(const [diagnostic,mutate] of pilot45Cases){const d=original(detail),e=original(got45Proof);mutate(d.internalGotSkillsIds.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(got45Proof),pretty(e));verify([cli],baseOutput,diagnostic);}
  restore(detail);restore(got45Proof);
  const overlap=original(skillRelations);overlap.records[0].trackEndpointId=9;writeFileSync(fixture(skillRelations),pretty(overlap));verify([cli],baseOutput,'Pilot Fetter 4–5 GotSkills_ID skill relation ownership overlap');restore(skillRelations);
  rmSync(fixture(got45Proof));verify(imported,oldPass);verify([cli],baseOutput,'Pilot Fetter 4–5 GotSkills_ID proof missing');restore(got45Proof);
  const batch45Cases=[
    ['Hero 6 Fetter 24 GotSkills_ID frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator=c[2].sourceRecordLocator;}],
    ['Hero 6 Fetter 24 GotSkills_ID FK attribution mismatch',(r,c)=>{c[0].fetterReferenceLocator='data/configdata/ConfigDataHeroInformationInfo.json#/7/HeroFetters_ID/3';}],
    ['Hero 6 Fetter 24 GotSkills_ID owner attribution mismatch',(r,c)=>{r[808].provenance=r[810].provenance;}],
    ['Hero 6 Fetter 24 GotSkills_ID ordered value mismatch at 0',(r,c)=>{[r[808].GotSkills_ID[0],r[808].GotSkills_ID[1]]=[r[808].GotSkills_ID[1],r[808].GotSkills_ID[0]];[c[0].values[0].rawSkillId,c[0].values[1].rawSkillId]=r[808].GotSkills_ID;}],
    ['Hero 6 Fetter 24 GotSkills_ID ordered value mismatch at 0',(r,c)=>{r[808].GotSkills_ID[0]=c[0].values[0].rawSkillId=79999;}],
    ['Hero 6 Fetter 24 GotSkills_ID value type mismatch',(r,c)=>{r[808].GotSkills_ID[0]=c[0].values[0].rawSkillId='70090';}],
    ['Hero 6 Fetter 24 GotSkills_ID array length mismatch',(r,c)=>{r[808].GotSkills_ID.pop();c[0].values.pop();}],
    [failure,(r,c)=>{r.push({...r[808],heroId:46,endpointId:222});}],
    [failure,(r,c)=>{r.pop();}],
    ['First 65 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{r[937]=structuredClone(r[936]);}],
    ['First 65 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{[r[808],r[810]]=[r[810],r[808]];}],
  ];
  for(const [diagnostic,mutate] of batch45Cases){const d=original(detail),e=original(batch45Proof);mutate(d.internalGotSkillsIds.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(batch45Proof),pretty(e));verify([cli],baseOutput,diagnostic);}
  restore(detail);restore(batch45Proof);
  const batchOverlap=original(skillRelations);batchOverlap.records[0].trackEndpointId=24;writeFileSync(fixture(skillRelations),pretty(batchOverlap));verify([cli],baseOutput,'First 65 Fetter 4–5 GotSkills_ID skill relation ownership overlap');restore(skillRelations);
  rmSync(fixture(batch45Proof));verify(imported,oldPass);verify([cli],baseOutput,'First 65 Fetter 4–5 GotSkills_ID proof missing');restore(batch45Proof);
  // Explicit pilot omission: delete the pilot row at 807, not the tail of the new batch.
  {const d=original(detail),r=d.internalGotSkillsIds.records;assert.deepEqual([r[807].heroId,r[807].heroFetterSlot,r[807].endpointId],[9,4,40]);r.splice(807,1);assert.equal(r.length,1329);writeFileSync(fixture(detail),pretty(d));verify([cli],baseOutput,failure);restore(detail);}
  const second45Cases=[
    ['Hero 80 Fetter 394 GotSkills_ID frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator=c[2].sourceRecordLocator;}],
    ['Hero 80 Fetter 394 GotSkills_ID FK attribution mismatch',(r,c)=>{c[0].fetterReferenceLocator=c[2].fetterReferenceLocator;}],
    ['Hero 80 Fetter 394 GotSkills_ID owner attribution mismatch',(r,c)=>{r[938].provenance=r[940].provenance;}],
    ['Hero 80 Fetter 394 GotSkills_ID ordered value mismatch at 0',(r,c)=>{[r[938].GotSkills_ID[0],r[938].GotSkills_ID[1]]=[r[938].GotSkills_ID[1],r[938].GotSkills_ID[0]];[c[0].values[0].rawSkillId,c[0].values[1].rawSkillId]=r[938].GotSkills_ID;}],
    ['Hero 80 Fetter 394 GotSkills_ID ordered value mismatch at 0',(r,c)=>{r[938].GotSkills_ID[0]=c[0].values[0].rawSkillId=79999;}],
    ['Hero 80 Fetter 394 GotSkills_ID value type mismatch',(r,c)=>{r[938].GotSkills_ID[0]=c[0].values[0].rawSkillId='70090';}],
    ['Hero 80 Fetter 394 GotSkills_ID array length mismatch',(r,c)=>{r[938].GotSkills_ID.pop();c[0].values.pop();}],
    [failure,(r,c)=>{r.push({...r[938],heroId:46,endpointId:222});}],
    [failure,(r,c)=>{r.pop();}],
    ['Second 65 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{r[1067]=structuredClone(r[1066]);}],
    ['Second 65 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{[r[938],r[940]]=[r[940],r[938]];}],
    ['Second 65 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{
      assert.equal(r.length,1330);assert.equal(new Set(r.map(x=>x.endpointId)).size,1330);assert.deepEqual([r[938].heroId,r[938].heroFetterSlot,r[938].endpointId],[80,3,394]);
      const values=structuredClone(r[938].GotSkills_ID);assert.deepEqual(values,[70090,70091,70092,70093,70094,70095,70096,70097,70098,70099]);
      r[938]={...r[938],endpointId:224,sourceRecordLocator:'data/configdata/ConfigDataHeroFetterInfo.json#/223'};assert.deepEqual([r[938].heroId,r[938].heroInformationId],[80,80]);
      assert.equal(r.length,1330);assert.equal(new Set(r.map(x=>x.endpointId)).size,1330);assert.deepEqual(r[938].GotSkills_ID,values);
    }],
  ];
  for(const [diagnostic,mutate] of second45Cases){const d=original(detail),e=original(second45Proof);mutate(d.internalGotSkillsIds.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(second45Proof),pretty(e));verify([cli],baseOutput,diagnostic);}
  restore(detail);restore(second45Proof);
  const secondOverlap=original(skillRelations);secondOverlap.records[0].trackEndpointId=394;writeFileSync(fixture(skillRelations),pretty(secondOverlap));verify([cli],baseOutput,'Second 65 Fetter 4–5 GotSkills_ID skill relation ownership overlap');restore(skillRelations);
  rmSync(fixture(second45Proof));verify(imported,oldPass);verify([cli],baseOutput,'Second 65 Fetter 4–5 GotSkills_ID proof missing');restore(second45Proof);
  const third45Cases=[
    ['Hero 99163 Fetter 809 GotSkills_ID frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator=c[2].sourceRecordLocator;}],
    ['Hero 99163 Fetter 809 GotSkills_ID FK attribution mismatch',(r,c)=>{c[0].fetterReferenceLocator=c[2].fetterReferenceLocator;}],
    ['Hero 99163 Fetter 809 GotSkills_ID owner attribution mismatch',(r,c)=>{r[1068].provenance=r[1070].provenance;}],
    ['Hero 99163 Fetter 809 GotSkills_ID ordered value mismatch at 0',(r,c)=>{[r[1068].GotSkills_ID[0],r[1068].GotSkills_ID[1]]=[r[1068].GotSkills_ID[1],r[1068].GotSkills_ID[0]];[c[0].values[0].rawSkillId,c[0].values[1].rawSkillId]=r[1068].GotSkills_ID;}],
    ['Hero 99163 Fetter 809 GotSkills_ID ordered value mismatch at 0',(r,c)=>{r[1068].GotSkills_ID[0]=c[0].values[0].rawSkillId=79999;}],
    ['Hero 99163 Fetter 809 GotSkills_ID value type mismatch',(r,c)=>{r[1068].GotSkills_ID[0]=c[0].values[0].rawSkillId='70090';}],
    ['Hero 99163 Fetter 809 GotSkills_ID array length mismatch',(r,c)=>{r[1068].GotSkills_ID.pop();c[0].values.pop();}],
    [failure,(r,c)=>{r.push({...r[1068],heroId:46,endpointId:222});}],
    [failure,(r,c)=>{r.pop();}],
    ['Third 65 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{r[1197]=structuredClone(r[1196]);}],
    ['Third 65 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{[r[1068],r[1070]]=[r[1070],r[1068]];}],
    ['Third 65 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{
      assert.equal(r.length,1330);assert.equal(new Set(r.map(x=>x.endpointId)).size,1330);assert.deepEqual([r[1068].heroId,r[1068].heroFetterSlot,r[1068].endpointId],[99163,3,809]);
      const values=structuredClone(r[1068].GotSkills_ID);assert.deepEqual(values,[70090,70091,70092,70093,70094,70095,70096,70097,70098,70099]);
      r[1068]={...r[1068],endpointId:224,sourceRecordLocator:'data/configdata/ConfigDataHeroFetterInfo.json#/223'};assert.deepEqual([r[1068].heroId,r[1068].heroInformationId],[99163,99163]);
      assert.equal(r.length,1330);assert.equal(new Set(r.map(x=>x.endpointId)).size,1330);assert.deepEqual(r[1068].GotSkills_ID,values);
    }],
  ];
  for(const [diagnostic,mutate] of third45Cases){const d=original(detail),e=original(third45Proof);mutate(d.internalGotSkillsIds.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(third45Proof),pretty(e));verify([cli],baseOutput,diagnostic);}
  restore(detail);restore(third45Proof);
  const thirdOverlap=original(skillRelations);thirdOverlap.records[0].trackEndpointId=809;writeFileSync(fixture(skillRelations),pretty(thirdOverlap));verify([cli],baseOutput,'Third 65 Fetter 4–5 GotSkills_ID skill relation ownership overlap');restore(skillRelations);
  rmSync(fixture(third45Proof));verify(imported,oldPass);verify([cli],baseOutput,'Third 65 Fetter 4–5 GotSkills_ID proof missing');restore(third45Proof);
  const tail45Cases=[
    ['Hero 99229 Fetter 1139 GotSkills_ID frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator=c[2].sourceRecordLocator;}],
    ['Hero 99229 Fetter 1139 GotSkills_ID FK attribution mismatch',(r,c)=>{c[0].fetterReferenceLocator=c[2].fetterReferenceLocator;}],
    ['Hero 99229 Fetter 1139 GotSkills_ID owner attribution mismatch',(r,c)=>{r[1198].provenance=r[1200].provenance;}],
    ['Hero 99229 Fetter 1139 GotSkills_ID ordered value mismatch at 0',(r,c)=>{[r[1198].GotSkills_ID[0],r[1198].GotSkills_ID[1]]=[r[1198].GotSkills_ID[1],r[1198].GotSkills_ID[0]];[c[0].values[0].rawSkillId,c[0].values[1].rawSkillId]=r[1198].GotSkills_ID;}],
    ['Hero 99229 Fetter 1139 GotSkills_ID ordered value mismatch at 0',(r,c)=>{r[1198].GotSkills_ID[0]=c[0].values[0].rawSkillId=79999;}],
    ['Hero 99229 Fetter 1139 GotSkills_ID value type mismatch',(r,c)=>{r[1198].GotSkills_ID[0]=c[0].values[0].rawSkillId='70090';}],
    ['Hero 99229 Fetter 1139 GotSkills_ID array length mismatch',(r,c)=>{r[1198].GotSkills_ID.pop();c[0].values.pop();}],
    [failure,(r,c)=>{r.push({...r[1198],heroId:46,endpointId:224});}],
    [failure,(r,c)=>{r.pop();}],
    ['Final 58 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{r[1313]=structuredClone(r[1312]);}],
    ['Final 58 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{[r[1198],r[1200]]=[r[1200],r[1198]];}],
    ['Final 58 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{
      assert.equal(r.length,1330);assert.equal(new Set(r.map(x=>x.endpointId)).size,1330);assert.deepEqual([r[1198].heroId,r[1198].heroFetterSlot,r[1198].endpointId],[99229,3,1139]);
      const values=structuredClone(r[1198].GotSkills_ID);assert.deepEqual(values,[70090,70091,70092,70093,70094,70095,70096,70097,70098,70099]);
      r[1198]={...r[1198],endpointId:224,sourceRecordLocator:'data/configdata/ConfigDataHeroFetterInfo.json#/223'};assert.deepEqual([r[1198].heroId,r[1198].heroInformationId],[99229,99229]);
      assert.equal(r.length,1330);assert.equal(new Set(r.map(x=>x.endpointId)).size,1330);assert.deepEqual(r[1198].GotSkills_ID,values);
    }],
  ];
  for(const [diagnostic,mutate] of tail45Cases){const d=original(detail),e=original(tail45Proof);mutate(d.internalGotSkillsIds.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(tail45Proof),pretty(e));verify([cli],baseOutput,diagnostic);}
  restore(detail);restore(tail45Proof);
  const tailOverlap=original(skillRelations);tailOverlap.records[0].trackEndpointId=1139;writeFileSync(fixture(skillRelations),pretty(tailOverlap));verify([cli],baseOutput,'Final 58 Fetter 4–5 GotSkills_ID skill relation ownership overlap');restore(skillRelations);
  rmSync(fixture(tail45Proof));verify(imported,oldPass);verify([cli],baseOutput,'Final 58 Fetter 4–5 GotSkills_ID proof missing');restore(tail45Proof);
  const lance45Cases=[
    ['Hero 16 Fetter 74 GotSkills_ID frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/133';}],
    ['Hero 16 Fetter 74 GotSkills_ID FK evidence attribution mismatch',(r,c)=>{c[0].fetterReferenceLocator='data/configdata/ConfigDataHeroInformationInfo.json#/15/HeroFetters_ID/4';}],
    ['Hero 16 Fetter 74 GotSkills_ID owner attribution mismatch',(r,c)=>{r[1328].provenance=r[1329].provenance;}],
    ['Hero 16 Fetter 74 GotSkills_ID ordered value mismatch at 0',(r,c)=>{r[1328].GotSkills_ID[0]=c[0].values[0].rawSkillId=79999;}],
    ['Hero 16 Fetter 4–5 GotSkills_ID claim set or order mismatch',(r,c)=>{c[0].heroFetterSlot=4;}],
    ['Lance Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{r[1329]=structuredClone(r[1328]);}],
    [failure,(r,c)=>{r.pop();}],
  ];
  for(const [diagnostic,mutate] of lance45Cases){const d=original(detail),e=original(lance45Proof);mutate(d.internalGotSkillsIds.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(lance45Proof),pretty(e));verify([cli],baseOutput,diagnostic);}
  restore(detail);restore(lance45Proof);
  rmSync(fixture(lance45Proof));verify(imported,oldPass);verify([cli],baseOutput,'Hero 16 Fetter 4–5 GotSkills_ID proof missing');restore(lance45Proof);
  const shared45Cases=[
    ['Hero 28 Fetter 134 GotSkills_ID primary HeroInformation attribution mismatch',(r,c)=>{c[2].primary=structuredClone(c[2].peer);}],
    ['Hero 28 Fetter 134 GotSkills_ID frozen physical row mismatch',(r,c)=>{c[2].sourceRecordLocator=c[6].sourceRecordLocator;}],
    ['Hero 28 Fetter 134 GotSkills_ID peer HeroInformation attribution mismatch',(r,c)=>{c[2].peer=structuredClone(c[2].primary);}],
    ['Hero 28 Fetter 134 GotSkills_ID owner attribution mismatch',(r,c)=>{r[1316].provenance=r[1320].provenance;}],
    ['Shared 7 Fetter 4–5 GotSkills_ID claim set or order mismatch',(r,c)=>{c[2].heroFetterSlot=4;}],
    ['Hero 28 Fetter 134 GotSkills_ID ordered value mismatch at 0',(r,c)=>{r[1316].GotSkills_ID[0]=c[2].values[0].rawSkillId=79999;}],
    ['Shared 7 Fetter 4–5 GotSkills_ID endpoint set or order mismatch',(r,c)=>{r[1327]=structuredClone(r[1326]);}],
    [failure,(r,c)=>{assert.deepEqual([r[1327].heroId,r[1327].heroFetterSlot,r[1327].endpointId],[99248,4,1235]);r.splice(1327,1);}],
    [failure,(r,c)=>{r.push({...r[1316],endpointId:224,sourceRecordLocator:'data/configdata/ConfigDataHeroFetterInfo.json#/223'});}],
  ];
  for(const [diagnostic,mutate] of shared45Cases){const d=original(detail),e=original(shared45Proof);mutate(d.internalGotSkillsIds.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(shared45Proof),pretty(e));verify([cli],baseOutput,diagnostic);}
  restore(detail);restore(shared45Proof);
  rmSync(fixture(shared45Proof));verify(imported,oldPass);verify([cli],baseOutput,'Shared 7 Fetter 4–5 GotSkills_ID proof missing');restore(shared45Proof);
  const sharedCases=[
    ['Hero 28 Fetter 131 GotSkills_ID primary HeroInformation attribution mismatch',(r,c)=>{c[3].primary=structuredClone(c[3].peer);}],
    ['Hero 28 Fetter 133 GotSkills_ID frozen physical row mismatch',(r,c)=>{c[5].sourceRecordLocator=c[11].sourceRecordLocator;}],
    ['Hero 28 Fetter 133 GotSkills_ID peer HeroInformation attribution mismatch',(r,c)=>{c[5].peer=structuredClone(c[5].primary);}],
    ['Hero 28 Fetter 133 GotSkills_ID ordered value mismatch at 0',(r,c)=>{r[779].GotSkills_ID[0]=c[5].values[0].rawSkillId=99999;}],
    ['Shared 5 Fetter 1–3 GotSkills_ID endpoint set or order mismatch',(r,c)=>{r[788]=structuredClone(r[787]);}],
  ];
  for(const [diagnostic,mutate] of sharedCases){const d=original(detail),e=original(sharedGotProof);mutate(d.internalGotSkillsIds.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(sharedGotProof),pretty(e));verify([cli],baseOutput,diagnostic);}
  restore(detail);restore(sharedGotProof);
  const sharedFinalCases=[
    ['Hero 99228 Fetter 1131 GotSkills_ID primary HeroInformation attribution mismatch',(r,c)=>{c[0].primary=structuredClone(c[0].peer);}],
    ['Hero 99228 Fetter 1133 GotSkills_ID frozen physical row mismatch',(r,c)=>{c[2].sourceRecordLocator=c[5].sourceRecordLocator;}],
    ['Hero 99248 Fetter 1231 GotSkills_ID peer HeroInformation attribution mismatch',(r,c)=>{c[3].peer=structuredClone(c[3].primary);}],
    ['Hero 99228 Fetter 1132 GotSkills_ID ordered value mismatch at 1',(r,c)=>{r[790].GotSkills_ID[1]=c[1].values[1].rawSkillId=70071;}],
    ['Shared 2 Fetter 1–3 GotSkills_ID endpoint set or order mismatch',(r,c)=>{r[794]=structuredClone(r[793]);}],
  ];
  for(const [diagnostic,mutate] of sharedFinalCases){const d=original(detail),e=original(sharedFinalProof);mutate(d.internalGotSkillsIds.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(sharedFinalProof),pretty(e));verify([cli],baseOutput,diagnostic);}
  restore(detail);restore(sharedFinalProof);
  const lanceCases=[
    ['Hero 16 Fetter 71 GotSkills_ID frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/130';}],
    ['Hero 16 Fetter 71 GotSkills_ID FK evidence attribution mismatch',(r,c)=>{c[0].heroInfoProvenance=lanceGoldProof+'#/information';}],
    ['Hero 16 Fetter 72 GotSkills_ID FK evidence attribution mismatch',(r,c)=>{c[1].heroInformationId=15;}],
    ['Hero 16 Fetter 72 GotSkills_ID ordered value mismatch at 1',(r,c)=>{r[796].GotSkills_ID[1]=c[1].values[1].rawSkillId=70071;}],
    ['Lance Fetter 1–3 GotSkills_ID endpoint set or order mismatch',(r,c)=>{r[797]=structuredClone(r[796]);}],
  ];
  for(const [diagnostic,mutate] of lanceCases){const d=original(detail),e=original(lanceGotProof);mutate(d.internalGotSkillsIds.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(lanceGotProof),pretty(e));verify([cli],baseOutput,diagnostic);}
  restore(detail);restore(lanceGotProof);
  rmSync(fixture(lanceGotProof));verify([cli],baseOutput,'Hero 16 Fetter 1–3 GotSkills_ID proof missing');restore(lanceGotProof);
  rmSync(fixture(sharedFinalProof));verify([cli],baseOutput,'Shared 2 Fetter 1–3 GotSkills_ID proof missing');restore(sharedFinalProof);
  rmSync(fixture(sharedGotProof));verify([cli],baseOutput,'Shared 5 Fetter 1–3 GotSkills_ID proof missing');restore(sharedGotProof);
  const completionCases=[
    ['Hero 3 Fetter 9 CompletionConditions Mission ID mismatch at 1',(r,c)=>{r[3].CompletionConditions[1].Parm1=c[3].values[1].value.Parm1=5004;c[3].values[1].mission={id:5004,sourceLocator:'data/configdata/ConfigDataMissionInfo.json#/321'};}],
    ['Hero 3 Fetter 9 CompletionConditions Mission physical locator mismatch at 1',(r,c)=>{c[3].values[1].mission.sourceLocator='data/configdata/ConfigDataMissionInfo.json#/321';}],
    ['Hero 3 Fetter 9 CompletionConditions FK attribution mismatch',(r,c)=>{c[3].fetterReferenceLocator='data/configdata/ConfigDataHeroInformationInfo.json#/4/HeroFetters_ID/3';}],
    ['Hero 3 Fetter 9 CompletionConditions frozen physical row mismatch',(r,c)=>{c[3].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/18';}],
    ['Hero 3 Fetter 9 CompletionConditions ordered condition mismatch at 0',(r,c)=>{[r[3].CompletionConditions[0],r[3].CompletionConditions[1]]=[r[3].CompletionConditions[1],r[3].CompletionConditions[0]];}],
    ['Hero 3 Fetter 9 CompletionConditions condition keys mismatch at 1',(r,c)=>{r[3].CompletionConditions[1].Parm2=0;}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{const i=r.findIndex(x=>x.heroId===9&&x.heroFetterSlot===4&&x.endpointId===40);assert.equal(i,24);r.splice(i,1);}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{r[24]=structuredClone(r[23]);}],
  ];
  for(const [diagnostic,mutate] of completionCases){const d=original(detail),e=original(completionProof);mutate(d.internalCompletionConditions.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(completionProof),pretty(e));verify([cli],completionPrefix,diagnostic);}
  restore(detail);restore(completionProof);
  {const d=original(detail);d.records[8].endpointId=6;d.records[8].fields.CompletionConditions=structuredClone(d.internalCompletionConditions.records[0].CompletionConditions);writeFileSync(fixture(detail),pretty(d));verify([cli],'','Fetter internalCompletionConditions inline ownership overlap');restore(detail);}
  rmSync(fixture(completionProof));verify(imported,oldPass);verify([cli],completionPrefix,'Fetter internalCompletionConditions proof missing');restore(completionProof);

  // Frozen HeroInfo 46@45 → HeroInformation 46@46, slot 0 → Fetter 221@220.
  // It is outside the usable roster even after all seven shared owners are admitted.
  function replaceWithUnregisteredOwner(rows, index) {
    const length = rows.length;
    assert.equal(rows[index].heroFetterSlot, 0);
    assert(!rows.some(row => row.endpointId === 221));
    assert.equal(new Set(rows.map(row => row.endpointId)).size, length);
    rows[index].heroId = 46;
    rows[index].endpointId = 221;
    assert.equal(rows.length, length);
    assert.equal(new Set(rows.map(row => row.endpointId)).size, length);
  }
  const batchCases=[
    ['Hero 6 Fetter 24 CompletionConditions Mission ID mismatch at 1',(r,c)=>{r[28].CompletionConditions[1].Parm1=c[3].values[1].value.Parm1=5016;c[3].values[1].mission={id:5016,sourceLocator:'data/configdata/ConfigDataMissionInfo.json#/333'};}],
    ['Hero 6 Fetter 24 CompletionConditions Mission physical locator mismatch at 1',(r,c)=>{c[3].values[1].mission.sourceLocator='data/configdata/ConfigDataMissionInfo.json#/333';}],
    ['Hero 6 Fetter 21 CompletionConditions frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/30';}],
    ['Hero 6 Fetter 21 CompletionConditions owner attribution mismatch',(r,c)=>{r[25].provenance=batchCompletionProof+'#/records/5';}],
    ['Hero 6 Fetter 22 CompletionConditions ordered condition mismatch at 0',(r,c)=>{[r[26].CompletionConditions[0],r[26].CompletionConditions[1]]=[r[26].CompletionConditions[1],r[26].CompletionConditions[0]];}],
    ['Hero 6 Fetter 22 CompletionConditions condition keys mismatch at 1',(r,c)=>{r[26].CompletionConditions[1].Parm2=0;}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{const i=r.findIndex(x=>x.heroId===79&&x.heroFetterSlot===4&&x.endpointId===390);assert.equal(i,349);r.splice(i,1);}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{r[349]=structuredClone(r[348]);}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{[r[25],r[26]]=[r[26],r[25]];}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',r => replaceWithUnregisteredOwner(r,25)],
  ];
  for(const [diagnostic,mutate] of batchCases){const d=original(detail),e=original(batchCompletionProof);mutate(d.internalCompletionConditions.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(batchCompletionProof),pretty(e));const early=diagnostic==='Fetter internalCompletionConditions endpoint set or order mismatch';verify([cli],completionPrefix+(early?'':pilotCompletionPass),diagnostic);}
  restore(detail);restore(batchCompletionProof);
  rmSync(fixture(batchCompletionProof));verify(imported,oldPass);verify([cli],completionPrefix+pilotCompletionPass,'First 65 Fetter 1–5 internal CompletionConditions proof missing');restore(batchCompletionProof);
  {
    const oldCwd=process.cwd(),log=console.log;let auth;
    try{process.chdir(cwd);console.log=()=>{};auth=await validateInternalGold();}finally{console.log=log;process.chdir(oldCwd);}
    const d=original(detail),e=original(batchCompletionProof),row=d.internalCompletionConditions.records[349],claim=e.records[324];assert.deepEqual([row.heroId,row.heroFetterSlot,row.endpointId],[79,4,390]);
    const path=claim.heroInfoProvenance.split('#')[0];
    for(const [which,message] of [['heroInfo','Hero 79 Fetter 390 CompletionConditions HeroInfo physical row mismatch'],['heroInformation','Hero 79 Fetter 390 CompletionConditions HeroInformation physical row mismatch']]){
      const copy=structuredClone(auth),entry=copy.sources[path][which].find(x=>x.ID===79);assert(entry);entry.recordIndex=which==='heroInfo'?79:77;
      assert.throws(()=>validateBatchCompletionRow(324,row,claim,copy),e=>e.message===message);
    }
    validateBatchCompletionRow(324,row,claim,auth);
  }


  const nextCases=[
    ['Hero 80 Fetter 394 CompletionConditions Mission ID mismatch at 1',(r,c)=>{r[353].CompletionConditions[1].Parm1=c[3].values[1].value.Parm1=5312;c[3].values[1].mission={id:5312,sourceLocator:'data/configdata/ConfigDataMissionInfo.json#/629'};}],
    ['Hero 80 Fetter 394 CompletionConditions Mission physical locator mismatch at 1',(r,c)=>{c[3].values[1].mission.sourceLocator='data/configdata/ConfigDataMissionInfo.json#/629';}],
    ['Hero 80 Fetter 391 CompletionConditions frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/395';}],
    ['Hero 80 Fetter 391 CompletionConditions owner attribution mismatch',(r,c)=>{r[350].provenance=nextCompletionProof+'#/records/5';}],
    ['Hero 80 Fetter 394 CompletionConditions FK attribution mismatch',(r,c)=>{c[3].fetterReferenceLocator='data/configdata/ConfigDataHeroInformationInfo.json#/81/HeroFetters_ID/3';}],
    ['Hero 80 Fetter 392 CompletionConditions ordered condition mismatch at 0',(r,c)=>{[r[351].CompletionConditions[0],r[351].CompletionConditions[1]]=[r[351].CompletionConditions[1],r[351].CompletionConditions[0]];}],
    ['Hero 80 Fetter 392 CompletionConditions condition keys mismatch at 1',(r,c)=>{r[351].CompletionConditions[1].Parm2=0;}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{const i=r.findIndex(x=>x.heroId===99162&&x.heroFetterSlot===4&&x.endpointId===805);assert.equal(i,674);r.splice(i,1);}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{r[674]=structuredClone(r[673]);}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{[r[350],r[351]]=[r[351],r[350]];}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',r => replaceWithUnregisteredOwner(r,350)]
  ];
  for(const [diagnostic,mutate] of nextCases){const d=original(detail),e=original(nextCompletionProof);mutate(d.internalCompletionConditions.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(nextCompletionProof),pretty(e));const early=diagnostic==='Fetter internalCompletionConditions endpoint set or order mismatch';verify([cli],completionPrefix+(early?'':pilotCompletionPass+batchCompletionPass),diagnostic);}
  restore(detail);restore(nextCompletionProof);
  rmSync(fixture(nextCompletionProof));verify(imported,oldPass);verify([cli],completionPrefix+pilotCompletionPass+batchCompletionPass,'Second 65 Fetter 1–5 internal CompletionConditions proof missing');restore(nextCompletionProof);
  {
    const oldCwd=process.cwd(),log=console.log;let auth;
    try{process.chdir(cwd);console.log=()=>{};auth=await validateInternalGold();}finally{console.log=log;process.chdir(oldCwd);}
    const d=original(detail),e=original(nextCompletionProof),row=d.internalCompletionConditions.records[674],claim=e.records[324];assert.deepEqual([row.heroId,row.heroFetterSlot,row.endpointId],[99162,4,805]);const path=claim.heroInfoProvenance.split('#')[0];
    for(const [which,value,message] of [['heroInfo',163,'Hero 99162 Fetter 805 CompletionConditions HeroInfo physical row mismatch'],['heroInformation',144,'Hero 99162 Fetter 805 CompletionConditions HeroInformation physical row mismatch']]){
      const copy=structuredClone(auth),entry=copy.nextSources[path][which].find(x=>x.ID===99162);assert(entry);entry.recordIndex=value;assert.throws(()=>validateNextCompletionRow(324,row,claim,copy),e=>e.message===message);
    }
    validateNextCompletionRow(324,row,claim,auth);
  }

  const thirdCases=[
    ['Hero 99163 Fetter 809 CompletionConditions Mission ID mismatch at 1',(r,c)=>{r[678].CompletionConditions[1].Parm1=c[3].values[1].value.Parm1=5644;c[3].values[1].mission={id:5644,sourceLocator:'data/configdata/ConfigDataMissionInfo.json#/961'};}],
    ['Hero 99163 Fetter 809 CompletionConditions Mission physical locator mismatch at 1',(r,c)=>{c[3].values[1].mission.sourceLocator='data/configdata/ConfigDataMissionInfo.json#/961';}],
    ['Hero 99163 Fetter 806 CompletionConditions frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/810';}],
    ['Hero 99163 Fetter 806 CompletionConditions owner attribution mismatch',(r,c)=>{r[675].provenance=thirdCompletionProof+'#/records/5';}],
    ['Hero 99163 Fetter 809 CompletionConditions FK attribution mismatch',(r,c)=>{c[3].fetterReferenceLocator='data/configdata/ConfigDataHeroInformationInfo.json#/165/HeroFetters_ID/3';}],
    ['Hero 99163 Fetter 807 CompletionConditions ordered condition mismatch at 0',(r,c)=>{[r[676].CompletionConditions[0],r[676].CompletionConditions[1]]=[r[676].CompletionConditions[1],r[676].CompletionConditions[0]];}],
    ['Hero 99163 Fetter 807 CompletionConditions condition keys mismatch at 1',(r,c)=>{r[676].CompletionConditions[1].Parm2=0;}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{const i=r.findIndex(x=>x.heroId===99227&&x.heroFetterSlot===4&&x.endpointId===1130);assert.equal(i,999);r.splice(i,1);}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{r[999]=structuredClone(r[998]);}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{[r[675],r[676]]=[r[676],r[675]];}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',r => replaceWithUnregisteredOwner(r,675)]
  ];
  for(const [diagnostic,mutate] of thirdCases){const d=original(detail),e=original(thirdCompletionProof);mutate(d.internalCompletionConditions.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(thirdCompletionProof),pretty(e));const early=diagnostic==='Fetter internalCompletionConditions endpoint set or order mismatch';verify([cli],completionPrefix+(early?'':pilotCompletionPass+batchCompletionPass+nextCompletionPass),diagnostic);}
  restore(detail);restore(thirdCompletionProof);
  rmSync(fixture(thirdCompletionProof));verify(imported,oldPass);verify([cli],completionPrefix+pilotCompletionPass+batchCompletionPass+nextCompletionPass,'Third 65 Fetter 1–5 internal CompletionConditions proof missing');restore(thirdCompletionProof);
  {
    const oldCwd=process.cwd(),log=console.log;let auth;
    try{process.chdir(cwd);console.log=()=>{};auth=await validateInternalGold();}finally{console.log=log;process.chdir(oldCwd);}
    const d=original(detail),e=original(thirdCompletionProof),row=d.internalCompletionConditions.records[999],claim=e.records[324];assert.deepEqual([row.heroId,row.heroFetterSlot,row.endpointId],[99227,4,1130]);const path=claim.heroInfoProvenance.split('#')[0];
    for(const [which,value,message] of [['heroInfo',228,'Hero 99227 Fetter 1130 CompletionConditions HeroInfo physical row mismatch'],['heroInformation',209,'Hero 99227 Fetter 1130 CompletionConditions HeroInformation physical row mismatch']]){
      const copy=structuredClone(auth),entry=copy.thirdSources[path][which].find(x=>x.ID===99227);assert(entry);entry.recordIndex=value;assert.throws(()=>validateThirdCompletionRow(324,row,claim,copy),e=>e.message===message);
    }
    validateThirdCompletionRow(324,row,claim,auth);
  }

  const finalCases=[
    ['Hero 99229 Fetter 1139 CompletionConditions Mission ID mismatch at 1',(r,c)=>{r[1003].CompletionConditions[1].Parm1=c[3].values[1].value.Parm1=6027;c[3].values[1].mission={id:6027,sourceLocator:'data/configdata/ConfigDataMissionInfo.json#/1329'};}],
    ['Hero 99229 Fetter 1139 CompletionConditions Mission physical locator mismatch at 1',(r,c)=>{c[3].values[1].mission.sourceLocator='data/configdata/ConfigDataMissionInfo.json#/1329';}],
    ['Hero 99229 Fetter 1136 CompletionConditions frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/1140';}],
    ['Hero 99229 Fetter 1136 CompletionConditions owner attribution mismatch',(r,c)=>{r[1000].provenance=finalCompletionProof+'#/records/5';}],
    ['Hero 99229 Fetter 1139 CompletionConditions FK attribution mismatch',(r,c)=>{c[3].fetterReferenceLocator='data/configdata/ConfigDataHeroInformationInfo.json#/232/HeroFetters_ID/3';}],
    ['Hero 99229 Fetter 1137 CompletionConditions ordered condition mismatch at 0',(r,c)=>{[r[1001].CompletionConditions[0],r[1001].CompletionConditions[1]]=[r[1001].CompletionConditions[1],r[1001].CompletionConditions[0]];}],
    ['Hero 99229 Fetter 1137 CompletionConditions condition keys mismatch at 1',(r,c)=>{r[1001].CompletionConditions[1].Parm2=0;}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{assert.deepEqual([r[1289].heroId,r[1289].endpointId],[99287,1430]);r.splice(1289,1);}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{r[1289]=structuredClone(r[1288]);}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',(r,c)=>{[r[1000],r[1001]]=[r[1001],r[1000]];}],
    ['Fetter internalCompletionConditions endpoint set or order mismatch',r => replaceWithUnregisteredOwner(r,1000)]
  ];
  for(const [diagnostic,mutate] of finalCases){const d=original(detail),e=original(finalCompletionProof);mutate(d.internalCompletionConditions.records,e.records);writeFileSync(fixture(detail),pretty(d));writeFileSync(fixture(finalCompletionProof),pretty(e));const early=diagnostic==='Fetter internalCompletionConditions endpoint set or order mismatch';verify([cli],completionPrefix+(early?'':pilotCompletionPass+batchCompletionPass+nextCompletionPass+thirdCompletionPass),diagnostic);}
  restore(detail);restore(finalCompletionProof);
  rmSync(fixture(finalCompletionProof));verify(imported,oldPass);verify([cli],completionPrefix+pilotCompletionPass+batchCompletionPass+nextCompletionPass+thirdCompletionPass,'Final 58 Fetter 1–5 internal CompletionConditions proof missing');restore(finalCompletionProof);
  {
    const oldCwd=process.cwd(),log=console.log;let auth;
    try{process.chdir(cwd);console.log=()=>{};auth=await validateInternalGold();}finally{console.log=log;process.chdir(oldCwd);}
    const d=original(detail),e=original(finalCompletionProof),row=d.internalCompletionConditions.records[1289],claim=e.records[289];assert.deepEqual([row.heroId,row.heroFetterSlot,row.endpointId],[99287,4,1430]);const path=claim.heroInfoProvenance.split('#')[0];
    for(const [which,value,message] of [['heroInfo',290,'Hero 99287 Fetter 1430 CompletionConditions HeroInfo physical row mismatch'],['heroInformation',269,'Hero 99287 Fetter 1430 CompletionConditions HeroInformation physical row mismatch']]){
      const copy=structuredClone(auth),entry=copy.finalSources[path][which].find(x=>x.ID===99287);assert(entry);entry.recordIndex=value;assert.throws(()=>validateFinalCompletionRow(289,row,claim,copy),e=>e.message===message);
    }
    validateFinalCompletionRow(289,row,claim,auth);
  }

  const setMismatch = 'Fetter internalCompletionConditions endpoint set or order mismatch';
  const sharedCompletionCases = [
    ['Hero 28 Fetter 134 CompletionConditions peer same-slot attribution mismatch', (r,c) => {
      assert.deepEqual([c[8].peer.ID,c[8].peer.recordIndex,c[8].endpointId], [50,50,134]);
      assert.equal(c[8].peer.fetterReferenceLocator, 'data/configdata/ConfigDataHeroInformationInfo.json#/50/HeroFetters_ID/3');
      c[8].peer.fetterReferenceLocator = 'data/configdata/ConfigDataHeroInformationInfo.json#/50/HeroFetters_ID/4';
    }],
    ['Hero 84 Fetter 411 CompletionConditions HeroInfo source locator mismatch', (r,c) => {
      assert.equal(c[15].heroInfoSourceLocator, 'data/configdata/ConfigDataHeroInfo.json#/82');
      c[15].heroInfoSourceLocator = 'data/configdata/ConfigDataHeroInfo.json#/84';
    }],
    ...[sharedGold + '#/records/3', sharedGold13 + '#/records/5'].map(pointer =>
      ['Hero 28 Fetter 134 CompletionConditions Gold record attribution mismatch', (r,c) => {
        assert.equal(c[8].sharedGoldProvenance, sharedGold + '#/records/2');
        c[8].sharedGoldProvenance = pointer;
      }]),
    ['Hero 28 Fetter 134 CompletionConditions primary HeroInformation attribution mismatch', (r,c) => {
      c[8].primary = structuredClone(c[8].peer);
    }],
    ['Hero 84 Fetter 411 CompletionConditions peer HeroInformation attribution mismatch', (r,c) => {
      c[15].peer.sourceRecordLocator = c[15].primary.sourceRecordLocator;
    }],
    ['Hero 1 Fetter 2 CompletionConditions array length mismatch', (r,c) => {
      r[1291].CompletionConditions.push(structuredClone(r[1296].CompletionConditions[1]));
      const extra = structuredClone(c[6].values[1]);
      extra.sourceLocator = c[1].sourceRecordLocator + '/CompletionConditions/1';
      c[1].values.push(extra);
    }],
    ['Hero 1 Fetter 1 CompletionConditions condition value mismatch at 0', (r,c) => {
      r[1290].CompletionConditions[0].Parm2 = c[0].values[0].value.Parm2 = 5;
    }],
    ['Hero 28 Fetter 132 CompletionConditions Mission ID mismatch at 1', (r,c) => {
      assert.equal(c[6].values[1].mission.id, 5101);
      r[1296].CompletionConditions[1].Parm1 = c[6].values[1].value.Parm1 = 5102;
      c[6].values[1].mission = structuredClone(c[7].values[1].mission);
    }],
    ['Hero 28 Fetter 132 CompletionConditions Mission physical locator mismatch at 1', (r,c) => {
      c[6].values[1].mission.sourceLocator = 'data/configdata/ConfigDataMissionInfo.json#/419';
    }],
    ['Hero 28 Fetter 132 CompletionConditions ordered condition mismatch at 0', (r,c) => {
      r[1296].CompletionConditions.reverse();
      [c[6].values[0].value,c[6].values[1].value] = [c[6].values[1].value,c[6].values[0].value];
    }],
    ['Hero 28 Fetter 132 CompletionConditions condition keys mismatch at 1', (r,c) => {
      r[1296].CompletionConditions[1].Parm2 = c[6].values[1].value.Parm2 = 0;
    }],
    ['Hero 28 Fetter 132 CompletionConditions condition number type mismatch at 0', (r,c) => {
      r[1296].CompletionConditions[0].Parm2 = c[6].values[0].value.Parm2 = '10';
    }],
    ['Hero 28 Fetter 132 CompletionConditions source index mismatch at 1', (r,c) => { c[6].values[1].sourceArrayIndex = 0; }],
    ['Hero 28 Fetter 132 CompletionConditions owner attribution mismatch', r => { r[1296].provenance = sharedCompletionProof + '#/records/7'; }],
    ['Hero 28 Fetter 132 CompletionConditions frozen physical row mismatch', (r,c) => { c[6].sourceRecordLocator = c[7].sourceRecordLocator; }],
    [setMismatch, r => replaceWithUnregisteredOwner(r,1290)]
  ];
  for (const [diagnostic,mutate] of sharedCompletionCases) {
    const d = original(detail), e = original(sharedCompletionProof);
    mutate(d.internalCompletionConditions.records,e.records);
    writeFileSync(fixture(detail),pretty(d));
    writeFileSync(fixture(sharedCompletionProof),pretty(e));
    verify([cli], diagnostic === setMismatch ? completionPrefix : beforeSharedCompletion, diagnostic);
  }
  restore(detail);
  writeFileSync(fixture(sharedCompletionProof), JSON.stringify(original(sharedCompletionProof)));
  verify([cli],beforeSharedCompletion,'Shared 7 Fetter 1–5 internal CompletionConditions proof bytes mismatch');
  rmSync(fixture(sharedCompletionProof));
  verify(imported,oldPass);
  verify([cli],beforeSharedCompletion,'Shared 7 Fetter 1–5 internal CompletionConditions proof missing');
  restore(sharedCompletionProof);

  // Each direction starts with the unmodified owner and both original proofs.
  const lanceTail = {index:1329, file:lanceCompletionProof, claim:4, hero:16, id:75, mission:5056, row:373};
  const sharedTail = {index:1324, file:sharedCompletionProof, claim:34, hero:99248, id:1235, mission:6103, row:1405};
  for (const [target,opposite] of [[lanceTail,sharedTail],[sharedTail,lanceTail]]) {
    const {index,file,claim,hero,id} = target;
    const prefix = 'Hero ' + hero + ' Fetter ' + id + ' CompletionConditions ';
    const prior = target === lanceTail ? beforeLanceCompletion : beforeSharedCompletion;
    const other = original(opposite.file).records[opposite.claim];
    const anchor = original(detail).internalCompletionConditions.records[opposite.index];
    assert.equal(anchor.endpointId, opposite.id);
    assert.deepEqual(other.values[1].mission,
      {id:opposite.mission, sourceLocator:'data/configdata/ConfigDataMissionInfo.json#/' + opposite.row});
    for (const [diagnostic,mutate] of [
      [setMismatch, rows => { rows.splice(index,1); }],
      [setMismatch, rows => { rows[index] = structuredClone(rows[index - 1]); }],
      [prefix + 'frozen physical row mismatch', (_,c) => { c.sourceRecordLocator = other.sourceRecordLocator; }],
      [prefix + 'Mission ID mismatch at 1', (rows,c) => {
        rows[index].CompletionConditions[1].Parm1 = c.values[1].value.Parm1 = opposite.mission;
        c.values[1].mission = structuredClone(other.values[1].mission);
      }],
      [prefix + 'Mission physical locator mismatch at 1', (_,c) => {
        c.values[1].mission.sourceLocator = other.values[1].mission.sourceLocator;
      }]
    ]) {
      const d = original(detail), rows = d.internalCompletionConditions.records, proof = original(file);
      assert.deepEqual([rows[index].heroId,rows[index].endpointId,proof.records[claim].endpointId], [hero,id,id]);
      mutate(rows,proof.records[claim]);
      writeFileSync(fixture(detail),pretty(d));
      if (diagnostic !== setMismatch) writeFileSync(fixture(file),pretty(proof));
      else assert.deepEqual(readFileSync(fixture(file)),readFileSync(file));
      assert.deepEqual(rows.find(r => r.endpointId === opposite.id),anchor);
      assert.deepEqual(readFileSync(fixture(opposite.file)),readFileSync(opposite.file));
      verify([cli],diagnostic === setMismatch ? completionPrefix : prior,diagnostic);
      restore(detail);
      restore(file);
    }
  }

  const lanceCompletionCases = [
    ['Hero 16 Fetter 72 CompletionConditions FK evidence attribution mismatch', (_,c) => {
      c[1].heroInfoProvenance = lanceGoldProof + '#/information';
    }],
    ['Hero 16 Fetter 75 CompletionConditions FK evidence attribution mismatch', (_,c) => {
      c[4].fetterReferenceLocator = c[3].fetterReferenceLocator;
    }],
    ['Hero 16 Fetter 75 CompletionConditions gold owner attribution mismatch', (_,c) => {
      c[4].goldEndpointProvenance = lanceGoldProof + '#/endpoints/3';
    }],
    ['Hero 16 Fetter 75 CompletionConditions owner attribution mismatch', r => {
      r[1329].provenance = sharedCompletionProof + '#/records/34';
    }],
    ['Hero 16 Fetter 72 CompletionConditions ordered condition mismatch at 0', (r,c) => {
      r[1326].CompletionConditions.reverse();
      [c[1].values[0].value,c[1].values[1].value] = [c[1].values[1].value,c[1].values[0].value];
    }],
    ['Hero 16 Fetter 73 CompletionConditions condition keys mismatch at 1', (r,c) => {
      r[1327].CompletionConditions[1] = c[2].values[1].value = {Parm1:5054,ConditionType:2};
    }],
    ['Hero 16 Fetter 74 CompletionConditions condition number type mismatch at 0', (r,c) => {
      r[1328].CompletionConditions[0].Parm2 = c[3].values[0].value.Parm2 = '23';
    }],
    ['Hero 16 Fetter 75 CompletionConditions source index mismatch at 1', (_,c) => {
      c[4].values[1].sourceArrayIndex = 0;
    }]
  ];
  for (const [diagnostic,mutate] of lanceCompletionCases) {
    const d = original(detail), e = original(lanceCompletionProof);
    mutate(d.internalCompletionConditions.records,e.records);
    writeFileSync(fixture(detail),pretty(d));
    writeFileSync(fixture(lanceCompletionProof),pretty(e));
    verify([cli],beforeLanceCompletion,diagnostic);
  }
  restore(detail);
  writeFileSync(fixture(lanceCompletionProof),JSON.stringify(original(lanceCompletionProof)));
  verify([cli],beforeLanceCompletion,'Hero 16 Fetter 1–5 internal CompletionConditions proof bytes mismatch');
  rmSync(fixture(lanceCompletionProof));
  verify(imported,oldPass);
  verify([cli],beforeLanceCompletion,'Hero 16 Fetter 1–5 internal CompletionConditions proof missing');
  restore(lanceCompletionProof);

  // 1131 and 1231 were outsiders only before the shared slice was admitted.
  for (const size of [25,350,675,1000,1290]) {
    const historical = original(detail).internalReward.records.slice(0, size);
    assert.equal(historical.length, size);
    for (const id of [1131,1231]) assert(!historical.some(row => row.endpointId === id));
  }
  let final58Replacement;
  function substituteUnowned241(rows, index, hero, endpoint, endpointOnly = false) {
    const inline = original(detail).records;
    const matches = inline.filter(row => row.endpointId === 71);
    assert.equal(matches.length, 1);
    const lance = matches[0];
    assert.equal(lance, inline[5]);
    assert.equal(lance.heroId, 16);
    assert.equal(lance.sourceRecordLocator, 'data/configdata/ConfigDataHeroFetterInfo.json#/70');
    assert.equal(lance.provenance, 'evidence/source/bonds/hero16-fetter-gold.v1.json#/endpoints/0');
    assert.deepEqual(Object.keys(lance.fields), ['LevelUpGold','LevelUpMaterials']);
    assert(!Object.hasOwn(lance.fields, 'Reward'));
    // 71 was outside the accepted shared prefix only. The unreferenced 241
    // has the same frozen Reward and no HeroInformation owner.
    assert(!rows.slice(0,1325).some(r => r.endpointId === 71));
    assert.deepEqual([rows[1325].heroId,rows[1325].endpointId], [16,71]);
    assert(!inline.some(r => r.endpointId === 241));
    assert(!rows.some(r => r.endpointId === 241));
    const row = rows[index];
    assert.deepEqual([row.heroId,row.heroInformationId,row.heroFetterSlot,row.endpointId], [hero,hero,0,endpoint]);
    const originalValue = JSON.stringify(row.Reward);
    assert.deepEqual(row.Reward, [{GoodsType:2,Count:15}]);
    assert.equal(rows.length, 1330);
    assert.equal(new Set(rows.map(r => r.endpointId)).size, 1330);
    if (!endpointOnly) Object.assign(row, {heroId:null, heroInformationId:null});
    Object.assign(row, {endpointId:241, sourceRecordLocator:'data/configdata/ConfigDataHeroFetterInfo.json#/240'});
    assert.equal(rows.length, 1330);
    assert.equal(new Set(rows.map(r => r.endpointId)).size, 1330);
    assert.equal(JSON.stringify(row.Reward), originalValue);
    assert(!rows.some(r => inline.some(x => x.endpointId === r.endpointId && Object.hasOwn(x.fields ?? {}, 'Reward'))));
    if (endpointOnly) {
      assert.deepEqual([row.heroId,row.heroInformationId], [99229,99229]);
      assert(final58Replacement);
      assert.notEqual(JSON.stringify(rows), final58Replacement);
    } else if (index === 1000) {
      final58Replacement = JSON.stringify(rows);
    }
  }
  // Each Reward mutation starts from the original owner and the original proof.
  const rewardSet = 'Fetter internalReward endpoint set or order mismatch';
  const rewardPrefix = 'Hero 3 Fetter 6 Reward ';
  const rewardCases = [
    [rewardSet, rows => { assert.deepEqual([rows[24].heroId,rows[24].heroFetterSlot,rows[24].endpointId],[9,4,40]); rows.splice(24,1); }],
    [rewardSet, rows => { rows[1] = structuredClone(rows[0]); }],
    [rewardSet, rows => { [rows[0],rows[1]] = [rows[1],rows[0]]; }],
    [rewardSet, (_,claims) => { [claims[0],claims[1]] = [claims[1],claims[0]]; }],
    [rewardSet, rows => substituteUnowned241(rows, 0, 3, 6)],
    [rewardPrefix + 'FK evidence attribution mismatch', (_,claims) => {
      const fk = claims[0].heroInfoProvenance.split('#')[0];
      assert.equal(claims[0].heroInfoProvenance, fk + '#/heroInfo/0');
      assert.equal(claims[5].heroInfoProvenance, fk + '#/heroInfo/1');
      assert.deepEqual(original(fk).heroInfo.slice(0,2).map(h => [h.ID,h.recordIndex,h.HeroInformation_ID]), [[3,2,3],[4,3,4]]);
      claims[0].heroInfoProvenance = claims[5].heroInfoProvenance;
    }],
    [rewardPrefix + 'FK evidence attribution mismatch', (_,claims) => {
      claims[0].fetterReferenceLocator = claims[1].fetterReferenceLocator;
    }],
    [rewardPrefix + 'source index or locator mismatch', (_,claims) => { claims[0].values[0].sourceArrayIndex = 1; }],
    [rewardPrefix + 'source index or locator mismatch', (_,claims) => {
      claims[0].values[0].sourceLocator = claims[1].values[0].sourceLocator;
    }],
    [rewardPrefix + 'array length mismatch', rows => rows[0].Reward.pop()],
    [rewardPrefix + 'array length mismatch', (_,claims) => claims[0].values.push(structuredClone(claims[0].values[0]))],
  ];
  for (const [i,id,physical] of [[1,7,6],[5,11,10]]) {
    rewardCases.push([rewardPrefix + 'frozen physical row mismatch', (rows,claims) => {
      assert.deepEqual(rows[0].Reward, rows[i].Reward);
      assert.equal(claims[i].endpointId, id);
      assert.equal(claims[i].sourceRecordLocator, 'data/configdata/ConfigDataHeroFetterInfo.json#/' + physical);
      claims[0].sourceRecordLocator = claims[i].sourceRecordLocator;
    }]);
    rewardCases.push([rewardPrefix + 'owner attribution mismatch', rows => {
      assert.deepEqual(rows[0].Reward, rows[i].Reward);
      assert.equal(rows[i].provenance, rewardProof + '#/records/' + i);
      rows[0].provenance = rows[i].provenance;
    }]);
  }
  for (const [error,value] of [
    ['object keys', {GoodsType:2,Count:15,Id:0}],
    ['object keys', {Count:15,GoodsType:2}],
    ['object number type', {GoodsType:2,Count:'15'}],
    ['value', {GoodsType:2,Count:16}],
  ]) {
    rewardCases.push([rewardPrefix + error + ' mismatch at 0', (rows,claims) => {
      rows[0].Reward[0] = value;
      claims[0].values[0].value = value;
    }]);
  }
  for (const [diagnostic,mutate] of rewardCases) {
    const d = original(detail), e = original(rewardProof);
    mutate(d.internalReward.records, e.records);
    writeFileSync(fixture(detail), pretty(d));
    writeFileSync(fixture(rewardProof), pretty(e));
    verify([cli], beforeReward, diagnostic);
  }
  restore(rewardProof);
  {
    const d = original(detail), row = d.records[0];
    row.endpointId = 6;
    delete row.fields.GotSkills_ID;
    delete row.fields.CompletionConditions;
    assert.deepEqual(row.fields.Reward, d.internalReward.records[0].Reward);
    writeFileSync(fixture(detail), pretty(d));
    verify([cli], '', 'Fetter internalReward inline ownership overlap');
  }
  {
    const d = original(detail);
    delete d.internalReward;
    writeFileSync(fixture(detail), pretty(d));
    verify(imported, oldPass);
    verify([cli], beforeReward, 'Fetter internalReward section missing or invalid');
  }
  restore(detail);
  writeFileSync(fixture(rewardProof), JSON.stringify(original(rewardProof)));
  verify([cli], beforeReward, 'Fetter internalReward proof bytes mismatch');
  rmSync(fixture(rewardProof));
  verify(imported, oldPass);
  verify([cli], beforeReward, 'Fetter internalReward proof missing');
  restore(rewardProof);

  const first65Prefix = beforeReward + 'Heroes 3/4/5/7/9 Fetter 1–5 internal Reward: PASS (25 arrays; 25 raw objects; no publication)\n';
  const setError='Fetter internalReward endpoint set or order mismatch';
  const firstError='Hero 6 Fetter 21 Reward ';
  const first65Cases = [
    [setError,(r,e)=>{assert.deepEqual([r[349].heroId,r[349].heroFetterSlot,r[349].endpointId],[79,4,390]);r.splice(349,1);},'before'],
    [setError,(r,e)=>{r[26]=structuredClone(r[25]);},'before'],
    [setError,(r,e)=>{[r[25],r[26]]=[r[26],r[25]];},'before'],
    [setError,(r,e)=>{[e[0],e[1]]=[e[1],e[0]];},'after'],
    [setError,(r,e)=>{assert.deepEqual([r[0].heroId,r[0].heroFetterSlot,r[0].endpointId],[3,0,6]);r.splice(0,1);},'before'],
    [setError, rows => substituteUnowned241(rows, 25, 6, 21), 'before'],
    [firstError+'FK evidence attribution mismatch',(r,e)=>{e[0].heroInfoProvenance=e[5].heroInfoProvenance;},'after'],
    [firstError+'FK evidence attribution mismatch',(r,e)=>{e[0].fetterReferenceLocator=e[1].fetterReferenceLocator;},'after'],
    ['Hero 10 Fetter 41 Reward FK evidence attribution mismatch',(r,e)=>{e[10].heroInfoProvenance=e[15].heroInfoProvenance;},'after'],
    ['Hero 21 Fetter 96 Reward FK evidence attribution mismatch',(r,e)=>{const a=e.find(x=>x.heroId===21&&x.heroFetterSlot===0),b=e.find(x=>x.heroId===20&&x.heroFetterSlot===0);a.heroInfoProvenance=b.heroInfoProvenance;},'after'],
    [firstError+'frozen physical row mismatch',(r,e)=>{r[25].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/21';},'after'],
    [firstError+'source index or locator mismatch',(r,e)=>{e[0].values[0].sourceArrayIndex=1;},'after'],
    [firstError+'source index or locator mismatch',(r,e)=>{e[0].values[0].sourceLocator=e[1].values[0].sourceLocator;},'after'],
    [firstError+'array length mismatch',(r,e)=>{r[25].Reward.pop();},'after'],
    [firstError+'array length mismatch',(r,e)=>{e[0].values.push(structuredClone(e[0].values[0]));},'after'],
  ];
  for (const loc of [21,30,5]) first65Cases.push([firstError+'frozen physical row mismatch',(r,e)=>{e[0].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/'+loc;},'after']);
  for (const provenance of [first65RewardProof+'#/records/1',first65RewardProof+'#/records/5',rewardProof+'#/records/0'])
    first65Cases.push([firstError+'owner attribution mismatch',(r,e)=>{r[25].provenance=provenance;},'after']);
  for(const [kind,val] of [['object keys',{GoodsType:2,Count:15,Id:0}],['object keys',{Count:15,GoodsType:2}],['object number type',{GoodsType:2,Count:'15'}],['value',{GoodsType:2,Count:16}]])
    first65Cases.push([firstError+kind+' mismatch at 0',(r,e)=>{r[25].Reward[0]=val;e[0].values[0].value=val;},'after']);
  for(const [diagnostic,mutate,phase] of first65Cases){
    const d=original(detail),e=original(first65RewardProof);
    mutate(d.internalReward.records,e.records);
    writeFileSync(fixture(detail),pretty(d));
    writeFileSync(fixture(first65RewardProof),pretty(e));
    verify([cli],phase==='after'?first65Prefix:beforeReward,diagnostic);
  }
  restore(detail);restore(first65RewardProof);
  {
    const d=original(detail),row=d.records[0];
    row.endpointId=21;delete row.fields.GotSkills_ID;delete row.fields.CompletionConditions;
    writeFileSync(fixture(detail),pretty(d));
    verify([cli],'','Fetter internalReward inline ownership overlap');
  }
  restore(detail);
  writeFileSync(fixture(first65RewardProof),JSON.stringify(original(first65RewardProof)));
  verify([cli],first65Prefix,'First 65 Fetter 1–5 internal Reward proof bytes mismatch');
  rmSync(fixture(first65RewardProof));verify(imported,oldPass);
  verify([cli],first65Prefix,'First 65 Fetter 1–5 internal Reward proof missing');
  restore(first65RewardProof);
  {
    const text=readFileSync(cli,'utf8'), literal='8a869ba1be43feac9d77ec258a169d08a7995fc2ead1f11dffbcded16995bc41';
    assert.equal(text.split(literal).length,2);
    const copiedCli=fixture('tools/validate-hero15-fetter-raw-details.mjs');
    writeFileSync(copiedCli,text.replace(literal,'0'+literal.slice(1)));
    const result=run([copiedCli]);
    assert.equal(result.status,1);assert.equal(result.stdout,first65Prefix);
    assert.equal(result.stderr,'First 65 Fetter 1–5 internal Reward frozen tuple digest mismatch\n');
    copyFileSync(cli,copiedCli);
  }

  {
    const rows=original(detail).internalReward.records.slice(0,350);
    assert.equal(rows.length,350);
    assert.equal(rows.some(x=>x.endpointId===391),false);
    const changed=structuredClone(rows); Object.assign(changed[0],{heroId:80,heroInformationId:80,endpointId:391});
    assert.equal(new Set(changed.map(x=>x.endpointId)).size,350);
    assert.notDeepEqual(changed.map(x=>[x.heroId,x.heroFetterSlot,x.endpointId]),rows.map(x=>[x.heroId,x.heroFetterSlot,x.endpointId]));
  }
  const second65Prefix = first65Prefix + 'First 65 Fetter 1–5 internal Reward: PASS (325 arrays; 325 raw objects; no publication)\n';
  const secondSetError='Fetter internalReward endpoint set or order mismatch';
  const secondError='Hero 80 Fetter 391 Reward ';
  const second65Cases = [
    [secondSetError,(r,e)=>{assert.deepEqual([r[674].heroId,r[674].heroFetterSlot,r[674].endpointId],[99162,4,805]);r.splice(674,1);},'before'],
    [secondSetError,(r,e)=>{r[351]=structuredClone(r[350]);},'before'],
    [secondSetError,(r,e)=>{[r[350],r[351]]=[r[351],r[350]];},'before'],
    [secondSetError,(r,e)=>{[e[0],e[1]]=[e[1],e[0]];},'after'],
    [secondSetError,(r,e)=>{assert.deepEqual([r[0].heroId,r[0].heroFetterSlot,r[0].endpointId],[3,0,6]);r.splice(0,1);},'before'],
    [secondSetError, rows => substituteUnowned241(rows, 350, 80, 391), 'before'],
    [secondError+'FK evidence attribution mismatch',(r,e)=>{e[0].heroInfoProvenance=e[5].heroInfoProvenance;},'after'],
    [secondError+'FK evidence attribution mismatch',(r,e)=>{e[0].fetterReferenceLocator=e[1].fetterReferenceLocator;},'after'],
    ['Hero 80 Fetter 391 Reward FK evidence attribution mismatch',(r,e)=>{e[0].heroInfoProvenance=e[5].heroInfoProvenance;},'after'],
    ['Hero 80 Fetter 391 Reward FK evidence attribution mismatch',(r,e)=>{const a=e.find(x=>x.heroId===80&&x.heroFetterSlot===0),b=e.find(x=>x.heroId===105&&x.heroFetterSlot===0);a.heroInfoProvenance=b.heroInfoProvenance;},'after'],
    [secondError+'frozen physical row mismatch',(r,e)=>{r[350].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/391';},'after'],
    [secondError+'source index or locator mismatch',(r,e)=>{e[0].values[0].sourceArrayIndex=1;},'after'],
    [secondError+'source index or locator mismatch',(r,e)=>{e[0].values[0].sourceLocator=e[1].values[0].sourceLocator;},'after'],
    [secondError+'array length mismatch',(r,e)=>{r[350].Reward.pop();},'after'],
    [secondError+'array length mismatch',(r,e)=>{e[0].values.push(structuredClone(e[0].values[0]));},'after'],
  ];
  for (const loc of [391,395,515]) second65Cases.push([secondError+'frozen physical row mismatch',(r,e)=>{e[0].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/'+loc;},'after']);
  for (const provenance of [second65RewardProof+'#/records/1',second65RewardProof+'#/records/5',rewardProof+'#/records/0'])
    second65Cases.push([secondError+'owner attribution mismatch',(r,e)=>{r[350].provenance=provenance;},'after']);
  for(const [kind,val] of [['object keys',{GoodsType:2,Count:15,Id:0}],['object keys',{Count:15,GoodsType:2}],['object number type',{GoodsType:2,Count:'15'}],['value',{GoodsType:2,Count:16}]])
    second65Cases.push([secondError+kind+' mismatch at 0',(r,e)=>{r[350].Reward[0]=val;e[0].values[0].value=val;},'after']);
  for(const [diagnostic,mutate,phase] of second65Cases){
    const d=original(detail),e=original(second65RewardProof);
    mutate(d.internalReward.records,e.records);
    writeFileSync(fixture(detail),pretty(d));
    writeFileSync(fixture(second65RewardProof),pretty(e));
    verify([cli],phase==='after'?second65Prefix:beforeReward,diagnostic);
  }
  restore(detail);restore(second65RewardProof);
  {
    const d=original(detail),row=d.records[0];
    row.endpointId=391;delete row.fields.GotSkills_ID;delete row.fields.CompletionConditions;
    writeFileSync(fixture(detail),pretty(d));
    verify([cli],'','Fetter internalReward inline ownership overlap');
  }
  restore(detail);
  writeFileSync(fixture(second65RewardProof),JSON.stringify(original(second65RewardProof)));
  verify([cli],second65Prefix,'Second 65 Fetter 1–5 internal Reward proof bytes mismatch');
  rmSync(fixture(second65RewardProof));verify(imported,oldPass);
  verify([cli],second65Prefix,'Second 65 Fetter 1–5 internal Reward proof missing');
  restore(second65RewardProof);
  {
    const text=readFileSync(cli,'utf8'), literal='781f834da1e6056a0ef2127c9340d8c4805b299c1fe165466d520aa8ff58d3bb';
    assert.equal(text.split(literal).length,2);
    const copiedCli=fixture('tools/validate-hero15-fetter-raw-details.mjs');
    writeFileSync(copiedCli,text.replace(literal,'0'+literal.slice(1)));
    const result=run([copiedCli]);
    assert.equal(result.status,1);assert.equal(result.stdout,second65Prefix);
    assert.equal(result.stderr,'Second 65 Fetter 1–5 internal Reward frozen tuple digest mismatch\n');
    copyFileSync(cli,copiedCli);
  }

  {
    const rows=original(detail).internalReward.records.slice(0,675);
    assert.equal(rows.length,675); assert.equal(rows.some(x=>x.endpointId===806),false);
    const changed=structuredClone(rows);Object.assign(changed[0],{heroId:99163,heroInformationId:99163,endpointId:806});
    assert.equal(new Set(changed.map(x=>x.endpointId)).size,675);
    assert.notDeepEqual(changed.map(x=>[x.heroId,x.heroFetterSlot,x.endpointId]),rows.map(x=>[x.heroId,x.heroFetterSlot,x.endpointId]));
  }
  const third65Prefix = second65Prefix + 'Second 65 Fetter 1–5 internal Reward: PASS (325 arrays; 325 raw objects; no publication)\n';
  const thirdSetError='Fetter internalReward endpoint set or order mismatch';
  const thirdError='Hero 99163 Fetter 806 Reward ';
  const third65Cases = [
    [thirdSetError,(r,e)=>{assert.deepEqual([r[999].heroId,r[999].heroFetterSlot,r[999].endpointId],[99227,4,1130]);r.splice(999,1);},'before'],
    [thirdSetError,(r,e)=>{r[676]=structuredClone(r[675]);},'before'],
    [thirdSetError,(r,e)=>{[r[675],r[676]]=[r[676],r[675]];},'before'],
    [thirdSetError,(r,e)=>{[e[0],e[1]]=[e[1],e[0]];},'after'],
    [thirdSetError,(r,e)=>{assert.deepEqual([r[0].heroId,r[0].heroFetterSlot,r[0].endpointId],[3,0,6]);r.splice(0,1);},'before'],
    [thirdSetError, rows => substituteUnowned241(rows, 675, 99163, 806), 'before'],
    [thirdError+'FK evidence attribution mismatch',(r,e)=>{e[0].heroInfoProvenance=e[5].heroInfoProvenance;},'after'],
    [thirdError+'FK evidence attribution mismatch',(r,e)=>{e[0].fetterReferenceLocator=e[1].fetterReferenceLocator;},'after'],
    ['Hero 99163 Fetter 806 Reward FK evidence attribution mismatch',(r,e)=>{e[0].heroInfoProvenance=e[5].heroInfoProvenance;},'after'],
    ['Hero 99163 Fetter 806 Reward FK evidence attribution mismatch',(r,e)=>{const a=e.find(x=>x.heroId===99163&&x.heroFetterSlot===0),b=e.find(x=>x.heroId===99170&&x.heroFetterSlot===0);a.heroInfoProvenance=b.heroInfoProvenance;},'after'],
    [thirdError+'frozen physical row mismatch',(r,e)=>{r[675].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/806';},'after'],
    [thirdError+'source index or locator mismatch',(r,e)=>{e[0].values[0].sourceArrayIndex=1;},'after'],
    [thirdError+'source index or locator mismatch',(r,e)=>{e[0].values[0].sourceLocator=e[1].values[0].sourceLocator;},'after'],
    [thirdError+'array length mismatch',(r,e)=>{r[675].Reward.pop();},'after'],
    [thirdError+'array length mismatch',(r,e)=>{e[0].values.push(structuredClone(e[0].values[0]));},'after'],
  ];
  for (const loc of [806,810,840]) third65Cases.push([thirdError+'frozen physical row mismatch',(r,e)=>{e[0].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/'+loc;},'after']);
  for (const provenance of [third65RewardProof+'#/records/1',third65RewardProof+'#/records/5',rewardProof+'#/records/0'])
    third65Cases.push([thirdError+'owner attribution mismatch',(r,e)=>{r[675].provenance=provenance;},'after']);
  for(const [kind,val] of [['object keys',{GoodsType:2,Count:15,Id:0}],['object keys',{Count:15,GoodsType:2}],['object number type',{GoodsType:2,Count:'15'}],['value',{GoodsType:2,Count:16}]])
    third65Cases.push([thirdError+kind+' mismatch at 0',(r,e)=>{r[675].Reward[0]=val;e[0].values[0].value=val;},'after']);
  for(const [diagnostic,mutate,phase] of third65Cases){
    const d=original(detail),e=original(third65RewardProof);
    mutate(d.internalReward.records,e.records);
    writeFileSync(fixture(detail),pretty(d));
    writeFileSync(fixture(third65RewardProof),pretty(e));
    verify([cli],phase==='after'?third65Prefix:beforeReward,diagnostic);
  }
  restore(detail);restore(third65RewardProof);
  {
    const d=original(detail),row=d.records[0];
    row.endpointId=806;delete row.fields.GotSkills_ID;delete row.fields.CompletionConditions;
    writeFileSync(fixture(detail),pretty(d));
    verify([cli],'','Fetter internalReward inline ownership overlap');
  }
  restore(detail);
  writeFileSync(fixture(third65RewardProof),JSON.stringify(original(third65RewardProof)));
  verify([cli],third65Prefix,'Third 65 Fetter 1–5 internal Reward proof bytes mismatch');
  rmSync(fixture(third65RewardProof));verify(imported,oldPass);
  verify([cli],third65Prefix,'Third 65 Fetter 1–5 internal Reward proof missing');
  restore(third65RewardProof);
  {
    const text=readFileSync(cli,'utf8'), literal='bf57921461e7e77a734c5e85df7ec23ef9065898bbfb3b2a9584aa674bbe119d';
    assert.equal(text.split(literal).length,2);
    const copiedCli=fixture('tools/validate-hero15-fetter-raw-details.mjs');
    writeFileSync(copiedCli,text.replace(literal,'0'+literal.slice(1)));
    const result=run([copiedCli]);
    assert.equal(result.status,1);assert.equal(result.stdout,third65Prefix);
    assert.equal(result.stderr,'Third 65 Fetter 1–5 internal Reward frozen tuple digest mismatch\n');
    copyFileSync(cli,copiedCli);
  }

  {
    const rows=original(detail).internalReward.records.slice(0,1000);
    assert.equal(rows.length,1000); assert.equal(rows.some(x=>x.endpointId===1136),false);
    const changed=structuredClone(rows);Object.assign(changed[0],{heroId:99229,heroInformationId:99229,endpointId:1136});
    assert.equal(new Set(changed.map(x=>x.endpointId)).size,1000);
    assert.notDeepEqual(changed.map(x=>[x.heroId,x.heroFetterSlot,x.endpointId]),rows.map(x=>[x.heroId,x.heroFetterSlot,x.endpointId]));
  }
  const final58Prefix = third65Prefix + 'Third 65 Fetter 1–5 internal Reward: PASS (325 arrays; 325 raw objects; no publication)\n';
  const finalSetError='Fetter internalReward endpoint set or order mismatch';
  const finalError='Hero 99229 Fetter 1136 Reward ';
  const final58Cases = [
    [finalSetError,(r,e)=>{assert.deepEqual([r[1289].heroId,r[1289].heroFetterSlot,r[1289].endpointId],[99287,4,1430]);r.splice(1289,1);},'before'],
    [finalSetError,(r,e)=>{r[1001]=structuredClone(r[1000]);},'before'],
    [finalSetError,(r,e)=>{[r[1000],r[1001]]=[r[1001],r[1000]];},'before'],
    [finalSetError,(r,e)=>{[e[0],e[1]]=[e[1],e[0]];},'after'],
    [finalSetError,(r,e)=>{assert.deepEqual([r[0].heroId,r[0].heroFetterSlot,r[0].endpointId],[3,0,6]);r.splice(0,1);},'before'],
    [finalSetError, rows => substituteUnowned241(rows, 1000, 99229, 1136), 'before'],
    [finalSetError, rows => substituteUnowned241(rows, 1000, 99229, 1136, true), 'before'],
    [finalError+'FK evidence attribution mismatch',(r,e)=>{e[0].heroInfoProvenance=e[5].heroInfoProvenance;},'after'],
    [finalError+'FK evidence attribution mismatch',(r,e)=>{e[0].fetterReferenceLocator=e[1].fetterReferenceLocator;},'after'],
    ['Hero 99229 Fetter 1136 Reward FK evidence attribution mismatch',(r,e)=>{e[0].heroInfoProvenance=e[5].heroInfoProvenance;},'after'],
    ['Hero 99229 Fetter 1136 Reward FK evidence attribution mismatch',(r,e)=>{const a=e.find(x=>x.heroId===99229&&x.heroFetterSlot===0),b=e.find(x=>x.heroId===99270&&x.heroFetterSlot===0);a.heroInfoProvenance=b.heroInfoProvenance;},'after'],
    [finalError+'frozen physical row mismatch',(r,e)=>{r[1000].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/1136';},'after'],
    [finalError+'FK evidence attribution mismatch',(r,e)=>{r[1000].heroInformationId=99230;},'after'],
    [finalError+'FK evidence attribution mismatch',(r,e)=>{e[0].heroInformationRecordIndex=232;},'after'],
    ['Hero 99270 Fetter 1341 Reward FK evidence attribution mismatch',(r,e)=>{assert.deepEqual([r[1200].heroId,r[1200].endpointId],[99270,1341]);e[200].heroInfoProvenance=e[0].heroInfoProvenance;},'after'],
    [finalError+'source index or locator mismatch',(r,e)=>{e[0].values[0].sourceArrayIndex=1;},'after'],
    [finalError+'source index or locator mismatch',(r,e)=>{e[0].values[0].sourceLocator=e[1].values[0].sourceLocator;},'after'],
    [finalError+'array length mismatch',(r,e)=>{r[1000].Reward.pop();},'after'],
    [finalError+'array length mismatch',(r,e)=>{e[0].values.push(structuredClone(e[0].values[0]));},'after'],
  ];
  for (const loc of [1136,1140,1340]) final58Cases.push([finalError+'frozen physical row mismatch',(r,e)=>{e[0].sourceRecordLocator='data/configdata/ConfigDataHeroFetterInfo.json#/'+loc;},'after']);
  for (const provenance of [final58RewardProof+'#/records/1',final58RewardProof+'#/records/5',rewardProof+'#/records/0'])
    final58Cases.push([finalError+'owner attribution mismatch',(r,e)=>{r[1000].provenance=provenance;},'after']);
  for(const [kind,val] of [['object keys',{GoodsType:2,Count:15,Id:0}],['object keys',{Count:15,GoodsType:2}],['object number type',{GoodsType:2,Count:'15'}],['value',{GoodsType:2,Count:16}]])
    final58Cases.push([finalError+kind+' mismatch at 0',(r,e)=>{r[1000].Reward[0]=val;e[0].values[0].value=val;},'after']);
  for(const [diagnostic,mutate,phase] of final58Cases){
    const d=original(detail),e=original(final58RewardProof);
    mutate(d.internalReward.records,e.records);
    writeFileSync(fixture(detail),pretty(d));
    writeFileSync(fixture(final58RewardProof),pretty(e));
    verify([cli],phase==='after'?final58Prefix:beforeReward,diagnostic);
  }
  restore(detail);restore(final58RewardProof);
  {
    const d=original(detail),row=d.records[0];
    row.endpointId=1136;delete row.fields.GotSkills_ID;delete row.fields.CompletionConditions;
    writeFileSync(fixture(detail),pretty(d));
    verify([cli],'','Fetter internalReward inline ownership overlap');
  }
  restore(detail);
  writeFileSync(fixture(final58RewardProof),JSON.stringify(original(final58RewardProof)));
  verify([cli],final58Prefix,'Final 58 Fetter 1–5 internal Reward proof bytes mismatch');
  rmSync(fixture(final58RewardProof));verify(imported,oldPass);
  verify([cli],final58Prefix,'Final 58 Fetter 1–5 internal Reward proof missing');
  restore(final58RewardProof);
  {
    const text=readFileSync(cli,'utf8'), literal='090d9db5988b5c8807f7268309180bf9c15d24803e21e960a037e6b46252bdc3';
    assert.equal(text.split(literal).length,2); assert.equal(literal[0],'0'); assert.notEqual('1'+literal.slice(1),literal);
    const copiedCli=fixture('tools/validate-hero15-fetter-raw-details.mjs');
    writeFileSync(copiedCli,text.replace(literal,'1'+literal.slice(1)));
    const result=run([copiedCli]);
    assert.equal(result.status,1);assert.equal(result.stdout,final58Prefix);
    assert.equal(result.stderr,'Final 58 Fetter 1–5 internal Reward frozen tuple digest mismatch\n');
    copyFileSync(cli,copiedCli);
  }

  const sharedLabel = 'Shared 7 Fetter 1–5 internal Reward ';
  const zeldaReward = 'Hero 28 Fetter 131 Reward ';
  const sielnaReward = 'Hero 99248 Fetter 1235 Reward ';
  const sharedRewardCases = [
    [rewardSet, rows => {
      const last = rows[1324];
      assert.deepEqual([last.heroId,last.heroFetterSlot,last.endpointId], [99248,4,1235]);
      rows.splice(1324, 1);
    }],
    [rewardSet, rows => { rows[1291] = structuredClone(rows[1290]); }],
    [rewardSet, rows => { [rows[1290],rows[1291]] = [rows[1291],rows[1290]]; }],
    [rewardSet, rows => substituteUnowned241(rows, 1290, 1, 1)],
    [sharedLabel + 'claim set or order mismatch', (_, claims) => {
      [claims[5],claims[6]] = [claims[6],claims[5]];
    }],
    [zeldaReward + 'canonical primary HeroInformation attribution mismatch', (rows, claims) => {
      const row = rows[1295], claim = claims[5];
      assert.deepEqual([row.heroId,row.heroInformationId,row.heroFetterSlot,row.endpointId], [28,28,0,131]);
      assert.equal(row.sourceRecordLocator, 'data/configdata/ConfigDataHeroFetterInfo.json#/130');
      assert.equal(row.provenance, sharedRewardProof + '#/records/5');
      assert.deepEqual([claim.primary.recordIndex,claim.peer.recordIndex], [27,50]);
      const originalRow = structuredClone(row);
      row.heroInformationId = 50;
      assert.deepEqual(row, {...originalRow, heroInformationId:50});
      assert.equal(JSON.stringify(row.Reward), JSON.stringify(originalRow.Reward));
      assert.equal(pretty({...original(sharedRewardProof), records:claims}), readFileSync(sharedRewardProof,'utf8'));
    }],
    [zeldaReward + 'primary same-slot attribution mismatch', (_, claims) => {
      claims[5].primary.fetterReferenceLocator = claims[6].primary.fetterReferenceLocator;
    }],
    [zeldaReward + 'peer same-slot attribution mismatch', (_, claims) => {
      claims[5].peer.fetterReferenceLocator = claims[6].peer.fetterReferenceLocator;
    }],
    [zeldaReward + 'primary HeroInformation attribution mismatch', (_, claims) => {
      claims[5].primary = structuredClone(claims[5].peer);
    }],
    [zeldaReward + 'peer HeroInformation attribution mismatch', (_, claims) => {
      const {ID, recordIndex} = claims[10].peer;
      assert.deepEqual([ID, recordIndex], [2004,37]);
      Object.assign(claims[5].peer, {ID, recordIndex});
    }],
    [zeldaReward + 'FK evidence attribution mismatch', (_, claims) => {
      claims[5].heroInfoProvenance = claims[10].heroInfoProvenance;
    }],
    [zeldaReward + 'reverse reference set mismatch', (_, claims) => {
      claims[5].reverseReferences.push([37,36,0]);
    }],
    [zeldaReward + 'reverse reference set mismatch', (_, claims) => { claims[5].reverseReferences.reverse(); }],
    [zeldaReward + 'frozen physical row mismatch', rows => {
      assert.deepEqual(rows[1295].Reward, rows[1296].Reward);
      rows[1295].sourceRecordLocator = rows[1296].sourceRecordLocator;
    }],
    [sielnaReward + 'frozen physical row mismatch', (_, claims) => {
      claims[34].sourceRecordLocator = 'data/configdata/ConfigDataHeroFetterInfo.json#/74';
    }],
    [sielnaReward + 'owner attribution mismatch', rows => { rows[1324].provenance = rows[1323].provenance; }],
    [sielnaReward + 'Gold record attribution mismatch', (_, claims) => {
      claims[34].sharedGoldProvenance = claims[33].sharedGoldProvenance;
    }],
    [zeldaReward + 'array length mismatch', rows => { rows[1295].Reward = []; }],
    [zeldaReward + 'array length mismatch', (_, claims) => { claims[5].values.push(structuredClone(claims[5].values[0])); }],
    [zeldaReward + 'source index or locator mismatch', (_, claims) => { claims[5].values[0].sourceArrayIndex = 1; }]
  ];
  for (const [error, value] of [
    ['object keys', {GoodsType:2,Count:15,Id:0}],
    ['object keys', {Count:15,GoodsType:2}],
    ['object number type', {GoodsType:2,Count:'15'}],
    ['value', {GoodsType:2,Count:16}]
  ]) {
    sharedRewardCases.push([zeldaReward + error + ' mismatch at 0', (rows, claims) => {
      rows[1295].Reward[0] = value;
      claims[5].values[0].value = value;
    }]);
  }
  for (const [diagnostic, mutate] of sharedRewardCases) {
    const doc = original(detail), proof = original(sharedRewardProof);
    mutate(doc.internalReward.records, proof.records);
    writeFileSync(fixture(detail), pretty(doc));
    writeFileSync(fixture(sharedRewardProof), pretty(proof));
    verify([cli], diagnostic === rewardSet ? beforeReward : throughFinal58, diagnostic);
  }
  restore(sharedRewardProof);
  {
    const doc = original(detail), row = doc.records[0];
    row.endpointId = 131;
    delete row.fields.GotSkills_ID;
    delete row.fields.CompletionConditions;
    writeFileSync(fixture(detail), pretty(doc));
    verify([cli], '', 'Fetter internalReward inline ownership overlap');
  }
  restore(detail);
  writeFileSync(fixture(sharedRewardProof), JSON.stringify(original(sharedRewardProof)));
  verify([cli], throughFinal58, sharedLabel + 'proof bytes mismatch');
  rmSync(fixture(sharedRewardProof));
  verify(imported, oldPass);
  verify([cli], throughFinal58, sharedLabel + 'proof missing');
  restore(sharedRewardProof);
  {
    const text = readFileSync(cli,'utf8'), literal = '05e6c12bcad05ade2b4203e84788c13a16a73fa72107a5d001f02905e7f6e8b7';
    assert.equal(text.split(literal).length, 2);
    assert.equal(literal[0], '0');
    const changed = '1' + literal.slice(1);
    assert.notEqual(changed, literal);
    const copiedCli = fixture('tools/validate-hero15-fetter-raw-details.mjs');
    writeFileSync(copiedCli, text.replace(literal, changed));
    verify([copiedCli], throughFinal58, sharedLabel + 'frozen tuple digest mismatch');
    copyFileSync(cli, copiedCli);
  }

  const lanceRewardLabel = 'Hero 16 Fetter 1–5 internal Reward ';
  const firstLanceReward = 'Hero 16 Fetter 71 Reward ';
  const lanceRewardCases = [
    [firstLanceReward + 'canonical HeroInformation attribution mismatch', rows => {
      const row = rows[1325];
      assert.deepEqual([row.heroId,row.heroInformationId,row.heroFetterSlot,row.endpointId], [16,16,0,71]);
      assert.equal(row.sourceRecordLocator, 'data/configdata/ConfigDataHeroFetterInfo.json#/70');
      assert.equal(row.provenance, lanceRewardProof + '#/records/0');
      row.heroInformationId = 15;
    }],
    [firstLanceReward + 'Gold record attribution mismatch', (_, claims) => {
      claims[0].goldEndpointProvenance = claims[1].goldEndpointProvenance;
    }],
    [lanceRewardLabel + 'claim set or order mismatch', (_, claims) => {
      [claims[0],claims[1]] = [claims[1],claims[0]];
    }],
    [rewardSet, rows => {
      assert.deepEqual([rows[1329].heroId,rows[1329].endpointId], [16,75]);
      rows.splice(1329, 1);
    }],
    [rewardSet, rows => { rows[1326] = structuredClone(rows[1325]); }],
    [rewardSet, rows => { [rows[1325],rows[1326]] = [rows[1326],rows[1325]]; }],
    [firstLanceReward + 'array length mismatch', rows => { rows[1325].Reward = []; }],
    [firstLanceReward + 'array length mismatch', (_, claims) => { claims[0].values.push(structuredClone(claims[0].values[0])); }],
    [firstLanceReward + 'source index or locator mismatch', (_, claims) => { claims[0].values[0].sourceArrayIndex = 1; }],
    [firstLanceReward + 'value mismatch at 0', (rows, claims) => {
      rows[1325].Reward[0].Count = claims[0].values[0].value.Count = 16;
    }],
  ];
  for (const [slot,other,id] of [[0,1,71],[1,0,72],[2,3,73],[3,2,74]]) {
    const prefix = 'Hero 16 Fetter ' + id + ' Reward ';
    lanceRewardCases.push([prefix + 'FK evidence attribution mismatch', (_, claims) => {
      assert.equal(claims[slot].endpointId, id);
      assert.deepEqual(claims[slot].values[0].value, claims[other].values[0].value);
      claims[slot].fetterReferenceLocator = claims[other].fetterReferenceLocator;
    }]);
    lanceRewardCases.push([prefix + 'frozen physical row mismatch', rows => {
      const row = rows[1325 + slot], adjacent = rows[1325 + other];
      assert.equal(row.endpointId, id);
      assert.deepEqual(row.Reward, adjacent.Reward);
      row.sourceRecordLocator = adjacent.sourceRecordLocator;
    }]);
  }
  for (const [diagnostic, mutate] of lanceRewardCases) {
    const doc = original(detail), proof = original(lanceRewardProof);
    mutate(doc.internalReward.records, proof.records);
    writeFileSync(fixture(detail), pretty(doc));
    writeFileSync(fixture(lanceRewardProof), pretty(proof));
    verify([cli], diagnostic === rewardSet ? beforeReward : throughShared, diagnostic);
  }
  restore(detail);
  restore(lanceRewardProof);
  for (const changeLance of [true,false]) {
    const proof = original(lanceRewardProof), shared = original(sharedRewardProof);
    const a = proof.records[4], b = shared.records[34];
    assert.deepEqual([a.endpointId,b.endpointId], [75,1235]);
    assert.deepEqual(a.values[0].value, b.values[0].value);
    if (changeLance) a.sourceRecordLocator = b.sourceRecordLocator;
    else b.sourceRecordLocator = a.sourceRecordLocator;
    const path = changeLance ? lanceRewardProof : sharedRewardProof;
    writeFileSync(fixture(path), pretty(changeLance ? proof : shared));
    verify([cli], changeLance ? throughShared : throughFinal58,
      (changeLance ? 'Hero 16 Fetter 75' : 'Hero 99248 Fetter 1235') + ' Reward frozen physical row mismatch');
    restore(path);
  }
  {
    const doc = original(detail);
    assert.equal(doc.records[5].endpointId, 71);
    doc.records[5].fields.Reward = doc.internalReward.records[1325].Reward;
    writeFileSync(fixture(detail), pretty(doc));
    verify([cli], '', 'Fetter internalReward inline ownership overlap');
    restore(detail);
  }
  writeFileSync(fixture(lanceRewardProof), JSON.stringify(original(lanceRewardProof)));
  verify([cli], throughShared, lanceRewardLabel + 'proof bytes mismatch');
  rmSync(fixture(lanceRewardProof));
  verify(imported, oldPass);
  verify([cli], throughShared, lanceRewardLabel + 'proof missing');
  restore(lanceRewardProof);

  // Mutate one expected digest at a time, never the data supplying the digest.
  const prefixHash = '3cb0e7b462adfc739bea07514da5e276f8afe4c46b198e8d711ea9ac3f92888d';
  const fullHash = sha(readFileSync(detail));
  assert.notEqual(fullHash, prefixHash);
  const prefix = original(detail);
  prefix.internalReward.records.length = 1325;
  assert.equal(Buffer.byteLength(pretty(prefix)), 3422474);
  assert.equal(sha(pretty(prefix)), prefixHash);
  const rawCli = 'tools/validate-hero15-fetter-raw-details.mjs';
  const materialsCli = 'tools/validate-hero16-fetter-74-75-materials-internal.mjs';
  for (const [file,role,digest,stdout,error] of [
    [rawCli, 'hashBytes(packed) === ', 'ec0caf52fa704c5d178d6600e48cda8f2678b700b22149ced4fe656c88144536',
      throughShared, lanceRewardLabel + 'frozen tuple digest mismatch'],
    [rawCli, 'hashBytes(beforeLance) === ', prefixHash, throughFinal58, 'Fetter internalReward shared 7 owner bytes mismatch'],
    [rawCli, 'hashBytes(ownerBytes) === ', fullHash, throughShared, 'Fetter internalReward whole owner bytes mismatch'],
    [materialsCli, '[detailPath, ', fullHash, '', 'Hero 16 Fetter byte pin mismatch for ' + detail],
  ]) {
    const script = readFileSync(file,'utf8'), path = fixture(file);
    if (file === materialsCli) {
      for (const extraPath of ['evidence/source/bonds/hero16-fetter-74-75-levelup-materials-raw.v1.json',
        'evidence/source/bonds/hero4-fetter-4-5-levelup-materials-raw.v1.json',
        'evidence/source/bonds/hero9-fetter-4-5-levelup-materials-raw.v1.json',
        'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.source-manifest.v1.json']) restore(extraPath);
    }
    copyFileSync(file, path);
    try {
      assert.equal(readFileSync(path,'utf8'), script);
      assert.equal(script.split(role + "'" + digest + "'").length, 2);
      assert.equal(script.split(digest).length, 2);
      const changed = (digest === prefixHash ? '4' : digest[0] === '0' ? '1' : '0') + digest.slice(1);
      assert.notEqual(changed, digest);
      const mutant = script.replace(digest, changed);
      assert.equal(mutant.length, script.length);
      const offset = script.indexOf(digest);
      assert.equal(mutant.slice(0,offset), script.slice(0,offset));
      assert.equal(mutant.slice(offset + 1), script.slice(offset + 1));
      writeFileSync(path, mutant);
      verify([path], stdout, error);
    } finally {
      copyFileSync(file, path);
    }
  }

  const missing=original(detail);delete missing.internalGotSkillsIds;writeFileSync(fixture(detail),pretty(missing));verify(imported,oldPass);verify([cli],baseOutput,'Fetter internalGotSkillsIds section missing or invalid');
  restore(detail);rmSync(fixture(gotProof));verify(imported,oldPass);verify([cli],baseOutput,'Fetter internalGotSkillsIds proof missing');restore(gotProof);
  writeFileSync(fixture(gotProof),JSON.stringify(original(gotProof)));verify([cli],baseOutput,'Fetter internalGotSkillsIds proof bytes mismatch');restore(gotProof);
  let doc=original(detail);doc.records[0].endpointId=6;writeFileSync(fixture(detail),pretty(doc));verify([cli],'','Fetter internalGotSkillsIds inline ownership overlap');
  restore(detail);doc=original(detail);doc.unexpected=1;writeFileSync(fixture(detail),pretty(doc));verify([cli],'','Lance Fetter shared owner keys mismatch');
  writeFileSync(fixture(detail),pretty(original(detail)).replace('{','{"internalGotSkillsIds":null,'));verify([cli],'','Fetter owner duplicate JSON key internalGotSkillsIds');

} finally {
  rmSync(cwd, {recursive:true, force:true});
}
