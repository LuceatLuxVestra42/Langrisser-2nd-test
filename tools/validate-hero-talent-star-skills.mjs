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
const internalScope = 'Internal Normal talent Skill references for Heroes 1, 3–5, 7, 9–14, 17–45, 47–49, 51–67, 69–89, 91–106, 108–116, 118–127, 129–148, and 99161–99287 from initial star through star 6.';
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
const internalSixth = {
  evidence: 'evidence/source/hero-talent-star-skills-internal-108-99171.v1.json',
  heroes: [
    {
      id: 108, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '6d3b7ee80e418ffedcacb247472f4c0f2712a1a3aab88bb8a5423566cb50dffd',
      connectionHash: 'd4f01e4c5540e8fef7d50b4d747965eba234f0d65edfa815b1b2993710cb24b8',
      skillHash: 'ba471ca26c43e32b4fa5cf529a7a76ef6cf082148cd42afdb2f8aed87c0de1c8',
      locatorHash: 'e614451d98f788699fc228b615ef6d2725128cc65b2fe6c03a35f9ecb7f2fcc6',
      starHash: 'c4cfd4462b3a955e14dfd63c81511273796dc476f790f5f574c848007a9aac81',
    },
    {
      id: 109, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '26afd752535da0132903c042b8f0586a4fa8e8dfb04d79297ffbeb602adc5664',
      connectionHash: '63c8ed2c36155065d71a5b8f2acacbc3f8980fab369799107a31cfc542807d05',
      skillHash: 'db1b6b863444fbcb27526e4befec1dc0e345a87c70263aecf4241afb7c42e310',
      locatorHash: '196e784a4272961999ddd6d7543326fad63fc12409de8a27f64fe65f1b9183f0',
      starHash: 'bfd4dbfa358639967e53ada6b1cca8d407948cb67a686042b11f3664250aedaa',
    },
    {
      id: 110, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: 'fd2c2e9501b393d0a0a283d91842517a230b042b7e5a8d6998e8ae250f689265',
      connectionHash: 'd7dcc03b8e36d7d5d1c2369c440f26c2e60609450bd8f866740068e95be1d1f8',
      skillHash: 'cfc6a2d6c2ede5152e1b50584e5ae3450e98ce25eef1d042e144cb6b6dbdc6d5',
      locatorHash: 'bd561227e42e026742436a09e4aaa9cf1341bddd3403feb794e28ad57caf0198',
      starHash: 'c2a6293c93889aa0dd93ab3af715d3aea454ab909475b66ba085f3c43778d02e',
    },
    {
      id: 111, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: '4cb426ca1561ef0b6027c55afd3baf55c60e35e1d789f838db9e2225d4e20b33',
      connectionHash: '0b0e4f5ccff7db84b8329b4814e3951a25f1b0c5d10fee946db168eea8e51862',
      skillHash: 'a33abf7ef6f906464beca58eaf9df9d58ec9b0288cb42e31c76134f6253cfa5c',
      locatorHash: 'cca6b8d856b7eaad459975787a97f17037d34759b368e3ceb24363f3f28ad9e4',
      starHash: 'c1b853321f00285a53ed3376d1049fd0c671b920ddf3b9900d5d7af9b60db551',
    },
    {
      id: 112, provider: 'evidence/source/jobs/hero-job-connection-normal-80-112.v1.json',
      providerKind: 'normal',
      heroHash: 'a6956e32989a0c9bd43b68ea0b439ed69fa5f95f6dfdb5cab9536208204e44b1',
      connectionHash: '702d79013bd86bcdb760ea504fc19ef5fef250128c60584f306ab2535f505c50',
      skillHash: '4a526464caa889b1ce087164b0c9c3c21d9905b0a2be6c1cad1a31f8a4d9030d',
      locatorHash: '55faf1f0e4789bf9e3d4f2ae4b2166ca91d662c46a5314a1070faabfc3c15977',
      starHash: '8cd53fcc02308f9d29d052d37c55cd99d1050f90a951a00188096d0962a9a2c6',
    },
    {
      id: 113, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '984e83b7b69387568c548bf87e27b1d5a4a56d32c1af5593c71157826a89c349',
      connectionHash: 'af308a6bd2081c65671d3d90bd5779f8c71ce9a6c03235e3a785026072fa0413',
      skillHash: '61200f08aab6c57cdf8dd0bd206424a3a34e3d4ba6430b455a2c6ba4a0ccd70e',
      locatorHash: 'b18d73f1d8ca4174207841a79f6478674154965b19e3ed761e36cc304c7f6cc5',
      starHash: 'e7bc25ba1850de7f658653aa22d4154522668bb2120a9a53b0e20ce1b710c234',
    },
    {
      id: 114, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '3ee1b3c998b29ac56e15e725bea9d78130371edb45bb02eca5e41e2289615615',
      connectionHash: 'e3475a0c939aa6986409235057bed6d176e91cbd39fd830edc59540837e4e5db',
      skillHash: 'c01974e00b9b0fbcb9f39bbcffd03c3be2a7f42ebca474aaca8153fec6cafa8e',
      locatorHash: 'ed263e55bcb681abbc0f7de5a402dc45ccf076bf0c55f2461a270b7be46a5173',
      starHash: 'b5aa42a8a1212fb9fbcdba645e2213b6f3b588e5eab6a577c87710defb62f4d0',
    },
    {
      id: 115, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '756c4912330e172e53d2f3fc2d51a25569f0fe57ba1b939cccf028c30a94b899',
      connectionHash: '72784565ad0c1e29d78e99e1e80ad3263ec36be964e5c9d951b6f992dbe7037b',
      skillHash: 'a71c62194bbecc9104ffe3e39a07f0104df1bbb96fea9f1fda69be3305c31ab7',
      locatorHash: 'e4f838ed26ad39f3d854766a5efb541c9de9f630eb843d43a492cf56df371f6c',
      starHash: '00eb67bfdc6ec87b395b4b822fc42a939876b5a93b43bfc55c58ce4ad64d2008',
    },
    {
      id: 116, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '6e471394ef57636ffd64ebb75f43383a2b148432a0ce28cdd22544d55b74e38a',
      connectionHash: '466c472c89f2e4d11e2f06be0574b1f995e1e840f619f9736588deb80a12d9fa',
      skillHash: 'cf492e4a1852fafc2dd9ee70fdb1e9a2b35fe1dba7e902bef8a90d68d250a6ac',
      locatorHash: '0dff0f7ad20583de0486ea62770ff08ac27b023d5c62e85150e5a39ae4d08388',
      starHash: '65e67c5964df3d378d5b4575059d352243f3b697c91907584fcf4bb1dbba71b1',
    },
    {
      id: 118, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '26ff954b66eaee37588ccce0d78457ff2315eccc5b0c2398a9ffc19c8c09576b',
      connectionHash: '8306217ced7885e723f79326e53e70f4fb1c72d5c9687b99d6e1eeb413ca8215',
      skillHash: 'd12e6a6a733b24911d5fa21a46aa0e23f022e7e9bec3d116d1a62e7cfe8b83b9',
      locatorHash: 'b761b0c10833cc26123e68e7ee4e4b654ec2afda29d8a5f438b39617ea1a2a47',
      starHash: '6f818121d15e8ae9ca9341f2921e7400fb49e666054217a5092677194739de11',
    },
    {
      id: 119, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '76b4c4fbb76a0ed78b4c4f0efe7e534ff4cdce4ee8e56b9738f2ef13fc5a86f7',
      connectionHash: '21fb7978b8cab9a1c4f313215b81ea9012abecf1be96805fe8c25d0523b2cd58',
      skillHash: '0ac18b960cd4c4f5b79987bd99df0e2d49adeb61583ffc0a76b80a4bb57128a3',
      locatorHash: '890bf54f8b54845bfa081b22e94e39338fa22af13e9c5ddb8600c42d776fec69',
      starHash: 'fb254414db6e5469128f21052cd69bb2c2e6909f764a16e50109d8d4c3251d3a',
    },
    {
      id: 120, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '4006edba9ba05e36eff69979a426675a6d2c10f1c333161c973598395aba7fae',
      connectionHash: '55439d1d972c1c920a23e88c37da2382c47b75878fcd810a0836d87287fee326',
      skillHash: '97c2d688ed014553f28f3625fe6a2b321f2b698880862a9b001d97925b6fabc7',
      locatorHash: '6e81ab8d04b9576294120f74e69546df442263a8314dd89e25e51b373b834116',
      starHash: 'ba079c56aa378a6657eead73a2114d1fe422a0d9c6d7a57bb204c96d4942912b',
    },
    {
      id: 121, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '185063311b556af8b9f832ddf039d0b72520993da7d7f5b20959c610c56f4587',
      connectionHash: 'b46b575c949970bed23296c1a37d44e2cd96a1d4b4c646be1ad6c534e3a18eb1',
      skillHash: '31f089bfd3e17c76894ba693120ac38816f51edb8d6a8df1c414eadd8e793d13',
      locatorHash: '158f5a90e6229ecd963b9ead1f3bd32b9022b7afa63dff26d513d0065ed3dc0b',
      starHash: '3999d976982bd62ac2bb22739437b2adc3ac77e42e71267034d89b42a836cb56',
    },
    {
      id: 122, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: 'ac5c5e38c4ddd7dedd177616a386801408d39fe5e45b5a02a156834df9cf8571',
      connectionHash: '8e3a9efe9550580358d04daca170e34b149fd92e3a61b722a24bcd5838695da8',
      skillHash: 'b22c8384386b6c3064290da236e109d3bfbddd7bbd1cccffb8eff06520a6887e',
      locatorHash: 'e0f98b20067f9f7d21608221126cc56d1df6f927396801631b2fe32871bdbdd2',
      starHash: 'ccaaff7b2eec19430f866b904847dbf038da301769803309ea4582d8b788db67',
    },
    {
      id: 123, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: 'dbfb23963247288fb5e3df652b35487259fc0c9828eeb992e4b7ee77578613b6',
      connectionHash: '327e63868a13dac7fa605870ece11033e0d208cd2a1b012d9cfb28cfc90db4cc',
      skillHash: 'c5bd1f9420bc85fd197a94d445e2000a242e450ef77dd905a72c6ca598fc7406',
      locatorHash: '27967d1718c0883472b21cede4bcef3a5cdfe905ad26545448c70b5e57a90f69',
      starHash: '6119e626897301701883f96aadcf32e27440782bb9aaa53789863d9809fb7abe',
    },
    {
      id: 124, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '1c9e6e0aa36f26feec744e5536f490c4590a731cd3649d7b5a3cd2afd9498b5e',
      connectionHash: 'f0c3f9cccd510b2b45ce9d6b405ccc76018be6a16733e2f01160664354d9e17e',
      skillHash: 'e057d0dba7da9122a657a5d9ddaa524fa1863125c9565f14fe83b6364c2b728a',
      locatorHash: 'f50a4cf401d439c6d3f4f237222094b32377f37837d3d0265bf7b2286349e23b',
      starHash: 'e335f010ce2065c142617b0a420d0fa23dfb9f80d1467a015f5c6c43cc4eec4d',
    },
    {
      id: 125, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '555fc669814cbcbb7154afb1f93c7e4afbcc176a6d2e860e9ba725d05f311756',
      connectionHash: '0c3ec7708afa8ddb6e1de7ccdd3c060b126fd245e0d5013873d8db5f5f350adc',
      skillHash: 'f388dd774a3f8240158b63db44daa8ffbcd2eea21f71129f2eca65db662206e3',
      locatorHash: 'c725e20b8e56bf533f23b6ab75b357bd2bd4b9ef7cb849ea6bc24b151938d839',
      starHash: '96561794d572669b44f11486771036477dde46c2863ad66188a71ebaccc8e42d',
    },
    {
      id: 126, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '27b3ac519325387e17cb4276a12d1c32895cb8aae5ce5bb4d699261af02e44df',
      connectionHash: '569a95d8a3f423698bdc66eb1dd454d219611920e59a20ab57c68e921d36fe6c',
      skillHash: 'f737d7b086607dfb525c5c83be4d1990fd8a908de45ffc8c175d78e5c17dc67f',
      locatorHash: 'aaf81199e155d8b2ae309932a19ab9893f45c96fd39968c7dc623e7311cd561c',
      starHash: 'cc6a581fa3d2dc83b6b1a535dedc9583e703d405acba02d4acff149b71b8e699',
    },
    {
      id: 127, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '0295bec17f7e31dd9cf297d229db52473446433489479b3345b5a2a7c4664a19',
      connectionHash: 'a86ab076a1f81aa35ed9c8a6419db253a98b095cbf7813a8dcf440ffee9946ca',
      skillHash: '6e52b86bf76a91dc5bd9964021b2ed759427fbf0e5e4ccdf4b97a2cc6ed5eaa2',
      locatorHash: '00f64388a0a0ffbdc3478c859db67053c61811c059b4e5144515c2779dd2b59e',
      starHash: 'a6278b8615b7e9bbe62d6fa06994201bb5b49fe78ef7b2aec9eac5573f341e7f',
    },
    {
      id: 129, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '02dff47396a5cbc9c12e58c2c1bb7395f52c785f6769d86147acb682f9293fc2',
      connectionHash: 'de4b1ae0b6f364b44dff00e3c20db20cf19c0362c2b9b9dbec80e0922246f972',
      skillHash: '1ad1d5ff2e9c1d1a303043fb87faec16f1e9c3c8da27079ad9649b8fb646bd55',
      locatorHash: '3411d5038871f892d68a938e26cca057d034d99dc5ed3f96608a7519b7f6a883',
      starHash: '71dced5500dd8a28b6c027aa04a50c808278278338b637625f8e78aaf9b37f82',
    },
    {
      id: 130, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: 'b6571e3f701d72b99428f83e098cf5dce8a9bc905f432fd13ed0f80cc9f232e6',
      connectionHash: 'ae41ca73adbaf5358e4f12ffe7560ebfd9079ef228d3c147ecf4b1e274afb3aa',
      skillHash: '82d7b82a711d8141006f41456c7138e68de4d478b95beb0617838cab4bc61d81',
      locatorHash: '96bf2924f90950b84abf2359e764109168637f85c272f4c2c9a4e45e32da12b3',
      starHash: 'd980935d4ecdac2ca72305f83d617cd10a181f13173ce1eddda2490d6fca6132',
    },
    {
      id: 131, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: 'cbc2f0a1a2f5d2acc0345c7e80a2319b47896671f3aef4f2dfa9ec8a516aa985',
      connectionHash: '926cf4f9f739f125340f67e0039517490f3c44b1156008b5e8c0ac98870b3be3',
      skillHash: '72a6a25f40f54559dab51da0cba798d11b14d728949d91524b90dd110acfc7a7',
      locatorHash: '84b0828a27dfe66c6773a71fb17149781201c3352fbdaafbd73b416a433fd24e',
      starHash: '56e2e45418617b7e9af17d671746bfd3db9b82c78d03ed999866b20e3c74781d',
    },
    {
      id: 132, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: 'fea15bd25951434f29db35ea664fef42ea8a2f6da356570a3f510ca4e4672416',
      connectionHash: '857ea734670ec8470639fbe0b77752964191ac5b94e63fe0d20dd2d428b37c06',
      skillHash: 'e76a8f14187b51ccefd4ff53f9c4f1c93507b54c9327876e3862c18f77b6b328',
      locatorHash: '7c4f0482ab58ca0f934d382377c1bc02994c592d2e40587d4b9b233ac05555f5',
      starHash: 'f73570ba0ad6611bb1dad5f9d9fb92cf1cdd04b40ab7ab4bd5f23aa355ee62fe',
    },
    {
      id: 133, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '2592b37c197541e6a66f62af11cb85d9c89f073465c7d810bdf144d0b387bdd7',
      connectionHash: '1871c63705cc8baddf03639b512bdd43ce35b588765a76de908a21aded8f8871',
      skillHash: 'e8d50527088a8a4fc4e555e32b6b77ede49ee7a08b924894876a46873d605298',
      locatorHash: 'bbd127648eabce6ff4595969c3d96c28cd992a66d8ac00f14eb54e877b9fed77',
      starHash: '940f077ec84e2ef0f9f9e0ed7f3289fd89ef747371fc5f626f1cb0305422c748',
    },
    {
      id: 134, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '6e63cf35ff790d608a6e4b6abefa261ff0b41263a60922ff44e600ecae346d7a',
      connectionHash: 'fa8e4b7790220f0bcd50b954b10c5676a7028ba6422afb750e18df04ee546961',
      skillHash: '866fffc008fabf2b8321bee6c22b1d31d262e1911f9bb5b3e4f26510f0448d41',
      locatorHash: '34e4a0699e1be38da3ee3ea865f84afe8cbd3aed486af1f9259ef219c5d1b42d',
      starHash: '27e0c6860f5b1f191ed7ec32c395255a63c8e65191e31516dac71b378a17d0d2',
    },
    {
      id: 135, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: 'f766213a5947b5df396a520bbc0ff20737bd88d1e0fd6514004da87e736963c1',
      connectionHash: 'df749f016837e4e3e9a2596b67b27e4016b2970909b5262f0400dd95ed425b79',
      skillHash: '0aa0fc7b6ad8b4f9749b78d905c6b7c0e73c105fa9c89397644f0dbc743d115b',
      locatorHash: '40d5a741280b7fa5987b0d613a20f96425092e993aacc3afa23017a12fe14624',
      starHash: 'da572a2873e3c4d68cfeaec394b10d3bb6320cbada49925c45eed8ca7dbe851c',
    },
    {
      id: 136, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '6ca4a777bf9e05166e3aa01c18ac90500d5a4b68efbef0c7cf946c7ff82bcac3',
      connectionHash: '9a918e9a10cf5037ea05da99154e07008b2ce77fc2b9178b7152aa8d697310d7',
      skillHash: 'a5b1c54829f0890c60d00c812975a7c3a72860d7744476e5fa1c390bae069be5',
      locatorHash: 'ff92544dd6836e184b08b1a7996833e5463e2844ec6d26ae26371c298500a808',
      starHash: 'c5da971fcfb04b7a51d044d8aa6fc805921cc3671686ea2792cec51fe4934e8d',
    },
    {
      id: 137, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: 'c55c3b595899020a3aefd49fc3fc54457dd2be7ec284d780cec69169a99ebd5f',
      connectionHash: '6a764ab8965a65d97f0a110279dd464d9310ce24baaeee9e7033826785b6b441',
      skillHash: '0101099b90cad393aa4b5da567d5002d9c89018881aa9b638d95c3693eae5a2b',
      locatorHash: 'd7434f4927a848b2d1fd85139d59563942ddbbe83856797027a9f0b7ad7a12e4',
      starHash: '2b2303b3ca3c8d4462bd965498a4bcb78b143986b970578fc6a8a6a6b2654e3a',
    },
    {
      id: 138, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: 'ce3f69f55465d4cd1dafc34350bbfc13207dcf3eb2e0defcc675e44bca4d90ce',
      connectionHash: '507a57b0043a1971f0699518c77e6d81e5e871930c1ac136511c4311d3f73bb2',
      skillHash: 'a4928f0b5b93f714a0fc66a26bc236ed3ab98f155cca8561558e29e8e64951b6',
      locatorHash: 'da109ea9036346cd4d17205c0701f9b570c0b923142418f14b2681d5517ad27a',
      starHash: '8fb9fdb18e8a08080dc3952d800fb96c807a3cdbb8b4ae4ce4e728a0c4c543cc',
    },
    {
      id: 139, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: 'facb3066d9337b8f76adebcae04a2858d82cca4b6b24f8732ade61069ccdc5e0',
      connectionHash: '031a0d4cefcd6dcdcb7c1027f28510cacf3e269ab06fdf739653f0ae0f08a701',
      skillHash: '5e6a0a841ecfcbb19444d0c9b42c7213a680d8ba4ad55a3c7847b85ddba4d87e',
      locatorHash: '32a70530688899f8ef7b800dd80d1e78f7969e4f3331ed9c10abd5f0b47f5a85',
      starHash: '90dec1d0495c849b7c0c106b9c2c4c3eb84dcf19256746599f4d6262a057b21c',
    },
    {
      id: 140, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: 'f02acf78e1c6a17a08852235b10f1350a4b5862b978c9c8570ab61079b46a717',
      connectionHash: '9ddef14b1b3dc06dcd86fc97446280543846bc4ea6a8ca7d0c27f0c58521f502',
      skillHash: '811a0f5f2dd33d206f58f1ba889552c95a6afafa89542362ac6b5a3167265462',
      locatorHash: 'e056aca4af5695455d0a521efb0f88eb83d131d8e5b3c96402afd645e11de9ca',
      starHash: '6b78137ac010afdb133652a205eaa7475c4c6fe7d41eb2024958952a84329515',
    },
    {
      id: 141, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '4fbab89d7e512f14b7ad0d57b584cb9bdf95869d4c1efdb5874fbf5d4044b700',
      connectionHash: '177765e33290fea564ada1d25b9616130e6802c4c3a37781f99027a2b6f3be66',
      skillHash: '60f93fbd7db81bdfc1d68343f92b17661f07134a92ddebc483c4f038db438ff2',
      locatorHash: 'b0b792dd8d0463e4014cc8d9d93f8b6431b2743d21f440d18faf95c9b8883e33',
      starHash: '4fd701b5a4ec1636f597b1f96e868007f2bb31902a5cd218111e1d5a863503db',
    },
    {
      id: 142, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '380bc8a0267227f1714bdac07210729e1e1a6e73e06ba750d18f50ad3c2eccf7',
      connectionHash: 'd545810f27fc7659c4b23dd486937d8a078fc3724eca798347b2dd09239d72ba',
      skillHash: '6b86d06475137168ecc93725c06e0fbb59210432335728781c44f7312e4ca3bc',
      locatorHash: 'de33f5f006e56560be02510de8468e9deb69943dfebe8fee82a1de4d639bc162',
      starHash: '1a732318d7c3875d7300778aadd6f92c4e193999e9aa672074178ff7a60abb75',
    },
    {
      id: 143, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '1c93c5478711c4ea8437ca11cde72a6227971cb344654e624300175600ca2a81',
      connectionHash: 'a660c456f49304d2714704c41c68098d805a20dad038fc42e52bfa06be32d038',
      skillHash: '7d256d007611ca279d17e2a0aa1fa9543394a1608017f2690fa99c9e21d74dbe',
      locatorHash: 'ae50a503ff1f7910ad3340703296a2f61ae3a56c267fbefb9e2bbd2d5de9cd9a',
      starHash: '26598af934083b63f54fdf72c215b0e71dadabf462d71e6072c3a2186d39611d',
    },
    {
      id: 144, provider: 'evidence/source/jobs/hero-job-connection-normal-113-144.v1.json',
      providerKind: 'normal',
      heroHash: '8de6d7d832a5b6da44c3a4cdd175e9a7d4279e05eb2595da01c837a3fcb172a9',
      connectionHash: '6cb4a926ddafae10a79ef9aede630bf7f7abb660c5273812b569a38aaf7e5be7',
      skillHash: 'b1e8e14f81a44941a94f358d35ec1daef9295dd95888db5443c12b7950e2c5bf',
      locatorHash: '6de7615c70a9c389fb0045e7ea594dcb22f4fb612f66e755e8e37351bab2a61b',
      starHash: '23294cc6c66ba3da0659a3155b6869d5032d666168ac7c312871cca30371dcce',
    },
    {
      id: 145, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '2badfe3c14f9f5898a96d1c2994579b2471fdaeb1c18a3e8f1ee2d90d46c93e6',
      connectionHash: '8246d5df9dfda175c6c7e93f092f748086ce862f899e94abaed15c974e9c1b59',
      skillHash: '5b8ddf191ed2e7a3cd6dd5c7a6f4b0d29e5b8c93477e9db1aef8b37bdc379fb6',
      locatorHash: 'e849ecebca18248b359c4286c9fdacf34a66d894b5279eafc56c04059cb66120',
      starHash: 'a40cb2d8cf96b1b6caa8e0b5a41496560f9f3726af07d4597198145d08dbf763',
    },
    {
      id: 146, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '38134a7c745b18515677f5324e0903652714580a293cd2d0f7026700e142e0fa',
      connectionHash: '8b8dda3bdf5ea5d88082ad6dc9ce94f272a65baf32b437077b295a7eafb2557c',
      skillHash: '0ebaf444efe0114cd8c8db6d22316a67ee7e76c3d47ffe16d569a037fffc53e7',
      locatorHash: 'a1f1be5231e8bb7be2c3a6a8ba0545703fe478b7472cc9909a0d279c90dfc55f',
      starHash: 'c9b95293cbe8caec2e22eda7ddb5f63a98cee2de92e36b20814462fb7e0ed738',
    },
    {
      id: 147, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '9ccccaf9d4a8cb19e73b858eceaac6187b7ddbd8954881fcf0bd566b46049a10',
      connectionHash: '427883c5baee6badf1ce50a741afe674ea29fe2edd8f9262b4a12738825145c5',
      skillHash: '4e323b6d8f9a8284fd0e4ab0dc40a080e99487d967a72b91c1e3dc078f8ce9be',
      locatorHash: '33c82b42800451f4b3fa4b60e906453f116d3f4c24e5aa5167d9db9ce8e848d6',
      starHash: 'addd1bd1a476d83cc700293f4de3887844af62c78a8b42def8d049befa541fa9',
    },
    {
      id: 148, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '70afd534e3c75964801b5c08fbf7f95413764bf345a38e2bdd4708bc16d6e632',
      connectionHash: 'd44a5156cc10b90df07bc7827d3b6a4ad689b14ec302950950124869bdfb5124',
      skillHash: '09f118a4e5e68fd483cd85c0c27e8230d6dcdc9b2f5d018e271808524878edb8',
      locatorHash: 'd275c9c6a10cbff5d8fd2da7ddf336421d66ffc5cfdd6a859467277f8e438fe6',
      starHash: '8062f7f8abf21e75152ca5d5db28900b9f1ade93ffbaccd866f6b2312c97386f',
    },
    {
      id: 99161, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '9509ce418fc0e5ce2b8e2cecebc0351f929e11145d3ec40939a18d0762c2b6f6',
      connectionHash: 'bda3ebceed67bdf178b33349602791db2f282081d0a40a0019dfe0ce8dc69c94',
      skillHash: '9bc508084445470ed4577000026c247ba4aff742d5d5d7b23e815bb97e5833c3',
      locatorHash: 'e2a648e9bbacb78ff6370e3fbc2a1ceb24e25c91aee9c98ddd8fbbbe03bc8224',
      starHash: '27a99718c1260f5901348ca5a430986680aeb8ca3733c9c289ae8c7dcd527cb1',
    },
    {
      id: 99162, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '672953554ac3636654560062e3a47bc39407055f6cdd25fa5d4e2a32733080a2',
      connectionHash: 'f1fcf0550c131ed60da7a620079c5e7ae4722f3b180c17cdc58479684a5597c4',
      skillHash: 'd7e8a095014fc4cb771237362491c43c4bddca997c649dbce826324a7261519f',
      locatorHash: 'b4adcf0e9e16bab948e9302779f7b82791dc752f13d3a5676982ba7879b41a9f',
      starHash: 'a902bac673410363d88ca340c5047f233e4c058425b292ae87158b03c64d4788',
    },
    {
      id: 99163, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '8a4071140c25c13ccc1b1be2258ec9df28ab9dee0e007f68443706e8afba37bf',
      connectionHash: '044e06a4efc9d2a07e86a2e74ad6c3e7ec9e48de9944fc9654867ab49c9299d1',
      skillHash: 'bb12e802263a4e28009a30871da28e2e0573b67719b915fca0774c55a4771dab',
      locatorHash: '686bd09f4895beabe2e0b5eff130c6917115402d36be6d6c88e1097bf15ba41a',
      starHash: 'b1f29c338402c7637d6a32b9068826a8b29c4f7308dff59c82a56c022cfd9905',
    },
    {
      id: 99164, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: 'f6413dca5c301be52022fd2d416513e212b3bd41bce05858ff3a713a6d50a503',
      connectionHash: '8aeab7655aaf43ecfa8fe2369a7eb19a222138d2e9ffea426a552fd6f2b94f53',
      skillHash: '018bd2d472efae9dad77fc020fe1ba887430d15e4dfcec08e24630f15fc6bd98',
      locatorHash: 'ff823fa0c8d5c8012e0881c71b71e3c2c17ffec622ef121acd5080b97b2139fa',
      starHash: '4aa36de704e33bf737ba828457ad0665e95f33171629a5829ad7b066e8ad223b',
    },
    {
      id: 99165, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '810601676a0956648a8a985e93f051dcd6e08ebf607164b8670d8842f9a259f6',
      connectionHash: '6bd3d29ea90dfdff64ba72d4bfa0f378dd7e464b01152fd22498550ec5d0a1ff',
      skillHash: 'f3a3b5d24f9dc33593c1e266fbf0e408c9a148a674aa5429b3681db8a519bec0',
      locatorHash: '9aee348ca70f21c0acbf6a6566ad13db5b47beebf0ea9f4ab00cef63d3f180be',
      starHash: '94e24202a25b318c3a869b59eaf60d3feddbab4a19195423a8b4f05a74237b69',
    },
    {
      id: 99166, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '78cb0076fd1b6fc66caebb1465565a910661ffa678f620607cc4a84708321f52',
      connectionHash: '511acb998fae89842d772d48d9a85c12caf61553a9dba16e4cbffc382fa80477',
      skillHash: '66a7e7989faebd554a33fac01cbc569f418c6280f7ed55466b0bb1e27d407a50',
      locatorHash: '8361d2ce77132cdeac1bd4c700724bfc4b1d5b007b73883d19b0cc347aa15900',
      starHash: 'ee51a3a04f2b65e634a4b4f224555bf660e6430e2e0e35defcc3a6f2380bbfc3',
    },
    {
      id: 99167, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '8438d5f9791d39f2c601bae3ada72eb8e36704a64cebe793bb046b8fdbc64a85',
      connectionHash: '660b073b2fb92657370084dd0c31c5b2722302ac8be0562556ecd12c062c22be',
      skillHash: 'aa209edda170a643da3b26d87c5b3d41f3c8cbceebd8b029244a83a2be81d2d4',
      locatorHash: 'c1c9256877c6e954d709671be5cf920b9af7b3d25798f3011883f9ae2dbee884',
      starHash: 'c49008cc59d5773f1c66ee73971c0fa3ffc0f29797c72bb7333550c0646f2d05',
    },
    {
      id: 99168, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '5459e07a7d875fa97aa494bd824b40b62623bf1b1000d958747df81f27f6fe45',
      connectionHash: '22b6c3e2f832518538d820af89e2430ad906ddd6de4eb84966467f5161aa78d1',
      skillHash: '5089fdcc12b529b4edf5af5921a206e54ab41414d44c2edeaa38241c318b188d',
      locatorHash: '28909ce4825b92a809d9e5e101d42b3692c1b437bc3fd89ba6b704c09257f8e1',
      starHash: '731e8554a34908a1b93722138acdede8140599130ce99ed18f4d318e110f407b',
    },
    {
      id: 99169, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: 'a089c15c239b52ac47f3d6b460515ee9d29f9882e2bd380213c07db264d52d5a',
      connectionHash: '3b5835feb31a90e28a0ec88bf7c88c1bf7c75a82dd14e081cb7ffd2da7fd41f0',
      skillHash: 'b5fe266d25f945260fba5f4d86fc41942654c160aedd33b8c739f7e823e74f23',
      locatorHash: '16e487c7a1b09b9f10dec14b959f0822d97fc0ae03668cfdbf8d9dae382eecd9',
      starHash: 'a96fa352a22ee443f11d61a1ef44b93c864df0f993511516368d0c5f3c5a4cea',
    },
    {
      id: 99170, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '263e48cd75879c8adcab219efba83c19ad067a413e906918bd8bd840a1e84afd',
      connectionHash: '09447bf1f21e3d91b5569649d5b1903d8980ab94442674efafa8ecb1d6c0c183',
      skillHash: '42ae6199e19b2c4371554e97f1910ea6873bafdcba302020439858067d3a8431',
      locatorHash: '919550c0a8ef4c4e3966c7e02a100760542648a61d273c7a47fe999afa0151a1',
      starHash: '075d1182e35d164b95cec36f0a2aabff85eab15c6f9d804287e1322fd2d758c1',
    },
    {
      id: 99171, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '7f99c2f5ecffa321023770a9c80e87351773b10ff167ed3f7f87250d7d6a4efd',
      connectionHash: 'baf21a90a6c54e0cfd4760e32886c8db57e981e658a797652fdf8f31ffaae9ad',
      skillHash: '27a974cf281e5794e8ece7987ac289c0413d91d8a04ee3436da5ed838280edc5',
      locatorHash: 'd0ddd9d035d76bda82a251987380e5cacfefe4eb3ef70d085b3fb172285f9085',
      starHash: 'e5f2d8c09b008b10b87d3f7420cafea7d15608b61b88d44c63fff1966931724a',
    },
  ],
};
const internalSeventh = {
  evidence: 'evidence/source/hero-talent-star-skills-internal-99172-99221.v1.json',
  heroes: [
    {
      id: 99172, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '9da3bf48818bd24270de2c0fc8b8d951cb712b726c1a6feab076ec42f0da385e',
      connectionHash: 'c167c59423b13f32b8571da85884aa342ee7756ae153a60b4737843ebe1d49cc',
      skillHash: '36c82b5346f950aba492474e4319b66df22917879bc39671851017fc7f0b5ad6',
      locatorHash: '0a73cca67b1177f5afecab4d73b237d756acdb934909bcde0e2f8404f8eee8eb',
      starHash: '20727de5814cf0458b0bb0c239db18305a14eadf1b794e17f9a2429fcf0ed877',
    },
    {
      id: 99173, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: 'df27ce306d34f0419df126cbfd0e5a598a4881d4aff633fcb67aae370a37ef0c',
      connectionHash: '0d500c6016636cf9b6a1ec098db0767ced9c0421b6498ee2691aaa35b443e3a0',
      skillHash: '90eeea877b62bb0f7706a3cb506d9a74123b7cbba43dd4f9a71d1095c29c97c5',
      locatorHash: 'e41ff15618f77352ad7c197d1c1499c5e24583439357781c41d6100c2cd55a62',
      starHash: 'd88fa841acf29b56b75642db499507b98b1b3f5e79d383c09bd264a042b18276',
    },
    {
      id: 99174, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '580bbf14f0039436f0f8e948e159bfb5da2480d64f55127d0f4cd1b0b87a419f',
      connectionHash: 'b9bc2a8d63e92b12aecb2a6b8a96d5ea4d18dde206afe8ec24eab0fe7921887d',
      skillHash: 'd469db57aa58f3a15ecd6ef93217c374dbb4faaafc0e5a333b1428a5a31233c4',
      locatorHash: '76e4e6ba96a8f256c7071a763b8d97e4c8fe9aaeb7df10043638d1123abf0d8d',
      starHash: 'e7e45d3e44ca8c4789f13f0b5752a1f1ee382f4aa4c8440d5c86f9a1eb09f330',
    },
    {
      id: 99175, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '69566a74ec21927520c4246f7ad60f37df3347f8900e1baa851f3d278f467a07',
      connectionHash: '257395dfb0e114c7ab0d537bf05da619167ff39dba4a29334506eda6498e7d1e',
      skillHash: 'd8abc0f2246a4b456804794e478fd3742e6b841e920484338524cc0837ceae9d',
      locatorHash: 'e4c9a06a92182246c95b8d54c2c92a13277dd87f689678019d735b3f3e67fe73',
      starHash: '56f2dbe9dab0347da0694606f29abbe59448ab0846c9245cb2ff9cfd059e6f42',
    },
    {
      id: 99176, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '7420a8c91632b3b177e1a3e0fc8c3b97e02a1fa41d335ccc72b4456bbf7fb285',
      connectionHash: '1dcd39f8af3b15b00d62404000154c996799445d114b1de943dda175800db168',
      skillHash: '937e51ed5e2117fe33c7de7595f8ed8c34b205ff57528806f4a75609986bec2b',
      locatorHash: '2465d3a1dfe88033d026880badf7b6c73fdb11d6e8459a71b123dd5510579252',
      starHash: '5f0a9c83813586e0ec76d1396896b66244563b590905a3a21d0a2e1f335303d8',
    },
    {
      id: 99177, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: 'a649d40c8e9dd41f23d387f14699e765a5f29ea2f43b3ff652489818dfe1c620',
      connectionHash: '6fbc17658f5428f59ff2c1f1981517c64a013bfd24b0881d69d3a61b93c14b00',
      skillHash: 'c4b8432a309cf827aa7bdddf0c56de997ded9867b383b71620b5c413e8e30330',
      locatorHash: '43b0f1893048c86068fa865a954adb3863f28ccd841425da275cf768869d70df',
      starHash: 'cbf7d8bfae48bd6d132926c109a3e67e25dbb01908e79b8699a6efa6d2daae03',
    },
    {
      id: 99178, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: 'f3db59489e65f1178c03d7b00f6ecc2467cf62cc3225d9b051e08bff2e3e390f',
      connectionHash: 'c5e80eead93506ef43a6d45800edce99e59736fa90b944ca6cdd762c011f974a',
      skillHash: '0c297b4a90dea6362d2a9674f2abb8b14fb44cbe7843f5de8c3c05d7aeb74e2d',
      locatorHash: 'e1f2e755b9b68bedaf8699a6574b0829419a13f6ec5814f55b439bde25659fac',
      starHash: '8854e4e8943a2a613e00c32879f92321351216e5ae8f058f5f55049ba3a1bacb',
    },
    {
      id: 99179, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '6d3c825a65083cbebd7733a108b30e5ad0d1c212189e5707eb10308c278f4734',
      connectionHash: '46e2bc5f3b111a7cc70218f484240e8797d53769e3ae11566ddfabbf7dc5629a',
      skillHash: '18c3e1e71609bb4f757306563ea5ae21916e6ef236d032520a6b7e93f6186407',
      locatorHash: 'ad2028e765e4a82a1154645bc6afb3dbebbbb52f84a4f37d374dc28d8d25b0ac',
      starHash: 'cd5b499668e01f127be7cfe6fafaff274b610f3b463a215f712f242f4c780a49',
    },
    {
      id: 99180, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: 'faadeac740d387001c8c696b124f63e041bf18818cbf3708440376ce12b24104',
      connectionHash: 'bcb748bf4167768cf71207f3594e66d3fcce1f05d45ab052a9b8bac7054c2dc9',
      skillHash: 'e694066536f174fdc81d2e9e6feb91d6bed31ea347b0ab46dd81793b0b926306',
      locatorHash: '5ac09a35096e67cb15c1b87638f9e67773f26096c54b4e2a10d2b86230b84b19',
      starHash: '0971c3db79add1ce96938a676140fb0830c49f58f0f80986fbae1756453adaff',
    },
    {
      id: 99181, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '39dc2669bc4f7c480aa69b342f0f0cb3d3934ab50e019c68fd7d770da5c17c89',
      connectionHash: 'e7661eaae9a784aa415a651e680c876baa0e7cdec89fe6a39f04bea227c2314f',
      skillHash: '7d58a8fc583cfaa28a68a9ba5d8bee96fdbad961e461197c0982bfcf0cf8ce16',
      locatorHash: 'dfcff1d2a1d31ed46747a41297d0e11647c859e0e5d2e60d35a95aa52792765f',
      starHash: 'd2c152150531f7ac02c7898baa1d773c08109d7b411a7729a081651ae8bd7e77',
    },
    {
      id: 99182, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '376ebc3f5d061f46848aa64fc7c11b67768582bfdaf904ea9f84ba3f8d94a11f',
      connectionHash: 'fd8b4424d45833d26872c714fc183f0bd8d7213920ac5453aacfee5aceb68eef',
      skillHash: 'f71a718b98aaefd7d0b9c94f377d11c94d2427df626ff7c31e90fadeab269bd3',
      locatorHash: 'bd15fbf2f3864e616d23a73df4fa990459b0e120267a9e231055bc8116942628',
      starHash: '548a3739e6d1d2f4a3ef91bc0c882de838366a0bbd1147cbe6a97f0c4c942f85',
    },
    {
      id: 99183, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: 'd43dde6ec41ecb283af3940bc0b0911dc72256b07b5e2473dc46c5f7713a09b7',
      connectionHash: 'b9d1dd86064cf96216d2316b5c773f649509bb9153536be88891b2bd90613883',
      skillHash: 'c4661e7031ca54acb4e0639ef78df5515336a9886d206a4c84fd2ad1ee4b262a',
      locatorHash: '587a1b745f4bf10cdcafd0f8264538fca66c61490f2a1204f57cfa97349d648a',
      starHash: 'cf3c8e107ae98dfea9e0eb5d6278771fb2a5764e85c8c1b3bad2199437d031a9',
    },
    {
      id: 99184, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '0ad1c0bf2cd10af4bb39b6e3e2566beff02b9b81226bc1b0e97049f175400a5c',
      connectionHash: '8160fb4527c2a7619d616ea73e5ac38a9f8493521bb627cb77ec4f07868a9a97',
      skillHash: 'ff2f1227193ba07585b5013a4b1e302b6bac7e03f5cdc6db64051524b777b97a',
      locatorHash: 'daf22b42b9af8582614d0a7f910d04056a89b16a7f989c399dedea7d7faf4d93',
      starHash: '3341389560859b8affbb06b13321364c442ef07f19981a71e5de3fa8902ea59d',
    },
    {
      id: 99185, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '611f474ed32c211b5dfb6a8a9a5487a509c9e82579db53879d07d689d771d54c',
      connectionHash: 'd5e3a50908c3005d6aa91b162f41207ea32ee11d66e6e35f61bd3e49ac1ec9d9',
      skillHash: '2bcaa589440325b7652c8731f00169e7eb83024e78000e4db7d0cda6416b58ee',
      locatorHash: 'f476a03a872cba7faf41c9f0302c5c390f33a9bcfc1c217da99de14bde9fe690',
      starHash: 'e8bd19a76091856d6e5093b613dda90ea370c41dd07bf11c5e2775c7f717f1c8',
    },
    {
      id: 99186, provider: 'evidence/source/jobs/hero-job-connection-normal-145-99186.v1.json',
      providerKind: 'normal',
      heroHash: '6266d43775b2a61226ff817b6a3e547c9aeb520ea81b7f28b4271a78b3dfd692',
      connectionHash: 'fc52651d4a7195171ecfc4e84447f1583e71861b5c6ea7476ed034272f80fbbe',
      skillHash: 'cc503d2f655990692e0a0aff82cb8dfae4e8d2ffc039340cfc589166f1ce5acf',
      locatorHash: '5466cbf3bcaecfb725c81669973fa8dcc5eebe7c27bfd240048140d98f007867',
      starHash: '5faceedac23c985e3253a64891a9c612d054436d9e92380063a8493dd55ca7e9',
    },
    {
      id: 99187, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '94df837fb35d73c33f1415ed2175a02bfa8e7ca6905cd997766026d057c3cfde',
      connectionHash: 'c85111b352af7938099c03cb615d7d04b2ad4b6ec6f8175b98fd2c582a3e8924',
      skillHash: 'e4d43dac1cf66530b859ac3880d5be597be6a898ebbf841dcda669f7f7012857',
      locatorHash: '40921a4c04c8378a90e52cd3d15bcf7300a360a978d97a8f69af4d27fe78c877',
      starHash: 'cd891c92deb8f8718156319178d9d65cfb899168749b3386e8550a6a19572526',
    },
    {
      id: 99188, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '6abd432c0a9d6ecd0f3bfa371e0321fb3b99547847d3ff757056ec0e5c3cc273',
      connectionHash: '1450997e17990e1895237cc1889210a09fb670a657938582523cc4f8e371138e',
      skillHash: '597cdfab908a17020a3df678abed9b1e4d7e0010b3773f6884d0ebc738a59485',
      locatorHash: '499b1e824780bcdc02f6b29ab74407e45476f70a9af092f3f9a318b309ca76bd',
      starHash: '8aa6435526634b7a22a5817dff6c204df67f2cc6b2c6c53813b1913586f44e13',
    },
    {
      id: 99189, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '607b19fd1623de6c8e5a1ad46ba16648b59b67d1920e0535ce81413bf272567e',
      connectionHash: 'e60657cb46ad584988ecbf0a3ac93edc4d68374246c5785f6d6d81619c1f04f8',
      skillHash: '40e0219f46d736d2b31f46bd5e98dcc096b83c8abbacdc146fd49445135093ac',
      locatorHash: '6c6d8e3924c56b687f2219235469e072f1d6faf7c368aa4f1a1ece3aba998b2c',
      starHash: '88d561ab9979efa6fda37d8974d44606db9080072ad054c5e52e20557c2cffab',
    },
    {
      id: 99190, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'df066260bfc25e2f3dd38f20b85cb9db4c965ba2bd5accd2df393caf68940f88',
      connectionHash: '04388f9f5c1cc7196ce5ec86ea96ad4cf3794fc00d73168094269e8a91b7da72',
      skillHash: '5aa40aae76693160b568681a74044534916e96b4a26967081170e36abc36dcaa',
      locatorHash: '811cbe446ef5d5801a65a70d162ec9682433e0a85c7fb6ba8a64877262b28840',
      starHash: 'a868ceecd88ed8cb12a2af265cbfdf510a6a2994ba0769f018ccbc19a405e879',
    },
    {
      id: 99191, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '639cfd350d0ffb3d57ae6c9e626b770ab149c15130435ee1e7f16d4891e9e482',
      connectionHash: 'ba33d6a4ac75d83a3faee8445eb2e754a2df85faea0b89e831b18652c2fee432',
      skillHash: '853c76e03205ca5deaf9da2debb87073d8a73c6b4feb95c0e64a68e7267e60a7',
      locatorHash: '434365919ff0c6da8655e306f6c456f0f3184c32c086adca7a23e026bdc822f7',
      starHash: '63f7e3fcdcb3d230012d12f753adfdd9180a92c6a37f400af29fe51785f76b16',
    },
    {
      id: 99192, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'd96fbf550d958a9a8faa5de325fe4d19a7e67570b4308a8b289032cfbec3e558',
      connectionHash: '608c5343038962d5fae00afd720c5fdcb18774b61ac62141bc8688a858521864',
      skillHash: 'da02c4f4f9f64f2d0633a7e3dd51fda67a035c0fe9e18496e5020b9efca104d0',
      locatorHash: 'f9ce6bcb2b5e272e0fe670beb90c6148e7ec069fce740599a061383221ff1481',
      starHash: 'c190c98452a44c98aa54d9f10424502be8e907701d57b98225edef62fb401fda',
    },
    {
      id: 99193, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '327cd95d5305be8ce3e4bd39655cf12ab3be571f5ec79d7fef3b60b957620352',
      connectionHash: '18242389ebd29a22939b562243135de2cac22a5ce586acd357f77b85f9de0b63',
      skillHash: '51639e7cd9c7fd4f8b438c82bcae98a79350fd5f77ddf34d96d7c144b5e22110',
      locatorHash: 'dbb9cd5477e79d25aaf16da8cadb6d56155a92b346861a14aa4f0fc7e7b666f4',
      starHash: '81ed62a885b877ae4b23d571d7632fbc7b55b424d6d3ea4b87256f89663db135',
    },
    {
      id: 99194, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'b11bdd528ab0cd3b4e733bd0d349ca72d42cb8ea342ba725073228c36bb2fcb9',
      connectionHash: '2da34f587b6aba23d147096bb34b6e40e1a38de336297479dee24b1a2db381ca',
      skillHash: 'cc836787cb2d9701fb0a46572c6087b8099f8a3d979e30fef4e6baf621ef7bf8',
      locatorHash: 'd2840011e2b27d318798869a2b956276d45961bec304673c8e82e10fd7e8f8bb',
      starHash: '63e31b1f7fe43a0ce913269ec3c2f8dbc9a7ed26a0c6238b87fa614562a51e49',
    },
    {
      id: 99195, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '8a5c81665e46eeefd8f8170b8ee1d3b6b06dbcde1e609669628af44423ae9b54',
      connectionHash: '0fddbaa928e77ecb746b57e0b0405c027f16c558a59590a01ad50bfbcefcdaf6',
      skillHash: '741fa9dfec7a577b6994ede8948fd312fc33cfb0fe838246ce62ecdc3685f0e6',
      locatorHash: '8f32e1837d0b3b162902ea39dc7b3fae2b4e17386febe800db617cd5abdb1e72',
      starHash: '15c03a9793f10981f9849fe7d29e28cfffd368881c9cc0cc16a6310f8dae323d',
    },
    {
      id: 99196, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '0930f05e6cf37873232589d93c8195c211fc911ad41f83c0dfe5cbecd2db319e',
      connectionHash: '3966c9158fae01c26e4494a6f649ce65cf2715cebc0ed7422baf63e75ddcf27d',
      skillHash: 'aee3543f1a976b29d4a673a74304c71a3ac1cf74eecbfeec75dd466a84170c4f',
      locatorHash: '2d436e11d644be3946e9635cb67009650e01011a28485b118616243cd24ddaad',
      starHash: '6cce53cff7499d7ca1c4c27ed1778f23a2454fd173b09bbc31215ba008137a78',
    },
    {
      id: 99197, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '701e76f4bf054d008a710e6401813f5ad642fbde10895df90b12bf3b0ecb832f',
      connectionHash: '424ab2e687142000163e85c09325490e3c493d954fb9f60b2ec032d24c9da1fc',
      skillHash: 'e970374674a7a4c2b8431acc84086a1f3fcc3109782b8406c19cff2d994b5ea2',
      locatorHash: '06709e4a98e55c2babfd39a7a1ad3ef811e59967b250192a3a3b8ad7ca7cc997',
      starHash: 'e5813378bc725e6f1e91e086e83f2ef9d88e9303d57472424a9e8b3e6d728af4',
    },
    {
      id: 99198, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'faec8129c59c408de66bedf5cc79b72124955724039fa2a46afd7589ab748c4a',
      connectionHash: '2134a13e193f97e1dd341e6159e15f7ecafb91da398cc3b26d0b799a25f5ea6e',
      skillHash: '2ca7ecf7680f869234f2e25c6a31ba2c0d8d860806b51ada4737b10f54df88da',
      locatorHash: '1e211c258483297cf29261ec72ff0c045f864a80acb0465d8f2b9fa84eca88b2',
      starHash: '3b95830055b2065ca849b14eacbfeaace6dbb91dc5e990e4ef544c13c4acac3a',
    },
    {
      id: 99199, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'b6f90b5cf5a91ba493b0ad30d37e8b55a1066dc17f568d3e1f280cccc9ba4ab9',
      connectionHash: 'fa9052683bf2463928b8813e06844f2ffbb6e65dbdac5c73c9951e65b15746e3',
      skillHash: '04e4c4593555bc7a3d0d04b3cdd7d80a44e2d7b78032745ba66fb945aed56238',
      locatorHash: '8b8e41b1adb3827351aed1a7303d3b561d4e4516db25a8e68df0bec243e88564',
      starHash: 'ee6e24c00e36f3601f11309cd7a30da9c2eff5a569e9d816148d949203e8fae6',
    },
    {
      id: 99200, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '55fe46bda8bae7b705cb9d3e3fa1369ff59ffda4ff1d674f1cc70e0e10f3582d',
      connectionHash: '95ca6c491b98fad51409830af5ec3593edac3f1e269c2b0334c5a11b1b891ab3',
      skillHash: '2c33296108ea7ac54353afb6e474a97cb62d35785b1f470c4f75737cc5f3ca07',
      locatorHash: 'e5688f38c2c3402ed954d6cdde4e3a7f00d11a843e256daa35082ec49ddca94f',
      starHash: '844dc535392973e715926d46e736744ee2843387138bb93beda8d2196cce0db5',
    },
    {
      id: 99201, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '0bfed34064a4e43cfaaca48e8d786b02f529a2e415da25c4d3721dc8d0f0c876',
      connectionHash: 'a7e3fbc4e759a5ed2e2aa97b4788b65efeafae7c79c3ff0e891da40940fea4ac',
      skillHash: 'c75c1390364ebe8db29ea601f9ba25936bd3f27d6ff84513468808a9fe0376b3',
      locatorHash: '64e19e51014c782d30d5c450fea12da626097c781fd34a1d8b7dc34fc80ab7fd',
      starHash: 'bfaa6445c86740d62eb94f5e48cc3ba8a5c48d2ac9ead56b5f6870cc183a9972',
    },
    {
      id: 99202, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '0ca7b9613b91efe014f2c7a59c30eea49c15f2bd86f7c302a8276f35a2d22639',
      connectionHash: 'aed4475fc1c786835efeb062e20fefd1b781bd10e5511bb6112a0191c8c2725d',
      skillHash: 'd70edafb221317b35ad5075d5a061200a2161789b48a2d20b0d8c3536ce2f829',
      locatorHash: '2e71bca5d512361c7d63dc11a2b8ba361435bc99d8309cdda3140bc39274c0a9',
      starHash: 'eebd5510f3dad740ffd24d7dffc8ee8040e34c9899643467c27f8afea79835fd',
    },
    {
      id: 99203, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '9484be8fcebb9b8a7b5bfaff50403f3907d6da1cdfe039fbf779a110771d8228',
      connectionHash: '174697f309978220f57d3d67c4db92c132eecfc37743f3b792efec5eb5e0f5f7',
      skillHash: 'b6c25c30dccb185d3f2191315e9e5a2b2a697a795e1b8005d21566c79d4edae6',
      locatorHash: 'f3ed878fd00c17d3377d7849ed19fbd688c2362339068ea3cf34c521933a6e94',
      starHash: '1a7d1e9bea1a0850ad678cf39340b4ed93c54108534a886f0d512233de8a15b5',
    },
    {
      id: 99204, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'c66af4a6749c746801f2e21d26d7ffe5805a6f41f3ae652f30c3bb3bc983b232',
      connectionHash: '6ff7d1cf1df2d5208512741a7ab83b8ebb29e2b4e6f5a5d345e574e6217caef6',
      skillHash: '0b3ddc77fdec785b781bf82f9b17a20a5de463f7a4ce635bd0112bb0caaec034',
      locatorHash: 'ddf51284c3a101214a8b28affe74c14c485e47d7ac86098504cb1f9a3c307f3c',
      starHash: 'eacbaa2dc101f82d1a6b109a8b3cfa3aec4aa8292d5483cd0e59077e2f7effe3',
    },
    {
      id: 99205, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'ada650fd4fad82bfc20cde55442e4c5c2a14654a8be46747ad8103afb15b2ce7',
      connectionHash: 'a58dfcc3fd56c97a67ce6b76c99575eba589207c085038e44f9b03132cd7d15e',
      skillHash: 'c0638fb6926311eb519ae0d91a9125613950656f4f1a1e8c23ea0fba0dcb57ed',
      locatorHash: '906275acc2cfa3d871b41767443b6df19ffac13964a0a92461b94eeb1a30541c',
      starHash: 'ea6b1eab26174e5428746f983ea795fb61470e5897af1ca4d59ab72c256b5859',
    },
    {
      id: 99206, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '242ec4fdf834030ec9fcb5162d7e4e4dee2d6757664b78872f11d7e1283ec39a',
      connectionHash: 'bc6367da9763e2e5efaf45872575cd655ca38d4cc99e2ce298331153fca35734',
      skillHash: 'eb8af0f1a9da2d8ec7391794cfec94e14d8fdf5343b00ad4f23005e63d158baa',
      locatorHash: '6c1bebcae023c80b6dc99dafd94487f8e0545f9e812247fbfaa8ed924976ccc8',
      starHash: '3ebc351715c897c5e5d15ed68254f94ed5736277a68b141adb75bcfd39ddfe9e',
    },
    {
      id: 99207, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '353d92240a2935db431df483215ac009c1d1bc0730ac5ec5da5937c1e8554925',
      connectionHash: 'f562a49f20e580f29c52e1a7de15691e1174405c8d62517c5a5593c78871807a',
      skillHash: '40464c09ae0d2410c87d041f99ab39a39f0a9257741aa7939af3438decce17a8',
      locatorHash: '03d6839f6db6db4b8a609ed1f82f45b7da34e6efc144d98ad669f267882036be',
      starHash: '3bca90288bbb9d0cd54e3c6e067511f62e2d92e401cefdfb33f237881a90f593',
    },
    {
      id: 99208, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'b028855c9b797e7cd7e92e6d8a16dc3c061f1b9c9f295e102813da4c6a777f6c',
      connectionHash: 'b0c50eff0f8af88b80fc787207a7e99cd175c2b1de849c68c2494cda646362ac',
      skillHash: '0440c1461adb9f6cbcf836cba3cb397d749177c53694af6b3fdf369758e8cad8',
      locatorHash: '5119c200ea3deb6de30ef5e2cf481bb58925666cb878bee1374145c31558bb5e',
      starHash: '38a427d2cce2b48243bb1f11f47aaca039aeb7eebad8273baca6d819e21d11a2',
    },
    {
      id: 99209, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'ac0cef0ed90a7ba99a67edbef3a7e0252f9f6b6805be667720620010c39d3386',
      connectionHash: '862e963264d47450998f1455803a238e29c04dcf9e2061daea61199889112cf0',
      skillHash: '5491453807f04c1b612cd01e8e32b07e6b675c438e67532f554717dd10fafeca',
      locatorHash: '1f247a00871a2bc5fd58ee1fbcf42b324667415090a476fc823507785e2890f0',
      starHash: '22af44d1e6f4e8dbe89e6de5368c75808416a90203687c8d2fc6b75e910468cb',
    },
    {
      id: 99210, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '5a154b2d7f5d6b8b997ab6ee63f426a8f6e141655b52efabbf13586161a4efa7',
      connectionHash: 'cd19351f2d8ab9c3434b0e599fed6b28286112e5ad47888792c2f09f57fa31a4',
      skillHash: '92311745228ee95fd5d908e29252881ed4cd8b9976a390863a6af673536b3f2a',
      locatorHash: '9f3f9d947a99d770e7e1e79915f1de35bf6885d5231ab1d60d884391ef06161d',
      starHash: '5a5a0ae2141361355d5f14f9bdb4614e6c258e14bcde7d2eae3a24f61c6d3a53',
    },
    {
      id: 99211, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '85b95bdd298872ef3051435750c4cf0f31d6773865045093e04ba07bb3572f82',
      connectionHash: '5006afc3b5a66c9b1282dd4df5816ea514cfb1ec20fc96881c5f096bbbd0be1a',
      skillHash: '37daac5b48702f020628a933bd072b612768cbda85b7de1a52241a3a42c5f0b8',
      locatorHash: '73cfc319dfe07118b7d61ec81016cf9071f5a7bfb10eb8399d8af33a71704d7d',
      starHash: 'd8ad2b76ed2273eab9dabf2ff9ac0f7a015797708abb29f63bd07e28e2722fe1',
    },
    {
      id: 99212, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'b734a447e37e1ef5d57987505a41aa747d5be29c9dfb6aef0399dbf8cceb024d',
      connectionHash: '700b2ac4e0e73fd4f3f0e231c4a0fc74a4f0c588c6ad9d9ea062661ee99e9d06',
      skillHash: 'be1dff79f3db1dac7b85b5cd957913ee99207081ba67f31080ee983f7a6c7501',
      locatorHash: '99c6b3c898b45582eda2d16493dde61437377f28c761d99fe1aa74d25bb8ac1a',
      starHash: '54cec4ba0320f1bdeb5f1cbfa28a4392b642b478d87bbb9611d4e23312da7008',
    },
    {
      id: 99213, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'bb35f61b0d722c2640d494e1a5c30ad956e81de545c5cd687f92f3102c5b8e56',
      connectionHash: '879eb85c5edee3354e9228f72debd21b19d12818e75dc24ed1662108f90ab721',
      skillHash: 'aa266425c093f3904d532656968c68679f293cb80e7acaa1d2e489f8426b4104',
      locatorHash: '6657fbca23a8aad7f55ecdd154a9009deb671f37cf2c2c4a27de2156c15be712',
      starHash: 'c71b8e83a1491df48038b7342ced9d8d4040f0044c30eb5acc60cf76000bfa5a',
    },
    {
      id: 99214, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: 'd81c938924fe21b1516788688e2e95727f3007bc59459e922c75fc9817fd398c',
      connectionHash: '7105148565c0932dc18ee7d58c1ab8af5a117dbb1aa0747440324c5d5972cc12',
      skillHash: '7e7d91c3fee6c986a04aa85644b5a62bc5e038ce38c30afd6b433d93228f83e3',
      locatorHash: 'a4c19f7e8fd4d817ca6033f8796f2af89b3cac50170b76836b9cc8a98258aa2f',
      starHash: '3283e65b41c868eca3c5ddebd46fe812d785d18d2a042d9e6cd5ed523a85dfad',
    },
    {
      id: 99215, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '6abd53bfbba179d0b3e20e2de397fd809caf0a028c4809aaa6c07e45e967bee4',
      connectionHash: '40e21f900fcc1da79ce197f9494b385f1a635f53caebbf69478d3d261bf33a57',
      skillHash: '5d12290c303e01a7c681badfe79c032e0c3acb64be990998998596c8cfb994eb',
      locatorHash: '1169a88977f93dd54602ae9f13badf1acf1445b23ce441f2fe014b9c91d88d9e',
      starHash: 'ac2c6d30b2778c58320a3b28d73bfd077457dceeeb0b63ac6c369f662f587ed4',
    },
    {
      id: 99216, provider: 'evidence/source/jobs/hero-job-connection-normal-99187-99216.v1.json',
      providerKind: 'normal',
      heroHash: '6c27e2bba76925c1231c42bac7800e357d5ab0bf9d4287d14d0e1a2109fcb180',
      connectionHash: '19e50a01946c3e79388473f000ae724f7d6795c64954d39348f9ce0451410abc',
      skillHash: 'c451b2414cc1454bbd3ff88a0f09eda2d56cc4c6da272b4e77c4073c421e67e5',
      locatorHash: '7a3c45dc662d4c265042fce92cec35531b12dc3aedc61a1d1ab24b9684f4da65',
      starHash: '92c326603db990f3d9d5350ebbb4c3dbb6fb0b6de586c7d77d56f01fb03a737c',
    },
    {
      id: 99217, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '26c0597e2bef12b1ece86aebd25d491e7181e1f456146936aa7238f3aa0f2450',
      connectionHash: '28f3eca36701358a15de19d9ca0f2de6b5d2d6a7e88f84bac84159ee95ca82cf',
      skillHash: 'f7754997a2abbc2c4629e27ab921caf0a18920bb077af82d751a780e47af1e36',
      locatorHash: 'abad369a9a7c1bbba5aa0b69f7aa23b3ac6cb36608411705575cf0c482bb14ad',
      starHash: 'c0783e6fbb33a1fb137222e5dec3ecf920b0f48197f8559f05f2b0bcfdf3d1ff',
    },
    {
      id: 99218, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '1d2345279d97780d9a28ad4c0b482bfcd332e37c2a1b670c5ed00da38a0871a6',
      connectionHash: '32407f418c95197fac181fa1c5115ed09eaa6fde309c27089db32f72da383229',
      skillHash: 'b450c190857bc38ec6687a9673094a71951b4257f847910e6677d719778ab7c6',
      locatorHash: 'a58311f0404461456066138a34ff802a886b193d7719ab489ca7a685b50117ee',
      starHash: 'c8a9e23068e8adad1fcb09eb877e57cf4b9ea5df21caf761b0d1dfc97855c7dd',
    },
    {
      id: 99219, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '93433b51e6d2f1b1a753c796108f4d3b9c626faf27da82bacfabedec5cac2b06',
      connectionHash: '415416d9e4580c6d8592dacc1a263184cf171be25aee141fa801cd8fafdb3b94',
      skillHash: '4c9d7be65529e7879194d41a9dd22ff1b3f11d376c5984de0cb330f37f40877a',
      locatorHash: '39b04542a1976798a86fc81b66fb0f80878c024df7e2a9732060a7c39b0a787a',
      starHash: '99a54302c7e6671719f9b7f3bb7c0b4072d6d6f21f88c01efe8e5b968681c73a',
    },
    {
      id: 99220, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '83c40abe2082df47695c58d9d892f82e9b2b6e3e78148ada4cf6f247aa2b0a70',
      connectionHash: '84ce2a2dcebfcce7b7ba7b10543729f7c271405aece5a3cf929251122986c927',
      skillHash: '52b897998261ff9bed78b72ef6dcff25b2668d9224dfa5f54988b230474d387a',
      locatorHash: 'e43791aff775f7223ad8d0dc57403f78603f90abf6f3381c685766fc83c7c3fb',
      starHash: 'e80aada3e4c80c14491e451249ba7398b69aba4918215537d209671b45ee0dc6',
    },
    {
      id: 99221, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'c1b5f5e9878f71ab493681b4b3ebb88eaca98e043964f97580d0651af7249a75',
      connectionHash: '690e559c0c464e6a76b327ac82a004f747522ee37691e6a88ebce8525f87c557',
      skillHash: '9e1eb53a15f02669f8ccc145fa44ceda328fb31faabfe09974f20edb929c190e',
      locatorHash: 'e238103c96c8a55c572ce2f559d515a357424aa620743a5a6a0bbf96225d1c09',
      starHash: '28327727acafd649fce3ddc7cb426f0d808ce3d874e9dfad580371be7ce3babb',
    },
  ],
};
const internalEighth = {
  evidence: 'evidence/source/hero-talent-star-skills-internal-99222-99271.v1.json',
  heroes: [
    {
      id: 99222, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'b8a16ec04462d53d4955c74910e77087fac497248736b8d236e58e3f631ac421',
      connectionHash: 'd105256968b7c359bfe70157361a8e297363fc167f32fd75190673b1686b78ef',
      skillHash: '6a8308d2307446f3dce64644af2884d8dfb55c26680cb94f43cc2951290b1ad4',
      locatorHash: 'd9081dd25ef8dbc4bdd56f9028c9b9debe7724d167b73508c769c6b2eefeea72',
      starHash: '9f19d6ee8914d58a5a50dba5326c519c83a99a3b8c87e5f24c8bfcb9b35eb103',
    },
    {
      id: 99223, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '2101b8038193270edd954c05f51fa2d02ae7a82184d1883b540a79d476cffb88',
      connectionHash: 'dba8646a52ac07f56cd6587574ef8b61e0afdbc502a6805b2d5e9d5429fe5612',
      skillHash: '830e12d95870c39c68408f173764456f82cb9d9876adff99ed6812550c5b82a7',
      locatorHash: '7fb8cbd53fef84da31dcbc41e230be67f3888b19bb6a955b49ebdbda0a710189',
      starHash: 'a81e54a3b1450fd332adf8a599961262d633f4a02f42a824c6303f37df9522ab',
    },
    {
      id: 99224, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '2572a593d514d4cb648d13ede248bd7ac5b36e62a9e8f0f89e2e9ed07b669f9f',
      connectionHash: '0ccfb9d9651f499ce1ebca1467675392a79461b4d9b0c0d1186101b8e7ca0dab',
      skillHash: 'd876640874a259df8ee17e9d520feb8dcaddb30c8849112b23fb781167a4b6bb',
      locatorHash: 'c102b328d0ea10a149145e624de0c5d3ab2a738b71866789fd10b7d0fbf1050c',
      starHash: '6ad8f5b91d9915fdbec32c9d0e6b1fdbb94db6fd143f994ca54176d885886fac',
    },
    {
      id: 99225, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'e019e9e6610f0493314141195ed8632a3a835c946c710a9926fb8aab8a65f091',
      connectionHash: '2a639cb058f475616441d49d5131b4c439c3fb8a7335d67773f09ab134061941',
      skillHash: '31e2dc88c3ea7952c022679d555a9abbbf2873dc678fa8f3ef43dbf010d19ec1',
      locatorHash: '3847f3e6232d1ddc8ea433f40cf9b97f075bb7cbf2211f4e00dab870fe9a8dd5',
      starHash: 'ecf8f2044fa5b11956fbf0d1347bd37076b8c010aeeda9c36c1d0f6c673c8820',
    },
    {
      id: 99226, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'b3a6d2c08d25a027385a860ec812d511b1c068aef087ed993adf59b6227549aa',
      connectionHash: 'a0ddcb73adaca6ba3f19a999adc8fc313fab70bfee9c7306c5606649ec22f8ba',
      skillHash: '743d7010119a2ff8f5fa828a7965225389e6f62a2c9d7872b9bd5fda17734305',
      locatorHash: 'b75ba9c981f85e25b19db025efa5c6b2be53fdfba6adc3034c3e85df2fdb29eb',
      starHash: '7b163cd1357cae421f375bbe118c355037f4aff4ac8df13e1cae0aa0d6c4c34d',
    },
    {
      id: 99227, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'a9acb311c487392a26b28aaf16059583db3e08aa709836b548502188230c8d49',
      connectionHash: '007d4d71215d647c11f51fb126ccab254666c336c25fe5408d52d6dbb971d304',
      skillHash: '9a144ddceb20c48a2e920414dd65d154d9449080c66d9acd9475dd302c42186d',
      locatorHash: 'd3ac195178139b3377ad07faefbd3a620a224c7d748ead8c836f645fce3a1b7d',
      starHash: '479931fcff74a2b79e6d17497c12f8ff95409a9186ad76341a2806069e468f27',
    },
    {
      id: 99228, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '1b98ea123e7e87f3d82c2d248b67a2fbb12cc3a8dbeb4faa78f2a5e10b1aac57',
      connectionHash: 'f34cd8de000a90347532caddc4e41343134da5e884b04651fff925ef64af8d98',
      skillHash: '0dc37c3086ee44031ad487592e711f12942b323255ff1a6b83910692552b32e0',
      locatorHash: '15568e253ff981e6c3cf94d61a56b4214ee51d32eb7848df681d100ad094bd81',
      starHash: '71a0bd4befc8e01855460f9ba031abbffade6d60ca1e87fed32ad39d02e741bc',
    },
    {
      id: 99229, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'e06bb05e35c776227ed058731040e27d06d9f073c6e71ed6da3d9138699e68c1',
      connectionHash: '2e1967816ef3aef9b5cbc2acc7a4840632f20caf16d4d058de1ec70c6be90da8',
      skillHash: '6437f422ff595c0e02a6bdee1439ef1451f089919ccc9421149ca21cb9fc98a1',
      locatorHash: '5e58a3657ab716eaaf31eb69a2c433f3f4964dfb5df2941d7695c9f3f15fc72a',
      starHash: 'ca64456edc666739794e58ef8c20153e73c463e984d445c36c53d8bcdc3d66d3',
    },
    {
      id: 99230, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '8b30e9ea2953fdfae2103a55518706bcd789058f30ed4be8adde8afc107ff55b',
      connectionHash: '02647dd0f9073ef94f069294005613c6ec7d18748df10757d8ac4e37a52052fa',
      skillHash: '31334571fa4533c01d1b2259c4e1e668149b71f56b7d89bc841df93b056c8331',
      locatorHash: 'aee03b3212ee8c85386f576b820b9eaaf656d6507db8d60654d12150550e81a4',
      starHash: '09aa802ea5d606a4c899d3a3ccff9b26958247f61f3686562348d0fe80c03f7d',
    },
    {
      id: 99231, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '0e78e05ea832d3e2079fc5bf54dba8ba80cfb63ec8ae5c867b8873c522edb959',
      connectionHash: '0da0d392ab115a4e8fc014a42ed2eba61fbd7fe6586fb628d1834d99656333f3',
      skillHash: '6eadec48c22c4389ec8c112dc898c3f16a627d62d2a032ca69178e02072736b8',
      locatorHash: '90feb878a65aca5b4631e532b2d95cd8c69eca6826783412175284a82808ed8e',
      starHash: 'd9494f130bd6d421c13e8137aa55b6727ac2b1f19bb45f090b4cfd7628b94668',
    },
    {
      id: 99232, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '877c9e49416e2884e2f913c9e313ebed9735e869af3aafc408942c3a46ab9dd6',
      connectionHash: '3d0d256efaa71afd39f664035ac15707d4179f575336d7bdb0dd9c28f6a68d38',
      skillHash: '56110b48c096f2bbc8a5f6de5712bc416fc8259433f59572cec923064d28ede4',
      locatorHash: '6e3f74c9e6ee505a8edd7cdfff9f95c04f506479385147ae342b66f0cf97c678',
      starHash: 'a4bf8d0505b533a34faa9815586c2f30e67370442f3f51441b034127e9e1b3b1',
    },
    {
      id: 99233, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'd2734087d0051c20eec567f7b73169d83b8cf3c770c9eece6983f2a18af67843',
      connectionHash: '612414dd300849e6165fcde90c7dab7c4b9bceaa83b3abadb8c9f662876c9fa0',
      skillHash: 'a6248b72b7a737dfbf20ae2b8924e09a7727ee31feeaed571f111aaa4aaafa97',
      locatorHash: '87b2a956dc1744e17267feda948a42b507b1f97a35f913599daafac4fbb86cc5',
      starHash: 'e3a90c4b319f0673e27f8d0d24a4549b384a7847961fb72a3cad20d71c3ad90c',
    },
    {
      id: 99234, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'e4576952b99693348645a9d01ebe8d2cc00fffaebcdc8b840c7e8ae97298c630',
      connectionHash: '3b03eecb5e0a56fc85631337f14a19a99cea61c42200b546522be66f6ca144cd',
      skillHash: 'c142043f61c50076ead1c99ad0d73fcd283cb6ecdb0431a677d6ad8aa47097a9',
      locatorHash: '5009b8769f7e3ac787d8084b0d7a34cdda33bb522f23b3354de5f6058216474e',
      starHash: 'a2ce444d58047f5f7850f407017f776669835c9a4b05563e24f821d2bfb71cbe',
    },
    {
      id: 99235, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'dd00fb1bfea8c9dfcf994c85dcada3802ae2957c7ddb99f00a979287bfb49e60',
      connectionHash: '222a6c09fd60ac75e2731eb24ab6c706d394fe44b893fe5e573fe3dff612aa0d',
      skillHash: '0b72a10a4c7d1273363f1bfacafcd2df4280959604276ddc76bf8c3e5302fa75',
      locatorHash: '8b0008f6810415aadd16dd7325b95fb36914fac53358e5ff5dde82ff7cdb4854',
      starHash: '1bf1035e613689486e58550649cd536bffe75928218135b17227cc6a4682fff2',
    },
    {
      id: 99236, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '6766bfa01dcd5a88568f88eec6fef87b12da206b64a36cdf55e4f1a640fbcbcf',
      connectionHash: '4c22df6042a6bc4deee7804cfb75eb96d54d879de4ceafb2dbd7338ad680fe18',
      skillHash: '0b87706c15bb28747ac84a127fd5c9b0e54f241f867cad84b37fdb4f3c397780',
      locatorHash: 'ed38df9f47a1e31b6f8d50bfd381c88c2be04e02b7e0936f72998fee1131030d',
      starHash: 'e1b69cc6f813d68ae3e6bf983411a7ae0d4a4f8bd717f2c4e29dbfa77070c550',
    },
    {
      id: 99237, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '3769ce640f5a379c6e0069c2fe5f97e9b7ad2d49211709314f15aa4cf0dcaf95',
      connectionHash: '299edae3acef17d7d9624c4be314a1fea3f4f01a070a7d7e40cad542cdc5cd9d',
      skillHash: '0d587b752a614a83a675d1b8378f2f13337f03f1fbde300b038b29c06b9eabf3',
      locatorHash: '81a0fd438f75f4d3a01a635a75b4f3970f4b59f3ca1d3d8b8bd5011d1a3c5dd2',
      starHash: '377293e460f61bf5e458e73a33bcdb2b227a1f5082847ef9c028431775bdd937',
    },
    {
      id: 99238, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'f11ae25f45453766cb0795e80a085726826ff44e0cc758fd0084532016dbe006',
      connectionHash: '5b8cd0a9c4402db4b63f92e1170e03fde7c5b93ce8146b9e39bdb8b0c6604235',
      skillHash: '34d907983d5c451cb5609ac1782f404e58b8297c7b558b82e8a21f082a0d6158',
      locatorHash: 'c65ce8f52d5a3de59a253cdde3dfb536ec8b2eac0173cb6e1ff80c047c8f35db',
      starHash: '208c13969a96b4a477cab38600481d2775d761dd384a0212000ab25c1c987215',
    },
    {
      id: 99239, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '9c6b6a9d0dfc5795d59b4b95163b23bf8777473e2fc508b5f78db4847dfe0af8',
      connectionHash: '852e248350918400fec70a6244012ec54aac365a722fff7984facc32ccb5b5dd',
      skillHash: '37a021dbcea6984ebae4e666260855b29176e80dd2dfb325edf4d37e166ced04',
      locatorHash: '3ddde9b2a7ae67e487fd5b356c132aa5fd996ad07a2077d0c01d4714c22823fa',
      starHash: '6ba84f59f4d8e77e74f0c734bb304089a4c75c16e3c4d1a6770f142c68e541cf',
    },
    {
      id: 99240, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '44a338da1b8ea6033d8bfd8751868ab37e8285bf17ee87a058f37ae5b857c0bf',
      connectionHash: '706da534a0b9ff0ee1270a2d65074681c1508b7a9447fb088a16cd07fc543c82',
      skillHash: '06974a7abdd160891ba6ef87c24d7388d7b52d8c5ed4ccc4e808e2924c46e224',
      locatorHash: '3f9f815d1bbd9859862d99156da14908c37416883b649d172245009d8d513433',
      starHash: '339f7f41165dd1dc07fc51b29988a4daf6403625bff338f5c7ab3fcfa7d9a6a7',
    },
    {
      id: 99241, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '4d998a454edbbc1bb44ce41e88f86d8926483d672a3958aa660ade1f3804dea8',
      connectionHash: 'e51116756bc9108f51839814c951fe3c8e830a1fee599ad231888a3320ad5339',
      skillHash: 'd0f7c003bdffc6ad470d965c812680ea390cb641f4171cdaf4043ac8c869c680',
      locatorHash: '2f0ca2a10ab2068fc49696ce6e589b5d792e07c0d63a891b05d0b718bf0b2b81',
      starHash: 'ae6d5c1bb6312ac1daeeb032ee61a599804e28078b54d0cc316430b60d1575e0',
    },
    {
      id: 99242, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '951804ae8b8086cfe2bc4ed0884a45424a208d5b4f15c4068d73090120869222',
      connectionHash: 'bd109f10339c78239f58228ea1548dd128decf3372a111d4134dc3bac910c665',
      skillHash: '157fad22c1a16398d07d5647ce8a76dab3873fff46d0fb24ad43ed94594dca4a',
      locatorHash: '395da27fba1b56e1ef182a3d6b360abadd50590d8a1556fb2677024b87c4a191',
      starHash: 'f00fab25f38ebbfa51678c8738bcb99a52ce0ad68d3041f95a9dd21d84a70c29',
    },
    {
      id: 99243, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'a5563d77532180b6c7b2c42ea94c1d38efee5b7d1cc5301723f9f79fd4ade92a',
      connectionHash: '3516e624b10fa6c133d9d0d79c03ed130ee5a12911bc0e9c585e97f42c3f2f54',
      skillHash: '9d4b0f4e3a562cbf073986a5ea05b8f3f300f39e3f0ddda1096951d9fe3f5e68',
      locatorHash: '4fdc914c40da943a23123eba995591aa38ebbac002d0f531370e6fae1e39f896',
      starHash: 'c9dafbf8df07486b8bd1a8a3b93645a8899f4ef82d6c14460dcb4e794273775a',
    },
    {
      id: 99244, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: '553fba8c9a6a51c6c26feedc55171871ca52bd8450460c2ed7b6a72af06802a6',
      connectionHash: '72fec285f27864af71d8c4b48601737c50e6b419a84b09c42f0d3b18e846c445',
      skillHash: '936e5c419095f1090adf3cae1079b2a4c235c86fc571bd5c2a807b7d70c4bd38',
      locatorHash: '79f326f7c2bf7e81aa3bd4d5acd986e60bcf8d88a05c3b9143912aac60d71c2d',
      starHash: 'a59513d32d996bd70e2aa70b9dcbf092d7c0ff0726cec60babc21ab0cac5903b',
    },
    {
      id: 99245, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'a5c555998170781b926afc3e22e09979528ee2e700f43136dafff9b265b6ffef',
      connectionHash: 'b474ccbe3996c50ed2d2fdcc7698dedb9ccdb6759d5debd8dcfec51aef7e96a9',
      skillHash: 'b7a9b6500f8319f31694c40e5d532cd95c5d0c50f7566570613c01d482cf3d88',
      locatorHash: '05aeebd6bb38bb3ab5ebfdfec439ead3a566796838675ce65a85a4f11b5a541a',
      starHash: 'ff204cd5223da7466ebd5c51287d12d850476a8d4c3db34bcfd795222540ed64',
    },
    {
      id: 99246, provider: 'evidence/source/jobs/hero-job-connection-normal-99217-99246.v1.json',
      providerKind: 'normal',
      heroHash: 'c80f1baf40ffdf00d9a4e7b3926abd5980a95f17ad96a13bd6bcb64894ce9815',
      connectionHash: 'cf9e9972894a0240b118696c661bb1f6a75fe33e772df1c9e5799c1699947506',
      skillHash: 'fde959167b4d000a150761bd62dbe2a5f70b7cf867fa235ae90eb7c470251f99',
      locatorHash: 'dfbb05a34837f9ad43363e05b173554dd5b39c36c1784a9cd2a5c7f181e0ffa8',
      starHash: '78ee7f3a4f15d98d94d93e0bad48718fb6e4cf02499cff9c6f9d63a049341cbd',
    },
    {
      id: 99247, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'a2a3889cdaadbce9e2057808f9be9ae9e1b158cca706b85ab2026218ca9b3102',
      connectionHash: '015c3ff1d72ada538b27209954e00871e2c49b7b820616e47a999b29a028ff64',
      skillHash: '0f0fe56fe98d973db1939ce3f5b70a2b4c52203d8f65510ee54481471411d1ad',
      locatorHash: '532fb0061f3bf640f506ae5066c65208932c7c14b7c0d9e37f64f7cd69aec522',
      starHash: '92f48b3bbca83994fb81dee62bf35e0060b9f8d55d2f7caa9e6b258f28baafab',
    },
    {
      id: 99248, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'c9dcc2509c2ad104b3a402c4d66245c29fe4ee79160c25c8d002eab706e9f6ce',
      connectionHash: '0477db0aef31ed9b1dda0b7083e06208cf1f77e7c925a4361394737ca77f6240',
      skillHash: '7e66cb4416c58412f9776971ca73ed97606ae62e853666a22dff080b4a1d9f95',
      locatorHash: '6f736bc955e21e5dad11ef613bf23204c1984d524cdf2eef1fa6a7cf4b80ca50',
      starHash: 'de99f8d15757fbf3f9775539dd9098a774c7e8b19303d80ba8ec09e84ca52874',
    },
    {
      id: 99249, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '749bebceb6a4d8da38d07aec1d7e743c16cd809e046cca21965c7ecbba855421',
      connectionHash: '8c553b212a843368333c8900254974cad44f70a57724d6a6e71804b778fc80b2',
      skillHash: 'dce295f84063b73a76942654c5958c1a9c1f90d312a9438bf5e6a648da7915e7',
      locatorHash: '1d47fab16afd84633810907ca8ea4e2ff033477bbbe3ea6073f73abfc79be695',
      starHash: '1c6e93ae5d57423ff9af036b5be7c06b528e01c9b1963a4af1b6afcdf1ac9e9e',
    },
    {
      id: 99250, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '254440b420e6869273171682148685d607c592d70a9fdb33f11b8eed462e7de1',
      connectionHash: 'ae25e6c82e8ade1cf8cf2d09ca5457544987664c32f42452a8f18e404c59ece8',
      skillHash: 'a8fbd922ed4d47fa3fc39dcfef93f89c820f31dc2944494faace364af6014e9a',
      locatorHash: '9626a87c29272b5b7d287619b3470080a1b494296a78adc555e6cee66c0a5ff2',
      starHash: '41a199a616e56a2858c71c72eac0efbe904cad50368089788dba0438e3b549f3',
    },
    {
      id: 99251, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '712a5556ab86238e1f558492dae64932c5d5b30a1b01865001cd0a559e3f8528',
      connectionHash: '14f37006decc4066d8d4b49e5963f4a15cc49272df16ae3938e7353ac228b61a',
      skillHash: '622e75d50e61c05e847e24c657d5f5eb27543a569ca9966eb2cc16297a690bc2',
      locatorHash: '34fb13050f4b816fb069aec18c427843f2e104fbe5a7842edff8cc695022cd8f',
      starHash: '9da908f55ae269de78cb6197f06e12fd401e83f95efb8b6aaf89fabc6dd75bd7',
    },
    {
      id: 99252, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '395e0d3589081f89bd8f72431a30f3e9467b99e3f569140215c89a29c17d39f5',
      connectionHash: '8362bdb227e79db9a7ebc63dcee83fc961efae6e1fa0662d4c0a0e3a7e92caf4',
      skillHash: '1600f8f5d89b349bd4d043816b10ba669c25381b4ec91ad1ebcecbf9bc227bae',
      locatorHash: '5cab204eb728ee6837abcf0271ead9b0d86ff79bb3d08b3bdef59790374108f8',
      starHash: '59c9a0066b1321b64615f9cd2e53751dd8a4db9b91978ae78f1d3a3f93db6231',
    },
    {
      id: 99253, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'a351a1edbd39012f59e1381b006f62ede81dd0e9a33cc93a22ddba7f2d9e019c',
      connectionHash: '6eda59b02f6d52529d26fbb1d2dfc301bd3b11fc424807401c7cf436a1d75f8e',
      skillHash: '8eec72f4e9560ac8fc9fb56cdbd7396913dc0278b7f073861c5765e6550be79c',
      locatorHash: '7f96fbf36598b9cbf0bc9f28742dff0337bad2fcbfff98e09627998df69f2577',
      starHash: '2c598b97c6eb3697824d54708a205b0b27d31bebafa4519428e8b3ecf083501d',
    },
    {
      id: 99254, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '67c0e2087efc92d19153d383ee3acbf7afac064728a96304bac20411ea1a1ab9',
      connectionHash: '03fb069e30a170f72eb5aa839c511cdf665a6a8fee68c56f49d1b82211004024',
      skillHash: 'f2b6e0b875e84bc99acc876812af6eef85203916e1ad91b008898f31246a8040',
      locatorHash: '107a9560d6dd533ec8a671ef91327228cd89326a42604748f75d5c4ccab6f114',
      starHash: '5b8d00a5f464d2493b80261d425fd87de96e2d125f8043071967056d6a0ab684',
    },
    {
      id: 99255, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'f20e6dad770e79f9442f367fde3843736fd4f39874213eec39ea855172aafa03',
      connectionHash: 'bfb045d07c978f3042a5494c4fbf9b765657faaae40b5e0eb0d1b9309fdfbf8c',
      skillHash: '68505d1631aed9178e856f6bb98ab8e554ec0330ad578570df51120d16e2aa48',
      locatorHash: '40bf6825ab878928f33fff5307bba88bac3c27143c98f239cf102e765ad8a0f7',
      starHash: 'a8895aafeea2a73daf81b9c07fa0e3f94e76f10df0404d746caff1d6b80b7b21',
    },
    {
      id: 99256, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'd120ff9cc4c5604120d6de20d101a76dfb992bd39a38aeef4c0bc9d628875965',
      connectionHash: 'da41dde9441fe23b7a5b7371a1e648dff2978964759944f03211006cebcb1411',
      skillHash: 'df6c700357939e4b336f66cc589e3d94f8ea8c04724e57944275dea7fe7fafb0',
      locatorHash: '973d9a1d1c487d61b9e6ece160b604cf4466020176a43cf5427ff208fe3eb246',
      starHash: '23849f87f5e2898d290df5ed37240510e7e251f871022853a0018aa953addd7e',
    },
    {
      id: 99257, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'e1c32f550a7818a308a9b5bfac1f691c21e1529351bc089990afc4bf2b90d55e',
      connectionHash: '49d86eb428785c814802bcf08305c8a41c54c6eb660fcf4e81806189aea31edf',
      skillHash: 'cff174c55e65a46342b4284beb97023171d4142b37f68e2650fa4400ba92e933',
      locatorHash: 'bf9c7f868480748027f5f963cfc52f139d68c99dd2578a8087934dab6d327bc7',
      starHash: '131bfd568c22d958b25f3d03cb64ebf303a5d6b8f5916008ee4656e36fd23965',
    },
    {
      id: 99258, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'd6f8e0a21f9dd1838ae90e7b483b6bbee9161356504ea61c018a5f82e67978ca',
      connectionHash: '195af8805d82acda032f281d9d947e341be6031ddc2bca9eb95290a1391b6928',
      skillHash: '4ced6d5e73bbfff11003f0da832d68fdd2c2fa88215613e7885fae89db18fea6',
      locatorHash: '874a93fad7a3c2e083685f1d0fd86bc2d288c0124f9a8220b3b2c87402765cd4',
      starHash: 'b11c6966ac72642b544f32b48591ba97f3d9762764681834d777dfc21788dfd5',
    },
    {
      id: 99259, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '844eb7e5ef100c56ab2314258150f60bfba1dea1d6ee0fd09c52f688d9e0ae06',
      connectionHash: '10d67cefa2bd2dd20277879d84af6c4b2a49134c1b9dd5dfef1eaad32fe92c5c',
      skillHash: '81c392516074546fc039f864d81e734ac38c938d71cef4d372bff26da7f1fd89',
      locatorHash: '7bed17f49f22666ffbfe6eadbb6820f4690f211d7795b603d4e874804c27f8db',
      starHash: '9c354a3a692918450e9b4d75a3783c62636ffc44e57e90fb9e2761a49accebf0',
    },
    {
      id: 99260, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '67d432f560e9e916e7ff28ba440b61bc88585465bb65437efaafd410c53e6787',
      connectionHash: '1a4cde168c1195391641f593e2f39418f5fa851120d625596402b1ba3cc4738f',
      skillHash: 'b1c9194ee3f3839ce5b19d3e991da6a9ff588b6bd0c62b3a2f172e2d09415023',
      locatorHash: '75088dafcec481aec5a3fea9ae7732bab1471be2922f1ed2ca4bb5586c4788a4',
      starHash: '67c1cca8262d6824a84028ccb73751decaaf90f13ac6d2195aa2ebde04fa8229',
    },
    {
      id: 99261, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'fb1256510e66c7853b6a9f62171feef3c81c89e6d25b32c234acf98b2cc61a59',
      connectionHash: '5260f904fe4dd44bf64d128a8db979866429bc9a1ffbc4ed2e543d901c89f8ab',
      skillHash: '7e73a4d214d039152dbe6c3895b24eabecf7a06223ea4460419f794d3bbaa38b',
      locatorHash: '9d75860e58c30982b685aef8a150df2cf8ddf3af85d0dafa96d84d76948e2116',
      starHash: '30ff46fde31a9ff91679bc3e4a2aeba352475f222b9d70da500b0c30e24023d5',
    },
    {
      id: 99262, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'ebccc106acd18599ba3b2dd4f5d3d5b0dc69173e5f56161370ae1e098cf25ca2',
      connectionHash: 'f3c77cabdd3d390f0dfcc98fb7a883bf75fc17cf816b93f38c2537bf9fca6568',
      skillHash: '02fdb8f0c85aac18f66f4cc1bd9e7db65109d5e93d21ea38186d9810cb6d0ff9',
      locatorHash: 'ea9ba529896dde8bf0ec87408f90592244ea1c99289be11b983278d491100403',
      starHash: 'f690971a99f2a3d1b0f87c55ab37356a46b910fa6e619549d875a112b6fa51bf',
    },
    {
      id: 99263, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '5f3cd41398b7e944d931d857aa87abbdeda346e0df3c2387cc60e9327cbcbec4',
      connectionHash: '905e84667b81ef81cd53b59b473666b670837dcb72574e497835ab4c9b84e9c5',
      skillHash: 'eca50d6285d287a5097a582b042e1c4b22d16441c473fa21ac4e6e34eea9528c',
      locatorHash: 'b2cb32521f497db5663d33a6afa2fc65a332b0f4d30bb6a8e14c99a3bd8c0b34',
      starHash: 'e8edfe376729e9393f8ecf4b2e2dcca94d5037b559a4a08b1fc67c9083a925c5',
    },
    {
      id: 99264, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '72946151cd8e6bf4aaf1ae9f7d6f4883480acb17fd6af955b22f496f43ff4e54',
      connectionHash: 'dd921097f7ca8c56df94800bbf6e8c33ba139129fa0a5aa3b592a6870d4e0dbd',
      skillHash: '1522c8d715a5cee8dd09a650afdbc4be9685b46c1d14cdee43d256cad0ed751e',
      locatorHash: '6dae5a45cf8e898211093359cb6adb1d3c74f7740e5035596dbcf5e221354fbc',
      starHash: '39469e5242d37b779c883451d359c95e9bcbc38f6205a9e7098735530c6deaed',
    },
    {
      id: 99265, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '5d04cde9bd5bafcc8b649d5dfe4d65ab445b37fe0332120faba50878a33b5f3d',
      connectionHash: 'b8847b6291657be5f5ab336c7712fc788475ee4f4d330883295fe691e36b1cad',
      skillHash: '987a9df9b9eab4d575779cde01f64fbd80f42482c9fab49af91378c7c4e4c622',
      locatorHash: 'dfb772d697939bff2c98cbfa3fc7a866f7600f9f7175e9a190663ed9cea9de1b',
      starHash: 'a5f92cdacc68b3e2e555f7e6aa28c7aaaee2bce8a7d72bdb207b9afb0a4c3784',
    },
    {
      id: 99266, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '2dc98630447770a9d4ad5a2c07216225b32fdec210216839dc37fbcf8ac79d2d',
      connectionHash: 'e47d16de118df2224d2570fa802f67c19dcf772b160e2d8c0ffb79ed31b3510d',
      skillHash: '169f91706998d3d7a024309a80f5cf5c9db4437bbebccd2fe795efafdfd6cc3c',
      locatorHash: '0b8bbed034f596fde5675ee1726176e33ad2213be624bf3b09264590037313da',
      starHash: '326a798ad8530d4e0037b36690b86bfc6d3d4a8b9de65669e98e3c8af696f7ee',
    },
    {
      id: 99267, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'afdc437e4af782967b15571106dc93806d9d56aedbea24b72686068f8d86d354',
      connectionHash: 'c15812f3ce7e51aaf53c029185fea8067940cb08e80f27b32fe31f40c99cf8ec',
      skillHash: '172a29dd55cbe9c76a732bbbbce3e9a493262d95f9ef0f92e00a3c4fe948e1e1',
      locatorHash: '544cf6513712b5f7960d2d60e09602295f8e3c9e188994993da1b4c918a5e861',
      starHash: 'ed880cc13b13c4593aa441e59421ecdd2601f4b2ccc0193b0f4ec6bb08aaf1a9',
    },
    {
      id: 99268, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '01c9b986938b1ca4b28632f6359ad1b14d5b1959fc396ac9ba389f72402780f5',
      connectionHash: '6f69099efac426a6a4f34c3f69b9201981bc9f5ee9000b954abecc18df840eb1',
      skillHash: '7c65d0a5534f7f61eb7cd80583984844472ea3280dba1987285c8d5fde38b2c0',
      locatorHash: '247623f6a8e8b19e4b223ee953086bc369161d466ec7f27149c08c9ba1d949a3',
      starHash: '0df69e8449a5318df0d250829c76dfae77899b0b7c0bccd35b694dbdd4775b41',
    },
    {
      id: 99269, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '44d94061944561247f59db55a449bfec168bfb9e7a9f9751de65f4c22b48be07',
      connectionHash: '9639bccc53c827bd9e7edf28c9eff1ddbe2486f37a8f7fc4e1aeb91dbeab0f67',
      skillHash: '0d2a22b2833c74351df98f7a0b2f1e0ba565a627bf3f94daee704e85a0d047f2',
      locatorHash: 'b60c4ff22c914bba9ca7e2f9402f67a4c5052f3aeee3cc3f0e75519511f3f72e',
      starHash: 'ff003a203e9e3d23bfe2c8d0f70b90837fca2eeeea66ea2f2e33d64ef6befc84',
    },
    {
      id: 99270, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '972b0f2fe8255daa57a5a6bfd266abffa433b1d96a8801a80bfdba3052d8532f',
      connectionHash: '0801fd78cbc3a70e5ea4eda80b01fbb473ca628aade8eb29061112fcea76ec7e',
      skillHash: 'dca17d6e36a4ca5919593a1182d162f8cbaaa9a9bf8e1fad5eacf6da3c1ca3e7',
      locatorHash: '73126faa3f96bd2c55a14c6a1d503e1fd116691c2905d9fdbf301c05a6adeb1c',
      starHash: 'd82cf6e690e225bc836783cc508ed2d9c5f4451de696f734a394c5badbb0dd5c',
    },
    {
      id: 99271, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '555ebfcb64c32827f486062a2a1c3453ec402a69898177753eb8ba4777673ccd',
      connectionHash: '6b7b246b4cbc305fcba8a33b4d31f25b9dc8b8396399cc60dc765d5c1a04c241',
      skillHash: '3229fdb001d8e57c21dd4e9814d35ea4e60341cca250bb09caea841c05f61f61',
      locatorHash: 'eae13b6f45705e9170c5f232933d4140755f9c400a512dbf61bece0b78a2a916',
      starHash: '72562718542a3e30a9200d969b851cf0dd380bda6cf22471d1547599b9baf54f',
    },
  ],
};
const internalNinth = {
  evidence: 'evidence/source/hero-talent-star-skills-internal-99272-99287.v1.json',
  heroes: [
    {
      id: 99272, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'a90c09a97f3076ac403db1ca83d3c786dcbf5f2decbeef7de350b2ddcafb86e7',
      connectionHash: 'b193555da621ad358617307232ddd06f5cd5f803293a09a5c2b370c1c933b837',
      skillHash: 'f27571b2a0f0c679bd4c67d0728934a85a85256ade14e0f6bb2493a1acf61551',
      locatorHash: 'eca81ef4e02f034822545c0bfece06d084663a2fd51a052638b421c09bfebc9c',
      starHash: '5d931c377a40b4b42096ca3d0842cea0de9476f4a2f905d83d0b40265c2bbc60',
    },
    {
      id: 99273, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: 'b002e357c6c9813f205df5c4b4a5bf0a7d43d0a0aa46f48cfbe7335137a90475',
      connectionHash: '704b455d5d602e08e01c9915bd742b9848cf5d22fddb62e6a4755749f0117af2',
      skillHash: '857c01bbc5529e10f5bca579bfe0200c672bede753d9573ec337d86577989f57',
      locatorHash: '185bac5cb389820780a18e301270b751c7f972461314eb3234440f3094c003e4',
      starHash: '701ed446ec3922affd63ad372c46a559483274e9ee3ed6d3d9b9e130a863b167',
    },
    {
      id: 99274, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '65284354df181f052af4f7ff6d40d7f97330d1a1864c6b601904eb8da5553063',
      connectionHash: '1cb52c0014cb1793e8fa0caec0c113dcac848cd80af72ae85d1b3c6cf7077a77',
      skillHash: '3dfeacc5c26260334e956aeb973e76590117b88f3261da641ad1464cc602311f',
      locatorHash: '9274c042cce7c607d61d0995c9ba08c8a5e8aa3509f3fbcfbfe383514af8e167',
      starHash: 'c8f35597648de9de6eb4c761bc6a476f841f4eb387c2dff2504c01448842bfc8',
    },
    {
      id: 99275, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '0d143b84727a48efefc29ea3f071f753854601dd4d93a7c94b4b3b62e45f74c1',
      connectionHash: 'ea80a8b7c679271fd6df3b1ebcd6ffaaaf4d0f7e593cf1eb3d72c18a95d94919',
      skillHash: 'ecd8b20ca8b0d1f4176490bd54dfc385ce21487e57bae51278315fc2317ef582',
      locatorHash: '79a5e7f38044df1bff3e2fac98dc945dccbd833d0b7e02a3eb2d228a7f2d1442',
      starHash: 'f85b000d24cc99792719eee019172eb41240f42d0d3554ccca1b3a10a4080f7c',
    },
    {
      id: 99276, provider: 'evidence/source/jobs/hero-job-connection-normal-99247-99276.v1.json',
      providerKind: 'normal',
      heroHash: '0d286ce98f4a68c5817115d215321a4abeec3d0a009930a143e9efd250a30eed',
      connectionHash: '7fa277f274a557279274740d9cd3061c83c6deee70b4c5d5717f61212785fbe2',
      skillHash: 'b47994fe7dfc16345c68c505467149747b7968be3796070b0533ea9527cea75c',
      locatorHash: 'c2ac00d663cdd34920cdc86384dca6ea78552e30712b3b64cfe0f2d5fdc336e7',
      starHash: '81cfd3c250cf4ed14760bfcb3aab5f46c1762ef07b3e259cf68fd9667e7c4e7b',
    },
    {
      id: 99277, provider: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
      providerKind: 'normal',
      heroHash: 'b30760622d265f6cba8275af1b8424477d318a80935ffa4afa42711c0fe293b6',
      connectionHash: 'b5954342311bc9cab838230c96dd475baff8958e4f6c6ffff2f9bc737747834a',
      skillHash: '7f52c2df41269b4c72edf86092d8b616ba1d70372586344533c290b1f6aa34f8',
      locatorHash: '19853383a2a4112a874cb1ee6964590ecbe39db1be89c82b2b221b61fd4dd506',
      starHash: '05e405c883be9cdfb1076ca9649d9b2e826203d68fcb6903612440c2db5dab28',
    },
    {
      id: 99278, provider: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
      providerKind: 'normal',
      heroHash: '203888c755c41fad2f203edd0d258b2285735e6a3e206db77fe1c4052649af09',
      connectionHash: 'b4f6ae209d770ea4b14d671b5ee9d0e7fcaa0156abb7d2468cacfd98f84a0cbc',
      skillHash: '58af35909198bc9fa88e28160fe23e9146b60924c1ac0e3147cd089548b76a1a',
      locatorHash: '3584b0bb507fdc612d6edd1c930476a13b6b29dce8040928568f25060f349185',
      starHash: '3863eb51e9a956f0b360b17e29f5923007b135aa38765f3ce8ef23566ddf7bcd',
    },
    {
      id: 99279, provider: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
      providerKind: 'normal',
      heroHash: 'a823e743b951acc6666325d9d4d6ac6881ff4c3de6a19ceed1320827034d41ab',
      connectionHash: 'e33655483a217efe032ca8ea5591d453dd86e758534e2cf063520c013e641af5',
      skillHash: 'f5e3ff7f98f82db61ade46f88e907cfa47c822547686fe5f819cfc0346344b95',
      locatorHash: '709d6749646a99810ce8627fc2048d4913e2171aa52c4741c8924b4747fe6377',
      starHash: '9faab205a0db1749641a2f0e33af7d3905a9c8479bea6338fe6dcb359fa670a1',
    },
    {
      id: 99280, provider: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
      providerKind: 'normal',
      heroHash: '9e5b9262e7f31251ddf4882f9d29cc33ea91c4dc8f23b466eebc789edf0cfa00',
      connectionHash: 'da49d5606fe7ef2efc3ae523aa9324cc5446c4a4beda4eec16104a1070cb4aaa',
      skillHash: '291ce47f0729f5e5d0990dee621bb8af0af201b9b95979ab003499a6983034de',
      locatorHash: 'eedabd47a2917dd2391d4985d74ba91d5f881572aba96e2957bb5ed83345b63a',
      starHash: '1c7672bfb92940cf2f7cc19a9387ea86838c456157e215db56fd94808445ef33',
    },
    {
      id: 99281, provider: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
      providerKind: 'normal',
      heroHash: '5d33b8e8cf85aec804ef8e292c012565a2bb89c44156414bb217e1c7cd5bb736',
      connectionHash: '799df3c1fa03100e73a6969a744db5f33ed0428ae6096e168650b9848c9b3ae8',
      skillHash: '47aca09b92c7705c9a94bf888755aeeffd6332fa4acc15897cc136abb87ab996',
      locatorHash: '68854c7025db0e47b229a68247dc3f624284486067e6713094b3aee2de04ef3d',
      starHash: '3d05cb3d661111b510e5bb04aa18cbda8d835baf0ff6613d9ec3e8fc279f84ab',
    },
    {
      id: 99282, provider: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
      providerKind: 'normal',
      heroHash: 'dc0e167f84024984f804370c381d7cf95897d85a74fd3e2a97dd722f418ac05d',
      connectionHash: '911461bd3c93eef8f59687a4c19e4462c1943abc719ad4a490eedaa02b9d7c4c',
      skillHash: '287f35331ddf38cd8b73f8c5dbc3801a1f6b02d04c5b29565eb7fa4761d2b836',
      locatorHash: '4cad6c2702c407d775159b9ba787d629322c325dd333c059d7648161e4b245a3',
      starHash: 'e84893cfc6b9df05de74e44002b7086a30fd777b1635c98129e61a5494f82a08',
    },
    {
      id: 99283, provider: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
      providerKind: 'normal',
      heroHash: 'be4c4e024b85706a8c2b9da28394bb23979b5681577f6cf4a16e6d6b0ec0a37d',
      connectionHash: '1d07a1d1150e63d008c30d636f6e5a5314f8fb2f37998189ff1c159173885b5c',
      skillHash: 'd5f45dd6e0dbb34a2f11ae391c48ba82ce24444ba557b99f56de5ffc9677fa40',
      locatorHash: 'e7fbbd81ba18615e8a6730e3cf3535386ee8721edf8c727e40ad1312aa6c7d2a',
      starHash: '87c842441e597de5cc695507bda3c063db0ce52539c50cab1579d1577352d343',
    },
    {
      id: 99284, provider: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
      providerKind: 'normal',
      heroHash: '80ab6304ae5497f5f440b381dcce13c179ee3e8fd85bca8257d6cb2811eb90c1',
      connectionHash: '84b86dd56f497aa20fd07933adc0ec4f66fedde35793c39ec97fd17876e0c5a3',
      skillHash: '6339f865aeb86973de6573af40f7713f2dcc47c4073557932e0190b0323001ae',
      locatorHash: '6398715d07183167daed862f27b9d671688589998f5932f90f602ed1da98d993',
      starHash: '9cd2e7aee75b20c5910dc0e94239f350bd6aad13877a0b8a5e59fcfd2afbc470',
    },
    {
      id: 99285, provider: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
      providerKind: 'normal',
      heroHash: 'ee7766411c85e4a7dd40a4be7d49f3cf5e5e97e17961c76c552f16c15c829b4c',
      connectionHash: '6f6370c084f3716f880a0b4ba5e4781310b507659db5f9d73e6b1d2fc7da78d1',
      skillHash: 'fcbda7e9dd9b7130f3f75b2383586f8712f360934651dbf92b0b1eae9fdee42d',
      locatorHash: '0b6a3fa0bac3b17a402e419dd4804b18f3e1d51657c8a1ef05e7da1e92c9c44f',
      starHash: '704ee1a6c0a181b5cc98e39805d1f9515962cbf83d79e84334e5639b08148316',
    },
    {
      id: 99286, provider: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
      providerKind: 'normal',
      heroHash: '22108778d6ab3d971edaa2dae0c5d1384ae7f244e0d529d1a00b3d70275e0237',
      connectionHash: '5f164cbc0a9509fd4db1e1f1b938ab21e3e2d6cf90d2a6388c5cb8c7d795462c',
      skillHash: 'aa34512bf93aa25dafe833082c4765bf3d72e90ebdf3c27c1482fa96142e0592',
      locatorHash: 'a9f735e72466de053ab4658aeac67371dfe74622f2c9d79847362fc740c76d3a',
      starHash: 'b9146a6d2aafb001688af1c365d9dc596c0924881a6669d5bb52bb62102542fd',
    },
    {
      id: 99287, provider: 'evidence/source/jobs/hero-job-connection-normal-99277-99287.v1.json',
      providerKind: 'normal',
      heroHash: 'c4d949d690f83fd45d806c99e109480ee99aeea20a3acce014435ff7355f1a8b',
      connectionHash: '0cdfe94fd9a422ba85170b96e20e9cc52813ccb2e15298029d094f10cbcaf0fd',
      skillHash: 'bdd93a8d5b89d89fa88a1ebc383607ba2b7d8dcfc53ef9c1694dc447b487651f',
      locatorHash: '167c519f217b20352e04eb0fd9affaa18ba2ff5a4862af215e49f44e55b5a80e',
      starHash: 'c6ca323aaa611e3ddf819592dabd4251b7570d2af23fbd04010a6e6f30b1413b',
    },
  ],
};
const internalRanford = {
  evidence: 'evidence/source/hero-talent-star-skills-internal-53.v1.json',
  heroes: [
    {
      id: 53, provider: 'evidence/source/jobs/hero-job-connection-expansion.v1.json',
      heroHash: 'd4e3d34c98a607ff7455aa1334bb73f4627a5ea2c1217d88471919fc52cf10b1',
      connectionHash: '3ddcaf93c6c6368bb9bfec41ac86b7201d3653de182cdd4137b51015807fa922',
      skillHash: 'ecfbe8a2deb5ee9221bc587fef9b4c5ec6b01dff255e46122658a4585c5d1543',
      locatorHash: 'a7951a002e0d096eed0872943bcd45231defd23a53157dc5f350c4911b4fc3a1',
      starHash: '65c9f6a773a2063ca285cec7edacc604e1d30f7ad51f817b7f17e5017d127f73',
    },
  ],
};
const internalPackets = [internalPilot, internalNext, internalThird, internalFourth, internalFifth, internalSixth, internalSeventh, internalEighth, internalNinth, internalRanford];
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

async function ranfordNormalPresentation(root, presentation, jobs) {
  const spPath = 'evidence/source/jobs/hero-sp-job-relation.v1.json';
  const spProvider = await readJson(root, spPath);
  const spRows = spProvider.records.filter(row => row.heroId === 53);
  check(spRows.length === 1 && spRows[0].spJobConnectionId === 536 && spRows[0].spJobId === 426,
    'RELATION', 'SP provider attribution differs for Hero 53');

  const locator = spPath + '#heroId=53';
  const relations = jobs.records.filter(row => row.heroId === 53 && (row.jobId === 426 || row.provenance === locator));
  check(relations.length === 1 && relations[0].jobId === 426 && relations[0].provenance === locator,
    'RELATION', 'SP Job attribution differs for Hero 53');

  const displayed = presentation.filter(row => row.connectionId === 536 || row.jobId === 426);
  check(displayed.length === 1 && displayed[0].connectionId === 536 && displayed[0].jobId === 426
    && displayed[0].sourceField === 'JobConnection_ID', 'RELATION', 'SP presentation attribution differs for Hero 53');
  return presentation.filter(row => row !== displayed[0]);
}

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
      if (id === 53) presentation = await ranfordNormalPresentation(root, presentation, jobs);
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
