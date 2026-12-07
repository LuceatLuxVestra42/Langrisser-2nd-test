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
const internalScope = 'Internal Normal talent Skill references for Heroes 1, 3–5, 7, 9–14, and 17–22 from initial star through star 6.';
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
const internalPackets = [internalPilot, internalNext, internalThird];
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
