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

// The former boundary at Hero 16 now has two admitted neighbours, 15 and 17.
// Both replacements must still fail the exact owner order check.
for (const replacement of [15, 17]) {
  const wrongBoundary = structuredClone(baseline);
  assert.equal(wrongBoundary.owner.records[14].heroId, 16);
  wrongBoundary.owner.records[14].heroId = replacement;
  assert.throws(() => validateBiographyReferences(wrongBoundary), error =>
    error.code === 'ERR_ASSERTION' && error.message.split('\n')[0] === 'Biography owner Hero order mismatch');
}

const wrongPilot = structuredClone(baseline);
wrongPilot.evidence.records[4].heroInfo.fields.HeroInformation_ID = 7;
assert.throws(() => validateBiographyReferences(wrongPilot), {
  message: 'Hero 6 HeroInformation_ID attribution mismatch',
});

assert.equal(baseline.owner.records.length, 20);
assert.deepEqual(baseline.owner.records.slice(15).map(row => row.biographyId), [1700, 1800, 1900, 2000, 2100]);
assert.equal(baseline.thirdEvidence.records.flatMap(record => record.biographies).length, 30);

function rejectThird(message, mutate) {
  const input = structuredClone(baseline);
  mutate(input.owner.records, input.thirdEvidence.records);
  assert.throws(() => validateBiographyReferences(input), error => error.message.split('\n')[0] === message);
}

rejectThird('Hero 17 biography ID attribution mismatch', (rows, evidence) => {
  assert.equal(evidence[1].biographies[0].fields.Title, '英雄简介');
  rows[15].biographyId = 1800;
});
rejectThird('Hero 17 HeroInformation_ID attribution mismatch', (rows, [hero17, hero18]) => {
  hero17.heroInfo.fields.HeroInformation_ID = hero18.heroInfo.fields.HeroInformation_ID;
  hero17.information = structuredClone(hero18.information);
  hero17.biographies = structuredClone(hero18.biographies);
  rows[15].heroInformationId = rows[16].heroInformationId;
  rows[15].biographyId = rows[16].biographyId;
  assert.equal(rows[15].heroId, 17);
});
rejectThird('Hero 17 biography Title discriminator mismatch', (rows, evidence) => {
  const row = rows[15];
  assert.deepEqual(evidence[0].biographies[1].fields, { ID: 1701, Title: '英雄传记·一' });
  row.biographySourceArrayIndex = 1;
  row.biographyId = 1701;
  const root = 'evidence/source/configdata/hero-biography-introduction-references-17-21.v1.json#/records/0';
  row.provenance.biographyArrayElement = root + '/information/fields/HeroBiographies_ID/1';
  row.provenance.biographyId = root + '/biographies/1/fields/ID';
  row.provenance.title = root + '/biographies/1/fields/Title';
});
rejectThird('Hero 17 biography physical row mismatch', (_, [hero17, hero18]) => {
  assert.equal(hero17.biographies[0].recordIndex, 102);
  assert.equal(hero18.biographies[0].recordIndex, 108);
  hero17.biographies[0].recordIndex = hero18.biographies[0].recordIndex;
});
rejectThird('Hero 17 biography source order mismatch', (_, [hero17]) => {
  const ids = hero17.information.fields.HeroBiographies_ID;
  const items = hero17.biographies;
  [ids[1], ids[2]] = [ids[2], ids[1]];
  [items[1], items[2]] = [items[2], items[1]];
});
rejectThird('Hero 17 biography title pointer mismatch', (rows, [hero17, hero18]) => {
  assert.equal(hero17.biographies[0].fields.Title, hero18.biographies[0].fields.Title);
  rows[15].provenance.title = rows[16].provenance.title;
});
const orderError = 'Biography owner Hero order mismatch';
rejectThird(orderError, rows => { rows.splice(19, 1); });
rejectThird(orderError, rows => { rows[19] = structuredClone(rows[18]); });
rejectThird(orderError, rows => { rows[19].heroId = 55; });
console.log('Hero biography introduction reference tests: PASS (20 Heroes, attribution, chapter and owner boundaries)');
