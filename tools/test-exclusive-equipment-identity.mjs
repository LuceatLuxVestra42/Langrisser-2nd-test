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

// The restriction CLI uses identity and its own two documents only.
{
  const { projectRestrictionDisplay } = await import('./validate-general-ssr-equipment-restrictions.mjs');
  const restrictionCli = resolve('tools/validate-exclusive-equipment-restrictions.mjs');
  const files = {
    identity: paths.identity,
    evidence: paths.evidence,
    owner: 'canonical/exclusive-equipment-restrictions.v1.json',
    proof: 'evidence/source/equipment/exclusive-equipment-restrictions-pilot5.v1.json',
    first: 'evidence/source/equipment/exclusive-equipment-restrictions-first65.v1.json',
    second: 'evidence/source/equipment/exclusive-equipment-restrictions-second65.v1.json',
    final: 'evidence/source/equipment/exclusive-equipment-restrictions-final32.v1.json'
  };
  const pristine = {};
  for (const [role, path] of Object.entries(files)) pristine[role] = await readFile(path, 'utf8');
  const completeOwner = JSON.parse(pristine.owner);
  const finalOwner = {...completeOwner,scope:'Internal Exclusive Equipment frozen restriction display pilot and two batches',records:completeOwner.records.slice(0,135)};
  const entire = {...finalOwner,scope:'Internal Exclusive Equipment frozen restriction display pilot and first batch',records:finalOwner.records.slice(0,70)};
  const owner = {...entire,scope:'Internal Exclusive Equipment frozen restriction display pilot',records:entire.records.slice(0,5)};
  pristine.owner = json(owner);
  const proof = JSON.parse(pristine.proof);
  assert.deepEqual(owner.records.map(r => [r.equipmentId, r.mode, r.generalArmyIds,
    r.specialJobIds.length, r.redundantJobIdsCount, r.specialJobIds.includes(804)]), [
    [277, 'unrestricted-by-fields', [], 0, 0, false],
    [286, 'job-only', [], 3, 0, false],
    [478, 'army-plus-job-exceptions', [2, 3, 8], 63, 14, false],
    [487, 'army-plus-job-exceptions', [2, 9], 28, 49, true],
    [571, 'army-only', [8, 3], 0, 0, false]
  ]);
  const armyByJob = new Map(proof.jobs.map(({ rawFields }) => [rawFields.ID, rawFields.Army_ID]));
  assert.equal(armyByJob.get(804), 8);
  assert.deepEqual(proof.records[2].rawFields.JobIds, proof.records[3].rawFields.JobIds);

  // Synthetic duplicates exercise the projection alone, outside frozen raw admission.
  for (const i of [2, 3]) {
    const raw = structuredClone(proof.records[i].rawFields);
    assert.equal(raw.JobIds[0], 804);
    assert.equal(new Set(raw.JobIds).size, 77);
    if (i === 2) raw.JobIds.splice(1, 0, 804);
    else raw.JobIds.push(804);
    const display = projectRestrictionDisplay(raw, armyByJob);
    const { equipmentId, provenance, ...expected } = owner.records[i];
    assert.deepEqual(display, expected);
    assert.equal(display.redundantJobIdsCount, equipmentId === 478 ? 14 : 49);
    if (equipmentId === 487) {
      assert.equal(display.specialJobIds[0], 804);
      assert.equal(display.specialJobIds.filter(id => id === 804).length, 1);
    }
  }

  const prefix = 'Exclusive Equipment restrictions validation failed: ';
  const success = 'Exclusive Equipment restrictions: PASS (167 records)\n';
  let count = 0;
  async function run(stderr, overrides = {}) {
    const cwd = await mkdtemp(join(tmpdir(), 'exclusive-restrictions-'));
    try {
      await mkdir(join(cwd, 'canonical'));
      await mkdir(join(cwd, 'evidence/source/equipment'), { recursive: true });
      for (const [key, text] of Object.entries({ ...pristine, ...overrides })) {
        if (text !== null) await writeFile(join(cwd, files[key]), text);
      }
      const result = spawnSync(process.execPath, [restrictionCli], { cwd, encoding: 'utf8' });
      assert.ifError(result.error);
      assert.equal(result.status, stderr ? 1 : 0, stderr || success);
      assert.equal(result.stdout, stderr ? '' : success);
      assert.equal(result.stderr, stderr);
      count++;
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  }
  await run('', {owner:json(completeOwner)});
  await run('Exclusive Equipment identity validation failed [EVIDENCE_INTEGRITY_MISMATCH]: preserved predecessor evidence blob does not match its pinned content\n',
    { evidence: pristine.evidence + '\n', proof: null });
  for (const role of ['owner', 'proof']) {
    await run(prefix + role + ' file missing\n', { [role]: null });
    await run(prefix + role + ' JSON invalid\n', { [role]: '{' });
  }

  const job804 = p => p.jobs.find(row => row.rawFields.ID === 804);
  const swap = (array, i, j) => { [array[i], array[j]] = [array[j], array[i]]; };
  const cases = [
    ['owner schema mismatch', o => delete o.scope],
    ['owner schema mismatch', o => delete o.records[0].mode],
    ['proof schema mismatch', (o, p) => p.schemaVersion++],
    ['proof schema mismatch', (o, p) => delete p.records[0].rawFields.Rank],
    ['proof schema mismatch', (o, p) => delete job804(p).rawFields.Army_ID],
    ['proof schema mismatch', (o, p) => p.armies[0].rawFields.extra = 1],
    ['proof source pin mismatch', (o, p) => p.sources.job.ref = p.sources.consumer.ref],
    ['duplicate owner Equipment ID=277', o => o.records[1].equipmentId = 277],
    ['owner Equipment ID is not approved Exclusive Equipment: 6', o => o.records[0].equipmentId = 6],
    ['owner ID set or order mismatch', o => swap(o.records, 2, 3)],
    ['owner ID set or order mismatch', o => o.records.pop()],
    ['duplicate proof Equipment ID=277', (o, p) => p.records[1].rawFields.ID = 277],
    ['proof Equipment ID set or order mismatch', (o, p) => p.records[0].rawFields.ID = 275],
    ['proof Equipment ID set or order mismatch', (o, p) => p.records.pop()],
    ['proof Equipment ID set or order mismatch', (o, p) => swap(p.records, 2, 3)],
    ['equipment physical locator mismatch for ID=478', (o, p) => p.records[2].recordLocator = '/344'],
    ['equipment Rank mismatch for ID=478', (o, p) => p.records[2].rawFields.Rank = 3],
    ['equipment restriction key presence mismatch for ID=277', (o, p) => p.records[0].rawFields.ArmyIds = []],
    ['equipment restriction key presence mismatch for ID=571', (o, p) => delete p.records[4].rawFields.ArmyIds],
    ['equipment restriction array type mismatch for ID=286', (o, p) => p.records[1].rawFields.JobIds = null],
    ['equipment restriction array type mismatch for ID=286', (o, p) => p.records[1].rawFields.JobIds = '1204'],
    ['equipment restriction array type mismatch for ID=286', (o, p) => p.records[1].rawFields.JobIds = ['1204']],
    ['equipment restriction array type mismatch for ID=286', (o, p) => p.records[1].rawFields.JobIds[0] = '1204'],
    ['equipment raw projection digest mismatch', (o, p) => {
      p.records[4].rawFields.ArmyIds.reverse();
      o.records[4].generalArmyIds.reverse();
    }],
    ['equipment raw projection digest mismatch', (o, p) => {
      swap(p.records[2].rawFields.JobIds, 2, 3);
      swap(o.records[2].specialJobIds, 0, 1);
    }],
    ['equipment raw projection digest mismatch', (o, p) => p.records[2].rawFields.JobIds.push(804)],
    ['duplicate Job dependency ID=804', (o, p) => p.jobs.push(job804(p))],
    ['Job dependency ID set or order mismatch', (o, p) => p.jobs.pop()],
    ['Job dependency ID set or order mismatch', (o, p) =>
      p.jobs.push({ recordLocator: '/498', rawFields: { ID: 810, Army_ID: 8 } })],
    ['Job dependency ID set or order mismatch', (o, p) => swap(p.jobs, 0, 1)],
    ['duplicate Army dependency ID=2', (o, p) => p.armies.push(p.armies[0])],
    ['Army dependency ID set or order mismatch', (o, p) => p.armies.pop()],
    ['Army dependency ID set or order mismatch', (o, p) => swap(p.armies, 0, 1)],
    ['Job physical locator mismatch for ID=804', (o, p) => job804(p).recordLocator = '/497'],
    ['Job Army_ID mismatch for ID=804', (o, p) => job804(p).rawFields.Army_ID = 9],
    ['Job Army_ID mismatch for ID=804', (o, p) => job804(p).rawFields.Army_ID = '8'],
    ['Army physical locator mismatch for ID=8', (o, p) => p.armies[2].recordLocator = '/8'],
    ['Job dependency digest mismatch', (o, p) => {
      const { ID, Army_ID } = job804(p).rawFields;
      job804(p).rawFields = { Army_ID, ID };
    }],
    ['Army dependency digest mismatch', (o, p) => {
      const { recordLocator, rawFields } = p.armies[2];
      p.armies[2] = { rawFields, recordLocator };
    }],
    ['owner display projection mismatch for ID=478', o => o.records[2].specialJobIds.unshift(804)],
    ['owner display projection mismatch for ID=487', o => o.records[3].specialJobIds.shift()],
    ['owner display projection mismatch for ID=277', o => o.records[0].mode = 'army-only'],
    ['owner display projection mismatch for ID=571', o => o.records[4].generalArmyIds.reverse()],
    ['owner display projection mismatch for ID=571', o => o.records[4].redundantJobIdsCount++],
    ['owner proof pointer mismatch for ID=478', o => o.records[2].provenance = o.records[3].provenance]
  ];
  for (const [reason, mutate] of cases) {
    const o = structuredClone(owner);
    const p = structuredClone(proof);
    mutate(o, p);
    await run(prefix + reason + '\n', { owner: json(o), proof: json(p) });
  }
  await run(prefix + 'proof bytes mismatch\n', { proof: pristine.proof + '\n', owner: pristine.owner + '\n' });
  await run(prefix + 'owner bytes mismatch\n', { owner: pristine.owner + '\n' });
  assert.equal(count, 53);
  process.stdout.write('Exclusive Equipment restrictions tests: PASS (' + count + ' checks)\n');
  const first = JSON.parse(pristine.first);
  await run(prefix + 'first65 owner scope mismatch\n', {first:null});
  let firstChecks = 1;
  const firstCases = [
    ['first65 proof file missing', (o,p) => null],
    ['first65 proof JSON invalid', (o,p) => '{'],
    ['first65 proof schema mismatch', (o,p) => {p.schemaVersion++;}],
    ['first65 proof source pin mismatch', (o,p) => {p.sources.job.ref='bad';}],
    ['duplicate owner Equipment ID=273', (o,p) => {o.records[6].equipmentId=273;}],
    ['owner Equipment ID is not approved Exclusive Equipment: 6', (o,p) => {o.records[5].equipmentId=6;}],
    ['first65 owner ID set or order mismatch', (o,p) => {o.records.pop();}],
    ['first65 owner schema mismatch', (o,p) => {delete o.records[5].mode;}],
    ['first65 owner schema mismatch', (o,p) => {o.records[5].extra=1;}],
    ['duplicate first65 proof Equipment ID=273', (o,p) => {p.records[1].rawFields.ID=273;}],
    ['first65 proof Equipment ID set or order mismatch', (o,p) => {p.records.pop();}],
    ['first65 equipment physical locator mismatch for ID=275', (o,p) => {p.records.find(x=>x.rawFields.ID===275).recordLocator='/236';}],
    ['first65 equipment restriction key presence mismatch for ID=413', (o,p) => {p.records.find(x=>x.rawFields.ID===413).rawFields.ArmyIds=[];}],
    ['first65 equipment Rank mismatch for ID=274', (o,p) => {p.records.find(x=>x.rawFields.ID===274).rawFields.Rank=3;}],
    ['first65 equipment restriction array type mismatch for ID=274', (o,p) => {p.records.find(x=>x.rawFields.ID===274).rawFields.JobIds=null;}],
    ['first65 equipment raw projection digest mismatch', (o,p) => {p.records.find(x=>x.rawFields.ID===274).rawFields.JobIds.reverse();}],
    ['first65 Job dependency ID set or order mismatch', (o,p) => {p.jobs.shift();}],
    ['first65 Job dependency ID set or order mismatch', (o,p) => {p.jobs.push(proof.jobs.find(x=>x.rawFields.ID===804));}],
    ['first65 owner display projection mismatch for ID=274', (o,p) => {const r=o.records.find(x=>x.equipmentId===274);r.specialJobIds=r.specialJobIds.filter(id=>id!==804 && id!==1214);}],
    ['first65 owner display projection mismatch for ID=280', (o,p) => {o.records.find(x=>x.equipmentId===280).specialJobIds.push(804,1214);}],
    ['duplicate first65 Job dependency ID=286', (o,p) => {p.jobs.push(p.jobs.find(x=>x.rawFields.ID===286));}],
    ['first65 Job physical locator mismatch for ID=286', (o,p) => {p.jobs.find(x=>x.rawFields.ID===286).recordLocator='/131';}],
    ['first65 Job Army_ID mismatch for ID=286', (o,p) => {p.jobs.find(x=>x.rawFields.ID===286).rawFields.Army_ID=3;}],
    ['first65 Job dependency digest mismatch', (o,p) => {const r=p.jobs.find(x=>x.rawFields.ID===286).rawFields; p.jobs.find(x=>x.rawFields.ID===286).rawFields={Army_ID:r.Army_ID,ID:r.ID};}],
    ['duplicate first65 Army dependency ID=27', (o,p) => {p.armies.push(p.armies.find(x=>x.rawFields.ID===27));}],
    ['first65 Army dependency ID set or order mismatch', (o,p) => {p.armies.pop();}],
    ['first65 Army physical locator mismatch for ID=27', (o,p) => {p.armies.find(x=>x.rawFields.ID===27).recordLocator='/25';}],
    ['first65 Army dependency digest mismatch', (o,p) => {const r=p.armies[0]; p.armies[0]={rawFields:r.rawFields,recordLocator:r.recordLocator};}],
    ['first65 owner display projection mismatch for ID=413', (o,p) => {o.records.find(x=>x.equipmentId===413).mode='army-only';}],
    ['first65 owner proof pointer mismatch for ID=273', (o,p) => {o.records[5].provenance=o.records[0].provenance;}]
  ];
  for (const [reason,mutate] of firstCases) {
    const o=structuredClone(entire), p=structuredClone(first);
    const result=mutate(o,p);
    await run(prefix+reason+'\n',{owner:json(o),first:result===null ? null : typeof result==='string' ? result : json(p)});
    firstChecks++;
  }
  await run(prefix+'first65 proof bytes mismatch\n',{owner:json(entire)+'\n',first:pristine.first+'\n'});firstChecks++;
  await run(prefix+'owner bytes mismatch\n',{owner:json(entire)+'\n'});firstChecks++;
  for (const [reason, mutate] of [
    ['equipment physical locator mismatch for ID=478', (o,p)=>{p.records[2].recordLocator='/344';}],
    ['Job physical locator mismatch for ID=804', (o,p)=>{p.jobs.find(x=>x.rawFields.ID===804).recordLocator='/497';}],
    ['proof bytes mismatch', (o,p)=>{}],
    ['owner restore bytes mismatch', (o,p)=>{const r=o.records[2];delete r.equipmentId;r.equipmentId=478;}]
  ]) {
    const o=structuredClone(entire),p=structuredClone(proof);mutate(o,p);
    await run(prefix+reason+'\n',{owner:json(o),proof:json(p)+(reason==='proof bytes mismatch'?'\n':''),first:null});firstChecks++;
  }
  assert.equal(firstChecks,37);
  process.stdout.write('Exclusive Equipment restrictions first65 tests: PASS ('+firstChecks+' checks)\n');

  const second = JSON.parse(pristine.second);
  const oldFirst = JSON.parse(pristine.first);
  const newcases = [];
  const add = (reason, mutate) => newcases.push([reason,mutate]);
  add('proof bytes mismatch',(o,p,q,r)=>({proof:json(p)+'\n',second:null}));
  add('owner restore bytes mismatch',(o,p,q,r)=>{let x=o.records[2];delete x.equipmentId;x.equipmentId=478;return {second:null};});
  add('first65 proof bytes mismatch',(o,p,q,r)=>({first:json(q)+'\n',second:null}));
  add('owner bytes mismatch',(o,p,q,r)=>{let x=o.records[5];delete x.equipmentId;x.equipmentId=273;return {second:null};});
  add('first65 owner scope mismatch',(o,p,q,r)=>({owner:json(owner),first:null,second:null}));
  add('second65 owner scope mismatch',(o,p,q,r)=>({owner:json(entire),second:null}));
  add('second65 proof file missing',(o,p,q,r)=>({second:null}));
  add('second65 proof JSON invalid',(o,p,q,r)=>({second:'{'}));
  add('second65 owner schema mismatch',(o)=>{delete o.records[70].mode;});
  add('second65 owner schema mismatch',(o)=>{o.records[70].extra=1;});
  add('second65 proof schema mismatch',(o,p,q,r)=>{r.schemaVersion++;});
  for (const key of ['records','jobs']) add('second65 proof schema mismatch',(o,p,q,r)=>{delete r[key];});
  add('second65 proof source pin mismatch',(o,p,q,r)=>{r.sources.job.ref='bad';});
  add('duplicate owner Equipment ID=476',(o)=>{o.records.find(x=>x.equipmentId===477).equipmentId=476;});
  add('owner Equipment ID is not approved Exclusive Equipment: 6',(o)=>{o.records[70].equipmentId=6;});
  add('second65 owner ID set or order mismatch',(o)=>{swap(o.records,70,71);});
  add('second65 owner ID set or order mismatch',(o)=>{o.records.pop();});
  add('second65 owner ID set or order mismatch',(o)=>{o.records.at(-1).equipmentId=580;});
  add('duplicate second65 proof Equipment ID=476',(o,p,q,r)=>{r.records[1].rawFields.ID=476;});
  add('second65 proof Equipment ID set or order mismatch',(o,p,q,r)=>{r.records.pop();});
  add('second65 proof Equipment ID set or order mismatch',(o,p,q,r)=>{swap(r.records,0,1);});
  add('second65 proof Equipment ID set or order mismatch',(o,p,q,r)=>{r.records.push({...r.records.at(-1),rawFields:{...r.records.at(-1).rawFields,ID:580}});});
  add('second65 equipment physical locator mismatch for ID=476',(o,p,q,r)=>{r.records[0].recordLocator='/396';});
  add('second65 equipment Rank mismatch for ID=476',(o,p,q,r)=>{r.records[0].rawFields.Rank=3;});
  add('second65 equipment restriction key presence mismatch for ID=476',(o,p,q,r)=>{delete r.records[0].rawFields.ArmyIds;});
  add('second65 equipment restriction array type mismatch for ID=476',(o,p,q,r)=>{r.records[0].rawFields.JobIds=null;});
  add('second65 equipment raw projection digest mismatch',(o,p,q,r)=>{swap(r.records[0].rawFields.JobIds,0,1);});
  add('second65 equipment raw projection digest mismatch',(o,p,q,r)=>{let x=r.records.find(x=>x.rawFields.ID===512).rawFields;x.JobIds=x.JobIds.filter(id=>id!==20233);});
  for(const id of [20233,20234,20235]) add('second65 Job dependency ID set or order mismatch',(o,p,q,r)=>{r.jobs=r.jobs.filter(x=>x.rawFields.ID!==id);});
  add('second65 Job dependency ID set or order mismatch',(o,p,q,r)=>{r.jobs.push(p.jobs.find(x=>x.rawFields.ID===804));});
  add('second65 Job dependency ID set or order mismatch',(o,p,q,r)=>{swap(r.jobs,0,1);});
  add('duplicate second65 Job dependency ID=20233',(o,p,q,r)=>{r.jobs.push(r.jobs[0]);});
  for(const [id,loc] of [[20233,'/175'],[20234,'/176'],[20235,'/174']]) add('second65 Job physical locator mismatch for ID='+id,(o,p,q,r)=>{r.jobs.find(x=>x.rawFields.ID===id).recordLocator=loc;});
  for(const id of [20233,20234,20235]) add('second65 Job Army_ID mismatch for ID='+id,(o,p,q,r)=>{r.jobs.find(x=>x.rawFields.ID===id).rawFields.Army_ID=8;});
  add('second65 Job dependency digest mismatch',(o,p,q,r)=>{let x=r.jobs[0].rawFields;r.jobs[0].rawFields={Army_ID:x.Army_ID,ID:x.ID};});
  add('second65 Army dependency ID set or order mismatch',(o,p,q,r)=>{r.armies.push(q.armies.find(x=>x.rawFields.ID===27));});
  add('second65 owner display projection mismatch for ID=512',(o)=>{o.records.find(x=>x.equipmentId===512).specialJobIds.push(20233);});
  add('second65 owner display projection mismatch for ID=476',(o)=>{let x=o.records[70],y=o.records.find(x=>x.equipmentId===579);x.mode=y.mode;x.generalArmyIds=y.generalArmyIds;x.specialJobIds=y.specialJobIds;x.redundantJobIdsCount=y.redundantJobIdsCount;});
  add('second65 owner proof pointer mismatch for ID=476',(o)=>{o.records[70].provenance=o.records[5].provenance;});
  add('second65 owner proof pointer mismatch for ID=476',(o)=>{o.records[70].provenance=o.records.find(x=>x.equipmentId===539).provenance;});
  add('second65 proof bytes mismatch',(o,p,q,r)=>({owner:json(o)+'\n',second:json(r)+'\n'}));
  add('owner bytes mismatch',(o)=>({owner:json(o)+'\n'}));
  let secondChecks=0;
  for (const [reason,mutate] of newcases) {
    const o=structuredClone(finalOwner),p=structuredClone(proof),q=structuredClone(oldFirst),r=structuredClone(second);
    const overrides=mutate(o,p,q,r) ?? {};
    await run(prefix+reason+'\n',{owner:json(o),proof:json(p),first:json(q),second:json(r),...overrides});
    secondChecks++;
  }
  assert.equal(secondChecks, 49);
  process.stdout.write('Exclusive Equipment restrictions second65 tests: PASS ('+secondChecks+' checks)\n');

  const finalProof = JSON.parse(pristine.final);
  const oldSecond = JSON.parse(pristine.second);
  const finalCases = [];
  const addFinal = (reason, mutate) => finalCases.push([reason,mutate]);
  addFinal('proof bytes mismatch',(o,p,q,r,s)=>({proof:json(p)+'\n',final:null}));
  addFinal('owner restore bytes mismatch',(o,p,q,r,s)=>{let x=o.records[2];delete x.equipmentId;x.equipmentId=478;return {final:null};});
  addFinal('first65 proof bytes mismatch',(o,p,q,r,s)=>({first:json(q)+'\n',final:null}));
  addFinal('second65 proof bytes mismatch',(o,p,q,r,s)=>({second:json(r)+'\n',final:null}));
  addFinal('owner bytes mismatch',(o,p,q,r,s)=>{let x=o.records.find(x=>x.equipmentId===476);delete x.equipmentId;x.equipmentId=476;return {final:null};});
  addFinal('final32 owner scope mismatch',(o,p,q,r,s)=>({owner:json(finalOwner),final:null}));
  addFinal('final32 proof file missing',(o,p,q,r,s)=>({final:null}));
  addFinal('final32 proof JSON invalid',(o,p,q,r,s)=>({final:'{'}));
  addFinal('final32 owner schema mismatch',(o)=>{delete o.records[135].mode;});
  addFinal('final32 owner schema mismatch',(o)=>{o.records[135].extra=1;});
  addFinal('final32 proof schema mismatch',(o,p,q,r,s)=>{s.schemaVersion=2;});
  addFinal('final32 proof schema mismatch',(o,p,q,r,s)=>{delete s.armies;});
  addFinal('final32 proof source pin mismatch',(o,p,q,r,s)=>{s.sources.job.ref='bad';});
  addFinal('duplicate owner Equipment ID=580',(o)=>{o.records.find(x=>x.equipmentId===581).equipmentId=580;});
  addFinal('owner Equipment ID is not approved Exclusive Equipment: 6',(o)=>{o.records[135].equipmentId=6;});
  addFinal('final32 owner ID set or order mismatch',(o)=>{swap(o.records,135,136);});
  addFinal('final32 owner ID set or order mismatch',(o)=>{o.records.pop();});
  addFinal('duplicate final32 proof Equipment ID=580',(o,p,q,r,s)=>{s.records[1].rawFields.ID=580;});
  addFinal('final32 proof Equipment ID set or order mismatch',(o,p,q,r,s)=>{swap(s.records,0,1);});
  addFinal('final32 equipment physical locator mismatch for ID=580',(o,p,q,r,s)=>{s.records[0].recordLocator='/491';});
  addFinal('final32 equipment Rank mismatch for ID=580',(o,p,q,r,s)=>{s.records[0].rawFields.Rank=3;});
  addFinal('final32 equipment restriction key presence mismatch for ID=580',(o,p,q,r,s)=>{delete s.records[0].rawFields.ArmyIds;});
  addFinal('final32 equipment restriction array type mismatch for ID=580',(o,p,q,r,s)=>{s.records[0].rawFields.JobIds=null;});
  addFinal('final32 equipment raw projection digest mismatch',(o,p,q,r,s)=>{let x=s.records.find(x=>x.rawFields.ID===622).rawFields;x.JobIds=x.JobIds.filter(id=>id!==20812);});
  addFinal('final32 Job dependency ID set or order mismatch',(o,p,q,r,s)=>{s.jobs=s.jobs.filter(x=>x.rawFields.ID!==20812);});
  addFinal('final32 Job dependency ID set or order mismatch',(o,p,q,r,s)=>{s.jobs=s.jobs.filter(x=>x.rawFields.ID!==20813);});
  addFinal('final32 Job physical locator mismatch for ID=20812',(o,p,q,r,s)=>{s.jobs[0].recordLocator='/599';});
  addFinal('final32 Job physical locator mismatch for ID=20813',(o,p,q,r,s)=>{s.jobs[1].recordLocator='/598';});
  addFinal('final32 Job Army_ID mismatch for ID=20812',(o,p,q,r,s)=>{s.jobs[0].rawFields.Army_ID=2;});
  addFinal('final32 Job Army_ID mismatch for ID=20813',(o,p,q,r,s)=>{s.jobs[1].rawFields.Army_ID=2;});
  addFinal('final32 Job dependency digest mismatch',(o,p,q,r,s)=>{const x=s.jobs[0].rawFields;s.jobs[0].rawFields={Army_ID:x.Army_ID,ID:x.ID};});
  addFinal('final32 Army dependency ID set or order mismatch',(o,p,q,r,s)=>{s.armies.push(q.armies.find(x=>x.rawFields.ID===27));});
  addFinal('final32 owner display projection mismatch for ID=580',(o)=>{let x=o.records[135],y=o.records[136];x.mode=y.mode;x.generalArmyIds=y.generalArmyIds;x.specialJobIds=y.specialJobIds;x.redundantJobIdsCount=y.redundantJobIdsCount;});
  addFinal('final32 owner proof pointer mismatch for ID=580',(o)=>{o.records[135].provenance=o.records.find(x=>x.equipmentId===634).provenance;});
  addFinal('final32 proof bytes mismatch',(o,p,q,r,s)=>({owner:json(o)+'\n',final:json(s)+'\n'}));
  addFinal('owner bytes mismatch',(o)=>({owner:json(o)+'\n'}));
  let finalChecks=0;
  for (const [reason,mutate] of finalCases) {
    const o=structuredClone(completeOwner),p=structuredClone(proof),q=structuredClone(oldFirst),r=structuredClone(oldSecond),s=structuredClone(finalProof);
    const overrides=mutate(o,p,q,r,s) ?? {};
    await run(prefix+reason+'\n',{owner:json(o),proof:json(p),first:json(q),second:json(r),final:json(s),...overrides});
    finalChecks++;
  }
  assert.equal(finalChecks, 36);
  process.stdout.write('Exclusive Equipment restrictions final32 tests: PASS ('+finalChecks+' checks)\n');

}
