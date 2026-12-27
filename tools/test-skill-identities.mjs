import { validateFinalAwakeningGeometryBindings, validateThirdStage2GeometryBindings, validateSecondStage2GeometryBindings, validateFirstStage2GeometryBindings, validateStage2GeometryBindings, validateFinalStage2Relations, validateFinalStage2Endpoints, validateThirdStage2Relations, validateThirdStage2Endpoints, validateSecondStage2Relations, validateSecondStage2Endpoints, validateFirstStage2Relations, validateFirstStage2Endpoints, validateGeometryAcquisitions, validateFirstGeometryAcquisitions, validateSecondGeometryAcquisitions, validateThirdGeometryAcquisitions, validateFinalGeometryAcquisitions, validateTypeAcquisitions, validateFirstTypeAcquisitions, validateSecondTypeAcquisitions, validateThirdTypeAcquisitions, validateFinalTypeAcquisitions, validateTypeClosure, validateStage2TypeRelations, validateStage2TypeEndpoints } from './validate-skill-identities.mjs';
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const source = process.cwd();
const temp = await mkdtemp(join(tmpdir(), 'skill-identities-'));
const repo = join(temp, 'repo');
const centralEvidence = 'evidence/source/configdata/hero-15-central-discipline-skill.v1.json';
const costEvidence = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-ordinary-skill-costs.v1.json';
const costOwner = 'canonical/hero-15-ordinary-skill-costs.v1.json';
const cooldownEvidence = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-ordinary-skill-cooldowns.v1.json';
const cooldownOwner = 'canonical/hero-15-ordinary-skill-cooldowns.v1.json';
const distanceEvidence = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-ordinary-skill-distances.v1.json';
const distanceOwner = 'canonical/hero-15-ordinary-skill-distances.v1.json';
const areaEvidence = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-ordinary-skill-areas.v1.json';
const areaOwner = 'canonical/hero-15-ordinary-skill-areas.v1.json';
const typeEvidence = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-ordinary-skill-types.v1.json';
const typeOwner = 'canonical/hero-15-ordinary-skill-types.v1.json';
const acquiredOwner = 'canonical/ordinary-acquired-skill-costs-internal.v1.json';
const acquiredProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-3-7.v1.json';
const acquisitionOwner = 'canonical/hero-job-level-skill-acquisition-references-internal.v1.json';
const acquisitionProof = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-3-7.v1.json';
const geometryOwner = 'canonical/ordinary-acquired-skill-geometry-internal.v1.json';
const geometryProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-3-7.v1.json';
const acquiredTypeOwner = 'canonical/ordinary-acquired-skill-types-internal.v1.json';
const acquiredTypeProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-3-7.v1.json';
const stage2TypeOwner = 'canonical/awakening-stage2-skill-types-internal.v1.json';
const stage2TypeProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-3-7.v1.json';
const stage2GeometryOwner = 'canonical/awakening-stage2-skill-geometry-internal.v1.json';
const stage2GeometryProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-geometry-3-7.v1.json';
const firstGeometryProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-geometry-first65.v1.json';
const secondGeometryProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-geometry-second65.v1.json';
const thirdGeometryProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-geometry-third65.v1.json';
const finalAwakeningGeometryProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-geometry-final57.v1.json';
const stage2EndpointPaths = [
  'evidence/source/awakening/hero-awakening-references-1-3-5-6-7.v1.json',
  'evidence/source/awakening/hero-awakening-references-pilot-4-19-44.v1.json',
];
const paths = [
  stage2GeometryOwner, stage2GeometryProof, firstGeometryProof, secondGeometryProof, thirdGeometryProof, finalAwakeningGeometryProof,
  stage2TypeOwner, stage2TypeProof, ...stage2EndpointPaths, "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-final57.v1.json", "evidence/source/awakening/hero-awakening-references-99240-99287.v1.json", "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-third65.v1.json", "evidence/source/awakening/hero-awakening-references-99190-99239.v1.json", "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-second65.v1.json", "evidence/source/awakening/hero-awakening-references-127-99189.v1.json", "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-first65.v1.json", "evidence/source/awakening/hero-awakening-references-8-18.v1.json", "evidence/source/awakening/hero15-awakening-references.v1.json", "evidence/source/awakening/hero-awakening-references-20-73.v1.json", "evidence/source/awakening/hero-awakening-references-74-126.v1.json",
  acquiredTypeOwner, acquiredTypeProof, "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-final65.v1.json", "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-third65.v1.json", "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-second65.v1.json", "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-first65.v1.json",
  geometryOwner, geometryProof, "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-final65.v1.json", "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-third65.v1.json", "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-second65.v1.json", "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-first65.v1.json",
  acquiredOwner, acquiredProof, acquisitionOwner, acquisitionProof,
  "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-final65.v1.json",
  "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99269-99287.v1.json",
  "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-third65.v1.json",
  "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99169-99218.v1.json",
  "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99219-99268.v1.json",
  "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-second65.v1.json",
  "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-104-99168.v1.json",
  "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-first65.v1.json",
  "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-8-19.v1.json",
  "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-20-51.v1.json",
  "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-52-103.v1.json",
  "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-matthew.v1.json",
  'canonical/hero-16-ordinary-skills.v1.json',
  'tools/hero-16-ordinary-skills-publication-contract.mjs',
  'evidence/source/configdata/hero-16-ordinary-skills.v1.json',
  'evidence/source/configdata/hero-16-talent.v1.json',
  'tools/hero-16-talent-publication-contract.mjs',
  centralEvidence,
  'evidence/source/configdata/hero-16-central-discipline-skill.v1.json',
  'tools/validate-hero15-skill-references.mjs',
  costEvidence,
  costOwner,
  cooldownEvidence,
  cooldownOwner,
  distanceEvidence,
  distanceOwner,
  areaEvidence,
  areaOwner,
  typeEvidence,
  typeOwner,
  'canonical/hero-skill-references.v1.json',
  'canonical/skills.v1.json',
  'canonical/hero-talent-star-skills.v1.json',
  'evidence/source/configdata/ConfigDataSkillInfo.records-hero-6-8-talent-skills.v1.json',
  'evidence/source/configdata/ConfigDataSkillInfo.records-soldier-skill-targets-30.v1.json',
  'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-talent-skills.v1.json',
  'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json',
  'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-fetter-skills.v1.json',
  'evidence/source/configdata/ConfigDataSkillInfo.record-12350-awakening-skill.v1.json',
  'evidence/source/configdata/ConfigDataSkillInfo.record-70461-hero-15-heart-fetter-skill.v1.json',
  'evidence/source/configdata/ConfigDataSkillInfo.record-70110-hero-15-heart-fetter-skill.v1.json',
  'canonical/hero-heart-fetter-raw-details.v1.json',
  'evidence/source/bonds/hero15-fetter-skill-references.v1.json',
  'evidence/source/bonds/hero15-heart-fetter-raw-conditions.v1.json',
  'canonical/hero-fetter-skill-references.v1.json',
  'canonical/hero-awakening-references.v1.json',
  'tools/validate-skill-identities.mjs',
];
await Promise.all(paths.map(async (path) => {
  const target = join(repo, path);
  await mkdir(dirname(target), { recursive: true });
  await cp(join(source, path), target);
}));
const run = () => spawnSync(process.execPath, ['tools/validate-skill-identities.mjs'], { cwd: repo, encoding: 'utf8' });
const assertPass = (result, label) => {
  if (result.error || result.signal || result.status !== 0) throw new Error(`${label} failed: ${result.error?.message || result.signal || result.stderr}`);
  assert.match(result.stdout, /records=124/);
};
const assertReject = (result, label, pattern) => {
  if (result.error || result.signal || result.status === 0) throw new Error(`${label} was unexpectedly accepted: ${result.error?.message || result.stdout}`);
  assert.match(`${result.stdout}\n${result.stderr}`, pattern, label);
};
async function mutateJson(path, mutate, label, pattern) {
  const full = join(repo, path);
  const original = await readFile(full, 'utf8');
  try {
    const value = JSON.parse(original);
    mutate(value);
    await writeFile(full, `${JSON.stringify(value, null, 2)}\n`);
    assertReject(run(), label, pattern);
  } finally {
    await writeFile(full, original);
  }
}

async function testAcquiredCosts() {
  const swap = rows => { [rows[0], rows[1]] = [rows[1], rows[0]]; };
  const raw10113 = proof => proof.records.find(row => row.rawRecord.ID === 10113).rawRecord;
  const owned10113 = owner => owner.records.find(row => row.skillId === 10113);
  const edit = change => text => {
    const data = JSON.parse(text);
    change(data);
    return JSON.stringify(data, null, 2) + '\n';
  };
  const appendLF = text => text + '\n';
  const cases = [
    ['01', '[ACQUIRED_COST_LOAD] Owner file missing', { owner: () => null }],
    ['02', '[ACQUIRED_COST_LOAD] Proof JSON invalid', { proof: () => '{' }],
    ['03', '[ACQUIRED_COST_SCHEMA] Owner scope or schema mismatch', { owner: edit(owner => { owner.scope += '!'; }) }],
    ['04', '[ACQUIRED_COST_SCHEMA] Proof schema mismatch', { proof: edit(proof => { proof.records[0].extra = true; }) }],
    ['05', '[ACQUIRED_COST_SOURCE] Frozen source pin mismatch', { proof: edit(proof => { proof.source.ref = '0'.repeat(40); }) }],
    ['06', '[ACQUIRED_COST_RELATION] Approved NORMAL acquisition projection mismatch', { relations: edit(relations => { relations.records.find(r => r.heroId === 3 && r.skillId === 10113).jobLevelId = 322; }) }],
    ['07', '[ACQUIRED_COST_RELATION] Approved NORMAL acquisition projection mismatch', { relations: edit(relations => { relations.records.find(r => r.heroId === 7).referenceKind = 'HERO_DIRECT_SKILL_REFERENCE'; }) }],
    ['08', '[ACQUIRED_COST_RELATION] Approved NORMAL acquisition projection mismatch', { relations: edit(relations => { relations.records.push(relations.records.find(r => r.heroId === 3)); }) }],
    ['09', '[ACQUIRED_COST_ENDPOINT] Acquisition endpoint mismatch for 10113', { endpoints: edit(endpoints => { endpoints.skills.find(row => row.ID === 10113).recordIndex = 1841; }) }],
    ['10', '[ACQUIRED_COST_OWNER_CONFLICT] Existing cost owner for 6009', { owner: edit(owner => { owner.records[0].skillId = 6009; }) }],
    ['11', '[ACQUIRED_COST_OWNER_CONFLICT] Existing cost owner for 10418', { owner: edit(owner => { owner.records[0].skillId = 10418; }) }],
    ['12', '[ACQUIRED_COST_REUSE] Reused cost references mismatch', { owner: edit(owner => { owner.reused.pop(); }) }],
    ['13', '[ACQUIRED_COST_REUSE] Reused cost references mismatch', { owner: edit(owner => { owner.reused[0].ownerReference = owner.reused[1].ownerReference; }) }],
    ['14', '[ACQUIRED_COST_REUSE] Reused cost references mismatch', { owner: edit(owner => { owner.reused[0].skillCost = 1; }) }],
    ['15', '[ACQUIRED_COST_SET] New owner ID set or order mismatch', { owner: edit(owner => swap(owner.records)) }],
    ['16', '[ACQUIRED_COST_SET] New owner ID set or order mismatch', { owner: edit(owner => { owner.records.at(-1).skillId = 20233; }) }],
    ['17', '[ACQUIRED_COST_SET] Proof ID set or order mismatch', { proof: edit(proof => { proof.records.pop(); }) }],
    ['18', '[ACQUIRED_COST_LOCATOR] Physical source locator mismatch for 6004', { proof: edit(proof => {
      const row = proof.records.find(r => r.rawRecord.ID === 6004);
      row.sourceRecordIndex = 1801;
      row.fieldLocator = '/1801/SkillCost';
    }) }],
    ['19', '[ACQUIRED_COST_VALUE] Frozen source SkillCost mismatch for 10113', {
      proof: edit(proof => { raw10113(proof).SkillCost = 1; }),
      owner: edit(owner => { owned10113(owner).skillCost = 1; }),
    }],
    ['20', '[ACQUIRED_COST_VALUE] Frozen source SkillCost mismatch for 10113', { proof: edit(proof => { raw10113(proof).SkillCost = '2'; }) }],
    ['21', '[ACQUIRED_COST_CANONICAL] Canonical SkillCost mismatch for 10113', { owner: edit(owner => { owned10113(owner).skillCost = 1; }) }],
    ['22', '[ACQUIRED_COST_CANONICAL] Proof pointer mismatch for 10113', { owner: edit(owner => { owned10113(owner).provenance = owner.records[0].provenance; }) }],
    ['23', '[ACQUIRED_COST_BYTES] Proof bytes mismatch', { proof: appendLF, owner: appendLF }],
    ['24', '[ACQUIRED_COST_BYTES] Owner bytes mismatch', { owner: appendLF }],
  ];
  assert.equal(cases.length, 24);
  const inputs = { owner: acquiredOwner, proof: acquiredProof, relations: acquisitionOwner, endpoints: acquisitionProof };
  let count = 0;
  for (const [number, expected, mutations] of cases) {
    assert.equal(number, String(count + 1).padStart(2, '0'));
    const changed = [];
    try {
      for (const [key, mutate] of Object.entries(mutations)) {
        const file = join(repo, inputs[key]);
        const original = await readFile(file, 'utf8');
        const next = mutate(original);
        assert.notEqual(next, original, number);
        changed.push([file, original]);
        if (next === null) await rm(file);
        else await writeFile(file, next);
      }
      assert.ok(changed.length, number);
      const result = run();
      assert.equal(result.status, 1, number);
      assert.equal(result.stderr.split('\n').find(line => line.startsWith('Error: ')), 'Error: ' + expected, number);
      count++;
    } finally {
      for (const [file, original] of changed) await writeFile(file, original);
    }
  }
  assert.equal(count, 24);
  console.log(`NORMAL acquired SkillCost tests: PASS (${count} negative cases)`);
}


async function testFirst65() {
 const batchProof="evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-first65.v1.json", paths={owner:acquiredOwner, proof:batchProof, pilot:acquiredProof, relations:acquisitionOwner};
 const edit = fn => text => {const v=JSON.parse(text);fn(v);return JSON.stringify(v,null,2)+'\n';};
 const row=(v,id)=>v.records.find(r=>r.skillId===id);
 const proofrow=(v,id)=>v.records.find(r=>r.rawRecord.ID===id);
 const swap=v=>{[v[0],v[1]]=[v[1],v[0]]};
 const lf=x=>x+'\n';
 const cases=[
 ['[ACQUIRED_COST_BATCH_SCOPE] First65 owner scope mismatch',{owner:edit(v=>{v.scope="NORMAL job-level acquired ordinary SkillCost pilot, Heroes 3\u20137";v.records.length=38;v.reused.length=2}),proof:()=>null}],
 ['[ACQUIRED_COST_BYTES] Proof bytes mismatch',{pilot:lf,proof:()=>null}],
 ['[ACQUIRED_COST_BYTES] Owner bytes mismatch',{owner:edit(v=>{const r=v.records[0],x=r.skillId;delete r.skillId;r.skillId=x}),proof:()=>null}],
 ['[ACQUIRED_COST_BATCH_LOAD] First65 proof file missing',{proof:()=>null}],
 ['[ACQUIRED_COST_BATCH_SCHEMA] First65 proof schema mismatch',{proof:edit(v=>v.schemaVersion=2)}],
 ['[ACQUIRED_COST_BATCH_SOURCE] Frozen source pin mismatch',{proof:edit(v=>v.source.ref='0')}],
 ['[ACQUIRED_COST_BATCH_RELATION] Approved first65 acquisition projection mismatch',{relations:edit(v=>v.records.find(r=>r.heroId===1).jobLevelId=122)}],
 ['[ACQUIRED_COST_BATCH_ENDPOINT] First65 acquisition endpoint mismatch',{relations:edit(v=>{let r=v.records.find(r=>r.heroId===8);r.provenance.endpoint=r.provenance.endpoint.replace(/skills\/\d+/, 'skills/0')})}],
 ['[ACQUIRED_COST_BATCH_OWNER_CONFLICT] Existing cost owner for 5003',{owner:edit(v=>v.records[38].skillId=5003)}],
 ['[ACQUIRED_COST_BATCH_OWNER_CONFLICT] Existing cost owner for 5025',{owner:edit(v=>v.records[38].skillId=5025)}],
 ['[ACQUIRED_COST_BATCH_REUSE] First65 reused cost references mismatch',{owner:edit(v=>v.reused.find(r=>r.skillId===5003).ownerReference=acquiredOwner+'#/records/38/skillCost')}],
 ['[ACQUIRED_COST_BATCH_SET] First65 proof ID set or order mismatch',{proof:edit(v=>v.records.pop())}],
 ['[ACQUIRED_COST_BATCH_LOCATOR] Physical source locator mismatch for 5004',{proof:edit(v=>{let r=proofrow(v,5004);r.sourceRecordIndex=1770;r.fieldLocator='/1770/SkillCost'})}],
 ['[ACQUIRED_COST_BATCH_VALUE] Frozen source SkillCost mismatch for 5004',{proof:edit(v=>proofrow(v,5004).rawRecord.SkillCost=2),owner:edit(v=>row(v,5004).skillCost=2)}],
 ['[ACQUIRED_COST_BATCH_BYTES] First65 proof bytes mismatch',{proof:lf,owner:lf}],
 ['[ACQUIRED_COST_BATCH_BYTES] Owner bytes mismatch',{owner:lf}],
 ['[ACQUIRED_COST_BATCH_SCHEMA] First65 owner schema mismatch',{owner:edit(v=>v.extra=true)}],
 ['[ACQUIRED_COST_BATCH_LOAD] First65 proof JSON invalid',{proof:()=>'{'}],
 ['[ACQUIRED_COST_BATCH_SET] First65 owner ID set or order mismatch',{owner:edit(v=>{const x=v.records.slice(38);swap(x);v.records.splice(38,x.length,...x)})}],
 ['[ACQUIRED_COST_BATCH_CANONICAL] Canonical SkillCost mismatch for 5004',{owner:edit(v=>row(v,5004).skillCost=2)}],
 ['[ACQUIRED_COST_BATCH_CANONICAL] Proof pointer mismatch for 5004',{owner:edit(v=>row(v,5004).provenance=row(v,5005).provenance)}],
 ];
 assert.equal(cases.length,21);let count=0;
 for (const [reason, mutations] of cases){const changed=[];try {for(const [key,mutate] of Object.entries(mutations)){const path=join(repo,paths[key]),original=await readFile(path,'utf8'),next=mutate(original);changed.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next);}const result=run();assert.equal(result.status,1,reason);assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason);count++;}finally{for(const [path,original] of changed)await writeFile(path,original);}}
 assert.equal(count,21);console.log(`NORMAL acquired SkillCost first65 tests: PASS (${count} negative cases)`);
}


async function testSecond65() {
 const second="evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-second65.v1.json",first="evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-first65.v1.json",paths={owner:acquiredOwner,proof:second,first,relations:acquisitionOwner};
 const edit=fn=>text=>{let x=JSON.parse(text);fn(x);return JSON.stringify(x,null,2)+'\n'};const lf=x=>x+'\n';const row=(v,id)=>v.records.find(r=>r.skillId===id),raw=(v,id)=>v.records.find(r=>r.rawRecord.ID===id);
 const cases=[
 ['[ACQUIRED_COST_SECOND_SCOPE] Second65 owner scope mismatch',{owner:edit(v=>{v.scope="NORMAL job-level acquired ordinary SkillCost pilot and first 65 Heroes";v.records.length=228;v.reused.length=40}),proof:()=>null}],
 ['[ACQUIRED_COST_BATCH_BYTES] First65 proof bytes mismatch',{first:lf,proof:()=>null}],
 ['[ACQUIRED_COST_BATCH_BYTES] Owner bytes mismatch',{owner:edit(v=>{let r=row(v,5004),i=r.skillId;delete r.skillId;r.skillId=i}),proof:()=>null}],
 ['[ACQUIRED_COST_SECOND_LOAD] Second65 proof file missing',{proof:()=>null}],
 ['[ACQUIRED_COST_SECOND_RELATION] Approved second65 acquisition projection mismatch',{relations:edit(v=>v.records.find(r=>r.heroId===77).jobLevelId=-1)}],
 ['[ACQUIRED_COST_SECOND_ENDPOINT] Second65 acquisition endpoint mismatch',{relations:edit(v=>{let r=v.records.find(r=>r.heroId===77);r.provenance.endpoint=r.provenance.endpoint.replace(/skills\/(\d+)/,(_,n)=>'skills/'+(Number(n)+1))})}],
 ['[ACQUIRED_COST_SECOND_OWNER_CONFLICT] Existing cost owner for 5004',{owner:edit(v=>v.records[228].skillId=5004)}],
 ['[ACQUIRED_COST_SECOND_REUSE] Second65 reused cost references mismatch',{owner:edit(v=>v.reused[40].ownerReference=acquiredOwner+'#/records/228/skillCost')}],
 ['[ACQUIRED_COST_SECOND_LOCATOR] Physical source locator mismatch for 12003',{proof:edit(v=>{let r=raw(v,12003);r.sourceRecordIndex=2046;r.fieldLocator='/2046/SkillCost'})}],
 ['[ACQUIRED_COST_SECOND_VALUE] Frozen source SkillCost mismatch for 12003',{proof:edit(v=>raw(v,12003).rawRecord.SkillCost=1),owner:edit(v=>row(v,12003).skillCost=1)}],
 ['[ACQUIRED_COST_SECOND_BYTES] Second65 proof bytes mismatch',{proof:lf,owner:lf}],
 ['[ACQUIRED_COST_SECOND_BYTES] Owner bytes mismatch',{owner:lf}],
 ['[ACQUIRED_COST_SECOND_SCHEMA] Second65 owner schema mismatch',{owner:edit(v=>v.extra=true)}],
 ['[ACQUIRED_COST_SECOND_SOURCE] Frozen source pin mismatch',{proof:edit(v=>v.source.ref='0')}],
 ['[ACQUIRED_COST_SECOND_SET] Second65 owner ID set or order mismatch',{owner:edit(v=>{[v.records[228],v.records[229]]=[v.records[229],v.records[228]]})}],
 ['[ACQUIRED_COST_SECOND_CANONICAL] Canonical SkillCost mismatch for 12003',{owner:edit(v=>row(v,12003).skillCost=1)}],
 ];assert.equal(cases.length,16);let count=0;for(const [reason,mutations] of cases){const changed=[];try{for(const [key,fn] of Object.entries(mutations)){const path=join(repo,paths[key]),original=await readFile(path,'utf8'),next=fn(original);changed.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next)}const result=run();assert.equal(result.status,1,reason);assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason);count++}finally{for(const [path,original] of changed)await writeFile(path,original)}}assert.equal(count,16);console.log(`NORMAL acquired SkillCost second65 tests: PASS (${count} negative cases)`);
}
async function testThird65() {
 const second="evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-third65.v1.json",first="evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-second65.v1.json",paths={owner:acquiredOwner,proof:second,first,relations:acquisitionOwner};
 const edit=fn=>text=>{let x=JSON.parse(text);fn(x);return JSON.stringify(x,null,2)+'\n'};const lf=x=>x+'\n';const row=(v,id)=>v.records.find(r=>r.skillId===id),raw=(v,id)=>v.records.find(r=>r.rawRecord.ID===id);
 const cases=[
 ['[ACQUIRED_COST_THIRD_SCOPE] Third65 owner scope mismatch',{owner:edit(v=>{v.scope="NORMAL job-level acquired ordinary SkillCost pilot and two 65 Hero batches";v.records.length=397;v.reused.length=124}),proof:()=>null}],
 ['[ACQUIRED_COST_SECOND_BYTES] Second65 proof bytes mismatch',{first:lf,proof:()=>null}],
 ['[ACQUIRED_COST_SECOND_BYTES] Owner bytes mismatch',{owner:edit(v=>{let r=row(v,12003),i=r.skillId;delete r.skillId;r.skillId=i}),proof:()=>null}],
 ['[ACQUIRED_COST_THIRD_LOAD] Third65 proof file missing',{proof:()=>null}],
 ['[ACQUIRED_COST_THIRD_SOURCE] Frozen source pin mismatch',{proof:edit(v=>v.source.ref='0')}],
 ['[ACQUIRED_COST_THIRD_RELATION] Approved third65 acquisition projection mismatch',{relations:edit(v=>v.records.find(r=>r.heroId===146).heroId=99223)}],
 ['[ACQUIRED_COST_THIRD_ENDPOINT] Third65 acquisition endpoint mismatch',{relations:edit(v=>{let r=v.records.find(r=>r.heroId===146);r.provenance.endpoint=r.provenance.endpoint.replace(/skills\/(\d+)/,(_,n)=>'skills/'+(Number(n)+1))})}],
 ['[ACQUIRED_COST_THIRD_OWNER_CONFLICT] Existing cost owner for 12003',{owner:edit(v=>v.records[397].skillId=12003)}],
 ['[ACQUIRED_COST_THIRD_REUSE] Third65 reused cost references mismatch',{owner:edit(v=>v.reused[124]=structuredClone(v.reused[0]))}],
 ['[ACQUIRED_COST_THIRD_REUSE] Third65 reused cost references mismatch',{owner:edit(v=>v.reused[124].ownerReference=acquiredOwner+'#/reused/0/ownerReference')}],
 ['[ACQUIRED_COST_THIRD_SET] Third65 proof ID set or order mismatch',{proof:edit(v=>{[v.records[0],v.records[1]]=[v.records[1],v.records[0]]})}],
 ['[ACQUIRED_COST_THIRD_LOCATOR] Physical source locator mismatch for 10415',{proof:edit(v=>{let r=raw(v,10415);r.sourceRecordIndex=1888;r.fieldLocator='/1888/SkillCost'})}],
 ['[ACQUIRED_COST_THIRD_VALUE] Frozen source SkillCost mismatch for 10415',{proof:edit(v=>raw(v,10415).rawRecord.SkillCost='2'),owner:edit(v=>row(v,10415).skillCost='2')}],
 ['[ACQUIRED_COST_THIRD_CANONICAL] Proof pointer mismatch for 10415',{owner:edit(v=>row(v,10415).provenance=row(v,10605).provenance)}],
 ['[ACQUIRED_COST_THIRD_BYTES] Third65 proof bytes mismatch',{proof:lf,owner:lf}],
 ['[ACQUIRED_COST_THIRD_BYTES] Owner bytes mismatch',{owner:lf}],
 ['[ACQUIRED_COST_THIRD_SCHEMA] Third65 owner schema mismatch',{owner:edit(v=>v.extra=true)}],
 ['[ACQUIRED_COST_THIRD_SCHEMA] Third65 proof schema mismatch',{proof:edit(v=>v.extra=true)}],
  ['[ACQUIRED_COST_THIRD_SET] Third65 owner ID set or order mismatch',{owner:edit(v=>{[v.records[397],v.records[398]]=[v.records[398],v.records[397]]})}],
 ['[ACQUIRED_COST_THIRD_CANONICAL] Canonical SkillCost mismatch for 10415',{owner:edit(v=>row(v,10415).skillCost=1)}],
 ];assert.equal(cases.length,20);let count=0;for(const [reason,mutations] of cases){const changed=[];try{for(const [key,fn] of Object.entries(mutations)){const path=join(repo,paths[key]),original=await readFile(path,'utf8'),next=fn(original);changed.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next)}const result=run();assert.equal(result.status,1,reason);assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason);count++}finally{for(const [path,original] of changed)await writeFile(path,original)}}assert.equal(count,20);console.log(`NORMAL acquired SkillCost third65 tests: PASS (${count} negative cases)`);
}


async function testFinal65(){
 const proofPath="evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-final65.v1.json",third="evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-third65.v1.json", paths={owner:acquiredOwner,proof:proofPath,third,relations:acquisitionOwner};
 const edit=fn=>text=>{const v=JSON.parse(text);fn(v);return JSON.stringify(v,null,2)+'\n'},lf=x=>x+'\n',row=(v,id)=>v.records.find(r=>r.skillId===id),raw=(v,id)=>v.records.find(r=>r.rawRecord.ID===id);
 const cases=[
 ['[ACQUIRED_COST_FINAL_SCOPE] Final65 owner scope mismatch',{owner:edit(v=>{v.scope="NORMAL job-level acquired ordinary SkillCost pilot and three 65 Hero batches";v.records.length=529;v.reused.length=154}),proof:()=>null}],
 ['[ACQUIRED_COST_THIRD_BYTES] Third65 proof bytes mismatch',{third:lf,proof:()=>null}],
 ['[ACQUIRED_COST_THIRD_BYTES] Owner bytes mismatch',{owner:edit(v=>{let r=row(v,10415),x=r.skillId;delete r.skillId;r.skillId=x}),proof:()=>null}],
 ['[ACQUIRED_COST_FINAL_LOAD] Final65 proof file missing',{proof:()=>null}],
 ['[ACQUIRED_COST_FINAL_LOAD] Final65 proof JSON invalid',{proof:()=>'{'}],
 ['[ACQUIRED_COST_FINAL_SCHEMA] Final65 owner schema mismatch',{owner:edit(v=>row(v,12618).extra=true)}],
 ['[ACQUIRED_COST_FINAL_SCHEMA] Final65 proof schema mismatch',{proof:edit(v=>v.records[0].rawRecord.extra=true)}],
 ['[ACQUIRED_COST_FINAL_SOURCE] Frozen source pin mismatch',{proof:edit(v=>v.source.ref='0')}],
 ['[ACQUIRED_COST_FINAL_RELATION] Approved final65 acquisition projection mismatch',{relations:edit(v=>{let i=v.records.findIndex(r=>r.heroId===99232&&r.skillId===12659&&r.jobLevelId===9923221);assert.ok(i>=0);v.records.splice(i,1)})}],
 ['[ACQUIRED_COST_FINAL_COVERAGE] Complete approved acquisition projection mismatch',{relations:edit(v=>v.records.push({...v.records.at(-1),heroId:99999}))}],
 ['[ACQUIRED_COST_FINAL_ENDPOINT] Final65 acquisition endpoint mismatch',{relations:edit(v=>{let r=v.records.find(r=>r.heroId===99223);r.provenance.endpoint=r.provenance.endpoint.replace(/skills\/(\d+)/,(_,n)=>'skills/'+(Number(n)+1))})}],
 ['[ACQUIRED_COST_FINAL_OWNER_CONFLICT] Existing cost owner for 10415',{owner:edit(v=>v.records[529].skillId=10415)}],
 ['[ACQUIRED_COST_FINAL_REUSE] Final65 reused cost references mismatch',{owner:edit(v=>v.reused[154]=structuredClone(v.reused[0]))}],
 ['[ACQUIRED_COST_FINAL_REUSE] Final65 reused cost references mismatch',{owner:edit(v=>v.reused[154].ownerReference=acquiredOwner+'#/reused/0/ownerReference')}],
 ['[ACQUIRED_COST_FINAL_SET] Final65 owner ID set or order mismatch',{owner:edit(v=>{[v.records[529],v.records[530]]=[v.records[530],v.records[529]]})}],
 ['[ACQUIRED_COST_FINAL_SET] Final65 proof ID set or order mismatch',{proof:edit(v=>v.records.pop())}],
 ['[ACQUIRED_COST_FINAL_LOCATOR] Physical source locator mismatch for 12618',{proof:edit(v=>{let r=raw(v,12618);r.sourceRecordIndex=2841;r.fieldLocator='/2841/SkillCost'})}],
 ['[ACQUIRED_COST_FINAL_VALUE] Frozen source SkillCost mismatch for 12618',{proof:edit(v=>raw(v,12618).rawRecord.SkillCost='1'),owner:edit(v=>row(v,12618).skillCost='1')}],
 ['[ACQUIRED_COST_FINAL_CANONICAL] Canonical SkillCost mismatch for 12618',{owner:edit(v=>row(v,12618).skillCost=2)}],
 ['[ACQUIRED_COST_FINAL_CANONICAL] Proof pointer mismatch for 12618',{owner:edit(v=>row(v,12618).provenance=row(v,12619).provenance)}],
 ['[ACQUIRED_COST_FINAL_BYTES] Final65 proof bytes mismatch',{proof:lf,owner:lf}],
 ['[ACQUIRED_COST_FINAL_BYTES] Owner bytes mismatch',{owner:lf}],
 ];assert.equal(cases.length,22);let count=0;for(const [reason,mutations] of cases){const changed=[];try{for(const [key,fn] of Object.entries(mutations)){const path=join(repo,paths[key]),original=await readFile(path,'utf8'),next=fn(original);changed.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next)}const result=run();assert.equal(result.status,1,reason);assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason);count++}finally{for(const [path,original] of changed)await writeFile(path,original)}}assert.equal(count,22);console.log(`NORMAL acquired SkillCost final65 tests: PASS (${count} negative cases)`);
}

async function testAcquiredGeometry() {
  const edit = mutate => original => {
    const doc = JSON.parse(original);
    mutate(doc);
    return JSON.stringify(doc, null, 2) + '\n';
  };
  const raw = (proof, id) => proof.records.find(row => row.rawRecord.ID === id);
  const owned = (owner, id) => owner.records.find(row => row.skillId === id);
  const literal = (id, key, value) => edit(doc => { raw(doc, id).rawRecord[key] = value; });
  const canonical = (id, key, value) => edit(doc => { owned(doc, id)[key] = value; });
  const appendLF = original => original + '\n';
  const cases = [
    ['01', '[ACQUIRED_GEOMETRY_LOAD] Geometry owner file missing', { owner: () => null }],
    ['02', '[ACQUIRED_GEOMETRY_LOAD] Geometry proof JSON invalid', { proof: () => '{' }],
    ['03', '[ACQUIRED_GEOMETRY_SCHEMA] Geometry owner scope or schema mismatch', {
      owner: edit(doc => { doc.scope += ' changed'; }),
    }],
    ['04', '[ACQUIRED_GEOMETRY_SCHEMA] Geometry proof schema mismatch', {
      proof: edit(doc => { doc.records[0].rawRecord.extra = true; }),
    }],
    ['05', '[ACQUIRED_GEOMETRY_SOURCE] Frozen source pin mismatch', {
      proof: edit(doc => { doc.source.ref = 'main'; }),
    }],
    // The cost stage authenticates these same inputs first in the CLI.
    ['06', '[ACQUIRED_GEOMETRY_RELATION] Approved geometry acquisition projection mismatch', {
      pure: relations => {
        const row = relations.records.find(r => r.heroId === 3 && r.skillId === 10113);
        assert.equal(row.jobLevelId, 312);
        row.jobLevelId = 322;
      },
    }],
    ['07', '[ACQUIRED_GEOMETRY_ENDPOINT] Acquisition endpoint mismatch for 10113', {
      pure: (_, endpoints) => { endpoints.skills.find(r => r.ID === 10113).recordIndex = 1841; },
    }],
    ['08', '[ACQUIRED_GEOMETRY_OWNER_CONFLICT] Existing geometry owner for 6009', {
      owner: edit(doc => { doc.records[0].skillId = 6009; }),
    }],
    ['09', '[ACQUIRED_GEOMETRY_REUSE] Reused geometry references mismatch', {
      owner: edit(doc => {
        const refs = doc.reused[0].ownerReferences;
        refs.DistanceText = refs.CDText;
      }),
    }],
    ['10', '[ACQUIRED_GEOMETRY_REUSE] Reused geometry references mismatch', {
      owner: edit(doc => { doc.reused[1].CDText = '2回合'; }),
    }],
    ['11', '[ACQUIRED_GEOMETRY_SET] Geometry owner ID set or order mismatch', {
      owner: edit(({ records }) => { [records[0], records[1]] = [records[1], records[0]]; }),
    }],
    ['12', '[ACQUIRED_GEOMETRY_SET] Geometry proof ID set or order mismatch', {
      proof: edit(doc => doc.records.pop()),
    }],
    ['13', '[ACQUIRED_GEOMETRY_LOCATOR] Physical source locator mismatch for 6004', {
      proof: edit(doc => {
        const row = raw(doc, 6004);
        row.sourceRecordIndex = 1801;
        row.fieldLocators = raw(doc, 6005).fieldLocators;
      }),
    }],
    ['14', '[ACQUIRED_GEOMETRY_VALUE] Frozen CDText mismatch for 10113', { proof: literal(10113, 'CDText', '3回合') }],
    ['15', '[ACQUIRED_GEOMETRY_VALUE] Frozen DistanceText mismatch for 10113', { proof: literal(10113, 'DistanceText', '2格') }],
    ['16', '[ACQUIRED_GEOMETRY_VALUE] Frozen RangeText mismatch for 10113', { proof: literal(10113, 'RangeText', '全场') }],
    ['17', '[ACQUIRED_GEOMETRY_VALUE] Frozen CDText mismatch for 5015', {
      proof: literal(5015, 'CDText', ''), owner: canonical(5015, 'CDText', ''),
    }],
    ['18', '[ACQUIRED_GEOMETRY_VALUE] Frozen RangeText mismatch for 5015', {
      proof: literal(5015, 'RangeText', 0), owner: canonical(5015, 'RangeText', 0),
    }],
    ['19', '[ACQUIRED_GEOMETRY_CANONICAL] Canonical DistanceText mismatch for 10113', {
      owner: canonical(10113, 'DistanceText', '2格'),
    }],
    ['20', '[ACQUIRED_GEOMETRY_CANONICAL] Proof pointer mismatch for 10113', {
      owner: edit(doc => { owned(doc, 10113).provenance = owned(doc, 10301).provenance; }),
    }],
    ['21', '[ACQUIRED_GEOMETRY_BYTES] Geometry proof bytes mismatch', { proof: appendLF, owner: appendLF }],
    ['22', '[ACQUIRED_GEOMETRY_BYTES] Geometry owner bytes mismatch', { owner: appendLF }],
    ['23', '[ACQUIRED_GEOMETRY_VALUE] Ordered geometry proof records digest mismatch', {
      proof: edit(doc => {
        const record = raw(doc, 10113).rawRecord;
        const { ID } = record;
        delete record.ID;
        record.ID = ID;
      }),
    }],
    ['24', '[ACQUIRED_GEOMETRY_SET] Geometry owner ID set or order mismatch', {
      owner: edit(doc => { doc.records[1].skillId = doc.records[0].skillId; }),
    }],
  ];
  assert.equal(cases.length, 24);
  const files = { owner: geometryOwner, proof: geometryProof };
  let directCount = 0;
  let pureCount = 0;
  for (const [number, expected, mutations] of cases) {
    assert.equal(number, String(directCount + pureCount + 1).padStart(2, '0'));
    if (mutations.pure) {
      const relations = JSON.parse(await readFile(join(repo, acquisitionOwner), 'utf8'));
      const endpoints = JSON.parse(await readFile(join(repo, acquisitionProof), 'utf8'));
      mutations.pure(relations, endpoints);
      assert.throws(() => validateGeometryAcquisitions(relations, endpoints), { message: expected }, number);
      pureCount++;
      continue;
    }
    const changed = [];
    try {
      for (const [key, mutate] of Object.entries(mutations)) {
        const file = join(repo, files[key]);
        const original = await readFile(file, 'utf8');
        const next = mutate(original);
        assert.notEqual(next, original, number);
        changed.push([file, original]);
        if (next === null) await rm(file);
        else await writeFile(file, next);
      }
      const result = run();
      assert.equal(result.status, 1, number);
      assert.equal(result.stderr.split('\n').find(line => line.startsWith('Error: ')), 'Error: ' + expected, number);
      directCount++;
    } finally {
      for (const [file, original] of changed) await writeFile(file, original);
    }
  }
  assert.equal(directCount, 22);
  assert.equal(pureCount, 2);
  assert.equal(directCount + pureCount, 24);
  console.log(`NORMAL acquired Skill geometry tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}


async function testFirstGeometry() {
  const firstProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-first65.v1.json';
  const edit = fn => text => { const value = JSON.parse(text); fn(value); return JSON.stringify(value, null, 2) + '\n'; };
  const row=(obj,id)=>obj.records.find(x=>x.skillId===id);
  const raw=(obj,id)=>obj.records.find(x=>x.rawRecord.ID===id);
  const lf=text=>text+'\n';
  const cases = [
    ['01','[ACQUIRED_GEOMETRY_FIRST_SCOPE] First65 owner scope mismatch',{owner:edit(o=>{o.scope=pilotScope;o.records=o.records.slice(0,38);o.reused=o.reused.slice(0,2)}),newProof:()=>null}],
    ['02','[ACQUIRED_GEOMETRY_BYTES] Geometry proof bytes mismatch',{pilotProof:lf,newProof:()=>null}],
    ['03','[ACQUIRED_GEOMETRY_BYTES] Geometry owner bytes mismatch',{owner:edit(o=>{const r=row(o,10113),id=r.skillId;delete r.skillId;r.skillId=id}),newProof:()=>null}],
    ['04','[ACQUIRED_GEOMETRY_FIRST_LOAD] First65 geometry proof file missing',{newProof:()=>null}],
    ['05','[ACQUIRED_GEOMETRY_FIRST_SOURCE] Frozen source pin mismatch',{newProof:edit(p=>{p.source.ref='main'})}],
    ['06','[ACQUIRED_GEOMETRY_FIRST_RELATION] Approved first65 geometry acquisition projection mismatch',{pure:(a)=>{a.records.find(r=>r.heroId===8&&r.skillId===10705).jobLevelId=803}}],
    ['07','[ACQUIRED_GEOMETRY_FIRST_ENDPOINT] First65 geometry acquisition endpoint mismatch',{pure:(_,__,b)=>{b[0][1]=38}}],
    ['08','[ACQUIRED_GEOMETRY_FIRST_OWNER_CONFLICT] Existing geometry owner for 5003',{owner:edit(o=>{o.records[38].skillId=5003})}],
    ['09','[ACQUIRED_GEOMETRY_FIRST_OWNER_CONFLICT] Existing geometry owner for 5025',{owner:edit(o=>{o.records[38].skillId=5025})}],
    ['10','[ACQUIRED_GEOMETRY_FIRST_REUSE] First65 reused geometry references mismatch',{owner:edit(o=>{const r=o.reused.find(x=>x.skillId===5003).ownerReferences;r.DistanceText=r.CDText})}],
    ['11','[ACQUIRED_GEOMETRY_FIRST_REUSE] First65 reused geometry references mismatch',{owner:edit(o=>{o.reused[2]=o.reused[0]})}],
    ['12','[ACQUIRED_GEOMETRY_FIRST_SCHEMA] First65 geometry owner schema mismatch',{owner:edit(o=>{o.records[38].extra=1})}],
    ['13','[ACQUIRED_GEOMETRY_FIRST_SCHEMA] First65 geometry proof schema mismatch',{newProof:edit(p=>{p.records[0].rawRecord.extra=1})}],
    ['14','[ACQUIRED_GEOMETRY_FIRST_SET] First65 geometry owner ID set or order mismatch',{owner:edit(o=>{[o.records[38],o.records[39]]=[o.records[39],o.records[38]]})}],
    ['15','[ACQUIRED_GEOMETRY_FIRST_SET] First65 geometry proof ID set or order mismatch',{newProof:edit(p=>p.records.pop())}],
    ['16','[ACQUIRED_GEOMETRY_FIRST_LOCATOR] Physical source locator mismatch for 5004',{newProof:edit(p=>{raw(p,5004).sourceRecordIndex=1770;raw(p,5004).fieldLocators=raw(p,5005).fieldLocators})}],
    ['17','[ACQUIRED_GEOMETRY_FIRST_VALUE] Frozen CDText mismatch for 12099',{newProof:edit(p=>{raw(p,12099).rawRecord.CDText='-'})}],
    ['18','[ACQUIRED_GEOMETRY_FIRST_VALUE] Frozen DistanceText mismatch for 5100',{newProof:edit(p=>{raw(p,5100).rawRecord.DistanceText='2格'})}],
    ['19','[ACQUIRED_GEOMETRY_FIRST_VALUE] Frozen RangeText mismatch for 5100',{newProof:edit(p=>{raw(p,5100).rawRecord.RangeText='全场'})}],
    ['20','[ACQUIRED_GEOMETRY_FIRST_CANONICAL] Proof pointer mismatch for 5100',{owner:edit(o=>{row(o,5100).provenance=o.records[38].provenance})}],
    ['21','[ACQUIRED_GEOMETRY_FIRST_BYTES] First65 geometry proof bytes mismatch',{owner:lf,newProof:lf}],
    ['22','[ACQUIRED_GEOMETRY_FIRST_BYTES] Geometry owner bytes mismatch',{owner:lf}],
  ];
  assert.equal(cases.length,22);
  const files={owner:geometryOwner,pilotProof:geometryProof,newProof:firstProof};
  const endpointPaths=["evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-8-19.v1.json", "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-20-51.v1.json", "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-52-103.v1.json", "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-matthew.v1.json"];
  let directCount=0,pureCount=0;
  for(const [number,reason,mutations] of cases){
    assert.equal(number,String(directCount+pureCount+1).padStart(2,'0'));
    if(mutations.pure){
      const relations=JSON.parse(await readFile(join(repo,acquisitionOwner),'utf8'));
      const endpoints=await Promise.all(endpointPaths.map(async path=>JSON.parse(await readFile(join(repo,path),'utf8'))));
      const bindings=[[0, 37], [0, 35], [0, 38], [0, 64], [0, 56], [0, 51], [0, 15], [0, 45], [0, 33], [0, 44], [0, 41], [0, 64], [0, 63], [0, 39], [0, 47], [0, 45], [0, 18], [0, 12], [0, 19], [0, 55], [0, 61], [0, 16], [0, 50], [0, 54], [0, 32], [0, 6], [0, 30], [0, 26], [0, 3], [0, 31], [0, 4], [0, 27], [0, 17], [0, 1], [0, 21], [0, 0], [0, 62], [0, 20], [0, 14], [0, 13], [0, 35], [0, 56], [0, 46], [0, 9], [0, 36], [0, 34], [0, 10], [0, 42], [0, 5], [0, 8], [0, 7], [0, 58], [0, 25], [0, 24], [0, 57], [0, 59], [0, 33], [0, 40], [0, 43], [0, 7], [0, 42], [0, 44], [0, 35], [0, 60], [0, 49], [0, 52], [0, 38], [0, 17], [0, 48], [0, 36], [0, 53], [0, 11], [0, 28], [0, 22], [0, 2], [0, 23], [0, 29], [0, 8], [1, 52], [1, 81], [1, 44], [1, 16], [1, 5], [1, 55], [1, 0], [1, 23], [1, 11], [1, 47], [1, 30], [1, 26], [1, 40], [1, 10], [1, 41], [1, 33], [1, 78], [1, 20], [1, 79], [1, 75], [1, 13], [1, 71], [1, 94], [1, 41], [1, 16], [1, 6], [1, 7], [1, 93], [1, 46], [1, 52], [1, 44], [1, 27], [1, 49], [1, 80], [1, 14], [1, 28], [1, 43], [1, 8], [1, 59], [1, 58], [1, 117], [1, 34], [1, 64], [1, 49], [1, 62], [1, 86], [1, 67], [1, 28], [1, 116], [1, 59], [1, 49], [1, 50], [1, 95], [1, 37], [1, 17], [1, 45], [1, 115], [1, 98], [1, 5], [1, 99], [1, 94], [1, 90], [1, 91], [1, 120], [1, 103], [1, 20], [1, 11], [1, 79], [1, 86], [1, 89], [1, 82], [1, 70], [1, 112], [1, 13], [1, 75], [1, 72], [1, 68], [1, 21], [1, 110], [1, 23], [1, 77], [1, 19], [1, 86], [1, 79], [1, 73], [1, 85], [1, 87], [1, 11], [1, 83], [1, 51], [1, 1], [1, 49], [1, 29], [1, 46], [1, 55], [1, 40], [1, 43], [1, 31], [1, 35], [1, 27], [1, 81], [1, 118], [1, 40], [1, 102], [1, 88], [1, 36], [1, 95], [1, 42], [1, 69], [1, 18], [1, 7], [1, 96], [1, 6], [1, 113], [1, 80], [1, 74], [1, 0], [1, 79], [1, 114], [1, 122], [1, 111], [1, 95], [1, 37], [1, 96], [1, 91], [1, 0], [1, 97], [1, 69], [1, 15], [1, 29], [1, 15], [1, 104], [1, 41], [1, 121], [1, 107], [1, 9], [1, 105], [1, 106], [1, 60], [1, 49], [1, 108], [1, 109], [1, 54], [1, 48], [1, 83], [1, 25], [1, 14], [1, 91], [1, 100], [1, 32], [1, 4], [1, 69], [1, 94], [1, 47], [1, 37], [1, 31], [1, 41], [1, 52], [1, 28], [1, 39], [1, 20], [1, 12], [1, 6], [1, 92], [1, 66], [1, 65], [1, 0], [1, 65], [1, 69], [1, 55], [1, 2], [1, 68], [1, 87], [1, 19], [1, 81], [1, 123], [1, 22], [1, 86], [1, 44], [1, 54], [1, 1], [1, 3], [1, 9], [1, 45], [1, 63], [1, 65], [1, 56], [1, 46], [1, 8], [1, 57], [1, 49], [1, 63], [1, 53], [1, 11], [1, 46], [1, 61], [1, 35], [1, 38], [1, 33], [1, 37], [1, 14], [1, 26], [1, 80], [1, 68], [1, 62], [1, 14], [1, 24], [1, 69], [1, 8], [1, 57], [1, 2], [1, 76], [1, 101], [1, 12], [1, 14], [1, 23], [1, 119], [1, 84], [2, 97], [2, 59], [2, 44], [2, 23], [2, 95], [2, 43], [2, 47], [2, 54], [2, 48], [2, 41], [2, 8], [2, 1], [2, 18], [2, 100], [2, 224], [2, 52], [2, 105], [2, 104], [2, 73], [2, 75], [2, 103], [2, 101], [2, 10], [2, 102], [2, 45], [2, 26], [2, 107], [2, 38], [2, 108], [2, 93], [2, 225], [2, 106], [2, 81], [2, 74], [2, 96], [2, 24], [2, 14], [2, 109], [2, 83], [2, 78], [2, 19], [2, 8], [2, 76], [2, 139], [2, 23], [2, 138], [2, 10], [2, 77], [2, 135], [2, 37], [2, 31], [2, 47], [2, 13], [2, 151], [2, 30], [2, 22], [2, 64], [2, 21], [2, 65], [2, 62], [2, 228], [2, 137], [2, 72], [2, 136], [2, 128], [2, 130], [2, 61], [2, 89], [2, 227], [2, 0], [2, 6], [2, 129], [2, 69], [2, 66], [2, 134], [2, 132], [2, 20], [2, 65], [2, 131], [2, 133], [2, 10], [2, 176], [2, 23], [2, 3], [2, 20], [2, 198], [2, 16], [2, 174], [2, 87], [2, 33], [2, 92], [2, 11], [2, 7], [2, 175], [2, 147], [2, 172], [2, 0], [2, 25], [2, 45], [2, 89], [2, 13], [2, 27], [2, 46], [2, 191], [2, 57], [2, 0], [2, 10], [2, 183], [2, 170], [2, 28], [2, 41], [2, 9], [2, 16], [2, 148], [2, 41], [2, 48], [2, 3], [2, 149], [2, 140], [2, 147], [2, 7], [2, 140], [2, 156], [2, 29], [2, 9], [2, 157], [2, 90], [2, 155], [2, 118], [2, 115], [2, 113], [2, 39], [2, 25], [2, 34], [2, 114], [2, 92], [2, 17], [2, 112], [2, 226], [2, 111], [2, 89], [2, 110], [2, 66], [2, 119], [2, 121], [2, 62], [2, 70], [2, 68], [2, 120], [2, 33], [2, 34], [2, 38], [2, 122], [2, 124], [2, 6], [2, 123], [2, 126], [2, 60], [2, 22], [2, 4], [2, 127], [2, 1], [2, 125], [2, 98], [2, 86], [2, 76], [2, 84], [2, 116], [2, 67], [2, 117], [2, 78], [2, 196], [2, 2], [2, 10], [2, 194], [2, 193], [2, 195], [2, 48], [2, 15], [2, 50], [2, 54], [2, 202], [2, 0], [2, 201], [3, 2], [3, 4], [3, 5], [3, 8], [3, 13], [3, 11], [3, 6], [3, 7], [3, 15], [3, 3], [3, 9], [3, 10], [3, 14], [3, 1], [3, 12], [3, 0]];
      mutations.pure(relations,endpoints,bindings);
      assert.throws(()=>validateFirstGeometryAcquisitions(relations,endpoints,bindings),{message:reason},number);
      pureCount++;continue;
    }
    const changed=[];
    try{
      for(const [key,fn] of Object.entries(mutations)){
        const path=join(repo,files[key]),original=await readFile(path,'utf8'),next=fn(original);
        assert.notEqual(next,original,number);changed.push([path,original]);
        if(next===null)await rm(path);else await writeFile(path,next);
      }
      const result=run();assert.equal(result.status,1,number);
      assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason,number);
      directCount++;
    }finally{for(const [path,original] of changed)await writeFile(path,original);}
  }
  assert.equal(directCount,20);assert.equal(pureCount,2);assert.equal(directCount+pureCount,22);
  console.log(`NORMAL acquired Skill geometry first65 tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}


async function testSecondGeometry() {
  const secondProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-second65.v1.json';
  const firstProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-first65.v1.json';
  const edit = fn => text => { const value = JSON.parse(text); fn(value); return JSON.stringify(value, null, 2) + '\n'; };
  const row=(obj,id)=>obj.records.find(x=>x.skillId===id);
  const raw=(obj,id)=>obj.records.find(x=>x.rawRecord.ID===id);
  const lf=text=>text+'\n';
  const cases=[
    ['01','[ACQUIRED_GEOMETRY_SECOND_SCOPE] Second65 owner scope mismatch',{owner:edit(o=>{o.scope=firstScope;o.records=o.records.slice(0,228);o.reused=o.reused.slice(0,40)}),newProof:()=>null}],
    ['02','[ACQUIRED_GEOMETRY_FIRST_BYTES] First65 geometry proof bytes mismatch',{firstProof:lf,newProof:()=>null}],
    ['03','[ACQUIRED_GEOMETRY_FIRST_BYTES] Geometry owner bytes mismatch',{owner:edit(o=>{const r=row(o,5004),id=r.skillId;delete r.skillId;r.skillId=id}),newProof:()=>null}],
    ['04','[ACQUIRED_GEOMETRY_SECOND_LOAD] Second65 geometry proof file missing',{newProof:()=>null}],
    ['05','[ACQUIRED_GEOMETRY_SECOND_SCHEMA] Second65 geometry proof schema mismatch',{newProof:edit(p=>{p.records[0].rawRecord.extra=1})}],
    ['06','[ACQUIRED_GEOMETRY_SECOND_SOURCE] Frozen source pin mismatch',{newProof:edit(p=>{p.source.ref='main'})}],
    ['07','[ACQUIRED_GEOMETRY_SECOND_RELATION] Approved second65 geometry acquisition projection mismatch',{pure:a=>{const r=a.records.find(x=>x.heroId===77&&x.skillId===5014);assert.equal(r.jobLevelId,7702);r.jobLevelId=7703}}],
    ['08','[ACQUIRED_GEOMETRY_SECOND_ENDPOINT] Second65 geometry acquisition endpoint mismatch',{pure:(_,__,b)=>{assert.deepEqual(b[0],[0,8]);b[0][1]=9}}],
    ['09','[ACQUIRED_GEOMETRY_SECOND_OWNER_CONFLICT] Existing geometry owner for 5004',{owner:edit(o=>{o.records[228].skillId=5004})}],
    ['10','[ACQUIRED_GEOMETRY_SECOND_REUSE] Second65 reused geometry references mismatch',{owner:edit(o=>{const r=o.reused.find(x=>x.skillId===5004).ownerReferences;r.DistanceText=r.CDText})}],
    ['11','[ACQUIRED_GEOMETRY_SECOND_REUSE] Second65 reused geometry references mismatch',{owner:edit(o=>{o.reused[40]=o.reused[0]})}],
    ['12','[ACQUIRED_GEOMETRY_SECOND_SET] Second65 geometry owner ID set or order mismatch',{owner:edit(o=>{[o.records[228],o.records[229]]=[o.records[229],o.records[228]]})}],
    ['13','[ACQUIRED_GEOMETRY_SECOND_SET] Second65 geometry proof ID set or order mismatch',{newProof:edit(p=>p.records.pop())}],
    ['14','[ACQUIRED_GEOMETRY_SECOND_LOCATOR] Physical source locator mismatch for 12014',{newProof:edit(p=>{raw(p,12014).sourceRecordIndex=2057;raw(p,12014).fieldLocators=raw(p,12015).fieldLocators})}],
    ['15','[ACQUIRED_GEOMETRY_SECOND_VALUE] Frozen CDText mismatch for 12195',{newProof:edit(p=>{raw(p,12195).rawRecord.CDText='-'})}],
    ['16','[ACQUIRED_GEOMETRY_SECOND_VALUE] Frozen DistanceText mismatch for 12073',{newProof:edit(p=>{raw(p,12073).rawRecord.DistanceText='1格'})}],
    ['17','[ACQUIRED_GEOMETRY_SECOND_VALUE] Frozen RangeText mismatch for 12005',{newProof:edit(p=>{raw(p,12005).rawRecord.RangeText=1})}],
    ['18','[ACQUIRED_GEOMETRY_SECOND_CANONICAL] Proof pointer mismatch for 11739',{owner:edit(o=>{row(o,11739).provenance=row(o,12003).provenance})}],
    ['19','[ACQUIRED_GEOMETRY_SECOND_BYTES] Second65 geometry proof bytes mismatch',{owner:lf,newProof:lf}],
    ['20','[ACQUIRED_GEOMETRY_SECOND_BYTES] Geometry owner bytes mismatch',{owner:lf}],
  ];
  assert.equal(cases.length,20);
  const files={owner:geometryOwner,firstProof,newProof:secondProof};
  const endpointPaths=["evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-52-103.v1.json", "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-104-99168.v1.json"];
  let directCount=0,pureCount=0;
  for(const [number,reason,mutations] of cases){
    assert.equal(number,String(directCount+pureCount+1).padStart(2,'0'));
    if(mutations.pure){
      const relations=JSON.parse(await readFile(join(repo,acquisitionOwner),'utf8'));
      const endpoints=await Promise.all(endpointPaths.map(async path=>JSON.parse(await readFile(join(repo,path),'utf8'))));
      const bindings=[[0, 8], [0, 41], [0, 197], [0, 35], [0, 192], [0, 47], [0, 51], [0, 90], [0, 44], [0, 88], [0, 12], [0, 200], [0, 87], [0, 199], [0, 41], [0, 50], [0, 141], [0, 8], [0, 142], [0, 35], [0, 5], [0, 107], [0, 46], [0, 143], [0, 9], [0, 144], [0, 25], [0, 108], [0, 20], [0, 145], [0, 82], [0, 76], [0, 55], [0, 10], [0, 146], [0, 158], [0, 135], [0, 159], [0, 80], [0, 5], [0, 160], [0, 28], [0, 89], [0, 43], [0, 161], [0, 34], [0, 162], [0, 140], [0, 94], [0, 165], [0, 163], [0, 21], [0, 10], [0, 71], [0, 12], [0, 164], [0, 48], [0, 29], [0, 166], [0, 4], [0, 167], [0, 49], [0, 9], [0, 6], [0, 36], [0, 168], [0, 22], [0, 169], [0, 8], [0, 39], [0, 107], [0, 42], [0, 176], [0, 170], [0, 40], [0, 108], [0, 135], [0, 171], [0, 8], [0, 154], [0, 147], [0, 49], [0, 61], [0, 12], [0, 150], [0, 2], [0, 32], [0, 84], [0, 83], [0, 152], [0, 8], [0, 153], [0, 180], [0, 179], [0, 23], [0, 14], [0, 108], [0, 181], [0, 83], [0, 182], [0, 19], [0, 76], [0, 85], [0, 82], [0, 177], [0, 178], [0, 13], [0, 63], [0, 185], [0, 72], [0, 64], [0, 20], [0, 186], [0, 179], [0, 184], [0, 187], [0, 189], [0, 188], [0, 21], [0, 190], [0, 192], [0, 99], [0, 89], [0, 17], [0, 45], [0, 16], [0, 91], [0, 171], [0, 156], [0, 20], [0, 66], [0, 85], [0, 82], [0, 67], [0, 214], [0, 78], [0, 204], [0, 39], [0, 58], [0, 32], [0, 171], [0, 173], [0, 208], [0, 56], [0, 47], [0, 53], [0, 223], [0, 34], [0, 43], [0, 222], [0, 2], [0, 219], [0, 218], [0, 220], [0, 36], [0, 221], [0, 63], [0, 2], [0, 215], [0, 23], [0, 216], [0, 79], [0, 217], [0, 203], [0, 212], [0, 47], [0, 51], [0, 48], [0, 213], [0, 0], [0, 52], [0, 13], [0, 211], [0, 85], [0, 210], [0, 136], [0, 93], [0, 209], [0, 205], [0, 60], [0, 19], [0, 6], [0, 206], [0, 1], [0, 207], [1, 10], [1, 38], [1, 210], [1, 39], [1, 209], [1, 208], [1, 23], [1, 198], [1, 78], [1, 63], [1, 199], [1, 201], [1, 64], [1, 200], [1, 28], [1, 94], [1, 108], [1, 195], [1, 196], [1, 197], [1, 33], [1, 67], [1, 66], [1, 69], [1, 169], [1, 70], [1, 170], [1, 97], [1, 178], [1, 72], [1, 78], [1, 6], [1, 179], [1, 73], [1, 180], [1, 30], [1, 113], [1, 10], [1, 18], [1, 50], [1, 49], [1, 112], [1, 114], [1, 2], [1, 84], [1, 65], [1, 87], [1, 103], [1, 95], [1, 115], [1, 111], [1, 171], [1, 109], [1, 99], [1, 51], [1, 102], [1, 94], [1, 19], [1, 172], [1, 62], [1, 60], [1, 16], [1, 149], [1, 71], [1, 59], [1, 150], [1, 100], [1, 4], [1, 73], [1, 44], [1, 151], [1, 82], [1, 19], [1, 152], [1, 153], [1, 46], [1, 128], [1, 48], [1, 4], [1, 129], [1, 130], [1, 5], [1, 42], [1, 26], [1, 62], [1, 84], [1, 133], [1, 131], [1, 134], [1, 108], [1, 132], [1, 191], [1, 31], [1, 13], [1, 40], [1, 39], [1, 189], [1, 190], [1, 102], [1, 62], [1, 84], [1, 193], [1, 192], [1, 73], [1, 79], [1, 194], [1, 70], [1, 17], [1, 5], [1, 73], [1, 136], [1, 107], [1, 137], [1, 81], [1, 135], [1, 92], [1, 25], [1, 88], [1, 56], [1, 138], [1, 139], [1, 110], [1, 12], [1, 45], [1, 22], [1, 155], [1, 106], [1, 34], [1, 156], [1, 157], [1, 154], [1, 45], [1, 41], [1, 6], [1, 29], [1, 158], [1, 159], [1, 47], [1, 53], [1, 103], [1, 0], [1, 105], [1, 204], [1, 52], [1, 202], [1, 24], [1, 203], [1, 72], [1, 116], [1, 80], [1, 81], [1, 117], [1, 97], [1, 103], [1, 74], [1, 68], [1, 60], [1, 26], [1, 174], [1, 69], [1, 173], [1, 175], [1, 67], [1, 98], [1, 94], [1, 118], [1, 11], [1, 43], [1, 7], [1, 120], [1, 119], [1, 61], [1, 5], [1, 62], [1, 60], [1, 241], [1, 70], [1, 81], [1, 233], [1, 21], [1, 10], [1, 27], [1, 32], [1, 235], [1, 93], [1, 38], [1, 234], [1, 17], [1, 84], [1, 121], [1, 6], [1, 81], [1, 10], [1, 122], [1, 21], [1, 13], [1, 104], [1, 123], [1, 98], [1, 124], [1, 77], [1, 38], [1, 127], [1, 15], [1, 36], [1, 125], [1, 14], [1, 126], [1, 146], [1, 147], [1, 145], [1, 148], [1, 69], [1, 9], [1, 70], [1, 32], [1, 43], [1, 141], [1, 27], [1, 142], [1, 35], [1, 140], [1, 108], [1, 101], [1, 21], [1, 19], [1, 143], [1, 10], [1, 144], [1, 0], [1, 44], [1, 168], [1, 160], [1, 37], [1, 162], [1, 161], [1, 89], [1, 86], [1, 90], [1, 164], [1, 167], [1, 87], [1, 163], [1, 107], [1, 14], [1, 21], [1, 33], [1, 165], [1, 35], [1, 166], [1, 1], [1, 33], [1, 98], [1, 19], [1, 184], [1, 185], [1, 186], [1, 87], [1, 182], [1, 83], [1, 181], [1, 183], [1, 75], [1, 76], [1, 58], [1, 56], [1, 10], [1, 187], [1, 188], [1, 5], [1, 99], [1, 3], [1, 216], [1, 214], [1, 215], [1, 37], [1, 15], [1, 44], [1, 0], [1, 217], [1, 218], [1, 5], [1, 23], [1, 8], [1, 219], [1, 4], [1, 40], [1, 11], [1, 220], [1, 33], [1, 82], [1, 221]];
      mutations.pure(relations,endpoints,bindings);
      assert.throws(()=>validateSecondGeometryAcquisitions(relations,endpoints,bindings),{message:reason},number);
      pureCount++;continue;
    }
    const changed=[];
    try{
      for(const [key,fn] of Object.entries(mutations)){
        const path=join(repo,files[key]),original=await readFile(path,'utf8'),next=fn(original);
        assert.notEqual(next,original,number);changed.push([path,original]);
        if(next===null)await rm(path);else await writeFile(path,next);
      }
      const result=run();assert.equal(result.status,1,number);
      assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason,number);
      directCount++;
    }finally{for(const [path,original] of changed)await writeFile(path,original);}
  }
  assert.equal(directCount,18);assert.equal(pureCount,2);assert.equal(directCount+pureCount,20);
  console.log(`NORMAL acquired Skill geometry second65 tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}

async function testThirdGeometry() {
  const thirdProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-third65.v1.json';
  const previousProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-second65.v1.json';
  const edit = fn => text => { const value = JSON.parse(text); fn(value); return JSON.stringify(value, null, 2) + '\n'; };
  const row=(obj,id)=>obj.records.find(x=>x.skillId===id);
  const raw=(obj,id)=>obj.records.find(x=>x.rawRecord.ID===id);
  const lf=text=>text+'\n';

  const cases=[
    ['01','[ACQUIRED_GEOMETRY_THIRD_SCOPE] Third65 owner scope mismatch',{owner:edit(o=>{o.scope=secondScope;o.records=o.records.slice(0,397);o.reused=o.reused.slice(0,124)}),newProof:()=>null}],
    ['02','[ACQUIRED_GEOMETRY_SECOND_BYTES] Second65 geometry proof bytes mismatch',{previousProof:lf,newProof:()=>null}],
    ['03','[ACQUIRED_GEOMETRY_SECOND_BYTES] Geometry owner bytes mismatch',{owner:edit(o=>{const r=row(o,11739),id=r.skillId;delete r.skillId;r.skillId=id}),newProof:()=>null}],
    ['04','[ACQUIRED_GEOMETRY_THIRD_LOAD] Third65 geometry proof file missing',{newProof:()=>null}],
    ['05','[ACQUIRED_GEOMETRY_THIRD_LOAD] Third65 geometry proof JSON invalid',{newProof:()=>'{'}],
    ['06','[ACQUIRED_GEOMETRY_THIRD_SCHEMA] Third65 geometry owner schema mismatch',{owner:edit(o=>{o.extra=1})}],
    ['07','[ACQUIRED_GEOMETRY_THIRD_SCHEMA] Third65 geometry proof schema mismatch',{newProof:edit(p=>{p.records[0].rawRecord.extra=1})}],
    ['08','[ACQUIRED_GEOMETRY_THIRD_SOURCE] Frozen source pin mismatch',{newProof:edit(p=>{p.source.ref='main'})}],
    ['09','[ACQUIRED_GEOMETRY_THIRD_RELATION] Approved third65 geometry acquisition projection mismatch',{pure:a=>{const r=a.records.find(x=>x.heroId===146&&x.skillId===11706);assert.equal(r.jobLevelId,14602);r.jobLevelId=14603}}],
    ['10','[ACQUIRED_GEOMETRY_THIRD_ENDPOINT] Third65 geometry acquisition endpoint mismatch',{pure:(_,__,b)=>{assert.deepEqual(b[0],[0,87]);b[0][1]=88}}],
    ['11','[ACQUIRED_GEOMETRY_THIRD_OWNER_CONFLICT] Existing geometry owner for 10108',{owner:edit(o=>{o.records[397].skillId=10108})}],
    ['12','[ACQUIRED_GEOMETRY_THIRD_REUSE] Third65 reused geometry references mismatch',{owner:edit(o=>{const r=o.reused.find(x=>x.skillId===10108).ownerReferences;r.DistanceText=r.CDText})}],
    ['13','[ACQUIRED_GEOMETRY_THIRD_REUSE] Third65 reused geometry references mismatch',{owner:edit(o=>{o.reused[124]=o.reused[0]})}],
    ['14','[ACQUIRED_GEOMETRY_THIRD_SET] Third65 geometry owner ID set or order mismatch',{owner:edit(o=>{[o.records[397],o.records[398]]=[o.records[398],o.records[397]]})}],
    ['15','[ACQUIRED_GEOMETRY_THIRD_SET] Third65 geometry proof ID set or order mismatch',{newProof:edit(p=>p.records.pop())}],
    ['16','[ACQUIRED_GEOMETRY_THIRD_LOCATOR] Physical source locator mismatch for 12330',{newProof:edit(p=>{raw(p,12330).sourceRecordIndex=2508;raw(p,12330).fieldLocators=raw(p,12365).fieldLocators})}],
    ['17','[ACQUIRED_GEOMETRY_THIRD_VALUE] Frozen CDText mismatch for 12331',{newProof:edit(p=>{raw(p,12331).rawRecord.CDText='-'})}],
    ['18','[ACQUIRED_GEOMETRY_THIRD_VALUE] Frozen DistanceText mismatch for 12332',{newProof:edit(p=>{raw(p,12332).rawRecord.DistanceText='6格'})}],
    ['19','[ACQUIRED_GEOMETRY_THIRD_VALUE] Frozen RangeText mismatch for 12279',{newProof:edit(p=>{raw(p,12279).rawRecord.RangeText=0})}],
    ['20','[ACQUIRED_GEOMETRY_THIRD_CANONICAL] Canonical RangeText mismatch for 10415',{owner:edit(o=>{row(o,10415).RangeText='全场'})}],
    ['21','[ACQUIRED_GEOMETRY_THIRD_CANONICAL] Proof pointer mismatch for 10415',{owner:edit(o=>{row(o,10415).provenance=row(o,10605).provenance})}],
    ['22','[ACQUIRED_GEOMETRY_THIRD_BYTES] Third65 geometry proof bytes mismatch',{owner:lf,newProof:lf}],
    ['23','[ACQUIRED_GEOMETRY_THIRD_BYTES] Geometry owner bytes mismatch',{owner:lf}],
  ];
  assert.equal(cases.length,23);
  const files={owner:geometryOwner,previousProof,newProof:thirdProof};
  const endpointPaths=["evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-104-99168.v1.json", "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99169-99218.v1.json", "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99219-99268.v1.json"];
  let directCount=0,pureCount=0;
  for(const [number,reason,mutations] of cases){
    assert.equal(number,String(directCount+pureCount+1).padStart(2,'0'));
    if(mutations.pure){
      const relations=JSON.parse(await readFile(join(repo,acquisitionOwner),'utf8'));
      const endpoints=await Promise.all(endpointPaths.map(async path=>JSON.parse(await readFile(join(repo,path),'utf8'))));
      const bindings=[[0, 87], [0, 28], [0, 55], [0, 237], [0, 29], [0, 56], [0, 236], [0, 1], [0, 87], [0, 98], [0, 239], [0, 108], [0, 238], [0, 19], [0, 56], [0, 0], [0, 45], [0, 74], [0, 240], [0, 24], [0, 22], [0, 29], [0, 65], [0, 80], [0, 177], [0, 70], [0, 16], [0, 176], [0, 206], [0, 90], [0, 205], [0, 57], [0, 29], [0, 91], [0, 101], [0, 207], [0, 7], [0, 16], [0, 95], [0, 211], [0, 97], [0, 212], [0, 213], [0, 30], [0, 89], [0, 94], [0, 226], [0, 99], [0, 225], [0, 109], [0, 228], [0, 26], [0, 227], [0, 229], [0, 96], [0, 230], [0, 100], [0, 3], [0, 49], [0, 44], [0, 54], [0, 224], [0, 222], [0, 223], [0, 90], [0, 89], [0, 57], [0, 151], [0, 86], [0, 11], [0, 19], [0, 231], [0, 78], [0, 72], [0, 85], [0, 20], [0, 232], [0, 100], [0, 52], [1, 115], [1, 66], [1, 2], [1, 10], [1, 72], [1, 116], [1, 59], [1, 117], [1, 93], [1, 30], [1, 118], [1, 120], [1, 34], [1, 119], [1, 41], [1, 121], [1, 69], [1, 65], [1, 68], [1, 67], [1, 122], [1, 70], [1, 108], [1, 32], [1, 51], [1, 123], [1, 50], [1, 1], [1, 21], [1, 2], [1, 26], [1, 84], [1, 124], [1, 17], [1, 73], [1, 81], [1, 82], [1, 14], [1, 40], [1, 84], [1, 125], [1, 107], [1, 76], [1, 45], [1, 10], [1, 126], [1, 18], [1, 96], [1, 5], [1, 46], [1, 40], [1, 129], [1, 41], [1, 128], [1, 37], [1, 95], [1, 38], [1, 127], [1, 57], [1, 83], [1, 97], [1, 70], [1, 17], [1, 78], [1, 60], [1, 2], [1, 94], [1, 57], [1, 112], [1, 13], [1, 130], [1, 29], [1, 32], [1, 131], [1, 5], [1, 35], [1, 91], [1, 132], [1, 133], [1, 10], [1, 11], [1, 22], [1, 134], [1, 44], [1, 49], [1, 87], [1, 89], [1, 54], [1, 104], [1, 136], [1, 55], [1, 135], [1, 28], [1, 40], [1, 33], [1, 18], [1, 139], [1, 16], [1, 20], [1, 19], [1, 137], [1, 29], [1, 108], [1, 85], [1, 103], [1, 138], [1, 86], [1, 8], [1, 141], [1, 140], [1, 9], [1, 79], [1, 80], [1, 13], [1, 142], [1, 143], [1, 80], [1, 57], [1, 144], [1, 99], [1, 62], [1, 70], [1, 8], [1, 27], [1, 145], [1, 16], [1, 34], [1, 4], [1, 146], [1, 80], [1, 69], [1, 62], [1, 47], [1, 147], [1, 24], [1, 78], [1, 148], [1, 47], [1, 72], [1, 69], [1, 70], [1, 101], [1, 149], [1, 0], [1, 150], [1, 98], [1, 90], [1, 151], [1, 11], [1, 52], [1, 8], [1, 19], [1, 93], [1, 35], [1, 154], [1, 153], [1, 152], [1, 43], [1, 77], [1, 13], [1, 114], [1, 9], [1, 75], [1, 74], [1, 155], [1, 105], [1, 156], [1, 36], [1, 7], [1, 157], [1, 20], [1, 44], [1, 45], [1, 0], [1, 55], [1, 158], [1, 88], [1, 111], [1, 54], [1, 47], [1, 56], [1, 29], [1, 104], [1, 163], [1, 12], [1, 162], [1, 103], [1, 164], [1, 159], [1, 30], [1, 103], [1, 160], [1, 35], [1, 161], [1, 1], [1, 165], [1, 80], [1, 77], [1, 78], [1, 74], [1, 100], [1, 166], [1, 58], [1, 71], [1, 57], [1, 109], [1, 167], [1, 102], [1, 70], [1, 23], [1, 170], [1, 42], [1, 25], [1, 95], [1, 171], [1, 37], [1, 168], [1, 63], [1, 77], [1, 169], [1, 66], [1, 2], [1, 47], [1, 176], [1, 13], [1, 98], [1, 177], [1, 15], [1, 54], [1, 1], [1, 29], [1, 173], [1, 31], [1, 0], [1, 21], [1, 20], [1, 172], [1, 22], [1, 175], [1, 174], [1, 103], [1, 95], [1, 48], [1, 45], [1, 180], [1, 77], [1, 2], [1, 181], [1, 74], [1, 9], [1, 182], [1, 179], [1, 89], [1, 54], [1, 104], [1, 178], [1, 86], [1, 92], [1, 62], [1, 94], [1, 83], [1, 183], [1, 24], [1, 74], [1, 78], [1, 41], [1, 95], [1, 1], [1, 185], [1, 38], [1, 22], [1, 184], [1, 186], [1, 187], [1, 100], [1, 82], [1, 94], [1, 2], [1, 39], [1, 29], [1, 189], [1, 188], [1, 3], [1, 154], [1, 16], [1, 20], [1, 69], [1, 191], [1, 2], [1, 73], [1, 97], [1, 70], [1, 190], [1, 192], [1, 61], [1, 193], [1, 74], [1, 64], [1, 110], [1, 113], [1, 26], [1, 104], [1, 27], [1, 1], [1, 34], [1, 194], [1, 30], [1, 0], [1, 111], [1, 44], [1, 35], [1, 195], [1, 45], [1, 196], [1, 0], [1, 106], [1, 51], [1, 197], [1, 39], [1, 7], [1, 198], [1, 53], [1, 1], [1, 98], [1, 16], [1, 200], [1, 199], [1, 55], [1, 41], [1, 201], [1, 95], [1, 43], [1, 38], [1, 5], [1, 202], [1, 203], [1, 32], [1, 48], [1, 103], [1, 34], [1, 6], [1, 204], [1, 205], [1, 27], [1, 154], [1, 20], [1, 30], [1, 6], [1, 206], [1, 207], [1, 46], [1, 27], [1, 3], [1, 208], [1, 1], [1, 39], [2, 64], [2, 52], [2, 72], [2, 19], [2, 97], [2, 96], [2, 68], [2, 61], [2, 101], [2, 51], [2, 69], [2, 52], [2, 58], [2, 100], [2, 1], [2, 29], [2, 25], [2, 98], [2, 14], [2, 85], [2, 99], [2, 105], [2, 106], [2, 62], [2, 104], [2, 107]];
      mutations.pure(relations,endpoints,bindings);
      assert.throws(()=>validateThirdGeometryAcquisitions(relations,endpoints,bindings),{message:reason},number);
      pureCount++;continue;
    }
    const changed=[];
    try{
      for(const [key,fn] of Object.entries(mutations)){
        const path=join(repo,files[key]),original=await readFile(path,'utf8'),next=fn(original);
        assert.notEqual(next,original,number);changed.push([path,original]);
        if(next===null)await rm(path);else await writeFile(path,next);
      }
      const result=run();assert.equal(result.status,1,number);
      assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason,number);
      directCount++;
    }finally{for(const [path,original] of changed)await writeFile(path,original);}
  }
  assert.equal(directCount,21);assert.equal(pureCount,2);assert.equal(directCount+pureCount,23);
  console.log(`NORMAL acquired Skill geometry third65 tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}


async function testFinalGeometry() {
  const finalProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-final65.v1.json';
  const previousProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-third65.v1.json';
  const edit = fn => text => { const value = JSON.parse(text); fn(value); return JSON.stringify(value, null, 2) + '\n'; };
  const row=(obj,id)=>obj.records.find(x=>x.skillId===id);
  const raw=(obj,id)=>obj.records.find(x=>x.rawRecord.ID===id);
  const lf=text=>text+'\n';

  const cases=[
    ['01','[ACQUIRED_GEOMETRY_FINAL_SCOPE] Final65 owner scope mismatch',{owner:edit(o=>{o.scope=thirdScope;o.records=o.records.slice(0,529);o.reused=o.reused.slice(0,154)}),newProof:()=>null}],
    ['02','[ACQUIRED_GEOMETRY_THIRD_BYTES] Third65 geometry proof bytes mismatch',{previousProof:lf,newProof:()=>null}],
    ['03','[ACQUIRED_GEOMETRY_THIRD_BYTES] Geometry owner bytes mismatch',{owner:edit(o=>{const r=row(o,10415),id=r.skillId;delete r.skillId;r.skillId=id}),newProof:()=>null}],
    ['04','[ACQUIRED_GEOMETRY_FINAL_LOAD] Final65 geometry proof file missing',{newProof:()=>null}],
    ['05','[ACQUIRED_GEOMETRY_FINAL_LOAD] Final65 geometry proof JSON invalid',{newProof:()=>'{'}],
    ['06','[ACQUIRED_GEOMETRY_FINAL_SCHEMA] Final65 geometry owner schema mismatch',{owner:edit(o=>{o.extra=1})}],
    ['07','[ACQUIRED_GEOMETRY_FINAL_SCHEMA] Final65 geometry proof schema mismatch',{newProof:edit(p=>{p.records[0].rawRecord.extra=1})}],
    ['08','[ACQUIRED_GEOMETRY_FINAL_SOURCE] Frozen source pin mismatch',{newProof:edit(p=>{p.source.ref='main'})}],
    ['09','[ACQUIRED_GEOMETRY_FINAL_RELATION] Approved final65 geometry acquisition projection mismatch',{pure:a=>{const r=a.records.find(x=>x.heroId===99223&&x.skillId===11788);assert.equal(r.jobLevelId,9922301);r.jobLevelId=9922302}}],
    ['10','[ACQUIRED_GEOMETRY_FINAL_ENDPOINT] Final65 geometry acquisition endpoint mismatch',{pure:(_,__,b)=>{assert.deepEqual(b[0],[0,83]);b[0][1]=84}}],
    ['11','[ACQUIRED_GEOMETRY_FINAL_OWNER_CONFLICT] Existing geometry owner for 5013',{owner:edit(o=>{o.records[529].skillId=5013})}],
    ['12','[ACQUIRED_GEOMETRY_FINAL_REUSE] Final65 reused geometry references mismatch',{owner:edit(o=>{const r=o.reused.find(x=>x.skillId===5013).ownerReferences;r.DistanceText=r.CDText})}],
    ['13','[ACQUIRED_GEOMETRY_FINAL_REUSE] Final65 reused geometry references mismatch',{owner:edit(o=>{o.reused[154]=o.reused[0]})}],
    ['14','[ACQUIRED_GEOMETRY_FINAL_SET] Final65 geometry owner ID set or order mismatch',{owner:edit(o=>{[o.records[529],o.records[530]]=[o.records[530],o.records[529]]})}],
    ['15','[ACQUIRED_GEOMETRY_FINAL_SET] Final65 geometry proof ID set or order mismatch',{newProof:edit(p=>p.records.pop())}],
    ['16','[ACQUIRED_GEOMETRY_FINAL_LOCATOR] Physical source locator mismatch for 12618',{newProof:edit(p=>{raw(p,12618).sourceRecordIndex=2841;raw(p,12618).fieldLocators=raw(p,12619).fieldLocators})}],
    ['17','[ACQUIRED_GEOMETRY_FINAL_VALUE] Frozen CDText mismatch for 12989',{newProof:edit(p=>{raw(p,12989).rawRecord.CDText='-'})}],
    ['18','[ACQUIRED_GEOMETRY_FINAL_VALUE] Frozen DistanceText mismatch for 12630',{newProof:edit(p=>{raw(p,12630).rawRecord.DistanceText='7格'})}],
    ['19','[ACQUIRED_GEOMETRY_FINAL_VALUE] Frozen RangeText mismatch for 12619',{newProof:edit(p=>{raw(p,12619).rawRecord.RangeText=0})}],
    ['20','[ACQUIRED_GEOMETRY_FINAL_CANONICAL] Canonical RangeText mismatch for 12629',{owner:edit(o=>{row(o,12629).RangeText='全场'})}],
    ['21','[ACQUIRED_GEOMETRY_FINAL_CANONICAL] Proof pointer mismatch for 12629',{owner:edit(o=>{row(o,12629).provenance=row(o,12630).provenance})}],
    ['22','[ACQUIRED_GEOMETRY_FINAL_BYTES] Final65 geometry proof bytes mismatch',{owner:lf,newProof:lf}],
    ['23','[ACQUIRED_GEOMETRY_FINAL_BYTES] Geometry owner bytes mismatch',{owner:lf}],
  ];
  assert.equal(cases.length,23);
  const files={owner:geometryOwner,previousProof,newProof:finalProof};
  const endpointPaths=["evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99219-99268.v1.json", "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99269-99287.v1.json"];
  let directCount=0,pureCount=0;
  for(const [number,reason,mutations] of cases){
    assert.equal(number,String(directCount+pureCount+1).padStart(2,'0'));
    if(mutations.pure){
      const relations=JSON.parse(await readFile(join(repo,acquisitionOwner),'utf8'));
      const endpoints=await Promise.all(endpointPaths.map(async path=>JSON.parse(await readFile(join(repo,path),'utf8'))));
      const bindings=[[0, 83], [0, 25], [0, 103], [0, 18], [0, 102], [0, 35], [0, 108], [0, 12], [0, 92], [0, 109], [0, 55], [0, 69], [0, 110], [0, 57], [0, 68], [0, 44], [0, 93], [0, 111], [0, 113], [0, 41], [0, 23], [0, 26], [0, 7], [0, 112], [0, 114], [0, 46], [0, 21], [0, 47], [0, 41], [0, 23], [0, 115], [0, 29], [0, 24], [0, 30], [0, 5], [0, 34], [0, 70], [0, 118], [0, 57], [0, 93], [0, 65], [0, 116], [0, 69], [0, 13], [0, 117], [0, 120], [0, 12], [0, 76], [0, 11], [0, 121], [0, 6], [0, 79], [0, 13], [0, 62], [0, 57], [0, 59], [0, 53], [0, 68], [0, 119], [0, 71], [0, 122], [0, 122], [0, 65], [0, 124], [0, 123], [0, 87], [0, 1], [0, 29], [0, 125], [0, 126], [0, 28], [0, 32], [0, 37], [0, 127], [0, 17], [0, 4], [0, 20], [0, 95], [0, 128], [0, 75], [0, 29], [0, 130], [0, 129], [0, 90], [0, 34], [0, 91], [0, 78], [0, 131], [0, 76], [0, 132], [0, 133], [0, 79], [0, 75], [0, 74], [0, 72], [0, 65], [0, 134], [0, 135], [0, 69], [0, 80], [0, 136], [0, 139], [0, 55], [0, 71], [0, 44], [0, 68], [0, 140], [0, 67], [0, 138], [0, 57], [0, 137], [0, 66], [0, 55], [0, 72], [0, 67], [0, 58], [0, 144], [0, 143], [0, 54], [0, 56], [0, 69], [0, 66], [0, 141], [0, 12], [0, 142], [0, 3], [0, 28], [0, 95], [0, 48], [0, 16], [0, 146], [0, 46], [0, 27], [0, 34], [0, 145], [0, 43], [0, 50], [0, 148], [0, 147], [0, 88], [0, 49], [0, 79], [0, 77], [0, 150], [0, 63], [0, 149], [0, 62], [0, 84], [0, 44], [0, 60], [0, 153], [0, 154], [0, 34], [0, 155], [0, 156], [0, 158], [0, 86], [0, 157], [0, 46], [0, 42], [0, 73], [0, 151], [0, 76], [0, 152], [0, 10], [0, 159], [0, 51], [0, 53], [0, 162], [0, 160], [0, 63], [0, 161], [0, 79], [0, 167], [0, 166], [0, 14], [0, 74], [0, 94], [0, 66], [0, 163], [0, 164], [0, 29], [0, 89], [0, 28], [0, 165], [0, 3], [0, 168], [0, 75], [0, 169], [0, 170], [0, 4], [0, 79], [0, 73], [0, 174], [0, 173], [0, 0], [0, 6], [0, 28], [0, 95], [0, 15], [0, 171], [0, 78], [0, 1], [0, 25], [0, 3], [0, 172], [0, 29], [0, 175], [0, 45], [0, 176], [0, 42], [0, 46], [0, 9], [0, 21], [0, 177], [0, 25], [0, 178], [0, 27], [0, 28], [0, 0], [0, 46], [0, 25], [0, 27], [0, 182], [0, 183], [0, 28], [0, 57], [0, 80], [0, 181], [0, 59], [0, 82], [0, 25], [0, 179], [0, 46], [0, 180], [0, 28], [0, 184], [0, 29], [0, 185], [0, 3], [0, 28], [0, 40], [0, 31], [0, 187], [0, 186], [0, 36], [0, 22], [0, 77], [0, 8], [0, 81], [0, 188], [0, 190], [0, 189], [0, 2], [0, 63], [0, 44], [0, 60], [0, 191], [0, 7], [0, 193], [0, 192], [0, 17], [0, 8], [0, 39], [0, 194], [0, 25], [0, 33], [0, 22], [0, 35], [0, 195], [0, 32], [0, 3], [0, 197], [0, 196], [0, 8], [0, 14], [0, 31], [0, 32], [0, 29], [0, 90], [0, 200], [0, 78], [0, 39], [0, 38], [0, 25], [0, 198], [0, 25], [0, 199], [0, 27], [0, 28], [0, 18], [0, 39], [0, 58], [0, 56], [0, 54], [0, 201], [0, 61], [0, 202], [0, 73], [0, 50], [0, 75], [0, 77], [1, 53], [1, 37], [1, 40], [1, 24], [1, 7], [1, 56], [1, 5], [1, 44], [1, 58], [1, 14], [1, 57], [1, 43], [1, 26], [1, 45], [1, 38], [1, 55], [1, 33], [1, 54], [1, 35], [1, 61], [1, 2], [1, 25], [1, 63], [1, 14], [1, 44], [1, 62], [1, 60], [1, 0], [1, 59], [1, 15], [1, 14], [1, 16], [1, 17], [1, 65], [1, 27], [1, 66], [1, 32], [1, 36], [1, 37], [1, 47], [1, 15], [1, 13], [1, 19], [1, 50], [1, 6], [1, 17], [1, 64], [1, 41], [1, 44], [1, 67], [1, 42], [1, 43], [1, 15], [1, 0], [1, 69], [1, 68], [1, 22], [1, 71], [1, 15], [1, 2], [1, 70], [1, 8], [1, 73], [1, 12], [1, 74], [1, 50], [1, 15], [1, 10], [1, 8], [1, 52], [1, 1], [1, 30], [1, 40], [1, 46], [1, 72], [1, 28], [1, 23], [1, 75], [1, 76], [1, 3], [1, 18], [1, 77], [1, 21], [1, 80], [1, 82], [1, 0], [1, 48], [1, 22], [1, 81], [1, 8], [1, 78], [1, 32], [1, 79], [1, 39], [1, 36], [1, 37], [1, 47], [1, 13], [1, 83], [1, 15], [1, 0], [1, 14], [1, 84], [1, 49], [1, 29], [1, 34], [1, 9], [1, 11], [1, 0], [1, 86], [1, 4], [1, 20], [1, 30], [1, 33], [1, 85], [1, 1], [1, 47], [1, 51], [1, 31]];
      mutations.pure(relations,endpoints,bindings);
      assert.throws(()=>validateFinalGeometryAcquisitions(relations,endpoints,bindings),{message:reason},number);
      pureCount++;continue;
    }
    const changed=[];
    try{
      for(const [key,fn] of Object.entries(mutations)){
        const path=join(repo,files[key]),original=await readFile(path,'utf8'),next=fn(original);
        assert.notEqual(next,original,number);changed.push([path,original]);
        if(next===null)await rm(path);else await writeFile(path,next);
      }
      const result=run();assert.equal(result.status,1,number);
      assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason,number);
      directCount++;
    }finally{for(const [path,original] of changed)await writeFile(path,original);}
  }
  assert.equal(directCount,21);assert.equal(pureCount,2);assert.equal(directCount+pureCount,23);
  console.log(`NORMAL acquired Skill geometry final65 tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}



async function testAcquiredTypes() {
  const files = {
    owner: acquiredTypeOwner,
    proof: acquiredTypeProof,
    geometry: 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-final65.v1.json',
  };
  const edit = mutate => original => {
    const doc = JSON.parse(original);
    mutate(doc);
    return JSON.stringify(doc, null, 2) + '\n';
  };
  const lf = original => original + '\n';
  const remove = () => null;
  const raw = doc => doc.records.find(row => row.rawRecord.ID === 6004);
  const cases = [
    ['01', '[ACQUIRED_GEOMETRY_FINAL_BYTES] Final65 geometry proof bytes mismatch', { geometry: lf, proof: remove }],
    ['02', '[ACQUIRED_TYPE_LOAD] TypeText owner file missing', { owner: remove }],
    ['03', '[ACQUIRED_TYPE_LOAD] TypeText proof file missing', { proof: remove }],
    ['04', '[ACQUIRED_TYPE_LOAD] TypeText proof JSON invalid', { proof: () => '{' }],
    ['05', '[ACQUIRED_TYPE_SCOPE] TypeText owner scope mismatch', {
      owner: edit(doc => { doc.scope = doc.scope.replace('Heroes 3–7', 'Heroes 3–8'); }),
    }],
    ['06', '[ACQUIRED_TYPE_SCHEMA] TypeText owner schema mismatch', {
      owner: edit(doc => { doc.records[0].SkillType = 1; }),
    }],
    ['07', '[ACQUIRED_TYPE_SCHEMA] TypeText proof schema mismatch', {
      proof: edit(doc => { doc.records[0].rawRecord.extra = 1; }),
    }],
    ['08', '[ACQUIRED_TYPE_SOURCE] Frozen TypeText source pin mismatch', {
      proof: edit(doc => { doc.source.ref = 'main'; }),
    }],
    ['09', '[ACQUIRED_TYPE_SOURCE] Frozen TypeText source pin mismatch', {
      proof: edit(doc => { doc.source.gitBlob = '0' + doc.source.gitBlob.slice(1); }),
    }],
    ['10', '[ACQUIRED_TYPE_RELATION] Approved TypeText acquisition projection mismatch', {
      pure: relations => {
        const row = relations.records.find(r => r.heroId === 3 && r.skillId === 10113);
        assert.equal(row.jobLevelId, 312);
        row.jobLevelId = 313;
      },
    }],
    ['11', '[ACQUIRED_TYPE_ENDPOINT] TypeText acquisition endpoint mismatch', {
      pure: (_, ordinals) => {
        assert.equal(ordinals.get(10113), 12);
        ordinals.set(10113, 13);
      },
    }],
    ['12', '[ACQUIRED_TYPE_OWNER_CONFLICT] Existing TypeText owner for 6009', {
      owner: edit(doc => { doc.records[0].skillId = 6009; }),
    }],
    ['13', '[ACQUIRED_TYPE_REUSE] TypeText reused references mismatch', {
      owner: edit(doc => { doc.reused[1].ownerReference = doc.reused[0].ownerReference; }),
    }],
    ['14', '[ACQUIRED_TYPE_REUSE] TypeText reused references mismatch', {
      owner: edit(doc => { doc.reused[1] = doc.reused[0]; }),
    }],
    ['15', '[ACQUIRED_TYPE_SET] TypeText owner ID set or order mismatch', {
      owner: edit(({ records }) => { [records[0], records[1]] = [records[1], records[0]]; }),
    }],
    ['16', '[ACQUIRED_TYPE_SET] TypeText proof ID set or order mismatch', { proof: edit(doc => doc.records.pop()) }],
    ['17', '[ACQUIRED_TYPE_LOCATOR] Physical TypeText locator mismatch for 6004', {
      proof: edit(doc => {
        raw(doc).sourceRecordIndex = 1801;
        raw(doc).fieldLocator = '/1801/TypeText';
      }),
    }],
    ['18', '[ACQUIRED_TYPE_VALUE] Frozen TypeText mismatch for 6004', {
      proof: edit(doc => { raw(doc).rawRecord.TypeText = 1; }),
    }],
    ['19', '[ACQUIRED_TYPE_VALUE] Frozen TypeText mismatch for 6004', {
      proof: edit(doc => { raw(doc).rawRecord.TypeText = '被动'; }),
    }],
    ['20', '[ACQUIRED_TYPE_CANONICAL] TypeText proof pointer mismatch for 6004', {
      owner: edit(({ records }) => {
        records.find(r => r.skillId === 6004).provenance = records.find(r => r.skillId === 6005).provenance;
      }),
    }],
    ['21', '[ACQUIRED_TYPE_BYTES] TypeText proof bytes mismatch', { proof: lf, owner: lf }],
    ['22', '[ACQUIRED_TYPE_BYTES] TypeText owner bytes mismatch', { owner: lf }],
  ];
  assert.equal(cases.length, 22);
  const endpoints = JSON.parse(await readFile(join(repo, acquisitionProof), 'utf8'));
  const bindings = new Map(endpoints.skills.map((row, ordinal) => [row.ID, ordinal]));
  let directCount = 0, pureCount = 0;
  for (const [number, reason, mutations] of cases) {
    assert.equal(number, String(directCount + pureCount + 1).padStart(2, '0'));
    if (mutations.pure) {
      // The CLI authenticates these shared inputs in the cost and geometry stages first.
      const relations = JSON.parse(await readFile(join(repo, acquisitionOwner), 'utf8'));
      const ordinals = new Map(bindings);
      mutations.pure(relations, ordinals);
      assert.throws(() => validateTypeAcquisitions(relations, endpoints, ordinals), { message: reason }, number);
      pureCount++;
      continue;
    }
    const changed = [];
    try {
      for (const [key, mutate] of Object.entries(mutations)) {
        const path = join(repo, files[key]);
        const original = await readFile(path, 'utf8');
        const next = mutate(original);
        assert.notEqual(next, original, number);
        changed.push([path, original]);
        if (next === null) await rm(path);
        else await writeFile(path, next);
      }
      const result = run();
      assert.equal(result.status, 1, number);
      assert.equal(result.stderr.split('\n').find(line => line.startsWith('Error: ')), 'Error: ' + reason, number);
      directCount++;
    } finally {
      for (const [path, original] of changed) await writeFile(path, original);
    }
  }
  assert.equal(directCount, 20);
  assert.equal(pureCount, 2);
  console.log(`NORMAL acquired Skill TypeText tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}


async function testFirstTypes() {
 const proof='evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-first65.v1.json';
 const files={owner:acquiredTypeOwner,old:acquiredTypeProof,proof};
 const edit=fn=>x=>{const d=JSON.parse(x);fn(d);return JSON.stringify(d,null,2)+'\n';}; const lf=x=>x+'\n',gone=()=>null;
 const row=(d,id)=>d.records.find(r=>(r.skillId??r.rawRecord?.ID)===id);
 const cases=[
 ['01','[ACQUIRED_TYPE_BYTES] TypeText proof bytes mismatch',{old:lf,proof:gone}],
 ['02','[ACQUIRED_TYPE_BYTES] TypeText owner bytes mismatch',{owner:edit(d=>{let r=row(d,5003),id=r.skillId;delete r.skillId;r.skillId=id}),proof:gone}],
 ['03','[ACQUIRED_TYPE_FIRST_SCOPE] First65 TypeText owner scope mismatch',{owner:edit(d=>{d.scope='NORMAL job-level acquired ordinary TypeText pilot, Heroes 3–7';d.records=d.records.slice(0,38);d.reused=d.reused.slice(0,2)}),proof:gone}],
 ['04','[ACQUIRED_TYPE_FIRST_LOAD] First65 TypeText proof file missing',{proof:gone}],
 ['05','[ACQUIRED_TYPE_FIRST_LOAD] First65 TypeText proof JSON invalid',{proof:()=>'{'}],
 ['06','[ACQUIRED_TYPE_FIRST_SCHEMA] First65 TypeText owner schema mismatch',{owner:edit(d=>d.extra=1)}],
 ['07','[ACQUIRED_TYPE_FIRST_SCHEMA] First65 TypeText proof schema mismatch',{proof:edit(d=>d.records[0].rawRecord.extra=1)}],
 ['08','[ACQUIRED_TYPE_FIRST_SOURCE] Frozen First65 TypeText source pin mismatch',{proof:edit(d=>d.source.ref=(d.source.ref[0]==='0'?'1':'0')+d.source.ref.slice(1))}],
 ['09','[ACQUIRED_TYPE_FIRST_RELATION] Approved First65 TypeText acquisition projection mismatch',{pure:(a)=>{a.records.find(r=>r.heroId===8&&r.skillId===10705).jobLevelId=803}}],
 ['10','[ACQUIRED_TYPE_FIRST_ENDPOINT] First65 TypeText acquisition endpoint mismatch',{pure:(_,b)=>{b[0][1]=38}}],
 ['11','[ACQUIRED_TYPE_FIRST_RELATION] Approved First65 TypeText acquisition projection mismatch',{pure:(a)=>{let x=a.records.findIndex(r=>r.heroId===8&&r.skillId===10705),y=a.records.findIndex(r=>r.heroId===8&&r.skillId===10703);[a.records[x],a.records[y]]=[a.records[y],a.records[x]]}}],
 ['12','[ACQUIRED_TYPE_FIRST_OWNER_CONFLICT] Existing TypeText owner for 5003',{owner:edit(d=>d.records[38].skillId=5003)}],
 ['13','[ACQUIRED_TYPE_FIRST_REUSE] First65 TypeText reused references mismatch',{owner:edit(d=>d.reused.find(r=>r.skillId===5003).ownerReference='canonical/ordinary-acquired-skill-types-internal.v1.json#/records/1/TypeText')}],
 ['14','[ACQUIRED_TYPE_FIRST_REUSE] First65 TypeText reused references mismatch',{owner:edit(d=>d.reused[2]=d.reused[0])}],
 ['15','[ACQUIRED_TYPE_FIRST_SET] First65 TypeText owner ID set or order mismatch',{owner:edit(d=>{[d.records[38],d.records[39]]=[d.records[39],d.records[38]]})}],
 ['16','[ACQUIRED_TYPE_FIRST_SET] First65 TypeText proof ID set or order mismatch',{proof:edit(d=>d.records.pop())}],
 ['17','[ACQUIRED_TYPE_FIRST_LOCATOR] Physical TypeText locator mismatch for 5004',{proof:edit(d=>{let r=row(d,5004);r.sourceRecordIndex=1770;r.fieldLocator='/1770/TypeText'})}],
 ['18','[ACQUIRED_TYPE_FIRST_VALUE] Frozen TypeText mismatch for 5004',{proof:edit(d=>row(d,5004).rawRecord.TypeText=1)}],
 ['19','[ACQUIRED_TYPE_FIRST_VALUE] Frozen TypeText mismatch for 5004',{proof:edit(d=>row(d,5004).rawRecord.TypeText='主动')}],
 ['20','[ACQUIRED_TYPE_FIRST_CANONICAL] TypeText proof pointer mismatch for 5004',{owner:edit(d=>row(d,5004).provenance=row(d,5005).provenance)}],
 ['21','[ACQUIRED_TYPE_FIRST_BYTES] First65 TypeText proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[ACQUIRED_TYPE_FIRST_BYTES] First65 TypeText owner bytes mismatch',{owner:lf}],
 ];
 assert.equal(cases.length,22);let direct=0,pure=0;
 const evidence={"bindings": [[0, 37], [0, 35], [0, 38], [0, 64], [0, 56], [0, 51], [0, 15], [0, 45], [0, 33], [0, 44], [0, 41], [0, 64], [0, 63], [0, 39], [0, 47], [0, 45], [0, 18], [0, 12], [0, 19], [0, 55], [0, 61], [0, 16], [0, 50], [0, 54], [0, 32], [0, 6], [0, 30], [0, 26], [0, 3], [0, 31], [0, 4], [0, 27], [0, 17], [0, 1], [0, 21], [0, 0], [0, 62], [0, 20], [0, 14], [0, 13], [0, 35], [0, 56], [0, 46], [0, 9], [0, 36], [0, 34], [0, 10], [0, 42], [0, 5], [0, 8], [0, 7], [0, 58], [0, 25], [0, 24], [0, 57], [0, 59], [0, 33], [0, 40], [0, 43], [0, 7], [0, 42], [0, 44], [0, 35], [0, 60], [0, 49], [0, 52], [0, 38], [0, 17], [0, 48], [0, 36], [0, 53], [0, 11], [0, 28], [0, 22], [0, 2], [0, 23], [0, 29], [0, 8], [1, 52], [1, 81], [1, 44], [1, 16], [1, 5], [1, 55], [1, 0], [1, 23], [1, 11], [1, 47], [1, 30], [1, 26], [1, 40], [1, 10], [1, 41], [1, 33], [1, 78], [1, 20], [1, 79], [1, 75], [1, 13], [1, 71], [1, 94], [1, 41], [1, 16], [1, 6], [1, 7], [1, 93], [1, 46], [1, 52], [1, 44], [1, 27], [1, 49], [1, 80], [1, 14], [1, 28], [1, 43], [1, 8], [1, 59], [1, 58], [1, 117], [1, 34], [1, 64], [1, 49], [1, 62], [1, 86], [1, 67], [1, 28], [1, 116], [1, 59], [1, 49], [1, 50], [1, 95], [1, 37], [1, 17], [1, 45], [1, 115], [1, 98], [1, 5], [1, 99], [1, 94], [1, 90], [1, 91], [1, 120], [1, 103], [1, 20], [1, 11], [1, 79], [1, 86], [1, 89], [1, 82], [1, 70], [1, 112], [1, 13], [1, 75], [1, 72], [1, 68], [1, 21], [1, 110], [1, 23], [1, 77], [1, 19], [1, 86], [1, 79], [1, 73], [1, 85], [1, 87], [1, 11], [1, 83], [1, 51], [1, 1], [1, 49], [1, 29], [1, 46], [1, 55], [1, 40], [1, 43], [1, 31], [1, 35], [1, 27], [1, 81], [1, 118], [1, 40], [1, 102], [1, 88], [1, 36], [1, 95], [1, 42], [1, 69], [1, 18], [1, 7], [1, 96], [1, 6], [1, 113], [1, 80], [1, 74], [1, 0], [1, 79], [1, 114], [1, 122], [1, 111], [1, 95], [1, 37], [1, 96], [1, 91], [1, 0], [1, 97], [1, 69], [1, 15], [1, 29], [1, 15], [1, 104], [1, 41], [1, 121], [1, 107], [1, 9], [1, 105], [1, 106], [1, 60], [1, 49], [1, 108], [1, 109], [1, 54], [1, 48], [1, 83], [1, 25], [1, 14], [1, 91], [1, 100], [1, 32], [1, 4], [1, 69], [1, 94], [1, 47], [1, 37], [1, 31], [1, 41], [1, 52], [1, 28], [1, 39], [1, 20], [1, 12], [1, 6], [1, 92], [1, 66], [1, 65], [1, 0], [1, 65], [1, 69], [1, 55], [1, 2], [1, 68], [1, 87], [1, 19], [1, 81], [1, 123], [1, 22], [1, 86], [1, 44], [1, 54], [1, 1], [1, 3], [1, 9], [1, 45], [1, 63], [1, 65], [1, 56], [1, 46], [1, 8], [1, 57], [1, 49], [1, 63], [1, 53], [1, 11], [1, 46], [1, 61], [1, 35], [1, 38], [1, 33], [1, 37], [1, 14], [1, 26], [1, 80], [1, 68], [1, 62], [1, 14], [1, 24], [1, 69], [1, 8], [1, 57], [1, 2], [1, 76], [1, 101], [1, 12], [1, 14], [1, 23], [1, 119], [1, 84], [2, 97], [2, 59], [2, 44], [2, 23], [2, 95], [2, 43], [2, 47], [2, 54], [2, 48], [2, 41], [2, 8], [2, 1], [2, 18], [2, 100], [2, 224], [2, 52], [2, 105], [2, 104], [2, 73], [2, 75], [2, 103], [2, 101], [2, 10], [2, 102], [2, 45], [2, 26], [2, 107], [2, 38], [2, 108], [2, 93], [2, 225], [2, 106], [2, 81], [2, 74], [2, 96], [2, 24], [2, 14], [2, 109], [2, 83], [2, 78], [2, 19], [2, 8], [2, 76], [2, 139], [2, 23], [2, 138], [2, 10], [2, 77], [2, 135], [2, 37], [2, 31], [2, 47], [2, 13], [2, 151], [2, 30], [2, 22], [2, 64], [2, 21], [2, 65], [2, 62], [2, 228], [2, 137], [2, 72], [2, 136], [2, 128], [2, 130], [2, 61], [2, 89], [2, 227], [2, 0], [2, 6], [2, 129], [2, 69], [2, 66], [2, 134], [2, 132], [2, 20], [2, 65], [2, 131], [2, 133], [2, 10], [2, 176], [2, 23], [2, 3], [2, 20], [2, 198], [2, 16], [2, 174], [2, 87], [2, 33], [2, 92], [2, 11], [2, 7], [2, 175], [2, 147], [2, 172], [2, 0], [2, 25], [2, 45], [2, 89], [2, 13], [2, 27], [2, 46], [2, 191], [2, 57], [2, 0], [2, 10], [2, 183], [2, 170], [2, 28], [2, 41], [2, 9], [2, 16], [2, 148], [2, 41], [2, 48], [2, 3], [2, 149], [2, 140], [2, 147], [2, 7], [2, 140], [2, 156], [2, 29], [2, 9], [2, 157], [2, 90], [2, 155], [2, 118], [2, 115], [2, 113], [2, 39], [2, 25], [2, 34], [2, 114], [2, 92], [2, 17], [2, 112], [2, 226], [2, 111], [2, 89], [2, 110], [2, 66], [2, 119], [2, 121], [2, 62], [2, 70], [2, 68], [2, 120], [2, 33], [2, 34], [2, 38], [2, 122], [2, 124], [2, 6], [2, 123], [2, 126], [2, 60], [2, 22], [2, 4], [2, 127], [2, 1], [2, 125], [2, 98], [2, 86], [2, 76], [2, 84], [2, 116], [2, 67], [2, 117], [2, 78], [2, 196], [2, 2], [2, 10], [2, 194], [2, 193], [2, 195], [2, 48], [2, 15], [2, 50], [2, 54], [2, 202], [2, 0], [2, 201], [3, 2], [3, 4], [3, 5], [3, 8], [3, 13], [3, 11], [3, 6], [3, 7], [3, 15], [3, 3], [3, 9], [3, 10], [3, 14], [3, 1], [3, 12], [3, 0]], "endpointPaths": [{"path": "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-8-19.v1.json"}, {"path": "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-20-51.v1.json"}, {"path": "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-52-103.v1.json"}, {"path": "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-matthew.v1.json"}]};
 const endpointPaths=evidence.endpointPaths.map(x=>x.path);
 for(const [number,reason,changes] of cases){
  if(changes.pure){const a=JSON.parse(await readFile(join(repo,acquisitionOwner),'utf8'));const b=structuredClone(evidence.bindings);const e=await Promise.all(endpointPaths.map(async p=>JSON.parse(await readFile(join(repo,p),'utf8'))));changes.pure(a,b);assert.throws(()=>validateFirstTypeAcquisitions(a,e,b),{message:reason},number);pure++;continue;}
  const saved=[];try{for(const [key,fn] of Object.entries(changes)){const path=join(repo,files[key]),original=await readFile(path,'utf8'),next=fn(original);assert.notEqual(next,original,number);saved.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next);}
   const result=run();assert.equal(result.status,1,number);assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason,number);direct++;
  }finally{for(const [path,original] of saved)await writeFile(path,original);}
 }
 assert.equal(direct,19);assert.equal(pure,3);assert.equal(direct+pure,22);
 console.log(`NORMAL acquired Skill TypeText first65 tests: PASS (${direct} CLI negatives; ${pure} pure negatives)`);
}

async function testSecondTypes() {
 const proof='evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-second65.v1.json';
 const files={owner:acquiredTypeOwner,old:'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-first65.v1.json',proof};
 const edit=fn=>x=>{const d=JSON.parse(x);fn(d);return JSON.stringify(d,null,2)+'\n';}; const lf=x=>x+'\n',gone=()=>null;
 const row=(d,id)=>d.records.find(r=>(r.skillId??r.rawRecord?.ID)===id);
 const cases=[
 ['01','[ACQUIRED_TYPE_FIRST_BYTES] First65 TypeText proof bytes mismatch',{old:lf,proof:gone}],
 ['02','[ACQUIRED_TYPE_FIRST_BYTES] First65 TypeText owner bytes mismatch',{owner:edit(d=>{let r=row(d,5004),id=r.skillId;delete r.skillId;r.skillId=id}),proof:gone}],
 ['03','[ACQUIRED_TYPE_SECOND_SCOPE] Second65 TypeText owner scope mismatch',{owner:edit(d=>{d.scope='NORMAL job-level acquired ordinary TypeText pilot and first 65 Heroes';d.records=d.records.slice(0,228);d.reused=d.reused.slice(0,40)}),proof:gone}],
 ['04','[ACQUIRED_TYPE_SECOND_LOAD] Second65 TypeText proof file missing',{proof:gone}],
 ['05','[ACQUIRED_TYPE_SECOND_LOAD] Second65 TypeText proof JSON invalid',{proof:()=>'{'}],
 ['06','[ACQUIRED_TYPE_SECOND_SCHEMA] Second65 TypeText owner schema mismatch',{owner:edit(d=>d.extra=1)}],
 ['07','[ACQUIRED_TYPE_SECOND_SCHEMA] Second65 TypeText proof schema mismatch',{proof:edit(d=>d.records[0].rawRecord.extra=1)}],
 ['08','[ACQUIRED_TYPE_SECOND_SOURCE] Frozen Second65 TypeText source pin mismatch',{proof:edit(d=>d.source.ref=(d.source.ref[0]==='0'?'1':'0')+d.source.ref.slice(1))}],
 ['09','[ACQUIRED_TYPE_SECOND_RELATION] Approved Second65 TypeText acquisition projection mismatch',{pure:(a)=>{a.records.find(r=>r.heroId===77&&r.skillId===5014).jobLevelId=7703}}],
 ['10','[ACQUIRED_TYPE_SECOND_ENDPOINT] Second65 TypeText acquisition endpoint mismatch',{pure:(_,b)=>{b[0][1]=9}}],
 ['11','[ACQUIRED_TYPE_SECOND_RELATION] Approved Second65 TypeText acquisition projection mismatch',{pure:(a)=>{let x=a.records.findIndex(r=>r.heroId===77&&r.skillId===5014),y=a.records.findIndex(r=>r.heroId===77&&r.skillId===10223);[a.records[x],a.records[y]]=[a.records[y],a.records[x]]}}],
 ['12','[ACQUIRED_TYPE_SECOND_OWNER_CONFLICT] Existing TypeText owner for 5004',{owner:edit(d=>d.records[228].skillId=5004)}],
 ['13','[ACQUIRED_TYPE_SECOND_REUSE] Second65 TypeText reused references mismatch',{owner:edit(d=>d.reused.find(r=>r.skillId===5004).ownerReference='canonical/ordinary-acquired-skill-types-internal.v1.json#/records/39/TypeText')}],
 ['14','[ACQUIRED_TYPE_SECOND_REUSE] Second65 TypeText reused references mismatch',{owner:edit(d=>d.reused[40]=d.reused[0])}],
 ['15','[ACQUIRED_TYPE_SECOND_SET] Second65 TypeText owner ID set or order mismatch',{owner:edit(d=>{[d.records[228],d.records[229]]=[d.records[229],d.records[228]]})}],
 ['16','[ACQUIRED_TYPE_SECOND_SET] Second65 TypeText proof ID set or order mismatch',{proof:edit(d=>d.records.pop())}],
 ['17','[ACQUIRED_TYPE_SECOND_LOCATOR] Physical TypeText locator mismatch for 12014',{proof:edit(d=>{let r=row(d,12014);r.sourceRecordIndex=2057;r.fieldLocator='/2057/TypeText'})}],
 ['18','[ACQUIRED_TYPE_SECOND_VALUE] Frozen TypeText mismatch for 12014',{proof:edit(d=>row(d,12014).rawRecord.TypeText=1)}],
 ['19','[ACQUIRED_TYPE_SECOND_VALUE] Frozen TypeText mismatch for 12014',{proof:edit(d=>row(d,12014).rawRecord.TypeText='主动')}],
 ['20','[ACQUIRED_TYPE_SECOND_CANONICAL] TypeText proof pointer mismatch for 12014',{owner:edit(d=>row(d,12014).provenance=row(d,12015).provenance)}],
 ['21','[ACQUIRED_TYPE_SECOND_BYTES] Second65 TypeText proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[ACQUIRED_TYPE_SECOND_BYTES] Second65 TypeText owner bytes mismatch',{owner:lf}],
 ];
 assert.equal(cases.length,22);let direct=0,pure=0;
 const evidence={"bindings": [[0, 8], [0, 41], [0, 197], [0, 35], [0, 192], [0, 47], [0, 51], [0, 90], [0, 44], [0, 88], [0, 12], [0, 200], [0, 87], [0, 199], [0, 41], [0, 50], [0, 141], [0, 8], [0, 142], [0, 35], [0, 5], [0, 107], [0, 46], [0, 143], [0, 9], [0, 144], [0, 25], [0, 108], [0, 20], [0, 145], [0, 82], [0, 76], [0, 55], [0, 10], [0, 146], [0, 158], [0, 135], [0, 159], [0, 80], [0, 5], [0, 160], [0, 28], [0, 89], [0, 43], [0, 161], [0, 34], [0, 162], [0, 140], [0, 94], [0, 165], [0, 163], [0, 21], [0, 10], [0, 71], [0, 12], [0, 164], [0, 48], [0, 29], [0, 166], [0, 4], [0, 167], [0, 49], [0, 9], [0, 6], [0, 36], [0, 168], [0, 22], [0, 169], [0, 8], [0, 39], [0, 107], [0, 42], [0, 176], [0, 170], [0, 40], [0, 108], [0, 135], [0, 171], [0, 8], [0, 154], [0, 147], [0, 49], [0, 61], [0, 12], [0, 150], [0, 2], [0, 32], [0, 84], [0, 83], [0, 152], [0, 8], [0, 153], [0, 180], [0, 179], [0, 23], [0, 14], [0, 108], [0, 181], [0, 83], [0, 182], [0, 19], [0, 76], [0, 85], [0, 82], [0, 177], [0, 178], [0, 13], [0, 63], [0, 185], [0, 72], [0, 64], [0, 20], [0, 186], [0, 179], [0, 184], [0, 187], [0, 189], [0, 188], [0, 21], [0, 190], [0, 192], [0, 99], [0, 89], [0, 17], [0, 45], [0, 16], [0, 91], [0, 171], [0, 156], [0, 20], [0, 66], [0, 85], [0, 82], [0, 67], [0, 214], [0, 78], [0, 204], [0, 39], [0, 58], [0, 32], [0, 171], [0, 173], [0, 208], [0, 56], [0, 47], [0, 53], [0, 223], [0, 34], [0, 43], [0, 222], [0, 2], [0, 219], [0, 218], [0, 220], [0, 36], [0, 221], [0, 63], [0, 2], [0, 215], [0, 23], [0, 216], [0, 79], [0, 217], [0, 203], [0, 212], [0, 47], [0, 51], [0, 48], [0, 213], [0, 0], [0, 52], [0, 13], [0, 211], [0, 85], [0, 210], [0, 136], [0, 93], [0, 209], [0, 205], [0, 60], [0, 19], [0, 6], [0, 206], [0, 1], [0, 207], [1, 10], [1, 38], [1, 210], [1, 39], [1, 209], [1, 208], [1, 23], [1, 198], [1, 78], [1, 63], [1, 199], [1, 201], [1, 64], [1, 200], [1, 28], [1, 94], [1, 108], [1, 195], [1, 196], [1, 197], [1, 33], [1, 67], [1, 66], [1, 69], [1, 169], [1, 70], [1, 170], [1, 97], [1, 178], [1, 72], [1, 78], [1, 6], [1, 179], [1, 73], [1, 180], [1, 30], [1, 113], [1, 10], [1, 18], [1, 50], [1, 49], [1, 112], [1, 114], [1, 2], [1, 84], [1, 65], [1, 87], [1, 103], [1, 95], [1, 115], [1, 111], [1, 171], [1, 109], [1, 99], [1, 51], [1, 102], [1, 94], [1, 19], [1, 172], [1, 62], [1, 60], [1, 16], [1, 149], [1, 71], [1, 59], [1, 150], [1, 100], [1, 4], [1, 73], [1, 44], [1, 151], [1, 82], [1, 19], [1, 152], [1, 153], [1, 46], [1, 128], [1, 48], [1, 4], [1, 129], [1, 130], [1, 5], [1, 42], [1, 26], [1, 62], [1, 84], [1, 133], [1, 131], [1, 134], [1, 108], [1, 132], [1, 191], [1, 31], [1, 13], [1, 40], [1, 39], [1, 189], [1, 190], [1, 102], [1, 62], [1, 84], [1, 193], [1, 192], [1, 73], [1, 79], [1, 194], [1, 70], [1, 17], [1, 5], [1, 73], [1, 136], [1, 107], [1, 137], [1, 81], [1, 135], [1, 92], [1, 25], [1, 88], [1, 56], [1, 138], [1, 139], [1, 110], [1, 12], [1, 45], [1, 22], [1, 155], [1, 106], [1, 34], [1, 156], [1, 157], [1, 154], [1, 45], [1, 41], [1, 6], [1, 29], [1, 158], [1, 159], [1, 47], [1, 53], [1, 103], [1, 0], [1, 105], [1, 204], [1, 52], [1, 202], [1, 24], [1, 203], [1, 72], [1, 116], [1, 80], [1, 81], [1, 117], [1, 97], [1, 103], [1, 74], [1, 68], [1, 60], [1, 26], [1, 174], [1, 69], [1, 173], [1, 175], [1, 67], [1, 98], [1, 94], [1, 118], [1, 11], [1, 43], [1, 7], [1, 120], [1, 119], [1, 61], [1, 5], [1, 62], [1, 60], [1, 241], [1, 70], [1, 81], [1, 233], [1, 21], [1, 10], [1, 27], [1, 32], [1, 235], [1, 93], [1, 38], [1, 234], [1, 17], [1, 84], [1, 121], [1, 6], [1, 81], [1, 10], [1, 122], [1, 21], [1, 13], [1, 104], [1, 123], [1, 98], [1, 124], [1, 77], [1, 38], [1, 127], [1, 15], [1, 36], [1, 125], [1, 14], [1, 126], [1, 146], [1, 147], [1, 145], [1, 148], [1, 69], [1, 9], [1, 70], [1, 32], [1, 43], [1, 141], [1, 27], [1, 142], [1, 35], [1, 140], [1, 108], [1, 101], [1, 21], [1, 19], [1, 143], [1, 10], [1, 144], [1, 0], [1, 44], [1, 168], [1, 160], [1, 37], [1, 162], [1, 161], [1, 89], [1, 86], [1, 90], [1, 164], [1, 167], [1, 87], [1, 163], [1, 107], [1, 14], [1, 21], [1, 33], [1, 165], [1, 35], [1, 166], [1, 1], [1, 33], [1, 98], [1, 19], [1, 184], [1, 185], [1, 186], [1, 87], [1, 182], [1, 83], [1, 181], [1, 183], [1, 75], [1, 76], [1, 58], [1, 56], [1, 10], [1, 187], [1, 188], [1, 5], [1, 99], [1, 3], [1, 216], [1, 214], [1, 215], [1, 37], [1, 15], [1, 44], [1, 0], [1, 217], [1, 218], [1, 5], [1, 23], [1, 8], [1, 219], [1, 4], [1, 40], [1, 11], [1, 220], [1, 33], [1, 82], [1, 221]], "endpointPaths": [{"path": "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-52-103.v1.json"}, {"path": "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-104-99168.v1.json"}]};
 const endpointPaths=evidence.endpointPaths.map(x=>x.path);
 for(const [number,reason,changes] of cases){
  if(changes.pure){const a=JSON.parse(await readFile(join(repo,acquisitionOwner),'utf8'));const b=structuredClone(evidence.bindings);const e=await Promise.all(endpointPaths.map(async p=>JSON.parse(await readFile(join(repo,p),'utf8'))));changes.pure(a,b);assert.throws(()=>validateSecondTypeAcquisitions(a,e,b),{message:reason},number);pure++;continue;}
  const saved=[];try{for(const [key,fn] of Object.entries(changes)){const path=join(repo,files[key]),original=await readFile(path,'utf8'),next=fn(original);assert.notEqual(next,original,number);saved.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next);}
   const result=run();assert.equal(result.status,1,number);assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason,number);direct++;
  }finally{for(const [path,original] of saved)await writeFile(path,original);}
 }
 assert.equal(direct,19);assert.equal(pure,3);assert.equal(direct+pure,22);
 console.log(`NORMAL acquired Skill TypeText second65 tests: PASS (${direct} CLI negatives; ${pure} pure negatives)`);
}


async function testThirdTypes() {
 const proof='evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-third65.v1.json';
 const files={owner:acquiredTypeOwner,old:'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-second65.v1.json',proof};
 const edit=fn=>x=>{const d=JSON.parse(x);fn(d);return JSON.stringify(d,null,2)+'\n';}; const lf=x=>x+'\n',gone=()=>null;
 const row=(d,id)=>d.records.find(r=>(r.skillId??r.rawRecord?.ID)===id);
 const cases=[
 ['01','[ACQUIRED_TYPE_SECOND_BYTES] Second65 TypeText proof bytes mismatch',{old:lf,proof:gone}],
 ['02','[ACQUIRED_TYPE_SECOND_BYTES] Second65 TypeText owner bytes mismatch',{owner:edit(d=>{let r=row(d,11739),id=r.skillId;delete r.skillId;r.skillId=id}),proof:gone}],
 ['03','[ACQUIRED_TYPE_THIRD_SCOPE] Third65 TypeText owner scope mismatch',{owner:edit(d=>{d.scope='NORMAL job-level acquired ordinary TypeText pilot and two 65 Hero batches';d.records=d.records.slice(0,397);d.reused=d.reused.slice(0,124)}),proof:gone}],
 ['04','[ACQUIRED_TYPE_THIRD_LOAD] Third65 TypeText proof file missing',{proof:gone}],
 ['05','[ACQUIRED_TYPE_THIRD_LOAD] Third65 TypeText proof JSON invalid',{proof:()=>'{'}],
 ['06','[ACQUIRED_TYPE_THIRD_SCHEMA] Third65 TypeText owner schema mismatch',{owner:edit(d=>d.extra=1)}],
 ['07','[ACQUIRED_TYPE_THIRD_SCHEMA] Third65 TypeText proof schema mismatch',{proof:edit(d=>d.records[0].rawRecord.extra=1)}],
 ['08','[ACQUIRED_TYPE_THIRD_SOURCE] Frozen Third65 TypeText source pin mismatch',{proof:edit(d=>d.source.ref=(d.source.ref[0]==='0'?'1':'0')+d.source.ref.slice(1))}],
 ['09','[ACQUIRED_TYPE_THIRD_RELATION] Approved Third65 TypeText acquisition projection mismatch',{pure:(a)=>{(r=>{assert.equal(r.jobLevelId,14602);r.jobLevelId=14603})(a.records.find(r=>r.heroId===146&&r.skillId===11706))}}],
 ['10','[ACQUIRED_TYPE_THIRD_ENDPOINT] Third65 TypeText acquisition endpoint mismatch',{pure:(_,b)=>{assert.deepEqual(b[0],[0,87]);b[0][1]=88}}],
 ['11','[ACQUIRED_TYPE_THIRD_RELATION] Approved Third65 TypeText acquisition projection mismatch',{pure:(a)=>{let x=a.records.findIndex(r=>r.heroId===146&&r.skillId===11706),y=a.records.findIndex(r=>r.heroId===146&&r.skillId===10201);assert.ok(x>=0&&y>x);[a.records[x],a.records[y]]=[a.records[y],a.records[x]]}}],
 ['12','[ACQUIRED_TYPE_THIRD_OWNER_CONFLICT] Existing TypeText owner for 10108',{owner:edit(d=>d.records[397].skillId=10108)}],
 ['13','[ACQUIRED_TYPE_THIRD_REUSE] Third65 TypeText reused references mismatch',{owner:edit(d=>d.reused.find(r=>r.skillId===10108).ownerReference='canonical/ordinary-acquired-skill-types-internal.v1.json#/records/61/TypeText')}],
 ['14','[ACQUIRED_TYPE_THIRD_REUSE] Third65 TypeText reused references mismatch',{owner:edit(d=>d.reused[124]=d.reused[0])}],
 ['15','[ACQUIRED_TYPE_THIRD_SET] Third65 TypeText owner ID set or order mismatch',{owner:edit(d=>{[d.records[397],d.records[398]]=[d.records[398],d.records[397]]})}],
 ['16','[ACQUIRED_TYPE_THIRD_SET] Third65 TypeText proof ID set or order mismatch',{proof:edit(d=>d.records.pop())}],
 ['17','[ACQUIRED_TYPE_THIRD_LOCATOR] Physical TypeText locator mismatch for 10415',{proof:edit(d=>{let r=row(d,10415);r.sourceRecordIndex=1888;r.fieldLocator='/1888/TypeText'})}],
 ['18','[ACQUIRED_TYPE_THIRD_VALUE] Frozen TypeText mismatch for 10415',{proof:edit(d=>row(d,10415).rawRecord.TypeText=1)}],
 ['19','[ACQUIRED_TYPE_THIRD_VALUE] Frozen TypeText mismatch for 10415',{proof:edit(d=>row(d,10415).rawRecord.TypeText='主动')}],
 ['20','[ACQUIRED_TYPE_THIRD_CANONICAL] TypeText proof pointer mismatch for 10415',{owner:edit(d=>row(d,10415).provenance=row(d,10605).provenance)}],
 ['21','[ACQUIRED_TYPE_THIRD_BYTES] Third65 TypeText proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[ACQUIRED_TYPE_THIRD_BYTES] Third65 TypeText owner bytes mismatch',{owner:lf}],
 ];
 assert.equal(cases.length,22);let direct=0,pure=0;
 const evidence={"bindings": [[0, 87], [0, 28], [0, 55], [0, 237], [0, 29], [0, 56], [0, 236], [0, 1], [0, 87], [0, 98], [0, 239], [0, 108], [0, 238], [0, 19], [0, 56], [0, 0], [0, 45], [0, 74], [0, 240], [0, 24], [0, 22], [0, 29], [0, 65], [0, 80], [0, 177], [0, 70], [0, 16], [0, 176], [0, 206], [0, 90], [0, 205], [0, 57], [0, 29], [0, 91], [0, 101], [0, 207], [0, 7], [0, 16], [0, 95], [0, 211], [0, 97], [0, 212], [0, 213], [0, 30], [0, 89], [0, 94], [0, 226], [0, 99], [0, 225], [0, 109], [0, 228], [0, 26], [0, 227], [0, 229], [0, 96], [0, 230], [0, 100], [0, 3], [0, 49], [0, 44], [0, 54], [0, 224], [0, 222], [0, 223], [0, 90], [0, 89], [0, 57], [0, 151], [0, 86], [0, 11], [0, 19], [0, 231], [0, 78], [0, 72], [0, 85], [0, 20], [0, 232], [0, 100], [0, 52], [1, 115], [1, 66], [1, 2], [1, 10], [1, 72], [1, 116], [1, 59], [1, 117], [1, 93], [1, 30], [1, 118], [1, 120], [1, 34], [1, 119], [1, 41], [1, 121], [1, 69], [1, 65], [1, 68], [1, 67], [1, 122], [1, 70], [1, 108], [1, 32], [1, 51], [1, 123], [1, 50], [1, 1], [1, 21], [1, 2], [1, 26], [1, 84], [1, 124], [1, 17], [1, 73], [1, 81], [1, 82], [1, 14], [1, 40], [1, 84], [1, 125], [1, 107], [1, 76], [1, 45], [1, 10], [1, 126], [1, 18], [1, 96], [1, 5], [1, 46], [1, 40], [1, 129], [1, 41], [1, 128], [1, 37], [1, 95], [1, 38], [1, 127], [1, 57], [1, 83], [1, 97], [1, 70], [1, 17], [1, 78], [1, 60], [1, 2], [1, 94], [1, 57], [1, 112], [1, 13], [1, 130], [1, 29], [1, 32], [1, 131], [1, 5], [1, 35], [1, 91], [1, 132], [1, 133], [1, 10], [1, 11], [1, 22], [1, 134], [1, 44], [1, 49], [1, 87], [1, 89], [1, 54], [1, 104], [1, 136], [1, 55], [1, 135], [1, 28], [1, 40], [1, 33], [1, 18], [1, 139], [1, 16], [1, 20], [1, 19], [1, 137], [1, 29], [1, 108], [1, 85], [1, 103], [1, 138], [1, 86], [1, 8], [1, 141], [1, 140], [1, 9], [1, 79], [1, 80], [1, 13], [1, 142], [1, 143], [1, 80], [1, 57], [1, 144], [1, 99], [1, 62], [1, 70], [1, 8], [1, 27], [1, 145], [1, 16], [1, 34], [1, 4], [1, 146], [1, 80], [1, 69], [1, 62], [1, 47], [1, 147], [1, 24], [1, 78], [1, 148], [1, 47], [1, 72], [1, 69], [1, 70], [1, 101], [1, 149], [1, 0], [1, 150], [1, 98], [1, 90], [1, 151], [1, 11], [1, 52], [1, 8], [1, 19], [1, 93], [1, 35], [1, 154], [1, 153], [1, 152], [1, 43], [1, 77], [1, 13], [1, 114], [1, 9], [1, 75], [1, 74], [1, 155], [1, 105], [1, 156], [1, 36], [1, 7], [1, 157], [1, 20], [1, 44], [1, 45], [1, 0], [1, 55], [1, 158], [1, 88], [1, 111], [1, 54], [1, 47], [1, 56], [1, 29], [1, 104], [1, 163], [1, 12], [1, 162], [1, 103], [1, 164], [1, 159], [1, 30], [1, 103], [1, 160], [1, 35], [1, 161], [1, 1], [1, 165], [1, 80], [1, 77], [1, 78], [1, 74], [1, 100], [1, 166], [1, 58], [1, 71], [1, 57], [1, 109], [1, 167], [1, 102], [1, 70], [1, 23], [1, 170], [1, 42], [1, 25], [1, 95], [1, 171], [1, 37], [1, 168], [1, 63], [1, 77], [1, 169], [1, 66], [1, 2], [1, 47], [1, 176], [1, 13], [1, 98], [1, 177], [1, 15], [1, 54], [1, 1], [1, 29], [1, 173], [1, 31], [1, 0], [1, 21], [1, 20], [1, 172], [1, 22], [1, 175], [1, 174], [1, 103], [1, 95], [1, 48], [1, 45], [1, 180], [1, 77], [1, 2], [1, 181], [1, 74], [1, 9], [1, 182], [1, 179], [1, 89], [1, 54], [1, 104], [1, 178], [1, 86], [1, 92], [1, 62], [1, 94], [1, 83], [1, 183], [1, 24], [1, 74], [1, 78], [1, 41], [1, 95], [1, 1], [1, 185], [1, 38], [1, 22], [1, 184], [1, 186], [1, 187], [1, 100], [1, 82], [1, 94], [1, 2], [1, 39], [1, 29], [1, 189], [1, 188], [1, 3], [1, 154], [1, 16], [1, 20], [1, 69], [1, 191], [1, 2], [1, 73], [1, 97], [1, 70], [1, 190], [1, 192], [1, 61], [1, 193], [1, 74], [1, 64], [1, 110], [1, 113], [1, 26], [1, 104], [1, 27], [1, 1], [1, 34], [1, 194], [1, 30], [1, 0], [1, 111], [1, 44], [1, 35], [1, 195], [1, 45], [1, 196], [1, 0], [1, 106], [1, 51], [1, 197], [1, 39], [1, 7], [1, 198], [1, 53], [1, 1], [1, 98], [1, 16], [1, 200], [1, 199], [1, 55], [1, 41], [1, 201], [1, 95], [1, 43], [1, 38], [1, 5], [1, 202], [1, 203], [1, 32], [1, 48], [1, 103], [1, 34], [1, 6], [1, 204], [1, 205], [1, 27], [1, 154], [1, 20], [1, 30], [1, 6], [1, 206], [1, 207], [1, 46], [1, 27], [1, 3], [1, 208], [1, 1], [1, 39], [2, 64], [2, 52], [2, 72], [2, 19], [2, 97], [2, 96], [2, 68], [2, 61], [2, 101], [2, 51], [2, 69], [2, 52], [2, 58], [2, 100], [2, 1], [2, 29], [2, 25], [2, 98], [2, 14], [2, 85], [2, 99], [2, 105], [2, 106], [2, 62], [2, 104], [2, 107]], "endpointPaths": [{"path": "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-104-99168.v1.json"}, {"path": "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99169-99218.v1.json"}, {"path": "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99219-99268.v1.json"}]};
 const endpointPaths=evidence.endpointPaths.map(x=>x.path);
 for(const [number,reason,changes] of cases){
  if(changes.pure){const a=JSON.parse(await readFile(join(repo,acquisitionOwner),'utf8'));const b=structuredClone(evidence.bindings);const e=await Promise.all(endpointPaths.map(async p=>JSON.parse(await readFile(join(repo,p),'utf8'))));changes.pure(a,b);assert.throws(()=>validateThirdTypeAcquisitions(a,e,b),{message:reason},number);pure++;continue;}
  const saved=[];try{for(const [key,fn] of Object.entries(changes)){const path=join(repo,files[key]),original=await readFile(path,'utf8'),next=fn(original);assert.notEqual(next,original,number);saved.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next);}
   const result=run();assert.equal(result.status,1,number);assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason,number);direct++;
  }finally{for(const [path,original] of saved)await writeFile(path,original);}
 }
 assert.equal(direct,19);assert.equal(pure,3);assert.equal(direct+pure,22);
 console.log(`NORMAL acquired Skill TypeText third65 tests: PASS (${direct} CLI negatives; ${pure} pure negatives)`);
}



async function testFinalTypes() {
 const proof='evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-final65.v1.json';
 const files={owner:acquiredTypeOwner,old:'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-third65.v1.json',proof};
 const edit=fn=>x=>{const d=JSON.parse(x);fn(d);return JSON.stringify(d,null,2)+'\n';}; const lf=x=>x+'\n',gone=()=>null;
 const row=(d,id)=>d.records.find(r=>(r.skillId??r.rawRecord?.ID)===id);
 const cases=[
 ['01','[ACQUIRED_TYPE_THIRD_BYTES] Third65 TypeText proof bytes mismatch',{old:lf,proof:gone}],
 ['02','[ACQUIRED_TYPE_THIRD_BYTES] Third65 TypeText owner bytes mismatch',{owner:edit(d=>{let r=row(d,10415),id=r.skillId;delete r.skillId;r.skillId=id}),proof:gone}],
 ['03','[ACQUIRED_TYPE_FINAL_SCOPE] Final65 TypeText owner scope mismatch',{owner:edit(d=>{d.scope='NORMAL job-level acquired ordinary TypeText pilot and three 65 Hero batches';d.records=d.records.slice(0,529);d.reused=d.reused.slice(0,154)}),proof:gone}],
 ['04','[ACQUIRED_TYPE_FINAL_LOAD] Final65 TypeText proof file missing',{proof:gone}],
 ['05','[ACQUIRED_TYPE_FINAL_LOAD] Final65 TypeText proof JSON invalid',{proof:()=>'{'}],
 ['06','[ACQUIRED_TYPE_FINAL_SCHEMA] Final65 TypeText owner schema mismatch',{owner:edit(d=>d.extra=1)}],
 ['07','[ACQUIRED_TYPE_FINAL_SCHEMA] Final65 TypeText proof schema mismatch',{proof:edit(d=>d.records[0].rawRecord.extra=1)}],
 ['08','[ACQUIRED_TYPE_FINAL_SOURCE] Frozen Final65 TypeText source pin mismatch',{proof:edit(d=>d.source.ref=(d.source.ref[0]==='0'?'1':'0')+d.source.ref.slice(1))}],
 ['09','[ACQUIRED_TYPE_FINAL_RELATION] Approved Final65 TypeText acquisition projection mismatch',{pure:(a)=>{(r=>{assert.equal(r.jobLevelId,9922301);r.jobLevelId=9922302})(a.records.find(r=>r.heroId===99223&&r.skillId===11788))}}],
 ['10','[ACQUIRED_TYPE_FINAL_ENDPOINT] Final65 TypeText acquisition endpoint mismatch',{pure:(_,b)=>{assert.deepEqual(b[0],[0,83]);b[0][1]=84}}],
 ['11','[ACQUIRED_TYPE_FINAL_RELATION] Approved Final65 TypeText acquisition projection mismatch',{pure:(a)=>{let x=a.records.findIndex(r=>r.heroId===99223&&r.skillId===11788),y=a.records.findIndex(r=>r.heroId===99223&&r.skillId===10208);assert.ok(x>=0&&y>x);[a.records[x],a.records[y]]=[a.records[y],a.records[x]]}}],
 ['12','[ACQUIRED_TYPE_FINAL_OWNER_CONFLICT] Existing TypeText owner for 5013',{owner:edit(d=>d.records[529].skillId=5013)}],
 ['13','[ACQUIRED_TYPE_FINAL_REUSE] Final65 TypeText reused references mismatch',{owner:edit(d=>d.reused.find(r=>r.skillId===5013).ownerReference='canonical/ordinary-acquired-skill-types-internal.v1.json#/records/44/TypeText')}],
 ['14','[ACQUIRED_TYPE_FINAL_REUSE] Final65 TypeText reused references mismatch',{owner:edit(d=>d.reused[154]=d.reused[0])}],
 ['15','[ACQUIRED_TYPE_FINAL_SET] Final65 TypeText owner ID set or order mismatch',{owner:edit(d=>{[d.records[529],d.records[530]]=[d.records[530],d.records[529]]})}],
 ['16','[ACQUIRED_TYPE_FINAL_SET] Final65 TypeText proof ID set or order mismatch',{proof:edit(d=>d.records.pop())}],
 ['17','[ACQUIRED_TYPE_FINAL_LOCATOR] Physical TypeText locator mismatch for 12618',{proof:edit(d=>{let r=row(d,12618);r.sourceRecordIndex=2841;r.fieldLocator='/2841/TypeText'})}],
 ['18','[ACQUIRED_TYPE_FINAL_VALUE] Frozen TypeText mismatch for 12618',{proof:edit(d=>row(d,12618).rawRecord.TypeText=1)}],
 ['19','[ACQUIRED_TYPE_FINAL_VALUE] Frozen TypeText mismatch for 12618',{proof:edit(d=>row(d,12618).rawRecord.TypeText='主动')}],
 ['20','[ACQUIRED_TYPE_FINAL_CANONICAL] TypeText proof pointer mismatch for 12618',{owner:edit(d=>row(d,12618).provenance=row(d,12619).provenance)}],
 ['21','[ACQUIRED_TYPE_FINAL_BYTES] Final65 TypeText proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[ACQUIRED_TYPE_FINAL_BYTES] Final65 TypeText owner bytes mismatch',{owner:lf}],
 ['23','[ACQUIRED_TYPE_FINAL_CLOSURE_RELATION] Final TypeText approved relation coverage mismatch',{closure:'relation'}],
 ['24','[ACQUIRED_TYPE_FINAL_CLOSURE_OWNER] Final TypeText approved ownership coverage mismatch',{closure:'owner'}],
 ];
 assert.equal(cases.length,24);let direct=0,pure=0;
 const evidence={"bindings": [[0, 83], [0, 25], [0, 103], [0, 18], [0, 102], [0, 35], [0, 108], [0, 12], [0, 92], [0, 109], [0, 55], [0, 69], [0, 110], [0, 57], [0, 68], [0, 44], [0, 93], [0, 111], [0, 113], [0, 41], [0, 23], [0, 26], [0, 7], [0, 112], [0, 114], [0, 46], [0, 21], [0, 47], [0, 41], [0, 23], [0, 115], [0, 29], [0, 24], [0, 30], [0, 5], [0, 34], [0, 70], [0, 118], [0, 57], [0, 93], [0, 65], [0, 116], [0, 69], [0, 13], [0, 117], [0, 120], [0, 12], [0, 76], [0, 11], [0, 121], [0, 6], [0, 79], [0, 13], [0, 62], [0, 57], [0, 59], [0, 53], [0, 68], [0, 119], [0, 71], [0, 122], [0, 122], [0, 65], [0, 124], [0, 123], [0, 87], [0, 1], [0, 29], [0, 125], [0, 126], [0, 28], [0, 32], [0, 37], [0, 127], [0, 17], [0, 4], [0, 20], [0, 95], [0, 128], [0, 75], [0, 29], [0, 130], [0, 129], [0, 90], [0, 34], [0, 91], [0, 78], [0, 131], [0, 76], [0, 132], [0, 133], [0, 79], [0, 75], [0, 74], [0, 72], [0, 65], [0, 134], [0, 135], [0, 69], [0, 80], [0, 136], [0, 139], [0, 55], [0, 71], [0, 44], [0, 68], [0, 140], [0, 67], [0, 138], [0, 57], [0, 137], [0, 66], [0, 55], [0, 72], [0, 67], [0, 58], [0, 144], [0, 143], [0, 54], [0, 56], [0, 69], [0, 66], [0, 141], [0, 12], [0, 142], [0, 3], [0, 28], [0, 95], [0, 48], [0, 16], [0, 146], [0, 46], [0, 27], [0, 34], [0, 145], [0, 43], [0, 50], [0, 148], [0, 147], [0, 88], [0, 49], [0, 79], [0, 77], [0, 150], [0, 63], [0, 149], [0, 62], [0, 84], [0, 44], [0, 60], [0, 153], [0, 154], [0, 34], [0, 155], [0, 156], [0, 158], [0, 86], [0, 157], [0, 46], [0, 42], [0, 73], [0, 151], [0, 76], [0, 152], [0, 10], [0, 159], [0, 51], [0, 53], [0, 162], [0, 160], [0, 63], [0, 161], [0, 79], [0, 167], [0, 166], [0, 14], [0, 74], [0, 94], [0, 66], [0, 163], [0, 164], [0, 29], [0, 89], [0, 28], [0, 165], [0, 3], [0, 168], [0, 75], [0, 169], [0, 170], [0, 4], [0, 79], [0, 73], [0, 174], [0, 173], [0, 0], [0, 6], [0, 28], [0, 95], [0, 15], [0, 171], [0, 78], [0, 1], [0, 25], [0, 3], [0, 172], [0, 29], [0, 175], [0, 45], [0, 176], [0, 42], [0, 46], [0, 9], [0, 21], [0, 177], [0, 25], [0, 178], [0, 27], [0, 28], [0, 0], [0, 46], [0, 25], [0, 27], [0, 182], [0, 183], [0, 28], [0, 57], [0, 80], [0, 181], [0, 59], [0, 82], [0, 25], [0, 179], [0, 46], [0, 180], [0, 28], [0, 184], [0, 29], [0, 185], [0, 3], [0, 28], [0, 40], [0, 31], [0, 187], [0, 186], [0, 36], [0, 22], [0, 77], [0, 8], [0, 81], [0, 188], [0, 190], [0, 189], [0, 2], [0, 63], [0, 44], [0, 60], [0, 191], [0, 7], [0, 193], [0, 192], [0, 17], [0, 8], [0, 39], [0, 194], [0, 25], [0, 33], [0, 22], [0, 35], [0, 195], [0, 32], [0, 3], [0, 197], [0, 196], [0, 8], [0, 14], [0, 31], [0, 32], [0, 29], [0, 90], [0, 200], [0, 78], [0, 39], [0, 38], [0, 25], [0, 198], [0, 25], [0, 199], [0, 27], [0, 28], [0, 18], [0, 39], [0, 58], [0, 56], [0, 54], [0, 201], [0, 61], [0, 202], [0, 73], [0, 50], [0, 75], [0, 77], [1, 53], [1, 37], [1, 40], [1, 24], [1, 7], [1, 56], [1, 5], [1, 44], [1, 58], [1, 14], [1, 57], [1, 43], [1, 26], [1, 45], [1, 38], [1, 55], [1, 33], [1, 54], [1, 35], [1, 61], [1, 2], [1, 25], [1, 63], [1, 14], [1, 44], [1, 62], [1, 60], [1, 0], [1, 59], [1, 15], [1, 14], [1, 16], [1, 17], [1, 65], [1, 27], [1, 66], [1, 32], [1, 36], [1, 37], [1, 47], [1, 15], [1, 13], [1, 19], [1, 50], [1, 6], [1, 17], [1, 64], [1, 41], [1, 44], [1, 67], [1, 42], [1, 43], [1, 15], [1, 0], [1, 69], [1, 68], [1, 22], [1, 71], [1, 15], [1, 2], [1, 70], [1, 8], [1, 73], [1, 12], [1, 74], [1, 50], [1, 15], [1, 10], [1, 8], [1, 52], [1, 1], [1, 30], [1, 40], [1, 46], [1, 72], [1, 28], [1, 23], [1, 75], [1, 76], [1, 3], [1, 18], [1, 77], [1, 21], [1, 80], [1, 82], [1, 0], [1, 48], [1, 22], [1, 81], [1, 8], [1, 78], [1, 32], [1, 79], [1, 39], [1, 36], [1, 37], [1, 47], [1, 13], [1, 83], [1, 15], [1, 0], [1, 14], [1, 84], [1, 49], [1, 29], [1, 34], [1, 9], [1, 11], [1, 0], [1, 86], [1, 4], [1, 20], [1, 30], [1, 33], [1, 85], [1, 1], [1, 47], [1, 51], [1, 31]], "endpointPaths": [{"path": "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99219-99268.v1.json"}, {"path": "evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99269-99287.v1.json"}]};
 const endpointPaths=evidence.endpointPaths.map(x=>x.path);
 for(const [number,reason,changes] of cases){
  if(changes.closure){
   const a=JSON.parse(await readFile(join(repo,acquisitionOwner),'utf8')),o=JSON.parse(await readFile(join(repo,acquiredTypeOwner),'utf8'));
   const types=JSON.parse(await readFile(join(repo,typeOwner),'utf8')),hero16=JSON.parse(await readFile(join(repo,'canonical/hero-16-ordinary-skills.v1.json'),'utf8'));
   if(changes.closure==='relation'){const matches=a.records.filter(r=>r.heroId===99232&&r.skillId===12659);assert.equal(matches.length,2);const i=a.records.findIndex(r=>r.heroId===99232&&r.skillId===12659&&r.jobLevelId===9923221);assert.ok(i>=0);a.records.splice(i,1);}else{const i=o.reused.findIndex(r=>r.skillId===5025);assert.ok(i>=0);o.reused.splice(i,1);}
   assert.throws(()=>validateTypeClosure(a,o,types,hero16),{message:reason},number);pure++;continue;
  }
  if(changes.pure){const a=JSON.parse(await readFile(join(repo,acquisitionOwner),'utf8'));const b=structuredClone(evidence.bindings);const e=await Promise.all(endpointPaths.map(async p=>JSON.parse(await readFile(join(repo,p),'utf8'))));changes.pure(a,b);assert.throws(()=>validateFinalTypeAcquisitions(a,e,b),{message:reason},number);pure++;continue;}
  const saved=[];try{for(const [key,fn] of Object.entries(changes)){const path=join(repo,files[key]),original=await readFile(path,'utf8'),next=fn(original);assert.notEqual(next,original,number);saved.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next);}
   const result=run();assert.equal(result.status,1,number);assert.equal(result.stderr.split('\n').find(x=>x.startsWith('Error: ')),'Error: '+reason,number);direct++;
  }finally{for(const [path,original] of saved)await writeFile(path,original);}
 }
 assert.equal(direct,19);assert.equal(pure,5);assert.equal(direct+pure,24);
 console.log(`NORMAL acquired Skill TypeText final65 tests: PASS (${direct} CLI negatives; ${pure} pure negatives)`);
}

async function testStage2Types() {
  const files = {
    owner: stage2TypeOwner,
    proof: stage2TypeProof,
    prior: 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-final65.v1.json',
  };
  const edit = mutate => original => {
    const doc = JSON.parse(original);
    mutate(doc);
    return JSON.stringify(doc, null, 2) + '\n';
  };
  const remove = () => null;
  const lf = original => original + '\n';
  const cases = [
    ['01', '[ACQUIRED_TYPE_FINAL_BYTES] Final65 TypeText proof bytes mismatch', { prior: lf, proof: remove }],
    ['02', '[AWAKEN_STAGE2_TYPE_LOAD] Stage2 TypeText owner file missing', { owner: remove }],
    ['03', '[AWAKEN_STAGE2_TYPE_LOAD] Stage2 TypeText proof file missing', { proof: remove }],
    ['04', '[AWAKEN_STAGE2_TYPE_LOAD] Stage2 TypeText proof JSON invalid', { proof: () => '{' }],
    ['05', '[AWAKEN_STAGE2_TYPE_SCOPE] Stage2 TypeText owner scope mismatch', {
      owner: edit(doc => { doc.scope = doc.scope.replace('Heroes 3–7', 'Heroes 3–8'); }),
    }],
    ['06', '[AWAKEN_STAGE2_TYPE_SCHEMA] Stage2 TypeText owner schema mismatch', {
      owner: edit(doc => { doc.records[0].CDText = '-'; }),
    }],
    ['07', '[AWAKEN_STAGE2_TYPE_SCHEMA] Stage2 TypeText proof schema mismatch', {
      proof: edit(doc => { doc.records[0].rawRecord.SkillCost = 1; }),
    }],
    ['08', '[AWAKEN_STAGE2_TYPE_SOURCE] Frozen Stage2 TypeText source pin mismatch', {
      proof: edit(doc => { doc.source.ref = '0' + doc.source.ref.slice(1); }),
    }],
    ['09', '[AWAKEN_STAGE2_TYPE_RELATION] Approved Stage2 TypeText relation mismatch', {
      pure: hero => { delete hero(3).stage2SkillReference; },
    }],
    ['10', '[AWAKEN_STAGE2_TYPE_RELATION] Approved Stage2 TypeText relation mismatch', {
      pure: hero => { hero(3).stage2SkillReference.sourceField = 'Awaken1LevelID'; },
    }],
    ['11', '[AWAKEN_STAGE2_TYPE_ENDPOINT] Stage2 TypeText endpoint mismatch', {
      pure: hero => { hero(3).stage2SkillReference.endpointProvenance = hero(5).stage2SkillReference.endpointProvenance; },
    }],
    ['12', '[AWAKEN_STAGE2_TYPE_ENDPOINT] Stage2 TypeText endpoint mismatch', {
      pure: (_, endpoint) => { endpoint.skillEndpoint.sourceArrayIndex = 2376; },
    }],
    ['13', '[AWAKEN_STAGE2_TYPE_ENDPOINT] Stage2 TypeText endpoint mismatch', {
      pure: (_, endpoint) => { endpoint.awakenInfo.fields.ID = 4; },
    }],
    ['14', '[AWAKEN_STAGE2_TYPE_OWNERSHIP] Existing TypeText owner for 10102', {
      owner: edit(doc => { doc.records[0].skillId = 10102; }),
    }],
    ['15', '[AWAKEN_STAGE2_TYPE_SET] Stage2 TypeText owner ID set or order mismatch', {
      owner: edit(({ records }) => { [records[0], records[1]] = [records[1], records[0]]; }),
    }],
    ['16', '[AWAKEN_STAGE2_TYPE_SET] Stage2 TypeText proof Hero or Skill set or order mismatch', {
      proof: edit(doc => doc.records.pop()),
    }],
    ['17', '[AWAKEN_STAGE2_TYPE_SET] Stage2 TypeText proof Hero or Skill set or order mismatch', {
      proof: edit(doc => { doc.records[0].heroId = 19; }),
    }],
    ['18', '[AWAKEN_STAGE2_TYPE_LOCATOR] Physical TypeText locator mismatch for 12300', {
      proof: edit(doc => {
        doc.records[0].sourceRecordIndex = 2376;
        doc.records[0].fieldLocator = '/2376/TypeText';
      }),
    }],
    ['19', '[AWAKEN_STAGE2_TYPE_VALUE] Frozen TypeText mismatch for 12300', {
      proof: edit(doc => { doc.records[0].rawRecord.TypeText = 1; }),
    }],
    ['20', '[AWAKEN_STAGE2_TYPE_CANONICAL] Stage2 TypeText proof pointer mismatch for 12300', {
      owner: edit(doc => { doc.records[0].provenance = doc.records[1].provenance; }),
    }],
    ['21', '[AWAKEN_STAGE2_TYPE_BYTES] Stage2 TypeText proof bytes mismatch', { proof: lf, owner: lf }],
    ['22', '[AWAKEN_STAGE2_TYPE_BYTES] Stage2 TypeText owner bytes mismatch', { owner: lf }],
  ];
  assert.equal(cases.length, 22);
  const referenceBytes = await readFile(join(repo, 'canonical/hero-awakening-references.v1.json'), 'utf8');
  const endpointBytes = await Promise.all(stage2EndpointPaths.map(path => readFile(join(repo, path), 'utf8')));
  let directCount = 0, pureCount = 0;
  for (const [number, reason, mutations] of cases) {
    assert.equal(number, String(directCount + pureCount + 1).padStart(2, '0'));
    if (mutations.pure) {
      const references = JSON.parse(referenceBytes);
      const endpoints = endpointBytes.map(bytes => JSON.parse(bytes));
      const hero = id => references.records.find(row => row.heroId === id);
      const endpoint = endpoints[0].heroes[1];
      assert.equal(endpoint.heroId, 3);
      mutations.pure(hero, endpoint);
      assert.throws(() => validateStage2TypeEndpoints(validateStage2TypeRelations(references), endpoints),
        { message: reason }, number);
      pureCount++;
      continue;
    }
    const saved = [];
    try {
      for (const [key, mutate] of Object.entries(mutations)) {
        const path = join(repo, files[key]);
        const original = await readFile(path, 'utf8');
        const next = mutate(original);
        assert.notEqual(next, original, number);
        saved.push([path, original]);
        if (next === null) await rm(path);
        else await writeFile(path, next);
      }
      const result = run();
      assert.equal(result.status, 1, number);
      assert.equal(result.stderr.split('\n').find(line => line.startsWith('Error: ')), 'Error: ' + reason, number);
      directCount++;
    } finally {
      for (const [path, original] of saved) await writeFile(path, original);
    }
  }
  assert.equal(directCount, 17);
  assert.equal(pureCount, 5);
  assert.equal(directCount + pureCount, 22);
  console.log(`NORMAL Stage2 awakening Skill TypeText tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}

async function testFirstStage2Types() {
  const files = {
    owner: stage2TypeOwner,
    proof: "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-first65.v1.json",
    prior: stage2TypeProof,
  };
  const edit = mutate => original => {
    const doc = JSON.parse(original);
    mutate(doc);
    return JSON.stringify(doc, null, 2) + '\n';
  };
  const remove = () => null;
  const lf = original => original + '\n';
  const cases = [
 ['01','[AWAKEN_STAGE2_TYPE_BYTES] Stage2 TypeText proof bytes mismatch',{prior:lf,proof:remove}],
 ['02','[AWAKEN_STAGE2_TYPE_BYTES] Stage2 TypeText owner bytes mismatch',{owner:edit(d=>{let r=d.records[0],v=r.skillId;delete r.skillId;r.skillId=v;}),proof:remove}],
 ['03','[AWAKEN_STAGE2_TYPE_FIRST_SCOPE] First65 Stage2 TypeText owner scope mismatch',{owner:edit(d=>{d.scope='NORMAL stage2 awakening skill TypeText pilot, Heroes 3–7';d.records=d.records.slice(0,5)}),proof:remove}],
 ['04','[AWAKEN_STAGE2_TYPE_FIRST_LOAD] First65 Stage2 TypeText proof file missing',{proof:remove}],
 ['05','[AWAKEN_STAGE2_TYPE_FIRST_LOAD] First65 Stage2 TypeText proof JSON invalid',{proof:()=>'{'}],
 ['06','[AWAKEN_STAGE2_TYPE_FIRST_SCHEMA] First65 Stage2 TypeText owner schema mismatch',{owner:edit(d=>{d.extra=1})}],
 ['07','[AWAKEN_STAGE2_TYPE_FIRST_SCHEMA] First65 Stage2 TypeText proof schema mismatch',{proof:edit(d=>{d.records[0].rawRecord.SkillCost=1})}],
 ['08','[AWAKEN_STAGE2_TYPE_FIRST_SOURCE] Frozen First65 Stage2 TypeText source pin mismatch',{proof:edit(d=>{d.source.ref='0'+d.source.ref.slice(1)})}],
 ['09','[AWAKEN_STAGE2_TYPE_FIRST_RELATION] Approved First65 Stage2 TypeText relation mismatch',{pure:(hero)=>{delete hero(8).stage2SkillReference}}],
 ['10','[AWAKEN_STAGE2_TYPE_FIRST_RELATION] Approved First65 Stage2 TypeText relation mismatch',{pure:(hero)=>{hero(8).stage2SkillReference.sourceField='Awaken1LevelID'}}],
 ['11','[AWAKEN_STAGE2_TYPE_FIRST_ENDPOINT] First65 Stage2 TypeText endpoint mismatch',{pure:(hero)=>{hero(15).stage2SkillReference.endpointProvenance=hero(15).stage2SkillReference.endpointProvenance.replace('#sourceRecords/skillEndpoint/records/0','#/heroes/0/skillEndpoint')}}],
 ['12','[AWAKEN_STAGE2_TYPE_FIRST_ENDPOINT] First65 Stage2 TypeText endpoint mismatch',{pure:(hero)=>{hero(8).stage2SkillReference.endpointProvenance=hero(9).stage2SkillReference.endpointProvenance}}],
 ['13','[AWAKEN_STAGE2_TYPE_FIRST_ENDPOINT] First65 Stage2 TypeText endpoint mismatch',{pure:(_,endpoint)=>{endpoint.skillEndpoint.sourceArrayIndex=2442}}],
 ['14','[AWAKEN_STAGE2_TYPE_FIRST_OWNERSHIP] Existing TypeText owner for 12300',{owner:edit(d=>{d.records[5].skillId=12300})}],
 ['15','[AWAKEN_STAGE2_TYPE_FIRST_SET] First65 Stage2 TypeText owner ID set or order mismatch',{owner:edit(d=>{[d.records[5],d.records[6]]=[d.records[6],d.records[5]]})}],
 ['16','[AWAKEN_STAGE2_TYPE_FIRST_SET] First65 Stage2 TypeText proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records.pop()})}],
 ['17','[AWAKEN_STAGE2_TYPE_FIRST_SET] First65 Stage2 TypeText proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records[0].heroId=19})}],
 ['18','[AWAKEN_STAGE2_TYPE_FIRST_LOCATOR] Physical TypeText locator mismatch for 12119',{proof:edit(d=>{let r=d.records.find(r=>r.rawRecord.ID===12119);r.sourceRecordIndex=2442;r.fieldLocator='/2442/TypeText'})}],
 ['19','[AWAKEN_STAGE2_TYPE_FIRST_VALUE] Frozen TypeText mismatch for 12119',{proof:edit(d=>{d.records.find(r=>r.rawRecord.ID===12119).rawRecord.TypeText=1})}],
 ['20','[AWAKEN_STAGE2_TYPE_FIRST_CANONICAL] Stage2 TypeText proof pointer mismatch for 12119',{owner:edit(d=>{let r=d.records.find(r=>r.skillId===12119);r.provenance=d.records.find(r=>r.skillId===12316).provenance})}],
 ['21','[AWAKEN_STAGE2_TYPE_FIRST_BYTES] First65 Stage2 TypeText proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[AWAKEN_STAGE2_TYPE_FIRST_BYTES] First65 Stage2 TypeText owner bytes mismatch',{owner:lf}],
 ];
  assert.equal(cases.length, 22);
  const referenceBytes = await readFile(join(repo, 'canonical/hero-awakening-references.v1.json'), 'utf8');
  const endpointBytes = await Promise.all(["evidence/source/awakening/hero-awakening-references-1-3-5-6-7.v1.json", "evidence/source/awakening/hero-awakening-references-8-18.v1.json", "evidence/source/awakening/hero15-awakening-references.v1.json", "evidence/source/awakening/hero-awakening-references-20-73.v1.json", "evidence/source/awakening/hero-awakening-references-pilot-4-19-44.v1.json", "evidence/source/awakening/hero-awakening-references-74-126.v1.json"].map(path => readFile(join(repo, path), 'utf8')));
  let directCount = 0, pureCount = 0;
  for (const [number, reason, mutations] of cases) {
    assert.equal(number, String(directCount + pureCount + 1).padStart(2, '0'));
    if (mutations.pure) {
      const references = JSON.parse(referenceBytes);
      const endpoints = endpointBytes.map(bytes => JSON.parse(bytes));
      const hero = id => references.records.find(row => row.heroId === id);
      const endpoint = endpoints[1].heroes[0];
      assert.equal(endpoint.heroId, 8);
      mutations.pure(hero, endpoint);
      assert.throws(() => validateFirstStage2Endpoints(validateFirstStage2Relations(references), endpoints),
        { message: reason }, number);
      pureCount++;
      continue;
    }
    const saved = [];
    try {
      for (const [key, mutate] of Object.entries(mutations)) {
        const path = join(repo, files[key]);
        const original = await readFile(path, 'utf8');
        const next = mutate(original);
        assert.notEqual(next, original, number);
        saved.push([path, original]);
        if (next === null) await rm(path);
        else await writeFile(path, next);
      }
      const result = run();
      assert.equal(result.status, 1, number);
      assert.equal(result.stderr.split('\n').find(line => line.startsWith('Error: ')), 'Error: ' + reason, number);
      directCount++;
    } finally {
      for (const [path, original] of saved) await writeFile(path, original);
    }
  }
  assert.equal(directCount, 17);
  assert.equal(pureCount, 5);
  assert.equal(directCount + pureCount, 22);
  console.log(`NORMAL Stage2 awakening Skill TypeText first65 tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}

async function testSecondStage2Types() {
  const files = {
    owner: stage2TypeOwner,
    proof: "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-second65.v1.json",
    prior: "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-first65.v1.json",
  };
  const edit = mutate => original => {
    const doc = JSON.parse(original);
    mutate(doc);
    return JSON.stringify(doc, null, 2) + '\n';
  };
  const remove = () => null;
  const lf = original => original + '\n';
  const cases = [
 ['01','[AWAKEN_STAGE2_TYPE_FIRST_BYTES] First65 Stage2 TypeText proof bytes mismatch',{prior:lf,proof:remove}],
 ['02','[AWAKEN_STAGE2_TYPE_FIRST_BYTES] First65 Stage2 TypeText owner bytes mismatch',{owner:edit(d=>{let r=d.records[5],v=r.skillId;delete r.skillId;r.skillId=v;}),proof:remove}],
 ['03','[AWAKEN_STAGE2_TYPE_SECOND_SCOPE] Second65 Stage2 TypeText owner scope mismatch',{owner:edit(d=>{d.scope='NORMAL stage2 awakening skill TypeText pilot and first 65 additional Heroes';d.records=d.records.slice(0,70)}),proof:remove}],
 ['04','[AWAKEN_STAGE2_TYPE_SECOND_LOAD] Second65 Stage2 TypeText proof file missing',{proof:remove}],
 ['05','[AWAKEN_STAGE2_TYPE_SECOND_LOAD] Second65 Stage2 TypeText proof JSON invalid',{proof:()=>'{'}],
 ['06','[AWAKEN_STAGE2_TYPE_SECOND_SCHEMA] Second65 Stage2 TypeText owner schema mismatch',{owner:edit(d=>{d.extra=1})}],
 ['07','[AWAKEN_STAGE2_TYPE_SECOND_SCHEMA] Second65 Stage2 TypeText proof schema mismatch',{proof:edit(d=>{d.records[0].rawRecord.SkillCost=1})}],
 ['08','[AWAKEN_STAGE2_TYPE_SECOND_SOURCE] Frozen Second65 Stage2 TypeText source pin mismatch',{proof:edit(d=>{d.source.ref='0'+d.source.ref.slice(1)})}],
 ['09','[AWAKEN_STAGE2_TYPE_SECOND_RELATION] Approved Second65 Stage2 TypeText relation mismatch',{pure:(hero)=>{delete hero(85).stage2SkillReference}}],
 ['10','[AWAKEN_STAGE2_TYPE_SECOND_RELATION] Approved Second65 Stage2 TypeText relation mismatch',{pure:(hero)=>{hero(85).stage2SkillReference.sourceField='Awaken1LevelID'}}],
 ['11','[AWAKEN_STAGE2_TYPE_SECOND_ENDPOINT] Second65 Stage2 TypeText endpoint mismatch',{pure:(hero)=>{hero(85).stage2SkillReference.endpointProvenance=hero(85).stage2SkillReference.endpointProvenance.replace('74-126','127-99189')}}],
 ['12','[AWAKEN_STAGE2_TYPE_SECOND_ENDPOINT] Second65 Stage2 TypeText endpoint mismatch',{pure:(hero)=>{hero(85).stage2SkillReference.endpointProvenance=hero(87).stage2SkillReference.endpointProvenance}}],
 ['13','[AWAKEN_STAGE2_TYPE_SECOND_ENDPOINT] Second65 Stage2 TypeText endpoint mismatch',{pure:(_,endpoint)=>{endpoint.skillEndpoint.sourceArrayIndex=2293}}],
 ['14','[AWAKEN_STAGE2_TYPE_SECOND_OWNERSHIP] Existing TypeText owner for 12064',{owner:edit(d=>{d.records[70].skillId=12064})}],
 ['15','[AWAKEN_STAGE2_TYPE_SECOND_SET] Second65 Stage2 TypeText owner ID set or order mismatch',{owner:edit(d=>{[d.records[70],d.records[71]]=[d.records[71],d.records[70]]})}],
 ['16','[AWAKEN_STAGE2_TYPE_SECOND_SET] Second65 Stage2 TypeText proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records.pop()})}],
 ['17','[AWAKEN_STAGE2_TYPE_SECOND_SET] Second65 Stage2 TypeText proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records[0].heroId=19})}],
 ['18','[AWAKEN_STAGE2_TYPE_SECOND_LOCATOR] Physical TypeText locator mismatch for 12156',{proof:edit(d=>{let r=d.records.find(r=>r.rawRecord.ID===12156);r.sourceRecordIndex=2293;r.fieldLocator='/2293/TypeText'})}],
 ['19','[AWAKEN_STAGE2_TYPE_SECOND_VALUE] Frozen TypeText mismatch for 12156',{proof:edit(d=>{d.records.find(r=>r.rawRecord.ID===12156).rawRecord.TypeText=1})}],
 ['20','[AWAKEN_STAGE2_TYPE_SECOND_CANONICAL] Stage2 TypeText proof pointer mismatch for 12156',{owner:edit(d=>{let r=d.records.find(r=>r.skillId===12156);r.provenance=d.records.find(r=>r.skillId===12213).provenance})}],
 ['21','[AWAKEN_STAGE2_TYPE_SECOND_BYTES] Second65 Stage2 TypeText proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[AWAKEN_STAGE2_TYPE_SECOND_BYTES] Second65 Stage2 TypeText owner bytes mismatch',{owner:lf}],
 ];
  assert.equal(cases.length, 22);
  const referenceBytes = await readFile(join(repo, 'canonical/hero-awakening-references.v1.json'), 'utf8');
  const endpointBytes = await Promise.all(["evidence/source/awakening/hero-awakening-references-74-126.v1.json", "evidence/source/awakening/hero-awakening-references-127-99189.v1.json"].map(path => readFile(join(repo, path), 'utf8')));
  let directCount = 0, pureCount = 0;
  for (const [number, reason, mutations] of cases) {
    assert.equal(number, String(directCount + pureCount + 1).padStart(2, '0'));
    if (mutations.pure) {
      const references = JSON.parse(referenceBytes);
      const endpoints = endpointBytes.map(bytes => JSON.parse(bytes));
      const hero = id => references.records.find(row => row.heroId === id);
      const endpoint = endpoints[0].heroes[11];
      assert.equal(endpoint.heroId, 85);
      assert.equal(hero(85).heroId, 85);
      mutations.pure(hero, endpoint);
      assert.throws(() => validateSecondStage2Endpoints(validateSecondStage2Relations(references), endpoints),
        { message: reason }, number);
      pureCount++;
      continue;
    }
    const saved = [];
    try {
      for (const [key, mutate] of Object.entries(mutations)) {
        const path = join(repo, files[key]);
        const original = await readFile(path, 'utf8');
        const next = mutate(original);
        assert.notEqual(next, original, number);
        saved.push([path, original]);
        if (next === null) await rm(path);
        else await writeFile(path, next);
      }
      const result = run();
      assert.equal(result.status, 1, number);
      assert.equal(result.stderr.split('\n').find(line => line.startsWith('Error: ')), 'Error: ' + reason, number);
      directCount++;
    } finally {
      for (const [path, original] of saved) await writeFile(path, original);
    }
  }
  assert.equal(directCount, 17);
  assert.equal(pureCount, 5);
  assert.equal(directCount + pureCount, 22);
  console.log(`NORMAL Stage2 awakening Skill TypeText second65 tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}

async function testThirdStage2Types() {
  const files = {
    owner: stage2TypeOwner,
    proof: "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-third65.v1.json",
    prior: "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-second65.v1.json",
  };
  const edit = mutate => original => {
    const doc = JSON.parse(original);
    mutate(doc);
    return JSON.stringify(doc, null, 2) + '\n';
  };
  const remove = () => null;
  const lf = original => original + '\n';
  const cases = [
 ['01','[AWAKEN_STAGE2_TYPE_SECOND_BYTES] Second65 Stage2 TypeText proof bytes mismatch',{prior:lf,proof:remove}],
 ['02','[AWAKEN_STAGE2_TYPE_SECOND_BYTES] Second65 Stage2 TypeText owner bytes mismatch',{owner:edit(d=>{let r=d.records[70],v=r.skillId;delete r.skillId;r.skillId=v;}),proof:remove}],
 ['03','[AWAKEN_STAGE2_TYPE_THIRD_SCOPE] Third65 Stage2 TypeText owner scope mismatch',{owner:edit(d=>{d.scope='NORMAL stage2 awakening skill TypeText pilot and two 65 Hero batches';d.records=d.records.slice(0,135)}),proof:remove}],
 ['04','[AWAKEN_STAGE2_TYPE_THIRD_LOAD] Third65 Stage2 TypeText proof file missing',{proof:remove}],
 ['05','[AWAKEN_STAGE2_TYPE_THIRD_LOAD] Third65 Stage2 TypeText proof JSON invalid',{proof:()=>'{'}],
 ['06','[AWAKEN_STAGE2_TYPE_THIRD_SCHEMA] Third65 Stage2 TypeText owner schema mismatch',{owner:edit(d=>{d.extra=1})}],
 ['07','[AWAKEN_STAGE2_TYPE_THIRD_SCHEMA] Third65 Stage2 TypeText proof schema mismatch',{proof:edit(d=>{d.records[0].rawRecord.SkillCost=1})}],
 ['08','[AWAKEN_STAGE2_TYPE_THIRD_SOURCE] Frozen Third65 Stage2 TypeText source pin mismatch',{proof:edit(d=>{d.source.ref='0'+d.source.ref.slice(1)})}],
 ['09','[AWAKEN_STAGE2_TYPE_THIRD_RELATION] Approved Third65 Stage2 TypeText relation mismatch',{pure:(hero)=>{delete hero(99166).stage2SkillReference}}],
 ['10','[AWAKEN_STAGE2_TYPE_THIRD_RELATION] Approved Third65 Stage2 TypeText relation mismatch',{pure:(hero)=>{hero(99166).stage2SkillReference.sourceField='Awaken1LevelID'}}],
 ['11','[AWAKEN_STAGE2_TYPE_THIRD_ENDPOINT] Third65 Stage2 TypeText endpoint mismatch',{pure:(hero)=>{hero(99166).stage2SkillReference.endpointProvenance=hero(99166).stage2SkillReference.endpointProvenance.replace('127-99189','99190-99239')}}],
 ['12','[AWAKEN_STAGE2_TYPE_THIRD_ENDPOINT] Third65 Stage2 TypeText endpoint mismatch',{pure:(hero)=>{hero(99166).stage2SkillReference.endpointProvenance=hero(99170).stage2SkillReference.endpointProvenance}}],
 ['13','[AWAKEN_STAGE2_TYPE_THIRD_ENDPOINT] Third65 Stage2 TypeText endpoint mismatch',{pure:(_,endpoint)=>{endpoint.skillEndpoint.sourceArrayIndex=2552}}],
 ['14','[AWAKEN_STAGE2_TYPE_THIRD_OWNERSHIP] Existing TypeText owner for 12156',{owner:edit(d=>{d.records[135].skillId=12156})}],
 ['15','[AWAKEN_STAGE2_TYPE_THIRD_SET] Third65 Stage2 TypeText owner ID set or order mismatch',{owner:edit(d=>{[d.records[135],d.records[136]]=[d.records[136],d.records[135]]})}],
 ['16','[AWAKEN_STAGE2_TYPE_THIRD_SET] Third65 Stage2 TypeText proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records.pop()})}],
 ['17','[AWAKEN_STAGE2_TYPE_THIRD_SET] Third65 Stage2 TypeText proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records[0].heroId=19})}],
 ['18','[AWAKEN_STAGE2_TYPE_THIRD_LOCATOR] Physical TypeText locator mismatch for 12367',{proof:edit(d=>{let r=d.records.find(r=>r.rawRecord.ID===12367);r.sourceRecordIndex=2552;r.fieldLocator='/2552/TypeText'})}],
 ['19','[AWAKEN_STAGE2_TYPE_THIRD_VALUE] Frozen TypeText mismatch for 12367',{proof:edit(d=>{d.records.find(r=>r.rawRecord.ID===12367).rawRecord.TypeText=1})}],
 ['20','[AWAKEN_STAGE2_TYPE_THIRD_CANONICAL] Stage2 TypeText proof pointer mismatch for 12367',{owner:edit(d=>{let r=d.records.find(r=>r.skillId===12367);r.provenance=d.records.find(r=>r.skillId===12404).provenance})}],
 ['21','[AWAKEN_STAGE2_TYPE_THIRD_BYTES] Third65 Stage2 TypeText proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[AWAKEN_STAGE2_TYPE_THIRD_BYTES] Third65 Stage2 TypeText owner bytes mismatch',{owner:lf}],
 ];
  assert.equal(cases.length, 22);
  const referenceBytes = await readFile(join(repo, 'canonical/hero-awakening-references.v1.json'), 'utf8');
  const endpointBytes = await Promise.all(["evidence/source/awakening/hero-awakening-references-127-99189.v1.json", "evidence/source/awakening/hero-awakening-references-99190-99239.v1.json"].map(path => readFile(join(repo, path), 'utf8')));
  let directCount = 0, pureCount = 0;
  for (const [number, reason, mutations] of cases) {
    assert.equal(number, String(directCount + pureCount + 1).padStart(2, '0'));
    if (mutations.pure) {
      const references = JSON.parse(referenceBytes);
      const endpoints = endpointBytes.map(bytes => JSON.parse(bytes));
      const hero = id => references.records.find(row => row.heroId === id);
      const endpoint = endpoints[0].heroes[26];
      assert.equal(endpoint.heroId, 99166);
      assert.equal(hero(99166).heroId, 99166);
      mutations.pure(hero, endpoint);
      assert.throws(() => validateThirdStage2Endpoints(validateThirdStage2Relations(references), endpoints),
        { message: reason }, number);
      pureCount++;
      continue;
    }
    const saved = [];
    try {
      for (const [key, mutate] of Object.entries(mutations)) {
        const path = join(repo, files[key]);
        const original = await readFile(path, 'utf8');
        const next = mutate(original);
        assert.notEqual(next, original, number);
        saved.push([path, original]);
        if (next === null) await rm(path);
        else await writeFile(path, next);
      }
      const result = run();
      assert.equal(result.status, 1, number);
      assert.equal(result.stderr.split('\n').find(line => line.startsWith('Error: ')), 'Error: ' + reason, number);
      directCount++;
    } finally {
      for (const [path, original] of saved) await writeFile(path, original);
    }
  }
  assert.equal(directCount, 17);
  assert.equal(pureCount, 5);
  assert.equal(directCount + pureCount, 22);
  console.log(`NORMAL Stage2 awakening Skill TypeText third65 tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}

async function testFinalStage2Types() {
  const files = {
    owner: stage2TypeOwner,
    proof: "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-final57.v1.json",
    prior: "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-third65.v1.json",
  };
  const edit = mutate => original => {
    const doc = JSON.parse(original);
    mutate(doc);
    return JSON.stringify(doc, null, 2) + '\n';
  };
  const remove = () => null;
  const lf = original => original + '\n';
  const cases = [
 ['01','[AWAKEN_STAGE2_TYPE_THIRD_BYTES] Third65 Stage2 TypeText proof bytes mismatch',{prior:lf,proof:remove}],
 ['02','[AWAKEN_STAGE2_TYPE_THIRD_BYTES] Third65 Stage2 TypeText owner bytes mismatch',{owner:edit(d=>{let r=d.records[135],v=r.skillId;delete r.skillId;r.skillId=v;}),proof:remove}],
 ['03','[AWAKEN_STAGE2_TYPE_FINAL_SCOPE] Final57 Stage2 TypeText owner scope mismatch',{owner:edit(d=>{d.scope='NORMAL stage2 awakening skill TypeText pilot and three 65 Hero batches';d.records=d.records.slice(0,200)}),proof:remove}],
 ['04','[AWAKEN_STAGE2_TYPE_FINAL_LOAD] Final57 Stage2 TypeText proof file missing',{proof:remove}],
 ['05','[AWAKEN_STAGE2_TYPE_FINAL_LOAD] Final57 Stage2 TypeText proof JSON invalid',{proof:()=>'{'}],
 ['06','[AWAKEN_STAGE2_TYPE_FINAL_SCHEMA] Final57 Stage2 TypeText owner schema mismatch',{owner:edit(d=>{d.extra=1})}],
 ['07','[AWAKEN_STAGE2_TYPE_FINAL_SCHEMA] Final57 Stage2 TypeText proof schema mismatch',{proof:edit(d=>{d.records[0].rawRecord.SkillCost=1})}],
 ['08','[AWAKEN_STAGE2_TYPE_FINAL_SOURCE] Frozen Final57 Stage2 TypeText source pin mismatch',{proof:edit(d=>{d.source.ref='0'+d.source.ref.slice(1)})}],
 ['09','[AWAKEN_STAGE2_TYPE_FINAL_RELATION] Approved Final57 Stage2 TypeText relation mismatch',{pure:(hero)=>{delete hero(99231).stage2SkillReference}}],
 ['10','[AWAKEN_STAGE2_TYPE_FINAL_RELATION] Approved Final57 Stage2 TypeText relation mismatch',{pure:(hero)=>{hero(19).stage2SkillReference=structuredClone(hero(99231).stage2SkillReference)}}],
 ['11','[AWAKEN_STAGE2_TYPE_FINAL_ENDPOINT] Final57 Stage2 TypeText endpoint mismatch',{pure:(hero)=>{hero(99231).stage2SkillReference.endpointProvenance=hero(99231).stage2SkillReference.endpointProvenance.replace('99190-99239','99240-99287')}}],
 ['12','[AWAKEN_STAGE2_TYPE_FINAL_ENDPOINT] Final57 Stage2 TypeText endpoint mismatch',{pure:(hero)=>{hero(99231).stage2SkillReference.endpointProvenance=hero(99240).stage2SkillReference.endpointProvenance}}],
 ['13','[AWAKEN_STAGE2_TYPE_FINAL_ENDPOINT] Final57 Stage2 TypeText endpoint mismatch',{pure:(_,endpoint)=>{endpoint.skillEndpoint.sourceArrayIndex=2956}}],
 ['14','[AWAKEN_STAGE2_TYPE_FINAL_OWNERSHIP] Existing TypeText owner for 12367',{owner:edit(d=>{d.records[200].skillId=12367})}],
 ['15','[AWAKEN_STAGE2_TYPE_FINAL_SET] Final57 Stage2 TypeText owner ID set or order mismatch',{owner:edit(d=>{[d.records[200],d.records[201]]=[d.records[201],d.records[200]]})}],
 ['16','[AWAKEN_STAGE2_TYPE_FINAL_SET] Final57 Stage2 TypeText proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records.pop()})}],
 ['17','[AWAKEN_STAGE2_TYPE_FINAL_SET] Final57 Stage2 TypeText proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records[0].heroId=19})}],
 ['18','[AWAKEN_STAGE2_TYPE_FINAL_LOCATOR] Physical TypeText locator mismatch for 12655',{proof:edit(d=>{let r=d.records.find(r=>r.rawRecord.ID===12655);r.sourceRecordIndex=2956;r.fieldLocator='/2956/TypeText'})}],
 ['19','[AWAKEN_STAGE2_TYPE_FINAL_VALUE] Frozen TypeText mismatch for 12655',{proof:edit(d=>{d.records.find(r=>r.rawRecord.ID===12655).rawRecord.TypeText=1})}],
 ['20','[AWAKEN_STAGE2_TYPE_FINAL_CANONICAL] Stage2 TypeText proof pointer mismatch for 12655',{owner:edit(d=>{let r=d.records.find(r=>r.skillId===12655);r.provenance=d.records.find(r=>r.skillId===12981).provenance})}],
 ['21','[AWAKEN_STAGE2_TYPE_FINAL_BYTES] Final57 Stage2 TypeText proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[AWAKEN_STAGE2_TYPE_FINAL_BYTES] Final57 Stage2 TypeText owner bytes mismatch',{owner:lf}],
 ];
  assert.equal(cases.length, 22);
  const referenceBytes = await readFile(join(repo, 'canonical/hero-awakening-references.v1.json'), 'utf8');
  const endpointBytes = await Promise.all(["evidence/source/awakening/hero-awakening-references-99190-99239.v1.json", "evidence/source/awakening/hero-awakening-references-99240-99287.v1.json"].map(path => readFile(join(repo, path), 'utf8')));
  let directCount = 0, pureCount = 0;
  for (const [number, reason, mutations] of cases) {
    assert.equal(number, String(directCount + pureCount + 1).padStart(2, '0'));
    if (mutations.pure) {
      const references = JSON.parse(referenceBytes);
      const endpoints = endpointBytes.map(bytes => JSON.parse(bytes));
      const hero = id => references.records.find(row => row.heroId === id);
      const endpoint = endpoints[0].heroes[41];
      assert.equal(endpoint.heroId, 99231);
      assert.equal(hero(99231).heroId, 99231);
      mutations.pure(hero, endpoint);
      assert.throws(() => validateFinalStage2Endpoints(validateFinalStage2Relations(references), endpoints),
        { message: reason }, number);
      pureCount++;
      continue;
    }
    const saved = [];
    try {
      for (const [key, mutate] of Object.entries(mutations)) {
        const path = join(repo, files[key]);
        const original = await readFile(path, 'utf8');
        const next = mutate(original);
        assert.notEqual(next, original, number);
        saved.push([path, original]);
        if (next === null) await rm(path);
        else await writeFile(path, next);
      }
      const result = run();
      assert.equal(result.status, 1, number);
      assert.equal(result.stderr.split('\n').find(line => line.startsWith('Error: ')), 'Error: ' + reason, number);
      directCount++;
    } finally {
      for (const [path, original] of saved) await writeFile(path, original);
    }
  }
  assert.equal(directCount, 17);
  assert.equal(pureCount, 5);
  assert.equal(directCount + pureCount, 22);
  console.log(`NORMAL Stage2 awakening Skill TypeText final57 tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}

const firstGeometryPaths = ["evidence/source/awakening/hero-awakening-references-1-3-5-6-7.v1.json", "evidence/source/awakening/hero-awakening-references-8-18.v1.json", "evidence/source/awakening/hero15-awakening-references.v1.json", "evidence/source/awakening/hero-awakening-references-20-73.v1.json", "evidence/source/awakening/hero-awakening-references-pilot-4-19-44.v1.json", "evidence/source/awakening/hero-awakening-references-74-126.v1.json"];

async function testFirstStage2Geometry() {
 const files={owner:stage2GeometryOwner,proof:firstGeometryProof,pilot:stage2GeometryProof};
 const edit=f=>s=>{const d=JSON.parse(s);f(d);return JSON.stringify(d,null,2)+'\n';};
 const remove=()=>null,lf=s=>s+'\n';
 const pilot=s=>{const d=JSON.parse(s);d.scope='NORMAL stage2 awakening skill CDText DistanceText RangeText pilot Heroes 3–7';d.records=d.records.slice(0,5);return JSON.stringify(d,null,2)+'\n';};
 const cases=[
 ['01','[AWAKEN_STAGE2_GEOMETRY_BYTES] Stage2 geometry proof bytes mismatch',{pilot:lf,proof:remove}],
 ['02','[AWAKEN_STAGE2_GEOMETRY_BYTES] Stage2 geometry owner bytes mismatch',{owner:edit(d=>{const r=d.records[0],id=r.skillId;delete r.skillId;r.skillId=id;}),proof:remove}],
 ['03','[AWAKEN_STAGE2_GEOMETRY_FIRST_SCOPE] First65 Stage2 geometry owner scope mismatch',{owner:pilot,proof:remove}],
 ['04','[AWAKEN_STAGE2_GEOMETRY_FIRST_LOAD] First65 Stage2 geometry proof file missing',{proof:remove}],
 ['05','[AWAKEN_STAGE2_GEOMETRY_FIRST_LOAD] First65 Stage2 geometry proof JSON invalid',{proof:()=>'{'}],
 ['06','[AWAKEN_STAGE2_GEOMETRY_FIRST_SCHEMA] First65 Stage2 geometry owner schema mismatch',{owner:edit(d=>{d.extra=1;})}],
 ['07','[AWAKEN_STAGE2_GEOMETRY_FIRST_SCHEMA] First65 Stage2 geometry proof schema mismatch',{proof:edit(d=>{d.records[0].rawRecord.TypeText='x';})}],
 ['08','[AWAKEN_STAGE2_GEOMETRY_FIRST_SOURCE] Frozen First65 Stage2 geometry source pin mismatch',{proof:edit(d=>{d.source.ref='main';})}],
 ['09','[AWAKEN_STAGE2_GEOMETRY_FIRST_RELATION] Approved First65 Stage2 geometry relation mismatch',{pure:({hero})=>{delete hero(1).stage2SkillReference;}}],
 ['10','[AWAKEN_STAGE2_GEOMETRY_FIRST_RELATION] Approved First65 Stage2 geometry relation mismatch',{pure:({hero})=>{hero(19).stage2SkillReference=structuredClone(hero(1).stage2SkillReference);}}],
 ['11','[AWAKEN_STAGE2_GEOMETRY_FIRST_ENDPOINT] First65 Stage2 geometry endpoint mismatch',{pure:({hero})=>{hero(1).stage2SkillReference.endpointProvenance='evidence/source/awakening/hero-awakening-references-99240-99287.v1.json#/heroes/0/skillEndpoint';}}],
 ['12','[AWAKEN_STAGE2_GEOMETRY_FIRST_ENDPOINT] First65 Stage2 geometry endpoint mismatch',{pure:({hero})=>{hero(15).stage2SkillReference.endpointProvenance=hero(8).stage2SkillReference.endpointProvenance;}}],
 ['13','[AWAKEN_STAGE2_GEOMETRY_FIRST_ENDPOINT] First65 Stage2 geometry endpoint mismatch',{pure:({endpoints})=>{endpoints.get(stage2EndpointPaths[0]).heroes[0].skillEndpoint.sourceArrayIndex=2543;}}],
 ['14','[AWAKEN_STAGE2_GEOMETRY_FIRST_OWNERSHIP] Existing geometry owner for 12300',{owner:edit(d=>{d.records[5].skillId=12300;})}],
 ['15','[AWAKEN_STAGE2_GEOMETRY_FIRST_SET] First65 Stage2 geometry owner ID set or order mismatch',{owner:edit(d=>{[d.records[5],d.records[6]]=[d.records[6],d.records[5]];})}],
 ['16','[AWAKEN_STAGE2_GEOMETRY_FIRST_SET] First65 Stage2 geometry proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records.pop();})}],
 ['17','[AWAKEN_STAGE2_GEOMETRY_FIRST_SET] First65 Stage2 geometry proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records[0].heroId=19;})}],
 ['18','[AWAKEN_STAGE2_GEOMETRY_FIRST_LOCATOR] Physical geometry locator mismatch for 12064',{proof:edit(d=>{const r=d.records[0];r.sourceRecordIndex=2543;for(const k of Object.keys(r.fieldLocators))r.fieldLocators[k]=`/2543/${k}`;})}],
 ['19','[AWAKEN_STAGE2_GEOMETRY_FIRST_VALUE] Frozen geometry CDText mismatch for 12316',{proof:edit(d=>{d.records.find(r=>r.heroId===9).rawRecord.CDText='';})}],
 ['20','[AWAKEN_STAGE2_GEOMETRY_FIRST_CANONICAL] Stage2 geometry proof pointer mismatch for 12064',{owner:edit(d=>{d.records[5].provenance=d.records.find(r=>r.skillId===12398).provenance;})}],
 ['21','[AWAKEN_STAGE2_GEOMETRY_FIRST_BYTES] First65 Stage2 geometry proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[AWAKEN_STAGE2_GEOMETRY_FIRST_BYTES] First65 Stage2 geometry owner bytes mismatch',{owner:lf}],
 ];
 assert.equal(cases.length,22);
 const ordinaryPaths=[geometryOwner,cooldownOwner,distanceOwner,areaOwner,'canonical/hero-16-ordinary-skills.v1.json'];
 const paths=['canonical/hero-awakening-references.v1.json',...firstGeometryPaths,...ordinaryPaths,...Object.values(files)];
 const inputs=new Map(await Promise.all(paths.map(async p=>[p,await readFile(join(repo,p),'utf8')])));
 const fresh=p=>JSON.parse(inputs.get(p));let direct=0,pure=0;
 for(const [number,reason,mutations] of cases){
  assert.equal(number,String(direct+pure+1).padStart(2,'0'));
  if(mutations.pure){
   const references=fresh(paths[0]),hero=id=>references.records.find(r=>r.heroId===id),endpoints=new Map(firstGeometryPaths.map(p=>[p,fresh(p)]));
   const ordinaryOwners=ordinaryPaths.map(fresh),owner=fresh(files.owner),proof=fresh(files.proof);
   ordinaryOwners.push({...owner,records:owner.records.slice(0,5)});mutations.pure({references,hero,endpoints,ordinaryOwners,owner,proof});
   assert.throws(()=>validateFirstStage2GeometryBindings(references,endpoints,ordinaryOwners,owner,proof),{message:reason},number);pure++;continue;
  }
  const saved=[];try{
   for(const [role,mutate] of Object.entries(mutations)){const path=join(repo,files[role]),original=inputs.get(files[role]),next=mutate(original);saved.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next);}
   const result=run();assert.equal(result.status,1,number);assert.equal(result.stderr.split('\n').find(l=>l.startsWith('Error: ')),'Error: '+reason,number);direct++;
  }finally{for(const [path,original] of saved)await writeFile(path,original);}
 }
 assert.equal(direct,17);assert.equal(pure,5);assert.equal(direct+pure,22);
 console.log('NORMAL Stage2 awakening Skill geometry first65 tests: PASS (17 CLI negatives; 5 pure negatives)');
}

const secondGeometryPaths = ["evidence/source/awakening/hero-awakening-references-74-126.v1.json", "evidence/source/awakening/hero-awakening-references-127-99189.v1.json"];
async function testSecondStage2Geometry() {
 const files={owner:stage2GeometryOwner,proof:secondGeometryProof,pilot:firstGeometryProof};
 const edit=f=>s=>{const d=JSON.parse(s);f(d);return JSON.stringify(d,null,2)+'\n';};
 const remove=()=>null,lf=s=>s+'\n';
 const pilot=s=>{const d=JSON.parse(s);d.scope='NORMAL stage2 awakening skill CDText DistanceText RangeText pilot and first 65 Heroes';d.records=d.records.slice(0,70);return JSON.stringify(d,null,2)+'\n';};
 const cases=[
 ['01','[AWAKEN_STAGE2_GEOMETRY_FIRST_BYTES] First65 Stage2 geometry proof bytes mismatch',{pilot:lf,proof:remove}],
 ['02','[AWAKEN_STAGE2_GEOMETRY_FIRST_BYTES] First65 Stage2 geometry owner bytes mismatch',{owner:edit(d=>{const r=d.records[5],id=r.skillId;delete r.skillId;r.skillId=id;}),proof:remove}],
 ['03','[AWAKEN_STAGE2_GEOMETRY_SECOND_SCOPE] Second65 Stage2 geometry owner scope mismatch',{owner:pilot,proof:remove}],
 ['04','[AWAKEN_STAGE2_GEOMETRY_SECOND_LOAD] Second65 Stage2 geometry proof file missing',{proof:remove}],
 ['05','[AWAKEN_STAGE2_GEOMETRY_SECOND_LOAD] Second65 Stage2 geometry proof JSON invalid',{proof:()=>'{'}],
 ['06','[AWAKEN_STAGE2_GEOMETRY_SECOND_SCHEMA] Second65 Stage2 geometry owner schema mismatch',{owner:edit(d=>{d.extra=1;})}],
 ['07','[AWAKEN_STAGE2_GEOMETRY_SECOND_SCHEMA] Second65 Stage2 geometry proof schema mismatch',{proof:edit(d=>{d.records[0].rawRecord.TypeText='x';})}],
 ['08','[AWAKEN_STAGE2_GEOMETRY_SECOND_SOURCE] Frozen Second65 Stage2 geometry source pin mismatch',{proof:edit(d=>{d.source.ref='main';})}],
 ['09','[AWAKEN_STAGE2_GEOMETRY_SECOND_RELATION] Approved Second65 Stage2 geometry relation mismatch',{pure:({hero})=>{delete hero(85).stage2SkillReference;}}],
 ['10','[AWAKEN_STAGE2_GEOMETRY_SECOND_RELATION] Approved Second65 Stage2 geometry relation mismatch',{pure:({hero})=>{hero(19).stage2SkillReference=structuredClone(hero(85).stage2SkillReference);}}],
 ['11','[AWAKEN_STAGE2_GEOMETRY_SECOND_ENDPOINT] Second65 Stage2 geometry endpoint mismatch',{pure:({hero})=>{hero(85).stage2SkillReference.endpointProvenance='evidence/source/awakening/hero-awakening-references-99240-99287.v1.json#/heroes/0/skillEndpoint';}}],
 ['12','[AWAKEN_STAGE2_GEOMETRY_SECOND_ENDPOINT] Second65 Stage2 geometry endpoint mismatch',{pure:({hero})=>{hero(85).stage2SkillReference.endpointProvenance=hero(101).stage2SkillReference.endpointProvenance;}}],
 ['13','[AWAKEN_STAGE2_GEOMETRY_SECOND_ENDPOINT] Second65 Stage2 geometry endpoint mismatch',{pure:({endpoints})=>{endpoints.get(secondGeometryPaths[0]).heroes[11].skillEndpoint.sourceArrayIndex=2235;}}],
 ['14','[AWAKEN_STAGE2_GEOMETRY_SECOND_OWNERSHIP] Existing geometry owner for 12064',{owner:edit(d=>{d.records[70].skillId=12064;})}],
 ['15','[AWAKEN_STAGE2_GEOMETRY_SECOND_SET] Second65 Stage2 geometry owner ID set or order mismatch',{owner:edit(d=>{[d.records[70],d.records[71]]=[d.records[71],d.records[70]];})}],
 ['16','[AWAKEN_STAGE2_GEOMETRY_SECOND_SET] Second65 Stage2 geometry proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records.pop();})}],
 ['17','[AWAKEN_STAGE2_GEOMETRY_SECOND_SET] Second65 Stage2 geometry proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records[0].heroId=19;})}],
 ['18','[AWAKEN_STAGE2_GEOMETRY_SECOND_LOCATOR] Physical geometry locator mismatch for 12156',{proof:edit(d=>{const r=d.records[0];r.sourceRecordIndex=2235;for(const k of Object.keys(r.fieldLocators))r.fieldLocators[k]=`/2235/${k}`;})}],
 ['19','[AWAKEN_STAGE2_GEOMETRY_SECOND_VALUE] Frozen geometry CDText mismatch for 12156',{proof:edit(d=>{d.records.find(r=>r.heroId===85).rawRecord.CDText='';})}],
 ['20','[AWAKEN_STAGE2_GEOMETRY_SECOND_CANONICAL] Stage2 geometry proof pointer mismatch for 12156',{owner:edit(d=>{d.records[70].provenance=d.records.find(r=>r.skillId===12168).provenance;})}],
 ['21','[AWAKEN_STAGE2_GEOMETRY_SECOND_BYTES] Second65 Stage2 geometry proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[AWAKEN_STAGE2_GEOMETRY_SECOND_BYTES] Second65 Stage2 geometry owner bytes mismatch',{owner:lf}],
 ];
 assert.equal(cases.length,22);
 const ordinaryPaths=[geometryOwner,cooldownOwner,distanceOwner,areaOwner,'canonical/hero-16-ordinary-skills.v1.json'];
 const paths=['canonical/hero-awakening-references.v1.json',...secondGeometryPaths,...ordinaryPaths,...Object.values(files)];
 const inputs=new Map(await Promise.all(paths.map(async p=>[p,await readFile(join(repo,p),'utf8')])));
 const fresh=p=>JSON.parse(inputs.get(p));let direct=0,pure=0;
 for(const [number,reason,mutations] of cases){
  assert.equal(number,String(direct+pure+1).padStart(2,'0'));
  if(mutations.pure){
   const references=fresh(paths[0]),hero=id=>references.records.find(r=>r.heroId===id),endpoints=new Map(secondGeometryPaths.map(p=>[p,fresh(p)]));
   const ordinaryOwners=ordinaryPaths.map(fresh),owner=fresh(files.owner),proof=fresh(files.proof);
   ordinaryOwners.push({...owner,records:owner.records.slice(0,70)});mutations.pure({references,hero,endpoints,ordinaryOwners,owner,proof});
   assert.throws(()=>validateSecondStage2GeometryBindings(references,endpoints,ordinaryOwners,owner,proof),{message:reason},number);pure++;continue;
  }
  const saved=[];try{
   for(const [role,mutate] of Object.entries(mutations)){const path=join(repo,files[role]),original=inputs.get(files[role]),next=mutate(original);assert.notEqual(next,original,number);saved.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next);}
   const result=run();assert.equal(result.status,1,number);assert.equal(result.stderr.split('\n').find(l=>l.startsWith('Error: ')),'Error: '+reason,number);direct++;
  }finally{for(const [path,original] of saved)await writeFile(path,original);}
 }
 assert.equal(direct,17);assert.equal(pure,5);assert.equal(direct+pure,22);
 console.log('NORMAL Stage2 awakening Skill geometry second65 tests: PASS (17 CLI negatives; 5 pure negatives)');
}

const thirdGeometryPaths = ["evidence/source/awakening/hero-awakening-references-127-99189.v1.json", "evidence/source/awakening/hero-awakening-references-99190-99239.v1.json"];
async function testThirdStage2Geometry() {
 const files={owner:stage2GeometryOwner,proof:thirdGeometryProof,pilot:secondGeometryProof};
 const edit=f=>s=>{const d=JSON.parse(s);f(d);return JSON.stringify(d,null,2)+'\n';};
 const remove=()=>null,lf=s=>s+'\n';
 const pilot=s=>{const d=JSON.parse(s);d.scope='NORMAL stage2 awakening skill CDText DistanceText RangeText pilot, first65 and second65 Heroes';d.records=d.records.slice(0,135);return JSON.stringify(d,null,2)+'\n';};
 const cases=[
 ['01','[AWAKEN_STAGE2_GEOMETRY_SECOND_BYTES] Second65 Stage2 geometry proof bytes mismatch',{pilot:lf,proof:remove}],
 ['02','[AWAKEN_STAGE2_GEOMETRY_SECOND_BYTES] Second65 Stage2 geometry owner bytes mismatch',{owner:edit(d=>{const r=d.records[70],id=r.skillId;delete r.skillId;r.skillId=id;}),proof:remove}],
 ['03','[AWAKEN_STAGE2_GEOMETRY_THIRD_SCOPE] Third65 Stage2 geometry owner scope mismatch',{owner:pilot,proof:remove}],
 ['04','[AWAKEN_STAGE2_GEOMETRY_THIRD_LOAD] Third65 Stage2 geometry proof file missing',{proof:remove}],
 ['05','[AWAKEN_STAGE2_GEOMETRY_THIRD_LOAD] Third65 Stage2 geometry proof JSON invalid',{proof:()=>'{'}],
 ['06','[AWAKEN_STAGE2_GEOMETRY_THIRD_SCHEMA] Third65 Stage2 geometry owner schema mismatch',{owner:edit(d=>{d.extra=1;})}],
 ['07','[AWAKEN_STAGE2_GEOMETRY_THIRD_SCHEMA] Third65 Stage2 geometry proof schema mismatch',{proof:edit(d=>{d.records[0].rawRecord.TypeText='x';})}],
 ['08','[AWAKEN_STAGE2_GEOMETRY_THIRD_SOURCE] Frozen Third65 Stage2 geometry source pin mismatch',{proof:edit(d=>{d.source.ref='main';})}],
 ['09','[AWAKEN_STAGE2_GEOMETRY_THIRD_RELATION] Approved Third65 Stage2 geometry relation mismatch',{pure:({hero})=>{delete hero(99167).stage2SkillReference;}}],
 ['10','[AWAKEN_STAGE2_GEOMETRY_THIRD_RELATION] Approved Third65 Stage2 geometry relation mismatch',{pure:({hero})=>{hero(19).stage2SkillReference=structuredClone(hero(99167).stage2SkillReference);}}],
 ['11','[AWAKEN_STAGE2_GEOMETRY_THIRD_ENDPOINT] Third65 Stage2 geometry endpoint mismatch',{pure:({hero})=>{hero(99167).stage2SkillReference.endpointProvenance='evidence/source/awakening/hero-awakening-references-99240-99287.v1.json#/heroes/0/skillEndpoint';}}],
 ['12','[AWAKEN_STAGE2_GEOMETRY_THIRD_ENDPOINT] Third65 Stage2 geometry endpoint mismatch',{pure:({hero})=>{hero(99167).stage2SkillReference.endpointProvenance=hero(99174).stage2SkillReference.endpointProvenance;}}],
 ['13','[AWAKEN_STAGE2_GEOMETRY_THIRD_ENDPOINT] Third65 Stage2 geometry endpoint mismatch',{pure:({endpoints})=>{endpoints.get(thirdGeometryPaths[0]).heroes[27].skillEndpoint.sourceArrayIndex=2602;}}],
 ['14','[AWAKEN_STAGE2_GEOMETRY_THIRD_OWNERSHIP] Existing geometry owner for 12156',{owner:edit(d=>{d.records[135].skillId=12156;})}],
 ['15','[AWAKEN_STAGE2_GEOMETRY_THIRD_SET] Third65 Stage2 geometry owner ID set or order mismatch',{owner:edit(d=>{[d.records[135],d.records[136]]=[d.records[136],d.records[135]];})}],
 ['16','[AWAKEN_STAGE2_GEOMETRY_THIRD_SET] Third65 Stage2 geometry proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records.pop();})}],
 ['17','[AWAKEN_STAGE2_GEOMETRY_THIRD_SET] Third65 Stage2 geometry proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records.find(r=>r.heroId===99167).heroId=19;})}],
 ['18','[AWAKEN_STAGE2_GEOMETRY_THIRD_LOCATOR] Physical geometry locator mismatch for 12407',{proof:edit(d=>{const r=d.records.find(r=>r.heroId===99167);r.sourceRecordIndex=2602;for(const k of Object.keys(r.fieldLocators))r.fieldLocators[k]=`/2602/${k}`;})}],
 ['19','[AWAKEN_STAGE2_GEOMETRY_THIRD_VALUE] Frozen geometry CDText mismatch for 12407',{proof:edit(d=>{d.records.find(r=>r.heroId===99167).rawRecord.CDText='';})}],
 ['20','[AWAKEN_STAGE2_GEOMETRY_THIRD_CANONICAL] Stage2 geometry proof pointer mismatch for 12407',{owner:edit(d=>{d.records.find(r=>r.skillId===12407).provenance=d.records.find(r=>r.skillId===12440).provenance;})}],
 ['21','[AWAKEN_STAGE2_GEOMETRY_THIRD_BYTES] Third65 Stage2 geometry proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[AWAKEN_STAGE2_GEOMETRY_THIRD_BYTES] Third65 Stage2 geometry owner bytes mismatch',{owner:lf}],
 ];
 assert.equal(cases.length,22);
 const ordinaryPaths=[geometryOwner,cooldownOwner,distanceOwner,areaOwner,'canonical/hero-16-ordinary-skills.v1.json'];
 const paths=['canonical/hero-awakening-references.v1.json',...thirdGeometryPaths,...ordinaryPaths,...Object.values(files)];
 const inputs=new Map(await Promise.all(paths.map(async p=>[p,await readFile(join(repo,p),'utf8')])));
 const fresh=p=>JSON.parse(inputs.get(p));let direct=0,pure=0;
 for(const [number,reason,mutations] of cases){
  assert.equal(number,String(direct+pure+1).padStart(2,'0'));
  if(mutations.pure){
   const references=fresh(paths[0]),hero=id=>references.records.find(r=>r.heroId===id),endpoints=new Map(thirdGeometryPaths.map(p=>[p,fresh(p)]));
   const ordinaryOwners=ordinaryPaths.map(fresh),owner=fresh(files.owner),proof=fresh(files.proof);
   ordinaryOwners.push({...owner,records:owner.records.slice(0,135)});mutations.pure({references,hero,endpoints,ordinaryOwners,owner,proof});
   assert.throws(()=>validateThirdStage2GeometryBindings(references,endpoints,ordinaryOwners,owner,proof),{message:reason},number);pure++;continue;
  }
  const saved=[];try{
   for(const [role,mutate] of Object.entries(mutations)){const path=join(repo,files[role]),original=inputs.get(files[role]),next=mutate(original);assert.notEqual(next,original,number);saved.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next);}
   const result=run();assert.equal(result.status,1,number);assert.equal(result.stderr.split('\n').find(l=>l.startsWith('Error: ')),'Error: '+reason,number);direct++;
  }finally{for(const [path,original] of saved)await writeFile(path,original);}
 }
 assert.equal(direct,17);assert.equal(pure,5);assert.equal(direct+pure,22);
 console.log('NORMAL Stage2 awakening Skill geometry third65 tests: PASS (17 CLI negatives; 5 pure negatives)');
}

const finalAwakeningGeometryPaths = ["evidence/source/awakening/hero-awakening-references-99190-99239.v1.json", "evidence/source/awakening/hero-awakening-references-99240-99287.v1.json"];
async function testFinalAwakeningGeometry() {
 const files={owner:stage2GeometryOwner,proof:finalAwakeningGeometryProof,pilot:thirdGeometryProof};
 const edit=f=>s=>{const d=JSON.parse(s);f(d);return JSON.stringify(d,null,2)+'\n';};
 const remove=()=>null,lf=s=>s+'\n';
 const pilot=s=>{const d=JSON.parse(s);d.scope='NORMAL stage2 awakening skill CDText DistanceText RangeText pilot and three 65 Hero batches';d.records=d.records.slice(0,200);return JSON.stringify(d,null,2)+'\n';};
 const cases=[
 ['01','[AWAKEN_STAGE2_GEOMETRY_THIRD_BYTES] Third65 Stage2 geometry proof bytes mismatch',{pilot:lf,proof:remove}],
 ['02','[AWAKEN_STAGE2_GEOMETRY_THIRD_BYTES] Third65 Stage2 geometry owner bytes mismatch',{owner:edit(d=>{const r=d.records.find(r=>r.skillId===12658),id=r.skillId;delete r.skillId;r.skillId=id;}),proof:remove}],
 ['03','[AWAKEN_STAGE2_GEOMETRY_FINAL_SCOPE] Final57 Stage2 geometry owner scope mismatch',{owner:pilot,proof:remove}],
 ['04','[AWAKEN_STAGE2_GEOMETRY_FINAL_LOAD] Final57 Stage2 geometry proof file missing',{proof:remove}],
 ['05','[AWAKEN_STAGE2_GEOMETRY_FINAL_LOAD] Final57 Stage2 geometry proof JSON invalid',{proof:()=>'{'}],
 ['06','[AWAKEN_STAGE2_GEOMETRY_FINAL_SCHEMA] Final57 Stage2 geometry owner schema mismatch',{owner:edit(d=>{d.extra=1;})}],
 ['07','[AWAKEN_STAGE2_GEOMETRY_FINAL_SCHEMA] Final57 Stage2 geometry proof schema mismatch',{proof:edit(d=>{d.records[0].rawRecord.TypeText='x';})}],
 ['08','[AWAKEN_STAGE2_GEOMETRY_FINAL_SOURCE] Frozen Final57 Stage2 geometry source pin mismatch',{proof:edit(d=>{d.source.ref='main';})}],
 ['09','[AWAKEN_STAGE2_GEOMETRY_FINAL_RELATION] Approved Final57 Stage2 geometry relation mismatch',{pure:({hero})=>{delete hero(99231).stage2SkillReference;}}],
 ['10','[AWAKEN_STAGE2_GEOMETRY_FINAL_RELATION] Approved Final57 Stage2 geometry relation mismatch',{pure:({hero})=>{hero(19).stage2SkillReference=structuredClone(hero(99231).stage2SkillReference);}}],
 ['11','[AWAKEN_STAGE2_GEOMETRY_FINAL_ENDPOINT] Final57 Stage2 geometry endpoint mismatch',{pure:({hero})=>{hero(99231).stage2SkillReference.endpointProvenance='evidence/source/awakening/hero-awakening-references-127-99189.v1.json#/heroes/0/skillEndpoint';}}],
 ['12','[AWAKEN_STAGE2_GEOMETRY_FINAL_ENDPOINT] Final57 Stage2 geometry endpoint mismatch',{pure:({hero})=>{hero(99231).stage2SkillReference.endpointProvenance=hero(99232).stage2SkillReference.endpointProvenance;}}],
 ['13','[AWAKEN_STAGE2_GEOMETRY_FINAL_ENDPOINT] Final57 Stage2 geometry endpoint mismatch',{pure:({endpoints})=>{endpoints.get(finalAwakeningGeometryPaths[0]).heroes[41].skillEndpoint.sourceArrayIndex=3161;}}],
 ['14','[AWAKEN_STAGE2_GEOMETRY_FINAL_OWNERSHIP] Existing geometry owner for 12658',{owner:edit(d=>{d.records[200].skillId=12658;})}],
 ['15','[AWAKEN_STAGE2_GEOMETRY_FINAL_SET] Final57 Stage2 geometry owner ID set or order mismatch',{owner:edit(d=>{[d.records[200],d.records[201]]=[d.records[201],d.records[200]];})}],
 ['16','[AWAKEN_STAGE2_GEOMETRY_FINAL_SET] Final57 Stage2 geometry proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records.pop();})}],
 ['17','[AWAKEN_STAGE2_GEOMETRY_FINAL_SET] Final57 Stage2 geometry proof Hero or Skill set or order mismatch',{proof:edit(d=>{d.records.find(r=>r.heroId===99231).heroId=19;})}],
 ['18','[AWAKEN_STAGE2_GEOMETRY_FINAL_LOCATOR] Physical geometry locator mismatch for 12655',{proof:edit(d=>{const r=d.records.find(r=>r.heroId===99231);r.sourceRecordIndex=3161;for(const k of Object.keys(r.fieldLocators))r.fieldLocators[k]=`/3161/${k}`;})}],
 ['19','[AWAKEN_STAGE2_GEOMETRY_FINAL_VALUE] Frozen geometry CDText mismatch for 12655',{proof:edit(d=>{d.records.find(r=>r.heroId===99231).rawRecord.CDText='';})}],
 ['20','[AWAKEN_STAGE2_GEOMETRY_FINAL_CANONICAL] Stage2 geometry proof pointer mismatch for 12655',{owner:edit(d=>{d.records.find(r=>r.skillId===12655).provenance=d.records.find(r=>r.skillId===13111).provenance;})}],
 ['21','[AWAKEN_STAGE2_GEOMETRY_FINAL_BYTES] Final57 Stage2 geometry proof bytes mismatch',{proof:lf,owner:lf}],
 ['22','[AWAKEN_STAGE2_GEOMETRY_FINAL_BYTES] Final57 Stage2 geometry owner bytes mismatch',{owner:lf}],
 ];
 assert.equal(cases.length,22);
 const ordinaryPaths=[geometryOwner,cooldownOwner,distanceOwner,areaOwner,'canonical/hero-16-ordinary-skills.v1.json'];
 const paths=['canonical/hero-awakening-references.v1.json',...finalAwakeningGeometryPaths,...ordinaryPaths,...Object.values(files)];
 const inputs=new Map(await Promise.all(paths.map(async p=>[p,await readFile(join(repo,p),'utf8')])));
 const fresh=p=>JSON.parse(inputs.get(p));let direct=0,pure=0;
 for(const [number,reason,mutations] of cases){
  assert.equal(number,String(direct+pure+1).padStart(2,'0'));
  if(mutations.pure){
   const references=fresh(paths[0]),hero=id=>references.records.find(r=>r.heroId===id),endpoints=new Map(finalAwakeningGeometryPaths.map(p=>[p,fresh(p)]));
   const ordinaryOwners=ordinaryPaths.map(fresh),owner=fresh(files.owner),proof=fresh(files.proof);
   ordinaryOwners.push({...owner,records:owner.records.slice(0,200)});mutations.pure({references,hero,endpoints,ordinaryOwners,owner,proof});
   assert.throws(()=>validateFinalAwakeningGeometryBindings(references,endpoints,ordinaryOwners,owner,proof),{message:reason},number);pure++;continue;
  }
  const saved=[];try{
   for(const [role,mutate] of Object.entries(mutations)){const path=join(repo,files[role]),original=inputs.get(files[role]),next=mutate(original);assert.notEqual(next,original,number);saved.push([path,original]);if(next===null)await rm(path);else await writeFile(path,next);}
   const result=run();assert.equal(result.status,1,number);assert.equal(result.stderr.split('\n').find(l=>l.startsWith('Error: ')),'Error: '+reason,number);direct++;
  }finally{for(const [path,original] of saved)await writeFile(path,original);}
 }
 assert.equal(direct,17);assert.equal(pure,5);assert.equal(direct+pure,22);
 console.log('NORMAL Stage2 awakening Skill geometry final57 tests: PASS (17 CLI negatives; 5 pure negatives)');
}

async function testStage2Geometry() {
  const files = { owner: stage2GeometryOwner, proof: stage2GeometryProof };
  const edit = mutate => original => {
    const doc = JSON.parse(original);
    mutate(doc);
    return JSON.stringify(doc, null, 2) + '\n';
  };
  const remove = () => null;
  const lf = original => original + '\n';
  const cases = [
    ['01', '[AWAKEN_STAGE2_GEOMETRY_LOAD] Stage2 geometry owner file missing', { owner: remove }],
    ['02', '[AWAKEN_STAGE2_GEOMETRY_LOAD] Stage2 geometry proof file missing', { proof: remove }],
    ['03', '[AWAKEN_STAGE2_GEOMETRY_LOAD] Stage2 geometry proof JSON invalid', { proof: () => '{' }],
    ['04', '[AWAKEN_STAGE2_GEOMETRY_SCHEMA] Stage2 geometry owner schema mismatch', {
      owner: edit(doc => { doc.extra = 1; }),
    }],
    ['05', '[AWAKEN_STAGE2_GEOMETRY_SCHEMA] Stage2 geometry proof schema mismatch', {
      proof: edit(doc => { doc.records[0].rawRecord.SkillCost = 1; }),
    }],
    ['06', '[AWAKEN_STAGE2_GEOMETRY_SOURCE] Frozen Stage2 geometry source pin mismatch', {
      proof: edit(doc => { doc.source.ref = 'main'; }),
    }],
    ['07', '[AWAKEN_STAGE2_GEOMETRY_RELATION] Approved Stage2 geometry relation mismatch', {
      pure: ({ references, hero }) => { references.records.push(structuredClone(hero(3))); },
    }],
    ['08', '[AWAKEN_STAGE2_GEOMETRY_RELATION] Approved Stage2 geometry relation mismatch', {
      pure: ({ hero }) => { hero(19).stage2SkillReference = structuredClone(hero(3).stage2SkillReference); },
    }],
    ['09', '[AWAKEN_STAGE2_GEOMETRY_RELATION] Approved Stage2 geometry relation mismatch', {
      pure: ({ hero }) => { hero(3).stage2SkillReference.sourceField = 'Awaken1LevelID'; },
    }],
    ['10', '[AWAKEN_STAGE2_GEOMETRY_ENDPOINT] Stage2 geometry endpoint mismatch', {
      pure: ({ hero }) => {
        const ref = hero(3).stage2SkillReference;
        ref.endpointProvenance = ref.endpointProvenance.replace(stage2EndpointPaths[0],
          'evidence/source/awakening/hero-awakening-references-99240-99287.v1.json');
      },
    }],
    ['11', '[AWAKEN_STAGE2_GEOMETRY_ENDPOINT] Stage2 geometry endpoint mismatch', {
      pure: ({ hero }) => { hero(3).stage2SkillReference.endpointProvenance = hero(5).stage2SkillReference.endpointProvenance; },
    }],
    ['12', '[AWAKEN_STAGE2_GEOMETRY_ENDPOINT] Stage2 geometry endpoint mismatch', {
      pure: ({ endpoints }) => { endpoints.get(stage2EndpointPaths[0]).heroes[1].skillEndpoint.sourceArrayIndex = 1788; },
    }],
    ['13', '[AWAKEN_STAGE2_GEOMETRY_OWNERSHIP] Existing geometry owner for 12300', {
      pure: ({ ordinaryOwners, owner }) => {
        ordinaryOwners[0].records[0].skillId = 12300;
        owner.records.pop();
      },
    }],
    ['14', '[AWAKEN_STAGE2_GEOMETRY_SET] Stage2 geometry proof Hero or Skill set or order mismatch', {
      proof: edit(({ records }) => { [records[0], records[1]] = [records[1], records[0]]; }),
    }],
    ['15', '[AWAKEN_STAGE2_GEOMETRY_SET] Stage2 geometry owner ID set or order mismatch', {
      owner: edit(doc => { doc.records.pop(); }),
    }],
    ['16', '[AWAKEN_STAGE2_GEOMETRY_SET] Stage2 geometry proof Hero or Skill set or order mismatch', {
      proof: edit(doc => { doc.records[0].heroId = 19; }),
    }],
    ['17', '[AWAKEN_STAGE2_GEOMETRY_LOCATOR] Physical geometry locator mismatch for 12300', {
      proof: edit(doc => {
        const row = doc.records[0];
        row.sourceRecordIndex = 1788;
        for (const key of Object.keys(row.fieldLocators)) row.fieldLocators[key] = `/1788/${key}`;
      }),
    }],
    ['18', '[AWAKEN_STAGE2_GEOMETRY_LOCATOR] Physical geometry locator mismatch for 12078', {
      proof: edit(doc => {
        const fields = doc.records[2].fieldLocators;
        [fields.DistanceText, fields.RangeText] = [fields.RangeText, fields.DistanceText];
      }),
    }],
    ['19', '[AWAKEN_STAGE2_GEOMETRY_VALUE] Frozen geometry CDText mismatch for 12300', {
      proof: edit(doc => { doc.records[0].rawRecord.CDText = 3; }),
    }],
    ['20', '[AWAKEN_STAGE2_GEOMETRY_VALUE] Frozen geometry DistanceText mismatch for 12078', {
      proof: edit(doc => {
        const raw = doc.records[2].rawRecord;
        [raw.DistanceText, raw.RangeText] = [raw.RangeText, raw.DistanceText];
      }),
    }],
    ['21', '[AWAKEN_STAGE2_GEOMETRY_CANONICAL] Canonical geometry RangeText mismatch for 12300', {
      owner: edit(doc => { doc.records[0].RangeText = '-'; }),
    }],
    ['22', '[AWAKEN_STAGE2_GEOMETRY_CANONICAL] Stage2 geometry proof pointer mismatch for 12300', {
      owner: edit(doc => { doc.records[0].provenance = doc.records[2].provenance; }),
    }],
    ['23', '[AWAKEN_STAGE2_GEOMETRY_BYTES] Stage2 geometry proof bytes mismatch', { owner: lf, proof: lf }],
    ['24', '[AWAKEN_STAGE2_GEOMETRY_BYTES] Stage2 geometry owner bytes mismatch', { owner: lf }],
  ];
  assert.equal(cases.length, 24);
  const ordinaryPaths = [geometryOwner, cooldownOwner, distanceOwner, areaOwner, 'canonical/hero-16-ordinary-skills.v1.json'];
  const inputs = new Map(await Promise.all([
    'canonical/hero-awakening-references.v1.json', ...stage2EndpointPaths, ...ordinaryPaths, ...Object.values(files),
  ].map(async path => [path, await readFile(join(repo, path), 'utf8')])));
  const fresh = path => JSON.parse(inputs.get(path));
  let directCount = 0, pureCount = 0;
  for (const [number, reason, mutations] of cases) {
    assert.equal(number, String(directCount + pureCount + 1).padStart(2, '0'));
    if (mutations.pure) {
      const references = fresh('canonical/hero-awakening-references.v1.json');
      const hero = id => references.records.find(row => row.heroId === id);
      const endpoints = new Map(stage2EndpointPaths.map(path => [path, fresh(path)]));
      const ordinaryOwners = ordinaryPaths.map(fresh);
      const owner = fresh(files.owner);
      const proof = fresh(files.proof);
      mutations.pure({ references, hero, endpoints, ordinaryOwners, owner });
      assert.throws(() => validateStage2GeometryBindings(references, endpoints, ordinaryOwners, owner, proof),
        { message: reason }, number);
      pureCount++;
      continue;
    }
    const saved = [];
    try {
      for (const [role, mutate] of Object.entries(mutations)) {
        const path = join(repo, files[role]);
        const original = inputs.get(files[role]);
        const next = mutate(original);
        assert.notEqual(next, original, number);
        saved.push([path, original]);
        if (next === null) await rm(path);
        else await writeFile(path, next);
      }
      const result = run();
      assert.equal(result.status, 1, number);
      assert.equal(result.stderr.split('\n').find(line => line.startsWith('Error: ')), 'Error: ' + reason, number);
      directCount++;
    } finally {
      for (const [path, original] of saved) await writeFile(path, original);
    }
  }
  assert.equal(directCount, 17);
  assert.equal(pureCount, 7);
  assert.equal(directCount + pureCount, 24);
  console.log(`NORMAL Stage2 awakening Skill geometry tests: PASS (${directCount} CLI negatives; ${pureCount} pure negatives)`);
}

const thirdScope = "NORMAL job-level acquired ordinary CDText DistanceText RangeText pilot and three 65 Hero batches";
const secondScope = "NORMAL job-level acquired ordinary CDText DistanceText RangeText pilot and two 65 Hero batches";
const firstScope = "NORMAL job-level acquired ordinary CDText DistanceText RangeText pilot and first 65 Heroes";
const pilotScope = 'NORMAL job-level acquired ordinary CDText DistanceText RangeText pilot, Heroes 3–7';
try {
  const baseline = run();
  assert.deepEqual(baseline.stdout.split('\n').filter(line => line.startsWith('NORMAL Stage2 awakening Skill geometry:')),
    ['NORMAL Stage2 awakening Skill geometry: PASS (5 Heroes; 5 new IDs; 15 new literals)']);
  assert.ok(baseline.stdout.includes('NORMAL Stage2 awakening Skill geometry final57: PASS (57 Heroes; 57 new IDs; 171 new literals; total 257 Heroes)\n'));
  assert.ok(baseline.stdout.includes('NORMAL Stage2 awakening Skill geometry third65: PASS (65 Heroes; 65 new IDs; 195 new literals; total 200 Heroes)\n'));
  assert.ok(baseline.stdout.includes('NORMAL Stage2 awakening Skill geometry second65: PASS (65 Heroes; 65 new IDs; 195 new literals; total 135 Heroes)\n'));
  assert.ok(baseline.stdout.includes('NORMAL Stage2 awakening Skill geometry first65: PASS (65 Heroes; 65 new IDs; 195 new literals; total 70 Heroes)\n'));
  assert.ok(baseline.stdout.includes('NORMAL Stage2 awakening Skill TypeText final57: PASS (57 Heroes; 57 new IDs; total 257 Heroes)\n'));
  assert.ok(baseline.stdout.includes('NORMAL Stage2 awakening Skill TypeText third65: PASS (65 Heroes; 65 new IDs; total 200 Heroes)\n'));
  assert.ok(baseline.stdout.includes('NORMAL Stage2 awakening Skill TypeText second65: PASS (65 Heroes; 65 new IDs; total 135 Heroes)\n'));
  assert.ok(baseline.stdout.includes('NORMAL Stage2 awakening Skill TypeText first65: PASS (65 Heroes; 65 new IDs; total 70 Heroes)\n'));
  assert.deepEqual(baseline.stdout.split('\n').filter(line => line.startsWith('NORMAL Stage2 awakening Skill TypeText:')),
    ['NORMAL Stage2 awakening Skill TypeText: PASS (5 Heroes; 5 new IDs)']);
  assert.ok(baseline.stdout.includes('NORMAL acquired Skill TypeText final65: PASS (421 relations; 132 new IDs; 100 reused IDs; total 265 Heroes; 1895 relations)\n'));
  assert.ok(baseline.stdout.includes('NORMAL acquired Skill TypeText third65: PASS (461 relations; 132 new IDs; 120 reused IDs)\n'));
  assert.ok(baseline.stdout.includes('NORMAL acquired Skill TypeText second65: PASS (477 relations; 169 new IDs; 119 reused IDs)\n'));
  assert.ok(baseline.stdout.includes('NORMAL acquired Skill TypeText first65: PASS (496 relations; 190 new IDs; 40 reused IDs)\n'));
  assert.deepEqual(baseline.stdout.split('\n').filter(line => line.startsWith('NORMAL acquired Skill TypeText:')),
    ['NORMAL acquired Skill TypeText: PASS (40 relations; 38 new IDs; 2 reused IDs)']);
  assert.ok(baseline.stdout.includes('NORMAL acquired Skill geometry first65: PASS (496 relations; 190 new IDs; 570 new literals; 40 reused IDs)\n'));
  assert.ok(baseline.stdout.includes('NORMAL acquired Skill geometry second65: PASS (477 relations; 169 new IDs; 507 new literals; 119 reused IDs)\n'));
  assert.ok(baseline.stdout.includes('NORMAL acquired Skill geometry third65: PASS (461 relations; 132 new IDs; 396 new literals; 120 reused IDs)\n'));
  assert.ok(baseline.stdout.includes('NORMAL acquired Skill geometry final65: PASS (421 relations; 132 new IDs; 396 new literals; 100 reused IDs; total 265 Heroes; 1895 relations)\n'));
  assert.deepEqual(baseline.stdout.split('\n').filter(line => line.startsWith('NORMAL acquired Skill geometry:')),
    ['NORMAL acquired Skill geometry: PASS (40 relations; 38 new IDs; 114 new literals; 2 reused IDs)']);
  assertPass(baseline, 'normal 124-record fixture');
  assert.ok(baseline.stdout.includes('NORMAL acquired SkillCost final65: PASS (421 relations; 132 new; 100 reused IDs; total 265 Heroes; 1895 relations)\n'));
  assert.equal(baseline.stderr, '');
  assert.deepEqual(baseline.stdout.split('\n').filter(line => line.startsWith('NORMAL acquired SkillCost:')),
    ['NORMAL acquired SkillCost: PASS (40 relations; 38 new; 2 reused)']);
  assert.match(baseline.stdout, /ordinary SkillCost validation: PASS \(9 exact source-native rows\)/);
  assert.match(baseline.stdout, /ordinary CDText validation: PASS \(9 exact source-native strings\)/);
  assert.match(baseline.stdout, /ordinary DistanceText validation: PASS \(9 exact source-native strings\)/);
  assert.match(baseline.stdout, /ordinary RangeText validation: PASS \(9 exact source-native strings\)/);
  assert.match(baseline.stdout, /ordinary TypeText validation: PASS \(9 exact source-native strings\)/);
  await mutateJson(typeEvidence, (x) => { x.records.pop(); }, 'partial TypeText evidence', /HERO15_TYPE_SCOPE/);
  await mutateJson(typeOwner, (x) => { x.records.pop(); }, 'partial TypeText admission', /HERO15_TYPE_SCOPE/);
  await mutateJson(typeEvidence, (x) => {
    x.records[1].sourceRecordIndex = 1917;
    x.records[1].fieldLocator = '/1917/TypeText';
  }, 'same-text different TypeText record', /HERO15_TYPE_RECORD/);
  for (const id of [10805, 12350]) {
    await mutateJson(typeEvidence, (x) => { x.records[1].rawRecord.ID = id; }, `incorrect TypeText ID ${id}`, /HERO15_TYPE_RECORD/);
  }
  await mutateJson(typeEvidence, (x) => { delete x.records[0].rawRecord.TypeText; }, 'missing TypeText', /HERO15_TYPE_RECORD/);
  for (const value of ['', null, 0, '0', '主动', '[治疗]', '治疗 ', '支援']) {
    await mutateJson(typeEvidence, (x) => { x.records[0].rawRecord.TypeText = value; }, `invalid TypeText ${JSON.stringify(value)}`, /HERO15_TYPE_RECORD/);
  }
  for (const [field, value] of [['SkillType', 5], ['Desc', '[治疗]']]) {
    await mutateJson(typeEvidence, (x) => {
      x.records[0].fieldLocator = `/1913/${field}`;
      x.records[0].rawRecord = { ID: 10801, [field]: value };
    }, `${field} substituted for TypeText`, /HERO15_TYPE_RECORD/);
  }
  await mutateJson(typeOwner, (x) => { x.records[0].heroId = 16; }, 'wrong TypeText Hero', /HERO15_TYPE_CANONICAL/);
  await mutateJson(typeOwner, (x) => { x.records[0].skillId = 12350; }, 'wrong TypeText skill', /HERO15_TYPE_CANONICAL/);
  await mutateJson(typeOwner, (x) => { x.records[2].typeText = '治疗'; }, 'same numeric code collapsed to one TypeText', /HERO15_TYPE_CANONICAL/);
  await mutateJson(areaEvidence, (x) => { x.records.pop(); }, 'partial RangeText evidence', /HERO15_AREA_SCOPE/);
  await mutateJson(areaOwner, (x) => { x.records.pop(); }, 'partial RangeText admission', /HERO15_AREA_SCOPE/);
  await mutateJson(areaEvidence, (x) => { x.records[0].fieldLocator = '/1932/RangeText'; }, 'wrong RangeText locator', /HERO15_AREA_RECORD/);
  await mutateJson(areaEvidence, (x) => { x.records[0].rawRecord.ID = 10816; }, 'duplicate RangeText ID', /HERO15_AREA_RECORD/);
  await mutateJson(areaEvidence, (x) => { delete x.records[0].rawRecord.RangeText; }, 'missing RangeText', /HERO15_AREA_RECORD/);
  for (const value of ['', null, 0, '0格', '1格', '单体 ', '-']) {
    await mutateJson(areaEvidence, (x) => { x.records[0].rawRecord.RangeText = value; }, `invalid RangeText ${JSON.stringify(value)}`, /HERO15_AREA_RECORD/);
  }
  await mutateJson(areaEvidence, (x) => {
    x.records[5].fieldLocator = '/1916/DistanceText';
    x.records[5].rawRecord.DistanceText = x.records[5].rawRecord.RangeText;
    delete x.records[5].rawRecord.RangeText;
  }, 'equal-valued Shield distance substituted for area', /HERO15_AREA_RECORD/);
  await mutateJson(areaEvidence, (x) => { x.records[6].rawRecord.RangeText = '3格'; }, 'Holy Heal distance value substituted for area', /HERO15_AREA_RECORD/);
  await mutateJson(areaOwner, (x) => { x.records[0].heroId = 16; }, 'wrong RangeText Hero', /HERO15_AREA_CANONICAL/);
  await mutateJson(areaOwner, (x) => { x.records[0].skillId = 12350; }, 'wrong RangeText skill ID', /HERO15_AREA_CANONICAL/);
  await mutateJson(distanceEvidence, (x) => { x.records[0].fieldLocator = '/1932/DistanceText'; }, 'wrong DistanceText locator', /HERO15_DISTANCE_RECORD/);
  await mutateJson(distanceEvidence, (x) => { x.records[0].rawRecord.ID = 10816; }, 'duplicate DistanceText ID', /HERO15_DISTANCE_RECORD/);
  await mutateJson(distanceEvidence, (x) => { delete x.records[0].rawRecord.DistanceText; }, 'missing DistanceText', /HERO15_DISTANCE_RECORD/);
  for (const value of ['', null, 0, '0格', '2格 ', '4格']) {
    await mutateJson(distanceEvidence, (x) => { x.records[0].rawRecord.DistanceText = value; }, `invalid DistanceText ${JSON.stringify(value)}`, /HERO15_DISTANCE_RECORD/);
  }
  await mutateJson(distanceEvidence, (x) => {
    x.records[5].fieldLocator = '/1916/RangeText';
    x.records[5].rawRecord.RangeText = x.records[5].rawRecord.DistanceText;
    delete x.records[5].rawRecord.DistanceText;
  }, 'equal-valued Shield area substituted for distance', /HERO15_DISTANCE_RECORD/);
  await mutateJson(distanceEvidence, (x) => { x.records[6].rawRecord.DistanceText = '6格'; }, 'Holy Heal area value substituted for distance', /HERO15_DISTANCE_RECORD/);
  await mutateJson(distanceOwner, (x) => { x.records[0].heroId = 16; }, 'wrong DistanceText Hero', /HERO15_DISTANCE_CANONICAL/);
  await mutateJson(distanceOwner, (x) => { x.records[0].skillId = 12350; }, 'wrong DistanceText skill ID', /HERO15_DISTANCE_CANONICAL/);
  await mutateJson(distanceOwner, (x) => { x.records[7].distanceText = '2格'; }, 'hidden DistanceText changed', /HERO15_DISTANCE_CANONICAL/);
  await mutateJson(cooldownEvidence, (x) => { x.records[1].fieldLocator = '/1917/CDText'; }, 'wrong CDText locator', /HERO15_CD_RECORD/);
  await mutateJson(cooldownEvidence, (x) => { x.records[1].rawRecord.ID = 10805; }, 'duplicate CDText evidence ID', /HERO15_CD_RECORD/);
  await mutateJson(cooldownEvidence, (x) => { delete x.records[1].rawRecord.CDText; }, 'missing CDText', /HERO15_CD_RECORD/);
  for (const cdText of ['', null, 0, '0回合', '2回合 ']) {
    await mutateJson(cooldownEvidence, (x) => { x.records[1].rawRecord.CDText = cdText; }, `wrong raw CDText ${JSON.stringify(cdText)}`, /HERO15_CD_RECORD/);
  }
  await mutateJson(cooldownEvidence, (x) => { x.records[0].rawRecord.CDText = '-'; }, 'merged hidden CDText sentinels', /HERO15_CD_RECORD/);
  await mutateJson(cooldownOwner, (x) => { x.records[0].heroId = 16; }, 'wrong CDText Hero', /HERO15_CD_CANONICAL/);
  await mutateJson(cooldownOwner, (x) => { x.records[1].cdText = '1回合'; }, 'changed Canonical CDText', /HERO15_CD_CANONICAL/);
  await mutateJson(costEvidence, (x) => { x.records[0].fieldLocator = '/1917/SkillCost'; }, 'wrong cost locator', /HERO15_COST_RECORD/);
  await mutateJson(costEvidence, (x) => { x.records[0].rawRecord.ID = 10816; }, 'duplicate cost evidence ID', /HERO15_COST_RECORD/);
  await mutateJson(costEvidence, (x) => { delete x.records[0].rawRecord.SkillCost; }, 'missing cost', /HERO15_COST_RECORD/);
  for (const cost of [null, 0, '1', 1.5, 2]) {
    await mutateJson(costEvidence, (x) => { x.records[0].rawRecord.SkillCost = cost; }, `wrong raw cost ${JSON.stringify(cost)}`, /HERO15_COST_RECORD/);
  }
  await mutateJson(costOwner, (x) => { x.records[0].heroId = 16; }, 'wrong canonical cost Hero', /HERO15_COST_CANONICAL/);
  await mutateJson(costOwner, (x) => { x.records[0].skillId = 12350; }, 'wrong canonical cost ID', /HERO15_COST_CANONICAL/);
  await mutateJson(costOwner, (x) => { x.records[0].skillCost = 2; }, 'changed canonical cost', /HERO15_COST_CANONICAL/);
  await mutateJson('canonical/hero-skill-references.v1.json', (x) => {
    x.records.find((row) => row.heroId === 15 && row.skillId === 10801).heroId = 16;
  }, 'ordinary skill reference differs', /HERO15_COST_SCOPE/);
  const c = 'canonical/skills.v1.json';
  await mutateJson(c, d=>{d.records.find(row=>row.skillId===10418).descriptionCn+='!';},
    '10418 raw identity description', /10418 Skill identity or provenance mismatch/);
  await mutateJson(c, d=>{d.records.find(row=>row.skillId===11819).descriptionCn+='!';},
    '11819 identity description mismatch', /Lance ordinary Skill identity mismatch/);
  await mutateJson('evidence/source/configdata/hero-16-ordinary-skills.v1.json', d=>{
    d.skills.find(row=>row.ID===11819).Desc+='!';
  }, '11819 pinned Desc mismatch', /Lance ordinary Desc hash mismatch/);
  const e = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-6-8-talent-skills.v1.json';
  const se = 'evidence/source/configdata/ConfigDataSkillInfo.records-soldier-skill-targets-30.v1.json';
  const t = 'canonical/hero-talent-star-skills.v1.json';
  const h15 = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-talent-skills.v1.json';
  const g15 = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json';
  const f15 = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-fetter-skills.v1.json';
  const a15 = 'evidence/source/configdata/ConfigDataSkillInfo.record-12350-awakening-skill.v1.json';
  const hf15 = 'evidence/source/configdata/ConfigDataSkillInfo.record-70461-hero-15-heart-fetter-skill.v1.json';
  const hf15Lv10 = 'evidence/source/configdata/ConfigDataSkillInfo.record-70110-hero-15-heart-fetter-skill.v1.json';
  const heartConditions = 'evidence/source/bonds/hero15-heart-fetter-raw-conditions.v1.json';
  const fr = 'evidence/source/bonds/hero15-fetter-skill-references.v1.json';
  const fc = 'canonical/hero-fetter-skill-references.v1.json';
  await mutateJson(c, (v) => { v.records.pop(); }, 'missing Skill', /\[CANONICAL\]/);
  await mutateJson(c, (v) => { v.records.push({ ...v.records[0], skillId: 99999 }); }, 'unapproved Skill ID', /\[CANONICAL\]/);
  await mutateJson(c, (v) => { v.records[1].skillId = v.records[0].skillId; }, 'duplicate Skill ID', /\[CANONICAL\]/);
  await mutateJson(c, (v) => { v.records[0].nameCn = '改名'; }, 'wrong source Name', /\[CANONICAL\]/);
  await mutateJson(c, (v) => { v.records[0].descriptionCn += '改'; }, 'wrong source Desc', /\[CANONICAL\]/);
  await mutateJson(c, (v) => { v.records[0].provenance.description = 'evidence/source/other.json'; }, 'invalid field provenance', /\[PROVENANCE\]/);
  await mutateJson(c, (v) => { v.records[0].nameKo = '추정 번역'; }, 'unreviewed Korean localization', /\[SCHEMA\]/);
  await mutateJson(c, (v) => { v.records[0].effectFormula = 'guessed'; }, 'unadmitted combat formula', /\[SCHEMA\]/);
  await mutateJson(c, (v) => { v.records[12].nameCn = '변조'; }, 'new source Name changed', /\[CANONICAL\]/);
  await mutateJson(c, (v) => { v.records[12].descriptionCn += '变'; }, 'new source Desc changed', /\[CANONICAL\]/);
  await mutateJson(c, (v) => { v.records[12].skillId = String(v.records[12].skillId); }, 'new identity ID type changed', /\[CANONICAL\]/);
  await mutateJson(c, (v) => { v.records[12].provenance.name = `${se}#ID=60666/Desc`; }, 'new field locator changed', /\[PROVENANCE\]/);
  await mutateJson(c, (v) => { v.records[12].gameLevel = 1; }, 'unadmitted game level meaning', /\[SCHEMA\]/);
  await mutateJson(c, (v) => { v.records[12].soldierRelation = 115; }, 'unadmitted Soldier relation', /\[SCHEMA\]/);
  await mutateJson(c, (v) => { v.records[12].trainingTechSkillId = 65110; }, 'unadmitted TrainingTech join', /\[SCHEMA\]/);
  await mutateJson(se, (v) => { v.records[0].rawRecord.Name = '변조'; }, 'new evidence Name differs from canonical', /\[CANONICAL\]/);
  await mutateJson(se, (v) => { v.records.pop(); }, 'new evidence record removed', /\[SOLDIER_EVIDENCE\]/);
  await mutateJson(se, (v) => { v.source.commit = '0'.repeat(40); }, 'new evidence source commit changed', /\[SOLDIER_EVIDENCE\]/);
  await mutateJson(e, (v) => { v.source.gitBlobSha1 = 'wrong'; }, 'wrong source blob pin', /\[SOURCE_PIN\]/);
  await mutateJson(e, (v) => { v.records[0].rawRecord.ID = 3072; }, 'source ID/locator mismatch', /\[SOURCE_RECORDS\]/);
  await mutateJson(e, (v) => { v.records[0].sourceRecordIndex += 1; }, 'wrong index locator', /\[SOURCE_RECORDS\]/);
  await mutateJson(e, (v) => { v.records[0].rawRecord.Desc += '改'; }, 'mutated preserved source field', /\[SOURCE_RECORDS\]/);
  await mutateJson(e, (v) => { v.fieldMeaningContract.gitBlobSha1 = 'wrong'; }, 'wrong field meaning contract pin', /\[FIELD_CONTRACT\]/);
  await mutateJson(e, (v) => { v.claimEvidence.fieldDisplayMeaning = 'A'; }, 'overstated evidence class', /\[EVIDENCE_CLASS\]/);
  await mutateJson(e, (v) => { v.scope.skillIds.push(99999); }, 'out-of-scope ID extension', /\[SCOPE\]/);
  await mutateJson(t, (v) => { v.records = v.records.filter((row) => !(row.heroId === 8 && row.star === 6)); }, 'Talent relation parity regression', /\[TALENT_PARITY\]/);

  await mutateJson(c,v=>{v.records[8].skillId=99998;},'Hero15 ID changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[9].skillId=v.records[8].skillId;},'Hero15 duplicate ID',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records.splice(8,1);},'Hero15 missing ID',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[8].nameCn='改名';},'Hero15 Name changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[11].descriptionCn+='变';},'Hero15 Desc changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[8].provenance.name=h15+'#ID=3212/Desc';},'Hero15 Canonical provenance changed',/\[PROVENANCE\]/);
  await mutateJson(c,v=>{v.records[8].nameKo='미승인';},'Hero15 Korean name unapproved',/\[SCHEMA\]/);
  await mutateJson(c,v=>{v.records[8].effectFormula='guess';},'Hero15 formula unapproved',/\[SCHEMA\]/);
  await mutateJson(c,v=>{v.records[8].heroRelation=15;},'Hero15 relation unapproved',/\[SCHEMA\]/);
  await mutateJson(h15,v=>{v.source.gitBlobSha1='0'.repeat(40);},'Hero15 source blob changed',/\[HERO15_SOURCE_PIN\]/);
  await mutateJson(h15,v=>{v.source.sha256='0'.repeat(64);},'Hero15 source hash changed',/\[HERO15_SOURCE_PIN\]/);
  await mutateJson(h15,v=>{v.source.sourceIndex.recordIndices['3212']=308;},'Hero15 source index changed',/\[HERO15_SOURCE_PIN\]/);
  await mutateJson(h15,v=>{v.records[0].sourceRecordIndex=308;},'Hero15 source row index changed',/\[HERO15_SOURCE_RECORDS\]/);
  await mutateJson(h15,v=>{v.records[0].sourceRecordLocator='bad';},'Hero15 source locator changed',/\[HERO15_SOURCE_RECORDS\]/);
  await mutateJson(h15,v=>{v.records[0].rawRecord.ID=3214;},'Hero15 raw ID changed',/\[HERO15_SOURCE_RECORDS\]/);
  await mutateJson(h15,v=>{v.records[0].rawRecord.Name='改名';},'Hero15 raw Name changed',/\[HERO15_SOURCE_RECORDS\]/);
  await mutateJson(h15,v=>{v.records[0].rawRecord.Desc+='变';},'Hero15 raw Desc changed',/\[HERO15_SOURCE_RECORDS\]/);
  await mutateJson(h15,v=>{v.records[0].fieldProvenance.Desc+='other';},'Hero15 field locator changed',/\[HERO15_PROVENANCE\]/);
  await mutateJson(h15,v=>{v.fieldMeaningContract.gitBlobSha1='wrong';},'Hero15 predecessor meaning pin changed',/\[HERO15_FIELD_CONTRACT\]/);
  await mutateJson(h15,v=>{v.claimEvidence.sourceSha256='A';},'Hero15 hash evidence class overstated',/\[HERO15_EVIDENCE_CLASS\]/);
  await mutateJson(h15,v=>{v.publicationApproval=true;},'Hero15 publication falsely claimed',/\[HERO15_BOUNDARY\]/);
  await mutateJson(c,v=>{v.records[42].skillId=99999;},'Hero15 general Skill ID changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[43].skillId=v.records[42].skillId;},'Hero15 general Skill duplicate',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records.splice(42,1);},'Hero15 general Skill missing',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[42].nameCn+='改';},'Hero15 general Skill Name changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[42].descriptionCn+='改';},'Hero15 general Skill Desc changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[42].provenance.identity='wrong';},'Hero15 general Skill provenance changed',/\[PROVENANCE\]/);
  await mutateJson(c,v=>{v.records[42].heroId=15;},'Hero ID mixed into Skill identity',/\[SCHEMA\]/);
  await mutateJson(g15,v=>{v.source.sha256='0'.repeat(64);},'Hero15 general source hash changed',/\[HERO15_GENERAL_SOURCE_PIN\]/);
  await mutateJson(g15,v=>{v.source.sourceIndex.recordIndices['10801']=1914;},'Hero15 general source index changed',/\[HERO15_GENERAL_SOURCE_PIN\]/);
  await mutateJson(g15,v=>{v.records[0].sourceRecordIndex=1914;},'Hero15 general record index changed',/\[HERO15_GENERAL_SOURCE_RECORDS\]/);
  await mutateJson(g15,v=>{v.records[0].sourceRecordLocator='bad';},'Hero15 general record locator changed',/\[HERO15_GENERAL_SOURCE_RECORDS\]/);
  await mutateJson(g15,v=>{v.records[0].rawRecord.Desc+='改';},'Hero15 general source Desc changed',/\[HERO15_GENERAL_SOURCE_RECORDS\]/);
  await mutateJson(g15,v=>{v.records[0].fieldProvenance.Name+='wrong';},'Hero15 general field provenance changed',/\[HERO15_GENERAL_SOURCE_RECORDS\]/);
  await mutateJson(t,v=>{v.records[8].skillId=3214;},'Hero15 Talent relation regression',/\[TALENT_PARITY\]/);

  await mutateJson(c,v=>{v.records[51].skillId=70002;},'Fetter identity ID changed or duplicate',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[51].nameCn+='改';},'Fetter identity Name changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[51].descriptionCn+='改';},'Fetter identity Desc changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[51].provenance.description+='wrong';},'Fetter identity field provenance changed',/\[PROVENANCE\]/);
  await mutateJson(c,v=>{v.records.splice(51,1);},'Fetter identity omitted',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[51].heroId=15;},'Hero relation mixed into Skill Identity',/\[SCHEMA\]/);
  await mutateJson(c,v=>{v.records[51].acquiredByFetter=true;},'Fetter acquisition semantics added',/\[SCHEMA\]/);
  await mutateJson(c,v=>{v.records[51].skillNameKo='임의 번역';},'Unapproved Korean Skill localization added',/\[SCHEMA\]/);
  await mutateJson(c,v=>{v.scope+=' complete game Skill catalog';},'Canonical scope overclaims complete population',/\[CANONICAL\]/);
  await mutateJson(f15,v=>{v.source.gitBlobSha1='0'.repeat(40);},'Fetter SkillInfo blob pin changed',/\[HERO15_FETTER_SOURCE_PIN\]/);
  await mutateJson(f15,v=>{v.source.commit='0'.repeat(40);},'Fetter SkillInfo commit changed',/\[HERO15_FETTER_SOURCE_PIN\]/);
  await mutateJson(f15,v=>{v.source.sha256='0'.repeat(64);},'Fetter SkillInfo SHA-256 changed',/\[HERO15_FETTER_SOURCE_PIN\]/);
  await mutateJson(f15,v=>{v.records[0].sourceRecordIndex+=1;},'Fetter SkillInfo index mismatches endpoint locator',/\[HERO15_FETTER_SOURCE_RECORDS\]/);
  await mutateJson(f15,v=>{v.records[0].rawRecord.ID=70002;},'Fetter SkillInfo ID mismatches endpoint',/\[HERO15_FETTER_SOURCE_RECORDS\]/);
  await mutateJson(f15,v=>{v.records[0].rawRecord.Name='';},'Fetter SkillInfo empty Name rejected',/\[HERO15_FETTER_SOURCE_RECORDS\]/);
  await mutateJson(f15,v=>{v.records[0].rawRecord.Desc=null;},'Fetter SkillInfo absent/Null Desc rejected',/\[HERO15_FETTER_SOURCE_RECORDS\]/);
  await mutateJson(f15,v=>{v.records[0].rawRecord.Name=v.records[0].rawRecord.Desc;},'Fetter SkillInfo Name/Desc swapped',/\[HERO15_FETTER_SOURCE_RECORDS\]/);
  await mutateJson(f15,v=>{v.records.reverse();},'Fetter source record order changed',/\[HERO15_FETTER_SOURCE_RECORDS\]/);
  await mutateJson(f15,v=>{v.selectionEvidence.identityAdmission='ADMITTED';},'Endpoint Presence promoted to Identity evidence',/\[HERO15_FETTER_SELECTION\]/);
  await mutateJson(f15,v=>{v.claimEvidence.sourceSha256='REUSED_NOT_RECOMPUTED';},'Fetter source SHA-256 claim misreported',/\[HERO15_FETTER_BOUNDARY\]/);
  await mutateJson(fr,v=>{v.skillEndpoints[0].recordIndex+=1;},'Existing Fetter endpoint presence/index changed',/\[HERO15_FETTER_ENDPOINTS\]/);
  await mutateJson(fr,v=>{v.skillEndpoints[0].identityAdmission='ADMITTED';},'Endpoint Evidence identity admission changed',/\[HERO15_FETTER_ENDPOINTS\]/);
  await mutateJson(fc,v=>{v.records.pop();},'Existing Fetter Skill Reference removed',/\[HERO15_FETTER_ENDPOINTS\]/);
  await mutateJson(c,v=>{v.records[51].combatFormula='invented';},'Fetter Skill combat formula added',/\[SCHEMA\]/);
  await mutateJson(c,v=>{v.records[51].unlockCondition='Fetter Lv2';},'Fetter unlock condition added',/\[SCHEMA\]/);

  await mutateJson(c,v=>{v.records = v.records.filter(r=>r.skillId!==12350);},'Awakening Skill 12350 missing',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[105].skillId=12351;},'Awakening Skill ID substituted',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[105].nameCn+='改';},'Awakening Skill Name changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[105].descriptionCn+='改';},'Awakening Skill Desc changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[105].provenance.description+='wrong';},'Awakening Skill provenance changed',/\[PROVENANCE\]|\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[105].unlockRule='guessed';},'Awakening unlock semantic added',/\[SCHEMA\]/);
  await mutateJson(c,v=>{v.scope+=' acquisition behavior';},'Awakening Canonical scope overclaimed',/\[CANONICAL\]/);
  await mutateJson(a15,v=>{v.source.sha256='0'.repeat(64);},'Awakening source hash changed',/\[HERO15_AWAKENING_SOURCE_PIN\]/);
  await mutateJson(a15,v=>{v.source.sourceIndex.recordIndices['12350']=2493;},'Awakening source index changed',/\[HERO15_AWAKENING_SOURCE_PIN\]/);
  await mutateJson(a15,v=>{v.records[0].sourceRecordLocator='bad';},'Awakening record locator changed',/\[HERO15_AWAKENING_SOURCE_RECORDS\]/);
  await mutateJson(a15,v=>{v.records[0].rawRecord.ID=12351;},'Awakening source ID changed',/\[HERO15_AWAKENING_SOURCE_RECORDS\]/);
  await mutateJson(a15,v=>{v.records[0].rawRecord.Name='改名';},'Awakening source Name changed',/\[HERO15_AWAKENING_SOURCE_RECORDS\]/);
  await mutateJson(a15,v=>{v.records[0].rawRecord.Desc+='改';},'Awakening source Desc changed',/\[HERO15_AWAKENING_SOURCE_RECORDS\]/);
  await mutateJson(a15,v=>{v.sourceFieldInventory.pop();},'Awakening source field inventory omission',/\[HERO15_AWAKENING_INVENTORY\]/);
  await mutateJson(a15,v=>{v.admittedFields.push('SkillCost');},'Non-admitted Awakening field promoted',/\[HERO15_AWAKENING_INVENTORY\]/);
  await mutateJson(a15,v=>{v.nonAdmittedFields.pop();},'Awakening non-admitted source field omitted',/\[HERO15_AWAKENING_INVENTORY\]/);
  await mutateJson(a15,v=>{v.publicationApproval=true;},'Awakening identity falsely published',/\[HERO15_AWAKENING_BOUNDARY\]/);
  await mutateJson('canonical/hero-awakening-references.v1.json',v=>{v.records[0].stage2SkillReference.skillId=12351;},'Awakening Reference mismatch',/\[HERO15_AWAKENING_REFERENCE\]/);
  {
    const canonicalPath=join(repo,c), evidencePath=join(repo,a15);
    const canonicalOriginal=await readFile(canonicalPath,'utf8'), evidenceOriginal=await readFile(evidencePath,'utf8');
    try { const cv=JSON.parse(canonicalOriginal), ev=JSON.parse(evidenceOriginal); cv.records[105].descriptionCn+='改';ev.records[0].rawRecord.Desc+='改';await writeFile(canonicalPath,JSON.stringify(cv,null,2)+'\n');await writeFile(evidencePath,JSON.stringify(ev,null,2)+'\n');assertReject(run(),'simultaneous Awakening Evidence/Canonical corruption',/\[HERO15_AWAKENING_SOURCE_RECORDS\]/); }
    finally { await writeFile(canonicalPath,canonicalOriginal);await writeFile(evidencePath,evidenceOriginal); }
  }
  await mutateJson(c,v=>{v.records = v.records.filter(r=>r.skillId!==70461);},'Hero15 Heart Fetter Skill 70461 missing',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[106].skillId=70462;},'Heart Fetter Skill ID substituted or duplicated',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[106].nameCn+='改';},'Heart Fetter Skill Name changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[106].descriptionCn+='改';},'Heart Fetter Skill Desc changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[106].PassiveBuffs_ID=[70461];},'Non-admitted PassiveBuffs field added',/\[SCHEMA\]/);
  await mutateJson(hf15,v=>{v.source.gitBlobSha1='0'.repeat(40);},'Heart Fetter Skill source blob changed',/\[HERO15_HEART_FETTER_PIN\]/);
  await mutateJson(hf15,v=>{v.source.sourceIndex.recordIndices['70461']=16653;},'Heart Fetter Skill source index changed',/\[HERO15_HEART_FETTER_PIN\]/);
  await mutateJson(hf15,v=>{v.records[0].rawRecord.Name='改名';},'Heart Fetter Skill source Name changed',/\[HERO15_HEART_FETTER_RECORDS\]/);
  await mutateJson(hf15,v=>{v.records[0].rawRecord.Desc+='改';},'Heart Fetter Skill source Desc changed',/\[HERO15_HEART_FETTER_RECORDS\]/);
  await mutateJson(hf15,v=>{v.sourceFieldInventory.pop();},'Heart Fetter source inventory omitted field',/\[HERO15_HEART_FETTER_INVENTORY\]/);
  await mutateJson(hf15,v=>{v.admittedFields.push('PassiveBuffs_ID');},'Heart Fetter non-admitted field promoted',/\[HERO15_HEART_FETTER_INVENTORY\]/);
  await mutateJson('canonical/hero-heart-fetter-raw-details.v1.json',v=>{v.records[0].fields.HeroHeartFetterSkills[0]=70462;},'Heart Fetter selector no longer points to ID 70461',/\[HERO15_HEART_FETTER_SELECTOR\]/);
  {
    const canonicalPath=join(repo,c), evidencePath=join(repo,hf15);
    const canonicalOriginal=await readFile(canonicalPath,'utf8'), evidenceOriginal=await readFile(evidencePath,'utf8');
    try { const cv=JSON.parse(canonicalOriginal), ev=JSON.parse(evidenceOriginal); cv.records[106].descriptionCn+='改';ev.records[0].rawRecord.Desc+='改';await writeFile(canonicalPath,JSON.stringify(cv,null,2)+'\n');await writeFile(evidencePath,JSON.stringify(ev,null,2)+'\n');assertReject(run(),'simultaneous Heart Fetter Evidence/Canonical corruption',/\[HERO15_HEART_FETTER_RECORDS\]/); }
    finally { await writeFile(canonicalPath,canonicalOriginal);await writeFile(evidencePath,evidenceOriginal); }
  }
  await mutateJson(c,v=>{v.records.splice(107,1);},'Heart Fetter Lv10 Skill 70110 missing',/Canonical must contain exactly the 124/);
  await mutateJson(c,v=>{v.records[107].skillId=70461;},'Heart Fetter Lv10 Skill substituted or duplicate',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[107].nameCn+='改';},'Heart Fetter Lv10 Skill Name changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[107].descriptionCn+='改';},'Heart Fetter Lv10 Skill Desc changed',/\[CANONICAL\]/);
  await mutateJson(c,v=>{v.records[107].unlockRule='Fetter Lv10';},'Heart Fetter unlock semantics added',/\[SCHEMA\]/);
  await mutateJson(hf15Lv10,v=>{v.source.gitBlobSha1='0'.repeat(40);},'Heart Fetter Lv10 Skill source blob changed',/\[HERO15_HEART_FETTER_LV10_PIN\]/);
  await mutateJson(hf15Lv10,v=>{v.source.sourceIndex.recordIndices['70110']=16300;},'Heart Fetter Lv10 Skill index changed',/\[HERO15_HEART_FETTER_LV10_PIN\]/);
  await mutateJson(hf15Lv10,v=>{v.records[0].sourceRecordLocator='bad';},'Heart Fetter Lv10 Skill locator changed',/\[HERO15_HEART_FETTER_LV10_RECORDS\]/);
  await mutateJson(hf15Lv10,v=>{v.records[0].rawRecord.Name='改名';},'Heart Fetter Lv10 Skill source Name changed',/\[HERO15_HEART_FETTER_LV10_RECORDS\]/);
  await mutateJson(hf15Lv10,v=>{v.records[0].rawRecord.Desc+='改';},'Heart Fetter Lv10 Skill source Desc changed',/\[HERO15_HEART_FETTER_LV10_RECORDS\]/);
  await mutateJson(hf15Lv10,v=>{v.sourceFieldInventory.pop();},'Heart Fetter Lv10 source inventory field omitted',/\[HERO15_HEART_FETTER_LV10_INVENTORY\]/);
  await mutateJson(hf15Lv10,v=>{v.admittedFields.push('PassiveBuffs_ID');},'Heart Fetter Lv10 non-admitted field promoted',/\[HERO15_HEART_FETTER_LV10_INVENTORY\]/);
  await mutateJson(heartConditions,v=>{v.source.heartFetter.fields.UnlockSkills_ID[4].SkillId=70111;},'Heart Fetter Lv10 selector changed',/\[HERO15_HEART_FETTER_LV10_SELECTOR\]/);
  {
    const canonicalPath=join(repo,c), evidencePath=join(repo,hf15Lv10);
    const canonicalOriginal=await readFile(canonicalPath,'utf8'), evidenceOriginal=await readFile(evidencePath,'utf8');
    try { const cv=JSON.parse(canonicalOriginal), ev=JSON.parse(evidenceOriginal); cv.records[107].descriptionCn+='改';ev.records[0].rawRecord.Desc+='改';await writeFile(canonicalPath,JSON.stringify(cv,null,2)+'\n');await writeFile(evidencePath,JSON.stringify(ev,null,2)+'\n');assertReject(run(),'simultaneous Heart Fetter Lv10 Evidence/Canonical corruption',/\[HERO15_HEART_FETTER_LV10_RECORDS\]/); }
    finally { await writeFile(canonicalPath,canonicalOriginal);await writeFile(evidencePath,evidenceOriginal); }
  }
  await mutateJson(centralEvidence,v=>{v.skillInfo.rawRecord.Name+='改';},'changed Central Discipline source Name',/\[CENTRAL_EVIDENCE\]/);
  await mutateJson(c,v=>{v.records.find(r=>r.skillId===90089).effectFormula='guess';},'structured effect added to Central Discipline identity',/\[CANONICAL\]/);
  await mutateJson(c, v => { v.records.find(row => row.skillId === 10311).nameCn = '雷光'; },
    'Lance ordinary Skill name attribution', /\[CANONICAL\].*Lance ordinary Skill identity mismatch/);
  await mutateJson(c, doc => { doc.records.find(row => row.skillId === 90092).descriptionCn += '改'; },
    'Lance central identity changed', /Lance central Skill identity or provenance mismatch/);
  console.log('Skill identity tests: PASS (124 records; prior 123 identities preserved; Central Discipline source text and scope checked)');
  const full = await readFile(join(repo, acquiredOwner), 'utf8');
  const parsed = JSON.parse(full);
  const pilot = {...parsed, scope: "NORMAL job-level acquired ordinary SkillCost pilot, Heroes 3\u20137", records:parsed.records.slice(0,38), reused:parsed.reused.slice(0,2)};
  await writeFile(join(repo, acquiredOwner), JSON.stringify(pilot,null,2)+'\n');
  await testAcquiredCosts();
  await writeFile(join(repo, acquiredOwner), full);
  const first = {...parsed, scope:"NORMAL job-level acquired ordinary SkillCost pilot and first 65 Heroes",records:parsed.records.slice(0,228),reused:parsed.reused.slice(0,40)};
  await writeFile(join(repo, acquiredOwner), JSON.stringify(first,null,2)+'\n');
  await testFirst65();
  await writeFile(join(repo, acquiredOwner), full);
  const second = {...parsed, scope:"NORMAL job-level acquired ordinary SkillCost pilot and two 65 Hero batches",records:parsed.records.slice(0,397),reused:parsed.reused.slice(0,124)};
  await writeFile(join(repo, acquiredOwner), JSON.stringify(second,null,2)+'\n');
  await testSecond65();
  await writeFile(join(repo, acquiredOwner), full);
  const third = {...parsed, scope:"NORMAL job-level acquired ordinary SkillCost pilot and three 65 Hero batches",records:parsed.records.slice(0,529),reused:parsed.reused.slice(0,154)};
  await writeFile(join(repo, acquiredOwner), JSON.stringify(third,null,2)+'\n');
  await testThird65();
  await writeFile(join(repo, acquiredOwner), full);
  await testFinal65();
  const geometryFull = await readFile(join(repo, geometryOwner), 'utf8');
  const geometry = JSON.parse(geometryFull);
  const geometryPilot = {...geometry, scope: pilotScope, records: geometry.records.slice(0,38), reused: geometry.reused.slice(0,2)};
  try {
    await writeFile(join(repo, geometryOwner), JSON.stringify(geometryPilot,null,2)+'\n');
    await testAcquiredGeometry();
  } finally {
    await writeFile(join(repo, geometryOwner), geometryFull);
  }
  const geometryFirst = {...geometry, scope:firstScope, records:geometry.records.slice(0,228), reused:geometry.reused.slice(0,40)};
  try {
    await writeFile(join(repo, geometryOwner), JSON.stringify(geometryFirst,null,2)+'\n');
    await testFirstGeometry();
  } finally {
    await writeFile(join(repo, geometryOwner), geometryFull);
  }
  const geometrySecond = {...geometry, scope:secondScope, records:geometry.records.slice(0,397), reused:geometry.reused.slice(0,124)};
  try {
    await writeFile(join(repo, geometryOwner), JSON.stringify(geometrySecond,null,2)+'\n');
    await testSecondGeometry();
  } finally {
    await writeFile(join(repo, geometryOwner), geometryFull);
  }
  const geometryThird = {...geometry, scope:thirdScope, records:geometry.records.slice(0,529), reused:geometry.reused.slice(0,154)};
  try {
    await writeFile(join(repo, geometryOwner), JSON.stringify(geometryThird,null,2)+'\n');
    await testThirdGeometry();
  } finally {
    await writeFile(join(repo, geometryOwner), geometryFull);
  }
  await testFinalGeometry();
  const typeFull=await readFile(join(repo,acquiredTypeOwner),'utf8');
  const typePilot=JSON.parse(typeFull);typePilot.scope='NORMAL job-level acquired ordinary TypeText pilot, Heroes 3–7';typePilot.records=typePilot.records.slice(0,38);typePilot.reused=typePilot.reused.slice(0,2);
  try { await writeFile(join(repo,acquiredTypeOwner),JSON.stringify(typePilot,null,2)+'\n'); await testAcquiredTypes(); } finally { await writeFile(join(repo,acquiredTypeOwner),typeFull); }
  const typeFirst=JSON.parse(typeFull);typeFirst.scope='NORMAL job-level acquired ordinary TypeText pilot and first 65 Heroes';typeFirst.records=typeFirst.records.slice(0,228);typeFirst.reused=typeFirst.reused.slice(0,40);
  try { await writeFile(join(repo,acquiredTypeOwner),JSON.stringify(typeFirst,null,2)+'\n'); await testFirstTypes(); } finally { await writeFile(join(repo,acquiredTypeOwner),typeFull); }
  const typeSecond=JSON.parse(typeFull);typeSecond.scope='NORMAL job-level acquired ordinary TypeText pilot and two 65 Hero batches';typeSecond.records=typeSecond.records.slice(0,397);typeSecond.reused=typeSecond.reused.slice(0,124);
  try { await writeFile(join(repo,acquiredTypeOwner),JSON.stringify(typeSecond,null,2)+'\n'); await testSecondTypes(); } finally { await writeFile(join(repo,acquiredTypeOwner),typeFull); }
  const typeThird=JSON.parse(typeFull);typeThird.scope='NORMAL job-level acquired ordinary TypeText pilot and three 65 Hero batches';typeThird.records=typeThird.records.slice(0,529);typeThird.reused=typeThird.reused.slice(0,154);
  try { await writeFile(join(repo,acquiredTypeOwner),JSON.stringify(typeThird,null,2)+'\n'); await testThirdTypes(); } finally { await writeFile(join(repo,acquiredTypeOwner),typeFull); }
  await testFinalTypes();
  const fullStage2=await readFile(join(repo,stage2TypeOwner),'utf8');
  const pilotStage2=JSON.parse(fullStage2);pilotStage2.scope='NORMAL stage2 awakening skill TypeText pilot, Heroes 3–7';pilotStage2.records=pilotStage2.records.slice(0,5);
  try { await writeFile(join(repo,stage2TypeOwner),JSON.stringify(pilotStage2,null,2)+'\n'); await testStage2Types(); } finally { await writeFile(join(repo,stage2TypeOwner),fullStage2); }
  const firstStage2=JSON.parse(fullStage2);firstStage2.scope='NORMAL stage2 awakening skill TypeText pilot and first 65 additional Heroes';firstStage2.records=firstStage2.records.slice(0,70);
  try { await writeFile(join(repo,stage2TypeOwner),JSON.stringify(firstStage2,null,2)+'\n'); await testFirstStage2Types(); } finally { await writeFile(join(repo,stage2TypeOwner),fullStage2); }
  const secondStage2=JSON.parse(fullStage2);secondStage2.scope='NORMAL stage2 awakening skill TypeText pilot and two 65 Hero batches';secondStage2.records=secondStage2.records.slice(0,135);
  try { await writeFile(join(repo,stage2TypeOwner),JSON.stringify(secondStage2,null,2)+'\n'); await testSecondStage2Types(); } finally { await writeFile(join(repo,stage2TypeOwner),fullStage2); }
  const thirdStage2=JSON.parse(fullStage2);thirdStage2.scope='NORMAL stage2 awakening skill TypeText pilot and three 65 Hero batches';thirdStage2.records=thirdStage2.records.slice(0,200);
  try { await writeFile(join(repo,stage2TypeOwner),JSON.stringify(thirdStage2,null,2)+'\n'); await testThirdStage2Types(); } finally { await writeFile(join(repo,stage2TypeOwner),fullStage2); }
  await testFinalStage2Types();
  const fullGeometry=await readFile(join(repo,stage2GeometryOwner),'utf8');
  const pilotGeometry=JSON.parse(fullGeometry);pilotGeometry.scope='NORMAL stage2 awakening skill CDText DistanceText RangeText pilot Heroes 3–7';pilotGeometry.records=pilotGeometry.records.slice(0,5);
  try {await writeFile(join(repo,stage2GeometryOwner),JSON.stringify(pilotGeometry,null,2)+'\n');await testStage2Geometry();} finally {await writeFile(join(repo,stage2GeometryOwner),fullGeometry);}
  const firstGeometry=JSON.parse(fullGeometry);firstGeometry.scope='NORMAL stage2 awakening skill CDText DistanceText RangeText pilot and first 65 Heroes';firstGeometry.records=firstGeometry.records.slice(0,70);
  try {await writeFile(join(repo,stage2GeometryOwner),JSON.stringify(firstGeometry,null,2)+'\n');await testFirstStage2Geometry();} finally {await writeFile(join(repo,stage2GeometryOwner),fullGeometry);}
  const secondGeometry=JSON.parse(fullGeometry);secondGeometry.scope='NORMAL stage2 awakening skill CDText DistanceText RangeText pilot, first65 and second65 Heroes';secondGeometry.records=secondGeometry.records.slice(0,135);
  try {await writeFile(join(repo,stage2GeometryOwner),JSON.stringify(secondGeometry,null,2)+'\n');await testSecondStage2Geometry();} finally {await writeFile(join(repo,stage2GeometryOwner),fullGeometry);}
  const thirdGeometry=JSON.parse(fullGeometry);thirdGeometry.scope='NORMAL stage2 awakening skill CDText DistanceText RangeText pilot and three 65 Hero batches';thirdGeometry.records=thirdGeometry.records.slice(0,200);
  try {await writeFile(join(repo,stage2GeometryOwner),JSON.stringify(thirdGeometry,null,2)+'\n');await testThirdStage2Geometry();} finally {await writeFile(join(repo,stage2GeometryOwner),fullGeometry);}
  await testFinalAwakeningGeometry();
} finally {
  await rm(temp, { recursive: true, force: true });
}
