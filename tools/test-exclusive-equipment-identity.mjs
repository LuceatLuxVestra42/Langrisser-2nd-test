import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateExclusiveEquipmentIdentity } from './validate-exclusive-equipment-identity.mjs';

const canonical = JSON.parse(await readFile('canonical/exclusive-equipment.v1.json', 'utf8'));
const evidence = JSON.parse(await readFile('evidence/exclusive-equipment-identity.v1.json', 'utf8'));
assert.deepEqual(validateExclusiveEquipmentIdentity({ canonical, evidence }), {
  canonicalCount: evidence.claims.claimB.records.length,
  claimAObservedCount: evidence.claims.claimA.records.length,
  claimBObservedCount: evidence.claims.claimB.records.length,
  exactMatch: evidence.claims.claimB.records.length,
  missing: 0,
  unexpected: 0,
  duplicates: 0
});

const expectFailure = (code, mutateCanonical, mutateEvidence) => {
  const c = structuredClone(canonical);
  const e = structuredClone(evidence);
  if (mutateCanonical) mutateCanonical(c);
  if (mutateEvidence) mutateEvidence(e);
  assert.throws(
    () => validateExclusiveEquipmentIdentity({ canonical: c, evidence: e }),
    error => String(error?.message).includes('[' + code + ']')
  );
};

expectFailure('CANONICAL_ID_SET_MISMATCH', x => x.records.pop());
expectFailure('CANONICAL_ID_SET_MISMATCH', x => x.records.push({ equipmentId: 999999 }));
expectFailure('CANONICAL_DUPLICATE_ID', x => { x.records[1].equipmentId = x.records[0].equipmentId; });

expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimB.records.pop(); });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimB.records.push(structuredClone(x.claims.claimB.records[0])); x.claims.claimB.records.at(-1).equipmentId = 999999; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimB.records[0].acquisitionClass = 'generic-equipment'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimB.records[0].classificationBasis = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimA.provenance.commit = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimA.provenance.path = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.claims.claimA.provenance.gitBlobSha1 = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.semanticDecision.commit = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.semanticDecision.path = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.semanticDecision.gitBlobSha1 = 'tampered'; });
expectFailure('EVIDENCE_INTEGRITY_MISMATCH', null, x => { x.semanticDecision.classification = 'generic-equipment'; });

expectFailure('CANONICAL_SCOPE_LEAKAGE', x => { x.records[0].heroId = 1; });
expectFailure('CANONICAL_SCOPE_LEAKAGE', x => { x.records[0].nameKo = '...'; });
expectFailure('CANONICAL_SCOPE_LEAKAGE', x => { x.records[0].effectText = '...'; });
expectFailure('CANONICAL_SCOPE_LEAKAGE', x => { x.records[0].releaseStatus = 'released'; });

process.stdout.write('Exclusive Equipment identity negatives: PASS (canonical/evidence set tamper, pinned provenance tamper, class tamper, and scope leakage)\n');

// Run the real stats CLI against isolated data, preserving the identity suite above.
const { spawnSync } = await import('node:child_process');
const { mkdir, mkdtemp, rm, writeFile } = await import('node:fs/promises');
const { tmpdir } = await import('node:os');
const { join, resolve } = await import('node:path');
const cli = resolve('tools/validate-exclusive-equipment-lv50-stats.mjs');
const paths = {
  identity: 'canonical/exclusive-equipment.v1.json',
  evidence: 'evidence/exclusive-equipment-identity.v1.json',
  owner: 'canonical/exclusive-equipment-lv50-stats.v1.json',
  proof: 'evidence/source/equipment/exclusive-equipment-lv50-stats-pilot5.v1.json',
  first: 'evidence/source/equipment/exclusive-equipment-lv50-stats-first65.v1.json',
  second: 'evidence/source/equipment/exclusive-equipment-lv50-stats-second65.v1.json',
  final: 'evidence/source/equipment/exclusive-equipment-lv50-stats-final32.v1.json'
};
const original = {};
for (const [key, path] of Object.entries(paths)) original[key] = await readFile(path, 'utf8');
const entireOwner = JSON.parse(original.owner);
const allOwner = {...entireOwner, scope:'Internal Exclusive Equipment level-50 numeric stats pilot and two batches', records:entireOwner.records.slice(0,135)};
const final = JSON.parse(original.final);
const fullOwner = {...allOwner, scope:'Internal Exclusive Equipment level-50 numeric stats pilot and first batch', records:allOwner.records.slice(0,70)};
const second = JSON.parse(original.second);
const owner = {...fullOwner, scope:'Internal Exclusive Equipment level-50 numeric stats pilot', records:fullOwner.records.slice(0,5)};
const first = JSON.parse(original.first);
original.owner = JSON.stringify(owner, null, 2) + '\n';
const proof = JSON.parse(original.proof);
assert.deepEqual(owner.records.map(row => [row.equipmentId, ...row.properties.map(
  ({ slot, propertyId, maxValue }) => [slot, propertyId, maxValue])]), [
  [273, [1, 2, 107], [2, 1, 437]],
  [638, [1, 2, 107], [2, 1, 437]],
  [274, [1, 5, 48], [2, 1, 583]],
  [275, [1, 3, 54], [2, 1, 583]],
  [276, [1, 5, 65], [2, 1, 364]]
]);
assert.deepEqual(proof.records.map(row => [row.rawFields.ID, row.recordLocator]),
  [[273, '/230'], [638, '/495'], [274, '/231'], [275, '/232'], [276, '/233']]);

const prefix = 'Exclusive Equipment Lv50 stats validation failed: ';
const success = 'Exclusive Equipment Lv50 stats: PASS (167 records; 334 properties)\n';
let checks = 0;
async function runCli(stderr, overrides = {}) {
  const cwd = await mkdtemp(join(tmpdir(), 'exclusive-lv50-'));
  try {
    await mkdir(join(cwd, 'canonical'));
    await mkdir(join(cwd, 'evidence/source/equipment'), { recursive: true });
    for (const [key, text] of Object.entries({ ...original, ...overrides })) {
      if (text !== null) await writeFile(join(cwd, paths[key]), text);
    }
    const result = spawnSync(process.execPath, [cli], { cwd, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, stderr ? 1 : 0, stderr || success);
    assert.equal(result.stdout, stderr ? '' : success);
    assert.equal(result.stderr, stderr);
    checks++;
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}
const json = value => JSON.stringify(value, null, 2) + '\n';
async function reject(reason, mutate) {
  const o = structuredClone(owner);
  const p = structuredClone(proof);
  mutate(o, p);
  await runCli(prefix + reason + '\n', { owner: json(o), proof: json(p) });
}

await runCli('', { owner: json(entireOwner) });
await runCli('Exclusive Equipment identity validation failed [EVIDENCE_INTEGRITY_MISMATCH]: preserved predecessor evidence blob does not match its pinned content\n',
  { evidence: original.evidence + '\n', proof: null });
for (const role of ['owner', 'proof']) {
  await runCli(prefix + role + ' file missing\n', { [role]: null });
  await runCli(prefix + role + ' JSON invalid\n', { [role]: '{' });
}
await reject('owner schema mismatch', o => { o.level = 49; });
await reject('owner schema mismatch', o => { o.scope = 'General SSR'; });
await reject('owner schema mismatch', o => { o.records[0].extra = true; });
await reject('owner schema mismatch', o => { o.records[0].properties.pop(); });
await reject('owner schema mismatch', o => { delete o.records[0].properties[0].slot; });
await reject('owner schema mismatch', o => { o.records[0].properties[0].extra = 1; });
await reject('proof schema mismatch', (_, p) => { p.schemaVersion = 2; });
await reject('proof schema mismatch', (_, p) => { delete p.records[0].recordLocator; });
await reject('proof schema mismatch', (_, p) => { delete p.records[0].rawFields.Property2_ID; });
await reject('proof source pin mismatch', (_, p) => { p.sources.consumer.ref = 'main'; });
await reject('duplicate owner Equipment ID=273', o => { o.records[1].equipmentId = 273; });
await reject('owner ID set or order mismatch', o => { o.records.pop(); });
await reject('owner ID set or order mismatch', o => { [o.records[0], o.records[1]] = [o.records[1], o.records[0]]; });
await reject('owner Equipment ID is not approved Exclusive Equipment: 6', o => { o.records[0].equipmentId = 6; });
await reject('duplicate proof Equipment ID=273', (_, p) => { p.records[1].rawFields.ID = 273; });
await reject('proof Equipment ID set or order mismatch', (_, p) => { p.records.pop(); });
await reject('proof Equipment ID set or order mismatch', (_, p) => {
  p.records[0].rawFields.ID = 638;
  p.records[1].rawFields.ID = 273;
});
await reject('equipment physical locator mismatch for ID=273', (_, p) => {
  p.records[0].recordLocator = '/495';
  p.records[1].recordLocator = '/230';
});
await reject('equipment Rank mismatch for ID=273', (_, p) => { p.records[0].rawFields.Rank = 3; });
for (const value of [null, '9']) {
  await reject('equipment raw integer mismatch for ID=273', (_, p) => { p.records[0].rawFields.Property1_Value = value; });
}
await reject('proof ordered raw projection digest mismatch', (_, p) => { p.records[0].rawFields.Property1_Value++; });
await reject('proof ordered raw projection digest mismatch', (o, p) => {
  const raw = p.records[0].rawFields;
  for (const field of ['ID', 'Value', 'LevelUpValue']) {
    const a = 'Property1_' + field;
    const b = 'Property2_' + field;
    [raw[a], raw[b]] = [raw[b], raw[a]];
  }
  o.records[0].properties.reverse().forEach((property, i) => { property.slot = i + 1; });
});
await reject('owner typed Lv50 stats mismatch for ID=273', o => { o.records[0].properties.reverse(); });
for (const key of ['slot', 'propertyId', 'maxValue']) {
  await reject('owner typed Lv50 stats mismatch for ID=273', o => { o.records[0].properties[0][key]++; });
}
// Rounding 0.9 per level before multiplying by 49 would produce 53 instead of 48.
await reject('owner typed Lv50 stats mismatch for ID=274', o => { o.records[2].properties[0].maxValue = 53; });
await reject('owner proof pointer mismatch for ID=273', o => { o.records[0].provenance = o.records[1].provenance; });
await runCli(prefix + 'proof bytes mismatch\n', { proof: original.proof + '\n', owner: original.owner + '\n' });
await runCli(prefix + 'owner bytes mismatch\n', { owner: original.owner + '\n' });

await runCli(prefix + 'first65 owner scope mismatch\n', { first:null });
const rejectFirst = async (reason, change, extra={}) => {
 const o=structuredClone(fullOwner), f=structuredClone(first), p=structuredClone(proof);
 change(o,f,p); await runCli(prefix+reason+'\n',{owner:json(o),first:json(f),proof:json(p),...extra});
};
await runCli(prefix+'first65 proof file missing\n',{owner:json(fullOwner),first:null});
await runCli(prefix+'first65 proof JSON invalid\n',{owner:json(fullOwner),first:'{'});
await rejectFirst('first65 proof schema mismatch',(_,f)=>{f.schemaVersion=2});
await rejectFirst('first65 proof source pin mismatch',(_,f)=>{f.sources.equipment.ref='main'});
await rejectFirst('first65 owner schema mismatch',o=>{delete o.records[5].properties[0].slot});
await rejectFirst('first65 owner schema mismatch',o=>{o.records[5].properties[0].extra=1});
await rejectFirst('first65 owner schema mismatch',o=>{o.records[5].properties.pop()});
await rejectFirst('duplicate owner Equipment ID=278',o=>{o.records[7].equipmentId=278});
await rejectFirst('first65 owner ID set or order mismatch',o=>{[o.records[5],o.records[6]]=[o.records[6],o.records[5]]});
await rejectFirst('first65 owner ID set or order mismatch',o=>{o.records.pop()});
await rejectFirst('owner Equipment ID is not approved Exclusive Equipment: 6',o=>{o.records[5].equipmentId=6});
await rejectFirst('first65 proof Equipment ID set or order mismatch',(_,f)=>{f.records.pop()});
await rejectFirst('duplicate first65 proof Equipment ID=277',(_,f)=>{f.records[1].rawFields.ID=277});
await rejectFirst('first65 equipment physical locator mismatch for ID=278',(_,f)=>{f.records[1].recordLocator='/251'});
await rejectFirst('first65 equipment Rank mismatch for ID=278',(_,f)=>{f.records[1].rawFields.Rank=3});
await rejectFirst('first65 proof schema mismatch',(_,f)=>{delete f.records[1].rawFields.Property1_ID});
await rejectFirst('first65 equipment raw integer mismatch for ID=278',(_,f)=>{f.records[1].rawFields.Property1_Value=null});
await rejectFirst('first65 proof ordered raw projection digest mismatch',(_,f)=>{f.records[1].rawFields.Property1_Value++});
await rejectFirst('first65 owner typed Lv50 stats mismatch for ID=281',o=>{const r=o.records.find(x=>x.equipmentId===281);[r.properties[0].propertyId,r.properties[1].propertyId]=[r.properties[1].propertyId,r.properties[0].propertyId]});
await rejectFirst('first65 owner proof pointer mismatch for ID=278',o=>{o.records[6].provenance=o.records[5].provenance});
await runCli(prefix+'first65 proof bytes mismatch\n',{owner:json(fullOwner)+'\n',first:original.first+'\n'});
await runCli(prefix+'owner bytes mismatch\n',{owner:json(fullOwner)+'\n'});

await rejectFirst('equipment physical locator mismatch for ID=273', (_,f,p)=>{p.records[0].recordLocator='/495'}, {first:null});
await runCli(prefix+'proof bytes mismatch\n',{owner:json(fullOwner),proof:original.proof+'\n',first:null});
await rejectFirst('owner restore bytes mismatch',o=>{const r=o.records[0];const id=r.equipmentId;delete r.equipmentId;r.equipmentId=id}, {first:null});
await rejectFirst('first65 proof Equipment ID set or order mismatch',(_,f)=>{[f.records[0],f.records[1]]=[f.records[1],f.records[0]]});
await rejectFirst('first65 equipment physical locator mismatch for ID=294',(_,f)=>{f.records.find(x=>x.rawFields.ID===294).recordLocator='/235'});
await rejectFirst('first65 proof ordered raw projection digest mismatch',(_,f)=>{const r=f.records.find(x=>x.rawFields.ID===281).rawFields;[r.Property1_ID,r.Property2_ID]=[r.Property2_ID,r.Property1_ID]});
await rejectFirst('first65 proof ordered raw projection digest mismatch',(o,f)=>{const r=f.records.find(x=>x.rawFields.ID===281).rawFields;[r.Property1_ID,r.Property2_ID]=[r.Property2_ID,r.Property1_ID];const v=o.records.find(x=>x.equipmentId===281).properties;[v[0].propertyId,v[1].propertyId]=[v[1].propertyId,v[0].propertyId]});
await rejectFirst('first65 owner typed Lv50 stats mismatch for ID=281',o=>{const v=o.records.find(x=>x.equipmentId===281).properties;[v[0].slot,v[1].slot]=[v[1].slot,v[0].slot]});
await rejectFirst('first65 owner proof pointer mismatch for ID=278',o=>{o.records[6].provenance=proofPathForPilot()});
function proofPathForPilot(){return 'evidence/source/equipment/exclusive-equipment-lv50-stats-pilot5.v1.json#/records/0'}

await runCli(prefix+'second65 owner scope mismatch\n',{owner:json(fullOwner),second:null});
const rejectSecond=async(reason,change,extra={})=>{const o=structuredClone(allOwner),q=structuredClone(second),f=structuredClone(first),p=structuredClone(proof);change(o,q,f,p);await runCli(prefix+reason+'\n',{owner:json(o),second:json(q),first:json(f),proof:json(p),...extra})};
await runCli(prefix+'second65 proof file missing\n',{owner:json(allOwner),second:null});
await runCli(prefix+'second65 proof JSON invalid\n',{owner:json(allOwner),second:'{'});
await rejectSecond('second65 proof schema mismatch',(_,q)=>{q.schemaVersion=2});
await rejectSecond('second65 proof source pin mismatch',(_,q)=>{q.sources.consumer.ref='main'});
await rejectSecond('second65 owner schema mismatch',o=>{delete o.records[70].provenance});
await rejectSecond('second65 owner schema mismatch',o=>{o.records[70].properties[0].extra=1});
await rejectSecond('second65 owner schema mismatch',o=>{o.records[70].properties.pop()});
await rejectSecond('duplicate owner Equipment ID=478',o=>{o.records[71].equipmentId=478});
await rejectSecond('second65 owner ID set or order mismatch',o=>{[o.records[70],o.records[71]]=[o.records[71],o.records[70]]});
await rejectSecond('second65 owner ID set or order mismatch',o=>{o.records.pop()});
await rejectSecond('owner Equipment ID is not approved Exclusive Equipment: 6',o=>{o.records[70].equipmentId=6});
await rejectSecond('second65 proof Equipment ID set or order mismatch',(_,q)=>{q.records.pop()});
await rejectSecond('duplicate second65 proof Equipment ID=478',(_,q)=>{q.records[1].rawFields.ID=478});
await rejectSecond('second65 proof Equipment ID set or order mismatch',(_,q)=>{[q.records[0],q.records[1]]=[q.records[1],q.records[0]]});
await rejectSecond('second65 equipment physical locator mismatch for ID=478',(_,q)=>{q.records[0].recordLocator='/343'});
await rejectSecond('second65 equipment Rank mismatch for ID=478',(_,q)=>{q.records[0].rawFields.Rank=3});
await rejectSecond('second65 proof schema mismatch',(_,q)=>{delete q.records[0].rawFields.Property1_ID});
await rejectSecond('second65 equipment raw integer mismatch for ID=478',(_,q)=>{q.records[0].rawFields.Property1_Value=null});
await rejectSecond('second65 equipment raw integer mismatch for ID=478',(_,q)=>{q.records[0].rawFields.Property1_Value='3'});
await rejectSecond('second65 proof ordered raw projection digest mismatch',(_,q)=>{q.records[0].rawFields.Property1_Value++});
await rejectSecond('second65 proof ordered raw projection digest mismatch',(o,q)=>{const r=q.records.find(x=>x.rawFields.ID===498).rawFields;for(const k of ['ID','Value','LevelUpValue']) [r['Property1_'+k],r['Property2_'+k]]=[r['Property2_'+k],r['Property1_'+k]];const v=o.records.find(x=>x.equipmentId===498).properties;[v[0].propertyId,v[1].propertyId]=[v[1].propertyId,v[0].propertyId]});
await rejectSecond('second65 owner typed Lv50 stats mismatch for ID=571',o=>{o.records.find(x=>x.equipmentId===571).properties[1].propertyId=1});
await rejectSecond('second65 owner typed Lv50 stats mismatch for ID=498',o=>{const v=o.records.find(x=>x.equipmentId===498).properties;[v[0].slot,v[1].slot]=[v[1].slot,v[0].slot]});
await rejectSecond('second65 owner proof pointer mismatch for ID=478',o=>{o.records[70].provenance=o.records[0].provenance});
await rejectSecond('second65 owner proof pointer mismatch for ID=478',o=>{o.records[70].provenance=o.records[5].provenance});
await rejectSecond('second65 owner proof pointer mismatch for ID=478',o=>{o.records[70].provenance=o.records[71].provenance});
await runCli(prefix+'second65 proof bytes mismatch\n',{owner:json(allOwner)+'\n',second:original.second+'\n'});
await runCli(prefix+'owner bytes mismatch\n',{owner:json(allOwner)+'\n'});
await rejectSecond('equipment physical locator mismatch for ID=273',(_,q,f,p)=>{p.records[0].recordLocator='/495'},{second:null});
await runCli(prefix+'proof bytes mismatch\n',{owner:json(allOwner),proof:original.proof+'\n',second:null});
await rejectSecond('first65 equipment physical locator mismatch for ID=278',(_,q,f)=>{f.records[1].recordLocator='/251'},{second:null});
await runCli(prefix+'first65 proof bytes mismatch\n',{owner:json(allOwner),first:original.first+'\n',second:null});
await rejectSecond('first65 owner restore bytes mismatch',o=>{const r=o.records[6];const id=r.equipmentId;delete r.equipmentId;r.equipmentId=id},{second:null});

await runCli(prefix+'final32 owner scope mismatch\n',{owner:json(allOwner),final:null});
const rejectFinal=async(reason,change,extra={})=>{const o=structuredClone(entireOwner),z=structuredClone(final),q=structuredClone(second),f=structuredClone(first),p=structuredClone(proof);change(o,z,q,f,p);await runCli(prefix+reason+'\n',{owner:json(o),final:json(z),second:json(q),first:json(f),proof:json(p),...extra})};
await runCli(prefix+'final32 proof file missing\n',{owner:json(entireOwner),final:null});
await runCli(prefix+'final32 proof JSON invalid\n',{owner:json(entireOwner),final:'{'});
await rejectFinal('final32 proof schema mismatch',(_,z)=>{z.schemaVersion=2});
await rejectFinal('final32 proof source pin mismatch',(_,z)=>{z.sources.consumer.ref='main'});
await rejectFinal('final32 owner schema mismatch',o=>{delete o.records[135].provenance});
await rejectFinal('final32 owner schema mismatch',o=>{o.records[135].properties[0].extra=1});
await rejectFinal('final32 owner schema mismatch',o=>{o.records[135].properties.pop()});
await rejectFinal('final32 owner row count mismatch',o=>{o.records.pop()});
await rejectFinal('final32 owner row count mismatch',o=>{o.records.push(structuredClone(o.records[135]))});
await rejectFinal('duplicate owner Equipment ID=579',o=>{o.records[136].equipmentId=579});
await rejectFinal('owner Equipment ID is not approved Exclusive Equipment: 6',o=>{o.records[135].equipmentId=6});
await rejectFinal('final32 owner ID set or order mismatch',o=>{[o.records[135],o.records[136]]=[o.records[136],o.records[135]]});
await rejectFinal('final32 proof Equipment ID set or order mismatch',(_,z)=>{z.records.pop()});
await rejectFinal('duplicate final32 proof Equipment ID=579',(_,z)=>{z.records[1].rawFields.ID=579});
await rejectFinal('final32 proof Equipment ID set or order mismatch',(_,z)=>{[z.records[0],z.records[1]]=[z.records[1],z.records[0]]});
await rejectFinal('final32 equipment physical locator mismatch for ID=579',(_,z)=>{z.records[0].recordLocator='/455'});
await rejectFinal('final32 equipment Rank mismatch for ID=579',(_,z)=>{z.records[0].rawFields.Rank=3});
await rejectFinal('final32 proof schema mismatch',(_,z)=>{delete z.records[0].rawFields.Property1_ID});
await rejectFinal('final32 equipment raw integer mismatch for ID=579',(_,z)=>{z.records[0].rawFields.Property1_Value=null});
await rejectFinal('final32 equipment raw integer mismatch for ID=579',(_,z)=>{z.records[0].rawFields.Property1_Value='3'});
await rejectFinal('final32 proof ordered raw projection digest mismatch',(_,z)=>{z.records[0].rawFields.Property1_Value++});
await rejectFinal('final32 owner typed Lv50 stats mismatch for ID=622',o=>{o.records.find(x=>x.equipmentId===622).properties[1].propertyId=1});
await rejectFinal('final32 owner typed Lv50 stats mismatch for ID=622',o=>{const v=o.records.find(x=>x.equipmentId===622).properties;[v[0].slot,v[1].slot]=[v[1].slot,v[0].slot]});
await rejectFinal('final32 owner proof pointer mismatch for ID=579',o=>{o.records[135].provenance=o.records[0].provenance});
await rejectFinal('final32 owner proof pointer mismatch for ID=579',o=>{o.records[135].provenance=o.records[136].provenance});
await runCli(prefix+'final32 proof bytes mismatch\n',{owner:json(entireOwner)+'\n',final:original.final+'\n'});
await runCli(prefix+'owner bytes mismatch\n',{owner:json(entireOwner)+'\n'});
await rejectFinal('second65 equipment physical locator mismatch for ID=478',(_,z,q)=>{q.records[0].recordLocator='/343'},{final:null});
await runCli(prefix+'second65 proof bytes mismatch\n',{owner:json(entireOwner),second:original.second+'\n',final:null});
await rejectFinal('second65 owner restore bytes mismatch',o=>{const r=o.records[70];const id=r.equipmentId;delete r.equipmentId;r.equipmentId=id},{final:null});
await rejectFinal('first65 equipment physical locator mismatch for ID=278',(_,z,q,f)=>{f.records[1].recordLocator='/251'},{final:null});
await rejectFinal('equipment physical locator mismatch for ID=273',(_,z,q,f,p)=>{p.records[0].recordLocator='/495'},{final:null});
await runCli(prefix+'proof bytes mismatch\n',{owner:json(entireOwner),proof:original.proof+'\n',final:null});
await runCli(prefix+'first65 proof bytes mismatch\n',{owner:json(entireOwner),first:original.first+'\n',final:null});
const oldExtra=structuredClone(allOwner);oldExtra.records.push(structuredClone(entireOwner.records[135]));
await runCli(prefix+'second65 owner ID set or order mismatch\n',{owner:json(oldExtra),final:null});
const oldShort=structuredClone(allOwner);oldShort.records.pop();
await runCli(prefix+'second65 owner ID set or order mismatch\n',{owner:json(oldShort),final:null});
await runCli(prefix+'owner bytes mismatch\n',{owner:json(allOwner)+'\n',final:null});
assert.equal(checks, 141);
process.stdout.write('Exclusive Equipment Lv50 stats tests: PASS (' + checks + ' checks)\n');
