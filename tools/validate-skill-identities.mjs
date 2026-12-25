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
  return [...acquiredSkillFacts.keys()].filter(id => !reused.some(([skillId]) => skillId === id));
}

async function validateAcquiredSkillCosts(root) {
  const { value: fullOwner, bytes: rawOwnerBytes } = await readCostFile(root, acquiredCostOwner, 'Owner');
  const extended = fullOwner?.scope === BATCH_SCOPE && Array.isArray(fullOwner.records) && Array.isArray(fullOwner.reused);
  const owner = extended ? {...fullOwner, scope: PILOT_SCOPE, records: fullOwner.records.slice(0, 38), reused: fullOwner.reused.slice(0, 2)} : fullOwner;
  if (extended) for (const key of Object.keys(owner)) if (!['schemaVersion','scope','records','reused'].includes(key)) delete owner[key];
  const ownerBytes = extended ? Buffer.from(JSON.stringify(owner, null, 2) + '\n') : rawOwnerBytes;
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

  await checkAcquisitionEndpoints(root);
  const ids = await checkExistingCosts(root, owner);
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
  await validateFirst65(root, fullOwner, rawOwnerBytes);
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
  await validateHero15OrdinarySkillCooldowns(root);
  await validateHero15OrdinarySkillDistances(root);
  const [areaEvidence, areas] = await Promise.all([
    readJson(root, hero15AreaEvidencePath), readJson(root, hero15AreaCanonicalPath),
  ]);
  validateHero15OrdinarySkillAreas(areaEvidence, areas);
  const [typeEvidence, types] = await Promise.all([
    readJson(root, hero15TypeEvidencePath), readJson(root, hero15TypeCanonicalPath),
  ]);
  validateHero15OrdinarySkillTypes(typeEvidence, types);
  await validateAcquiredSkillCosts(root);
  console.log(`Skill identity validation: PASS (records=${canonical.records.length}; priorPopulationPreserved=108; Hero15CentralDiscipline=1; Hero15Awakening=1; Hero15Fetter=54; Hero15HeartFetter=1; Hero15HeartFetterLv10=1; Hero15Talent=4; Hero15General=9; TalentReferences=17; SoldierSkills=30; ID/Name/Desc only)`);
  console.log('Hero 15 ordinary SkillCost validation: PASS (9 exact source-native rows)');
  console.log('Hero 15 ordinary CDText validation: PASS (9 exact source-native strings)');
  console.log('Hero 15 ordinary DistanceText validation: PASS (9 exact source-native strings)');
  console.log('Hero 15 ordinary RangeText validation: PASS (9 exact source-native strings)');
  console.log('Hero 15 ordinary TypeText validation: PASS (9 exact source-native strings)');
  console.log('NORMAL acquired SkillCost: PASS (40 relations; 38 new; 2 reused)');
  console.log('NORMAL acquired SkillCost first65: PASS (496 relations; 190 new; 40 reused IDs)');
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('tools/validate-skill-identities.mjs')) {
  await validateSkillIdentities();
}
