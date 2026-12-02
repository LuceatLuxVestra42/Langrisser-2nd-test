import { createHash } from 'node:crypto';
import { readLanceGoldSource } from './hero-16-integrated-publication-contract.mjs';
import { previousReferenceScope, lianaCastingInput } from './liana-casting-input.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { batchEvidencePath, validateCastingReferenceBatch, validateHero15CastingLawTemplateReferencesData } from './validate-hero15-casting-law-template-references.mjs';

const ownerPath = 'canonical/hero-casting-law-template-references.v1.json';
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const [evidence, rawOwner, batch, registry] = await Promise.all([
  'evidence/source/jobs/hero15-casting-law-template-references.v1.json', ownerPath,
  batchEvidencePath, 'canonical/hero-identities.v1.json',
].map(read));
const canonical = lianaCastingInput(ownerPath, rawOwner);
const fresh = () => ({ evidence: structuredClone(evidence), canonical: structuredClone(canonical) });
const expected = { heroId: 15, templateReferences: 5, orderedTemplateIds: [14, 12, 37, 40, 41], materialOrEffectSemantics: false, publication: false };
assert.deepEqual(validateHero15CastingLawTemplateReferencesData(fresh()), expected);

const cases = [
  [d => { d.evidence.sourceSnapshot.commit = '0'.repeat(40); }, 'source commit'],
  [d => { d.evidence.sourceSnapshot.tree = '0'.repeat(40); }, 'source tree'],
  [d => { d.evidence.heroSource.blobSha1 = '0'.repeat(40); }, 'HeroInfo blob'],
  [d => { d.evidence.heroSource.sha256 = '0'.repeat(64); }, 'HeroInfo hash'],
  [d => { d.evidence.heroSource.recordLocator = 'ConfigDataHeroInfo#ID=14'; }, 'Hero locator'],
  [d => { d.evidence.heroSource.sourceArrayIndex = 15; }, 'Hero record index'],
  [d => { d.evidence.heroSource.fields.ID = 14; }, 'Hero identity'],
  [d => { d.evidence.heroSource.fields.CastingLawTemplates_ID[0] = 12; }, 'source array value'],
  [d => { d.evidence.heroSource.fields.CastingLawTemplates_ID.reverse(); }, 'source array order'],
  [d => { d.evidence.templateSource.blobSha1 = '0'.repeat(40); }, 'template blob'],
  [d => { d.evidence.templateRecords[0].fields.ID = 13; }, 'template endpoint ID'],
  [d => { d.evidence.templateRecords[0].sourceArrayIndex = 12; }, 'template record index'],
  [d => { d.evidence.templateRecords.pop(); }, 'missing endpoint'],
  [d => { d.evidence.templateRecords[0].recordLocator = 'ConfigDataCastingLawTemplateInfo#ID=14'; }, 'endpoint locator'],
  [d => { d.evidence.interpretation.transformation = 'Sort template IDs numerically'; }, 'unsupported transformation'],
  [d => { d.canonical.records[0].templateId = 12; }, 'canonical endpoint mismatch'],
  [d => { d.canonical.records[0].heroId = 8; }, 'wrong Hero relation'],
  [d => { d.canonical.records[0].templateNamespace = 'ConfigDataHeroInfo.ID'; }, 'namespace confusion'],
  [d => { d.canonical.records[0].sourceArrayIndex = 1; }, 'array locator mismatch'],
  [d => { d.canonical.records.pop(); }, 'missing Canonical relation'],
  [d => { d.canonical.records[4].templateId = 14; }, 'duplicate/misordered reference'],
  [d => { d.canonical.records[0].costProfile = 'A'; }, 'cost semantics escalation'],
  [d => { d.canonical.records[0].equipmentType = 1; }, 'slot semantics escalation'],
  [d => { d.canonical.records[0].unlockCondition = true; }, 'unlock semantics escalation'],
  [d => { d.canonical.records[0].combatEffect = 'invented'; }, 'effect escalation'],
  [d => { d.canonical.records[0].publicationApproval = true; }, 'publication escalation'],
];
for (const [mutate, label] of cases) {
  const data = fresh();
  mutate(data);
  assert.throws(() => validateHero15CastingLawTemplateReferencesData(data), undefined, `must reject ${label}`);
}
console.log(`Hero 15 Casting Law template-reference negative controls: PASS (${cases.length})`);

const original = { canonical: rawOwner, evidence: batch, registry };
validateCastingReferenceBatch(original);
const previous = { ...rawOwner, scope: previousReferenceScope, records: rawOwner.records.slice(0, 10) };
assert.deepEqual(lianaCastingInput(ownerPath, previous), canonical);
assert.equal(createHash('sha256').update(JSON.stringify(canonical)).digest('hex'),
  'c6a212941bbafb4bbc061ad615170d9a58692248a24ef017ffdea4089e3c7213');
const broadenedScope = rawOwner.scope.replace('no cost, equipment, mastery, unlock, effect, or publication claims.', 'cost and effect claims approved.');
assert.throws(() => lianaCastingInput(ownerPath, { ...rawOwner, scope: broadenedScope }),
  { message: 'Casting Law reference owner scope mismatch' });

const first = (data, id) => data.canonical.records.find(row => row.heroId === id);
const controls = [
  [d => { d.canonical = structuredClone(canonical); }, 'Casting Law batch scope mismatch'],
  [d => { d.canonical.records = canonical.records; }, 'Casting Law closed owner population mismatch'],
  [d => { d.canonical.scope = broadenedScope; }, 'Casting Law batch scope mismatch'],
  [d => {
    assert.equal(first(d, 17).templateId, first(d, 30).templateId);
    first(d, 17).evidenceProvenance = first(d, 30).evidenceProvenance;
  }, 'Hero 17 sourceArrayIndex=0 evidenceProvenance mismatch'],
  [d => {
    assert.deepEqual(d.evidence.heroRecords[0].fields.CastingLawTemplates_ID, d.evidence.heroRecords[4].fields.CastingLawTemplates_ID);
    d.evidence.heroRecords[0].sourceArrayIndex = d.evidence.heroRecords[4].sourceArrayIndex;
  }, 'Hero 17 source position mismatch'],
  [d => {
    const ids = d.evidence.heroRecords[1].fields.CastingLawTemplates_ID;
    [ids[0], ids[1]] = [ids[1], ids[0]];
    const [a, b] = d.canonical.records.filter(row => row.heroId === 18);
    [a.templateId, b.templateId] = [b.templateId, a.templateId];
    [a.endpointProvenance, b.endpointProvenance] = [b.endpointProvenance, a.endpointProvenance];
  }, 'Hero 18 source order mismatch'],
  [d => { first(d, 17).endpointProvenance = first(d, 18).endpointProvenance; }, 'Hero 17 sourceArrayIndex=0 endpointProvenance mismatch'],
  [d => { d.evidence.templateRecords[0].sourceArrayIndex = 1; }, 'Casting Law template endpoint position mismatch'],
  [d => { d.canonical.records.pop(); }, 'Casting Law closed owner population mismatch'],
  [d => { d.canonical.records.push(d.canonical.records.at(-1)); }, 'Casting Law closed owner population mismatch'],
  [d => { d.canonical.records[11] = structuredClone(first(d, 17)); }, 'Hero 17 sourceArrayIndex=1 evidenceProvenance mismatch'],
  [d => { first(d, 30).heroId = 31; }, 'Casting Law closed owner population mismatch'],
  [d => { d.registry.records = d.registry.records.filter(r => r.heroId !== 17); }, 'Hero 17 registry endpoint mismatch'],
  [d => { d.evidence.heroRecords[0].registryEndpoint = d.evidence.heroRecords[4].registryEndpoint; }, 'Hero 17 evidence record mismatch'],
  [d => { d.evidence.heroSource.sha256 = '0'.repeat(64); }, 'Casting Law batch source pins mismatch'],
  [d => { first(d, 16).sourceArrayIndex = 1; }, 'Casting Law preserved owner mismatch'],
];
for (const [alter, firstError] of controls) {
  const copy = structuredClone(original);
  validateCastingReferenceBatch(copy);
  alter(copy);
  assert.notDeepEqual(copy, original);
  assert.throws(() => validateCastingReferenceBatch(copy), error => error.message.split('\n')[0] === firstError);
  validateCastingReferenceBatch(original);
}
const lance = await readLanceGoldSource(read);
assert.equal(lance.length, 5);
await assert.rejects(() => readLanceGoldSource(async path => {
  const data = await read(path);
  if (path === ownerPath) data.records.push({ ...data.records.at(-1), heroId: 31 });
  return data;
}), { message: 'Lance gold shared population mismatch' });
assert.deepEqual(await readLanceGoldSource(read), lance);
console.log(`Casting Law batch and publication boundaries: PASS (${controls.length} batch mutations, Liana projection digest, Lance shared population)`);
