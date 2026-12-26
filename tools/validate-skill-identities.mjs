import { lanceCentralEvidence, lanceCentralSource } from './validate-hero15-skill-references.mjs';
import { ordinaryIdentities, readOrdinarySkillEvidence } from './hero-16-ordinary-skills-publication-contract.mjs';
import { readLanceTalentSource, lanceSkillRecords } from './hero-16-talent-publication-contract.mjs';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const evidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-6-8-talent-skills.v1.json';
const soldierEvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.records-soldier-skill-targets-30.v1.json';
const hero15EvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-talent-skills.v1.json';
const hero15GeneralEvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-general-skills.v1.json';
const hero15CostEvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-ordinary-skill-costs.v1.json';
const hero15CostCanonicalPath = 'canonical/hero-15-ordinary-skill-costs.v1.json';
const hero15CooldownEvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-ordinary-skill-cooldowns.v1.json';
const hero15CooldownCanonicalPath = 'canonical/hero-15-ordinary-skill-cooldowns.v1.json';
const hero15FetterEvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-fetter-skills.v1.json';
const hero15AwakeningEvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.record-12350-awakening-skill.v1.json';
const hero15HeartFetterSkillEvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.record-70461-hero-15-heart-fetter-skill.v1.json';
const hero15HeartFetterLv10SkillEvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.record-70110-hero-15-heart-fetter-skill.v1.json';
const hero15FetterReferenceEvidencePath = 'evidence/source/bonds/hero15-fetter-skill-references.v1.json';
const hero15FetterReferenceCanonicalPath = 'canonical/hero-fetter-skill-references.v1.json';
const centralSkillEvidencePath = 'evidence/source/configdata/hero-15-central-discipline-skill.v1.json';
const hero15DistanceEvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-ordinary-skill-distances.v1.json';
const hero15DistanceCanonicalPath = 'canonical/hero-15-ordinary-skill-distances.v1.json';
export const hero15AreaEvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-ordinary-skill-areas.v1.json';
export const hero15AreaCanonicalPath = 'canonical/hero-15-ordinary-skill-areas.v1.json';
export const hero15TypeEvidencePath = 'evidence/source/configdata/ConfigDataSkillInfo.records-hero-15-ordinary-skill-types.v1.json';
export const hero15TypeCanonicalPath = 'canonical/hero-15-ordinary-skill-types.v1.json';
const canonicalPath = 'canonical/skills.v1.json';
const talentPath = 'canonical/hero-talent-star-skills.v1.json';
const expected = [
  [3067, 240, '传说的骑士', '每移动<color=#DC143C>1</color>格，伤害提升<color=#DC143C>1%</color>，防御提升<color=#DC143C>5%</color>。攻击后，可以再次移动<color=#DC143C>3</color>格。'],
  [3072, 241, '传说的骑士', '每移动<color=#DC143C>1</color>格，伤害提升<color=#DC143C>2%</color>，防御提升<color=#DC143C>10%</color>。攻击后，可以再次移动<color=#DC143C>3</color>格。'],
  [3077, 242, '传说的骑士', '每移动<color=#DC143C>1</color>格，伤害提升<color=#DC143C>3%</color>，防御提升<color=#DC143C>15%</color>。攻击后，可以再次移动<color=#DC143C>3</color>格。'],
  [3082, 243, '传说的骑士', '每移动<color=#DC143C>1</color>格，伤害提升<color=#DC143C>4%</color>，防御提升<color=#DC143C>20%</color>。攻击后，可以再次移动<color=#DC143C>3</color>格。'],
  [3196, 291, '秘法延伸', '进入战斗时，魔法伤害提升<color=#DC143C>10%</color>，使用技能时射程提升<color=#DC143C>1</color>。'],
  [3197, 292, '秘法延伸', '进入战斗时，魔法伤害提升<color=#DC143C>15%</color>，使用技能时射程提升<color=#DC143C>1</color>。'],
  [3198, 293, '秘法延伸', '进入战斗时，魔法伤害提升<color=#DC143C>20%</color>，使用技能时射程提升<color=#DC143C>1</color>。'],
  [3199, 294, '秘法延伸', '进入战斗时，魔法伤害提升<color=#DC143C>30%</color>，使用技能时射程提升<color=#DC143C>1</color>。'],
];
const hero15Expected = [
  [3212, 307, '圣洁的修女', '行动结束时驱散<color=#DC143C>1</color>格内其他友军<color=#DC143C>1</color>个弱化效果并治疗生命值，治疗量为自身智力的<color=#DC143C>1.5</color>倍。'],
  [3214, 308, '圣洁的修女', '行动结束时驱散<color=#DC143C>2</color>格内其他友军<color=#DC143C>1</color>个弱化效果并治疗生命值，治疗量为自身智力的<color=#DC143C>2</color>倍。'],
  [3216, 309, '圣洁的修女', '行动结束时驱散<color=#DC143C>2</color>格内其他友军<color=#DC143C>1</color>个弱化效果并治疗生命值，治疗量为自身智力的<color=#DC143C>2.5</color>倍。'],
  [3218, 310, '圣洁的修女', '行动结束时驱散<color=#DC143C>2</color>格内其他友军<color=#DC143C>2</color>个弱化效果并治疗生命值，治疗量为自身智力的<color=#DC143C>3</color>倍。'],
];
const hero15GeneralExpected = [
  [10801,1913,'治疗术','[治疗]主动使用，恢复单个部队的生命值，恢复量为施法者智力的<color=#DC143C>5</color>倍。并且驱散<color=#DC143C>1</color>个弱化效果。'],
  [10816,1932,'再行动','[支援]主动使用，可以使<color=#DC143C>1</color>个己方行动完的部队再次行动。并恢复施法者智力<color=#DC143C>2</color>倍的生命。'],
  [10805,1917,'福音','[支援]主动使用，使得单个部队的攻击、智力、防御提升<color=#DC143C>20%</color>，且免疫所有弱化效果，持续<color=#DC143C>2</color>回合。'],
  [10707,1896,'风刃','[魔法伤害]攻击单个敌军，造成<color=#DC143C>1.5</color>倍伤害，对「飞兵」有特效。'],
  [10705,1894,'冰冻','[魔法伤害]攻击单个敌军，造成<color=#DC143C>1.5</color>倍伤害，对「枪兵」有特效。'],
  [10804,1916,'群体护盾','[支援]主动使用，使得范围内多个部队的防御提升<color=#DC143C>20%</color>，且免疫:“防御、魔防降低”、"无法被治疗“，持续<color=#DC143C>2</color>回合。'],
  [10807,1921,'圣疗','[治疗]恢复大范围内多个部队的生命，恢复量为施法者智力的<color=#DC143C>4</color>倍，并在行动结束时，恢复<color=#DC143C>20%</color>的生命，持续<color=#DC143C>2</color>回合。'],
  [6009,1805,'冥想','[被动]当部队生命值高于<color=#DC143C>90%</color>时，智力、魔防提升<color=#DC143C>10%</color>。'],
  [11786,2028,'召唤天空射手','[召唤]召唤一个天空射手。'],
];
const hero15GeneralIds = hero15GeneralExpected.map(([id]) => id);
const hero15FetterExpectedLocators = [[70001,16200],[70002,16201],[70003,16202],[70004,16203],[70005,16204],[70006,16205],[70007,16206],[70008,16207],[70009,16208],[70072,16270],[70074,16271],[70076,16272],[70078,16273],[70080,16274],[70082,16275],[70084,16276],[70086,16277],[70088,16278],[70031,16230],[70032,16231],[70033,16232],[70034,16233],[70035,16234],[70036,16235],[70037,16236],[70038,16237],[70039,16238],[70091,16280],[70092,16281],[70093,16282],[70094,16283],[70095,16284],[70096,16285],[70097,16286],[70098,16287],[70099,16288],[70101,16290],[70102,16291],[70103,16292],[70104,16293],[70105,16294],[70106,16295],[70107,16296],[70108,16297],[70109,16298],[70462,16653],[70463,16654],[70464,16655],[70465,16656],[70466,16657],[70467,16658],[70468,16659],[70469,16660],[70470,16661]];
const hero15FetterSkillIds = hero15FetterExpectedLocators.map(([id]) => id);
const hero15HeartFetterSkillExpected = [70461,16652,'心之羁绊：莉亚娜Lv1','英雄的生命<color=#DC143C>+65</color>，防御<color=#DC143C>+4</color>，魔防<color=#DC143C>+5</color>。'];
const hero15HeartFetterLv10SkillExpected = [70110,16299,'心之羁绊：英雄全属性','英雄全属性<color=#DC143C>+5%</color>。'];
const hero15AwakeningExpected = [12350,2492,'创生圣颂','[被动]天赋每驱散<color=#DC143C>1</color>个弱化效果后额外附加<color=#DC143C>1</color>个强化效果。\n[支援]主动使用，使得单个部队的\"攻击、智力\"\"防御\"提升<color=#DC143C>20%</color>，且免疫所有弱化效果，行动结束时，对其周围<color=#DC143C>2</color>格范围内的所有友军恢复施加者智力<color=#DC143C>2</color>倍的生命值，并驱散<color=#DC143C>2</color>个弱化效果，持续<color=#DC143C>2</color>回合。同时自身获得“免疫所有弱化效果”，持续<color=#DC143C>1</color>回合。'];
const hero15AwakeningFieldTypes = [['ID','number'],['Name','string'],['Desc','string'],['IsMagic','boolean'],['IsActiveSkill','boolean'],['IsSupport','boolean'],['PassiveBuffs_ID','array'],['SelfBuffs_ID','array'],['SkillAIType','number'],['SkillType','number'],['Time_Sing','number'],['Power','number'],['HitCountMax','number'],['AttackCount','number'],['Buffs_ID','array'],['BuffRate','number'],['BuffNum','number'],['HeroMoveDelay','number'],['Time_EffMagic1','number'],['Time_Hit','number'],['Time_End','number'],['Anim_Cast','string'],['Effect_Sing','string'],['Effect_Magic1','string'],['Effect_PreCast','string'],['CutsceneType','number'],['BF_Cooldown','number'],['BF_Distance','number'],['BF_Range','number'],['BF_TargetFaction','number'],['BF_TargetType','number'],['Icon','string'],['SkillCost','number'],['TypeText','string'],['CDText','string'],['DistanceText','string'],['RangeText','string'],['BattlePower','number']];
const expectedIds = expected.map(([id]) => id);
const hero15ExpectedIds = hero15Expected.map(([id]) => id);
const soldierSkillIds = [60666,60667,60668,60669,60670,60671,60672,60673,60674,60675,66957,66958,66959,66960,66961,66962,66963,66964,66965,66966,65110,65111,65112,65113,65114,65115,65116,65117,65118,65119];
const allExpectedIds = [...expectedIds, ...hero15ExpectedIds, ...soldierSkillIds, ...hero15GeneralIds, ...hero15FetterSkillIds, 12350, 70461, 70110, 90089];
const hero15FetterRawRecordsSha256 = 'eefea5b2eddea750cebe0dd1e21b9fd583a9c559d7fd6cb9babcf946f64c1bc2';
const recordIndices = Object.fromEntries(expected.map(([id, index]) => [String(id), index]));
const sourcePin = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  commitTree: '08e1e6c2773730e60b258940e31494f68d65f86a',
  path: 'data/configdata/ConfigDataSkillInfo.json',
  gitBlobSha1: 'dbd7f8f94702bb43d2ceb0091e9755c9aebaed19',
  sha256: '2ff6d67e8c010037597928bccd2dc7b4b9abc0d2a78c9705d816c8218df3e741',
  sizeBytes: 20948140,
  containerPath: '$',
  primaryKey: 'ID',
  sourceIndex: {
    path: 'data/index/skill.v1.json',
    gitBlobSha1: '7bc7ce0f2ac59224763faf1a70e19e199eecc900',
    sourceSha256: '2ff6d67e8c010037597928bccd2dc7b4b9abc0d2a78c9705d816c8218df3e741',
    recordCount: 27198,
    recordIndices,
  },
  releaseArchive: {
    assetId: 540460413,
    name: 'configdata-source-v1-6475e63e.tar',
    sha256: '65855321776cba9523669a2d486c2edbd2908006cf854572b7a87b0b63405c84',
    archiveBytesVerifiedHere: false,
  },
};
const hero15SourcePin = {...sourcePin, sourceIndex: {...sourcePin.sourceIndex, recordIndices: Object.fromEntries(hero15Expected.map(([id,idx])=>[id,idx]))}};
const prior38RecordsGitBlob = '5a6112db267526037c0e996d24c9df72eb0023cd';
const check = (condition, code, message) => { if (!condition) throw new Error(`Skill identity validation failed [${code}]: ${message}`); };
const exactKeys = (value, keys, label) => check(value && typeof value === 'object' && !Array.isArray(value)
  && isDeepStrictEqual(Object.keys(value).sort(), [...keys].sort()), 'SCHEMA', `${label} fields drift`);
const readJson = async (root, path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));

async function validateHero15OrdinarySkillCosts(root) {
  const [evidence, canonical, references] = await Promise.all([
    readJson(root, hero15CostEvidencePath),
    readJson(root, hero15CostCanonicalPath),
    readJson(root, 'canonical/hero-skill-references.v1.json'),
  ]);
  const ordinaryReferences = references.records.filter(({ heroId, referenceKind }) =>
    heroId === 15 && ['HERO_DIRECT_SKILL_REFERENCE', 'JOB_LEVEL_SKILL_ACQUISITION'].includes(referenceKind));
  // SkillCost values independently extracted by explicit IDs from the pinned raw JSON.
  const sourceCosts = new Map([
    [10801, 1], [10816, 2], [10805, 2], [10707, 1], [10705, 1],
    [10804, 2], [10807, 2], [6009, 1], [11786, 2],
  ]);
  exactKeys(evidence, ['schemaVersion', 'responsibility', 'heroId', 'sourceScope', 'source', 'extraction', 'limitation', 'records'], 'Hero 15 SkillCost evidence');
  exactKeys(canonical, ['schemaVersion', 'scope', 'records'], 'Hero 15 SkillCost Canonical');
  check(evidence.schemaVersion === 1 && evidence.responsibility === 'skill-identity-and-source-detail' && evidence.heroId === 15
    && evidence.sourceScope === 'CN ConfigData snapshot 2026-09-02'
    && isDeepStrictEqual(evidence.source, {
      repository: sourcePin.repository, commit: sourcePin.commit, commitTree: sourcePin.commitTree, path: sourcePin.path,
      gitBlobSha1: sourcePin.gitBlobSha1, sha256: sourcePin.sha256, sizeBytes: sourcePin.sizeBytes, recordCount: sourcePin.sourceIndex.recordCount,
    }), 'HERO15_COST_SOURCE', 'Hero 15 SkillCost source pin or scope drift');
  check(canonical.schemaVersion === 1 && Array.isArray(canonical.records) && canonical.records.length === sourceCosts.size
    && Array.isArray(evidence.records) && evidence.records.length === sourceCosts.size
    && isDeepStrictEqual(ordinaryReferences.map(({ skillId }) => skillId), hero15GeneralIds),
  'HERO15_COST_SCOPE', 'Hero 15 SkillCost record population or ordinary references drift');
  for (const [i, [skillId, index]] of hero15GeneralExpected.entries()) {
    const row = evidence.records[i];
    exactKeys(row, ['sourceRecordIndex', 'fieldLocator', 'rawRecord'], 'Hero 15 SkillCost evidence row');
    check(row.sourceRecordIndex === index && row.fieldLocator === `/${index}/SkillCost`
      && isDeepStrictEqual(row.rawRecord, { ID: skillId, SkillCost: sourceCosts.get(skillId) }),
    'HERO15_COST_RECORD', `Pinned SkillCost or locator mismatch for ${skillId}`);
    check(isDeepStrictEqual(canonical.records[i], {
      heroId: 15, skillId, skillCost: row.rawRecord.SkillCost,
      provenance: `${hero15CostEvidencePath}#records[ID=${skillId}]/rawRecord/SkillCost`,
    }), 'HERO15_COST_CANONICAL', `Hero 15 Canonical SkillCost mismatch for ${skillId}`);
  }
}

function validateHero15OrdinarySkillText(evidence, canonical, {
  evidenceFile, rawField, ownerField, claim, sourceTexts,
}) {
  exactKeys(evidence, ['schemaVersion', 'responsibility', 'heroId', 'sourceScope', 'source', 'extraction', 'limitation', 'records'], `Hero 15 ${rawField} evidence`);
  exactKeys(canonical, ['schemaVersion', 'scope', 'records'], `Hero 15 ${rawField} Canonical`);
  check(evidence.schemaVersion === 1 && evidence.responsibility === 'skill-identity-and-source-detail' && evidence.heroId === 15
    && evidence.sourceScope === 'CN ConfigData snapshot 2026-09-02'
    && isDeepStrictEqual(evidence.source, {
      repository: sourcePin.repository, commit: sourcePin.commit, commitTree: sourcePin.commitTree, path: sourcePin.path,
      gitBlobSha1: sourcePin.gitBlobSha1, sha256: sourcePin.sha256, sizeBytes: sourcePin.sizeBytes, recordCount: sourcePin.sourceIndex.recordCount,
    }), `HERO15_${claim}_SOURCE`, `Hero 15 ${rawField} source pin or scope drift`);
  check(canonical.schemaVersion === 1 && Array.isArray(canonical.records) && canonical.records.length === sourceTexts.size
    && Array.isArray(evidence.records) && evidence.records.length === sourceTexts.size,
  `HERO15_${claim}_SCOPE`, `Hero 15 ${rawField} record population drift`);
  for (const [i, [skillId, index]] of hero15GeneralExpected.entries()) {
    const row = evidence.records[i];
    exactKeys(row, ['sourceRecordIndex', 'fieldLocator', 'rawRecord'], `Hero 15 ${rawField} evidence row`);
    check(row.sourceRecordIndex === index && row.fieldLocator === `/${index}/${rawField}`
      && isDeepStrictEqual(row.rawRecord, { ID: skillId, [rawField]: sourceTexts.get(skillId) }),
    `HERO15_${claim}_RECORD`, `Pinned ${rawField} or locator mismatch for ${skillId}`);
    check(isDeepStrictEqual(canonical.records[i], {
      heroId: 15, skillId, [ownerField]: row.rawRecord[rawField],
      provenance: `${evidenceFile}#records[ID=${skillId}]/rawRecord/${rawField}`,
    }), `HERO15_${claim}_CANONICAL`, `Hero 15 Canonical ${rawField} mismatch for ${skillId}`);
  }
}

async function validateHero15OrdinarySkillCooldowns(root) {
  // Exact CDText values read by explicit Skill ID from the pinned raw JSON.
  const sourceTexts = new Map([
    [10801, '无'], [10816, '2回合'], [10805, '2回合'], [10707, '1回合'], [10705, '1回合'],
    [10804, '2回合'], [10807, '3回合'], [6009, '-'], [11786, '4回合'],
  ]);
  const [evidence, canonical] = await Promise.all([
    readJson(root, hero15CooldownEvidencePath), readJson(root, hero15CooldownCanonicalPath),
  ]);
  validateHero15OrdinarySkillText(evidence, canonical, {
    evidenceFile: hero15CooldownEvidencePath,
    rawField: 'CDText', ownerField: 'cdText', claim: 'CD', sourceTexts,
  });
  return canonical;
}

async function validateHero15OrdinarySkillDistances(root) {
  // Exact DistanceText values read by explicit skill ID from the pinned raw JSON.
  const sourceTexts = new Map([
    [10801, '2格'], [10816, '2格'], [10805, '3格'], [10707, '2格'], [10705, '2格'],
    [10804, '3格'], [10807, '3格'], [6009, '-'], [11786, '3格'],
  ]);
  const [evidence, canonical] = await Promise.all([
    readJson(root, hero15DistanceEvidencePath), readJson(root, hero15DistanceCanonicalPath),
  ]);
  validateHero15OrdinarySkillText(evidence, canonical, {
    evidenceFile: hero15DistanceEvidencePath,
    rawField: 'DistanceText', ownerField: 'distanceText', claim: 'DISTANCE', sourceTexts,
  });
  return canonical;
}

export function validateHero15OrdinarySkillAreas(evidence, canonical) {
  // Exact RangeText values read by explicit Skill ID from the pinned raw JSON.
  const sourceTexts = new Map([
    [10801, '单体'], [10816, '单体'], [10805, '单体'], [10707, '单体'], [10705, '单体'],
    [10804, '3格'], [10807, '6格'], [6009, '-'], [11786, '单体'],
  ]);
  validateHero15OrdinarySkillText(evidence, canonical, {
    evidenceFile: hero15AreaEvidencePath,
    rawField: 'RangeText', ownerField: 'rangeText', claim: 'AREA', sourceTexts,
  });
}

export function validateHero15OrdinarySkillTypes(evidence, canonical) {
  // Exact TypeText values read by explicit Skill ID from the pinned raw JSON.
  const sourceTexts = new Map([
    [10801, '治疗'], [10816, '支援'], [10805, '支援'], [10707, '魔法伤害'], [10705, '魔法伤害'],
    [10804, '支援'], [10807, '治疗'], [6009, '被动'], [11786, '召唤'],
  ]);
  validateHero15OrdinarySkillText(evidence, canonical, {
    evidenceFile: hero15TypeEvidencePath,
    rawField: 'TypeText', ownerField: 'typeText', claim: 'TYPE', sourceTexts,
  });
}

const acquiredCostOwner = 'canonical/ordinary-acquired-skill-costs-internal.v1.json';
const acquiredCostProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-3-7.v1.json';
const acquisitionProof = 'evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-3-7.v1.json';

// Frozen SkillInfo ID -> [physical index, SkillCost, acquisition evidence ordinal].
// These facts are independent of both the submitted proof and the display order.
const acquiredSkillFacts = new Map([
  [5003, [1768, 1, 0]], [5007, [1772, 1, 1]], [5015, [1779, 1, 2]], [5020, [1783, 1, 3]],
  [5023, [1786, 1, 4]], [5093, [1792, 2, 5]], [6003, [1799, 1, 6]], [6004, [1800, 1, 7]],
  [6005, [1801, 1, 8]], [6006, [1802, 2, 9]], [6009, [1805, 1, 10]], [10102, [1807, 2, 11]],
  [10113, [1816, 2, 12]], [10204, [1824, 1, 13]], [10206, [1826, 2, 14]], [10207, [1828, 1, 15]],
  [10209, [1830, 2, 16]], [10211, [1832, 1, 17]], [10224, [1839, 1, 18]], [10225, [1840, 2, 19]],
  [10301, [1841, 2, 20]], [10302, [1843, 2, 21]], [10314, [1853, 1, 22]], [10324, [1857, 2, 23]],
  [10328, [1860, 2, 24]], [10708, [1897, 2, 25]], [10802, [1914, 2, 26]], [10803, [1915, 2, 27]],
  [10804, [1916, 2, 28]], [10808, [1923, 2, 29]], [10811, [1926, 2, 30]], [10815, [1931, 2, 31]],
  [10838, [1947, 1, 32]], [10840, [1948, 2, 33]], [11749, [1991, 2, 34]], [11807, [3281, 2, 37]],
  [11811, [3282, 2, 38]], [11817, [3286, 2, 39]], [12046, [2089, 2, 35]], [12047, [2090, 1, 36]],
]);
const costHash = bytes => createHash('sha256').update(bytes).digest('hex');
const hasCostKeys = (value, keys) => value !== null && typeof value === 'object' && !Array.isArray(value)
  && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));

function costCheck(condition, code, message) {
  if (!condition) throw new Error(`[ACQUIRED_COST_${code}] ${message}`);
}

async function readCostFile(root, path, role) {
  let bytes;
  try {
    bytes = await readFile(resolve(root, path));
  } catch (error) {
    costCheck(error.code !== 'ENOENT', 'LOAD', `${role} file missing`);
    throw error;
  }
  try {
    return { bytes, value: JSON.parse(bytes.toString('utf8')) };
  } catch {
    throw new Error(`[ACQUIRED_COST_LOAD] ${role} JSON invalid`);
  }
}

async function checkAcquisitionEndpoints(root) {
  const owner = await readJson(root, 'canonical/hero-job-level-skill-acquisition-references-internal.v1.json');
  const proof = await readJson(root, acquisitionProof);
  const rows = owner.records.filter(row => [3, 4, 5, 6, 7].includes(row.heroId));
  const tuples = rows.map(({ heroId, skillId, jobConnectionId, jobId, jobLevelId }) =>
    [heroId, skillId, jobConnectionId, jobId, jobLevelId]);
  costCheck(rows.every(row => row.referenceKind === 'JOB_LEVEL_SKILL_ACQUISITION'
    && row.sourceField === 'ConfigDataJobLevelInfo.GotSkill_ID' && row.endpointNamespace === 'ConfigDataSkillInfo.ID')
    && costHash(JSON.stringify(tuples)) === 'f5f694050ea877cf861ee413bd242934778261723bc2edb1bf07df93db7b1a6b',
  'RELATION', 'Approved NORMAL acquisition projection mismatch');
  for (const { skillId, provenance } of rows) {
    const [index, , ordinal] = acquiredSkillFacts.get(skillId);
    const endpoint = proof.skills?.[ordinal];
    costCheck(provenance?.endpoint === `${acquisitionProof}#/skills/${ordinal}/ID`
      && endpoint?.ID === skillId && endpoint.recordIndex === index,
    'ENDPOINT', `Acquisition endpoint mismatch for ${skillId}`);
  }
  return { acquisitions: owner, endpoints: proof };
}

async function checkExistingCosts(root, owner) {
  const hero15 = await readJson(root, hero15CostCanonicalPath);
  const hero16 = await readJson(root, 'canonical/hero-16-ordinary-skills.v1.json');
  const existing = new Set(hero15.records.map(row => row.skillId));
  for (const { skillId } of hero16.records) {
    costCheck(!existing.has(skillId), 'OWNER_CONFLICT', `Conflicting existing cost owners for ${skillId}`);
    existing.add(skillId);
  }
  for (const { skillId } of owner.records) {
    costCheck(!existing.has(skillId), 'OWNER_CONFLICT', `Existing cost owner for ${skillId}`);
  }
  const reused = [[6009, 7], [10804, 5]];
  costCheck(owner.reused.length === reused.length && reused.every(([skillId, index], i) => {
    const row = hero15.records[index];
    return row?.skillId === skillId && row.skillCost === acquiredSkillFacts.get(skillId)[1]
      && isDeepStrictEqual(owner.reused[i], {
        skillId, ownerReference: `${hero15CostCanonicalPath}#/records/${index}/skillCost`,
      });
  }), 'REUSE', 'Reused cost references mismatch');
  const ids = [...acquiredSkillFacts.keys()].filter(id => !reused.some(([skillId]) => skillId === id));
  return { ids, hero16 };
}

async function validateAcquiredSkillCosts(root) {
  const { value: fullOwner, bytes: rawOwnerBytes } = await readCostFile(root, acquiredCostOwner, 'Owner');
  const final = fullOwner?.scope === FINAL_SCOPE && Array.isArray(fullOwner.records) && Array.isArray(fullOwner.reused);
  const thirdOwner = final ? {...fullOwner, scope:THIRD_SCOPE, records:fullOwner.records.slice(0,529), reused:fullOwner.reused.slice(0,154)} : fullOwner;
  if (final) for (const key of Object.keys(thirdOwner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete thirdOwner[key];
  const thirdBytes = final ? Buffer.from(JSON.stringify(thirdOwner,null,2)+'\n') : rawOwnerBytes;
  const third = thirdOwner?.scope === THIRD_SCOPE && Array.isArray(thirdOwner.records) && Array.isArray(thirdOwner.reused);
  const secondOwner = third ? {...thirdOwner, scope:SECOND_SCOPE, records:thirdOwner.records.slice(0,397), reused:thirdOwner.reused.slice(0,124)} : thirdOwner;
  if (third) for (const key of Object.keys(secondOwner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete secondOwner[key];
  const secondBytes = third ? Buffer.from(JSON.stringify(secondOwner,null,2)+'\n') : thirdBytes;
  const second = secondOwner?.scope === SECOND_SCOPE && Array.isArray(secondOwner.records) && Array.isArray(secondOwner.reused);
  const firstOwner = second ? {...secondOwner, scope:BATCH_SCOPE, records:secondOwner.records.slice(0,228), reused:secondOwner.reused.slice(0,40)} : secondOwner;
  if (second) for (const key of Object.keys(firstOwner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete firstOwner[key];
  const firstBytes = second ? Buffer.from(JSON.stringify(firstOwner,null,2)+'\n') : secondBytes;
  const extended = firstOwner?.scope === BATCH_SCOPE && Array.isArray(firstOwner.records) && Array.isArray(firstOwner.reused);
  const owner = extended ? {...firstOwner, scope: PILOT_SCOPE, records: firstOwner.records.slice(0, 38), reused: firstOwner.reused.slice(0, 2)} : firstOwner;
  if (extended) for (const key of Object.keys(owner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete owner[key];
  const ownerBytes = extended ? Buffer.from(JSON.stringify(owner, null, 2) + '\n') : firstBytes;
  const { value: proof, bytes: proofBytes } = await readCostFile(root, acquiredCostProof, 'Proof');
  costCheck(hasCostKeys(owner, ['schemaVersion', 'scope', 'records', 'reused']) && owner.schemaVersion === 1
    && owner.scope === 'NORMAL job-level acquired ordinary SkillCost pilot, Heroes 3–7'
    && Array.isArray(owner.reused) && Array.isArray(owner.records)
    && owner.records.every(row => hasCostKeys(row, ['skillId', 'skillCost', 'provenance'])),
  'SCHEMA', 'Owner scope or schema mismatch');
  costCheck(hasCostKeys(proof, ['schemaVersion', 'source', 'records']) && proof.schemaVersion === 1
    && Array.isArray(proof.records)
    && proof.records.every(row => hasCostKeys(row, ['sourceRecordIndex', 'fieldLocator', 'rawRecord'])
      && hasCostKeys(row.rawRecord, ['ID', 'SkillCost'])), 'SCHEMA', 'Proof schema mismatch');
  costCheck(isDeepStrictEqual(proof.source, {
    repository: sourcePin.repository, ref: sourcePin.commit, path: sourcePin.path,
    bytes: sourcePin.sizeBytes, sha256: sourcePin.sha256, gitBlob: sourcePin.gitBlobSha1,
  }), 'SOURCE', 'Frozen source pin mismatch');

  const bindings = await checkAcquisitionEndpoints(root);
  const { ids, hero16 } = await checkExistingCosts(root, owner);
  costCheck(isDeepStrictEqual(owner.records.map(row => row.skillId), ids), 'SET', 'New owner ID set or order mismatch');
  costCheck(isDeepStrictEqual(proof.records.map(row => row.rawRecord.ID), ids), 'SET', 'Proof ID set or order mismatch');
  for (const { sourceRecordIndex, fieldLocator, rawRecord: { ID, SkillCost } } of proof.records) {
    const [index, cost] = acquiredSkillFacts.get(ID);
    costCheck(sourceRecordIndex === index && fieldLocator === `/${index}/SkillCost`,
      'LOCATOR', `Physical source locator mismatch for ${ID}`);
    costCheck(SkillCost === cost, 'VALUE', `Frozen source SkillCost mismatch for ${ID}`);
  }
  costCheck(costHash(JSON.stringify(proof.records)) === '84e64bddd3e2d8c1ceea2abaa5177250bc6d8a08467751e18293dcb12cc5552c',
    'VALUE', 'Ordered proof records digest mismatch');
  for (const [i, { skillId, skillCost, provenance }] of owner.records.entries()) {
    costCheck(skillCost === proof.records[i].rawRecord.SkillCost, 'CANONICAL', `Canonical SkillCost mismatch for ${skillId}`);
    costCheck(provenance === `${acquiredCostProof}#/records/${i}/rawRecord/SkillCost`,
      'CANONICAL', `Proof pointer mismatch for ${skillId}`);
  }
  costCheck(costHash(proofBytes) === '455d7877ce9979bb9e324fafdf20ce83ad831e60e04942d5c623b5e335ca9232',
    'BYTES', 'Proof bytes mismatch');
  costCheck(costHash(ownerBytes) === '6b25970f4df96dbb016a03ae4f49dd2b9a42923091831fd6b29f5a3db8e0ffc5',
    'BYTES', 'Owner bytes mismatch');
  await validateFirst65(root, firstOwner, firstBytes);
  await validateSecond65(root, secondOwner, secondBytes);
  await validateThird65(root, thirdOwner, thirdBytes);
  await validateFinal65(root, fullOwner, rawOwnerBytes);
  return { ...bindings, hero16 };
}

const PILOT_SCOPE = "NORMAL job-level acquired ordinary SkillCost pilot, Heroes 3–7";
const BATCH_SCOPE = "NORMAL job-level acquired ordinary SkillCost pilot and first 65 Heroes";
const BATCH_PROOF = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-first65.v1.json";
const BATCH_HEROES = new Set([1,8,9,10,11,12,13,14,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,47,48,49,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,69,70,71,72,73,74,75,76]);
const BATCH_FACTS = new Map([[5003,[1768,1]],[5004,[1769,1]],[5005,[1770,1]],[5007,[1772,1]],[5008,[1773,1]],[5009,[1774,1]],[5012,[1776,1]],[5013,[1777,1]],[5014,[1778,1]],[5015,[1779,1]],[5016,[1780,1]],[5020,[1783,1]],[5021,[1784,1]],[5022,[1785,1]],[5023,[1786,1]],[5024,[1787,1]],[5025,[1788,1]],[5028,[1791,1]],[5095,[1793,2]],[5098,[1794,1]],[5100,[1795,2]],[6003,[1799,1]],[6004,[1800,1]],[6005,[1801,1]],[6006,[1802,2]],[6007,[1803,2]],[6008,[1804,2]],[6009,[1805,1]],[10101,[1806,2]],[10102,[1807,2]],[10103,[1808,2]],[10104,[1809,2]],[10105,[1810,2]],[10106,[1811,1]],[10107,[1812,2]],[10108,[1813,1]],[10109,[1814,2]],[10113,[1816,2]],[10114,[1817,2]],[10116,[1818,1]],[10201,[1821,2]],[10202,[1822,2]],[10203,[1823,1]],[10204,[1824,1]],[10205,[1825,2]],[10206,[1826,2]],[10207,[1828,1]],[10208,[1829,2]],[10209,[1830,2]],[10210,[1831,1]],[10214,[2099,1]],[10216,[1834,1]],[10218,[1835,2]],[10223,[1838,2]],[10224,[1839,1]],[10301,[1841,2]],[10302,[1843,2]],[10303,[1844,1]],[10304,[1845,2]],[10305,[1846,2]],[10306,[1847,1]],[10309,[1850,2]],[10311,[1852,1]],[10314,[1853,1]],[10321,[1855,2]],[10324,[1857,2]],[10326,[1859,2]],[10328,[1860,2]],[10401,[1862,2]],[10402,[1863,2]],[10403,[1864,2]],[10404,[1865,2]],[10405,[1866,1]],[10406,[1867,2]],[10408,[1869,2]],[10410,[1871,1]],[10418,[1876,1]],[10420,[1878,2]],[10501,[1879,2]],[10503,[1881,2]],[10504,[1882,2]],[10601,[1884,2]],[10602,[1885,2]],[10603,[1886,1]],[10604,[1887,2]],[10606,[1889,1]],[10701,[1890,1]],[10702,[1891,2]],[10703,[1892,1]],[10704,[1893,2]],[10705,[1894,1]],[10706,[1895,2]],[10707,[1896,1]],[10708,[1897,2]],[10709,[1898,2]],[10710,[1899,2]],[10712,[1901,2]],[10713,[1902,2]],[10714,[1903,2]],[10715,[1904,2]],[10716,[1905,2]],[10717,[1907,2]],[10718,[1908,2]],[10719,[1910,1]],[10802,[1914,2]],[10803,[1915,2]],[10804,[1916,2]],[10805,[1917,2]],[10806,[1919,2]],[10809,[1924,2]],[10811,[1926,2]],[10813,[1929,2]],[10817,[1933,2]],[10818,[1934,2]],[10819,[1935,2]],[10825,[1939,1]],[10829,[1942,1]],[10832,[1944,2]],[10837,[1946,2]],[10838,[1947,1]],[10841,[1949,2]],[10842,[1950,2]],[11701,[1951,2]],[11703,[1953,1]],[11704,[1954,2]],[11705,[1955,2]],[11706,[1956,1]],[11708,[1958,1]],[11710,[1959,1]],[11711,[1960,2]],[11713,[1961,2]],[11719,[1963,2]],[11720,[1964,1]],[11723,[1965,1]],[11725,[1967,1]],[11726,[1968,2]],[11728,[1969,2]],[11729,[1970,2]],[11730,[1971,1]],[11731,[1973,2]],[11732,[1974,2]],[11733,[1975,2]],[11734,[1976,2]],[11736,[1978,2]],[11737,[1979,1]],[11738,[1980,1]],[11740,[1982,2]],[11741,[1983,2]],[11743,[1985,2]],[11744,[1986,1]],[11745,[1987,2]],[11746,[1988,2]],[11747,[1989,2]],[11748,[1990,1]],[11749,[1991,2]],[11750,[1992,2]],[11751,[1993,2]],[11752,[1994,2]],[11754,[1996,2]],[11756,[1998,2]],[11757,[1999,2]],[11758,[2000,2]],[11759,[2001,2]],[11760,[2002,2]],[11761,[2003,1]],[11762,[2004,2]],[11765,[2007,2]],[11766,[2008,2]],[11768,[2010,2]],[11769,[2011,1]],[11770,[2012,2]],[11771,[2013,2]],[11772,[2014,2]],[11773,[2015,2]],[11774,[2016,2]],[11776,[2018,1]],[11777,[2019,2]],[11779,[2021,2]],[11780,[2022,2]],[11781,[2023,2]],[11782,[2024,2]],[11783,[2025,1]],[11785,[2027,2]],[11788,[2030,1]],[11789,[2031,2]],[11790,[2032,2]],[11791,[2033,2]],[11792,[2034,2]],[11793,[2035,1]],[11800,[3277,2]],[11802,[3278,2]],[11804,[3279,2]],[11805,[3280,2]],[11813,[3283,2]],[11815,[3284,2]],[11816,[3285,2]],[11818,[3287,2]],[11820,[3289,2]],[11821,[3290,2]],[11822,[3291,2]],[11823,[3292,2]],[11824,[3293,2]],[11825,[3294,2]],[11826,[3295,2]],[11827,[3296,2]],[11831,[3297,2]],[12001,[2043,1]],[12009,[2051,2]],[12010,[2052,1]],[12011,[2053,2]],[12013,[2055,1]],[12017,[2059,1]],[12018,[2061,2]],[12019,[2062,2]],[12048,[2091,1]],[12051,[2094,2]],[12053,[2096,2]],[12055,[2098,2]],[12068,[2112,1]],[12080,[2128,2]],[12090,[2139,1]],[12091,[2140,2]],[12092,[2141,2]],[12093,[2142,2]],[12095,[2144,2]],[12099,[2148,2]],[12100,[2149,2]],[12220,[2301,1]],[20001,[3301,2]],[20002,[3302,2]]]);
const BATCH_ENDPOINTS = [[0,37],[0,35],[0,38],[0,64],[0,56],[0,51],[0,15],[0,45],[0,33],[0,44],[0,41],[0,64],[0,63],[0,39],[0,47],[0,45],[0,18],[0,12],[0,19],[0,55],[0,61],[0,16],[0,50],[0,54],[0,32],[0,6],[0,30],[0,26],[0,3],[0,31],[0,4],[0,27],[0,17],[0,1],[0,21],[0,0],[0,62],[0,20],[0,14],[0,13],[0,35],[0,56],[0,46],[0,9],[0,36],[0,34],[0,10],[0,42],[0,5],[0,8],[0,7],[0,58],[0,25],[0,24],[0,57],[0,59],[0,33],[0,40],[0,43],[0,7],[0,42],[0,44],[0,35],[0,60],[0,49],[0,52],[0,38],[0,17],[0,48],[0,36],[0,53],[0,11],[0,28],[0,22],[0,2],[0,23],[0,29],[0,8],[1,52],[1,81],[1,44],[1,16],[1,5],[1,55],[1,0],[1,23],[1,11],[1,47],[1,30],[1,26],[1,40],[1,10],[1,41],[1,33],[1,78],[1,20],[1,79],[1,75],[1,13],[1,71],[1,94],[1,41],[1,16],[1,6],[1,7],[1,93],[1,46],[1,52],[1,44],[1,27],[1,49],[1,80],[1,14],[1,28],[1,43],[1,8],[1,59],[1,58],[1,117],[1,34],[1,64],[1,49],[1,62],[1,86],[1,67],[1,28],[1,116],[1,59],[1,49],[1,50],[1,95],[1,37],[1,17],[1,45],[1,115],[1,98],[1,5],[1,99],[1,94],[1,90],[1,91],[1,120],[1,103],[1,20],[1,11],[1,79],[1,86],[1,89],[1,82],[1,70],[1,112],[1,13],[1,75],[1,72],[1,68],[1,21],[1,110],[1,23],[1,77],[1,19],[1,86],[1,79],[1,73],[1,85],[1,87],[1,11],[1,83],[1,51],[1,1],[1,49],[1,29],[1,46],[1,55],[1,40],[1,43],[1,31],[1,35],[1,27],[1,81],[1,118],[1,40],[1,102],[1,88],[1,36],[1,95],[1,42],[1,69],[1,18],[1,7],[1,96],[1,6],[1,113],[1,80],[1,74],[1,0],[1,79],[1,114],[1,122],[1,111],[1,95],[1,37],[1,96],[1,91],[1,0],[1,97],[1,69],[1,15],[1,29],[1,15],[1,104],[1,41],[1,121],[1,107],[1,9],[1,105],[1,106],[1,60],[1,49],[1,108],[1,109],[1,54],[1,48],[1,83],[1,25],[1,14],[1,91],[1,100],[1,32],[1,4],[1,69],[1,94],[1,47],[1,37],[1,31],[1,41],[1,52],[1,28],[1,39],[1,20],[1,12],[1,6],[1,92],[1,66],[1,65],[1,0],[1,65],[1,69],[1,55],[1,2],[1,68],[1,87],[1,19],[1,81],[1,123],[1,22],[1,86],[1,44],[1,54],[1,1],[1,3],[1,9],[1,45],[1,63],[1,65],[1,56],[1,46],[1,8],[1,57],[1,49],[1,63],[1,53],[1,11],[1,46],[1,61],[1,35],[1,38],[1,33],[1,37],[1,14],[1,26],[1,80],[1,68],[1,62],[1,14],[1,24],[1,69],[1,8],[1,57],[1,2],[1,76],[1,101],[1,12],[1,14],[1,23],[1,119],[1,84],[2,97],[2,59],[2,44],[2,23],[2,95],[2,43],[2,47],[2,54],[2,48],[2,41],[2,8],[2,1],[2,18],[2,100],[2,224],[2,52],[2,105],[2,104],[2,73],[2,75],[2,103],[2,101],[2,10],[2,102],[2,45],[2,26],[2,107],[2,38],[2,108],[2,93],[2,225],[2,106],[2,81],[2,74],[2,96],[2,24],[2,14],[2,109],[2,83],[2,78],[2,19],[2,8],[2,76],[2,139],[2,23],[2,138],[2,10],[2,77],[2,135],[2,37],[2,31],[2,47],[2,13],[2,151],[2,30],[2,22],[2,64],[2,21],[2,65],[2,62],[2,228],[2,137],[2,72],[2,136],[2,128],[2,130],[2,61],[2,89],[2,227],[2,0],[2,6],[2,129],[2,69],[2,66],[2,134],[2,132],[2,20],[2,65],[2,131],[2,133],[2,10],[2,176],[2,23],[2,3],[2,20],[2,198],[2,16],[2,174],[2,87],[2,33],[2,92],[2,11],[2,7],[2,175],[2,147],[2,172],[2,0],[2,25],[2,45],[2,89],[2,13],[2,27],[2,46],[2,191],[2,57],[2,0],[2,10],[2,183],[2,170],[2,28],[2,41],[2,9],[2,16],[2,148],[2,41],[2,48],[2,3],[2,149],[2,140],[2,147],[2,7],[2,140],[2,156],[2,29],[2,9],[2,157],[2,90],[2,155],[2,118],[2,115],[2,113],[2,39],[2,25],[2,34],[2,114],[2,92],[2,17],[2,112],[2,226],[2,111],[2,89],[2,110],[2,66],[2,119],[2,121],[2,62],[2,70],[2,68],[2,120],[2,33],[2,34],[2,38],[2,122],[2,124],[2,6],[2,123],[2,126],[2,60],[2,22],[2,4],[2,127],[2,1],[2,125],[2,98],[2,86],[2,76],[2,84],[2,116],[2,67],[2,117],[2,78],[2,196],[2,2],[2,10],[2,194],[2,193],[2,195],[2,48],[2,15],[2,50],[2,54],[2,202],[2,0],[2,201],[3,2],[3,4],[3,5],[3,8],[3,13],[3,11],[3,6],[3,7],[3,15],[3,3],[3,9],[3,10],[3,14],[3,1],[3,12],[3,0]];
const BATCH_FILES = ["evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-8-19.v1.json","evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-20-51.v1.json","evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-52-103.v1.json","evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-matthew.v1.json"];
const BATCH_REUSE = [{"skillId":5003,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/0/skillCost"},{"skillId":5007,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/1/skillCost"},{"skillId":5015,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/2/skillCost"},{"skillId":5020,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/3/skillCost"},{"skillId":5023,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/4/skillCost"},{"skillId":5025,"ownerReference":"canonical/hero-16-ordinary-skills.v1.json#/records/3/SkillCost"},{"skillId":6003,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/6/skillCost"},{"skillId":6004,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/7/skillCost"},{"skillId":6005,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/8/skillCost"},{"skillId":6006,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/9/skillCost"},{"skillId":10102,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/10/skillCost"},{"skillId":10105,"ownerReference":"canonical/hero-16-ordinary-skills.v1.json#/records/6/SkillCost"},{"skillId":10113,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/11/skillCost"},{"skillId":10204,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/12/skillCost"},{"skillId":10206,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/13/skillCost"},{"skillId":10207,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/14/skillCost"},{"skillId":10209,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/15/skillCost"},{"skillId":10224,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/17/skillCost"},{"skillId":10301,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/19/skillCost"},{"skillId":10302,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/20/skillCost"},{"skillId":10303,"ownerReference":"canonical/hero-16-ordinary-skills.v1.json#/records/4/SkillCost"},{"skillId":10305,"ownerReference":"canonical/hero-16-ordinary-skills.v1.json#/records/5/SkillCost"},{"skillId":10311,"ownerReference":"canonical/hero-16-ordinary-skills.v1.json#/records/1/SkillCost"},{"skillId":10314,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/21/skillCost"},{"skillId":10324,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/22/skillCost"},{"skillId":10328,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/23/skillCost"},{"skillId":10401,"ownerReference":"canonical/hero-16-ordinary-skills.v1.json#/records/0/SkillCost"},{"skillId":10403,"ownerReference":"canonical/hero-16-ordinary-skills.v1.json#/records/2/SkillCost"},{"skillId":10418,"ownerReference":"canonical/hero-16-ordinary-skills.v1.json#/records/8/SkillCost"},{"skillId":10705,"ownerReference":"canonical/hero-15-ordinary-skill-costs.v1.json#/records/4/skillCost"},{"skillId":10707,"ownerReference":"canonical/hero-15-ordinary-skill-costs.v1.json#/records/3/skillCost"},{"skillId":10708,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/24/skillCost"},{"skillId":10802,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/25/skillCost"},{"skillId":10803,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/26/skillCost"},{"skillId":10805,"ownerReference":"canonical/hero-15-ordinary-skill-costs.v1.json#/records/2/skillCost"},{"skillId":10811,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/28/skillCost"},{"skillId":10838,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/30/skillCost"},{"skillId":11749,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/32/skillCost"}];

async function validateFirst65(root, owner, ownerBytes) {
  costCheck(owner?.scope === BATCH_SCOPE, 'BATCH_SCOPE', 'First65 owner scope mismatch');
  const {value: proof, bytes} = await readCostFile(root, BATCH_PROOF, 'First65 proof').catch(error => {
    throw new Error(error.message.replace('[ACQUIRED_COST_LOAD]', '[ACQUIRED_COST_BATCH_LOAD]'));
  });
  costCheck(hasCostKeys(owner, ['schemaVersion','scope','records','reused']) && owner.records.slice(38).every(r => hasCostKeys(r,['skillId','skillCost','provenance'])) && Array.isArray(owner.reused), 'BATCH_SCHEMA', 'First65 owner schema mismatch');
  costCheck(hasCostKeys(proof,['schemaVersion','source','records']) && proof.schemaVersion===1 && Array.isArray(proof.records) && proof.records.every(r=>hasCostKeys(r,['sourceRecordIndex','fieldLocator','rawRecord']) && hasCostKeys(r.rawRecord,['ID','SkillCost'])), 'BATCH_SCHEMA','First65 proof schema mismatch');
  costCheck(isDeepStrictEqual(proof.source, {repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}), 'BATCH_SOURCE','Frozen source pin mismatch');
  const rel=await readJson(root,'canonical/hero-job-level-skill-acquisition-references-internal.v1.json');
  const rows=rel.records.filter(r=>BATCH_HEROES.has(r.heroId));
  costCheck(rows.every(r=>r.referenceKind==='JOB_LEVEL_SKILL_ACQUISITION' && r.sourceField==='ConfigDataJobLevelInfo.GotSkill_ID' && r.endpointNamespace==='ConfigDataSkillInfo.ID') && costHash(JSON.stringify(rows.map(r=>[r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId])))==='51587dd487c7461eb83058b3d64ca662e01cf99f56560f052ac35b531615da64','BATCH_RELATION','Approved first65 acquisition projection mismatch');
  const deps=await Promise.all(BATCH_FILES.map(p=>readJson(root,p)));
  for (const [i,r] of rows.entries()) {const [file,ordinal]=BATCH_ENDPOINTS[i]; const entry=deps[file]?.skills?.[ordinal]; costCheck(r.provenance?.endpoint===`${BATCH_FILES[file]}#/skills/${ordinal}/ID` && entry?.ID===r.skillId && entry.recordIndex===BATCH_FACTS.get(r.skillId)?.[0],'BATCH_ENDPOINT','First65 acquisition endpoint mismatch');}
  const old15=await readJson(root,hero15CostCanonicalPath), old16=await readJson(root,'canonical/hero-16-ordinary-skills.v1.json');
  const existing=new Set([...old15.records,...old16.records,...owner.records.slice(0,38)].map(r=>r.skillId));
  for(const r of owner.records.slice(38)) costCheck(!existing.has(r.skillId),'BATCH_OWNER_CONFLICT',`Existing cost owner for ${r.skillId}`);
  costCheck(isDeepStrictEqual(owner.reused.slice(2), BATCH_REUSE),'BATCH_REUSE','First65 reused cost references mismatch');
  for(const r of BATCH_REUSE){const [path,fragment]=r.ownerReference.split('#/records/'); const [index,key]=fragment.split('/'); const doc=path===acquiredCostOwner?owner:path===hero15CostCanonicalPath?old15:old16; const row=doc.records[Number(index)]; costCheck(row?.skillId===r.skillId && row?.[key]===BATCH_FACTS.get(r.skillId)?.[1] && (path!==acquiredCostOwner || Number(index)<38),'BATCH_REUSE','First65 reused cost references mismatch');}
  const ids=[...BATCH_FACTS.keys()].filter(id=>!existing.has(id));
  costCheck(isDeepStrictEqual(owner.records.slice(38).map(r=>r.skillId),ids),'BATCH_SET','First65 owner ID set or order mismatch');
  costCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'BATCH_SET','First65 proof ID set or order mismatch');
  for(const r of proof.records){const id=r.rawRecord.ID,[idx,c]=BATCH_FACTS.get(id);costCheck(r.sourceRecordIndex===idx && r.fieldLocator===`/${idx}/SkillCost`,'BATCH_LOCATOR',`Physical source locator mismatch for ${id}`);costCheck(r.rawRecord.SkillCost===c,'BATCH_VALUE',`Frozen source SkillCost mismatch for ${id}`);}
  costCheck(costHash(JSON.stringify(proof.records))==='4f92f515f5076ba1b29499a87974f11d85719cb8c0a676c03609f6cf6ed111a3','BATCH_VALUE','First65 ordered proof records digest mismatch');
  for(const [i,r] of owner.records.slice(38).entries()){costCheck(r.skillCost===proof.records[i].rawRecord.SkillCost,'BATCH_CANONICAL',`Canonical SkillCost mismatch for ${r.skillId}`);costCheck(r.provenance===`${BATCH_PROOF}#/records/${i}/rawRecord/SkillCost`,'BATCH_CANONICAL',`Proof pointer mismatch for ${r.skillId}`);}
  costCheck(costHash(bytes)==='e3448cbf38f101c987a5528c14fcceac9a3b43d97360b6d4ad72249f753b7af7','BATCH_BYTES','First65 proof bytes mismatch');
  costCheck(costHash(ownerBytes)==='2537ed24947f9460f691be0b6b28e6f09b8f326feee9978383c7d494358d7010','BATCH_BYTES','Owner bytes mismatch');
}

const SECOND_SCOPE = "NORMAL job-level acquired ordinary SkillCost pilot and two 65 Hero batches";
const SECOND_PROOF = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-second65.v1.json";
const SECOND_HEROES = [77,78,79,80,81,82,83,84,85,86,87,88,89,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,108,109,110,111,112,113,114,115,116,118,119,120,121,122,123,124,125,126,127,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145];
const SECOND_FACTS = [[5003,[1768,1]],[5004,[1769,1]],[5005,[1770,1]],[5007,[1772,1]],[5008,[1773,1]],[5009,[1774,1]],[5012,[1776,1]],[5014,[1778,1]],[5015,[1779,1]],[5016,[1780,1]],[5021,[1784,1]],[5022,[1785,1]],[5023,[1786,1]],[5024,[1787,1]],[5025,[1788,1]],[5028,[1791,1]],[5093,[1792,2]],[5098,[1794,1]],[5100,[1795,2]],[6003,[1799,1]],[6004,[1800,1]],[6005,[1801,1]],[6007,[1803,2]],[6008,[1804,2]],[10101,[1806,2]],[10102,[1807,2]],[10103,[1808,2]],[10104,[1809,2]],[10105,[1810,2]],[10109,[1814,2]],[10116,[1818,1]],[10201,[1821,2]],[10203,[1823,1]],[10204,[1824,1]],[10205,[1825,2]],[10206,[1826,2]],[10207,[1828,1]],[10208,[1829,2]],[10209,[1830,2]],[10210,[1831,1]],[10214,[2099,1]],[10216,[1834,1]],[10218,[1835,2]],[10223,[1838,2]],[10224,[1839,1]],[10225,[1840,2]],[10301,[1841,2]],[10302,[1843,2]],[10304,[1845,2]],[10305,[1846,2]],[10306,[1847,1]],[10309,[1850,2]],[10311,[1852,1]],[10314,[1853,1]],[10321,[1855,2]],[10324,[1857,2]],[10326,[1859,2]],[10328,[1860,2]],[10401,[1862,2]],[10403,[1864,2]],[10405,[1866,1]],[10406,[1867,2]],[10408,[1869,2]],[10418,[1876,1]],[10503,[1881,2]],[10601,[1884,2]],[10604,[1887,2]],[10606,[1889,1]],[10702,[1891,2]],[10703,[1892,1]],[10704,[1893,2]],[10705,[1894,1]],[10706,[1895,2]],[10707,[1896,1]],[10708,[1897,2]],[10712,[1901,2]],[10713,[1902,2]],[10714,[1903,2]],[10715,[1904,2]],[10716,[1905,2]],[10717,[1907,2]],[10718,[1908,2]],[10802,[1914,2]],[10803,[1915,2]],[10804,[1916,2]],[10805,[1917,2]],[10806,[1919,2]],[10808,[1923,2]],[10809,[1924,2]],[10811,[1926,2]],[10813,[1929,2]],[10815,[1931,2]],[10819,[1935,2]],[10829,[1942,1]],[10838,[1947,1]],[10841,[1949,2]],[11703,[1953,1]],[11704,[1954,2]],[11706,[1956,1]],[11708,[1958,1]],[11710,[1959,1]],[11711,[1960,2]],[11720,[1964,1]],[11723,[1965,1]],[11739,[1981,2]],[11748,[1990,1]],[11749,[1991,2]],[11779,[2021,2]],[11781,[2023,2]],[11788,[2030,1]],[11790,[2032,2]],[11791,[2033,2]],[12001,[2043,1]],[12003,[2045,2]],[12004,[2046,2]],[12005,[2047,2]],[12006,[2048,2]],[12007,[2049,2]],[12008,[2050,2]],[12009,[2051,2]],[12012,[2054,2]],[12014,[2056,2]],[12015,[2057,2]],[12016,[2058,1]],[12018,[2061,2]],[12021,[2064,2]],[12023,[2066,2]],[12025,[2068,2]],[12026,[2069,2]],[12030,[2073,2]],[12031,[2074,1]],[12032,[2075,2]],[12034,[2077,2]],[12037,[2080,1]],[12038,[2081,2]],[12040,[2083,2]],[12041,[2084,2]],[12046,[2089,2]],[12048,[2091,1]],[12049,[2092,2]],[12052,[2095,2]],[12057,[2100,1]],[12058,[2102,2]],[12059,[2103,1]],[12060,[2104,1]],[12061,[2105,2]],[12062,[2106,2]],[12063,[2107,2]],[12069,[2113,2]],[12070,[2114,1]],[12071,[2115,2]],[12072,[2116,1]],[12073,[2117,2]],[12074,[2118,2]],[12075,[2122,2]],[12081,[2129,1]],[12090,[2139,1]],[12094,[2143,2]],[12095,[2144,2]],[12096,[2145,2]],[12097,[2146,2]],[12102,[2154,2]],[12103,[2155,2]],[12104,[2156,1]],[12105,[2157,2]],[12106,[2158,1]],[12112,[2167,1]],[12113,[2168,1]],[12114,[2169,1]],[12115,[2170,2]],[12116,[2171,2]],[12123,[2178,1]],[12124,[2180,2]],[12125,[2181,2]],[12126,[2182,2]],[12127,[2183,1]],[12133,[2189,2]],[12134,[2190,2]],[12136,[2192,2]],[12137,[2193,2]],[12138,[2194,1]],[12139,[2195,2]],[12140,[2197,2]],[12147,[2209,1]],[12148,[2210,2]],[12149,[2211,2]],[12150,[2212,1]],[12151,[2213,2]],[12152,[2214,2]],[12153,[2216,2]],[12162,[2228,2]],[12163,[2229,2]],[12164,[2230,2]],[12166,[2232,1]],[12167,[2234,2]],[12172,[2240,2]],[12173,[2241,1]],[12174,[2242,2]],[12176,[2244,1]],[12177,[2245,2]],[12179,[2247,2]],[12180,[2248,1]],[12181,[2249,2]],[12182,[2250,2]],[12183,[2251,1]],[12185,[2253,2]],[12186,[2254,2]],[12187,[2255,1]],[12188,[2256,1]],[12189,[2257,2]],[12195,[2266,1]],[12196,[2268,2]],[12197,[2270,2]],[12198,[2271,1]],[12199,[2272,1]],[12200,[2273,2]],[12210,[2290,2]],[12215,[2295,1]],[12216,[2296,2]],[12217,[2297,1]],[12218,[2298,1]],[12219,[2299,2]],[12223,[2307,2]],[12224,[2308,1]],[12225,[2309,1]],[12226,[2310,2]],[12227,[2311,1]],[12228,[2312,2]],[12238,[2334,1]],[12239,[2335,2]],[12240,[2336,2]],[12241,[2337,2]],[12242,[2338,1]],[12244,[2340,1]],[12245,[2341,2]],[12249,[2346,2]],[12250,[2347,2]],[12251,[2348,2]],[12252,[2350,2]],[12260,[2365,1]],[12261,[2366,2]],[12266,[2380,1]],[12267,[2381,2]],[12269,[2385,2]],[12270,[2387,2]],[12271,[2388,1]],[12280,[2403,1]],[12281,[2404,2]],[12282,[2405,2]],[12288,[2413,1]],[12289,[2415,2]],[12290,[2416,2]],[12291,[2417,2]],[12292,[2418,1]],[12293,[2419,2]],[12294,[2420,1]],[12295,[2421,2]],[12303,[2429,2]],[12304,[2430,2]],[12305,[2431,1]],[12306,[2432,1]],[12307,[2433,2]],[12308,[2434,2]],[12311,[2437,1]],[12313,[2439,2]],[12314,[2440,2]],[12318,[2446,2]],[12319,[2447,1]],[12320,[2448,1]],[12321,[2449,2]],[12324,[2454,1]],[12325,[2458,2]],[12326,[2459,2]],[12337,[2475,1]],[12338,[2476,2]],[12339,[2479,2]],[12352,[2494,1]],[12354,[2496,1]],[12355,[2497,2]],[12356,[2498,2]],[12357,[2499,1]],[12358,[2500,2]],[12359,[2501,1]],[12360,[2502,2]],[12410,[2562,2]],[12411,[2563,2]],[12412,[2564,2]],[20001,[3301,2]]];
const SECOND_ENDPOINTS = [[0,8],[0,41],[0,197],[0,35],[0,192],[0,47],[0,51],[0,90],[0,44],[0,88],[0,12],[0,200],[0,87],[0,199],[0,41],[0,50],[0,141],[0,8],[0,142],[0,35],[0,5],[0,107],[0,46],[0,143],[0,9],[0,144],[0,25],[0,108],[0,20],[0,145],[0,82],[0,76],[0,55],[0,10],[0,146],[0,158],[0,135],[0,159],[0,80],[0,5],[0,160],[0,28],[0,89],[0,43],[0,161],[0,34],[0,162],[0,140],[0,94],[0,165],[0,163],[0,21],[0,10],[0,71],[0,12],[0,164],[0,48],[0,29],[0,166],[0,4],[0,167],[0,49],[0,9],[0,6],[0,36],[0,168],[0,22],[0,169],[0,8],[0,39],[0,107],[0,42],[0,176],[0,170],[0,40],[0,108],[0,135],[0,171],[0,8],[0,154],[0,147],[0,49],[0,61],[0,12],[0,150],[0,2],[0,32],[0,84],[0,83],[0,152],[0,8],[0,153],[0,180],[0,179],[0,23],[0,14],[0,108],[0,181],[0,83],[0,182],[0,19],[0,76],[0,85],[0,82],[0,177],[0,178],[0,13],[0,63],[0,185],[0,72],[0,64],[0,20],[0,186],[0,179],[0,184],[0,187],[0,189],[0,188],[0,21],[0,190],[0,192],[0,99],[0,89],[0,17],[0,45],[0,16],[0,91],[0,171],[0,156],[0,20],[0,66],[0,85],[0,82],[0,67],[0,214],[0,78],[0,204],[0,39],[0,58],[0,32],[0,171],[0,173],[0,208],[0,56],[0,47],[0,53],[0,223],[0,34],[0,43],[0,222],[0,2],[0,219],[0,218],[0,220],[0,36],[0,221],[0,63],[0,2],[0,215],[0,23],[0,216],[0,79],[0,217],[0,203],[0,212],[0,47],[0,51],[0,48],[0,213],[0,0],[0,52],[0,13],[0,211],[0,85],[0,210],[0,136],[0,93],[0,209],[0,205],[0,60],[0,19],[0,6],[0,206],[0,1],[0,207],[1,10],[1,38],[1,210],[1,39],[1,209],[1,208],[1,23],[1,198],[1,78],[1,63],[1,199],[1,201],[1,64],[1,200],[1,28],[1,94],[1,108],[1,195],[1,196],[1,197],[1,33],[1,67],[1,66],[1,69],[1,169],[1,70],[1,170],[1,97],[1,178],[1,72],[1,78],[1,6],[1,179],[1,73],[1,180],[1,30],[1,113],[1,10],[1,18],[1,50],[1,49],[1,112],[1,114],[1,2],[1,84],[1,65],[1,87],[1,103],[1,95],[1,115],[1,111],[1,171],[1,109],[1,99],[1,51],[1,102],[1,94],[1,19],[1,172],[1,62],[1,60],[1,16],[1,149],[1,71],[1,59],[1,150],[1,100],[1,4],[1,73],[1,44],[1,151],[1,82],[1,19],[1,152],[1,153],[1,46],[1,128],[1,48],[1,4],[1,129],[1,130],[1,5],[1,42],[1,26],[1,62],[1,84],[1,133],[1,131],[1,134],[1,108],[1,132],[1,191],[1,31],[1,13],[1,40],[1,39],[1,189],[1,190],[1,102],[1,62],[1,84],[1,193],[1,192],[1,73],[1,79],[1,194],[1,70],[1,17],[1,5],[1,73],[1,136],[1,107],[1,137],[1,81],[1,135],[1,92],[1,25],[1,88],[1,56],[1,138],[1,139],[1,110],[1,12],[1,45],[1,22],[1,155],[1,106],[1,34],[1,156],[1,157],[1,154],[1,45],[1,41],[1,6],[1,29],[1,158],[1,159],[1,47],[1,53],[1,103],[1,0],[1,105],[1,204],[1,52],[1,202],[1,24],[1,203],[1,72],[1,116],[1,80],[1,81],[1,117],[1,97],[1,103],[1,74],[1,68],[1,60],[1,26],[1,174],[1,69],[1,173],[1,175],[1,67],[1,98],[1,94],[1,118],[1,11],[1,43],[1,7],[1,120],[1,119],[1,61],[1,5],[1,62],[1,60],[1,241],[1,70],[1,81],[1,233],[1,21],[1,10],[1,27],[1,32],[1,235],[1,93],[1,38],[1,234],[1,17],[1,84],[1,121],[1,6],[1,81],[1,10],[1,122],[1,21],[1,13],[1,104],[1,123],[1,98],[1,124],[1,77],[1,38],[1,127],[1,15],[1,36],[1,125],[1,14],[1,126],[1,146],[1,147],[1,145],[1,148],[1,69],[1,9],[1,70],[1,32],[1,43],[1,141],[1,27],[1,142],[1,35],[1,140],[1,108],[1,101],[1,21],[1,19],[1,143],[1,10],[1,144],[1,0],[1,44],[1,168],[1,160],[1,37],[1,162],[1,161],[1,89],[1,86],[1,90],[1,164],[1,167],[1,87],[1,163],[1,107],[1,14],[1,21],[1,33],[1,165],[1,35],[1,166],[1,1],[1,33],[1,98],[1,19],[1,184],[1,185],[1,186],[1,87],[1,182],[1,83],[1,181],[1,183],[1,75],[1,76],[1,58],[1,56],[1,10],[1,187],[1,188],[1,5],[1,99],[1,3],[1,216],[1,214],[1,215],[1,37],[1,15],[1,44],[1,0],[1,217],[1,218],[1,5],[1,23],[1,8],[1,219],[1,4],[1,40],[1,11],[1,220],[1,33],[1,82],[1,221]];
const SECOND_FILES = ["evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-52-103.v1.json","evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-104-99168.v1.json"];
const SECOND_REUSE = [{"skillId":5004,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/38/skillCost"},{"skillId":5005,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/39/skillCost"},{"skillId":5008,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/40/skillCost"},{"skillId":5009,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/41/skillCost"},{"skillId":5012,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/42/skillCost"},{"skillId":5014,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/44/skillCost"},{"skillId":5016,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/45/skillCost"},{"skillId":5021,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/46/skillCost"},{"skillId":5022,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/47/skillCost"},{"skillId":5024,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/48/skillCost"},{"skillId":5028,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/49/skillCost"},{"skillId":5093,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/5/skillCost"},{"skillId":5098,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/51/skillCost"},{"skillId":5100,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/52/skillCost"},{"skillId":6007,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/53/skillCost"},{"skillId":6008,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/54/skillCost"},{"skillId":10101,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/55/skillCost"},{"skillId":10103,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/56/skillCost"},{"skillId":10104,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/57/skillCost"},{"skillId":10109,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/61/skillCost"},{"skillId":10116,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/63/skillCost"},{"skillId":10201,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/64/skillCost"},{"skillId":10203,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/66/skillCost"},{"skillId":10205,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/67/skillCost"},{"skillId":10208,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/68/skillCost"},{"skillId":10210,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/69/skillCost"},{"skillId":10214,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/70/skillCost"},{"skillId":10216,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/71/skillCost"},{"skillId":10218,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/72/skillCost"},{"skillId":10223,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/73/skillCost"},{"skillId":10225,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/18/skillCost"},{"skillId":10304,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/74/skillCost"},{"skillId":10306,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/75/skillCost"},{"skillId":10309,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/76/skillCost"},{"skillId":10321,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/77/skillCost"},{"skillId":10326,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/78/skillCost"},{"skillId":10405,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/81/skillCost"},{"skillId":10406,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/82/skillCost"},{"skillId":10408,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/83/skillCost"},{"skillId":10503,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/87/skillCost"},{"skillId":10601,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/89/skillCost"},{"skillId":10604,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/92/skillCost"},{"skillId":10606,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/93/skillCost"},{"skillId":10702,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/95/skillCost"},{"skillId":10703,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/96/skillCost"},{"skillId":10704,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/97/skillCost"},{"skillId":10706,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/98/skillCost"},{"skillId":10712,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/101/skillCost"},{"skillId":10713,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/102/skillCost"},{"skillId":10714,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/103/skillCost"},{"skillId":10715,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/104/skillCost"},{"skillId":10716,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/105/skillCost"},{"skillId":10717,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/106/skillCost"},{"skillId":10718,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/107/skillCost"},{"skillId":10806,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/109/skillCost"},{"skillId":10808,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/27/skillCost"},{"skillId":10809,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/110/skillCost"},{"skillId":10813,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/111/skillCost"},{"skillId":10815,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/29/skillCost"},{"skillId":10819,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/114/skillCost"},{"skillId":10829,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/116/skillCost"},{"skillId":10841,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/119/skillCost"},{"skillId":11703,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/122/skillCost"},{"skillId":11704,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/123/skillCost"},{"skillId":11706,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/125/skillCost"},{"skillId":11708,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/126/skillCost"},{"skillId":11710,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/127/skillCost"},{"skillId":11711,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/128/skillCost"},{"skillId":11720,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/131/skillCost"},{"skillId":11723,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/132/skillCost"},{"skillId":11748,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/152/skillCost"},{"skillId":11779,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/175/skillCost"},{"skillId":11781,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/177/skillCost"},{"skillId":11788,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/181/skillCost"},{"skillId":11790,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/183/skillCost"},{"skillId":11791,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/184/skillCost"},{"skillId":12001,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/204/skillCost"},{"skillId":12009,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/205/skillCost"},{"skillId":12018,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/210/skillCost"},{"skillId":12046,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/36/skillCost"},{"skillId":12048,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/212/skillCost"},{"skillId":12090,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/218/skillCost"},{"skillId":12095,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/222/skillCost"},{"skillId":20001,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/226/skillCost"}];

async function validateSecond65(root, owner, ownerBytes) {
 costCheck(owner?.scope===SECOND_SCOPE,'SECOND_SCOPE','Second65 owner scope mismatch');
 const {value:proof,bytes}=await readCostFile(root,SECOND_PROOF,'Second65 proof').catch(e=>{throw new Error(e.message.replace('[ACQUIRED_COST_LOAD]','[ACQUIRED_COST_SECOND_LOAD]'));});
 costCheck(hasCostKeys(owner,['schemaVersion','scope','records','reused']) && owner.records.slice(228).every(r=>hasCostKeys(r,['skillId','skillCost','provenance'])) && Array.isArray(owner.reused),'SECOND_SCHEMA','Second65 owner schema mismatch');
 costCheck(hasCostKeys(proof,['schemaVersion','source','records'])&&proof.schemaVersion===1&&Array.isArray(proof.records)&&proof.records.every(r=>hasCostKeys(r,['sourceRecordIndex','fieldLocator','rawRecord'])&&hasCostKeys(r.rawRecord,['ID','SkillCost'])),'SECOND_SCHEMA','Second65 proof schema mismatch');
 costCheck(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),'SECOND_SOURCE','Frozen source pin mismatch');
 const facts=new Map(SECOND_FACTS), rel=await readJson(root,'canonical/hero-job-level-skill-acquisition-references-internal.v1.json');const rows=rel.records.filter(r=>SECOND_HEROES.includes(r.heroId));
 costCheck(rows.every(r=>r.referenceKind==='JOB_LEVEL_SKILL_ACQUISITION'&&r.sourceField==='ConfigDataJobLevelInfo.GotSkill_ID'&&r.endpointNamespace==='ConfigDataSkillInfo.ID')&&costHash(JSON.stringify(rows.map(r=>[r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId])))==='fc3e5fbbb88d9c127bcf017a0ec19b50eeab9b6276d68744af85e37db5dc6bc0','SECOND_RELATION','Approved second65 acquisition projection mismatch');
 const deps=await Promise.all(SECOND_FILES.map(p=>readJson(root,p)));for(const [i,r] of rows.entries()){const [file,ordinal]=SECOND_ENDPOINTS[i],e=deps[file]?.skills?.[ordinal];costCheck(r.provenance?.endpoint===`${SECOND_FILES[file]}#/skills/${ordinal}/ID`&&e?.ID===r.skillId&&e.recordIndex===facts.get(r.skillId)?.[0],'SECOND_ENDPOINT','Second65 acquisition endpoint mismatch');}
 const h15=await readJson(root,hero15CostCanonicalPath),h16=await readJson(root,'canonical/hero-16-ordinary-skills.v1.json');const existing=new Set([...h15.records,...h16.records,...owner.records.slice(0,228)].map(r=>r.skillId));
 for(const r of owner.records.slice(228))costCheck(!existing.has(r.skillId),'SECOND_OWNER_CONFLICT',`Existing cost owner for ${r.skillId}`);
 costCheck(isDeepStrictEqual(owner.reused.slice(40),SECOND_REUSE),'SECOND_REUSE','Second65 reused cost references mismatch');
 for(const r of owner.reused){if(!facts.has(r.skillId))continue;const [path,fragment]=r.ownerReference.split('#/records/');const [idx,key]=fragment.split('/');const doc=path===acquiredCostOwner?owner:path===hero15CostCanonicalPath?h15:h16;const row=doc.records[Number(idx)];costCheck(row?.skillId===r.skillId&&row?.[key]===facts.get(r.skillId)?.[1]&&(path!==acquiredCostOwner||Number(idx)<228),'SECOND_REUSE','Second65 reused cost references mismatch');}
 const ids=[...facts.keys()].filter(id=>!existing.has(id));costCheck(isDeepStrictEqual(owner.records.slice(228).map(r=>r.skillId),ids),'SECOND_SET','Second65 owner ID set or order mismatch');costCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'SECOND_SET','Second65 proof ID set or order mismatch');
 for(const r of proof.records){const id=r.rawRecord.ID,[idx,c]=facts.get(id);costCheck(r.sourceRecordIndex===idx&&r.fieldLocator===`/${idx}/SkillCost`,'SECOND_LOCATOR',`Physical source locator mismatch for ${id}`);costCheck(r.rawRecord.SkillCost===c,'SECOND_VALUE',`Frozen source SkillCost mismatch for ${id}`);}
 costCheck(costHash(JSON.stringify(proof.records))==='316af2fdcf3c7775f89cc4aa0c554eb204653025a93c1c058a7816962a5fdf1e','SECOND_VALUE','Second65 ordered proof records digest mismatch');
 for(const [i,r] of owner.records.slice(228).entries()){costCheck(r.skillCost===proof.records[i].rawRecord.SkillCost,'SECOND_CANONICAL',`Canonical SkillCost mismatch for ${r.skillId}`);costCheck(r.provenance===`${SECOND_PROOF}#/records/${i}/rawRecord/SkillCost`,'SECOND_CANONICAL',`Proof pointer mismatch for ${r.skillId}`);}
 costCheck(costHash(bytes)==='edd9b8191639e49b0855e383885840c259cd921b32cc3394f9acaca4837f7278','SECOND_BYTES','Second65 proof bytes mismatch');costCheck(costHash(ownerBytes)==='e2f029914d34cbeff09698c6c7f1cacd94cc71dafd7a26aafb1cb07a9f1d9651','SECOND_BYTES','Owner bytes mismatch');
}

const THIRD_SCOPE = "NORMAL job-level acquired ordinary SkillCost pilot and three 65 Hero batches";
const THIRD_PROOF = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-third65.v1.json";
const THIRD_HEROES = [146,147,148,99161,99162,99163,99164,99165,99166,99167,99168,99169,99170,99171,99172,99173,99174,99175,99176,99177,99178,99179,99180,99181,99182,99183,99184,99185,99186,99187,99188,99189,99190,99191,99192,99193,99194,99195,99196,99197,99198,99199,99200,99201,99202,99203,99204,99205,99206,99207,99208,99209,99210,99211,99212,99213,99214,99215,99216,99217,99218,99219,99220,99221,99222];
const THIRD_FACTS = [[5003,[1768,1]],[5004,[1769,1]],[5005,[1770,1]],[5007,[1772,1]],[5009,[1774,1]],[5012,[1776,1]],[5014,[1778,1]],[5015,[1779,1]],[5016,[1780,1]],[5023,[1786,1]],[5024,[1787,1]],[5025,[1788,1]],[5098,[1794,1]],[6003,[1799,1]],[6004,[1800,1]],[6005,[1801,1]],[6007,[1803,2]],[6008,[1804,2]],[6009,[1805,1]],[10101,[1806,2]],[10102,[1807,2]],[10103,[1808,2]],[10104,[1809,2]],[10105,[1810,2]],[10108,[1813,1]],[10109,[1814,2]],[10114,[1817,2]],[10116,[1818,1]],[10201,[1821,2]],[10203,[1823,1]],[10204,[1824,1]],[10205,[1825,2]],[10206,[1826,2]],[10208,[1829,2]],[10210,[1831,1]],[10218,[1835,2]],[10223,[1838,2]],[10225,[1840,2]],[10301,[1841,2]],[10302,[1843,2]],[10305,[1846,2]],[10311,[1852,1]],[10314,[1853,1]],[10324,[1857,2]],[10326,[1859,2]],[10401,[1862,2]],[10403,[1864,2]],[10404,[1865,2]],[10406,[1867,2]],[10415,[1874,2]],[10418,[1876,1]],[10501,[1879,2]],[10504,[1882,2]],[10601,[1884,2]],[10603,[1886,1]],[10604,[1887,2]],[10605,[1888,2]],[10606,[1889,1]],[10701,[1890,1]],[10702,[1891,2]],[10703,[1892,1]],[10704,[1893,2]],[10705,[1894,1]],[10706,[1895,2]],[10707,[1896,1]],[10708,[1897,2]],[10709,[1898,2]],[10711,[1900,2]],[10712,[1901,2]],[10713,[1902,2]],[10714,[1903,2]],[10716,[1905,2]],[10717,[1907,2]],[10718,[1908,2]],[10719,[1910,1]],[10802,[1914,2]],[10803,[1915,2]],[10804,[1916,2]],[10807,[1921,2]],[10809,[1924,2]],[10811,[1926,2]],[10813,[1929,2]],[10815,[1931,2]],[10819,[1935,2]],[10829,[1942,1]],[10838,[1947,1]],[10841,[1949,2]],[10842,[1950,2]],[11701,[1951,2]],[11703,[1953,1]],[11704,[1954,2]],[11706,[1956,1]],[11708,[1958,1]],[11710,[1959,1]],[11711,[1960,2]],[11713,[1961,2]],[11719,[1963,2]],[11720,[1964,1]],[11728,[1969,2]],[11739,[1981,2]],[11749,[1991,2]],[11750,[1992,2]],[11778,[2020,2]],[11779,[2021,2]],[11780,[2022,2]],[11781,[2023,2]],[11782,[2024,2]],[11785,[2027,2]],[11791,[2033,2]],[12001,[2043,1]],[12009,[2051,2]],[12046,[2089,2]],[12049,[2092,2]],[12052,[2095,2]],[12059,[2103,1]],[12068,[2112,1]],[12069,[2113,2]],[12081,[2129,1]],[12090,[2139,1]],[12095,[2144,2]],[12102,[2154,2]],[12210,[2290,2]],[12215,[2295,1]],[12217,[2297,1]],[12278,[2399,2]],[12279,[2400,1]],[12330,[2463,2]],[12331,[2465,1]],[12332,[2466,2]],[12340,[2480,1]],[12341,[2481,1]],[12342,[2482,2]],[12364,[2507,1]],[12365,[2508,2]],[12366,[2509,2]],[12368,[2511,1]],[12369,[2512,2]],[12378,[2521,1]],[12379,[2522,1]],[12380,[2523,2]],[12381,[2524,2]],[12383,[2526,1]],[12384,[2527,2]],[12385,[2528,2]],[12387,[2530,1]],[12388,[2531,2]],[12399,[2545,1]],[12400,[2546,2]],[12401,[2547,2]],[12402,[2548,1]],[12403,[2551,2]],[12417,[2569,1]],[12419,[2571,1]],[12423,[2576,1]],[12424,[2577,2]],[12426,[2582,1]],[12427,[2583,2]],[12430,[2587,2]],[12437,[2596,2]],[12439,[2601,2]],[12443,[2615,2]],[12444,[2616,1]],[12445,[2617,2]],[12448,[2620,1]],[12450,[2622,1]],[12451,[2623,2]],[12454,[2626,1]],[12455,[2627,2]],[12456,[2628,1]],[12457,[2629,2]],[12462,[2634,1]],[12463,[2635,2]],[12465,[2638,1]],[12468,[2641,1]],[12469,[2642,2]],[12470,[2643,2]],[12472,[2645,1]],[12473,[2646,2]],[12476,[2650,1]],[12477,[2651,2]],[12481,[2657,2]],[12483,[2673,1]],[12484,[2674,2]],[12486,[2676,1]],[12487,[2677,2]],[12489,[2680,1]],[12490,[2681,2]],[12492,[2684,2]],[12493,[2685,2]],[12496,[2688,1]],[12497,[2689,2]],[12500,[2693,2]],[12506,[2700,1]],[12507,[2701,2]],[12508,[2702,2]],[12510,[2704,1]],[12511,[2705,2]],[12522,[2706,2]],[12524,[2708,1]],[12525,[2709,2]],[12529,[2713,1]],[12532,[2718,1]],[12534,[2722,2]],[12536,[2724,1]],[12537,[2727,1]],[12543,[2735,1]],[12544,[2736,2]],[12547,[2739,1]],[12548,[2740,2]],[12550,[2744,1]],[12551,[2745,2]],[12553,[2747,1]],[12554,[2748,2]],[12556,[2750,1]],[12557,[2751,2]],[12558,[2752,2]],[12561,[2755,2]],[12563,[2759,1]],[12564,[2760,2]],[12566,[2762,1]],[12567,[2763,2]],[12569,[2769,1]],[12570,[2770,2]],[12573,[2773,1]],[12574,[2774,2]],[12576,[2776,1]],[12577,[2777,2]],[12579,[2779,1]],[12583,[2783,1]],[12584,[2784,2]],[12588,[2792,1]],[12589,[2793,2]],[12591,[2796,1]],[12592,[2797,2]],[12594,[2799,1]],[12595,[2800,2]],[12597,[2802,1]],[12598,[2803,2]],[12602,[2810,1]],[12603,[2811,2]],[12605,[2815,1]],[12606,[2816,2]],[12608,[2819,1]],[12609,[2820,2]],[12611,[2828,1]],[12613,[2831,2]],[12615,[2833,1]],[12616,[2834,2]],[12624,[2845,1]],[12625,[2846,1]],[12626,[2847,2]],[12627,[2848,2]]];
const THIRD_ENDPOINTS = [[0,87],[0,28],[0,55],[0,237],[0,29],[0,56],[0,236],[0,1],[0,87],[0,98],[0,239],[0,108],[0,238],[0,19],[0,56],[0,0],[0,45],[0,74],[0,240],[0,24],[0,22],[0,29],[0,65],[0,80],[0,177],[0,70],[0,16],[0,176],[0,206],[0,90],[0,205],[0,57],[0,29],[0,91],[0,101],[0,207],[0,7],[0,16],[0,95],[0,211],[0,97],[0,212],[0,213],[0,30],[0,89],[0,94],[0,226],[0,99],[0,225],[0,109],[0,228],[0,26],[0,227],[0,229],[0,96],[0,230],[0,100],[0,3],[0,49],[0,44],[0,54],[0,224],[0,222],[0,223],[0,90],[0,89],[0,57],[0,151],[0,86],[0,11],[0,19],[0,231],[0,78],[0,72],[0,85],[0,20],[0,232],[0,100],[0,52],[1,115],[1,66],[1,2],[1,10],[1,72],[1,116],[1,59],[1,117],[1,93],[1,30],[1,118],[1,120],[1,34],[1,119],[1,41],[1,121],[1,69],[1,65],[1,68],[1,67],[1,122],[1,70],[1,108],[1,32],[1,51],[1,123],[1,50],[1,1],[1,21],[1,2],[1,26],[1,84],[1,124],[1,17],[1,73],[1,81],[1,82],[1,14],[1,40],[1,84],[1,125],[1,107],[1,76],[1,45],[1,10],[1,126],[1,18],[1,96],[1,5],[1,46],[1,40],[1,129],[1,41],[1,128],[1,37],[1,95],[1,38],[1,127],[1,57],[1,83],[1,97],[1,70],[1,17],[1,78],[1,60],[1,2],[1,94],[1,57],[1,112],[1,13],[1,130],[1,29],[1,32],[1,131],[1,5],[1,35],[1,91],[1,132],[1,133],[1,10],[1,11],[1,22],[1,134],[1,44],[1,49],[1,87],[1,89],[1,54],[1,104],[1,136],[1,55],[1,135],[1,28],[1,40],[1,33],[1,18],[1,139],[1,16],[1,20],[1,19],[1,137],[1,29],[1,108],[1,85],[1,103],[1,138],[1,86],[1,8],[1,141],[1,140],[1,9],[1,79],[1,80],[1,13],[1,142],[1,143],[1,80],[1,57],[1,144],[1,99],[1,62],[1,70],[1,8],[1,27],[1,145],[1,16],[1,34],[1,4],[1,146],[1,80],[1,69],[1,62],[1,47],[1,147],[1,24],[1,78],[1,148],[1,47],[1,72],[1,69],[1,70],[1,101],[1,149],[1,0],[1,150],[1,98],[1,90],[1,151],[1,11],[1,52],[1,8],[1,19],[1,93],[1,35],[1,154],[1,153],[1,152],[1,43],[1,77],[1,13],[1,114],[1,9],[1,75],[1,74],[1,155],[1,105],[1,156],[1,36],[1,7],[1,157],[1,20],[1,44],[1,45],[1,0],[1,55],[1,158],[1,88],[1,111],[1,54],[1,47],[1,56],[1,29],[1,104],[1,163],[1,12],[1,162],[1,103],[1,164],[1,159],[1,30],[1,103],[1,160],[1,35],[1,161],[1,1],[1,165],[1,80],[1,77],[1,78],[1,74],[1,100],[1,166],[1,58],[1,71],[1,57],[1,109],[1,167],[1,102],[1,70],[1,23],[1,170],[1,42],[1,25],[1,95],[1,171],[1,37],[1,168],[1,63],[1,77],[1,169],[1,66],[1,2],[1,47],[1,176],[1,13],[1,98],[1,177],[1,15],[1,54],[1,1],[1,29],[1,173],[1,31],[1,0],[1,21],[1,20],[1,172],[1,22],[1,175],[1,174],[1,103],[1,95],[1,48],[1,45],[1,180],[1,77],[1,2],[1,181],[1,74],[1,9],[1,182],[1,179],[1,89],[1,54],[1,104],[1,178],[1,86],[1,92],[1,62],[1,94],[1,83],[1,183],[1,24],[1,74],[1,78],[1,41],[1,95],[1,1],[1,185],[1,38],[1,22],[1,184],[1,186],[1,187],[1,100],[1,82],[1,94],[1,2],[1,39],[1,29],[1,189],[1,188],[1,3],[1,154],[1,16],[1,20],[1,69],[1,191],[1,2],[1,73],[1,97],[1,70],[1,190],[1,192],[1,61],[1,193],[1,74],[1,64],[1,110],[1,113],[1,26],[1,104],[1,27],[1,1],[1,34],[1,194],[1,30],[1,0],[1,111],[1,44],[1,35],[1,195],[1,45],[1,196],[1,0],[1,106],[1,51],[1,197],[1,39],[1,7],[1,198],[1,53],[1,1],[1,98],[1,16],[1,200],[1,199],[1,55],[1,41],[1,201],[1,95],[1,43],[1,38],[1,5],[1,202],[1,203],[1,32],[1,48],[1,103],[1,34],[1,6],[1,204],[1,205],[1,27],[1,154],[1,20],[1,30],[1,6],[1,206],[1,207],[1,46],[1,27],[1,3],[1,208],[1,1],[1,39],[2,64],[2,52],[2,72],[2,19],[2,97],[2,96],[2,68],[2,61],[2,101],[2,51],[2,69],[2,52],[2,58],[2,100],[2,1],[2,29],[2,25],[2,98],[2,14],[2,85],[2,99],[2,105],[2,106],[2,62],[2,104],[2,107]];
const THIRD_FILES = ["evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-104-99168.v1.json","evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99169-99218.v1.json","evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99219-99268.v1.json"];
const THIRD_REUSE = [{"skillId":10108,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/60/skillCost"},{"skillId":10114,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/62/skillCost"},{"skillId":10404,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/80/skillCost"},{"skillId":10501,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/86/skillCost"},{"skillId":10504,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/88/skillCost"},{"skillId":10603,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/91/skillCost"},{"skillId":10701,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/94/skillCost"},{"skillId":10709,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/99/skillCost"},{"skillId":10719,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/108/skillCost"},{"skillId":10807,"ownerReference":"canonical/hero-15-ordinary-skill-costs.v1.json#/records/6/skillCost"},{"skillId":10842,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/120/skillCost"},{"skillId":11701,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/121/skillCost"},{"skillId":11713,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/129/skillCost"},{"skillId":11719,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/130/skillCost"},{"skillId":11728,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/135/skillCost"},{"skillId":11739,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/228/skillCost"},{"skillId":11750,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/153/skillCost"},{"skillId":11780,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/176/skillCost"},{"skillId":11782,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/178/skillCost"},{"skillId":11785,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/180/skillCost"},{"skillId":12049,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/251/skillCost"},{"skillId":12052,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/252/skillCost"},{"skillId":12059,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/255/skillCost"},{"skillId":12068,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/216/skillCost"},{"skillId":12069,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/260/skillCost"},{"skillId":12081,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/267/skillCost"},{"skillId":12102,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/271/skillCost"},{"skillId":12210,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/326/skillCost"},{"skillId":12215,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/327/skillCost"},{"skillId":12217,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/329/skillCost"}];
async function validateThird65(root, owner, ownerBytes) {
 costCheck(owner?.scope===THIRD_SCOPE,'THIRD_SCOPE','Third65 owner scope mismatch');
 const {value:proof,bytes}=await readCostFile(root,THIRD_PROOF,'Third65 proof').catch(e=>{throw new Error(e.message.replace('[ACQUIRED_COST_LOAD]','[ACQUIRED_COST_THIRD_LOAD]'));});
 costCheck(hasCostKeys(owner,['schemaVersion','scope','records','reused']) && owner.records.slice(397).every(r=>hasCostKeys(r,['skillId','skillCost','provenance'])) && Array.isArray(owner.reused),'THIRD_SCHEMA','Third65 owner schema mismatch');
 costCheck(hasCostKeys(proof,['schemaVersion','source','records'])&&proof.schemaVersion===1&&Array.isArray(proof.records)&&proof.records.every(r=>hasCostKeys(r,['sourceRecordIndex','fieldLocator','rawRecord'])&&hasCostKeys(r.rawRecord,['ID','SkillCost'])),'THIRD_SCHEMA','Third65 proof schema mismatch');
 costCheck(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),'THIRD_SOURCE','Frozen source pin mismatch');
 const facts=new Map(THIRD_FACTS), rel=await readJson(root,'canonical/hero-job-level-skill-acquisition-references-internal.v1.json');const rows=rel.records.filter(r=>THIRD_HEROES.includes(r.heroId));
 costCheck(rows.every(r=>r.referenceKind==='JOB_LEVEL_SKILL_ACQUISITION'&&r.sourceField==='ConfigDataJobLevelInfo.GotSkill_ID'&&r.endpointNamespace==='ConfigDataSkillInfo.ID')&&costHash(JSON.stringify(rows.map(r=>[r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId])))==='c45108ae9fc737b2d19266ba5074052651a7d0afd60fded4cce035bab4ca8f50','THIRD_RELATION','Approved third65 acquisition projection mismatch');
 const deps=await Promise.all(THIRD_FILES.map(p=>readJson(root,p)));for(const [i,r] of rows.entries()){const [file,ordinal]=THIRD_ENDPOINTS[i],e=deps[file]?.skills?.[ordinal];costCheck(r.provenance?.endpoint===`${THIRD_FILES[file]}#/skills/${ordinal}/ID`&&e?.ID===r.skillId&&e.recordIndex===facts.get(r.skillId)?.[0],'THIRD_ENDPOINT','Third65 acquisition endpoint mismatch');}
 const h15=await readJson(root,hero15CostCanonicalPath),h16=await readJson(root,'canonical/hero-16-ordinary-skills.v1.json');const existing=new Set([...h15.records,...h16.records,...owner.records.slice(0,397)].map(r=>r.skillId));
 for(const r of owner.records.slice(397))costCheck(!existing.has(r.skillId),'THIRD_OWNER_CONFLICT',`Existing cost owner for ${r.skillId}`);
 costCheck(isDeepStrictEqual(owner.reused.slice(124),THIRD_REUSE),'THIRD_REUSE','Third65 reused cost references mismatch');
 for(const r of owner.reused){if(!facts.has(r.skillId))continue;const [path,fragment]=r.ownerReference.split('#/records/');const [idx,key]=fragment.split('/');const doc=path===acquiredCostOwner?owner:path===hero15CostCanonicalPath?h15:h16;const row=doc.records[Number(idx)];costCheck(row?.skillId===r.skillId&&row?.[key]===facts.get(r.skillId)?.[1]&&(path!==acquiredCostOwner||Number(idx)<397),'THIRD_REUSE','Third65 reused cost references mismatch');}
 const ids=[...facts.keys()].filter(id=>!existing.has(id));costCheck(isDeepStrictEqual(owner.records.slice(397).map(r=>r.skillId),ids),'THIRD_SET','Third65 owner ID set or order mismatch');costCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'THIRD_SET','Third65 proof ID set or order mismatch');
 for(const r of proof.records){const id=r.rawRecord.ID,[idx,c]=facts.get(id);costCheck(r.sourceRecordIndex===idx&&r.fieldLocator===`/${idx}/SkillCost`,'THIRD_LOCATOR',`Physical source locator mismatch for ${id}`);costCheck(r.rawRecord.SkillCost===c,'THIRD_VALUE',`Frozen source SkillCost mismatch for ${id}`);}
 costCheck(costHash(JSON.stringify(proof.records))==='bc87e01b92cd504b6bd26e7540eaa8ebbc27a17aa4b46c7fbd8440c5e3d9bc61','THIRD_VALUE','Third65 ordered proof records digest mismatch');
 for(const [i,r] of owner.records.slice(397).entries()){costCheck(r.skillCost===proof.records[i].rawRecord.SkillCost,'THIRD_CANONICAL',`Canonical SkillCost mismatch for ${r.skillId}`);costCheck(r.provenance===`${THIRD_PROOF}#/records/${i}/rawRecord/SkillCost`,'THIRD_CANONICAL',`Proof pointer mismatch for ${r.skillId}`);}
 costCheck(costHash(bytes)==='4e070284f7d1eb6d7efc72a239879d5634ae7c7b652b5c7a6334f473d364ed33','THIRD_BYTES','Third65 proof bytes mismatch');costCheck(costHash(ownerBytes)==='de29d74d9b043bd922cb5a0bc3a9129617b493e3550f72603f1d5f4b60e45d14','THIRD_BYTES','Owner bytes mismatch');
}

const FINAL_SCOPE = "NORMAL job-level acquired ordinary SkillCost complete approved 265 Heroes";
const FINAL_PROOF = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-costs-final65.v1.json";
const FINAL_HEROES = [99223,99224,99225,99226,99227,99228,99229,99230,99231,99232,99233,99234,99235,99236,99237,99238,99239,99240,99241,99242,99243,99244,99245,99246,99247,99248,99249,99250,99251,99252,99253,99254,99255,99256,99257,99258,99259,99260,99261,99262,99263,99264,99265,99266,99267,99268,99269,99270,99271,99272,99273,99274,99275,99276,99277,99278,99279,99280,99281,99282,99283,99284,99285,99286,99287];
const FINAL_FACTS = [[5003,[1768,1]],[5004,[1769,1]],[5005,[1770,1]],[5007,[1772,1]],[5008,[1773,1]],[5009,[1774,1]],[5013,[1777,1]],[5016,[1780,1]],[5020,[1783,1]],[5024,[1787,1]],[5028,[1791,1]],[5098,[1794,1]],[5100,[1795,2]],[6003,[1799,1]],[6007,[1803,2]],[6008,[1804,2]],[10101,[1806,2]],[10103,[1808,2]],[10104,[1809,2]],[10105,[1810,2]],[10116,[1818,1]],[10201,[1821,2]],[10203,[1823,1]],[10204,[1824,1]],[10205,[1825,2]],[10206,[1826,2]],[10208,[1829,2]],[10209,[1830,2]],[10210,[1831,1]],[10214,[2099,1]],[10218,[1835,2]],[10223,[1838,2]],[10225,[1840,2]],[10301,[1841,2]],[10302,[1843,2]],[10303,[1844,1]],[10304,[1845,2]],[10305,[1846,2]],[10311,[1852,1]],[10314,[1853,1]],[10321,[1855,2]],[10326,[1859,2]],[10328,[1860,2]],[10401,[1862,2]],[10403,[1864,2]],[10404,[1865,2]],[10406,[1867,2]],[10410,[1871,1]],[10415,[1874,2]],[10418,[1876,1]],[10501,[1879,2]],[10601,[1884,2]],[10602,[1885,2]],[10604,[1887,2]],[10701,[1890,1]],[10703,[1892,1]],[10704,[1893,2]],[10705,[1894,1]],[10706,[1895,2]],[10707,[1896,1]],[10708,[1897,2]],[10709,[1898,2]],[10711,[1900,2]],[10713,[1902,2]],[10715,[1904,2]],[10716,[1905,2]],[10717,[1907,2]],[10802,[1914,2]],[10803,[1915,2]],[10808,[1923,2]],[10811,[1926,2]],[10813,[1929,2]],[10819,[1935,2]],[10829,[1942,1]],[10838,[1947,1]],[10841,[1949,2]],[10842,[1950,2]],[11701,[1951,2]],[11703,[1953,1]],[11704,[1954,2]],[11706,[1956,1]],[11711,[1960,2]],[11719,[1963,2]],[11720,[1964,1]],[11723,[1965,1]],[11728,[1969,2]],[11739,[1981,2]],[11746,[1988,2]],[11750,[1992,2]],[11788,[2030,1]],[11791,[2033,2]],[12010,[2052,1]],[12046,[2089,2]],[12048,[2091,1]],[12068,[2112,1]],[12081,[2129,1]],[12090,[2139,1]],[12102,[2154,2]],[12217,[2297,1]],[12492,[2684,2]],[12618,[2838,1]],[12619,[2841,1]],[12629,[2851,1]],[12630,[2852,2]],[12633,[2855,1]],[12639,[2863,1]],[12640,[2864,2]],[12641,[2865,2]],[12644,[2868,1]],[12645,[2869,2]],[12647,[2872,1]],[12648,[2873,2]],[12651,[2876,2]],[12653,[2878,1]],[12656,[2881,1]],[12657,[2882,2]],[12659,[2884,1]],[12661,[2891,2]],[12669,[2904,2]],[12670,[2905,1]],[12672,[2908,2]],[12674,[2911,1]],[12675,[2912,2]],[12678,[2919,2]],[12679,[2920,2]],[12681,[2922,1]],[12682,[2923,2]],[12683,[2925,2]],[12685,[2927,1]],[12687,[2929,1]],[12688,[2931,2]],[12691,[2934,1]],[12692,[2935,2]],[12694,[2938,1]],[12695,[2942,2]],[12697,[2947,1]],[12698,[2948,2]],[12978,[2952,1]],[12979,[2954,1]],[12980,[2955,2]],[12982,[2957,1]],[12983,[2958,2]],[12986,[2964,1]],[12987,[2965,2]],[12989,[2967,1]],[12991,[2973,2]],[12995,[2977,1]],[12996,[2978,2]],[12998,[2980,1]],[12999,[2982,1]],[13000,[2983,2]],[13001,[2984,2]],[13004,[2988,2]],[13005,[2989,2]],[13009,[2993,1]],[13010,[2994,1]],[13011,[2996,2]],[13012,[2997,2]],[13014,[3001,1]],[13015,[3002,1]],[13016,[3003,2]],[13020,[3007,1]],[13021,[3008,2]],[13023,[3012,1]],[13024,[3014,2]],[13025,[3023,2]],[13029,[3030,1]],[13030,[3031,2]],[13032,[3033,1]],[13033,[3034,2]],[13035,[3036,1]],[13036,[3037,2]],[13040,[3041,1]],[13041,[3042,2]],[13043,[3044,1]],[13044,[3045,2]],[13049,[3067,2]],[13054,[3075,1]],[13055,[3076,2]],[13060,[3081,1]],[13061,[3082,2]],[13063,[3084,1]],[13064,[3085,2]],[13067,[3089,1]],[13068,[3091,2]],[13069,[3093,2]],[13071,[3099,1]],[13072,[3100,2]],[13073,[3101,2]],[13075,[3104,1]],[13076,[3105,2]],[13080,[3109,1]],[13081,[3110,1]],[13086,[3121,1]],[13087,[3123,2]],[13091,[3128,2]],[13096,[3138,1]],[13102,[3149,2]],[13104,[3151,1]],[13108,[3157,1]],[13110,[3160,2]],[13112,[3162,1]],[13113,[3166,2]],[13114,[3167,2]],[13116,[3170,1]],[13117,[3171,2]],[13122,[3178,1]],[13123,[3180,2]],[13124,[3181,2]],[13127,[3186,2]],[13129,[3190,1]],[13130,[3193,2]],[13133,[3197,2]],[13135,[3200,1]],[13136,[3202,2]],[13139,[3207,2]],[13140,[3208,2]],[13145,[3220,2]],[13147,[3222,1]],[13148,[3223,2]],[13153,[3229,1]],[13154,[3230,1]],[13156,[3232,2]],[13159,[3236,1]],[13160,[3237,2]],[13162,[3240,1]],[13163,[3241,1]],[13164,[3242,2]],[13167,[3245,2]],[13170,[3249,2]],[13173,[3262,2]],[13179,[3271,2]]];
const FINAL_ENDPOINTS = [[0,83],[0,25],[0,103],[0,18],[0,102],[0,35],[0,108],[0,12],[0,92],[0,109],[0,55],[0,69],[0,110],[0,57],[0,68],[0,44],[0,93],[0,111],[0,113],[0,41],[0,23],[0,26],[0,7],[0,112],[0,114],[0,46],[0,21],[0,47],[0,41],[0,23],[0,115],[0,29],[0,24],[0,30],[0,5],[0,34],[0,70],[0,118],[0,57],[0,93],[0,65],[0,116],[0,69],[0,13],[0,117],[0,120],[0,12],[0,76],[0,11],[0,121],[0,6],[0,79],[0,13],[0,62],[0,57],[0,59],[0,53],[0,68],[0,119],[0,71],[0,122],[0,122],[0,65],[0,124],[0,123],[0,87],[0,1],[0,29],[0,125],[0,126],[0,28],[0,32],[0,37],[0,127],[0,17],[0,4],[0,20],[0,95],[0,128],[0,75],[0,29],[0,130],[0,129],[0,90],[0,34],[0,91],[0,78],[0,131],[0,76],[0,132],[0,133],[0,79],[0,75],[0,74],[0,72],[0,65],[0,134],[0,135],[0,69],[0,80],[0,136],[0,139],[0,55],[0,71],[0,44],[0,68],[0,140],[0,67],[0,138],[0,57],[0,137],[0,66],[0,55],[0,72],[0,67],[0,58],[0,144],[0,143],[0,54],[0,56],[0,69],[0,66],[0,141],[0,12],[0,142],[0,3],[0,28],[0,95],[0,48],[0,16],[0,146],[0,46],[0,27],[0,34],[0,145],[0,43],[0,50],[0,148],[0,147],[0,88],[0,49],[0,79],[0,77],[0,150],[0,63],[0,149],[0,62],[0,84],[0,44],[0,60],[0,153],[0,154],[0,34],[0,155],[0,156],[0,158],[0,86],[0,157],[0,46],[0,42],[0,73],[0,151],[0,76],[0,152],[0,10],[0,159],[0,51],[0,53],[0,162],[0,160],[0,63],[0,161],[0,79],[0,167],[0,166],[0,14],[0,74],[0,94],[0,66],[0,163],[0,164],[0,29],[0,89],[0,28],[0,165],[0,3],[0,168],[0,75],[0,169],[0,170],[0,4],[0,79],[0,73],[0,174],[0,173],[0,0],[0,6],[0,28],[0,95],[0,15],[0,171],[0,78],[0,1],[0,25],[0,3],[0,172],[0,29],[0,175],[0,45],[0,176],[0,42],[0,46],[0,9],[0,21],[0,177],[0,25],[0,178],[0,27],[0,28],[0,0],[0,46],[0,25],[0,27],[0,182],[0,183],[0,28],[0,57],[0,80],[0,181],[0,59],[0,82],[0,25],[0,179],[0,46],[0,180],[0,28],[0,184],[0,29],[0,185],[0,3],[0,28],[0,40],[0,31],[0,187],[0,186],[0,36],[0,22],[0,77],[0,8],[0,81],[0,188],[0,190],[0,189],[0,2],[0,63],[0,44],[0,60],[0,191],[0,7],[0,193],[0,192],[0,17],[0,8],[0,39],[0,194],[0,25],[0,33],[0,22],[0,35],[0,195],[0,32],[0,3],[0,197],[0,196],[0,8],[0,14],[0,31],[0,32],[0,29],[0,90],[0,200],[0,78],[0,39],[0,38],[0,25],[0,198],[0,25],[0,199],[0,27],[0,28],[0,18],[0,39],[0,58],[0,56],[0,54],[0,201],[0,61],[0,202],[0,73],[0,50],[0,75],[0,77],[1,53],[1,37],[1,40],[1,24],[1,7],[1,56],[1,5],[1,44],[1,58],[1,14],[1,57],[1,43],[1,26],[1,45],[1,38],[1,55],[1,33],[1,54],[1,35],[1,61],[1,2],[1,25],[1,63],[1,14],[1,44],[1,62],[1,60],[1,0],[1,59],[1,15],[1,14],[1,16],[1,17],[1,65],[1,27],[1,66],[1,32],[1,36],[1,37],[1,47],[1,15],[1,13],[1,19],[1,50],[1,6],[1,17],[1,64],[1,41],[1,44],[1,67],[1,42],[1,43],[1,15],[1,0],[1,69],[1,68],[1,22],[1,71],[1,15],[1,2],[1,70],[1,8],[1,73],[1,12],[1,74],[1,50],[1,15],[1,10],[1,8],[1,52],[1,1],[1,30],[1,40],[1,46],[1,72],[1,28],[1,23],[1,75],[1,76],[1,3],[1,18],[1,77],[1,21],[1,80],[1,82],[1,0],[1,48],[1,22],[1,81],[1,8],[1,78],[1,32],[1,79],[1,39],[1,36],[1,37],[1,47],[1,13],[1,83],[1,15],[1,0],[1,14],[1,84],[1,49],[1,29],[1,34],[1,9],[1,11],[1,0],[1,86],[1,4],[1,20],[1,30],[1,33],[1,85],[1,1],[1,47],[1,51],[1,31]];
const FINAL_FILES = ["evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99219-99268.v1.json","evidence/source/configdata/hero-job-level-skill-acquisition-references-normal-99269-99287.v1.json"];
const FINAL_REUSE = [{"skillId":5013,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/43/skillCost"},{"skillId":10410,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/84/skillCost"},{"skillId":10415,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/397/skillCost"},{"skillId":10602,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/90/skillCost"},{"skillId":10711,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/399/skillCost"},{"skillId":11746,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/150/skillCost"},{"skillId":12010,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/206/skillCost"},{"skillId":12492,"ownerReference":"canonical/ordinary-acquired-skill-costs-internal.v1.json#/records/464/skillCost"}];
async function validateFinal65(root, owner, ownerBytes) {
 costCheck(owner?.scope===FINAL_SCOPE,'FINAL_SCOPE','Final65 owner scope mismatch');
 const {value:proof,bytes}=await readCostFile(root,FINAL_PROOF,'Final65 proof').catch(e=>{throw new Error(e.message.replace('[ACQUIRED_COST_LOAD]','[ACQUIRED_COST_FINAL_LOAD]'));});
 costCheck(hasCostKeys(owner,['schemaVersion','scope','records','reused']) && owner.records.slice(529).every(r=>hasCostKeys(r,['skillId','skillCost','provenance'])) && Array.isArray(owner.reused),'FINAL_SCHEMA','Final65 owner schema mismatch');
 costCheck(hasCostKeys(proof,['schemaVersion','source','records'])&&proof.schemaVersion===1&&Array.isArray(proof.records)&&proof.records.every(r=>hasCostKeys(r,['sourceRecordIndex','fieldLocator','rawRecord'])&&hasCostKeys(r.rawRecord,['ID','SkillCost'])),'FINAL_SCHEMA','Final65 proof schema mismatch');
 costCheck(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),'FINAL_SOURCE','Frozen source pin mismatch');
 const facts=new Map(FINAL_FACTS), rel=await readJson(root,'canonical/hero-job-level-skill-acquisition-references-internal.v1.json');const rows=rel.records.filter(r=>FINAL_HEROES.includes(r.heroId));
 costCheck(rows.every(r=>r.referenceKind==='JOB_LEVEL_SKILL_ACQUISITION'&&r.sourceField==='ConfigDataJobLevelInfo.GotSkill_ID'&&r.endpointNamespace==='ConfigDataSkillInfo.ID')&&costHash(JSON.stringify(rows.map(r=>[r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId])))==='5f61a876f2ee57d0378a629260a4b07e71ff30d3b9801473836f294582768a03','FINAL_RELATION','Approved final65 acquisition projection mismatch');
 const all=rel.records; costCheck(all.every(r=>r.referenceKind==='JOB_LEVEL_SKILL_ACQUISITION' && r.sourceField==='ConfigDataJobLevelInfo.GotSkill_ID' && r.endpointNamespace==='ConfigDataSkillInfo.ID') && costHash(JSON.stringify(all.map(r=>[r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId])))==='100e70a9b89829a59c14d2eb5222e0f0e01a83264ae1e8cc03a7fe24337efe45' && new Set(all.map(r=>r.heroId)).size===265,'FINAL_COVERAGE','Complete approved acquisition projection mismatch');
 const deps=await Promise.all(FINAL_FILES.map(p=>readJson(root,p)));for(const [i,r] of rows.entries()){const [file,ordinal]=FINAL_ENDPOINTS[i],e=deps[file]?.skills?.[ordinal];costCheck(r.provenance?.endpoint===`${FINAL_FILES[file]}#/skills/${ordinal}/ID`&&e?.ID===r.skillId&&e.recordIndex===facts.get(r.skillId)?.[0],'FINAL_ENDPOINT','Final65 acquisition endpoint mismatch');}
 const h15=await readJson(root,hero15CostCanonicalPath),h16=await readJson(root,'canonical/hero-16-ordinary-skills.v1.json');const existing=new Set([...h15.records,...h16.records,...owner.records.slice(0,529)].map(r=>r.skillId));
 for(const r of owner.records.slice(529))costCheck(!existing.has(r.skillId),'FINAL_OWNER_CONFLICT',`Existing cost owner for ${r.skillId}`);
 costCheck(isDeepStrictEqual(owner.reused.slice(154),FINAL_REUSE),'FINAL_REUSE','Final65 reused cost references mismatch');
 for(const r of owner.reused){if(!facts.has(r.skillId))continue;const [path,fragment]=r.ownerReference.split('#/records/');const [idx,key]=fragment.split('/');const doc=path===acquiredCostOwner?owner:path===hero15CostCanonicalPath?h15:h16;const row=doc.records[Number(idx)];costCheck(row?.skillId===r.skillId&&row?.[key]===facts.get(r.skillId)?.[1]&&(path!==acquiredCostOwner||Number(idx)<529),'FINAL_REUSE','Final65 reused cost references mismatch');}
 const ids=[...facts.keys()].filter(id=>!existing.has(id));costCheck(isDeepStrictEqual(owner.records.slice(529).map(r=>r.skillId),ids),'FINAL_SET','Final65 owner ID set or order mismatch');costCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'FINAL_SET','Final65 proof ID set or order mismatch');
 for(const r of proof.records){const id=r.rawRecord.ID,[idx,c]=facts.get(id);costCheck(r.sourceRecordIndex===idx&&r.fieldLocator===`/${idx}/SkillCost`,'FINAL_LOCATOR',`Physical source locator mismatch for ${id}`);costCheck(r.rawRecord.SkillCost===c,'FINAL_VALUE',`Frozen source SkillCost mismatch for ${id}`);}
 costCheck(costHash(JSON.stringify(proof.records))==='44e486f44af2f792786ef5bb0f1898581dfe05c1a830cd84ee2cf8221b336555','FINAL_VALUE','Final65 ordered proof records digest mismatch');
 for(const [i,r] of owner.records.slice(529).entries()){costCheck(r.skillCost===proof.records[i].rawRecord.SkillCost,'FINAL_CANONICAL',`Canonical SkillCost mismatch for ${r.skillId}`);costCheck(r.provenance===`${FINAL_PROOF}#/records/${i}/rawRecord/SkillCost`,'FINAL_CANONICAL',`Proof pointer mismatch for ${r.skillId}`);}
 costCheck(costHash(bytes)==='cc573ec1b07d7ce053ff726f74523ec0bed919c79306266e9553817ddd519c13','FINAL_BYTES','Final65 proof bytes mismatch');costCheck(costHash(ownerBytes)==='d5a81f8f5a536b015a291cb346d8e1b03e6c2ed6144dd631dc927a85a3438f34','FINAL_BYTES','Owner bytes mismatch');
}

const geometryOwner = 'canonical/ordinary-acquired-skill-geometry-internal.v1.json';
const geometryProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-3-7.v1.json';
const geometryFields = ['CDText', 'DistanceText', 'RangeText'];
// Frozen SkillInfo ID -> physical row, acquisition endpoint ordinal, then the three native strings.
const geometryFacts = new Map([
  [5003, [1768, 0, "-", "-", "-"]],
  [5007, [1772, 1, "-", "-", "-"]],
  [5015, [1779, 2, "-", "-", "-"]],
  [5020, [1783, 3, "-", "-", "-"]],
  [5023, [1786, 4, "-", "-", "-"]],
  [5093, [1792, 5, "-", "-", "-"]],
  [6003, [1799, 6, "1回合", "3格", "单体"]],
  [6004, [1800, 7, "1回合", "3格", "单体"]],
  [6005, [1801, 8, "1回合", "3格", "单体"]],
  [6006, [1802, 9, "1回合", "2格", "3格"]],
  [6009, [1805, 10, "-", "-", "-"]],
  [10102, [1807, 11, "2回合", "自身", "单体"]],
  [10113, [1816, 12, "2回合", "1格", "单体"]],
  [10204, [1824, 13, "-", "-", "-"]],
  [10206, [1826, 14, "3回合", "1格", "单体"]],
  [10207, [1828, 15, "-", "-", "-"]],
  [10209, [1830, 16, "-", "-", "-"]],
  [10211, [1832, 17, "-", "-", "-"]],
  [10224, [1839, 18, "-", "-", "-"]],
  [10225, [1840, 19, "2回合", "自身", "单体"]],
  [10301, [1841, 20, "2回合", "1格", "单体"]],
  [10302, [1843, 21, "5回合", "1格", "单体"]],
  [10314, [1853, 22, "-", "-", "-"]],
  [10324, [1857, 23, "2回合", "1格", "单体"]],
  [10328, [1860, 24, "4回合", "自身", "单体"]],
  [10708, [1897, 25, "3回合", "3格", "3格"]],
  [10802, [1914, 26, "1回合", "3格", "3格"]],
  [10803, [1915, 27, "2回合", "3格", "3格"]],
  [10804, [1916, 28, "2回合", "3格", "3格"]],
  [10808, [1923, 29, "2回合", "2格", "单体"]],
  [10811, [1926, 30, "1回合", "2格", "单体"]],
  [10815, [1931, 31, "3回合", "自身", "2格"]],
  [10838, [1947, 32, "-", "-", "-"]],
  [10840, [1948, 33, "5回合", "3格", "3格"]],
  [11749, [1991, 34, "-", "-", "-"]],
  [11807, [3281, 37, "3回合", "自身", "全场"]],
  [11811, [3282, 38, "3回合", "自身", "全场"]],
  [11817, [3286, 39, "3回合", "自身", "全场"]],
  [12046, [2089, 35, "5回合", "5格", "直线"]],
  [12047, [2090, 36, "-", "-", "-"]],
]);

function geometryCheck(condition, code, reason) {
  if (!condition) throw new Error(`[ACQUIRED_GEOMETRY_${code}] ${reason}`);
}

async function readGeometry(root, path, role) {
  let bytes;
  try {
    bytes = await readFile(resolve(root, path));
  } catch (error) {
    geometryCheck(error.code !== 'ENOENT', 'LOAD', `Geometry ${role} file missing`);
    throw error;
  }
  try {
    return { bytes, value: JSON.parse(bytes.toString('utf8')) };
  } catch {
    throw new Error(`[ACQUIRED_GEOMETRY_LOAD] Geometry ${role} JSON invalid`);
  }
}

export function validateGeometryAcquisitions(acquisitions, endpoints) {
  const rows = acquisitions.records.filter(row => [3, 4, 5, 6, 7].includes(row.heroId));
  const tuples = rows.map(({ heroId, skillId, jobConnectionId, jobId, jobLevelId }) =>
    [heroId, skillId, jobConnectionId, jobId, jobLevelId]);
  geometryCheck(rows.every(row => row.referenceKind === 'JOB_LEVEL_SKILL_ACQUISITION'
    && row.sourceField === 'ConfigDataJobLevelInfo.GotSkill_ID' && row.endpointNamespace === 'ConfigDataSkillInfo.ID')
    && costHash(JSON.stringify(tuples)) === 'f5f694050ea877cf861ee413bd242934778261723bc2edb1bf07df93db7b1a6b',
  'RELATION', 'Approved geometry acquisition projection mismatch');
  for (const { skillId, provenance } of rows) {
    const [index, ordinal] = geometryFacts.get(skillId);
    const endpoint = endpoints.skills?.[ordinal];
    geometryCheck(provenance?.endpoint === `${acquisitionProof}#/skills/${ordinal}/ID`
      && endpoint?.ID === skillId && endpoint.recordIndex === index,
    'ENDPOINT', `Acquisition endpoint mismatch for ${skillId}`);
  }
}

function checkGeometryOwnership(owner, { cooldowns, distances, areas, hero16 }) {
  const fields = [
    [hero15CooldownCanonicalPath, cooldowns, 'cdText'],
    [hero15DistanceCanonicalPath, distances, 'distanceText'],
    [hero15AreaCanonicalPath, areas, 'rangeText'],
  ];
  const owned = new Set([...hero16.records, ...fields.flatMap(([, doc]) => doc.records)].map(row => row.skillId));
  for (const { skillId } of owner.records) {
    geometryCheck(!owned.has(skillId), 'OWNER_CONFLICT', `Existing geometry owner for ${skillId}`);
  }
  // Each reference must resolve directly to the corresponding field on its authenticated Hero 15 row.
  const reused = [[6009, 7], [10804, 5]];
  geometryCheck(owner.reused.length === reused.length && reused.every(([skillId, index], i) => {
    const refs = {};
    if (hero16.records.some(row => row.skillId === skillId)) return false;
    for (const [j, [path, doc, key]] of fields.entries()) {
      const row = doc.records[index];
      if (row?.skillId !== skillId || row[key] !== geometryFacts.get(skillId)[2 + j]) return false;
      refs[geometryFields[j]] = `${path}#/records/${index}/${key}`;
    }
    return isDeepStrictEqual(owner.reused[i], { skillId, ownerReferences: refs });
  }), 'REUSE', 'Reused geometry references mismatch');
  return [...geometryFacts.keys()].filter(id => !reused.some(([skillId]) => skillId === id));
}

async function validateAcquiredGeometry(root, inputs) {
  const { value: finalOwner, bytes: finalBytes } = await readGeometry(root, geometryOwner, 'owner');
  const finalExpanded = finalOwner?.scope === geometryFinalScope && Array.isArray(finalOwner.records) && Array.isArray(finalOwner.reused);
  const rootOwner = finalExpanded ? { ...finalOwner, scope: geometryThirdScope, records: finalOwner.records.slice(0, 529), reused: finalOwner.reused.slice(0, 154) } : finalOwner;
  if (finalExpanded) for (const key of Object.keys(rootOwner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete rootOwner[key];
  const rootBytes = finalExpanded ? Buffer.from(JSON.stringify(rootOwner, null, 2) + '\n') : finalBytes;
  const thirdExpanded = rootOwner?.scope === geometryThirdScope && Array.isArray(rootOwner.records) && Array.isArray(rootOwner.reused);
  const actualOwner = thirdExpanded ? { ...rootOwner, scope: geometrySecondScope, records: rootOwner.records.slice(0, 397), reused: rootOwner.reused.slice(0, 124) } : rootOwner;
  if (thirdExpanded) for (const key of Object.keys(actualOwner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete actualOwner[key];
  const actualBytes = thirdExpanded ? Buffer.from(JSON.stringify(actualOwner, null, 2) + '\n') : rootBytes;
  const secondExpanded = actualOwner?.scope === geometrySecondScope && Array.isArray(actualOwner.records) && Array.isArray(actualOwner.reused);
  const fullOwner = secondExpanded ? { ...actualOwner, scope: geometryFirstScope, records: actualOwner.records.slice(0, 228), reused: actualOwner.reused.slice(0, 40) } : actualOwner;
  if (secondExpanded) for (const key of Object.keys(fullOwner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete fullOwner[key];
  const fullBytes = secondExpanded ? Buffer.from(JSON.stringify(fullOwner, null, 2) + '\n') : actualBytes;
  const expanded = fullOwner?.scope === geometryFirstScope && Array.isArray(fullOwner.records) && Array.isArray(fullOwner.reused);
  const owner = expanded ? { ...fullOwner, scope: geometryPilotScope, records: fullOwner.records.slice(0, 38), reused: fullOwner.reused.slice(0, 2) } : fullOwner;
  if (expanded) for (const key of Object.keys(owner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete owner[key];
  const ownerBytes = expanded ? Buffer.from(JSON.stringify(owner, null, 2) + '\n') : fullBytes;
  const { value: proof, bytes: proofBytes } = await readGeometry(root, geometryProof, 'proof');
  geometryCheck(hasCostKeys(owner, ['schemaVersion', 'scope', 'records', 'reused']) && owner.schemaVersion === 1
    && owner.scope === 'NORMAL job-level acquired ordinary CDText DistanceText RangeText pilot, Heroes 3–7'
    && Array.isArray(owner.reused) && Array.isArray(owner.records)
    && owner.records.every(row => hasCostKeys(row, ['skillId', ...geometryFields, 'provenance'])),
  'SCHEMA', 'Geometry owner scope or schema mismatch');
  geometryCheck(hasCostKeys(proof, ['schemaVersion', 'source', 'records']) && proof.schemaVersion === 1
    && Array.isArray(proof.records)
    && proof.records.every(row => hasCostKeys(row, ['sourceRecordIndex', 'fieldLocators', 'rawRecord'])
      && hasCostKeys(row.fieldLocators, geometryFields) && hasCostKeys(row.rawRecord, ['ID', ...geometryFields])),
  'SCHEMA', 'Geometry proof schema mismatch');
  geometryCheck(isDeepStrictEqual(proof.source, {
    repository: sourcePin.repository, ref: sourcePin.commit, path: sourcePin.path,
    bytes: sourcePin.sizeBytes, sha256: sourcePin.sha256, gitBlob: sourcePin.gitBlobSha1,
  }), 'SOURCE', 'Frozen source pin mismatch');

  validateGeometryAcquisitions(inputs.acquisitions, inputs.endpoints);
  const ids = checkGeometryOwnership(owner, inputs);
  geometryCheck(isDeepStrictEqual(owner.records.map(row => row.skillId), ids),
    'SET', 'Geometry owner ID set or order mismatch');
  geometryCheck(isDeepStrictEqual(proof.records.map(row => row.rawRecord.ID), ids),
    'SET', 'Geometry proof ID set or order mismatch');
  for (const { sourceRecordIndex, fieldLocators, rawRecord } of proof.records) {
    const [index, , ...values] = geometryFacts.get(rawRecord.ID);
    geometryCheck(sourceRecordIndex === index && geometryFields.every(key => fieldLocators[key] === `/${index}/${key}`),
      'LOCATOR', `Physical source locator mismatch for ${rawRecord.ID}`);
    for (const [j, key] of geometryFields.entries()) {
      geometryCheck(rawRecord[key] === values[j], 'VALUE', `Frozen ${key} mismatch for ${rawRecord.ID}`);
    }
  }
  geometryCheck(costHash(JSON.stringify(proof.records)) === '98b438af7bc4245047941df1dbe13c5be90fab5e0b75fd445f0d0b38e6e24919',
    'VALUE', 'Ordered geometry proof records digest mismatch');
  for (const [i, row] of owner.records.entries()) {
    for (const key of geometryFields) {
      geometryCheck(row[key] === proof.records[i].rawRecord[key],
        'CANONICAL', `Canonical ${key} mismatch for ${row.skillId}`);
    }
    geometryCheck(row.provenance === `${geometryProof}#/records/${i}/rawRecord`,
      'CANONICAL', `Proof pointer mismatch for ${row.skillId}`);
  }
  geometryCheck(costHash(proofBytes) === '5bb6bdc77929bb27721b97b4db721f953367d362799ea1e60a2f032566895ea7',
    'BYTES', 'Geometry proof bytes mismatch');
  geometryCheck(costHash(ownerBytes) === '5305e40d0110a6a18668d68b4e1b2080a0f084b96315970c04f536cd5e7b565b',
    'BYTES', 'Geometry owner bytes mismatch');
  await validateFirstGeometry(root, fullOwner, fullBytes, owner, inputs);
  await validateSecondGeometry(root, actualOwner, actualBytes, fullOwner, inputs);
  await validateThirdGeometry(root, rootOwner, rootBytes, actualOwner, inputs);
  await validateFinalGeometry(root, finalOwner, finalBytes, rootOwner, inputs);
}


const geometryPilotScope = "NORMAL job-level acquired ordinary CDText DistanceText RangeText pilot, Heroes 3–7";
const geometryFirstScope = "NORMAL job-level acquired ordinary CDText DistanceText RangeText pilot and first 65 Heroes";
const geometryFirstProof = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-first65.v1.json";
const geometryFirstFacts = new Map([[5003,[1768,"-","-","-"]],[5004,[1769,"-","-","-"]],[5005,[1770,"-","-","-"]],[5007,[1772,"-","-","-"]],[5008,[1773,"-","-","-"]],[5009,[1774,"-","-","-"]],[5012,[1776,"-","-","-"]],[5013,[1777,"-","-","-"]],[5014,[1778,"-","-","-"]],[5015,[1779,"-","-","-"]],[5016,[1780,"-","-","-"]],[5020,[1783,"-","-","-"]],[5021,[1784,"-","-","-"]],[5022,[1785,"-","-","-"]],[5023,[1786,"-","-","-"]],[5024,[1787,"-","-","-"]],[5025,[1788,"3回合","自身","单体"]],[5028,[1791,"-","-","-"]],[5095,[1793,"-","-","-"]],[5098,[1794,"-","-","-"]],[5100,[1795,"1回合","1格","单体"]],[6003,[1799,"1回合","3格","单体"]],[6004,[1800,"1回合","3格","单体"]],[6005,[1801,"1回合","3格","单体"]],[6006,[1802,"1回合","2格","3格"]],[6007,[1803,"-","-","-"]],[6008,[1804,"-","-","-"]],[6009,[1805,"-","-","-"]],[10101,[1806,"2回合","1格","单体"]],[10102,[1807,"2回合","自身","单体"]],[10103,[1808,"5回合","1格","单体"]],[10104,[1809,"-","-","-"]],[10105,[1810,"-","-","-"]],[10106,[1811,"-","-","-"]],[10107,[1812,"2回合","自身","单体"]],[10108,[1813,"-","-","-"]],[10109,[1814,"-","-","-"]],[10113,[1816,"2回合","1格","单体"]],[10114,[1817,"3回合","自身","单体"]],[10116,[1818,"-","-","-"]],[10201,[1821,"2回合","2格","单体"]],[10202,[1822,"4回合","1格","单体"]],[10203,[1823,"-","-","-"]],[10204,[1824,"-","-","-"]],[10205,[1825,"2回合","自身","1圈"]],[10206,[1826,"3回合","1格","单体"]],[10207,[1828,"-","-","-"]],[10208,[1829,"2回合","1格","单体"]],[10209,[1830,"-","-","-"]],[10210,[1831,"-","-","-"]],[10214,[2099,"-","-","-"]],[10216,[1834,"-","-","-"]],[10218,[1835,"5回合","1格","单体"]],[10223,[1838,"2回合","1格","单体"]],[10224,[1839,"-","-","-"]],[10301,[1841,"2回合","1格","单体"]],[10302,[1843,"5回合","1格","单体"]],[10303,[1844,"-","-","-"]],[10304,[1845,"-","-","-"]],[10305,[1846,"-","-","-"]],[10306,[1847,"-","-","-"]],[10309,[1850,"3回合","自身","单体"]],[10311,[1852,"2回合","1格","单体"]],[10314,[1853,"-","-","-"]],[10321,[1855,"2回合","1格","单体"]],[10324,[1857,"2回合","1格","单体"]],[10326,[1859,"3回合","1格","单体"]],[10328,[1860,"4回合","自身","单体"]],[10401,[1862,"3回合","1格","单体"]],[10402,[1863,"5回合","1格","单体"]],[10403,[1864,"2回合","自身","1圈"]],[10404,[1865,"5回合","自身","2格"]],[10405,[1866,"-","-","-"]],[10406,[1867,"-","-","-"]],[10408,[1869,"3回合","自身","3格"]],[10410,[1871,"-","-","-"]],[10418,[1876,"-","-","-"]],[10420,[1878,"3回合","自身","单体"]],[10501,[1879,"2回合","1格","单体"]],[10503,[1881,"3回合","4格","1格"]],[10504,[1882,"3回合","自身","单体"]],[10601,[1884,"2回合","2格","单体"]],[10602,[1885,"5回合","2格","单体"]],[10603,[1886,"2回合","自身","单体"]],[10604,[1887,"2回合","2格","单体"]],[10606,[1889,"-","-","-"]],[10701,[1890,"1回合","2格","单体"]],[10702,[1891,"5回合","3格","4格"]],[10703,[1892,"1回合","2格","单体"]],[10704,[1893,"3回合","3格","3格"]],[10705,[1894,"1回合","2格","单体"]],[10706,[1895,"3回合","3格","3格"]],[10707,[1896,"1回合","2格","单体"]],[10708,[1897,"3回合","3格","3格"]],[10709,[1898,"5回合","3格","4格"]],[10710,[1899,"3回合","3格","3格"]],[10712,[1901,"3回合","3格","3格"]],[10713,[1902,"3回合","3格","3格"]],[10714,[1903,"3回合","3格","3格"]],[10715,[1904,"3回合","3格","3格"]],[10716,[1905,"2回合","2格","单体"]],[10717,[1907,"5回合","3格","4格"]],[10718,[1908,"2回合","2格","单体"]],[10719,[1910,"-","-","-"]],[10802,[1914,"1回合","3格","3格"]],[10803,[1915,"2回合","3格","3格"]],[10804,[1916,"2回合","3格","3格"]],[10805,[1917,"2回合","3格","单体"]],[10806,[1919,"4回合","3格","4格"]],[10809,[1924,"2回合","1格","单体"]],[10811,[1926,"1回合","2格","单体"]],[10813,[1929,"5回合","自身","5格"]],[10817,[1933,"5回合","3格","4格"]],[10818,[1934,"-","-","-"]],[10819,[1935,"2回合","3格","3格"]],[10825,[1939,"1回合","2格","单体"]],[10829,[1942,"-","-","-"]],[10832,[1944,"2回合","3格","单体"]],[10837,[1946,"2回合","自身","单体"]],[10838,[1947,"-","-","-"]],[10841,[1949,"2回合","2格","单体"]],[10842,[1950,"1回合","2格","单体"]],[11701,[1951,"2回合","2格","单体"]],[11703,[1953,"-","-","-"]],[11704,[1954,"2回合","2格","单体"]],[11705,[1955,"2回合","自身","单体"]],[11706,[1956,"-","-","-"]],[11708,[1958,"-","-","-"]],[11710,[1959,"-","-","-"]],[11711,[1960,"2回合","2格","单体"]],[11713,[1961,"-","-","-"]],[11719,[1963,"3回合","2格","单体"]],[11720,[1964,"-","-","-"]],[11723,[1965,"-","-","-"]],[11725,[1967,"3回合","3格","单体"]],[11726,[1968,"3回合","3格","单体"]],[11728,[1969,"3回合","3格","3格"]],[11729,[1970,"2回合","自身","单体"]],[11730,[1971,"-","-","-"]],[11731,[1973,"1回合","自身","单体"]],[11732,[1974,"2回合","自身","单体"]],[11733,[1975,"5回合","自身","4格"]],[11734,[1976,"4回合","自身","单体"]],[11736,[1978,"5回合","1格","单体"]],[11737,[1979,"4回合","自身","单体"]],[11738,[1980,"4回合","自身","单体"]],[11740,[1982,"5回合","1格","单体"]],[11741,[1983,"2回合","自身","2格"]],[11743,[1985,"3回合","4格","1格"]],[11744,[1986,"-","-","-"]],[11745,[1987,"2回合","自身","单体"]],[11746,[1988,"2回合","1格","单体"]],[11747,[1989,"2回合","自身","单体"]],[11748,[1990,"-","-","-"]],[11749,[1991,"-","-","-"]],[11750,[1992,"5回合","3格","4格"]],[11751,[1993,"5回合","自身","4格"]],[11752,[1994,"3回合","3格","3格"]],[11754,[1996,"2回合","6格","直线"]],[11756,[1998,"2回合","5格","直线"]],[11757,[1999,"5回合","自身","3格"]],[11758,[2000,"6回合","自身","6格"]],[11759,[2001,"5回合","3格","4格"]],[11760,[2002,"4回合","自身","5格"]],[11761,[2003,"-","-","-"]],[11762,[2004,"5回合","3格","单体"]],[11765,[2007,"3回合","7格","直线"]],[11766,[2008,"2回合","2格","单体"]],[11768,[2010,"2回合","2格","单体"]],[11769,[2011,"3回合","自身","单体"]],[11770,[2012,"6回合","自身","2圈"]],[11771,[2013,"3回合","5格","直线"]],[11772,[2014,"5回合","自身","5格"]],[11773,[2015,"3回合","3格","3格"]],[11774,[2016,"3回合","自身","3格"]],[11776,[2018,"2回合","自身","单体"]],[11777,[2019,"4回合","4格","单体"]],[11779,[2021,"3回合","1格","单体"]],[11780,[2022,"3回合","6格","直线"]],[11781,[2023,"3回合","6格","直线"]],[11782,[2024,"5回合","5格","直线"]],[11783,[2025,"4回合","自身","单体"]],[11785,[2027,"5回合","3格","单体"]],[11788,[2030,"-","-","-"]],[11789,[2031,"3回合","6格","直线"]],[11790,[2032,"5回合","5格","直线"]],[11791,[2033,"5回合","5格","直线"]],[11792,[2034,"5回合","4格","4格"]],[11793,[2035,"2回合","4格","单体"]],[11800,[3277,"3回合","自身","全场"]],[11802,[3278,"3回合","自身","全场"]],[11804,[3279,"3回合","自身","全场"]],[11805,[3280,"3回合","自身","全场"]],[11813,[3283,"3回合","自身","全场"]],[11815,[3284,"3回合","自身","全场"]],[11816,[3285,"3回合","自身","全场"]],[11818,[3287,"3回合","自身","全场"]],[11820,[3289,"3回合","自身","全场"]],[11821,[3290,"3回合","自身","全场"]],[11822,[3291,"3回合","自身","全场"]],[11823,[3292,"3回合","自身","全场"]],[11824,[3293,"3回合","自身","全场"]],[11825,[3294,"3回合","自身","全场"]],[11826,[3295,"3回合","自身","全场"]],[11827,[3296,"3回合","自身","全场"]],[11831,[3297,"3回合","自身","全场"]],[12001,[2043,"-","-","-"]],[12009,[2051,"-","-","-"]],[12010,[2052,"-","-","-"]],[12011,[2053,"4回合","1格","单体"]],[12013,[2055,"-","-","-"]],[12017,[2059,"-","-","-"]],[12018,[2061,"3回合","2格","单体"]],[12019,[2062,"3回合","2格","单体"]],[12048,[2091,"-","-","-"]],[12051,[2094,"3回合","7格","直线"]],[12053,[2096,"5回合","自身","单体"]],[12055,[2098,"5回合","4格","2格"]],[12068,[2112,"1回合","1格","单体"]],[12080,[2128,"5回合","1格","单体"]],[12090,[2139,"-","-","-"]],[12091,[2140,"5回合","2格","单体"]],[12092,[2141,"4回合","自身","5格"]],[12093,[2142,"2回合","2格","单体"]],[12095,[2144,"2回合","1格","单体"]],[12099,[2148,"无","1格","单体"]],[12100,[2149,"5回合","1格","单体"]],[12220,[2301,"-","-","-"]],[20001,[3301,"4回合","3格","单体"]],[20002,[3302,"3回合","3格","单体"]]]);
const geometryFirstReuse = [{"skillId":5003,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/0/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/0/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/0/RangeText"}},{"skillId":5007,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/1/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/1/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/1/RangeText"}},{"skillId":5015,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/2/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/2/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/2/RangeText"}},{"skillId":5020,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/3/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/3/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/3/RangeText"}},{"skillId":5023,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/4/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/4/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/4/RangeText"}},{"skillId":5025,"ownerReferences":{"CDText":"canonical/hero-16-ordinary-skills.v1.json#/records/3/CDText","DistanceText":"canonical/hero-16-ordinary-skills.v1.json#/records/3/DistanceText","RangeText":"canonical/hero-16-ordinary-skills.v1.json#/records/3/RangeText"}},{"skillId":6003,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/6/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/6/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/6/RangeText"}},{"skillId":6004,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/7/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/7/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/7/RangeText"}},{"skillId":6005,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/8/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/8/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/8/RangeText"}},{"skillId":6006,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/9/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/9/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/9/RangeText"}},{"skillId":10102,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/10/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/10/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/10/RangeText"}},{"skillId":10105,"ownerReferences":{"CDText":"canonical/hero-16-ordinary-skills.v1.json#/records/6/CDText","DistanceText":"canonical/hero-16-ordinary-skills.v1.json#/records/6/DistanceText","RangeText":"canonical/hero-16-ordinary-skills.v1.json#/records/6/RangeText"}},{"skillId":10113,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/11/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/11/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/11/RangeText"}},{"skillId":10204,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/12/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/12/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/12/RangeText"}},{"skillId":10206,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/13/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/13/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/13/RangeText"}},{"skillId":10207,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/14/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/14/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/14/RangeText"}},{"skillId":10209,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/15/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/15/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/15/RangeText"}},{"skillId":10224,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/17/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/17/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/17/RangeText"}},{"skillId":10301,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/19/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/19/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/19/RangeText"}},{"skillId":10302,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/20/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/20/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/20/RangeText"}},{"skillId":10303,"ownerReferences":{"CDText":"canonical/hero-16-ordinary-skills.v1.json#/records/4/CDText","DistanceText":"canonical/hero-16-ordinary-skills.v1.json#/records/4/DistanceText","RangeText":"canonical/hero-16-ordinary-skills.v1.json#/records/4/RangeText"}},{"skillId":10305,"ownerReferences":{"CDText":"canonical/hero-16-ordinary-skills.v1.json#/records/5/CDText","DistanceText":"canonical/hero-16-ordinary-skills.v1.json#/records/5/DistanceText","RangeText":"canonical/hero-16-ordinary-skills.v1.json#/records/5/RangeText"}},{"skillId":10311,"ownerReferences":{"CDText":"canonical/hero-16-ordinary-skills.v1.json#/records/1/CDText","DistanceText":"canonical/hero-16-ordinary-skills.v1.json#/records/1/DistanceText","RangeText":"canonical/hero-16-ordinary-skills.v1.json#/records/1/RangeText"}},{"skillId":10314,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/21/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/21/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/21/RangeText"}},{"skillId":10324,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/22/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/22/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/22/RangeText"}},{"skillId":10328,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/23/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/23/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/23/RangeText"}},{"skillId":10401,"ownerReferences":{"CDText":"canonical/hero-16-ordinary-skills.v1.json#/records/0/CDText","DistanceText":"canonical/hero-16-ordinary-skills.v1.json#/records/0/DistanceText","RangeText":"canonical/hero-16-ordinary-skills.v1.json#/records/0/RangeText"}},{"skillId":10403,"ownerReferences":{"CDText":"canonical/hero-16-ordinary-skills.v1.json#/records/2/CDText","DistanceText":"canonical/hero-16-ordinary-skills.v1.json#/records/2/DistanceText","RangeText":"canonical/hero-16-ordinary-skills.v1.json#/records/2/RangeText"}},{"skillId":10418,"ownerReferences":{"CDText":"canonical/hero-16-ordinary-skills.v1.json#/records/8/CDText","DistanceText":"canonical/hero-16-ordinary-skills.v1.json#/records/8/DistanceText","RangeText":"canonical/hero-16-ordinary-skills.v1.json#/records/8/RangeText"}},{"skillId":10705,"ownerReferences":{"CDText":"canonical/hero-15-ordinary-skill-cooldowns.v1.json#/records/4/cdText","DistanceText":"canonical/hero-15-ordinary-skill-distances.v1.json#/records/4/distanceText","RangeText":"canonical/hero-15-ordinary-skill-areas.v1.json#/records/4/rangeText"}},{"skillId":10707,"ownerReferences":{"CDText":"canonical/hero-15-ordinary-skill-cooldowns.v1.json#/records/3/cdText","DistanceText":"canonical/hero-15-ordinary-skill-distances.v1.json#/records/3/distanceText","RangeText":"canonical/hero-15-ordinary-skill-areas.v1.json#/records/3/rangeText"}},{"skillId":10708,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/24/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/24/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/24/RangeText"}},{"skillId":10802,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/25/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/25/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/25/RangeText"}},{"skillId":10803,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/26/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/26/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/26/RangeText"}},{"skillId":10805,"ownerReferences":{"CDText":"canonical/hero-15-ordinary-skill-cooldowns.v1.json#/records/2/cdText","DistanceText":"canonical/hero-15-ordinary-skill-distances.v1.json#/records/2/distanceText","RangeText":"canonical/hero-15-ordinary-skill-areas.v1.json#/records/2/rangeText"}},{"skillId":10811,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/28/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/28/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/28/RangeText"}},{"skillId":10838,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/30/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/30/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/30/RangeText"}},{"skillId":11749,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/32/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/32/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/32/RangeText"}}];

export function validateFirstGeometryAcquisitions(acquisitions, endpoints, bindings = BATCH_ENDPOINTS) {
  const rows = acquisitions.records.filter(row => BATCH_HEROES.has(row.heroId));
  geometryCheck(rows.every(row => row.referenceKind === 'JOB_LEVEL_SKILL_ACQUISITION'
    && row.sourceField === 'ConfigDataJobLevelInfo.GotSkill_ID' && row.endpointNamespace === 'ConfigDataSkillInfo.ID')
    && costHash(JSON.stringify(rows.map(r => [r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId]))) === '51587dd487c7461eb83058b3d64ca662e01cf99f56560f052ac35b531615da64',
  'FIRST_RELATION', 'Approved first65 geometry acquisition projection mismatch');
  for (const [i, row] of rows.entries()) {
    const [file, ordinal] = bindings[i];
    const entry = endpoints[file]?.skills?.[ordinal];
    geometryCheck(row.provenance?.endpoint === `${BATCH_FILES[file]}#/skills/${ordinal}/ID`
      && entry?.ID === row.skillId && entry.recordIndex === geometryFirstFacts.get(row.skillId)?.[0],
    'FIRST_ENDPOINT', 'First65 geometry acquisition endpoint mismatch');
  }
}
async function validateFirstGeometry(root, owner, ownerBytes, prior, inputs) {
  geometryCheck(owner?.scope === geometryFirstScope, 'FIRST_SCOPE', 'First65 owner scope mismatch');
  const { value: proof, bytes } = await readGeometry(root, geometryFirstProof, 'proof').catch(error => {
    throw new Error(error.message.replace('[ACQUIRED_GEOMETRY_LOAD] Geometry proof', '[ACQUIRED_GEOMETRY_FIRST_LOAD] First65 geometry proof'));
  });
  geometryCheck(hasCostKeys(owner,['schemaVersion','scope','records','reused']) && Array.isArray(owner.records) && Array.isArray(owner.reused)
    && owner.records.slice(38).every(row => hasCostKeys(row,['skillId',...geometryFields,'provenance'])),
  'FIRST_SCHEMA','First65 geometry owner schema mismatch');
  geometryCheck(hasCostKeys(proof,['schemaVersion','source','records']) && proof.schemaVersion === 1 && Array.isArray(proof.records)
    && proof.records.every(row => hasCostKeys(row,['sourceRecordIndex','fieldLocators','rawRecord'])
      && hasCostKeys(row.fieldLocators,geometryFields) && hasCostKeys(row.rawRecord,['ID',...geometryFields])),
  'FIRST_SCHEMA','First65 geometry proof schema mismatch');
  geometryCheck(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),
    'FIRST_SOURCE','Frozen source pin mismatch');
  const endpoints = await Promise.all(BATCH_FILES.map(path => readJson(root,path)));
  validateFirstGeometryAcquisitions(inputs.acquisitions,endpoints);
  const docs = [inputs.cooldowns,inputs.distances,inputs.areas,inputs.hero16,prior];
  const old = new Set(docs.flatMap(doc => doc.records.map(row => row.skillId)));
  for (const row of owner.records.slice(38))
    geometryCheck(!old.has(row.skillId),'FIRST_OWNER_CONFLICT',`Existing geometry owner for ${row.skillId}`);
  geometryCheck(isDeepStrictEqual(owner.reused.slice(2), geometryFirstReuse) && new Set(owner.reused.map(row=>row.skillId)).size === owner.reused.length,
    'FIRST_REUSE','First65 reused geometry references mismatch');
  for (const r of owner.reused) {
    if (!geometryFirstFacts.has(r.skillId)) continue;
    for (const [i,key] of geometryFields.entries()) {
      const ref = r.ownerReferences[key];
      const [path, fragment] = ref.split('#/records/');
      const [offset, field] = fragment.split('/');
      const doc = path === geometryOwner ? prior : path === hero15CooldownCanonicalPath ? docs[0] :
        path === hero15DistanceCanonicalPath ? docs[1] : path === hero15AreaCanonicalPath ? docs[2] :
        path === 'canonical/hero-16-ordinary-skills.v1.json' ? docs[3] : null;
      const row = doc?.records[Number(offset)];
      geometryCheck(row?.skillId === r.skillId && row[field] === geometryFirstFacts.get(r.skillId)[i+1]
        && (path !== geometryOwner || Number(offset) < 38),
      'FIRST_REUSE','First65 reused geometry references mismatch');
    }
  }
  const ids = [...geometryFirstFacts.keys()].filter(id => !old.has(id));
  geometryCheck(isDeepStrictEqual(owner.records.slice(38).map(r=>r.skillId),ids),'FIRST_SET','First65 geometry owner ID set or order mismatch');
  geometryCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'FIRST_SET','First65 geometry proof ID set or order mismatch');
  for (const row of proof.records) {
    const id=row.rawRecord.ID, [index,...values]=geometryFirstFacts.get(id);
    geometryCheck(row.sourceRecordIndex===index && geometryFields.every(k=>row.fieldLocators[k]===`/${index}/${k}`),'FIRST_LOCATOR',`Physical source locator mismatch for ${id}`);
    for (const [i,key] of geometryFields.entries())
      geometryCheck(row.rawRecord[key]===values[i],'FIRST_VALUE',`Frozen ${key} mismatch for ${id}`);
  }
  geometryCheck(costHash(JSON.stringify(proof.records))==='6f6c6c6f0d6b6f3799dcb411d9367425b7d052144f377f2502b65e45645fe3a1','FIRST_VALUE','First65 ordered geometry proof records digest mismatch');
  for (const [i,row] of owner.records.slice(38).entries()) {
    for(const key of geometryFields) geometryCheck(row[key]===proof.records[i].rawRecord[key],'FIRST_CANONICAL',`Canonical ${key} mismatch for ${row.skillId}`);
    geometryCheck(row.provenance===`${geometryFirstProof}#/records/${i}/rawRecord`,'FIRST_CANONICAL',`Proof pointer mismatch for ${row.skillId}`);
  }
  geometryCheck(costHash(bytes)==='95951e5f05807ede1b09e225079c8c35442263039576ea5142fcc054112ee462','FIRST_BYTES','First65 geometry proof bytes mismatch');
  geometryCheck(costHash(ownerBytes)==='189fcb301324bd47d7f40e448b3b5a2458ad5b1bca48b48f5ac6b6a8a667caf2','FIRST_BYTES','Geometry owner bytes mismatch');
}


const geometrySecondScope = "NORMAL job-level acquired ordinary CDText DistanceText RangeText pilot and two 65 Hero batches";
const geometrySecondProof = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-second65.v1.json";
const geometrySecondFacts = new Map([[5003,[1768,"-","-","-"]],[5004,[1769,"-","-","-"]],[5005,[1770,"-","-","-"]],[5007,[1772,"-","-","-"]],[5008,[1773,"-","-","-"]],[5009,[1774,"-","-","-"]],[5012,[1776,"-","-","-"]],[5014,[1778,"-","-","-"]],[5015,[1779,"-","-","-"]],[5016,[1780,"-","-","-"]],[5021,[1784,"-","-","-"]],[5022,[1785,"-","-","-"]],[5023,[1786,"-","-","-"]],[5024,[1787,"-","-","-"]],[5025,[1788,"3回合","自身","单体"]],[5028,[1791,"-","-","-"]],[5093,[1792,"-","-","-"]],[5098,[1794,"-","-","-"]],[5100,[1795,"1回合","1格","单体"]],[6003,[1799,"1回合","3格","单体"]],[6004,[1800,"1回合","3格","单体"]],[6005,[1801,"1回合","3格","单体"]],[6007,[1803,"-","-","-"]],[6008,[1804,"-","-","-"]],[10101,[1806,"2回合","1格","单体"]],[10102,[1807,"2回合","自身","单体"]],[10103,[1808,"5回合","1格","单体"]],[10104,[1809,"-","-","-"]],[10105,[1810,"-","-","-"]],[10109,[1814,"-","-","-"]],[10116,[1818,"-","-","-"]],[10201,[1821,"2回合","2格","单体"]],[10203,[1823,"-","-","-"]],[10204,[1824,"-","-","-"]],[10205,[1825,"2回合","自身","1圈"]],[10206,[1826,"3回合","1格","单体"]],[10207,[1828,"-","-","-"]],[10208,[1829,"2回合","1格","单体"]],[10209,[1830,"-","-","-"]],[10210,[1831,"-","-","-"]],[10214,[2099,"-","-","-"]],[10216,[1834,"-","-","-"]],[10218,[1835,"5回合","1格","单体"]],[10223,[1838,"2回合","1格","单体"]],[10224,[1839,"-","-","-"]],[10225,[1840,"2回合","自身","单体"]],[10301,[1841,"2回合","1格","单体"]],[10302,[1843,"5回合","1格","单体"]],[10304,[1845,"-","-","-"]],[10305,[1846,"-","-","-"]],[10306,[1847,"-","-","-"]],[10309,[1850,"3回合","自身","单体"]],[10311,[1852,"2回合","1格","单体"]],[10314,[1853,"-","-","-"]],[10321,[1855,"2回合","1格","单体"]],[10324,[1857,"2回合","1格","单体"]],[10326,[1859,"3回合","1格","单体"]],[10328,[1860,"4回合","自身","单体"]],[10401,[1862,"3回合","1格","单体"]],[10403,[1864,"2回合","自身","1圈"]],[10405,[1866,"-","-","-"]],[10406,[1867,"-","-","-"]],[10408,[1869,"3回合","自身","3格"]],[10418,[1876,"-","-","-"]],[10503,[1881,"3回合","4格","1格"]],[10601,[1884,"2回合","2格","单体"]],[10604,[1887,"2回合","2格","单体"]],[10606,[1889,"-","-","-"]],[10702,[1891,"5回合","3格","4格"]],[10703,[1892,"1回合","2格","单体"]],[10704,[1893,"3回合","3格","3格"]],[10705,[1894,"1回合","2格","单体"]],[10706,[1895,"3回合","3格","3格"]],[10707,[1896,"1回合","2格","单体"]],[10708,[1897,"3回合","3格","3格"]],[10712,[1901,"3回合","3格","3格"]],[10713,[1902,"3回合","3格","3格"]],[10714,[1903,"3回合","3格","3格"]],[10715,[1904,"3回合","3格","3格"]],[10716,[1905,"2回合","2格","单体"]],[10717,[1907,"5回合","3格","4格"]],[10718,[1908,"2回合","2格","单体"]],[10802,[1914,"1回合","3格","3格"]],[10803,[1915,"2回合","3格","3格"]],[10804,[1916,"2回合","3格","3格"]],[10805,[1917,"2回合","3格","单体"]],[10806,[1919,"4回合","3格","4格"]],[10808,[1923,"2回合","2格","单体"]],[10809,[1924,"2回合","1格","单体"]],[10811,[1926,"1回合","2格","单体"]],[10813,[1929,"5回合","自身","5格"]],[10815,[1931,"3回合","自身","2格"]],[10819,[1935,"2回合","3格","3格"]],[10829,[1942,"-","-","-"]],[10838,[1947,"-","-","-"]],[10841,[1949,"2回合","2格","单体"]],[11703,[1953,"-","-","-"]],[11704,[1954,"2回合","2格","单体"]],[11706,[1956,"-","-","-"]],[11708,[1958,"-","-","-"]],[11710,[1959,"-","-","-"]],[11711,[1960,"2回合","2格","单体"]],[11720,[1964,"-","-","-"]],[11723,[1965,"-","-","-"]],[11739,[1981,"2回合","2格","单体"]],[11748,[1990,"-","-","-"]],[11749,[1991,"-","-","-"]],[11779,[2021,"3回合","1格","单体"]],[11781,[2023,"3回合","6格","直线"]],[11788,[2030,"-","-","-"]],[11790,[2032,"5回合","5格","直线"]],[11791,[2033,"5回合","5格","直线"]],[12001,[2043,"-","-","-"]],[12003,[2045,"3回合","5格","直线"]],[12004,[2046,"5回合","4格","直线"]],[12005,[2047,"3回合","自身","1圈"]],[12006,[2048,"5回合","自身","2圈"]],[12007,[2049,"3回合","自身","单体"]],[12008,[2050,"5回合","2格","单体"]],[12009,[2051,"-","-","-"]],[12012,[2054,"3回合","2格","单体"]],[12014,[2056,"5回合","1格","单体"]],[12015,[2057,"5回合","1格","单体"]],[12016,[2058,"-","-","-"]],[12018,[2061,"3回合","2格","单体"]],[12021,[2064,"3回合","2格","单体"]],[12023,[2066,"3回合","1格","单体"]],[12025,[2068,"3回合","自身","全场"]],[12026,[2069,"3回合","2格","单体"]],[12030,[2073,"6回合","自身","单体"]],[12031,[2074,"6回合","自身","自身"]],[12032,[2075,"6回合","自身","4格"]],[12034,[2077,"6回合","2格","单体"]],[12037,[2080,"-","-","-"]],[12038,[2081,"6回合","自身","单体"]],[12040,[2083,"2回合","自身","单体"]],[12041,[2084,"5回合","2格","单体"]],[12046,[2089,"5回合","5格","直线"]],[12048,[2091,"-","-","-"]],[12049,[2092,"-","-","-"]],[12052,[2095,"2回合","1格","单体"]],[12057,[2100,"3回合","自身","自身"]],[12058,[2102,"5回合","3格","4格"]],[12059,[2103,"-","-","-"]],[12060,[2104,"-","-","-"]],[12061,[2105,"2回合","自身","单体"]],[12062,[2106,"3回合","1格","单体"]],[12063,[2107,"2回合","1格","单体"]],[12069,[2113,"5回合","自身","3圈"]],[12070,[2114,"-","-","-"]],[12071,[2115,"5回合","2格","单体"]],[12072,[2116,"5回合","自身","单体"]],[12073,[2117,"3回合","狼魂","单体"]],[12074,[2118,"3回合","狼魂","单体"]],[12075,[2122,"3回合","2格","单体"]],[12081,[2129,"-","-","-"]],[12090,[2139,"-","-","-"]],[12094,[2143,"4回合","自身","单体"]],[12095,[2144,"2回合","1格","单体"]],[12096,[2145,"2回合","自身","单体"]],[12097,[2146,"3回合","2格","单体"]],[12102,[2154,"5回合","5格","直线"]],[12103,[2155,"3回合","自身","全场"]],[12104,[2156,"-","-","-"]],[12105,[2157,"5回合","1格","单体"]],[12106,[2158,"-","-","-"]],[12112,[2167,"-","-","-"]],[12113,[2168,"-","-","-"]],[12114,[2169,"4回合","自身","单体"]],[12115,[2170,"3回合","2格","单体"]],[12116,[2171,"5回合","自身","3格"]],[12123,[2178,"5回合","自身","自身"]],[12124,[2180,"3回合","自身","全场"]],[12125,[2181,"2回合","1格","单体"]],[12126,[2182,"3回合","4格","1格"]],[12127,[2183,"-","-","-"]],[12133,[2189,"3回合","6格","直线"]],[12134,[2190,"4回合","3格","3格"]],[12136,[2192,"3回合","2格","直线"]],[12137,[2193,"3回合","自身","2格"]],[12138,[2194,"10回合","自身","自身"]],[12139,[2195,"5回合","3格","3格"]],[12140,[2197,"3回合","5格","直线"]],[12147,[2209,"3回合","3格","单体"]],[12148,[2210,"3回合","2格","单体"]],[12149,[2211,"3回合","自身","2格"]],[12150,[2212,"-","-","-"]],[12151,[2213,"1回合","2格","单体"]],[12152,[2214,"5回合","3格","单体"]],[12153,[2216,"1回合","2格","单体"]],[12162,[2228,"-","-","-"]],[12163,[2229,"3回合","自身","全场"]],[12164,[2230,"2回合","3格","直线"]],[12166,[2232,"-","-","-"]],[12167,[2234,"5回合","1格","单体"]],[12172,[2240,"2回合","3格","1格"]],[12173,[2241,"-","-","-"]],[12174,[2242,"2回合","3格","3格"]],[12176,[2244,"-","-","-"]],[12177,[2245,"2回合","7格","直线"]],[12179,[2247,"2回合","3格","单体"]],[12180,[2248,"-","-","-"]],[12181,[2249,"2回合","自身","单体"]],[12182,[2250,"4回合","1格","单体"]],[12183,[2251,"-","-","-"]],[12185,[2253,"5回合","1格","单体"]],[12186,[2254,"1回合","2格","单体"]],[12187,[2255,"-","-","-"]],[12188,[2256,"3回合","自身","单体"]],[12189,[2257,"5回合","自身","5格"]],[12195,[2266,"无","2格","单体"]],[12196,[2268,"2回合","3格","3格"]],[12197,[2270,"3回合","自身","全场"]],[12198,[2271,"4回合","自身","单体"]],[12199,[2272,"4回合","自身","单体"]],[12200,[2273,"3回合","5格","直线"]],[12210,[2290,"5回合","自身","3圈"]],[12215,[2295,"1回合","2格","单体"]],[12216,[2296,"2回合","2格","单体"]],[12217,[2297,"无","1格","单体"]],[12218,[2298,"3回合","自身","单体"]],[12219,[2299,"3回合","2格","3格"]],[12223,[2307,"2回合","2格","直线"]],[12224,[2308,"-","-","-"]],[12225,[2309,"-","-","-"]],[12226,[2310,"3回合","自身","全场"]],[12227,[2311,"-","-","-"]],[12228,[2312,"2回合","1格","单体"]],[12238,[2334,"4回合","3格","单体"]],[12239,[2335,"3回合","4格","单体"]],[12240,[2336,"3回合","3格","单体"]],[12241,[2337,"2回合","5格","直线"]],[12242,[2338,"4回合","自身","单体"]],[12244,[2340,"5回合","自身","单体"]],[12245,[2341,"2回合","1格","单体"]],[12249,[2346,"3回合","3格","1格"]],[12250,[2347,"2回合","1格","单体"]],[12251,[2348,"3回合","1格","单体"]],[12252,[2350,"4回合","自身","2圈"]],[12260,[2365,"4回合","3格","单体"]],[12261,[2366,"5回合","自身","5格"]],[12266,[2380,"4回合","3格","单体"]],[12267,[2381,"4回合","1格","单体"]],[12269,[2385,"3回合","3格","1格"]],[12270,[2387,"2回合","2格","单体"]],[12271,[2388,"-","-","-"]],[12280,[2403,"-","全场","单体"]],[12281,[2404,"-","自身","3格"]],[12282,[2405,"-","4格","1格"]],[12288,[2413,"-","-","-"]],[12289,[2415,"2回合","3格","单体"]],[12290,[2416,"3回合","3格","单体"]],[12291,[2417,"2回合","1格","单体"]],[12292,[2418,"-","-","-"]],[12293,[2419,"3回合","2格","单体"]],[12294,[2420,"-","-","-"]],[12295,[2421,"2回合","2格","单体"]],[12303,[2429,"2回合","1格","单体"]],[12304,[2430,"3回合","3格","单体"]],[12305,[2431,"-","-","-"]],[12306,[2432,"-","-","-"]],[12307,[2433,"3回合","全场","4格"]],[12308,[2434,"3回合","6格","直线"]],[12311,[2437,"-","-","-"]],[12313,[2439,"2回合","2格","单体"]],[12314,[2440,"3回合","自身","全场"]],[12318,[2446,"2回合","3格","单体"]],[12319,[2447,"-","-","-"]],[12320,[2448,"2回合","自身","单体"]],[12321,[2449,"3回合","3格","3格"]],[12324,[2454,"-","-","-"]],[12325,[2458,"-","-","-"]],[12326,[2459,"-","-","-"]],[12337,[2475,"-","-","-"]],[12338,[2476,"-","-","-"]],[12339,[2479,"2回合","自身","单体"]],[12352,[2494,"3回合","自身","单体"]],[12354,[2496,"15回合","3格","单体"]],[12355,[2497,"3回合","6格","直线"]],[12356,[2498,"3回合","2格","单体"]],[12357,[2499,"3回合","自身","单体"]],[12358,[2500,"5回合","1格","单体"]],[12359,[2501,"-","-","-"]],[12360,[2502,"3回合","自身","单体"]],[12410,[2562,"2回合","2格","单体"]],[12411,[2563,"3回合","5格","直线"]],[12412,[2564,"1回合","6格","直线"]],[20001,[3301,"4回合","3格","单体"]]]);
const geometrySecondReuse = [{"skillId":5004,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/38/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/38/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/38/RangeText"}},{"skillId":5005,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/39/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/39/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/39/RangeText"}},{"skillId":5008,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/40/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/40/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/40/RangeText"}},{"skillId":5009,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/41/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/41/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/41/RangeText"}},{"skillId":5012,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/42/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/42/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/42/RangeText"}},{"skillId":5014,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/44/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/44/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/44/RangeText"}},{"skillId":5016,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/45/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/45/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/45/RangeText"}},{"skillId":5021,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/46/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/46/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/46/RangeText"}},{"skillId":5022,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/47/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/47/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/47/RangeText"}},{"skillId":5024,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/48/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/48/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/48/RangeText"}},{"skillId":5028,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/49/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/49/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/49/RangeText"}},{"skillId":5093,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/5/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/5/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/5/RangeText"}},{"skillId":5098,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/51/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/51/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/51/RangeText"}},{"skillId":5100,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/52/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/52/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/52/RangeText"}},{"skillId":6007,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/53/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/53/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/53/RangeText"}},{"skillId":6008,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/54/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/54/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/54/RangeText"}},{"skillId":10101,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/55/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/55/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/55/RangeText"}},{"skillId":10103,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/56/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/56/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/56/RangeText"}},{"skillId":10104,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/57/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/57/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/57/RangeText"}},{"skillId":10109,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/61/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/61/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/61/RangeText"}},{"skillId":10116,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/63/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/63/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/63/RangeText"}},{"skillId":10201,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/64/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/64/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/64/RangeText"}},{"skillId":10203,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/66/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/66/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/66/RangeText"}},{"skillId":10205,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/67/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/67/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/67/RangeText"}},{"skillId":10208,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/68/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/68/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/68/RangeText"}},{"skillId":10210,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/69/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/69/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/69/RangeText"}},{"skillId":10214,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/70/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/70/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/70/RangeText"}},{"skillId":10216,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/71/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/71/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/71/RangeText"}},{"skillId":10218,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/72/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/72/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/72/RangeText"}},{"skillId":10223,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/73/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/73/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/73/RangeText"}},{"skillId":10225,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/18/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/18/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/18/RangeText"}},{"skillId":10304,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/74/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/74/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/74/RangeText"}},{"skillId":10306,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/75/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/75/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/75/RangeText"}},{"skillId":10309,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/76/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/76/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/76/RangeText"}},{"skillId":10321,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/77/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/77/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/77/RangeText"}},{"skillId":10326,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/78/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/78/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/78/RangeText"}},{"skillId":10405,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/81/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/81/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/81/RangeText"}},{"skillId":10406,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/82/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/82/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/82/RangeText"}},{"skillId":10408,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/83/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/83/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/83/RangeText"}},{"skillId":10503,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/87/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/87/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/87/RangeText"}},{"skillId":10601,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/89/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/89/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/89/RangeText"}},{"skillId":10604,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/92/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/92/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/92/RangeText"}},{"skillId":10606,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/93/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/93/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/93/RangeText"}},{"skillId":10702,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/95/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/95/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/95/RangeText"}},{"skillId":10703,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/96/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/96/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/96/RangeText"}},{"skillId":10704,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/97/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/97/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/97/RangeText"}},{"skillId":10706,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/98/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/98/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/98/RangeText"}},{"skillId":10712,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/101/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/101/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/101/RangeText"}},{"skillId":10713,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/102/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/102/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/102/RangeText"}},{"skillId":10714,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/103/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/103/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/103/RangeText"}},{"skillId":10715,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/104/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/104/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/104/RangeText"}},{"skillId":10716,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/105/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/105/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/105/RangeText"}},{"skillId":10717,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/106/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/106/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/106/RangeText"}},{"skillId":10718,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/107/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/107/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/107/RangeText"}},{"skillId":10806,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/109/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/109/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/109/RangeText"}},{"skillId":10808,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/27/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/27/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/27/RangeText"}},{"skillId":10809,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/110/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/110/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/110/RangeText"}},{"skillId":10813,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/111/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/111/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/111/RangeText"}},{"skillId":10815,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/29/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/29/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/29/RangeText"}},{"skillId":10819,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/114/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/114/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/114/RangeText"}},{"skillId":10829,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/116/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/116/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/116/RangeText"}},{"skillId":10841,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/119/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/119/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/119/RangeText"}},{"skillId":11703,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/122/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/122/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/122/RangeText"}},{"skillId":11704,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/123/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/123/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/123/RangeText"}},{"skillId":11706,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/125/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/125/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/125/RangeText"}},{"skillId":11708,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/126/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/126/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/126/RangeText"}},{"skillId":11710,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/127/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/127/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/127/RangeText"}},{"skillId":11711,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/128/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/128/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/128/RangeText"}},{"skillId":11720,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/131/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/131/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/131/RangeText"}},{"skillId":11723,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/132/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/132/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/132/RangeText"}},{"skillId":11748,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/152/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/152/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/152/RangeText"}},{"skillId":11779,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/175/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/175/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/175/RangeText"}},{"skillId":11781,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/177/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/177/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/177/RangeText"}},{"skillId":11788,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/181/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/181/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/181/RangeText"}},{"skillId":11790,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/183/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/183/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/183/RangeText"}},{"skillId":11791,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/184/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/184/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/184/RangeText"}},{"skillId":12001,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/204/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/204/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/204/RangeText"}},{"skillId":12009,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/205/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/205/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/205/RangeText"}},{"skillId":12018,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/210/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/210/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/210/RangeText"}},{"skillId":12046,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/36/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/36/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/36/RangeText"}},{"skillId":12048,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/212/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/212/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/212/RangeText"}},{"skillId":12090,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/218/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/218/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/218/RangeText"}},{"skillId":12095,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/222/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/222/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/222/RangeText"}},{"skillId":20001,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/226/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/226/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/226/RangeText"}}];
export function validateSecondGeometryAcquisitions(acquisitions, endpoints, bindings = SECOND_ENDPOINTS) {
  const rows = acquisitions.records.filter(row => SECOND_HEROES.includes(row.heroId));
  geometryCheck(rows.every(row => row.referenceKind === 'JOB_LEVEL_SKILL_ACQUISITION'
    && row.sourceField === 'ConfigDataJobLevelInfo.GotSkill_ID' && row.endpointNamespace === 'ConfigDataSkillInfo.ID')
    && costHash(JSON.stringify(rows.map(r => [r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId]))) === 'fc3e5fbbb88d9c127bcf017a0ec19b50eeab9b6276d68744af85e37db5dc6bc0',
  'SECOND_RELATION', 'Approved second65 geometry acquisition projection mismatch');
  for (const [i, row] of rows.entries()) {
    const [file, ordinal] = bindings[i];
    const entry = endpoints[file]?.skills?.[ordinal];
    geometryCheck(row.provenance?.endpoint === `${SECOND_FILES[file]}#/skills/${ordinal}/ID`
      && entry?.ID === row.skillId && entry.recordIndex === geometrySecondFacts.get(row.skillId)?.[0],
    'SECOND_ENDPOINT', 'Second65 geometry acquisition endpoint mismatch');
  }
}
async function validateSecondGeometry(root, owner, ownerBytes, prior, inputs) {
  geometryCheck(owner?.scope === geometrySecondScope, 'SECOND_SCOPE', 'Second65 owner scope mismatch');
  const { value: proof, bytes } = await readGeometry(root, geometrySecondProof, 'proof').catch(error => {
    throw new Error(error.message.replace('[ACQUIRED_GEOMETRY_LOAD] Geometry proof', '[ACQUIRED_GEOMETRY_SECOND_LOAD] Second65 geometry proof'));
  });
  geometryCheck(hasCostKeys(owner,['schemaVersion','scope','records','reused']) && Array.isArray(owner.records) && Array.isArray(owner.reused)
    && owner.records.slice(228).every(row => hasCostKeys(row,['skillId',...geometryFields,'provenance'])),
  'SECOND_SCHEMA','Second65 geometry owner schema mismatch');
  geometryCheck(hasCostKeys(proof,['schemaVersion','source','records']) && proof.schemaVersion === 1 && Array.isArray(proof.records)
    && proof.records.every(row => hasCostKeys(row,['sourceRecordIndex','fieldLocators','rawRecord'])
      && hasCostKeys(row.fieldLocators,geometryFields) && hasCostKeys(row.rawRecord,['ID',...geometryFields])),
  'SECOND_SCHEMA','Second65 geometry proof schema mismatch');
  geometryCheck(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),
    'SECOND_SOURCE','Frozen source pin mismatch');
  const endpoints = await Promise.all(SECOND_FILES.map(path => readJson(root,path)));
  validateSecondGeometryAcquisitions(inputs.acquisitions,endpoints);
  const docs = [inputs.cooldowns,inputs.distances,inputs.areas,inputs.hero16,prior];
  const old = new Set(docs.flatMap(doc => doc.records.map(row => row.skillId)));
  for (const row of owner.records.slice(228))
    geometryCheck(!old.has(row.skillId),'SECOND_OWNER_CONFLICT',`Existing geometry owner for ${row.skillId}`);
  geometryCheck(isDeepStrictEqual(owner.reused.slice(40), geometrySecondReuse) && new Set(owner.reused.map(row=>row.skillId)).size === owner.reused.length,
    'SECOND_REUSE','Second65 reused geometry references mismatch');
  for (const r of owner.reused) {
    if (!geometrySecondFacts.has(r.skillId)) continue;
    for (const [i,key] of geometryFields.entries()) {
      const ref = r.ownerReferences[key];
      const [path, fragment] = ref.split('#/records/');
      const [offset, field] = fragment.split('/');
      const doc = path === geometryOwner ? prior : path === hero15CooldownCanonicalPath ? docs[0] :
        path === hero15DistanceCanonicalPath ? docs[1] : path === hero15AreaCanonicalPath ? docs[2] :
        path === 'canonical/hero-16-ordinary-skills.v1.json' ? docs[3] : null;
      const row = doc?.records[Number(offset)];
      geometryCheck(row?.skillId === r.skillId && row[field] === geometrySecondFacts.get(r.skillId)[i+1]
        && (path !== geometryOwner || Number(offset) < 228),
      'SECOND_REUSE','Second65 reused geometry references mismatch');
    }
  }
  const ids = [...geometrySecondFacts.keys()].filter(id => !old.has(id));
  geometryCheck(isDeepStrictEqual(owner.records.slice(228).map(r=>r.skillId),ids),'SECOND_SET','Second65 geometry owner ID set or order mismatch');
  geometryCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'SECOND_SET','Second65 geometry proof ID set or order mismatch');
  for (const row of proof.records) {
    const id=row.rawRecord.ID, [index,...values]=geometrySecondFacts.get(id);
    geometryCheck(row.sourceRecordIndex===index && geometryFields.every(k=>row.fieldLocators[k]===`/${index}/${k}`),'SECOND_LOCATOR',`Physical source locator mismatch for ${id}`);
    for (const [i,key] of geometryFields.entries())
      geometryCheck(row.rawRecord[key]===values[i],'SECOND_VALUE',`Frozen ${key} mismatch for ${id}`);
  }
  geometryCheck(costHash(JSON.stringify(proof.records))==='5e39bd082593702c83f570d4a242c806b16053f832eef279e1fb0d3191d125b5','SECOND_VALUE','Second65 ordered geometry proof records digest mismatch');
  for (const [i,row] of owner.records.slice(228).entries()) {
    for(const key of geometryFields) geometryCheck(row[key]===proof.records[i].rawRecord[key],'SECOND_CANONICAL',`Canonical ${key} mismatch for ${row.skillId}`);
    geometryCheck(row.provenance===`${geometrySecondProof}#/records/${i}/rawRecord`,'SECOND_CANONICAL',`Proof pointer mismatch for ${row.skillId}`);
  }
  geometryCheck(costHash(bytes)==='6e1ce1a76632ae35678cebabbeb6db5da7b52b39c5bdf6c5c9506d2a3ca73350','SECOND_BYTES','Second65 geometry proof bytes mismatch');
  geometryCheck(costHash(ownerBytes)==='40bbe09ec00019c6134084240521e9354dea7ce6b70f8b9f2e8c56460e6c2c9a','SECOND_BYTES','Geometry owner bytes mismatch');
}


const geometryThirdScope = "NORMAL job-level acquired ordinary CDText DistanceText RangeText pilot and three 65 Hero batches";
const geometryThirdProof = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-third65.v1.json";
const geometryThirdFacts = new Map([[5003,[1768,"-","-","-"]],[5004,[1769,"-","-","-"]],[5005,[1770,"-","-","-"]],[5007,[1772,"-","-","-"]],[5009,[1774,"-","-","-"]],[5012,[1776,"-","-","-"]],[5014,[1778,"-","-","-"]],[5015,[1779,"-","-","-"]],[5016,[1780,"-","-","-"]],[5023,[1786,"-","-","-"]],[5024,[1787,"-","-","-"]],[5025,[1788,"3回合","自身","单体"]],[5098,[1794,"-","-","-"]],[6003,[1799,"1回合","3格","单体"]],[6004,[1800,"1回合","3格","单体"]],[6005,[1801,"1回合","3格","单体"]],[6007,[1803,"-","-","-"]],[6008,[1804,"-","-","-"]],[6009,[1805,"-","-","-"]],[10101,[1806,"2回合","1格","单体"]],[10102,[1807,"2回合","自身","单体"]],[10103,[1808,"5回合","1格","单体"]],[10104,[1809,"-","-","-"]],[10105,[1810,"-","-","-"]],[10108,[1813,"-","-","-"]],[10109,[1814,"-","-","-"]],[10114,[1817,"3回合","自身","单体"]],[10116,[1818,"-","-","-"]],[10201,[1821,"2回合","2格","单体"]],[10203,[1823,"-","-","-"]],[10204,[1824,"-","-","-"]],[10205,[1825,"2回合","自身","1圈"]],[10206,[1826,"3回合","1格","单体"]],[10208,[1829,"2回合","1格","单体"]],[10210,[1831,"-","-","-"]],[10218,[1835,"5回合","1格","单体"]],[10223,[1838,"2回合","1格","单体"]],[10225,[1840,"2回合","自身","单体"]],[10301,[1841,"2回合","1格","单体"]],[10302,[1843,"5回合","1格","单体"]],[10305,[1846,"-","-","-"]],[10311,[1852,"2回合","1格","单体"]],[10314,[1853,"-","-","-"]],[10324,[1857,"2回合","1格","单体"]],[10326,[1859,"3回合","1格","单体"]],[10401,[1862,"3回合","1格","单体"]],[10403,[1864,"2回合","自身","1圈"]],[10404,[1865,"5回合","自身","2格"]],[10406,[1867,"-","-","-"]],[10415,[1874,"2回合","1格","单体"]],[10418,[1876,"-","-","-"]],[10501,[1879,"2回合","1格","单体"]],[10504,[1882,"3回合","自身","单体"]],[10601,[1884,"2回合","2格","单体"]],[10603,[1886,"2回合","自身","单体"]],[10604,[1887,"2回合","2格","单体"]],[10605,[1888,"2回合","3格","3格"]],[10606,[1889,"-","-","-"]],[10701,[1890,"1回合","2格","单体"]],[10702,[1891,"5回合","3格","4格"]],[10703,[1892,"1回合","2格","单体"]],[10704,[1893,"3回合","3格","3格"]],[10705,[1894,"1回合","2格","单体"]],[10706,[1895,"3回合","3格","3格"]],[10707,[1896,"1回合","2格","单体"]],[10708,[1897,"3回合","3格","3格"]],[10709,[1898,"5回合","3格","4格"]],[10711,[1900,"3回合","2格","1格"]],[10712,[1901,"3回合","3格","3格"]],[10713,[1902,"3回合","3格","3格"]],[10714,[1903,"3回合","3格","3格"]],[10716,[1905,"2回合","2格","单体"]],[10717,[1907,"5回合","3格","4格"]],[10718,[1908,"2回合","2格","单体"]],[10719,[1910,"-","-","-"]],[10802,[1914,"1回合","3格","3格"]],[10803,[1915,"2回合","3格","3格"]],[10804,[1916,"2回合","3格","3格"]],[10807,[1921,"3回合","3格","6格"]],[10809,[1924,"2回合","1格","单体"]],[10811,[1926,"1回合","2格","单体"]],[10813,[1929,"5回合","自身","5格"]],[10815,[1931,"3回合","自身","2格"]],[10819,[1935,"2回合","3格","3格"]],[10829,[1942,"-","-","-"]],[10838,[1947,"-","-","-"]],[10841,[1949,"2回合","2格","单体"]],[10842,[1950,"1回合","2格","单体"]],[11701,[1951,"2回合","2格","单体"]],[11703,[1953,"-","-","-"]],[11704,[1954,"2回合","2格","单体"]],[11706,[1956,"-","-","-"]],[11708,[1958,"-","-","-"]],[11710,[1959,"-","-","-"]],[11711,[1960,"2回合","2格","单体"]],[11713,[1961,"-","-","-"]],[11719,[1963,"3回合","2格","单体"]],[11720,[1964,"-","-","-"]],[11728,[1969,"3回合","3格","3格"]],[11739,[1981,"2回合","2格","单体"]],[11749,[1991,"-","-","-"]],[11750,[1992,"5回合","3格","4格"]],[11778,[2020,"2回合","2格","单体"]],[11779,[2021,"3回合","1格","单体"]],[11780,[2022,"3回合","6格","直线"]],[11781,[2023,"3回合","6格","直线"]],[11782,[2024,"5回合","5格","直线"]],[11785,[2027,"5回合","3格","单体"]],[11791,[2033,"5回合","5格","直线"]],[12001,[2043,"-","-","-"]],[12009,[2051,"-","-","-"]],[12046,[2089,"5回合","5格","直线"]],[12049,[2092,"-","-","-"]],[12052,[2095,"2回合","1格","单体"]],[12059,[2103,"-","-","-"]],[12068,[2112,"1回合","1格","单体"]],[12069,[2113,"5回合","自身","3圈"]],[12081,[2129,"-","-","-"]],[12090,[2139,"-","-","-"]],[12095,[2144,"2回合","1格","单体"]],[12102,[2154,"5回合","5格","直线"]],[12210,[2290,"5回合","自身","3圈"]],[12215,[2295,"1回合","2格","单体"]],[12217,[2297,"无","1格","单体"]],[12278,[2399,"5回合","自身","5格"]],[12279,[2400,"-","-","-"]],[12330,[2463,"5回合","1格","单体"]],[12331,[2465,"无","自身","单体"]],[12332,[2466,"4回合","7格","直线"]],[12340,[2480,"2回合","6格","直线"]],[12341,[2481,"3回合","5格","直线"]],[12342,[2482,"5回合","自身","5格"]],[12364,[2507,"4回合","全场","单体"]],[12365,[2508,"5回合","1格","单体"]],[12366,[2509,"5回合","自身","2格"]],[12368,[2511,"-","-","-"]],[12369,[2512,"3回合","1格","单体"]],[12378,[2521,"1回合","3格","单体"]],[12379,[2522,"1回合","2格","单体"]],[12380,[2523,"2回合","2格","1格"]],[12381,[2524,"3回合","自身","4格"]],[12383,[2526,"3回合","全场","单体"]],[12384,[2527,"2回合","2格","单体"]],[12385,[2528,"5回合","3格","4格"]],[12387,[2530,"2回合","7格","单体"]],[12388,[2531,"2回合","3格","单体"]],[12399,[2545,"-","-","-"]],[12400,[2546,"3回合","自身","全场"]],[12401,[2547,"2回合","2格","单体"]],[12402,[2548,"6回合","自身","单体"]],[12403,[2551,"4回合","7格","直线"]],[12417,[2569,"-","-","-"]],[12419,[2571,"4回合","自身","单体"]],[12423,[2576,"-","-","-"]],[12424,[2577,"-","-","-"]],[12426,[2582,"1回合","自身","单体"]],[12427,[2583,"1回合","3格","2格"]],[12430,[2587,"3回合","3格","3格"]],[12437,[2596,"-","-","-"]],[12439,[2601,"2回合","1格","单体"]],[12443,[2615,"3回合","2格","单体"]],[12444,[2616,"2回合","自身","单体"]],[12445,[2617,"3回合","自身","2格"]],[12448,[2620,"3回合","3格","单体"]],[12450,[2622,"2回合","4格","单体"]],[12451,[2623,"3回合","2格","单体"]],[12454,[2626,"4回合","全场","单体"]],[12455,[2627,"3回合","1格","单体"]],[12456,[2628,"-","-","-"]],[12457,[2629,"5回合","3格","4格"]],[12462,[2634,"4回合","自身","单体"]],[12463,[2635,"5回合","5格","直线"]],[12465,[2638,"-","-","-"]],[12468,[2641,"2回合","自身","单体"]],[12469,[2642,"2回合","自身","单体"]],[12470,[2643,"3回合","2格","单体"]],[12472,[2645,"-","-","-"]],[12473,[2646,"2回合","2格","单体"]],[12476,[2650,"5回合","全场","单体"]],[12477,[2651,"3回合","自身","2圈"]],[12481,[2657,"5回合","3格","4格"]],[12483,[2673,"1回合","2格","单体"]],[12484,[2674,"5回合","2格","单体"]],[12486,[2676,"2回合","6格","直线"]],[12487,[2677,"2回合","7格","直线"]],[12489,[2680,"4回合","1格","单体"]],[12490,[2681,"3回合","自身","3格"]],[12492,[2684,"2回合","3格","直线"]],[12493,[2685,"2回合","全场","单体"]],[12496,[2688,"4回合","3格","单体"]],[12497,[2689,"5回合","自身","2格"]],[12500,[2693,"2回合","4格","单体"]],[12506,[2700,"4回合","自身","单体"]],[12507,[2701,"3回合","5格","直线"]],[12508,[2702,"3回合","1格","单体"]],[12510,[2704,"3回合","6格","直线"]],[12511,[2705,"3回合","2格","单体"]],[12522,[2706,"3回合","3格","3格"]],[12524,[2708,"1回合","7格","1圈"]],[12525,[2709,"4回合","6格","直线"]],[12529,[2713,"4回合","2格","单体"]],[12532,[2718,"1回合","4格","1格"]],[12534,[2722,"1回合","2格","单体"]],[12536,[2724,"4回合","1格","1格"]],[12537,[2727,"2回合","3格","直线"]],[12543,[2735,"3回合","自身","单体"]],[12544,[2736,"3回合","自身","单体"]],[12547,[2739,"3回合","自身","单体"]],[12548,[2740,"6回合","2格","3格"]],[12550,[2744,"2回合","自身","单体"]],[12551,[2745,"2回合","2格","3格"]],[12553,[2747,"4回合","自身","全场"]],[12554,[2748,"2回合","2格","单体"]],[12556,[2750,"1回合","3格","单体"]],[12557,[2751,"2回合","3格","单体"]],[12558,[2752,"3回合","5格","直线"]],[12561,[2755,"2回合","2格","单体"]],[12563,[2759,"3回合","自身","1圈"]],[12564,[2760,"3回合","自身","2格"]],[12566,[2762,"2回合","自身","单体"]],[12567,[2763,"-","-","-"]],[12569,[2769,"4回合","3格","单体"]],[12570,[2770,"3回合","1格","单体"]],[12573,[2773,"-","-","-"]],[12574,[2774,"3回合","4格","3格"]],[12576,[2776,"4回合","自身","单体"]],[12577,[2777,"3回合","2格","单体"]],[12579,[2779,"-","-","-"]],[12583,[2783,"-","-","-"]],[12584,[2784,"3回合","自身","2格"]],[12588,[2792,"-","-","-"]],[12589,[2793,"3回合","自身","3格"]],[12591,[2796,"-","-","-"]],[12592,[2797,"2回合","2格","单体"]],[12594,[2799,"4回合","自身","单体"]],[12595,[2800,"1回合","1格","单体"]],[12597,[2802,"4回合","自身","单体"]],[12598,[2803,"2回合","自身","单体"]],[12602,[2810,"-","-","-"]],[12603,[2811,"3回合","5格","直线"]],[12605,[2815,"3回合","5格","1格"]],[12606,[2816,"3回合","5格","3格"]],[12608,[2819,"4回合","自身","单体"]],[12609,[2820,"-","-","-"]],[12611,[2828,"-","-","-"]],[12613,[2831,"3回合","3格","2格"]],[12615,[2833,"3回合","自身","单体"]],[12616,[2834,"2回合","3格","单体"]],[12624,[2845,"-","-","-"]],[12625,[2846,"3回合","2格","单体"]],[12626,[2847,"4回合","5格","单体"]],[12627,[2848,"4回合","自身","单体"]]]);
const geometryThirdReuse = [{"skillId":10108,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/60/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/60/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/60/RangeText"}},{"skillId":10114,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/62/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/62/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/62/RangeText"}},{"skillId":10404,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/80/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/80/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/80/RangeText"}},{"skillId":10501,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/86/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/86/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/86/RangeText"}},{"skillId":10504,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/88/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/88/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/88/RangeText"}},{"skillId":10603,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/91/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/91/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/91/RangeText"}},{"skillId":10701,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/94/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/94/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/94/RangeText"}},{"skillId":10709,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/99/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/99/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/99/RangeText"}},{"skillId":10719,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/108/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/108/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/108/RangeText"}},{"skillId":10807,"ownerReferences":{"CDText":"canonical/hero-15-ordinary-skill-cooldowns.v1.json#/records/6/cdText","DistanceText":"canonical/hero-15-ordinary-skill-distances.v1.json#/records/6/distanceText","RangeText":"canonical/hero-15-ordinary-skill-areas.v1.json#/records/6/rangeText"}},{"skillId":10842,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/120/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/120/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/120/RangeText"}},{"skillId":11701,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/121/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/121/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/121/RangeText"}},{"skillId":11713,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/129/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/129/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/129/RangeText"}},{"skillId":11719,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/130/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/130/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/130/RangeText"}},{"skillId":11728,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/135/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/135/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/135/RangeText"}},{"skillId":11739,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/228/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/228/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/228/RangeText"}},{"skillId":11750,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/153/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/153/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/153/RangeText"}},{"skillId":11780,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/176/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/176/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/176/RangeText"}},{"skillId":11782,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/178/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/178/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/178/RangeText"}},{"skillId":11785,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/180/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/180/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/180/RangeText"}},{"skillId":12049,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/251/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/251/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/251/RangeText"}},{"skillId":12052,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/252/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/252/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/252/RangeText"}},{"skillId":12059,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/255/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/255/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/255/RangeText"}},{"skillId":12068,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/216/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/216/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/216/RangeText"}},{"skillId":12069,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/260/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/260/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/260/RangeText"}},{"skillId":12081,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/267/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/267/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/267/RangeText"}},{"skillId":12102,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/271/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/271/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/271/RangeText"}},{"skillId":12210,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/326/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/326/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/326/RangeText"}},{"skillId":12215,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/327/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/327/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/327/RangeText"}},{"skillId":12217,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/329/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/329/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/329/RangeText"}}];
export function validateThirdGeometryAcquisitions(acquisitions, endpoints, bindings = THIRD_ENDPOINTS) {
  const rows = acquisitions.records.filter(row => THIRD_HEROES.includes(row.heroId));
  geometryCheck(rows.every(row => row.referenceKind === 'JOB_LEVEL_SKILL_ACQUISITION'
    && row.sourceField === 'ConfigDataJobLevelInfo.GotSkill_ID' && row.endpointNamespace === 'ConfigDataSkillInfo.ID')
    && costHash(JSON.stringify(rows.map(r => [r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId]))) === 'c45108ae9fc737b2d19266ba5074052651a7d0afd60fded4cce035bab4ca8f50',
  'THIRD_RELATION', 'Approved third65 geometry acquisition projection mismatch');
  for (const [i, row] of rows.entries()) {
    const [file, ordinal] = bindings[i];
    const entry = endpoints[file]?.skills?.[ordinal];
    geometryCheck(row.provenance?.endpoint === `${THIRD_FILES[file]}#/skills/${ordinal}/ID`
      && entry?.ID === row.skillId && entry.recordIndex === geometryThirdFacts.get(row.skillId)?.[0],
    'THIRD_ENDPOINT', 'Third65 geometry acquisition endpoint mismatch');
  }
}
async function validateThirdGeometry(root, owner, ownerBytes, prior, inputs) {
  geometryCheck(owner?.scope === geometryThirdScope, 'THIRD_SCOPE', 'Third65 owner scope mismatch');
  const { value: proof, bytes } = await readGeometry(root, geometryThirdProof, 'proof').catch(error => {
    throw new Error(error.message.replace('[ACQUIRED_GEOMETRY_LOAD] Geometry proof', '[ACQUIRED_GEOMETRY_THIRD_LOAD] Third65 geometry proof'));
  });
  geometryCheck(hasCostKeys(owner,['schemaVersion','scope','records','reused']) && Array.isArray(owner.records) && Array.isArray(owner.reused)
    && owner.records.slice(397).every(row => hasCostKeys(row,['skillId',...geometryFields,'provenance'])),
  'THIRD_SCHEMA','Third65 geometry owner schema mismatch');
  geometryCheck(hasCostKeys(proof,['schemaVersion','source','records']) && proof.schemaVersion === 1 && Array.isArray(proof.records)
    && proof.records.every(row => hasCostKeys(row,['sourceRecordIndex','fieldLocators','rawRecord'])
      && hasCostKeys(row.fieldLocators,geometryFields) && hasCostKeys(row.rawRecord,['ID',...geometryFields])),
  'THIRD_SCHEMA','Third65 geometry proof schema mismatch');
  geometryCheck(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),
    'THIRD_SOURCE','Frozen source pin mismatch');
  const endpoints = await Promise.all(THIRD_FILES.map(path => readJson(root,path)));
  validateThirdGeometryAcquisitions(inputs.acquisitions,endpoints);
  const docs = [inputs.cooldowns,inputs.distances,inputs.areas,inputs.hero16,prior];
  const old = new Set(docs.flatMap(doc => doc.records.map(row => row.skillId)));
  for (const row of owner.records.slice(397))
    geometryCheck(!old.has(row.skillId),'THIRD_OWNER_CONFLICT',`Existing geometry owner for ${row.skillId}`);
  geometryCheck(isDeepStrictEqual(owner.reused.slice(124), geometryThirdReuse) && new Set(owner.reused.map(row=>row.skillId)).size === owner.reused.length,
    'THIRD_REUSE','Third65 reused geometry references mismatch');
  for (const r of owner.reused) {
    if (!geometryThirdFacts.has(r.skillId)) continue;
    for (const [i,key] of geometryFields.entries()) {
      const ref = r.ownerReferences[key];
      const [path, fragment] = ref.split('#/records/');
      const [offset, field] = fragment.split('/');
      const doc = path === geometryOwner ? prior : path === hero15CooldownCanonicalPath ? docs[0] :
        path === hero15DistanceCanonicalPath ? docs[1] : path === hero15AreaCanonicalPath ? docs[2] :
        path === 'canonical/hero-16-ordinary-skills.v1.json' ? docs[3] : null;
      const row = doc?.records[Number(offset)];
      geometryCheck(row?.skillId === r.skillId && row[field] === geometryThirdFacts.get(r.skillId)[i+1]
        && (path !== geometryOwner || Number(offset) < 397),
      'THIRD_REUSE','Third65 reused geometry references mismatch');
    }
  }
  const ids = [...geometryThirdFacts.keys()].filter(id => !old.has(id));
  geometryCheck(isDeepStrictEqual(owner.records.slice(397).map(r=>r.skillId),ids),'THIRD_SET','Third65 geometry owner ID set or order mismatch');
  geometryCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'THIRD_SET','Third65 geometry proof ID set or order mismatch');
  for (const row of proof.records) {
    const id=row.rawRecord.ID, [index,...values]=geometryThirdFacts.get(id);
    geometryCheck(row.sourceRecordIndex===index && geometryFields.every(k=>row.fieldLocators[k]===`/${index}/${k}`),'THIRD_LOCATOR',`Physical source locator mismatch for ${id}`);
    for (const [i,key] of geometryFields.entries())
      geometryCheck(row.rawRecord[key]===values[i],'THIRD_VALUE',`Frozen ${key} mismatch for ${id}`);
  }
  geometryCheck(costHash(JSON.stringify(proof.records))==='2337512fc412594e313ce60f9e6106924aa45ec72e5e410ac8231bccf6ed43db','THIRD_VALUE','Third65 ordered geometry proof records digest mismatch');
  for (const [i,row] of owner.records.slice(397).entries()) {
    for(const key of geometryFields) geometryCheck(row[key]===proof.records[i].rawRecord[key],'THIRD_CANONICAL',`Canonical ${key} mismatch for ${row.skillId}`);
    geometryCheck(row.provenance===`${geometryThirdProof}#/records/${i}/rawRecord`,'THIRD_CANONICAL',`Proof pointer mismatch for ${row.skillId}`);
  }
  geometryCheck(costHash(bytes)==='05ce136b9a1ccba4ea614c712c0944235e419cecc983baba89a540c953eb4eb5','THIRD_BYTES','Third65 geometry proof bytes mismatch');
  geometryCheck(costHash(ownerBytes)==='82db7561a9b0ed15795200025f30e08f122788299933c9e8e7b2a85e51166c67','THIRD_BYTES','Geometry owner bytes mismatch');
}


const geometryFinalScope = "NORMAL job-level acquired ordinary CDText DistanceText RangeText pilot and four 65 Hero batches";
const geometryFinalProof = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-geometry-final65.v1.json";
const geometryFinalFacts = new Map([[5003,[1768,"-","-","-"]],[5004,[1769,"-","-","-"]],[5005,[1770,"-","-","-"]],[5007,[1772,"-","-","-"]],[5008,[1773,"-","-","-"]],[5009,[1774,"-","-","-"]],[5013,[1777,"-","-","-"]],[5016,[1780,"-","-","-"]],[5020,[1783,"-","-","-"]],[5024,[1787,"-","-","-"]],[5028,[1791,"-","-","-"]],[5098,[1794,"-","-","-"]],[5100,[1795,"1回合","1格","单体"]],[6003,[1799,"1回合","3格","单体"]],[6007,[1803,"-","-","-"]],[6008,[1804,"-","-","-"]],[10101,[1806,"2回合","1格","单体"]],[10103,[1808,"5回合","1格","单体"]],[10104,[1809,"-","-","-"]],[10105,[1810,"-","-","-"]],[10116,[1818,"-","-","-"]],[10201,[1821,"2回合","2格","单体"]],[10203,[1823,"-","-","-"]],[10204,[1824,"-","-","-"]],[10205,[1825,"2回合","自身","1圈"]],[10206,[1826,"3回合","1格","单体"]],[10208,[1829,"2回合","1格","单体"]],[10209,[1830,"-","-","-"]],[10210,[1831,"-","-","-"]],[10214,[2099,"-","-","-"]],[10218,[1835,"5回合","1格","单体"]],[10223,[1838,"2回合","1格","单体"]],[10225,[1840,"2回合","自身","单体"]],[10301,[1841,"2回合","1格","单体"]],[10302,[1843,"5回合","1格","单体"]],[10303,[1844,"-","-","-"]],[10304,[1845,"-","-","-"]],[10305,[1846,"-","-","-"]],[10311,[1852,"2回合","1格","单体"]],[10314,[1853,"-","-","-"]],[10321,[1855,"2回合","1格","单体"]],[10326,[1859,"3回合","1格","单体"]],[10328,[1860,"4回合","自身","单体"]],[10401,[1862,"3回合","1格","单体"]],[10403,[1864,"2回合","自身","1圈"]],[10404,[1865,"5回合","自身","2格"]],[10406,[1867,"-","-","-"]],[10410,[1871,"-","-","-"]],[10415,[1874,"2回合","1格","单体"]],[10418,[1876,"-","-","-"]],[10501,[1879,"2回合","1格","单体"]],[10601,[1884,"2回合","2格","单体"]],[10602,[1885,"5回合","2格","单体"]],[10604,[1887,"2回合","2格","单体"]],[10701,[1890,"1回合","2格","单体"]],[10703,[1892,"1回合","2格","单体"]],[10704,[1893,"3回合","3格","3格"]],[10705,[1894,"1回合","2格","单体"]],[10706,[1895,"3回合","3格","3格"]],[10707,[1896,"1回合","2格","单体"]],[10708,[1897,"3回合","3格","3格"]],[10709,[1898,"5回合","3格","4格"]],[10711,[1900,"3回合","2格","1格"]],[10713,[1902,"3回合","3格","3格"]],[10715,[1904,"3回合","3格","3格"]],[10716,[1905,"2回合","2格","单体"]],[10717,[1907,"5回合","3格","4格"]],[10802,[1914,"1回合","3格","3格"]],[10803,[1915,"2回合","3格","3格"]],[10808,[1923,"2回合","2格","单体"]],[10811,[1926,"1回合","2格","单体"]],[10813,[1929,"5回合","自身","5格"]],[10819,[1935,"2回合","3格","3格"]],[10829,[1942,"-","-","-"]],[10838,[1947,"-","-","-"]],[10841,[1949,"2回合","2格","单体"]],[10842,[1950,"1回合","2格","单体"]],[11701,[1951,"2回合","2格","单体"]],[11703,[1953,"-","-","-"]],[11704,[1954,"2回合","2格","单体"]],[11706,[1956,"-","-","-"]],[11711,[1960,"2回合","2格","单体"]],[11719,[1963,"3回合","2格","单体"]],[11720,[1964,"-","-","-"]],[11723,[1965,"-","-","-"]],[11728,[1969,"3回合","3格","3格"]],[11739,[1981,"2回合","2格","单体"]],[11746,[1988,"2回合","1格","单体"]],[11750,[1992,"5回合","3格","4格"]],[11788,[2030,"-","-","-"]],[11791,[2033,"5回合","5格","直线"]],[12010,[2052,"-","-","-"]],[12046,[2089,"5回合","5格","直线"]],[12048,[2091,"-","-","-"]],[12068,[2112,"1回合","1格","单体"]],[12081,[2129,"-","-","-"]],[12090,[2139,"-","-","-"]],[12102,[2154,"5回合","5格","直线"]],[12217,[2297,"无","1格","单体"]],[12492,[2684,"2回合","3格","直线"]],[12618,[2838,"-","-","-"]],[12619,[2841,"-","-","-"]],[12629,[2851,"1回合","2格","单体"]],[12630,[2852,"3回合","6格","直线"]],[12633,[2855,"4回合","4格","1格"]],[12639,[2863,"-","-","-"]],[12640,[2864,"2回合","1格","单体"]],[12641,[2865,"2回合","自身","单体"]],[12644,[2868,"4回合","3格","单体"]],[12645,[2869,"3回合","1格","单体"]],[12647,[2872,"-","3格","单体"]],[12648,[2873,"2回合","3格","单体"]],[12651,[2876,"2回合","1格","单体"]],[12653,[2878,"-","-","-"]],[12656,[2881,"3回合","全场","单体"]],[12657,[2882,"3回合","4格","直线"]],[12659,[2884,"2回合","自身","3格"]],[12661,[2891,"3回合","自身","全场"]],[12669,[2904,"2回合","2格","单体"]],[12670,[2905,"4回合","自身","单体"]],[12672,[2908,"3回合","自身","全场"]],[12674,[2911,"3回合","自身","单体"]],[12675,[2912,"1回合","全场","直线"]],[12678,[2919,"3回合","1格","1格"]],[12679,[2920,"3回合","3格","1格"]],[12681,[2922,"-","-","-"]],[12682,[2923,"2回合","2格","单体"]],[12683,[2925,"2回合","5格","直线"]],[12685,[2927,"1回合","2格","单体"]],[12687,[2929,"-","-","-"]],[12688,[2931,"3回合","6格","直线"]],[12691,[2934,"4回合","3格","单体"]],[12692,[2935,"4回合","全场","5格"]],[12694,[2938,"1回合","2格","单体"]],[12695,[2942,"2回合","2格","单体"]],[12697,[2947,"4回合","自身","单体"]],[12698,[2948,"3回合","自身","2格"]],[12978,[2952,"2回合","3格","单体"]],[12979,[2954,"1回合","1格","单体"]],[12980,[2955,"2回合","2格","单体"]],[12982,[2957,"3回合","自身","单体"]],[12983,[2958,"2回合","自身","单体"]],[12986,[2964,"2回合","7格","直线"]],[12987,[2965,"2回合","2格","单体"]],[12989,[2967,"无","自身","单体"]],[12991,[2973,"3回合","2格","单体"]],[12995,[2977,"3回合","3格","单体"]],[12996,[2978,"3回合","1格","单体"]],[12998,[2980,"3回合","自身","单体"]],[12999,[2982,"3回合","4格","直线"]],[13000,[2983,"3回合","自身","1圈"]],[13001,[2984,"3回合","1格","单体"]],[13004,[2988,"3回合","4格","直线"]],[13005,[2989,"3回合","1格","单体"]],[13009,[2993,"-","-","-"]],[13010,[2994,"-","-","-"]],[13011,[2996,"2回合","3格","单体"]],[13012,[2997,"3回合","自身","全场"]],[13014,[3001,"-","-","-"]],[13015,[3002,"1回合","6格","直线"]],[13016,[3003,"3回合","2格","2格"]],[13020,[3007,"3回合","7格","单体"]],[13021,[3008,"2回合","2格","单体"]],[13023,[3012,"3回合","4格","单体"]],[13024,[3014,"3回合","-","-"]],[13025,[3023,"3回合","全场","直线"]],[13029,[3030,"2回合","自身","单体"]],[13030,[3031,"3回合","3格","直线"]],[13032,[3033,"4回合","自身","单体"]],[13033,[3034,"2回合","2格","单体"]],[13035,[3036,"4回合","自身","单体"]],[13036,[3037,"无","3格","直线"]],[13040,[3041,"-","-","-"]],[13041,[3042,"2回合","2格","单体"]],[13043,[3044,"2回合","1格","单体"]],[13044,[3045,"6回合","自身","单体"]],[13049,[3067,"3回合","2格","单体"]],[13054,[3075,"4回合","自身","单体"]],[13055,[3076,"2回合","2格","单体"]],[13060,[3081,"-","-","-"]],[13061,[3082,"3回合","3格","3格"]],[13063,[3084,"-","-","-"]],[13064,[3085,"2回合","5格","直线"]],[13067,[3089,"3回合","3格","单体"]],[13068,[3091,"2回合","2格","单体"]],[13069,[3093,"3回合","自身","全场"]],[13071,[3099,"4回合","3格","1格"]],[13072,[3100,"2回合","自身","单体"]],[13073,[3101,"2回合","1格","单体"]],[13075,[3104,"4回合","4格","单体"]],[13076,[3105,"2回合","1格","单体"]],[13080,[3109,"3回合","自身","单体"]],[13081,[3110,"-","-","-"]],[13086,[3121,"-","-","-"]],[13087,[3123,"2回合","自身","2格"]],[13091,[3128,"2回合","1格","单体"]],[13096,[3138,"5回合","自身","单体"]],[13102,[3149,"3回合","2格","单体"]],[13104,[3151,"4回合","自身","单体"]],[13108,[3157,"4回合","4格","单体"]],[13110,[3160,"5回合","5格","直线"]],[13112,[3162,"2回合","自身","单体"]],[13113,[3166,"2回合","2格","单体"]],[13114,[3167,"3回合","自身","全场"]],[13116,[3170,"4回合","自身","单体"]],[13117,[3171,"-","-","-"]],[13122,[3178,"4回合","全场","单体"]],[13123,[3180,"2回合","自身","2格"]],[13124,[3181,"3回合","自身","全场"]],[13127,[3186,"-","-","-"]],[13129,[3190,"1回合","自身","单体"]],[13130,[3193,"5回合","自身","3格"]],[13133,[3197,"2回合","2格","单体"]],[13135,[3200,"3回合","4格","直线"]],[13136,[3202,"2回合","2格","单体"]],[13139,[3207,"3回合","7格","1格"]],[13140,[3208,"2回合","1格","单体"]],[13145,[3220,"3回合","1格","单体"]],[13147,[3222,"3回合","全场","单体"]],[13148,[3223,"2回合","全场","直线"]],[13153,[3229,"3回合","5格","单体"]],[13154,[3230,"3回合","5格","单体"]],[13156,[3232,"3回合","5格","直线"]],[13159,[3236,"3回合","2格","单体"]],[13160,[3237,"4回合","2格","单体"]],[13162,[3240,"4回合","自身","单体"]],[13163,[3241,"-","-","-"]],[13164,[3242,"2回合","1格","单体"]],[13167,[3245,"-","-","-"]],[13170,[3249,"4回合","自身","单体"]],[13173,[3262,"3回合","4格","4格"]],[13179,[3271,"3回合","3格","直线"]]]);
const geometryFinalReuse = [{"skillId":5013,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/43/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/43/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/43/RangeText"}},{"skillId":10410,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/84/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/84/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/84/RangeText"}},{"skillId":10415,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/397/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/397/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/397/RangeText"}},{"skillId":10602,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/90/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/90/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/90/RangeText"}},{"skillId":10711,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/399/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/399/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/399/RangeText"}},{"skillId":11746,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/150/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/150/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/150/RangeText"}},{"skillId":12010,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/206/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/206/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/206/RangeText"}},{"skillId":12492,"ownerReferences":{"CDText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/464/CDText","DistanceText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/464/DistanceText","RangeText":"canonical/ordinary-acquired-skill-geometry-internal.v1.json#/records/464/RangeText"}}];
export function validateFinalGeometryAcquisitions(acquisitions, endpoints, bindings = FINAL_ENDPOINTS) {
  const rows = acquisitions.records.filter(row => FINAL_HEROES.includes(row.heroId));
  geometryCheck(rows.every(row => row.referenceKind === 'JOB_LEVEL_SKILL_ACQUISITION'
    && row.sourceField === 'ConfigDataJobLevelInfo.GotSkill_ID' && row.endpointNamespace === 'ConfigDataSkillInfo.ID')
    && costHash(JSON.stringify(rows.map(r => [r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId]))) === '5f61a876f2ee57d0378a629260a4b07e71ff30d3b9801473836f294582768a03',
  'FINAL_RELATION', 'Approved final65 geometry acquisition projection mismatch');
  for (const [i, row] of rows.entries()) {
    const [file, ordinal] = bindings[i];
    const entry = endpoints[file]?.skills?.[ordinal];
    geometryCheck(row.provenance?.endpoint === `${FINAL_FILES[file]}#/skills/${ordinal}/ID`
      && entry?.ID === row.skillId && entry.recordIndex === geometryFinalFacts.get(row.skillId)?.[0],
    'FINAL_ENDPOINT', 'Final65 geometry acquisition endpoint mismatch');
  }
}
async function validateFinalGeometry(root, owner, ownerBytes, prior, inputs) {
  geometryCheck(owner?.scope === geometryFinalScope, 'FINAL_SCOPE', 'Final65 owner scope mismatch');
  const { value: proof, bytes } = await readGeometry(root, geometryFinalProof, 'proof').catch(error => {
    throw new Error(error.message.replace('[ACQUIRED_GEOMETRY_LOAD] Geometry proof', '[ACQUIRED_GEOMETRY_FINAL_LOAD] Final65 geometry proof'));
  });
  geometryCheck(hasCostKeys(owner,['schemaVersion','scope','records','reused']) && Array.isArray(owner.records) && Array.isArray(owner.reused)
    && owner.records.slice(529).every(row => hasCostKeys(row,['skillId',...geometryFields,'provenance'])),
  'FINAL_SCHEMA','Final65 geometry owner schema mismatch');
  geometryCheck(hasCostKeys(proof,['schemaVersion','source','records']) && proof.schemaVersion === 1 && Array.isArray(proof.records)
    && proof.records.every(row => hasCostKeys(row,['sourceRecordIndex','fieldLocators','rawRecord'])
      && hasCostKeys(row.fieldLocators,geometryFields) && hasCostKeys(row.rawRecord,['ID',...geometryFields])),
  'FINAL_SCHEMA','Final65 geometry proof schema mismatch');
  geometryCheck(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),
    'FINAL_SOURCE','Frozen source pin mismatch');
  const endpoints = await Promise.all(FINAL_FILES.map(path => readJson(root,path)));
  validateFinalGeometryAcquisitions(inputs.acquisitions,endpoints);
  const docs = [inputs.cooldowns,inputs.distances,inputs.areas,inputs.hero16,prior];
  const old = new Set(docs.flatMap(doc => doc.records.map(row => row.skillId)));
  for (const row of owner.records.slice(529))
    geometryCheck(!old.has(row.skillId),'FINAL_OWNER_CONFLICT',`Existing geometry owner for ${row.skillId}`);
  geometryCheck(isDeepStrictEqual(owner.reused.slice(154), geometryFinalReuse) && new Set(owner.reused.map(row=>row.skillId)).size === owner.reused.length,
    'FINAL_REUSE','Final65 reused geometry references mismatch');
  for (const r of owner.reused) {
    if (!geometryFinalFacts.has(r.skillId)) continue;
    for (const [i,key] of geometryFields.entries()) {
      const ref = r.ownerReferences[key];
      const [path, fragment] = ref.split('#/records/');
      const [offset, field] = fragment.split('/');
      const doc = path === geometryOwner ? prior : path === hero15CooldownCanonicalPath ? docs[0] :
        path === hero15DistanceCanonicalPath ? docs[1] : path === hero15AreaCanonicalPath ? docs[2] :
        path === 'canonical/hero-16-ordinary-skills.v1.json' ? docs[3] : null;
      const row = doc?.records[Number(offset)];
      geometryCheck(row?.skillId === r.skillId && row[field] === geometryFinalFacts.get(r.skillId)[i+1]
        && (path !== geometryOwner || Number(offset) < 529),
      'FINAL_REUSE','Final65 reused geometry references mismatch');
    }
  }
  const ids = [...geometryFinalFacts.keys()].filter(id => !old.has(id));
  geometryCheck(isDeepStrictEqual(owner.records.slice(529).map(r=>r.skillId),ids),'FINAL_SET','Final65 geometry owner ID set or order mismatch');
  geometryCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'FINAL_SET','Final65 geometry proof ID set or order mismatch');
  for (const row of proof.records) {
    const id=row.rawRecord.ID, [index,...values]=geometryFinalFacts.get(id);
    geometryCheck(row.sourceRecordIndex===index && geometryFields.every(k=>row.fieldLocators[k]===`/${index}/${k}`),'FINAL_LOCATOR',`Physical source locator mismatch for ${id}`);
    for (const [i,key] of geometryFields.entries())
      geometryCheck(row.rawRecord[key]===values[i],'FINAL_VALUE',`Frozen ${key} mismatch for ${id}`);
  }
  geometryCheck(costHash(JSON.stringify(proof.records))==='4d6f4a0e1adece92aab1dc369d16190c075a3db6ec0a9661f8aba240fe5bc7b0','FINAL_VALUE','Final65 ordered geometry proof records digest mismatch');
  for (const [i,row] of owner.records.slice(529).entries()) {
    for(const key of geometryFields) geometryCheck(row[key]===proof.records[i].rawRecord[key],'FINAL_CANONICAL',`Canonical ${key} mismatch for ${row.skillId}`);
    geometryCheck(row.provenance===`${geometryFinalProof}#/records/${i}/rawRecord`,'FINAL_CANONICAL',`Proof pointer mismatch for ${row.skillId}`);
  }
  geometryCheck(costHash(bytes)==='d4daea53427f048868a738e00d73f866dd4e9fbdb925dd2fda294997407aee4b','FINAL_BYTES','Final65 geometry proof bytes mismatch');
  geometryCheck(costHash(ownerBytes)==='d9233b03926c0f0e331cc7d9118eb29da078cad7fe56a7be3c85b21b0c9d7d08','FINAL_BYTES','Geometry owner bytes mismatch');
}

const acquiredTypeOwner = 'canonical/ordinary-acquired-skill-types-internal.v1.json';
const acquiredTypeProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-3-7.v1.json';
// SkillInfo ID -> [physical row, literal TypeText, acquisition proof skills ordinal].
// The new proof omits the two previously owned rows, so its ordinals are independent.
const typeFacts = new Map([
  [5003, [1768, '被动', 0]], [5007, [1772, '被动', 1]], [5015, [1779, '被动', 2]],
  [5020, [1783, '被动', 3]], [5023, [1786, '被动', 4]], [5093, [1792, '被动', 5]],
  [6003, [1799, '支援', 6]], [6004, [1800, '支援', 7]], [6005, [1801, '支援', 8]],
  [6006, [1802, '支援', 9]], [6009, [1805, '被动', 10]], [10102, [1807, '主动', 11]],
  [10113, [1816, '物理伤害', 12]], [10204, [1824, '被动', 13]], [10206, [1826, '物理伤害', 14]],
  [10207, [1828, '被动', 15]], [10209, [1830, '被动', 16]], [10211, [1832, '被动', 17]],
  [10224, [1839, '被动', 18]], [10225, [1840, '主动', 19]], [10301, [1841, '物理伤害', 20]],
  [10302, [1843, '物理伤害', 21]], [10314, [1853, '被动', 22]], [10324, [1857, '物理伤害', 23]],
  [10328, [1860, '支援', 24]], [10708, [1897, '魔法伤害', 25]], [10802, [1914, '治疗', 26]],
  [10803, [1915, '支援', 27]], [10804, [1916, '支援', 28]], [10808, [1923, '魔法伤害', 29]],
  [10811, [1926, '魔法伤害', 30]], [10815, [1931, '魔法伤害', 31]], [10838, [1947, '被动', 32]],
  [10840, [1948, '魔法伤害', 33]], [11749, [1991, '被动', 34]], [11807, [3281, '超绝强化', 37]],
  [11811, [3282, '超绝强化', 38]], [11817, [3286, '超绝强化', 39]], [12046, [2089, '魔法伤害', 35]],
  [12047, [2090, '被动', 36]],
]);

function typeCheck(condition, code, message) {
  if (!condition) throw new Error(`[ACQUIRED_TYPE_${code}] ${message}`);
}

async function readAcquiredType(root, path, role) {
  let bytes;
  try {
    bytes = await readFile(resolve(root, path));
  } catch (error) {
    typeCheck(error.code !== 'ENOENT', 'LOAD', `TypeText ${role} file missing`);
    throw error;
  }
  try {
    return { bytes, value: JSON.parse(bytes.toString('utf8')) };
  } catch {
    throw new Error(`[ACQUIRED_TYPE_LOAD] TypeText ${role} JSON invalid`);
  }
}

export function validateTypeAcquisitions(acquisitions, endpoints, ordinals) {
  const rows = acquisitions.records.filter(row => [3, 4, 5, 6, 7].includes(row.heroId));
  const mismatch = 'Approved TypeText acquisition projection mismatch';
  typeCheck(rows.length === 40 && new Set(rows.map(row => row.skillId)).size === 40
    && rows.every(row => row.referenceKind === 'JOB_LEVEL_SKILL_ACQUISITION'
      && row.sourceField === 'ConfigDataJobLevelInfo.GotSkill_ID' && row.endpointNamespace === 'ConfigDataSkillInfo.ID'),
  'RELATION', mismatch);
  const tuples = rows.map(({ heroId, skillId, jobConnectionId, jobId, jobLevelId }) =>
    [heroId, skillId, jobConnectionId, jobId, jobLevelId]);
  tuples.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3] || a[4] - b[4]);
  typeCheck(costHash(JSON.stringify(tuples)) === '39a517063436ae9b9f9aab09df154c3468c6ef26b0cce38cd9b187fb6b86fe25',
    'RELATION', mismatch);
  for (const { skillId, provenance } of rows) {
    const ordinal = ordinals.get(skillId);
    const endpoint = endpoints.skills?.[ordinal];
    typeCheck(provenance?.endpoint === `${acquisitionProof}#/skills/${ordinal}/ID`
      && endpoint?.ID === skillId && endpoint.recordIndex === typeFacts.get(skillId)[0],
    'ENDPOINT', 'TypeText acquisition endpoint mismatch');
  }
}

function checkTypeOwnership(owner, types, hero16) {
  const owned = new Set(types.records.map(row => row.skillId));
  for (const { skillId } of hero16.records) {
    typeCheck(!owned.has(skillId), 'OWNER_CONFLICT', `Existing TypeText owner for ${skillId}`);
    owned.add(skillId);
  }
  for (const { skillId } of owner.records) {
    typeCheck(!owned.has(skillId), 'OWNER_CONFLICT', `Existing TypeText owner for ${skillId}`);
  }
  const reused = [[6009, 7], [10804, 5]];
  typeCheck(owner.reused.length === reused.length && reused.every(([skillId, index], i) => {
    const row = types.records[index];
    return row?.skillId === skillId && row.typeText === typeFacts.get(skillId)[1]
      && isDeepStrictEqual(owner.reused[i], {
        skillId, ownerReference: `${hero15TypeCanonicalPath}#/records/${index}/typeText`,
      });
  }), 'REUSE', 'TypeText reused references mismatch');
  return [...typeFacts.keys()].filter(id => !owned.has(id));
}

async function validateAcquiredTypes(root, types, { acquisitions, endpoints, hero16 }) {
  const { value: fullOwner, bytes: fullBytes } = await readAcquiredType(root, acquiredTypeOwner, 'owner');
  const finalExpanded = fullOwner?.scope === typeFinalScope && Array.isArray(fullOwner.records) && Array.isArray(fullOwner.reused);
  const thirdOwner = finalExpanded ? { ...fullOwner, scope: typeThirdScope, records: fullOwner.records.slice(0,529), reused: fullOwner.reused.slice(0,154) } : fullOwner;
  if (finalExpanded) for (const key of Object.keys(thirdOwner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete thirdOwner[key];
  const thirdBytes = finalExpanded ? Buffer.from(JSON.stringify(thirdOwner,null,2)+'\n') : fullBytes;
  const thirdExpanded = thirdOwner?.scope === typeThirdScope && Array.isArray(thirdOwner.records) && Array.isArray(thirdOwner.reused);
  const secondOwner = thirdExpanded ? { ...thirdOwner, scope: typeSecondScope, records: thirdOwner.records.slice(0,397), reused: thirdOwner.reused.slice(0,124) } : thirdOwner;
  if (thirdExpanded) for (const key of Object.keys(secondOwner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete secondOwner[key];
  const secondBytes = thirdExpanded ? Buffer.from(JSON.stringify(secondOwner,null,2)+'\n') : thirdBytes;
  const secondExpanded = secondOwner?.scope === typeSecondScope && Array.isArray(secondOwner.records) && Array.isArray(secondOwner.reused);
  const firstOwner = secondExpanded ? { ...secondOwner, scope: typeFirstScope, records: secondOwner.records.slice(0,228), reused: secondOwner.reused.slice(0,40) } : secondOwner;
  if (secondExpanded) for (const key of Object.keys(firstOwner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete firstOwner[key];
  const firstBytes = secondExpanded ? Buffer.from(JSON.stringify(firstOwner,null,2)+'\n') : secondBytes;
  const expanded = firstOwner?.scope === typeFirstScope && Array.isArray(firstOwner.records) && Array.isArray(firstOwner.reused);
  const owner = expanded ? { ...firstOwner, scope: 'NORMAL job-level acquired ordinary TypeText pilot, Heroes 3–7', records: firstOwner.records.slice(0,38), reused: firstOwner.reused.slice(0,2) } : firstOwner;
  if (expanded) for (const key of Object.keys(owner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete owner[key];
  const ownerBytes = expanded ? Buffer.from(JSON.stringify(owner,null,2)+'\n') : firstBytes;
  const { value: proof, bytes: proofBytes } = await readAcquiredType(root, acquiredTypeProof, 'proof');
  typeCheck(owner?.scope === 'NORMAL job-level acquired ordinary TypeText pilot, Heroes 3–7',
    'SCOPE', 'TypeText owner scope mismatch');
  typeCheck(hasCostKeys(owner, ['schemaVersion', 'scope', 'records', 'reused']) && owner.schemaVersion === 1
    && Array.isArray(owner.records) && owner.records.every(row => hasCostKeys(row, ['skillId', 'TypeText', 'provenance']))
    && Array.isArray(owner.reused) && owner.reused.every(row => hasCostKeys(row, ['skillId', 'ownerReference'])),
  'SCHEMA', 'TypeText owner schema mismatch');
  typeCheck(hasCostKeys(proof, ['schemaVersion', 'source', 'records']) && proof.schemaVersion === 1
    && Array.isArray(proof.records) && proof.records.every(row =>
      hasCostKeys(row, ['sourceRecordIndex', 'fieldLocator', 'rawRecord']) && hasCostKeys(row.rawRecord, ['ID', 'TypeText'])),
  'SCHEMA', 'TypeText proof schema mismatch');
  typeCheck(isDeepStrictEqual(proof.source, {
    repository: sourcePin.repository, ref: sourcePin.commit, path: sourcePin.path,
    bytes: sourcePin.sizeBytes, sha256: sourcePin.sha256, gitBlob: sourcePin.gitBlobSha1,
  }), 'SOURCE', 'Frozen TypeText source pin mismatch');

  const ordinals = new Map([...typeFacts].map(([id, fact]) => [id, fact[2]]));
  validateTypeAcquisitions(acquisitions, endpoints, ordinals);
  const ids = checkTypeOwnership(owner, types, hero16);
  typeCheck(ids.length === 38 && isDeepStrictEqual(owner.records.map(row => row.skillId), ids),
    'SET', 'TypeText owner ID set or order mismatch');
  typeCheck(isDeepStrictEqual(proof.records.map(row => row.rawRecord.ID), ids),
    'SET', 'TypeText proof ID set or order mismatch');
  for (const { sourceRecordIndex, fieldLocator, rawRecord } of proof.records) {
    const [index, literal] = typeFacts.get(rawRecord.ID);
    typeCheck(sourceRecordIndex === index && fieldLocator === `/${index}/TypeText`,
      'LOCATOR', `Physical TypeText locator mismatch for ${rawRecord.ID}`);
    typeCheck(rawRecord.TypeText === literal, 'VALUE', `Frozen TypeText mismatch for ${rawRecord.ID}`);
  }
  typeCheck(costHash(JSON.stringify(proof.records)) === '03f3f0e749a3467463809066e7679334f816f6509fe8400037337b21c940e595',
    'VALUE', 'Ordered TypeText proof records digest mismatch');
  for (const [i, row] of owner.records.entries()) {
    typeCheck(row.TypeText === proof.records[i].rawRecord.TypeText,
      'CANONICAL', `Canonical TypeText mismatch for ${row.skillId}`);
    typeCheck(row.provenance === `${acquiredTypeProof}#/records/${i}/rawRecord`,
      'CANONICAL', `TypeText proof pointer mismatch for ${row.skillId}`);
  }
  typeCheck(costHash(proofBytes) === '2a75e359db56b73615a058bb90c792646822750f9bbcb8dbc62d37ea7af58f7f',
    'BYTES', 'TypeText proof bytes mismatch');
  typeCheck(costHash(ownerBytes) === 'bc9b59868d82cbf59779569d9383f0cd2134c3a29eb7a8e4a578bfdb0918eb6a',
    'BYTES', 'TypeText owner bytes mismatch');
  await validateFirstTypes(root, firstOwner, firstBytes, owner, { acquisitions, hero16, types });
  await validateSecondTypes(root, secondOwner, secondBytes, firstOwner, { acquisitions, hero16, types });
  await validateThirdTypes(root, thirdOwner, thirdBytes, secondOwner, { acquisitions, hero16, types });
  await validateFinalTypes(root, fullOwner, fullBytes, thirdOwner, { acquisitions, hero16, types });
  return fullOwner;
}


const typeFirstScope = "NORMAL job-level acquired ordinary TypeText pilot and first 65 Heroes";
const typeFirstProof = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-first65.v1.json";
const typeFirstFacts = new Map([[5003, 1768, "被动"], [5004, 1769, "被动"], [5005, 1770, "被动"], [5007, 1772, "被动"], [5008, 1773, "被动"], [5009, 1774, "被动"], [5012, 1776, "被动"], [5013, 1777, "被动"], [5014, 1778, "被动"], [5015, 1779, "被动"], [5016, 1780, "被动"], [5020, 1783, "被动"], [5021, 1784, "被动"], [5022, 1785, "被动"], [5023, 1786, "被动"], [5024, 1787, "被动"], [5025, 1788, "治疗"], [5028, 1791, "被动"], [5095, 1793, "被动"], [5098, 1794, "被动"], [5100, 1795, "物理伤害"], [6003, 1799, "支援"], [6004, 1800, "支援"], [6005, 1801, "支援"], [6006, 1802, "支援"], [6007, 1803, "被动"], [6008, 1804, "被动"], [6009, 1805, "被动"], [10101, 1806, "物理伤害"], [10102, 1807, "主动"], [10103, 1808, "物理伤害"], [10104, 1809, "被动"], [10105, 1810, "被动"], [10106, 1811, "被动"], [10107, 1812, "主动"], [10108, 1813, "被动"], [10109, 1814, "被动"], [10113, 1816, "物理伤害"], [10114, 1817, "主动"], [10116, 1818, "被动"], [10201, 1821, "物理伤害"], [10202, 1822, "物理伤害"], [10203, 1823, "被动"], [10204, 1824, "被动"], [10205, 1825, "物理伤害"], [10206, 1826, "物理伤害"], [10207, 1828, "被动"], [10208, 1829, "物理伤害"], [10209, 1830, "被动"], [10210, 1831, "被动"], [10214, 2099, "被动"], [10216, 1834, "被动"], [10218, 1835, "物理伤害"], [10223, 1838, "物理伤害"], [10224, 1839, "被动"], [10301, 1841, "物理伤害"], [10302, 1843, "物理伤害"], [10303, 1844, "被动"], [10304, 1845, "被动"], [10305, 1846, "被动"], [10306, 1847, "被动"], [10309, 1850, "支援"], [10311, 1852, "物理伤害"], [10314, 1853, "被动"], [10321, 1855, "物理伤害"], [10324, 1857, "物理伤害"], [10326, 1859, "物理伤害"], [10328, 1860, "支援"], [10401, 1862, "物理伤害"], [10402, 1863, "物理伤害"], [10403, 1864, "物理伤害"], [10404, 1865, "物理伤害"], [10405, 1866, "被动"], [10406, 1867, "被动"], [10408, 1869, "支援"], [10410, 1871, "被动"], [10418, 1876, "被动"], [10420, 1878, "支援"], [10501, 1879, "物理伤害"], [10503, 1881, "物理伤害"], [10504, 1882, "支援"], [10601, 1884, "物理伤害"], [10602, 1885, "物理伤害"], [10603, 1886, "支援"], [10604, 1887, "物理伤害"], [10606, 1889, "被动"], [10701, 1890, "魔法伤害"], [10702, 1891, "魔法伤害"], [10703, 1892, "魔法伤害"], [10704, 1893, "魔法伤害"], [10705, 1894, "魔法伤害"], [10706, 1895, "魔法伤害"], [10707, 1896, "魔法伤害"], [10708, 1897, "魔法伤害"], [10709, 1898, "魔法伤害"], [10710, 1899, "魔法伤害"], [10712, 1901, "魔法伤害"], [10713, 1902, "魔法伤害"], [10714, 1903, "魔法伤害"], [10715, 1904, "魔法伤害"], [10716, 1905, "魔法伤害"], [10717, 1907, "魔法伤害"], [10718, 1908, "支援"], [10719, 1910, "被动"], [10802, 1914, "治疗"], [10803, 1915, "支援"], [10804, 1916, "支援"], [10805, 1917, "支援"], [10806, 1919, "支援"], [10809, 1924, "物理伤害"], [10811, 1926, "魔法伤害"], [10813, 1929, "魔法伤害"], [10817, 1933, "支援"], [10818, 1934, "被动"], [10819, 1935, "支援"], [10825, 1939, "支援"], [10829, 1942, "被动"], [10832, 1944, "支援"], [10837, 1946, "主动"], [10838, 1947, "被动"], [10841, 1949, "魔法伤害"], [10842, 1950, "魔法伤害"], [11701, 1951, "物理伤害"], [11703, 1953, "被动"], [11704, 1954, "物理伤害"], [11705, 1955, "支援"], [11706, 1956, "被动"], [11708, 1958, "被动"], [11710, 1959, "被动"], [11711, 1960, "物理伤害"], [11713, 1961, "被动"], [11719, 1963, "物理伤害"], [11720, 1964, "被动"], [11723, 1965, "被动"], [11725, 1967, "支援"], [11726, 1968, "物理伤害"], [11728, 1969, "魔法伤害"], [11729, 1970, "主动"], [11730, 1971, "被动"], [11731, 1973, "主动"], [11732, 1974, "主动"], [11733, 1975, "物理伤害"], [11734, 1976, "主动"], [11736, 1978, "物理伤害"], [11737, 1979, "支援"], [11738, 1980, "支援"], [11740, 1982, "物理伤害"], [11741, 1983, "魔法伤害"], [11743, 1985, "魔法伤害"], [11744, 1986, "被动"], [11745, 1987, "主动"], [11746, 1988, "魔法伤害"], [11747, 1989, "主动"], [11748, 1990, "被动"], [11749, 1991, "被动"], [11750, 1992, "魔法伤害"], [11751, 1993, "物理伤害"], [11752, 1994, "物理伤害"], [11754, 1996, "物理伤害"], [11756, 1998, "物理伤害"], [11757, 1999, "物理伤害"], [11758, 2000, "支援"], [11759, 2001, "魔法伤害"], [11760, 2002, "支援"], [11761, 2003, "被动"], [11762, 2004, "召唤"], [11765, 2007, "魔法伤害"], [11766, 2008, "魔法伤害"], [11768, 2010, "魔法伤害"], [11769, 2011, "支援"], [11770, 2012, "物理伤害"], [11771, 2013, "物理伤害"], [11772, 2014, "物理伤害"], [11773, 2015, "物理伤害"], [11774, 2016, "支援"], [11776, 2018, "支援"], [11777, 2019, "物理伤害"], [11779, 2021, "物理伤害"], [11780, 2022, "魔法伤害"], [11781, 2023, "魔法伤害"], [11782, 2024, "魔法伤害"], [11783, 2025, "主动"], [11785, 2027, "召唤"], [11788, 2030, "被动"], [11789, 2031, "魔法伤害"], [11790, 2032, "魔法伤害"], [11791, 2033, "魔法伤害"], [11792, 2034, "支援"], [11793, 2035, "支援"], [11800, 3277, "超绝强化"], [11802, 3278, "超绝强化"], [11804, 3279, "超绝强化"], [11805, 3280, "超绝强化"], [11813, 3283, "超绝强化"], [11815, 3284, "超绝强化"], [11816, 3285, "超绝强化"], [11818, 3287, "超绝强化"], [11820, 3289, "超绝强化"], [11821, 3290, "超绝强化"], [11822, 3291, "超绝强化"], [11823, 3292, "超绝强化"], [11824, 3293, "超绝强化"], [11825, 3294, "超绝强化"], [11826, 3295, "超绝强化"], [11827, 3296, "超绝强化"], [11831, 3297, "超绝强化"], [12001, 2043, "被动"], [12009, 2051, "被动"], [12010, 2052, "被动"], [12011, 2053, "物理伤害"], [12013, 2055, "被动"], [12017, 2059, "被动"], [12018, 2061, "物理伤害"], [12019, 2062, "物理伤害"], [12048, 2091, "被动"], [12051, 2094, "物理伤害"], [12053, 2096, "支援"], [12055, 2098, "物理伤害"], [12068, 2112, "物理伤害"], [12080, 2128, "物理伤害"], [12090, 2139, "被动"], [12091, 2140, "魔法伤害"], [12092, 2141, "支援"], [12093, 2142, "魔法伤害"], [12095, 2144, "物理伤害"], [12099, 2148, "物理伤害"], [12100, 2149, "物理伤害"], [12220, 2301, "主动"], [20001, 3301, "支援"], [20002, 3302, "支援"]].map(([id,index,value])=>[id,[index,value]]));
const typeFirstRefs = [{"skillId": 5003, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/0/TypeText"}, {"skillId": 5007, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/1/TypeText"}, {"skillId": 5015, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/2/TypeText"}, {"skillId": 5020, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/3/TypeText"}, {"skillId": 5023, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/4/TypeText"}, {"skillId": 5025, "ownerReference": "canonical/hero-16-ordinary-skills.v1.json#/records/3/TypeText"}, {"skillId": 6003, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/6/TypeText"}, {"skillId": 6004, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/7/TypeText"}, {"skillId": 6005, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/8/TypeText"}, {"skillId": 6006, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/9/TypeText"}, {"skillId": 10102, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/10/TypeText"}, {"skillId": 10105, "ownerReference": "canonical/hero-16-ordinary-skills.v1.json#/records/6/TypeText"}, {"skillId": 10113, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/11/TypeText"}, {"skillId": 10204, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/12/TypeText"}, {"skillId": 10206, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/13/TypeText"}, {"skillId": 10207, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/14/TypeText"}, {"skillId": 10209, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/15/TypeText"}, {"skillId": 10224, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/17/TypeText"}, {"skillId": 10301, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/19/TypeText"}, {"skillId": 10302, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/20/TypeText"}, {"skillId": 10303, "ownerReference": "canonical/hero-16-ordinary-skills.v1.json#/records/4/TypeText"}, {"skillId": 10305, "ownerReference": "canonical/hero-16-ordinary-skills.v1.json#/records/5/TypeText"}, {"skillId": 10311, "ownerReference": "canonical/hero-16-ordinary-skills.v1.json#/records/1/TypeText"}, {"skillId": 10314, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/21/TypeText"}, {"skillId": 10324, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/22/TypeText"}, {"skillId": 10328, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/23/TypeText"}, {"skillId": 10401, "ownerReference": "canonical/hero-16-ordinary-skills.v1.json#/records/0/TypeText"}, {"skillId": 10403, "ownerReference": "canonical/hero-16-ordinary-skills.v1.json#/records/2/TypeText"}, {"skillId": 10418, "ownerReference": "canonical/hero-16-ordinary-skills.v1.json#/records/8/TypeText"}, {"skillId": 10705, "ownerReference": "canonical/hero-15-ordinary-skill-types.v1.json#/records/4/typeText"}, {"skillId": 10707, "ownerReference": "canonical/hero-15-ordinary-skill-types.v1.json#/records/3/typeText"}, {"skillId": 10708, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/24/TypeText"}, {"skillId": 10802, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/25/TypeText"}, {"skillId": 10803, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/26/TypeText"}, {"skillId": 10805, "ownerReference": "canonical/hero-15-ordinary-skill-types.v1.json#/records/2/typeText"}, {"skillId": 10811, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/28/TypeText"}, {"skillId": 10838, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/30/TypeText"}, {"skillId": 11749, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/32/TypeText"}];
export function validateFirstTypeAcquisitions(acquisitions, endpoints, bindings = BATCH_ENDPOINTS) {
  const rows = acquisitions.records.filter(row => BATCH_HEROES.has(row.heroId));
  typeCheck(rows.length === 496 && rows.every(row => row.referenceKind === 'JOB_LEVEL_SKILL_ACQUISITION' && row.sourceField === 'ConfigDataJobLevelInfo.GotSkill_ID' && row.endpointNamespace === 'ConfigDataSkillInfo.ID') && costHash(JSON.stringify(rows.map(r=>[r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId]))) === '51587dd487c7461eb83058b3d64ca662e01cf99f56560f052ac35b531615da64', 'FIRST_RELATION', 'Approved First65 TypeText acquisition projection mismatch');
  for (const [i,row] of rows.entries()) {
    const [file,ordinal] = bindings[i]; const endpoint = endpoints[file]?.skills?.[ordinal];
    typeCheck(row.provenance?.endpoint === `${BATCH_FILES[file]}#/skills/${ordinal}/ID` && endpoint?.ID === row.skillId && endpoint.recordIndex === typeFirstFacts.get(row.skillId)?.[0], 'FIRST_ENDPOINT', 'First65 TypeText acquisition endpoint mismatch');
  }
}
async function validateFirstTypes(root, owner, ownerBytes, prior, inputs) {
  typeCheck(owner?.scope === typeFirstScope,'FIRST_SCOPE','First65 TypeText owner scope mismatch');
  const {value:proof,bytes} = await readAcquiredType(root,typeFirstProof,'proof').catch(error=>{throw new Error(error.message.replace('[ACQUIRED_TYPE_LOAD] TypeText proof','[ACQUIRED_TYPE_FIRST_LOAD] First65 TypeText proof'));});
  typeCheck(hasCostKeys(owner,['schemaVersion','scope','records','reused']) && owner.schemaVersion === 1 && Array.isArray(owner.records) && Array.isArray(owner.reused) && owner.records.slice(38).every(r=>hasCostKeys(r,['skillId','TypeText','provenance'])),'FIRST_SCHEMA','First65 TypeText owner schema mismatch');
  typeCheck(hasCostKeys(proof,['schemaVersion','source','records']) && proof.schemaVersion === 1 && Array.isArray(proof.records) && proof.records.every(r=>hasCostKeys(r,['sourceRecordIndex','fieldLocator','rawRecord']) && hasCostKeys(r.rawRecord,['ID','TypeText'])),'FIRST_SCHEMA','First65 TypeText proof schema mismatch');
  typeCheck(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),'FIRST_SOURCE','Frozen First65 TypeText source pin mismatch');
  const endpoints=await Promise.all(BATCH_FILES.map(path=>readJson(root,path)));
  validateFirstTypeAcquisitions(inputs.acquisitions,endpoints);
  const docs=[inputs.types,inputs.hero16,prior]; const old=new Set(docs.flatMap(doc=>doc.records.map(r=>r.skillId)));
  for(const r of owner.records.slice(38)) typeCheck(!old.has(r.skillId),'FIRST_OWNER_CONFLICT',`Existing TypeText owner for ${r.skillId}`);
  typeCheck(isDeepStrictEqual(owner.reused.slice(2),typeFirstRefs) && new Set(owner.reused.map(r=>r.skillId)).size===owner.reused.length,'FIRST_REUSE','First65 TypeText reused references mismatch');
  for(const r of owner.reused) { if(!typeFirstFacts.has(r.skillId)) continue;
    const [path,fragment]=r.ownerReference.split('#/records/'); const [offset,field]=fragment.split('/');
    const doc=path===acquiredTypeOwner?prior:path===hero15TypeCanonicalPath?inputs.types:path==='canonical/hero-16-ordinary-skills.v1.json'?inputs.hero16:null;
    const row=doc?.records[Number(offset)]; typeCheck(row?.skillId===r.skillId && row[field]===typeFirstFacts.get(r.skillId)[1] && (path!==acquiredTypeOwner || Number(offset)<38),'FIRST_REUSE','First65 TypeText reused references mismatch');
  }
  const ids=[...typeFirstFacts.keys()].filter(id=>!old.has(id));
  typeCheck(isDeepStrictEqual(owner.records.slice(38).map(r=>r.skillId),ids),'FIRST_SET','First65 TypeText owner ID set or order mismatch');
  typeCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'FIRST_SET','First65 TypeText proof ID set or order mismatch');
  for(const row of proof.records) {const id=row.rawRecord.ID,[index,value]=typeFirstFacts.get(id); typeCheck(row.sourceRecordIndex===index && row.fieldLocator===`/${index}/TypeText`,'FIRST_LOCATOR',`Physical TypeText locator mismatch for ${id}`);typeCheck(row.rawRecord.TypeText===value,'FIRST_VALUE',`Frozen TypeText mismatch for ${id}`);}
  typeCheck(costHash(JSON.stringify(proof.records))==='a48692d5c4eecde8aeabfa291d9665142154310400e21536ab7d75df1768a65e','FIRST_VALUE','Ordered First65 TypeText proof records digest mismatch');
  for(const [i,row] of owner.records.slice(38).entries()){typeCheck(row.TypeText===proof.records[i].rawRecord.TypeText,'FIRST_CANONICAL',`Canonical TypeText mismatch for ${row.skillId}`);typeCheck(row.provenance===`${typeFirstProof}#/records/${i}/rawRecord`,'FIRST_CANONICAL',`TypeText proof pointer mismatch for ${row.skillId}`);}
  typeCheck(costHash(bytes)==='69e23aca3d6087838124d7682e7e35cc9f50706cd4502588ff89dbe2da882c51','FIRST_BYTES','First65 TypeText proof bytes mismatch');
  typeCheck(costHash(ownerBytes)==='c563763beffa803f02427ffd205ef4d2f47b15cd02f4493586cf7832d8371554','FIRST_BYTES','First65 TypeText owner bytes mismatch');
}

const typeSecondScope = "NORMAL job-level acquired ordinary TypeText pilot and two 65 Hero batches";
const typeSecondProof = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-second65.v1.json";
const typeSecondFacts = new Map([[5003, 1768, "被动"], [5004, 1769, "被动"], [5005, 1770, "被动"], [5007, 1772, "被动"], [5008, 1773, "被动"], [5009, 1774, "被动"], [5012, 1776, "被动"], [5014, 1778, "被动"], [5015, 1779, "被动"], [5016, 1780, "被动"], [5021, 1784, "被动"], [5022, 1785, "被动"], [5023, 1786, "被动"], [5024, 1787, "被动"], [5025, 1788, "治疗"], [5028, 1791, "被动"], [5093, 1792, "被动"], [5098, 1794, "被动"], [5100, 1795, "物理伤害"], [6003, 1799, "支援"], [6004, 1800, "支援"], [6005, 1801, "支援"], [6007, 1803, "被动"], [6008, 1804, "被动"], [10101, 1806, "物理伤害"], [10102, 1807, "主动"], [10103, 1808, "物理伤害"], [10104, 1809, "被动"], [10105, 1810, "被动"], [10109, 1814, "被动"], [10116, 1818, "被动"], [10201, 1821, "物理伤害"], [10203, 1823, "被动"], [10204, 1824, "被动"], [10205, 1825, "物理伤害"], [10206, 1826, "物理伤害"], [10207, 1828, "被动"], [10208, 1829, "物理伤害"], [10209, 1830, "被动"], [10210, 1831, "被动"], [10214, 2099, "被动"], [10216, 1834, "被动"], [10218, 1835, "物理伤害"], [10223, 1838, "物理伤害"], [10224, 1839, "被动"], [10225, 1840, "主动"], [10301, 1841, "物理伤害"], [10302, 1843, "物理伤害"], [10304, 1845, "被动"], [10305, 1846, "被动"], [10306, 1847, "被动"], [10309, 1850, "支援"], [10311, 1852, "物理伤害"], [10314, 1853, "被动"], [10321, 1855, "物理伤害"], [10324, 1857, "物理伤害"], [10326, 1859, "物理伤害"], [10328, 1860, "支援"], [10401, 1862, "物理伤害"], [10403, 1864, "物理伤害"], [10405, 1866, "被动"], [10406, 1867, "被动"], [10408, 1869, "支援"], [10418, 1876, "被动"], [10503, 1881, "物理伤害"], [10601, 1884, "物理伤害"], [10604, 1887, "物理伤害"], [10606, 1889, "被动"], [10702, 1891, "魔法伤害"], [10703, 1892, "魔法伤害"], [10704, 1893, "魔法伤害"], [10705, 1894, "魔法伤害"], [10706, 1895, "魔法伤害"], [10707, 1896, "魔法伤害"], [10708, 1897, "魔法伤害"], [10712, 1901, "魔法伤害"], [10713, 1902, "魔法伤害"], [10714, 1903, "魔法伤害"], [10715, 1904, "魔法伤害"], [10716, 1905, "魔法伤害"], [10717, 1907, "魔法伤害"], [10718, 1908, "支援"], [10802, 1914, "治疗"], [10803, 1915, "支援"], [10804, 1916, "支援"], [10805, 1917, "支援"], [10806, 1919, "支援"], [10808, 1923, "魔法伤害"], [10809, 1924, "物理伤害"], [10811, 1926, "魔法伤害"], [10813, 1929, "魔法伤害"], [10815, 1931, "魔法伤害"], [10819, 1935, "支援"], [10829, 1942, "被动"], [10838, 1947, "被动"], [10841, 1949, "魔法伤害"], [11703, 1953, "被动"], [11704, 1954, "物理伤害"], [11706, 1956, "被动"], [11708, 1958, "被动"], [11710, 1959, "被动"], [11711, 1960, "物理伤害"], [11720, 1964, "被动"], [11723, 1965, "被动"], [11739, 1981, "物理伤害"], [11748, 1990, "被动"], [11749, 1991, "被动"], [11779, 2021, "物理伤害"], [11781, 2023, "魔法伤害"], [11788, 2030, "被动"], [11790, 2032, "魔法伤害"], [11791, 2033, "魔法伤害"], [12001, 2043, "被动"], [12003, 2045, "物理伤害"], [12004, 2046, "物理伤害"], [12005, 2047, "物理伤害"], [12006, 2048, "物理伤害"], [12007, 2049, "支援"], [12008, 2050, "支援"], [12009, 2051, "被动"], [12012, 2054, "物理伤害"], [12014, 2056, "魔法伤害"], [12015, 2057, "魔法伤害"], [12016, 2058, "被动"], [12018, 2061, "物理伤害"], [12021, 2064, "物理伤害"], [12023, 2066, "物理伤害"], [12025, 2068, "超绝强化"], [12026, 2069, "物理伤害"], [12030, 2073, "物理伤害"], [12031, 2074, "变身"], [12032, 2075, "魔法伤害"], [12034, 2077, "魔法伤害"], [12037, 2080, "被动"], [12038, 2081, "变身"], [12040, 2083, "主动"], [12041, 2084, "物理伤害"], [12046, 2089, "魔法伤害"], [12048, 2091, "被动"], [12049, 2092, "被动"], [12052, 2095, "物理伤害"], [12057, 2100, "变身"], [12058, 2102, "魔法伤害"], [12059, 2103, "被动"], [12060, 2104, "被动"], [12061, 2105, "主动"], [12062, 2106, "物理伤害"], [12063, 2107, "物理伤害"], [12069, 2113, "魔法伤害"], [12070, 2114, "被动"], [12071, 2115, "魔法伤害"], [12072, 2116, "支援"], [12073, 2117, "主动"], [12074, 2118, "支援"], [12075, 2122, "支援"], [12081, 2129, "被动"], [12090, 2139, "被动"], [12094, 2143, "支援"], [12095, 2144, "物理伤害"], [12096, 2145, "支援"], [12097, 2146, "物理伤害"], [12102, 2154, "魔法伤害"], [12103, 2155, "超绝强化"], [12104, 2156, "被动"], [12105, 2157, "物理伤害"], [12106, 2158, "被动"], [12112, 2167, "被动"], [12113, 2168, "被动"], [12114, 2169, "支援"], [12115, 2170, "物理伤害"], [12116, 2171, "物理伤害"], [12123, 2178, "变身"], [12124, 2180, "超绝强化"], [12125, 2181, "物理伤害"], [12126, 2182, "物理伤害"], [12127, 2183, "被动"], [12133, 2189, "魔法伤害"], [12134, 2190, "魔法伤害"], [12136, 2192, "物理伤害"], [12137, 2193, "物理伤害"], [12138, 2194, "变身"], [12139, 2195, "物理伤害"], [12140, 2197, "物理伤害"], [12147, 2209, "主动"], [12148, 2210, "物理伤害"], [12149, 2211, "物理伤害"], [12150, 2212, "被动"], [12151, 2213, "魔法伤害"], [12152, 2214, "召唤"], [12153, 2216, "魔法伤害"], [12162, 2228, "被动"], [12163, 2229, "超绝强化"], [12164, 2230, "魔法伤害"], [12166, 2232, "被动"], [12167, 2234, "物理伤害"], [12172, 2240, "魔法伤害"], [12173, 2241, "被动"], [12174, 2242, "支援"], [12176, 2244, "被动"], [12177, 2245, "主动"], [12179, 2247, "支援"], [12180, 2248, "被动"], [12181, 2249, "主动"], [12182, 2250, "物理伤害"], [12183, 2251, "被动"], [12185, 2253, "物理伤害"], [12186, 2254, "魔法伤害"], [12187, 2255, "被动"], [12188, 2256, "支援"], [12189, 2257, "魔法伤害"], [12195, 2266, "治疗"], [12196, 2268, "治疗"], [12197, 2270, "超绝强化"], [12198, 2271, "支援"], [12199, 2272, "支援"], [12200, 2273, "物理伤害"], [12210, 2290, "魔法伤害"], [12215, 2295, "魔法伤害"], [12216, 2296, "魔法伤害"], [12217, 2297, "治疗"], [12218, 2298, "支援"], [12219, 2299, "支援"], [12223, 2307, "物理伤害"], [12224, 2308, "被动"], [12225, 2309, "被动"], [12226, 2310, "超绝强化"], [12227, 2311, "被动"], [12228, 2312, "物理伤害"], [12238, 2334, "主动"], [12239, 2335, "主动"], [12240, 2336, "物理伤害"], [12241, 2337, "物理伤害"], [12242, 2338, "支援"], [12244, 2340, "治疗"], [12245, 2341, "物理伤害"], [12249, 2346, "物理伤害"], [12250, 2347, "物理伤害"], [12251, 2348, "物理伤害"], [12252, 2350, "物理伤害"], [12260, 2365, "支援"], [12261, 2366, "魔法伤害"], [12266, 2380, "主动"], [12267, 2381, "物理伤害"], [12269, 2385, "魔法伤害"], [12270, 2387, "魔法伤害"], [12271, 2388, "被动"], [12280, 2403, "主动"], [12281, 2404, "支援"], [12282, 2405, "主动"], [12288, 2413, "被动"], [12289, 2415, "魔法伤害"], [12290, 2416, "魔法伤害"], [12291, 2417, "物理伤害"], [12292, 2418, "被动"], [12293, 2419, "物理伤害"], [12294, 2420, "被动"], [12295, 2421, "物理伤害"], [12303, 2429, "物理伤害"], [12304, 2430, "物理伤害"], [12305, 2431, "被动"], [12306, 2432, "被动"], [12307, 2433, "魔法伤害"], [12308, 2434, "魔法伤害"], [12311, 2437, "被动"], [12313, 2439, "物理伤害"], [12314, 2440, "超绝强化"], [12318, 2446, "支援"], [12319, 2447, "被动"], [12320, 2448, "支援"], [12321, 2449, "魔法伤害"], [12324, 2454, "主动"], [12325, 2458, "被动"], [12326, 2459, "被动"], [12337, 2475, "被动"], [12338, 2476, "主动"], [12339, 2479, "主动"], [12352, 2494, "支援"], [12354, 2496, "支援"], [12355, 2497, "物理伤害"], [12356, 2498, "物理伤害"], [12357, 2499, "支援"], [12358, 2500, "物理伤害"], [12359, 2501, "被动"], [12360, 2502, "治疗"], [12410, 2562, "魔法伤害"], [12411, 2563, "物理伤害"], [12412, 2564, "物理伤害"], [20001, 3301, "支援"]].map(([id,index,value])=>[id,[index,value]]));
const typeSecondRefs = [{"skillId": 5004, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/38/TypeText"}, {"skillId": 5005, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/39/TypeText"}, {"skillId": 5008, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/40/TypeText"}, {"skillId": 5009, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/41/TypeText"}, {"skillId": 5012, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/42/TypeText"}, {"skillId": 5014, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/44/TypeText"}, {"skillId": 5016, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/45/TypeText"}, {"skillId": 5021, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/46/TypeText"}, {"skillId": 5022, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/47/TypeText"}, {"skillId": 5024, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/48/TypeText"}, {"skillId": 5028, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/49/TypeText"}, {"skillId": 5093, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/5/TypeText"}, {"skillId": 5098, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/51/TypeText"}, {"skillId": 5100, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/52/TypeText"}, {"skillId": 6007, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/53/TypeText"}, {"skillId": 6008, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/54/TypeText"}, {"skillId": 10101, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/55/TypeText"}, {"skillId": 10103, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/56/TypeText"}, {"skillId": 10104, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/57/TypeText"}, {"skillId": 10109, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/61/TypeText"}, {"skillId": 10116, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/63/TypeText"}, {"skillId": 10201, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/64/TypeText"}, {"skillId": 10203, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/66/TypeText"}, {"skillId": 10205, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/67/TypeText"}, {"skillId": 10208, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/68/TypeText"}, {"skillId": 10210, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/69/TypeText"}, {"skillId": 10214, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/70/TypeText"}, {"skillId": 10216, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/71/TypeText"}, {"skillId": 10218, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/72/TypeText"}, {"skillId": 10223, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/73/TypeText"}, {"skillId": 10225, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/18/TypeText"}, {"skillId": 10304, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/74/TypeText"}, {"skillId": 10306, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/75/TypeText"}, {"skillId": 10309, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/76/TypeText"}, {"skillId": 10321, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/77/TypeText"}, {"skillId": 10326, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/78/TypeText"}, {"skillId": 10405, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/81/TypeText"}, {"skillId": 10406, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/82/TypeText"}, {"skillId": 10408, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/83/TypeText"}, {"skillId": 10503, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/87/TypeText"}, {"skillId": 10601, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/89/TypeText"}, {"skillId": 10604, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/92/TypeText"}, {"skillId": 10606, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/93/TypeText"}, {"skillId": 10702, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/95/TypeText"}, {"skillId": 10703, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/96/TypeText"}, {"skillId": 10704, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/97/TypeText"}, {"skillId": 10706, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/98/TypeText"}, {"skillId": 10712, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/101/TypeText"}, {"skillId": 10713, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/102/TypeText"}, {"skillId": 10714, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/103/TypeText"}, {"skillId": 10715, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/104/TypeText"}, {"skillId": 10716, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/105/TypeText"}, {"skillId": 10717, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/106/TypeText"}, {"skillId": 10718, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/107/TypeText"}, {"skillId": 10806, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/109/TypeText"}, {"skillId": 10808, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/27/TypeText"}, {"skillId": 10809, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/110/TypeText"}, {"skillId": 10813, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/111/TypeText"}, {"skillId": 10815, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/29/TypeText"}, {"skillId": 10819, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/114/TypeText"}, {"skillId": 10829, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/116/TypeText"}, {"skillId": 10841, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/119/TypeText"}, {"skillId": 11703, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/122/TypeText"}, {"skillId": 11704, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/123/TypeText"}, {"skillId": 11706, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/125/TypeText"}, {"skillId": 11708, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/126/TypeText"}, {"skillId": 11710, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/127/TypeText"}, {"skillId": 11711, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/128/TypeText"}, {"skillId": 11720, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/131/TypeText"}, {"skillId": 11723, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/132/TypeText"}, {"skillId": 11748, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/152/TypeText"}, {"skillId": 11779, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/175/TypeText"}, {"skillId": 11781, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/177/TypeText"}, {"skillId": 11788, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/181/TypeText"}, {"skillId": 11790, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/183/TypeText"}, {"skillId": 11791, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/184/TypeText"}, {"skillId": 12001, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/204/TypeText"}, {"skillId": 12009, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/205/TypeText"}, {"skillId": 12018, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/210/TypeText"}, {"skillId": 12046, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/36/TypeText"}, {"skillId": 12048, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/212/TypeText"}, {"skillId": 12090, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/218/TypeText"}, {"skillId": 12095, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/222/TypeText"}, {"skillId": 20001, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/226/TypeText"}];
export function validateSecondTypeAcquisitions(acquisitions, endpoints, bindings = SECOND_ENDPOINTS) {
  const rows = acquisitions.records.filter(row => SECOND_HEROES.includes(row.heroId));
  typeCheck(rows.length === 477 && rows.every(row => row.referenceKind === 'JOB_LEVEL_SKILL_ACQUISITION' && row.sourceField === 'ConfigDataJobLevelInfo.GotSkill_ID' && row.endpointNamespace === 'ConfigDataSkillInfo.ID') && costHash(JSON.stringify(rows.map(r=>[r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId]))) === 'fc3e5fbbb88d9c127bcf017a0ec19b50eeab9b6276d68744af85e37db5dc6bc0', 'SECOND_RELATION', 'Approved Second65 TypeText acquisition projection mismatch');
  for (const [i,row] of rows.entries()) {
    const [file,ordinal] = bindings[i]; const endpoint = endpoints[file]?.skills?.[ordinal];
    typeCheck(row.provenance?.endpoint === `${SECOND_FILES[file]}#/skills/${ordinal}/ID` && endpoint?.ID === row.skillId && endpoint.recordIndex === typeSecondFacts.get(row.skillId)?.[0], 'SECOND_ENDPOINT', 'Second65 TypeText acquisition endpoint mismatch');
  }
}
async function validateSecondTypes(root, owner, ownerBytes, prior, inputs) {
  typeCheck(owner?.scope === typeSecondScope,'SECOND_SCOPE','Second65 TypeText owner scope mismatch');
  const {value:proof,bytes} = await readAcquiredType(root,typeSecondProof,'proof').catch(error=>{throw new Error(error.message.replace('[ACQUIRED_TYPE_LOAD] TypeText proof','[ACQUIRED_TYPE_SECOND_LOAD] Second65 TypeText proof'));});
  typeCheck(hasCostKeys(owner,['schemaVersion','scope','records','reused']) && owner.schemaVersion === 1 && Array.isArray(owner.records) && Array.isArray(owner.reused) && owner.records.slice(228).every(r=>hasCostKeys(r,['skillId','TypeText','provenance'])),'SECOND_SCHEMA','Second65 TypeText owner schema mismatch');
  typeCheck(hasCostKeys(proof,['schemaVersion','source','records']) && proof.schemaVersion === 1 && Array.isArray(proof.records) && proof.records.every(r=>hasCostKeys(r,['sourceRecordIndex','fieldLocator','rawRecord']) && hasCostKeys(r.rawRecord,['ID','TypeText'])),'SECOND_SCHEMA','Second65 TypeText proof schema mismatch');
  typeCheck(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),'SECOND_SOURCE','Frozen Second65 TypeText source pin mismatch');
  const endpoints=await Promise.all(SECOND_FILES.map(path=>readJson(root,path)));
  validateSecondTypeAcquisitions(inputs.acquisitions,endpoints);
  const docs=[inputs.types,inputs.hero16,prior]; const old=new Set(docs.flatMap(doc=>doc.records.map(r=>r.skillId)));
  for(const r of owner.records.slice(228)) typeCheck(!old.has(r.skillId),'SECOND_OWNER_CONFLICT',`Existing TypeText owner for ${r.skillId}`);
  typeCheck(isDeepStrictEqual(owner.reused.slice(40),typeSecondRefs) && new Set(owner.reused.map(r=>r.skillId)).size===owner.reused.length,'SECOND_REUSE','Second65 TypeText reused references mismatch');
  for(const r of owner.reused) { if(!typeSecondFacts.has(r.skillId)) continue;
    const [path,fragment]=r.ownerReference.split('#/records/'); const [offset,field]=fragment.split('/');
    const doc=path===acquiredTypeOwner?prior:path===hero15TypeCanonicalPath?inputs.types:path==='canonical/hero-16-ordinary-skills.v1.json'?inputs.hero16:null;
    const row=doc?.records[Number(offset)]; typeCheck(row?.skillId===r.skillId && row[field]===typeSecondFacts.get(r.skillId)[1] && (path!==acquiredTypeOwner || Number(offset)<228),'SECOND_REUSE','Second65 TypeText reused references mismatch');
  }
  const ids=[...typeSecondFacts.keys()].filter(id=>!old.has(id));
  typeCheck(isDeepStrictEqual(owner.records.slice(228).map(r=>r.skillId),ids),'SECOND_SET','Second65 TypeText owner ID set or order mismatch');
  typeCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'SECOND_SET','Second65 TypeText proof ID set or order mismatch');
  for(const row of proof.records) {const id=row.rawRecord.ID,[index,value]=typeSecondFacts.get(id); typeCheck(row.sourceRecordIndex===index && row.fieldLocator===`/${index}/TypeText`,'SECOND_LOCATOR',`Physical TypeText locator mismatch for ${id}`);typeCheck(row.rawRecord.TypeText===value,'SECOND_VALUE',`Frozen TypeText mismatch for ${id}`);}
  typeCheck(costHash(JSON.stringify(proof.records))==='8c45dbba3ed7ae7f5ad70b322d0ffeaf37312f03b008b15370ded4e25c36a7b3','SECOND_VALUE','Ordered Second65 TypeText proof records digest mismatch');
  for(const [i,row] of owner.records.slice(228).entries()){typeCheck(row.TypeText===proof.records[i].rawRecord.TypeText,'SECOND_CANONICAL',`Canonical TypeText mismatch for ${row.skillId}`);typeCheck(row.provenance===`${typeSecondProof}#/records/${i}/rawRecord`,'SECOND_CANONICAL',`TypeText proof pointer mismatch for ${row.skillId}`);}
  typeCheck(costHash(bytes)==='d44b81d734bec724f4725ac7021cf3057cf4f940b16d35a701b509cf1a5a9d41','SECOND_BYTES','Second65 TypeText proof bytes mismatch');
  typeCheck(costHash(ownerBytes)==='fd05a7cc670b928e3855a42c441c025b5200c5cbe54dab45e034b62a2e003953','SECOND_BYTES','Second65 TypeText owner bytes mismatch');
}


const typeThirdScope = "NORMAL job-level acquired ordinary TypeText pilot and three 65 Hero batches";
const typeThirdProof = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-third65.v1.json";
const typeThirdFacts = new Map([[5003, 1768, "被动"], [5004, 1769, "被动"], [5005, 1770, "被动"], [5007, 1772, "被动"], [5009, 1774, "被动"], [5012, 1776, "被动"], [5014, 1778, "被动"], [5015, 1779, "被动"], [5016, 1780, "被动"], [5023, 1786, "被动"], [5024, 1787, "被动"], [5025, 1788, "治疗"], [5098, 1794, "被动"], [6003, 1799, "支援"], [6004, 1800, "支援"], [6005, 1801, "支援"], [6007, 1803, "被动"], [6008, 1804, "被动"], [6009, 1805, "被动"], [10101, 1806, "物理伤害"], [10102, 1807, "主动"], [10103, 1808, "物理伤害"], [10104, 1809, "被动"], [10105, 1810, "被动"], [10108, 1813, "被动"], [10109, 1814, "被动"], [10114, 1817, "主动"], [10116, 1818, "被动"], [10201, 1821, "物理伤害"], [10203, 1823, "被动"], [10204, 1824, "被动"], [10205, 1825, "物理伤害"], [10206, 1826, "物理伤害"], [10208, 1829, "物理伤害"], [10210, 1831, "被动"], [10218, 1835, "物理伤害"], [10223, 1838, "物理伤害"], [10225, 1840, "主动"], [10301, 1841, "物理伤害"], [10302, 1843, "物理伤害"], [10305, 1846, "被动"], [10311, 1852, "物理伤害"], [10314, 1853, "被动"], [10324, 1857, "物理伤害"], [10326, 1859, "物理伤害"], [10401, 1862, "物理伤害"], [10403, 1864, "物理伤害"], [10404, 1865, "物理伤害"], [10406, 1867, "被动"], [10415, 1874, "物理伤害"], [10418, 1876, "被动"], [10501, 1879, "物理伤害"], [10504, 1882, "支援"], [10601, 1884, "物理伤害"], [10603, 1886, "支援"], [10604, 1887, "物理伤害"], [10605, 1888, "物理伤害"], [10606, 1889, "被动"], [10701, 1890, "魔法伤害"], [10702, 1891, "魔法伤害"], [10703, 1892, "魔法伤害"], [10704, 1893, "魔法伤害"], [10705, 1894, "魔法伤害"], [10706, 1895, "魔法伤害"], [10707, 1896, "魔法伤害"], [10708, 1897, "魔法伤害"], [10709, 1898, "魔法伤害"], [10711, 1900, "魔法伤害"], [10712, 1901, "魔法伤害"], [10713, 1902, "魔法伤害"], [10714, 1903, "魔法伤害"], [10716, 1905, "魔法伤害"], [10717, 1907, "魔法伤害"], [10718, 1908, "支援"], [10719, 1910, "被动"], [10802, 1914, "治疗"], [10803, 1915, "支援"], [10804, 1916, "支援"], [10807, 1921, "治疗"], [10809, 1924, "物理伤害"], [10811, 1926, "魔法伤害"], [10813, 1929, "魔法伤害"], [10815, 1931, "魔法伤害"], [10819, 1935, "支援"], [10829, 1942, "被动"], [10838, 1947, "被动"], [10841, 1949, "魔法伤害"], [10842, 1950, "魔法伤害"], [11701, 1951, "物理伤害"], [11703, 1953, "被动"], [11704, 1954, "物理伤害"], [11706, 1956, "被动"], [11708, 1958, "被动"], [11710, 1959, "被动"], [11711, 1960, "物理伤害"], [11713, 1961, "被动"], [11719, 1963, "物理伤害"], [11720, 1964, "被动"], [11728, 1969, "魔法伤害"], [11739, 1981, "物理伤害"], [11749, 1991, "被动"], [11750, 1992, "魔法伤害"], [11778, 2020, "物理伤害"], [11779, 2021, "物理伤害"], [11780, 2022, "魔法伤害"], [11781, 2023, "魔法伤害"], [11782, 2024, "魔法伤害"], [11785, 2027, "召唤"], [11791, 2033, "魔法伤害"], [12001, 2043, "被动"], [12009, 2051, "被动"], [12046, 2089, "魔法伤害"], [12049, 2092, "被动"], [12052, 2095, "物理伤害"], [12059, 2103, "被动"], [12068, 2112, "物理伤害"], [12069, 2113, "魔法伤害"], [12081, 2129, "被动"], [12090, 2139, "被动"], [12095, 2144, "物理伤害"], [12102, 2154, "魔法伤害"], [12210, 2290, "魔法伤害"], [12215, 2295, "魔法伤害"], [12217, 2297, "治疗"], [12278, 2399, "魔法伤害"], [12279, 2400, "被动"], [12330, 2463, "主动"], [12331, 2465, "支援"], [12332, 2466, "物理伤害"], [12340, 2480, "魔法伤害"], [12341, 2481, "魔法伤害"], [12342, 2482, "魔法伤害"], [12364, 2507, "主动"], [12365, 2508, "物理伤害"], [12366, 2509, "物理伤害"], [12368, 2511, "被动"], [12369, 2512, "物理伤害"], [12378, 2521, "治疗"], [12379, 2522, "魔法伤害"], [12380, 2523, "魔法伤害"], [12381, 2524, "魔法伤害"], [12383, 2526, "支援"], [12384, 2527, "魔法伤害"], [12385, 2528, "魔法伤害"], [12387, 2530, "支援"], [12388, 2531, "支援"], [12399, 2545, "被动"], [12400, 2546, "超绝强化"], [12401, 2547, "物理伤害"], [12402, 2548, "变身"], [12403, 2551, "魔法伤害"], [12417, 2569, "被动"], [12419, 2571, "主动"], [12423, 2576, "被动"], [12424, 2577, "主动"], [12426, 2582, "支援"], [12427, 2583, "物理伤害"], [12430, 2587, "物理伤害"], [12437, 2596, "主动"], [12439, 2601, "物理伤害"], [12443, 2615, "魔法伤害"], [12444, 2616, "支援"], [12445, 2617, "物理伤害"], [12448, 2620, "主动"], [12450, 2622, "主动"], [12451, 2623, "物理伤害"], [12454, 2626, "主动"], [12455, 2627, "物理伤害"], [12456, 2628, "被动"], [12457, 2629, "物理伤害"], [12462, 2634, "主动"], [12463, 2635, "物理伤害"], [12465, 2638, "被动"], [12468, 2641, "主动"], [12469, 2642, "主动"], [12470, 2643, "魔法伤害"], [12472, 2645, "被动"], [12473, 2646, "魔法伤害"], [12476, 2650, "主动"], [12477, 2651, "物理伤害"], [12481, 2657, "魔法伤害"], [12483, 2673, "魔法伤害"], [12484, 2674, "支援"], [12486, 2676, "物理伤害"], [12487, 2677, "物理伤害"], [12489, 2680, "物理伤害"], [12490, 2681, "物理伤害"], [12492, 2684, "物理伤害"], [12493, 2685, "主动"], [12496, 2688, "主动"], [12497, 2689, "物理伤害"], [12500, 2693, "物理伤害"], [12506, 2700, "支援"], [12507, 2701, "物理伤害"], [12508, 2702, "物理伤害"], [12510, 2704, "物理伤害"], [12511, 2705, "物理伤害"], [12522, 2706, "物理伤害"], [12524, 2708, "魔法伤害"], [12525, 2709, "魔法伤害"], [12529, 2713, "主动"], [12532, 2718, "主动"], [12534, 2722, "魔法伤害"], [12536, 2724, "物理伤害"], [12537, 2727, "物理伤害"], [12543, 2735, "支援"], [12544, 2736, "主动"], [12547, 2739, "支援"], [12548, 2740, "主动"], [12550, 2744, "主动"], [12551, 2745, "物理伤害"], [12553, 2747, "主动"], [12554, 2748, "物理伤害"], [12556, 2750, "治疗"], [12557, 2751, "魔法伤害"], [12558, 2752, "魔法伤害"], [12561, 2755, "魔法伤害"], [12563, 2759, "主动"], [12564, 2760, "物理伤害"], [12566, 2762, "变身"], [12567, 2763, "主动"], [12569, 2769, "主动"], [12570, 2770, "物理伤害"], [12573, 2773, "被动"], [12574, 2774, "魔法伤害"], [12576, 2776, "主动"], [12577, 2777, "魔法伤害"], [12579, 2779, "被动"], [12583, 2783, "被动"], [12584, 2784, "物理伤害"], [12588, 2792, "被动"], [12589, 2793, "主动"], [12591, 2796, "被动"], [12592, 2797, "物理伤害"], [12594, 2799, "主动"], [12595, 2800, "物理伤害"], [12597, 2802, "支援"], [12598, 2803, "支援"], [12602, 2810, "被动"], [12603, 2811, "物理伤害"], [12605, 2815, "主动"], [12606, 2816, "魔法伤害"], [12608, 2819, "支援"], [12609, 2820, "主动"], [12611, 2828, "被动"], [12613, 2831, "物理伤害"], [12615, 2833, "支援"], [12616, 2834, "魔法伤害"], [12624, 2845, "被动"], [12625, 2846, "魔法伤害"], [12626, 2847, "主动"], [12627, 2848, "主动"]].map(([id,index,value])=>[id,[index,value]]));
const typeThirdRefs = [{"skillId": 10108, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/60/TypeText"}, {"skillId": 10114, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/62/TypeText"}, {"skillId": 10404, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/80/TypeText"}, {"skillId": 10501, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/86/TypeText"}, {"skillId": 10504, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/88/TypeText"}, {"skillId": 10603, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/91/TypeText"}, {"skillId": 10701, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/94/TypeText"}, {"skillId": 10709, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/99/TypeText"}, {"skillId": 10719, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/108/TypeText"}, {"skillId": 10807, "ownerReference": "canonical/hero-15-ordinary-skill-types.v1.json#/records/6/typeText"}, {"skillId": 10842, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/120/TypeText"}, {"skillId": 11701, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/121/TypeText"}, {"skillId": 11713, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/129/TypeText"}, {"skillId": 11719, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/130/TypeText"}, {"skillId": 11728, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/135/TypeText"}, {"skillId": 11739, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/228/TypeText"}, {"skillId": 11750, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/153/TypeText"}, {"skillId": 11780, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/176/TypeText"}, {"skillId": 11782, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/178/TypeText"}, {"skillId": 11785, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/180/TypeText"}, {"skillId": 12049, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/251/TypeText"}, {"skillId": 12052, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/252/TypeText"}, {"skillId": 12059, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/255/TypeText"}, {"skillId": 12068, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/216/TypeText"}, {"skillId": 12069, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/260/TypeText"}, {"skillId": 12081, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/267/TypeText"}, {"skillId": 12102, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/271/TypeText"}, {"skillId": 12210, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/326/TypeText"}, {"skillId": 12215, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/327/TypeText"}, {"skillId": 12217, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/329/TypeText"}];
export function validateThirdTypeAcquisitions(acquisitions, endpoints, bindings = THIRD_ENDPOINTS) {
  const rows = acquisitions.records.filter(row => THIRD_HEROES.includes(row.heroId));
  typeCheck(rows.length === 461 && rows.every(row => row.referenceKind === 'JOB_LEVEL_SKILL_ACQUISITION' && row.sourceField === 'ConfigDataJobLevelInfo.GotSkill_ID' && row.endpointNamespace === 'ConfigDataSkillInfo.ID') && costHash(JSON.stringify(rows.map(r=>[r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId]))) === 'c45108ae9fc737b2d19266ba5074052651a7d0afd60fded4cce035bab4ca8f50', 'THIRD_RELATION', 'Approved Third65 TypeText acquisition projection mismatch');
  for (const [i,row] of rows.entries()) {
    const [file,ordinal] = bindings[i]; const endpoint = endpoints[file]?.skills?.[ordinal];
    typeCheck(row.provenance?.endpoint === `${THIRD_FILES[file]}#/skills/${ordinal}/ID` && endpoint?.ID === row.skillId && endpoint.recordIndex === typeThirdFacts.get(row.skillId)?.[0], 'THIRD_ENDPOINT', 'Third65 TypeText acquisition endpoint mismatch');
  }
}
async function validateThirdTypes(root, owner, ownerBytes, prior, inputs) {
  typeCheck(owner?.scope === typeThirdScope,'THIRD_SCOPE','Third65 TypeText owner scope mismatch');
  const {value:proof,bytes} = await readAcquiredType(root,typeThirdProof,'proof').catch(error=>{throw new Error(error.message.replace('[ACQUIRED_TYPE_LOAD] TypeText proof','[ACQUIRED_TYPE_THIRD_LOAD] Third65 TypeText proof'));});
  typeCheck(hasCostKeys(owner,['schemaVersion','scope','records','reused']) && owner.schemaVersion === 1 && Array.isArray(owner.records) && Array.isArray(owner.reused) && owner.records.slice(397).every(r=>hasCostKeys(r,['skillId','TypeText','provenance'])),'THIRD_SCHEMA','Third65 TypeText owner schema mismatch');
  typeCheck(hasCostKeys(proof,['schemaVersion','source','records']) && proof.schemaVersion === 1 && Array.isArray(proof.records) && proof.records.every(r=>hasCostKeys(r,['sourceRecordIndex','fieldLocator','rawRecord']) && hasCostKeys(r.rawRecord,['ID','TypeText'])),'THIRD_SCHEMA','Third65 TypeText proof schema mismatch');
  typeCheck(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),'THIRD_SOURCE','Frozen Third65 TypeText source pin mismatch');
  const endpoints=await Promise.all(THIRD_FILES.map(path=>readJson(root,path)));
  validateThirdTypeAcquisitions(inputs.acquisitions,endpoints);
  const docs=[inputs.types,inputs.hero16,prior]; const old=new Set(docs.flatMap(doc=>doc.records.map(r=>r.skillId)));
  for(const r of owner.records.slice(397)) typeCheck(!old.has(r.skillId),'THIRD_OWNER_CONFLICT',`Existing TypeText owner for ${r.skillId}`);
  typeCheck(isDeepStrictEqual(owner.reused.slice(124),typeThirdRefs) && new Set(owner.reused.map(r=>r.skillId)).size===owner.reused.length,'THIRD_REUSE','Third65 TypeText reused references mismatch');
  let checkedReuse = 0;
  for(const r of owner.reused) { if(!typeThirdFacts.has(r.skillId)) continue; checkedReuse++;
    const [path,fragment]=r.ownerReference.split('#/records/'); const [offset,field]=fragment.split('/');
    const doc=path===acquiredTypeOwner?prior:path===hero15TypeCanonicalPath?inputs.types:path==='canonical/hero-16-ordinary-skills.v1.json'?inputs.hero16:null;
    const row=doc?.records[Number(offset)]; typeCheck(row?.skillId===r.skillId && row[field]===typeThirdFacts.get(r.skillId)[1] && (path!==acquiredTypeOwner || Number(offset)<397),'THIRD_REUSE','Third65 TypeText reused references mismatch');
  }
  typeCheck(checkedReuse === 120,'THIRD_REUSE','Third65 TypeText reused references mismatch');
  const ids=[...typeThirdFacts.keys()].filter(id=>!old.has(id));
  typeCheck(isDeepStrictEqual(owner.records.slice(397).map(r=>r.skillId),ids),'THIRD_SET','Third65 TypeText owner ID set or order mismatch');
  typeCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'THIRD_SET','Third65 TypeText proof ID set or order mismatch');
  for(const row of proof.records) {const id=row.rawRecord.ID,[index,value]=typeThirdFacts.get(id); typeCheck(row.sourceRecordIndex===index && row.fieldLocator===`/${index}/TypeText`,'THIRD_LOCATOR',`Physical TypeText locator mismatch for ${id}`);typeCheck(row.rawRecord.TypeText===value,'THIRD_VALUE',`Frozen TypeText mismatch for ${id}`);}
  typeCheck(costHash(JSON.stringify(proof.records))==='9c344a5aa49268d4236ffca2da70a8ea2461fc31b6afb1ccb77a1baeeacdbb6c','THIRD_VALUE','Ordered Third65 TypeText proof records digest mismatch');
  for(const [i,row] of owner.records.slice(397).entries()){typeCheck(row.TypeText===proof.records[i].rawRecord.TypeText,'THIRD_CANONICAL',`Canonical TypeText mismatch for ${row.skillId}`);typeCheck(row.provenance===`${typeThirdProof}#/records/${i}/rawRecord`,'THIRD_CANONICAL',`TypeText proof pointer mismatch for ${row.skillId}`);}
  typeCheck(costHash(bytes)==='1a2b546aa121f79f9dab8fbb1b0f7a2bef0eebc3ae8376ea8affbd4c115f97b9','THIRD_BYTES','Third65 TypeText proof bytes mismatch');
  typeCheck(costHash(ownerBytes)==='25ab51a9e6c37e59e3fe1d0b7570d0726b833adf123b51d4d28e3076986bac9f','THIRD_BYTES','Third65 TypeText owner bytes mismatch');
}



export function validateTypeClosure(acquisitions,owner,types,hero16) {
  const rows=acquisitions.records, tuples=rows.map(r=>[r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId]);
  typeCheck(rows.length===1895 && new Set(rows.map(r=>r.heroId)).size===265 && rows.every(r=>r.referenceKind==='JOB_LEVEL_SKILL_ACQUISITION' && r.sourceField==='ConfigDataJobLevelInfo.GotSkill_ID' && r.endpointNamespace==='ConfigDataSkillInfo.ID') && costHash(JSON.stringify(tuples))==='100e70a9b89829a59c14d2eb5222e0f0e01a83264ae1e8cc03a7fe24337efe45','FINAL_CLOSURE_RELATION','Final TypeText approved relation coverage mismatch');
  const direct=new Map(owner.records.map(r=>[r.skillId,r]));const refs=new Set();const approved=new Set(rows.map(r=>r.skillId));const external=new Set();let valid=owner.records.length===661 && direct.size===661 && owner.reused.length===162 && approved.size===675;
  const externalOwners=new Map([[hero15TypeCanonicalPath,types],['canonical/hero-16-ordinary-skills.v1.json',hero16]]);
  for(const r of owner.reused){if(refs.has(r.skillId)){valid=false;continue;}refs.add(r.skillId);const parts=r.ownerReference?.match(/^(.*)#\/records\/(\d+)\/(TypeText|typeText)$/);if(!parts){valid=false;continue;}const [,path,offset,field]=parts;const doc=path===acquiredTypeOwner?owner:externalOwners.get(path);const target=doc?.records[Number(offset)];if(!target || target.skillId!==r.skillId || typeof target[field]!=='string' || (path===acquiredTypeOwner && (field!=='TypeText' || Number(offset)>=529)) || (path===hero15TypeCanonicalPath && field!=='typeText') || (path==='canonical/hero-16-ordinary-skills.v1.json' && field!=='TypeText'))valid=false;if(path!==acquiredTypeOwner){external.add(r.skillId);if(direct.has(r.skillId))valid=false;}}
  const all=new Set([...direct.keys(),...external]);valid &&= external.size===14 && all.size===675 && [...all].every(id=>approved.has(id)) && [...refs].every(id=>approved.has(id));
  typeCheck(valid,'FINAL_CLOSURE_OWNER','Final TypeText approved ownership coverage mismatch');
}
const typeFinalScope = "NORMAL job-level acquired ordinary TypeText pilot and four 65 Hero batches";
const typeFinalProof = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-job-level-skill-types-final65.v1.json";
const typeFinalFacts = new Map([[5003, 1768, "被动"], [5004, 1769, "被动"], [5005, 1770, "被动"], [5007, 1772, "被动"], [5008, 1773, "被动"], [5009, 1774, "被动"], [5013, 1777, "被动"], [5016, 1780, "被动"], [5020, 1783, "被动"], [5024, 1787, "被动"], [5028, 1791, "被动"], [5098, 1794, "被动"], [5100, 1795, "物理伤害"], [6003, 1799, "支援"], [6007, 1803, "被动"], [6008, 1804, "被动"], [10101, 1806, "物理伤害"], [10103, 1808, "物理伤害"], [10104, 1809, "被动"], [10105, 1810, "被动"], [10116, 1818, "被动"], [10201, 1821, "物理伤害"], [10203, 1823, "被动"], [10204, 1824, "被动"], [10205, 1825, "物理伤害"], [10206, 1826, "物理伤害"], [10208, 1829, "物理伤害"], [10209, 1830, "被动"], [10210, 1831, "被动"], [10214, 2099, "被动"], [10218, 1835, "物理伤害"], [10223, 1838, "物理伤害"], [10225, 1840, "主动"], [10301, 1841, "物理伤害"], [10302, 1843, "物理伤害"], [10303, 1844, "被动"], [10304, 1845, "被动"], [10305, 1846, "被动"], [10311, 1852, "物理伤害"], [10314, 1853, "被动"], [10321, 1855, "物理伤害"], [10326, 1859, "物理伤害"], [10328, 1860, "支援"], [10401, 1862, "物理伤害"], [10403, 1864, "物理伤害"], [10404, 1865, "物理伤害"], [10406, 1867, "被动"], [10410, 1871, "被动"], [10415, 1874, "物理伤害"], [10418, 1876, "被动"], [10501, 1879, "物理伤害"], [10601, 1884, "物理伤害"], [10602, 1885, "物理伤害"], [10604, 1887, "物理伤害"], [10701, 1890, "魔法伤害"], [10703, 1892, "魔法伤害"], [10704, 1893, "魔法伤害"], [10705, 1894, "魔法伤害"], [10706, 1895, "魔法伤害"], [10707, 1896, "魔法伤害"], [10708, 1897, "魔法伤害"], [10709, 1898, "魔法伤害"], [10711, 1900, "魔法伤害"], [10713, 1902, "魔法伤害"], [10715, 1904, "魔法伤害"], [10716, 1905, "魔法伤害"], [10717, 1907, "魔法伤害"], [10802, 1914, "治疗"], [10803, 1915, "支援"], [10808, 1923, "魔法伤害"], [10811, 1926, "魔法伤害"], [10813, 1929, "魔法伤害"], [10819, 1935, "支援"], [10829, 1942, "被动"], [10838, 1947, "被动"], [10841, 1949, "魔法伤害"], [10842, 1950, "魔法伤害"], [11701, 1951, "物理伤害"], [11703, 1953, "被动"], [11704, 1954, "物理伤害"], [11706, 1956, "被动"], [11711, 1960, "物理伤害"], [11719, 1963, "物理伤害"], [11720, 1964, "被动"], [11723, 1965, "被动"], [11728, 1969, "魔法伤害"], [11739, 1981, "物理伤害"], [11746, 1988, "魔法伤害"], [11750, 1992, "魔法伤害"], [11788, 2030, "被动"], [11791, 2033, "魔法伤害"], [12010, 2052, "被动"], [12046, 2089, "魔法伤害"], [12048, 2091, "被动"], [12068, 2112, "物理伤害"], [12081, 2129, "被动"], [12090, 2139, "被动"], [12102, 2154, "魔法伤害"], [12217, 2297, "治疗"], [12492, 2684, "物理伤害"], [12618, 2838, "被动"], [12619, 2841, "被动"], [12629, 2851, "物理伤害"], [12630, 2852, "物理伤害"], [12633, 2855, "主动"], [12639, 2863, "被动"], [12640, 2864, "物理伤害"], [12641, 2865, "主动"], [12644, 2868, "主动"], [12645, 2869, "物理伤害"], [12647, 2872, "支援"], [12648, 2873, "支援"], [12651, 2876, "物理伤害"], [12653, 2878, "被动"], [12656, 2881, "主动"], [12657, 2882, "物理伤害"], [12659, 2884, "召唤"], [12661, 2891, "超绝强化"], [12669, 2904, "魔法伤害"], [12670, 2905, "主动"], [12672, 2908, "超绝强化"], [12674, 2911, "主动"], [12675, 2912, "物理伤害"], [12678, 2919, "物理伤害"], [12679, 2920, "物理伤害"], [12681, 2922, "被动"], [12682, 2923, "物理伤害"], [12683, 2925, "物理伤害"], [12685, 2927, "魔法伤害"], [12687, 2929, "被动"], [12688, 2931, "魔法伤害"], [12691, 2934, "支援"], [12692, 2935, "魔法伤害"], [12694, 2938, "主动"], [12695, 2942, "魔法伤害"], [12697, 2947, "主动"], [12698, 2948, "物理伤害"], [12978, 2952, "支援"], [12979, 2954, "魔法伤害"], [12980, 2955, "魔法伤害"], [12982, 2957, "支援"], [12983, 2958, "主动"], [12986, 2964, "物理伤害"], [12987, 2965, "物理伤害"], [12989, 2967, "主动"], [12991, 2973, "主动"], [12995, 2977, "主动"], [12996, 2978, "物理伤害"], [12998, 2980, "主动"], [12999, 2982, "物理伤害"], [13000, 2983, "物理伤害"], [13001, 2984, "物理伤害"], [13004, 2988, "物理伤害"], [13005, 2989, "物理伤害"], [13009, 2993, "被动"], [13010, 2994, "被动"], [13011, 2996, "支援"], [13012, 2997, "超绝强化"], [13014, 3001, "被动"], [13015, 3002, "物理伤害"], [13016, 3003, "物理伤害"], [13020, 3007, "主动"], [13021, 3008, "物理伤害"], [13023, 3012, "主动"], [13024, 3014, "主动"], [13025, 3023, "物理伤害"], [13029, 3030, "主动"], [13030, 3031, "物理伤害"], [13032, 3033, "主动"], [13033, 3034, "物理伤害"], [13035, 3036, "主动"], [13036, 3037, "物理伤害"], [13040, 3041, "被动"], [13041, 3042, "物理伤害"], [13043, 3044, "物理伤害"], [13044, 3045, "变身"], [13049, 3067, "魔法伤害"], [13054, 3075, "变身"], [13055, 3076, "物理伤害"], [13060, 3081, "被动"], [13061, 3082, "物理伤害"], [13063, 3084, "被动"], [13064, 3085, "物理伤害"], [13067, 3089, "主动"], [13068, 3091, "魔法伤害"], [13069, 3093, "超绝强化"], [13071, 3099, "主动"], [13072, 3100, "主动"], [13073, 3101, "物理伤害"], [13075, 3104, "主动"], [13076, 3105, "物理伤害"], [13080, 3109, "主动"], [13081, 3110, "被动"], [13086, 3121, "被动"], [13087, 3123, "物理伤害"], [13091, 3128, "物理伤害"], [13096, 3138, "主动"], [13102, 3149, "物理伤害"], [13104, 3151, "主动"], [13108, 3157, "支援"], [13110, 3160, "魔法伤害"], [13112, 3162, "主动"], [13113, 3166, "物理伤害"], [13114, 3167, "超绝强化"], [13116, 3170, "主动"], [13117, 3171, "被动"], [13122, 3178, "主动"], [13123, 3180, "物理伤害"], [13124, 3181, "超绝强化"], [13127, 3186, "主动"], [13129, 3190, "主动"], [13130, 3193, "魔法伤害"], [13133, 3197, "物理伤害"], [13135, 3200, "物理伤害"], [13136, 3202, "物理伤害"], [13139, 3207, "物理伤害"], [13140, 3208, "物理伤害"], [13145, 3220, "魔法伤害"], [13147, 3222, "主动"], [13148, 3223, "物理伤害"], [13153, 3229, "主动"], [13154, 3230, "主动"], [13156, 3232, "治疗"], [13159, 3236, "治疗"], [13160, 3237, "支援"], [13162, 3240, "主动"], [13163, 3241, "被动"], [13164, 3242, "物理伤害"], [13167, 3245, "被动"], [13170, 3249, "主动"], [13173, 3262, "主动"], [13179, 3271, "物理伤害"]].map(([id,index,value])=>[id,[index,value]]));
const typeFinalRefs = [{"skillId": 5013, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/43/TypeText"}, {"skillId": 10410, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/84/TypeText"}, {"skillId": 10415, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/397/TypeText"}, {"skillId": 10602, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/90/TypeText"}, {"skillId": 10711, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/399/TypeText"}, {"skillId": 11746, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/150/TypeText"}, {"skillId": 12010, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/206/TypeText"}, {"skillId": 12492, "ownerReference": "canonical/ordinary-acquired-skill-types-internal.v1.json#/records/464/TypeText"}];
export function validateFinalTypeAcquisitions(acquisitions, endpoints, bindings = FINAL_ENDPOINTS) {
  const rows = acquisitions.records.filter(row => FINAL_HEROES.includes(row.heroId));
  typeCheck(rows.length === 421 && rows.every(row => row.referenceKind === 'JOB_LEVEL_SKILL_ACQUISITION' && row.sourceField === 'ConfigDataJobLevelInfo.GotSkill_ID' && row.endpointNamespace === 'ConfigDataSkillInfo.ID') && costHash(JSON.stringify(rows.map(r=>[r.heroId,r.skillId,r.jobConnectionId,r.jobId,r.jobLevelId]))) === '5f61a876f2ee57d0378a629260a4b07e71ff30d3b9801473836f294582768a03', 'FINAL_RELATION', 'Approved Final65 TypeText acquisition projection mismatch');
  for (const [i,row] of rows.entries()) {
    const [file,ordinal] = bindings[i]; const endpoint = endpoints[file]?.skills?.[ordinal];
    typeCheck(row.provenance?.endpoint === `${FINAL_FILES[file]}#/skills/${ordinal}/ID` && endpoint?.ID === row.skillId && endpoint.recordIndex === typeFinalFacts.get(row.skillId)?.[0], 'FINAL_ENDPOINT', 'Final65 TypeText acquisition endpoint mismatch');
  }
}
async function validateFinalTypes(root, owner, ownerBytes, prior, inputs) {
  typeCheck(owner?.scope === typeFinalScope,'FINAL_SCOPE','Final65 TypeText owner scope mismatch');
  const {value:proof,bytes} = await readAcquiredType(root,typeFinalProof,'proof').catch(error=>{throw new Error(error.message.replace('[ACQUIRED_TYPE_LOAD] TypeText proof','[ACQUIRED_TYPE_FINAL_LOAD] Final65 TypeText proof'));});
  typeCheck(hasCostKeys(owner,['schemaVersion','scope','records','reused']) && owner.schemaVersion === 1 && Array.isArray(owner.records) && Array.isArray(owner.reused) && owner.records.slice(529).every(r=>hasCostKeys(r,['skillId','TypeText','provenance'])),'FINAL_SCHEMA','Final65 TypeText owner schema mismatch');
  typeCheck(hasCostKeys(proof,['schemaVersion','source','records']) && proof.schemaVersion === 1 && Array.isArray(proof.records) && proof.records.every(r=>hasCostKeys(r,['sourceRecordIndex','fieldLocator','rawRecord']) && hasCostKeys(r.rawRecord,['ID','TypeText'])),'FINAL_SCHEMA','Final65 TypeText proof schema mismatch');
  typeCheck(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),'FINAL_SOURCE','Frozen Final65 TypeText source pin mismatch');
  const endpoints=await Promise.all(FINAL_FILES.map(path=>readJson(root,path)));
  validateFinalTypeAcquisitions(inputs.acquisitions,endpoints);
  const docs=[inputs.types,inputs.hero16,prior]; const old=new Set(docs.flatMap(doc=>doc.records.map(r=>r.skillId)));
  for(const r of owner.records.slice(529)) typeCheck(!old.has(r.skillId),'FINAL_OWNER_CONFLICT',`Existing TypeText owner for ${r.skillId}`);
  typeCheck(isDeepStrictEqual(owner.reused.slice(154),typeFinalRefs) && new Set(owner.reused.map(r=>r.skillId)).size===owner.reused.length,'FINAL_REUSE','Final65 TypeText reused references mismatch');
  let checkedReuse = 0;
  for(const r of owner.reused) { if(!typeFinalFacts.has(r.skillId)) continue; checkedReuse++;
    const [path,fragment]=r.ownerReference.split('#/records/'); const [offset,field]=fragment.split('/');
    const doc=path===acquiredTypeOwner?prior:path===hero15TypeCanonicalPath?inputs.types:path==='canonical/hero-16-ordinary-skills.v1.json'?inputs.hero16:null;
    const row=doc?.records[Number(offset)]; typeCheck(row?.skillId===r.skillId && row[field]===typeFinalFacts.get(r.skillId)[1] && (path!==acquiredTypeOwner || Number(offset)<529),'FINAL_REUSE','Final65 TypeText reused references mismatch');
  }
  typeCheck(checkedReuse === 100,'FINAL_REUSE','Final65 TypeText reused references mismatch');
  const ids=[...typeFinalFacts.keys()].filter(id=>!old.has(id));
  typeCheck(isDeepStrictEqual(owner.records.slice(529).map(r=>r.skillId),ids),'FINAL_SET','Final65 TypeText owner ID set or order mismatch');
  typeCheck(isDeepStrictEqual(proof.records.map(r=>r.rawRecord.ID),ids),'FINAL_SET','Final65 TypeText proof ID set or order mismatch');
  for(const row of proof.records) {const id=row.rawRecord.ID,[index,value]=typeFinalFacts.get(id); typeCheck(row.sourceRecordIndex===index && row.fieldLocator===`/${index}/TypeText`,'FINAL_LOCATOR',`Physical TypeText locator mismatch for ${id}`);typeCheck(row.rawRecord.TypeText===value,'FINAL_VALUE',`Frozen TypeText mismatch for ${id}`);}
  typeCheck(costHash(JSON.stringify(proof.records))==='e563c12eaff45a902d578b5442551b70728daddddb678f901e9c98b4cc66907a','FINAL_VALUE','Ordered Final65 TypeText proof records digest mismatch');
  for(const [i,row] of owner.records.slice(529).entries()){typeCheck(row.TypeText===proof.records[i].rawRecord.TypeText,'FINAL_CANONICAL',`Canonical TypeText mismatch for ${row.skillId}`);typeCheck(row.provenance===`${typeFinalProof}#/records/${i}/rawRecord`,'FINAL_CANONICAL',`TypeText proof pointer mismatch for ${row.skillId}`);}
  validateTypeClosure(inputs.acquisitions,owner,inputs.types,inputs.hero16);
  typeCheck(costHash(bytes)==='517100655a9a51d1f9616f92a2cc095de17ca524ea65c3313db5bf9ebbdf68cf','FINAL_BYTES','Final65 TypeText proof bytes mismatch');
  typeCheck(costHash(ownerBytes)==='a68f853fd6785f62bc3fd7df2d50902b97e33cc744f947c56d1f15b536227e3b','FINAL_BYTES','Final65 TypeText owner bytes mismatch');
}

const stage2TypeOwner = 'canonical/awakening-stage2-skill-types-internal.v1.json';
const stage2TypeProof = 'evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-3-7.v1.json';
const stage2EndpointPaths = [
  'evidence/source/awakening/hero-awakening-references-1-3-5-6-7.v1.json',
  'evidence/source/awakening/hero-awakening-references-pilot-4-19-44.v1.json',
];
// Hero order is independent of both proof file order and SkillInfo array order.
const stage2Facts = [
  { heroId: 3, file: 0, ordinal: 1, awakenIndex: 1, skillId: 12300, skillIndex: 2426, literal: '主动' },
  { heroId: 4, file: 1, ordinal: 0, awakenIndex: 2, skillId: 12155, skillIndex: 2218, literal: '支援' },
  { heroId: 5, file: 0, ordinal: 2, awakenIndex: 3, skillId: 12078, skillIndex: 2125, literal: '魔法伤害' },
  { heroId: 6, file: 0, ordinal: 3, awakenIndex: 4, skillId: 12079, skillIndex: 2126, literal: '物理伤害' },
  { heroId: 7, file: 0, ordinal: 4, awakenIndex: 5, skillId: 12263, skillIndex: 2371, literal: '超绝强化' },
];

function stage2Check(condition, code, message) {
  if (!condition) throw new Error(`[AWAKEN_STAGE2_TYPE_${code}] ${message}`);
}

async function readStage2Type(root, path, role) {
  let bytes;
  try {
    bytes = await readFile(resolve(root, path));
  } catch (error) {
    stage2Check(error.code !== 'ENOENT', 'LOAD', `Stage2 TypeText ${role} file missing`);
    throw error;
  }
  try {
    return { bytes, value: JSON.parse(bytes.toString('utf8')) };
  } catch {
    throw new Error(`[AWAKEN_STAGE2_TYPE_LOAD] Stage2 TypeText ${role} JSON invalid`);
  }
}

const stage2RelationError = 'Approved Stage2 TypeText relation mismatch';
const stage2EndpointError = 'Stage2 TypeText endpoint mismatch';

export function validateStage2TypeRelations(references) {
  stage2Check(Array.isArray(references?.records), 'RELATION', stage2RelationError);
  const rows = stage2Facts.map(({ heroId, skillId }) => {
    const matches = references.records.filter(row => row?.heroId === heroId);
    const row = matches[0];
    const ref = row?.stage2SkillReference;
    stage2Check(matches.length === 1 && row.awakenInfoId === heroId
      && row.awakeningSourceNamespace === 'ConfigDataAwakenInfo.ID'
      && ref?.sourceField === 'Level2SkillID' && ref.skillId === skillId
      && ref.endpointNamespace === 'ConfigDataSkillInfo.ID', 'RELATION', stage2RelationError);
    return row;
  });

  // Check all provenance against the two fixed paths before opening either file.
  return rows.map((row, i) => {
    const { file, ordinal } = stage2Facts[i];
    const base = `${stage2EndpointPaths[file]}#/heroes/${ordinal}`;
    const ref = row.stage2SkillReference;
    stage2Check(row.evidenceProvenance === `${base}/awakenInfo`
      && ref.evidenceProvenance === `${base}/awakenInfo/fields/Level2SkillID`
      && ref.endpointProvenance === `${base}/skillEndpoint`, 'ENDPOINT', stage2EndpointError);
    return [row.heroId, row.awakenInfoId, ref.sourceField, ref.skillId, ref.endpointNamespace,
      ref.evidenceProvenance, ref.endpointProvenance];
  });
}

export function validateStage2TypeEndpoints(tuples, endpoints) {
  for (const { heroId, file, ordinal, awakenIndex, skillId, skillIndex } of stage2Facts) {
    const heroes = endpoints?.[file]?.heroes;
    const endpoint = heroes?.[ordinal];
    stage2Check(Array.isArray(heroes) && endpoint?.heroId === heroId
      && endpoint.awakenInfo?.sourceArrayIndex === awakenIndex
      && endpoint.awakenInfo.fields?.ID === heroId && endpoint.awakenInfo.fields.Level2SkillID === skillId
      && endpoint.skillEndpoint?.ID === skillId && endpoint.skillEndpoint.sourceArrayIndex === skillIndex,
    'ENDPOINT', stage2EndpointError);
  }
  stage2Check(costHash(JSON.stringify(tuples)) === 'e4fc3fe2f284f7d622803dfb541459d721ea95ee4b988e7f2efa493f71037047',
    'RELATION', stage2RelationError);
}

async function validateStage2Pilot(root, references, types, hero16, acquiredTypes, owner, ownerBytes) {
  const { value: proof, bytes: proofBytes } = await readStage2Type(root, stage2TypeProof, 'proof');
  stage2Check(owner?.scope === 'NORMAL stage2 awakening skill TypeText pilot, Heroes 3–7',
    'SCOPE', 'Stage2 TypeText owner scope mismatch');
  stage2Check(hasCostKeys(owner, ['schemaVersion', 'scope', 'records']) && owner.schemaVersion === 1
    && Array.isArray(owner.records) && owner.records.every(row => hasCostKeys(row, ['skillId', 'TypeText', 'provenance'])),
  'SCHEMA', 'Stage2 TypeText owner schema mismatch');
  stage2Check(hasCostKeys(proof, ['schemaVersion', 'source', 'records']) && proof.schemaVersion === 1
    && Array.isArray(proof.records) && proof.records.every(row =>
      hasCostKeys(row, ['heroId', 'sourceRecordIndex', 'fieldLocator', 'rawRecord'])
      && hasCostKeys(row.rawRecord, ['ID', 'TypeText'])),
  'SCHEMA', 'Stage2 TypeText proof schema mismatch');
  stage2Check(isDeepStrictEqual(proof.source, {
    repository: sourcePin.repository, ref: sourcePin.commit, path: sourcePin.path,
    bytes: sourcePin.sizeBytes, sha256: sourcePin.sha256, gitBlob: sourcePin.gitBlobSha1,
  }), 'SOURCE', 'Frozen Stage2 TypeText source pin mismatch');

  const tuples = validateStage2TypeRelations(references);
  const endpoints = await Promise.all(stage2EndpointPaths.map(path => readJson(root, path)))
    .catch(error => { throw new Error(`[AWAKEN_STAGE2_TYPE_ENDPOINT] ${stage2EndpointError}`, { cause: error }); });
  validateStage2TypeEndpoints(tuples, endpoints);
  const owned = new Set([types, hero16, acquiredTypes].flatMap(doc => doc.records.map(row => row.skillId)));
  for (const { skillId } of owner.records) {
    stage2Check(!owned.has(skillId), 'OWNERSHIP', `Existing TypeText owner for ${skillId}`);
  }
  stage2Check(isDeepStrictEqual(owner.records.map(row => row.skillId), stage2Facts.map(row => row.skillId)),
    'SET', 'Stage2 TypeText owner ID set or order mismatch');
  stage2Check(isDeepStrictEqual(proof.records.map(row => [row.heroId, row.rawRecord.ID]),
    stage2Facts.map(row => [row.heroId, row.skillId])), 'SET', 'Stage2 TypeText proof Hero or Skill set or order mismatch');
  for (const [i, row] of proof.records.entries()) {
    const { skillId, skillIndex, literal } = stage2Facts[i];
    stage2Check(row.sourceRecordIndex === skillIndex && row.fieldLocator === `/${skillIndex}/TypeText`,
      'LOCATOR', `Physical TypeText locator mismatch for ${skillId}`);
    stage2Check(row.rawRecord.TypeText === literal, 'VALUE', `Frozen TypeText mismatch for ${skillId}`);
  }
  stage2Check(costHash(JSON.stringify(proof.records)) === 'b66b6cbc16289a9a0a12d51950a70761ab177c4c665473cd64e4ba9a77e35817',
    'VALUE', 'Ordered Stage2 TypeText proof records digest mismatch');
  for (const [i, row] of owner.records.entries()) {
    stage2Check(row.TypeText === proof.records[i].rawRecord.TypeText,
      'CANONICAL', `Canonical TypeText mismatch for ${row.skillId}`);
    stage2Check(row.provenance === `${stage2TypeProof}#/records/${i}/rawRecord`,
      'CANONICAL', `Stage2 TypeText proof pointer mismatch for ${row.skillId}`);
  }
  stage2Check(costHash(proofBytes) === '84797582de6bcdf3bc895084b5c7ae3e7d9f6f98ea4b2834613be3e038ff53c6',
    'BYTES', 'Stage2 TypeText proof bytes mismatch');
  stage2Check(costHash(ownerBytes) === '28e87ee5463449940129e31c11372f2cf061532be9b89829682d1b61fbefe337',
    'BYTES', 'Stage2 TypeText owner bytes mismatch');
  return endpoints;
}


const firstStage2Scope = "NORMAL stage2 awakening skill TypeText pilot and first 65 additional Heroes";
const firstStage2Proof = "evidence/source/configdata/ConfigDataSkillInfo.records-normal-stage2-awakening-skill-types-first65.v1.json";
const firstStage2Paths = ["evidence/source/awakening/hero-awakening-references-1-3-5-6-7.v1.json","evidence/source/awakening/hero-awakening-references-8-18.v1.json","evidence/source/awakening/hero15-awakening-references.v1.json","evidence/source/awakening/hero-awakening-references-20-73.v1.json","evidence/source/awakening/hero-awakening-references-pilot-4-19-44.v1.json","evidence/source/awakening/hero-awakening-references-74-126.v1.json"];
const firstStage2Facts = [[1,1,"Level2SkillID",12064,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-1-3-5-6-7.v1.json#/heroes/0/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-1-3-5-6-7.v1.json#/heroes/0/skillEndpoint",0,2108,"召唤"],[8,8,"Level2SkillID",12119,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/0/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/0/skillEndpoint",6,2174,"魔法伤害"],[9,9,"Level2SkillID",12316,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/1/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/1/skillEndpoint",7,2442,"魔法伤害"],[10,10,"Level2SkillID",12109,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/2/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/2/skillEndpoint",8,2163,"物理伤害"],[11,11,"Level2SkillID",12346,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/3/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/3/skillEndpoint",9,2487,"物理伤害"],[12,12,"Level2SkillID",12398,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/4/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/4/skillEndpoint",10,2543,"物理伤害"],[13,13,"Level2SkillID",12111,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/5/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/5/skillEndpoint",11,2166,"魔法伤害"],[14,14,"Level2SkillID",12076,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/6/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/6/skillEndpoint",12,2123,"物理伤害"],[15,15,"Level2SkillID",12350,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero15-awakening-references.v1.json#sourceRecords/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero15-awakening-references.v1.json#sourceRecords/skillEndpoint/records/0",13,2492,"支援"],[16,16,"Level2SkillID",12286,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/7/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/7/skillEndpoint",14,2411,"物理伤害"],[17,17,"Level2SkillID",12209,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/8/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/8/skillEndpoint",15,2286,"召唤"],[18,18,"Level2SkillID",12131,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/9/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-8-18.v1.json#/heroes/9/skillEndpoint",16,2187,"支援"],[20,20,"Level2SkillID",12085,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/0/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/0/skillEndpoint",18,2133,"物理伤害"],[21,21,"Level2SkillID",12277,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/1/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/1/skillEndpoint",19,2396,"主动"],[25,25,"Level2SkillID",12154,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/5/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/5/skillEndpoint",23,2217,"物理伤害"],[26,26,"Level2SkillID",12054,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/6/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/6/skillEndpoint",24,2097,"支援"],[27,27,"Level2SkillID",12120,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/7/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/7/skillEndpoint",25,2175,"物理伤害"],[28,28,"Level2SkillID",12207,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/8/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/8/skillEndpoint",26,2283,"主动"],[29,29,"Level2SkillID",12370,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/9/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/9/skillEndpoint",27,2513,"支援"],[30,30,"Level2SkillID",12089,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/10/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/10/skillEndpoint",28,2138,"魔法伤害"],[31,31,"Level2SkillID",12334,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/11/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/11/skillEndpoint",29,2469,"治疗"],[32,32,"Level2SkillID",12264,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/12/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/12/skillEndpoint",30,2376,"主动"],[33,33,"Level2SkillID",12345,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/13/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/13/skillEndpoint",31,2486,"超绝强化"],[34,34,"Level2SkillID",12317,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/14/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/14/skillEndpoint",32,2445,"物理伤害"],[35,35,"Level2SkillID",12396,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/15/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/15/skillEndpoint",33,2541,"治疗"],[36,36,"Level2SkillID",12323,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/16/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/16/skillEndpoint",34,2453,"物理伤害"],[37,37,"Level2SkillID",12082,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/17/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/17/skillEndpoint",35,2130,"物理伤害"],[38,38,"Level2SkillID",12065,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/18/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/18/skillEndpoint",36,2109,"变身"],[39,39,"Level2SkillID",12161,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/19/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/19/skillEndpoint",37,2227,"物理伤害"],[40,40,"Level2SkillID",12397,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/20/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/20/skillEndpoint",38,2542,"物理伤害"],[44,44,"Level2SkillID",13152,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-pilot-4-19-44.v1.json#/heroes/2/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-pilot-4-19-44.v1.json#/heroes/2/skillEndpoint",42,3228,"物理伤害"],[49,49,"Level2SkillID",12371,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/27/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/27/skillEndpoint",47,2514,"物理伤害"],[51,51,"Level2SkillID",12212,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/28/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/28/skillEndpoint",49,2292,"魔法伤害"],[52,52,"Level2SkillID",12087,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/29/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/29/skillEndpoint",50,2135,"物理伤害"],[53,53,"Level2SkillID",12170,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/30/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/30/skillEndpoint",51,2238,"物理伤害"],[54,54,"Level2SkillID",12285,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/31/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/31/skillEndpoint",52,2410,"魔法伤害"],[55,55,"Level2SkillID",12086,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/32/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/32/skillEndpoint",53,2134,"主动"],[56,56,"Level2SkillID",12067,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/33/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/33/skillEndpoint",54,2111,"魔法伤害"],[57,57,"Level2SkillID",12083,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/34/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/34/skillEndpoint",55,2131,"主动"],[58,58,"Level2SkillID",12335,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/35/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/35/skillEndpoint",56,2470,"物理伤害"],[59,59,"Level2SkillID",12146,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/36/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/36/skillEndpoint",57,2207,"支援"],[60,60,"Level2SkillID",12159,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/37/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/37/skillEndpoint",58,2222,"主动"],[61,61,"Level2SkillID",12233,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/38/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/38/skillEndpoint",59,2323,"魔法伤害"],[62,62,"Level2SkillID",12274,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/39/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/39/skillEndpoint",60,2392,"物理伤害"],[63,63,"Level2SkillID",12130,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/40/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/40/skillEndpoint",61,2186,"物理伤害"],[64,64,"Level2SkillID",12208,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/41/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/41/skillEndpoint",62,2285,"支援"],[65,65,"Level2SkillID",12254,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/42/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/42/skillEndpoint",63,2356,"物理伤害"],[66,66,"Level2SkillID",12193,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/43/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/43/skillEndpoint",64,2264,"物理伤害"],[67,67,"Level2SkillID",12236,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/44/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/44/skillEndpoint",65,2331,"支援"],[69,69,"Level2SkillID",12077,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/45/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/45/skillEndpoint",67,2124,"支援"],[70,70,"Level2SkillID",12160,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/46/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/46/skillEndpoint",68,2226,"物理伤害"],[71,71,"Level2SkillID",12110,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/47/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/47/skillEndpoint",69,2165,"魔法伤害"],[72,72,"Level2SkillID",12336,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/48/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/48/skillEndpoint",70,2471,"物理伤害"],[73,73,"Level2SkillID",12235,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/49/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-20-73.v1.json#/heroes/49/skillEndpoint",71,2330,"物理伤害"],[74,74,"Level2SkillID",12256,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/0/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/0/skillEndpoint",72,2358,"治疗"],[75,75,"Level2SkillID",12171,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/1/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/1/skillEndpoint",73,2239,"魔法伤害"],[76,76,"Level2SkillID",12234,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/2/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/2/skillEndpoint",74,2324,"物理伤害"],[77,77,"Level2SkillID",12347,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/3/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/3/skillEndpoint",75,2488,"物理伤害"],[78,78,"Level2SkillID",12299,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/4/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/4/skillEndpoint",76,2425,"物理伤害"],[79,79,"Level2SkillID",12132,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/5/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/5/skillEndpoint",77,2188,"物理伤害"],[80,80,"Level2SkillID",12084,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/6/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/6/skillEndpoint",78,2132,"物理伤害"],[81,81,"Level2SkillID",12214,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/7/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/7/skillEndpoint",79,2294,"治疗"],[82,82,"Level2SkillID",12088,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/8/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/8/skillEndpoint",80,2136,"物理伤害"],[83,83,"Level2SkillID",12194,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/9/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/9/skillEndpoint",81,2265,"物理伤害"],[84,84,"Level2SkillID",12121,"ConfigDataSkillInfo.ID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/10/awakenInfo/fields/Level2SkillID","evidence/source/awakening/hero-awakening-references-74-126.v1.json#/heroes/10/skillEndpoint",82,2176,"魔法伤害"]];
const firstStage2Check = (condition, code, message) => { if (!condition) throw new Error(`[AWAKEN_STAGE2_TYPE_FIRST_${code}] ${message}`); };
export function validateFirstStage2Relations(references) {
 firstStage2Check(Array.isArray(references?.records), 'RELATION', 'Approved First65 Stage2 TypeText relation mismatch');
 const tuples=firstStage2Facts.map(f=>{const hits=references.records.filter(r=>r?.heroId===f[0]);const r=hits[0],v=r?.stage2SkillReference;
 firstStage2Check(hits.length===1 && r.awakenInfoId===f[1] && r.awakeningSourceNamespace==='ConfigDataAwakenInfo.ID' && v?.sourceField===f[2] && v?.skillId===f[3] && v?.endpointNamespace===f[4], 'RELATION','Approved First65 Stage2 TypeText relation mismatch'); return [r.heroId,r.awakenInfoId,v.sourceField,v.skillId,v.endpointNamespace,v.evidenceProvenance,v.endpointProvenance,r.evidenceProvenance];});
 for(const [i,row] of tuples.entries()){const f=firstStage2Facts[i];firstStage2Check(row[5]===f[5] && row[6]===f[6] && row[7]===f[5].replace('/fields/Level2SkillID','') && firstStage2Paths.includes(f[6].split('#')[0]),'ENDPOINT','First65 Stage2 TypeText endpoint mismatch');} return tuples;
}
export function validateFirstStage2Endpoints(tuples, endpoints) {
 for(const f of firstStage2Facts){const [path,pointer]=f[6].split('#');const d=endpoints[firstStage2Paths.indexOf(path)];let info,endpoint;
 if(f[0]===15){info=d?.sourceRecords?.awakenInfo;const a=d?.sourceRecords?.skillEndpoint?.records?.[0];endpoint={ID:a?.fields?.ID,sourceArrayIndex:a?.sourceArrayIndex};}
 else {const n=Number(pointer.split('/')[2]);const row=d?.heroes?.[n];firstStage2Check(row?.heroId===f[0],'ENDPOINT','First65 Stage2 TypeText endpoint mismatch');info=row?.awakenInfo;endpoint=row?.skillEndpoint;}
 firstStage2Check(info?.sourceArrayIndex===f[7] && info?.fields?.ID===f[1] && info?.fields?.Level2SkillID===f[3] && endpoint?.ID===f[3] && endpoint?.sourceArrayIndex===f[8],'ENDPOINT','First65 Stage2 TypeText endpoint mismatch');}
 firstStage2Check(costHash(JSON.stringify(tuples.map(r=>r.slice(0,7))))==="3ea8a963e2b400d626cf3fa57774e93284c59be3c3247cee02e7f92e1c76a89b",'RELATION','Approved First65 Stage2 TypeText relation mismatch');
}
async function validateStage2Types(root, references, types, hero16, acquiredTypes) {
 const {value:full,bytes:fullBytes}=await readStage2Type(root,stage2TypeOwner,'owner');
 const expanded=full?.scope===firstStage2Scope && Array.isArray(full.records);
 const old=expanded?Object.fromEntries(Object.entries(full).filter(([k])=>['schemaVersion','scope','records'].includes(k)).map(([k,v])=>[k,k==='scope'?'NORMAL stage2 awakening skill TypeText pilot, Heroes 3–7':k==='records'?v.slice(0,5):v])):full;
 const endpoints=await validateStage2Pilot(root,references,types,hero16,acquiredTypes,old,expanded?Buffer.from(JSON.stringify(old,null,2)+'\n'):fullBytes);
 firstStage2Check(expanded,'SCOPE','First65 Stage2 TypeText owner scope mismatch');
 let bytes;try{bytes=await readFile(resolve(root,firstStage2Proof));}catch(e){if(e.code==='ENOENT')throw new Error('[AWAKEN_STAGE2_TYPE_FIRST_LOAD] First65 Stage2 TypeText proof file missing');throw e;}
 let proof;try{proof=JSON.parse(bytes.toString('utf8'));}catch{throw new Error('[AWAKEN_STAGE2_TYPE_FIRST_LOAD] First65 Stage2 TypeText proof JSON invalid');}
 firstStage2Check(hasCostKeys(full,['schemaVersion','scope','records']) && full.schemaVersion===1 && full.records.slice(5).every(r=>hasCostKeys(r,['skillId','TypeText','provenance'])),'SCHEMA','First65 Stage2 TypeText owner schema mismatch');
 firstStage2Check(hasCostKeys(proof,['schemaVersion','source','records']) && proof.schemaVersion===1 && Array.isArray(proof.records) && proof.records.every(r=>hasCostKeys(r,['heroId','sourceRecordIndex','fieldLocator','rawRecord']) && hasCostKeys(r.rawRecord,['ID','TypeText'])),'SCHEMA','First65 Stage2 TypeText proof schema mismatch');
 firstStage2Check(isDeepStrictEqual(proof.source,{repository:sourcePin.repository,ref:sourcePin.commit,path:sourcePin.path,bytes:sourcePin.sizeBytes,sha256:sourcePin.sha256,gitBlob:sourcePin.gitBlobSha1}),'SOURCE','Frozen First65 Stage2 TypeText source pin mismatch');
 const tuples=validateFirstStage2Relations(references); const loaded=await Promise.all(firstStage2Paths.map(async path=>{let idx=stage2EndpointPaths.indexOf(path);if(idx>=0)return endpoints[idx];try{return await readJson(root,path);}catch{throw new Error('[AWAKEN_STAGE2_TYPE_FIRST_ENDPOINT] First65 Stage2 TypeText endpoint mismatch');}}));validateFirstStage2Endpoints(tuples,loaded);
 const owned=new Set([types,hero16,acquiredTypes,old].flatMap(d=>d.records.map(r=>r.skillId)));for(const r of full.records.slice(5))firstStage2Check(!owned.has(r.skillId),'OWNERSHIP',`Existing TypeText owner for ${r.skillId}`);
 firstStage2Check(isDeepStrictEqual(full.records.slice(5).map(r=>r.skillId),firstStage2Facts.map(f=>f[3])),'SET','First65 Stage2 TypeText owner ID set or order mismatch');
 firstStage2Check(isDeepStrictEqual(proof.records.map(r=>[r.heroId,r.rawRecord.ID]),firstStage2Facts.map(f=>[f[0],f[3]])),'SET','First65 Stage2 TypeText proof Hero or Skill set or order mismatch');
 for(const [i,r] of proof.records.entries()){const f=firstStage2Facts[i];firstStage2Check(r.sourceRecordIndex===f[8] && r.fieldLocator===`/${f[8]}/TypeText`,'LOCATOR',`Physical TypeText locator mismatch for ${f[3]}`);firstStage2Check(r.rawRecord.TypeText===f[9],'VALUE',`Frozen TypeText mismatch for ${f[3]}`);}
 firstStage2Check(costHash(JSON.stringify(proof.records))==="6498b5b2de769bb497b73d7807b910e302d605b46a652acc12b56e97b28b97cc",'VALUE','Ordered First65 Stage2 TypeText proof records digest mismatch');
 for(const [i,r] of full.records.slice(5).entries()){firstStage2Check(r.TypeText===proof.records[i].rawRecord.TypeText,'CANONICAL',`Canonical TypeText mismatch for ${r.skillId}`);firstStage2Check(r.provenance===`${firstStage2Proof}#/records/${i}/rawRecord`,'CANONICAL',`Stage2 TypeText proof pointer mismatch for ${r.skillId}`);}
 firstStage2Check(costHash(bytes)==="77bfae458fcf474ca9193c25a172ca465fb186f93cc08cbf7e02df1c8c85a717",'BYTES','First65 Stage2 TypeText proof bytes mismatch');firstStage2Check(costHash(fullBytes)==="1217e2cb1b6efe2d1f41585b280fff3fad37272257d07027d1c3cfddef2e0361",'BYTES','First65 Stage2 TypeText owner bytes mismatch');
}

export async function validateSkillIdentities(root = process.cwd()) {
  const [evidence, soldierEvidence, canonical, talent, hero15Evidence, hero15GeneralEvidence, hero15FetterEvidence, hero15FetterReferenceEvidence, hero15FetterReferenceCanonical, hero15AwakeningEvidence, awakeningReferences, hero15HeartFetterSkillEvidence, heartFetterRawDetails, hero15HeartFetterLv10SkillEvidence, heartFetterRawConditions, centralSkillEvidence] = await Promise.all([
    readJson(root, evidencePath), readJson(root, soldierEvidencePath), readJson(root, canonicalPath), readJson(root, talentPath), readJson(root, hero15EvidencePath), readJson(root, hero15GeneralEvidencePath),
    readJson(root, hero15FetterEvidencePath), readJson(root, hero15FetterReferenceEvidencePath), readJson(root, hero15FetterReferenceCanonicalPath), readJson(root, hero15AwakeningEvidencePath), readJson(root, 'canonical/hero-awakening-references.v1.json'), readJson(root, hero15HeartFetterSkillEvidencePath), readJson(root, 'canonical/hero-heart-fetter-raw-details.v1.json'), readJson(root, hero15HeartFetterLv10SkillEvidencePath), readJson(root, 'evidence/source/bonds/hero15-heart-fetter-raw-conditions.v1.json'), readJson(root, centralSkillEvidencePath),
  ]);
  exactKeys(evidence, ['schemaVersion', 'responsibility', 'scope', 'source', 'extraction', 'records', 'claimEvidence', 'fieldMeaningContract', 'interpretation', 'canonical', 'generated', 'productionRuntimeDependency'], 'Evidence');
  check(evidence.schemaVersion === 1 && evidence.responsibility === 'skill-identity-and-source-detail', 'EVIDENCE', 'Evidence owner identity drift');
  exactKeys(evidence.scope, ['sourceScope', 'skillIds', 'claim', 'outOfScope'], 'Evidence scope');
  check(evidence.scope.sourceScope === 'CN ConfigData snapshot 2026-09-02'
    && isDeepStrictEqual(evidence.scope.skillIds, expectedIds)
    && evidence.scope.claim === 'The pinned ConfigData SkillInfo source has these native Skill IDs, Chinese Name strings, and Chinese Desc strings.'
    && isDeepStrictEqual(evidence.scope.outOfScope, ['Korean Skill localization', 'structured combat/effect rules', 'PassiveBuffs_ID endpoint semantics', 'Skill acquisition', 'Hero or Job ownership', 'icon asset existence or meaning']),
  'SCOPE', 'Evidence scope or limitations drift');
  exactKeys(evidence.source, Object.keys(sourcePin), 'Evidence source pin');
  check(isDeepStrictEqual(evidence.source, sourcePin), 'SOURCE_PIN', 'Source commit, blob, checksum, index, or record locators drift');
  exactKeys(evidence.extraction, ['selection', 'rawSourceDownloadedAtPinnedCommit', 'blobAndSha256Verified', 'sourceIndexIdToRecordIndexVerified'], 'Extraction');
  check(evidence.extraction.selection === 'Select top-level array records only when numeric source-native ID equals one of the declared skillIds; preserve only the exact raw ID, Name, and Desc fields used by admitted claims. Other source fields are intentionally excluded.'
    && evidence.extraction.rawSourceDownloadedAtPinnedCommit === true
    && evidence.extraction.blobAndSha256Verified === true
    && evidence.extraction.sourceIndexIdToRecordIndexVerified === true, 'EXTRACTION', 'Extraction statement drift');
  check(Array.isArray(evidence.records) && evidence.records.length === expected.length, 'SOURCE_RECORDS', 'Evidence must contain exactly eight selected source records');
  const evidenceIds = [];
  for (let i = 0; i < expected.length; i += 1) {
    const [id, index, name, description] = expected[i];
    const record = evidence.records[i];
    exactKeys(record, ['sourceRecordIndex', 'sourceRecordLocator', 'rawRecord'], `Evidence record ${id}`);
    exactKeys(record.rawRecord, ['ID', 'Name', 'Desc'], `Raw SkillInfo record ${id}`);
    check(record.sourceRecordIndex === index && record.sourceRecordLocator === `${sourcePin.path}#ID=${id}`
      && record.rawRecord.ID === id && typeof record.rawRecord.ID === 'number'
      && record.rawRecord.Name === name && typeof record.rawRecord.Name === 'string'
      && record.rawRecord.Desc === description && typeof record.rawRecord.Desc === 'string',
    'SOURCE_RECORDS', `Raw SkillInfo record ${id} differs from the directly checked pinned source slice`);
    evidenceIds.push(record.rawRecord.ID);
  }
  check(new Set(evidenceIds).size === evidenceIds.length, 'SOURCE_RECORDS', 'Duplicate source Skill ID');
  exactKeys(evidence.claimEvidence, ['sourceIdNameAndDescValues', 'fieldDisplayMeaning'], 'Claim evidence assessment');
  check(evidence.claimEvidence.sourceIdNameAndDescValues === 'A' && evidence.claimEvidence.fieldDisplayMeaning === 'B',
    'EVIDENCE_CLASS', 'Claim evidence class drift');
  const meaningContract = evidence.fieldMeaningContract;
  exactKeys(meaningContract, ['evidenceClass', 'repository', 'commit', 'path', 'gitBlobSha1', 'status', 'skillInfoFieldNumbers', 'supportedMeaning', 'limitation'], 'Field meaning contract');
  exactKeys(meaningContract.skillInfoFieldNumbers, ['ID', 'Name', 'Desc'], 'SkillInfo field numbers');
  check(meaningContract.evidenceClass === 'B'
    && meaningContract.repository === 'LuceatLuxVestra42/langrisser-future-guide'
    && meaningContract.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    && meaningContract.path === 'data/hero-skill-acquisition-stage4-4.v1.json'
    && meaningContract.gitBlobSha1 === 'afdabed9f82a401f50ed344e5ee4877bbc024f9c'
    && meaningContract.status === 'validated-review'
    && isDeepStrictEqual(meaningContract.skillInfoFieldNumbers, { ID: 2, Name: 3, Desc: 5 })
    && meaningContract.supportedMeaning === 'SkillInfo IDs are resolved to display metadata only after the explicit acquisition/reference edge has been established.'
    && meaningContract.limitation === 'This predecessor contract is review-scoped, does not establish combat mechanics, and its other candidate field numbers are not admitted here.',
  'FIELD_CONTRACT', 'Field meaning evidence pin or scope drift');
  exactKeys(evidence.interpretation, ['name', 'description'], 'Interpretation');
  check(evidence.interpretation.name === 'ConfigDataSkillInfo.Name is preserved as the source Chinese name string; no Korean translation or alias is asserted.'
    && evidence.interpretation.description === 'ConfigDataSkillInfo.Desc is preserved as an opaque source Chinese description string, including markup; no structured formula or independent mechanic claim is derived from its text.',
  'INTERPRETATION', 'Field meaning or limitation drift');
  check(evidence.canonical === false && evidence.generated === false && evidence.productionRuntimeDependency === false,
    'BOUNDARY', 'Evidence must remain non-canonical, non-generated, and outside runtime dependencies');


  // Four source-native Hero 15 Skill claims have independent evidence and a separate display/publication boundary.
  exactKeys(hero15Evidence, ['schemaVersion','responsibility','scope','source','extraction','records','claimEvidence','fieldMeaningContract','interpretation','canonical','generated','publicationApproval','productionRuntimeDependency'], 'Hero15 Evidence');
  check(hero15Evidence.schemaVersion === 1 && hero15Evidence.responsibility === 'skill-identity-and-source-detail', 'HERO15_EVIDENCE', 'Evidence owner drift');
  exactKeys(hero15Evidence.scope, ['sourceScope','skillIds','claim','outOfScope'], 'Hero15 Evidence Scope');
  check(hero15Evidence.scope.sourceScope === evidence.scope.sourceScope && isDeepStrictEqual(hero15Evidence.scope.skillIds, hero15ExpectedIds)
    && hero15Evidence.scope.claim === 'Four distinct Hero 15 SkillInfo IDs with exact Chinese Name/Desc source strings.'
    && isDeepStrictEqual(hero15Evidence.scope.outOfScope, [...evidence.scope.outOfScope,'Hero 15 Talent relation changes','Hero 15 Talent localization/publication']),
    'HERO15_SCOPE', 'Hero15 admission scope changed');
  exactKeys(hero15Evidence.source, Object.keys(hero15SourcePin), 'Hero15 Source Pin');
  check(isDeepStrictEqual(hero15Evidence.source,hero15SourcePin), 'HERO15_SOURCE_PIN','Source commit/blob/hash/index changed');
  exactKeys(hero15Evidence.extraction,['selection','verification','digestSha256RecomputedThisAdmission','indexIsLocatorOnly'],'Hero15 Extraction');
  check(hero15Evidence.extraction.selection === 'Read exact top-level array indices 307-310, preserving only ID/Name/Desc without markup changes.'
    && hero15Evidence.extraction.verification === 'Four pinned Git Blob records and array indices checked via GitHub API in task handoff.'
    && hero15Evidence.extraction.digestSha256RecomputedThisAdmission === false && hero15Evidence.extraction.indexIsLocatorOnly === true,
    'HERO15_EXTRACTION', 'Extraction or SHA-256 verification scope changed');
  check(Array.isArray(hero15Evidence.records) && hero15Evidence.records.length === 4,'HERO15_SOURCE_RECORDS','Expected exactly four original records');
  for (let i=0;i<hero15Expected.length;i+=1) {
    const [id,idx,name,desc] = hero15Expected[i], row=hero15Evidence.records[i];
    exactKeys(row,['sourceRecordIndex','sourceRecordLocator','rawRecord','fieldProvenance'],`Hero15 row ${id}`);
    exactKeys(row.rawRecord,['ID','Name','Desc'],`Hero15 raw ${id}`);
    exactKeys(row.fieldProvenance,['ID','Name','Desc'],`Hero15 provenance ${id}`);
    check(row.sourceRecordIndex === idx && row.sourceRecordLocator === `${sourcePin.path}#ID=${id}`
      && row.rawRecord.ID === id && row.rawRecord.Name === name && row.rawRecord.Desc === desc,
      'HERO15_SOURCE_RECORDS', `Original ID, index, Name or Desc changed: ${id}`);
    for(const field of ['ID','Name','Desc']) {
      check(row.fieldProvenance[field] === `${sourcePin.path}#arrayIndex=${idx}/${field}`,
        'HERO15_PROVENANCE',`Field locator mismatch: ${id}/${field}`);
    }
  }
  exactKeys(hero15Evidence.claimEvidence,['sourceIdNameAndDescValues','fieldDisplayMeaning','sourceSha256'],'Hero15 Evidence Class');
  check(hero15Evidence.claimEvidence.sourceIdNameAndDescValues === 'A'
    && hero15Evidence.claimEvidence.fieldDisplayMeaning === 'B'
    && hero15Evidence.claimEvidence.sourceSha256 === 'REUSED_NOT_RECOMPUTED',
    'HERO15_EVIDENCE_CLASS', 'Evidence class or digest provenance changed');
  check(isDeepStrictEqual(hero15Evidence.fieldMeaningContract,evidence.fieldMeaningContract),
    'HERO15_FIELD_CONTRACT','Field meaning contract changed');
  check(isDeepStrictEqual(hero15Evidence.interpretation,evidence.interpretation),
    'HERO15_INTERPRETATION','Original Chinese text interpretation changed');
  check(hero15Evidence.canonical === false && hero15Evidence.generated === false
    && hero15Evidence.publicationApproval === false && hero15Evidence.productionRuntimeDependency === false,
    'HERO15_BOUNDARY','Source evidence cannot approve Canonical/publication/runtime');

  check(soldierEvidence.schemaVersion === 1
    && soldierEvidence.source?.repository === sourcePin.repository
    && soldierEvidence.source?.commit === sourcePin.commit
    && soldierEvidence.source?.path === sourcePin.path
    && soldierEvidence.source?.gitBlobSha1 === sourcePin.gitBlobSha1
    && soldierEvidence.source?.sha256 === sourcePin.sha256,
  'SOLDIER_EVIDENCE', 'SD-10 pinned source evidence identity drift');
  check(Array.isArray(soldierEvidence.records) && soldierEvidence.records.length === soldierSkillIds.length,
    'SOLDIER_EVIDENCE', 'SD-10 evidence must contain exactly 30 selected raw records');
  const soldierEvidenceIds = soldierEvidence.records.map(row => row?.rawRecord?.ID);
  check(isDeepStrictEqual(soldierEvidenceIds, soldierSkillIds), 'SOLDIER_EVIDENCE', 'SD-10 record IDs/order differ from the declared 30-ID scope');
  for (const row of soldierEvidence.records) {
    check(row.sourceRecordLocator === `${sourcePin.path}#ID=${row.rawRecord.ID}`
      && Number.isSafeInteger(row.rawRecord.ID)
      && typeof row.rawRecord.Name === 'string'
      && typeof row.rawRecord.Desc === 'string',
    'SOLDIER_EVIDENCE', `SD-10 raw ID/Name/Desc is missing or malformed at ${row.sourceRecordLocator}`);
  }

  exactKeys(canonical, ['schemaVersion', 'sourceScope', 'scope', 'records'], 'Canonical');
  check(canonical.schemaVersion === 1 && canonical.sourceScope === evidence.scope.sourceScope
    && canonical.scope === 'Selected source-native Skill identity subset: 17 pinned Hero Talent identities, 30 explicitly selected Soldier SkillInfo records, 9 directly referenced Hero 16 ordinary SkillInfo identities, 9 directly referenced Hero 15 general SkillInfo identities, 54 Hero 15 Fetter SkillInfo identities, 1 directly referenced Hero 15 Awakening SkillInfo identity, 1 explicitly referenced Hero 15 Heart Fetter Skill identity, 1 explicit Hero 15 Heart Fetter Lv10 SkillInfo identity, and 2 explicit Central Discipline SkillInfo identities (Hero 15 and Hero 16); ID/Name/Desc only, not a complete Skill population, combat-rule, acquisition, or unlock model.',
  'CANONICAL', 'Canonical owner scope drift');
  check(Array.isArray(canonical.records) && canonical.records.length === allExpectedIds.length + 15, 'CANONICAL', 'Canonical must contain exactly the 124 admitted Skill records');
  const canonicalIds = [];
  for (let i = 0; i < expected.length; i += 1) {
    const [id, , name, description] = expected[i];
    const record = canonical.records[i];
    exactKeys(record, ['skillId', 'nameCn', 'descriptionCn', 'provenance'], `Canonical Skill ${id}`);
    exactKeys(record.provenance, ['identity', 'name', 'description'], `Canonical Skill ${id} provenance`);
    check(record.skillId === id && Number.isSafeInteger(record.skillId)
      && record.nameCn === name && record.descriptionCn === description,
    'CANONICAL', `Canonical Skill ${id} differs from its source fields`);
    const locator = `${evidencePath}#ID=${id}`;
    check(record.provenance.identity === locator
      && record.provenance.name === `${locator}/Name`
      && record.provenance.description === `${locator}/Desc`, 'PROVENANCE', `Canonical Skill ${id} has an incorrect field locator`);
    canonicalIds.push(record.skillId);
  }

  for(let i=0;i<hero15Expected.length;i+=1) {
    const [id,,name,desc]=hero15Expected[i], row=canonical.records[expected.length+i], evidenceRow=hero15Evidence.records[i];
    exactKeys(row,['skillId','nameCn','descriptionCn','provenance'],`Canonical Hero15 Skill ${id}`);
    exactKeys(row.provenance,['identity','name','description'],`Hero15 Skill ${id} provenance`);
    check(row.skillId===id && Number.isSafeInteger(row.skillId)
      && row.nameCn===name && row.descriptionCn===desc
      && row.nameCn===evidenceRow.rawRecord.Name && row.descriptionCn===evidenceRow.rawRecord.Desc,
      'CANONICAL',`SkillInfo ${id} ID/Name/Desc parity broken`);
    const locator=`${hero15EvidencePath}#ID=${id}`;
    check(row.provenance.identity===locator && row.provenance.name===`${locator}/Name`
      && row.provenance.description===`${locator}/Desc`,
      'PROVENANCE',`Hero15 SkillInfo ${id} field provenance broken`);
    canonicalIds.push(row.skillId);
  }

  exactKeys(hero15GeneralEvidence,['schemaVersion','responsibility','scope','source','extraction','records','claimEvidence','fieldMeaningContract','interpretation','canonical','generated','publicationApproval','productionRuntimeDependency'],'Hero15 general SkillInfo Evidence');
  const generalSource=hero15GeneralEvidence.source;
  check(hero15GeneralEvidence.schemaVersion===1 && hero15GeneralEvidence.responsibility==='skill-identity-and-source-detail'
    && hero15GeneralEvidence.scope?.sourceScope===evidence.scope.sourceScope
    && isDeepStrictEqual(hero15GeneralEvidence.scope?.skillIds,hero15GeneralIds)
    && hero15GeneralEvidence.scope?.claim==='Nine source-native Hero 15 general SkillInfo identities selected only after direct HeroInfo/JobLevel reference verification.'
    && isDeepStrictEqual(hero15GeneralEvidence.scope?.outOfScope,['Hero/Job/Connection/Level ownership','skill acquisition or unlock rules','Korean localization','combat effect semantics/formulas','publication approval','icon or asset meaning']),
    'HERO15_GENERAL_SCOPE','Hero15 general identity evidence scope drift');
  check(generalSource?.repository==='LuceatLuxVestra42/langrisser-future-guide' && generalSource?.commit===sourcePin.commit
    && generalSource?.tree===sourcePin.commitTree && generalSource?.path===sourcePin.path
    && generalSource?.gitBlobSha1===sourcePin.gitBlobSha1 && generalSource?.sha256===sourcePin.sha256
    && generalSource?.sizeBytes===sourcePin.sizeBytes && generalSource?.primaryKey==='ID'
    && generalSource?.sourceIndex?.path===sourcePin.sourceIndex.path
    && generalSource?.sourceIndex?.gitBlobSha1===sourcePin.sourceIndex.gitBlobSha1
    && isDeepStrictEqual(generalSource?.sourceIndex?.recordIndices,Object.fromEntries(hero15GeneralExpected.map(([id,index])=>[String(id),index]))),
    'HERO15_GENERAL_SOURCE_PIN','Hero15 general SkillInfo source/index pin changed');
  check(hero15GeneralEvidence.extraction?.sourceBlobSha256Recomputed===true && hero15GeneralEvidence.extraction?.sourceIndexIsLocatorOnly===true,
    'HERO15_GENERAL_EXTRACTION','Source extraction/hash verification claim drift');
  check(Array.isArray(hero15GeneralEvidence.records) && hero15GeneralEvidence.records.length===hero15GeneralExpected.length,
    'HERO15_GENERAL_SOURCE_RECORDS','Expected exactly nine source rows');
  for(let i=0;i<hero15GeneralExpected.length;i+=1){
    const [id,index,name,desc]=hero15GeneralExpected[i], row=hero15GeneralEvidence.records[i];
    exactKeys(row,['sourceRecordIndex','sourceRecordLocator','rawRecord','fieldProvenance'],`Hero15 general row ${id}`);
    check(row.sourceRecordIndex===index && row.sourceRecordLocator===`${sourcePin.path}#ID=${id}`
      && isDeepStrictEqual(row.rawRecord,{ID:id,Name:name,Desc:desc})
      && isDeepStrictEqual(row.fieldProvenance,{ID:`${sourcePin.path}#arrayIndex=${index}/ID`,Name:`${sourcePin.path}#arrayIndex=${index}/Name`,Desc:`${sourcePin.path}#arrayIndex=${index}/Desc`}),
      'HERO15_GENERAL_SOURCE_RECORDS',`Source fields/locator differ for ${id}`);
  }
  check(hero15GeneralEvidence.claimEvidence?.sourceIdNameAndDescValues==='A'
    && hero15GeneralEvidence.claimEvidence?.fieldDisplayMeaning==='B'
    && hero15GeneralEvidence.canonical===false && hero15GeneralEvidence.generated===false
    && hero15GeneralEvidence.publicationApproval===false && hero15GeneralEvidence.productionRuntimeDependency===false,
    'HERO15_GENERAL_BOUNDARY','General identity evidence overstated admission or publication');

  exactKeys(hero15FetterEvidence,['schemaVersion','responsibility','scope','source','selectionEvidence','extraction','records','claimEvidence','fieldMeaningContract','interpretation','canonical','generated','publicationApproval','productionRuntimeDependency','limitation'],'Hero15 Fetter SkillInfo Evidence');
  const fetterSource=hero15FetterEvidence.source;
  const expectedFetterRecordIndices=Object.fromEntries(hero15FetterExpectedLocators.map(([id,index])=>[String(id),index]));
  check(hero15FetterEvidence.schemaVersion===1 && hero15FetterEvidence.responsibility==='skill-identity-and-source-detail'
    && hero15FetterEvidence.scope?.sourceScope===evidence.scope.sourceScope
    && isDeepStrictEqual(hero15FetterEvidence.scope?.skillIds,hero15FetterSkillIds)
    && hero15FetterEvidence.scope?.claim==='54 source-native ConfigDataSkillInfo identities selected from pre-existing Hero 15 Fetter SkillInfo endpoint locators; ID/Name/Desc only.'
    && isDeepStrictEqual(hero15FetterEvidence.scope?.outOfScope,['Fetter level ownership or relation changes','Skill acquisition, equip, activation, or unlock rules','Korean localization','combat/effect semantics or formulas','publication approval','icon or asset meaning']),
    'HERO15_FETTER_SCOPE','Hero15 Fetter Skill identity evidence scope drift');
  check(fetterSource?.repository===sourcePin.repository && fetterSource?.commit===sourcePin.commit
    && fetterSource?.tree===sourcePin.commitTree && fetterSource?.path===sourcePin.path
    && fetterSource?.gitBlobSha1===sourcePin.gitBlobSha1 && fetterSource?.sha256===sourcePin.sha256
    && fetterSource?.sizeBytes===sourcePin.sizeBytes && fetterSource?.recordCount===27198
    && fetterSource?.primaryKey==='ID' && fetterSource?.sourceIndex?.path===sourcePin.sourceIndex.path
    && fetterSource?.sourceIndex?.gitBlobSha1===sourcePin.sourceIndex.gitBlobSha1
    && fetterSource?.sourceIndex?.sha256==='8d0af55600bcb0faa0210c26b9cb6ea8caceb2f27baac137f5651776b9ff521b'
    && fetterSource?.sourceIndex?.recordCount===27198
    && isDeepStrictEqual(fetterSource?.sourceIndex?.recordIndices,expectedFetterRecordIndices),
    'HERO15_FETTER_SOURCE_PIN','Hero15 Fetter SkillInfo source/index pin changed');
  check(hero15FetterReferenceEvidence?.skillEndpoints?.length===54
    && isDeepStrictEqual(hero15FetterReferenceEvidence.skillEndpoints.map(row=>[row.skillId,row.recordIndex]),hero15FetterExpectedLocators)
    && hero15FetterReferenceEvidence.skillEndpoints.every(row=>row.recordLocator===`ConfigDataSkillInfo#ID=${row.skillId}`
      && row.sourceField==='ID' && row.identityAdmission==='NOT_INCLUDED' && row.evidenceClass==='SOURCE_ENDPOINT_PRESENCE_ONLY')
    && hero15FetterReferenceCanonical?.records?.length===54
    && new Set(hero15FetterReferenceCanonical.records.map(row=>row.skillId)).size===54
    && isDeepStrictEqual([...hero15FetterReferenceCanonical.records.map(row=>row.skillId)].sort((a,b)=>a-b),[...hero15FetterSkillIds].sort((a,b)=>a-b)),
    'HERO15_FETTER_ENDPOINTS','Existing Fetter endpoint-presence evidence or Canonical reference set changed');
  check(hero15FetterEvidence.selectionEvidence?.path===hero15FetterReferenceEvidencePath
    && hero15FetterEvidence.selectionEvidence?.claimType===hero15FetterReferenceEvidence.claimType
    && hero15FetterEvidence.selectionEvidence?.skillEndpointCount===54
    && hero15FetterEvidence.selectionEvidence?.evidenceClass==='SOURCE_ENDPOINT_PRESENCE_ONLY'
    && hero15FetterEvidence.selectionEvidence?.identityAdmission==='NOT_INCLUDED'
    && hero15FetterEvidence.selectionEvidence?.reuse==='Existing endpoint ID/index locators were used as candidate selectors and rechecked against this fixed SkillInfo blob; no duplicate endpoint-presence claim was added.',
    'HERO15_FETTER_SELECTION','Endpoint evidence reuse boundary changed');
  check(hero15FetterEvidence.extraction?.rawPinnedBlobRead===true && hero15FetterEvidence.extraction?.blobSha1Verified===true
    && hero15FetterEvidence.extraction?.blobSha256Recomputed===true && hero15FetterEvidence.extraction?.sourceIndexUsedAsLocatorOnly===true
    && hero15FetterEvidence.extraction?.existingEndpointLocatorsReused===true,
    'HERO15_FETTER_EXTRACTION','Pinned Source extraction/hash verification claim drift');
  check(Array.isArray(hero15FetterEvidence.records) && hero15FetterEvidence.records.length===54,
    'HERO15_FETTER_SOURCE_RECORDS','Expected exactly 54 Fetter SkillInfo source rows');
  check(createHash('sha256').update(JSON.stringify(hero15FetterEvidence.records)).digest('hex')===hero15FetterRawRecordsSha256,
    'HERO15_FETTER_SOURCE_RECORDS','Pinned exact 54-row raw ID/Name/Desc projection digest mismatch');
  for(let i=0;i<hero15FetterExpectedLocators.length;i++){
    const [id,index]=hero15FetterExpectedLocators[i], row=hero15FetterEvidence.records[i];
    exactKeys(row,['sourceRecordIndex','sourceRecordLocator','rawRecord','fieldProvenance'],`Hero15 Fetter raw row ${id}`);
    exactKeys(row.rawRecord,['ID','Name','Desc'],`Hero15 Fetter SkillInfo ${id}`);
    exactKeys(row.fieldProvenance,['ID','Name','Desc'],`Hero15 Fetter field provenance ${id}`);
    check(row.sourceRecordIndex===index && row.sourceRecordLocator===`${sourcePin.path}#ID=${id}`
      && row.rawRecord.ID===id && Number.isSafeInteger(row.rawRecord.ID)
      && typeof row.rawRecord.Name==='string' && row.rawRecord.Name.length>0
      && typeof row.rawRecord.Desc==='string' && row.rawRecord.Desc.length>0
      && isDeepStrictEqual(row.fieldProvenance,{ID:`${sourcePin.path}#arrayIndex=${index}/ID`,Name:`${sourcePin.path}#arrayIndex=${index}/Name`,Desc:`${sourcePin.path}#arrayIndex=${index}/Desc`}),
      'HERO15_FETTER_SOURCE_RECORDS',`Source ID/Name/Desc or locator differs for ${id}`);
  }
  check(isDeepStrictEqual(hero15FetterEvidence.fieldMeaningContract,hero15GeneralEvidence.fieldMeaningContract)
    && hero15FetterEvidence.claimEvidence?.sourceIdNameAndDescValues==='A'
    && hero15FetterEvidence.claimEvidence?.fieldDisplayMeaning==='B'
    && hero15FetterEvidence.claimEvidence?.sourceSha256==='RECOMPUTED_FOR_THIS_ADMISSION'
    && hero15FetterEvidence.canonical===false && hero15FetterEvidence.generated===false
    && hero15FetterEvidence.publicationApproval===false && hero15FetterEvidence.productionRuntimeDependency===false
    && hero15FetterEvidence.limitation==='This evidence supports Skill Identity fields only. The pre-existing Fetter relation is reused as selection context and remains separately owned; no acquisition, equip, activation, buff, combat, or Fetter gameplay rule is admitted.',
    'HERO15_FETTER_BOUNDARY','Fetter Skill identity evidence meaning, hash class, or scope boundary drift');

  for (let i = 0; i < soldierSkillIds.length; i += 1) {
    const id = soldierSkillIds[i], evidenceRow = soldierEvidence.records[i], record = canonical.records[expected.length + hero15Expected.length + i];
    exactKeys(record, ['skillId', 'nameCn', 'descriptionCn', 'provenance'], `Canonical Skill ${id}`);
    exactKeys(record.provenance, ['identity', 'name', 'description'], `Canonical Skill ${id} provenance`);
    check(record.skillId === id && Number.isSafeInteger(record.skillId)
      && record.nameCn === evidenceRow.rawRecord.Name && typeof record.nameCn === 'string'
      && record.descriptionCn === evidenceRow.rawRecord.Desc && typeof record.descriptionCn === 'string',
    'CANONICAL', `Canonical Skill ${id} differs from SD-10 raw ID/Name/Desc fields`);
    const locator = `${soldierEvidencePath}#ID=${id}`;
    check(record.provenance.identity === locator
      && record.provenance.name === `${locator}/Name`
      && record.provenance.description === `${locator}/Desc`, 'PROVENANCE', `Canonical Skill ${id} has an incorrect SD-10 field locator`);
    canonicalIds.push(record.skillId);
  }
  for(let i=0;i<hero15GeneralExpected.length;i++){
    const [id,,name,desc]=hero15GeneralExpected[i], evidenceRow=hero15GeneralEvidence.records[i], record=canonical.records[expected.length+hero15Expected.length+soldierSkillIds.length+i];
    exactKeys(record,['skillId','nameCn','descriptionCn','provenance'],`Canonical Hero15 general Skill ${id}`);
    exactKeys(record.provenance,['identity','name','description'],`Hero15 general Skill ${id} provenance`);
    check(record.skillId===id && record.nameCn===name && record.descriptionCn===desc
      && evidenceRow.rawRecord.ID===id && evidenceRow.rawRecord.Name===name && evidenceRow.rawRecord.Desc===desc,
      'CANONICAL',`Hero15 general Skill ${id} differs from exact source fields`);
    const locator=`${hero15GeneralEvidencePath}#ID=${id}`;
    check(record.provenance.identity===locator && record.provenance.name===`${locator}/Name`
      && record.provenance.description===`${locator}/Desc`,'PROVENANCE',`Hero15 general Skill ${id} field provenance changed`);
    canonicalIds.push(record.skillId);
  }
  for(let i=0;i<hero15FetterExpectedLocators.length;i++){
    const [id]=hero15FetterExpectedLocators[i], evidenceRow=hero15FetterEvidence.records[i], record=canonical.records[expected.length+hero15Expected.length+soldierSkillIds.length+hero15GeneralIds.length+i];
    exactKeys(record,['skillId','nameCn','descriptionCn','provenance'],`Canonical Hero15 Fetter Skill ${id}`);
    exactKeys(record.provenance,['identity','name','description'],`Hero15 Fetter Skill ${id} provenance`);
    check(record.skillId===id && record.nameCn===evidenceRow.rawRecord.Name && record.descriptionCn===evidenceRow.rawRecord.Desc,
      'CANONICAL',`Hero15 Fetter Skill ${id} differs from exact source fields`);
    const locator=`${hero15FetterEvidencePath}#ID=${id}`;
    check(record.provenance.identity===locator && record.provenance.name===`${locator}/Name`
      && record.provenance.description===`${locator}/Desc`,'PROVENANCE',`Hero15 Fetter Skill ${id} field provenance changed`);
    canonicalIds.push(record.skillId);
  }
  const [awakeningId,awakeningIndex,awakeningName,awakeningDesc]=hero15AwakeningExpected;
  exactKeys(hero15AwakeningEvidence,['schemaVersion','responsibility','scope','source','selectionEvidence','extraction','records','sourceFieldInventory','admittedFields','nonAdmittedFields','canonical','generated','publicationApproval','productionRuntimeDependency','limitation'],'Hero15 Awakening SkillInfo Evidence');
  const awakeningSourcePin={repository:sourcePin.repository,commit:sourcePin.commit,tree:sourcePin.commitTree,path:sourcePin.path,gitBlobSha1:sourcePin.gitBlobSha1,sha256:sourcePin.sha256,sizeBytes:sourcePin.sizeBytes,recordCount:27198,primaryKey:'ID',sourceIndex:{path:sourcePin.sourceIndex.path,gitBlobSha1:sourcePin.sourceIndex.gitBlobSha1,recordCount:27198,recordIndices:{'12350':2492}}};
  check(hero15AwakeningEvidence.schemaVersion===1 && hero15AwakeningEvidence.responsibility==='skill-identity-and-source-detail'
    && hero15AwakeningEvidence.scope?.sourceScope===evidence.scope.sourceScope && isDeepStrictEqual(hero15AwakeningEvidence.scope?.skillIds,[12350])
    && hero15AwakeningEvidence.scope?.claim==='One source-native Hero 15 Awakening SkillInfo identity selected by the pre-existing Awakening Skill endpoint reference; only ID/Name/Desc are admitted.'
    && isDeepStrictEqual(hero15AwakeningEvidence.scope?.outOfScope,['Skill acquisition, equip, activation, or unlock rules','combat/effect semantics or formulas','Korean localization','publication approval','icon or asset meaning','all non-admitted ConfigDataSkillInfo fields']),
    'HERO15_AWAKENING_SCOPE','Awakening Skill identity scope changed');
  check(isDeepStrictEqual(hero15AwakeningEvidence.source,awakeningSourcePin),'HERO15_AWAKENING_SOURCE_PIN','Fixed source pin or locator index changed');
  const hero15References = awakeningReferences.records?.filter(row => row.heroId === 15);
  check(isDeepStrictEqual(hero15AwakeningEvidence.selectionEvidence,{path:'evidence/source/awakening/hero15-awakening-references.v1.json',canonicalPath:'canonical/hero-awakening-references.v1.json',claim:'Existing Hero 15 stage2SkillReference explicitly selects ConfigDataSkillInfo.ID=12350; endpoint existence is reused as a selector, not as acquisition or runtime semantics.'})
    && hero15References?.length===1 && hero15References[0]?.stage2SkillReference?.skillId===12350
    && hero15References[0]?.stage2SkillReference?.endpointNamespace==='ConfigDataSkillInfo.ID',
    'HERO15_AWAKENING_REFERENCE','Existing Awakening Skill endpoint no longer selects ID 12350');
  check(isDeepStrictEqual(hero15AwakeningEvidence.extraction,{method:'Pinned Git blob bytes read at the fixed source commit; JSON parsed without field normalization; exact integer ID equality selected one top-level record at zero-based array index 2492.',rawBytesVerified:true,gitBlobSha1Recomputed:true,sha256Recomputed:true,recordCountVerified:true,sourceIndexUsedAsLocatorOnly:true,selectedSourceFields:['ID','Name','Desc']}),
    'HERO15_AWAKENING_EXTRACTION','Awakening extraction provenance changed');
  check(Array.isArray(hero15AwakeningEvidence.records) && hero15AwakeningEvidence.records.length===1,'HERO15_AWAKENING_SOURCE_RECORDS','Expected one selected Awakening SkillInfo record');
  const awakeningRow=hero15AwakeningEvidence.records[0];
  exactKeys(awakeningRow,['sourceRecordIndex','sourceRecordLocator','rawRecord','fieldProvenance'],'Hero15 Awakening SkillInfo row');
  check(awakeningRow.sourceRecordIndex===awakeningIndex && awakeningRow.sourceRecordLocator===`${sourcePin.path}#ID=${awakeningId}`
    && isDeepStrictEqual(awakeningRow.rawRecord,{ID:awakeningId,Name:awakeningName,Desc:awakeningDesc})
    && isDeepStrictEqual(awakeningRow.fieldProvenance,{ID:`${sourcePin.path}#arrayIndex=${awakeningIndex}/ID`,Name:`${sourcePin.path}#arrayIndex=${awakeningIndex}/Name`,Desc:`${sourcePin.path}#arrayIndex=${awakeningIndex}/Desc`}),
    'HERO15_AWAKENING_SOURCE_RECORDS','Awakening Skill ID/Name/Desc or exact locator differs from pinned source evidence');
  const expectedInventory=hero15AwakeningFieldTypes.map(([field,type])=>({field,type,state:'PRESENT'}));
  check(isDeepStrictEqual(hero15AwakeningEvidence.sourceFieldInventory,expectedInventory)
    && isDeepStrictEqual(hero15AwakeningEvidence.admittedFields,['ID','Name','Desc'])
    && isDeepStrictEqual(hero15AwakeningEvidence.nonAdmittedFields,hero15AwakeningFieldTypes.map(([field])=>field).filter(field=>!['ID','Name','Desc'].includes(field))),
    'HERO15_AWAKENING_INVENTORY','Full source field inventory and selective admission set differ');
  check(hero15AwakeningEvidence.canonical===false && hero15AwakeningEvidence.generated===false
    && hero15AwakeningEvidence.publicationApproval===false && hero15AwakeningEvidence.productionRuntimeDependency===false
    && hero15AwakeningEvidence.limitation==='This is a selective raw Skill Identity projection. The field inventory records source presence/type/state only; non-admitted values are not promoted. The existing Awakening endpoint does not establish acquisition, equip, activation, unlock, combat, or publication semantics.',
    'HERO15_AWAKENING_BOUNDARY','Awakening identity evidence crosses Runtime/Publication boundary');
  const awakeningCanonical=canonical.records[105];
  exactKeys(awakeningCanonical,['skillId','nameCn','descriptionCn','provenance'],'Canonical Hero15 Awakening Skill 12350');
  exactKeys(awakeningCanonical.provenance,['identity','name','description'],'Canonical Hero15 Awakening Skill provenance');
  const awakeningEvidenceLocator=`${hero15AwakeningEvidencePath}#ID=12350`;
  check(awakeningCanonical.skillId===awakeningId && Number.isSafeInteger(awakeningCanonical.skillId)
    && awakeningCanonical.nameCn===awakeningName && awakeningCanonical.descriptionCn===awakeningDesc
    && isDeepStrictEqual(awakeningCanonical.provenance,{identity:awakeningEvidenceLocator,name:`${awakeningEvidenceLocator}/Name`,description:`${awakeningEvidenceLocator}/Desc`}),
    'CANONICAL','Awakening Skill 12350 canonical identity or provenance mismatch');
  canonicalIds.push(awakeningCanonical.skillId);
  const [heartSkillId,heartSkillIndex,heartSkillName,heartSkillDesc]=hero15HeartFetterSkillExpected;
  exactKeys(hero15HeartFetterSkillEvidence,['schemaVersion','responsibility','scope','source','selectionEvidence','extraction','records','sourceFieldInventory','admittedFields','nonAdmittedFields','canonical','generated','publicationApproval','productionRuntimeDependency','limitation'],'Hero15 Heart Fetter SkillInfo Evidence');
  const heartPin={repository:sourcePin.repository,commit:sourcePin.commit,tree:sourcePin.commitTree,path:sourcePin.path,gitBlobSha1:sourcePin.gitBlobSha1,sha256:sourcePin.sha256,sizeBytes:sourcePin.sizeBytes,recordCount:27198,primaryKey:'ID',sourceIndex:{path:sourcePin.sourceIndex.path,gitBlobSha1:sourcePin.sourceIndex.gitBlobSha1,recordCount:27198,recordIndices:{'70461':16652}}};
  check(hero15HeartFetterSkillEvidence.schemaVersion===1 && hero15HeartFetterSkillEvidence.responsibility==='skill-identity-and-source-detail'
    && isDeepStrictEqual(hero15HeartFetterSkillEvidence.scope,{sourceScope:evidence.scope.sourceScope,skillIds:[70461],claim:'One source-native Hero 15 Heart Fetter SkillInfo identity selected by ConfigDataHeroHeartFetterInfo.ID=15 HeroHeartFetterSkills[0]; only ID/Name/Desc are admitted.',outOfScope:['Fetter level gameplay semantics','skill acquisition, equip, activation, or unlock rules','PassiveBuffs_ID endpoint semantics','combat/effect semantics or formulas','Korean localization','publication approval','icon or asset meaning']}),
    'HERO15_HEART_FETTER_SCOPE','Heart Fetter identity scope changed');
  check(isDeepStrictEqual(hero15HeartFetterSkillEvidence.source,heartPin),'HERO15_HEART_FETTER_PIN','Heart Fetter SkillInfo source pin or index changed');
  check(isDeepStrictEqual(hero15HeartFetterSkillEvidence.selectionEvidence,{path:'canonical/hero-heart-fetter-raw-details.v1.json',recordLocator:'ConfigDataHeroHeartFetterInfo#ID=15',sourceField:'HeroHeartFetterSkills',arrayIndex:0,selectedSkillId:70461,limitation:'The existing raw HeroHeartFetterSkills reference is reused as a selector only; it does not establish gameplay acquisition, level semantics, or Skill effects.'})
    && heartFetterRawDetails.records.filter(row=>row.heroId===15).length===1 && heartFetterRawDetails.records[0]?.heroId===15 && heartFetterRawDetails.records[0]?.endpointNamespace==='ConfigDataHeroHeartFetterInfo.ID'
    && heartFetterRawDetails.records[0]?.endpointId===15 && heartFetterRawDetails.records[0]?.fields?.HeroHeartFetterSkills?.[0]===70461,
    'HERO15_HEART_FETTER_SELECTOR','Existing Hero 15 Heart Fetter selector does not explicitly select Skill 70461');
  check(isDeepStrictEqual(hero15HeartFetterSkillEvidence.extraction,{method:'Read pinned ConfigDataSkillInfo Git blob bytes and parse the top-level JSON array without normalization; select exactly numeric ID 70461 and preserve only ID, Name, Desc for Identity admission.',rawBytesVerified:true,gitBlobSha1Recomputed:true,sha256Recomputed:true,recordCountVerified:true,sourceIndexUsedAsLocatorOnly:true,selectedSourceFields:['ID','Name','Desc']}),
    'HERO15_HEART_FETTER_EXTRACTION','Source extraction provenance changed');
  check(hero15HeartFetterSkillEvidence.records?.length===1,'HERO15_HEART_FETTER_RECORDS','Expected one Heart Fetter SkillInfo source row');
  const heartRow=hero15HeartFetterSkillEvidence.records[0];
  exactKeys(heartRow,['sourceRecordIndex','sourceRecordLocator','rawRecord','fieldProvenance'],'Hero15 Heart Fetter SkillInfo row');
  check(heartRow.sourceRecordIndex===heartSkillIndex && heartRow.sourceRecordLocator===`${sourcePin.path}#ID=${heartSkillId}`
    && isDeepStrictEqual(heartRow.rawRecord,{ID:heartSkillId,Name:heartSkillName,Desc:heartSkillDesc})
    && isDeepStrictEqual(heartRow.fieldProvenance,{ID:`${sourcePin.path}#arrayIndex=${heartSkillIndex}/ID`,Name:`${sourcePin.path}#arrayIndex=${heartSkillIndex}/Name`,Desc:`${sourcePin.path}#arrayIndex=${heartSkillIndex}/Desc`}),
    'HERO15_HEART_FETTER_RECORDS','Heart Fetter Skill ID/Name/Desc or exact source locator differs');
  check(isDeepStrictEqual(hero15HeartFetterSkillEvidence.sourceFieldInventory,[{field:'ID',jsonType:'number',state:'PRESENT',admission:'ADMITTED'},{field:'Name',jsonType:'string',state:'PRESENT',admission:'ADMITTED'},{field:'Desc',jsonType:'string',state:'PRESENT',admission:'ADMITTED'},{field:'PassiveBuffs_ID',jsonType:'array',state:'PRESENT',admission:'NON_ADMITTED'},{field:'SkillAIType',jsonType:'number',state:'PRESENT',admission:'NON_ADMITTED'},{field:'SkillType',jsonType:'number',state:'PRESENT',admission:'NON_ADMITTED'},{field:'BattlePower2',jsonType:'number',state:'PRESENT',admission:'NON_ADMITTED'}])
    && isDeepStrictEqual(hero15HeartFetterSkillEvidence.admittedFields,['ID','Name','Desc'])
    && isDeepStrictEqual(hero15HeartFetterSkillEvidence.nonAdmittedFields,['PassiveBuffs_ID','SkillAIType','SkillType','BattlePower2']),
    'HERO15_HEART_FETTER_INVENTORY','Selective identity field inventory changed');
  check(hero15HeartFetterSkillEvidence.canonical===false && hero15HeartFetterSkillEvidence.generated===false
    && hero15HeartFetterSkillEvidence.publicationApproval===false && hero15HeartFetterSkillEvidence.productionRuntimeDependency===false
    && hero15HeartFetterSkillEvidence.limitation==='This selective projection admits Skill Identity ID/Name/Desc only. Other source fields are inventoried but not admitted; no Fetter gameplay, buff, combat, acquisition, localization, or publication semantics are established.',
    'HERO15_HEART_FETTER_BOUNDARY','Heart Fetter Skill identity evidence crosses semantic or publication boundary');
  const heartCanonical=canonical.records[106];
  exactKeys(heartCanonical,['skillId','nameCn','descriptionCn','provenance'],'Canonical Hero15 Heart Fetter Skill 70461');
  exactKeys(heartCanonical.provenance,['identity','name','description'],'Canonical Hero15 Heart Fetter Skill provenance');
  const heartLocator=`${hero15HeartFetterSkillEvidencePath}#ID=70461`;
  check(heartCanonical.skillId===heartSkillId && Number.isSafeInteger(heartCanonical.skillId)
    && heartCanonical.nameCn===heartSkillName && heartCanonical.descriptionCn===heartSkillDesc
    && isDeepStrictEqual(heartCanonical.provenance,{identity:heartLocator,name:`${heartLocator}/Name`,description:`${heartLocator}/Desc`}),
    'CANONICAL','Heart Fetter Skill 70461 identity or provenance mismatch');
  canonicalIds.push(heartCanonical.skillId);
  check(isDeepStrictEqual(canonicalIds, allExpectedIds.slice(0, 107)), 'CANONICAL', 'Canonical Skill ID order/scope differs from prior 106 records plus the source-verified Hero15 Heart Fetter Skill');
  const [lv10SkillId,lv10SkillIndex,lv10SkillName,lv10SkillDesc]=hero15HeartFetterLv10SkillExpected;
  const lv10Pin={repository:sourcePin.repository,commit:sourcePin.commit,tree:sourcePin.commitTree,snapshotDate:'2026-09-02T01:45:21Z',path:sourcePin.path,gitBlobSha1:sourcePin.gitBlobSha1,sha256:sourcePin.sha256,sizeBytes:sourcePin.sizeBytes,recordCount:27198,primaryKey:'ID',sourceIndex:{path:sourcePin.sourceIndex.path,gitBlobSha1:sourcePin.sourceIndex.gitBlobSha1,sha256:'8d0af55600bcb0faa0210c26b9cb6ea8caceb2f27baac137f5651776b9ff521b',recordCount:27198,recordIndices:{'70110':16299}}};
  exactKeys(hero15HeartFetterLv10SkillEvidence,['schemaVersion','responsibility','scope','source','selectionEvidence','extraction','records','sourceFieldInventory','admittedFields','nonAdmittedFields','canonical','generated','publicationApproval','productionRuntimeDependency','limitation'],'Hero15 Heart Fetter Lv10 SkillInfo Evidence');
  check(hero15HeartFetterLv10SkillEvidence.schemaVersion===1 && hero15HeartFetterLv10SkillEvidence.responsibility==='skill-identity-and-source-detail'
    && isDeepStrictEqual(hero15HeartFetterLv10SkillEvidence.scope,{sourceScope:evidence.scope.sourceScope,skillIds:[70110],claim:'One source-native Hero 15 Heart Fetter Lv10 referenced SkillInfo identity selected by the explicit ConfigDataHeroHeartFetterInfo.ID=15 UnlockSkills_ID row; only ID/Name/Desc are admitted.',outOfScope:['Fetter level gameplay semantics','skill acquisition, equip, activation, or unlock rules','PassiveBuffs_ID endpoint semantics','combat/effect semantics or formulas','Korean localization','publication approval','icon or asset meaning','all other ConfigDataSkillInfo fields']}),
    'HERO15_HEART_FETTER_LV10_SCOPE','Heart Fetter Lv10 Skill identity scope changed');
  check(isDeepStrictEqual(hero15HeartFetterLv10SkillEvidence.source,lv10Pin),'HERO15_HEART_FETTER_LV10_PIN','SkillInfo source or index pin changed');
  const expectedLv10Selection={path:'evidence/source/bonds/hero15-heart-fetter-raw-conditions.v1.json',locator:'source/heartFetter/fields/UnlockSkills_ID[4]',recordLocator:'ConfigDataHeroHeartFetterInfo#ID=15',sourceField:'UnlockSkills_ID',arrayIndex:4,sourceRow:{SkillId:70110,HeartFetterLevel:10},limitation:'Existing source evidence selects the ID only. It does not admit an unlock relation or Fetter runtime rule.'};
  check(isDeepStrictEqual(hero15HeartFetterLv10SkillEvidence.selectionEvidence,expectedLv10Selection)
    && heartFetterRawConditions.source?.heartFetter?.recordLocator==='ConfigDataHeroHeartFetterInfo#ID=15'
    && isDeepStrictEqual(heartFetterRawConditions.source?.heartFetter?.fields?.UnlockSkills_ID?.[4],{SkillId:70110,HeartFetterLevel:10})
    && heartFetterRawConditions.source?.commit==='6475e63ee23d18adf733756c26a14fa9e3ed662c',
    'HERO15_HEART_FETTER_LV10_SELECTOR','Explicit Lv10 source selector or scope changed');
  check(isDeepStrictEqual(hero15HeartFetterLv10SkillEvidence.extraction,{method:'Read fixed ConfigDataSkillInfo Git blob bytes and parse the top-level JSON array without normalization; select exact numeric ID 70110, preserve ID/Name/Desc only, and inventory all source fields by name/type/state.',rawBytesVerified:true,gitBlobSha1Recomputed:true,sha256Recomputed:true,recordCountVerified:true,sourceIndexUsedAsLocatorOnly:true,selectedSourceFields:['ID','Name','Desc']}),
    'HERO15_HEART_FETTER_LV10_EXTRACTION','Source extraction/hash verification claim changed');
  check(hero15HeartFetterLv10SkillEvidence.records?.length===1,'HERO15_HEART_FETTER_LV10_RECORDS','Expected exactly one selected Lv10 SkillInfo record');
  const lv10Row=hero15HeartFetterLv10SkillEvidence.records[0];
  exactKeys(lv10Row,['sourceRecordIndex','sourceRecordLocator','rawRecord','fieldProvenance'],'Hero15 Heart Fetter Lv10 SkillInfo row');
  check(lv10Row.sourceRecordIndex===lv10SkillIndex && lv10Row.sourceRecordLocator===`${sourcePin.path}#ID=${lv10SkillId}`
    && isDeepStrictEqual(lv10Row.rawRecord,{ID:lv10SkillId,Name:lv10SkillName,Desc:lv10SkillDesc})
    && isDeepStrictEqual(lv10Row.fieldProvenance,{ID:`${sourcePin.path}#arrayIndex=${lv10SkillIndex}/ID`,Name:`${sourcePin.path}#arrayIndex=${lv10SkillIndex}/Name`,Desc:`${sourcePin.path}#arrayIndex=${lv10SkillIndex}/Desc`}),
    'HERO15_HEART_FETTER_LV10_RECORDS','Skill 70110 source ID/Name/Desc or locator differs');
  const expectedLv10Inventory=[['ID','number','ADMITTED'],['Name','string','ADMITTED'],['Desc','string','ADMITTED'],['PassiveBuffs_ID','array','NON_ADMITTED'],['SkillAIType','number','NON_ADMITTED'],['SkillType','number','NON_ADMITTED'],['Icon','string','NON_ADMITTED'],['BattlePower2','number','NON_ADMITTED']].map(([field,jsonType,admission])=>({field,jsonType,state:'PRESENT',admission}));
  check(isDeepStrictEqual(hero15HeartFetterLv10SkillEvidence.sourceFieldInventory,expectedLv10Inventory)
    && isDeepStrictEqual(hero15HeartFetterLv10SkillEvidence.admittedFields,['ID','Name','Desc'])
    && isDeepStrictEqual(hero15HeartFetterLv10SkillEvidence.nonAdmittedFields,['PassiveBuffs_ID','SkillAIType','SkillType','Icon','BattlePower2']),
    'HERO15_HEART_FETTER_LV10_INVENTORY','Skill 70110 source inventory or selective admission changed');
  check(hero15HeartFetterLv10SkillEvidence.canonical===false && hero15HeartFetterLv10SkillEvidence.generated===false
    && hero15HeartFetterLv10SkillEvidence.publicationApproval===false && hero15HeartFetterLv10SkillEvidence.productionRuntimeDependency===false
    && hero15HeartFetterLv10SkillEvidence.limitation==='This selective projection admits Skill Identity ID/Name/Desc only. Field inventory records source field names, JSON types, and states without admitting non-admitted values. The selection reference does not approve Skill unlock/acquisition semantics; no Fetter gameplay, buff, combat, localization, or publication semantics are established.',
    'HERO15_HEART_FETTER_LV10_BOUNDARY','Skill 70110 evidence crosses the Identity or publication boundary');
  const lv10Canonical=canonical.records[107];
  exactKeys(lv10Canonical,['skillId','nameCn','descriptionCn','provenance'],'Canonical Hero15 Heart Fetter Lv10 Skill 70110');
  exactKeys(lv10Canonical.provenance,['identity','name','description'],'Canonical Hero15 Heart Fetter Lv10 Skill provenance');
  const lv10Locator=`${hero15HeartFetterLv10SkillEvidencePath}#ID=70110`;
  check(lv10Canonical.skillId===lv10SkillId && Number.isSafeInteger(lv10Canonical.skillId)
    && lv10Canonical.nameCn===lv10SkillName && lv10Canonical.descriptionCn===lv10SkillDesc
    && isDeepStrictEqual(lv10Canonical.provenance,{identity:lv10Locator,name:`${lv10Locator}/Name`,description:`${lv10Locator}/Desc`}),
    'CANONICAL','Heart Fetter Lv10 Skill 70110 identity or provenance mismatch');
  canonicalIds.push(lv10Canonical.skillId);
  const centralRaw = {
    ID: 90089,
    Name: '辉耀祝祈',
    Desc: '[再行动]射程<color=#DC143C>+1</color>；使用[再行动]后，对目标施加[增援]与[免疫]，持续<color=#DC143C>2</color>回合。',
  };
  check(centralSkillEvidence.schemaVersion === 1
    && isDeepStrictEqual(centralSkillEvidence.source, {
      repository: sourcePin.repository, commit: sourcePin.commit, tree: sourcePin.commitTree, snapshotDate: lv10Pin.snapshotDate,
    })
    && isDeepStrictEqual(centralSkillEvidence.skillInfo, {
      path: sourcePin.path, gitBlobSha1: sourcePin.gitBlobSha1, sha256: sourcePin.sha256,
      sourceRecordIndex: 20257, recordLocator: `${sourcePin.path}#ID=90089`, rawRecord: centralRaw,
    }), 'CENTRAL_EVIDENCE', 'SkillInfo 90089 source pin, locator, or raw ID/Name/Desc differs');
  const centralRow = canonical.records[108];
  const locator = `${centralSkillEvidencePath}#skillInfo/rawRecord`;
  check(isDeepStrictEqual(centralRow, {
    skillId: centralRaw.ID, nameCn: centralRaw.Name, descriptionCn: centralRaw.Desc,
    provenance: { identity: `${locator}/ID`, name: `${locator}/Name`, description: `${locator}/Desc` },
  }), 'CANONICAL', 'Central Discipline Skill 90089 identity or provenance mismatch');
  canonicalIds.push(centralRow.skillId);
  check(isDeepStrictEqual(canonicalIds, allExpectedIds), 'CANONICAL', 'Canonical Skill ID order/scope differs from prior 108 records plus source-verified Skill 90089');
  check(new Set(canonicalIds).size === canonicalIds.length, 'CANONICAL', 'Duplicate canonical Skill ID');
  const lanceSkills = lanceSkillRecords(await readLanceTalentSource(root));
  check(isDeepStrictEqual(canonical.records.slice(allExpectedIds.length, allExpectedIds.length + lanceSkills.length), lanceSkills), 'CANONICAL', 'Lance Skill identity mismatch');
  const ordinarySkills = ordinaryIdentities(await readOrdinarySkillEvidence(root));
  check(isDeepStrictEqual(canonical.records.slice(allExpectedIds.length + lanceSkills.length, -2), ordinarySkills.slice(0,-1)), 'CANONICAL', 'Lance ordinary Skill identity mismatch');
  check(isDeepStrictEqual(canonical.records.at(-1), ordinarySkills.at(-1)), 'CANONICAL', '10418 Skill identity or provenance mismatch');
  const centralLance = lanceCentralSource(await readJson(root, lanceCentralEvidence));
  check(isDeepStrictEqual(canonical.records.at(-2), centralLance.identity), 'CANONICAL', 'Lance central Skill identity or provenance mismatch');
  const preserved38Json = JSON.stringify(canonical.records.slice(0,allExpectedIds.length).filter(row=>!hero15ExpectedIds.includes(row.skillId) && !hero15GeneralIds.includes(row.skillId) && !hero15FetterSkillIds.includes(row.skillId) && row.skillId!==12350 && row.skillId!==70461 && row.skillId!==70110 && row.skillId!==90089));
  const preserved38Blob = createHash('sha1').update('blob '+Buffer.byteLength(preserved38Json,'utf8')+String.fromCharCode(0)).update(preserved38Json).digest('hex');
  check(preserved38Blob === prior38RecordsGitBlob, 'BASELINE', 'Previously admitted 38 exact Skill records or relative order changed');

  exactKeys(talent, ['schemaVersion', 'scope', 'records'], 'Talent reference owner');
  check(Array.isArray(talent.records), 'TALENT_PARITY', 'Talent reference records are missing');
  const talentSkillIds = talent.records.map((row) => row.skillId).filter((id) => expectedIds.includes(id)).sort((a, b) => a - b);
  check(isDeepStrictEqual(talentSkillIds, [...expectedIds].sort((a, b) => a - b)), 'TALENT_PARITY', 'Existing Hero 6/8 Talent Skill references are not preserved exactly once');
  const expectedTalentRows=[
    ...expectedIds.map((skillId,i)=>[i<4?6:8,(i%4)+3,skillId]),
    ...hero15ExpectedIds.map((skillId,i)=>[15,i+3,skillId]),
    ...lanceSkills.map((row,i)=>[16,i+2,row.skillId]),
  ];
  check(isDeepStrictEqual(talent.records.map(row=>[row.heroId,row.star,row.skillId]),expectedTalentRows),
    'TALENT_PARITY','All 12 prior Talent references must remain unchanged');
  await validateHero15OrdinarySkillCosts(root);
  const cooldowns = await validateHero15OrdinarySkillCooldowns(root);
  const distances = await validateHero15OrdinarySkillDistances(root);
  const [areaEvidence, areas] = await Promise.all([
    readJson(root, hero15AreaEvidencePath), readJson(root, hero15AreaCanonicalPath),
  ]);
  validateHero15OrdinarySkillAreas(areaEvidence, areas);
  const [typeEvidence, types] = await Promise.all([
    readJson(root, hero15TypeEvidencePath), readJson(root, hero15TypeCanonicalPath),
  ]);
  validateHero15OrdinarySkillTypes(typeEvidence, types);
  const bindings = await validateAcquiredSkillCosts(root);
  await validateAcquiredGeometry(root, { ...bindings, cooldowns, distances, areas });
  const acquiredTypes = await validateAcquiredTypes(root, types, bindings);
  await validateStage2Types(root, awakeningReferences, types, bindings.hero16, acquiredTypes);
  console.log(`Skill identity validation: PASS (records=${canonical.records.length}; priorPopulationPreserved=108; Hero15CentralDiscipline=1; Hero15Awakening=1; Hero15Fetter=54; Hero15HeartFetter=1; Hero15HeartFetterLv10=1; Hero15Talent=4; Hero15General=9; TalentReferences=17; SoldierSkills=30; ID/Name/Desc only)`);
  console.log('Hero 15 ordinary SkillCost validation: PASS (9 exact source-native rows)');
  console.log('Hero 15 ordinary CDText validation: PASS (9 exact source-native strings)');
  console.log('Hero 15 ordinary DistanceText validation: PASS (9 exact source-native strings)');
  console.log('Hero 15 ordinary RangeText validation: PASS (9 exact source-native strings)');
  console.log('Hero 15 ordinary TypeText validation: PASS (9 exact source-native strings)');
  console.log('NORMAL acquired SkillCost: PASS (40 relations; 38 new; 2 reused)');
  console.log('NORMAL acquired SkillCost first65: PASS (496 relations; 190 new; 40 reused IDs)');
  console.log('NORMAL acquired SkillCost second65: PASS (477 relations; 169 new; 119 reused IDs)');
  console.log('NORMAL acquired SkillCost third65: PASS (461 relations; 132 new; 120 reused IDs)');
  console.log('NORMAL acquired SkillCost final65: PASS (421 relations; 132 new; 100 reused IDs; total 265 Heroes; 1895 relations)');
  console.log('NORMAL acquired Skill geometry: PASS (40 relations; 38 new IDs; 114 new literals; 2 reused IDs)');
  console.log('NORMAL acquired Skill geometry first65: PASS (496 relations; 190 new IDs; 570 new literals; 40 reused IDs)');
  console.log('NORMAL acquired Skill geometry second65: PASS (477 relations; 169 new IDs; 507 new literals; 119 reused IDs)');
  console.log('NORMAL acquired Skill geometry third65: PASS (461 relations; 132 new IDs; 396 new literals; 120 reused IDs)');
  console.log('NORMAL acquired Skill geometry final65: PASS (421 relations; 132 new IDs; 396 new literals; 100 reused IDs; total 265 Heroes; 1895 relations)');
  console.log('NORMAL acquired Skill TypeText: PASS (40 relations; 38 new IDs; 2 reused IDs)');
  console.log('NORMAL acquired Skill TypeText first65: PASS (496 relations; 190 new IDs; 40 reused IDs)');
  console.log('NORMAL acquired Skill TypeText second65: PASS (477 relations; 169 new IDs; 119 reused IDs)');
  console.log('NORMAL acquired Skill TypeText third65: PASS (461 relations; 132 new IDs; 120 reused IDs)');
  console.log('NORMAL acquired Skill TypeText final65: PASS (421 relations; 132 new IDs; 100 reused IDs; total 265 Heroes; 1895 relations)');
  console.log('NORMAL Stage2 awakening Skill TypeText: PASS (5 Heroes; 5 new IDs)');
  console.log('NORMAL Stage2 awakening Skill TypeText first65: PASS (65 Heroes; 65 new IDs; total 70 Heroes)');
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('tools/validate-skill-identities.mjs')) {
  await validateSkillIdentities();
}
