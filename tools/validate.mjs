import { validateHeroNameEngInternal } from './validate-hero-name-eng-internal.mjs';
import { remainingRarityEvidencePath, remainingRarityIds, validateRemainingRarityOwner } from './hero-99197-and-forty-rarity-contract.mjs';
import { subsetRarityEvidencePath, subsetRarityIds, validateSubsetRarityOwner } from './hero-twenty-and-thirty-one-subset-rarity-contract.mjs';
import { thirtyRarityEvidencePath, thirtyRarityIds, validateThirtyRarityOwner } from './hero-minimal-detail-thirty-batch-contract.mjs';
import { tenRarityEvidencePath, tenRarityIds, validateTenRarityOwner } from './hero-minimal-detail-ten-batch-contract.mjs';
import { batchRarityEvidencePath, batchRarityHeroIds, validateBatchRarityOwner } from './hero-minimal-detail-batch-contract.mjs';
import { readLanceGoldSource } from './hero-16-integrated-publication-contract.mjs';
import { generateOrdinarySkills, ordinaryPublic, ordinaryPublicV2, ordinaryPublicV3, ordinaryPublicV4, ordinaryPublicV5, validateOrdinaryPublic } from './hero-16-ordinary-skills-publication-contract.mjs';
import { validateHero15CanonicalPopulation } from './hero-full-detail-population-migration-contract.mjs';
import { validateFromRoot as validateHero15SoldierInternal } from './validate-hero-15-soldier-internal.mjs';
import { loadAndValidateSoldierBfAttackDistances } from './validate-soldier-bf-attack-distances.mjs';
import { loadAndValidateSoldierMoveTypes } from './validate-soldier-move-types.mjs';
import { validateFromRoot as validateHero15AwakeningInternal } from './validate-hero-15-awakening-internal.mjs';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { renderGenerated, renderGeneralSsrEquipment } from './generate.mjs';
import { validateHeroIndex } from './validate-hero-index.mjs';
import { validateHeroPortraitSelection } from './validate-hero-portrait-selection.mjs';
import { loadAndValidateHeroJobLevelRawStats } from './validate-hero-job-level-raw-stats.mjs';
import { validateHero15JobAdvancementFromRoot } from './validate-hero15-job-advancement.mjs';
import { validateHeroFinalJobArmyIdFromRoot } from './validate-hero-final-job-army-id.mjs';
import { validateSkinGenerated } from './validate-skin-generated.mjs';
import { validateHero15SkillReferences } from './validate-hero15-skill-references.mjs';
import { validateHero15SkillDetailInternal } from './hero-15-skill-detail-internal.mjs';
import { validateHero15FetterReferences } from './validate-hero15-fetter-references.mjs';
import { validateHero15HeartFetterRawConditions } from './validate-hero15-heart-fetter-raw-conditions.mjs';
import { validateHero15FetterRawDetails } from './validate-hero15-fetter-raw-details.mjs';
import { validateHero15HeartFetterRawDetails } from './validate-hero15-heart-fetter-raw-details.mjs';
import { validateHero15FetterMaterialRelations } from './validate-hero15-fetter-material-relations.mjs';
import { validateHero15FetterSkillReferences } from './validate-hero15-fetter-skill-references.mjs';
import { validateHero15FetterConditionTypeReferences } from './validate-hero15-fetter-condition-type-references.mjs';
import { validateHero15FetterRewardTypeReferences } from './validate-hero15-fetter-reward-type-references.mjs';
import { validateHero15FetterInternal } from './hero-15-fetter-internal.mjs';
import { validateHero15CastingLawTemplateReferences } from './validate-hero15-casting-law-template-references.mjs';
import { validateCastingLawTemplateRawDetails } from './validate-casting-law-template-raw-details.mjs';
import { validateCastingLawTemplateLevelReferences } from './validate-casting-law-template-level-references.mjs';
import { validateCastingLawLevelUpMaterialReferences } from './validate-casting-law-levelup-material-references.mjs';
import { validateCastingLawLevelUpRawDetails } from './validate-casting-law-levelup-raw-details.mjs';
import { validateCastingLawLevelUpPreviousLevelReferences } from './validate-casting-law-levelup-previous-level-references.mjs';
import { validateCastingLawLevelUpPropertyRawDetails } from './validate-casting-law-levelup-property-raw-details.mjs';
import { validateHero15AwakeningReferences } from './validate-hero15-awakening-references.mjs';
import { validateAwakeningLevelRawDetails } from './validate-awakening-level-raw-details.mjs';
import { validateGeneralSsrPublication } from './validate-general-ssr-equipment-publication.mjs';
import { loadAndValidateGeneralSsrEquipmentLv50Stats } from './validate-general-ssr-equipment-lv50-stats.mjs';
import { loadAndValidateGeneralSsrEquipmentRestrictions } from './validate-general-ssr-equipment-restrictions.mjs';
import { loadAndValidateGeneralSsrEquipmentClassification } from './validate-general-ssr-equipment-classification.mjs';
import { loadAndValidateExclusiveEquipmentLv50Stats } from './validate-exclusive-equipment-lv50-stats.mjs';
import { loadAndValidateExclusiveEquipmentRestrictions } from './validate-exclusive-equipment-restrictions.mjs';
import { validateHero15TalentDecision, HERO_15_TALENT_PUBLICATION_PATH, HERO_15_TALENT_PUBLIC_PATH, validateHero15TalentPublic } from './hero-15-talent-publication-contract.mjs';
import { FULL_DETAIL_PORTRAIT_PROJECTION_CONTRACT, validateFullDetailPortraitProjection } from './full-detail-portrait-projection-contract.mjs';
import { validateFullDetailPublicPopulation } from './full-detail-public-population-contract.mjs';

const root = process.cwd();
await validateHeroNameEngInternal(root);
const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
const exactKeys = (value, expected, label) => {
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  if (JSON.stringify(actual) !== JSON.stringify(wanted)) {
    throw new Error(`${label} fields were ${actual.join(',')}; expected ${wanted.join(',')}`);
  }
};
const check = (condition, message) => { if (!condition) throw new Error(message); };
const hero15TalentDecision = validateHero15TalentDecision(await readJson(HERO_15_TALENT_PUBLICATION_PATH));

const jobLocalization = await readJson('canonical/job-localizations-ko.v1.json');
const heroLocalization = await readJson('canonical/hero-localizations-ko.v1.json');
const canonical = await readJson('canonical/heroes.v1.json');
const fullDetailPublicationDecision = await readJson('docs/decisions/hero-index-publication.v1.json');
const heroIdentities = await readJson('canonical/hero-identities.v1.json');
const exclusiveRelations = await readJson('canonical/hero-exclusive-equipment-relations.v1.json');
const exclusiveLocalizations = await readJson('canonical/exclusive-equipment-localizations-ko.v1.json');
const heroRarities = await readJson('canonical/hero-rarities.v1.json');
const factionIdentities = await readJson('canonical/faction-identities.v1.json');
const heroFactionRelations = await readJson('canonical/hero-faction-relations.v1.json');
const factionLocalizations = await readJson('canonical/faction-localizations-ko.v1.json');
const productionLocalizations = await readJson('canonical/production-localizations-ko.v1.json');
const productionIdentities = await readJson('canonical/production-identities.v1.json');
const heroProductionRelations = await readJson('canonical/hero-production-relations.v1.json');
const talentRelations = await readJson('canonical/hero-talent-star-skills.v1.json');
const talentLocalizations = await readJson('canonical/hero-talent-localizations-ko.v1.json');
const skills = await readJson('canonical/skills.v1.json');
const heroJobLevelRawStats = await readJson('canonical/hero-job-level-raw-stats.v1.json');
const heroRarityEvidence = await readJson('evidence/source/hero-rarity.v1.json');
const hero15RarityEvidence = await readJson('evidence/source/hero-rarity-hero15-inherited.v1.json');
const heroInfoRarityRecords = await readJson('evidence/source/configdata/ConfigDataHeroInfo.records-rarity.v1.json');
const rankInfo = await readJson('evidence/source/configdata/ConfigDataRankInfo.json');
exactKeys(canonical, ['schemaVersion', 'sourceScope', 'records'], 'canonical');
check(canonical.schemaVersion === 1, 'unsupported canonical schemaVersion');
check(canonical.sourceScope === 'CN ConfigData snapshot 2026-09-02', 'canonical source scope drift');
const expected = new Map([[5, 'Chris'], [6, 'Leon'], [8, 'Lana']]);
const expectedExpansion = new Map([[28, 'Zalrahda'], [32, 'EmmaLink'], [52, 'Angelina'], [53, 'Ranford']]);
const expectedPresentation = new Map([[1, 'Matthew'], [3, 'Grenier'], [10, 'Ledin'], [25, 'Altemuller']]);
const expectedBatch2 = new Map([[12, 'Elwin'], [55, 'Landius']]);
const expectedHero13 = new Map([[13, 'Hein']]);
const expectedBatch3 = new Map([[27, 'Dehault'], [67, 'Omega']]);
const expectedHero14 = new Map([[14, 'Sherry']]);
const expectedHero11 = new Map([[11, 'Nurm']]);
const expectedHero7 = new Map([[7, 'Bernhardt']]);
const expectedHero26 = new Map([[26, 'Luna']]);
const expectedHero60 = new Map([[60, 'Sigma']]);
const expectedHero4 = new Map([[4, 'Aimeeda']]);
const expectedBatch5 = new Map([[9, 'Bozel'], [29, 'Tialice'], [33, 'Freya'], [37, 'Zillagod'], [40, 'Rune'], [56, 'Rachel'], [89, 'Yulia']]);
const migrationDecision = await readJson('docs/decisions/hero-full-detail-population-migration.v1.json');
const candidate = await readJson('docs/decisions/hero-15-full-detail-record-field-candidate.v1.json');
const allowPopulationExtension = validateHero15CanonicalPopulation(canonical, migrationDecision, candidate.record);

const rarityTargets = [5, 6, 8, 28, 32, 52, 53, ...[1, 3, 4, 7, 9, 10, 11, 12, 13, 14, 25, 26, 27, 29, 33, 37, 40, 55, 56, 60, 67, 89]];
const independentlyAdmittedRarityTargets = [15];
const directRarityTargets = [5, 6, 8, 28, 32, 52, 53];
const inheritedRarityTargets = [1, 3, 4, 7, 9, 10, 11, 12, 13, 14, 25, 26, 27, 29, 33, 37, 40, 55, 56, 60, 67, 89];
const inheritedRarityEvidence = await readJson('evidence/source/hero-rarity-inherited-records.v1.json');
check(hero15RarityEvidence.schemaVersion === 1 && hero15RarityEvidence.claimType === 'hero-rarity'
  && hero15RarityEvidence.evidenceClass === 'B'
  && JSON.stringify(hero15RarityEvidence.scope?.heroIds) === JSON.stringify(independentlyAdmittedRarityTargets),
'Hero 15 independent rarity evidence scope drift');
check(hero15RarityEvidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
  && hero15RarityEvidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
  && hero15RarityEvidence.source?.tree === '08e1e6c2773730e60b258940e31494f68d65f86a'
  && hero15RarityEvidence.source?.configDataSubtree === 'b18983f60cb054c2e6e094d64cdb98979211d7fc'
  && hero15RarityEvidence.source?.path === 'data/configdata/ConfigDataHeroInfo.json'
  && hero15RarityEvidence.source?.blobSha1 === '728daab3370f0c7779449663ea02e638677944d4'
  && hero15RarityEvidence.source?.recordLocator === 'ConfigDataHeroInfo#ID=15/Rank'
  && hero15RarityEvidence.source?.sourceField === 'Rank', 'Hero 15 inherited rarity Source pin or locator drift');
check(hero15RarityEvidence.legacyValidation?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
  && hero15RarityEvidence.legacyValidation?.commit === '57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff'
  && hero15RarityEvidence.legacyValidation?.path === 'data/validation/hero-page-stage5-5-2-rarity.v1.json'
  && hero15RarityEvidence.legacyValidation?.blobSha1 === 'a572b97addde3a70a2fc4b08758819eef3b10866'
  && hero15RarityEvidence.legacyValidation?.status === 'PASS'
  && hero15RarityEvidence.legacyValidation?.recordLocator === 'data/validation/hero-page-stage5-5-2-rarity.v1.json#heroes[heroId=15]'
  && hero15RarityEvidence.legacyValidation?.scope?.includes('267 canonical Heroes')
  && hero15RarityEvidence.legacyValidation?.analyzer?.path === 'scripts/analyze_hero_rarity.cjs'
  && hero15RarityEvidence.legacyValidation?.analyzer?.blobSha1 === '29fd399b427b60d4093e75c000c1b7a57de30bb7'
  && hero15RarityEvidence.legacyValidation?.analyzer?.identityJoin === 'Legacy canonical heroId -> ConfigDataHeroInfo.ID'
  && hero15RarityEvidence.legacyValidation?.analyzer?.valueRead === 'ConfigDataHeroInfo.Rank'
  && hero15RarityEvidence.rankDefinition?.path === 'data/configdata/ConfigDataRankInfo.json'
  && hero15RarityEvidence.rankDefinition?.blobSha1 === 'c8a5bb9ece5e3d2869075da68c98f5e3e88f3c0b'
  && hero15RarityEvidence.rankDefinition?.recordLocator === 'ConfigDataRankInfo#ID=4/Desc'
  && hero15RarityEvidence.rankDefinition?.value === 'SSR', 'Hero 15 inherited rarity validation or Rank definition chain drift');
check(hero15RarityEvidence.sourceContinuity?.lastHeroInfoContentChange?.commit === '7af1ac562aa3a0c340c42fde2e4a0f588ff82e03'
  && hero15RarityEvidence.sourceContinuity?.validationArtifactRecorded?.commits?.includes('1eb857f3d971fca07d9cb172725ac5bfe369dfe7')
  && hero15RarityEvidence.sourceContinuity?.validationArtifactRecorded?.commits?.includes('5de42abb8ea9f68b645bc7395a7eb8f6bc49199b')
  && hero15RarityEvidence.sourceContinuity?.pinnedSnapshot?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
  && hero15RarityEvidence.sourceContinuity?.pinnedSnapshot?.date === '2026-09-02T01:45:21Z'
  && hero15RarityEvidence.sourceContinuity?.pinnedSnapshot?.heroInfoBlobSha1 === '728daab3370f0c7779449663ea02e638677944d4'
  && hero15RarityEvidence.sourceContinuity?.nextHeroInfoPathChange?.commit === 'd57b5afc8147ba607e9d7d4826521d76895ab15c',
'Hero 15 inherited rarity Source continuity chain drift');
check(hero15RarityEvidence.records?.length === 1 && hero15RarityEvidence.records[0]?.heroId === 15
  && hero15RarityEvidence.records[0]?.rank === 4 && hero15RarityEvidence.records[0]?.rarity === 'SSR'
  && hero15RarityEvidence.records[0]?.evidenceClass === 'B'
  && hero15RarityEvidence.records[0]?.sourceLocator === 'data/configdata/ConfigDataHeroInfo.json#[ID=15].Rank'
  && hero15RarityEvidence.records[0]?.validationLocator === 'data/validation/hero-page-stage5-5-2-rarity.v1.json#heroes[heroId=15].rank'
  && hero15RarityEvidence.transformation === 'ConfigDataHeroInfo.Rank=4 -> RankInfo.ID=4/Desc=SSR; Star remains a separate star-count field.'
  && hero15RarityEvidence.canonical === false && hero15RarityEvidence.generated === false
  && hero15RarityEvidence.productionRuntimeDependency === false, 'Hero 15 inherited rarity Claim or boundary drift');
check(heroRarityEvidence.schemaVersion === 1 && heroRarityEvidence.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c', 'Hero rarity source snapshot pin drift');
check(heroRarityEvidence.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
  && heroRarityEvidence.source?.commitTree === '08e1e6c2773730e60b258940e31494f68d65f86a'
  && heroRarityEvidence.source?.configDataSubtree === 'b18983f60cb054c2e6e094d64cdb98979211d7fc', 'Hero rarity source tree locator drift');
check(heroRarityEvidence.sourceFiles?.heroInfo?.blobSha1 === '728daab3370f0c7779449663ea02e638677944d4'
  && heroRarityEvidence.sourceFiles?.rankInfo?.blobSha1 === 'c8a5bb9ece5e3d2869075da68c98f5e3e88f3c0b', 'Hero rarity source file anchors drift');
check(heroRarityEvidence.priorValidatedClaim?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
  && heroRarityEvidence.priorValidatedClaim?.commit === '57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff'
  && heroRarityEvidence.priorValidatedClaim?.validationBlobSha1 === 'a572b97addde3a70a2fc4b08758819eef3b10866'
  && heroRarityEvidence.priorValidatedClaim?.analysisScriptPath === 'scripts/analyze_hero_rarity.cjs'
  && heroRarityEvidence.priorValidatedClaim?.analysisScriptBlobSha1 === '29fd399b427b60d4093e75c000c1b7a57de30bb7'
  && heroRarityEvidence.priorValidatedClaim?.status === 'PASS', 'inherited Hero rarity claim anchor drift');
check(heroRarityEvidence.claims?.heroRank?.class === 'mixed'
  && heroRarityEvidence.claims?.heroRank?.directClass === 'A'
  && heroRarityEvidence.claims?.heroRank?.inheritedClass === 'B'
  && heroRarityEvidence.claims?.rankLabel?.class === 'A'
  && heroRarityEvidence.claims?.rankMeaning?.class === 'B'
  && heroRarityEvidence.canonical === false && heroRarityEvidence.generated === false
  && heroRarityEvidence.productionRuntimeDependency === false, 'Hero rarity evidence claim classes or boundary drift');
check(JSON.stringify(heroRarityEvidence.selection?.heroIds) === JSON.stringify(rarityTargets), 'Hero rarity selection scope drift');
check(JSON.stringify(heroRarityEvidence.records.map((record) => record.heroId)) === JSON.stringify(rarityTargets), 'Hero rarity evidence target scope drift');
check(JSON.stringify(heroInfoRarityRecords.map((record) => record.ID)) === JSON.stringify(directRarityTargets), 'preserved direct Hero rarity source record IDs drift');
for (const record of heroInfoRarityRecords) {
  exactKeys(record, ['ID', 'Rank'], `preserved Hero rarity source record ${record.ID}`);
  check(Number.isSafeInteger(record.ID) && Number.isSafeInteger(record.Rank), `malformed direct Hero rarity source record ${record.ID}`);
}
check(JSON.stringify(inheritedRarityEvidence.records.map((record) => record.heroId)) === JSON.stringify(inheritedRarityTargets), 'inherited Hero rarity source IDs drift');
check(inheritedRarityEvidence.sourceContinuity?.heroInfoLastContentChangeBeforePinnedSnapshot?.commit === '7af1ac562aa3a0c340c42fde2e4a0f588ff82e03'
  && inheritedRarityEvidence.sourceContinuity?.validationArtifactHistory?.commits?.includes('5de42abb8ea9f68b645bc7395a7eb8f6bc49199b')
  && inheritedRarityEvidence.sourceContinuity?.pinnedSnapshot?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
  && inheritedRarityEvidence.sourceContinuity?.pinnedSnapshot?.heroInfoBlobSha1 === '728daab3370f0c7779449663ea02e638677944d4'
  && inheritedRarityEvidence.sourceContinuity?.nextHeroInfoPathChange?.commit === 'd57b5afc8147ba607e9d7d4826521d76895ab15c',
  'inherited Hero rarity source continuity anchor drift');
check(inheritedRarityEvidence.rawSource?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
  && inheritedRarityEvidence.rawSource?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
  && inheritedRarityEvidence.rawSource?.path === 'data/configdata/ConfigDataHeroInfo.json'
  && inheritedRarityEvidence.rawSource?.blobSha1 === '728daab3370f0c7779449663ea02e638677944d4'
  && inheritedRarityEvidence.inheritance?.existingNewRepositoryAnchor === 'evidence/source/hero-rarity.v1.json#priorValidatedClaim',
  'inherited Hero rarity raw source anchor drift');
check(inheritedRarityEvidence.validation?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
  && inheritedRarityEvidence.validation?.commit === '57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff'
  && inheritedRarityEvidence.validation?.path === 'data/validation/hero-page-stage5-5-2-rarity.v1.json'
  && inheritedRarityEvidence.validation?.blobSha1 === 'a572b97addde3a70a2fc4b08758819eef3b10866'
  && inheritedRarityEvidence.validation?.status === 'PASS'
  && inheritedRarityEvidence.validation?.canonicalHeroCount === 267
  && inheritedRarityEvidence.validation?.mappedHeroCount === 267
  && inheritedRarityEvidence.validation?.analyzer?.path === 'scripts/analyze_hero_rarity.cjs'
  && inheritedRarityEvidence.validation?.analyzer?.blobSha1 === '29fd399b427b60d4093e75c000c1b7a57de30bb7'
  && inheritedRarityEvidence.inheritance?.evidenceClass === 'B'
  && inheritedRarityEvidence.inheritance?.rawHeroInfoReparsedInThisRun === false
  && inheritedRarityEvidence.canonical === false && inheritedRarityEvidence.generated === false
  && inheritedRarityEvidence.productionRuntimeDependency === false, 'inherited Hero rarity provenance contract drift');
const inheritedRankById = new Map();
for (const record of inheritedRarityEvidence.records) {
  exactKeys(record, ['heroId', 'rank', 'rarity', 'evidenceClass', 'validationRecord'], `inherited Hero rarity record ${record.heroId}`);
  check(Number.isSafeInteger(record.heroId) && Number.isSafeInteger(record.rank)
    && typeof record.rarity === 'string' && record.evidenceClass === 'B'
    && record.validationRecord === `data/validation/hero-page-stage5-5-2-rarity.v1.json#heroes[heroId=${record.heroId}].rank`,
  `malformed inherited Hero rarity record ${record.heroId}`);
  if (inheritedRankById.has(record.heroId)) throw new Error(`duplicate inherited Hero rarity record ${record.heroId}`);
  inheritedRankById.set(record.heroId, record);
}
const hero16RarityPath = 'evidence/source/hero-rarity-hero16.v1.json';
const lance = await readJson(hero16RarityPath);
check(lance.schemaVersion === 1 && lance.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
  && lance.source.commit === heroRarityEvidence.source.commit && lance.source.path === 'data/configdata/ConfigDataHeroInfo.json'
  && lance.source.blobSha1 === heroRarityEvidence.sourceFiles.heroInfo.blobSha1 && lance.source.pointer === '/15'
  && lance.record?.ID === 16 && lance.record.Rank === 3
  && lance.rankDefinition?.path === 'data/configdata/ConfigDataRankInfo.json'
  && lance.rankDefinition.blobSha1 === heroRarityEvidence.sourceFiles.rankInfo.blobSha1
  && lance.rankDefinition.pointer === '/3' && lance.rankDefinition.ID === rankInfo[3].ID
  && lance.rankDefinition.Desc === rankInfo[3].Desc && rankInfo[3].ID === 3 && rankInfo[3].Desc === 'SR'
  && heroIdentities.records.some(row => row.heroId === 16), 'Hero 16 rarity source or endpoint mismatch');
validateSubsetRarityOwner(await readJson(subsetRarityEvidencePath), rankInfo, heroIdentities, heroRarities);
validateRemainingRarityOwner(await readJson(remainingRarityEvidencePath), rankInfo, heroIdentities, heroRarities);
// HeroInfo ID, observed zero-based source row and numeric Rank in the pinned CN snapshot.
const indexOnlyRaritySource = [
  [19, 18, 2], [22, 21, 2], [23, 22, 2], [24, 23, 2],
  [41, 40, 2], [42, 41, 2], [43, 42, 2], [44, 43, 2],
  [45, 44, 2], [47, 46, 2], [48, 47, 2], [69, 67, 4],
  [70, 68, 4], [71, 69, 4], [72, 70, 4], [73, 71, 3],
  [74, 72, 3], [75, 73, 4], [76, 74, 4], [77, 75, 3],
  [78, 76, 3], [79, 77, 4], [80, 78, 4], [81, 79, 3],
  [82, 80, 4], [83, 81, 4], [84, 82, 4], [85, 83, 4],
  [86, 84, 3], [131, 125, 3], [132, 126, 4], [133, 127, 4],
  [134, 128, 4], [135, 129, 4], [136, 130, 4], [137, 131, 4],
  [138, 132, 4], [139, 133, 3], [140, 134, 4], [141, 135, 4],
  [142, 136, 3], [143, 137, 4], [144, 138, 4], [145, 139, 3],
  [146, 140, 4], [147, 141, 4], [148, 142, 3], [99194, 176, 4],
  [99195, 177, 4], [99196, 178, 4],
];
const remainingIndexOnlyRaritySource = [
  [99200, 182, 4], [99201, 183, 4], [99202, 184, 4], [99209, 191, 4],
  [99210, 192, 4], [99211, 193, 4], [99222, 204, 4], [99223, 205, 4],
  [99224, 206, 4], [99232, 214, 6], [99235, 217, 4], [99236, 218, 4],
  [99237, 219, 4], [99242, 224, 6], [99245, 227, 4], [99246, 228, 4],
  [99247, 229, 4], [99248, 230, 4], [99251, 233, 6], [99256, 238, 4],
  [99257, 239, 4], [99258, 240, 4], [99260, 242, 4], [99261, 243, 4],
  [99262, 244, 4], [99263, 245, 4], [99264, 246, 6], [99265, 247, 4],
  [99266, 248, 4], [99267, 249, 4], [99268, 250, 4], [99269, 251, 4],
  [99270, 252, 4], [99271, 253, 4], [99272, 254, 4], [99273, 255, 4],
  [99274, 256, 4], [99275, 257, 4], [99276, 258, 4], [99277, 259, 4],
  [99278, 260, 4], [99279, 261, 4], [99280, 262, 4], [99281, 263, 6],
  [99282, 264, 4], [99283, 265, 4], [99284, 266, 4], [99285, 267, 4],
  [99286, 268, 4], [99287, 269, 4],
];
const indexOnlyClaims = new Map();
async function validateIndexOnlyExcerpt(batch, source, labels) {
  const path = `evidence/source/hero-rarity-index-only-batch-${batch}.v1.json`;
  const evidence = await readJson(path);
  check(evidence.schemaVersion === 1 && evidence.sourceScope === 'CN ConfigData snapshot 2026-09-02'
    && evidence.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && evidence.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && evidence.heroInfo?.path === 'data/configdata/ConfigDataHeroInfo.json'
    && evidence.heroInfo.blobSha1 === '728daab3370f0c7779449663ea02e638677944d4' && evidence.heroInfo.bytes === 16894185
    && evidence.rankInfo?.path === 'data/configdata/ConfigDataRankInfo.json'
    && evidence.rankInfo.blobSha1 === 'c8a5bb9ece5e3d2869075da68c98f5e3e88f3c0b' && evidence.rankInfo.bytes === 261,
    `Index-only rarity batch ${batch} pinned source metadata mismatch`);
  const definitions = evidence.rankInfo.definitions;
  check(definitions.length === labels.length, 'Index-only rarity RankInfo definition count mismatch');
  for (const [i, [rankId, label]] of labels.entries()) {
    const def = definitions[i];
    check(def.ID === rankId && def.Desc === label && def.idLocator === `#/${rankId}/ID` && def.labelLocator === `#/${rankId}/Desc`
      && rankInfo[rankId]?.ID === rankId && rankInfo[rankId]?.Desc === label, `Index-only rarity RankInfo definition mismatch for Rank ${rankId}`);
  }
  check(evidence.records.length === source.length, 'Index-only rarity excerpt count mismatch');
  for (const [i, [heroId, rawIndex, rank]] of source.entries()) {
    const row = evidence.records[i];
    check(!indexOnlyClaims.has(row.ID), `Index-only rarity excerpt duplicate Hero ${row.ID} at position ${i}, expected ${heroId}`);
    check(row.ID === heroId && heroIdentities.records.some(hero => hero.heroId === heroId), `Index-only rarity excerpt identity mismatch for Hero ${heroId}`);
    check(row.idLocator === `#/${rawIndex}/ID` && row.rankLocator === `#/${rawIndex}/Rank`, `Index-only rarity source locator mismatch for Hero ${heroId}`);
    check(row.Rank === rank, `Index-only rarity Hero ${heroId} source Rank expected ${rank}, actual ${row.Rank}`);
    indexOnlyClaims.set(heroId, {
      rank, label: rankInfo[rank].Desc, rankLocator: `${path}#/records/${i}/Rank`,
      labelLocator: `evidence/source/configdata/ConfigDataRankInfo.json#/${rank}/Desc`,
    });
  }
}
await validateIndexOnlyExcerpt(1, indexOnlyRaritySource, [[2, 'R'], [3, 'SR'], [4, 'SSR']]);
await validateIndexOnlyExcerpt(2, remainingIndexOnlyRaritySource, [[4, 'SSR'], [6, 'LLR']]);
const allRarityTargets = [...rarityTargets, ...independentlyAdmittedRarityTargets, 16, ...batchRarityHeroIds, ...tenRarityIds, ...thirtyRarityIds, ...subsetRarityIds, ...remainingRarityIds,
  ...indexOnlyRaritySource.map(([heroId]) => heroId), ...remainingIndexOnlyRaritySource.map(([heroId]) => heroId)];
check(heroRarities.schemaVersion === 1 && heroRarities.sourceScope === canonical.sourceScope
  && heroRarities.records.length === allRarityTargets.length, 'Hero rarity canonical scope drift');
for (const [i, heroId] of allRarityTargets.entries()) {
  const actual = heroRarities.records[i].heroId;
  check(actual === heroId, `Hero rarity canonical scope drift at position ${i}: expected Hero ${heroId}, actual ${actual}`);
}
validateBatchRarityOwner(await readJson(batchRarityEvidencePath), rankInfo, heroIdentities, heroRarities);
validateTenRarityOwner(await readJson(tenRarityEvidencePath), rankInfo, heroIdentities, heroRarities);
validateThirtyRarityOwner(await readJson(thirtyRarityEvidencePath), rankInfo, heroIdentities, heroRarities);
const heroInfoRarityById = new Map(heroInfoRarityRecords.map((record) => [record.ID, record]));
const evidenceRarityById = new Map(heroRarityEvidence.records.map((record) => [record.heroId, record]));
const independentRarityById = new Map(hero15RarityEvidence.records.map((record) => [record.heroId, record]));
check(independentRarityById.size === hero15RarityEvidence.records.length
  && JSON.stringify([...independentRarityById.keys()]) === JSON.stringify(independentlyAdmittedRarityTargets), 'Hero 15 independent rarity Claim IDs are duplicated or out of scope');
const rankLabelById = new Map(rankInfo.filter((record) => Number.isSafeInteger(record.ID)).map((record) => [record.ID, record.Desc]));
for (const rarity of heroRarities.records) {
  exactKeys(rarity, ['heroId', 'rankId', 'label', 'provenance'], `Hero ${rarity.heroId} rarity canonical`);
  const indexOnlyClaim = indexOnlyClaims.get(rarity.heroId);
  if (indexOnlyClaim) {
    exactKeys(rarity.provenance, ['rank', 'label'], `Index-only Hero ${rarity.heroId} rarity provenance`);
    check(rarity.rankId === indexOnlyClaim.rank && rarity.provenance.rank === indexOnlyClaim.rankLocator,
      `Index-only rarity Owner rank attribution mismatch for Hero ${rarity.heroId}`);
    check(rarity.label === indexOnlyClaim.label && rarity.provenance.label === indexOnlyClaim.labelLocator,
      `Index-only rarity Owner label attribution mismatch for Hero ${rarity.heroId}`);
    continue;
  }
  if (batchRarityHeroIds.includes(rarity.heroId) || tenRarityIds.includes(rarity.heroId) || thirtyRarityIds.includes(rarity.heroId) || subsetRarityIds.includes(rarity.heroId) || remainingRarityIds.includes(rarity.heroId)) continue;
  if (rarity.heroId === 16) {
    check(rarity.rankId === lance.record.Rank && rarity.label === rankLabelById.get(rarity.rankId)
      && rarity.provenance?.rank === `${hero16RarityPath}#/record/Rank`
      && rarity.provenance?.label === 'evidence/source/configdata/ConfigDataRankInfo.json#ID=3/Desc',
    'Hero 16 rarity Canonical differs from its source');
    continue;
  }
  const directSource = heroInfoRarityById.get(rarity.heroId);
  const inheritedSource = inheritedRankById.get(rarity.heroId);
  const independentSource = independentRarityById.get(rarity.heroId);
  check([directSource, inheritedSource, independentSource].filter(Boolean).length === 1, `Hero ${rarity.heroId} must have exactly one rarity source path`);
  const sourceRank = directSource ? directSource.Rank : inheritedSource ? inheritedSource.rank : independentSource.rank;
  const evidence = evidenceRarityById.get(rarity.heroId) ?? (independentSource ? {
    heroId: independentSource.heroId,
    rankId: independentSource.rank,
    label: independentSource.rarity,
    heroInfoRecord: 'evidence/source/hero-rarity-hero15-inherited.v1.json#records/heroId=15/Rank',
    rankInfoRecord: 'evidence/source/configdata/ConfigDataRankInfo.json#ID=4',
  } : undefined);
  const expectedEvidenceLocator = directSource
    ? `evidence/source/configdata/${[5, 6, 8].includes(rarity.heroId) ? 'ConfigDataHeroInfo.records-5-6-8.json' : 'ConfigDataHeroInfo.records-hero-expansion.v1.json'}#ID=${rarity.heroId}`
    : independentSource
      ? 'evidence/source/hero-rarity-hero15-inherited.v1.json#records/heroId=15/Rank'
      : `evidence/source/hero-rarity-inherited-records.v1.json#heroId=${rarity.heroId}/rank`;
  const expectedRankLocator = directSource
    ? `evidence/source/configdata/ConfigDataHeroInfo.records-rarity.v1.json#ID=${rarity.heroId}/Rank`
    : expectedEvidenceLocator;
  if (!independentSource) exactKeys(evidence, ['heroId', 'rankId', 'label', 'heroInfoRecord', 'rankInfoRecord'], `Hero ${rarity.heroId} rarity evidence`);
  check(Number.isSafeInteger(sourceRank) && sourceRank === rarity.rankId,
    `Hero ${rarity.heroId} rarity rank differs from its supported HeroInfo.Rank claim`);
  check(evidence?.rankId === sourceRank && evidence.heroInfoRecord === expectedEvidenceLocator
    && evidence.rankInfoRecord === `evidence/source/configdata/ConfigDataRankInfo.json#ID=${sourceRank}`,
    `Hero ${rarity.heroId} rarity evidence locator drift`);
  if (inheritedSource) check(inheritedSource.rarity === rankLabelById.get(sourceRank),
    `Hero ${rarity.heroId} inherited rarity label differs from RankInfo.Desc`);
  if (independentSource) check(independentSource.rarity === rankLabelById.get(sourceRank),
    `Hero ${rarity.heroId} inherited rarity label differs from RankInfo.Desc`);
  check(rankLabelById.get(sourceRank) === rarity.label && evidence.label === rarity.label,
    `Hero ${rarity.heroId} rarity label differs from RankInfo.Desc`);
  const expectedCanonicalRankLocator = independentSource
    ? 'evidence/source/hero-rarity-hero15-inherited.v1.json#records/heroId=15/Rank'
    : expectedRankLocator;
  check(rarity.provenance?.rank === expectedCanonicalRankLocator
    && rarity.provenance?.label === `evidence/source/configdata/ConfigDataRankInfo.json#ID=${sourceRank}/Desc`,
    `Hero ${rarity.heroId} rarity provenance locator drift`);
}

const heroInfoRows = await readJson('evidence/source/configdata/ConfigDataHeroInfo.records-5-6-8.json');
const heroInfoById = new Map(heroInfoRows.map((record) => [record.ID, record]));
const charRows = await readJson('evidence/source/configdata/ConfigDataCharImageInfo.records-5-6-8.json');
const charById = new Map(charRows.map((record) => [record.ID, record]));
const expansionHeroInfoRows = await readJson('evidence/source/configdata/ConfigDataHeroInfo.records-hero-expansion.v1.json');
const expansionHeroInfoById = new Map(expansionHeroInfoRows.map((record) => [record.ID, record]));
const expansionCharRows = await readJson('evidence/source/configdata/ConfigDataCharImageInfo.records-hero-expansion.v1.json');
const expansionCharById = new Map(expansionCharRows.records.map((record) => [record.ID, record]));
const portraits = await readJson('evidence/source/portraits/hero-portrait-slice.v1.json');
const portraitByHero = new Map(portraits.records.map((record) => [record.heroId, record]));
const expansionPortraits = await readJson('evidence/source/portraits/hero-portrait-expansion.v1.json');
const expansionPortraitByHero = new Map(expansionPortraits.records.map((record) => [record.heroId, record]));
const expansionJobConnections = await readJson('evidence/source/jobs/hero-job-connection-expansion.v1.json');
const relationOwner = await readJson('canonical/hero-job-relations.v1.json');
const spJobIdentities = await readJson('canonical/sp-job-identities.v1.json');
const spRelationEvidence = await readJson('evidence/source/jobs/hero-sp-job-relation.v1.json');
const priorPortraitEvidence = await readJson('evidence/source/portraits/hero-portrait-prior-validation.v1.json');
const jobEvidence = await readJson('evidence/source/jobs/hero-job-connection-slice.v1.json');
const connectionRows = await readJson('evidence/source/configdata/ConfigDataJobConnectionInfo.records-hero-5-6-8.json');
const jobRows = await readJson('evidence/source/configdata/ConfigDataJobInfo.records-hero-5-6-8.json');
const connectionById = new Map(connectionRows.map((record) => [record.ID, record]));
const jobById = new Map(jobRows.map((record) => [record.ID, record]));
check(portraits.canonical === false && portraits.generated === false, 'portrait evidence must remain source evidence');
check(portraits.productionRuntimeDependency === false, 'evidence metadata must not become a runtime dependency');
check(portraits.scope.krDisplayName === 'C_DEFERRED' && portraits.scope.rankToRarity === 'C_DEFERRED', 'portrait evidence claim scope drift');
check(portraits.admissionBasis.contradictions.length === 0, 'unresolved contradiction exists in the admitted slice scope');
check(priorPortraitEvidence.canonical === false && priorPortraitEvidence.generated === false && priorPortraitEvidence.productionRuntimeDependency === false, 'surviving portrait support must remain non-runtime evidence');
check(priorPortraitEvidence.predecessor.repository === portraits.admissionBasis.priorValidation.repository, 'surviving portrait evidence repository locator drift');
check(priorPortraitEvidence.predecessor.commit === portraits.admissionBasis.priorValidation.commit, 'surviving portrait evidence commit locator drift');
check(priorPortraitEvidence.predecessor.validation.sourceTrace.gitBlobSha1 === portraits.admissionBasis.priorValidation.sourceTrace.gitBlobSha1, 'surviving source-trace locator drift');
check(priorPortraitEvidence.predecessor.validation.artworkValidation.gitBlobSha1 === portraits.admissionBasis.priorValidation.artworkValidation.gitBlobSha1, 'surviving artwork-validation locator drift');
check(priorPortraitEvidence.predecessor.sourceRecords.heroInfo.gitBlobSha1 === portraits.sourceRecords.heroInfo.sourceGitBlobSha1, 'surviving HeroInfo source locator drift');
check(priorPortraitEvidence.predecessor.sourceRecords.charImageInfo.gitBlobSha1 === portraits.sourceRecords.charImageInfo.sourceGitBlobSha1, 'surviving CharImageInfo source locator drift');
check(portraits.sourceRecords.charImageInfo.sourceGitBlobSha1 === '397afb3e76c0fe4f3e424c04ba68459ff48d74c5', 'CharImageInfo source locator drift');
check(portraits.sourceRecords.charImageInfo.sourceSha256 === '3a412fa72f8e4626bc5a723b8bede6a5b0f9032711bc3922f4234ea322b8582a', 'CharImageInfo source hash drift');
check(portraits.extraction.procedure.scriptGitBlobSha1 === 'a13be98a59dadcfc95e2287c138ff56e76b86518', 'extraction procedure locator drift');
check(priorPortraitEvidence.extraction.script.gitBlobSha1 === portraits.extraction.procedure.scriptGitBlobSha1, 'surviving extraction procedure locator drift');
check(priorPortraitEvidence.extraction.clientBuild.installVersion === portraits.extraction.clientBuild.installVersion, 'surviving client-build locator drift');
check(priorPortraitEvidence.extraction.clientBuild.packageBytes === portraits.extraction.clientBuild.packageBytes, 'surviving client-package size locator drift');
check(priorPortraitEvidence.records.length === 3, 'surviving portrait evidence must cover the selected slice only');
check(jobEvidence.canonical === false && jobEvidence.generated === false && jobEvidence.productionRuntimeDependency === false, 'Job relation evidence must remain source-only');
check(jobEvidence.sourceScope === canonical.sourceScope, 'Job relation evidence scope differs from canonical snapshot');
check(jobEvidence.claims.heroFieldToConnectionId.class === 'B' && jobEvidence.claims.connectionJobIdToJobInfoId.class === 'B' && jobEvidence.claims.selectedRecordsExist.class === 'A', 'Job relation evidence classes drift');
check(jobEvidence.limitations.some((item) => item.includes('not confirmed to match this exact snapshot')), 'Job relation version limitation must remain explicit');
check(connectionRows.length === 18 && jobRows.length === 18, 'preserved Job relation source subsets must contain exactly the 18 selected rows');
check(jobEvidence.records.length === 18, 'Job relation evidence manifest must cover exactly the selected relation rows');
const admittedPairs = new Set();
const expectedByHero = new Map([[5, 6], [6, 6], [8, 6]]);
const expectedPairs = new Map([
  [5, [817, 806, 807, 803, 812, 813]],
  [6, [301, 303, 302, 202, 307, 306]],
  [8, [701, 805, 702, 703, 810, 706]],
]);

for (const record of canonical.records.filter((item) => expected.has(item.id))) {
  exactKeys(record, ['id', 'nameEng', 'portrait', 'jobConnections', 'provenance'], `Hero ${record.id}`);
  exactKeys(record.provenance, ['identity', 'nameEng', 'portrait', 'jobConnections'], `Hero ${record.id} provenance`);
  check(expected.get(record.id) === record.nameEng, `Hero ${record.id} Name_Eng differs from admitted expected value`);
  const sourceHero = heroInfoById.get(record.id);
  check(sourceHero, `missing HeroInfo source record ${record.id}`);
  check(sourceHero.Name_Eng === record.nameEng, `Hero ${record.id} Name_Eng differs from raw source`);
  check(record.provenance.identity.includes(`#ID=${record.id}`), `Hero ${record.id} identity provenance locator missing`);
  check(record.provenance.nameEng.includes(`#ID=${record.id}/Name_Eng`), `Hero ${record.id} Name_Eng provenance locator missing`);
  check(record.provenance.jobConnections === `evidence/source/jobs/hero-job-connection-slice.v1.json#heroId=${record.id}`, `Hero ${record.id} Job relation evidence locator missing`);

  const portrait = portraitByHero.get(record.id);
  check(portrait, `missing portrait evidence record ${record.id}`);
  check(portrait.charImageIdClass === 'A', `Hero ${record.id} P1 raw CharImage_ID must remain A`);
  check(portrait.relationClass === 'B' && portrait.heroPaintingRoleClass === 'B' && portrait.sourceAssetClass === 'B' && portrait.reproducibilityClass === 'B', `Hero ${record.id} P2–P5 must remain B`);
  const survivingPortrait = priorPortraitEvidence.records.find((item) => item.heroId === record.id);
  check(survivingPortrait, `missing surviving portrait support record ${record.id}`);
  check(survivingPortrait.charImageId === portrait.charImageId && survivingPortrait.heroPainting === portrait.heroPainting, `Hero ${record.id} surviving source-record locator mismatch`);
  check(survivingPortrait.bundle.name === portrait.bundleName, `Hero ${record.id} surviving bundle locator mismatch`);
  check(survivingPortrait.objectGraph.prefabPathId === portrait.prefabPathId && survivingPortrait.objectGraph.spritePathId === portrait.spritePathId && survivingPortrait.objectGraph.texturePathId === portrait.texturePathId, `Hero ${record.id} surviving object-path locator mismatch`);
  check(survivingPortrait.extractedPng.sha256 === portrait.extractedSourcePng.sha256 && survivingPortrait.extractedPng.bytes === portrait.extractedSourcePng.bytes, `Hero ${record.id} surviving extracted-image integrity locator mismatch`);
  const bundleEvidence = priorPortraitEvidence.extraction.bundles[portrait.bundleName];
  check(bundleEvidence && bundleEvidence.sha256 === survivingPortrait.bundle.sha256 && bundleEvidence.bundleBytes === survivingPortrait.bundle.bytes, `Hero ${record.id} surviving bundle integrity locator mismatch`);
  check(sourceHero.CharImage_ID === portrait.charImageId, `Hero ${record.id} raw CharImage_ID does not match its source evidence value`);
  const charImage = charById.get(sourceHero.CharImage_ID);
  check(charImage, `CharImageInfo foreign-key lookup unresolved for Hero ${record.id}`);
  check(charImage.HeroPainting === portrait.heroPainting, `Hero ${record.id} HeroPainting differs from preserved source row`);
  check(record.provenance.portrait.endsWith(`#heroId=${record.id}`), `Hero ${record.id} portrait provenance locator missing`);
  check(record.portrait === portrait.extractedSourcePng.path, `Hero ${record.id} canonical portrait path differs from evidence`);
  const sourceFields = new Map([[sourceHero.JobConnection_ID, 'JobConnection_ID'], ...sourceHero.UseableJobConnections_ID.map((connectionId) => [connectionId, 'UseableJobConnections_ID'])]);
  check(record.jobConnections.length === expectedByHero.get(record.id), `Hero ${record.id} must have exactly the selected six Job connection records`);
  check(JSON.stringify(record.jobConnections.map((item) => item.jobId)) === JSON.stringify(expectedPairs.get(record.id)), `Hero ${record.id} Job relation pairs changed from the admitted slice`);
  const sourceIds = [sourceHero.JobConnection_ID, ...sourceHero.UseableJobConnections_ID];
  check(JSON.stringify(record.jobConnections.map((item) => item.connectionId)) === JSON.stringify(sourceIds), `Hero ${record.id} Job connection IDs must follow the explicit raw HeroInfo fields in stored source order`);
  for (const relation of record.jobConnections) {
    exactKeys(relation, ['connectionId', 'jobId', 'sourceField'], `Hero ${record.id} Job relation`);
    check(relation.sourceField === sourceFields.get(relation.connectionId), `Hero ${record.id} relation sourceField differs from raw HeroInfo`);
    const key = `${record.id}:${relation.connectionId}`;
    check(!admittedPairs.has(key), `duplicate Hero connection pair ${key}`);
    admittedPairs.add(key);
    const sourceRelation = connectionById.get(relation.connectionId);
    check(sourceRelation, `missing preserved JobConnectionInfo.ID ${relation.connectionId}`);
    check(sourceRelation.Job_ID === relation.jobId, `Hero ${record.id} connection ${relation.connectionId} Job_ID differs from canonical target`);
    check(jobById.has(relation.jobId), `missing preserved JobInfo.ID ${relation.jobId}`);
    const manifestRow = jobEvidence.records.find((item) => item.heroId === record.id && item.connectionId === relation.connectionId);
    check(manifestRow && manifestRow.jobId === relation.jobId && manifestRow.sourceField === relation.sourceField, `Hero ${record.id} relation evidence locator mismatch for connection ${relation.connectionId}`);
  }
  check(/^assets\/portraits\/hero-(5|6|8)\.png$/.test(record.portrait), `Hero ${record.id} portrait path outside slice asset scope`);
  check(/^[-]?\d+$/.test(portrait.prefabPathId) && /^[-]?\d+$/.test(portrait.spritePathId) && /^[-]?\d+$/.test(portrait.texturePathId), `Hero ${record.id} Unity path IDs must be exact decimal strings`);
  const assetPath = resolve(root, record.portrait);
  check(assetPath.startsWith(`${root}${sep}`), `Hero ${record.id} portrait path escapes repository`);
  const bytes = await readFile(assetPath);
  const digest = createHash('sha256').update(bytes).digest('hex');
  check(bytes.length === portrait.extractedSourcePng.bytes, `Hero ${record.id} portrait byte length mismatch`);
  check(digest === portrait.extractedSourcePng.sha256, `Hero ${record.id} portrait SHA-256 mismatch`);
  check(portrait.extractedSourcePng.width > 0 && portrait.extractedSourcePng.height > 0, `Hero ${record.id} portrait dimensions invalid`);
  check(JSON.stringify(survivingPortrait.extractedPng.dimensions) === JSON.stringify([portrait.extractedSourcePng.width, portrait.extractedSourcePng.height]), `Hero ${record.id} surviving image dimensions locator mismatch`);
}

for (const record of canonical.records.filter((item) => expectedExpansion.has(item.id))) {
  exactKeys(record, ['id', 'nameEng', 'portrait', 'jobConnections', 'provenance'], `Hero ${record.id}`);
  exactKeys(record.provenance, ['identity', 'nameEng', 'portrait', 'jobConnections'], `Hero ${record.id} provenance`);
  check(expectedExpansion.get(record.id) === record.nameEng, `Hero ${record.id} Name_Eng differs from admitted expected value`);
  const sourceHero = expansionHeroInfoById.get(record.id);
  check(sourceHero && sourceHero.Name_Eng === record.nameEng, `Hero ${record.id} Name_Eng differs from preserved expansion source`);
  check(record.provenance.identity === `evidence/source/configdata/ConfigDataHeroInfo.records-hero-expansion.v1.json#ID=${record.id}`, `Hero ${record.id} identity provenance locator mismatch`);
  check(record.provenance.nameEng === `evidence/source/configdata/ConfigDataHeroInfo.records-hero-expansion.v1.json#ID=${record.id}/Name_Eng`, `Hero ${record.id} Name_Eng provenance locator mismatch`);
  const portrait = expansionPortraitByHero.get(record.id);
  check(portrait && sourceHero.CharImage_ID === portrait.charImageId, `Hero ${record.id} portrait evidence linkage mismatch`);
  const charImage = expansionCharById.get(sourceHero.CharImage_ID);
  check(charImage && charImage.HeroPainting === portrait.heroPainting, `Hero ${record.id} CharImageInfo HeroPainting mismatch`);
  check(record.provenance.portrait === `evidence/source/portraits/hero-portrait-expansion.v1.json#heroId=${record.id}`, `Hero ${record.id} portrait provenance locator mismatch`);
  check(record.portrait === portrait.extractedSourcePng.path, `Hero ${record.id} canonical portrait path differs from admitted evidence`);
  const assetPath = resolve(root, record.portrait);
  const bytes = await readFile(assetPath);
  check(bytes.length === portrait.extractedSourcePng.bytes, `Hero ${record.id} portrait byte length mismatch`);
  check(createHash('sha256').update(bytes).digest('hex') === portrait.extractedSourcePng.sha256, `Hero ${record.id} portrait SHA-256 mismatch`);
  const expectedConnections = expansionJobConnections.records.filter((row) => row.heroId === record.id).map((row) => ({ connectionId: row.connectionId, jobId: row.jobId, sourceField: row.sourceField }));
  if (record.id === 53) {
    const spRelation = spRelationEvidence.records.find((row) => row.heroId === 53);
    check(spRelation && spRelation.spJobConnectionId === 536 && spRelation.spJobId === 426, 'Hero 53 SP presentation relation source locator drift');
    expectedConnections.push({ connectionId: spRelation.spJobConnectionId, jobId: spRelation.spJobId, sourceField: 'JobConnection_ID' });
  }
  check(JSON.stringify(record.jobConnections) === JSON.stringify(expectedConnections), `Hero ${record.id} Job connection presentation differs from current evidence owners`);
  const expectedRelationPairs = relationOwner.records.filter((row) => row.heroId === record.id).map((row) => row.jobId).sort((a, b) => a - b);
  const actualRelationPairs = record.jobConnections.map((row) => row.jobId).sort((a, b) => a - b);
  check(JSON.stringify(actualRelationPairs) === JSON.stringify(expectedRelationPairs), `Hero ${record.id} presented Job IDs differ from current relation canonical`);
  const expectedJobProvenance = record.id === 53 ? 'canonical/hero-job-relations.v1.json#heroId=53' : `evidence/source/jobs/hero-job-connection-expansion.v1.json#heroId=${record.id}`;
  check(record.provenance.jobConnections === expectedJobProvenance, `Hero ${record.id} Job relation provenance locator mismatch`);
}

const presentationHeroRows = await readJson('evidence/source/configdata/ConfigDataHeroInfo.records-presentation-1-3-10-25.v1.json');
const allPortraitSelection = await readJson('evidence/source/portraits/hero-portrait-selection.v1.json');
const presentationConnectionRows = await readJson('evidence/source/configdata/ConfigDataJobConnectionInfo.records-presentation-1-3-10-25.v1.json');
const presentationJobRows = await readJson('evidence/source/configdata/ConfigDataJobInfo.records-presentation-1-3-10-25.v1.json');
const presentationJobEvidence = await readJson('evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json');
check(JSON.stringify(presentationHeroRows.map((row) => row.ID)) === '[1,3,10,25]', 'presentation source HeroInfo population drift');
check(JSON.stringify(presentationJobEvidence.selection.heroIds) === '[1,3,10,25]' && presentationJobEvidence.canonical === false && presentationJobEvidence.generated === false, 'presentation relation evidence scope/authority drift');
check(presentationJobEvidence.claims.heroFieldToConnectionId.class === 'B' && presentationJobEvidence.claims.connectionJobIdToJobInfoId.class === 'B' && presentationJobEvidence.claims.selectedRecordsExist.class === 'A', 'presentation relation evidence classes drift');
const presentationSourceById = new Map(presentationHeroRows.map((row) => [row.ID, row]));
const presentationConnectionById = new Map(presentationConnectionRows.map((row) => [row.ID, row]));
const presentationJobById = new Map(presentationJobRows.map((row) => [row.ID, row]));
const presentationEvidenceById = new Map(presentationJobEvidence.records.map((row) => [`${row.heroId}:${row.connectionId}`, row]));
const presentationPortraitById = new Map(allPortraitSelection.records.map((row) => [row.heroId, row]));
for (const heroId of expectedPresentation.keys()) {
  const record = canonical.records.find((row) => row.id === heroId);
  const source = presentationSourceById.get(heroId);
  const portrait = presentationPortraitById.get(heroId);
  check(record && source && portrait && heroIdentities.records.some((row) => row.heroId === heroId), `Hero ${heroId} Presentation source/identity/portrait missing`);
  check(record.nameEng === source.Name_Eng && record.provenance.identity.includes(`#ID=${heroId}`) && record.provenance.nameEng.includes(`#ID=${heroId}/Name_Eng`), `Hero ${heroId} identity source mismatch`);
  check(record.portrait === `assets/portraits/hero-${heroId}.png` && portrait.extractedSourcePng.path === record.portrait, `Hero ${heroId} portrait locator mismatch`);
  const bytes = await readFile(resolve(root, record.portrait));
  check(bytes.length === portrait.extractedSourcePng.bytes && createHash('sha256').update(bytes).digest('hex') === portrait.extractedSourcePng.sha256, `Hero ${heroId} portrait bytes mismatch`);
  const refs = [{ connectionId: source.JobConnection_ID, jobId: presentationConnectionById.get(source.JobConnection_ID)?.Job_ID, sourceField: 'JobConnection_ID' }, ...source.UseableJobConnections_ID.map((connectionId) => ({ connectionId, jobId: presentationConnectionById.get(connectionId)?.Job_ID, sourceField: 'UseableJobConnections_ID' }))];
  check(JSON.stringify(record.jobConnections) === JSON.stringify(refs), `Hero ${heroId} job references differ from explicit HeroInfo source fields`);
  for (const ref of refs) {
    const ev = presentationEvidenceById.get(`${heroId}:${ref.connectionId}`);
    check(presentationJobById.has(ref.jobId) && ev?.jobId === ref.jobId && ev.sourceField === ref.sourceField, `Hero ${heroId} Job relation evidence mismatch at connection ${ref.connectionId}`);
  }
  check(record.provenance.jobConnections === `evidence/source/jobs/hero-job-connection-presentation-1-3-10-25.v1.json#heroId=${heroId}`, `Hero ${heroId} relation provenance mismatch`);
}
const batch2Jobs = await readJson('evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json');
check(batch2Jobs.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide' && batch2Jobs.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c', 'batch 2 Job source pin drift');
check(batch2Jobs.sourceFiles?.['ConfigDataHeroInfo.json']?.gitBlob === '728daab3370f0c7779449663ea02e638677944d4'
  && batch2Jobs.sourceFiles?.['ConfigDataJobConnectionInfo.json']?.gitBlob === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
  && batch2Jobs.sourceFiles?.['ConfigDataJobInfo.json']?.gitBlob === '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133', 'batch 2 Job source blob drift');
check(JSON.stringify(batch2Jobs.selection.heroIds) === '[12,55]' && batch2Jobs.claimClasses?.heroFieldToConnectionId === 'B'
  && batch2Jobs.claimClasses?.connectionJobIdToJobInfoId === 'B' && batch2Jobs.claimClasses?.selectedRecordsExist === 'A'
  && batch2Jobs.canonical === false && batch2Jobs.generated === false && batch2Jobs.productionRuntimeDependency === false, 'batch 2 Job evidence scope/class drift');
const batch2CanonicalIds = [12,55];
const batch2HeroById = new Map(batch2Jobs.inspectedSourceRows.heroInfo.map((row) => [row.ID,row]));
const batch2ConnectionById = new Map(batch2Jobs.inspectedSourceRows.jobConnectionInfo.map((row) => [row.ID,row]));
const batch2JobById = new Map(batch2Jobs.inspectedSourceRows.jobInfo.map((row) => [row.ID,row]));
const batch2EvidenceByKey = new Map(batch2Jobs.records.map((row) => [`${row.heroId}:${row.connectionId}`,row]));
const batch2PortraitById = new Map(allPortraitSelection.records.map((row) => [row.heroId,row]));
for (const heroId of batch2CanonicalIds) {
  const source = batch2HeroById.get(heroId); const record = canonical.records.find((row) => row.id === heroId);
  const portrait = batch2PortraitById.get(heroId);
  check(expectedBatch2.get(heroId) === source?.Name_Eng && record?.nameEng === source.Name_Eng
    && record.provenance.nameEng === `evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json#inspectedSourceRows.heroInfo[ID=${heroId}]/Name_Eng`
    && portrait && record.portrait === `assets/portraits/hero-${heroId}.png`, `Hero ${heroId} batch 2 identity/portrait mismatch`);
  const refs = [{connectionId:source.JobConnection_ID,sourceField:'JobConnection_ID'},...source.UseableJobConnections_ID.map((connectionId)=>({connectionId,sourceField:'UseableJobConnections_ID'}))]
    .map((row)=>({connectionId:row.connectionId,jobId:batch2ConnectionById.get(row.connectionId)?.Job_ID,sourceField:row.sourceField}));
  check(JSON.stringify(record.jobConnections) === JSON.stringify(refs), `Hero ${heroId} batch 2 HeroInfo connection refs mismatch`);
  check(record.provenance.jobConnections === `evidence/source/jobs/hero-job-connection-presentation-batch-2.v1.json#heroId=${heroId}`, `Hero ${heroId} batch 2 relation provenance mismatch`);
  for(const ref of refs){ const ev=batch2EvidenceByKey.get(`${heroId}:${ref.connectionId}`); check(ev?.sourceField===ref.sourceField && ev.jobId===ref.jobId && batch2JobById.has(ref.jobId), `Hero ${heroId} batch 2 explicit Job join mismatch at ${ref.connectionId}`); }
}
const hero13Packet = await readJson('evidence/source/jobs/hero-job-connection-presentation-hero-13.v1.json');
check(hero13Packet.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide' && hero13Packet.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
  && JSON.stringify(hero13Packet.selection?.heroIds) === '[13]' && hero13Packet.claimClasses?.heroFieldToConnectionId === 'B'
  && hero13Packet.claimClasses?.connectionJobIdToJobInfoId === 'B' && hero13Packet.claimClasses?.selectedRecordsExist === 'A'
  && hero13Packet.claimClasses?.jobInfoNameValue === 'A' && hero13Packet.canonical === false && hero13Packet.generated === false
  && hero13Packet.productionRuntimeDependency === false && hero13Packet.directInspection?.rawRecordDirectlyInspected === true,
  'Hero 13 Job evidence source/scope/class boundary drift');
const hero13Canonical = canonical.records.find((row) => row.id === 13);
const hero13Source = hero13Packet.inspectedSourceRows.heroInfo.find((row) => row.ID === 13);
check(hero13Source?.JobConnection_ID === 130 && JSON.stringify(hero13Source.UseableJobConnections_ID) === '[131,132,133,134,135]'
  && hero13Canonical?.nameEng === 'Hein' && hero13Canonical.provenance.jobConnections === 'evidence/source/jobs/hero-job-connection-presentation-hero-13.v1.json#heroId=13',
  'Hero 13 exact HeroInfo relation or identity evidence drift');
for (const row of hero13Packet.records) {
  const connection = hero13Packet.inspectedSourceRows.jobConnectionInfo.find((item) => item.ID === row.connectionId);
  const job = connection && hero13Packet.inspectedSourceRows.jobInfo.find((item) => item.ID === connection.Job_ID);
  check(connection?.Job_ID === row.jobId && job?.ID === row.jobId
    && row.sourceHeroInfoLocator === `data/configdata/ConfigDataHeroInfo.json#[ID=13].${row.sourceField}`
    && row.jobConnectionInfoLocator === `data/configdata/ConfigDataJobConnectionInfo.json#[ID=${row.connectionId}]`
    && row.jobInfoLocator === `data/configdata/ConfigDataJobInfo.json#[ID=${row.jobId}]`,
    `Hero 13 explicit Job source join evidence drift at ${row.connectionId}`);
}
check(hero13Packet.records.length === 6 && JSON.stringify(hero13Canonical.jobConnections.map((row) => row.connectionId)) === '[130,131,132,133,134,135]',
  'Hero 13 Presentation Job connections differ from explicit source refs');
check(hero13Canonical.jobConnections.every((row) => hero13Packet.records.some((evidence) => evidence.connectionId === row.connectionId && evidence.jobId === row.jobId)),
  'Hero 13 Job connection has no packet evidence');
const batch3Packet = await readJson('evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json');
check(batch3Packet.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide' && batch3Packet.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
  && JSON.stringify(batch3Packet.selection?.heroIds) === '[27,67]' && batch3Packet.claimClasses?.heroFieldToConnectionId === 'B'
  && batch3Packet.claimClasses?.connectionJobIdToJobInfoId === 'B' && batch3Packet.claimClasses?.selectedRecordsExist === 'A'
  && batch3Packet.claimClasses?.jobInfoNameValue === 'A' && batch3Packet.directInspection?.rawRecordDirectlyInspected === true
  && batch3Packet.canonical === false && batch3Packet.generated === false && batch3Packet.productionRuntimeDependency === false,
  'Hero 27/67 evidence source/scope/class boundary drift');
const batch3ByHero = new Map(batch3Packet.inspectedSourceRows.heroInfo.map((row) => [row.ID, row]));
for (const heroId of [27,67]) {
  const source = batch3ByHero.get(heroId); const record = canonical.records.find((row) => row.id === heroId);
  const portrait = allPortraitSelection.records.find((row) => row.heroId === heroId);
  check(source && expectedBatch3.get(heroId) === source.Name_Eng && record?.nameEng === source.Name_Eng
    && record.provenance.identity === `evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=${heroId}`
    && record.provenance.nameEng === `evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json#inspectedSourceRows.heroInfo[ID=${heroId}]/Name_Eng`
    && portrait && record.portrait === `assets/portraits/hero-${heroId}.png`, `Hero ${heroId} batch 3 identity/portrait mismatch`);
  const refs = [{connectionId:source.JobConnection_ID,sourceField:'JobConnection_ID'},...source.UseableJobConnections_ID.map((connectionId)=>({connectionId,sourceField:'UseableJobConnections_ID'}))]
    .map((item)=>({connectionId:item.connectionId,jobId:batch3Packet.inspectedSourceRows.jobConnectionInfo.find((row)=>row.ID===item.connectionId)?.Job_ID,sourceField:item.sourceField}));
  check(JSON.stringify(record.jobConnections)===JSON.stringify(refs) && record.provenance.jobConnections===`evidence/source/jobs/hero-job-connection-presentation-heroes-27-67.v1.json#heroId=${heroId}`,
    `Hero ${heroId} batch 3 explicit source refs mismatch`);
  for(const ref of refs) check(batch3Packet.records.some((ev)=>ev.heroId===heroId&&ev.connectionId===ref.connectionId&&ev.jobId===ref.jobId&&ev.sourceField===ref.sourceField),
    `Hero ${heroId} batch 3 join evidence missing at ${ref.connectionId}`);
}
const batch4Packet = await readJson('evidence/source/jobs/hero-job-connection-presentation-hero-14.v1.json');
check(batch4Packet.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide' && batch4Packet.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
  && JSON.stringify(batch4Packet.selection?.heroIds) === '[14]' && JSON.stringify(batch4Packet.selection?.connectionIds) === '[140,141,142,143,144,145]'
  && batch4Packet.claimClasses?.heroFieldToConnectionId === 'B' && batch4Packet.claimClasses?.connectionJobIdToJobInfoId === 'B'
  && batch4Packet.claimClasses?.selectedRecordsExist === 'A' && batch4Packet.claimClasses?.jobInfoNameValue === 'A'
  && batch4Packet.directInspection?.rawRecordDirectlyInspected === true && batch4Packet.directInspection?.inspectionCommit === batch4Packet.source.commit
  && batch4Packet.canonical === false && batch4Packet.generated === false && batch4Packet.productionRuntimeDependency === false,
  'Hero 14 source packet source/scope/class boundary drift');
const batch4Source = batch4Packet.inspectedSourceRows.heroInfo.find((row) => row.ID === 14);
const hero14Canonical = canonical.records.find((row) => row.id === 14);
const hero14Portrait = allPortraitSelection.records.find((row) => row.heroId === 14);
check(batch4Source?.Name === '雪莉' && batch4Source?.Name_Eng === 'Sherry' && batch4Source?.Useable === true
  && hero14Canonical?.nameEng === 'Sherry' && hero14Canonical.provenance.identity === 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=14'
  && hero14Canonical.provenance.nameEng === 'evidence/source/jobs/hero-job-connection-presentation-hero-14.v1.json#inspectedSourceRows.heroInfo[ID=14]/Name_Eng'
  && hero14Portrait && hero14Canonical.portrait === 'assets/portraits/hero-14.png', 'Hero 14 identity/name/portrait admission mismatch');
const hero14Refs = [{connectionId:batch4Source.JobConnection_ID,sourceField:'JobConnection_ID'},...batch4Source.UseableJobConnections_ID.map((connectionId)=>({connectionId,sourceField:'UseableJobConnections_ID'}))]
  .map((row)=>({connectionId:row.connectionId,jobId:batch4Packet.inspectedSourceRows.jobConnectionInfo.find((item)=>item.ID===row.connectionId)?.Job_ID,sourceField:row.sourceField}));
check(JSON.stringify(hero14Canonical.jobConnections) === JSON.stringify(hero14Refs)
  && hero14Canonical.provenance.jobConnections === 'evidence/source/jobs/hero-job-connection-presentation-hero-14.v1.json#heroId=14', 'Hero 14 exact Source connection refs mismatch');
for (const row of hero14Refs) check(batch4Packet.records.some((ev)=>ev.heroId===14&&ev.connectionId===row.connectionId&&ev.jobId===row.jobId&&ev.sourceField===row.sourceField),
  `Hero 14 explicit join evidence missing at ${row.connectionId}`);
check(hero14Refs.length === 6, 'Hero 14 must preserve all six ordinary Job connections');
const hero14JobInfoRows = await readJson('evidence/source/configdata/ConfigDataJobInfo.records-presentation-hero-14.v1.json');
check(JSON.stringify(hero14JobInfoRows.map((row) => row.ID)) === '[401,403,404,405,1103,1105]', 'Hero 14 preserved JobInfo ID set drift');
check(hero14JobInfoRows.find((row) => row.ID === 404)?.Name === '圣天马将军', 'Hero 14 Job 404 pinned source label drift');
const batch5Packet = await readJson('evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json');
check(batch5Packet.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
  && batch5Packet.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
  && batch5Packet.sourceFiles?.['ConfigDataHeroInfo.json']?.gitBlob === '728daab3370f0c7779449663ea02e638677944d4'
  && batch5Packet.sourceFiles?.['ConfigDataJobConnectionInfo.json']?.gitBlob === 'cdad8d6fda6edd30c92fbcda53e0f63af1903139'
  && batch5Packet.sourceFiles?.['ConfigDataJobInfo.json']?.gitBlob === '4cbcac591ff5bc8d7cf2dcbf971cf2465f0cb133'
  && JSON.stringify(batch5Packet.selection?.heroIds) === '[9,29,33,37,40,56,89]'
  && batch5Packet.claimClasses?.heroFieldToConnectionId === 'B'
  && batch5Packet.claimClasses?.connectionJobIdToJobInfoId === 'B'
  && batch5Packet.claimClasses?.selectedRecordsExist === 'A'
  && batch5Packet.directInspection?.inspectionCommit === batch5Packet.source.commit
  && batch5Packet.canonical === false && batch5Packet.generated === false
  && batch5Packet.productionRuntimeDependency === false, 'batch 5 evidence pin/scope/class boundary drift');
const batch5Names = new Map([[9,'Bozel'],[29,'Tialice'],[33,'Freya'],[37,'Zillagod'],[40,'Rune'],[56,'Rachel'],[89,'Yulia']]);
const batch5ConnectionMap = new Map(batch5Packet.inspectedSourceRows.jobConnectionInfo.map((row)=>[row.ID,row]));
for (const [heroId, nameEng] of batch5Names) {
  const source = batch5Packet.inspectedSourceRows.heroInfo.find((row)=>row.ID===heroId);
  const record = canonical.records.find((row)=>row.id===heroId);
  const refs = [{connectionId:source?.JobConnection_ID,sourceField:'JobConnection_ID'},...(source?.UseableJobConnections_ID??[]).map((connectionId)=>({connectionId,sourceField:'UseableJobConnections_ID'}))]
    .map((row)=>({connectionId:row.connectionId,jobId:batch5ConnectionMap.get(row.connectionId)?.Job_ID,sourceField:row.sourceField}));
  check(source?.Useable===true && source.Name_Eng===nameEng && record?.nameEng===nameEng
    && record.provenance.identity===`evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=${heroId}`
    && record.provenance.nameEng===`evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json#inspectedSourceRows.heroInfo[ID=${heroId}]/Name_Eng`
    && record.provenance.portrait===`evidence/source/portraits/hero-portrait-selection.v1.json#heroId=${heroId}`
    && record.provenance.jobConnections===`evidence/source/jobs/hero-job-connection-presentation-batch-5.v1.json#heroId=${heroId}`
    && JSON.stringify(record.jobConnections)===JSON.stringify(refs), `batch 5 Hero ${heroId} canonical identity/Job refs mismatch`);
  check(refs.every((ref)=>batch5Packet.records.some((row)=>row.heroId===heroId&&row.connectionId===ref.connectionId&&row.jobId===ref.jobId&&row.sourceField===ref.sourceField)
    && batch5Packet.inspectedSourceRows.jobInfo.some((job)=>job.ID===ref.jobId)), `batch 5 Hero ${heroId} is missing an exact source join`);
}
check(batch5Packet.records.length===41, 'batch 5 must contain exactly 41 direct ordinary Job joins');
const hero11Packet = await readJson('evidence/source/jobs/hero-job-connection-presentation-hero-11.v1.json');
const hero60Packet = await readJson('evidence/source/jobs/hero-job-connection-presentation-hero-60.v1.json');
const hero7Packet = await readJson('evidence/source/jobs/hero-job-connection-presentation-hero-7.v1.json');
check(hero11Packet.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
  && hero11Packet.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
  && JSON.stringify(hero11Packet.selection?.heroIds) === '[11]'
  && JSON.stringify(hero11Packet.selection?.connectionIds) === '[110,111,112,113,114,115]'
  && JSON.stringify(hero11Packet.selection?.jobIds) === '[601,102,602,404,604,406]'
  && hero11Packet.claimClasses?.heroFieldToConnectionId === 'B'
  && hero11Packet.claimClasses?.connectionJobIdToJobInfoId === 'B'
  && hero11Packet.claimClasses?.selectedRecordsExist === 'A'
  && hero11Packet.claimClasses?.jobInfoNameValue === 'A'
  && hero11Packet.directInspection?.rawRecordDirectlyInspected === true
  && hero11Packet.directInspection?.inspectionCommit === hero11Packet.source.commit
  && hero11Packet.canonical === false && hero11Packet.generated === false
  && hero11Packet.productionRuntimeDependency === false, 'Hero 11 Source packet pin/scope/class drift');
const hero11Source = hero11Packet.inspectedSourceRows.heroInfo.find((row) => row.ID === 11);
const hero11Canonical = canonical.records.find((row) => row.id === 11);
const hero11Portrait = allPortraitSelection.records.find((row) => row.heroId === 11);
check(hero11Source?.Name === '娜姆' && hero11Source?.Name_Eng === 'Nurm' && hero11Source?.Useable === true
  && hero11Canonical?.nameEng === 'Nurm'
  && hero11Canonical.provenance.identity === 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=11'
  && hero11Canonical.provenance.nameEng === 'evidence/source/jobs/hero-job-connection-presentation-hero-11.v1.json#inspectedSourceRows.heroInfo[ID=11]/Name_Eng'
  && hero11Portrait && hero11Canonical.portrait === 'assets/portraits/hero-11.png', 'Hero 11 identity/name/portrait mismatch');
const hero11Refs = [{connectionId:hero11Source.JobConnection_ID,sourceField:'JobConnection_ID'},...hero11Source.UseableJobConnections_ID.map((connectionId)=>({connectionId,sourceField:'UseableJobConnections_ID'}))]
  .map((row)=>({connectionId:row.connectionId,jobId:hero11Packet.inspectedSourceRows.jobConnectionInfo.find((item)=>item.ID===row.connectionId)?.Job_ID,sourceField:row.sourceField}));
check(JSON.stringify(hero11Canonical.jobConnections) === JSON.stringify(hero11Refs)
  && hero11Canonical.provenance.jobConnections === 'evidence/source/jobs/hero-job-connection-presentation-hero-11.v1.json#heroId=11', 'Hero 11 exact Source connections mismatch');
for (const row of hero11Refs) check(hero11Packet.records.some((ev)=>ev.heroId===11&&ev.connectionId===row.connectionId&&ev.jobId===row.jobId&&ev.sourceField===row.sourceField),
  `Hero 11 explicit Source join evidence missing at ${row.connectionId}`);
check(hero11Refs.length === 6, 'Hero 11 must preserve all six ordinary Job connections');
const hero11JobInfoRows = await readJson('evidence/source/configdata/ConfigDataJobInfo.records-presentation-hero-11.v1.json');
check(JSON.stringify(hero11JobInfoRows.map((row) => row.ID)) === '[102,404,406,601,602,604]', 'Hero 11 preserved JobInfo ID set drift');
check(hero11JobInfoRows.find((row) => row.ID === 601)?.Name === '射手' && hero11JobInfoRows.find((row) => row.ID === 406)?.Name === '圣天马统帅', 'Hero 11 pinned JobInfo names drift');
const hero7Source = hero7Packet.inspectedSourceRows.heroInfo.find((row) => row.ID === 7);
const hero7Canonical = canonical.records.find((row) => row.id === 7);
check(hero7Packet.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
  && hero7Packet.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
  && JSON.stringify(hero7Packet.selection?.heroIds) === '[7]'
  && JSON.stringify(hero7Packet.selection?.connectionIds) === '[70,71,72,73,74,75]'
  && JSON.stringify(hero7Packet.selection?.jobIds) === '[201,202,203,102,205,208]'
  && hero7Packet.claimClasses?.heroFieldToConnectionId === 'B' && hero7Packet.claimClasses?.connectionJobIdToJobInfoId === 'B'
  && hero7Packet.claimClasses?.selectedRecordsExist === 'A' && hero7Packet.claimClasses?.jobInfoNameValue === 'A'
  && hero7Packet.directInspection?.rawRecordDirectlyInspected === true
  && hero7Packet.directInspection?.inspectionCommit === hero7Packet.source.commit
  && hero7Packet.canonical === false && hero7Packet.generated === false && hero7Packet.productionRuntimeDependency === false,
'Hero 7 Source packet pin/scope/class drift');
const hero7Refs = [{connectionId:hero7Source.JobConnection_ID,sourceField:'JobConnection_ID'},...hero7Source.UseableJobConnections_ID.map((connectionId)=>({connectionId,sourceField:'UseableJobConnections_ID'}))]
  .map((row)=>({connectionId:row.connectionId,jobId:hero7Packet.inspectedSourceRows.jobConnectionInfo.find((item)=>item.ID===row.connectionId)?.Job_ID,sourceField:row.sourceField}));
check(JSON.stringify(hero7Canonical.jobConnections) === JSON.stringify(hero7Refs)
  && hero7Canonical.provenance.jobConnections === 'evidence/source/jobs/hero-job-connection-presentation-hero-7.v1.json#heroId=7'
  && hero7Refs.length === 6, 'Hero 7 exact Source connections mismatch');
for (const row of hero7Refs) check(hero7Packet.records.some((ev)=>ev.heroId===7&&ev.connectionId===row.connectionId&&ev.jobId===row.jobId&&ev.sourceField===row.sourceField),
  `Hero 7 explicit Source join evidence missing at ${row.connectionId}`);
const hero7JobInfoRows = await readJson('evidence/source/configdata/ConfigDataJobInfo.records-presentation-hero-7.v1.json');
check(JSON.stringify(hero7JobInfoRows.map((row) => row.ID)) === '[102,201,202,203,205,208]'
  && hero7JobInfoRows.find((row) => row.ID === 205)?.Name === '皇帝'
  && hero7JobInfoRows.find((row) => row.ID === 208)?.Name === '勇者', 'Hero 7 pinned JobInfo ID/name set drift');
const hero60Source = hero60Packet.inspectedSourceRows.heroInfo.find((row) => row.ID === 60);
const hero60Canonical = canonical.records.find((row) => row.id === 60);
check(hero60Packet.source?.repository === 'LuceatLuxVestra42/langrisser-future-guide'
  && hero60Packet.source?.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
  && JSON.stringify(hero60Packet.selection?.heroIds) === '[60]'
  && JSON.stringify(hero60Packet.selection?.connectionIds) === '[600,601,602,603,604,605]'
  && JSON.stringify(hero60Packet.selection?.jobIds) === '[601,213,602,1103,214,604]'
  && hero60Packet.claimClasses?.heroFieldToConnectionId === 'B' && hero60Packet.claimClasses?.connectionJobIdToJobInfoId === 'B'
  && hero60Packet.claimClasses?.selectedRecordsExist === 'A' && hero60Packet.claimClasses?.jobInfoNameValue === 'A'
  && hero60Packet.directInspection?.rawRecordDirectlyInspected === true
  && hero60Packet.directInspection?.inspectionCommit === hero60Packet.source.commit
  && hero60Packet.canonical === false && hero60Packet.generated === false && hero60Packet.productionRuntimeDependency === false,
'Hero 60 Source packet pin/scope/class drift');
check(hero60Source?.Name === '西格玛' && hero60Source?.Name_Eng === 'Sigma' && hero60Source?.Useable === true
  && hero60Source?.JobConnection_ID === 600 && JSON.stringify(hero60Source?.UseableJobConnections_ID) === '[601,602,603,604,605]'
  && hero60Canonical?.nameEng === 'Sigma' && hero60Canonical.portrait === 'assets/portraits/hero-60.png'
  && hero60Canonical.provenance.identity === 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=60'
  && hero60Canonical.provenance.jobConnections === 'evidence/source/jobs/hero-job-connection-presentation-hero-60.v1.json#heroId=60',
'Hero 60 identity/name/portrait or Source locator mismatch');
const hero60Refs = [{connectionId:hero60Source.JobConnection_ID,sourceField:'JobConnection_ID'},...hero60Source.UseableJobConnections_ID.map((connectionId)=>({connectionId,sourceField:'UseableJobConnections_ID'}))]
  .map((row)=>({connectionId:row.connectionId,jobId:hero60Packet.inspectedSourceRows.jobConnectionInfo.find((item)=>item.ID===row.connectionId)?.Job_ID,sourceField:row.sourceField}));
check(JSON.stringify(hero60Canonical.jobConnections) === JSON.stringify(hero60Refs) && hero60Refs.length === 6,
  'Hero 60 exact Source Job connections mismatch');
for (const row of hero60Refs) check(hero60Packet.records.some((ev)=>ev.heroId===60&&ev.connectionId===row.connectionId&&ev.jobId===row.jobId&&ev.sourceField===row.sourceField),
  `Hero 60 explicit Source join evidence missing at ${row.connectionId}`);
const hero60JobInfoRows = await readJson('evidence/source/configdata/ConfigDataJobInfo.records-presentation-hero-60.v1.json');
check(JSON.stringify(hero60JobInfoRows.map((row) => row.ID)) === '[213,214]'
  && hero60JobInfoRows.find((row) => row.ID === 213)?.Name === '剑斗士'
  && hero60JobInfoRows.find((row) => row.ID === 214)?.Name === '剑斗统帅', 'Hero 60 pinned JobInfo ID/name set drift');
check(talentRelations.records.every((row) => [6,8,15,16].includes(row.heroId)), 'Talent owner scope expanded beyond Heroes 6, 8, 15 and 16');

const expectedGenerated = renderGenerated(canonical, heroIdentities, heroLocalization, jobLocalization, exclusiveRelations, exclusiveLocalizations, heroRarities, factionIdentities, heroFactionRelations, productionIdentities, heroProductionRelations, talentRelations, talentLocalizations, factionLocalizations, productionLocalizations, relationOwner, spJobIdentities, skills, heroJobLevelRawStats, fullDetailPublicationDecision);
const generated = await readFile(resolve(root, 'generated/hero-slice.v1.json'), 'utf8');
check(generated === expectedGenerated, 'generated consumer is stale or non-deterministic relative to canonical input');
const ordinarySkills = await generateOrdinarySkills(root);
validateOrdinaryPublic(await readFile(resolve(root,ordinaryPublic), 'utf8'), ordinarySkills.v1);
validateOrdinaryPublic(await readFile(resolve(root,ordinaryPublicV2), 'utf8'), ordinarySkills.v2);
validateOrdinaryPublic(await readFile(resolve(root,ordinaryPublicV5), 'utf8'), ordinarySkills.v5);
validateOrdinaryPublic(await readFile(resolve(root,ordinaryPublicV4), 'utf8'), ordinarySkills.v4);
validateOrdinaryPublic(await readFile(resolve(root,ordinaryPublicV3), 'utf8'), ordinarySkills.v3);
const hero15TalentGenerated = await readFile(resolve(root, HERO_15_TALENT_PUBLIC_PATH), 'utf8');
validateHero15TalentPublic({ generatedText: hero15TalentGenerated, inputs: { decision: hero15TalentDecision, talentRelations, skills, localizations: talentLocalizations } });
const generatedJson = JSON.parse(generated);
exactKeys(generatedJson, ['schemaVersion', 'heroes'], 'generated consumer');
validateFullDetailPublicPopulation({ canonical, generated: generatedJson, publicationDecision: fullDetailPublicationDecision });
validateFullDetailPortraitProjection({ canonical, generated: generatedJson, publicationDecision: fullDetailPublicationDecision, allowPopulationExtension });
check(generatedJson.heroes.every((hero) => {
  const expectedKeys = ['exclusiveEquipment', 'factions', 'id', 'jobConnections', 'nameEng', 'nameKo', 'origins', 'rarity', 'spJobConnections'];
  if (FULL_DETAIL_PORTRAIT_PROJECTION_CONTRACT.preservedCurrentPublicHeroIds.includes(hero.id)) expectedKeys.push('portrait');
  if (talentRelations.records.some((row) => row.heroId === hero.id)) expectedKeys.push('talent');
  if ([6, 8].includes(hero.id)) expectedKeys.push('jobLevelSourceStats');
  return JSON.stringify(Object.keys(hero).sort()) === JSON.stringify(expectedKeys.sort());
}), 'generated consumer contains non-presentation fields');
await validateHeroIndex(root);
const expectedSpJobsByHeroId = new Map([
  [1, [{ jobId: 262, nameKo: '고독한 검객', classification: 'SP Job', localizationClassification: 'PROJECT_REVIEWED_LOCALIZATION', officialKrProvenanceStatus: 'UNVERIFIED' }]],
  [3, [{ jobId: 633, nameKo: '바람의 기사', classification: 'SP Job', localizationClassification: 'PROJECT_REVIEWED_LOCALIZATION', officialKrProvenanceStatus: 'UNVERIFIED' }]],
  [10, [{ jobId: 878, nameKo: '선택받은 왕', classification: 'SP Job', localizationClassification: 'PROJECT_REVIEWED_LOCALIZATION', officialKrProvenanceStatus: 'UNVERIFIED' }]],
  [25, [{ jobId: 414, nameKo: '천공의 마룡', classification: 'SP Job', localizationClassification: 'PROJECT_REVIEWED_LOCALIZATION', officialKrProvenanceStatus: 'UNVERIFIED' }]],
  [6, [{ jobId: 377, nameKo: '어둠의 청룡', classification: 'SP Job', localizationClassification: 'PROJECT_REVIEWED_LOCALIZATION', officialKrProvenanceStatus: 'UNVERIFIED' }]],
  [8, [{ jobId: 864, nameKo: '단죄의 성녀', classification: 'SP Job', localizationClassification: 'PROJECT_REVIEWED_LOCALIZATION', officialKrProvenanceStatus: 'UNVERIFIED' }]],
]);
for (const hero of generatedJson.heroes) {
  check(Array.isArray(hero.spJobConnections), `Hero ${hero.id} generated SP Job list is missing`);
  const expectedSpJobs = expectedSpJobsByHeroId.get(hero.id) ?? [];
  check(JSON.stringify(hero.spJobConnections) === JSON.stringify(expectedSpJobs), `Hero ${hero.id} generated SP Job presentation scope or values drift`);
  check(!hero.jobConnections.some((connection) => [377, 864].includes(connection.jobId)), `SP Job was duplicated into Hero ${hero.id} ordinary Job connections`);
  const expectedClassifiedConnections = hero.id === 53 ? [{
    connectionId: 536,
    jobId: 426,
    sourceField: 'JobConnection_ID',
    jobNameKo: '빛나는 지략가',
    classification: 'SP Job',
    localizationClassification: 'PROJECT_REVIEWED_LOCALIZATION',
    officialKrProvenanceStatus: 'UNVERIFIED',
  }] : [];
  const actualClassifiedConnections = hero.jobConnections.filter((connection) => connection.classification !== undefined);
  check(JSON.stringify(actualClassifiedConnections) === JSON.stringify(expectedClassifiedConnections),
    `Hero ${hero.id} generated SP classification scope or values drift`);
  for (const connection of hero.jobConnections) {
    const isSpClassified = connection.classification !== undefined;
    exactKeys(connection, isSpClassified
      ? ['connectionId', 'jobId', 'sourceField', 'jobNameKo', 'classification', 'localizationClassification', 'officialKrProvenanceStatus']
      : ['connectionId', 'jobId', 'sourceField', 'jobNameKo'],
    `Hero ${hero.id} generated Job connection ${connection.jobId}`);
  }
}
for (const hero of generatedJson.heroes) {
  if (hero.talent !== undefined) {
    exactKeys(hero.talent, ['nameKo', 'starDescriptions'], `Hero ${hero.id} Talent`);
    check(typeof hero.talent.nameKo === 'string' && hero.talent.nameKo.trim() && Array.isArray(hero.talent.starDescriptions), `Hero ${hero.id} generated Talent is malformed`);
    check(JSON.stringify(hero.talent.starDescriptions.map((row) => row.star)) === '[3,4,5,6]', `Hero ${hero.id} generated Talent star list is incomplete`);
    for (const row of hero.talent.starDescriptions) {
      exactKeys(row, ['star', 'skillId', 'descriptionKoRaw', 'nameCn', 'descriptionCn'], `Hero ${hero.id} Talent star ${row.star}`);
      check(Number.isSafeInteger(row.star) && Number.isSafeInteger(row.skillId)
        && typeof row.descriptionKoRaw === 'string' && row.descriptionKoRaw.trim()
        && typeof row.nameCn === 'string' && row.nameCn.trim()
        && typeof row.descriptionCn === 'string' && row.descriptionCn.trim(),
      `Hero ${hero.id} Talent star source or localization text is malformed`);
    }
  }
  check(Array.isArray(hero.factions) && hero.factions.length > 0, `Hero ${hero.id} generated Faction list is missing`);
  for (const faction of hero.factions) {
    const localized = faction.localizationStatus === 'PROJECT_REVIEWED';
    exactKeys(faction, localized ? ['factionId', 'nameCn', 'nameKo', 'localizationStatus'] : ['factionId', 'nameCn', 'localizationStatus'], `Hero ${hero.id} generated Faction`);
    check(Number.isSafeInteger(faction.factionId) && typeof faction.nameCn === 'string' && faction.nameCn.trim(), `Hero ${hero.id} generated Faction is malformed`);
    check(localized ? typeof faction.nameKo === 'string' && faction.nameKo.trim() : faction.localizationStatus === 'UNTRANSLATED', `Hero ${hero.id} generated Faction localization state is malformed`);
  }
  check(Array.isArray(hero.origins) && hero.origins.length > 0, `Hero ${hero.id} generated Production list is missing`);
  const originIds = new Set();
  for (const origin of hero.origins) {
    exactKeys(origin, ['productionId', 'nameCn', 'nameKo', 'localizationStatus'], `Hero ${hero.id} generated Production`);
    check(Number.isSafeInteger(origin.productionId) && typeof origin.nameCn === 'string' && origin.nameCn.trim()
      && typeof origin.nameKo === 'string' && origin.nameKo.trim() && origin.localizationStatus === 'PROJECT_REVIEWED'
      && !originIds.has(origin.productionId), `Hero ${hero.id} generated Production is malformed or duplicated`);
    originIds.add(origin.productionId);
  }
}
for (const hero of generatedJson.heroes) {
  const expectedOrigins = heroProductionRelations.records.filter((relation) => relation.heroId === hero.id)
    .map((relation) => {
      const identity = productionIdentities.records.find((record) => record.productionId === relation.productionId);
      const localization = productionLocalizations.records.find((record) => record.productionId === relation.productionId);
      return identity && localization && { productionId: identity.productionId, nameCn: identity.nameCn, nameKo: localization.nameKo, localizationStatus: 'PROJECT_REVIEWED' };
    })
    .sort((a, b) => a.productionId - b.productionId);
  check(JSON.stringify(hero.origins) === JSON.stringify(expectedOrigins), `Hero ${hero.id} generated Production data differs from Canonical ID JOIN`);
}
const heroNameKoById = new Map();
for (const localization of heroLocalization.records) {
  check(Number.isInteger(localization.heroId), `malformed Hero Korean localization ID ${localization.heroId}`);
  check(!heroNameKoById.has(localization.heroId), `duplicate Hero Korean localization ID ${localization.heroId}`);
  check(typeof localization.nameKo === 'string' && localization.nameKo.length > 0, `missing Hero Korean display name for ${localization.heroId}`);
  heroNameKoById.set(localization.heroId, localization.nameKo);
}
check(generatedJson.heroes.every((hero) => hero.nameKo === heroNameKoById.get(hero.id)), 'generated Korean Hero labels differ from canonical localization by Hero ID');
check(generatedJson.heroes.every((hero) => hero.jobConnections.every((relation) => typeof relation.jobNameKo === 'string' && relation.jobNameKo.length > 0)), 'generated consumer has missing Korean Job localization');
const expectedEquipmentByHero = new Map([[4,404],[1,277],[3,415],[7,295],[5,447],[6,416],[8,275],[10,406],[11,436],[12,273],[13,298],[14,292],[25,278],[26,462],[27,274],[28,412],[32,287],[52,294],[53,296],[55,466],[60,428],[67,465],[9,446],[29,522],[33,403],[37,280],[40,488],[56,279],[89,474]]);
check(generatedJson.heroes.length === 29 && JSON.stringify(generatedJson.heroes.map((hero) => hero.id)) === '[1,3,4,5,6,7,8,9,10,11,12,13,14,25,26,27,28,29,32,33,37,40,52,53,55,56,60,67,89]', 'visible Hero population differs from Presentation Canonical');
for (const hero of generatedJson.heroes) {
  exactKeys(hero.exclusiveEquipment, ['equipmentId', 'equipmentNameKo', 'effectDescriptionKo'], `Hero ${hero.id} Exclusive Equipment`);
  check(hero.exclusiveEquipment.equipmentId === expectedEquipmentByHero.get(hero.id), `Hero ${hero.id} Exclusive Equipment relation ID mismatch`);
  check(typeof hero.exclusiveEquipment.equipmentNameKo === 'string' && hero.exclusiveEquipment.equipmentNameKo.length > 0, `Hero ${hero.id} Exclusive Equipment Korean name missing`);
  check(typeof hero.exclusiveEquipment.effectDescriptionKo === 'string' && hero.exclusiveEquipment.effectDescriptionKo.length > 0, `Hero ${hero.id} Exclusive Equipment effect missing`);
}


const equipmentIdentity = await readJson('canonical/general-ssr-equipment.v1.json');
const equipmentLocalization = await readJson('canonical/general-ssr-equipment-localizations-ko.v1.json');
const equipmentContract = await readJson('evidence/source/equipment/general-ssr-equipment-population-contract.v1.json');
const equipmentPublicationDecision = await readJson('docs/decisions/general-ssr-equipment-publication.v1.json');
const equipmentPublication = validateGeneralSsrPublication({ canonical: equipmentIdentity, localization: equipmentLocalization, contract: equipmentContract, decision: equipmentPublicationDecision });
const equipmentGeneratedText = await readFile(resolve(root, 'generated/general-ssr-equipment.v1.json'), 'utf8');
check(equipmentGeneratedText === renderGeneralSsrEquipment(equipmentIdentity, equipmentLocalization, equipmentPublication), 'generated General SSR Equipment consumer is stale or non-deterministic');
const equipmentGenerated = JSON.parse(equipmentGeneratedText);
exactKeys(equipmentGenerated, ['schemaVersion', 'equipment'], 'generated General SSR Equipment');
check(equipmentGenerated.schemaVersion === 1 && Array.isArray(equipmentGenerated.equipment), 'generated General SSR Equipment schema mismatch');
check(equipmentIdentity.records.length === 206 && equipmentLocalization.records.length === 206, 'General SSR Semantic/Localization baseline count mismatch');
const localizationById = new Map(equipmentLocalization.records.map(record => [record.equipmentId, record]));
const generatedIds = equipmentGenerated.equipment.map((record) => record.equipmentId);
check(equipmentGenerated.equipment.length === 198 && new Set(generatedIds).size === generatedIds.length
  && JSON.stringify(generatedIds) === JSON.stringify(equipmentPublication.approvedPublicIds), 'generated General SSR Equipment ID set differs from approved publication');
for (const record of equipmentGenerated.equipment) {
  exactKeys(record, ['equipmentId', 'nameKo', 'effectDescriptionKo'], 'generated General SSR Equipment ' + record.equipmentId);
  const localized = localizationById.get(record.equipmentId);
  check(localized && record.nameKo === localized.nameKo && record.effectDescriptionKo === localized.effectDescriptionKo, 'generated General SSR Equipment localization parity mismatch for ' + record.equipmentId);
}
await loadAndValidateGeneralSsrEquipmentLv50Stats(root, equipmentIdentity, equipmentPublication.approvedPublicIds);
await loadAndValidateGeneralSsrEquipmentRestrictions(root, equipmentIdentity, equipmentPublication.approvedPublicIds);
await loadAndValidateGeneralSsrEquipmentClassification(root, equipmentIdentity, equipmentPublication.approvedPublicIds);
await loadAndValidateExclusiveEquipmentLv50Stats(root);
await loadAndValidateExclusiveEquipmentRestrictions(root);

await validateHeroPortraitSelection(root);
await loadAndValidateHeroJobLevelRawStats(root);
await validateHero15JobAdvancementFromRoot(root);
await validateHeroFinalJobArmyIdFromRoot(root);
await validateHero15SkillReferences(root);
await validateHero15SkillDetailInternal(root);
await validateHero15FetterReferences(root);
await validateHero15HeartFetterRawConditions(root);
await validateHero15FetterRawDetails(root);
await validateHero15HeartFetterRawDetails(root);
await validateHero15FetterMaterialRelations(root);
await validateHero15FetterSkillReferences(root);
await validateHero15FetterConditionTypeReferences(root);
await validateHero15FetterRewardTypeReferences(root);
await validateHero15FetterInternal(root);
await validateHero15CastingLawTemplateReferences(root);
await validateCastingLawTemplateRawDetails(root);
await readLanceGoldSource(readJson);
await validateCastingLawTemplateLevelReferences(root);
await validateCastingLawLevelUpMaterialReferences(root);
await validateCastingLawLevelUpRawDetails(root);
await validateCastingLawLevelUpPreviousLevelReferences(root);
await validateCastingLawLevelUpPropertyRawDetails(root);
const { validateFromRoot: validateHero15CastingLawInternal } = await import('./validate-hero-15-casting-law-internal.mjs');
await validateHero15CastingLawInternal(root);
await validateHero15AwakeningReferences(root);
await validateAwakeningLevelRawDetails(root);
await validateHero15AwakeningInternal(root);
await validateSkinGenerated(root);
process.stdout.write('Hero slice, Job advancement, Skill references, Fetter references and raw Heart Fetter conditions, General SSR Equipment, and Hero JobLevel raw stats validators: PASS (presentation parity, source locators, admitted Hero 15 direct advancement edges, and scoped raw JobLevel stats; no derived combat stats admitted)\n');

await validateHero15SoldierInternal(root);
await loadAndValidateSoldierBfAttackDistances(root);
await loadAndValidateSoldierMoveTypes(root);

const { validateFile: validateHero15JobTreeInternal } = await import('./hero-15-job-tree-internal.mjs');
await validateHero15JobTreeInternal(root);
const { validateFile: validateHero15JobLevelInternal } = await import('./validate-hero-15-job-level-internal.mjs');
await validateHero15JobLevelInternal(root);
const { validateFromRoot: validateHero15ProfileCvInternal } = await import('./validate-hero-15-profile-cv-internal.mjs');
await validateHero15ProfileCvInternal(root);
