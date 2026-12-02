import assert from 'node:assert/strict';
import { readBiographyInputs, validateBiographyReferences } from './validate-hero-biography-introduction-references.mjs';

const baseline = await readBiographyInputs();
validateBiographyReferences(baseline);

const wrongInformation = structuredClone(baseline);
const first = wrongInformation.evidence.records[0];
first.heroInfo.fields.HeroInformation_ID = 1012;
first.information.fields.ID = 1012;
first.information.recordIndex = 1;
wrongInformation.owner.records[0].heroInformationId = 1012;
assert.deepEqual(first.information.fields.HeroBiographies_ID, [100, 101, 102, 103, 104, 105, 106]);
assert.throws(() => validateBiographyReferences(wrongInformation), {
  message: 'Hero 1 HeroInformation_ID attribution mismatch',
});
validateBiographyReferences(baseline);

const wrongChapter = structuredClone(baseline);
const selection = wrongChapter.owner.records[0];
const excerpt = wrongChapter.evidence.records[0];
assert.deepEqual(excerpt.biographies[1], { recordIndex: 1, fields: { ID: 101, Title: '英雄传记·一' } });
assert.equal(excerpt.information.fields.HeroBiographies_ID[1], 101);
selection.biographySourceArrayIndex = 1;
selection.biographyId = 101;
const prefix = 'evidence/source/configdata/hero-biography-introduction-references-1-3-4-5-6.v1.json#/records/0';
selection.provenance.biographyArrayElement = prefix + '/information/fields/HeroBiographies_ID/1';
selection.provenance.biographyId = prefix + '/biographies/1/fields/ID';
selection.provenance.title = prefix + '/biographies/1/fields/Title';
assert.throws(() => validateBiographyReferences(wrongChapter), {
  message: 'Hero 1 biography Title discriminator mismatch',
});
validateBiographyReferences(baseline);

const wrongJoin = structuredClone(baseline);
const [hero7, hero8] = wrongJoin.nextEvidence.records;
assert.deepEqual(hero7.heroInfo, { recordIndex: 6, fields: { ID: 7, HeroInformation_ID: 7 } });
hero7.heroInfo.fields.HeroInformation_ID = 8;
hero7.information = structuredClone(hero8.information);
hero7.biographies = structuredClone(hero8.biographies);
wrongJoin.owner.records[5].heroInformationId = 8;
wrongJoin.owner.records[5].biographyId = 800;
assert.throws(() => validateBiographyReferences(wrongJoin), {
  message: 'Hero 7 HeroInformation_ID attribution mismatch',
});

for (const replacement of [15, 17]) {
  const wrongBoundary = structuredClone(baseline);
  assert.equal(wrongBoundary.owner.records.at(-1).heroId, 16);
  wrongBoundary.owner.records.at(-1).heroId = replacement;
  assert.throws(() => validateBiographyReferences(wrongBoundary), error =>
    error.code === 'ERR_ASSERTION' && error.message.split('\n')[0] === 'Biography owner Hero order mismatch');
}

const wrongPilot = structuredClone(baseline);
wrongPilot.evidence.records[4].heroInfo.fields.HeroInformation_ID = 7;
assert.throws(() => validateBiographyReferences(wrongPilot), {
  message: 'Hero 6 HeroInformation_ID attribution mismatch',
});
console.log('Hero biography introduction reference tests: PASS (15 Heroes, attribution, chapter and owner boundaries)');
