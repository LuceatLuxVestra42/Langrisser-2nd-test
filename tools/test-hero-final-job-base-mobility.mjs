import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const ownerPath = 'canonical/hero-final-job-base-mobility.v1.json';
const evidencePath = 'evidence/source/jobs/hero-final-job-base-mobility-3-4-5-6-7.v1.json';
const registryPath = 'canonical/hero-identities.v1.json';
const relationsPath = 'canonical/hero-job-relations.v1.json';
const lianaPath = 'canonical/hero-15-final-job-movement.v1.json';
const lancePath = 'docs/decisions/hero-16-minimal-final-job-movement-publication.v1.json';
const read = async path => JSON.parse(await readFile(new URL('../' + path, import.meta.url), 'utf8'));

// Independently located rows in the three pinned ConfigData arrays.
// Hero, Hero row, array slot, connection, connection row, Job, Job row,
// attack distance, move type, move points, registry row, relation row.
const sourceRows = [
  [3, 2, 4, 35, 18, 104, 3, 1, 2, 3, 1, 15],
  [3, 2, 5, 36, 19, 605, 328, 2, 1, 5, 1, 19],
  [4, 3, 4, 45, 26, 810, 498, 2, 2, 3, 2, 27],
  [4, 3, 5, 46, 27, 808, 496, 2, 2, 3, 2, 28],
  [5, 4, 3, 54, 33, 812, 500, 1, 2, 3, 3, 32],
  [5, 4, 4, 55, 34, 813, 501, 2, 2, 3, 3, 33],
  [6, 5, 3, 64, 39, 307, 196, 1, 1, 5, 4, 40],
  [6, 5, 4, 65, 40, 306, 195, 1, 1, 5, 4, 39],
  [7, 6, 3, 74, 46, 205, 49, 1, 2, 3, 5, 162],
  [7, 6, 4, 75, 47, 208, 52, 1, 2, 3, 5, 163],
];

// Deployed card order is independent of the ConfigData array order.
// Each card lists its connection, Job, name, attack distance, move type and points.
const displayPages = [
  { heroId: 3, blob: 'd4ef386ec1fdcdae2f5e6edf0a0291f71bc8203f',
    sha256: '808ba07113d9ac384a83d1cc42586cac37b1a0a83a238bce8ad86d2d10d24d64',
    cards: [[35, 104, "마샬", 1, 2, 3], [36, 605, "보우 마스터", 2, 1, 5]] },
  { heroId: 4, blob: 'acfa51585b067d1aa9219aa5258d74564e16667f',
    sha256: '27b1a8e787d4320e0508d2700d13462f585fb6ecd482a850b28817eeb364511c',
    cards: [[46, 808, "오라클", 2, 2, 3], [45, 810, "세인트", 2, 2, 3]] },
  { heroId: 5, blob: '2f1ea7f489eac84370753b4a41542cec6e2d3ab5',
    sha256: '4f03b0b5d4a1efea3b03c4b0b509ba1654162e9e994eae826bd75e8793b1e109',
    cards: [[54, 812, "발키리", 1, 2, 3], [55, 813, "프린세스", 2, 2, 3]] },
  { heroId: 6, blob: 'e0acf97729eb15b9e2853116ce83da0d67bce750',
    sha256: 'eb43cd9ba1d5b89e06abe811e43387e20303c046d737f7b24dfc2015bcef7e0f',
    cards: [[64, 307, "스트라이크 마스터", 1, 1, 5], [65, 306, "로열 나이트", 1, 1, 5]] },
  { heroId: 7, blob: '92b38a493e341fe2909be6021533803cbd598954',
    sha256: 'ca6be764d24254ec61b9286bf61e8658ae23b949339244022112e985d8f35f26',
    cards: [[74, 205, "엠퍼러", 1, 2, 3], [75, 208, "용사", 1, 2, 3]] },
];

const sourcePins = [
  { path: 'data/configdata/ConfigDataHeroInfo.json', bytes: 16894185, records: 28789,
    blob: '728daab3370f0c7779449663ea02e638677944d4', sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b' },
  { path: 'data/configdata/ConfigDataJobConnectionInfo.json', bytes: 11498868, records: 30066,
    blob: 'cdad8d6fda6edd30c92fbcda53e0f63af1903139', sha256: '990009e6d751920173a7ec5aea47a8c89954aa7dacb7ef13c9ab40bbc6b6bb3a' },
  { path: 'data/configdata/ConfigDataJobInfo.json', bytes: 2424034, records: 3295,
    blob: '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133', sha256: '2e522fc464549cfe7ed1f5974e166b3952fa7398e07d0610ec2a90b950e094cf' },
];

const relationEvidence = new Map([
  [3, 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json'],
  [4, 'evidence/source/jobs/hero-job-connection-presentation-hero-4.v1.json'],
  [5, 'evidence/source/jobs/hero-job-connection-slice.v1.json'],
  [6, 'evidence/source/jobs/hero-job-connection-slice.v1.json'],
  [7, 'evidence/source/jobs/hero-job-connection-presentation-hero-7.v1.json'],
]);

const [owner, evidence, registry, relations, liana, lance] = await Promise.all(
  [ownerPath, evidencePath, registryPath, relationsPath, lianaPath, lancePath].map(read)
);
const sharedKeys = new Set([
  ...liana.records.map(row => row.heroId + '/' + row.connectionId),
  ...lance.rows.map(row => lance.heroId + '/' + row.connectionId),
]);
assert.deepEqual([...sharedKeys].sort(), ['15/154', '15/155', '16/164', '16/165']);

function validate(candidate, excerpts) {
  const { records, ...ownerHeader } = candidate;
  const { records: raw, display, source, ...header } = excerpts;
  assert.deepEqual(ownerHeader, {
    schemaVersion: 1,
    scope: 'Heroes 3, 4, 5, 6, and 7 displayed normal final jobs: base attack distance, movement type and movement points only.',
  });
  assert.deepEqual(header, { schemaVersion: 1 });

  const ownerKeys = records.map(row => row.heroId + '/' + row.connectionId);
  const rawKeys = raw.map(row => row.hero.ID + '/' + row.connection.fields.ID);
  assert.ok(![...ownerKeys, ...rawKeys].some(key => sharedKeys.has(key)), 'Existing public contract key overlap');
  const displayKeys = displayPages.flatMap(page =>
    page.cards.map(([connection]) => page.heroId + '/' + connection)).sort();
  assert.deepEqual([...ownerKeys].sort(), displayKeys, 'Normal final display key mismatch');
  assert.deepEqual([...rawKeys].sort(), displayKeys, 'Normal final display key mismatch');
  const { pages, ...deployment } = display;
  assert.deepEqual(pages.map(page => [page.heroId, page.cards.map(card => card.attributes['data-job-connection-id'])]),
    displayPages.map(page => [page.heroId, page.cards.map(([connection]) => String(connection))]),
    'Normal final display key mismatch');
  const expectedOrder = sourceRows.map(([hero, , , connection]) => hero + '/' + connection);
  assert.deepEqual(ownerKeys, expectedOrder, 'Mobility owner order mismatch');
  assert.deepEqual(rawKeys, expectedOrder, 'Mobility evidence order mismatch');

  assert.deepEqual(source, {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c', files: sourcePins,
  });
  assert.deepEqual(deployment, {
    commit: 'f80ba567a418298ce5727b655448a37cae26dd81', deployment: 6569516056, status: 18626584143,
    renderer: { path: 'assets/heroes_._heroId-BIcWeId-.js', blob: '37f6607b18a5eb0e1368bb524cc977254ff344d2',
      sha256: 'e0de90914c447869a79a0e3f0ce2b574980c78e35e3cb80680ef963a05774f5d' },
    layouts: ['wide', 'medium', 'narrow'],
  });
  for (const [i, pinned] of displayPages.entries()) {
    const { cards, ...page } = pages[i];
    assert.deepEqual(page, { heroId: pinned.heroId, path: 'heroes/' + pinned.heroId + '/index.html',
      mode: 'normal', blob: pinned.blob, sha256: pinned.sha256 });
  }

  for (const [i, [heroId, heroIndex, slot, connectionId, connectionIndex, jobId, jobIndex,
    attackDistance, moveType, movePoint, registryIndex, relationIndex]] of sourceRows.entries()) {
    const { hero, connection, job, ...links } = raw[i];
    assert.deepEqual(hero, { index: heroIndex, ID: heroId, UseableJobConnections_ID: { slot, value: connectionId } },
      'Hero source attribution mismatch');
    assert.deepEqual([connection.fields.ID, connection.index], [connectionId, connectionIndex], 'Connection physical row attribution mismatch');
    assert.deepEqual([job.fields.ID, job.index], [jobId, jobIndex], 'Job physical row attribution mismatch');
    assert.deepEqual(connection, { index: connectionIndex, fields: { ID: connectionId, Job_ID: jobId, IsJobOpen: true } });
    const values = { BF_AttackDistance: attackDistance, MoveType: moveType, BF_MovePoint: movePoint };
    assert.deepEqual(job, { index: jobIndex, fields: { ID: jobId, Rank: 4, ...values } });

    const relationProvenance = relationEvidence.get(heroId) + '#heroId=' + heroId + '&connectionId=' + connectionId;
    assert.equal(registry.records[registryIndex].heroId, heroId);
    assert.deepEqual(relations.records[relationIndex], { heroId, jobId, provenance: relationProvenance });
    assert.deepEqual(links, { registry: registryPath + '#/records/' + registryIndex + '/heroId',
      relation: relationsPath + '#/records/' + relationIndex, relationProvenance });
    assert.deepEqual(records[i], { heroId, connectionId, jobId, ...values, provenance: evidencePath + '#/records/' + i });
  }

  for (const [i, page] of displayPages.entries()) {
    for (const [cardIndex, [connectionId, jobId, name, range, type, points]] of page.cards.entries()) {
      const card = pages[i].cards[cardIndex];
      assert.deepEqual(card, { name, attributes: {
        'data-job-connection-id': String(connectionId), 'data-job-id': String(jobId), 'data-job-rank': '4',
        'data-basic-attack-range': String(range), 'data-move-type': String(type), 'data-move-point': String(points),
      }, mobilityBlock: true });
      const row = records.find(r => r.heroId === page.heroId && r.connectionId === connectionId);
      assert.deepEqual([row.jobId, row.BF_AttackDistance, row.MoveType, row.BF_MovePoint], [jobId, range, type, points]);
    }
  }
}

function rejects(change, message) {
  const candidate = structuredClone(owner);
  const excerpts = structuredClone(evidence);
  change(candidate, excerpts);
  assert.throws(() => validate(candidate, excerpts), error => {
    const first = error.message.split('\n')[0];
    assert.equal(first, message);
    process.stdout.write('Rejected: ' + first + '\n');
    return true;
  });
}

validate(owner, evidence);
rejects((candidate, excerpts) => {
  // The open T3 connection is a genuine Hero 7 path with the same movement values.
  const i = candidate.records.findIndex(row => row.heroId === 7 && row.connectionId === 74);
  Object.assign(candidate.records[i], { connectionId: 71, jobId: 202 });
  const row = excerpts.records[i];
  row.hero.UseableJobConnections_ID = { slot: 0, value: 71 };
  row.connection = { index: 43, fields: { ID: 71, Job_ID: 202, IsJobOpen: true } };
  row.job.index = 46;
  Object.assign(row.job.fields, { ID: 202, Rank: 3 });
  const card = excerpts.display.pages.find(page => page.heroId === 7).cards[0];
  card.name = '소드맨';
  card.mobilityBlock = false;
  Object.assign(card.attributes, {
    'data-job-connection-id': '71', 'data-job-id': '202', 'data-job-rank': '3', 'data-basic-attack-range': '',
  });
  row.relation = relationsPath + '#/records/159';
  row.relationProvenance = relations.records[159].provenance;
  assert.deepEqual(relations.records[159], { heroId: 7, jobId: 202,
    provenance: relationEvidence.get(7) + '#heroId=7&connectionId=71' });
}, 'Normal final display key mismatch');
rejects((_, excerpts) => { excerpts.records[2].connection.index = 27; }, 'Connection physical row attribution mismatch');
rejects((_, excerpts) => { excerpts.records[2].job.index = 496; }, 'Job physical row attribution mismatch');
rejects(candidate => {
  const shared = liana.records.find(row => row.heroId === 15 && row.connectionId === 155);
  assert.equal(shared.jobId, 707);
  candidate.records[0] = { ...shared, provenance: liana.provenance };
}, 'Existing public contract key overlap');
process.stdout.write('Final-job base mobility: PASS (5 Heroes, 10 paths, 4 rejection cases)\n');
