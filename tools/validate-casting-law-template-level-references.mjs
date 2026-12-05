import { createHash } from 'node:crypto';
import { lianaCastingInput } from './liana-casting-input.mjs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const EVIDENCE = 'evidence/source/jobs/casting-law-template-level-references.v1.json';
const CANONICAL = 'canonical/casting-law-template-level-references.v1.json';
const TEMPLATE_EVIDENCE = 'evidence/source/jobs/casting-law-template-raw-details.v1.json';
const TEMPLATE_CANONICAL = 'canonical/casting-law-template-raw-details.v1.json';
const SOURCE = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
  configDataSubtree: 'b18983f60cb054c2e6e094d64cdb98979211d7fc',
};
const TEMPLATE_SOURCE = { path: 'data/configdata/ConfigDataCastingLawTemplateInfo.json', blobSha1: '3d3f403120324a258cc1e1d03dd4af3cf56ad10e', sha256: '8e26a550cfb55757daa5221a674281eebea1a71e0993e30b136b98fcc98c459d', byteLength: 14036, recordCount: 50 };
const LEVEL_SOURCE = { path: 'data/configdata/ConfigDataCastingLawLevelUpInfo.json', blobSha1: '83b99ebff9c54523d7f9476b92e8b3d59229179f', sha256: '07b91384b3dab506d501d74b4e70b6535b84f5d620e0082c3e557afec146e849', byteLength: 232171, recordCount: 500 };
const TEMPLATE_IDS_IN_SELECTION_ORDER = [14, 12, 37, 40, 41];
const LEVEL_IDS = {
  14: [66,67,68,69,70,10066,10067,10068,10069,10070],
  12: [56,57,58,59,60,10056,10057,10058,10059,10060],
  37: [181,182,183,184,185,10181,10182,10183,10184,10185],
  40: [196,197,198,199,200,10196,10197,10198,10199,10200],
  41: [201,202,203,204,205,10201,10202,10203,10204,10205],
};
const LEVEL_SOURCE_INDEX = {
  66:65,67:66,68:67,69:68,70:69,10066:315,10067:316,10068:317,10069:318,10070:319,
  56:55,57:56,58:57,59:58,60:59,10056:305,10057:306,10058:307,10059:308,10060:309,
  181:180,182:181,183:182,184:183,185:184,10181:430,10182:431,10183:432,10184:433,10185:434,
  196:195,197:196,198:197,199:198,200:199,10196:445,10197:446,10198:447,10199:448,10200:449,
  201:200,202:201,203:202,204:203,205:204,10201:450,10202:451,10203:452,10204:453,10205:454,
};
const check = (ok, code, message) => { if (!ok) throw new Error(`Casting Law Template Level-reference validation failed [${code}]: ${message}`); };
const exactKeys = (v, keys, label) => check(v && typeof v === 'object' && !Array.isArray(v) && isDeepStrictEqual(Object.keys(v).sort(), [...keys].sort()), 'SCHEMA', `${label} keys drift`);
const readJson = async (root, path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));

export function validateCastingLawTemplateLevelReferencesData({ evidence, canonical, templateEvidence, templateCanonical }) {
  check(evidence.schemaVersion === 1 && evidence.claimType === 'casting-law-template-level-references' && evidence.owner === 'shared-casting-law-template-level-reference', 'EVIDENCE', 'owner/schema identity drift');
  check(isDeepStrictEqual(evidence.sourceSnapshot, SOURCE), 'SOURCE', 'source repository, commit, tree, or subtree drift');
  check(isDeepStrictEqual(evidence.templateSource, TEMPLATE_SOURCE) && isDeepStrictEqual(evidence.levelUpSource, LEVEL_SOURCE), 'SOURCE_PIN', 'Template or LevelUp source pin drift');
  check(isDeepStrictEqual(evidence.scope?.templateIds, TEMPLATE_IDS_IN_SELECTION_ORDER) && evidence.scope?.templateNamespace === 'ConfigDataCastingLawTemplateInfo.ID', 'SCOPE', 'shared Template scope drift');
  check(evidence.selectionEvidence?.templateRawClaimsReused === true && evidence.selectionEvidence?.heroReferenceEvidence === 'evidence/source/jobs/hero15-casting-law-template-references.v1.json', 'SELECTION', 'selection evidence boundary drift');
  check(templateEvidence?.source?.gitBlobSha1 === TEMPLATE_SOURCE.blobSha1 && templateCanonical?.records?.length === 5
    && isDeepStrictEqual(templateCanonical.records.map(r => r.templateId).sort((a,b)=>a-b), [12,14,37,40,41]), 'TEMPLATE_ENDPOINT', 'shared Template raw detail endpoint mismatch');
  check(evidence.templateRecords?.length === 5, 'POPULATION', 'expected five selected template records');
  const templateSourceIndex = { 14: 13, 12: 11, 37: 36, 40: 39, 41: 40 };
  const expectedTemplates = TEMPLATE_IDS_IN_SELECTION_ORDER.map((templateId) => {
    const raw = templateCanonical.records.find(r => r.templateId === templateId)?.rawRecord;
    check(raw && isDeepStrictEqual(raw.CastingLawLevelUpInfoList, LEVEL_IDS[templateId]), 'TEMPLATE_SOURCE_PARITY', `Template ${templateId} raw list missing or changed`);
    const refs = LEVEL_IDS[templateId].map((levelUpInfoId, sourceArrayIndex) => ({
      templateId,
      sourceField: 'ConfigDataCastingLawTemplateInfo.CastingLawLevelUpInfoList',
      sourceArrayIndex,
      levelUpInfoId,
      levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
      levelUpSourceArrayIndex: LEVEL_SOURCE_INDEX[levelUpInfoId],
      levelUpRecordLocator: `ConfigDataCastingLawLevelUpInfo#ID=${levelUpInfoId}`,
    }));
    return { templateId, templateSourceArrayIndex: templateSourceIndex[templateId], templateRecordLocator: `ConfigDataCastingLawTemplateInfo#ID=${templateId}`, sourceField: 'ConfigDataCastingLawTemplateInfo.CastingLawLevelUpInfoList', rawLevelUpInfoIds: LEVEL_IDS[templateId], references: refs };
  });
  check(isDeepStrictEqual(evidence.templateRecords, expectedTemplates), 'RAW_REFERENCE', 'exact raw array, order, indexes, or LevelUp endpoint locators drift');
  exactKeys(canonical, ['schemaVersion','scope','sourceOrder','records'], 'Canonical');
  check(canonical.schemaVersion === 1 && isDeepStrictEqual(canonical.sourceOrder, TEMPLATE_IDS_IN_SELECTION_ORDER), 'CANONICAL_SCOPE', 'canonical source ordering drift');
  check(canonical.scope === 'Ordered ConfigDataCastingLawTemplateInfo.CastingLawLevelUpInfoList references to ConfigDataCastingLawLevelUpInfo.ID for selected shared Templates; no runtime meaning.', 'CANONICAL_SCOPE', 'canonical scope text drift');
  check(isDeepStrictEqual(canonical.records, expectedTemplates.flatMap(t => t.references)), 'CANONICAL_PARITY', 'canonical relation rows differ from direct source evidence');
  check(canonical.records.length === 50 && new Set(canonical.records.map(r => `${r.templateId}:${r.sourceArrayIndex}`)).size === 50, 'DUPLICATE', 'relation duplicate or population drift');
  check(canonical.records.every(r => !Object.hasOwn(r,'heroId') && !Object.hasOwn(r,'jobId') && !Object.hasOwn(r,'level') && !Object.hasOwn(r,'materials') && !Object.hasOwn(r,'runtimeRule')), 'BOUNDARY', 'Hero membership, level semantics, material detail, or runtime meaning mixed into relation');
  return { templateCount: 5, relationCount: 50 };
}
const template29LevelIds = [141, 142, 143, 144, 145, 10141, 10142, 10143, 10144, 10145];
const template29LevelRows = [140, 141, 142, 143, 144, 390, 391, 392, 393, 394];
const levelReferenceSourceField = 'ConfigDataCastingLawTemplateInfo.CastingLawLevelUpInfoList';
const template29References = template29LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 29, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template29LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template32LevelIds = [156, 157, 158, 159, 160, 10156, 10157, 10158, 10159, 10160];
const template32LevelRows = [155, 156, 157, 158, 159, 405, 406, 407, 408, 409];
const template32References = template32LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 32, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template32LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template3LevelIds = [11, 12, 13, 14, 15, 10011, 10012, 10013, 10014, 10015];
const template3LevelRows = [10, 11, 12, 13, 14, 260, 261, 262, 263, 264];
const template3References = template3LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 3, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template3LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template4LevelIds = [16, 17, 18, 19, 20, 10016, 10017, 10018, 10019, 10020];
const template4LevelRows = [15, 16, 17, 18, 19, 265, 266, 267, 268, 269];
const template4References = template4LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 4, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template4LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template5LevelIds = [21, 22, 23, 24, 25, 10021, 10022, 10023, 10024, 10025];
const template5LevelRows = [20, 21, 22, 23, 24, 270, 271, 272, 273, 274];
const template5References = template5LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 5, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template5LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template6LevelIds = [26, 27, 28, 29, 30, 10026, 10027, 10028, 10029, 10030];
const template6LevelRows = [25, 26, 27, 28, 29, 275, 276, 277, 278, 279];
const template6References = template6LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 6, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template6LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template28LevelIds = [136, 137, 138, 139, 140, 10136, 10137, 10138, 10139, 10140];
const template28LevelRows = [135, 136, 137, 138, 139, 385, 386, 387, 388, 389];
const template28References = template28LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 28, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template28LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template36LevelIds = [176, 177, 178, 179, 180, 10176, 10177, 10178, 10179, 10180];
const template36LevelRows = [175, 176, 177, 178, 179, 425, 426, 427, 428, 429];
const template36References = template36LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 36, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template36LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template39LevelIds = [191, 192, 193, 194, 195, 10191, 10192, 10193, 10194, 10195];
const template39LevelRows = [190, 191, 192, 193, 194, 440, 441, 442, 443, 444];
const template39References = template39LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 39, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template39LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template35LevelIds = [171, 172, 173, 174, 175, 10171, 10172, 10173, 10174, 10175];
const template35LevelRows = [170, 171, 172, 173, 174, 420, 421, 422, 423, 424];
const template35References = template35LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 35, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template35LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template38LevelIds = [186, 187, 188, 189, 190, 10186, 10187, 10188, 10189, 10190];
const template38LevelRows = [185, 186, 187, 188, 189, 435, 436, 437, 438, 439];
const template38References = template38LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 38, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template38LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template19LevelIds = [91, 92, 93, 94, 95, 10091, 10092, 10093, 10094, 10095];
const template19LevelRows = [90, 91, 92, 93, 94, 340, 341, 342, 343, 344];
const template19References = template19LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 19, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template19LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template10LevelIds = [46, 47, 48, 49, 50, 10046, 10047, 10048, 10049, 10050];
const template10LevelRows = [45, 46, 47, 48, 49, 295, 296, 297, 298, 299];
const template10References = template10LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 10, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template10LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template50LevelIds = [246, 247, 248, 249, 250, 10246, 10247, 10248, 10249, 10250];
const template50LevelRows = [245, 246, 247, 248, 249, 495, 496, 497, 498, 499];
const template50References = template50LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 50, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template50LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template9LevelIds = [41, 42, 43, 44, 45, 10041, 10042, 10043, 10044, 10045];
const template9LevelRows = [40, 41, 42, 43, 44, 290, 291, 292, 293, 294];
const template9References = template9LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 9, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template9LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const template46LevelIds = [226, 227, 228, 229, 230, 10226, 10227, 10228, 10229, 10230];
const template46LevelRows = [225, 226, 227, 228, 229, 475, 476, 477, 478, 479];
const template46References = template46LevelIds.map((levelUpInfoId, sourceArrayIndex) => ({
  templateId: 46, sourceField: levelReferenceSourceField, sourceArrayIndex, levelUpInfoId,
  levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
  levelUpSourceArrayIndex: template46LevelRows[sourceArrayIndex],
  levelUpRecordLocator: 'ConfigDataCastingLawLevelUpInfo#ID=' + levelUpInfoId,
}));
const documentDigest = document => createHash('sha256').update(JSON.stringify(document)).digest('hex');

export function historicalLanceLevelReferences(canonical) {
  return { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 9), records: canonical.records.slice(0, 90) };
}

export function validateTemplate29Canonical(canonical) {
  exactKeys(canonical, ['schemaVersion', 'scope', 'sourceOrder', 'records'], 'Canonical');
  check(canonical.sourceOrder.length === 10 && canonical.sourceOrder[9] === 29 && canonical.records.length === 100,
    'T29_SCOPE', 'expected Template 29 after the nine historical templates with ten additional references');
  check(documentDigest(historicalLanceLevelReferences(canonical)) === 'b47f7cd0932f99d8cc51368ed33c1c507f4c37f17cfbb586a767f06c8c09d28c',
    'T29_SCOPE', 'historical relation owner changed');
  check(isDeepStrictEqual(canonical.records.slice(90), template29References),
    'T29_CANONICAL', 'Template 29 canonical references differ from the ordered source slots');
}

function validateThroughTemplate29(canonical) {
  const through29 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 10), records: canonical.records.slice(0, 100) };
  validateTemplate29Canonical(through29);
  check(documentDigest(through29) === 'b81c604f1123e2c5139a76b557ea8decd065c0effcb890372341f37277f7381f',
    'T32_SCOPE', 'relation owner through Template 29 changed');
}

function validateTemplate32Canonical(canonical) {
  check(canonical.sourceOrder.length === 11 && canonical.sourceOrder[10] === 32 && canonical.records.length === 110,
    'T32_SCOPE', 'expected Template 32 after Template 29 with ten additional references');
  const tail = canonical.records.slice(100, 110);
  check(isDeepStrictEqual(tail, template32References), 'T32_CANONICAL', 'Template 32 canonical references differ from the ordered source slots');
  const prior = canonical.records.slice(0, 100);
  check(prior.every(row => row.templateId !== 32 && !template32LevelIds.includes(row.levelUpInfoId)),
    'T32_CANONICAL', 'Template 32 references overlap historical slots or endpoints');
}

function throughTemplate32(canonical) {
  return { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 11), records: canonical.records.slice(0, 110) };
}

function validateTemplate3Canonical(canonical) {
  check(canonical.sourceOrder.length === 12 && canonical.sourceOrder[11] === 3 && canonical.records.length === 120,
    'T3_SCOPE', 'expected Template 3 after Template 32 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(110, 120), template3References),
    'T3_CANONICAL', 'Template 3 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 110).every(row => row.templateId !== 3 && !template3LevelIds.includes(row.levelUpInfoId)),
    'T3_CANONICAL', 'Template 3 references overlap prior slots or endpoints');
}

function checkThroughTemplate32Digest(prior) {
  check(documentDigest(prior) === '58ff70ecb69beb9ec1fb09e96dd9e36a9a026362991ca43ee92fd2b27d30677a',
    'T3_SCOPE', 'relation owner through Template 32 changed');
}

function validateThroughTemplate3(canonical) {
  const through3 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 12), records: canonical.records.slice(0, 120) };
  validateTemplate3Canonical(through3);
  check(documentDigest(through3) === '384165e089df5d06e1fd76141c8fa8eb60a9a13866d340bece56108e2f2d6429',
    'T4_SCOPE', 'relation owner through Template 3 changed');
}

function validateTemplate4Canonical(canonical) {
  check(canonical.sourceOrder.length === 13 && canonical.sourceOrder[12] === 4 && canonical.records.length === 130,
    'T4_SCOPE', 'expected Template 4 after Template 3 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(120, 130), template4References),
    'T4_CANONICAL', 'Template 4 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 120).every(row => row.templateId !== 4 && !template4LevelIds.includes(row.levelUpInfoId)),
    'T4_CANONICAL', 'Template 4 references overlap prior slots or endpoints');
}

function validateThroughTemplate4(canonical) {
  const through4 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 13), records: canonical.records.slice(0, 130) };
  validateTemplate4Canonical(through4);
  check(documentDigest(through4) === 'f65670922e406e9677fce61c3db5676c1104053f8bc459c6206ac5ca37910223',
    'T5_SCOPE', 'relation owner through Template 4 changed');
}

function validateTemplate5Canonical(canonical) {
  check(canonical.sourceOrder.length === 14 && canonical.sourceOrder[13] === 5 && canonical.records.length === 140,
    'T5_SCOPE', 'expected Template 5 after Template 4 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(130, 140), template5References),
    'T5_CANONICAL', 'Template 5 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 130).every(row => row.templateId !== 5 && !template5LevelIds.includes(row.levelUpInfoId)),
    'T5_CANONICAL', 'Template 5 references overlap prior slots or endpoints');
}

function validateThroughTemplate5(canonical) {
  const through5 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 14), records: canonical.records.slice(0, 140) };
  validateTemplate5Canonical(through5);
  check(documentDigest(through5) === 'd85669af096e3f71b7f9a881f2f2e3509d412aff2f90ebf870de83d74bfda342',
    'T6_SCOPE', 'relation owner through Template 5 changed');
}

function validateTemplate6Canonical(canonical) {
  check(canonical.sourceOrder.length === 15 && canonical.sourceOrder[14] === 6 && canonical.records.length === 150,
    'T6_SCOPE', 'expected Template 6 after Template 5 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(140, 150), template6References),
    'T6_CANONICAL', 'Template 6 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 140).every(row => row.templateId !== 6 && !template6LevelIds.includes(row.levelUpInfoId)),
    'T6_CANONICAL', 'Template 6 references overlap prior slots or endpoints');
}

function validateThroughTemplate6(canonical) {
  const through6 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 15), records: canonical.records.slice(0, 150) };
  validateTemplate6Canonical(through6);
  check(documentDigest(through6) === '74e5f2fc203e895be540b6e811903486c56e6c4e7d9fcc0882706dafabd825ef',
    'T28_SCOPE', 'relation owner through Template 6 changed');
}

function validateTemplate28Canonical(canonical) {
  check(canonical.sourceOrder.length === 16 && canonical.sourceOrder[15] === 28 && canonical.records.length === 160,
    'T28_SCOPE', 'expected Template 28 after Template 6 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(150, 160), template28References),
    'T28_CANONICAL', 'Template 28 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 150).every(row => row.templateId !== 28 && !template28LevelIds.includes(row.levelUpInfoId)),
    'T28_CANONICAL', 'Template 28 references overlap prior slots or endpoints');
}

function validateThroughTemplate28(canonical) {
  const through28 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 16), records: canonical.records.slice(0, 160) };
  validateTemplate28Canonical(through28);
  check(documentDigest(through28) === 'bccb653a1b12d8373ccb1933de76b1530fd9473b68db3e538216db14b70d32c3',
    'T36_SCOPE', 'relation owner through Template 28 changed');
}

function validateTemplate36Canonical(canonical) {
  check(canonical.sourceOrder.length === 17 && canonical.sourceOrder[16] === 36 && canonical.records.length === 170,
    'T36_SCOPE', 'expected Template 36 after Template 28 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(160, 170), template36References),
    'T36_CANONICAL', 'Template 36 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 160).every(row => row.templateId !== 36 && !template36LevelIds.includes(row.levelUpInfoId)),
    'T36_CANONICAL', 'Template 36 references overlap prior slots or endpoints');
}

function validateThroughTemplate36(canonical) {
  const through36 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 17), records: canonical.records.slice(0, 170) };
  validateTemplate36Canonical(through36);
  check(documentDigest(through36) === 'bc1eb4ff1b4f9a55480590dbda61587525235e7502cce14a92de296ad3d9159d',
    'T39_SCOPE', 'relation owner through Template 36 changed');
}

function validateTemplate39Canonical(canonical) {
  check(canonical.sourceOrder.length === 18 && canonical.sourceOrder[17] === 39 && canonical.records.length === 180,
    'T39_SCOPE', 'expected Template 39 after Template 36 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(170, 180), template39References),
    'T39_CANONICAL', 'Template 39 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 170).every(row => row.templateId !== 39 && !template39LevelIds.includes(row.levelUpInfoId)),
    'T39_CANONICAL', 'Template 39 references overlap prior slots or endpoints');
}

function validateThroughTemplate39(canonical) {
  const through39 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 18), records: canonical.records.slice(0, 180) };
  validateTemplate39Canonical(through39);
  check(documentDigest(through39) === '2d8dfe94cdae8736b4e588ceed54a043085cd2df8594ae7b268de6ff8c274126',
    'THROUGH_T39_DOCUMENTS', 'relation owner through Template 39 changed');
}

function validateTemplate35Canonical(canonical) {
  check(canonical.sourceOrder.length === 19 && canonical.sourceOrder[18] === 35 && canonical.records.length === 190,
    'T35_SCOPE', 'expected Template 35 after Template 39 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(180, 190), template35References),
    'T35_CANONICAL', 'Template 35 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 180).every(row => row.templateId !== 35 && !template35LevelIds.includes(row.levelUpInfoId)),
    'T35_CANONICAL', 'Template 35 references overlap prior slots or endpoints');
}

function validateThroughTemplate35(canonical) {
  const through35 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 19), records: canonical.records.slice(0, 190) };
  validateTemplate35Canonical(through35);
  check(documentDigest(through35) === '4aa10dcf8ac20e50de0faf98ad519c93adf8fd89d0bab89ddc1edba5928f753d',
    'THROUGH_T35_DOCUMENTS', 'relation owner through Template 35 changed');
}

function validateTemplate38Canonical(canonical) {
  check(canonical.sourceOrder.length === 20 && canonical.sourceOrder[19] === 38 && canonical.records.length === 200,
    'T38_SCOPE', 'expected Template 38 after Template 35 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(190, 200), template38References),
    'T38_CANONICAL', 'Template 38 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 190).every(row => row.templateId !== 38 && !template38LevelIds.includes(row.levelUpInfoId)),
    'T38_CANONICAL', 'Template 38 references overlap prior slots or endpoints');
}

function validateThroughTemplate38(canonical) {
  const through38 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 20), records: canonical.records.slice(0, 200) };
  validateTemplate38Canonical(through38);
  check(documentDigest(through38) === 'a9aea28a8a686af1bc248c09272c75f733af22f780a7cbecfd0bc3a6ca84dea0',
    'THROUGH_T38_DOCUMENTS', 'relation owner through Template 38 changed');
}

function validateTemplate19Canonical(canonical) {
  check(canonical.sourceOrder.length === 21 && canonical.sourceOrder[20] === 19 && canonical.records.length === 210,
    'T19_SCOPE', 'expected Template 19 after Template 38 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(200, 210), template19References),
    'T19_CANONICAL', 'Template 19 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 200).every(row => row.templateId !== 19 && !template19LevelIds.includes(row.levelUpInfoId)),
    'T19_CANONICAL', 'Template 19 references overlap prior slots or endpoints');
}

function validateThroughTemplate19(canonical) {
  const through19 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 21), records: canonical.records.slice(0, 210) };
  validateTemplate19Canonical(through19);
  check(documentDigest(through19) === 'ef7caabe6655bdb2400a852579c6c7fe2462069bb5e70ade86b311aa2bf1e124',
    'THROUGH_T19_DOCUMENTS', 'relation owner through Template 19 changed');
}

function validateTemplate10Canonical(canonical) {
  check(canonical.sourceOrder.length === 22 && canonical.sourceOrder[21] === 10 && canonical.records.length === 220,
    'T10_SCOPE', 'expected Template 10 after Template 19 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(210, 220), template10References),
    'T10_CANONICAL', 'Template 10 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 210).every(row => row.templateId !== 10 && !template10LevelIds.includes(row.levelUpInfoId)),
    'T10_CANONICAL', 'Template 10 references overlap prior slots or endpoints');
}

function validateThroughTemplate10(canonical) {
  const through10 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 22), records: canonical.records.slice(0, 220) };
  validateTemplate10Canonical(through10);
  check(documentDigest(through10) === '544c1800d91cebd9f2a259536d211dc5eb676d4b5d6894a4d145e00229320f19',
    'THROUGH_T10_DOCUMENTS', 'relation owner through Template 10 changed');
}

function validateTemplate50Canonical(canonical) {
  check(canonical.sourceOrder.length === 23 && canonical.sourceOrder[22] === 50 && canonical.records.length === 230,
    'T50_SCOPE', 'expected Template 50 after Template 10 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(220, 230), template50References),
    'T50_CANONICAL', 'Template 50 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 220).every(row => row.templateId !== 50 && !template50LevelIds.includes(row.levelUpInfoId)),
    'T50_CANONICAL', 'Template 50 references overlap prior slots or endpoints');
}

function validateThroughTemplate50(canonical) {
  const through50 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 23), records: canonical.records.slice(0, 230) };
  validateTemplate50Canonical(through50);
  check(documentDigest(through50) === '41065d70bdb2d6ede9b5d27527da485556e383d17cad31551b8df8a3d67a9363',
    'THROUGH_T50_DOCUMENTS', 'relation owner through Template 50 changed');
}

function validateTemplate9Canonical(canonical) {
  check(canonical.sourceOrder.length === 24 && canonical.sourceOrder[23] === 9 && canonical.records.length === 240,
    'T9_SCOPE', 'expected Template 9 after Template 50 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(230, 240), template9References),
    'T9_CANONICAL', 'Template 9 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 230).every(row => row.templateId !== 9 && !template9LevelIds.includes(row.levelUpInfoId)),
    'T9_CANONICAL', 'Template 9 references overlap prior slots or endpoints');
}

function validateTemplate46Canonical(canonical) {
  check(canonical.sourceOrder.length === 25 && canonical.sourceOrder[24] === 46 && canonical.records.length === 250,
    'T46_SCOPE', 'expected Template 46 after Template 9 with ten additional references');
  check(isDeepStrictEqual(canonical.records.slice(240, 250), template46References),
    'T46_CANONICAL', 'Template 46 canonical references differ from the ordered source slots');
  check(canonical.records.slice(0, 240).every(row => row.templateId !== 46 && !template46LevelIds.includes(row.levelUpInfoId)),
    'T46_CANONICAL', 'Template 46 references overlap prior slots or endpoints');
}

function validateNewTemplate9(canonical) {
  const through9 = { ...canonical, sourceOrder: canonical.sourceOrder.slice(0, 24), records: canonical.records.slice(0, 240) };
  validateTemplate9Canonical(through9);
}

export function validateProductionLevelReferences(canonical) {
  const prior = throughTemplate32(canonical);
  validateThroughTemplate29(prior);
  validateTemplate32Canonical(prior);
  checkThroughTemplate32Digest(prior);
  validateThroughTemplate3(canonical);
  validateThroughTemplate4(canonical);
  validateThroughTemplate5(canonical);
  validateThroughTemplate6(canonical);
  validateThroughTemplate28(canonical);
  validateThroughTemplate36(canonical);
  validateThroughTemplate39(canonical);
  validateThroughTemplate35(canonical);
  validateThroughTemplate38(canonical);
  validateThroughTemplate19(canonical);
  validateThroughTemplate10(canonical);
  validateThroughTemplate50(canonical);
  validateNewTemplate9(canonical);
  validateTemplate46Canonical(canonical);
}

export function validateFullTemplateLevelReferences({ evidence, canonical, templateEvidence, templateCanonical }) {
  const { template46, template9, ...through50Evidence } = evidence;
  const { template50, ...through10Evidence } = through50Evidence;
  const { template10, ...through19Evidence } = through10Evidence;
  const { template19, ...through38Evidence } = through19Evidence;
  const { template38, ...through35Evidence } = through38Evidence;
  const { template35, ...through39Evidence } = through35Evidence;
  const { template39, ...through36Evidence } = through39Evidence;
  const { template36, ...through28Evidence } = through36Evidence;
  const { template28, ...through6Evidence } = through28Evidence;
  const { template6, ...through5Evidence } = through6Evidence;
  const { template5, ...through4Evidence } = through5Evidence;
  const { template4, ...through3Evidence } = through4Evidence;
  const { template3, ...through32Evidence } = through3Evidence;
  const { template32, ...through29Evidence } = through32Evidence;
  const { template29, ...historicalEvidence } = through29Evidence;
  validateCastingLawTemplateLevelReferencesData({
    evidence: historicalEvidence, canonical: lianaCastingInput(CANONICAL, canonical),
    templateEvidence, templateCanonical: lianaCastingInput(TEMPLATE_CANONICAL, templateCanonical),
  });
  check(documentDigest(historicalEvidence) === 'ad726abce1140a2bb14cd17c71a63e4a7d3b134dcadf8efd767ca2c2b36b38a7',
    'T29_SCOPE', 'historical relation evidence changed');
  check(template29?.templateId === 29 && template29.templateSourceArrayIndex === 28
    && template29.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=29'
    && template29.sourceField === levelReferenceSourceField && Array.isArray(template29.references)
    && template29.references.length === 10, 'T29_SCOPE', 'missing or invalid Template 29 evidence');
  exactKeys(template29, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 29');
  check(isDeepStrictEqual(template29.rawLevelUpInfoIds, template29LevelIds),
    'T29_SOURCE_ORDER', 'Template 29 source level order changed');
  check(isDeepStrictEqual(template29.references, template29References),
    'T29_LEVEL_LOCATOR', 'Template 29 source references or physical locators changed');
  const prior = throughTemplate32(canonical);
  validateThroughTemplate29(prior);
  check(documentDigest(through29Evidence) === '8d8c3edaf14cf250b19aaebd27bd527069e1928f9bbe60dbf2e1fe4424fb192f',
    'T32_SCOPE', 'relation evidence through Template 29 changed');
  check(template32?.templateId === 32 && template32.templateSourceArrayIndex === 31
    && template32.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=32'
    && template32.sourceField === levelReferenceSourceField && Array.isArray(template32.references)
    && template32.references.length === 10, 'T32_SCOPE', 'missing or invalid Template 32 evidence');
  exactKeys(template32, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 32');
  check(isDeepStrictEqual(template32.rawLevelUpInfoIds, template32LevelIds), 'T32_SOURCE_ORDER', 'Template 32 source level order changed');
  check(isDeepStrictEqual(template32.references, template32References), 'T32_LEVEL_LOCATOR', 'Template 32 source references or physical locators changed');
  validateTemplate32Canonical(prior);
  checkThroughTemplate32Digest(prior);
  check(documentDigest(through32Evidence) === 'd33363ed2d9cb79210d1eb27ce4476620c05a3e483f930ff96e2eed8085c1a2e',
    'T3_SCOPE', 'relation evidence through Template 32 changed');
  check(template3?.templateId === 3 && template3.templateSourceArrayIndex === 2
    && template3.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=3'
    && template3.sourceField === levelReferenceSourceField && Array.isArray(template3.references)
    && template3.references.length === 10, 'T3_SCOPE', 'missing or invalid Template 3 evidence');
  exactKeys(template3, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 3');
  check(isDeepStrictEqual(template3.rawLevelUpInfoIds, template3LevelIds), 'T3_SOURCE_ORDER', 'Template 3 source level order changed');
  check(isDeepStrictEqual(template3.references, template3References), 'T3_LEVEL_LOCATOR', 'Template 3 source references or physical locators changed');
  validateThroughTemplate3(canonical);
  check(documentDigest(through3Evidence) === 'fff9bd3e790edda54d8a1ddbbcada146a41d2e56cde3c4ca0d323f432ccf1964',
    'T4_SCOPE', 'relation evidence through Template 3 changed');
  check(template4?.templateId === 4 && template4.templateSourceArrayIndex === 3
    && template4.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=4'
    && template4.sourceField === levelReferenceSourceField && Array.isArray(template4.references)
    && template4.references.length === 10, 'T4_SCOPE', 'missing or invalid Template 4 evidence');
  exactKeys(template4, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 4');
  check(isDeepStrictEqual(template4.rawLevelUpInfoIds, template4LevelIds), 'T4_SOURCE_ORDER', 'Template 4 source level order changed');
  check(isDeepStrictEqual(template4.references, template4References), 'T4_LEVEL_LOCATOR', 'Template 4 source references or physical locators changed');
  validateThroughTemplate4(canonical);
  check(documentDigest(through4Evidence) === 'b429200c9b58f46d9d6a88698583bd8bc62efba6c38138f906ef0332bf65b629',
    'T5_SCOPE', 'relation evidence through Template 4 changed');
  check(template5?.templateId === 5 && template5.templateSourceArrayIndex === 4
    && template5.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=5'
    && template5.sourceField === levelReferenceSourceField && Array.isArray(template5.references)
    && template5.references.length === 10, 'T5_SCOPE', 'missing or invalid Template 5 evidence');
  exactKeys(template5, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 5');
  check(isDeepStrictEqual(template5.rawLevelUpInfoIds, template5LevelIds), 'T5_SOURCE_ORDER', 'Template 5 source level order changed');
  check(isDeepStrictEqual(template5.references, template5References), 'T5_LEVEL_LOCATOR', 'Template 5 source references or physical locators changed');
  validateThroughTemplate5(canonical);
  check(documentDigest(through5Evidence) === '133fc501d3e7b11c6457f41c58a9b7435ba256707f28f2aa4ccb1f8e8b7f6b29',
    'T6_SCOPE', 'relation evidence through Template 5 changed');
  check(template6?.templateId === 6 && template6.templateSourceArrayIndex === 5
    && template6.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=6'
    && template6.sourceField === levelReferenceSourceField && Array.isArray(template6.references)
    && template6.references.length === 10, 'T6_SCOPE', 'missing or invalid Template 6 evidence');
  exactKeys(template6, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 6');
  check(isDeepStrictEqual(template6.rawLevelUpInfoIds, template6LevelIds), 'T6_SOURCE_ORDER', 'Template 6 source level order changed');
  check(isDeepStrictEqual(template6.references, template6References), 'T6_LEVEL_LOCATOR', 'Template 6 source references or physical locators changed');
  validateThroughTemplate6(canonical);
  check(documentDigest(through6Evidence) === 'ae3f20281d68b14e0a386ee85608b43f9c7e4de8c1e293ed805e5afde4f325fc',
    'T28_SCOPE', 'relation evidence through Template 6 changed');
  check(template28?.templateId === 28 && template28.templateSourceArrayIndex === 27
    && template28.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=28'
    && template28.sourceField === levelReferenceSourceField && Array.isArray(template28.references)
    && template28.references.length === 10, 'T28_SCOPE', 'missing or invalid Template 28 evidence');
  exactKeys(template28, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 28');
  check(isDeepStrictEqual(template28.rawLevelUpInfoIds, template28LevelIds), 'T28_SOURCE_ORDER', 'Template 28 source level order changed');
  check(isDeepStrictEqual(template28.references, template28References), 'T28_LEVEL_LOCATOR', 'Template 28 source references or physical locators changed');
  validateThroughTemplate28(canonical);
  check(documentDigest(through28Evidence) === 'a52b06a95e3d0daf8ec0f1637b3d028e5e06aa27c89881f662ee251124ff8d7b',
    'T36_SCOPE', 'relation evidence through Template 28 changed');
  check(template36?.templateId === 36 && template36.templateSourceArrayIndex === 35
    && template36.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=36'
    && template36.sourceField === levelReferenceSourceField && Array.isArray(template36.references)
    && template36.references.length === 10, 'T36_SCOPE', 'missing or invalid Template 36 evidence');
  exactKeys(template36, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 36');
  check(isDeepStrictEqual(template36.rawLevelUpInfoIds, template36LevelIds), 'T36_SOURCE_ORDER', 'Template 36 source level order changed');
  check(isDeepStrictEqual(template36.references, template36References), 'T36_LEVEL_LOCATOR', 'Template 36 source references or physical locators changed');
  validateThroughTemplate36(canonical);
  check(documentDigest(through36Evidence) === '41504066bd295684704da54d619a011e8ce9378fc13f60794e7a23005ca0de67',
    'T39_SCOPE', 'relation evidence through Template 36 changed');
  check(template39?.templateId === 39 && template39.templateSourceArrayIndex === 38
    && template39.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=39'
    && template39.sourceField === levelReferenceSourceField && Array.isArray(template39.references)
    && template39.references.length === 10, 'T39_SCOPE', 'missing or invalid Template 39 evidence');
  exactKeys(template39, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 39');
  check(isDeepStrictEqual(template39.rawLevelUpInfoIds, template39LevelIds), 'T39_SOURCE_ORDER', 'Template 39 source level order changed');
  check(isDeepStrictEqual(template39.references, template39References), 'T39_LEVEL_LOCATOR', 'Template 39 source references or physical locators changed');
  validateThroughTemplate39(canonical);
  check(documentDigest(through39Evidence) === 'a8d516fd9c17725a423185313f7a63683038ffd6bc3c6b21bc952ff8a0bc6c5e',
    'THROUGH_T39_DOCUMENTS', 'relation evidence through Template 39 changed');
  check(template35?.templateId === 35 && template35.templateSourceArrayIndex === 34
    && template35.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=35'
    && template35.sourceField === levelReferenceSourceField && Array.isArray(template35.references)
    && template35.references.length === 10, 'T35_SCOPE', 'missing or invalid Template 35 evidence');
  exactKeys(template35, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 35');
  check(isDeepStrictEqual(template35.rawLevelUpInfoIds, template35LevelIds), 'T35_SOURCE_ORDER', 'Template 35 source level order changed');
  check(isDeepStrictEqual(template35.references, template35References), 'T35_LEVEL_LOCATOR', 'Template 35 source references or physical locators changed');
  validateThroughTemplate35(canonical);
  check(documentDigest(through35Evidence) === 'e2ae4022b59e9b605b0db59799bf1f8c76dcdfc16cfc16be5690e9966669fdb7',
    'THROUGH_T35_DOCUMENTS', 'relation evidence through Template 35 changed');
  check(template38?.templateId === 38 && template38.templateSourceArrayIndex === 37
    && template38.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=38'
    && template38.sourceField === levelReferenceSourceField && Array.isArray(template38.references)
    && template38.references.length === 10, 'T38_SCOPE', 'missing or invalid Template 38 evidence');
  exactKeys(template38, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 38');
  check(isDeepStrictEqual(template38.rawLevelUpInfoIds, template38LevelIds), 'T38_SOURCE_ORDER', 'Template 38 source level order changed');
  check(isDeepStrictEqual(template38.references, template38References), 'T38_LEVEL_LOCATOR', 'Template 38 source references or physical locators changed');
  validateThroughTemplate38(canonical);
  check(documentDigest(through38Evidence) === '1babe634e472aae5215b47cf4fa3044430f5c967d519cd664d04c96ade93c906',
    'THROUGH_T38_DOCUMENTS', 'relation evidence through Template 38 changed');
  check(template19?.templateId === 19 && template19.templateSourceArrayIndex === 18
    && template19.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=19'
    && template19.sourceField === levelReferenceSourceField && Array.isArray(template19.references)
    && template19.references.length === 10, 'T19_SCOPE', 'missing or invalid Template 19 evidence');
  exactKeys(template19, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 19');
  check(isDeepStrictEqual(template19.rawLevelUpInfoIds, template19LevelIds), 'T19_SOURCE_ORDER', 'Template 19 source level order changed');
  check(isDeepStrictEqual(template19.references, template19References), 'T19_LEVEL_LOCATOR', 'Template 19 source references or physical locators changed');
  validateThroughTemplate19(canonical);
  check(documentDigest(through19Evidence) === '86b47bcc681aa13c799e7fb107920bb4abec9b6825cfaf4c9a89d816a618e9e1',
    'THROUGH_T19_DOCUMENTS', 'relation evidence through Template 19 changed');
  check(template10?.templateId === 10 && template10.templateSourceArrayIndex === 9
    && template10.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=10'
    && template10.sourceField === levelReferenceSourceField && Array.isArray(template10.references)
    && template10.references.length === 10, 'T10_SCOPE', 'missing or invalid Template 10 evidence');
  exactKeys(template10, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 10');
  check(isDeepStrictEqual(template10.rawLevelUpInfoIds, template10LevelIds), 'T10_SOURCE_ORDER', 'Template 10 source level order changed');
  check(isDeepStrictEqual(template10.references, template10References), 'T10_LEVEL_LOCATOR', 'Template 10 source references or physical locators changed');
  validateThroughTemplate10(canonical);
  check(documentDigest(through10Evidence) === '84d0851cc9f3f236e998e9d9597bf7eedf48aa81ea58f1d1365e3430ec47d029',
    'THROUGH_T10_DOCUMENTS', 'relation evidence through Template 10 changed');
  check(template50?.templateId === 50 && template50.templateSourceArrayIndex === 49
    && template50.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=50'
    && template50.sourceField === levelReferenceSourceField && Array.isArray(template50.references)
    && template50.references.length === 10, 'T50_SCOPE', 'missing or invalid Template 50 evidence');
  exactKeys(template50, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 50');
  check(isDeepStrictEqual(template50.rawLevelUpInfoIds, template50LevelIds), 'T50_SOURCE_ORDER', 'Template 50 source level order changed');
  check(isDeepStrictEqual(template50.references, template50References), 'T50_LEVEL_LOCATOR', 'Template 50 source references or physical locators changed');
  validateThroughTemplate50(canonical);
  check(documentDigest(through50Evidence) === '320554c00bf7ed3d557b5840e07c5d18a24c866790d98a13cbd0def6ffda7cce',
    'THROUGH_T50_DOCUMENTS', 'relation evidence through Template 50 changed');
  check(template9?.templateId === 9 && template9.templateSourceArrayIndex === 8
    && template9.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=9'
    && template9.sourceField === levelReferenceSourceField && Array.isArray(template9.references)
    && template9.references.length === 10, 'T9_SCOPE', 'missing or invalid Template 9 evidence');
  exactKeys(template9, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 9');
  check(isDeepStrictEqual(template9.rawLevelUpInfoIds, template9LevelIds), 'T9_SOURCE_ORDER', 'Template 9 source level order changed');
  check(isDeepStrictEqual(template9.references, template9References), 'T9_LEVEL_LOCATOR', 'Template 9 source references or physical locators changed');
  validateNewTemplate9(canonical);
  check(template46?.templateId === 46 && template46.templateSourceArrayIndex === 45
    && template46.templateRecordLocator === 'ConfigDataCastingLawTemplateInfo#ID=46'
    && template46.sourceField === levelReferenceSourceField && Array.isArray(template46.references)
    && template46.references.length === 10, 'T46_SCOPE', 'missing or invalid Template 46 evidence');
  exactKeys(template46, ['templateId', 'templateSourceArrayIndex', 'templateRecordLocator', 'sourceField', 'rawLevelUpInfoIds', 'references'], 'Template 46');
  check(isDeepStrictEqual(template46.rawLevelUpInfoIds, template46LevelIds), 'T46_SOURCE_ORDER', 'Template 46 source level order changed');
  check(isDeepStrictEqual(template46.references, template46References), 'T46_LEVEL_LOCATOR', 'Template 46 source references or physical locators changed');
  validateTemplate46Canonical(canonical);
  return { templateCount: canonical.sourceOrder.length, relationCount: canonical.records.length };
}

export async function validateCastingLawTemplateLevelReferences(root = process.cwd()) {
  const [evidence, canonical, templateEvidence, templateCanonical] = await Promise.all([
    readJson(root,EVIDENCE),readJson(root,CANONICAL),readJson(root,TEMPLATE_EVIDENCE),readJson(root,TEMPLATE_CANONICAL),
  ]);
  const result = validateFullTemplateLevelReferences({ evidence, canonical, templateEvidence, templateCanonical });
  process.stdout.write(`Casting Law Template-LevelUp references: PASS (templates=${result.templateCount}; ordered relations=${result.relationCount}; no runtime or material meaning)\n`);
  return result;
}
if (process.argv[1] && resolve(process.argv[1]) === resolve('tools/validate-casting-law-template-level-references.mjs')) await validateCastingLawTemplateLevelReferences();
