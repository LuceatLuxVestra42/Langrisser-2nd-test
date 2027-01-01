import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  PINNED_GENERAL_SSR_SOURCE,
  compareCandidateSourceRecord,
  screenGeneralSsrEquipmentIncrement as screen,
  verifyPinnedGeneralSsrSource,
} from './general-ssr-equipment-increment-contract.mjs';

import {
  maxEffectSourcePath,
  validateGeneralSsrMaxEffectSource,
  repeatMaxEffectSourcePath,
  validateGeneralSsrRepeatMaxEffectSource,
  secondRepeatMaxEffectSourcePath,
  validateGeneralSsrSecondRepeatMaxEffectSource,
  finalRepeatMaxEffectSourcePath,
  validateGeneralSsrFinalRepeatMaxEffectSource,
  sharedPairMaxEffectSourcePath,
  validateGeneralSsrSharedPairMaxEffectSource,
} from './validate-general-ssr-equipment-max-effect-source.mjs';

const read = async path => JSON.parse(await readFile(path, 'utf8'));
const canonical = await read('canonical/general-ssr-equipment.v1.json');
const exclusive = await read('canonical/exclusive-equipment.v1.json');
const candidate = id => ({
  equipmentId: id,
  candidateDomain: 'GENERAL_SSR_EQUIPMENT',
  source: {
    repository: PINNED_GENERAL_SSR_SOURCE.repository,
    version: PINNED_GENERAL_SSR_SOURCE.commit,
    path: PINNED_GENERAL_SSR_SOURCE.path,
    recordLocator: `${PINNED_GENERAL_SSR_SOURCE.path}#ID=${id}`,
    fieldLocator: `${PINNED_GENERAL_SSR_SOURCE.path}#ID=${id}/Rank`,
    fields: { ID: id, Rank: 5 },
  },
  selectionEvidence: null,
});
const input = { candidates: [candidate(99999999)], sourceIdentity: { ...PINNED_GENERAL_SSR_SOURCE } };
const before = structuredClone(input);
const positiveStructure = await screen(input);
assert.equal(positiveStructure.baseline.generalSsrCanonical, 206);
assert.equal(positiveStructure.baseline.exclusiveEquipment, 167);
assert.deepEqual(positiveStructure.candidates[0], {
  equipmentId: 99999999,
  structuralScreen: 'PASS',
  sourceIdentity: 'NOT_VERIFIED',
  sourceRecord: 'NOT_VERIFIED',
  membership: 'MANUAL_REVIEW',
  status: 'REVIEW',
  canonicalAdmission: 'NOT_APPROVED',
  localizationAdmission: 'NOT_APPROVED',
  assetAdmission: 'NOT_APPROVED',
  publication: 'NOT_APPROVED',
});
assert.deepEqual(input, before, 'screening must not mutate its inputs');

const block = async (items, reason) => {
  const result = await screen({ candidates: items, sourceIdentity: { ...PINNED_GENERAL_SSR_SOURCE } });
  assert.equal(result.candidates[0].status, 'BLOCKER');
  assert.equal(result.candidates[0].reason, reason);
};
await block([candidate('12')], 'INVALID_CANDIDATE_ID');
await block([candidate(canonical.records[0].id)], 'CANONICAL_ID_COLLISION');
await block([candidate(exclusive.records[0].equipmentId)], 'EXCLUSIVE_EQUIPMENT_ID_COLLISION');
await block([candidate(99999999), candidate(99999999)], 'DUPLICATE_CANDIDATE_ID');
for (const id of [265, 266, 267, 268, 288, 289, 290, 291]) await block([candidate(id)], 'CANONICAL_ID_COLLISION');
await block([(() => { const c = candidate(99999999); c.source.fields.ID++; return c; })()], 'CANDIDATE_SOURCE_FIELDS_INVALID');
await block([(() => { const c = candidate(99999999); c.source.recordLocator += '/wrong'; return c; })()], 'SOURCE_RECORD_LOCATOR_MISMATCH');
await block([(() => { const c = candidate(99999999); c.source.fieldLocator += '/wrong'; return c; })()], 'SOURCE_FIELD_LOCATOR_MISMATCH');
await block([(() => { const c = candidate(99999999); c.relationLocalId = 42; return c; })()], 'CANDIDATE_SCHEMA_MISMATCH');
await block([(() => { const c = candidate(99999999); c.canonicalAdmission = 'APPROVED'; return c; })()], 'CANDIDATE_SCHEMA_MISMATCH');
await block([(() => { const c = candidate(99999999); c.publication = 'APPROVED'; return c; })()], 'CANDIDATE_SCHEMA_MISMATCH');

const pinnedTamper = await screen({
  candidates: [candidate(99999999)],
  sourceIdentity: { ...PINNED_GENERAL_SSR_SOURCE, commit: 'f'.repeat(40) },
});
assert.equal(pinnedTamper.candidates[0].sourceIdentity, 'NOT_VERIFIED', 'a changed Source Commit must not authenticate');
const blobTamper = await screen({
  candidates: [candidate(99999999)],
  sourceIdentity: { ...PINNED_GENERAL_SSR_SOURCE, gitBlobSha1: 'f'.repeat(40) },
});
assert.equal(blobTamper.candidates[0].sourceIdentity, 'NOT_VERIFIED', 'a changed Source Blob must not authenticate');
const digestOnly = await screen({
  candidates: [candidate(99999999)],
  sourceIdentity: { sha256: PINNED_GENERAL_SSR_SOURCE.sha256 },
});
assert.equal(digestOnly.candidates[0].sourceIdentity, 'NOT_VERIFIED', 'caller-supplied digest alone is not an anchor');
assert.throws(() => verifyPinnedGeneralSsrSource({
  sourceIdentity: { ...PINNED_GENERAL_SSR_SOURCE },
  sourceBytes: Buffer.from('[]'),
}), /SOURCE_BYTE_LENGTH_MISMATCH/);

const row = { ID: 99999999, Rank: 5, Name: 'fixture only' };
assert.doesNotThrow(() => compareCandidateSourceRecord(candidate(99999999), row));
assert.throws(() => compareCandidateSourceRecord(candidate(99999999), { ...row, ID: 7 }), /SOURCE_RECORD_ID_MISMATCH/);
assert.throws(() => compareCandidateSourceRecord(candidate(99999999), { ...row, Rank: 6 }), /SOURCE_FIELD_MISMATCH/);

const selectorClaim = candidate(99999998);
selectorClaim.selectionEvidence = {
  repository: 'fixture/research', version: 'unverified', locator: 'fixture#Rank=5',
  claim: 'Rank 5 means General SSR', scope: 'future General SSR membership', limitations: 'not independently admitted',
};
const selectorResult = await screen({ candidates: [selectorClaim], sourceIdentity: { ...PINNED_GENERAL_SSR_SOURCE } });
assert.equal(selectorResult.candidates[0].membership, 'MANUAL_REVIEW', 'Rank must not become a membership selector');
assert.equal(selectorResult.candidates[0].canonicalAdmission, 'NOT_APPROVED');
assert.equal(selectorResult.candidates[0].publication, 'NOT_APPROVED');

process.stdout.write('General SSR Equipment increment screening tests: PASS (206 baseline, 167 cross-domain collision set, ID/source boundaries, MANUAL_REVIEW and no admission/publication)\n');

const effectInputs = {
  evidenceBytes: await readFile(maxEffectSourcePath),
  identity: canonical,
  generated: await read('generated/general-ssr-equipment.v1.json'),
  skills: await read('canonical/skills.v1.json'),
};
assert.doesNotThrow(() => validateGeneralSsrMaxEffectSource(effectInputs));
const effectReject = (reason, modify) => {
  const test = { ...effectInputs };
  const evidence = JSON.parse(test.evidenceBytes.toString('utf8'));
  modify(evidence, test);
  test.evidenceBytes = Buffer.from(`${JSON.stringify(evidence, null, 2)}
`);
  assert.throws(() => validateGeneralSsrMaxEffectSource(test), reason);
};
effectReject(/source-only status/, evidence => { evidence.status = 'APPROVED'; });
effectReject(/ordered pilot membership/, evidence => { evidence.records.reverse(); });
effectReject(/ordered pilot membership/, evidence => { evidence.records[1] = evidence.records[0]; });
effectReject(/ordered pilot membership/, evidence => { evidence.records[0].equipmentId = 265; });
effectReject(/admitted general SSR/, (_, test) => {
  test.identity = { records: canonical.records.filter(row => row.id !== 6) };
});
effectReject(/admitted general SSR/, (_, test) => {
  test.generated = { equipment: test.generated.equipment.filter(row => row.equipmentId !== 6) };
});
effectReject(/physical source rows/, evidence => { evidence.records[0].skillRow = 11467; });
effectReject(/native ordered skill levels/, evidence => { evidence.records[0].orderedSkillLevels.reverse(); });
effectReject(/native ordered skill IDs/, evidence => {
  evidence.records[0].orderedSkillIds[0] = evidence.records[0].orderedSkillIds[1];
});
effectReject(/terminal exact SkillInfo join/, evidence => { evidence.records[0].orderedSkillIds.reverse(); });
effectReject(/terminal exact SkillInfo join/, evidence => {
  evidence.records[0].maxEffectSkillId = evidence.records[1].maxEffectSkillId;
  evidence.records[0].orderedSkillIds[4] = evidence.records[1].maxEffectSkillId;
});
effectReject(/existing canonical Skill overlap/, (_, test) => {
  test.skills = { records: [...test.skills.records, { skillId: 50069 }] };
});
effectReject(/reviewed raw source evidence bytes/, evidence => {
  evidence.records[0].sourceDesc = evidence.records[1].sourceDesc;
});
effectReject(/reviewed raw source evidence bytes/, evidence => {
  evidence.records[0].sourceDesc = evidence.records[0].sourceDesc.replace(/<\/?color[^>]*>/g, '');
});
effectReject(/reviewed raw source evidence bytes/, evidence => {
  [evidence.records[0].orderedSkillIds[0], evidence.records[0].orderedSkillIds[1]] =
    [evidence.records[0].orderedSkillIds[1], evidence.records[0].orderedSkillIds[0]];
});
effectReject(/reviewed raw source evidence bytes/, evidence => { evidence.sources.SkillInfo.commit = '0'.repeat(40); });
effectReject(/reviewed raw source evidence bytes/, evidence => { evidence.records[0].nameKo = 'fixture'; });
process.stdout.write('General SSR Equipment max-effect source pilot checks: PASS (5 source captures, no Skill admission)\n');

const repeatInputs = { ...effectInputs, evidenceBytes: await readFile(repeatMaxEffectSourcePath) };
assert.doesNotThrow(() => validateGeneralSsrRepeatMaxEffectSource(repeatInputs));
const repeatReject = (reason, modify) => {
  const test = { ...repeatInputs };
  const evidence = JSON.parse(test.evidenceBytes.toString('utf8'));
  modify(evidence, test);
  test.evidenceBytes = Buffer.from(JSON.stringify(evidence, null, 2) + '\n');
  assert.throws(() => validateGeneralSsrRepeatMaxEffectSource(test), reason);
};
repeatReject(/source-only status/, evidence => { evidence.status = 'APPROVED'; });
repeatReject(/ordered repeat membership/, evidence => { evidence.records[0].equipmentId = 6; });
repeatReject(/ordered repeat membership/, evidence => { evidence.records[1] = evidence.records[0]; });
repeatReject(/ordered repeat membership/, evidence => { evidence.records.reverse(); });
repeatReject(/admitted general SSR/, (_, test) => {
  test.identity = { records: canonical.records.filter(row => row.id !== 15) };
});
repeatReject(/admitted general SSR/, (_, test) => {
  test.generated = { equipment: test.generated.equipment.filter(row => row.equipmentId !== 15) };
});
repeatReject(/physical source rows/, evidence => { evidence.records[0].skillRow = evidence.records[1].skillRow; });
repeatReject(/physical source rows/, evidence => { evidence.records[0].stageRow += 1; });
repeatReject(/native ordered skill levels/, evidence => { evidence.records[0].orderedSkillLevels.reverse(); });
repeatReject(/native ordered skill IDs/, evidence => {
  evidence.records[0].orderedSkillIds[0] = evidence.records[0].orderedSkillIds[1];
});
repeatReject(/terminal exact SkillInfo join/, evidence => {
  evidence.records[0].maxEffectSkillId = evidence.records[1].maxEffectSkillId;
  evidence.records[0].orderedSkillIds[4] = evidence.records[1].maxEffectSkillId;
});
repeatReject(/existing canonical Skill overlap/, (_, test) => {
  test.skills = { records: [...test.skills.records, { skillId: 50079 }] };
});
repeatReject(/reviewed raw source evidence bytes/, evidence => {
  evidence.records[0].sourceName = evidence.records[1].sourceName;
});
repeatReject(/reviewed raw source evidence bytes/, evidence => {
  evidence.records[0].sourceDesc = evidence.records[0].sourceDesc.replace(/<[^>]+>/g, '');
});
repeatReject(/reviewed raw source evidence bytes/, evidence => {
  [evidence.records[0].orderedSkillIds[0], evidence.records[0].orderedSkillIds[1]] =
    [evidence.records[0].orderedSkillIds[1], evidence.records[0].orderedSkillIds[0]];
});
repeatReject(/reviewed raw source evidence bytes/, evidence => { evidence.sources.SkillInfo.commit = '0'.repeat(40); });
repeatReject(/reviewed raw source evidence bytes/, evidence => { evidence.records[0].nameKo = 'fixture'; });
process.stdout.write('General SSR Equipment max-effect repeat checks: PASS (65 source captures, no Skill admission)\n');

const secondRepeatInputs = { ...effectInputs, evidenceBytes: await readFile(secondRepeatMaxEffectSourcePath) };
assert.doesNotThrow(() => validateGeneralSsrSecondRepeatMaxEffectSource(secondRepeatInputs));
const secondRepeatReject = (reason, modify) => {
  const test = { ...secondRepeatInputs };
  const evidence = JSON.parse(test.evidenceBytes.toString('utf8'));
  modify(evidence, test);
  test.evidenceBytes = Buffer.from(JSON.stringify(evidence, null, 2) + '\n');
  assert.throws(() => validateGeneralSsrSecondRepeatMaxEffectSource(test), reason);
};
secondRepeatReject(/source-only status/, evidence => { evidence.status = 'APPROVED'; });
secondRepeatReject(/ordered second repeat membership/, evidence => { evidence.records[0].equipmentId = 6; });
secondRepeatReject(/ordered second repeat membership/, evidence => { evidence.records[1] = evidence.records[0]; });
secondRepeatReject(/ordered second repeat membership/, evidence => { evidence.records.reverse(); });
secondRepeatReject(/admitted general SSR/, (_, test) => {
  test.identity = { records: canonical.records.filter(row => row.id !== 198) };
});
secondRepeatReject(/admitted general SSR/, (_, test) => {
  test.generated = { equipment: test.generated.equipment.filter(row => row.equipmentId !== 198) };
});
secondRepeatReject(/physical source rows/, evidence => { evidence.records[0].skillRow = evidence.records[1].skillRow; });
secondRepeatReject(/physical source rows/, evidence => { evidence.records[0].stageRow += 1; });
secondRepeatReject(/native ordered skill levels/, evidence => { evidence.records[0].orderedSkillLevels.reverse(); });
secondRepeatReject(/native ordered skill IDs/, evidence => {
  evidence.records[0].orderedSkillIds[0] = evidence.records[0].orderedSkillIds[1];
});
secondRepeatReject(/terminal exact SkillInfo join/, evidence => {
  evidence.records[0].maxEffectSkillId = evidence.records[1].maxEffectSkillId;
  evidence.records[0].orderedSkillIds[4] = evidence.records[1].maxEffectSkillId;
});
secondRepeatReject(/existing canonical Skill overlap/, (_, test) => {
  test.skills = { records: [...test.skills.records, { skillId: 50736 }] };
});
secondRepeatReject(/reviewed raw source evidence bytes/, evidence => {
  evidence.records[0].sourceName = evidence.records[1].sourceName;
});
secondRepeatReject(/reviewed raw source evidence bytes/, evidence => {
  evidence.records[0].sourceDesc = evidence.records[0].sourceDesc.replace(/<[^>]+>/g, '');
});
secondRepeatReject(/reviewed raw source evidence bytes/, evidence => {
  [evidence.records[0].orderedSkillIds[0], evidence.records[0].orderedSkillIds[1]] =
    [evidence.records[0].orderedSkillIds[1], evidence.records[0].orderedSkillIds[0]];
});
secondRepeatReject(/reviewed raw source evidence bytes/, evidence => { evidence.sources.SkillInfo.commit = '0'.repeat(40); });
secondRepeatReject(/reviewed raw source evidence bytes/, evidence => { evidence.records[0].nameKo = 'fixture'; });
process.stdout.write('General SSR Equipment max-effect second repeat checks: PASS (65 source captures, no Skill admission)\n');

const finalRepeatInputs = { ...effectInputs, evidenceBytes: await readFile(finalRepeatMaxEffectSourcePath) };
assert.doesNotThrow(() => validateGeneralSsrFinalRepeatMaxEffectSource(finalRepeatInputs));
const finalRepeatReject = (reason, modify) => {
  const test = { ...finalRepeatInputs };
  const evidence = JSON.parse(test.evidenceBytes.toString('utf8'));
  modify(evidence, test);
  test.evidenceBytes = Buffer.from(JSON.stringify(evidence, null, 2) + '\n');
  assert.throws(() => validateGeneralSsrFinalRepeatMaxEffectSource(test), reason);
};
finalRepeatReject(/source-only status/, evidence => { evidence.status = 'APPROVED'; });
finalRepeatReject(/ordered final repeat membership/, evidence => { evidence.records[0].equipmentId = 6; });
finalRepeatReject(/ordered final repeat membership/, evidence => { evidence.records[1] = evidence.records[0]; });
finalRepeatReject(/ordered final repeat membership/, evidence => { evidence.records.reverse(); });
finalRepeatReject(/admitted general SSR/, (_, test) => {
  test.identity = { records: canonical.records.filter(row => row.id !== 506) };
});
finalRepeatReject(/admitted general SSR/, (_, test) => {
  test.generated = { equipment: test.generated.equipment.filter(row => row.equipmentId !== 506) };
});
finalRepeatReject(/physical source rows/, evidence => { evidence.records[0].skillRow = evidence.records[1].skillRow; });
finalRepeatReject(/physical source rows/, evidence => { evidence.records[0].stageRow += 1; });
finalRepeatReject(/native ordered skill levels/, evidence => { evidence.records[0].orderedSkillLevels.reverse(); });
finalRepeatReject(/native ordered skill IDs/, evidence => {
  evidence.records[0].orderedSkillIds[0] = evidence.records[0].orderedSkillIds[1];
});
finalRepeatReject(/terminal exact SkillInfo join/, evidence => {
  evidence.records[0].maxEffectSkillId = evidence.records[1].maxEffectSkillId;
  evidence.records[0].orderedSkillIds[4] = evidence.records[1].maxEffectSkillId;
});
finalRepeatReject(/existing canonical Skill overlap/, (_, test) => {
  test.skills = { records: [...test.skills.records, { skillId: 51541 }] };
});
finalRepeatReject(/reviewed raw source evidence bytes/, evidence => {
  evidence.records[0].sourceName = evidence.records[1].sourceName;
});
finalRepeatReject(/reviewed raw source evidence bytes/, evidence => {
  evidence.records[0].sourceDesc = evidence.records[0].sourceDesc.replace(/<[^>]+>/g, '');
});
finalRepeatReject(/reviewed raw source evidence bytes/, evidence => {
  [evidence.records[0].orderedSkillIds[0], evidence.records[0].orderedSkillIds[1]] =
    [evidence.records[0].orderedSkillIds[1], evidence.records[0].orderedSkillIds[0]];
});
finalRepeatReject(/reviewed raw source evidence bytes/, evidence => { evidence.sources.SkillInfo.commit = '0'.repeat(40); });
finalRepeatReject(/reviewed raw source evidence bytes/, evidence => { evidence.records[0].nameKo = 'fixture'; });
process.stdout.write('General SSR Equipment max-effect final repeat checks: PASS (57 source captures, no Skill admission)\n');

const sharedPairInputs = {
  ...effectInputs, evidenceBytes: await readFile(sharedPairMaxEffectSourcePath),
  priorEvidenceBytes: [effectInputs, repeatInputs, secondRepeatInputs, finalRepeatInputs].map(({ evidenceBytes }) => evidenceBytes),
};
assert.doesNotThrow(() => validateGeneralSsrSharedPairMaxEffectSource(sharedPairInputs));
const sharedPairReject = (reason, modify) => {
  const inputs = { ...sharedPairInputs };
  const evidence = JSON.parse(inputs.evidenceBytes.toString('utf8'));
  modify(evidence, inputs);
  inputs.evidenceBytes = Buffer.from(JSON.stringify(evidence, null, 2) + '\n');
  assert.throws(() => validateGeneralSsrSharedPairMaxEffectSource(inputs), reason);
};
sharedPairReject(/ordered shared pair membership/, e => { e.records.splice(2, 1); });
sharedPairReject(/ordered shared pair membership/, e => { e.records[2] = e.records[0]; });
sharedPairReject(/ordered shared pair membership/, e => { [e.records[0], e.records[1]] = [e.records[1], e.records[0]]; });
sharedPairReject(/exact ordered shared pair chain/, e => { e.records[2].orderedSkillIds = e.records[1].orderedSkillIds; });
sharedPairReject(/exact ordered shared pair chain/, e => { e.records[0].orderedSkillIds[0] = 50283; });
sharedPairReject(/shared pair chain Skill overlap/, (_, i) => {
  i.skills = { records: [...i.skills.records, { skillId: 50282 }] };
});
sharedPairReject(/exact prior single-owner evidence/, (_, i) => {
  const altered = JSON.parse(i.priorEvidenceBytes[0]);
  altered.records[0].orderedSkillIds[0] = 50282;
  i.priorEvidenceBytes = [Buffer.from(JSON.stringify(altered)), ...i.priorEvidenceBytes.slice(1)];
});
sharedPairReject(/physical source rows/, e => { e.records[2].equipmentRow = e.records[0].equipmentRow; });
sharedPairReject(/native ordered skill levels/, e => { e.records[0].orderedSkillLevels.reverse(); });
sharedPairReject(/terminal exact SkillInfo join/, e => { e.records[0].maxEffectSkillId = 50150; });
sharedPairReject(/admitted general SSR equipment endpoint/, (_, i) => {
  i.generated = { equipment: i.generated.equipment.filter(row => row.equipmentId !== 87) };
});
sharedPairReject(/source-only status/, e => { e.status = 'ADMITTED'; });
sharedPairReject(/reviewed raw source evidence bytes/, e => { e.records[0].sourceDesc += 'altered'; });
process.stdout.write('General SSR shared maximum-effect source checks: PASS (6 source captures, 3 exact pairs, no Skill admission)\n');
