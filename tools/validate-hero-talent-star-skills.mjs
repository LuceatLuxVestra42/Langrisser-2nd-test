import { createHash } from 'node:crypto';
import { lanceTalentRelations, readLanceTalentSource } from './hero-16-talent-publication-contract.mjs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const evidencePath = 'evidence/source/hero-talent-star-skills.v1.json';
const canonicalPath = 'canonical/hero-talent-star-skills.v1.json';
const rawConnectionPath = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-5-6-8.json';
const connectionRelationPath = 'evidence/source/jobs/hero-job-connection-slice.v1.json';
const hero15Path = 'evidence/source/configdata/ConfigDataHeroInfo.records-hero-15-talent.v1.json';
const conn15Path = 'evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-15-talent.v1.json';
const rel15Path = 'evidence/source/jobs/hero-job-connection-hero-15-inherited.v1.json';
const heroPath = 'canonical/heroes.v1.json';
const heroIdentityPath = 'canonical/hero-identities.v1.json';
const jobRelationPath = 'canonical/hero-job-relations.v1.json';
const expected = new Map([
  ['6:3', 3067], ['6:4', 3072], ['6:5', 3077], ['6:6', 3082],
  ['8:3', 3196], ['8:4', 3197], ['8:5', 3198], ['8:6', 3199],
  ['15:3', 3212], ['15:4', 3214], ['15:5', 3216], ['15:6', 3218],
]);
const connectionIds = new Map([[6, [60, 61, 62, 63, 64, 65]], [8, [80, 81, 82, 83, 84, 85]], [15, [150, 151, 152, 153, 154, 155]]]);
const arrays = new Map([[6, [3067, 3067, 3067, 3072, 3077, 3082]], [8, [3196, 3196, 3196, 3197, 3198, 3199]], [15, [3212, 3212, 3212, 3214, 3216, 3218]]]);
const firstRule = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  ref: '57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff',
  contract: { path: 'data/hero-basic-combat-stage4-5.v1.json', blobSha1: '0566bfc26c54694f089fd765a9aefbe83208ca41', claim: 'TalentSkill_IDs[star - 1] selects the displayed talent for star 1..6; all normal JobConnections for one Hero must carry the same six-slot array.' },
  producer: { path: 'scripts/prepare_hero_basic_combat_stage45.cjs', blobSha1: 'bb4383e8be590185bf68b56096530dce50e1b527', operation: 'Checks six-slot TalentSkill_IDs across all normal connections; maps each array index i to star i+1; reads initialStar from ConfigDataHeroInfo.Star.' },
  validator: { path: 'scripts/validate_hero_stage4_final.cjs', blobSha1: 'c4c31d11b8d1c5fb7c3204ddcb7ee6975045f145', operation: 'Validates VERIFIED progression, selectionRule, six rows, and star/index parity.' },
  validation: { path: 'data/validation/hero-basic-combat-stage4-5-summary.v1.json', blobSha1: '1ea45f081238ff41995c4e444bc6f953c73c5e64', status: 'PASS', scope: 'Stage 4-5 Hero basic combat and Talent star progression; 267 canonical Heroes.' },
};
const legacyPins = {
  stage6: { path: 'data/validation/hero-talent-legacy-sheet-stage6-identity-completeness.v1.json', blobSha1: 'ffaaaaa7f3ca8a48cadf6ff4f975e10efce87227' },
  stage7: { path: 'data/validation/hero-talent-legacy-sheet-stage7-semantic-parity.v1.json', blobSha1: '470643e627e28454222207674c5c7770f7118738' },
};
const fail = (code, message) => { throw new Error(`Hero Talent star-skill validation failed [${code}]: ${message}`); };
const check = (condition, code, message) => { if (!condition) fail(code, message); };
const exactKeys = (value, keys, label) => check(value && typeof value === 'object' && !Array.isArray(value)
  && isDeepStrictEqual(Object.keys(value).sort(), [...keys].sort()), 'SCHEMA', `${label} fields drift`);
const readJson = async (root, path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));

export async function validateHeroTalentStarSkills(root = process.cwd()) {
  const [evidence, canonical, rawRows, relationEvidence, heroes, identities, jobRelations, hero15, conn15, rel15] = await Promise.all([
    readJson(root, evidencePath), readJson(root, canonicalPath), readJson(root, rawConnectionPath),
    readJson(root, connectionRelationPath), readJson(root, heroPath), readJson(root, heroIdentityPath),
    readJson(root, jobRelationPath), readJson(root, hero15Path), readJson(root, conn15Path), readJson(root, rel15Path),
  ]);
  exactKeys(evidence, ['schemaVersion', 'responsibility', 'scope', 'sourceArrays', 'selectionRule', 'claims', 'hero15Source'], 'Evidence');
  check(evidence.schemaVersion === 1 && evidence.responsibility === 'hero-talent-star-skill-reference', 'SCHEMA', 'Evidence identity drift');
  exactKeys(evidence.scope, ['heroIds', 'stars', 'claim', 'outOfScope'], 'Evidence scope');
  check(isDeepStrictEqual(evidence.scope.heroIds, [6, 8, 15]) && isDeepStrictEqual(evidence.scope.stars, [3, 4, 5, 6]), 'SCOPE', 'admission scope drift');
  check(evidence.scope.claim === "A Hero's normal Talent Skill ID at a specified star stage.", 'SCOPE', 'claim meaning drift');
  exactKeys(evidence.sourceArrays, ['evidenceClass', 'sourceScope', 'sourcePackIntegrity', 'sourceFile', 'preservedEvidencePath', 'relationEvidencePath', 'rawSourceFileDirectlyRecheckedThisAdmission', 'records'], 'source-array evidence');
  const sourceArrays = evidence.sourceArrays;
  check(sourceArrays.evidenceClass === 'A' && sourceArrays.sourceScope === 'CN ConfigData snapshot 2026-09-02', 'SOURCE', 'source-array claim class or scope drift');
  check(sourceArrays.rawSourceFileDirectlyRecheckedThisAdmission === true, 'SOURCE', 'raw-source recheck state must remain explicit');
  exactKeys(sourceArrays.sourcePackIntegrity, ['status', 'repository', 'commit', 'tree', 'configDataSubtree', 'archive'], 'source-pack provenance');
  check(sourceArrays.sourcePackIntegrity.status === 'PASS_REUSED_FROM_H-02-B1'
    && sourceArrays.sourcePackIntegrity.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && sourceArrays.sourcePackIntegrity.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && sourceArrays.sourcePackIntegrity.tree === '08e1e6c2773730e60b258940e31494f68d65f86a'
    && sourceArrays.sourcePackIntegrity.configDataSubtree === 'b18983f60cb054c2e6e094d64cdb98979211d7fc'
    && sourceArrays.sourcePackIntegrity.archive?.sha256 === '65855321776cba9523669a2d486c2edbd2908006cf854572b7a87b0b63405c84', 'SOURCE', 'source-pack pin drift');
  exactKeys(sourceArrays.sourceFile, ['path', 'gitBlobSha1', 'sizeBytes', 'field'], 'source-file locator');
  check(sourceArrays.sourceFile.path === 'data/configdata/ConfigDataJobConnectionInfo.json'
    && sourceArrays.sourceFile.gitBlobSha1 === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
    && sourceArrays.sourceFile.sizeBytes === 11498868
    && sourceArrays.sourceFile.field === 'TalentSkill_IDs', 'SOURCE', 'source-file field or pin drift');
  check(sourceArrays.preservedEvidencePath === rawConnectionPath && sourceArrays.relationEvidencePath === connectionRelationPath, 'SOURCE', 'preserved evidence locator drift');

  exactKeys(evidence.selectionRule, ['evidenceClass', 'sourceField', 'fieldContract', 'rule', 'starDomain', 'initialStar', 'initialStarLocator', 'firstLocatedRule', 'initialStarEvidence', 'frozenParity', 'stage6LocalizationBoundary', 'claimAssessment', 'limitations'], 'selection-rule evidence');
  const rule = evidence.selectionRule;
  exactKeys(rule.fieldContract, ['repository', 'ref', 'path', 'blobSha1', 'locator', 'meaning', 'sourceFieldNumber', 'evidenceClass'], 'field meaning evidence');
  check(rule.fieldContract.repository === firstRule.repository && rule.fieldContract.ref === firstRule.ref
    && rule.fieldContract.path === 'data/hero-skill-acquisition-stage4-4.v1.json'
    && rule.fieldContract.blobSha1 === 'afdabed9f82a401f50ed344e5ee4877bbc024f9c'
    && rule.fieldContract.sourceFieldNumber === 'ConfigDataJobConnectionInfo.TalentSkill_IDs protobuf field 8'
    && rule.fieldContract.evidenceClass === 'B'
    && /distinct from JobLevelInfo[.]GotSkill_ID/.test(rule.fieldContract.meaning), 'PROVENANCE', 'TalentSkill_IDs field semantics or source locator drift');
  check(rule.evidenceClass === 'B' && rule.sourceField === 'ConfigDataJobConnectionInfo.TalentSkill_IDs'
    && rule.rule === 'TalentSkill_IDs[star - 1]' && isDeepStrictEqual(rule.starDomain, [1, 2, 3, 4, 5, 6])
    && rule.initialStar === 3, 'INTERPRETATION', 'selection rule or star scope drift');
  check(rule.initialStarLocator === `${legacyPins.stage6.path}#confirmedRecords[heroId=6|8].talent.initialStar`, 'PROVENANCE', 'initialStar locator drift');
  check(isDeepStrictEqual(rule.firstLocatedRule, firstRule), 'PROVENANCE', 'first located selection-rule authority drift');
  exactKeys(rule.initialStarEvidence, ['repository', 'ref', 'path', 'blobSha1', 'confirmedHeroIds', 'value', 'class'], 'initial-star evidence');
  check(rule.initialStarEvidence.repository === firstRule.repository && rule.initialStarEvidence.ref === firstRule.ref
    && rule.initialStarEvidence.path === legacyPins.stage6.path && rule.initialStarEvidence.blobSha1 === legacyPins.stage6.blobSha1
    && isDeepStrictEqual(rule.initialStarEvidence.confirmedHeroIds, [6, 8]) && rule.initialStarEvidence.value === 3
    && rule.initialStarEvidence.class === 'B', 'PROVENANCE', 'initial-star evidence scope drift');
  exactKeys(rule.frozenParity, ['repository', 'ref', 'path', 'blobSha1', 'role', 'status', 'scope', 'admittedHeroIds', 'rows'], 'frozen parity reference');
  check(rule.frozenParity.repository === firstRule.repository && rule.frozenParity.ref === firstRule.ref
    && rule.frozenParity.path === legacyPins.stage7.path && rule.frozenParity.blobSha1 === legacyPins.stage7.blobSha1
    && rule.frozenParity.role === 'PARITY_GUARD_ONLY_NOT_INITIAL_RULE_VALIDATION'
    && rule.frozenParity.status === 'PASS_WITH_BLOCKER'
    && isDeepStrictEqual(rule.frozenParity.admittedHeroIds, [6, 8]), 'PROVENANCE', 'Stage 7 must remain a limited parity guard, not the rule origin');
  const frozenExpected = [...expected].filter(([key]) => !key.startsWith('15:')).map(([key, skillId]) => {
    const [heroId, star] = key.split(':').map(Number);
    return { heroId, star, skillId };
  });
  const parityRows = rule.frozenParity.rows.flatMap((hero) => hero.starSkills.map((row) => ({ heroId: hero.heroId, star: row.star, skillId: row.skillId })));
  check(isDeepStrictEqual(parityRows, frozenExpected), 'PARITY', 'frozen Legacy parity rows drift');
  check(rule.frozenParity.rows.every((hero) => hero.initialStar === 3 && hero.selectionRule === rule.rule), 'PARITY', 'frozen Legacy per-Hero interpretation drift');
  exactKeys(rule.stage6LocalizationBoundary, ['path', 'status', 'blockerScope', 'localizationAdmissionForHero6And8'], 'Stage 6 boundary');
  check(rule.stage6LocalizationBoundary.path === legacyPins.stage6.path && rule.stage6LocalizationBoundary.status === 'BLOCKER'
    && rule.stage6LocalizationBoundary.localizationAdmissionForHero6And8 === false
    && /248/.test(rule.stage6LocalizationBoundary.blockerScope), 'LOCALIZATION', 'localization blocker boundary drift');
  exactKeys(rule.claimAssessment, ['sourceArrayValues', 'selectionAndRelation', 'newIndependentRawInterpretation'], 'claim assessment');
  check(rule.claimAssessment.newIndependentRawInterpretation === 'NOT_CLAIMED'
    && /^A —/.test(rule.claimAssessment.sourceArrayValues)
    && /^B —/.test(rule.claimAssessment.selectionAndRelation), 'CLAIM_CLASS', 'source-array and selection-rule evidence classes are conflated');
  check(Array.isArray(rule.limitations) && rule.limitations.length >= 6
    && rule.limitations.some((x) => /not newly independently proven/.test(x))
    && rule.limitations.some((x) => /Stage 7.*not the first rule validation/.test(x))
    && rule.limitations.some((x) => /Talent Korean localization is not admitted/.test(x)), 'LIMITATIONS', 'required claim limitations missing');

  exactKeys(canonical, ['schemaVersion', 'scope', 'records'], 'Canonical');
  check(canonical.schemaVersion === 1 && canonical.scope === "Inherited B-class Hero normal Talent Skill references: Heroes 6, 8 and 15 at stars 3 through 6; Hero 16 at stars 2 through 6.", 'CANONICAL', 'Canonical schema or scope drift');
  check(Array.isArray(rawRows), 'SOURCE', 'preserved JobConnection source projection must be an array');
  const rawById = new Map();
  for (const row of [...rawRows, ...conn15]) {
    check(Number.isInteger(row.ID) && !rawById.has(row.ID), 'SOURCE', 'duplicate or invalid JobConnection source ID');
    rawById.set(row.ID, row);
  }
  exactKeys(relationEvidence, ['version', 'purpose', 'sourceScope', 'source', 'sourceFiles', 'preservedSubsets', 'schemaEvidence', 'priorInterpretationAnchor', 'claims', 'records', 'limitations', 'canonical', 'generated', 'productionRuntimeDependency'], 'Hero–JobConnection evidence');
  const relByKey = new Map();
  for (const row of relationEvidence.records) {
    const key = `${row.heroId}:${row.connectionId}`;
    check(!relByKey.has(key), 'RELATION', `duplicate Hero-JobConnection evidence ${key}`);
    relByKey.set(key, row);
  }
  for (const row of rel15.selectedRelations) {
    const key = `${row.heroId}:${row.connectionId}`;
    check(!relByKey.has(key), 'RELATION', `duplicate relation ${key}`);
    relByKey.set(key, row);
  }
  const pin = evidence.hero15Source;
  check(pin.repository === 'LuceatLuxVestra42/langrisser-future-guide' && pin.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c' && pin.tree === '08e1e6c2773730e60b258940e31494f68d65f86a' && pin.configDataSubtree === 'b18983f60cb054c2e6e094d64cdb98979211d7fc' && pin.heroSource?.path === 'data/configdata/ConfigDataHeroInfo.json' && pin.heroSource?.blobSha1 === '728daab3370f0c7779449663ea02e638677944d4' && pin.heroSource?.projection === hero15Path && pin.heroSource?.locator === 'ConfigDataHeroInfo#ID=15/Star,JobConnection_ID,UseableJobConnections_ID' && pin.connectionSource?.path === 'data/configdata/ConfigDataJobConnectionInfo.json' && pin.connectionSource?.blobSha1 === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139' && pin.connectionSource?.projection === conn15Path && pin.connectionSource?.locator === 'ConfigDataJobConnectionInfo#ID={150,151,152,153,154,155}/Job_ID,TalentSkill_IDs' && pin.initialStarLocator === `${hero15Path}#ID=15.Star` && pin.relationEvidencePath === rel15Path && pin.stage7Parity === 'NOT_APPLICABLE', 'PROVENANCE', 'Hero 15 source pin drift');
  check(isDeepStrictEqual(hero15, [{ID:15, Star:3, JobConnection_ID:150, UseableJobConnections_ID:[151,152,153,154,155]}]) && conn15.length === 6 && rel15.selectedRelations.length === 6, 'SOURCE', 'Hero 15 initial star or connection projection drift');
  const heroById = new Map(heroes.records.map((row) => [row.id, row]));
  const identityIds = new Set(identities.records.map((row) => row.heroId));
  const jobPairSet = new Set(jobRelations.records.map((row) => `${row.heroId}:${row.jobId}`));

  check(Array.isArray(sourceArrays.records) && sourceArrays.records.length === 18, 'SOURCE', 'expected exact connection-value projection for three Heroes × six connections');
  const evidenceByKey = new Map();
  for (const row of sourceArrays.records) {
    exactKeys(row, ['heroId', 'connectionId', 'relationLocator', 'sourceRecordLocator', 'field', 'values'], 'source array row');
    const key = `${row.heroId}:${row.connectionId}`;
    check(!evidenceByKey.has(key), 'SOURCE', `duplicate source array row ${key}`);
    evidenceByKey.set(key, row);
  }
  for (const [heroId, ids] of connectionIds) {
    check(identityIds.has(heroId), 'ENDPOINT', `Hero identity ${heroId} is missing`);
    const hero = heroById.get(heroId);
    const selectedRelPath = heroId === 15 ? rel15Path : connectionRelationPath;
    const selectedRawPath = heroId === 15 ? conn15Path : rawConnectionPath;
    if (heroId !== 15) {
      check(hero !== undefined, 'ENDPOINT', `Hero owner ${heroId} is missing`);
      const ownedIds = hero.jobConnections.map((row) => row.connectionId);
      check(isDeepStrictEqual(ownedIds, ids), 'RELATION', `Hero owner JobConnection endpoint mismatch for Hero ${heroId}`);
    }
    for (const id of ids) {
      const key = `${heroId}:${id}`;
      const row = evidenceByKey.get(key);
      const relation = relByKey.get(key);
      const raw = rawById.get(id);
      check(row !== undefined && relation !== undefined && raw !== undefined, 'SOURCE', `missing linked source or Hero-JobConnection endpoint ${key}`);
      check(row.relationLocator === `${selectedRelPath}#heroId=${heroId}&connectionId=${id}`
        && relation.heroId === heroId && relation.connectionId === id, 'RELATION', `Hero-JobConnection locator mismatch ${key}`);
      check(row.sourceRecordLocator === `${selectedRawPath}#ID=${id}` && row.field === 'TalentSkill_IDs', 'SOURCE', `wrong source field or locator ${key}`);
      check(isDeepStrictEqual(row.values, arrays.get(heroId)) && isDeepStrictEqual(raw.TalentSkill_IDs, row.values), 'SOURCE', `source TalentSkill_IDs mismatch at ${key}`);
      check(row.values.length === 6 && row.values.every((v) => Number.isInteger(v) && v > 0), 'SOURCE', `invalid six-slot TalentSkill_IDs at ${key}`);
      check(jobPairSet.has(`${heroId}:${relation.jobId}`) && raw.Job_ID === relation.jobId && (heroId === 15 || hero.jobConnections.find((j) => j.connectionId === id)?.jobId === relation.jobId) && jobRelations.records.some((r) => r.heroId === heroId && r.jobId === relation.jobId && (heroId !== 15 || r.provenance === `${rel15Path}#heroId=15&connectionId=${id}`)), 'RELATION', `existing Hero-Job endpoint parity mismatch ${key}`);
    }
  }

  const claimByKey = new Map();
  check(Array.isArray(evidence.claims) && evidence.claims.length === expected.size, 'CLAIM', 'Evidence claim coverage must be exact');
  for (const claim of evidence.claims) {
    exactKeys(claim, ['heroId', 'star', 'skillId', 'sourceArrayLocators', 'selectionRuleLocator', claim.heroId === 15 ? 'initialStarLocator' : 'frozenParityLocator'], 'Evidence claim');
    const key = `${claim.heroId}:${claim.star}`;
    check(!claimByKey.has(key), 'CLAIM', `duplicate Evidence claim ${key}`);
    const ids = connectionIds.get(claim.heroId);
    check(expected.has(key) && ids !== undefined, 'SCOPE', `unsupported Hero/star ${key}`);
    check(claim.skillId === expected.get(key), 'PARITY', `expected relation mismatch ${key}`);
    check(isDeepStrictEqual(claim.sourceArrayLocators, ids.map((id) => `${claim.heroId === 15 ? conn15Path : rawConnectionPath}#ID=${id}.TalentSkill_IDs`))
      && claim.selectionRuleLocator === 'data/hero-basic-combat-stage4-5.v1.json#semanticGates[talentStarProgression]'
      && (claim.heroId === 15 ? claim.initialStarLocator === `${hero15Path}#ID=15.Star` : claim.frozenParityLocator === `${legacyPins.stage7.path}#confirmedParityRecords[heroId=${claim.heroId},star=${claim.star}]`), 'PROVENANCE', `claim provenance locator drift ${key}`);
    check(arrays.get(claim.heroId)[claim.star - 1] === claim.skillId, 'PARITY', `array-index selection mismatch ${key}`);
    claimByKey.set(key, claim);
  }
  check(claimByKey.size === expected.size && [...expected.keys()].every((key) => claimByKey.has(key)), 'CLAIM', 'Evidence claim set missing or extra');

  const lance = await readLanceTalentSource(root);
  const lanceRows = canonical.records.filter(row => row.heroId === 16);
  check(isDeepStrictEqual(lanceRows, lanceTalentRelations(lance)), 'CANONICAL', 'Hero 16 Talent reference mismatch');
  check(lance.connections.every(row => jobPairSet.has(`16:${row.Job_ID}`)), 'RELATION', 'Hero 16 Job membership mismatch');
  check(Array.isArray(canonical.records) && canonical.records.length === expected.size + lanceRows.length, 'CANONICAL', 'Canonical must contain the 12 existing and five Lance rows');
  const canonicalByKey = new Map();
  for (const row of canonical.records.filter(row => row.heroId !== 16)) {
    exactKeys(row, ['heroId', 'star', 'skillId', 'provenance'], 'Canonical row');
    check(Number.isInteger(row.heroId) && Number.isInteger(row.star) && Number.isInteger(row.skillId), 'CANONICAL', 'Canonical IDs and star must be integers');
    const key = `${row.heroId}:${row.star}`;
    check(!canonicalByKey.has(key), 'CANONICAL', `duplicate Hero/star row ${key}`);
    const claim = claimByKey.get(key);
    check(claim !== undefined, 'SCOPE', `Canonical Hero/star outside admitted scope ${key}`);
    check(row.skillId === claim.skillId && row.skillId === expected.get(key), 'CANONICAL', `Canonical source/parity mismatch ${key}`);
    check(row.provenance === `${evidencePath}#heroId=${row.heroId}&star=${row.star}`, 'PROVENANCE', `Canonical provenance locator mismatch ${key}`);
    canonicalByKey.set(key, row);
  }
  check(canonicalByKey.size === expected.size && [...expected.keys()].every((key) => canonicalByKey.has(key)), 'CANONICAL', 'Canonical relation set missing or extra');
  return { heroCount: 4, relationCount: canonical.records.length, sourceArrayRecords: sourceArrays.records.length + lance.connections.length, sourceArrayClass: 'A_REUSED_HASH_VERIFIED_PROJECTION', selectionRelationClass: 'B', stage7Role: 'PARITY_GUARD_ONLY' };
}

const internalCanonical = 'canonical/hero-talent-star-skills-internal.v1.json';
const internalScope = 'Internal Normal talent Skill references for Heroes 1, 3–5, 7, 9–14, 17–45, 47–49, 51, 52, 54–67, 69–89, and 91–106 from initial star through star 6.';
const internalPilot = {
  evidence: 'evidence/source/hero-talent-star-skills-internal-5-7.v1.json',
  heroes: [
    {
      id: 5, provider: connectionRelationPath,
      heroHash: 'e9cab9a3766e00fe1a6eb25c02a840da5f4c9257ef6f86f8224fc0d6ee3dd594',
      connectionHash: '7541e0e3a14ab5fc4a4f20d99183595be4d818d09bd2fbfadc10dea6a0a67faf',
      skillHash: '5542e7f92e97dcb64577174ae877ac2d1e4b2ca8c012b3d12871be1df6ab89f1',
      locatorHash: 'fcd1c3a10d1159a34465eb49abd5d17c60e1c95935962318c34bd844523f0c34',
      starHash: '18ca2b6acb73d7dddfc6299e4da79158cd11b9518c58d9461a41cb11a8a44481',
    },
    {
      id: 7, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-7.v1.json',
      heroHash: 'c8641c04f9d22ff03ff586c2a99137f1c24475a772284ac914c56f3c243277f8',
      connectionHash: 'cea33d1881fa5acd686d0af04c03f95246827aff45e9851db642bfb14689bd4c',
      skillHash: '2f58e9ae45b60b6d28fc723d8310300699a181b923d5e3edc6cb394692f8bf42',
      locatorHash: '83e0c192cadf9703e59a8aaf3690587a6a0a66402f56da317cb6095ad114fd66',
      starHash: 'b8cdad138dec4f3b96372fbe73465016563291f665fffc721528bbb3bcf32472',
    },
  ],
};
const internalNext = {
  evidence: 'evidence/source/hero-talent-star-skills-internal-1-3-4-9-10.v1.json',
  heroes: [
    {
      id: 1, provider: 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json',
      heroHash: 'd1dc4091fb585999b96592bd8686cf7acecd5625dc42f5a884ffaccc791a8241',
      connectionHash: 'ad8f750ca44acb7bd735b7d8ccc989e826cf37b47e884d0d8752e0987c65f0c7',
      skillHash: '7bbef11860fa158e8b6b7cd23e55b4871ab487aeda346c5f49bdee0ce2fcef66',
      locatorHash: 'b16994badc52be080b2b06b1bbb82268ed9ca0134f8e4062d3b6ff8173e268de',
      starHash: '97fda92ca2b17ba8ffd69f054d0d8e39fecfa4198f67332072f214fab2979413',
    },
    {
      id: 3, provider: 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json',
      heroHash: 'a58b2e00ffe1a8729a3dd9f757cfd808cf97a540f30ac05d330551fe26de4c94',
      connectionHash: 'ebeec078e723901b96a84954bc92c4fc6f3daf8378e0940c41a4c470eb70ed84',
      skillHash: 'a91b810cf1f0eabcbf65e4f94115e3f30bd7c156d8ffd67f8ad66f4fec3614a1',
      locatorHash: 'f94113fd671c3e4b8b280f41a60523ad3fcd211004e695c910cd2508ca9e21ef',
      starHash: '881724ef7576bf413578a3c74b6b87a519aa4a3f313a72a882f6ff0f72f0fa45',
    },
    {
      id: 4, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-4.v1.json',
      heroHash: '8fa05013461e8c311f427ace69e081374dc9c8cfe7bb2e85835c47ed5f5536c4',
      connectionHash: '641d567d8efff4b9048d68cd7c3f336f1ac582e92afe3410f339ac8f6f602b6e',
      skillHash: 'b0be1033ff5764aee896c2094d58dbf1b0f3863120a8cdc5816ed88ab133fcb7',
      locatorHash: 'ef1fd77955192d383308315e2b1e5c6d08aad89af42c5e9be75757d682259184',
      starHash: '278345e710e9d344d72ee76a07a37a7ce04313287a3bdeb1929dea6c16e3907d',
    },
    {
      id: 9, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
      heroHash: '376431f4f64c48c8cd109f36c05871b734a570065e17e49a3cb33e7a74016e95',
      connectionHash: '117f3a77551138ac4b5c8f765ab6f6302f3f80f44702f549b58a76674b6d835d',
      skillHash: 'db0c4aaedfb9e15778e61dffd80a2576df010bce1591a92cddc26e0375f57c16',
      locatorHash: 'e722058b3b2d0c8e43305c2b85a3d15cb48a6c4d8b810038d7143026bd1abc50',
      starHash: '70a17391ae60be9abcc68eccb4ad92823ac31633a49693137dd22974be8875fe',
    },
    {
      id: 10, provider: 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json',
      heroHash: 'bd40777030fa6d1378bd59186407ba2b91a0ed94572bc0f257f0039dc20feef7',
      connectionHash: 'b43fdcfc153b2b227b88ea13cb17877659a1f746b197f0e7a18cea680f4dcc82',
      skillHash: 'c87fff3047c61e1e2db9bab314f2e4df58e648f4177e9737b5001f981882e5de',
      locatorHash: '08d46016153deb50795e08e80c67ca4a9e025d9c305288ed6eb474fa6ea9b774',
      starHash: 'a471b5e4b360c4c621774e412eefc27c8372064d173586e1bebd0476a998fc4a',
    },
  ],
};
const internalThird = {
  evidence: 'evidence/source/hero-talent-star-skills-internal-11-14-17-22.v1.json',
  heroes: [
    {
      id: 11, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-11.v1.json',
      heroHash: 'b5846cac0d9dd2c296efbcf285e31262bd2ef6b5fe8c05b6117379e901b4dabd',
      connectionHash: '903f0e9e95bc2c13ca524e3f4bcfcb0f84dc213ea777b93f7ceec07217484995',
      skillHash: '249abb9f2e91b3e9831ad3640ae31746883ab7275978696161785deac9a00b20',
      locatorHash: '5e89418123be7d9ab5eebbe72deaf9eaab47f3a59bdfe3c035cbb0effc38190e',
      starHash: 'c03b43bdfa4670cf9f62042957ab645a093855a2912deb64b12a81368e96b07c',
    },
    {
      id: 12, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json',
      heroHash: '9e666cc65ad85b762e1fa1be6cdf078b495fcf7a08fcde97c09c81c965195d7e',
      connectionHash: 'f73acd091bd5c3fef8d49d81fca8bffbadecae8cf627069812cce4cd39647eeb',
      skillHash: '1bc0c66488dda4dbe556851f582bfb3e07a017ebc5478712703c26ee1de69d5c',
      locatorHash: '36058a5face505903cba5aa6932c0fe3e6b045e7cdbfdbe822969e07a2f915bf',
      starHash: '962932d3c76a361f482810f4d197315dc7bf3afaf1a0ecf6c60a43dcc71d5884',
    },
    {
      id: 13, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-13.v1.json',
      heroHash: '5efb904f0a170af8202471bc2adbad7e90094571ce026ddbdeeaae57927100b0',
      connectionHash: '912f7f034d09d1acdd55cd6bff6857dc66bcfe003ea36b002a5a25c44a5a8693',
      skillHash: '02b9917dd03a902b7821502dac2cef2611593ba6e80013e34ff1bb07341eaa3b',
      locatorHash: '9e2691e0b9eab8708289ffd5c50059c828cb3c69e4c0e3cb63cf5ce5fb207d6d',
      starHash: 'dd9ed7bd2a2f457329ab366dd8de922bc7af206c71d7dd417df4d18c365bf98d',
    },
    {
      id: 14, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-14.v1.json',
      heroHash: 'bcfd334c167aa5d6bc0bc8223f4a3e25e75b22b53b4a679c30fae5f57914ed57',
      connectionHash: 'd58644787c07ac07a0e1c920173de03d8be779bd562165140739ab03f2d5bcbe',
      skillHash: '4a3eb5387c6e1a3c520601375840b1930a041739190e8f33bf4f99147b930117',
      locatorHash: '891e2b2951b4b29cc286da2edf2dc53f52af97f7a73ed9f1d99a6dd67a313893',
      starHash: '96a01e520378cde127f0c5fca911e0f9ef54d2478d046b03417d46d248b2be31',
    },
    {
      id: 17, provider: 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json',
      providerKind: 'normal',
      heroHash: '86921de6ab07716a89cc3562fe9724dcd1e4be62f983737586e9992843060476',
      connectionHash: '0d60a62d3cd555a81be0f5e356513e2d883919d09667c41f3c3b1b653b798f77',
      skillHash: '06397fbabdb49ef5eec133d9dd078aea8d68038b88a518dc24dd64a729cd6544',
      locatorHash: '694b9b29be417ab3b4d0088cb4c7b484654593e1fe06c0d702ef602d161fb008',
      starHash: '4cbee2d6d91613802665a759422e41303db0207599d42a73da38af97e31310c5',
    },
    {
      id: 18, provider: 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json',
      providerKind: 'normal',
      heroHash: 'd2cda76823d5f82b72260c6941bfe2717507aa3f6646bad0f01948f6da45f717',
      connectionHash: '1d6ef08b27cf9aae79305722b86a202aae17396118a6a73f24c43ed19c65e2d4',
      skillHash: '917316938b1e7d5ba9e642dbca57c5e7341ef4e84ce4927c181c9c4a1007b072',
      locatorHash: '68c1d801968d35cc5bb1d4d13e588ca9905b051f4fa615879f5b27a35a133c57',
      starHash: '7a3537439271185976a518e7855fbbaa1d3b6e028725c8a829ae03e658bef313',
    },
    {
      id: 19, provider: 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json',
      providerKind: 'normal',
      heroHash: '0d3cf4ec10d502b31696ab17ed3a0a667687f8b6b13e8e83045e4b8f438a655c',
      connectionHash: '4bc48368aae9f141bf537bf3c4ecfeaef6b1f24f414ea1536692fe27af08d3e2',
      skillHash: '565373ef7026a261354d47e698140b89f26009bfe1ff15dc9bf0d304b38d768d',
      locatorHash: '0e06d203159f88b00070d0b2978a24d8d11c123d8b385affd1a71d2e650520d8',
      starHash: '4892312a9a5f97aeda11a5a6167b0370fe00bc98c441e8855646549b8b9e7900',
    },
    {
      id: 20, provider: 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json',
      providerKind: 'normal',
      heroHash: '7fe3112ea49b48f9cd335f8b6cf86715b407483891568d27cf78cb363a76399e',
      connectionHash: '2bd88ada1081c0855c9f26f8151c31b1f5c939e7d1f4149d9b32fa3397d7cb3c',
      skillHash: '10c767432dc6fcf37437c5467c3dc26654acb47a2462e289b8dce1f4d598bf0f',
      locatorHash: 'b79307aa05b36bcd8e6233f28b0d9fed2c33869f41b4476c13f802f945bb899d',
      starHash: '336c8af74a8e53c092d8fea9606a2755b5b5109fe4044b377e60952f7e6aefb8',
    },
    {
      id: 21, provider: 'evidence/source/jobs/hero-job-connection-normal-17-21.v1.json',
      providerKind: 'normal',
      heroHash: 'cdb8d1f00716fe41847c8b3ece59dab522f07e6960cf5de6d66df385ad3d9093',
      connectionHash: 'ec3c3bc047c2c88d316dd8ffb3fdfea66d01af9d0f431ccfcbf18b3b9d6ecf99',
      skillHash: 'f15fd4106d8f416c72ff544daaad5512b13aef8787c0c393fb536867eba47e7d',
      locatorHash: '7e3e37d71871d43a6acd63475bb94c29b6433eb7da86bf46b72daffd6386fed2',
      starHash: '6c5729643991d97b211ec821719e6d9f44eb8b4ea574084d320b45a0f121cbfc',
    },
    {
      id: 22, provider: 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json',
      providerKind: 'normal',
      heroHash: '2fd20cadaf2cf3ae81bed9746526b10d9dd0403215a706bfdf8a56517d2eb32b',
      connectionHash: '997307510813709156a3a5867ed75cb3a0d0ab8e13bbc44ab3e77ecbfad6392a',
      skillHash: 'e5548ce4e4724e999a3c26604a971d4707761fc9731442a0a0e3598ad6999031',
      locatorHash: '3690359cfeb0fcdf235e3d9c92a6d20fed92371a288c77da5ee958aa2bfd8ca1',
      starHash: 'a278772123c010a3eeec3036339a48a26f720ef0733d16cbd2f498dbed1da8f8',
    },
  ],
};
const internalFourth = {
  evidence: 'evidence/source/hero-talent-star-skills-internal-23-54.v1.json',
  heroes: [
    {
      id: 23, provider: 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json',
      providerKind: 'normal',
      heroHash: '3c9214a1f014955b4bd28c589098d38638b3a8084db07bf91fc3752072868764',
      connectionHash: '301c05d32882434dc823f91130a161ce5b6c824585b1866903fc78765a055ce2',
      skillHash: '4703d93610493f1393ee5f848328eb1c0a171eb7fc297789824aab77d8f36d80',
      locatorHash: 'e4bb84fcc0db75474e4816f230bc4381ba7896174d9256474cf7804d36530401',
      starHash: '3e460b3de284285eef05a15ca74855b85cdf0edc60375b02dc8e0cd424268861',
    },
    {
      id: 24, provider: 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json',
      providerKind: 'normal',
      heroHash: 'efa2f1495cf92517cc8952dc117ad65e6d68e881edb39fdd9f32044870db9171',
      connectionHash: 'ba506ea849e91dc25c66ae291e0237a8dbc8c439808c9687873e4a5b64bd8b83',
      skillHash: 'a6d938362862c864ef1ea7c665fba3861d7c9161984348da0bde21c7b4ffb982',
      locatorHash: '7371d4f3089e6da09e9ed659c2bd0571ed99324ad1e61cbc8506fa064b440693',
      starHash: 'f8b7275c44f84beb287ef6d56408aec69e35bcf2473f38a08caad203566e436a',
    },
    {
      id: 25, provider: 'evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json',
      heroHash: '8692bc389ba5c0a1a80e7260e5c62937d1ec7e6f483d777254b12a99e6c95e14',
      connectionHash: 'b360ff80d7c7f10a96326632afa1ca46baac78581c0adfa9cdfd7dd85434da8e',
      skillHash: '349fccde2677069f9a3d7c35491ab03e85243fe9a549a4a30a8dd3701fba835f',
      locatorHash: '4395ad020ccad37484e19342ffbc3a56a754f1585d12a9caf233959cbb0c3b94',
      starHash: 'd6c23f8887c76cfa59b37b17b67326d45f3932bb0aa850314ecf26b3eaf8f481',
    },
    {
      id: 26, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-26.v1.json',
      heroHash: '6da6c87da6adda729cfc8afde0f5bfc2caa3ff1451bdfc550a78f6b1fd788c55',
      connectionHash: '15b6930e05a98a22116831b9f93cad0f443f1585054038b7bfd147091ee073fb',
      skillHash: 'de16b831bda4418adb6afa7a8c0157addeb38ad1eaa78d0f7b0785ed250fb361',
      locatorHash: '998dad6e2fc85a309b7e65bf282e8fd8f0b605e63a78666cfe5f4f4dca7a89a2',
      starHash: '5f833e12ae1ff80ddb46df036717f5fed40336b9eac7216fcae84cb6b7ca3a66',
    },
    {
      id: 27, provider: 'evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json',
      heroHash: '0a05d1ef8b775cc26d4f361c2e904db23488d4c274e35fb60589947af5d6efb7',
      connectionHash: '7359fd6af4a1bcc0a7fec2661a18b0def65b9dadb9830855877930af5da3db36',
      skillHash: 'f9257e88183500233d33010b8247893b437bfe33f6974c0b29f9e47a0db73006',
      locatorHash: '830e8dec9d1aa75a0ce41db0f73fe245cadd5fd2bb3d9319d438448d9daf30eb',
      starHash: 'a0242a5d8f5203ae9dab85c6055aadcc4f8e21175ea3e75b6e0e60c20ac1ad28',
    },
    {
      id: 28, provider: 'evidence/source/jobs/hero-job-connection-expansion.v1.json',
      heroHash: '05981cd3904bedd5912889a98ef8bc70efc4d22d37f443ecb7e2961ecabc7f61',
      connectionHash: '6f6311de57c8a721364ffddc4d6285a3de2a34fa39295ff786aaea3a3bcaf896',
      skillHash: '1ee4a96476604cee63b676f231a8e292bd4d365994675c469f07383a08aa097b',
      locatorHash: 'bf55505bb087b24dd38d24a9c10cf4383a637e78b09fc681a59f16b1a6b39269',
      starHash: '9a871d7ac7f3ed3f61a30c12b637105831d9f1db67a87d32c6235bd9aa90dd71',
    },
    {
      id: 29, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
      heroHash: 'f82c1368eb3ae3f90cd839c064d53ca3cd0bfd7ebcc3da03a27eb262e2c86ee8',
      connectionHash: 'e916295682184ff5bc1ad8de5b4ef924cc1ff88ca006aa8b5224c1f6d14b9e8b',
      skillHash: 'adc4b6d24c90db37071d17509d9923b6ee6a99a980f0f8a521cfc217dae3332f',
      locatorHash: '7dcf8888c488f7cb75511c8f962cb92f48c24cc8c48a6b1dd62b5a79e9d16cb2',
      starHash: 'f19523ee4b8ce4b699c725f9a6790cb2da47819948c26d44e29e0de40668503c',
    },
    {
      id: 30, provider: 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json',
      providerKind: 'normal',
      heroHash: '18eb0504de79074a7f85614edf5ec09cb506770e1d922d059f26c3f665b60e5b',
      connectionHash: 'bd9384f49feabed865ceb5f86ce5493fe8d0c081a884e65fb6d11ea0e7c10b29',
      skillHash: 'e1816a391cbe90b4f7ed4ee9f94f3bd1a0a9097b0b380ce6eaa2abb6552a14f5',
      locatorHash: '05ec619bc5bcd5656d3dfaa3e38429dde4d0316b94c630677a5be24e96856651',
      starHash: '938e589f89f07cdc6417e3deedb49ef8878ce12c350a1185f0c3cc46e4c99be1',
    },
    {
      id: 31, provider: 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json',
      providerKind: 'normal',
      heroHash: 'ccdd2a24992fe0c57f1118d6dfa71d5a45efccb10f8be40722e6262f87c339aa',
      connectionHash: 'c668307338d9fba9a032fabd68006fee6f7185e59a0548e10e9ffa4d30de8e8c',
      skillHash: '78702515b24299760ded3ca597b646a5fd3301b122ae0c6bf2642bb76e5e67a5',
      locatorHash: '5bb17b9f66847df44e65e1b68f0d4dd3dee433b04da31ea524b4437534fa5e18',
      starHash: 'ea3e23bb117c13ada1e5085d0ff416e7d70a1605618109c9f71cae7546c3ef79',
    },
    {
      id: 32, provider: 'evidence/source/jobs/hero-job-connection-expansion.v1.json',
      heroHash: 'c607d317022801aade3260a13213a6101f903914686d58d4264e29a882ccbc03',
      connectionHash: 'd4478fe5711d1a58f903ac5c7eed0c1055a7c2d741ecb98e5b8cdc5753dec169',
      skillHash: 'cd11a2fdeb37a6273260cc4502171f666a6b1991d31ca28081c382212dd051ab',
      locatorHash: '956f9f4154d8ea92bc0e96e9c6c5ed1ebb6642f9c5bc3192646e235dba123a8d',
      starHash: '110952b7ee472dd5560d628e551988c20bde9901e720bbd12cb2c2baa1930dfd',
    },
    {
      id: 33, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
      heroHash: '8dfab3d363771f0e28cd2efbbc1ede961ae0d4629d3973b939bfb72b235926a1',
      connectionHash: 'c411b5fee1f703e41cfaba0f6d7df5b578bed93aab0bc4359e3009e12b796a7f',
      skillHash: 'bdfa19dc8a5121fe5d77404fb38fcccaeedac2daf68918ec14b59ecae2a51347',
      locatorHash: '5e4fbc4a9733110f9f6f17242701aec38cb372a6d21d818072eb0afcf3b9c2d3',
      starHash: '17d39b918af70d6f0d79f6252ecfbbc74033d1f306eef3b9c96476a0b3322a7e',
    },
    {
      id: 34, provider: 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json',
      providerKind: 'normal',
      heroHash: '7bbc15cf46ff710260db4e83a1cc9ddf53cc89c4c3f7c6f810de16712ebcc0c1',
      connectionHash: '4c4db73ed45cd8411820d2cc19f3c4191ead9ab8cb8a139959a5c827dbdc19ba',
      skillHash: '1e9eaa4c7a84b83b87c26ad046846fc519d6a4e22252496ed950a558066ded8d',
      locatorHash: '9c357254c413d3b39668dc2a7723370da6df937414cb3a5d1be8176ea9fe586c',
      starHash: 'f7bfabfbc89a6d1b3a692821e1a7724024fdbb4c2d053c7629260c7ba4fea36c',
    },
    {
      id: 35, provider: 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json',
      providerKind: 'normal',
      heroHash: 'a1a3fa4234e465427b29d195239efdb178ca8cd787caa676e4b4b2148939dca7',
      connectionHash: '108583e9131864aafd28eeb9f1208f3fc317d31f2ed437d3f1d33ecb8f00914e',
      skillHash: '9ea4625755d82c65546d1680e331729dcbec879a0bb04fbb91547c620b4e3477',
      locatorHash: '122da01163eebc50679aeef827fe64cd07cf19112c5160239cc485c606e52187',
      starHash: 'e51bd9982e9d72e76b177075759520ca9f3b97f389c04158e4dfbe231bcc8834',
    },
    {
      id: 36, provider: 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json',
      providerKind: 'normal',
      heroHash: '8f6a5f84992a7c86f2d91260983670de00e1364342509d50a55ba5184a4a5e1c',
      connectionHash: 'bb15c83d90256ddd7bfb0de8470dbd560ac85c6444e834022202f183f3945613',
      skillHash: 'c01279f9d81969776cf0c04eb99dbf220ad44f89d8e0c8a09ce1be1c6df79f4b',
      locatorHash: 'c000276ad35aab788361659a9640e6bee276a9bed71ff1eeaf07014bc5c9bbf5',
      starHash: '5b50f3fdbb307250725232f253afcec538edc9220af6e4bfe3648be53c08050d',
    },
    {
      id: 37, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
      heroHash: 'c7772a23071e7de227bfecb0fd5f4a466490c41c1a2f704a98aa2e3d5eb4c888',
      connectionHash: '6aa07c1117e4eb864599e970afd81b3bc02f6438f0858dae86c1b51b6c304260',
      skillHash: '951729d2d8cacc2ff4292545ae65b58f925cef4433b463d08a4e2eb64bf199e1',
      locatorHash: '06ec31d4431590e3adef111bc25668777caba86aa4115b97f9a3b50a46c2d0a8',
      starHash: '7b1681dda126acae5a72039d37ee219a426110fe9e9da4ccea491e7f0c369946',
    },
    {
      id: 38, provider: 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json',
      providerKind: 'normal',
      heroHash: '08ce971ceff08d27ba3a47a83e44239c64dbb89bda2f28abe09df2b62d3f7e79',
      connectionHash: '8e4903ef5032e3a07b684d5b832249985a578713b2c58449a6dabc2355d121d0',
      skillHash: 'd5c12cd9f8743c0348f83a64c7a15174ea99b831960cf73f46177d9c99a14606',
      locatorHash: '5b529feb348c8296c468ead45a1911b465143ca10f379faed32d1f744af396d5',
      starHash: 'be0a121a14c9ae98887dc69e936327e12a1e64d79c782bcb927c93c887a99306',
    },
    {
      id: 39, provider: 'evidence/source/jobs/hero-job-connection-normal-22-24-30-31-34-36-38-39.v1.json',
      providerKind: 'normal',
      heroHash: 'bb4851f32a8f7c48745ac2b80e95b6c81049d1f5bc331415d773e76613825a61',
      connectionHash: '4b65f3e71590e88345fc00bf04f3a8f2d2a1093308b0e23174a16be5bb4e5093',
      skillHash: '164cf66060b374b13466d3c3686167e5a6d573119aca9b251f958d7c34a9efd0',
      locatorHash: 'fe652bdb4c812fd268f8719c85d273b56ce68021debe7907ccd00441d9f36be2',
      starHash: '2b05d724516a34809bed9dc3239e0de1f108a846c4e784a5ca0f12c9fedab932',
    },
    {
      id: 40, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
      heroHash: '934f680e771f328aca68409303eaf35d63d411d07ff396f75dbe3423a429007d',
      connectionHash: 'e1f81520f12405af800637cabea24bc09e44d042a3933efbb0e4fcde86254972',
      skillHash: '3080b1974440275533fdddefda4292c332364b4bbc1651945947b0373471917b',
      locatorHash: '68fbaea6ffb2a0f4a3e9a76a31a1db6e1838150d5dfac83eae54b9e4cf2d0e59',
      starHash: '3fd5c7725c56de50be2415f4b810c3f78ae9bff36f043119af975dbbce3c1285',
    },
    {
      id: 41, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '7f6980ab3976c57116317064fad1bd1005a92a1f89165188df3087a30f6bae53',
      connectionHash: 'c932bc556e166a5d3bb471141a0c5bce18a2324ab12f38e3614ec2fc5e293c77',
      skillHash: '31cfcdfe84eec2816df94fb92da9644909cff57b9d87c1b928392ef6a94cb5e4',
      locatorHash: 'aca089e6aff3d066dd6276d22f2611584030422720507a973e443d2ffac890a9',
      starHash: '4de34728f76e93452e684593aa15f4c6f07c485c44bc11defd23c195ca0ccce9',
    },
    {
      id: 42, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '196f243594774d7ad3f35b6c7432d422978f0fff1a6fd3c817950fe2293fce24',
      connectionHash: '731c33ee249e83d33ab342f23e1473720852e4e9ae08db3316f458ff48197d72',
      skillHash: 'ee8d6771985c32b2e2da8a446d0f072a8409cc3a1e8b56734588eeb59ba0a3cd',
      locatorHash: 'f54f9cd4fca372079a8f8aef45e7dd8699df320f8a205651584a2a0596db9d58',
      starHash: '4a0b10149dae8e94aec5cc4bf08129c6b3aa5e3af8d21aba77a8f787fe9673cf',
    },
    {
      id: 43, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '09c60536969e23323e229230792809dac5c16d05d9a99af57307fe68365bcf09',
      connectionHash: 'a2f91be5d7b0497fa6c9535c83f32319f6256058f2adb71e8efc1c80e77e17b7',
      skillHash: '8c328996bcb6a33c9c4e859f34496d2af82b95e911fc18643eb0f3f012cc8aea',
      locatorHash: 'ae4c791e07f36490639694a39a3507a1191d975d3d7e6e7d53ef77ae5912e410',
      starHash: '6c052a48243510bfd6e4f0842df0463299ca66b0c5c7d0d4dccdc590f7b9bdff',
    },
    {
      id: 44, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '3eb45baeba3a20eab1c3900f0c356fe28931279156b57d149310a2ecbcbf9f2e',
      connectionHash: '22acd2816260ba40b377cd23697d555eb3140b4e92aba5bc3d0f0ff5ea964925',
      skillHash: 'fcb45c8248743f5fc0fe7edb830e949f1509dfaff5739af4c9b27b451811bd04',
      locatorHash: '521a714df5ac8fbea84ce30077c003c6ff7514b69751bc045c2e4df12b74e708',
      starHash: 'd51b03e0505cde9f1d7d559be83aadeda923631923098016aa3a29e2bf7b9cde',
    },
    {
      id: 45, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '3e96de06320366d6b3cd7c63c5023ccb4cbf16cedbfcfe07f995bc968ca0f280',
      connectionHash: '844fedb8c8e0bcb147fbe0008af0ec8c396c55e25fae90cc7846d273cb74b5fe',
      skillHash: '6307278c07c09649906eb2e41c6dfb58f8e8bdc1d293cc17ba0202c6c722ca5f',
      locatorHash: '21c88c26c1f8c889f015f7ab0d7d8077e13750ed10c8e83346af3f6bb169ad46',
      starHash: '4c48715845c71f7e2db642941dbf0035f0b0729e532401a4d5bc7b2f8cd686bb',
    },
    {
      id: 47, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: 'b942545695356bf7db9c5c0a83f522a3daa7bf0b2f5cfc5ed86c29b60f9fd53e',
      connectionHash: '82b051135529e4b4782f6722bc7606f3a037443067219fc760b3f2ee9a11193b',
      skillHash: '5c65eca492f391e9fc269f02a5b6bfd0a319f31bcce90a2396a3ce0351454608',
      locatorHash: '08c41bf20c598a1c0271f7dd5f7b2fe32b13a84edcdbed96406953893e9a0f74',
      starHash: 'b76ed7302c95076c8c38002ee8e96f1ee6970e9e8c0bc970d427254078d90c02',
    },
    {
      id: 48, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '45ff2ecc5f0a411ca1e9e9cff49e298d29f3c6350396772ac1a81d3bebfab969',
      connectionHash: '12cf6523a3d4a4adffa748622d1f18bff6609eca163246347f33de2d093146bf',
      skillHash: '1d48e88af6787b6d0d8b3403138a239ae7a7557489a359c0d0b7ff0e1163decb',
      locatorHash: '1258c5cfad1991aa29c2fafc257ad0ded59de3eff55621a804bf61c16e437856',
      starHash: 'ad030d307ad95a1707be05f83ef34adcbc77efb87a19a77579fd88fd9c196e31',
    },
    {
      id: 49, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '8349a9f5cf4fc08ac28ce4a41a1d078bd42cb6988ae1e2ea27279e8e66b236b2',
      connectionHash: 'e424e25684420cb12515e05215b0a506e1ac6a75dbf7a352a7c9545c3a72f6b4',
      skillHash: '84ae9bac875ebe2c35f258ee9dc9874dfed9707f6222cc651db423a2a6d31413',
      locatorHash: 'dcada16a3476615a1c7e47a74ec47dee6ba3fce99c58fe4cda3b1307b0173a3f',
      starHash: '912bd05fbcfa023d6d2d2e24469d846d9f0022fb6a1ad2e2d01055a854965c1a',
    },
    {
      id: 51, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: 'd05d855e82aee6943211b845f5baa55efbcf41a4d61aafce308a2565d5c25165',
      connectionHash: 'dc7afcb94dc36dd9cd304fbbae8f3e042cb1aa92e10e96cead219c68e126d374',
      skillHash: '95db628037f56a5408c066821adc72c2d3c5af5fc6d1c057440d4c934a12406d',
      locatorHash: 'b4db1ef4c3be615d8f7533301870f087c5072822efb6fe8a53a43ad626d2bc38',
      starHash: 'f770ab2b2caee70c70df23baedf3e4900aa5804c6beb34bb74aa3884b4c4a218',
    },
    {
      id: 52, provider: 'evidence/source/jobs/hero-job-connection-expansion.v1.json',
      heroHash: 'bc12d3530b4d3a8b002bdfe43fe4c170566424e72f90f2be0d9d0e3c902acedd',
      connectionHash: '019d1d43bbe500d462226620b43011911d42c59ae5a8045a5b2da2057610e9e9',
      skillHash: '9b18b4218b6104199e1ee21981903c1f9d80628399629d01e2c7e5763e30ccd4',
      locatorHash: '21eb31404b2ec8e9769d8ef02d16a247e9fbe4a1fb458bbcf3492e3f4e1540a3',
      starHash: 'e37778e6dae11ae77343cf8571c7520069550c1cdb089320bf1fc03c35b55e5c',
    },
    {
      id: 54, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: 'b84323e3b5cc24a501b92bb746f97e88aa3999750080c49e7a7b7fc9cabc564b',
      connectionHash: '5bae17dd6ec97be02489626d99307a7b136e5e674ed66f20e17569487dda8b27',
      skillHash: 'dbfa606e63bd0a3829e2e7b94ef783d4e3c157d063ff275d48671cf4d3fe6a24',
      locatorHash: '2a57a033aa432375bcb5f0e495bac299bc727f2b6f15f8980176599e0b3ffc82',
      starHash: '5a9ffdfdccb52e590cbf8451c9cb5436717e786429c96e2bf37e74c2d7ddbad4',
    },
  ],
};
const internalFifth = {
  evidence: 'evidence/source/hero-talent-star-skills-internal-55-106.v1.json',
  heroes: [
    {
      id: 55, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json',
      heroHash: 'b3c625b57908999b81f4b754f2a55b252df2fc7ac21e0357d9fc80f35f0093eb',
      connectionHash: '03316b0f600123175e3d75f4733393511ed913d630ac6996eb84e26f9129d579',
      skillHash: '42f708ad8d00d0f9aac8380f6a604153100dccabf2f1e57f806f648949c98a13',
      locatorHash: '662daafbad59b22a2ffd73d86dc9342b5de8934501857bf2a770b312494be2f3',
      starHash: 'ac61654e2940b48ec5f753ad0b52e6c1a37e803116fd523fef259406e8aad51b',
    },
    {
      id: 56, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
      heroHash: '1eb01e6530b212e8e00070a7a705f7b9731ab3c7d6e3a47c77e895bcf4be1b16',
      connectionHash: 'd4c968cda440b2aaf64084435e488f78ef2cce9adaa654bf382518a437522c54',
      skillHash: '8e5cbcd512402b57ad6a919195ac4fd9935291c79a4645a4e224f0763a3b369c',
      locatorHash: '35a036840794d9cfd12621e9854efa550dd6feb3be37e578d8fc2b0a9516e83a',
      starHash: '0dcfcced3caa595b5b73b1345183d0f65cb2e256208c952018fa317fda7a92da',
    },
    {
      id: 57, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '22871b8ba572646a8e0e9515f825eefc318d3df1f34b9d932b1a727e31b92a85',
      connectionHash: 'dc63e9aa08a04fc23a4dad867414ddbe2d6baca08365717059ce4d45c09846e5',
      skillHash: '499f5279be65d018810a00f653e26db72ebf384310c29b807f2cb97056b89241',
      locatorHash: 'd43f43bae99573c0c25a385102f198f77541b05f049c7ed6dd32f7a9c6c9617c',
      starHash: 'c0898d0cd7e5d6a49834a462c4d5d2993858b1b19171651f896194570e82b26e',
    },
    {
      id: 58, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: 'ed6ee7c2ac8cbe0322a98a1d6e71e0e2950ac723abfb77f8f8a8b1764fe9e3b1',
      connectionHash: 'c185b5d3354e3663589e83818244f99a690dddeab4e521fe64ecaea66f4374ef',
      skillHash: '47eb649dd5741a043a1e74f90169170303985c168fe42eca0c27027068f848e4',
      locatorHash: 'e00f6cfc4bd6973e56da1e7ca93338aece377597b7619596ede9099d8cc11245',
      starHash: '1ac6ca9051d31f6e250537d518b93bc514e8819367c323b44d18bda6a26ff526',
    },
    {
      id: 59, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '372cd5476d0fb1a7a923cd95b093aa4525f20a1bf0bbede295b7e2036dba9660',
      connectionHash: '77052d8befc51619740bee770bd976b84d8f37bdcde9a137219f90c9f8216cba',
      skillHash: '963c9a8c3875442fd02c3362ac9a88aa33da229b7c481e43beda7b4d8fe41a8d',
      locatorHash: '4f12c10466adce10f1f601aad6eb050ed23a1a00917f166cbb85ac9f168a44a1',
      starHash: 'bf61d7f0d3bd9042cecf455543f38bd39d95ca4cd9fc830368c52f87ae4cf1f2',
    },
    {
      id: 60, provider: 'evidence/source/jobs/hero-job-connection-presentation-hero-60.v1.json',
      heroHash: '72167596f9b669d6694a8bf0c1bc86ca7c4ac94935f354567ccb4b9543493cb5',
      connectionHash: '01d4f130104b5116537278e78569357ac1e56881e20ded8271f96de5f1b9ef6a',
      skillHash: 'bdf653a664c5750ce7340be95be03990b547389a98d11daa0b3aef13f1c9e920',
      locatorHash: 'be7bfcd119d640d7e8d343ec693e892694d87d305b51c131445af003dabf3789',
      starHash: '318c42db57f96c300a101f35ad3c5c7f483f3ac6f7dea81987ea6f33abe3efbc',
    },
    {
      id: 61, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: 'be566db33c03655eb2ff1a18452a144ec39f87d90e5293498b144a4f7f937226',
      connectionHash: '15d3a61e1f8b7d1db2f9184ce0dd86c778b0bf160116ba0c107bdcd0d0c77b78',
      skillHash: 'a326a49cc0f3632da3316fe9d1320ea51b0d8a9c5cf21705e21aac2978e966ab',
      locatorHash: 'c622929b9adf498d9d46486b613336d204cc8d3f01867ef0965dc467f7147d5d',
      starHash: '98b2539116157d0c7ba64cd9f990979a6eb3d15ac88ef65a319a883ca224189a',
    },
    {
      id: 62, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '798b7f1bc297136ba56c091d123b6a1ebbcd221244c8d7b98e231f11b9caad7e',
      connectionHash: '7c28604bc21b6565e7d2ac110a193c05c662f712c711a93d5b5ef0f7e82a545d',
      skillHash: 'c82daed616d23af10e77308c8bd0d4257b1e739c7c7aa6796e1b6341785db6be',
      locatorHash: 'd6454a752ad8450f966964f6d46b41ce32115498b5372ff99c386bbce9b15ba4',
      starHash: '651a281eaf02a4856f13606529b5645907588f652626afb334f61a9ce5a3285c',
    },
    {
      id: 63, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '866ca920f924872841c42706decf9852ea47517a089af542a2b75200fc897583',
      connectionHash: '7057d8a28d52c53f637e08a8f34032c7a1a82bc6fe5fedfab4a0671d173699fc',
      skillHash: '66d221788fb6632a933c2bcfae0ec405cac680ffc82ef6bbcdc9ce38a80f1602',
      locatorHash: 'f57a6c60456ee74c7c365b6420fecf053ffdf9cb9912a1b23c5609ac9158a9f9',
      starHash: 'cb8d66a7ccf9809fa8a249ad16582a734155779af1c1784ed0bfc826074f830f',
    },
    {
      id: 64, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '8ca9b679a7c5214f5168220382fc314a5ec4a93c8207fe2a05300f6bfb59a325',
      connectionHash: '0de5dcb87fbcd081ecb3dadbb725229cd0bc82312f85d34b5c9c4e68807992e8',
      skillHash: '177eed45aedc706890fad9a633a364d7c714a55f840d5688d8f4ed3e15e53ef5',
      locatorHash: 'a114d16b28a164d9a2c8639fa6a020cc3c4adbaa66403939fc96fcbbd6ec4109',
      starHash: '0150657e6c5a4387bbd4b05ff0fa0c31e2907d1b95de4782e9cce18c0feb4793',
    },
    {
      id: 65, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '08b1077f2c3ac2ba5fac72056b4a355e89521af76e95f5e98cded162ed5bb454',
      connectionHash: 'c72c8b56c2af4e8ff6debb6a38526c74617330e32c9839ab93340d57ceae01c8',
      skillHash: '2cff9eaeb4d07f30d0f5e71cf77e06b4a711b790d4476dbcbcccb0d30ff58c18',
      locatorHash: '9766d85b186ed3ba9836dbebeb07ec7eb92472b6aa401c733c48fcbf5c7fef1c',
      starHash: '4ed87ffa429e08b09025110073edddc2658e5e1b01654db8c4cda055980a94cc',
    },
    {
      id: 66, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: 'df38b33bac4bed81ee26f698d294416232d47e9bfdf2a38aecb61d044837b077',
      connectionHash: 'd1ba04a257872059cd5d7b655b56e2d3711e6899e682d20e516350e6fb2b5fe1',
      skillHash: 'c551aa310c6ea3c842ade357e18fb98283ad440c603db916d09dbfa8f4085f17',
      locatorHash: '0ff184eae50de61a41ec63810fcb2142e6794ec15b6717fbcef6232e548233b0',
      starHash: '27608708ae8f59ee30ce6b66690f8cbac5f84abf0fd6439c81220ee4e550b26e',
    },
    {
      id: 67, provider: 'evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json',
      heroHash: 'b9be8baf12e006fe7764c80eaf81e8d555e7ea1617a6ee3514dc4606b944dd4c',
      connectionHash: '851d9ed34ae8f6e387d14e470e07416cc17345901584f7b401009a7533bedcd3',
      skillHash: '751aeb4ebb58b203bc002ab4945f6e0a504d1c33ab684dab3e7f5f5341ceca50',
      locatorHash: 'c148105dad35886896e4e94e1de9703f91153e0260786a8ad314d20b591d457f',
      starHash: '20c95f9b011ebd8303d64734202a9f85e3da5290f3fefd939807472d39a61c77',
    },
    {
      id: 69, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: 'ed9f18f944d9244a50815e32baab2faaf708946701282a7d9fc9f0f6f92a1622',
      connectionHash: '39f9e5b676add9bf68b2957b5b0afcf801b99a392ab6bac08b1441d8c691cf0e',
      skillHash: '98194e198f6b3101ac0d6fd9a66feec985ec60aea59cb39b6aa7b6771169dcf1',
      locatorHash: 'e37b062ea04dfb0b1f50c42e86125c2e28caaedc94c7f5df168c9484bf112a76',
      starHash: '5e81a55c4b46911adb1b6ca10a6b92e4ef41f738d8c4921f2a16a9c127542f29',
    },
    {
      id: 70, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '3fd8eedb78a07076989776352b2f208ad8456499d882475562641a52f8c7bc21',
      connectionHash: 'acaec2d12cf315a8019c209fab40157ff7c3ba7f9c5c12176b08c5288bea3830',
      skillHash: 'df41f7342a01bcac3916ee4c258c8ee98d05027040db9c52172e7ea6013d6794',
      locatorHash: '616a66e63a03d06189f2ae5888cf5f39be16bba702da5bb7c40343077136ab91',
      starHash: '0c6b16b506e305797d9c246af151ecb81450160b80acd6b31225be29cfaee3e4',
    },
    {
      id: 71, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '10e517190dd908ab830da9a6a7525e5844866d225e6ca1814e4bd59110571af1',
      connectionHash: '50da14d7c802fc4686b6864a16dc2eb2accdc5627e54ca2672b4a5535ebf52ab',
      skillHash: '430c0218beb15791f435fbd62d34f7cb086d8aa08bc31fad04902d939aa8f789',
      locatorHash: '4241c678ac33581d85646de68ac11c3e2ff45d17791ba607f29d9c558b7c0bac',
      starHash: '3068d6db3c6863a3a1b974e13e5b8b41acae375be01df6c9cdf5a74a9be4def4',
    },
    {
      id: 72, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: 'cd7fe55fb2ed7c0e4c4dcbe0456ce297a530561defd801f6b7c014f0c576de33',
      connectionHash: '1d563d2e543c0559e72e077065b0b3b9cfcd0cbcba920da38c37fd79960d2bf1',
      skillHash: 'a499eec2b10af62693927e704b27264dcf034d68861ca7f2f36ca1beb61411cc',
      locatorHash: '853f2c261e52fbe6ec3db4f0e20df55fd844626ce9ce9a5558db59e6f1cb7fd5',
      starHash: '425d755b10ebfc03648eda1866232588802e41311f795d5f75c1488cd332a163',
    },
    {
      id: 73, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '406cb959581909d2d24c3ca70374158afa8c1dc2ec3a56c2de512092f7b567e9',
      connectionHash: '0e1ee629ed722754b93b5a714436e34e969f7dc96078818eddbe86df01a6a3b6',
      skillHash: '5d68780b257d726a5097c2bf9a97ed4e021855ef1aee3c9080e493c47aae5492',
      locatorHash: '6fc2ca3b1f8ad73dd207a861e8ac36c3781a18f9550da83eaff86dbbb9874266',
      starHash: '5a4fcbc2a85fe42aec17a0668e44e11d5a8be25e40f0d110cdc7e7e2d55504ca',
    },
    {
      id: 74, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: 'c086a0ba651349a04694dad86fc898198e05be1dbe94081c54b287fea78f5f42',
      connectionHash: '8440ffe035b27e7c213fae26e580cd9e04dbf2574d8f561ba24ca7867a9e7708',
      skillHash: 'dcc47505682df6441679b3420ae159d4da3bdc52e1e14daf404418c015941a70',
      locatorHash: '4470f05de07b479630f987db24aed52a942d3bf16556be20b07429b7fc90201f',
      starHash: '295f66b76bd08e2b752db4ce98bbb024670e79bb6196c91c8d2dfd03306f8a79',
    },
    {
      id: 75, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '4387e89d3bb3fe60630906d0c5521745a6ca345d956d8cfaf4fce6ab6cc80f51',
      connectionHash: '7bf4115d184333a19f660b4495d9075713e31f5fe2e7939b8d98b350301f75af',
      skillHash: '7393993dbd5ddaff74808d9123f3e12a44c14c7fbe8b73f2ee6c13774383fc87',
      locatorHash: 'fc05adc0e693831169dfe38ae543b8c223d908f9ae2fe6838c5830e5f86d0631',
      starHash: '371d9c3a83b31db4dc7fa6b8b1cb99f8010d608ee80a954d8a49a0eeb391de7b',
    },
    {
      id: 76, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '1fca9737446788bd5f9f81f60a97842b92094c3fe6340146914d8f5b8c8b802b',
      connectionHash: '27f2d832fe72f5703a39b3d727fd6939659f9f62496dec4790713d09533909b4',
      skillHash: 'd435ed7776cca79e15540071ecd7f5dfd1d1b8d53ec1513f661d0bca08aa5a50',
      locatorHash: '38114f3725dc0a92b563950c5de3e9fbafdc2e22c16ab66f6591ca2b7ff85613',
      starHash: '3d2e95e8eb55e7723a7d1e5e618514ca43ea37a71bf8959e7949e6b815938b62',
    },
    {
      id: 77, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: '07852a877bd31d806f4bb9ad1736f1e08deb60454ec49b117930edc3aa920b0f',
      connectionHash: 'ba1e0e09c27cb896143602bfc5064c35e43c32d97c4387cfc538081f6fd3d70f',
      skillHash: '152c8b58d865552179e9233d3241e0ec358026eb52f23fd0deed236808d6b1fe',
      locatorHash: '558cfd35a85edb54fe0571a7730a9ef250ddfe66cce4560078298f6e528584c7',
      starHash: 'b32c4ca63bb416589465bb1cd1e739e1abb38023517f6100e3953e0a2807af51',
    },
    {
      id: 78, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: 'a540bd68e9e142cc43b5e4b164491fd06bd839cd0f9a1ea00ab6b84239a6d6f6',
      connectionHash: '341d73ca702001a288f5680633230ce1b86003df33f1d2fe0bf21d851b82598b',
      skillHash: 'b6b7c8a8c032f4bf658901a954cc1e51463ee385d892d4db273fdc64a956d164',
      locatorHash: 'e4e0a9dd6bba43b89caa973c46c16116fda00e19ff4937f1f8441e002e44a0b8',
      starHash: 'c22d85c2a3a37dddc53b6ff8ad24e59edd17a39d7f428d1d45a8e2312448cb44',
    },
    {
      id: 79, provider: 'evidence/source/jobs/hero-job-connection-normal-41-79.v1.json',
      providerKind: 'normal',
      heroHash: 'd3ae68b5e0e13fb7e7caa1a3d2980031520781b2982819f13f533768c6a3abe1',
      connectionHash: '3368836bd48867d1b897890b6e592649526ae21592c477a1d1119cdbe293efd5',
      skillHash: 'e1c03c3112305a0b309d5d9d6bee7e2e400e70811108b946e8ee43165e67718d',
      locatorHash: 'c70b835a984e50607176842492e0dbf88ccf55f68da23ac5c7b6370f01970266',
      starHash: 'd211c1e7efa27c79407d0c27246c3afd2f1a0120a15d15b32e7c645d12665186',
    },
    {
      id: 80, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: 'c4e93578a3f1ea292570ef13c8bbb04857c37c17c1a88efe808e2fc5737aa08d',
      connectionHash: '9c8fe381a4290885020d9cc23cf833a01cac4bddbe672a662364e004e679c364',
      skillHash: 'ece074373e91f8bd1d6f406cb313f58bb280f6af9a33fb00e8fd031ca7dba9a8',
      locatorHash: '96f43ba1a0042ccc833738a72cb63ba088a57f327b57e29f771b20d3d23b1242',
      starHash: '1dcde700eec3f4f69f63d18433748c9e94a978aa55aea9e696a1c49b77085cdb',
    },
    {
      id: 81, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: 'f54b4a8a8cdead7f8ebcff7e393c67311c058c5e9f16618ebd6a9052ae050c6a',
      connectionHash: '2d7c7e30267c14000e2830dfc0c677b71da1e64a86c9c71fd5bd9b1da64c931b',
      skillHash: '97cbbd8e70ffbf97c9dd96b5bc8457bf4b2ae2a3f9e69ed7a2cf40a960157732',
      locatorHash: '1f85cd9591437e84dd7a48b2a9f6cfea7e612d0c9e213a7e315fcd9a545c885d',
      starHash: '4bb8455cb5f986d25eae6dabf35ac63fa8977e0b5ef2d3141c55590b48e8be64',
    },
    {
      id: 82, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '9532f0eb8fdf7d795cf3eedb359426b3d48f183d1f9effde719fcdf4499e660c',
      connectionHash: '942fade118249a2a9c92df6318dbfb7955f25051b130779f67dd9e9e9db54fb3',
      skillHash: 'bf62b2bbb5811aa335aa5b0e1b829f96ccfba3450a745546bde60436c2d0ec53',
      locatorHash: '8d00e13d1e8c8292b7b6e3c0773d1075a18c5e1742835fd1ac4d1c68b747047e',
      starHash: '9d2650ce1416e4ea3493ca23cddc04621159f5d4adf5d69f8e4658b2b400e583',
    },
    {
      id: 83, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '2d0f3521c14d2fb15465b43d5eb393a74185c5d2f264a34d017746840b400a18',
      connectionHash: '52a5ca779d7ed680c80a5b1110d17209b358444da6a77577e785477206054c6e',
      skillHash: '8fef25218dd0a54d5c3a0e070be2bbf51c68600cb8aa0de7eca0fe63e69e1e3c',
      locatorHash: 'd728678bf28cad77c2cde0e6a2880dd845f169bf5ee2c77f333f83c7428d87fe',
      starHash: 'bcfd79c24754156802547d1bba859d7bc0ce8b677646d1cbaf0481511f1ce1ab',
    },
    {
      id: 84, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: 'a1f1a5fc57b2b358c19e94b9e5fd62c65a2897967e5741b98e86e967c2f52fbf',
      connectionHash: '53b74eab222756d2b9b5eadfebea95f69d5c93307f0579a64079e0485b99f3ff',
      skillHash: '6c081eb43c824600aa69e3843d4ca151bef88cbc6d069cb3c64cd8516016e372',
      locatorHash: 'aa3ba2217e629ad1c48f30f7ed3e39ddb8c772ff938a31f6efd0fba501948a07',
      starHash: '1c1f6a1252caea4a2081ac592535a3aea9dce6e6b07629bd9dd758ae69c8f97b',
    },
    {
      id: 85, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '39741460ee1108f6881c6fb2c556e4932abf5be997e6ee2e346dc8c9784c9e63',
      connectionHash: '80407f441ba3c8cc04a4801199905d7c722a3052eeb9d0ae460e54f552ffd33c',
      skillHash: 'e39e16115d39936d868d5bf90245aff08ced292e3c9be9eaa1316ad71db1fc68',
      locatorHash: '2b5aa8dbc6646a5bd5cb66fbd46716b41bd92a6fe552873688f22f9b18b22ab1',
      starHash: 'a31bc942a9185efa5b1be982d31efe56915718b20cf554c4f177562c5b64fc75',
    },
    {
      id: 86, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '6d3a4d0cd465094434cc34a8638ec7b6544ae689b806d121e21a22ea2235ed99',
      connectionHash: '11554e97bc7395b46ae28a5de79ddce8549575129547fdb8267af5107279c5e8',
      skillHash: '7073157899b4eaa7d53562093eb70c06150cb611fc02ba1f16ac31996218a540',
      locatorHash: 'e382208d9b9019157dd84cdd23396dbae122aff6c1833ecc9ac3b9264f2d784f',
      starHash: 'c9c4bfdafdd32b3cb5f53d6e8cc4814ca4cbf20e80e38cb99a296e597a197109',
    },
    {
      id: 87, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '573f66ee8d2da842c8bf8000816968f444d5838c84c95f02c4413a60a6e89792',
      connectionHash: '952a5cb2c66318454fd4ef7de8a316a72b4e6afce9b42870a48c405f4dbb0c22',
      skillHash: '2b903ce556dc3f6e07da665e87898ca91c98ef835365e3482f09bd24f229d440',
      locatorHash: '0d60e7696c1fe78d4cd2879ca592dad68026f1a0d834fe7eaa5b647aea3c0c69',
      starHash: '1b5f337f2f7537830448f46754eecbd91ac842168de0a56761bef2a2e2ff0da6',
    },
    {
      id: 88, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '822c93f2dff233b2512779ace030a28cade4c667790cb79c003aaef55b03d741',
      connectionHash: '9a0592e6f06b4b54b4159341851c76fc854ad2bd05ea2c6bb283e4c68bdbb86a',
      skillHash: '026d71736e8136c45e058efb1db354b5bd7b4154f749e0a6c12c879758a678b3',
      locatorHash: '86fd71e51c6763c0b8a0cbdf701fdf5e12fb2552d66969c40df99197eed3f3dd',
      starHash: 'ce2f1ca3cb766bf1fb4676e762c9459dff89644cfa4d2464da16dca0cc21860b',
    },
    {
      id: 89, provider: 'evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json',
      heroHash: 'dfcd2f0c844cb3141637cd9a2e7cfd1aef203987d755a4a7b48f83685b57089c',
      connectionHash: 'ad9a1a1e0d32a8a84249c55f6dc977b27a27768fe493e3df3fd80c290fed4337',
      skillHash: '23ac41841d9d47437693d0e993e6fcb0ea3be3328d2df4b980fea125187d8299',
      locatorHash: 'f5a57ee87e9fa081b8b40c5fae9245aa57af40faeb583e76c454d5501b604b3b',
      starHash: 'd9d24773954eb505b83f57201604f3baa1c09e5de775b58aadcb4d62d55f79c0',
    },
    {
      id: 91, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '55d951d34eda209192f05d94f4aab6801f8d650f10caa948783fe1f357ff4036',
      connectionHash: '9081b23e62341a9f782e34f929899c2d38691be2e8f0a1e87f557c9682732585',
      skillHash: '772f9c152f2849e5b63f5cf2f92fab04a380213bf991d829534febe64260d7f9',
      locatorHash: '0dc6c07c2aefc05aed2974e132087757f7c350643b147dfbe1fd5aa5ba2df6a3',
      starHash: 'e8dd3217d966d115667772d4f39ccf774bdedb7ac691bfb04be94a1bb1d59e0d',
    },
    {
      id: 92, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: 'f43773f2bd3414eadf0a91da234e6f3a98014ab1e28d061c2d5422f93bff6c32',
      connectionHash: '1be6a13e4e26efaf42a91f421fb262eb2317ebbbbddde9fc81f8acdf047c03f9',
      skillHash: '3de344c264e6e41d2b31a3db02bb9c3b756fea2ee4381b435f5af4d111b3b200',
      locatorHash: 'cf5e90c0fd3af8555b7fc5d6075dda7e5cbc88aea5c891fed98c9945c71dafc1',
      starHash: '0919456d968896c86c3060b6135dff4803d133e0704bcd8ff05a20ba17697608',
    },
    {
      id: 93, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '0c900d31a168ae68f39eb2232d28ba8325e7bb142f624bfadc65cd5b145cbfb4',
      connectionHash: 'b316e4c05468d2cfb157fb7bc320e84d35ebebf29daf1f0d3741c91ae412f625',
      skillHash: '9be4e58cf7d9ac65a8c3eb08e0b9a1d6195fb215e53cac63bb969a28ae8cdd3a',
      locatorHash: 'f60133ca6e0fc7afb9d36f7f2d83ebf3468806b7e732f7cc725aa4730c738f32',
      starHash: 'afa6fbfafd75627369c7e9457fdb4aeb37a9e414771d2bd13115c80a0ea863d1',
    },
    {
      id: 94, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '60a05c0f5772d718c67819cba65ffeebe792ab4cd3f83cb19c7210154f0ad91b',
      connectionHash: '9b435a015d0581223fae0bd546ec1ce9fd187e5b3cc533861bbf2d182b7e4574',
      skillHash: '18156edb09cd9b2765dbce2c3a92cc4dcbcea1f1e8c917572f42f516d2ed4459',
      locatorHash: '6c291bac36187482131bfd6b2bce6ef199d3671b16840ca4278ffcee7ed4826c',
      starHash: 'ff19d5523ffdcd2d82c8dd185fe0bdd18b8253ebe7102584490d914793b5e85a',
    },
    {
      id: 95, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: 'a99e1113cea42abc1cdb3368b30aba917c3186b734e679e737f3d076aa4c70ba',
      connectionHash: '7c9ad541ab24ae61d94089512273e09a40105fd8c616076dc50e186405fb9814',
      skillHash: '25ca80909c870e1dba1272603dad02e391bb67d7f6ba7b9274b71261e9e55e1b',
      locatorHash: '5fec53536a467abeb266757b49f1430e918919a40b7173f8b5ddbb16a1920f74',
      starHash: '3e2306264bd2740669573423dd7c9722d809311f437147c8678a99790b2c9666',
    },
    {
      id: 96, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '4287b81e6803b6915b941bb1746f779a308bf7b2116956510cc33cd976f640bc',
      connectionHash: 'c3cd379e472ca0ee7c51dbad831b3dba556b5a0ec5f2cde2677d94a6aec5352b',
      skillHash: '4ba65ebf18e1705b6bec651402521d4720821fd8600e6af4771ec5d649f0e874',
      locatorHash: '3144c97ffdc85fe1160090660fcbe19b7b2687f28070120f96b7aa1d42b2dcf7',
      starHash: '857b34a93362c1dbf71ea7c13688a1c5cc411867fc51b055e90248967d0c7ac1',
    },
    {
      id: 97, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '0ecc1d472d1525e5dd1539dcef7484e81875a1758747f1ed986e45d713bdcbbe',
      connectionHash: 'efb36638e7ee276c4d55dd9204472c56f38b3fb39e5e8aedcd96d913e55b5f9a',
      skillHash: 'f5834017717ae50d1b89dfc69684d98f13f5caa4626bb9ba559b2da85f435e43',
      locatorHash: '5a193ba12f69be7d4c8bdda0957bb96e614dc0d25af27cf68712b98440f828ef',
      starHash: '8b6b969b57bb8ab1d422193fd294c91790031a85fb972b0618efe78390b49bae',
    },
    {
      id: 98, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '85cd1692c9f588644986b638e9f8924e0ef04bb71f45101fcba5575e5677f9fb',
      connectionHash: '3fdacc6bc6cf0dbe072ff158093195556c07a6ce3c89b7b3e37e3f866e130719',
      skillHash: '494a4ca0d0be6ad6881bf13503924fe6ac83a13811a570f83683520a07cc0922',
      locatorHash: 'acdb34651c81d410b0b726b46556dbd79cd5747b51236b41443737cacf028ab1',
      starHash: '7141a50b194ed881ad59f2ba0919b791f77f83af979a29f8bd1dd84870c1932c',
    },
    {
      id: 99, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: 'b38d6f5a5a95c64fdb98e6c0a6155c855cd1e3c58190ba850a54496d0e6be767',
      connectionHash: '51293d5449e5fc614de69043ecbe20ec0cc4876c15abf8ad2d5a59e6cd44529c',
      skillHash: 'f3c6a8189a9800fde21eeab3e35f47e345e271fd62b3af5efee6f9d3de3843c3',
      locatorHash: '494657c4ae77d503ff10f80c51196a593842eeb471e38789a29bc4bd1c61f4e8',
      starHash: '1b0d10d8af95349271a36e1d25cae3dc2cb1d7b2996a6fb3d445b98df194b5ff',
    },
    {
      id: 100, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '4d8f4a62dfb44db472e81b4dfec6482e5ae2cf2c8320e14960902657792b5858',
      connectionHash: '48657f473e1deccf95ef4960df862f6c0795da27a786d470a6f33ed28e6afad7',
      skillHash: '68fc9288681f1b3d9fac4ef1cda01261c24ba3f576d0345433fbf3d32d5806d4',
      locatorHash: '13f0996960cbb23f0687e04294ad8806dca67bf19d8681690b94744e98dfa79c',
      starHash: 'e2fe6fd9b15a9fd14aebc09f709eb0646cda2310ee21f63d9757b9e3dc621d55',
    },
    {
      id: 101, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: 'ad55ec7fa3f7a55563f4248f80acb0fcae49294638e961aa36d193d41a154269',
      connectionHash: '4761300b3b76585aeff8d780efa15ad7a4ebacd1839c2d6c64ff05295f5e9816',
      skillHash: '692cd87b9180bfe05960ca9d5a15507cb4dbfcf39d2544a981fbbe5518f112bb',
      locatorHash: '47fff7b064bb2e89db431e644204213428f2b4bbe1b3a9fe7f7a6fdac5129609',
      starHash: '5cd5dc203d4a8b2fb369fa3827bf0023672dbeec974a48f3887f403ea0d40eb9',
    },
    {
      id: 102, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '5fb5988a9f007b9ea98ec9d7087327947b2c32fc254b52899204ad49c0341c84',
      connectionHash: '4ae7920c3870c47d8bfb8a89c753e4d80001d8077335b059c104d225e809b6e2',
      skillHash: 'a0468841c3847186c76eec05d43dbdc43fefed3d8f93ab9636affbb322fe0546',
      locatorHash: 'ecbb9a348e5490c01907301ac8c5521800b82caa2f799d6e3477189588eb6b6e',
      starHash: '953abdac7be6b83891c56b1452583c3fe54f603f77a7e4be69850d1985fdb019',
    },
    {
      id: 103, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '4ee61c4f7ab62c954cc952415e04e47dc6714bd93c1d31ccd438f4d5fd8374af',
      connectionHash: 'd412612e76cdfb82792e051cf4dbc440c379df8a6472bf428f4d5b21c69fc952',
      skillHash: 'f4a255dc5e882ecf479151c2b28c5691d712268506e8e20b623017eff815471a',
      locatorHash: '0d0b2e13a9dd01c779c5117e04e0231f46fe005f14b29280d024757a085e3a07',
      starHash: '9f75b3590497a960c7981c5c492e3e933819a3d6ba06d630103a37c2e65a153f',
    },
    {
      id: 104, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: 'c70b668f0a431972e2d5f51f418464f88e86a6ef97035551e608c218ddc5006b',
      connectionHash: 'f6b90c545dbfd096697a2f17fa24836a8197bfe5b4141bb89eb5b11d12710753',
      skillHash: 'fb9359d3baca95c48b7c53639b43a29d310b0ddba05c01746024f3cd60d9f92b',
      locatorHash: 'aebb734150a705c355a657cf7b75c4beff032cfea6df6117ef3f1baa64e4c07d',
      starHash: 'de7da7b49b69bcb9b1fe178fb09bb08ffcfb8322d4364eee41950c2d5f8c2b45',
    },
    {
      id: 105, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '5e09fa1a7f0db8c5c68146f237817fc59f0d3456606d6a8b557aa71b32cc8ed4',
      connectionHash: '982389972bdc8147161f845432ef79a44a7492796b5d7faa83b45568d92091e6',
      skillHash: '828f6725af9818a92dad450fe0c3ed88277da76b999aabb4b58e574d531a9ce0',
      locatorHash: '396ec9233ba2a0e5afdf2ba158f5efe6dfbaff9d4e509eb78a649d77e7677240',
      starHash: '47614542840aa7afdada96979378170c74a6179c1d18e4eb6e22e79c0637ec0f',
    },
    {
      id: 106, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: 'e9962869594303d4b4a195da38394ddd09271b438b9d4a890e16109783ef4b0c',
      connectionHash: '008f23db39054f34398e1f16d680e7aa7be134682b9c1822e580bc6cde3def39',
      skillHash: '37af746f24000a8cc626d9ae6f161ec9452709a1ea77e43e485c39668a2f1176',
      locatorHash: '57bb8ca65548288a4d5c441f2900343b1dda7e2dd5e9b6ee14afa99acbbd386b',
      starHash: '2e104495ef1112a712ccee16d5b51aa38626de621b66c273f956448b10ffa3a2',
    },
  ],
};
const internalPackets = [internalPilot, internalNext, internalThird, internalFourth, internalFifth];
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const frozenSource = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide', commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  files: [
    { path: 'data/configdata/ConfigDataHeroInfo.json', blob: '728daab3370f0c7779449663ea02e638677944d4', sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b' },
    { path: 'data/configdata/ConfigDataJobConnectionInfo.json', blob: 'cdad8d6fda6edd30c92fbcda53e0f63af1903139', sha256: '990009e6d751920173a7ec5aea47a8c89954aa7dacb7ef13c9ab40bbc6b6bb3a' },
    { path: 'data/configdata/ConfigDataSkillInfo.json', blob: 'dbd7f8f94702bb43d2ceb0091e9755c9aebaed19', sha256: '2ff6d67e8c010037597928bccd2dc7b4b9abc0d2a78c9705d816c8218df3e741' },
  ],
};
const frozenRule = {
  expression: 'TalentSkill_IDs[star - 1]',
  producer: { path: 'scripts/prepare_hero_basic_combat_stage45.cjs', blob: '152ca2d8bfed72f3c41245ed27a52297c76cfcf3' },
  contract: { path: 'data/hero-basic-combat-stage4-5.v1.json', blob: '6ca3e9ee59611533cce8b75f4acd2acf80340200' },
  validation: { path: 'data/validation/hero-basic-combat-stage4-5-summary.v1.json', blob: '6352647f024a9249003b7e99383843caf44653c3', status: 'PASS', hardErrors: [] },
};

async function validateTalentPacket(root, packet, { canonical, registry, heroes, jobs, providers }) {
  const evidence = await readJson(root, packet.evidence);
  exactKeys(evidence, ['schemaVersion', 'source', 'selectionRule', 'heroes'], 'Internal evidence');
  check(evidence.schemaVersion === 1 && isDeepStrictEqual(evidence.source, frozenSource)
    && isDeepStrictEqual(evidence.selectionRule, frozenRule), 'SOURCE', 'Frozen source or star selection rule differs');
  check(isDeepStrictEqual(evidence.heroes.map(entry => entry.heroInfo.ID), packet.heroes.map(hero => hero.id)),
    'SCOPE', 'Internal Hero list differs');
  const records = [];
  for (const [heroIndex, approval] of packet.heroes.entries()) {
    const group = evidence.heroes[heroIndex];
    exactKeys(group, ['heroInfo', 'connections', 'skills', 'relationLocators'], 'Internal Hero evidence');
    const { heroInfo, connections, skills, relationLocators } = group;
    const { id } = approval;
    check(digest([heroInfo]) === approval.heroHash && heroInfo.Useable === true, 'SOURCE', 'Frozen HeroInfo differs for ' + id);
    const normal = [heroInfo.JobConnection_ID, ...heroInfo.UseableJobConnections_ID];
    const general = approval.providerKind === 'normal';
    check(registry.records.filter(row => row.heroId === id).length === 1, 'ENDPOINT', 'Registered Hero differs for ' + id);
    check(isDeepStrictEqual(connections.map(row => row.ID), normal), 'RELATION', 'Normal Connection membership differs for ' + id);
    let presentation;
    if (!general) {
      const owners = heroes.records.filter(row => row.id === id);
      check(owners.length === 1, 'ENDPOINT', 'Hero owner differs for ' + id);
      presentation = owners[0].jobConnections;
      check(isDeepStrictEqual(presentation.map(row => row.connectionId), normal), 'RELATION', 'Normal Connection membership differs for ' + id);
    }
    const provider = providers.get(approval.provider);
    const locators = [];
    for (const [index, row] of connections.entries()) {
      const field = index === 0 ? 'JobConnection_ID' : 'UseableJobConnections_ID';
      const locator = approval.provider + '#heroId=' + id + '&connectionId=' + row.ID;
      const matches = jobs.records.filter(relation => relation.heroId === id && relation.jobId === row.Job_ID);
      const linked = provider.records.filter(relation => relation.heroId === id && relation.connectionId === row.ID);
      check(row.IsJobOpen === true && linked.length === 1 && linked[0].sourceField === field
        && matches.length === 1 && matches[0].provenance === locator, 'RELATION', 'Normal Job attribution differs for ' + row.ID);
      const relation = linked[0];
      if (general) {
        check(Object.hasOwn(relation, 'Job_ID') && !Object.hasOwn(relation, 'jobId') && relation.Job_ID === row.Job_ID
          && relation.recordIndex === row.recordIndex && relation.IsJobOpen === true,
        'RELATION', 'Normal provider row differs for ' + row.ID);
      } else {
        const endpoint = presentation[index];
        check(Object.hasOwn(relation, 'jobId') && !Object.hasOwn(relation, 'Job_ID') && relation.jobId === row.Job_ID
          && endpoint.jobId === row.Job_ID && endpoint.sourceField === field,
        'RELATION', 'Presentation provider row differs for ' + row.ID);
      }
      locators.push(locator);
    }
    check(isDeepStrictEqual(relationLocators, locators) && digest(locators) === approval.locatorHash, 'RELATION', 'Ordered Normal locators differ for ' + id);
    check(digest(connections) === approval.connectionHash, 'SOURCE', 'Frozen ordered Connection rows differ for ' + id);
    const slots = connections[0].TalentSkill_IDs;
    check(slots.length === 6 && slots.every(skillId => Number.isInteger(skillId) && skillId > 0)
      && connections.every(row => isDeepStrictEqual(row.TalentSkill_IDs, slots))
      && slots.slice(0, heroInfo.Star).every(skillId => skillId === slots[heroInfo.Star - 1]), 'SOURCE', 'Normal six-slot progression differs for ' + id);
    check(digest(skills) === approval.skillHash, 'ENDPOINT', 'Frozen physical SkillInfo rows differ for ' + id);
    check(canonical.records.filter(row => row.heroId === id).every(row => Number.isInteger(row.star) && row.star >= heroInfo.Star && row.star <= 6),
      'SCOPE', 'Star outside initial-to-six range for ' + id);
    const triples = [];
    for (let star = heroInfo.Star; star <= 6; star++) {
      const skillId = slots[star - 1];
      check(skills.some(row => row.ID === skillId), 'ENDPOINT', 'Missing SkillInfo endpoint ' + skillId);
      triples.push([id, star, skillId]);
      records.push({ heroId: id, star, skillId, provenance: packet.evidence + '#/heroes/' + heroIndex + '/connections/0/TalentSkill_IDs/' + (star - 1) });
    }
    check(digest(triples) === approval.starHash, 'SOURCE', 'Ordered star projection differs for ' + id);
  }
  return records;
}

function checkTalentKeys(records, sharedKeys) {
  const keys = new Set(sharedKeys);
  for (const row of records) {
    const key = row.heroId + ':' + row.star;
    check(!keys.has(key), 'CANONICAL', 'Duplicate Hero/star across talent records ' + key);
    keys.add(key);
  }
}

async function validateInternalTalent(root) {
  const paths = new Set();
  const approvedHeroes = new Set();
  const providerPaths = new Set();
  for (const packet of internalPackets) {
    check(!paths.has(packet.evidence), 'SCOPE', 'Duplicate approved talent packet ' + packet.evidence);
    paths.add(packet.evidence);
    for (const hero of packet.heroes) {
      check(!approvedHeroes.has(hero.id), 'SCOPE', 'Duplicate approved Hero ' + hero.id);
      approvedHeroes.add(hero.id);
      providerPaths.add(hero.provider);
    }
  }
  if (!internalPackets.length) return;
  const [canonical, shared, registry, heroes, jobs] = await Promise.all([
    internalCanonical, canonicalPath, heroIdentityPath, heroPath, jobRelationPath,
  ].map(path => readJson(root, path)));
  exactKeys(canonical, ['schemaVersion', 'scope', 'records'], 'Internal canonical');
  check(canonical.schemaVersion === 1 && canonical.scope === internalScope && Array.isArray(canonical.records), 'SCOPE', 'Internal owner scope differs');
  const sharedKeys = shared.records.map(row => row.heroId + ':' + row.star);
  checkTalentKeys(canonical.records, sharedKeys);
  const providers = new Map(await Promise.all([...providerPaths].map(async path => [path, await readJson(root, path)])));
  const context = { canonical, registry, heroes, jobs, providers };
  const records = [];
  const summaries = [];
  for (const packet of internalPackets) {
    const rows = await validateTalentPacket(root, packet, context);
    records.push(...rows);
    summaries.push(`Internal Normal talent: PASS (Heroes=${packet.heroes.length}, relations=${rows.length}) ${internalCanonical} ${packet.evidence}`);
  }
  checkTalentKeys(records, sharedKeys);
  check(isDeepStrictEqual(canonical.records, records), 'CANONICAL', 'Ordered internal star relations differ from source');
  for (const summary of summaries) console.log(summary);
  console.log(`Internal Normal talent total: PASS (Heroes=${approvedHeroes.size}, relations=${records.length})`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const result = await validateHeroTalentStarSkills();
    console.log(`Hero Talent star-skill validation: PASS (Heroes=${result.heroCount}, relations=${result.relationCount}, source-array rows=${result.sourceArrayRecords})`);
    await validateInternalTalent(process.cwd());
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
