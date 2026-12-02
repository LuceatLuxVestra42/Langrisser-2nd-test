import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ownerPath = 'canonical/hero-biography-introduction-references.v1.json';
const evidencePath = 'evidence/source/configdata/hero-biography-introduction-references-1-3-4-5-6.v1.json';
const registryPath = 'canonical/hero-identities.v1.json';
const scope = 'Hero 1, 3, 4, 5, and 6 source introduction biography ID references only.';
const source = {
  "commit": "6475e63ee23d18adf733756c26a14fa9e3ed662c",
  "repository": "LuceatLuxVestra42/langrisser-future-guide",
  "files": [
    {
      "path": "data/configdata/ConfigDataHeroInfo.json",
      "recordCount": 28789,
      "byteLength": 16894185,
      "blobSha1": "728daab3370f0c7779449663ea02e638677944d4",
      "sha256": "2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b"
    },
    {
      "path": "data/configdata/ConfigDataHeroInformationInfo.json",
      "recordCount": 291,
      "byteLength": 313302,
      "blobSha1": "49aef6be8ea1a65d5725c16a05dab94fffa73f92",
      "sha256": "ee9f81f161f79939e771b16db97329bfaa45872edad0ecbf9dd9285587ebad7e"
    },
    {
      "path": "data/configdata/ConfigDataHeroBiographyInfo.json",
      "recordCount": 1633,
      "byteLength": 928674,
      "blobSha1": "e11623eaa9a1cbe089520e7c50c6516213fdbf00",
      "sha256": "cdcc59260b199f36b1a6b96dfe9e767b597f721779100d204e160fe23f8024a0"
    }
  ]
};

// Physical rows and array elements from the pinned source scan, in registry order.
const expected = [
  { hero: 1, heroRow: 1, info: 1, infoRow: 0, ids: [100, 101, 102, 103, 104, 105, 106], rows: [0, 1, 2, 3, 4, 5, 6] },
  { hero: 3, heroRow: 2, info: 3, infoRow: 2, ids: [300, 301, 302, 303, 304, 305, 306], rows: [7, 8, 9, 10, 11, 12, 13] },
  { hero: 4, heroRow: 3, info: 4, infoRow: 3, ids: [400, 401, 402, 403, 404, 405, 406], rows: [14, 15, 16, 17, 18, 19, 20] },
  { hero: 5, heroRow: 4, info: 5, infoRow: 4, ids: [500, 501, 502, 503, 504, 505], rows: [21, 22, 23, 24, 25, 26] },
  { hero: 6, heroRow: 5, info: 6, infoRow: 5, ids: [600, 601, 602, 603, 604, 605, 606], rows: [27, 28, 29, 30, 31, 32, 33] },
];
const titles = ['英雄简介', '英雄传记·一', '英雄传记·二', '英雄传记·三', '英雄传记·四', '英雄传记·五', '英雄传记·六'];

export async function readBiographyInputs(root = process.cwd()) {
  const read = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [owner, evidence, registry] = await Promise.all([ownerPath, evidencePath, registryPath].map(read));
  return { owner, evidence, registry };
}

export function validateBiographyReferences({ owner, evidence, registry }) {
  const { records, ...header } = owner;
  const { records: excerpts, ...evidenceHeader } = evidence;
  assert.deepEqual(header, { schemaVersion: 1, scope });
  assert.deepEqual(evidenceHeader, { schemaVersion: 1, source });
  assert.deepEqual(records.map(row => row.heroId), expected.map(row => row.hero));
  assert.equal(excerpts.length, expected.length);

  for (const [i, { hero, heroRow, info, infoRow, ids, rows }] of expected.entries()) {
    const row = records[i];
    const excerpt = excerpts[i];
    const { heroInfo, information, biographies } = excerpt;
    const registrations = registry.records.flatMap((entry, index) => entry.heroId === hero ? [index] : []);
    assert.deepEqual(registrations, [i], 'Hero registry position mismatch');
    if (heroInfo.fields.HeroInformation_ID !== info) throw new Error(`Hero ${hero} HeroInformation_ID attribution mismatch`);
    assert.deepEqual(heroInfo, { recordIndex: heroRow, fields: { ID: hero, HeroInformation_ID: info } });
    assert.deepEqual(information, { recordIndex: infoRow, fields: { ID: info, HeroBiographies_ID: ids } });
    assert.deepEqual(biographies, ids.map((ID, index) => ({
      recordIndex: rows[index], fields: { ID, Title: titles[index] },
    })));
    assert.deepEqual(Object.keys(excerpt).sort(), ['biographies', 'heroInfo', 'information']);

    const slot = row.biographySourceArrayIndex;
    assert.ok(Number.isInteger(slot) && slot >= 0 && slot < ids.length, 'Biography slot out of range');
    const selected = biographies[slot].fields;
    assert.equal(selected.ID, information.fields.HeroBiographies_ID[slot]);
    assert.equal(selected.ID, row.biographyId);
    if (selected.Title !== '英雄简介') throw new Error(`Hero ${hero} biography Title discriminator mismatch`);
    assert.deepEqual(biographies.flatMap((bio, j) => bio.fields.Title === '英雄简介' ? [j] : []), [slot]);

    const prefix = `${evidencePath}#/records/${i}`;
    const provenance = {
      heroId: `${registryPath}#/records/${i}/heroId`,
      heroInformationId: `${prefix}/heroInfo/fields/HeroInformation_ID`,
      biographyArrayElement: `${prefix}/information/fields/HeroBiographies_ID/${slot}`,
      biographyId: `${prefix}/biographies/${slot}/fields/ID`,
      title: `${prefix}/biographies/${slot}/fields/Title`,
    };
    assert.deepEqual(row, {
      heroId: hero, heroInformationId: info, biographySourceArrayIndex: slot, biographyId: selected.ID, provenance,
    });
    const documents = { [evidencePath]: evidence, [registryPath]: registry };
    const targets = { heroId: hero, heroInformationId: info, biographyArrayElement: selected.ID, biographyId: selected.ID, title: selected.Title };
    for (const [key, pointer] of Object.entries(row.provenance)) {
      const [file, fragment] = pointer.split('#/');
      const value = fragment.split('/').reduce((node, part) => node[part], documents[file]);
      assert.equal(value, targets[key], `Hero ${hero} ${key} pointer target mismatch`);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  validateBiographyReferences(await readBiographyInputs());
  console.log('Hero biography introduction references: PASS (5 Heroes)');
}
