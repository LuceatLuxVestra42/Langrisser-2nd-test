import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const evidencePath = 'evidence/source/hero-faction.v1.json';
const canonicalPath = 'canonical/faction-identities.v1.json';
const expected = new Map([
  [1, '主角光环'], [2, '光辉军团'], [3, '光之起源'], [4, '帝国之辉'], [5, '黑暗轮回'], [6, '公主联盟'],
  [7, '战略大师'], [8, '流星直击'], [9, '传说彼端'], [10, '时空枢纽'], [11, '超凡领域'], [12, '梦幻转生'],
]);
// SHA-256 of JSON.stringify(RelatedHeros_ID) from the two pinned CN rows.
const definitionMembershipDigests = new Map([
  [10, '6a5248b15bea802b8aea4f31f9f208c4055240b677bb5b877a538e9543413bda'],
  [12, 'ddf15eed9477f8201796770d1a27fddb6f3e80b41ca7669008f54686d5cbd105'],
]);
const fail = (message) => { throw new Error(`Faction identity validation failed: ${message}`); };
const check = (condition, message) => { if (!condition) fail(message); };
const exactKeys = (value, fields, label) => {
  check(value !== null && typeof value === 'object' && !Array.isArray(value), `${label} must be an object`);
  check(isDeepStrictEqual(Object.keys(value).sort(), [...fields].sort()), `${label} fields drift`);
};

export async function validateFactionIdentities(root = process.cwd()) {
  const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const evidence = await readJson(evidencePath);
  const canonical = await readJson(canonicalPath);
  exactKeys(evidence, ['schemaVersion', 'evidenceClass', 'projection', 'scope', 'source', 'semantics', 'limitations', 'records'], 'source evidence');
  exactKeys(evidence.scope, ['factionIds', 'heroIds'], 'evidence scope');
  exactKeys(evidence.source, ['repository', 'predecessorHead', 'snapshotDate', 'commit', 'tree', 'sourcePackRelease', 'sourcePackContract', 'sourcePackContractBlobSha1', 'sourcePackFormatContract', 'sourcePackFormatContractBlobSha1', 'sourcePackArchiveSha256', 'sourcePackInventorySha256', 'sourcePackChecksumsSha256', 'sourcePath', 'sourceFileBytes', 'sourceFileSha256'], 'source provenance');
  exactKeys(evidence.semantics, ['factionIdField', 'factionNameField', 'membershipField', 'excludedField', 'canonicalIdentityField', 'canonicalRelationFields'], 'source semantics');
  exactKeys(evidence.semantics.excludedField, ['name', 'meaning'], 'excluded source field');
  check(evidence.schemaVersion === 1 && evidence.evidenceClass === 'A' && evidence.projection === true, 'evidence classification or projection flag drift');
  check(isDeepStrictEqual(evidence.scope.factionIds, [...expected.keys()]), 'evidence faction scope drift');
  check(isDeepStrictEqual(evidence.scope.heroIds, [
    1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 25, 26, 27, 28, 29, 32, 33, 37, 40, 52, 53, 55, 56, 60, 67, 89, 17, 18, 20, 21, 30, 58, 59, 61, 62, 63, 64, 65, 66, 87, 88,
    91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 108, 109, 99161, 99163,
    99164, 99165, 99166, 99167, 99171, 99172, 99173, 99174, 99175, 99176,
    34, 36, 99177, 99178, 99179, 99180, 99182, 99183, 99184, 99185,
    99188, 99189, 99192, 99198, 99199, 99203, 99204, 99205, 99206, 99207,
    99208, 99212, 99213, 99214, 99215, 99216, 99217, 99218, 99219, 99220,
    99221, 99227, 99228, 99229, 99230, 99231, 99233, 99234, 99238, 99239,
    99241, 99243, 99244, 99249, 99250, 99252, 99253, 99254, 99255, 99259,
    31, 38, 39, 49, 51, 54, 57,
    19, 22, 23, 24, 41,
    42, 43, 44, 45, 47, 48, 99232, 99237, 99242, 99248,
    99251, 99260, 99261, 99262, 99263, 99265, 99266,
    99270, 99271, 99272, 99274, 99275, 99282, 99283,
    69, 110, 132, 99197, 99264,
    70, 71, 72, 73, 74, 75, 76, 77, 78, 79,
    80, 81, 82, 83, 84, 85, 86, 131, 133, 134,
    135, 136, 137, 138, 139, 140, 141, 142, 143, 144,
    145, 146, 147, 148, 99194, 99195, 99196, 99200, 99201, 99202,
    99209, 99210, 99211, 99222, 99223, 99224, 99235, 99236, 99245, 99246,
    35, 111, 112, 113, 114, 115, 116, 118, 119, 120,
    121, 122, 123, 124, 125, 126, 127, 129, 130, 99162,
    99168, 99169, 99170, 99181, 99186, 99187, 99190, 99191, 99193, 99225,
    99226, 99240, 99247, 99256, 99257, 99258, 99267, 99268, 99269, 99273,
    99276, 99277, 99278, 99279, 99280, 99281, 99284, 99285, 99286, 99287,
  ]), 'evidence Hero source-coverage scope drift');
  check(evidence.source.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && evidence.source.predecessorHead === '57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff'
    && evidence.source.snapshotDate === '2026-09-02'
    && evidence.source.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && evidence.source.tree === 'b18983f60cb054c2e6e094d64cdb98979211d7fc'
    && evidence.source.sourcePackRelease === 'source-configdata-v1-6475e63e'
    && evidence.source.sourcePackContract === 'data/contracts/configdata-source-pack-contract.v1.json'
    && evidence.source.sourcePackContractBlobSha1 === '0a7c58140f7c5f44a7aedbedbc950ef0f1bb4a0d'
    && evidence.source.sourcePackFormatContract === 'data/contracts/configdata-source-pack-format.v1.json'
    && evidence.source.sourcePackFormatContractBlobSha1 === '8b9e65e023f99fa05f03fca2aae42126f28e5e3c'
    && evidence.source.sourcePackArchiveSha256 === '65855321776cba9523669a2d486c2edbd2908006cf854572b7a87b0b63405c84'
    && evidence.source.sourcePackInventorySha256 === 'ea7c6381e0901a55fe11014d14bb82862d9474c418e89d11869e03ba876dcade'
    && evidence.source.sourcePackChecksumsSha256 === 'be81655d43cacbb31fd55d4c64f0cdb46a47953b8247eea1b600025719a56be2'
    && evidence.source.sourcePath === 'data/configdata/ConfigDataHeroTagInfo.json'
    && evidence.source.sourceFileBytes === 12682
    && evidence.source.sourceFileSha256 === '545e662920cde9f379ac03e15632e970d8a530bf2821e4dbeddc21d0f4ce4a91', 'source provenance pin drift');
  check(evidence.semantics.factionIdField === 'ID' && evidence.semantics.factionNameField === 'Name'
    && evidence.semantics.membershipField === 'RelatedHeros_ID'
    && evidence.semantics.excludedField?.name === 'SuperHero_ID', 'source field semantics drift');
  check(Array.isArray(evidence.records) && evidence.records.length === expected.size, 'evidence record count drift');
  const evidenceById = new Map();
  for (const record of evidence.records) {
    exactKeys(record, ['ID', 'Name', 'RelatedHeros_ID'], `source record ${record.ID}`);
    check(Number.isSafeInteger(record.ID) && expected.has(record.ID), `unexpected faction ID ${record.ID}`);
    check(!evidenceById.has(record.ID), `duplicate faction ID ${record.ID}`);
    check(record.Name === expected.get(record.ID), `source Name mismatch for faction ${record.ID}`);
    check(Array.isArray(record.RelatedHeros_ID)
      && record.RelatedHeros_ID.every(Number.isSafeInteger)
      && new Set(record.RelatedHeros_ID).size === record.RelatedHeros_ID.length, `invalid RelatedHeros_ID for faction ${record.ID}`);
    if (definitionMembershipDigests.has(record.ID)) {
      const digest = createHash('sha256').update(JSON.stringify(record.RelatedHeros_ID)).digest('hex');
      check(digest === definitionMembershipDigests.get(record.ID), `RelatedHeros_ID digest mismatch for faction ${record.ID}`);
    }
    evidenceById.set(record.ID, record);
  }
  check(isDeepStrictEqual([...evidenceById.keys()], [...expected.keys()]), 'evidence faction ID set/order drift');

  exactKeys(canonical, ['schemaVersion', 'scope', 'sourceEvidence', 'records'], 'canonical owner');
  check(canonical.schemaVersion === 1
    && canonical.scope === 'Source-backed CN definitions of factions referenced by admitted Hero–Faction relations and internal definitions of Factions 10 and 12.'
    && canonical.sourceEvidence === evidencePath, 'canonical scope or evidence pointer drift');
  check(Array.isArray(canonical.records) && canonical.records.length === expected.size, 'canonical record count drift');
  check(isDeepStrictEqual(canonical.records.map((record) => record.factionId), [...expected.keys()]), 'canonical identity order drift');
  const canonicalIds = new Set();
  for (const record of canonical.records) {
    exactKeys(record, ['factionId', 'nameCn', 'provenance'], `canonical faction ${record.factionId}`);
    check(expected.has(record.factionId) && !canonicalIds.has(record.factionId), `unexpected or duplicate canonical faction ${record.factionId}`);
    const source = evidenceById.get(record.factionId);
    check(record.nameCn === source?.Name, `canonical Name differs from source for faction ${record.factionId}`);
    check(record.provenance === `${evidencePath}#ID=${record.factionId}/Name`, `canonical source locator drift for faction ${record.factionId}`);
    canonicalIds.add(record.factionId);
  }
  check(isDeepStrictEqual([...canonicalIds].sort((a, b) => a - b), [...expected.keys()]), 'canonical IDs are not the exact admitted set');
  process.stdout.write(`Faction identity owner: PASS (${canonicalIds.size} exact IDs and source-backed names)\n`);
}

await validateFactionIdentities();
