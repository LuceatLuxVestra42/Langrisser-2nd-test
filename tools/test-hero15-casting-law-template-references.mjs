import { createHash } from 'node:crypto';
import { readLanceGoldSource } from './hero-16-integrated-publication-contract.mjs';
import { referenceScopeThrough99267, referenceScopeThrough99217, referenceScopeThrough99167, fiftyHeroReferenceScope, thirtyHeroReferenceScope, tenHeroReferenceScope, batchReferenceScope, previousReferenceScope, lianaCastingInput } from './liana-casting-input.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { evidenceThrough99287Path, validateCastingReferencesThrough99287, evidenceThrough99267Path, validateCastingReferencesThrough99267, evidenceThrough99217Path, validateCastingReferencesThrough99217, evidenceThrough99167Path, validateCastingReferencesThrough99167, batchEvidencePath, tenHeroEvidencePath, thirtyHeroEvidencePath, fiftyHeroEvidencePath, validateFiftyHeroCastingReferences, validateThirtyHeroCastingReferences, validateHero15CastingLawTemplateReferencesData } from './validate-hero15-casting-law-template-references.mjs';

const ownerPath = 'canonical/hero-casting-law-template-references.v1.json';
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const [evidence, rawOwner, previousEvidence, batch, latestEvidence, fiftyHeroEvidence, evidenceThrough99167, evidenceThrough99217, evidenceThrough99267, evidenceThrough99287, registry] = await Promise.all([
  'evidence/source/jobs/hero15-casting-law-template-references.v1.json', ownerPath,
  batchEvidencePath, tenHeroEvidencePath, thirtyHeroEvidencePath, fiftyHeroEvidencePath, evidenceThrough99167Path, evidenceThrough99217Path, evidenceThrough99267Path, evidenceThrough99287Path, 'canonical/hero-identities.v1.json',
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

const batchThrough99287 = { canonical: rawOwner, evidence: batch, registry, previousEvidence, latestEvidence, fiftyHeroEvidence, evidenceThrough99167, evidenceThrough99217, evidenceThrough99267, evidenceThrough99287 };
validateCastingReferencesThrough99287(batchThrough99287);
const batchThrough99267 = { ...batchThrough99287, canonical: { ...rawOwner, scope: referenceScopeThrough99267, records: rawOwner.records.slice(0, 1207) } };
assert.deepEqual(lianaCastingInput(ownerPath, batchThrough99267.canonical), canonical);
validateCastingReferencesThrough99267(batchThrough99267);
const expanded = { ...batchThrough99267, canonical: { ...rawOwner, scope: referenceScopeThrough99217, records: rawOwner.records.slice(0, 963) } };
assert.deepEqual(lianaCastingInput(ownerPath, expanded.canonical), canonical);
validateCastingReferencesThrough99217(expanded);
const current = { ...expanded, canonical: { ...rawOwner, scope: referenceScopeThrough99167, records: rawOwner.records.slice(0, 718) } };
assert.deepEqual(lianaCastingInput(ownerPath, current.canonical), canonical);
validateCastingReferencesThrough99167(current);
const full = { ...current, canonical: { ...rawOwner, scope: fiftyHeroReferenceScope, records: rawOwner.records.slice(0, 474) } };
assert.deepEqual(lianaCastingInput(ownerPath, full.canonical), canonical);
validateFiftyHeroCastingReferences(full);
const original = { ...full, canonical: { ...rawOwner, scope: thirtyHeroReferenceScope, records: rawOwner.records.slice(0, 230) } };
assert.deepEqual(lianaCastingInput(ownerPath, original.canonical), canonical);
validateThirtyHeroCastingReferences(original);
const previous = { ...rawOwner, scope: previousReferenceScope, records: rawOwner.records.slice(0, 10) };
assert.deepEqual(lianaCastingInput(ownerPath, previous), canonical);
assert.deepEqual(lianaCastingInput(ownerPath, { ...rawOwner, scope: batchReferenceScope, records: rawOwner.records.slice(0, 33) }), canonical);
assert.deepEqual(lianaCastingInput(ownerPath, { ...rawOwner, scope: tenHeroReferenceScope, records: rawOwner.records.slice(0, 82) }), canonical);
assert.equal(createHash('sha256').update(JSON.stringify(canonical)).digest('hex'),
  'c6a212941bbafb4bbc061ad615170d9a58692248a24ef017ffdea4089e3c7213');
const broadenedScope = rawOwner.scope.replace('no cost, equipment, mastery, unlock, effect, or publication claims.', 'gold and effect claims approved.');
assert.throws(() => lianaCastingInput(ownerPath, { ...rawOwner, scope: broadenedScope }),
  { message: 'Casting Law reference owner scope mismatch' });

const first = (data, id) => data.canonical.records.find(row => row.heroId === id);
function replaceLastHero(data, evidenceKey, evidencePath, lastId, replacementId, physicalIndex, ids) {
  const { heroRecords, templateRecords } = data[evidenceKey];
  const slot = heroRecords.length - 1;
  const source = heroRecords[slot];
  assert.equal(source.fields.ID, lastId);
  const registryIndex = data.registry.records.findIndex(row => row.heroId === replacementId);
  assert.ok(registryIndex >= 0);
  const records = data.canonical.records;
  const oldCount = source.fields.CastingLawTemplates_ID.length;
  const start = records.length - oldCount;
  assert.deepEqual(records.slice(start).map(row => row.templateId), source.fields.CastingLawTemplates_ID);
  for (const [i, row] of records.slice(start).entries()) {
    assert.equal(row.heroId, lastId);
    assert.equal(row.evidenceProvenance, `${evidencePath}#/heroRecords/${slot}/fields/CastingLawTemplates_ID/${i}`);
  }
  const replacement = ids.map((templateId, sourceArrayIndex) => {
    const endpoint = templateRecords.findIndex(record => record.fields.ID === templateId);
    assert.ok(endpoint >= 0);
    return {
      ...records[start], heroId: replacementId, sourceArrayIndex, templateId,
      evidenceProvenance: `${evidencePath}#/heroRecords/${slot}/fields/CastingLawTemplates_ID/${sourceArrayIndex}`,
      endpointProvenance: `${evidencePath}#/templateRecords/${endpoint}/fields/ID`,
    };
  });
  heroRecords[slot] = {
    sourceArrayIndex: physicalIndex, registryEndpoint: `canonical/hero-identities.v1.json#/records/${registryIndex}/heroId`,
    fields: { ID: replacementId, CastingLawTemplates_ID: ids },
  };
  records.splice(start, oldCount, ...replacement);
  assert.equal(records.length, start + ids.length);
}

function cutoffControls(evidenceKey, evidencePath, lastId, nextId, nextIndex, ids, duplicateId = lastId) {
  return [
    [d => {
      const source = d[evidenceKey].heroRecords.at(-1);
      assert.equal(source.fields.ID, lastId);
      const removed = d.canonical.records.pop();
      assert.equal(removed.heroId, lastId);
      assert.equal(source.fields.CastingLawTemplates_ID.pop(), removed.templateId);
    }, 'Casting Law closed owner population mismatch'],
    [d => {
      const slot = d.canonical.records.indexOf(first(d, duplicateId));
      assert.equal(d.canonical.records[slot + 1].sourceArrayIndex, 1);
      d.canonical.records[slot + 1] = structuredClone(d.canonical.records[slot]);
    }, `Hero ${duplicateId} sourceArrayIndex=1 evidenceProvenance mismatch`],
    [d => {
      replaceLastHero(d, evidenceKey, evidencePath, lastId, nextId, nextIndex, ids);
    }, 'Casting Law closed owner population mismatch'],
  ];
}

const controls = [
  [d => { d.canonical = structuredClone(canonical); }, 'Casting Law batch scope mismatch'],
  [d => { d.canonical.records = canonical.records; }, 'Casting Law closed owner population mismatch'],
  [d => { d.canonical.scope = broadenedScope; }, 'Casting Law batch scope mismatch'],
  [d => {
    assert.equal(first(d, 36).templateId, first(d, 39).templateId);
    first(d, 36).evidenceProvenance = first(d, 39).evidenceProvenance;
  }, 'Hero 36 sourceArrayIndex=0 evidenceProvenance mismatch'],
  [d => {
    assert.deepEqual(d.evidence.heroRecords[3].fields.CastingLawTemplates_ID, d.evidence.heroRecords[5].fields.CastingLawTemplates_ID);
    d.evidence.heroRecords[3].sourceArrayIndex = d.evidence.heroRecords[5].sourceArrayIndex;
  }, 'Hero 36 source position mismatch'],
  [d => {
    const ids = d.evidence.heroRecords[1].fields.CastingLawTemplates_ID;
    [ids[0], ids[1]] = [ids[1], ids[0]];
    const [a, b] = d.canonical.records.filter(row => row.heroId === 34);
    [a.templateId, b.templateId] = [b.templateId, a.templateId];
    [a.endpointProvenance, b.endpointProvenance] = [b.endpointProvenance, a.endpointProvenance];
  }, 'Hero 34 source order mismatch'],
  [d => { first(d, 36).endpointProvenance = first(d, 38).endpointProvenance; }, 'Hero 36 sourceArrayIndex=0 endpointProvenance mismatch'],
  [d => {
    const endpoint = d.evidence.templateRecords.find(row => row.fields.ID === 50);
    assert.equal(first(d, 38).templateId, 50);
    assert.equal(endpoint.sourceArrayIndex, 49);
    endpoint.sourceArrayIndex = 48;
  }, 'Casting Law template endpoint position mismatch'],
  [d => {
    const sourceArrays = d.latestEvidence.heroRecords.filter(row => [4, 8].includes(row.fields.ID));
    assert.equal(sourceArrays.length, 2);
    assert.deepEqual(sourceArrays[0].fields.CastingLawTemplates_ID, sourceArrays[1].fields.CastingLawTemplates_ID);
    first(d, 4).evidenceProvenance = first(d, 8).evidenceProvenance;
  }, 'Hero 4 sourceArrayIndex=0 evidenceProvenance mismatch'],
  [d => {
    const ids = d.latestEvidence.heroRecords[0].fields.CastingLawTemplates_ID;
    assert.deepEqual(ids.slice(0, 2), [3, 4]);
    [ids[0], ids[1]] = [ids[1], ids[0]];
    const [a, b] = d.canonical.records.filter(row => row.heroId === 1);
    [a.templateId, b.templateId] = [b.templateId, a.templateId];
    [a.endpointProvenance, b.endpointProvenance] = [b.endpointProvenance, a.endpointProvenance];
  }, 'Hero 1 source order mismatch'],
  ...cutoffControls('latestEvidence', thirtyHeroEvidencePath, 44, 45, 44, [2, 1, 30, 33, 41]),
  [d => { d.canonical.records.push(d.canonical.records.at(-1)); }, 'Casting Law closed owner population mismatch'],
  [d => {
    const slot = d.canonical.records.indexOf(first(d, 36));
    d.canonical.records[slot + 1] = structuredClone(first(d, 36));
  }, 'Hero 36 sourceArrayIndex=1 evidenceProvenance mismatch'],
  [d => { first(d, 39).heroId = 32; }, 'Casting Law closed owner population mismatch'],
  [d => { d.registry.records.find(row => row.heroId === 36).heroId = -1; }, 'Hero 36 registry endpoint mismatch'],
  [d => { d.evidence.heroRecords[3].registryEndpoint = d.evidence.heroRecords[5].registryEndpoint; }, 'Hero 36 evidence record mismatch'],
  [d => { d.evidence.heroSource.sha256 = '0'.repeat(64); }, 'Casting Law batch source pins mismatch'],
  [d => { first(d, 17).evidenceProvenance = first(d, 30).evidenceProvenance; }, 'Hero 17 sourceArrayIndex=0 evidenceProvenance mismatch'],
  [d => { d.previousEvidence.heroRecords[0].sourceArrayIndex = 29; }, 'Hero 17 source position mismatch'],
  [d => { first(d, 16).sourceArrayIndex = 1; }, 'Casting Law preserved owner mismatch'],
];
const heroSource = (data, id) => data.fiftyHeroEvidence.heroRecords.find(row => row.fields.ID === id);
const fiftyControls = [
  [d => { d.canonical = structuredClone(canonical); }, 'Casting Law batch scope mismatch'],
  [d => { d.canonical.scope = broadenedScope; }, 'Casting Law batch scope mismatch'],
  [d => { first(d, 44).templateId = 2; }, 'Hero 44 sourceArrayIndex=0 reference mismatch'],
  [d => {
    const ids = heroSource(d, 45).fields.CastingLawTemplates_ID;
    assert.deepEqual(ids.slice(0, 2), [2, 1]);
    [ids[0], ids[1]] = [ids[1], ids[0]];
    const [a, b] = d.canonical.records.filter(row => row.heroId === 45);
    [a.templateId, b.templateId] = [b.templateId, a.templateId];
    [a.endpointProvenance, b.endpointProvenance] = [b.endpointProvenance, a.endpointProvenance];
  }, 'Hero 45 source order mismatch'],
  [d => {
    const a = heroSource(d, 59), b = heroSource(d, 71);
    assert.deepEqual(a.fields.CastingLawTemplates_ID, b.fields.CastingLawTemplates_ID);
    assert.equal(b.sourceArrayIndex, 69);
    a.sourceArrayIndex = b.sourceArrayIndex;
  }, 'Hero 59 source position mismatch'],
  [d => {
    assert.deepEqual(heroSource(d, 59).fields.CastingLawTemplates_ID, heroSource(d, 75).fields.CastingLawTemplates_ID);
    first(d, 59).evidenceProvenance = first(d, 75).evidenceProvenance;
  }, 'Hero 59 sourceArrayIndex=0 evidenceProvenance mismatch'],
  [d => {
    const endpoint = d.fiftyHeroEvidence.templateRecords.find(row => row.fields.ID === 50);
    assert.equal(first(d, 94).templateId, 50);
    assert.equal(endpoint.sourceArrayIndex, 49);
    endpoint.sourceArrayIndex = 48;
  }, 'Casting Law template endpoint position mismatch'],
  [d => {
    assert.equal(first(d, 99).templateId, 46);
    assert.equal(first(d, 94).templateId, 50);
    first(d, 99).endpointProvenance = first(d, 94).endpointProvenance;
  }, 'Hero 99 sourceArrayIndex=0 endpointProvenance mismatch'],
  ...cutoffControls('fiftyHeroEvidence', fiftyHeroEvidencePath, 102, 103, 100, [4, 6, 30, 33, 41]),
];

const heroEvidenceRecord = (data, id, evidenceKey) => data[evidenceKey].heroRecords.find(row => row.fields.ID === id);

function equalArrayControls(hero, positionHero, expectedIndex, pointerHero, evidenceKey) {
  return [
    [d => {
      const source = heroEvidenceRecord(d, hero, evidenceKey);
      const other = heroEvidenceRecord(d, positionHero, evidenceKey);
      assert.deepEqual(source.fields.CastingLawTemplates_ID, other.fields.CastingLawTemplates_ID);
      assert.equal(other.sourceArrayIndex, expectedIndex);
      source.sourceArrayIndex = other.sourceArrayIndex;
    }, `Hero ${hero} source position mismatch`],
    [d => {
      assert.deepEqual(heroEvidenceRecord(d, hero, evidenceKey).fields.CastingLawTemplates_ID,
        heroEvidenceRecord(d, pointerHero, evidenceKey).fields.CastingLawTemplates_ID);
      first(d, hero).evidenceProvenance = first(d, pointerHero).evidenceProvenance;
    }, `Hero ${hero} sourceArrayIndex=0 evidenceProvenance mismatch`],
  ];
}

const controlsThrough99167 = [
  [d => { d.canonical = structuredClone(canonical); }, 'Casting Law batch scope mismatch'],
  [d => { d.canonical.scope = broadenedScope; }, 'Casting Law batch scope mismatch'],
  [d => { first(d, 102).templateId = -1; }, 'Hero 102 sourceArrayIndex=0 reference mismatch'],
  [d => {
    const heroes = d.evidenceThrough99167.heroRecords;
    const last = heroes.length - 1;
    assert.equal(heroes[0].fields.ID, 103);
    assert.equal(heroes[last].fields.ID, 99167);
    assert.deepEqual(heroes[0].fields.CastingLawTemplates_ID, heroes[last].fields.CastingLawTemplates_ID);
    const records = d.canonical.records;
    const start = records.indexOf(first(d, 103));
    const end = records.indexOf(first(d, 99167));
    [heroes[0], heroes[last]] = [heroes[last], heroes[0]];
    for (const i of heroes[0].fields.CastingLawTemplates_ID.keys()) {
      const left = records[start + i], right = records[end + i];
      assert.deepEqual([left.heroId, right.heroId, left.sourceArrayIndex, right.sourceArrayIndex], [103, 99167, i, i]);
      assert.equal(left.templateId, right.templateId);
      [left.evidenceProvenance, right.evidenceProvenance] = [right.evidenceProvenance, left.evidenceProvenance];
      [records[start + i], records[end + i]] = [right, left];
    }
  }, 'Casting Law closed owner population mismatch'],
  ...equalArrayControls(103, 99167, 149, 99167, 'evidenceThrough99167'),
  ...equalArrayControls(108, 116, 112, 134, 'evidenceThrough99167'),
  [d => {
    const ids = heroEvidenceRecord(d, 103, 'evidenceThrough99167').fields.CastingLawTemplates_ID;
    assert.deepEqual(ids.slice(0, 2), [4, 6]);
    [ids[0], ids[1]] = [ids[1], ids[0]];
    const [a, b] = d.canonical.records.filter(row => row.heroId === 103);
    [a.templateId, b.templateId] = [b.templateId, a.templateId];
    [a.endpointProvenance, b.endpointProvenance] = [b.endpointProvenance, a.endpointProvenance];
  }, 'Hero 103 source order mismatch'],
  [d => {
    const endpoint = d.evidenceThrough99167.templateRecords.find(row => row.fields.ID === 39);
    assert.equal(endpoint.sourceArrayIndex, 38);
    endpoint.sourceArrayIndex = 39;
  }, 'Casting Law template endpoint position mismatch'],
  [d => {
    const row = d.canonical.records.find(row => row.heroId === 126 && row.sourceArrayIndex === 2);
    const other = d.canonical.records.find(row => row.heroId === 108 && row.templateId === 40);
    assert.equal(row.templateId, 39);
    row.endpointProvenance = other.endpointProvenance;
  }, 'Hero 126 sourceArrayIndex=2 endpointProvenance mismatch'],
  ...cutoffControls('evidenceThrough99167', evidenceThrough99167Path, 99167, 99168, 150, [14, 12, 37, 40, 41]),
];

const controlsThrough99217 = [
  [d => { d.canonical.scope = broadenedScope; }, 'Casting Law batch scope mismatch'],
  [d => { d.canonical = structuredClone(canonical); }, 'Casting Law batch scope mismatch'],
  [d => { first(d, 99167).templateId = -1; }, 'Hero 99167 sourceArrayIndex=0 reference mismatch'],
  [d => {
    const source = d.evidenceThrough99217.heroRecords[0];
    assert.equal(source.fields.ID, 99168);
    const ids = source.fields.CastingLawTemplates_ID;
    assert.deepEqual(ids.slice(0, 2), [14, 12]);
    const [a, b] = d.canonical.records.filter(row => row.heroId === 99168);
    [ids[0], ids[1]] = [ids[1], ids[0]];
    [a.templateId, b.templateId] = [b.templateId, a.templateId];
    [a.endpointProvenance, b.endpointProvenance] = [b.endpointProvenance, a.endpointProvenance];
  }, 'Hero 99168 source order mismatch'],
  [d => {
    const [a, b] = d.evidenceThrough99217.heroRecords.slice(41, 43);
    assert.deepEqual([a.fields.ID, a.sourceArrayIndex, b.fields.ID, b.sourceArrayIndex], [99209, 191, 99210, 192]);
    assert.deepEqual(a.fields.CastingLawTemplates_ID, b.fields.CastingLawTemplates_ID);
    a.sourceArrayIndex = b.sourceArrayIndex;
  }, 'Hero 99209 source position mismatch'],
  [d => {
    const [a, b] = d.canonical.records.filter(row => [99209, 99210].includes(row.heroId) && row.sourceArrayIndex === 1);
    assert.deepEqual([a.templateId, b.templateId], [10, 10]);
    assert.equal(a.evidenceProvenance, evidenceThrough99217Path + '#/heroRecords/41/fields/CastingLawTemplates_ID/1');
    assert.equal(b.evidenceProvenance, evidenceThrough99217Path + '#/heroRecords/42/fields/CastingLawTemplates_ID/1');
    a.evidenceProvenance = b.evidenceProvenance;
  }, 'Hero 99209 sourceArrayIndex=1 evidenceProvenance mismatch'],
  [d => {
    const endpoint = d.evidenceThrough99217.templateRecords[6];
    assert.deepEqual(endpoint, { sourceArrayIndex: 8, fields: { ID: 9 } });
    endpoint.sourceArrayIndex = 9;
  }, 'Casting Law template endpoint position mismatch'],
  ...[[99203, 9, 6, 7], [99210, 10, 7, 6]].map(([id, templateId, correctSlot, wrongSlot]) => [
    d => {
      const row = d.canonical.records.find(row => row.heroId === id && row.sourceArrayIndex === 1);
      assert.equal(row.templateId, templateId);
      assert.equal(row.endpointProvenance, evidenceThrough99217Path + `#/templateRecords/${correctSlot}/fields/ID`);
      assert.deepEqual(d.evidenceThrough99217.templateRecords.slice(6, 8).map(item => item.fields.ID), [9, 10]);
      row.endpointProvenance = evidenceThrough99217Path + `#/templateRecords/${wrongSlot}/fields/ID`;
    }, `Hero ${id} sourceArrayIndex=1 endpointProvenance mismatch`,
  ]),
  ...cutoffControls('evidenceThrough99217', evidenceThrough99217Path, 99217, 99218, 200, [3, 2, 29, 32, 41]),
];

const controlsThrough99267 = [
  [d => { d.canonical.scope = broadenedScope; }, 'Casting Law batch scope mismatch'],
  [d => { d.canonical = structuredClone(canonical); }, 'Casting Law batch scope mismatch'],
  [d => { first(d, 99217).templateId = -1; }, 'Hero 99217 sourceArrayIndex=0 reference mismatch'],
  [d => {
    const source = d.evidenceThrough99267.heroRecords[0];
    assert.equal(source.fields.ID, 99218);
    const ids = source.fields.CastingLawTemplates_ID;
    assert.deepEqual(ids.slice(0, 2), [3, 2]);
    const [a, b] = d.canonical.records.filter(row => row.heroId === 99218);
    [ids[0], ids[1]] = [ids[1], ids[0]];
    [a.templateId, b.templateId] = [b.templateId, a.templateId];
    [a.endpointProvenance, b.endpointProvenance] = [b.endpointProvenance, a.endpointProvenance];
  }, 'Hero 99218 source order mismatch'],
  [d => {
    const [a, b] = d.evidenceThrough99267.heroRecords.slice(1, 3);
    assert.deepEqual([a.fields.ID, a.sourceArrayIndex, b.fields.ID, b.sourceArrayIndex], [99219, 201, 99220, 202]);
    assert.deepEqual(a.fields.CastingLawTemplates_ID, b.fields.CastingLawTemplates_ID);
    a.sourceArrayIndex = b.sourceArrayIndex;
  }, 'Hero 99219 source position mismatch'],
  [d => {
    const a = first(d, 99219), b = first(d, 99220);
    assert.deepEqual([a.templateId, b.templateId], [28, 28]);
    assert.equal(a.evidenceProvenance, evidenceThrough99267Path + '#/heroRecords/1/fields/CastingLawTemplates_ID/0');
    assert.equal(b.evidenceProvenance, evidenceThrough99267Path + '#/heroRecords/2/fields/CastingLawTemplates_ID/0');
    a.evidenceProvenance = b.evidenceProvenance;
  }, 'Hero 99219 sourceArrayIndex=0 evidenceProvenance mismatch'],
  [d => {
    const endpoint = d.evidenceThrough99267.templateRecords.find(record => record.fields.ID === 28);
    assert.equal(endpoint.sourceArrayIndex, 27);
    endpoint.sourceArrayIndex = 26;
  }, 'Casting Law template endpoint position mismatch'],
  [d => {
    const [a, b] = d.canonical.records.filter(row => row.heroId === 99267);
    assert.deepEqual([a.templateId, b.templateId], [28, 37]);
    a.endpointProvenance = b.endpointProvenance;
  }, 'Hero 99267 sourceArrayIndex=0 endpointProvenance mismatch'],
  ...cutoffControls('evidenceThrough99267', evidenceThrough99267Path, 99267, 99268, 250, [4, 6, 30, 33, 41], 99218),
  [d => {
    const ids = [28, 37, 40, 41];
    assert.deepEqual(d.evidenceThrough99267.heroRecords.at(-1).fields.CastingLawTemplates_ID, ids);
    replaceLastHero(d, 'evidenceThrough99267', evidenceThrough99267Path, 99267, 99287, 269, ids);
  }, 'Casting Law closed owner population mismatch'],
];

const controlsThrough99287 = [
  [d => { d.canonical.scope = broadenedScope; }, 'Casting Law batch scope mismatch'],
  [d => { d.canonical = structuredClone(canonical); }, 'Casting Law batch scope mismatch'],
  [d => { first(d, 99267).templateId = -1; }, 'Hero 99267 sourceArrayIndex=0 reference mismatch'],
  ...[[99268, 0, 5], [99287, 19, 4]].map(([hero, slot, count]) => [
    d => {
      const [source] = d.evidenceThrough99287.heroRecords.splice(slot, 1);
      assert.equal(source.fields.ID, hero);
      const rows = d.canonical.records.filter(row => row.heroId === hero);
      assert.equal(rows.length, count);
      assert.deepEqual(rows.map(row => row.templateId), source.fields.CastingLawTemplates_ID);
      d.canonical.records = d.canonical.records.filter(row => row.heroId !== hero);
    }, 'Casting Law closed owner population mismatch',
  ]),
  [d => {
    const source = d.evidenceThrough99287.heroRecords[0];
    assert.equal(source.fields.ID, 99268);
    const ids = source.fields.CastingLawTemplates_ID;
    assert.deepEqual(ids.slice(0, 2), [4, 6]);
    const [a, b] = d.canonical.records.filter(row => row.heroId === 99268);
    [ids[0], ids[1]] = [ids[1], ids[0]];
    [a.templateId, b.templateId] = [b.templateId, a.templateId];
    [a.endpointProvenance, b.endpointProvenance] = [b.endpointProvenance, a.endpointProvenance];
  }, 'Hero 99268 source order mismatch'],
  ...equalArrayControls(99268, 99276, 258, 99276, 'evidenceThrough99287'),
  [d => {
    const endpoint = d.evidenceThrough99287.templateRecords[3];
    assert.deepEqual(endpoint, { sourceArrayIndex: 3, fields: { ID: 4 } });
    endpoint.sourceArrayIndex = 4;
  }, 'Casting Law template endpoint position mismatch'],
  [d => {
    const [a, b] = d.canonical.records.filter(row => row.heroId === 99268);
    assert.deepEqual([a.templateId, b.templateId], [4, 6]);
    assert.equal(a.endpointProvenance, evidenceThrough99287Path + '#/templateRecords/3/fields/ID');
    assert.equal(b.endpointProvenance, evidenceThrough99287Path + '#/templateRecords/5/fields/ID');
    a.endpointProvenance = b.endpointProvenance;
  }, 'Hero 99268 sourceArrayIndex=0 endpointProvenance mismatch'],
  [d => {
    assert.ok(d.registry.records.every(row => row.heroId !== 99288));
    const lastRows = d.canonical.records.filter(row => row.heroId === 99287);
    assert.equal(lastRows.length, 4);
    for (const row of lastRows) row.heroId = 99288;
  }, 'Casting Law closed owner population mismatch'],
];

function checkControls(validate, baseline, controls) {
  for (const [alter, firstError] of controls) {
    const copy = structuredClone(baseline);
    validate(copy);
    alter(copy);
    assert.notDeepEqual(copy, baseline);
    assert.throws(() => validate(copy), error => error.message.split('\n')[0] === firstError);
    validate(baseline);
  }
}
checkControls(validateThirtyHeroCastingReferences, original, controls);
checkControls(validateFiftyHeroCastingReferences, full, fiftyControls);
checkControls(validateCastingReferencesThrough99167, current, controlsThrough99167);
checkControls(validateCastingReferencesThrough99217, expanded, controlsThrough99217);
checkControls(validateCastingReferencesThrough99267, batchThrough99267, controlsThrough99267);
checkControls(validateCastingReferencesThrough99287, batchThrough99287, controlsThrough99287);
const lance = await readLanceGoldSource(read);
assert.equal(lance.length, 5);
await assert.rejects(() => readLanceGoldSource(async path => {
  const data = await read(path);
  if (path === ownerPath) data.records.push({ ...data.records.at(-1), heroId: 99288 });
  return data;
}), { message: 'Lance gold shared population mismatch' });
assert.deepEqual(await readLanceGoldSource(read), lance);
console.log(`Casting Law batch and publication boundaries: PASS (${controls.length + fiftyControls.length + controlsThrough99167.length + controlsThrough99217.length + controlsThrough99267.length + controlsThrough99287.length} batch mutations, Liana projection digest, Lance shared population)`);
