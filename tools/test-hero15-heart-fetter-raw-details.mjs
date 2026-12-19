import { lanceFetterEvidence, lianaFetterInput, heartDetails, readLanceFetterSource } from './lance-fetter-gold.mjs';
import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateHero15HeartFetterRawDetailsData } from './validate-hero15-heart-fetter-raw-details.mjs';
const read=async p=>lianaFetterInput(p, JSON.parse(await readFile(p,'utf8')));
const [evidence,canonical,references,conditions]=await Promise.all([read('evidence/source/bonds/hero15-heart-fetter-raw-details.v1.json'),read('canonical/hero-heart-fetter-raw-details.v1.json'),read('canonical/hero-fetter-references.v1.json'),read('canonical/hero-heart-fetter-raw-conditions.v1.json')]);
const fresh=()=>({evidence:structuredClone(evidence),canonical:structuredClone(canonical),references:structuredClone(references),conditions:structuredClone(conditions)});
assert.equal(validateHero15HeartFetterRawDetailsData(fresh()).conditionType7Meaning,'MANUAL_REVIEW');
const cases=[
[d=>d.evidence.selection.records[0].recordId=16,'endpoint ID'],[d=>d.evidence.selection.records[0].recordIndex++,'record locator'],[d=>d.evidence.source.commit='0'.repeat(40),'source commit'],[d=>d.evidence.source.blobSha1='0'.repeat(40),'source blob'],[d=>d.evidence.source.sha256='0'.repeat(64),'source hash'],[d=>d.evidence.selection.records[0].fields.MaxLevel=9,'MaxLevel'],[d=>d.evidence.selection.records[0].fields.UnlockConditions.reverse(),'condition order'],[d=>d.evidence.selection.records[0].fields.LevelUpMaterials[0].Count++,'nested material'],[d=>d.evidence.selection.records[0].fields.LevelUpGold.pop(),'gold array length'],[d=>d.evidence.selection.records[0].fieldStates.ShownSkillCount.state='NULL','source state'],[d=>d.evidence.selection.records[0].fields.UnlockConditions=null,'array to null'],[d=>d.evidence.selection.records[0].fields.UnlockConditions=[],'array to empty'],[d=>d.evidence.selection.records[0].fields.LevelUpGold=[0],'array to zero member'],[d=>d.evidence.selection.records[0].fields.ShownSkillCount=0,'number zero'],[d=>d.canonical.records[0].fields.HeroHeartFetterSkills.reverse(),'canonical array order'],[d=>d.canonical.records[0].provenance='wrong.json','provenance'],[d=>d.canonical.records[0].applicableJobIds=[811],'runtime interpretation'],[d=>d.canonical.records[0].unlockCondition='job 811','unlock interpretation'],[d=>d.canonical.records[0].reward=[1],'reward escalation'],[d=>d.conditions.records.pop(),'existing four conditions regression'],[d=>d.references.records.pop(),'existing six references regression']
];
for(const [mutate,label] of cases){const d=fresh();mutate(d);assert.throws(()=>validateHero15HeartFetterRawDetailsData(d),undefined,`must reject ${label}`);}
console.log(`Hero 15 Heart Fetter detail negative controls: PASS (${cases.length})`);

const sharedGold = 'evidence/source/bonds/hero1-to-99248-shared6-heart-fetter-levelup-gold-raw.v1.json';
const sharedFk = 'evidence/source/bonds/hero1-to-99248-shared7-fetter-4-5-levelup-materials-raw.v1.json';
const firstMaterialsProof = 'evidence/source/bonds/hero6-to-62-selected50-heart-fetter-levelup-materials-raw.v1.json';
const secondMaterialsProof = 'evidence/source/bonds/hero63-to-118-selected50-heart-fetter-levelup-materials-raw.v1.json';
const thirdMaterialsProof = 'evidence/source/bonds/hero119-to-99181-selected50-heart-fetter-levelup-materials-raw.v1.json';
const fourthMaterialsProof = 'evidence/source/bonds/hero99182-to-99232-selected50-heart-fetter-levelup-materials-raw.v1.json';
const fifthMaterialsProof = 'evidence/source/bonds/hero99233-to-99283-selected50-heart-fetter-levelup-materials-raw.v1.json';
const lanceMaterialsProof = 'evidence/source/bonds/hero16-heart-fetter-levelup-materials-raw.v1.json';
const sharedMaterialsProof = 'evidence/source/bonds/hero1-to-99248-shared6-heart-fetter-levelup-materials-raw.v1.json';
const finalMaterialsProof = 'evidence/source/bonds/hero99284-99287-heart-fetter-levelup-materials-raw.v1.json';
const materialsPath = 'canonical/hero-heart-fetter-levelup-materials-raw-internal.v1.json';
const materialsProof = 'evidence/source/bonds/hero3-4-5-7-9-heart-fetter-levelup-materials-raw.v1.json';
const finalGold = 'evidence/source/bonds/hero99284-99287-heart-fetter-levelup-gold-raw.v1.json';
const fifthGold = 'evidence/source/bonds/hero99233-to-99283-selected50-heart-fetter-levelup-gold-raw.v1.json';
const fourthGold = 'evidence/source/bonds/hero99182-to-99232-selected50-heart-fetter-levelup-gold-raw.v1.json';
const thirdGold = 'evidence/source/bonds/hero119-to-99181-selected50-heart-fetter-levelup-gold-raw.v1.json';
const secondGold = 'evidence/source/bonds/hero63-to-118-selected50-heart-fetter-levelup-gold-raw.v1.json';
const nextGold = 'evidence/source/bonds/hero6-to-62-selected50-heart-fetter-levelup-gold-raw.v1.json';
const gold = 'evidence/source/bonds/hero3-4-5-7-9-heart-fetter-levelup-gold-raw.v1.json';
const fk = 'evidence/source/bonds/hero3-4-5-7-9-fetter-1-3-levelup-materials-raw.v1.json';
const raw = async path => JSON.parse(await readFile(path, 'utf8'));
const owner = await raw(heartDetails), proof = await raw(gold), links = await raw(fk);
const headerProof = 'evidence/source/bonds/hero3-5-19-40-99222-heart-fetter-header-fields-raw.v1.json';
const skillsProof = 'evidence/source/bonds/hero3-5-19-40-99222-heart-fetter-skills-raw.v1.json';
const {internalHeroHeartFetterSkills, ...beforeSkills} = owner;
const {internalHeaderFields, internalLevelUpGold, ...legacy} = beforeSkills;
assert.equal(Object.hasOwn(canonical, 'internalHeroHeartFetterSkills'), false);
assert.equal(Object.hasOwn(canonical, 'internalHeaderFields'), false);
const pretty = doc => JSON.stringify(doc, null, 2) + '\n';
const digest = text => createHash('sha256').update(text).digest('hex');
assert.equal(internalHeroHeartFetterSkills.records.length, 266);
const priorBeforeSkills = {...beforeSkills,internalHeaderFields:{schemaVersion:1,records:internalHeaderFields.records.slice(0,200)}};
assert.equal(Buffer.byteLength(pretty(priorBeforeSkills)), 304098);
assert.equal(digest(pretty(priorBeforeSkills)), 'c082dd20edd057d883517a6e8bc3dbb304b986fbac47115f2ae363d402c53358');
assert.equal(internalLevelUpGold.records.length, 265);
const previous = pretty({...legacy, internalLevelUpGold:{schemaVersion:1, records:internalLevelUpGold.records.slice(0,259)}});
assert.equal(Buffer.byteLength(previous), 170364);
assert.equal(digest(previous), 'fd9e5d517a2524f4bdee576ef4f47aa7b95bcb19def5ccd808bf72c66f2a59c3');
assert.equal(Buffer.byteLength(pretty(legacy)), 4796);
assert.equal(digest(pretty(legacy)), 'b50c2cda2723860cb3d8a12d3e9f93b97a71d08d2387932de159220947230ea4');
assert.deepEqual(canonical, lianaFetterInput(heartDetails, legacy));
assert.equal(Object.hasOwn(canonical, 'internalLevelUpGold'), false);
assert.equal(digest(JSON.stringify(canonical)), '01b75fb84a511e1335c0a5537f09d347dbd7ee98730d5f5e2a7e5467c79b9144');
const lance = await readLanceFetterSource(raw);
assert.deepEqual(lance, await readLanceFetterSource(path => path === heartDetails ? legacy : raw(path)));
assert.equal(digest(JSON.stringify(lance)), '66071f6ee6c51d46921ca6ecaedde3f14ff9e863e6ba4c84261dd6de400bc615');

const cwd = await mkdtemp(join(tmpdir(), 'heart-fetter-gold-'));
const cli = fileURLToPath(new URL('./validate-hero15-heart-fetter-raw-details.mjs', import.meta.url));
const oldPass = 'Hero 15 Heart Fetter raw details: PASS (ID 15; six non-duplicate raw fields; Type 7 remains MANUAL_REVIEW)\n';
const goldPass = 'Heroes 3/4/5/7/9 Heart Fetter internal LevelUpGold: PASS (5 Heart Fetter endpoints; 45 ordered raw values; no publication)\n';
function verify(args, stdout, diagnostic = '') {
  const result = spawnSync(process.execPath, args, {cwd, encoding:'utf8'});
  assert.ifError(result.error);
  assert.equal(result.status, diagnostic ? 1 : 0, result.stderr || diagnostic);
  assert.equal(result.stderr, diagnostic ? diagnostic+'\n' : '');
  assert.equal(result.stdout, stdout);
}
const nextPass = 'Heroes 6/8/10–14/17–36/38–45/47–49/51–62 Heart Fetter internal LevelUpGold: PASS (50 Heart Fetter endpoints; 450 ordered raw values; no publication)\n';
const secondPass = 'Heroes 63–67/69–83/85–88/91–106/108–116/118 Heart Fetter internal LevelUpGold: PASS (50 Heart Fetter endpoints; 450 ordered raw values; no publication)\n';
const thirdPass = 'Heroes 119–127/129–148/99161–99181 Heart Fetter internal LevelUpGold: PASS (50 Heart Fetter endpoints; 450 ordered raw values; no publication)\n';
const fourthPass = 'Heroes 99182–99227/99229–99232 Heart Fetter internal LevelUpGold: PASS (50 Heart Fetter endpoints; 450 ordered raw values; no publication)\n';
const fifthPass = 'Heroes 99233–99247/99249–99283 Heart Fetter internal LevelUpGold: PASS (50 Heart Fetter endpoints; 450 ordered raw values; no publication)\n';
const sharedPass = 'Heroes 1/37/84/89/99228/99248 Heart Fetter internal LevelUpGold: PASS (6 Heart Fetter endpoints; 54 ordered raw values; no publication)\n';
const finalPass = 'Heroes 99284/99285/99286/99287 Heart Fetter internal LevelUpGold: PASS (4 Heart Fetter endpoints; 36 ordered raw values; no publication)\n';
const failures = [
  ['Hero 3 Heart Fetter 3 LevelUpGold frozen physical row mismatch', (_, claims) => {
    claims[0].sourceRecordLocator = claims[1].sourceRecordLocator;
  }],
  ['Hero 3 Heart Fetter 3 LevelUpGold endpoint namespace mismatch', rows => {
    rows[0].endpointNamespace = 'ConfigDataHeroFetterInfo.ID';
  }],
  ['Hero 5 Heart Fetter 5 LevelUpGold ordered source values mismatch', (rows, claims) => {
    const values = rows[2].LevelUpGold;
    [values[0], values[1]] = [values[1], values[0]];
    [claims[2].values[0].rawGold, claims[2].values[1].rawGold] = values;
  }],
  ['Heart Fetter LevelUpGold endpoint set or order mismatch', rows => {
    rows[4] = structuredClone(rows[3]);
  }],
  ['Hero 3 Heart Fetter 3 LevelUpGold HeroInfo FK mismatch', (_, __, source) => {
    source.heroInfo[0].HeroInformation_ID = source.heroInfo[1].HeroInformation_ID;
  }],
  ['Hero 3 Heart Fetter 3 LevelUpGold HeroHeartFetterId attribution mismatch', (_, claims) => {
    claims[0].heartFetterReference = structuredClone(claims[1].heartFetterReference);
  }],
  ['Hero 3 Heart Fetter 3 LevelUpGold owner attribution mismatch', rows => {
    rows[0].provenance = rows[1].provenance;
  }],
];
try {
  for (const path of [heartDetails, headerProof, skillsProof, gold, nextGold, secondGold, thirdGold, fourthGold, fifthGold, finalGold, sharedGold, sharedFk, fk,
    'evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json',
    'evidence/source/bonds/hero8-to-99285-selected45-fetter-4-5-levelup-materials-raw.v1.json',
    'evidence/source/bonds/hero11-to-99186-selected50-fetter-4-5-levelup-materials-raw.v1.json',
    lanceFetterEvidence, lanceMaterialsProof, sharedMaterialsProof, finalMaterialsProof, fifthMaterialsProof, fourthMaterialsProof, thirdMaterialsProof, secondMaterialsProof, firstMaterialsProof, materialsPath, materialsProof, 'canonical/hero-fetter-material-relations.v1.json',
    'canonical/hero-fetter-levelup-materials-raw-internal.v1.json',
    'evidence/source/bonds/hero15-fetter-material-relations.v1.json',
    'evidence/source/bonds/hero16-fetter-74-75-levelup-materials-raw.v1.json',
    'evidence/source/bonds/hero3-7-10-12-21-fetter-4-5-levelup-materials-raw.v1.json',
    ...["evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99270-99287-fetter-1-3-levelup-materials-raw.v1.json"],
    ...["evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99220-99269-fetter-1-3-levelup-materials-raw.v1.json"],
    ...["evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero99170-99219-fetter-1-3-levelup-materials-raw.v1.json"],
    ...["evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero105-99169-fetter-1-3-levelup-materials-raw.v1.json"],
    ...["evidence/source/bonds/hero6-8-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero1-10-11-12-13-14-17-18-19-20-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero21-52-fetter-1-3-levelup-materials-raw.v1.json", "evidence/source/bonds/hero53-104-fetter-1-3-levelup-materials-raw.v1.json"], 'evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json', 'canonical/hero-identities.v1.json',
    'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json',
    'evidence/source/bonds/hero15-heart-fetter-raw-details.v1.json', 'canonical/hero-fetter-references.v1.json',
    'canonical/hero-heart-fetter-raw-conditions.v1.json', 'evidence/source/bonds/hero15-heart-fetter-raw-conditions.v1.json',
    'evidence/source/bonds/hero16-heart-fetter-raw-conditions.v1.json']) {
    const dest = join(cwd, path);
    await mkdir(dirname(dest), {recursive:true});
    await copyFile(path, dest);
  }
  const goldOutput = oldPass + goldPass + nextPass + secondPass + thirdPass + fourthPass + fifthPass + finalPass + sharedPass;
  const materialsPass = 'Heroes 3/4/5/7/9 Heart Fetter internal LevelUpMaterials: PASS (5 Heart Fetter endpoints; 90 ordered raw tuples; 18 reused ItemInfo endpoints; no publication)\n';
  const firstMaterialsPass = 'Heroes 6/8/10–14/17–36/38–45/47–49/51–62 Heart Fetter internal LevelUpMaterials: PASS (50 Heart Fetter endpoints; 900 ordered raw tuples; 27 reused ItemInfo endpoints; no publication)\n';
  const priorOutput = goldOutput + materialsPass + firstMaterialsPass + "Heroes 63\u201367/69\u201383/85\u201388/91\u2013106/108\u2013116/118 Heart Fetter internal LevelUpMaterials: PASS (50 Heart Fetter endpoints; 900 ordered raw tuples; 27 reused ItemInfo endpoints; no publication)\n" + 'Heroes 119–127/129–148/99161–99181 Heart Fetter internal LevelUpMaterials: PASS (50 Heart Fetter endpoints; 900 ordered raw tuples; 27 reused ItemInfo endpoints; no publication)\n' + "Heroes 99182\u201399227/99229\u201399232 Heart Fetter internal LevelUpMaterials: PASS (50 Heart Fetter endpoints; 900 ordered raw tuples; 27 reused ItemInfo endpoints; no publication)\n" + "Heroes 99233\u201399247/99249\u201399283 Heart Fetter internal LevelUpMaterials: PASS (50 Heart Fetter endpoints; 900 ordered raw tuples; 27 reused ItemInfo endpoints; no publication)\n" + "Heroes 99284/99285/99286/99287 Heart Fetter internal LevelUpMaterials: PASS (4 Heart Fetter endpoints; 72 ordered raw tuples; 18 reused ItemInfo endpoints; no publication)\n" +
    "Heroes 1/37/84/89/99228/99248 Heart Fetter internal LevelUpMaterials: PASS (6 Heart Fetter endpoints; 108 ordered raw tuples; 21 reused ItemInfo endpoints; no publication)\n" +
    "Hero 16 Heart Fetter internal LevelUpMaterials: PASS (1 Heart Fetter endpoint; 18 ordered raw tuples; 12 reused ItemInfo endpoints; no publication)\n";
  const headerOutput = priorOutput + "Heart Fetter internalHeaderFields pilot: PASS (5 heroes; 15 frozen fields; no publication)\nHeart Fetter internalHeaderFields single-reference batch: PASS (65 heroes; 195 frozen fields; no publication)\nHeart Fetter internalHeaderFields second single-reference batch: PASS (65 heroes; 195 frozen fields; no publication)\nHeart Fetter internalHeaderFields third single-reference batch: PASS (65 heroes; 195 frozen fields; no publication)\nHeart Fetter internalHeaderFields final single-reference batch: PASS (59 heroes; 177 frozen fields; no publication)\nHeart Fetter internalHeaderFields shared pilot: PASS (5 heroes; 15 frozen fields; no publication)\nHeart Fetter internalHeaderFields shared final: PASS (1 hero; 3 frozen fields; no publication)\nHeart Fetter internalHeaderFields Lance: PASS (1 hero; 3 frozen fields; no publication)\n";
  verify([cli], headerOutput + 'Heart Fetter internalHeroHeartFetterSkills pilot: PASS (5 arrays; 50 ordered raw values; no publication)\nHeart Fetter internalHeroHeartFetterSkills batch: PASS (65 arrays; 650 ordered raw values; no publication)\nHeart Fetter internalHeroHeartFetterSkills second batch: PASS (65 arrays; 650 ordered raw values; no publication)\nHeart Fetter internalHeroHeartFetterSkills third batch: PASS (65 arrays; 650 ordered raw values; no publication)\nHeart Fetter internalHeroHeartFetterSkills final batch: PASS (59 arrays; 590 ordered raw values; no publication)\nHeart Fetter internalHeroHeartFetterSkills shared pilot: PASS (5 arrays; 50 ordered raw values; no publication)\nHeart Fetter internalHeroHeartFetterSkills shared final: PASS (1 array; 10 ordered raw values; no publication)\nHeart Fetter internalHeroHeartFetterSkills Lance: PASS (1 array; 10 ordered raw values; no publication)\n');
  const headers = await raw(headerProof);
  const headerFailure = 'Heart Fetter internalHeaderFields endpoint set or order mismatch';
  const headerCases = [
    ['Hero 16 Heart Fetter 16 header HeroInfo FK mismatch', (_,c) => { c[265].heroInformationReference.rawValue=15; }],
    ['Hero 16 Heart Fetter 16 header HeroInformation attribution mismatch', (_,c) => { c[265].heroInformationRecordIndex=14; }],
    [headerFailure, r => { r[265]=structuredClone(r[264]); }],
    ['Hero 16 Heart Fetter 16 header Lance Gold evidence pointer mismatch', (_,c) => { c[265].heroInfoProvenance=c[265].heroInformationProvenance; }],
    ['Hero 16 Heart Fetter 16 header Lance Gold evidence pointer mismatch', (_,c) => { c[265].heroInformationProvenance=c[265].heroInfoProvenance; }],
    ['Hero 16 Heart Fetter 16 header frozen physical row mismatch', (_,c) => { c[265].sourceRecordLocator=c[261].sourceRecordLocator; }],
    ['Hero 16 Heart Fetter 16 header owner attribution mismatch', r => { r[265].provenance=r[261].provenance; }],
    ['Hero 16 Heart Fetter 16 header ShownSkillCount frozen value or type mismatch', (r,c) => { r[265].fields.ShownSkillCount=c[265].fields.ShownSkillCount=10; }],

    ['Hero 99248 Heart Fetter 99248 header frozen physical row mismatch', (_,c) => { c[264].sourceRecordLocator=c[261].sourceRecordLocator; }],
    ['Hero 99248 Heart Fetter 99248 header owner attribution mismatch', r => { r[264].provenance=r[261].provenance; }],
    ['Hero 99248 Heart Fetter 99248 header HeroInfo FK mismatch', (_,c) => { c[264].heroInfoProvenance=c[264].heroInfoProvenance.replace('#/heroInfo/6','#/heroInfo/5'); }],
    ['Hero 99248 Heart Fetter 99248 header peer HeroInformation attribution mismatch', (_,c) => { c[264].peer.heroInformationRecordIndex=250; }],
    ['Hero 99248 Heart Fetter 99248 header ShownSkillCount frozen value or type mismatch', (r,c) => { r[264].fields.ShownSkillCount=c[264].fields.ShownSkillCount=10; }],

    ['Hero 1 Heart Fetter 1 header frozen physical row mismatch', (_,c) => { c[259].sourceRecordLocator=c[262].sourceRecordLocator; }],
    ['Hero 89 Heart Fetter 89 header HeroInformation attribution mismatch', (_,c) => { c[262].heroInformationRecordIndex=90; c[262].heartFetterReference.sourceLocator='data/configdata/ConfigDataHeroInformationInfo.json#/90/HeroHeartFetterId'; }],
    ['Hero 37 Heart Fetter 37 header ShownSkillCount frozen value or type mismatch', (r,c) => { r[260].fields.ShownSkillCount=c[260].fields.ShownSkillCount=10; }],
    ['Hero 84 Heart Fetter 84 header peer HeroInformation attribution mismatch', (_,c) => { c[261].peer.heartFetterReference.sourceLocator='data/configdata/ConfigDataHeroInformationInfo.json#/84/HeroHeartFetterId'; }],

    ['Hero 3 Heart Fetter 3 header frozen physical row mismatch', (_,c) => { c[0].sourceRecordLocator=c[3].sourceRecordLocator; }],
    ['Hero 3 Heart Fetter 3 header owner attribution mismatch', r => { r[0].provenance=r[3].provenance; }],
    ['Hero 3 Heart Fetter 3 header HeroInfo FK mismatch', (_,c) => { c[0].heroInformationReference.rawValue=40; }],
    ['Hero 5 Heart Fetter 5 header field locator mismatch', (_,c) => { c[1].fieldLocators.MaxLevel=c[2].fieldLocators.MaxLevel; }],
    ['Hero 19 Heart Fetter 19 header ShownSkillCount frozen value or type mismatch', (r,c) => {
      r[2].fields.ShownSkillCount=c[2].fields.ShownSkillCount=1;
    }],
    ['Hero 40 Heart Fetter 40 header ShownSkillCount frozen value or type mismatch', (r,c) => {
      r[3].fields.ShownSkillCount=c[3].fields.ShownSkillCount=2;
    }],
    ['Hero 4 Heart Fetter 4 header frozen physical row mismatch', (_,c) => { c[5].sourceRecordLocator=c[6].sourceRecordLocator; }],
    ['Hero 4 Heart Fetter 4 header owner attribution mismatch', r => { r[5].provenance=r[6].provenance; }],
    ['Hero 4 Heart Fetter 4 header HeroInfo FK mismatch', (_,c) => { c[5].heroInfoProvenance=c[6].heroInfoProvenance; }],
    ['Hero 4 Heart Fetter 4 header ShownSkillCount frozen value or type mismatch', (r,c) => {
      r[5].fields.ShownSkillCount=c[5].fields.ShownSkillCount=1;
    }],
    ['Hero 78 Heart Fetter 78 header frozen physical row mismatch', (_,c) => { c[70].sourceRecordLocator=c[71].sourceRecordLocator; }],
    ['Hero 78 Heart Fetter 78 header owner attribution mismatch', r => { r[70].provenance=r[71].provenance; }],
    ['Hero 78 Heart Fetter 78 header HeroInfo FK mismatch', (_,c) => { c[70].heroInfoProvenance=c[71].heroInfoProvenance; }],
    ['Hero 78 Heart Fetter 78 header ShownSkillCount frozen value or type mismatch', (r,c) => { r[70].fields.ShownSkillCount=c[70].fields.ShownSkillCount=1; }],
    ['Hero 99161 Heart Fetter 99161 header frozen physical row mismatch', (_,c) => { c[135].sourceRecordLocator=c[136].sourceRecordLocator; }],
    ['Hero 99161 Heart Fetter 99161 header owner attribution mismatch', r => { r[135].provenance=r[136].provenance; }],
    ['Hero 99161 Heart Fetter 99161 header HeroInfo FK mismatch', (_,c) => { c[135].heroInfoProvenance=c[136].heroInfoProvenance; }],
    ['Hero 99161 Heart Fetter 99161 header ShownSkillCount frozen value or type mismatch', (r,c) => { r[135].fields.ShownSkillCount=c[135].fields.ShownSkillCount=1; }],
    ['Hero 99223 Heart Fetter 99223 header ShownSkillCount frozen value or type mismatch', (r,c) => { r[196].fields.ShownSkillCount=c[196].fields.ShownSkillCount=2; }],
  ];
  for (const start of [0,5,70,135,200,259]) {
    const prefix = 'Hero '+internalHeaderFields.records[start].heroId+' Heart Fetter '+internalHeaderFields.records[start].endpointId+' header ';
    for (const [key,change] of [
      ['UnlockConditions', f => f.UnlockConditions.reverse()],
      ['UnlockConditions', f => { f.UnlockConditions[0].Parm1='35'; }],
      ['UnlockConditions', f => { f.UnlockConditions[1].extra=1; }],
      ['MaxLevel', f => { delete f.MaxLevel; }],
      ['MaxLevel', f => { f.MaxLevel='10'; }],
      ['ShownSkillCount', f => { f.ShownSkillCount=String(f.ShownSkillCount); }],
    ]) headerCases.push([prefix+key+' frozen value or type mismatch', (r,c) => {
      for (const group of [r,c]) change(group[start].fields);
    }]);
    headerCases.push(
      [headerFailure, r => { r[start]=structuredClone(r[start+1]); }],
      [headerFailure, r => { r.splice(start,1); }],
      [headerFailure, r => { r.push(structuredClone(r[start])); }],
      [headerFailure, (_,c) => { [c[start],c[start+1]]=[c[start+1],c[start]]; }],
      [prefix+'HeroInformation attribution mismatch', (_,c) => { c[start].heroInformationRecordIndex++; }],
    );
  }
  for (const [message,mutate] of headerCases) {
    const doc = structuredClone(owner), claims = structuredClone(headers);
    mutate(doc.internalHeaderFields.records, claims.records);
    await writeFile(join(cwd,heartDetails),pretty(doc));
    await writeFile(join(cwd,headerProof),pretty(claims));
    verify([cli], priorOutput, message);
  }
  const importCheck = ['--input-type=module','-e',`
    import assert from 'node:assert/strict';
    import { validateHero15HeartFetterRawDetails } from ${JSON.stringify(new URL('./validate-hero15-heart-fetter-raw-details.mjs', import.meta.url).href)};
    assert.deepEqual(await validateHero15HeartFetterRawDetails(), {
      endpoints:1, fields:6, existingRawConditionRows:4, conditionType7Meaning:'MANUAL_REVIEW', publication:false
    });
  `];
  await copyFile(headerProof,join(cwd,headerProof));
  await writeFile(join(cwd,heartDetails),pretty({...legacy,internalLevelUpGold,internalHeroHeartFetterSkills}));
  verify([cli], priorOutput, 'Heart Fetter internalHeaderFields section missing or invalid');
  verify(importCheck, oldPass);
  await copyFile(heartDetails,join(cwd,heartDetails));
  await rm(join(cwd,headerProof));
  verify([cli], priorOutput, 'Heart Fetter internalHeaderFields proof missing');
  verify(importCheck, oldPass);
  await copyFile(headerProof,join(cwd,headerProof));
  const skillClaims = await raw(skillsProof);
  const skillsLabel = 'Heart Fetter internalHeroHeartFetterSkills ';
  const hero3 = 'Hero 3 Heart Fetter skills ';
  const rosterError = skillsLabel+'hero set or order mismatch';
  const skillCases = [
    ['Hero 16 Heart Fetter skills source index mismatch at 1', (_,c) => { c[265].values[1].sourceArrayIndex=0; }],
    ['Hero 16 Heart Fetter skills array length mismatch', (r,c) => { r[265].HeroHeartFetterSkills.pop(); c[265].values.pop(); }],
    ['Hero 16 Heart Fetter skills ordered value mismatch at 0', (r,c) => { r[265].HeroHeartFetterSkills[0]=c[265].values[0].rawValue='70283'; }],
    ['Hero 16 Heart Fetter skills ordered value mismatch at 0', (r,c) => { [r[265].HeroHeartFetterSkills[0],r[265].HeroHeartFetterSkills[1]]=[r[265].HeroHeartFetterSkills[1],r[265].HeroHeartFetterSkills[0]]; [c[265].values[0].rawValue,c[265].values[1].rawValue]=r[265].HeroHeartFetterSkills; }],
    ['Hero 16 Heart Fetter skills Lance Gold evidence pointer mismatch', (_,c) => { c[265].heroInformationProvenance=c[265].heroInfoProvenance; }],
    ['Hero 16 Heart Fetter skills owner attribution mismatch', r => { r[265].provenance=r[264].provenance; }],
    ['Hero 16 Heart Fetter skills ordered value mismatch at 0', (r,c) => { r[265].HeroHeartFetterSkills[0]=c[265].values[0].rawValue=1; }],
    [rosterError, r => { r[265]=structuredClone(r[264]); }],

    ['Hero 99248 Heart Fetter skills frozen physical row mismatch', (_,c) => { c[264].sourceRecordLocator=c[261].sourceRecordLocator; }],
    ['Hero 99248 Heart Fetter skills owner attribution mismatch', r => { r[264].provenance=r[263].provenance; }],
    ['Hero 99248 Heart Fetter skills peer HeroInformation attribution mismatch', (_,c) => { c[264].peer.heroInformationRecordIndex=250; }],
    ['Hero 99248 Heart Fetter skills ordered value mismatch at 0', (r,c) => { r[264].HeroHeartFetterSkills[0]=c[264].values[0].rawValue=1; }],
    [rosterError, r => { r[264]=structuredClone(r[263]); }],

    ['Hero 1 Heart Fetter skills ordered value mismatch at 0', (r,c) => { r[259].HeroHeartFetterSkills[0]=c[259].values[0].rawValue=String(r[259].HeroHeartFetterSkills[0]); }],
    ['Hero 1 Heart Fetter skills ordered value mismatch at 0', (r,c) => { [r[259].HeroHeartFetterSkills[0],r[259].HeroHeartFetterSkills[1]]=[r[259].HeroHeartFetterSkills[1],r[259].HeroHeartFetterSkills[0]]; [c[259].values[0].rawValue,c[259].values[1].rawValue]=r[259].HeroHeartFetterSkills; }],
    [rosterError, r => { r[263]=structuredClone(r[262]); }],
    ['Hero 89 Heart Fetter skills peer HeroInformation attribution mismatch', (_,c) => { c[262].peer.heroInformationRecordIndex=89; }],
    ['Hero 37 Heart Fetter skills ordered value mismatch at 0', (r,c) => { r[260].HeroHeartFetterSkills[0]=c[260].values[0].rawValue=1; }],

    ['Hero 99227 Heart Fetter skills frozen physical row mismatch', (_,c) => { c[200].sourceRecordLocator=c[201].sourceRecordLocator; }],
    ['Hero 99227 Heart Fetter skills owner attribution mismatch', r => { r[200].provenance=r[201].provenance; }],
    ['Hero 99227 Heart Fetter skills HeroInfo FK mismatch', (_,c) => { c[200].heroInformationReference.rawValue=99229; }],
    ['Hero 99227 Heart Fetter skills ordered value mismatch at 0', (r,c) => { r[200].HeroHeartFetterSkills[0]=c[200].values[0].rawValue=1; }],
    ['Hero 99161 Heart Fetter skills frozen physical row mismatch', (_,c) => { c[135].sourceRecordLocator=c[136].sourceRecordLocator; }],
    ['Hero 99161 Heart Fetter skills owner attribution mismatch', r => { r[135].provenance=r[136].provenance; }],
    ['Hero 99161 Heart Fetter skills HeroInfo FK mismatch', (_,c) => { c[135].heroInformationReference.rawValue=99162; }],
    ['Hero 99161 Heart Fetter skills ordered value mismatch at 0', (r,c) => { r[135].HeroHeartFetterSkills[0]=c[135].values[0].rawValue=1; }],
    ['Hero 48 Heart Fetter skills ordered value mismatch at 5', (r,c) => {
      const index=r.findIndex(x => x.heroId===48);
      r[index].HeroHeartFetterSkills[5]=c[index].values[5].rawValue=71000;
    }],
    ['Hero 78 Heart Fetter skills frozen physical row mismatch', (_,c) => { c[70].sourceRecordLocator=c[71].sourceRecordLocator; }],
    ['Hero 78 Heart Fetter skills owner attribution mismatch', r => { r[70].provenance=r[71].provenance; }],
    ['Hero 78 Heart Fetter skills ordered value mismatch at 0', (r,c) => { r[70].HeroHeartFetterSkills[0]=c[70].values[0].rawValue=1; }],
    [hero3+'frozen physical row mismatch', (_,c) => { c[0].sourceRecordLocator=c[1].sourceRecordLocator; }],
    [hero3+'owner attribution mismatch', r => { r[0].provenance=r[1].provenance; }],
    ['Hero 40 Heart Fetter skills HeroInfo FK mismatch', (_,c) => { c[3].heroInformationReference.rawValue=39; }],
    ['Hero 40 Heart Fetter skills HeroInformation attribution mismatch', (_,c) => { c[3].heroInformationRecordIndex=39; }],
    [hero3+'source index mismatch at 1', (_,c) => { c[0].values[1].sourceArrayIndex=0; }],
    [hero3+'source index mismatch at 1', (_,c) => { c[0].values[1].sourceLocator=c[0].values[0].sourceLocator; }],
    [hero3+'ordered value mismatch at 0', (r,c) => {
      const values = r[0].HeroHeartFetterSkills;
      [values[0],values[1]] = [values[1],values[0]];
      [c[0].values[0].rawValue,c[0].values[1].rawValue] = values;
    }],
    [hero3+'ordered value mismatch at 4', (r,c) => {
      r[0].HeroHeartFetterSkills[4]=c[0].values[4].rawValue=70471;
    }],
    [hero3+'array length mismatch', (r,c) => { r[0].HeroHeartFetterSkills.pop(); c[0].values.pop(); }],
    [hero3+'array length mismatch', (r,c) => {
      r[0].HeroHeartFetterSkills.push(70189);
      c[0].values.push({sourceArrayIndex:10,sourceLocator:c[0].sourceRecordLocator+'/HeroHeartFetterSkills/10',rawValue:70189});
    }],
    [rosterError, r => { r.push({...r[0],heroId:999999,endpointId:999999}); }],
    [rosterError, r => { r.pop(); }],
    [rosterError, r => { r[4]=structuredClone(r[3]); }],
    [rosterError, (_,c) => { [c[0],c[1]]=[c[1],c[0]]; }],
  ];
  for (const [message,mutate] of skillCases) {
    const doc = structuredClone(owner), claims = structuredClone(skillClaims);
    mutate(doc.internalHeroHeartFetterSkills.records, claims.records);
    await writeFile(join(cwd,heartDetails),pretty(doc));
    await writeFile(join(cwd,skillsProof),pretty(claims));
    verify([cli], headerOutput, message);
  }
  await copyFile(skillsProof, join(cwd,skillsProof));
  await writeFile(join(cwd,heartDetails),pretty({...owner,unexpected:true}));
  verify([cli], '', 'Heart Fetter owner unknown key unexpected');
  await writeFile(join(cwd,heartDetails),pretty(owner).replace('{','{"internalHeroHeartFetter\\u0053kills":null,'));
  verify([cli], '', 'Heart Fetter owner duplicate JSON key internalHeroHeartFetterSkills');
  await copyFile(heartDetails,join(cwd,heartDetails));
  await writeFile(join(cwd,skillsProof),pretty(skillClaims).replace('{','{"records":[],'));
  verify([cli], headerOutput, 'Heart Fetter skills proof duplicate JSON key records');
  await copyFile(skillsProof, join(cwd,skillsProof));
  await writeFile(join(cwd,heartDetails),pretty(beforeSkills));
  verify([cli], headerOutput, skillsLabel+'section missing or invalid');
  verify(importCheck, oldPass);
  await copyFile(heartDetails,join(cwd,heartDetails));
  await rm(join(cwd,skillsProof));
  verify([cli], headerOutput, skillsLabel+'proof missing');
  verify(importCheck, oldPass);
  await copyFile(skillsProof, join(cwd,skillsProof));
  for (const [diagnostic, mutate] of failures) {
    const d = structuredClone(owner), e = structuredClone(proof), f = structuredClone(links);
    mutate(d.internalLevelUpGold.records, e.records, f);
    for (const [path, doc] of [[heartDetails,d], [gold,e], [fk,f]]) {
      await writeFile(join(cwd, path), pretty(doc));
    }
    verify([cli], oldPass, diagnostic);
  }

  for(const [message,mutate] of [
   ['Hero 6 Heart Fetter 6 LevelUpGold frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator=c[1].sourceRecordLocator;}],
   ['Hero 6 Heart Fetter 6 LevelUpGold HeroInformation attribution mismatch',(r,c)=>{c[0].heroInfoProvenance=c[1].heroInfoProvenance;}],
   ['Hero 28 Heart Fetter 28 LevelUpGold endpoint namespace mismatch',(r,c)=>{c[18].endpointNamespace='ConfigDataHeroFetterInfo.ID';}],
   ['Hero 8 Heart Fetter 8 LevelUpGold ordered source values mismatch',(r,c)=>{[r[1].LevelUpGold[0],r[1].LevelUpGold[1]]=[r[1].LevelUpGold[1],r[1].LevelUpGold[0]];[c[1].values[0].rawGold,c[1].values[1].rawGold]=r[1].LevelUpGold;}],
   ['First 50 Heart Fetter LevelUpGold endpoint set or order mismatch',(r)=>{r[49]=structuredClone(r[48]);}],
  ]) {
   const d=structuredClone(owner),e=await raw(nextGold),r=d.internalLevelUpGold.records.splice(5);
   mutate(r,e.records);d.internalLevelUpGold.records.push(...r);
   await writeFile(join(cwd,heartDetails),pretty(d));await writeFile(join(cwd,nextGold),pretty(e));
   verify([cli],oldPass,message);
  }

  for(const [message,mutate] of [
   ['Hero 63 Heart Fetter 63 LevelUpGold frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator=c[1].sourceRecordLocator;}],
   ['Hero 118 Heart Fetter 118 LevelUpGold HeroHeartFetterId attribution mismatch',(r,c)=>{c[49].heroInformationRecordIndex=118;}],
   ['Hero 63 Heart Fetter 63 LevelUpGold owner attribution mismatch',(r,c)=>{r[0].provenance=r[1].provenance;}],
   ['Hero 64 Heart Fetter 64 LevelUpGold ordered source values mismatch',(r,c)=>{[r[1].LevelUpGold[0],r[1].LevelUpGold[1]]=[r[1].LevelUpGold[1],r[1].LevelUpGold[0]];[c[1].values[0].rawGold,c[1].values[1].rawGold]=r[1].LevelUpGold;}],
   ['Second 50 Heart Fetter LevelUpGold endpoint set or order mismatch',(r)=>{r[49]=structuredClone(r[48]);}],
  ]) {
   const d=structuredClone(owner),e=await raw(secondGold),r=d.internalLevelUpGold.records.splice(55);
   mutate(r,e.records);d.internalLevelUpGold.records.push(...r);
   await writeFile(join(cwd,heartDetails),pretty(d));await writeFile(join(cwd,secondGold),pretty(e));
   verify([cli],oldPass,message);
  }

  for(const [message,mutate] of [
   ['Hero 99170 Heart Fetter 99170 LevelUpGold frozen physical row mismatch',(r,c)=>{c[38].sourceRecordLocator=c[37].sourceRecordLocator;}],
   ['Hero 119 Heart Fetter 119 LevelUpGold HeroHeartFetterId attribution mismatch',(r,c)=>{c[0].heroInformationRecordIndex=119;}],
   ['Hero 99170 Heart Fetter 99170 LevelUpGold owner attribution mismatch',(r,c)=>{r[38].provenance=r[37].provenance;}],
   ['Hero 99181 Heart Fetter 99181 LevelUpGold ordered source values mismatch',(r,c)=>{[r[49].LevelUpGold[0],r[49].LevelUpGold[1]]=[r[49].LevelUpGold[1],r[49].LevelUpGold[0]];[c[49].values[0].rawGold,c[49].values[1].rawGold]=r[49].LevelUpGold;}],
   ['Third 50 Heart Fetter LevelUpGold endpoint set or order mismatch',(r)=>{r[49]=structuredClone(r[48]);}],
  ]) {
   const d=structuredClone(owner),e=await raw(thirdGold),r=d.internalLevelUpGold.records.splice(105);
   mutate(r,e.records);d.internalLevelUpGold.records.push(...r);
   await writeFile(join(cwd,heartDetails),pretty(d));await writeFile(join(cwd,thirdGold),pretty(e));
   verify([cli],oldPass,message);
  }

  for(const [message,mutate] of [
   ['Hero 99220 Heart Fetter 99220 LevelUpGold frozen physical row mismatch',(r,c)=>{c[38].sourceRecordLocator=c[37].sourceRecordLocator;}],
   ['Hero 99220 Heart Fetter 99220 LevelUpGold HeroHeartFetterId attribution mismatch',(r,c)=>{c[38].heroInformationRecordIndex=220;}],
   ['Hero 99220 Heart Fetter 99220 LevelUpGold owner attribution mismatch',(r,c)=>{r[38].provenance=r[37].provenance;}],
   ['Hero 99232 Heart Fetter 99232 LevelUpGold ordered source values mismatch',(r,c)=>{[r[49].LevelUpGold[0],r[49].LevelUpGold[1]]=[r[49].LevelUpGold[1],r[49].LevelUpGold[0]];[c[49].values[0].rawGold,c[49].values[1].rawGold]=r[49].LevelUpGold;}],
   ['Fourth 50 Heart Fetter LevelUpGold endpoint set or order mismatch',(r)=>{r[49]=structuredClone(r[48]);}],
  ]) {
   const d=structuredClone(owner),e=await raw(fourthGold),r=d.internalLevelUpGold.records.splice(155);
   mutate(r,e.records);d.internalLevelUpGold.records.push(...r);
   await writeFile(join(cwd,heartDetails),pretty(d));await writeFile(join(cwd,fourthGold),pretty(e));
   verify([cli],oldPass,message);
  }

  for(const [message,mutate] of [
   ['Hero 99270 Heart Fetter 99270 LevelUpGold frozen physical row mismatch',(r,c)=>{c[36].sourceRecordLocator=c[35].sourceRecordLocator;}],
   ['Hero 99270 Heart Fetter 99270 LevelUpGold HeroHeartFetterId attribution mismatch',(r,c)=>{c[36].heroInformationRecordIndex=272;}],
   ['Hero 99270 Heart Fetter 99270 LevelUpGold owner attribution mismatch',(r,c)=>{r[36].provenance=r[35].provenance;}],
   ['Hero 99283 Heart Fetter 99283 LevelUpGold ordered source values mismatch',(r,c)=>{[r[49].LevelUpGold[0],r[49].LevelUpGold[1]]=[r[49].LevelUpGold[1],r[49].LevelUpGold[0]];[c[49].values[0].rawGold,c[49].values[1].rawGold]=r[49].LevelUpGold;}],
   ['Fifth 50 Heart Fetter LevelUpGold endpoint set or order mismatch',(r)=>{r[49]=structuredClone(r[48]);}],
  ]) {
   const d=structuredClone(owner),e=await raw(fifthGold),r=d.internalLevelUpGold.records.splice(205);
   mutate(r,e.records);d.internalLevelUpGold.records.push(...r);
   await writeFile(join(cwd,heartDetails),pretty(d));await writeFile(join(cwd,fifthGold),pretty(e));
   verify([cli],oldPass,message);
  }

  for(const [message,mutate] of [
   ['Hero 99284 Heart Fetter 99284 LevelUpGold frozen physical row mismatch',(r,c)=>{c[0].sourceRecordLocator=c[1].sourceRecordLocator;}],
   ['Hero 99286 Heart Fetter 99286 LevelUpGold HeroHeartFetterId attribution mismatch',(r,c)=>{c[2].heroInformationRecordIndex=288;}],
   ['Hero 99284 Heart Fetter 99284 LevelUpGold owner attribution mismatch',(r,c)=>{r[0].provenance=r[1].provenance;}],
   ['Hero 99287 Heart Fetter 99287 LevelUpGold ordered source values mismatch',(r,c)=>{[r[3].LevelUpGold[0],r[3].LevelUpGold[1]]=[r[3].LevelUpGold[1],r[3].LevelUpGold[0]];[c[3].values[0].rawGold,c[3].values[1].rawGold]=r[3].LevelUpGold;}],
   ['Final 4 Heart Fetter LevelUpGold endpoint set or order mismatch',(r)=>{r[3]=structuredClone(r[2]);}],
  ]) {
   const d=structuredClone(owner),e=await raw(finalGold),r=d.internalLevelUpGold.records.splice(255);
   mutate(r,e.records);d.internalLevelUpGold.records.push(...r);
   await writeFile(join(cwd,heartDetails),pretty(d));await writeFile(join(cwd,finalGold),pretty(e));
   verify([cli],oldPass,message);
  }
  const sharedOrder = 'Shared 6 Heart Fetter LevelUpGold endpoint set or order mismatch';
  {
    await copyFile(heartDetails,join(cwd,heartDetails));
    await copyFile(finalGold,join(cwd,finalGold));
    const e = await raw(sharedGold);
    e.records[5].heroInfoProvenance=e.records[5].heroInfoProvenance.replace('#/heroInfo/6','#/heroInfo/5');
    await writeFile(join(cwd,sharedGold),pretty(e));
    verify([cli],oldPass,'Hero 99248 Heart Fetter 99248 LevelUpGold primary HeroInformation attribution mismatch');
    await copyFile(sharedGold,join(cwd,sharedGold));
  }
  for (const [message, mutate] of [
    ['Hero 89 Heart Fetter 89 LevelUpGold primary HeroInformation attribution mismatch', (_, claims) => {
      const claim = claims[3];
      claim.heroInformationRecordIndex = 90;
      claim.heartFetterReference.sourceLocator = claim.peer.heartFetterReference.sourceLocator;
    }],
    ['Hero 89 Heart Fetter 89 LevelUpGold HeroHeartFetterId attribution mismatch', (rows, claims) => {
      const loc = 'data/configdata/ConfigDataHeroHeartFetterInfo.json#/88';
      for (const entry of [rows[3], claims[3]]) {
        entry.endpointId = 90;
        entry.sourceRecordLocator = loc;
      }
      claims[3].heartFetterReference.rawValue = 90;
      claims[3].values.forEach((value, j) => { value.sourceLocator = loc+'/LevelUpGold/'+j; });
    }],
    ['Hero 84 Heart Fetter 84 LevelUpGold peer HeroInformation attribution mismatch', (_, claims) => {
      const {peer, heartFetterReference} = claims[2];
      peer.heroInformationRecordIndex = 84;
      peer.heartFetterReference.sourceLocator = heartFetterReference.sourceLocator;
    }],
    ['Hero 99228 Heart Fetter 99228 LevelUpGold peer HeroHeartFetterId attribution mismatch', (_, claims) => {
      claims[4].peer.heartFetterReference.rawValue = 99248;
    }],
    ['Hero 37 Heart Fetter 37 LevelUpGold ordered source values mismatch', (rows, claims) => {
      const gold = rows[1].LevelUpGold;
      [gold[0], gold[1]] = [gold[1], gold[0]];
      [claims[1].values[0].rawGold, claims[1].values[1].rawGold] = gold;
    }],
    [sharedOrder, rows => { [rows[0], rows[1]] = [rows[1], rows[0]]; }],
    [sharedOrder, rows => { rows[5] = structuredClone(rows[4]); }],
    ['Hero 1 Heart Fetter 1 LevelUpGold peer HeroInformation attribution mismatch', (_, claims) => {
      claims[0].peer.heroInformationId = 37;
    }],
    ['Hero 37 Heart Fetter 37 LevelUpGold owner attribution mismatch', rows => {
      rows[1].provenance = rows[0].provenance;
    }],
  ]) {
    const d = structuredClone(owner), e = await raw(sharedGold);
    const rows = d.internalLevelUpGold.records.splice(259);
    mutate(rows, e.records);
    d.internalLevelUpGold.records.push(...rows);
    await writeFile(join(cwd, heartDetails), pretty(d));
    await writeFile(join(cwd, sharedGold), pretty(e));
    verify([cli], oldPass, message);
  }
  // Restore every gold fixture before checking the independent materials owner.
  for (const path of [heartDetails, fk, gold, nextGold, secondGold, thirdGold, fourthGold, fifthGold, finalGold, sharedGold]) {
    await copyFile(path, join(cwd, path));
  }
  const materialLabel = 'Hero 3 Heart Fetter 3 LevelUpMaterials ';
  for (const [diagnostic, mutate] of [
    ['frozen physical row mismatch', (_, claims) => {
      claims[0].sourceRecordLocator = claims[3].sourceRecordLocator;
    }],
    ['owner attribution mismatch', rows => {
      rows[0].provenance = rows[3].provenance;
    }],
    ['ordered source item mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) {
        const items = record.LevelUpMaterials;
        [items[0], items[1]] = [items[1], items[0]];
        for (const j of [0, 1]) {
          items[j].sourceArrayIndex = j;
          if (record === claims[0]) items[j].sourceLocator = record.sourceRecordLocator+'/LevelUpMaterials/'+j;
        }
      }
    }],
    ['source count mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) record.LevelUpMaterials[0].Count = 9;
    }],
    ['ItemInfo owner attribution mismatch', rows => {
      rows[0].LevelUpMaterials[0].itemEndpointRef = 'canonical/hero-fetter-material-relations.v1.json#/itemEndpoints/11';
    }],
  ]) {
    const d = await raw(materialsPath), e = await raw(materialsProof);
    mutate(d.records, e.records);
    await writeFile(join(cwd, materialsPath), pretty(d));
    await writeFile(join(cwd, materialsProof), pretty(e));
    verify([cli], goldOutput, materialLabel+diagnostic);
  }
  for (const path of [materialsPath, materialsProof]) await copyFile(path, join(cwd, path));
  const lanceLabel = 'Hero 16 Heart Fetter 16 LevelUpMaterials ';
  for (const [diagnostic, mutate] of [
    ['frozen physical row mismatch', (_, claim) => {
      claim.sourceRecordLocator = 'data/configdata/ConfigDataHeroHeartFetterInfo.json#/50';
    }],
    ['HeroInfo FK attribution mismatch', (_, claim) => {
      claim.heroInformationId = 52;
    }],
    ['Gold evidence pointer mismatch', (_, claim) => {
      claim.heroInfoProvenance = lanceFetterEvidence+'#/information';
    }],
    ['ordered source item mismatch', (row, claim) => {
      for (const record of [row, claim]) {
        const items = record.LevelUpMaterials;
        [items[0], items[1]] = [items[1], items[0]];
        for (const j of [0, 1]) {
          items[j].sourceArrayIndex = j;
          if (record === claim) items[j].sourceLocator = record.sourceRecordLocator+'/LevelUpMaterials/'+j;
        }
      }
    }],
    ['source count mismatch', (row, claim) => {
      for (const record of [row, claim]) record.LevelUpMaterials[0].Count = 9;
    }],
    ['ItemInfo owner attribution mismatch', row => {
      row.LevelUpMaterials[1].itemEndpointRef = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json#/itemEndpoints/2';
    }],
  ]) {
    const d = await raw(materialsPath), e = await raw(lanceMaterialsProof);
    mutate(d.records[265], e.records[0]);
    await writeFile(join(cwd, materialsPath), pretty(d));
    await writeFile(join(cwd, lanceMaterialsProof), pretty(e));
    verify([cli], goldOutput, lanceLabel+diagnostic);
  }
  for (const path of [materialsPath, lanceMaterialsProof]) await copyFile(path, join(cwd, path));
  for (const path of [materialsPath, materialsProof, lanceMaterialsProof, lanceFetterEvidence]) {
    await rm(join(cwd, path));
    verify([cli], goldOutput, 'Heart Fetter LevelUpMaterials missing '+path);
    await copyFile(path, join(cwd, path));
  }
  for (const [diagnostic, mutate] of [
    ['frozen physical row mismatch', (_, claims) => {
      claims[0].sourceRecordLocator = claims[27].sourceRecordLocator;
    }],
    ['owner attribution mismatch', rows => {
      rows[0].provenance = rows[27].provenance;
    }],
    ['ordered source item mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) {
        const items = record.LevelUpMaterials;
        [items[0], items[1]] = [items[1], items[0]];
        for (const j of [0, 1]) {
          items[j].sourceArrayIndex = j;
          if (record === claims[0]) items[j].sourceLocator = record.sourceRecordLocator+'/LevelUpMaterials/'+j;
        }
      }
    }],
    ['source count mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) record.LevelUpMaterials[0].Count = 9;
    }],
    ['ItemInfo owner attribution mismatch', rows => {
      rows[0].LevelUpMaterials[1].itemEndpointRef = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json#/itemEndpoints/12';
    }],
    ['source attribution mismatch', (_, claims) => {
      claims[0].heroInfoProvenance = claims[1].heroInfoProvenance;
    }],
    ['ItemInfo owner attribution mismatch', (_, claims) => {
      claims[0].LevelUpMaterials[1].itemRecordIndex = 408;
    }],
  ]) {
    const d = await raw(materialsPath), e = await raw(firstMaterialsProof);
    mutate(d.records.slice(5,55), e.records);
    await writeFile(join(cwd, materialsPath), pretty(d));
    await writeFile(join(cwd, firstMaterialsProof), pretty(e));
    verify([cli], goldOutput, 'Hero 6 Heart Fetter 6 LevelUpMaterials '+diagnostic);
  }
  await copyFile(materialsPath, join(cwd, materialsPath));
  await copyFile(firstMaterialsProof, join(cwd, firstMaterialsProof));
  for (const [diagnostic, mutate] of [
    ['frozen physical row mismatch', (_, claims) => {
      claims[0].sourceRecordLocator = claims[7].sourceRecordLocator;
    }],
    ['owner attribution mismatch', rows => {
      rows[0].provenance = rows[7].provenance;
    }],
    ['ordered source item mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) {
        const items = record.LevelUpMaterials;
        [items[0], items[1]] = [items[1], items[0]];
        for (const j of [0, 1]) {
          items[j].sourceArrayIndex = j;
          if (record === claims[0]) items[j].sourceLocator = record.sourceRecordLocator+'/LevelUpMaterials/'+j;
        }
      }
    }],
    ['source count mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) record.LevelUpMaterials[0].Count = 9;
    }],
    ['ItemInfo owner attribution mismatch', rows => {
      rows[0].LevelUpMaterials[1].itemEndpointRef = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json#/itemEndpoints/17';
    }],
    ['source attribution mismatch', (_, claims) => {
      claims[0].heroInfoProvenance = claims[1].heroInfoProvenance;
    }],
    ['ItemInfo owner attribution mismatch', (_, claims) => {
      claims[0].LevelUpMaterials[1].itemRecordIndex = 408;
    }],
  ]) {
    const d = await raw(materialsPath), e = await raw(secondMaterialsProof);
    mutate(d.records.slice(55,105), e.records);
    await writeFile(join(cwd, materialsPath), pretty(d));
    await writeFile(join(cwd, secondMaterialsProof), pretty(e));
    verify([cli], goldOutput, 'Hero 63 Heart Fetter 63 LevelUpMaterials '+diagnostic);
  }
  await copyFile(materialsPath, join(cwd, materialsPath));
  await copyFile(secondMaterialsProof, join(cwd, secondMaterialsProof));
  for (const [diagnostic, mutate] of [
    ['frozen physical row mismatch', (_, claims) => {
      claims[0].sourceRecordLocator = claims[31].sourceRecordLocator;
    }],
    ['owner attribution mismatch', rows => {
      rows[0].provenance = rows[31].provenance;
    }],
    ['ordered source item mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) {
        const items = record.LevelUpMaterials;
        [items[0], items[1]] = [items[1], items[0]];
        for (const j of [0, 1]) {
          items[j].sourceArrayIndex = j;
          if (record === claims[0]) items[j].sourceLocator = record.sourceRecordLocator+'/LevelUpMaterials/'+j;
        }
      }
    }],
    ['source count mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) record.LevelUpMaterials[0].Count = 9;
    }],
    ['ItemInfo owner attribution mismatch', rows => {
      rows[0].LevelUpMaterials[1].itemEndpointRef = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json#/itemEndpoints/17';
    }],
    ['source attribution mismatch', (_, claims) => {
      claims[0].heroInfoProvenance = claims[1].heroInfoProvenance;
    }],
    ['ItemInfo owner attribution mismatch', (_, claims) => {
      claims[0].LevelUpMaterials[1].itemRecordIndex = 408;
    }],
  ]) {
    const d = await raw(materialsPath), e = await raw(thirdMaterialsProof);
    mutate(d.records.slice(105,155), e.records);
    await writeFile(join(cwd, materialsPath), pretty(d));
    await writeFile(join(cwd, thirdMaterialsProof), pretty(e));
    verify([cli], goldOutput, 'Hero 119 Heart Fetter 119 LevelUpMaterials '+diagnostic);
  }
  await copyFile(materialsPath, join(cwd, materialsPath));
  await copyFile(thirdMaterialsProof, join(cwd, thirdMaterialsProof));
  for (const [diagnostic, mutate] of [
    ['frozen physical row mismatch', (_, claims) => {
      claims[0].sourceRecordLocator = claims[4].sourceRecordLocator;
    }],
    ['owner attribution mismatch', rows => {
      rows[0].provenance = rows[4].provenance;
    }],
    ['ordered source item mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) {
        const items = record.LevelUpMaterials;
        [items[0], items[1]] = [items[1], items[0]];
        for (const j of [0, 1]) {
          items[j].sourceArrayIndex = j;
          if (record === claims[0]) items[j].sourceLocator = record.sourceRecordLocator+'/LevelUpMaterials/'+j;
        }
      }
    }],
    ['source count mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) record.LevelUpMaterials[0].Count = 9;
    }],
    ['ItemInfo owner attribution mismatch', rows => {
      rows[0].LevelUpMaterials[1].itemEndpointRef = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json#/itemEndpoints/7';
    }],
    ['source attribution mismatch', (_, claims) => {
      claims[0].heroInfoProvenance = claims[1].heroInfoProvenance;
    }],
    ['ItemInfo owner attribution mismatch', (_, claims) => {
      claims[0].LevelUpMaterials[1].itemRecordIndex = 411;
    }],
  ]) {
    const d = await raw(materialsPath), e = await raw(fourthMaterialsProof);
    mutate(d.records.slice(155,205), e.records);
    await writeFile(join(cwd, materialsPath), pretty(d));
    await writeFile(join(cwd, fourthMaterialsProof), pretty(e));
    verify([cli], goldOutput, 'Hero 99182 Heart Fetter 99182 LevelUpMaterials '+diagnostic);
  }
  await copyFile(materialsPath, join(cwd, materialsPath));
  await copyFile(fourthMaterialsProof, join(cwd, fourthMaterialsProof));
  for (const [diagnostic, mutate] of [
    ['frozen physical row mismatch', (_, claims) => {
      claims[1].sourceRecordLocator = claims[16].sourceRecordLocator;
    }],
    ['owner attribution mismatch', rows => {
      rows[1].provenance = rows[16].provenance;
    }],
    ['ordered source item mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) {
        const items = record.LevelUpMaterials;
        [items[0], items[1]] = [items[1], items[0]];
        for (const j of [0, 1]) {
          items[j].sourceArrayIndex = j;
          if (record === claims[0]) items[j].sourceLocator = record.sourceRecordLocator+'/LevelUpMaterials/'+j;
        }
      }
    }],
    ['source count mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) record.LevelUpMaterials[0].Count = 9;
    }],
    ['ItemInfo owner attribution mismatch', rows => {
      rows[0].LevelUpMaterials[1].itemEndpointRef = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json#/itemEndpoints/12';
    }],
    ['source attribution mismatch', (_, claims) => {
      claims[0].heroInfoProvenance = claims[1].heroInfoProvenance;
    }],
    ['ItemInfo owner attribution mismatch', (_, claims) => {
      claims[0].LevelUpMaterials[1].itemRecordIndex = 408;
    }],
  ]) {
    const d = await raw(materialsPath), e = await raw(fifthMaterialsProof);
    mutate(d.records.slice(205,255), e.records);
    await writeFile(join(cwd, materialsPath), pretty(d));
    await writeFile(join(cwd, fifthMaterialsProof), pretty(e));
    verify([cli], goldOutput, (diagnostic === 'frozen physical row mismatch' || diagnostic === 'owner attribution mismatch' ? 'Hero 99234 Heart Fetter 99234' : 'Hero 99233 Heart Fetter 99233')+' LevelUpMaterials '+diagnostic);
  }
  await copyFile(materialsPath, join(cwd, materialsPath));
  await copyFile(fifthMaterialsProof, join(cwd, fifthMaterialsProof));
  for (const [diagnostic, mutate] of [
    ['frozen physical row mismatch', (_, claims) => {
      claims[0].sourceRecordLocator = claims[1].sourceRecordLocator;
    }],
    ['owner attribution mismatch', rows => {
      rows[0].provenance = rows[1].provenance;
    }],
    ['ordered source item mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) {
        const items = record.LevelUpMaterials;
        [items[0], items[1]] = [items[1], items[0]];
        for (const j of [0, 1]) {
          items[j].sourceArrayIndex = j;
          if (record === claims[0]) items[j].sourceLocator = record.sourceRecordLocator+'/LevelUpMaterials/'+j;
        }
      }
    }],
    ['source count mismatch', (rows, claims) => {
      for (const record of [rows[0], claims[0]]) record.LevelUpMaterials[0].Count = 9;
    }],
    ['ItemInfo owner attribution mismatch', rows => {
      rows[0].LevelUpMaterials[1].itemEndpointRef = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json#/itemEndpoints/12';
    }],
    ['source attribution mismatch', (_, claims) => {
      claims[0].heroInfoProvenance = claims[1].heroInfoProvenance;
    }],
    ['ItemInfo owner attribution mismatch', (_, claims) => {
      claims[0].LevelUpMaterials[1].itemRecordIndex = 408;
    }],
  ]) {
    const d = await raw(materialsPath), e = await raw(finalMaterialsProof);
    mutate(d.records.slice(255,259), e.records);
    await writeFile(join(cwd, materialsPath), pretty(d));
    await writeFile(join(cwd, finalMaterialsProof), pretty(e));
    verify([cli], goldOutput, 'Hero 99284 Heart Fetter 99284'+' LevelUpMaterials '+diagnostic);
  }
  await copyFile(materialsPath, join(cwd, materialsPath));
  await copyFile(finalMaterialsProof, join(cwd, finalMaterialsProof));
  await copyFile(materialsPath, join(cwd, materialsPath));
  await copyFile(fifthMaterialsProof, join(cwd, fifthMaterialsProof));
  await copyFile(materialsPath, join(cwd, materialsPath));
  await copyFile(fourthMaterialsProof, join(cwd, fourthMaterialsProof));
  await copyFile(materialsPath, join(cwd, materialsPath));
  await copyFile(thirdMaterialsProof, join(cwd, thirdMaterialsProof));
  const kurama = 'Hero 84 Heart Fetter 84 LevelUpMaterials ';
  for (const [diagnostic, mutate] of [
    ['Hero 89 Heart Fetter 89 LevelUpMaterials primary HeroInformation attribution mismatch', (_, claims) => {
      claims[3].heroInformationRecordIndex = 90;
      claims[3].heartFetterReference.sourceLocator = claims[3].peer.heartFetterReference.sourceLocator;
    }],
    [kurama+'peer HeroInformation attribution mismatch', (_, claims) => {
      claims[2].peer.heartFetterReference.sourceLocator = claims[2].heartFetterReference.sourceLocator;
    }],
    [kurama+'frozen physical row mismatch', (_, claims) => {
      claims[2].sourceRecordLocator = claims[5].sourceRecordLocator;
    }],
    [kurama+'owner attribution mismatch', rows => {
      rows[261].provenance = rows[264].provenance;
    }],
    [kurama+'ordered source item mismatch', (rows, claims) => {
      for (const record of [rows[261], claims[2]]) {
        const items = record.LevelUpMaterials;
        [items[0], items[1]] = [items[1], items[0]];
        for (const j of [0, 1]) {
          items[j].sourceArrayIndex = j;
          if (record === claims[2]) items[j].sourceLocator = record.sourceRecordLocator+'/LevelUpMaterials/'+j;
        }
      }
    }],
    [kurama+'source count mismatch', (rows, claims) => {
      for (const record of [rows[261], claims[2]]) record.LevelUpMaterials[0].Count = 9;
    }],
    [kurama+'ItemInfo owner attribution mismatch', rows => {
      rows[261].LevelUpMaterials[1].itemEndpointRef = 'canonical/hero-fetter-levelup-materials-raw-internal.v1.json#/itemEndpoints/17';
    }],
    ['Shared 6 Heart Fetter LevelUpMaterials endpoint set or order mismatch', rows => {
      rows[264] = structuredClone(rows[263]);
    }],
  ]) {
    const d = await raw(materialsPath), e = await raw(sharedMaterialsProof);
    mutate(d.records, e.records);
    await writeFile(join(cwd, materialsPath), pretty(d));
    await writeFile(join(cwd, sharedMaterialsProof), pretty(e));
    verify([cli], goldOutput, diagnostic);
  }
  await copyFile(materialsPath, join(cwd, materialsPath));
  await copyFile(sharedMaterialsProof, join(cwd, sharedMaterialsProof));
  const fkClaim = await raw(secondMaterialsProof);
  fkClaim.records[49].heroInformationRecordIndex = 118;
  await writeFile(join(cwd, secondMaterialsProof), pretty(fkClaim));
  await copyFile(materialsPath, join(cwd, materialsPath));
  verify([cli], goldOutput, 'Hero 118 Heart Fetter 118 LevelUpMaterials source attribution mismatch');
  await copyFile(secondMaterialsProof, join(cwd, secondMaterialsProof));
  const duplicate = await raw(materialsPath); duplicate.records[104] = structuredClone(duplicate.records[103]);
  await writeFile(join(cwd, materialsPath), pretty(duplicate));
  verify([cli], goldOutput, 'Second 50 Heart Fetter LevelUpMaterials endpoint set or order mismatch');
  await copyFile(materialsPath, join(cwd, materialsPath));
  await copyFile(firstMaterialsProof, join(cwd, firstMaterialsProof));
  const reordered = await raw(materialsPath);
  const rows = reordered.records;
  [rows[5], rows[6]] = [rows[6], rows[5]];
  await writeFile(join(cwd, materialsPath), pretty(reordered));
  verify([cli], goldOutput, 'First 50 Heart Fetter LevelUpMaterials endpoint set or order mismatch');
  await copyFile(materialsPath, join(cwd, materialsPath));

  const itemProof = 'evidence/source/bonds/hero6-to-99286-selected33-fetter-4-5-levelup-materials-raw.v1.json';
  const items = await raw(itemProof);
  items.itemEndpoints[0] = structuredClone(items.itemEndpoints[2]);
  await writeFile(join(cwd, itemProof), pretty(items));
  verify([cli], goldOutput, 'Heart Fetter LevelUpMaterials ItemInfo definition mismatch');
  await copyFile(itemProof, join(cwd, itemProof));
  await rm(join(cwd, firstMaterialsProof));
  verify([cli], goldOutput, 'Heart Fetter LevelUpMaterials missing '+firstMaterialsProof);
  // The imported legacy entry point must not require or publish the internal claims.
  await rm(join(cwd, gold));
  verify(['--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import { validateHero15HeartFetterRawDetails } from ${JSON.stringify(new URL('./validate-hero15-heart-fetter-raw-details.mjs', import.meta.url).href)};
    assert.deepEqual(await validateHero15HeartFetterRawDetails(), {
      endpoints:1, fields:6, existingRawConditionRows:4, conditionType7Meaning:'MANUAL_REVIEW', publication:false
    });
  `], oldPass);
} finally {
  await rm(cwd, {recursive:true, force:true});
}
