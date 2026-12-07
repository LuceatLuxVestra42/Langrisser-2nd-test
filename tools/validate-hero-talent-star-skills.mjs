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
const internalScope = 'Internal Normal talent Skill references for Heroes 1, 3–5, 7, 9–14, 17–45, 47–49, 51, 52, and 54 from initial star through star 6.';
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
const internalPackets = [internalPilot, internalNext, internalThird, internalFourth];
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
