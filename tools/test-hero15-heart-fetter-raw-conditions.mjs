import { lianaFetterInput } from './lance-fetter-gold.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateHero15HeartFetterRawConditionsData } from './validate-hero15-heart-fetter-raw-conditions.mjs';
const root=process.cwd();
const [evidence,canonical,references]=await Promise.all([
  readFile(`${root}/evidence/source/bonds/hero15-heart-fetter-raw-conditions.v1.json`,'utf8').then(JSON.parse),
  readFile(`${root}/canonical/hero-heart-fetter-raw-conditions.v1.json`,'utf8').then(JSON.parse).then(doc => lianaFetterInput('canonical/hero-heart-fetter-raw-conditions.v1.json', doc)),
  readFile(`${root}/canonical/hero-fetter-references.v1.json`,'utf8').then(JSON.parse).then(doc => lianaFetterInput('canonical/hero-fetter-references.v1.json', doc)),
]);
const fresh=()=>({evidence:structuredClone(evidence),canonical:structuredClone(canonical),references:structuredClone(references)});
const valid=()=>validateHero15HeartFetterRawConditionsData(fresh());
const rejects=(mutate,label)=>{const d=fresh(); mutate(d); assert.throws(()=>validateHero15HeartFetterRawConditionsData(d),undefined,label);};
assert.deepEqual(valid(),{records:4,rawConditions:5,conditionType7Meaning:'MANUAL_REVIEW',publication:false});
const cases=[
 [d=>d.canonical.records[0].heroId=8,'Hero ID mutation'],
 [d=>d.canonical.records[0].heartFetterId=16,'Heart Fetter endpoint mutation'],
 [d=>d.canonical.records[0].heartFetterLevel=5,'level mutation'],
 [d=>d.canonical.records[0].skillId=70422,'skill ID mutation'],
 [d=>d.canonical.records[3].passiveBuffIds.pop(),'passive buff array shape mutation'],
 [d=>d.canonical.records[0].conditions[0].conditionType=6,'ConditionType mutation'],
 [d=>d.canonical.records[0].conditions[0].conditionParams[0]=707,'ConditionParam mutation'],
 [d=>d.canonical.records.push(structuredClone(d.canonical.records[0])),'duplicate/extra canonical row'],
 [d=>d.canonical.records.pop(),'missing canonical row'],
 [d=>d.evidence.source.commit='0'.repeat(40),'source commit mutation'],
 [d=>d.evidence.source.tree='0'.repeat(40),'source tree mutation'],
 [d=>d.evidence.source.buffInfo.blobSha1='0'.repeat(40),'source blob mutation'],
 [d=>d.evidence.source.buffInfo.sha256='0'.repeat(64),'source hash mutation'],
 [d=>d.evidence.source.buffInfo.records[0].recordIndex++,'Buff record locator mutation'],
 [d=>d.evidence.source.skillInfo.records[0].recordIndex++,'Skill record locator mutation'],
 [d=>d.evidence.source.heartFetter.fields.UnlockSkills_ID[0].SkillId=70422,'HeartFetter raw reference mutation'],
 [d=>d.evidence.claims[0].sourceProvenance.passiveBuffSourceIndices[0]=32858,'field provenance mutation'],
 [d=>d.evidence.claims[0].conditions[0].conditionParams.push(707),'condition array mutation'],
 [d=>d.canonical.records[0].provenance='elsewhere.json','canonical provenance mutation'],
 [d=>d.canonical.records[0].sourceField='UnlockCondition','source field mutation'],
 [d=>d.canonical.records[0].applicableJobIds=[811],'unapproved job interpretation'],
 [d=>d.canonical.records[0].jobRestricted=true,'unapproved job restriction'],
 [d=>d.canonical.records[0].unlockCondition='on class change','unapproved unlock interpretation'],
 [d=>d.canonical.records[0].battleEffect='damage reduction','unapproved battle effect'],
 [d=>d.evidence.scope.conditionType7Meaning='JOB_RESTRICTION','unresolved runtime meaning promotion'],
 [d=>d.references.records.pop(),'existing Fetter reference regression'],
 [d=>d.references.records[5].heartFetterId=14,'existing Heart Fetter ref mutation'],
];
for(const [mutate,label] of cases) rejects(mutate,`rejects ${label}`);
console.log(`Hero 15 Heart Fetter raw-condition negative controls: PASS (${cases.length})`);

{
  const { NORMAL_PROOF_PATH, validateNormalHeartFetterRawConditionsData, validateHero15HeartFetterRawConditions } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } =
    await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  internal.records = internal.records.slice(0, 20);
  const input = { internal, historical, proof:await json(NORMAL_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterRawConditionsData(input);
  await validateHero15HeartFetterRawConditions(root);
  const rows = [
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 3/4/70127', d => { d.proof.claims[0].heroId=4; }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 3/4/70127', d => { d.proof.claims[0].heartFetterLevel=10; }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 3/4/70127', d => { d.proof.claims[0].skillId=800257; }],
    ['LOCATOR','physical source positions 3/4/70127', d => { d.proof.claims[0].sourceProvenance.unlockSkillArrayIndex=1; }],
    ['LOCATOR','physical source positions 3/4/70127', d => { d.proof.claims[0].sourceProvenance.buffRecordIndices=[32552]; }],
    ['PASSIVE','ordered passive Buff IDs 3/4/70127', d => { d.proof.claims[0].passiveBuffIds=[70128,70127]; }],
    ['CONDITION','literal Buff conditions 3/4/70127', d => { d.proof.claims[0].conditions[0].conditionType=6; }],
    ['CONDITION','literal Buff conditions 3/4/70127', d => { d.proof.claims[0].conditions[0].conditionParams=104; }],
    ['CONDITION','literal Buff conditions 3/4/70127', d => { d.proof.claims[0].conditions[0].conditionParams=[633]; }],
    ['RELATION','NORMAL final display witness 3/4/70127', d => { d.proof.claims[0].normalFinalDisplayWitness.jobId=633; }],
    ['RELATION','NORMAL final display witness 3/4/70127', d => {
      d.mobility.records=d.mobility.records.filter(r=>r.heroId!==3||r.jobId!==104);
    }],
    ['OWNER','duplicate historical claim 3/4/70127', d => { d.historical.records.push(d.proof.claims[0]); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records.push(d.internal.records[0]); }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.proof.conditionType7Meaning='JOB_RESTRICTION'; }],
  ];
  assert.equal(rows.length,15);
  for (const [code,message,mutation] of rows) {
    const d=structuredClone(input);
    mutation(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterRawConditionsData(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter raw condition focused negatives: PASS (15)');
}

{
  const { FIRST21_PROOF_PATH, validateNormalHeartFetterFirst21Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 20)];
  internal.records = internal.records.slice(20, 98);
  const input = { internal, historical, proof:await json(FIRST21_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterFirst21Data(input);
  const cases = [
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 10/4/70116', d => { d.proof.claims[0].heroId=1; }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 10/4/70116', d => { d.proof.claims[0].heartFetterLevel=10; }],
    ['LOCATOR','physical source positions 10/4/70116', d => { d.proof.claims[0].sourceProvenance.heroInfoRecordIndex++; }],
    ['LOCATOR','physical source positions 10/4/70116', d => { d.proof.claims[0].sourceProvenance.unlockSkillArrayIndex++; }],
    ['LOCATOR','physical source positions 10/4/70116', d => { d.proof.claims[0].sourceProvenance.buffRecordIndices=[32541]; }],
    ['PASSIVE','ordered passive Buff IDs 10/4/70116', d => { d.proof.claims[0].passiveBuffIds.push(70116); }],
    ['CONDITION','literal Buff conditions 10/4/70116', d => { d.proof.claims[0].conditions[0].conditionParams=209; }],
    ['RELATION','NORMAL final display witness 10/4/70116', d => {
      d.mobility.records=d.mobility.records.filter(r=>r.heroId!==10||r.jobId!==209);
    }],
    ['OWNER','duplicate historical claim 10/4/70116', d => { d.historical.records.push(d.proof.claims[0]); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].provenance='wrong'; }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 11);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterFirst21Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter first21 focused negatives: PASS (11)');
}

{
  const { DIVERGENT5_PROOF_PATH, validateNormalHeartFetterDivergent5Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 98)];
  internal.records = internal.records.slice(98, 112);
  const input = { internal, historical, proof:await json(DIVERGENT5_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterDivergent5Data(input);
  const cases = [
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 1/4/70233', d => { d.proof.claims[0].heroId=3; }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 1/4/70233', d => { d.proof.claims[0].heartFetterLevel=10; }],
    ['LOCATOR','physical source positions 1/4/70233', d => { d.proof.claims[0].sourceProvenance.heroInfoRecordIndex=d.proof.claims[0].sourceProvenance.heroInformationRecordIndex; }],
    ['LOCATOR','physical source positions 1/4/70233', d => {
      const p=d.proof.claims[0].sourceProvenance;
      [p.heroInfoRecordIndex,p.heroInformationRecordIndex]=[p.heroInformationRecordIndex,p.heroInfoRecordIndex];
    }],
    ['LOCATOR','physical source positions 1/4/70233', d => { d.proof.claims[0].sourceProvenance.unlockSkillArrayIndex++; }],
    ['LOCATOR','physical source positions 1/4/70233', d => { d.proof.claims[0].sourceProvenance.buffRecordIndices=[32669]; }],
    ['PASSIVE','ordered passive Buff IDs 1/4/70233', d => { d.proof.claims[0].passiveBuffIds.push(70233); }],
    ['CONDITION','literal Buff conditions 1/4/70233', d => { d.proof.claims[0].conditions[0].conditionParams=206; }],
    ['RELATION','NORMAL final display witness 1/4/70233', d => {
      d.mobility.records=d.mobility.records.filter(r=>r.heroId!==1||r.jobId!==206);
    }],
    ['OWNER','duplicate historical claim 1/4/70233', d => { d.historical.records.push(d.proof.claims[0]); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].provenance='wrong'; }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 12);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterDivergent5Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter divergent5 focused negatives: PASS (12)');
}

{
  const { DIVERGENT_FIRST65_PROOF_PATH, validateNormalHeartFetterDivergentFirst65Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 112)];
  internal.records = internal.records.slice(112, 366);
  const input = { internal, historical, proof:await json(DIVERGENT_FIRST65_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterDivergentFirst65Data(input);
  const cases = [
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 43/4/70775', d => { d.proof.claims[0].heroId=3; }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 43/4/70775', d => { d.proof.claims[0].heartFetterLevel=10; }],
    ['LOCATOR','physical source positions 43/4/70775', d => { d.proof.claims[0].sourceProvenance.heroInformationRecordIndex=d.proof.claims[0].sourceProvenance.heroInfoRecordIndex; }],
    ['LOCATOR','physical source positions 43/4/70775', d => {
      const p=d.proof.claims[0].sourceProvenance;
      [p.heroInfoRecordIndex,p.heroInformationRecordIndex]=[p.heroInformationRecordIndex,p.heroInfoRecordIndex];
    }],
    ['LOCATOR','physical source positions 43/4/70775', d => { d.proof.claims[0].sourceProvenance.unlockSkillArrayIndex++; }],
    ['LOCATOR','physical source positions 43/4/70775', d => { d.proof.claims[0].sourceProvenance.buffRecordIndices=[33225]; }],
    ['PASSIVE','ordered passive Buff IDs 43/4/70775', d => { d.proof.claims[0].passiveBuffIds.push(70775); }],
    ['CONDITION','literal Buff conditions 43/4/70775', d => { d.proof.claims[0].conditions[0].conditionParams=808; }],
    ['RELATION','NORMAL final display witness 43/4/70775', d => {
      d.mobility.records=d.mobility.records.filter(r=>r.heroId!==43||r.jobId!==808);
    }],
    ['OWNER','duplicate historical claim 43/4/70775', d => { d.historical.records.push(d.proof.claims[0]); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].provenance='wrong'; }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 12);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterDivergentFirst65Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter divergent first65 focused negatives: PASS (12)');
}

{
  const { DIVERGENT_SECOND65_PROOF_PATH, validateNormalHeartFetterDivergentSecond65Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 366)];
  internal.records = internal.records.slice(366, 624);
  const input = { internal, historical, proof:await json(DIVERGENT_SECOND65_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterDivergentSecond65Data(input);
  const cases = [
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 127/4/971435', d => { d.proof.claims[0].heroId=3; }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 127/4/971435', d => { d.proof.claims[0].heartFetterLevel=10; }],
    ['LOCATOR','physical source positions 127/4/971435', d => { d.proof.claims[0].sourceProvenance.heroInformationRecordIndex=d.proof.claims[0].sourceProvenance.heroInfoRecordIndex; }],
    ['LOCATOR','physical source positions 127/4/971435', d => {
      const p=d.proof.claims[0].sourceProvenance;
      [p.heroInfoRecordIndex,p.heroInformationRecordIndex]=[p.heroInformationRecordIndex,p.heroInfoRecordIndex];
    }],
    ['LOCATOR','physical source positions 127/4/971435', d => { d.proof.claims[0].sourceProvenance.unlockSkillArrayIndex++; }],
    ['LOCATOR','physical source positions 127/4/971435', d => { d.proof.claims[0].sourceProvenance.buffRecordIndices=[33907]; }],
    ['PASSIVE','ordered passive Buff IDs 127/4/971435', d => { d.proof.claims[0].passiveBuffIds.push(971435); }],
    ['CONDITION','literal Buff conditions 127/4/971435', d => { d.proof.claims[0].conditions[0].conditionParams=117; }],
    ['RELATION','NORMAL final display witness 127/4/971435', d => {
      d.mobility.records=d.mobility.records.filter(r=>r.heroId!==127||r.jobId!==117);
    }],
    ['OWNER','duplicate historical claim 127/4/971435', d => { d.historical.records.push(d.proof.claims[0]); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].provenance='wrong'; }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 12);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterDivergentSecond65Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter divergent second65 focused negatives: PASS (12)');
}

{
  const { DIVERGENT_FINAL61_PROOF_PATH, validateNormalHeartFetterDivergentFinal61Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 624)];
  internal.records = internal.records.slice(624, 832);
  const input = { internal, historical, proof:await json(DIVERGENT_FINAL61_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterDivergentFinal61Data(input);
  const cases = [
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 99219/4/800919', d => { d.proof.claims[0].heroId=3; }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 99219/4/800919', d => { d.proof.claims[0].heartFetterLevel=10; }],
    ['LOCATOR','physical source positions 99219/4/800919', d => { d.proof.claims[0].sourceProvenance.heroInformationRecordIndex=d.proof.claims[0].sourceProvenance.heroInfoRecordIndex; }],
    ['LOCATOR','physical source positions 99219/4/800919', d => {
      const p=d.proof.claims[0].sourceProvenance;
      [p.heroInfoRecordIndex,p.heroInformationRecordIndex]=[p.heroInformationRecordIndex,p.heroInfoRecordIndex];
    }],
    ['LOCATOR','physical source positions 99219/4/800919', d => { d.proof.claims[0].sourceProvenance.unlockSkillArrayIndex++; }],
    ['LOCATOR','physical source positions 99219/4/800919', d => { d.proof.claims[0].sourceProvenance.buffRecordIndices=[35423]; }],
    ['LOCATOR','physical source positions 99287/4/801863', d => { d.proof.claims[204].sourceProvenance.heroInformationRecordIndex=289; }],
    ['PASSIVE','ordered passive Buff IDs 99219/4/800919', d => { d.proof.claims[0].passiveBuffIds.push(800919); }],
    ['CONDITION','literal Buff conditions 99219/4/800919', d => { d.proof.claims[0].conditions[0].conditionParams=704; }],
    ['RELATION','NORMAL final display witness 99219/4/800919', d => {
      d.mobility.records=d.mobility.records.filter(r=>r.heroId!==99219||r.jobId!==704);
    }],
    ['OWNER','duplicate historical claim 99219/4/800919', d => { d.historical.records.push(d.proof.claims[0]); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].provenance='wrong'; }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 13);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterDivergentFinal61Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter divergent final61 focused negatives: PASS (13)');
}

{
  const { MIXED_ROW_PILOT5_PROOF_PATH, validateNormalHeartFetterMixedRowPilot5Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 832)];
  internal.records = internal.records.slice(832, 845);
  const input = { internal, historical, proof:await json(MIXED_ROW_PILOT5_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterMixedRowPilot5Data(input);
  const cases = [
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 52/4/70230', d => { d.proof.claims[0].heroId=3; }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 52/4/70230', d => { d.proof.claims[0].heartFetterLevel=10; }],
    ['LOCATOR','physical source positions 52/4/70230', d => { d.proof.claims[0].sourceProvenance.heroInformationRecordIndex=d.proof.claims[0].sourceProvenance.heroInfoRecordIndex; }],
    ['LOCATOR','physical source positions 52/4/70230', d => {
      const p=d.proof.claims[0].sourceProvenance;
      [p.heroInfoRecordIndex,p.heroInformationRecordIndex]=[p.heroInformationRecordIndex,p.heroInfoRecordIndex];
    }],
    ['LOCATOR','physical source positions 52/4/70230', d => { d.proof.claims[0].sourceProvenance.unlockSkillArrayIndex++; }],
    ['LOCATOR','physical source positions 52/4/70230', d => { d.proof.claims[0].sourceProvenance.buffRecordIndices=[32663]; }],
    ['SCHEMA','exact claim fields and population', d => {
      d.proof.claims.push({ ...d.proof.claims[0], skillId:70229, passiveBuffIds:[70229, 9970229, 9870229] });
    }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 52/4/70230', d => {
      d.proof.claims[0].skillId=70229; d.proof.claims[0].passiveBuffIds=[70229, 9970229, 9870229];
    }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 52/4/70230', d => { d.proof.claims[0]=structuredClone(d.proof.claims[1]); }],
    ['CONDITION','literal Buff conditions 52/4/70230', d => { d.proof.claims[0].conditions[0].conditionParams=[503]; }],
    ['PASSIVE','ordered passive Buff IDs 52/4/70230', d => { d.proof.claims[0].passiveBuffIds.push(70230); }],
    ['CONDITION','literal Buff conditions 52/4/70230', d => { d.proof.claims[0].conditions[0].conditionParams=405; }],
    ['RELATION','NORMAL final display witness 52/4/70230', d => {
      d.mobility.records=d.mobility.records.filter(r=>r.heroId!==52||r.jobId!==405);
    }],
    ['OWNER','duplicate historical claim 52/4/70230', d => { d.historical.records.push(d.proof.claims[0]); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].provenance='wrong'; }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 16);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterMixedRowPilot5Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter mixed row pilot5 focused negatives: PASS (16)');
}

{
  const { MIXED_ROW_FIRST26_PROOF_PATH, validateNormalHeartFetterMixedRowFirst26Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 845)];
  internal.records = internal.records.slice(845, 913);
  const input = { internal, historical, proof:await json(MIXED_ROW_FIRST26_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterMixedRowFirst26Data(input);
  const cases = [
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 97/4/971411', d => { d.proof.claims[0].heroId=3; }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 97/4/971411', d => { d.proof.claims[0].heartFetterLevel=10; }],
    ['LOCATOR','physical source positions 97/4/971411', d => { d.proof.claims[0].sourceProvenance.heroInformationRecordIndex=d.proof.claims[0].sourceProvenance.heroInfoRecordIndex; }],
    ['LOCATOR','physical source positions 97/4/971411', d => {
      const p=d.proof.claims[0].sourceProvenance;
      [p.heroInfoRecordIndex,p.heroInformationRecordIndex]=[p.heroInformationRecordIndex,p.heroInfoRecordIndex];
    }],
    ['LOCATOR','physical source positions 97/4/971411', d => { d.proof.claims[0].sourceProvenance.unlockSkillArrayIndex++; }],
    ['LOCATOR','physical source positions 97/4/971411', d => { d.proof.claims[0].sourceProvenance.buffRecordIndices=[33881]; }],
    ['SCHEMA','exact claim fields and population', d => {
      d.proof.claims.push({ ...d.proof.claims[0], skillId:971414, passiveBuffIds:[971414, 99971414, 98971414] });
    }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 97/4/971411', d => {
      d.proof.claims[0].skillId=971414; d.proof.claims[0].passiveBuffIds=[971414, 99971414, 98971414];
    }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 97/4/971411', d => { d.proof.claims[0]=structuredClone(d.proof.claims[1]); }],
    ['CONDITION','literal Buff conditions 97/4/971411', d => { d.proof.claims[0].conditions[0].conditionParams=[503]; }],
    ['PASSIVE','ordered passive Buff IDs 97/4/971411', d => { d.proof.claims[0].passiveBuffIds.push(971411); }],
    ['CONDITION','literal Buff conditions 97/4/971411', d => { d.proof.claims[0].conditions[0].conditionParams=105; }],
    ['RELATION','NORMAL final display witness 97/4/971411', d => {
      d.mobility.records=d.mobility.records.filter(r=>r.heroId!==97||r.jobId!==105);
    }],
    ['OWNER','duplicate historical claim 97/4/971411', d => { d.historical.records.push(d.proof.claims[0]); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].provenance='wrong'; }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 16);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterMixedRowFirst26Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter mixed row first26 focused negatives: PASS (16)');
}

{
  const { MIXED_ROW_EQUAL_PILOT5_PROOF_PATH, validateNormalHeartFetterMixedRowEqualPilot5Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 913)];
  internal.records = internal.records.slice(913, 924);
  const input = { internal, historical, proof:await json(MIXED_ROW_EQUAL_PILOT5_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterMixedRowEqualPilot5Data(input);
  const cases = [
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 8/4/70318', d => { d.proof.claims[0].heroId=3; }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 8/4/70318', d => { d.proof.claims[0].heartFetterLevel=10; }],
    ['LOCATOR','physical source positions 8/4/70318', d => { d.proof.claims[0].sourceProvenance.heroInformationRecordIndex=8; }],
    ['LOCATOR','physical source positions 8/4/70318', d => {
      const p=d.proof.claims[0].sourceProvenance;
      p.heroInfoRecordIndex=8; p.heroInformationRecordIndex=8;
    }],
    ['LOCATOR','physical source positions 8/4/70318', d => {
      const rows=d.proof.claims;
      [rows[0].sourceProvenance, rows[2].sourceProvenance]=[rows[2].sourceProvenance,rows[0].sourceProvenance];
    }],
    ['LOCATOR','physical source positions 8/4/70318', d => { d.proof.claims[0].sourceProvenance.unlockSkillArrayIndex++; }],
    ['LOCATOR','physical source positions 8/4/70318', d => { d.proof.claims[0].sourceProvenance.buffRecordIndices=[32752]; }],
    ['SCHEMA','exact claim fields and population', d => {
      d.proof.claims.push({ ...d.proof.claims[0], skillId:70320, passiveBuffIds:[70320, 9970320] });
    }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 8/4/70318', d => {
      d.proof.claims[0].skillId=70320; d.proof.claims[0].passiveBuffIds=[70320, 9970320];
    }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 8/4/70318', d => { d.proof.claims[0]=structuredClone(d.proof.claims[1]); }],
    ['CONDITION','literal Buff conditions 8/4/70318', d => { d.proof.claims[0].conditions[0].conditionParams=[810]; }],
    ['PASSIVE','ordered passive Buff IDs 8/4/70318', d => { d.proof.claims[0].passiveBuffIds.push(70318); }],
    ['CONDITION','literal Buff conditions 8/4/70318', d => { d.proof.claims[0].conditions[0].conditionParams=706; }],
    ['RELATION','NORMAL final display witness 8/4/70318', d => {
      d.mobility.records=d.mobility.records.filter(r=>r.heroId!==8||r.jobId!==706);
    }],
    ['OWNER','duplicate historical claim 8/4/70318', d => { d.historical.records.push(d.proof.claims[0]); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].provenance='wrong'; }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 17);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterMixedRowEqualPilot5Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter mixed row equal pilot5 focused negatives: PASS (17)');
}

{
  const { ORDERED_TWO_PASSIVE_EQUAL_PILOT5_PROOF_PATH, validateNormalHeartFetterOrderedTwoPassiveEqualPilot5Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 924)];
  internal.records = internal.records.slice(924, 932);
  const input = { internal, historical, proof:await json(ORDERED_TWO_PASSIVE_EQUAL_PILOT5_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterOrderedTwoPassiveEqualPilot5Data(input);
  assert.equal(input.proof.claims.length, 8);
  assert.deepEqual(input.proof.claims[0].passiveBuffIds, [70320, 9970320]);
  assert.deepEqual(input.proof.claims[0].sourceProvenance.buffRecordIndices, [32752, 32753]);
  assert.deepEqual(input.proof.claims[0].conditions, [{conditionType:7,conditionParams:[706]}, {conditionType:7,conditionParams:[706]}]);
  const claim = d => d.proof.claims[0];
  const where = d => claim(d).sourceProvenance;
  const cases = [
    ['PASSIVE','ordered passive Buff IDs 8/7/70320', d => { claim(d).passiveBuffIds.reverse(); }],
    ['PASSIVE','ordered passive Buff IDs 8/7/70320', d => { claim(d).passiveBuffIds[1]=claim(d).passiveBuffIds[0]; }],
    ['PASSIVE','ordered passive Buff IDs 8/7/70320', d => { claim(d).passiveBuffIds.pop(); }],
    ['PASSIVE','ordered passive Buff IDs 8/7/70320', d => { claim(d).passiveBuffIds[1]=d.proof.claims[1].passiveBuffIds[1]; }],
    ['LOCATOR','physical source positions 8/7/70320', d => { where(d).buffRecordIndices.reverse(); }],
    ['LOCATOR','physical source positions 8/7/70320', d => { where(d).buffRecordIndices[0]=d.proof.claims[1].sourceProvenance.buffRecordIndices[0]; }],
    ['LOCATOR','physical source positions 8/7/70320', d => { where(d).buffRecordIndices[1]=d.proof.claims[1].sourceProvenance.buffRecordIndices[1]; }],
    ['LOCATOR','physical source positions 8/7/70320', d => { where(d).buffRecordIndices[1]=where(d).buffRecordIndices[0]; }],
    ['LOCATOR','physical source positions 8/7/70320', d => { where(d).buffRecordIndices.pop(); }],
    ['LOCATOR','physical source positions 8/7/70320', d => { where(d).heroInformationRecordIndex=8; }],
    ['LOCATOR','physical source positions 8/7/70320', d => { where(d).heroInfoRecordIndex=8; where(d).heroInformationRecordIndex=8; }],
    ['CONDITION','literal Buff conditions 8/7/70320', d => { claim(d).conditions[0].conditionType=6; }],
    ['CONDITION','literal Buff conditions 8/7/70320', d => { claim(d).conditions[1].conditionType=6; }],
    ['CONDITION','literal Buff conditions 8/7/70320', d => { claim(d).conditions[1].conditionParams=[810]; }],
    ['CONDITION','literal Buff conditions 8/7/70320', d => { claim(d).conditions.pop(); }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 8/7/70320', d => { d.proof.claims[0]=structuredClone(d.proof.claims[1]); }],
    ['SCHEMA','exact claim fields and population', d => {
      d.proof.claims.push({...claim(d),heroId:20,heartFetterId:20,heartFetterLevel:4,skillId:70621,passiveBuffIds:[70621, 9970621, 9870621, 9770621]});
    }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 20/7/70623', d => {
      const included=d.proof.claims.find(row=>row.skillId===70623);
      included.heartFetterLevel=4; included.skillId=70621; included.passiveBuffIds=[70621, 9970621, 9870621, 9770621];
    }],
    ['RELATION','NORMAL final display witness 8/7/70320', d => { d.mobility.records=d.mobility.records.filter(r=>r.heroId!==8||r.jobId!==706); }],
    ['OWNER','duplicate historical claim 8/7/70320', d => { d.historical.records.push(claim(d)); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].conditions.pop(); }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 22);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterOrderedTwoPassiveEqualPilot5Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter ordered two-passive equal pilot5 focused negatives: PASS (22)');
}

{
  const { ORDERED_TWO_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH, validateNormalHeartFetterOrderedTwoPassiveDivergentPilot5Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 932)];
  internal.records = internal.records.slice(932, 938);
  const input = { internal, historical, proof:await json(ORDERED_TWO_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterOrderedTwoPassiveDivergentPilot5Data(input);
  assert.equal(input.proof.claims.length, 6);
  assert.deepEqual(input.proof.claims[0].passiveBuffIds, [971087, 99971087]);
  assert.deepEqual(input.proof.claims[0].sourceProvenance.buffRecordIndices, [33547, 33548]);
  assert.deepEqual(input.proof.claims[0].conditions, [{conditionType:7,conditionParams:[1105]}, {conditionType:7,conditionParams:[1105]}]);
  const claim = d => d.proof.claims[0];
  const where = d => claim(d).sourceProvenance;
  const cases = [
    ['PASSIVE','ordered passive Buff IDs 67/7/971087', d => { claim(d).passiveBuffIds.reverse(); }],
    ['PASSIVE','ordered passive Buff IDs 67/7/971087', d => { claim(d).passiveBuffIds[1]=claim(d).passiveBuffIds[0]; }],
    ['PASSIVE','ordered passive Buff IDs 67/7/971087', d => { claim(d).passiveBuffIds.pop(); }],
    ['PASSIVE','ordered passive Buff IDs 67/7/971087', d => { claim(d).passiveBuffIds[1]=d.proof.claims[1].passiveBuffIds[1]; }],
    ['LOCATOR','physical source positions 67/7/971087', d => { where(d).buffRecordIndices.reverse(); }],
    ['LOCATOR','physical source positions 67/7/971087', d => { claim(d).passiveBuffIds.reverse(); where(d).buffRecordIndices.reverse(); }],
    ['LOCATOR','physical source positions 67/7/971087', d => { where(d).buffRecordIndices[0]=d.proof.claims[1].sourceProvenance.buffRecordIndices[0]; }],
    ['LOCATOR','physical source positions 67/7/971087', d => { where(d).buffRecordIndices[1]=d.proof.claims[1].sourceProvenance.buffRecordIndices[1]; }],
    ['LOCATOR','physical source positions 67/7/971087', d => { where(d).buffRecordIndices[1]=where(d).buffRecordIndices[0]; }],
    ['LOCATOR','physical source positions 67/7/971087', d => { where(d).buffRecordIndices.pop(); }],
    ['LOCATOR','physical source positions 67/7/971087', d => { where(d).heroInformationRecordIndex=66; }],
    ['LOCATOR','physical source positions 67/7/971087', d => { where(d).heroInfoRecordIndex=67; where(d).heroInformationRecordIndex=66; }],
    ['CONDITION','literal Buff conditions 67/7/971087', d => { claim(d).conditions[0].conditionType=6; }],
    ['CONDITION','literal Buff conditions 67/7/971087', d => { claim(d).conditions[1].conditionType=6; }],
    ['CONDITION','literal Buff conditions 67/7/971087', d => { claim(d).conditions[1].conditionParams=[704]; }],
    ['CONDITION','literal Buff conditions 67/7/971087', d => { claim(d).conditions.pop(); }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 67/7/971087', d => { d.proof.claims[0]=structuredClone(d.proof.claims[1]); }],
    ['SCHEMA','exact claim fields and population', d => {
      d.proof.claims.push({...claim(d),heroId:118,heartFetterId:118,heartFetterLevel:4,skillId:971908,passiveBuffIds:[971908, 99971908, 98971908, 97971908]});
    }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 118/7/971910', d => {
      const included=d.proof.claims.find(row=>row.skillId===971910);
      included.heartFetterLevel=4; included.skillId=971908; included.passiveBuffIds=[971908, 99971908, 98971908, 97971908];
    }],
    ['RELATION','NORMAL final display witness 67/7/971087', d => { d.mobility.records=d.mobility.records.filter(r=>r.heroId!==67||r.jobId!==1105); }],
    ['OWNER','duplicate historical claim 67/7/971087', d => { d.historical.records.push(claim(d)); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].conditions.pop(); }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 23);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterOrderedTwoPassiveDivergentPilot5Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter ordered two-passive divergent pilot5 focused negatives: PASS (23)');
}

{
  const { ORDERED_TWO_PASSIVE_DIVERGENT_FINAL17_PROOF_PATH, validateNormalHeartFetterOrderedTwoPassiveDivergentFinal17Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 938)];
  internal.records = internal.records.slice(938, 961);
  const input = { internal, historical, proof:await json(ORDERED_TWO_PASSIVE_DIVERGENT_FINAL17_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterOrderedTwoPassiveDivergentFinal17Data(input);
  assert.equal(input.proof.claims.length, 23);
  assert.deepEqual(input.proof.claims[0].passiveBuffIds, [971940, 99971940]);
  assert.deepEqual(input.proof.claims[0].sourceProvenance.buffRecordIndices, [34426, 34427]);
  assert.deepEqual(input.proof.claims[0].conditions, [{conditionType:7,conditionParams:[1046]}, {conditionType:7,conditionParams:[1046]}]);
  const claim = d => d.proof.claims[0];
  const where = d => claim(d).sourceProvenance;
  const cases = [
    ['PASSIVE','ordered passive Buff IDs 106/7/971940', d => { claim(d).passiveBuffIds.reverse(); }],
    ['PASSIVE','ordered passive Buff IDs 106/7/971940', d => { claim(d).passiveBuffIds[1]=claim(d).passiveBuffIds[0]; }],
    ['PASSIVE','ordered passive Buff IDs 106/7/971940', d => { claim(d).passiveBuffIds.pop(); }],
    ['PASSIVE','ordered passive Buff IDs 106/7/971940', d => { claim(d).passiveBuffIds[1]=d.proof.claims[1].passiveBuffIds[1]; }],
    ['LOCATOR','physical source positions 106/7/971940', d => { where(d).buffRecordIndices.reverse(); }],
    ['LOCATOR','physical source positions 106/7/971940', d => { claim(d).passiveBuffIds.reverse(); where(d).buffRecordIndices.reverse(); }],
    ['LOCATOR','physical source positions 106/7/971940', d => { where(d).buffRecordIndices[0]=d.proof.claims[1].sourceProvenance.buffRecordIndices[0]; }],
    ['LOCATOR','physical source positions 106/7/971940', d => { where(d).buffRecordIndices[1]=d.proof.claims[1].sourceProvenance.buffRecordIndices[1]; }],
    ['LOCATOR','physical source positions 106/7/971940', d => { where(d).buffRecordIndices[1]=where(d).buffRecordIndices[0]; }],
    ['LOCATOR','physical source positions 106/7/971940', d => { where(d).buffRecordIndices.pop(); }],
    ['LOCATOR','physical source positions 106/7/971940', d => { where(d).heroInformationRecordIndex=103; }],
    ['LOCATOR','physical source positions 106/7/971940', d => { where(d).heroInfoRecordIndex=106; where(d).heroInformationRecordIndex=103; }],
    ['CONDITION','literal Buff conditions 106/7/971940', d => { claim(d).conditions[0].conditionType=6; }],
    ['CONDITION','literal Buff conditions 106/7/971940', d => { claim(d).conditions[1].conditionType=6; }],
    ['CONDITION','literal Buff conditions 106/7/971940', d => { claim(d).conditions[1].conditionParams=[306]; }],
    ['CONDITION','literal Buff conditions 106/7/971940', d => { claim(d).conditions.pop(); }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 106/7/971940', d => { d.proof.claims[0]=structuredClone(d.proof.claims[1]); }],
    ['SCHEMA','exact claim fields and population', d => {
      d.proof.claims.push({...claim(d),heroId:118,heartFetterId:118,heartFetterLevel:4,skillId:971908,passiveBuffIds:[971908, 99971908, 98971908, 97971908]});
    }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 106/7/971940', d => {
      const included=d.proof.claims[0];
      included.heartFetterLevel=4; included.skillId=971908; included.passiveBuffIds=[971908, 99971908, 98971908, 97971908];
    }],
    ['RELATION','NORMAL final display witness 106/7/971940', d => { d.mobility.records=d.mobility.records.filter(r=>r.heroId!==106||r.jobId!==1046); }],
    ['OWNER','duplicate historical claim 106/7/971940', d => { d.historical.records.push(claim(d)); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].conditions.pop(); }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 23);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterOrderedTwoPassiveDivergentFinal17Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter ordered two-passive divergent final17 focused negatives: PASS (23)');
}

{
  const { ORDERED_THREE_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH, validateNormalHeartFetterOrderedThreePassiveDivergentPilot5Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  historical.records = [...historical.records, ...internal.records.slice(0, 961)];
  internal.records = internal.records.slice(961, 969);
  const input = { internal, historical, proof:await json(ORDERED_THREE_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH),
    relations:await json('canonical/hero-job-relations.v1.json'), mobility:await json('canonical/hero-final-job-base-mobility.v1.json') };
  validateNormalHeartFetterOrderedThreePassiveDivergentPilot5Data(input);
  assert.equal(input.proof.claims.length, 8);
  assert.deepEqual(input.proof.claims[0].passiveBuffIds, [70229, 9970229, 9870229]);
  assert.deepEqual(input.proof.claims[0].sourceProvenance.buffRecordIndices, [32656, 32657, 32658]);
  assert.deepEqual(input.proof.claims[0].conditions, [{conditionType:7,conditionParams:[503]}, {conditionType:7,conditionParams:[503]}, {conditionType:7,conditionParams:[503]}]);
  const distinctPositions = d => d.proof.claims.find(row=>row.skillId===801235);
  assert.deepEqual(distinctPositions(input).sourceProvenance.buffRecordIndices, [35743, 35741, 35742]);
  const claim = d => d.proof.claims[0];
  const where = d => claim(d).sourceProvenance;
  const swapLater = items => { [items[1], items[2]]=[items[2], items[1]]; };
  const cases = [
    ['PASSIVE','ordered passive Buff IDs 52/4/70229', d => { swapLater(claim(d).passiveBuffIds); }],
    ['LOCATOR','physical source positions 52/4/70229', d => { swapLater(claim(d).passiveBuffIds); swapLater(where(d).buffRecordIndices); }],
    ['LOCATOR','physical source positions 99241/7/801235', d => { distinctPositions(d).sourceProvenance.buffRecordIndices=[35743,35744,35745]; }],
    ['CONDITION','literal Buff conditions 99241/7/801235', d => { distinctPositions(d).conditions[2].conditionParams=[518]; }],
    ['PASSIVE','ordered passive Buff IDs 52/4/70229', d => { claim(d).passiveBuffIds.push(971908); }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 52/4/70229', d => {
      Object.assign(claim(d),{heroId:19,heartFetterId:19,heartFetterLevel:4,skillId:70855});
    }],
    ['PASSIVE','ordered passive Buff IDs 52/4/70229', d => { claim(d).passiveBuffIds.reverse(); }],
    ['PASSIVE','ordered passive Buff IDs 52/4/70229', d => { claim(d).passiveBuffIds[1]=claim(d).passiveBuffIds[0]; }],
    ['PASSIVE','ordered passive Buff IDs 52/4/70229', d => { claim(d).passiveBuffIds.pop(); }],
    ['PASSIVE','ordered passive Buff IDs 52/4/70229', d => { claim(d).passiveBuffIds[1]=d.proof.claims[1].passiveBuffIds[1]; }],
    ['LOCATOR','physical source positions 52/4/70229', d => { where(d).buffRecordIndices.reverse(); }],
    ['LOCATOR','physical source positions 52/4/70229', d => { claim(d).passiveBuffIds.reverse(); where(d).buffRecordIndices.reverse(); }],
    ['LOCATOR','physical source positions 52/4/70229', d => { where(d).buffRecordIndices[0]=d.proof.claims[1].sourceProvenance.buffRecordIndices[0]; }],
    ['LOCATOR','physical source positions 52/4/70229', d => { where(d).buffRecordIndices[1]=d.proof.claims[1].sourceProvenance.buffRecordIndices[1]; }],
    ['LOCATOR','physical source positions 52/4/70229', d => { where(d).buffRecordIndices[1]=where(d).buffRecordIndices[0]; }],
    ['LOCATOR','physical source positions 52/4/70229', d => { where(d).buffRecordIndices.pop(); }],
    ['LOCATOR','physical source positions 52/4/70229', d => { where(d).heroInformationRecordIndex=51; }],
    ['LOCATOR','physical source positions 52/4/70229', d => { where(d).heroInfoRecordIndex=52; where(d).heroInformationRecordIndex=51; }],
    ['CONDITION','literal Buff conditions 52/4/70229', d => { claim(d).conditions[0].conditionType=6; }],
    ['CONDITION','literal Buff conditions 52/4/70229', d => { claim(d).conditions[1].conditionType=6; }],
    ['CONDITION','literal Buff conditions 52/4/70229', d => { claim(d).conditions[1].conditionParams=[518]; }],
    ['CONDITION','literal Buff conditions 52/4/70229', d => { claim(d).conditions.pop(); }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 52/4/70229', d => { d.proof.claims[0]=structuredClone(d.proof.claims[1]); }],
    ['SCHEMA','exact claim fields and population', d => {
      d.proof.claims.push({...claim(d),heroId:118,heartFetterId:118,heartFetterLevel:4,skillId:971908,passiveBuffIds:[971908, 99971908, 98971908, 97971908]});
    }],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 52/4/70229', d => {
      const included=d.proof.claims[0];
      included.heartFetterLevel=4; included.skillId=971908; included.passiveBuffIds=[971908, 99971908, 98971908, 97971908];
    }],
    ['RELATION','NORMAL final display witness 52/4/70229', d => { d.mobility.records=d.mobility.records.filter(r=>r.heroId!==52||r.jobId!==503); }],
    ['OWNER','duplicate historical claim 52/4/70229', d => { d.historical.records.push(claim(d)); }],
    ['OWNER','exact ordered internal claims', d => { d.internal.records[0].conditions.pop(); }],
    ['SEMANTIC','MANUAL_REVIEW raw fields only', d => { d.internal.records[0].jobRestricted=true; }],
  ];
  assert.equal(cases.length, 29);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterOrderedThreePassiveDivergentPilot5Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter ordered three-passive divergent pilot5 focused negatives: PASS (29)');
}

{
  const { ORDERED_FOUR_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH, validateNormalHeartFetterOrderedFourPassiveDivergentPilot5Data,
    ORDERED_THREE_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH, validateNormalHeartFetterOrderedThreePassiveDivergentPilot5Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  const allRecords=internal.records;
  const relations=await json('canonical/hero-job-relations.v1.json');
  const mobility=await json('canonical/hero-final-job-base-mobility.v1.json');
  const before = count => ({...historical,records:[...historical.records,...allRecords.slice(0,count)]});
  const input={internal:{...internal,records:allRecords.slice(969,974)},historical:before(969),
    proof:await json(ORDERED_FOUR_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH),relations,mobility};
  validateNormalHeartFetterOrderedFourPassiveDivergentPilot5Data(input);
  assert.equal(input.proof.claims.length,5);
  assert.deepEqual(input.proof.claims[0].passiveBuffIds,[70520, 9970520, 9870520, 9770520]);
  assert.deepEqual(input.proof.claims[0].sourceProvenance.buffRecordIndices,[32957, 32958, 32959, 32960]);
  assert.deepEqual(input.proof.claims[0].conditions,Array.from({length:4},()=>({conditionType:7,conditionParams:[304]})));

  const old={internal:{...internal,records:allRecords.slice(961,969)},historical:before(961),
    proof:await json(ORDERED_THREE_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH),relations,mobility};
  validateNormalHeartFetterOrderedThreePassiveDivergentPilot5Data(old);
  old.proof.claims[0].passiveBuffIds.push(97800029);
  const oldExpected='NORMAL Heart Fetter raw conditions [PASSIVE]: ordered passive Buff IDs 52/4/70229';
  assert.throws(()=>validateNormalHeartFetterOrderedThreePassiveDivergentPilot5Data(old),e=>e.message===oldExpected);
  console.log(oldExpected);

  const claim=d=>d.proof.claims[0];
  const where=d=>claim(d).sourceProvenance;
  const swapLater=items=>{[items[2],items[3]]=[items[3],items[2]];};
  const cases=[
    ['PASSIVE','ordered passive Buff IDs 53/4/70520',d=>{swapLater(claim(d).passiveBuffIds);}],
    ['LOCATOR','physical source positions 53/4/70520',d=>{swapLater(where(d).buffRecordIndices);}],
    ['LOCATOR','physical source positions 53/4/70520',d=>{swapLater(claim(d).passiveBuffIds);swapLater(where(d).buffRecordIndices);}],
    ['PASSIVE','ordered passive Buff IDs 53/4/70520',d=>{claim(d).passiveBuffIds[3]=97800029;}],
    ['LOCATOR','physical source positions 53/4/70520',d=>{where(d).buffRecordIndices[3]=34517;}],
    ['PASSIVE','ordered passive Buff IDs 53/4/70520',d=>{claim(d).passiveBuffIds[3]=claim(d).passiveBuffIds[2];}],
    ['LOCATOR','physical source positions 53/4/70520',d=>{where(d).buffRecordIndices[3]=where(d).buffRecordIndices[2];}],
    ['PASSIVE','ordered passive Buff IDs 53/4/70520',d=>{claim(d).passiveBuffIds.pop();}],
    ['LOCATOR','physical source positions 53/4/70520',d=>{where(d).buffRecordIndices.pop();}],
    ['PASSIVE','ordered passive Buff IDs 53/4/70520',d=>{claim(d).passiveBuffIds.push(97800029);}],
    ['LOCATOR','physical source positions 53/4/70520',d=>{where(d).buffRecordIndices.push(34517);}],
    ['LOCATOR','physical source positions 53/4/70520',d=>{where(d).heroInformationRecordIndex=52;}],
    ['LOCATOR','physical source positions 53/4/70520',d=>{where(d).heroInfoRecordIndex=53;where(d).heroInformationRecordIndex=52;}],
    ['CONDITION','literal Buff conditions 53/4/70520',d=>{claim(d).conditions[3].conditionParams=[207];}],
    ['CONDITION','literal Buff conditions 53/4/70520',d=>{claim(d).conditions[3].conditionType=6;}],
    ['CONDITION','literal Buff conditions 53/4/70520',d=>{claim(d).conditions=claim(d).conditions.slice(0,1);}],
    ['CONDITION','literal Buff conditions 53/4/70520',d=>{claim(d).conditions.pop();}],
    ['CONDITION','literal Buff conditions 53/4/70520',d=>{claim(d).conditions.push(claim(d).conditions[3]);}],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 53/4/70520',d=>{Object.assign(claim(d),{heroId:20,heartFetterId:20,skillId:70621});}],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 53/4/70520',d=>{Object.assign(claim(d),{heroId:44,heartFetterId:44,skillId:70851});}],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 53/4/70520',d=>{Object.assign(claim(d),{heroId:143,heartFetterId:143,skillId:800029});}],
    ['SCHEMA','exact claim fields and population',d=>{d.proof.claims.push(structuredClone(claim(d)));}],
    ['RELATION','NORMAL final display witness 53/4/70520',d=>{d.mobility.records=d.mobility.records.filter(r=>r.heroId!==53||r.jobId!==304);}],
    ['RELATION','NORMAL final display witness 53/4/70520',d=>{d.relations.records=d.relations.records.filter(r=>r.heroId!==53||r.jobId!==304);}],
    ['OWNER','duplicate historical claim 53/4/70520',d=>{d.historical.records.push(claim(d));}],
    ['OWNER','exact ordered internal claims',d=>{d.internal.records[0].conditions.pop();}],
    ['SEMANTIC','MANUAL_REVIEW raw fields only',d=>{d.internal.records[0].jobRestricted=true;}],
  ];
  assert.equal(cases.length,27);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterOrderedFourPassiveDivergentPilot5Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter ordered four-passive divergent pilot5 focused negatives: PASS (28)');
}

{
  const { ORDERED_FOUR_PASSIVE_DIVERGENT_FINAL1_PROOF_PATH, validateNormalHeartFetterOrderedFourPassiveDivergentFinal1Data,
    ORDERED_FOUR_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH, validateNormalHeartFetterOrderedFourPassiveDivergentPilot5Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  const allRecords=internal.records;
  const relations=await json('canonical/hero-job-relations.v1.json');
  const mobility=await json('canonical/hero-final-job-base-mobility.v1.json');
  const before = count => ({...historical,records:[...historical.records,...allRecords.slice(0,count)]});
  const input={internal:{...internal,records:allRecords.slice(974,975)},historical:before(974),
    proof:await json(ORDERED_FOUR_PASSIVE_DIVERGENT_FINAL1_PROOF_PATH),relations,mobility};
  validateNormalHeartFetterOrderedFourPassiveDivergentFinal1Data(input);
  assert.equal(input.proof.claims.length,1);
  assert.deepEqual(input.proof.claims[0].passiveBuffIds,[800029,99800029,98800029,97800029]);
  assert.deepEqual(input.proof.claims[0].sourceProvenance.buffRecordIndices,[34514,34515,34516,34517]);
  assert.deepEqual(input.proof.claims[0].conditions,Array.from({length:4},()=>({conditionType:7,conditionParams:[251]})));
  assert.deepEqual(input.historical.records.filter(r=>r.heroId===143).map(r=>r.skillId).sort((a,b)=>a-b),[800030,800031,800032]);

  const prior={internal:{...internal,records:allRecords.slice(969,974)},historical:before(969),
    proof:await json(ORDERED_FOUR_PASSIVE_DIVERGENT_PILOT5_PROOF_PATH),relations,mobility};
  validateNormalHeartFetterOrderedFourPassiveDivergentPilot5Data(prior);
  assert.equal(prior.proof.claims.length,5);

  const claim=d=>d.proof.claims[0];
  const cases=[
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 143/4/800029',d=>{claim(d).skillId=800030;}],
    ['LOCATOR','physical source positions 143/4/800029',d=>{claim(d).sourceProvenance.heroInformationRecordIndex=137;}],
    ['LOCATOR','physical source positions 143/4/800029',d=>{
      const ids=claim(d).passiveBuffIds, pos=claim(d).sourceProvenance.buffRecordIndices;
      [ids[2],ids[3]]=[ids[3],ids[2]]; [pos[2],pos[3]]=[pos[3],pos[2]];
    }],
    ['CONDITION','literal Buff conditions 143/4/800029',d=>{claim(d).conditions[3].conditionParams=[207];}],
    ['CONDITION','literal Buff conditions 143/4/800029',d=>{claim(d).conditions=claim(d).conditions.slice(0,1);}],
    ['RELATION','NORMAL final display witness 143/4/800029',d=>{d.mobility.records=d.mobility.records.filter(r=>r.heroId!==143||r.jobId!==251);}],
    ['OWNER','duplicate historical claim 143/4/800029',d=>{d.historical.records.push(claim(d));}],
    ['OWNER','exact ordered internal claims',d=>{d.internal.records[0].provenance='evidence/source/bonds/heart-fetter-raw-conditions-normal-four-passive-ordered-divergent-pilot5.v1.json#/claims/0';}],
  ];
  assert.equal(cases.length,8);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterOrderedFourPassiveDivergentFinal1Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter ordered four-passive divergent final1 focused negatives: PASS (8)');
}

{
  const { ORDERED_FOUR_PASSIVE_EQUAL_PILOT1_PROOF_PATH, validateNormalHeartFetterOrderedFourPassiveEqualPilot1Data,
    ORDERED_FOUR_PASSIVE_DIVERGENT_FINAL1_PROOF_PATH, validateNormalHeartFetterOrderedFourPassiveDivergentFinal1Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  const allRecords=internal.records;
  const relations=await json('canonical/hero-job-relations.v1.json');
  const mobility=await json('canonical/hero-final-job-base-mobility.v1.json');
  const before = count => ({...historical,records:[...historical.records,...allRecords.slice(0,count)]});
  const input={internal:{...internal,records:allRecords.slice(975,976)},historical:before(975),
    proof:await json(ORDERED_FOUR_PASSIVE_EQUAL_PILOT1_PROOF_PATH),relations,mobility};
  validateNormalHeartFetterOrderedFourPassiveEqualPilot1Data(input);
  assert.equal(input.proof.claims.length,1);
  const c=input.proof.claims[0];
  assert.equal(c.sourceProvenance.heroInfoRecordIndex,19);
  assert.equal(c.sourceProvenance.heroInformationRecordIndex,19);
  assert.deepEqual(c.passiveBuffIds,[70621,9970621,9870621,9770621]);
  assert.deepEqual(c.sourceProvenance.buffRecordIndices,[33061,33062,33063,33064]);
  assert.deepEqual(c.conditions,Array.from({length:4},()=>({conditionType:7,conditionParams:[305]})));
  assert.deepEqual(input.historical.records.filter(r=>r.heroId===20).map(r=>r.skillId).sort((a,b)=>a-b),[70622,70623,70624]);

  const prior={internal:{...internal,records:allRecords.slice(974,975)},historical:before(974),
    proof:await json(ORDERED_FOUR_PASSIVE_DIVERGENT_FINAL1_PROOF_PATH),relations,mobility};
  validateNormalHeartFetterOrderedFourPassiveDivergentFinal1Data(prior);
  assert.equal(prior.proof.claims[0].skillId,800029);

  const claim=d=>d.proof.claims[0], where=d=>claim(d).sourceProvenance;
  const cases=[
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 20/4/70621',d=>{claim(d).skillId=70622;}],
    ['LOCATOR','physical source positions 20/4/70621',d=>{where(d).heroInformationRecordIndex=7;}],
    ['LOCATOR','physical source positions 20/4/70621',d=>{where(d).heroInfoRecordIndex=7;where(d).heroInformationRecordIndex=7;}],
    ['LOCATOR','physical source positions 20/4/70621',d=>{
      const ids=claim(d).passiveBuffIds, pos=where(d).buffRecordIndices;
      [ids[2],ids[3]]=[ids[3],ids[2]]; [pos[2],pos[3]]=[pos[3],pos[2]];
    }],
    ['CONDITION','literal Buff conditions 20/4/70621',d=>{claim(d).conditions[3].conditionParams=[352];}],
    ['CONDITION','literal Buff conditions 20/4/70621',d=>{claim(d).conditions=claim(d).conditions.slice(0,1);}],
    ['RELATION','NORMAL final display witness 20/4/70621',d=>{d.mobility.records=d.mobility.records.filter(r=>r.heroId!==20||r.jobId!==305);}],
    ['OWNER','duplicate historical claim 20/4/70621',d=>{d.historical.records.push(claim(d));}],
    ['OWNER','exact ordered internal claims',d=>{d.internal.records[0].provenance='evidence/source/bonds/heart-fetter-raw-conditions-normal-four-passive-ordered-divergent-final1.v1.json#/claims/0';}],
  ];
  assert.equal(cases.length,9);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterOrderedFourPassiveEqualPilot1Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter ordered four-passive equal pilot1 focused negatives: PASS (9)');
}

{
  const { SINGLE_PASSIVE_THREE_NORMAL_JOBS_EQUAL_PILOT1_PROOF_PATH, validateNormalHeartFetterSinglePassiveThreeNormalJobsEqualPilot1Data,
    ORDERED_FOUR_PASSIVE_EQUAL_PILOT1_PROOF_PATH, validateNormalHeartFetterOrderedFourPassiveEqualPilot1Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } = await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  const allRecords=internal.records;
  const relations=await json('canonical/hero-job-relations.v1.json');
  const mobility=await json('canonical/hero-final-job-base-mobility.v1.json');
  const before = count => ({...historical,records:[...historical.records,...allRecords.slice(0,count)]});
  const input={internal:{...internal,records:allRecords.slice(976,982)},historical:before(976),
    proof:await json(SINGLE_PASSIVE_THREE_NORMAL_JOBS_EQUAL_PILOT1_PROOF_PATH),relations,mobility};
  validateNormalHeartFetterSinglePassiveThreeNormalJobsEqualPilot1Data(input);
  assert.deepEqual(input.proof.claims.map(c=>[c.heroId,c.heartFetterLevel,c.normalFinalDisplayWitness.jobId,c.skillId]),[
    [37,4,1205,70325],[37,4,1206,70326],[37,4,1207,70327],[37,7,1205,70328],[37,7,1206,70329],[37,7,1207,70330],
  ]);
  assert.deepEqual(input.proof.claims.map(c=>c.sourceProvenance.unlockSkillArrayIndex),[0,1,2,4,5,6]);

  const prior={internal:{...internal,records:allRecords.slice(975,976)},historical:before(975),
    proof:await json(ORDERED_FOUR_PASSIVE_EQUAL_PILOT1_PROOF_PATH),relations,mobility};
  validateNormalHeartFetterOrderedFourPassiveEqualPilot1Data(prior);
  assert.equal(prior.proof.claims[0].skillId,70621);

  const claim=d=>d.proof.claims[0], where=d=>claim(d).sourceProvenance;
  const sp = {...input.proof.claims[0],skillId:801861,passiveBuffIds:[801861],
    conditions:[{conditionType:7,conditionParams:[1220]}],
    sourceProvenance:{...input.proof.claims[0].sourceProvenance,unlockSkillArrayIndex:3,skillRecordIndex:20046,buffRecordIndices:[36376]},
    normalFinalDisplayWitness:{connectionId:377,jobId:1220}};
  const cases=[
    ['SCHEMA','exact claim fields and population',d=>{d.proof.claims.pop();}],
    ['SCHEMA','exact claim fields and population',d=>{d.proof.claims.push(sp);}],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 37/4/70325',d=>{d.proof.claims[0]=sp;}],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 37/4/70325',d=>{d.proof.claims[0]=d.proof.claims[1];}],
    ['LOCATOR','physical source positions 37/4/70325',d=>{where(d).heroInfoRecordIndex=7;where(d).heroInformationRecordIndex=7;}],
    ['LOCATOR','physical source positions 37/4/70325',d=>{where(d).unlockSkillArrayIndex=3;}],
    ['PASSIVE','ordered passive Buff IDs 37/4/70325',d=>{claim(d).passiveBuffIds.push(70326);}],
    ['CONDITION','literal Buff conditions 37/4/70325',d=>{claim(d).conditions[0].conditionParams=[1206];}],
    ['RELATION','NORMAL final display witness 37/4/70325',d=>{d.mobility.records=d.mobility.records.filter(r=>r.heroId!==37||r.jobId!==1205);}],
    ['RELATION','NORMAL final display witness 37/4/70325',d=>{d.relations.records=d.relations.records.filter(r=>r.heroId!==37||r.jobId!==1205);}],
    ['RELATION','exact three NORMAL final mobility jobs for Hero37',d=>{d.mobility.records.push({heroId:37,jobId:1220,connectionId:377});}],
    ['OWNER','duplicate historical claim 37/4/70325',d=>{d.historical.records.push(claim(d));}],
    ['OWNER','Hero37 has no earlier raw-condition ownership',d=>{d.historical.records.push(sp);}],
    ['OWNER','exact ordered internal claims',d=>{d.internal.records[0].provenance='evidence/source/bonds/heart-fetter-raw-conditions-normal-four-passive-ordered-equal-pilot1.v1.json#/claims/0';}],
  ];
  assert.equal(cases.length,14);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterSinglePassiveThreeNormalJobsEqualPilot1Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter single-passive three-job equal pilot1 focused negatives: PASS (14)');
}

{
  const { THREE_PASSIVE_ONE_NORMAL_JOB_MIXED_PILOT2_PROOF_PATH, validateNormalHeartFetterThreePassiveOneNormalJobMixedPilot2Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } =
    await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  const relations=await json('canonical/hero-job-relations.v1.json');
  const mobility=await json('canonical/hero-final-job-base-mobility.v1.json');
  const input={internal:{...internal,records:internal.records.slice(982,986)},
    historical:{...historical,records:[...historical.records,...internal.records.slice(0,982)]},
    proof:await json(THREE_PASSIVE_ONE_NORMAL_JOB_MIXED_PILOT2_PROOF_PATH),relations,mobility};
  validateNormalHeartFetterThreePassiveOneNormalJobMixedPilot2Data(input);
  assert.deepEqual(input.proof.claims.map(c=>[
    c.heroId,c.heartFetterLevel,c.normalFinalDisplayWitness.jobId,c.skillId,c.sourceProvenance.heroInfoRecordIndex,c.sourceProvenance.heroInformationRecordIndex
  ]),[[19,4,503,70855,18,18],[19,7,503,70857,18,18],[41,4,503,70943,40,41],[41,7,503,70945,40,41]]);
  assert.deepEqual(input.proof.claims.map(c=>c.sourceProvenance.buffRecordIndices),
    [[33307,33308,33309],[33311,33312,33313],[33399,33400,33401],[33403,33404,33405]]);

  const claim=(d,i=0)=>d.proof.claims[i], where=(d,i=0)=>claim(d,i).sourceProvenance;
  const flipTail=rows=>{ [rows[1],rows[2]]=[rows[2],rows[1]]; };
  const cases=[
    ['SCHEMA','exact claim fields and population',d=>{d.proof.claims.pop();}],
    ['SCHEMA','exact claim fields and population',d=>{d.proof.claims.push(claim(d));}],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 19/4/70855',d=>{d.proof.claims[0]=claim(d,2);}],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 19/4/70855',d=>{claim(d).skillId=801861;}],
    ['LOCATOR','physical source positions 19/4/70855',d=>{where(d).heroInfoRecordIndex=17;where(d).heroInformationRecordIndex=17;}],
    ['LOCATOR','physical source positions 41/4/70943',d=>{where(d,2).heroInformationRecordIndex=40;}],
    ['LOCATOR','physical source positions 41/4/70943',d=>{where(d,2).heroInfoRecordIndex=41;where(d,2).heroInformationRecordIndex=40;}],
    ['LOCATOR','physical source positions 41/4/70943',d=>{where(d,2).unlockSkillArrayIndex=1;}],
    ['LOCATOR','physical source positions 19/4/70855',d=>{flipTail(where(d).buffRecordIndices);flipTail(claim(d).passiveBuffIds);}],
    ['PASSIVE','ordered passive Buff IDs 19/4/70855',d=>{flipTail(claim(d).passiveBuffIds);}],
    ['PASSIVE','ordered passive Buff IDs 19/4/70855',d=>{claim(d).passiveBuffIds[2]=claim(d).passiveBuffIds[1];}],
    ['PASSIVE','ordered passive Buff IDs 19/4/70855',d=>{claim(d).passiveBuffIds.pop();}],
    ['PASSIVE','ordered passive Buff IDs 19/4/70855',d=>{claim(d).passiveBuffIds.push(9770855);}],
    ['CONDITION','literal Buff conditions 19/4/70855',d=>{claim(d).conditions.splice(1);}],
    ['CONDITION','literal Buff conditions 41/7/70945',d=>{claim(d,3).conditions[2].conditionParams=[304];}],
    ['RELATION','NORMAL final display witness 41/4/70943',d=>{claim(d,2).normalFinalDisplayWitness.connectionId=194;}],
    ['RELATION','NORMAL final display witness 19/4/70855',d=>{d.mobility.records=d.mobility.records.filter(r=>r.heroId!==19||r.jobId!==503);}],
    ['RELATION','NORMAL final display witness 41/4/70943',d=>{d.relations.records=d.relations.records.filter(r=>r.heroId!==41||r.jobId!==503);}],
    ['RELATION','exact single NORMAL final mobility job for Hero41',d=>{d.mobility.records.push({heroId:41,jobId:1220,connectionId:377});}],
    ['OWNER','duplicate historical claim 19/4/70855',d=>{d.historical.records.push(claim(d));}],
    ['OWNER','Hero41 has no earlier raw-condition ownership',d=>{d.historical.records.push({...claim(d,2),skillId:801861});}],
    ['OWNER','exact ordered internal claims',d=>{[d.internal.records[2],d.internal.records[3]]=[d.internal.records[3],d.internal.records[2]];}],
  ];
  assert.equal(cases.length,22);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterThreePassiveOneNormalJobMixedPilot2Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter ordered three-passive one-job mixed-index pilot2 focused negatives: PASS (22)');
}

{
  const { MIXED_TWO_FOUR_ONE_NORMAL_JOB_DIVERGENT_PILOT2_PROOF_PATH, validateNormalHeartFetterMixedTwoFourOneNormalJobDivergentPilot2Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } =
    await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  const relations=await json('canonical/hero-job-relations.v1.json');
  const mobility=await json('canonical/hero-final-job-base-mobility.v1.json');
  const input={internal:{...internal,records:internal.records.slice(986,990)},
    historical:{...historical,records:[...historical.records,...internal.records.slice(0,986)]},
    proof:await json(MIXED_TWO_FOUR_ONE_NORMAL_JOB_DIVERGENT_PILOT2_PROOF_PATH),relations,mobility};
  validateNormalHeartFetterMixedTwoFourOneNormalJobDivergentPilot2Data(input);
  assert.deepEqual(input.proof.claims.map(c=>[
    c.heroId,c.heartFetterLevel,c.normalFinalDisplayWitness.jobId,c.skillId,c.sourceProvenance.heroInfoRecordIndex,c.sourceProvenance.heroInformationRecordIndex,c.passiveBuffIds.length
  ]),[[44,4,304,70851,43,44,4],[44,7,304,70853,43,44,2],[47,4,304,70767,46,47,4],[47,7,304,70769,46,47,2]]);
  assert.deepEqual(input.proof.claims.map(c=>c.sourceProvenance.buffRecordIndices),
    [[33299,33300,33301,33302],[33304,33305],[33211,33212,33213,33214],[33216,33217]]);
  const claim=(d,i=0)=>d.proof.claims[i], where=(d,i=0)=>claim(d,i).sourceProvenance;
  const swapTail=xs=>{ [xs[2],xs[3]]=[xs[3],xs[2]]; };
  const cases=[
    ['SCHEMA','exact claim fields and population',d=>{d.proof.claims.pop();}],
    ['SCHEMA','exact claim fields and population',d=>{d.proof.claims.push(claim(d));}],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 44/4/70851',d=>{[d.proof.claims[0],d.proof.claims[1]]=[claim(d,1),claim(d)];}],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 44/4/70851',d=>{claim(d).skillId=801861;}],
    ['LOCATOR','physical source positions 44/4/70851',d=>{where(d).heroInformationRecordIndex=43;}],
    ['LOCATOR','physical source positions 47/4/70767',d=>{where(d,2).heroInfoRecordIndex=47;where(d,2).heroInformationRecordIndex=46;}],
    ['LOCATOR','physical source positions 47/7/70769',d=>{where(d,3).unlockSkillArrayIndex=0;}],
    ['LOCATOR','physical source positions 44/4/70851',d=>{swapTail(where(d).buffRecordIndices);swapTail(claim(d).passiveBuffIds);}],
    ['PASSIVE','ordered passive Buff IDs 44/4/70851',d=>{swapTail(claim(d).passiveBuffIds);}],
    ['PASSIVE','ordered passive Buff IDs 44/4/70851',d=>{claim(d).passiveBuffIds.length=2;}],
    ['PASSIVE','ordered passive Buff IDs 44/7/70853',d=>{claim(d,1).passiveBuffIds.push(9870853,9770853);}],
    ['PASSIVE','ordered passive Buff IDs 47/7/70769',d=>{claim(d,3).passiveBuffIds[1]=70769;}],
    ['CONDITION','literal Buff conditions 44/4/70851',d=>{claim(d).conditions.pop();}],
    ['CONDITION','literal Buff conditions 47/7/70769',d=>{claim(d,3).conditions[1].conditionParams=[503];}],
    ['RELATION','NORMAL final display witness 47/4/70767',d=>{claim(d,2).normalFinalDisplayWitness.connectionId=444;}],
    ['RELATION','NORMAL final display witness 44/4/70851',d=>{d.mobility.records=d.mobility.records.filter(r=>r.heroId!==44||r.jobId!==304);}],
    ['RELATION','NORMAL final display witness 47/4/70767',d=>{d.relations.records=d.relations.records.filter(r=>r.heroId!==47||r.jobId!==304);}],
    ['RELATION','exact single NORMAL final mobility job for Hero47',d=>{d.mobility.records.push({heroId:47,jobId:1220,connectionId:377});}],
    ['OWNER','duplicate historical claim 44/4/70851',d=>{d.historical.records.push(claim(d));}],
    ['OWNER','Hero47 has no earlier raw-condition ownership',d=>{d.historical.records.push({...claim(d,2),skillId:801861});}],
    ['OWNER','exact ordered internal claims',d=>{[d.internal.records[2],d.internal.records[3]]=[d.internal.records[3],d.internal.records[2]];}],
  ];
  assert.equal(cases.length,21);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterMixedTwoFourOneNormalJobDivergentPilot2Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter mixed two/four-passive one-job divergent pilot2 focused negatives: PASS (21)');
}

{
  const { CROSSED_SINGLE_PASSIVE_TWO_NORMAL_JOBS_DIVERGENT_PILOT1_PROOF_PATH, validateNormalHeartFetterCrossedSinglePassiveTwoNormalJobsDivergentPilot1Data } =
    await import('./validate-hero15-heart-fetter-raw-conditions.mjs');
  const json = async p => JSON.parse(await readFile(`${root}/${p}`, 'utf8'));
  const { internalNormalFinalJobRawConditions: internal, ...historical } =
    await json('canonical/hero-heart-fetter-raw-conditions.v1.json');
  const relations=await json('canonical/hero-job-relations.v1.json');
  const mobility=await json('canonical/hero-final-job-base-mobility.v1.json');
  const input={internal:{...internal,records:internal.records.slice(990)},
    historical:{...historical,records:[...historical.records,...internal.records.slice(0,990)]},
    proof:await json(CROSSED_SINGLE_PASSIVE_TWO_NORMAL_JOBS_DIVERGENT_PILOT1_PROOF_PATH),relations,mobility};
  validateNormalHeartFetterCrossedSinglePassiveTwoNormalJobsDivergentPilot1Data(input);
  assert.deepEqual(input.proof.claims.map(c=>[
    c.heartFetterLevel,c.normalFinalDisplayWitness.jobId,c.skillId,c.passiveBuffIds[0],c.sourceProvenance.buffRecordIndices[0]
  ]),[[4,871,800289,800290,34782],[4,873,800290,800289,34781],[7,871,800291,800291,34783],[7,873,800292,800292,34784]]);
  assert.deepEqual(input.proof.claims.map(c=>c.sourceProvenance.unlockSkillArrayIndex),[0,1,2,3]);
  const claim=(d,i=0)=>d.proof.claims[i], where=(d,i=0)=>claim(d,i).sourceProvenance;
  const cases=[
    ['SCHEMA','exact claim fields and population',d=>{d.proof.claims.pop();}],
    ['SCOPE','ordered NORMAL Lv4/Lv7 claim 99174/4/800289',d=>{[d.proof.claims[0],d.proof.claims[1]]=[claim(d,1),claim(d)];}],
    ['LOCATOR','physical source positions 99174/4/800289',d=>{where(d).heroInformationRecordIndex=156;}],
    ['LOCATOR','physical source positions 99174/4/800289',d=>{where(d).skillRecordIndex=18475;}],
    ['LOCATOR','physical source positions 99174/4/800289',d=>{where(d).buffRecordIndices=[34781];}],
    ['LOCATOR','physical source positions 99174/7/800292',d=>{where(d,3).unlockSkillArrayIndex=2;}],
    ['PASSIVE','ordered passive Buff IDs 99174/4/800289',d=>{claim(d).passiveBuffIds=[800289];}],
    ['PASSIVE','ordered passive Buff IDs 99174/4/800290',d=>{claim(d,1).passiveBuffIds=[800290];}],
    ['PASSIVE','ordered passive Buff IDs 99174/7/800291',d=>{claim(d,2).passiveBuffIds=[800292];}],
    ['PASSIVE','ordered passive Buff IDs 99174/4/800289',d=>{claim(d).passiveBuffIds.push(800289);}],
    ['CONDITION','literal Buff conditions 99174/4/800289',d=>{claim(d).conditions[0].conditionParams=[873];}],
    ['RELATION','NORMAL final display witness 99174/4/800289',d=>{claim(d).normalFinalDisplayWitness.connectionId=991744;}],
    ['RELATION','NORMAL final display witness 99174/4/800290',d=>{d.relations.records=d.relations.records.filter(r=>r.heroId!==99174||r.jobId!==873);}],
    ['RELATION','NORMAL final display witness 99174/4/800289',d=>{d.mobility.records=d.mobility.records.filter(r=>r.heroId!==99174||r.jobId!==871);}],
    ['RELATION','exact two NORMAL final mobility jobs for Hero99174',d=>{d.mobility.records.push({heroId:99174,jobId:1220,connectionId:377});}],
    ['OWNER','duplicate historical claim 99174/4/800289',d=>{d.historical.records.push(claim(d));}],
    ['OWNER','Hero99174 has no earlier raw-condition ownership',d=>{d.historical.records.push({...claim(d),skillId:801861});}],
    ['OWNER','exact ordered internal claims',d=>{d.internal.records[0].passiveBuffIds=[800289];}],
  ];
  assert.equal(cases.length,18);
  for (const [code,message,mutate] of cases) {
    const d=structuredClone(input);
    mutate(d);
    const expected=`NORMAL Heart Fetter raw conditions [${code}]: ${message}`;
    assert.throws(()=>validateNormalHeartFetterCrossedSinglePassiveTwoNormalJobsDivergentPilot1Data(d),error=>error.message===expected);
    console.log(expected);
  }
  console.log('NORMAL Heart Fetter crossed-single-passive two-job divergent pilot1 focused negatives: PASS (18)');
}
