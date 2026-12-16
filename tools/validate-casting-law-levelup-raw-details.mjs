import { pathToFileURL } from 'node:url';
import { lianaCastingInput } from './liana-casting-input.mjs';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const E = 'evidence/source/jobs/casting-law-levelup-raw-details.v1.json';
const C = 'canonical/casting-law-levelup-raw-details.v1.json';
const REL = 'canonical/casting-law-template-level-references.v1.json';
const MAT = 'canonical/casting-law-levelup-material-references.v1.json';
const SOURCE_SNAPSHOT = { repository: 'LuceatLuxVestra42/langrisser-future-guide', commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c', tree: '08e1e6c2773730e60b258940e31494f68d65f86a', configDataSubtree: 'b18983f60cb054c2e6e094d64cdb98979211d7fc' };
const SOURCE = { path: 'data/configdata/ConfigDataCastingLawLevelUpInfo.json', blobSha1: '83b99ebff9c54523d7f9476b92e8b3d59229179f', sha256: '07b91384b3dab506d501d74b4e70b6535b84f5d620e0082c3e557afec146e849', byteLength: 232171, recordCount: 500 };
const IDS = [66,67,68,69,70,10066,10067,10068,10069,10070,56,57,58,59,60,10056,10057,10058,10059,10060,181,182,183,184,185,10181,10182,10183,10184,10185,196,197,198,199,200,10196,10197,10198,10199,10200,201,202,203,204,205,10201,10202,10203,10204,10205];
const INDEXES = [65,66,67,68,69,315,316,317,318,319,55,56,57,58,59,305,306,307,308,309,180,181,182,183,184,430,431,432,433,434,195,196,197,198,199,445,446,447,448,449,200,201,202,203,204,450,451,452,453,454];
const FIELD_NAMES = ['ID','LevelUpGoldCost','LevelupMaterialsCost','Name','PreCastingLawLevelID','Property1_ID','Property1_Value','Property2_ID','Property2_Value','Property3_ID','Property3_Value','Property4_ID','Property4_Value','Property5_ID','Property5_Value','Property6_ID','Property6_Value'];
const PROJECTION_SHA256 = '4a1dad08b5220552eaf19f08cd17911b75e7fb6ebdd33963942dc9170fde0cbb';
const INVENTORY_SHA256 = 'e68c88561667afef5162cca895d0647aafe2adb55fdae8d8a66ba5a389c2e5e8';
const check = (x, code, message) => { if (!x) throw new Error(`Casting Law LevelUp raw-detail validation failed [${code}]: ${message}`); };
const exactKeys = (x, keys, label) => check(x && typeof x === 'object' && !Array.isArray(x) && isDeepStrictEqual(Object.keys(x).sort(), [...keys].sort()), 'SCHEMA', `${label} keys drift`);
const read = async (root, path) => lianaCastingInput(path, JSON.parse(await readFile(resolve(root, path), 'utf8')));
const digest = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export function validateCastingLawLevelUpRawDetailsData({ evidence, canonical, references, materials }) {
  check(evidence.schemaVersion === 1 && evidence.claimType === 'casting-law-levelup-raw-details' && evidence.owner === 'shared-casting-law-levelup-raw-detail', 'EVIDENCE', 'owner/schema identity drift');
  check(isDeepStrictEqual(evidence.sourceSnapshot, SOURCE_SNAPSHOT) && isDeepStrictEqual(evidence.source, SOURCE), 'SOURCE_PIN', 'source commit/tree/blob/hash/length/population drift');
  check(isDeepStrictEqual(evidence.admittedFields, ['ID','Name','LevelUpGoldCost']), 'ADMISSION_FIELDS', 'admitted source field set drift');
  check(evidence.selectionEvidence?.referenceCanonical === REL && isDeepStrictEqual(evidence.selectionEvidence?.templateIdsInSourceOrder, [14,12,37,40,41]), 'SELECTION', 'reference selection contract drift');
  check(references?.records?.length === 50 && materials?.records?.length === 115 && materials?.itemEndpoints?.length === 18, 'EXISTING_CLAIMS', 'existing LevelUp relation/material/ItemInfo scope drift');
  check(isDeepStrictEqual(references.records.map(r => r.levelUpInfoId), IDS) && isDeepStrictEqual(references.records.map(r => r.levelUpSourceArrayIndex), INDEXES), 'REFERENCE_ORDER', 'selected IDs/indexes differ from existing ordered Template references');
  check(evidence.selectionEvidence.levelUpIdsInReferenceOrder.length === 50 && isDeepStrictEqual(evidence.selectionEvidence.levelUpIdsInReferenceOrder, IDS), 'SELECTION_IDS', 'evidence selection differs from existing reference order');
  const referenceRows = references.records.map(r => ({ templateId: r.templateId, sourceField: r.sourceField, sourceArrayIndex: r.sourceArrayIndex, levelUpInfoId: r.levelUpInfoId, levelUpEndpointNamespace: r.levelUpEndpointNamespace, levelUpSourceArrayIndex: r.levelUpSourceArrayIndex, levelUpRecordLocator: r.levelUpRecordLocator }));
  check(isDeepStrictEqual(evidence.selectionEvidence.referenceRows, referenceRows), 'REFERENCE_PROVENANCE', 'reference rows no longer match prior canonical');
  check(Array.isArray(evidence.records) && evidence.records.length === 50, 'POPULATION', 'expected exactly 50 selected source records');
  check(isDeepStrictEqual(evidence.records.map(r => r.levelUpInfoId), IDS) && isDeepStrictEqual(evidence.records.map(r => r.sourceArrayIndex), INDEXES), 'SOURCE_LOCATOR', 'record ID/index order drift');
  check(evidence.records.every(r => r.recordLocator === `ConfigDataCastingLawLevelUpInfo#ID=${r.levelUpInfoId}`), 'RECORD_LOCATOR', 'source locator drift');
  check(evidence.records.every(r => r.rawFields?.ID === r.levelUpInfoId && Number.isSafeInteger(r.rawFields.ID) && typeof r.rawFields.Name === 'string' && typeof r.rawFields.LevelUpGoldCost === 'number' && Number.isFinite(r.rawFields.LevelUpGoldCost)), 'RAW_TYPES', 'admitted field value/type mismatch');
  check(evidence.records.every(r => isDeepStrictEqual(Object.keys(r.rawFields).sort(), ['ID','LevelUpGoldCost','Name'].sort())), 'RAW_FIELD_SET', 'non-admitted field present in admitted projection');
  check(evidence.records.every(r => Array.isArray(r.fieldInventory) && isDeepStrictEqual(r.fieldInventory.map(f => f.field), FIELD_NAMES)), 'FIELD_INVENTORY', 'source field inventory drift');
  check(evidence.records.every(r => r.fieldInventory.every(f => f.admitted === ['ID','Name','LevelUpGoldCost'].includes(f.field) && ['PRESENT','ABSENT','NULL','EMPTY_STRING','EMPTY_ARRAY','EMPTY_OBJECT','ZERO'].includes(f.state))), 'FIELD_STATES', 'field state or admission marker invalid');
  check(digest(evidence.records.map(r => ({ ID:r.rawFields.ID, Name:r.rawFields.Name, LevelUpGoldCost:r.rawFields.LevelUpGoldCost }))) === PROJECTION_SHA256, 'SOURCE_PROJECTION', 'independently pinned ID/Name/GoldCost projection mismatch');
  check(digest(evidence.records.map(r => ({ ID:r.levelUpInfoId, fields:r.fieldInventory }))) === INVENTORY_SHA256, 'FIELD_INVENTORY_PIN', 'independently pinned source field inventory mismatch');
  exactKeys(canonical, ['schemaVersion','scope','sourceOrder','records'], 'Canonical');
  check(canonical.schemaVersion === 1 && canonical.scope === 'Selected shared Casting Law LevelUp raw fields keyed only by ConfigDataCastingLawLevelUpInfo.ID: ID, Name, LevelUpGoldCost. Source-native values only; no runtime cost/consumption semantics or publication.', 'CANONICAL_SCOPE', 'scope drift');
  check(isDeepStrictEqual(canonical.sourceOrder, IDS) && canonical.records.length === 50, 'CANONICAL_ORDER', 'canonical source order/population drift');
  const expected = evidence.records.map(r => ({ levelUpInfoId:r.levelUpInfoId, rawFields:r.rawFields, provenance:`${E}#records/ID=${r.levelUpInfoId}` }));
  check(isDeepStrictEqual(canonical.records, expected), 'CANONICAL_PARITY', 'canonical records differ from directly evidenced source projection');
  check(canonical.records.every(r => !Object.hasOwn(r,'heroId') && !Object.hasOwn(r,'templateId') && !Object.hasOwn(r,'materials') && !Object.hasOwn(r,'runtimeCost') && !Object.hasOwn(r,'publication')), 'BOUNDARY', 'context, material, runtime, or publication semantics mixed into raw identity');
  check(evidence.interpretation?.limitation === 'No gold deduction, resource consumption, application timing, success condition, UI cost display policy, material change, previous-Level relation, Property semantics, localization, publication, or runtime rule is admitted.', 'LIMITATION', 'semantic limitation drift');
  return { levelUpRecords:50, templateReferences:50, materialRows:115, itemEndpoints:18 };
}

export async function validateCastingLawLevelUpRawDetails(root = process.cwd()) {
  const [evidence, canonical, references, materials] = await Promise.all([read(root,E),read(root,C),read(root,REL),read(root,MAT)]);
  const result = validateCastingLawLevelUpRawDetailsData({ evidence, canonical, references, materials });
  process.stdout.write(`Casting Law LevelUp raw details: PASS (records=${result.levelUpRecords}; reference rows=${result.templateReferences}; existing material rows=${result.materialRows}; ItemInfo endpoints=${result.itemEndpoints}; raw values only)\n`);
  return result;
}

// The exported validator retains its original 50-record Name scope. Only the
// native CLI authenticates the complete owner and all internal gold rows.
const T10 = 'evidence/source/jobs/casting-law-template10-levelup-gold.v1.json';
const HERO_REFS = 'canonical/hero-casting-law-template-references.v1.json';
const HERO_SOURCE = 'evidence/source/jobs/hero-casting-law-template-references-99168-through-99217-fifty.v1.json';
const TEMPLATE = {
  path: 'data/configdata/ConfigDataCastingLawTemplateInfo.json',
  blobSha1: '3d3f403120324a258cc1e1d03dd4af3cf56ad10e',
  sha256: '8e26a550cfb55757daa5221a674281eebea1a71e0993e30b136b98fcc98c459d',
  byteLength: 14036, recordCount: 50,
};
const templateLocator = TEMPLATE.path + '#/9';
const template10Ids = [46,47,48,49,50,10046,10047,10048,10049,10050];
const physicalRows = [45,46,47,48,49,295,296,297,298,299];
const hashBytes = bytes => createHash('sha256').update(bytes).digest('hex');

function checkHeroAttribution(evidence, heroes, source) {
  const expected = [99209, 99210].map((heroId, i) => ({
    heroId, sourceField: 'ConfigDataHeroInfo.CastingLawTemplates_ID', sourceArrayIndex: 1,
    templateId: 10, templateNamespace: 'ConfigDataCastingLawTemplateInfo.ID',
    evidenceProvenance: HERO_SOURCE + '#/heroRecords/' + (41+i) + '/fields/CastingLawTemplates_ID/1',
    endpointProvenance: HERO_SOURCE + '#/templateRecords/7/fields/ID',
  }));
  check(isDeepStrictEqual(evidence.heroReferences, expected) &&
    isDeepStrictEqual(heroes.records.filter(row => row.templateId === 10), expected) &&
    isDeepStrictEqual([heroes.records[919], heroes.records[924]], expected) &&
    isDeepStrictEqual(source.templateRecords[7], {sourceArrayIndex:9, fields:{ID:10}}),
    'T10_HERO_ATTRIBUTION', 'existing Hero references or provenance changed');
  for (const [i, {heroId}] of expected.entries()) {
    const row = source.heroRecords[41+i];
    check(row.sourceArrayIndex === 191+i &&
      isDeepStrictEqual(row.fields, {ID:heroId, CastingLawTemplates_ID:[14,10,37,40,41]}),
      'T10_HERO_ATTRIBUTION', 'Hero source row or template slots changed');
  }
}

function checkTemplate10Locators(owner, references, heroes, heroSource, bytes) {
  const evidence = JSON.parse(bytes);
  check(evidence.schemaVersion === 1 && isDeepStrictEqual(evidence.sourceSnapshot, SOURCE_SNAPSHOT) &&
    isDeepStrictEqual(evidence.templateSource, TEMPLATE) && isDeepStrictEqual(evidence.levelSource, SOURCE),
    'T10_SOURCE_PIN', 'frozen source metadata changed');
  check(evidence.templateId === 10 && evidence.templateLocator === templateLocator,
    'T10_TEMPLATE_LOCATOR', 'expected Template 10 at source row 9');
  checkHeroAttribution(evidence, heroes, heroSource);
  check(owner.records.length === 100 && owner.sourceOrder.length === 100 && evidence.records.length === 10,
    'T10_POPULATION', 'expected 90 prior costs and ten additional costs');
  check(new Set(owner.sourceOrder).size === 100 &&
    isDeepStrictEqual(owner.records.map(row => row.levelUpInfoId), owner.sourceOrder) &&
    isDeepStrictEqual(owner.sourceOrder.slice(90), template10Ids),
    'T10_OWNER_ORDER', 'duplicate or out-of-order LevelUp IDs');
  // The reference owner's order is independent of the physical Template row.
  check(references.sourceOrder[21] === 10 &&
    references.records.filter(row => row.templateId === 10 || template10Ids.includes(row.levelUpInfoId)).length === 10,
    'T10_REFERENCE', 'expected ten existing Template 10 references');
  const tuples = [];
  for (const [slot, id] of template10Ids.entries()) {
    const physical = physicalRows[slot];
    const claim = evidence.records[slot];
    const row = owner.records[90+slot];
    check(isDeepStrictEqual(references.records[210+slot], {
      templateId:10, sourceField:'ConfigDataCastingLawTemplateInfo.CastingLawLevelUpInfoList',
      sourceArrayIndex:slot, levelUpInfoId:id, levelUpEndpointNamespace:'ConfigDataCastingLawLevelUpInfo.ID',
      levelUpSourceArrayIndex:physical, levelUpRecordLocator:'ConfigDataCastingLawLevelUpInfo#ID='+id,
    }), 'T10_REFERENCE', 'existing LevelUp slot or identity changed');
    check(claim.slot === slot && claim.slotLocator === templateLocator + '/CastingLawLevelUpInfoList/' + slot,
      'T10_TEMPLATE_LOCATOR', 'incorrect template slot');
    check(claim.levelUpInfoId === id && claim.levelUpSourceArrayIndex === physical &&
      claim.valueLocator === SOURCE.path + '#/' + physical + '/LevelUpGoldCost',
      'T10_LEVEL_LOCATOR', 'incorrect LevelUp source row');
    check(row.rawFields && isDeepStrictEqual(Object.keys(row.rawFields).sort(), ['ID','LevelUpGoldCost']) &&
      isDeepStrictEqual(Object.keys(row).sort(), ['levelUpInfoId','provenance','rawFields']),
      'T10_FIELD_SET', 'only ID and LevelUpGoldCost are admitted');
    check(row.rawFields.ID === id && row.provenance === T10 + '#/records/' + slot,
      'T10_OWNER_ORDER', 'owner ID or provenance changed');
    const cost = row.rawFields.LevelUpGoldCost;
    tuples.push([10, slot, id, physical, cost]);
  }
  function checkValues() {
    check(tuples.every((tuple, i) => Number.isSafeInteger(tuple[4]) && evidence.records[i].LevelUpGoldCost === tuple[4]),
      'T10_SOURCE_PROJECTION', 'gold claim mismatch');
    check(digest(tuples) === 'd3901114e0325eb95dff2aafabf183485327e0f39f749f90c399a744bf092b99',
      'T10_SOURCE_PROJECTION', 'frozen gold tuples changed');
  }
  function checkPins() {
    const previous = { ...owner, sourceOrder: owner.sourceOrder.slice(0,90), records: owner.records.slice(0,90) };
    const priorBytes = JSON.stringify(previous, null, 2) + '\n';
    check(Buffer.byteLength(priorBytes) === 22570 &&
      hashBytes(priorBytes) === '0e561312958f1cf38ab6260022dddf20721ef896cf1449042e5a1c0b30ba1b35',
      'T10_PRIOR_OWNER', 'original 90 costs or scope changed');
    check(hashBytes(bytes) === '67ff11fb79c8e8b0addc1ebe50aa6023cec11ffe0cf6b7f08e2cb9eb4281af76',
      'T10_EVIDENCE_BYTES', 'evidence file changed');
  }
  return {checkValues, checkPins};
}

const B15 = 'evidence/source/jobs/casting-law-remaining15-levelup-gold.v1.json';
const registryPath = 'canonical/hero-identities.v1.json';
const heroPins = new Map([
  ['evidence/source/jobs/hero-casting-law-template-references-1-through-44-thirty.v1.json', 'b42aa79cca9d033e9bb2d89e95c2a63fdc2ec00b889f3764efc5df836d113bf3'],
  ['evidence/source/jobs/hero-casting-law-template-references-103-through-99167-fifty.v1.json', 'dcc1c7f9abeb4f957b4af003890d2dc68257608b5bcd6f2bfcb6a537abcabad8'],
  ['evidence/source/jobs/hero-casting-law-template-references-17-18-20-21-30.v1.json', '82f4f4ef40cb2f463dc9744f6d35f84c36b1ae0a5dfe9b7ab4213e0947553ae9'],
  ['evidence/source/jobs/hero-casting-law-template-references-31-34-35-36-38-39-49-51-54-57.v1.json', 'd6fe30e40a202b3c70d86e57cabbdea253c7f4ab883b4f865bba71dee4eea489'],
  ['evidence/source/jobs/hero-casting-law-template-references-45-through-102-fifty.v1.json', '032733de0c3e3afbad9488ae475678f6ba7fc12a52bd4558bd8e84b9c289266f'],
  ['evidence/source/jobs/hero-casting-law-template-references-99168-through-99217-fifty.v1.json', 'e03214dee85eb55c68e22602acac66e273d17ec098a83f5df1d318a1ae8fc84f'],
  ['evidence/source/jobs/hero-casting-law-template-references-99218-through-99267-fifty.v1.json', '5a2f6aa20a65e9e07acbd12f9d9747b9ac0ffd9dcd5b4f331b49b031357460df'],
  ['evidence/source/jobs/hero-casting-law-template-references-99268-through-99287-twenty.v1.json', '4c29be2342dd942a1218497434d51952305341784bf7f26254a0804ebc8617a1'],
]);

const A = [25000,35000,60000,100000,150000,190000,230000,280000,330000,400000];
const B = [50000,70000,120000,200000,300000,380000,460000,560000,660000,800000];
// Template ID, physical row, reference order, two ID starts, two physical
// LevelUp starts, approved cost vector and number of existing Hero slots.
const remaining = [
  [3, 2, 11, 11, 10011, 10, 260, A, 87],
  [4, 3, 12, 16, 10016, 15, 265, A, 75],
  [5, 4, 13, 21, 10021, 20, 270, A, 19],
  [6, 5, 14, 26, 10026, 25, 275, A, 40],
  [9, 8, 23, 41, 10041, 40, 290, A, 1],
  [19, 18, 20, 91, 10091, 90, 340, B, 3],
  [28, 27, 15, 136, 10136, 135, 385, B, 23],
  [29, 28, 9, 141, 10141, 140, 390, A, 102],
  [32, 31, 10, 156, 10156, 155, 405, A, 102],
  [35, 34, 18, 171, 10171, 170, 420, A, 5],
  [36, 35, 16, 176, 10176, 175, 425, B, 6],
  [38, 37, 19, 186, 10186, 185, 435, A, 5],
  [39, 38, 17, 191, 10191, 190, 440, A, 6],
  [46, 45, 24, 226, 10226, 225, 475, B, 1],
  [50, 49, 22, 246, 10246, 245, 495, B, 2],
];
const approved = remaining.flatMap(([templateId, row, pos, low, high, early, late, costs]) =>
  costs.map((cost, slot) => ({
    templateId, slot, cost, templateLocator: TEMPLATE.path + '#/' + row,
    referenceIndex: pos * 10 + slot,
    id: (slot < 5 ? low : high) + slot % 5,
    physical: (slot < 5 ? early : late) + slot % 5,
  })));
const prefix = (owner, n) => ({
  ...owner, records: owner.records.slice(0, n), sourceOrder: owner.sourceOrder.slice(0, n),
});

function checkPopulationAndOrder(owner, evidence) {
  const {records, sourceOrder} = owner;
  const ids = approved.map(r => r.id);
  // If all 150 appended IDs are intact, a missing/extra prior row still
  // belongs to the original Template 10 population check.
  const intactTail = isDeepStrictEqual(sourceOrder.slice(-150), ids) &&
    isDeepStrictEqual(records.slice(-150).map(r => r.levelUpInfoId), ids);
  check(records.length === 250 && sourceOrder.length === 250,
    intactTail ? 'T10_POPULATION' : 'B15_POPULATION', 'expected 100 prior costs and 150 additional costs');
  check(evidence.templates?.length === 15 && evidence.records?.length === 150,
    'B15_POPULATION', 'expected 15 templates with ten costs each');
  check(isDeepStrictEqual(sourceOrder.slice(100), ids) && records.slice(100).every((r, i) =>
    r.levelUpInfoId === ids[i] && r.rawFields?.ID === ids[i] && r.provenance === B15 + '#/records/' + i),
    'B15_OWNER_ORDER', 'unexpected LevelUp identity, order or provenance');
  check(isDeepStrictEqual(records.slice(0,100).map(r => r.levelUpInfoId), sourceOrder.slice(0,100)) &&
    isDeepStrictEqual(sourceOrder.slice(90,100), template10Ids) && new Set(sourceOrder.slice(0,100)).size === 100,
    'T10_OWNER_ORDER', 'duplicate or out-of-order LevelUp IDs');
  const priorIds = [...IDS, 1,2,3,4,5,10001,10002,10003,10004,10005,
    6,7,8,9,10,10006,10007,10008,10009,10010,146,147,148,149,150,10146,10147,10148,10149,10150,
    161,162,163,164,165,10161,10162,10163,10164,10165];
  check(isDeepStrictEqual(sourceOrder.slice(0,90), priorIds), 'T10_PRIOR_OWNER', 'original ID order changed');
  check(new Set(sourceOrder).size === 250, 'B15_OWNER_ORDER', 'duplicate LevelUp ID across batches');
}

function checkRemainingHeroes(evidence, heroes, registry, sources) {
  const pairs = [];
  const verify = ok => check(ok, 'B15_HERO_ATTRIBUTION', 'Hero registry, slot or endpoint mismatch');
  for (const [i, [templateId, physical, , , , , , , count]] of remaining.entries()) {
    const group = evidence.templates[i];
    check(group.templateId === templateId && group.templateLocator === TEMPLATE.path + '#/' + physical,
      'B15_TEMPLATE_LOCATOR', 'incorrect Template source row');
    const matches = [...heroes.records.entries()].filter(([, row]) => row.templateId === templateId);
    verify(matches.length === count && group.heroReferences?.length === count);
    for (const [j, [index, row]] of matches.entries()) {
      const {heroId, sourceArrayIndex:slot, evidenceProvenance, endpointProvenance} = row;
      verify(isDeepStrictEqual(group.heroReferences[j], {index, evidenceProvenance}) &&
        row.sourceField === 'ConfigDataHeroInfo.CastingLawTemplates_ID' &&
        row.templateNamespace === 'ConfigDataCastingLawTemplateInfo.ID');
      const [path, fragment] = evidenceProvenance.split('#');
      const source = sources.get(path);
      const heroIndex = fragment?.split('/')[2];
      const templateIndex = endpointProvenance.split('/templateRecords/')[1]?.split('/')[0];
      verify(source && evidenceProvenance === path + '#/heroRecords/' + heroIndex + '/fields/CastingLawTemplates_ID/' + slot &&
        endpointProvenance === path + '#/templateRecords/' + templateIndex + '/fields/ID');
      const hero = source.heroRecords[heroIndex];
      const endpoint = source.templateRecords[templateIndex];
      verify(hero?.fields.ID === heroId && hero.fields.CastingLawTemplates_ID[slot] === templateId &&
        endpoint?.fields.ID === templateId && endpoint.sourceArrayIndex === physical);
      const registryIndex = hero.registryEndpoint.split('/').at(-2);
      verify(hero.registryEndpoint === registryPath + '#/records/' + registryIndex + '/heroId' &&
        registry.records[registryIndex]?.heroId === heroId);
      pairs.push([index, row]);
    }
  }
  verify(pairs.length === 477 && new Set(pairs.map(([, row]) => row.heroId)).size === 188 &&
    digest(pairs) === 'a63c80ac78e08460b25168293634aa3c727b4f8be4579e951495bb4100024f97');
}

function checkRemainingLocators(owner, evidence, references) {
  for (const [i, {templateId, templateLocator, slot, referenceIndex, id, physical}] of approved.entries()) {
    const claim = evidence.records[i];
    check(claim.templateId === templateId && claim.slot === slot &&
      claim.slotLocator === templateLocator + '/CastingLawLevelUpInfoList/' + slot,
      'B15_TEMPLATE_LOCATOR', 'incorrect template slot');
    check(claim.levelUpInfoId === id && claim.levelUpSourceArrayIndex === physical &&
      claim.valueLocator === SOURCE.path + '#/' + physical + '/LevelUpGoldCost',
      'B15_LEVEL_LOCATOR', 'incorrect LevelUp source row');
    check(references.sourceOrder[Math.floor(referenceIndex / 10)] === templateId &&
      isDeepStrictEqual(references.records[referenceIndex], {
        templateId, sourceField:'ConfigDataCastingLawTemplateInfo.CastingLawLevelUpInfoList',
        sourceArrayIndex:slot, levelUpInfoId:id, levelUpEndpointNamespace:'ConfigDataCastingLawLevelUpInfo.ID',
        levelUpSourceArrayIndex:physical, levelUpRecordLocator:'ConfigDataCastingLawLevelUpInfo#ID='+id,
      }), 'B15_REFERENCE', 'existing LevelUp attribution changed');
    const row = owner.records[100+i];
    check(isDeepStrictEqual(Object.keys(row).sort(), ['levelUpInfoId','provenance','rawFields']) &&
      isDeepStrictEqual(Object.keys(row.rawFields).sort(), ['ID','LevelUpGoldCost']),
      'B15_FIELD_SET', 'only ID and LevelUpGoldCost are admitted');
  }
}

async function validateGoldOwner() {
  const files = new Map(await Promise.all([C, T10, B15, REL, HERO_REFS, registryPath, ...heroPins.keys()]
    .map(async path => [path, await readFile(path)])));
  const parse = path => JSON.parse(files.get(path));
  const owner = parse(C), evidence = parse(B15), heroes = parse(HERO_REFS), references = parse(REL);
  checkPopulationAndOrder(owner, evidence);
  const base = prefix(owner, 100);
  const t10 = checkTemplate10Locators(base, references, heroes, parse(HERO_SOURCE), files.get(T10));
  checkRemainingLocators(owner, evidence, references);
  const sources = new Map([...heroPins.keys()].map(path => [path, parse(path)]));
  checkRemainingHeroes(evidence, heroes, parse(registryPath), sources);

  // All locators have been authenticated before comparing raw values.
  t10.checkValues();
  const tuples = approved.map(({templateId, slot, id, physical, cost}, i) => {
    const value = owner.records[100+i].rawFields.LevelUpGoldCost;
    check(evidence.records[i].LevelUpGoldCost === value && value === cost,
      'B15_SOURCE_PROJECTION', 'gold differs from approved source');
    return [templateId, slot, id, physical, value];
  });
  check(digest(tuples) === '39fcf385d2c22c6dc9035f0c3b73b601c0ad9cf643554537f2b2d97eaf12427c',
    'B15_SOURCE_PROJECTION', 'frozen gold tuples changed');
  t10.checkPins();
  const restored = JSON.stringify(base, null, 2) + '\n';
  check(Buffer.byteLength(restored) === 24892 &&
    hashBytes(restored) === 'a215e7e14b2ec3b9cf4e3903a9fef6ea898caca67228000aa2914d71ab1af81f',
    'B15_PRIOR_OWNER', 'original 100 costs or scope changed');
  check(evidence.schemaVersion === 1 && isDeepStrictEqual(evidence.sourceSnapshot, SOURCE_SNAPSHOT) &&
    isDeepStrictEqual(evidence.templateSource, TEMPLATE) && isDeepStrictEqual(evidence.levelSource, SOURCE),
    'B15_SOURCE_PIN', 'frozen source metadata changed');
  check(hashBytes(files.get(REL)) === 'b8c73fa07acfb4821bc48785977222ecdf687e0542d3ad36d2c64c7db6352e24' &&
    hashBytes(files.get(HERO_REFS)) === 'f56d7be48557dd9665b797fc376a54e88b878821d0f9d981afe39fa55bc9004e' &&
    [...heroPins].every(([path, sha]) => hashBytes(files.get(path)) === sha),
    'B15_REFERENCE_BYTES', 'reference evidence changed');
  check(files.get(B15).length === 160773 &&
    hashBytes(files.get(B15)) === '0b64527aa72382ceb4aba90cb1cf9aec3bbf2d81632c83f0514c7113ecf5b8f6',
    'B15_EVIDENCE_BYTES', 'remaining gold evidence changed');
  check(files.get(C).length === 60202 &&
    hashBytes(files.get(C)) === 'c324379da1d294214f089ce800a0e150d7b157ac2b2687d7f0dbb14a29bc8f52',
    'B15_OWNER_BYTES', 'complete cost file changed');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    await validateGoldOwner();
    await validateCastingLawLevelUpRawDetails();
    console.log('Casting Law Template 10 LevelUpGoldCost: PASS (10 existing endpoints; 2 existing Hero references; internal only)');
    console.log('Casting Law remaining 15 templates LevelUpGoldCost: PASS (150 existing endpoints; 477 existing Hero references; internal only)');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
