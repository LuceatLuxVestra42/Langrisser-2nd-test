import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { CANONICAL, OUTPUT, renderHero15ProfileCvInternal, SCOPE } from './hero-15-profile-cv-internal.mjs';

const SOURCE = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
  blob: '397afb3e76c0fe4f3e424c04ba68459ff48d74c5',
  sha256: '3a412fa72f8e4626bc5a723b8bede6a5b0f9032711bc3922f4234ea322b8582a',
  heroBlob: '728daab3370f0c7779449663ea02e638677944d4',
  heroSha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b',
};
const EVIDENCE = 'evidence/source/configdata/ConfigDataCharImageInfo.record-hero-15-cv-name.v1.json';
const fail = (message) => { throw new Error(`Hero 15 profile CV internal validation failed: ${message}`); };
const check = (condition, message) => { if (!condition) fail(message); };
const readJson = async (root, path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));

export const BATCH_EVIDENCE = 'evidence/source/configdata/hero-profile-cv-names-17-18-20-21-30.v1.json';
export const TEN_HERO_EVIDENCE = 'evidence/source/configdata/hero-profile-cv-names-31-34-35-36-38-39-49-51-54-57.v1.json';
export const THIRTY_HERO_EVIDENCE = 'evidence/source/configdata/hero-profile-cv-names-thirty-after-384.v1.json';
export const FIFTY_HERO_EVIDENCE = 'evidence/source/configdata/hero-profile-cv-names-fifty-after-385.v1.json';
export const AFTER_386_EVIDENCE = 'evidence/source/configdata/hero-profile-cv-names-fifty-after-386.v1.json';
const fiveHeroClaims = [
  // Hero ID, HeroInfo row, CharImage_ID, CharImageInfo row, source-native CVName.
  [17, 16, 17, 15, '下山吉光'],
  [18, 17, 18, 16, '高粱碧'],
  [20, 19, 20, 18, '佐藤美由希'],
  [21, 20, 21, 19, '最上嗣生'],
  [30, 29, 30, 28, '佐藤美由希'],
];

const tenHeroClaims = [
  [31, 30, 31, 29, '高粱碧'],
  [34, 33, 34, 32, '下山吉光'],
  [35, 34, 35, 33, '友永朱音'],
  [36, 35, 36, 34, '志村知幸'],
  [38, 37, 38, 36, '永塚拓马'],
  [39, 38, 39, 37, '寺依沙织'],
  [49, 48, 49, 47, '寺依沙织'],
  [51, 50, 51, 49, '白城奈央'],
  [54, 53, 54, 52, '内山茉莉'],
  [57, 56, 57, 55, '铃村健一'],
];

const thirtyHeroClaims = [
  [58, 57, 58, 56, '户松遥'],
  [59, 58, 59, 57, '广田行生'],
  [61, 60, 61, 59, '皆口裕子'],
  [62, 61, 62, 60, '榎木淳弥'],
  [63, 62, 63, 61, '速水奖'],
  [64, 63, 64, 62, '大原沙耶香'],
  [65, 64, 65, 63, '福山润'],
  [66, 65, 66, 64, '悠木碧'],
  [87, 85, 87, 84, '东城日沙子'],
  [88, 86, 88, 85, '长妻树里'],
  [91, 88, 91, 88, '钉宫理惠'],
  [92, 89, 92, 89, 'Lynn'],
  [93, 90, 93, 90, '石川由依'],
  [94, 91, 94, 91, '丰崎爱生'],
  [95, 92, 95, 92, '冈本信彦'],
  [96, 93, 96, 93, '日高里菜'],
  [97, 94, 97, 94, '皆口裕子'],
  [98, 95, 98, 95, '绿川光'],
  [99, 96, 99, 96, '中村悠一'],
  [100, 97, 100, 97, '田中理惠'],
  [19, 18, 19, 17, '村上聪'],
  [22, 21, 22, 20, '高粱碧'],
  [23, 22, 23, 21, '高桥研二'],
  [24, 23, 24, 22, '井上雄贵'],
  [41, 40, 41, 39, '高桥孝治'],
  [42, 41, 42, 40, '下山吉光'],
  [43, 42, 43, 41, '樱庭有纱'],
  [44, 43, 44, 42, '井上雄贵'],
  [45, 44, 45, 43, '高桥研二'],
  [47, 46, 47, 45, '松浦知惠'],
];

const fiftyHeroClaims = [
  [101, 98, 101, 98, '井上麻里奈'],
  [102, 99, 102, 99, '置鲇龙太郎'],
  [103, 100, 103, 100, '川澄绫子'],
  [104, 101, 104, 101, '伊藤静'],
  [105, 102, 105, 102, '桑原由气'],
  [106, 103, 106, 103, '内山昂辉'],
  [108, 104, 108, 104, '松冈祯丞'],
  [109, 105, 109, 105, '黑木穗乃香'],
  [110, 106, 110, 106, '森岛秀太'],
  [111, 107, 111, 107, '内山夕实'],
  [112, 108, 112, 108, '泽城美雪＆鹤冈聪'],
  [113, 109, 113, 109, '悠木碧'],
  [114, 110, 114, 110, '山本彩乃'],
  [115, 111, 115, 111, '井口裕香'],
  [116, 112, 116, 112, '村川梨衣'],
  [118, 113, 118, 113, '兴津和幸'],
  [119, 114, 119, 114, '福圆美里'],
  [120, 115, 120, 115, '本多真梨子'],
  [121, 116, 121, 116, '田村奈央'],
  [122, 117, 122, 117, '荒浪和沙'],
  [123, 118, 123, 118, '石川界人'],
  [124, 119, 124, 119, '樱井浩美'],
  [125, 120, 125, 120, '东山奈央'],
  [126, 121, 126, 121, '高桥智秋'],
  [127, 122, 127, 122, '高桥未奈美'],
  [129, 123, 129, 123, '小林优'],
  [130, 124, 130, 124, '佐佐木未来'],
  [99161, 143, 99161, 143, '速水奖'],
  [99162, 144, 99162, 144, '西田望见'],
  [99163, 145, 99163, 145, '诹访部顺一'],
  [48, 47, 48, 46, '最上嗣生'],
  [69, 67, 69, 66, '神田朱未'],
  [70, 68, 70, 67, '斋贺光希'],
  [71, 69, 71, 68, '悠木碧'],
  [72, 70, 72, 69, '绿川光'],
  [73, 71, 73, 70, '子安武人'],
  [74, 72, 74, 71, '皆口裕子'],
  [75, 73, 75, 72, '冬马由美'],
  [76, 74, 76, 73, '神谷明'],
  [77, 75, 77, 74, '草尾毅'],
  [78, 76, 78, 75, '玉川砂记子'],
  [79, 77, 79, 76, '横山智佐'],
  [80, 78, 80, 77, '富泽美智惠'],
  [81, 79, 81, 78, '西原久美子'],
  [82, 80, 82, 79, '佐佐木望'],
  [83, 81, 83, 80, '桧山修之'],
  [84, 82, 84, 81, '绪方惠美'],
  [85, 83, 85, 82, '玄田哲章&铃木胜美'],
  [86, 84, 86, 83, '千叶繁'],
  [131, 125, 131, 125, '水瀬祈'],
];

const after386Claims = [
  [99164, 146, 99164, 146, '绿川光'],
  [99165, 147, 99165, 147, '皆口裕子'],
  [99166, 148, 99166, 148, '柿原彻也'],
  [99167, 149, 99167, 149, '加藤英美里'],
  [99168, 150, 99168, 150, '上坂堇'],
  [99169, 151, 99169, 151, '柳田淳一'],
  [99170, 152, 99170, 152, '森岛秀太'],
  [99171, 153, 99171, 153, '东山奈央'],
  [99172, 154, 99172, 154, '福山润'],
  [99173, 155, 99173, 155, '本多真梨子'],
  [99174, 156, 99174, 156, '名冢佳织'],
  [99175, 157, 99175, 157, '梶裕贵'],
  [99176, 158, 99176, 158, '伊濑茉莉也'],
  [99177, 159, 99177, 159, '喜多村英梨'],
  [99178, 160, 99178, 160, '小林优'],
  [99179, 161, 99179, 161, '三木真一郎'],
  [99180, 162, 99180, 162, '大原沙耶香'],
  [99181, 163, 99181, 163, '内田雄马'],
  [99182, 164, 99182, 164, '子安光树'],
  [99183, 165, 99183, 165, '三木真一郎'],
  [99184, 166, 99184, 166, '上坂堇'],
  [99185, 167, 99185, 167, '桑岛法子'],
  [99186, 168, 99186, 168, '西田望见'],
  [99187, 169, 99187, 169, '福圆美里'],
  [99188, 170, 99188, 170, '皆川纯子'],
  [99189, 171, 99189, 171, '梶裕贵'],
  [99190, 172, 99190, 172, '小松未可子'],
  [99191, 173, 99191, 173, '杉田智和'],
  [99192, 174, 99192, 174, '名冢佳织'],
  [99193, 175, 99193, 175, '丰永利行&久保百合花'],
  [99197, 179, 99197, 179, '桑岛法子'],
  [132, 126, 132, 126, '久川绫'],
  [133, 127, 133, 127, '内山昂辉'],
  [134, 128, 134, 128, '日野聪'],
  [135, 129, 135, 129, '原由实'],
  [136, 130, 136, 130, '上坂堇'],
  [137, 131, 137, 131, '田中真弓'],
  [138, 132, 138, 132, '林原惠美'],
  [139, 133, 139, 133, '西村知道'],
  [140, 134, 140, 134, '草尾毅'],
  [141, 135, 141, 135, '胜生真沙子'],
  [142, 136, 142, 136, '竹村拓'],
  [143, 137, 143, 137, '杉田智和'],
  [144, 138, 144, 138, '钉宫理惠'],
  [145, 139, 145, 139, '阪口大助'],
  [146, 140, 146, 140, '大原沙耶香'],
  [147, 141, 147, 141, '井上麻里奈'],
  [148, 142, 148, 142, '桑岛法子'],
  [99194, 176, 99194, 176, '斋藤千和'],
  [99195, 177, 99195, 177, '小野大辅'],
];

function validateSourcePin(sources, name, bytes, gitBlobSha1, sha256) {
  const expected = {
    repository: SOURCE.repository, commit: SOURCE.commit,
    path: `data/configdata/ConfigData${name}.json`, bytes, gitBlobSha1, sha256,
  };
  for (const [field, value] of Object.entries(expected)) {
    check(sources?.[name]?.[field] === value, `${name} source pin: ${field} mismatch`);
  }
}

function validateBatchEvidence(batchEvidence, expectedClaims, identities) {
  check(batchEvidence.schemaVersion === 1, 'Batch evidence schema');
  validateSourcePin(batchEvidence.sources, 'HeroInfo', 16894185, SOURCE.heroBlob, SOURCE.heroSha256);
  validateSourcePin(batchEvidence.sources, 'CharImageInfo', 1593018, SOURCE.blob, SOURCE.sha256);
  for (const [index, [heroId, heroRow, fk, imageRow, cvName]] of expectedClaims.entries()) {
    check(batchEvidence.records[index], `Batch evidence missing Hero ${heroId} at index ${index}`);
    const { heroInfo, charImageInfo } = batchEvidence.records[index];
    check(identities.records.filter(row => row.heroId === heroId).length === 1, `Hero ${heroId} identity`);
    check(heroInfo.recordIndex === heroRow && heroInfo.fields.ID === heroId, `HeroInfo #/${heroRow}/ID expected ${heroId}`);
    check(heroInfo.fields.CharImage_ID === fk, `HeroInfo #/${heroRow}/CharImage_ID expected ${fk}, actual ${heroInfo.fields.CharImage_ID}`);
    check(charImageInfo.fields.ID === heroInfo.fields.CharImage_ID,
      `Hero ${heroId} endpoint expected ${fk}, actual ${charImageInfo.fields.ID}`);
    check(charImageInfo.recordIndex === imageRow, `Hero ${heroId} endpoint row expected ${imageRow}`);
    for (const [excerpt, row, fields] of [[heroInfo, heroRow, ['ID', 'CharImage_ID']], [charImageInfo, imageRow, ['ID', 'CVName']]]) {
      for (const field of fields) {
        check(excerpt.fieldLocators?.[field] === `#/${row}/${field}`, `Hero ${heroId} raw locator mismatch for ${field}`);
      }
    }
    check(charImageInfo.fields.CVName === cvName, `Hero ${heroId} source CVName mismatch`);
  }
  check(batchEvidence.records.length === expectedClaims.length, 'Batch evidence population');
}

function validateBatchOwners(owners, expectedClaims, evidencePath) {
  for (const [index, [heroId, , fk, , cvName]] of expectedClaims.entries()) {
    const owner = owners.get(heroId);
    check(owner.charImageId === fk && owner.cvNameRaw === cvName, `Hero ${heroId} canonical value mismatch`);
    const ref = `${evidencePath}#/records/${index}`;
    check(owner.provenance?.cvNameRaw === `${ref}/charImageInfo/fields/CVName`
      && owner.provenance?.heroToCharImageRelation === `${ref}/heroInfo/fields/CharImage_ID`, `Hero ${heroId} canonical provenance mismatch`);
  }
}

export function validateHero15ProfileCvInternal({ evidence, batchEvidence, tenHeroEvidence, thirtyHeroEvidence, fiftyHeroEvidence, after386Evidence, canonical, identities, portraitEvidence, fullDetailDecision, generatedText }) {
  check(evidence.schemaVersion === 1 && evidence.evidenceType === 'CONFIGDATA_FIELD_CLAIM'
    && evidence.admissionScope === 'HERO_15_SOURCE_NATIVE_CVNAME_FIELD_ONLY', 'Evidence identity/scope');
  const src = evidence.source;
  check(src.repository === SOURCE.repository && src.commit === SOURCE.commit && src.tree === SOURCE.tree
    && src.path === 'data/configdata/ConfigDataCharImageInfo.json' && src.gitBlobSha1 === SOURCE.blob
    && src.sha256 === SOURCE.sha256 && src.bytes === 1593018 && src.recordCount === 1378
    && src.recordIndex === 13 && src.locator === 'data/configdata/ConfigDataCharImageInfo.json#records[13]/ID=15', 'Source pin/locator');
  check(src.fields?.ID === 15 && src.fields?.CVName === '小清水亚美'
    && src.fieldLocators?.ID === '#records[13]/ID' && src.fieldLocators?.CVName === '#records[13]/CVName', 'Source-native field value/locator');
  const relation = evidence.relation;
  check(relation.sourceGitBlobSha1 === SOURCE.heroBlob && relation.sourceSha256 === SOURCE.heroSha256
    && relation.sourceBytes === 16894185 && relation.heroRecordIndex === 14 && relation.heroId === 15
    && relation.foreignKeyField === 'CharImage_ID' && relation.foreignKeyLocator === '#records[14]/CharImage_ID'
    && relation.charImageId === 15 && relation.endpointField === 'ID'
    && relation.endpointLocator === 'data/configdata/ConfigDataCharImageInfo.json#records[13]/ID=15', 'Explicit source relation');
  check(evidence.claim?.heroId === 15 && evidence.claim?.charImageId === 15
    && evidence.claim?.sourceField === 'ConfigDataCharImageInfo.CVName' && evidence.claim?.cvNameRaw === '小清水亚美'
    && evidence.claim?.transformation === 'Exact source string copy; no trim, transliteration, translation, or normalization.', 'Claim/transformation');
  check(identities.schemaVersion === 1 && identities.records.filter((row) => row.heroId === 15).length === 1, 'Hero identity admission');
  const portraitRelation = portraitEvidence.source.heroInfo.fields.CharImage_ID;
  check(portraitEvidence.source.heroInfo.fields.ID === 15 && portraitRelation === 15
    && portraitEvidence.source.charImageInfo.fields.ID === 15, 'Existing explicit HeroInfo to CharImageInfo relation');
  check(canonical.schemaVersion === 1 && canonical.responsibility === 'hero-profile-source-cv-name'
    && Array.isArray(canonical.records), 'Canonical owner scope/population');
  validateBatchEvidence(batchEvidence, fiveHeroClaims, identities);
  validateBatchEvidence(tenHeroEvidence, tenHeroClaims, identities);
  validateBatchEvidence(thirtyHeroEvidence, thirtyHeroClaims, identities);
  validateBatchEvidence(fiftyHeroEvidence, fiftyHeroClaims, identities);

  validateBatchEvidence(after386Evidence, after386Claims, identities);

  const expectedIds = [15, 16, ...[...fiveHeroClaims, ...tenHeroClaims, ...thirtyHeroClaims, ...fiftyHeroClaims, ...after386Claims].map(([id]) => id)];
  const admittedIds = new Set(expectedIds);
  check(admittedIds.size === expectedIds.length, 'Overlapping Hero IDs in admitted CVName batches');
  const ownerIds = new Set(canonical.records.map(row => row.heroId));
  check(ownerIds.size === canonical.records.length && ownerIds.size === admittedIds.size
    && expectedIds.every(id => ownerIds.has(id)), 'Canonical owner has duplicate, missing or unadmitted Hero ID');
  const owners = new Map(canonical.records.map(row => [row.heroId, row]));
  validateBatchOwners(owners, fiveHeroClaims, BATCH_EVIDENCE);
  validateBatchOwners(owners, tenHeroClaims, TEN_HERO_EVIDENCE);
  validateBatchOwners(owners, thirtyHeroClaims, THIRTY_HERO_EVIDENCE);
  validateBatchOwners(owners, fiftyHeroClaims, FIFTY_HERO_EVIDENCE);
  validateBatchOwners(owners, after386Claims, AFTER_386_EVIDENCE);
  const record = canonical.records.find(row => row.heroId === 15);
  check(record.heroId === 15 && record.charImageId === 15 && record.cvNameRaw === '小清水亚美'
    && record.provenance?.cvNameRaw === `${EVIDENCE}#claim/CVName`
    && record.provenance?.heroToCharImageRelation === `${EVIDENCE}#relation`, 'Canonical claim/provenance parity');
  const expectedGenerated = renderHero15ProfileCvInternal(canonical);
  check(generatedText === expectedGenerated, 'Generated output is stale or non-deterministic');
  const output = JSON.parse(generatedText);
  check(output.schemaVersion === 1 && output.scope === SCOPE && output.heroId === 15
    && output.charImageId === 15 && output.cvNameRaw === '小清水亚美'
    && JSON.stringify(output.provenance) === JSON.stringify(record.provenance), 'Internal projection parity');
  check(fullDetailDecision.status === 'PROPOSED' && fullDetailDecision.publication.fullDetailStatus === 'NOT_APPROVED'
    && fullDetailDecision.publication.publicEligibilityStatus === 'NOT_APPROVED'
    && fullDetailDecision.population.currentEffectiveCount === 29
    && fullDetailDecision.population.generatedPopulationCount === 29, 'Full Detail publication/population boundary');
  const profile = fullDetailDecision.fieldGroups.find((group) => group.id === 'profile');
  check(profile && profile.publicationApprovedFields.length === 0
    && !profile.publicationCandidateFields.includes('cv') && profile.withheldFields.includes('cv'), 'CV Full Detail field remains withheld');
  check(!JSON.stringify(output).includes('assets/portraits/'), 'Internal CV projection must not expose asset paths');
  return true;
}

export async function validateFromRoot(root = process.cwd()) {
  const [evidence, batchEvidence, tenHeroEvidence, thirtyHeroEvidence, fiftyHeroEvidence, after386Evidence, canonical, identities, portraitEvidence, fullDetailDecision, generatedText] = await Promise.all([
    readJson(root, EVIDENCE), readJson(root, BATCH_EVIDENCE), readJson(root, TEN_HERO_EVIDENCE), readJson(root, THIRTY_HERO_EVIDENCE),
    readJson(root, FIFTY_HERO_EVIDENCE), readJson(root, AFTER_386_EVIDENCE), readJson(root, CANONICAL), readJson(root, 'canonical/hero-identities.v1.json'),
    readJson(root, 'evidence/source/portraits/hero-portrait-hero15.v1.json'),
    readJson(root, 'docs/decisions/hero-15-full-detail-publication.v1.json'),
    readFile(resolve(root, OUTPUT), 'utf8'),
  ]);
  validateHero15ProfileCvInternal({ evidence, batchEvidence, tenHeroEvidence, thirtyHeroEvidence, fiftyHeroEvidence, after386Evidence, canonical, identities, portraitEvidence, fullDetailDecision, generatedText });
  // This slice is the append position in the certified Base owner.
  // Keep the in-memory relation check order independent.
  const offset = 2 + fiveHeroClaims.length + tenHeroClaims.length + thirtyHeroClaims.length + fiftyHeroClaims.length;
  for (const [index, [heroId]] of after386Claims.entries()) {
    const owner = canonical.records[offset + index];
    check(owner?.heroId === heroId, `Owner order at batch index ${index}: expected ${heroId}, actual ${owner?.heroId}`);
    for (const [pointer, expected] of [
      [owner.provenance.cvNameRaw, owner.cvNameRaw],
      [owner.provenance.heroToCharImageRelation, owner.charImageId],
    ]) {
      // validateBatchOwners has checked the exact file, pointer and record index.
      const fields = pointer.slice(AFTER_386_EVIDENCE.length + 2).split('/');
      const value = fields.reduce((record, key) => record[key], after386Evidence);
      check(value === expected, `Hero ${heroId} canonical pointer value mismatch`);
    }
  }
  process.stdout.write('Hero 15 profile CV internal: PASS (source-native field, explicit endpoint, internal-only; Full Detail withheld)\n');
}
if (process.argv[1] && resolve(process.argv[1]) === resolve('tools/validate-hero-15-profile-cv-internal.mjs')) await validateFromRoot();
