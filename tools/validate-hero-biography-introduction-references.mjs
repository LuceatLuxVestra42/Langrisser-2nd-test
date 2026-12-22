import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ownerPath = 'canonical/hero-biography-introduction-references.v1.json';
const evidencePath = 'evidence/source/configdata/hero-biography-introduction-references-1-3-4-5-6.v1.json';
const nextEvidencePath = 'evidence/source/configdata/hero-biography-introduction-references-7-16.v1.json';
const thirdEvidencePath = 'evidence/source/configdata/hero-biography-introduction-references-17-21.v1.json';
const registryPath = 'canonical/hero-identities.v1.json';
const scope = 'Hero 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, and 21 source introduction biography ID references only.';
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
const pilotHeroes = [
  { hero: 1, heroRow: 1, info: 1, infoRow: 0, ids: [100, 101, 102, 103, 104, 105, 106], rows: [0, 1, 2, 3, 4, 5, 6] },
  { hero: 3, heroRow: 2, info: 3, infoRow: 2, ids: [300, 301, 302, 303, 304, 305, 306], rows: [7, 8, 9, 10, 11, 12, 13] },
  { hero: 4, heroRow: 3, info: 4, infoRow: 3, ids: [400, 401, 402, 403, 404, 405, 406], rows: [14, 15, 16, 17, 18, 19, 20] },
  { hero: 5, heroRow: 4, info: 5, infoRow: 4, ids: [500, 501, 502, 503, 504, 505], rows: [21, 22, 23, 24, 25, 26] },
  { hero: 6, heroRow: 5, info: 6, infoRow: 5, ids: [600, 601, 602, 603, 604, 605, 606], rows: [27, 28, 29, 30, 31, 32, 33] },
];
const nextHeroes = [
  { hero: 7, heroRow: 6, info: 7, infoRow: 6, ids: [700, 701, 702, 703, 704, 705, 706], rows: [34, 35, 36, 37, 38, 39, 40] },
  { hero: 8, heroRow: 7, info: 8, infoRow: 7, ids: [800, 801, 802, 803, 804, 805, 806], rows: [41, 42, 43, 44, 45, 46, 47] },
  { hero: 9, heroRow: 8, info: 9, infoRow: 8, ids: [900, 901, 902, 903, 904, 905, 906], rows: [48, 49, 50, 51, 52, 53, 54] },
  { hero: 10, heroRow: 9, info: 10, infoRow: 9, ids: [1000, 1001, 1002, 1003, 1004, 1005, 1006], rows: [55, 56, 57, 58, 59, 60, 61] },
  { hero: 11, heroRow: 10, info: 11, infoRow: 10, ids: [1100, 1101, 1102, 1103, 1104, 1105, 1106], rows: [62, 63, 64, 65, 66, 67, 68] },
  { hero: 12, heroRow: 11, info: 12, infoRow: 11, ids: [1200, 1201, 1202, 1203, 1204, 1205, 1206], rows: [69, 70, 71, 72, 73, 74, 75] },
  { hero: 13, heroRow: 12, info: 13, infoRow: 12, ids: [1300, 1301, 1302, 1303, 1304, 1305, 1306], rows: [76, 77, 78, 79, 80, 81, 82] },
  { hero: 14, heroRow: 13, info: 14, infoRow: 13, ids: [1400, 1401, 1402, 1403, 1404, 1405, 1406], rows: [83, 84, 85, 86, 87, 88, 89] },
  { hero: 15, heroRow: 14, info: 15, infoRow: 14, ids: [1500, 1501, 1502, 1503, 1504, 1505], rows: [90, 91, 92, 93, 94, 95] },
  { hero: 16, heroRow: 15, info: 16, infoRow: 15, ids: [1600, 1601, 1602, 1603, 1604, 1605], rows: [96, 97, 98, 99, 100, 101] },
];
const thirdHeroes = [
  { hero: 17, heroRow: 16, info: 17, infoRow: 16, ids: [1700, 1701, 1702, 1703, 1704, 1705], rows: [102, 103, 104, 105, 106, 107] },
  { hero: 18, heroRow: 17, info: 18, infoRow: 17, ids: [1800, 1801, 1802, 1803, 1804, 1805], rows: [108, 109, 110, 111, 112, 113] },
  { hero: 19, heroRow: 18, info: 19, infoRow: 18, ids: [1900, 1901, 1902, 1903, 1904, 1905], rows: [114, 115, 116, 117, 118, 119] },
  { hero: 20, heroRow: 19, info: 20, infoRow: 19, ids: [2000, 2001, 2002, 2003, 2004, 2005], rows: [120, 121, 122, 123, 124, 125] },
  { hero: 21, heroRow: 20, info: 21, infoRow: 20, ids: [2100, 2101, 2102, 2103, 2104, 2105], rows: [126, 127, 128, 129, 130, 131] },
];
const titles = ['英雄简介', '英雄传记·一', '英雄传记·二', '英雄传记·三', '英雄传记·四', '英雄传记·五', '英雄传记·六'];

export async function readBiographyInputs(root = process.cwd()) {
  const read = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [owner, evidence, nextEvidence, thirdEvidence, registry] = await Promise.all([ownerPath, evidencePath, nextEvidencePath, thirdEvidencePath, registryPath].map(read));
  return { owner, evidence, nextEvidence, thirdEvidence, registry };
}

export function validateBiographyReferences({ owner, evidence, nextEvidence, thirdEvidence, registry }) {
  const { records, ...header } = owner;
  assert.deepEqual(header, { schemaVersion: 1, scope });
  const batches = [
    { path: evidencePath, document: evidence, heroes: pilotHeroes },
    { path: nextEvidencePath, document: nextEvidence, heroes: nextHeroes },
    { path: thirdEvidencePath, document: thirdEvidence, heroes: thirdHeroes },
  ];
  const documents = { [registryPath]: registry };
  for (const { path, document, heroes } of batches) {
    const { records: excerpts, ...evidenceHeader } = document;
    assert.deepEqual(evidenceHeader, { schemaVersion: 1, source });
    assert.equal(excerpts.length, heroes.length, 'Biography evidence batch length mismatch');
    documents[path] = document;
  }
  const expected = batches.flatMap(({ path, document, heroes }) =>
    heroes.map((fields, local) => ({ ...fields, path, local, excerpt: document.records[local] })));
  assert.deepEqual(records.map(row => row.heroId), expected.map(row => row.hero), 'Biography owner Hero order mismatch');

  for (const [i, { hero, heroRow, info, infoRow, ids, rows, path, local, excerpt }] of expected.entries()) {
    const row = records[i];
    const { heroInfo, information, biographies } = excerpt;
    const registrations = registry.records.flatMap((entry, index) => entry.heroId === hero ? [index] : []);
    assert.deepEqual(registrations, [i], 'Hero registry position mismatch');
    if (heroInfo.fields.HeroInformation_ID !== info) throw new Error(`Hero ${hero} HeroInformation_ID attribution mismatch`);
    assert.deepEqual(heroInfo, { recordIndex: heroRow, fields: { ID: hero, HeroInformation_ID: info } });
    if (path === thirdEvidencePath) {
      assert.deepEqual(information.fields.HeroBiographies_ID, ids, `Hero ${hero} biography source order mismatch`);
      assert.deepEqual(biographies.map(bio => bio.recordIndex), rows, `Hero ${hero} biography physical row mismatch`);
    }
    assert.deepEqual(information, { recordIndex: infoRow, fields: { ID: info, HeroBiographies_ID: ids } });
    assert.deepEqual(biographies, ids.map((ID, index) => ({
      recordIndex: rows[index], fields: { ID, Title: titles[index] },
    })));
    assert.deepEqual(Object.keys(excerpt).sort(), ['biographies', 'heroInfo', 'information']);

    const slot = row.biographySourceArrayIndex;
    assert.ok(Number.isInteger(slot) && slot >= 0 && slot < ids.length, 'Biography slot out of range');
    const selected = biographies[slot].fields;
    assert.equal(selected.ID, information.fields.HeroBiographies_ID[slot]);
    assert.equal(selected.ID, row.biographyId, path === thirdEvidencePath ? `Hero ${hero} biography ID attribution mismatch` : undefined);
    if (selected.Title !== '英雄简介') throw new Error(`Hero ${hero} biography Title discriminator mismatch`);
    assert.deepEqual(biographies.flatMap((bio, j) => bio.fields.Title === '英雄简介' ? [j] : []), [slot]);

    const prefix = `${path}#/records/${local}`;
    const provenance = {
      heroId: `${registryPath}#/records/${i}/heroId`,
      heroInformationId: `${prefix}/heroInfo/fields/HeroInformation_ID`,
      biographyArrayElement: `${prefix}/information/fields/HeroBiographies_ID/${slot}`,
      biographyId: `${prefix}/biographies/${slot}/fields/ID`,
      title: `${prefix}/biographies/${slot}/fields/Title`,
    };
    if (path === thirdEvidencePath) {
      assert.equal(row.provenance.title, provenance.title, `Hero ${hero} biography title pointer mismatch`);
    }
    assert.deepEqual(row, {
      heroId: hero, heroInformationId: info, biographySourceArrayIndex: slot, biographyId: selected.ID, provenance,
    });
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
  console.log('Hero biography introduction references: PASS (20 Heroes)');
}
