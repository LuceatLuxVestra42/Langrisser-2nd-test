import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const evidencePath = 'evidence/source/hero-faction.v1.json';
const hero15EvidencePath = 'evidence/source/hero-faction-hero15.v1.json';
const relationPath = 'canonical/hero-faction-relations.v1.json';
const heroIdentityPath = 'canonical/hero-identities.v1.json';
const factionIdentityPath = 'canonical/faction-identities.v1.json';
const expectedByHero = new Map([
  [1, [1, 2]], [3, [2]], [4, [1, 2, 11]], [5, [1, 2, 6]], [6, [4, 7]], [7, [4, 5, 11]],
  [8, [5, 6]], [10, [1, 2]], [11, [2, 6, 8]], [12, [1, 2, 4]], [13, [2, 4]], [14, [2, 6, 8]],
  [25, [4, 5, 7]], [26, [3, 6, 7]], [27, [1, 3, 8]], [28, [5, 8, 11]],
  [32, [4, 7]], [52, [6, 8, 9]], [53, [7, 9]], [55, [1, 9]], [60, [1, 8, 9]], [67, [5, 8]],
]);
const expectedEvidenceByHero = new Map([
  [1, [1, 2]],
  [3, [2]],
  [4, [1, 2, 11]],
  [5, [1, 2, 6]],
  [6, [4, 7]],
  [7, [4, 5, 11]],
  [8, [5, 6]],
  [9, [5, 11]],
  [10, [1, 2]],
  [11, [2, 6, 8]],
  [12, [1, 2, 4]],
  [13, [2, 4]],
  [14, [2, 6, 8]],
  [25, [4, 5, 7]],
  [26, [3, 6, 7]],
  [27, [1, 3, 8]],
  [28, [5, 8, 11]],
  [29, [1, 3, 6]],
  [32, [4, 7]],
  [33, [3, 6]],
  [37, [3, 8, 11]],
  [40, [3]],
  [52, [6, 8, 9]],
  [53, [7, 9]],
  [55, [1, 9]],
  [56, [1, 9]],
  [60, [1, 8, 9]],
  [67, [5, 8]],
  [89, [2, 6, 11]],
  [17, [4, 5, 7]], [18, [4, 7]], [20, [4, 5, 6]], [21, [4, 7]], [30, [3, 6]],
  [58, [7, 9]], [59, [5, 11]], [61, [1, 9, 11]], [62, [8, 9]], [63, [7, 9, 11]],
  [64, [8, 9]], [65, [8, 9]], [66, [6, 8, 9]], [87, [2, 4, 5]], [88, [2, 3, 7]],
  [91, [4, 6]], [92, [2, 3, 11]], [93, [7, 9]],
  [94, [2, 3, 11]], [95, [2, 8, 9]], [96, [2, 6, 9]],
  [97, [2, 7]], [98, [4, 5, 8]], [99, [4, 7]],
  [100, [4, 6, 11]], [101, [2, 4]], [102, [9, 11]],
  [103, [8, 11]], [104, [4, 5]], [105, [9, 11]],
  [106, [5, 8, 9]], [108, [5, 11]], [109, [2, 6]],
  [99161, [3, 5, 11]], [99163, [5, 9, 11]], [99164, [2, 8, 9]],
  [99165, [6, 9, 11]], [99166, [1, 5, 11]], [99167, [1, 8, 9]],
  [99171, [1, 6, 11]], [99172, [7, 9, 11]], [99173, [4, 7, 9]],
  [99174, [3, 7, 11]], [99175, [3, 9, 11]], [99176, [2, 4, 7]],
]);
// Hero ID, Faction ID, HeroTagInfo row, RelatedHeros_ID offset in the pinned CN source.
const batchMemberships = [
  [17, 4, 3, 6], [17, 5, 4, 4], [17, 7, 6, 4],
  [18, 4, 3, 7], [18, 7, 6, 8],
  [20, 4, 3, 14], [20, 5, 4, 5], [20, 6, 5, 10],
  [21, 4, 3, 8], [21, 7, 6, 7],
  [30, 3, 2, 3], [30, 6, 5, 9],
  [58, 7, 6, 15], [58, 9, 8, 11],
  [59, 5, 4, 11], [59, 11, 10, 7],
  [61, 1, 0, 12], [61, 9, 8, 9], [61, 11, 10, 6],
  [62, 8, 7, 19], [62, 9, 8, 14],
  [63, 7, 6, 18], [63, 9, 8, 15], [63, 11, 10, 11],
  [64, 8, 7, 21], [64, 9, 8, 18],
  [65, 8, 7, 20], [65, 9, 8, 17],
  [66, 6, 5, 18], [66, 8, 7, 15], [66, 9, 8, 12],
  [87, 2, 1, 21], [87, 4, 3, 22], [87, 5, 4, 14],
  [88, 2, 1, 17], [88, 3, 2, 15], [88, 7, 6, 16],
  [91, 4, 3, 23], [91, 6, 5, 20],
  [92, 2, 1, 22], [92, 3, 2, 17], [92, 11, 10, 12],
  [93, 7, 6, 19], [93, 9, 8, 16],
  [94, 2, 1, 23], [94, 3, 2, 18], [94, 11, 10, 13],
  [95, 2, 1, 24], [95, 8, 7, 22], [95, 9, 8, 19],
  [96, 2, 1, 29], [96, 6, 5, 24], [96, 9, 8, 21],
  [97, 2, 1, 25], [97, 7, 6, 21],
  [98, 4, 3, 33], [98, 5, 4, 22], [98, 8, 7, 29],
  [99, 4, 3, 30], [99, 7, 6, 23],
  [100, 4, 3, 29], [100, 6, 5, 25], [100, 11, 10, 18],
  [101, 2, 1, 28], [101, 4, 3, 27],
  [102, 9, 8, 20], [102, 11, 10, 17],
  [103, 8, 7, 24], [103, 11, 10, 14],
  [104, 4, 3, 37], [104, 5, 4, 28],
  [105, 9, 8, 26], [105, 11, 10, 22],
  [106, 5, 4, 27], [106, 8, 7, 30], [106, 9, 8, 27],
  [108, 5, 4, 23], [108, 11, 10, 19],
  [109, 2, 1, 32], [109, 6, 5, 26],
  [99161, 3, 2, 23], [99161, 5, 4, 25], [99161, 11, 10, 20],
  [99163, 5, 4, 29], [99163, 9, 8, 28], [99163, 11, 10, 23],
  [99164, 2, 1, 33], [99164, 8, 7, 32], [99164, 9, 8, 29],
  [99165, 6, 5, 29], [99165, 9, 8, 30], [99165, 11, 10, 24],
  [99166, 1, 0, 20], [99166, 5, 4, 30], [99166, 11, 10, 25],
  [99167, 1, 0, 24], [99167, 8, 7, 33], [99167, 9, 8, 31],
  [99171, 1, 0, 23], [99171, 6, 5, 30], [99171, 11, 10, 26],
  [99172, 7, 6, 28], [99172, 9, 8, 32], [99172, 11, 10, 28],
  [99173, 4, 3, 38], [99173, 7, 6, 29], [99173, 9, 8, 33],
  [99174, 3, 2, 24], [99174, 7, 6, 32], [99174, 11, 10, 30],
  [99175, 3, 2, 25], [99175, 9, 8, 34], [99175, 11, 10, 31],
  [99176, 2, 1, 36], [99176, 4, 3, 40], [99176, 7, 6, 33],
];
const EXPECTED_FACTION_3_MEMBERSHIP = [29, 26, 27, 30, 31, 33, 34, 36, 22, 40, 41, 42, 37, 38, 72, 88, 83, 92, 94, 77, 75, 113, 112, 99161, 99174, 99175, 99178, 99179, 99180, 99189, 99192, 99198, 99205, 99219, 99237, 99238, 99239, 99240, 99248, 99249, 99250, 99261, 99263, 99265, 99271, 99274, 99275];
const pairKey = (heroId, factionId) => `${heroId}:${factionId}`;
const fail = (message) => { throw new Error(`Hero–Faction relation validation failed: ${message}`); };
const check = (condition, message) => { if (!condition) fail(message); };
const exactKeys = (value, fields, label) => {
  check(value !== null && typeof value === 'object' && !Array.isArray(value), `${label} must be an object`);
  check(isDeepStrictEqual(Object.keys(value).sort(), [...fields].sort()), `${label} fields drift`);
};

export async function validateHeroFactionRelations(root = process.cwd()) {
  const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [evidence, hero15Evidence, canonical, heroes, factions] = await Promise.all([
    readJson(evidencePath), readJson(hero15EvidencePath), readJson(relationPath), readJson(heroIdentityPath), readJson(factionIdentityPath),
  ]);
  check(evidence.schemaVersion === 1 && evidence.evidenceClass === 'A'
    && evidence.semantics?.membershipField === 'RelatedHeros_ID'
    && evidence.semantics?.excludedField?.name === 'SuperHero_ID', 'membership source must be RelatedHeros_ID; SuperHero_ID is excluded');
  exactKeys(canonical, ['schemaVersion', 'scope', 'sourceEvidence', 'additionalSourceEvidence', 'membershipField', 'records'], 'relation canonical');
  check(canonical.schemaVersion === 1
    && canonical.scope === 'Explicit CN ConfigData Hero-to-Faction memberships for the original presentation slice, the independent Hero 15 and 16 claims, and the admitted internal batches of existing Minimal Detail Heroes. Publication eligibility is determined separately.'
    && canonical.sourceEvidence === evidencePath
    && canonical.additionalSourceEvidence === hero15EvidencePath
    && canonical.membershipField === 'RelatedHeros_ID', 'canonical scope or provenance pointer drift');
  exactKeys(heroes, ['schemaVersion', 'scope', 'records'], 'Hero identity owner');
  check(heroes.schemaVersion === 1 && Array.isArray(heroes.records), 'unsupported Hero identity owner');
  const heroIds = new Set(heroes.records.map((record) => record.heroId));
  for (const heroId of expectedByHero.keys()) check(heroIds.has(heroId), `Hero endpoint ${heroId} missing from identity owner`);
  const factionIds = new Set(factions.records.map((record) => record.factionId));
  check(isDeepStrictEqual(evidence.scope?.heroIds, [...expectedEvidenceByHero.keys()]), 'source evidence Hero scope drift');
  check(isDeepStrictEqual(evidence.scope?.factionIds, [...factionIds].sort((a, b) => a - b)), 'source evidence Faction scope drift');
  check(isDeepStrictEqual(evidence.records.map(({ ID }) => ID), [...factionIds].sort((a, b) => a - b)), 'source evidence Faction records drift');
  check(evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && evidence.source?.sourcePath === 'data/configdata/ConfigDataHeroTagInfo.json'
    && evidence.source?.sourceFileSha256 === '545e662920cde9f379ac03e15632e970d8a530bf2821e4dbeddc21d0f4ce4a91', 'Faction source identity drift');
  for (const heroId of expectedEvidenceByHero.keys()) check(heroIds.has(heroId), `source evidence Hero endpoint ${heroId} missing from identity owner`);

  const sourceByFaction = new Map(evidence.records.map((record) => [record.ID, record]));
  check(sourceByFaction.size === evidence.records.length, 'duplicate source Faction ID');
  check(isDeepStrictEqual(sourceByFaction.get(3)?.RelatedHeros_ID, EXPECTED_FACTION_3_MEMBERSHIP), 'Faction 3 source membership differs from the pinned source record');
  const sourcePairs = new Set();
  for (const [factionId, row] of sourceByFaction) {
    exactKeys(row, ['ID', 'Name', 'RelatedHeros_ID'], `source Faction ${factionId}`);
    check(Array.isArray(row.RelatedHeros_ID), `missing source membership list for faction ${factionId}`);
    for (const heroId of row.RelatedHeros_ID) {
      if (expectedEvidenceByHero.has(heroId)) sourcePairs.add(pairKey(heroId, factionId));
    }
  }
  const expectedEvidencePairs = new Set([...expectedEvidenceByHero].flatMap(([heroId, factionIdsForHero]) => factionIdsForHero.map((factionId) => pairKey(heroId, factionId))));
  check(isDeepStrictEqual(sourcePairs, expectedEvidencePairs), 'source RelatedHeros_ID target projection differs from the exact evidence-scoped relation set');
  exactKeys(hero15Evidence, ['schemaVersion', 'claimType', 'evidenceClass', 'scope', 'source', 'semantics', 'records', 'limitations', 'canonical', 'generated', 'productionRuntimeDependency'], 'Hero 15 Faction evidence');
  check(hero15Evidence.schemaVersion === 1 && hero15Evidence.claimType === 'hero-faction-membership'
    && hero15Evidence.evidenceClass === 'A' && isDeepStrictEqual(hero15Evidence.scope, { heroIds: [15], factionIds: [1, 2, 6] })
    && hero15Evidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && hero15Evidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && hero15Evidence.source?.tree === 'b18983f60cb054c2e6e094d64cdb98979211d7fc'
    && hero15Evidence.source?.path === 'data/configdata/ConfigDataHeroTagInfo.json'
    && hero15Evidence.source?.sourceFileSha256 === '545e662920cde9f379ac03e15632e970d8a530bf2821e4dbeddc21d0f4ce4a91'
    && hero15Evidence.source?.sourceEvidencePath === evidencePath
    && hero15Evidence.semantics?.heroMembershipField === 'RelatedHeros_ID'
    && hero15Evidence.semantics?.factionIdentityField === 'ID'
    && hero15Evidence.semantics?.excludedField === 'SuperHero_ID'
    && hero15Evidence.canonical === false && hero15Evidence.generated === false
    && hero15Evidence.productionRuntimeDependency === false, 'Hero 15 Faction evidence source pin, semantics, or boundary drift');
  const hero15SourcePairs = new Set();
  for (const claim of hero15Evidence.records) {
    exactKeys(claim, ['heroId', 'factionId', 'sourceLocator'], 'Hero 15 Faction claim');
    const source = sourceByFaction.get(claim.factionId);
    check(claim.heroId === 15 && [1, 2, 6].includes(claim.factionId)
      && source?.RelatedHeros_ID.includes(15)
      && claim.sourceLocator === `${evidencePath}#ID=${claim.factionId}/RelatedHeros_ID&contains=15`,
    `Hero 15 Faction source locator or membership mismatch for ${claim.factionId}`);
    const key = pairKey(claim.heroId, claim.factionId);
    check(!hero15SourcePairs.has(key), `duplicate Hero 15 Faction claim ${key}`);
    hero15SourcePairs.add(key);
  }
  check(isDeepStrictEqual([...hero15SourcePairs].sort(), [1, 2, 6].map((id) => pairKey(15, id)).sort()), 'Hero 15 Faction evidence must contain exactly three memberships');
  // Indices refer to the pinned HeroTagInfo rows and their RelatedHeros_ID arrays.
  const hero16Pairs = new Set();
  for (const [factionId, rowIndex, memberIndex] of [[2, 1, 20], [4, 3, 5], [7, 6, 9]]) {
    const row = evidence.records[rowIndex];
    check(row.ID === factionId && row.RelatedHeros_ID[memberIndex] === 16, `Hero 16 Faction source mismatch for ${factionId}`);
    hero16Pairs.add(pairKey(16, factionId));
  }
  for (const [heroId, factionId, rowIndex, offset] of batchMemberships) {
    // The projection omits some raw rows. Resolve its already-validated unique ID.
    const actual = sourceByFaction.get(factionId)?.RelatedHeros_ID[offset];
    check(actual === heroId,
      `Faction ${factionId} source position /${rowIndex}/RelatedHeros_ID/${offset} must contain Hero ${heroId}, actual ${actual}`);
  }
  const admittedPairs = new Set([...expectedEvidencePairs, ...hero15SourcePairs, ...hero16Pairs]);
  const expectedPairs = new Set([...expectedByHero].flatMap(([heroId, factionIdsForHero]) => factionIdsForHero.map((factionId) => pairKey(heroId, factionId))));

  check(Array.isArray(canonical.records) && canonical.records.length === admittedPairs.size, `relation count must be exactly ${admittedPairs.size} for the current evidence-backed Canonical scope`);
  const canonicalPairs = new Set();
  for (const record of canonical.records) {
    exactKeys(record, ['heroId', 'factionId', 'provenance'], `relation ${record.heroId}:${record.factionId}`);
    check(expectedEvidenceByHero.has(record.heroId) || [15, 16].includes(record.heroId), `Hero endpoint ${record.heroId} is out of scope`);
    check(heroIds.has(record.heroId), `unknown Hero endpoint ${record.heroId}`);
    check(factionIds.has(record.factionId), `unknown Faction endpoint ${record.factionId}`);
    const key = pairKey(record.heroId, record.factionId);
    check(admittedPairs.has(key) && !canonicalPairs.has(key), `unexpected or duplicate relation ${key}`);
    const source = sourceByFaction.get(record.factionId);
    check(source.RelatedHeros_ID.includes(record.heroId), `relation ${key} is not present in source RelatedHeros_ID`);
    const expectedLocator = record.heroId === 15
      ? `${hero15EvidencePath}#heroId=15&factionId=${record.factionId}`
      : `${evidencePath}#ID=${record.factionId}/RelatedHeros_ID&contains=${record.heroId}`;
    check(record.provenance === expectedLocator, `relation source locator drift for ${key}`);
    canonicalPairs.add(key);
  }
  check(isDeepStrictEqual(canonicalPairs, admittedPairs), 'canonical relation edge set differs from the exact evidence-backed relation set');
  for (const [heroId, factionIdsForHero] of expectedByHero) {
    for (const factionId of factionIdsForHero) check(canonicalPairs.has(pairKey(heroId, factionId)), `visible Hero ${heroId} presentation relation ${factionId} is missing`);
  }
  // Preserve the ordered owner from #370 (blob 3a069291c8e6055d8ee45fd97026a1402d5135da).
  const prefix = canonical.records.slice(0, 77).map(({ heroId, factionId, provenance }) => [heroId, factionId, provenance]);
  check(createHash('sha256').update(JSON.stringify(prefix)).digest('hex') === '8435e21fd4a6aa74a9ec8e86fbc4a3530b45a042742e8149664c0d1946a88eb5',
    'historical relation prefix order or provenance drift');
  const suffix = canonical.records.slice(prefix.length);
  check(suffix.length === batchMemberships.length, 'internal batch relation suffix length drift');
  for (const [i, [heroId, factionId]] of batchMemberships.entries()) {
    const row = suffix[i];
    check(row.heroId === heroId && row.factionId === factionId,
      `relation suffix index ${i}: expected ${heroId}:${factionId}, actual ${row.heroId}:${row.factionId}`);
  }
  process.stdout.write(`Hero–Faction relation owner: PASS (${new Set(canonical.records.map(row => row.heroId)).size} Canonical Heroes, ${canonicalPairs.size} admitted edges)\n`);
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath === fileURLToPath(import.meta.url)) await validateHeroFactionRelations();
