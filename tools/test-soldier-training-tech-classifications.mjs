import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  parseClassificationEvidence,
  validateTrainingTechClassifications,
} from './validate-soldier-training-tech-classifications.mjs';

const load = path => readFileSync(new URL(`../${path}`, import.meta.url));
const owner = JSON.parse(load('canonical/soldier-training-tech-classifications.v1.json'));
const proofBytes = load('evidence/source/configdata/soldier-training-tech-classification-lancer-stat-pilot5.v1.json');
const proof = parseClassificationEvidence(proofBytes);
assert.deepEqual(Buffer.from(JSON.stringify(proof) + "\n"), proofBytes, "classification proof canonical fixture encoding");
validateTrainingTechClassifications(owner, proof);

const invalidOwners = [
  ['exposed public scope', data => { data.scope = 'PUBLIC'; }, /classification owner scope/],
  ['duplicate admission', data => { data.records[1].techId = 201; }, /classification admission ordered IDs/],
  ['missing admission', data => { data.records.pop(); }, /classification admission ordered IDs/],
  ['unapproved admission', data => { data.records[4].techId = 210; }, /classification admission ordered IDs/],
  ['reordered admission', data => { data.records.reverse(); }, /classification admission ordered IDs/],
  ['wrong Army', data => { data.records[0].armyIds = [2]; }, /classification owner Army/],
  ['wrong classification', data => { data.records[0].classification = 'COMMON_PASSIVE'; }, /classification owner label/],
  ['crossed provenance', data => { data.records[0].provenance = data.records[1].provenance; }, /classification source link/],
  ['inferred tier', data => { data.records[0].tier = 'T3'; }, /classification record fields/],
  ['unapproved display name', data => { data.records[0].name = 'test'; }, /classification record fields/],
];
for (const [label, alter, expected] of invalidOwners) {
  const candidate = structuredClone(owner);
  alter(candidate);
  assert.throws(() => validateTrainingTechClassifications(candidate, proof), expected, label);
}

const alteredProofs = [
  ['source-row change', data => { data.records[0].sourceRow += 1; }],
  ['TechType change', data => { data.records[0].techType = 0; }],
  ['Army change', data => { data.records[0].armyIds = [2]; }],
  ['class change', data => { data.records[0].label = 'COMMON_PASSIVE'; }],
  ['level-reference reordering', data => { data.records[0].levelRefs.reverse(); }],
  ['crossed level locator', data => { data.records[0].levelRefs[0].rawRow += 1; }],
  ['duplicated level reference', data => { data.records[0].levelRefs[1] = data.records[0].levelRefs[0]; }],
  ['source-blob replacement', data => { data.source[0].gitBlob = '0'.repeat(40); }],
];
for (const [label, alter] of alteredProofs) {
  const candidate = structuredClone(proof);
  alter(candidate);
  assert.throws(() => parseClassificationEvidence(Buffer.from(JSON.stringify(candidate) + '\n')),
    /classification evidence digest/, label);
}

console.log('TrainingTech classification boundaries: 1 positive and 18 rejected fixtures');
