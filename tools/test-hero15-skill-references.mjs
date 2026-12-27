import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { appendFile, cp, mkdir, mkdtemp, readFile, rm, unlink, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const source=process.cwd(),temp=await mkdtemp(join(tmpdir(),'hero15-skill-references-')),repo=join(temp,'repo');
const centralEvidence='evidence/source/configdata/hero-15-central-discipline-skill.v1.json';
const acquisitionCanonical = 'canonical/hero-job-level-skill-acquisition-references-internal.v1.json';
const acquisitionEvidence = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-3-7.v1.json';
const nextEvidence = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-8-19.v1.json';
const thirdEvidence = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-20-51.v1.json';
const thirdRaw = 'evidence/source/configdata/hero-job-level-raw-stats-normal-22-53.v1.json';
const fourthEvidence = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-52-103.v1.json';
const fourthRaw = 'evidence/source/configdata/hero-job-level-raw-stats-normal-54-84.v1.json';
const fifthRaw = 'evidence/source/configdata/hero-job-level-raw-stats-normal-85-138.v1.json';
const fifthEvidence = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-104-99168.v1.json';
const sixthRaw = 'evidence/source/configdata/hero-job-level-raw-stats-normal-139-99200.v1.json';
const sixthEvidence = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99169-99218.v1.json';
const seventhRaw = 'evidence/source/configdata/hero-job-level-raw-stats-normal-99201-99250.v1.json';
const seventhEvidence = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99219-99268.v1.json';
const eighthRaw = 'evidence/source/configdata/hero-job-level-raw-stats-normal-99251-99287.v1.json';
const eighthEvidence = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99269-99287.v1.json';

const matthewEvidence = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-matthew.v1.json';
const matthewRaw = 'evidence/source/configdata/hero-job-level-raw-stats-normal-matthew.v1.json';

const pilotProof = 'evidence/source/configdata/hero-direct-skill-references-normal-pilot-4-14-18-22-24.v1.json';
const lanceOrdinary = 'evidence/source/configdata/hero-16-ordinary-skills.v1.json';
const continuationProof = "evidence/source/configdata/hero-direct-skill-references-normal-selected-singleton29.v1.json";
const multiProof = 'evidence/source/configdata/hero-direct-skill-references-normal-selected-multislot-pilot.v1.json';
const finalProof = 'evidence/source/configdata/hero-direct-skill-references-normal-selected-multislot-final1.v1.json';
const finalPass = 'NORMAL direct Skill multi-slot completion: PASS (one Hero; one reference; existing selected endpoint)';
const multiPass = 'NORMAL direct Skill multi-slot pilot: PASS (five Heroes; six references; existing selected endpoints)';
const continuationPass = 'NORMAL direct Skill reference continuation: PASS (29 Heroes; 29 references; existing selected endpoints)';
const pilotPass = 'NORMAL direct Skill reference pilot: PASS (five Heroes; five references; existing selected endpoints)';
const paths=[
 pilotProof, continuationProof, multiProof, finalProof, lanceOrdinary,
 matthewEvidence, matthewRaw,
 eighthEvidence,
 seventhEvidence, eighthRaw,
 sixthEvidence, seventhRaw,
 fifthEvidence, sixthRaw,
 fourthEvidence, fourthRaw, fifthRaw,
 thirdEvidence, thirdRaw,
 nextEvidence, 'evidence/source/configdata/hero-job-level-raw-stats-normal-10-11-12-13-14-17-18-19-20-21.v1.json',
 acquisitionCanonical, acquisitionEvidence, 'canonical/hero-job-level-raw-stats-internal.v1.json',
 'evidence/source/configdata/hero-job-level-raw-stats-normal-3-4-5-7-9.v1.json',
 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-5-6-8.json',
 'evidence/source/configdata/ConfigDataJobLevelInfo.records-hero-6-8-raw-stats.v1.json',
 'evidence/source/configdata/hero-16-central-discipline-skill.v1.json', centralEvidence,'canonical/hero-identities.v1.json',
 'evidence/source/jobs/hero15-job-skill-references.v1.json',
 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json',
 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-15-job-level-raw-stats.v1.json',
 'canonical/hero-skill-references.v1.json','canonical/skills.v1.json','canonical/hero-job-relations.v1.json',
 'canonical/hero-job-level-raw-stats.v1.json','canonical/hero-job-advancement-relations.v1.json','canonical/hero-talent-star-skills.v1.json',
 'tools/validate-hero15-skill-references.mjs'
];
await Promise.all(paths.map(async p=>{const target=join(repo,p);await mkdir(dirname(target),{recursive:true});await cp(join(source,p),target)}));
const run=(cwd=repo)=>spawnSync(process.execPath,['tools/validate-hero15-skill-references.mjs'],{cwd,encoding:'utf8'});
const pass=(r,label)=>{if(r.error||r.signal||r.status!==0)throw new Error(`${label} failed: ${r.error?.message||r.signal||r.stderr}`)};
const reject=(r,label,pattern)=>{if(r.error||r.signal||r.status===0)throw new Error(`${label} accepted: ${r.error?.message||r.stdout}`);assert.match(`${r.stdout}\n${r.stderr}`,pattern,label)};
async function mutate(path,fn,label,pattern){const f=join(repo,path),original=await readFile(f,'utf8');try{const value=JSON.parse(original);fn(value);await writeFile(f,`${JSON.stringify(value,null,2)}\n`);reject(run(),label,pattern)}finally{await writeFile(f,original)}}
function assertCoverage(result, records) {
  pass(result, 'candidate skill reference CLI');
  assert.equal(result.stderr, '');
  const lines = result.stdout.trimEnd().split(/\r?\n/);
  assert.equal(lines[0], 'Hero 15 Skill reference validation: PASS (references=11; HeroDirect=1; JobLevelGotSkill=8; CentralDiscipline=2; no publication)');
  assert.equal(lines[1], pilotPass);
  assert.equal(lines[2], continuationPass);
  assert.equal(lines[3], multiPass);
  assert.equal(lines[4], finalPass);
  const providers = [...new Set(records.map(row => row.provenance.reference.split('#')[0]))];
  assert.deepEqual(providers, [acquisitionEvidence, nextEvidence, thirdEvidence, fourthEvidence, fifthEvidence, sixthEvidence, seventhEvidence, eighthEvidence, matthewEvidence], 'Required acquisition evidence packets');
  assert.match(result.stdout, /Internal GotSkill references: PASS \(Heroes=265, Connections=1376, slots=5737, references=1895\)/);
  const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  assert.equal(records.length, 1895);
  assert.equal(digest(records.slice(0, 40)), '7fbe046d0ce274204f25822382b0f080db02bdadd65b49130a69f3ecf8b0edbd');
  assert.equal(digest(records.slice(40, 118)), 'e5a355d9f29d5bda0eb42b79c50499a83d75caa034bd212d7ca2f62eb85cbb0c');
  assert.equal(digest(records.slice(0, 118)), '5a646107ce8c4a0a079e536bb579c6937356f911d806b5959beea717776235b5');
  assert.equal(digest(records.slice(118, 336)), '6286966af4dec27850500e711e7a1a443498f6979dbf588f66d1fedcd2325d90');
  assert.equal(digest(records.slice(0, 336)), 'e906fe2567fd5c2e390f885eaa32bed695b1b6bc44644ec289e99bea0ffc68b5');
  assert.equal(digest(records.slice(336, 705)), 'fa65dd96567ff5dde3271c812d4e4f7e361e3a27918addd2d5da95e7bce61aa4');
  assert.equal(digest(records.slice(0, 705)), '1ad1048b5b3c76f1980403abecac0ae837c8016c974eab49843c33ca5027a7f9');
  assert.equal(digest(records.slice(705, 1076)), 'c80453f10df69bbd94b99c1b9695b0f7d55bfc2d285ac898b1b36fe920d147a6');
  assert.equal(digest(records.slice(0, 1076)), '60c4a7115a86bf641528bb6abfe0c3c6ed5338c7a33803bf31d86f8bf2b46a1d');
  assert.equal(digest(records.slice(1076, 1432)), '9ad5440318c9f88655e5e3eece5152ad454030722a33273ad07a7fca22be12f6');
  assert.equal(digest(records.slice(0, 1432)), 'd9574a9bb244377929346f5245c363166ecbc214f762d519b0c8feb067c505b0');
  assert.equal(digest(records.slice(1432, 1760)), '4309c7774232971ae88d68bf1eee002f96eff1c92d831a43ef6d416339894387');
  assert.equal(digest(records.slice(0, 1760)), 'a2c7ac950c2801f4a2bcdd3dcc68be2ee97463099af3bad92c1642c53cae33be');
  assert.equal(digest(records.slice(1760, 1879)), '49060df1a06023c414f830921c82cfd150037d327c4c7ad8df1cac5f7d2a19b8');
  assert.equal(digest(records.slice(0, 1879)), '9351bc8b2d148e2496efd8eb8f952eb8eb505757a75462f2f47bd2517f9d0d9d');
  assert.equal(digest(records.slice(1879)), '6ed354ef92b7ffef84e87bc0504b9f28f7ea0bd4e1f4a4c642557e19a84ecd61');
  assert.equal(digest(records), '7ffe9771813750f56667099a51c954adeac53379dd138f1560f8440458589a8a');
}

async function testDirectPilot(owner, skills) {
  const canonical = 'Hero 15 Skill reference validation failed [CANONICAL]: Canonical references differ from independently pinned source references';
  const failure = (code, message) => `NORMAL direct Skill reference pilot failed [${code}]: ${message}`;
  const setError = failure('SET', 'Ordered Hero and Skill pairs differ');
  const edit = (path, change) => [path, async (file, original) => {
    const input = JSON.parse(original);
    change(input);
    await writeFile(file, JSON.stringify(input, null, 2) + '\n');
  }];
  const removeProof = [pilotProof, file => unlink(file)];
  const appendLF = path => [path, file => appendFile(file, '\n')];
  const swap = (i, j) => ({ records }) => { [records[i], records[j]] = [records[j], records[i]]; };
  const cases = [
    [canonical, edit(owner, v => { v.records[0].heroId = 4; }), removeProof],
    [canonical, edit(owner, swap(0, 11))],
    [failure('LOAD', 'Pilot proof missing'), removeProof],
    [failure('LOAD', 'Pilot proof JSON invalid'), [pilotProof, file => writeFile(file, '{')]],
    [failure('SCHEMA', 'Pilot proof fields differ'), edit(pilotProof, v => { v.records[0].rawRecord.TypeText = '支援'; })],
    [failure('SOURCE', 'HeroInfo source pin differs'), edit(pilotProof, v => { v.source.commit = 'main'; })],
    [setError, edit(pilotProof, v => { v.records[0].rawRecord.ID = 15; })],
    [setError, edit(pilotProof, v => { v.records[1].rawRecord.Skills_ID = [10705]; })],
    [setError, edit(pilotProof, swap(0, 1))],
    [failure('LOCATOR', 'HeroInfo physical locator differs for Hero 4'), edit(pilotProof, v => {
      v.records[0].heroSourceRecordIndex = 14;
      v.records[0].fieldLocator = '/14/Skills_ID/0';
    })],
    [failure('LOCATOR', 'HeroInfo physical locator differs for Hero 14'), edit(pilotProof, v => {
      v.records[1].fieldLocator = '/13/GotSkill_ID';
    })],
    [failure('ENDPOINT', 'Selected Skill identity differs for Hero 14'), edit(skills, v => {
      v.records = v.records.filter(row => row.skillId !== 10401);
    })],
    [failure('ENDPOINT', 'Selected Skill source origin differs for Hero 14'), edit(lanceOrdinary, v => {
      assert.equal(v.skills[0].ID, 10401);
      v.skills[0].index++;
    })],
    [canonical, edit(owner, v => { v.records[11].sourceField = 'ConfigDataJobLevelInfo.GotSkill_ID'; })],
    [canonical, edit(owner, v => { v.records[11].endpointNamespace = 'ConfigDataJobInfo.ID'; })],
    [canonical, edit(owner, v => { v.records.push(v.records.at(-1)); })],
    [failure('BYTES', 'Pilot proof bytes differ'), appendLF(pilotProof), appendLF(owner)],
    [failure('BYTES', 'Canonical references bytes differ'), appendLF(owner)],
    [canonical, edit(owner, v => { v.records.pop(); })],
    [canonical, edit(owner, swap(11, 12))],
  ];
  assert.equal(cases.length, 20);
  for (const [i, [expected, ...changes]] of cases.entries()) {
    const label = `Direct Skill pilot case ${i + 1}`;
    const originals = new Map();
    try {
      for (const [path, change] of changes) {
        const file = join(repo, path);
        const original = await readFile(file);
        originals.set(file, original);
        await change(file, original);
      }
      const result = run();
      assert.equal(result.status, 1, label);
      assert.equal(result.stderr.split(/\r?\n/).find(line => line.startsWith('Error:')), 'Error: ' + expected, label);
      assert.ok(!result.stdout.includes(pilotPass), label);
    } finally {
      for (const [file, original] of originals) await writeFile(file, original);
    }
  }
  console.log('NORMAL direct Skill reference pilot tests: PASS (20 CLI negatives)');
}


async function testDirectContinuation(owner) {
  const canonical = 'Hero 15 Skill reference validation failed [CANONICAL]: Canonical references differ from independently pinned source references';
  const prefix = 'NORMAL direct Skill reference continuation failed';
  const edit = fn => async (file, bytes) => {
    const doc = JSON.parse(bytes); fn(doc); await writeFile(file, JSON.stringify(doc, null, 2) + '\n');
  };
  const suite = [
    [continuationProof, file => unlink(file), `${prefix} [LOAD]: Pilot proof missing`],
    [continuationProof, file => writeFile(file, '{'), `${prefix} [LOAD]: Pilot proof JSON invalid`],
    [continuationProof, edit(d => { d.records[0].rawRecord.extra = 0; }), `${prefix} [SCHEMA]: Pilot proof fields differ`],
    [continuationProof, edit(d => { d.source.commit = 'main'; }), `${prefix} [SOURCE]: HeroInfo source pin differs`],
    [continuationProof, edit(d => { d.records[0].rawRecord.Skills_ID = [10801]; }), `${prefix} [SET]: Ordered Hero and Skill pairs differ`],
    [continuationProof, edit(d => { d.records[0].heroSourceRecordIndex = 65; d.records[0].fieldLocator = '/65/Skills_ID/0'; }), `${prefix} [LOCATOR]: HeroInfo physical locator differs for Hero 16`],
    [lanceOrdinary, edit(d => { d.skills[2].index++; }), `${prefix} [ENDPOINT]: Selected Skill source origin differs for Hero 16`],
    [owner, edit(d => { d.records[16].provenance.reference = d.records[17].provenance.reference; }), canonical],
    [owner, edit(d => { d.records.splice(16, 1); }), canonical],
    [owner, edit(d => { [d.records[16], d.records[17]] = [d.records[17], d.records[16]]; }), canonical],
    [continuationProof, file => appendFile(file, '\n'), `${prefix} [BYTES]: Pilot proof bytes differ`],
  ];
  assert.equal(suite.length, 11);
  for (const [path, mutateFile, expected] of suite) {
    const file = join(repo, path);
    const original = await readFile(file);
    try {
      await mutateFile(file, original);
      const result = run();
      assert.equal(result.status, 1);
      assert.equal(result.stderr.split(/\r?\n/).find(line => line.startsWith('Error:')), 'Error: ' + expected);
      assert.ok(!result.stdout.includes(continuationPass));
    } finally {
      await writeFile(file, original);
    }
  }
  console.log('NORMAL direct Skill continuation tests: PASS (11 CLI negatives)');
}


async function testMultiSlot(owner) {
  const canonical = 'Hero 15 Skill reference validation failed [CANONICAL]: Canonical references differ from independently pinned source references';
  const prefix = 'NORMAL direct Skill multi-slot pilot failed';
  const edit = fn => async (f, raw) => {
    const d = JSON.parse(raw); fn(d); await writeFile(f, JSON.stringify(d, null, 2) + '\n');
  };
  const suite = [
    [multiProof, f => unlink(f), `${prefix} [LOAD]: Pilot proof missing`],
    [multiProof, edit(d => { d.records[0].sourceSkillSlot = 0; d.records[0].fieldLocator = d.records[0].fieldLocator.replace(/1$/, '0'); }), `${prefix} [LOCATOR]: HeroInfo physical locator differs for Hero 99222`],
    [multiProof, edit(d => { d.records[1].rawRecord.Skills_ID = [10801]; }), `${prefix} [SET]: Ordered Hero and Skill pairs differ`],
    [multiProof, edit(d => { d.records.splice(3, 1); }), `${prefix} [SET]: Ordered Hero and Skill pairs differ`],
    [multiProof, edit(d => { [d.records[2], d.records[3]] = [d.records[3], d.records[2]]; }), `${prefix} [LOCATOR]: HeroInfo physical locator differs for Hero 99246`],
    [owner, edit(d => { [d.records[11], d.records[12]] = [d.records[12], d.records[11]]; }), canonical],
    [owner, edit(d => { [d.records[16], d.records[17]] = [d.records[17], d.records[16]]; }), canonical],
    [owner, edit(d => { d.records[45].provenance.reference = d.records[45].provenance.reference.replace(/1$/, '0'); }), canonical],
    [multiProof, f => appendFile(f, '\n'), `${prefix} [BYTES]: Pilot proof bytes differ`],
  ];
  assert.equal(suite.length, 9);
  for (const [path, change, reason] of suite) {
    const file = join(repo, path); const original = await readFile(file);
    try {
      await change(file, original);
      const result = run();
      assert.equal(result.status, 1);
      assert.equal(result.stderr.split(/\r?\n/).find(line => line.startsWith('Error:')), 'Error: ' + reason);
      assert.ok(!result.stdout.includes(multiPass));
    } finally {
      await writeFile(file, original);
    }
  }
  console.log('NORMAL direct Skill multi-slot pilot tests: PASS (9 CLI negatives)');
}


async function testMultiSlotCompletion(owner) {
  const prefix = 'NORMAL direct Skill multi-slot completion failed';
  const canonical = 'Hero 15 Skill reference validation failed [CANONICAL]: Canonical references differ from independently pinned source references';
  const edit = fn => async (f, raw) => {
    const data = JSON.parse(raw);
    fn(data);
    await writeFile(f, JSON.stringify(data, null, 2) + '\n');
  };
  const suite = [
    [finalProof, f => unlink(f), `${prefix} [LOAD]: Pilot proof missing`],
    [finalProof, edit(d => { d.records[0].rawRecord.Skills_ID.shift(); }), `${prefix} [SET]: Ordered Hero and Skill pairs differ`],
    [finalProof, edit(d => { d.records[0].sourceSkillSlot = 1; d.records[0].fieldLocator = '/268/Skills_ID/1'; }), `${prefix} [LOCATOR]: HeroInfo physical locator differs for Hero 99286`],
    [owner, edit(d => { d.records[51].provenance.reference = d.records[51].provenance.reference.replace(/2$/, '1'); }), canonical],
    [finalProof, f => appendFile(f, '\n'), `${prefix} [BYTES]: Pilot proof bytes differ`],
  ];
  assert.equal(suite.length, 5);
  for (const [path, change, expected] of suite) {
    const file = join(repo, path);
    const original = await readFile(file);
    try {
      await change(file, original);
      const result = run();
      assert.equal(result.status, 1);
      const firstError = result.stderr.split(/\r?\n/).find(line => line.startsWith('Error:'));
      assert.equal(firstError, 'Error: ' + expected);
      assert.ok(!result.stdout.includes(finalPass));
      console.log(firstError);
    } finally {
      await writeFile(file, original);
    }
  }
  console.log('NORMAL direct Skill multi-slot completion tests: PASS (5 CLI negatives)');
}

try{
 const checkedIn = JSON.parse(await readFile(join(source, acquisitionCanonical), 'utf8'));
 assertCoverage(run(source), checkedIn.records);
 const baseline = run();
 pass(baseline, 'valid 11-reference fixture');
 const c='canonical/hero-skill-references.v1.json',e='evidence/source/jobs/hero15-job-skill-references.v1.json',s='canonical/skills.v1.json',talent='canonical/hero-talent-star-skills.v1.json',jobs='canonical/hero-job-relations.v1.json',stats='canonical/hero-job-level-raw-stats.v1.json';
 await mutate(c,v=>{v.records[0].heroId=8},'wrong Hero ID',/\[CANONICAL\]/);
 await mutate(c,v=>{v.records[1].jobConnectionId=155},'wrong JobConnection ID',/\[CANONICAL\]/);
 await mutate(c,v=>{v.records[1].jobId=703},'wrong Job ID',/\[CANONICAL\]/);
 await mutate(c,v=>{v.records[1].jobLevelId=1551},'wrong JobLevel ID',/\[CANONICAL\]/);
 await mutate(c,v=>{v.records[1].skillId=10805},'wrong Skill endpoint',/\[CANONICAL\]/);
 await mutate(c,v=>{v.records[0].sourceField='ConfigDataJobLevelInfo.GotSkill_ID'},'wrong Source Field',/\[CANONICAL\]/);
 await mutate(c,v=>{v.records[0].endpointNamespace='ConfigDataJobConnectionInfo.ID'},'wrong ID namespace',/\[CANONICAL\]/);
 await mutate(c,v=>{v.records[0].referenceKind='JOB_LEVEL_SKILL_ACQUISITION'},'direct reference promoted to acquisition',/\[CANONICAL\]/);
 await mutate(c,v=>{v.records[1].direction='Skill-to-Hero'},'reversed relation direction field',/\[CANONICAL\]/);
 await mutate(c,v=>{v.records.push(v.records[1])},'duplicate reference',/\[CANONICAL\]/);
 await mutate(c,v=>{v.records.splice(v.records.findIndex(row=>row.skillId===90089),1)},'missing Hero 15 reference',/\[CANONICAL\]/);
 await mutate(c,v=>{v.records[1].provenance.reference='bad'},'relation provenance moved',/\[CANONICAL\]/);
 await mutate(e,v=>{v.heroInfoSource.selectedFields.Skills_ID=[99999]},'Hero source reference changed',/\[HERO_SOURCE\]/);
 await mutate(e,v=>{v.heroInfoSource.gitBlobSha1='0'.repeat(40)},'Hero Source Blob changed',/\[HERO_SOURCE\]/);
 await mutate(e,v=>{v.references[0].fieldLocator+='x'},'Hero field locator changed',/\[HERO_REFERENCE\]/);
 await mutate(e,v=>{v.references[1].jobId=707},'JobLevel Job endpoint changed',/\[JOBLEVEL_REFERENCE\]/);
 await mutate(e,v=>{v.references[1].skillId=99999},'JobLevel Skill reference changed',/\[JOBLEVEL_REFERENCE\]/);
 await mutate(e,v=>{v.references[1].fieldLocator='ConfigDataHeroInfo.Skills_ID'},'Source Field conflated',/\[JOBLEVEL_REFERENCE\]/);
 await mutate(e,v=>{v.jobLevelSource.gitBlobSha1='0'.repeat(40)},'JobLevel source pin changed',/\[JOBLEVEL_SOURCE\]/);
 await mutate(e,v=>{v.protobufFieldContract.jobLevelGotSkillIdFieldNumber=19},'protobuf field number changed',/\[FIELD_CONTRACT\]/);
 await mutate(e,v=>{v.endpointNamespace='ConfigDataJobLevelInfo.ID'},'endpoint namespace confused',/\[SKILL_NAMESPACE\]/);
 await mutate(s,v=>{v.records.find(x=>x.skillId===10816).skillId=19999},'SkillInfo endpoint removed',/\[SKILL_ENDPOINT\]/);
 await mutate(jobs,v=>{v.records.find(x=>x.heroId===15&&x.jobId===803).jobId=804},'Hero Job membership regression',/\[HERO_JOB_PARITY\]/);
 await mutate(stats,v=>{v.records.find(x=>x.heroId===15&&x.jobLevelId===1512).jobConnectionId=152},'JobLevel context regression',/\[JOBLEVEL_CONTEXT\]/);
 await mutate(talent,v=>{v.records=v.records.filter(r=>!(r.heroId===15 && r.star===6))},'Talent relation regression',/\[TALENT_BASELINE\]/);
 await mutate(centralEvidence,v=>{v.heroInfo.rawRecord.CastingLawSkill_ID=90085},'wrong explicit CastingLawSkill_ID',/\[CENTRAL_SOURCE\]/);
 await mutate(centralEvidence,v=>{v.predecessorResolver.namespace='ConfigDataHeroInfo.CastingLawSkill_ID -> ConfigDataJobInfo.ID'},'wrong Central Discipline namespace',/\[CENTRAL_NAMESPACE\]/);
 await mutate(c,v=>{v.records.find(row=>row.skillId===90089).referenceKind='HERO_DIRECT_SKILL_REFERENCE'},'Central Discipline conflated with ordinary Hero Skill',/\[CANONICAL\]/);
 await mutate(s,v=>{v.records=v.records.filter(row=>row.skillId!==90089)},'missing Central Discipline Skill identity',/\[CENTRAL_ENDPOINT\]/);
 await mutate(c,v=>{
  const index = v.records.findIndex(row => row.heroId === 16 && row.skillId === 90092
    && row.referenceKind === 'HERO_CENTRAL_DISCIPLINE_SKILL_REFERENCE');
  assert.notEqual(index, -1);
  v.records.splice(index, 1);
 },'missing Hero 16 reference',/\[CANONICAL\]/);
 console.log('Hero Skill reference tests: PASS (11 references, 29 negative controls)');
 assertCoverage(baseline, checkedIn.records);
 await testDirectPilot(c, s);
 await testDirectContinuation(c);
 await testMultiSlot(c);
 await testMultiSlotCompletion(c);
 for (const path of [acquisitionCanonical, acquisitionEvidence, nextEvidence, thirdEvidence, thirdRaw, fourthEvidence, fourthRaw, fifthRaw, fifthEvidence, sixthRaw, sixthEvidence, seventhRaw, seventhEvidence, eighthRaw, eighthEvidence, matthewRaw, matthewEvidence]) {
   const target = join(repo, path);
   await rm(target);
   try {
     const result = run();
     reject(result, 'missing ' + path, /ENOENT/);
     assert.ok(result.stderr.includes(target), 'Expected required read of ' + path);
   } finally {
     await cp(join(source, path), target);
   }
 }
 await mutate(acquisitionEvidence, input => {
   input.heroInfo[0].ID = 8;
 }, 'unauthorized Hero', /\[ACQUISITION_HERO\]/);
 await mutate(acquisitionEvidence, input => {
   const connection = input.connections.find(row => row.ID === 31);
   assert.deepEqual(connection.JobLevels_ID, [311, 312, 313]);
   connection.JobLevels_ID.pop();
 }, 'omitted explicit slot', /\[ACQUISITION_SLOTS\].*31/);
 await mutate(acquisitionEvidence, input => {
   const from = input.levels.find(row => row.ID === 312);
   const to = input.levels.find(row => row.ID === 313);
   assert.equal(from.GotSkill_ID, 10113);
   assert.ok(!Object.hasOwn(to, 'GotSkill_ID'));
   to.GotSkill_ID = from.GotSkill_ID;
   delete from.GotSkill_ID;
 }, 'skill moved to another equal-threshold slot', /\[ACQUISITION_FIELD\].*312/);
 await mutate(acquisitionEvidence, input => {
   const endpoint = input.skills.find(row => row.ID === 10113);
   assert.equal(endpoint.recordIndex, 1816);
   endpoint.recordIndex = 1807;
 }, 'wrong physical SkillInfo row', /\[ACQUISITION_ENDPOINT\].*10113/);
 await mutate(acquisitionCanonical, input => {
   const record = input.records.find(row => row.jobLevelId === 312);
   assert.equal(record.skillId, 10113);
   record.skillId = 10102;
 }, 'canonical endpoint switched to another admitted skill', /\[ACQUISITION_CANONICAL\]/);
 await mutate(nextEvidence, input => {
   const from = input.levels.find(row => row.ID === 802);
   const to = input.levels.find(row => row.ID === 803);
   assert.equal(from.GotSkill_ID, 10705);
   assert.ok(!Object.hasOwn(to, 'GotSkill_ID'));
   to.GotSkill_ID = from.GotSkill_ID;
   delete from.GotSkill_ID;
 }, 'Hero 8 skill moved to the next source slot', /\[ACQUISITION_FIELD\].*802/);
 await mutate(nextEvidence, input => {
   const endpoint = input.skills.find(row => row.ID === 10705);
   assert.equal(endpoint.recordIndex, 1894);
   endpoint.recordIndex = 1892;
 }, 'next packet physical endpoint changed', /\[ACQUISITION_ENDPOINT\].*10705/);
 await mutate(acquisitionCanonical, input => {
   const row = input.records.find(row => row.jobLevelId === 802);
   assert.equal(row.skillId, 10705);
   row.skillId = 10703;
 }, 'next canonical references a different approved endpoint', /\[ACQUISITION_CANONICAL\]/);

 await mutate(jobs, input => {
   input.records.find(row => row.heroId === 20 && row.jobId === 301).provenance = input.records.find(row => row.heroId === 20 && row.jobId === 301).provenance.replace('connectionId=200', 'connectionId=201');
 }, 'wrong Hero 20 attribution', /\[ACQUISITION_CONTEXT\].*Normal Job attribution differs for 200/);
 await mutate(thirdEvidence, input => {
   const slots = input.connections.find(row => row.ID === 200).JobLevels_ID;
   [slots[1], slots[2]] = [slots[2], slots[1]];
 }, 'Hero 20 reordered slots', /\[ACQUISITION_SLOTS\].*Source slots differ for 200/);
 await mutate(thirdEvidence, input => {
   const a = input.levels.find(row => row.ID === 2002), b = input.levels.find(row => row.ID === 2003);
   assert.equal(a.GotSkill_ID, 10314); assert.ok(!Object.hasOwn(b, 'GotSkill_ID'));
   b.GotSkill_ID = a.GotSkill_ID; delete a.GotSkill_ID;
 }, 'Hero 20 shifted reference', /\[ACQUISITION_FIELD\].*2002/);
 await mutate(thirdEvidence, input => {
   const row = input.skills.find(row => row.ID === 10314); assert.equal(row.recordIndex, 1853); row.recordIndex = 1841;
 }, 'Hero 20 wrong endpoint', /\[ACQUISITION_ENDPOINT\].*10314/);
 await mutate(acquisitionCanonical, input => {
   const row = input.records.find(row => row.jobLevelId === 2002); assert.equal(row.skillId, 10314); row.skillId = 10301;
 }, 'Hero 20 canonical change', /\[ACQUISITION_CANONICAL\].*Ordered internal canonical differs/);

 await mutate(jobs, input => {
   const row = input.records.find(row => row.heroId === 89 && row.jobId === 219);
   row.provenance = row.provenance.replace('connectionId=890', 'connectionId=891');
 }, 'Hero 89 wrong attribution', /\[ACQUISITION_CONTEXT\].*Normal Job attribution differs for 890/);
 await mutate(fourthEvidence, input => {
   const slots = input.connections.find(row => row.ID === 520).JobLevels_ID;
   [slots[1], slots[2]] = [slots[2], slots[1]];
 }, 'Hero 52 reordered slots', /\[ACQUISITION_SLOTS\].*Source slots differ for 520/);
 await mutate(fourthEvidence, input => {
   const a = input.levels.find(row => row.ID === 5202), b = input.levels.find(row => row.ID === 5203);
   assert.equal(a.GotSkill_ID, 11730); assert.ok(!Object.hasOwn(b, 'GotSkill_ID'));
   b.GotSkill_ID = a.GotSkill_ID; delete a.GotSkill_ID;
 }, 'Hero 52 shifted reference', /\[ACQUISITION_FIELD\].*5202/);
 await mutate(fourthEvidence, input => {
   const row = input.skills.find(row => row.ID === 11730); row.recordIndex++;
 }, 'Hero 52 wrong endpoint', /\[ACQUISITION_ENDPOINT\].*11730/);
 await mutate(acquisitionCanonical, input => {
   const row = input.records.find(row => row.jobLevelId === 5202); assert.equal(row.skillId, 11730); row.skillId = 10504;
 }, 'Hero 52 canonical change', /\[ACQUISITION_CANONICAL\].*Ordered internal canonical differs/);

 await mutate(jobs, input => {
   const row = input.records.find(row => row.heroId === 99168 && row.jobId === 808);
   row.provenance = row.provenance.replace('connectionId=991685', 'connectionId=991684');
 }, 'Hero 99168 wrong attribution', /\[ACQUISITION_CONTEXT\].*Normal Job attribution differs for 991685/);
 await mutate(fifthEvidence, input => {
   const slots = input.connections.find(row => row.ID === 1040).JobLevels_ID;
   [slots[1], slots[2]] = [slots[2], slots[1]];
 }, 'Hero 104 reordered slots', /\[ACQUISITION_SLOTS\].*Source slots differ for 1040/);
 await mutate(fifthEvidence, input => {
   const a = input.levels.find(row => row.ID === 10402), b = input.levels.find(row => row.ID === 10403);
   assert.equal(a.GotSkill_ID, 5024); assert.ok(!Object.hasOwn(b, 'GotSkill_ID'));
   b.GotSkill_ID = a.GotSkill_ID; delete a.GotSkill_ID;
 }, 'Hero 104 shifted reference', /\[ACQUISITION_FIELD\].*10402/);
 await mutate(fifthEvidence, input => {
   const row = input.skills.find(row => row.ID === 5024); assert.equal(row.recordIndex, 1787); row.recordIndex = 1838;
 }, 'Hero 104 wrong endpoint', /\[ACQUISITION_ENDPOINT\].*5024/);
 await mutate(acquisitionCanonical, input => {
   const row = input.records.find(row => row.jobLevelId === 10402); assert.equal(row.skillId, 5024); row.skillId = 10223;
 }, 'Hero 104 canonical change', /\[ACQUISITION_CANONICAL\].*Ordered internal canonical differs/);

 await mutate(jobs, input => {
   const row = input.records.find(row => row.heroId === 99218 && row.jobId === 1215);
   row.provenance = row.provenance.replace('connectionId=992180', 'connectionId=992181');
 }, 'Hero 99218 wrong attribution', /\[ACQUISITION_CONTEXT\].*Normal Job attribution differs for 992180/);
 await mutate(sixthEvidence, input => {
   const slots = input.connections.find(row => row.ID === 991690).JobLevels_ID;
   [slots[1], slots[2]] = [slots[2], slots[1]];
 }, 'Hero 99169 reordered slots', /\[ACQUISITION_SLOTS\].*Source slots differ for 991690/);
 await mutate(sixthEvidence, input => {
   const a = input.levels.find(row => row.ID === 9916902), b = input.levels.find(row => row.ID === 9916903);
   assert.equal(a.GotSkill_ID, 12383); assert.ok(!Object.hasOwn(b, 'GotSkill_ID'));
   b.GotSkill_ID = a.GotSkill_ID; delete a.GotSkill_ID;
 }, 'Hero 99169 shifted reference', /\[ACQUISITION_FIELD\].*9916902/);
 await mutate(sixthEvidence, input => {
   const row = input.skills.find(row => row.ID === 12383); assert.equal(row.recordIndex, 2526); row.recordIndex = 1901;
 }, 'Hero 99169 wrong endpoint', /\[ACQUISITION_ENDPOINT\].*12383/);
 await mutate(acquisitionCanonical, input => {
   const row = input.records.find(row => row.jobLevelId === 9916902); assert.equal(row.skillId, 12383); row.skillId = 10712;
 }, 'Hero 99169 canonical change', /\[ACQUISITION_CANONICAL\].*Ordered internal canonical differs/);

 await mutate(jobs, input => {
   const row = input.records.find(row => row.heroId === 99251 && row.jobId === 1089);
   row.provenance = row.provenance.replace('connectionId=992510', 'connectionId=992511');
 }, 'Hero 99251 wrong attribution', /\[ACQUISITION_CONTEXT\].*Normal Job attribution differs for 992510/);
 await mutate(seventhEvidence, input => {
   const slots = input.connections.find(row => row.ID === 992190).JobLevels_ID;
   [slots[1], slots[2]] = [slots[2], slots[1]];
 }, 'Hero 99219 reordered slots', /\[ACQUISITION_SLOTS\].*Source slots differ for 992190/);
 await mutate(seventhEvidence, input => {
   const a = input.levels.find(row => row.ID === 9921902), b = input.levels.find(row => row.ID === 9921903);
   assert.equal(a.GotSkill_ID, 10718); assert.ok(!Object.hasOwn(b, 'GotSkill_ID'));
   b.GotSkill_ID = a.GotSkill_ID; delete a.GotSkill_ID;
 }, 'Hero 99219 shifted reference', /\[ACQUISITION_FIELD\].*9921902/);
 await mutate(seventhEvidence, input => {
   const row = input.skills.find(row => row.ID === 10718); assert.equal(row.recordIndex, 1908); row.recordIndex = 1891;
 }, 'Hero 99219 wrong endpoint', /\[ACQUISITION_ENDPOINT\].*10718/);
 await mutate(acquisitionCanonical, input => {
   const row = input.records.find(row => row.jobLevelId === 9921902); assert.equal(row.skillId, 10718); row.skillId = 10702;
 }, 'Hero 99219 canonical change', /\[ACQUISITION_CANONICAL\].*Ordered internal canonical differs/);

 await mutate(jobs, input => {
   const row = input.records.find(row => row.heroId === 99277 && row.jobId === 20239);
   row.provenance = row.provenance.replace('connectionId=992770', 'connectionId=992771');
 }, 'Hero 99277 wrong attribution', /\[ACQUISITION_CONTEXT\].*Normal Job attribution differs for 992770/);
 await mutate(eighthEvidence, input => {
   const slots = input.connections.find(row => row.ID === 992690).JobLevels_ID;
   [slots[1], slots[2]] = [slots[2], slots[1]];
 }, 'Hero 99269 reordered slots', /\[ACQUISITION_SLOTS\].*Source slots differ for 992690/);
 await mutate(eighthEvidence, input => {
   const a = input.levels.find(row => row.ID === 9926902), b = input.levels.find(row => row.ID === 9926903);
   assert.equal(a.GotSkill_ID, 10819); assert.ok(!Object.hasOwn(b, 'GotSkill_ID'));
   b.GotSkill_ID = a.GotSkill_ID; delete a.GotSkill_ID;
 }, 'Hero 99269 shifted reference', /\[ACQUISITION_FIELD\].*9926902/);
 await mutate(eighthEvidence, input => {
   const row = input.skills.find(row => row.ID === 10819); assert.equal(row.recordIndex, 1935); row.recordIndex = 1950;
 }, 'Hero 99269 wrong endpoint', /\[ACQUISITION_ENDPOINT\].*10819/);
 await mutate(acquisitionCanonical, input => {
   const row = input.records.find(row => row.jobLevelId === 9926902); assert.equal(row.skillId, 10819); row.skillId = 10842;
 }, 'Hero 99269 canonical change', /\[ACQUISITION_CANONICAL\].*Ordered internal canonical differs/);

 await mutate(jobs, input => {
   const relation = input.records.find(row => row.heroId === 1 && row.jobId === 201);
   assert.ok(relation.provenance.endsWith('#heroId=1&connectionId=11'));
   relation.provenance = relation.provenance.replace('connectionId=11', 'connectionId=12');
 }, 'Matthew wrong Normal relation', /\[ACQUISITION_CONTEXT\]: Normal Job attribution differs for 11\b/);
 await mutate(matthewEvidence, input => {
   const slots = input.connections.find(row => row.ID === 11).JobLevels_ID;
   assert.deepEqual(slots, [111, 112, 113]);
   [slots[1], slots[2]] = [slots[2], slots[1]];
 }, 'Matthew reordered slots', /\[ACQUISITION_SLOTS\]: Source slots differ for 11\b/);
 await mutate(matthewEvidence, input => {
   const from = input.levels.find(row => row.ID === 112);
   const to = input.levels.find(row => row.ID === 113);
   assert.equal(from.GotSkill_ID, 10204);
   assert.ok(!Object.hasOwn(to, 'GotSkill_ID'));
   to.GotSkill_ID = from.GotSkill_ID;
   delete from.GotSkill_ID;
 }, 'Matthew shifted reference', /\[ACQUISITION_FIELD\]: Source GotSkill_ID differs at JobLevel 112\b/);
 await mutate(matthewEvidence, input => {
   const skill = input.skills.find(row => row.ID === 10204);
   assert.equal(skill.recordIndex, 1824);
   skill.recordIndex = 1841;
 }, 'Matthew wrong SkillInfo row', /\[ACQUISITION_ENDPOINT\]: Physical SkillInfo row differs for 10204\b/);
 await mutate(acquisitionCanonical, input => {
   const record = input.records.find(row => row.heroId === 1 && row.jobLevelId === 112);
   assert.equal(record.skillId, 10204);
   record.skillId = 10301;
 }, 'Matthew canonical endpoint changed', /\[ACQUISITION_CANONICAL\]: Ordered internal canonical differs from GotSkill source references/);

 // A self-consistent pilot-only checkout must still fail independent admission coverage.
 const validator = join(repo, 'tools/validate-hero15-skill-references.mjs');
 const fullSource = await readFile(validator, 'utf8');
 const fullScope = 'Internal raw GotSkill_ID references from the Normal JobLevel slots of Heroes 1, 3–14, 17–45, 47–49, 51–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99287 to ConfigDataSkillInfo.ID.';
 const pilotScope = 'Internal raw GotSkill_ID references from the Normal JobLevel slots of Heroes 3, 4, 5, 6, and 7 to ConfigDataSkillInfo.ID.';
 const packetDeclaration = 'const acquisitionPackets = [pilotPacket, nextPacket, thirdPacket, fourthPacket, fifthPacket, sixthPacket, seventhPacket, eighthPacket, matthewPacket];';
 assert.ok(fullSource.includes(packetDeclaration) && fullSource.includes(fullScope));
 const pilotOnlySource = fullSource.replace(packetDeclaration, 'const acquisitionPackets = [pilotPacket];').replace(fullScope, pilotScope);
 const pilotOnlyCanonical = { ...checkedIn, scope: pilotScope, records: checkedIn.records.slice(0, 40) };
 await writeFile(validator, pilotOnlySource);
 await writeFile(join(repo, acquisitionCanonical), JSON.stringify(pilotOnlyCanonical));
 const pilotOnlyResult = run();
 pass(pilotOnlyResult, 'pilot-only validator and matching canonical');
 assert.match(pilotOnlyResult.stdout, /Internal GotSkill references: PASS \(Heroes=5, Connections=32, slots=129, references=40\)/);
 assert.throws(() => assertCoverage(pilotOnlyResult, pilotOnlyCanonical.records), /Required acquisition evidence packets/);
 const reducedSource = fullSource.replace(packetDeclaration, 'const acquisitionPackets = [pilotPacket, nextPacket];').replace(fullScope, 'Internal raw GotSkill_ID references from the Normal JobLevel slots of Heroes 3–14 and 17–19 to ConfigDataSkillInfo.ID.');
 const reducedCanonical = { ...checkedIn, scope: 'Internal raw GotSkill_ID references from the Normal JobLevel slots of Heroes 3–14 and 17–19 to ConfigDataSkillInfo.ID.', records: checkedIn.records.slice(0, 118) };
 await writeFile(validator, reducedSource);
 await writeFile(join(repo, acquisitionCanonical), JSON.stringify(reducedCanonical));
 const reducedResult = run();
 pass(reducedResult, 'pilot-only validator and matching canonical');
 assert.match(reducedResult.stdout, /Internal GotSkill references: PASS \(Heroes=15, Connections=91, slots=374, references=118\)/);
 assert.throws(() => assertCoverage(reducedResult, reducedCanonical.records), /Required acquisition evidence packets/);

 const thirdOnlyScope = 'Internal raw GotSkill_ID references from the Normal JobLevel slots of Heroes 3–14, 17–45, 47–49, and 51 to ConfigDataSkillInfo.ID.';
 const thirdOnlySource = fullSource.replace(packetDeclaration, 'const acquisitionPackets = [pilotPacket, nextPacket, thirdPacket];').replace(fullScope, thirdOnlyScope);
 const thirdOnlyCanonical = { ...checkedIn, scope: thirdOnlyScope, records: checkedIn.records.slice(0, 336) };
 await writeFile(validator, thirdOnlySource);
 await writeFile(join(repo, acquisitionCanonical), JSON.stringify(thirdOnlyCanonical));
 const thirdOnlyResult = run();
 pass(thirdOnlyResult, 'three-packet validator and matching canonical');
 assert.match(thirdOnlyResult.stdout, /Internal GotSkill references: PASS \(Heroes=45, Connections=259, slots=1066, references=336\)/);
 assert.throws(() => assertCoverage(thirdOnlyResult, thirdOnlyCanonical.records), /Required acquisition evidence packets/);

 const fourthOnlyScope = 'Internal raw GotSkill_ID references from the Normal JobLevel slots of Heroes 3–14, 17–45, 47–49, 51–67, 69–89, and 91–103 to ConfigDataSkillInfo.ID.';
 const fourthOnlySource = fullSource.replace(packetDeclaration, 'const acquisitionPackets = [pilotPacket, nextPacket, thirdPacket, fourthPacket];').replace(fullScope, fourthOnlyScope);
 const fourthOnlyCanonical = { ...checkedIn, scope: fourthOnlyScope, records: checkedIn.records.slice(0, 705) };
 await writeFile(validator, fourthOnlySource);
 await writeFile(join(repo, acquisitionCanonical), JSON.stringify(fourthOnlyCanonical));
 const fourthOnlyResult = run();
 pass(fourthOnlyResult, 'four-packet validator and matching canonical');
 assert.match(fourthOnlyResult.stdout, /Internal GotSkill references: PASS \(Heroes=95, Connections=528, slots=2192, references=705\)/);
 assert.throws(() => assertCoverage(fourthOnlyResult, fourthOnlyCanonical.records), /Required acquisition evidence packets/);

 const fifthOnlyScope = 'Internal raw GotSkill_ID references from the Normal JobLevel slots of Heroes 3–14, 17–45, 47–49, 51–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99168 to ConfigDataSkillInfo.ID.';
 const fifthOnlySource = fullSource.replace(packetDeclaration, 'const acquisitionPackets = [pilotPacket, nextPacket, thirdPacket, fourthPacket, fifthPacket];').replace(fullScope, fifthOnlyScope);
 const fifthOnlyCanonical = { ...checkedIn, scope: fifthOnlyScope, records: checkedIn.records.slice(0, 1076) };
 await writeFile(validator, fifthOnlySource);
 await writeFile(join(repo, acquisitionCanonical), JSON.stringify(fifthOnlyCanonical));
 const fifthOnlyResult = run();
 pass(fifthOnlyResult, 'five-packet validator and matching canonical');
 assert.match(fifthOnlyResult.stdout, /Internal GotSkill references: PASS \(Heroes=145, Connections=799, slots=3326, references=1076\)/);
 assert.throws(() => assertCoverage(fifthOnlyResult, fifthOnlyCanonical.records), /Required acquisition evidence packets/);

 const sixthOnlyScope = 'Internal raw GotSkill_ID references from the Normal JobLevel slots of Heroes 3–14, 17–45, 47–49, 51–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99218 to ConfigDataSkillInfo.ID.';
 const sixthOnlySource = fullSource.replace(packetDeclaration, 'const acquisitionPackets = [pilotPacket, nextPacket, thirdPacket, fourthPacket, fifthPacket, sixthPacket];').replace(fullScope, sixthOnlyScope);
 const sixthOnlyCanonical = { ...checkedIn, scope: sixthOnlyScope, records: checkedIn.records.slice(0, 1432) };
 await writeFile(validator, sixthOnlySource);
 await writeFile(join(repo, acquisitionCanonical), JSON.stringify(sixthOnlyCanonical));
 const sixthOnlyResult = run();
 pass(sixthOnlyResult, 'six-packet validator and matching canonical');
 assert.match(sixthOnlyResult.stdout, /Internal GotSkill references: PASS \(Heroes=195, Connections=1055, slots=4400, references=1432\)/);
 assert.throws(() => assertCoverage(sixthOnlyResult, sixthOnlyCanonical.records), /Required acquisition evidence packets/);

 const seventhOnlyScope = 'Internal raw GotSkill_ID references from the Normal JobLevel slots of Heroes 3–14, 17–45, 47–49, 51–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99268 to ConfigDataSkillInfo.ID.';
 const seventhOnlySource = fullSource.replace(packetDeclaration, 'const acquisitionPackets = [pilotPacket, nextPacket, thirdPacket, fourthPacket, fifthPacket, sixthPacket, seventhPacket];').replace(fullScope, seventhOnlyScope);
 const seventhOnlyCanonical = { ...checkedIn, scope: seventhOnlyScope, records: checkedIn.records.slice(0, 1760) };
 await writeFile(validator, seventhOnlySource);
 await writeFile(join(repo, acquisitionCanonical), JSON.stringify(seventhOnlyCanonical));
 const seventhOnlyResult = run();
 pass(seventhOnlyResult, 'seven-packet validator and matching canonical');
 assert.match(seventhOnlyResult.stdout, /Internal GotSkill references: PASS \(Heroes=245, Connections=1283, slots=5351, references=1760\)/);
 assert.throws(() => assertCoverage(seventhOnlyResult, seventhOnlyCanonical.records), /Required acquisition evidence packets/);

 const eighthOnlyScope = 'Internal raw GotSkill_ID references from the Normal JobLevel slots of Heroes 3–14, 17–45, 47–49, 51–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99287 to ConfigDataSkillInfo.ID.';
 const eighthOnlySource = fullSource.replace(packetDeclaration, 'const acquisitionPackets = [pilotPacket, nextPacket, thirdPacket, fourthPacket, fifthPacket, sixthPacket, seventhPacket, eighthPacket];').replace(fullScope, eighthOnlyScope);
 const eighthOnlyCanonical = { ...checkedIn, scope: eighthOnlyScope, records: checkedIn.records.slice(0, 1879) };
 await writeFile(validator, eighthOnlySource);
 await writeFile(join(repo, acquisitionCanonical), JSON.stringify(eighthOnlyCanonical));
 const eighthOnlyResult = run();
 pass(eighthOnlyResult, 'eight-packet validator and matching canonical');
 assert.match(eighthOnlyResult.stdout, /Internal GotSkill references: PASS \(Heroes=264, Connections=1364, slots=5687, references=1879\)/);
 assert.throws(() => assertCoverage(eighthOnlyResult, eighthOnlyCanonical.records), /Required acquisition evidence packets/);

 for (const [path, hash] of [
   [c, '9caf7fcd3fe5ec93c51be6378f82d5b666b2d98a476b7900a41c7319062a2736'],
   [s, 'fa2c4d94b651673e0338fc843e9802943d09ec76849a0fa15b62964a695f4f8b'],
   ['canonical/hero-16-ordinary-skills.v1.json', '8a026af3117e2bf874fbfc171c34fc2ffd5e9ac99a65fb80c6211baf4f9da098'],
   ['generated/hero-15-skill-detail-internal.v1.json', '27f12960aff3a141a4443939b024f81afe0097b3eb55f13f919ecf562748f400'],
 ]) {
   assert.equal(createHash('sha256').update(await readFile(join(source, path))).digest('hex'), hash, path);
 }
 console.log('Internal GotSkill reference tests: PASS (68 negative controls)');
}finally{await rm(temp,{recursive:true,force:true})}
