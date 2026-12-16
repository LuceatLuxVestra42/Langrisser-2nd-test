import { pathToFileURL } from 'node:url';
import { lianaCastingInput } from './liana-casting-input.mjs';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const E = 'evidence/source/jobs/casting-law-levelup-property-raw-details.v1.json';
const C = 'canonical/casting-law-levelup-property-raw-details.v1.json';
const REF = 'canonical/casting-law-template-level-references.v1.json';
const TEMPLATE = 'canonical/casting-law-template-raw-details.v1.json';
const RAW = 'canonical/casting-law-levelup-raw-details.v1.json';
const RAW_EVIDENCE = 'evidence/source/jobs/casting-law-levelup-raw-details.v1.json';
const PREVIOUS = 'canonical/casting-law-levelup-previous-level-references.v1.json';
const MATERIALS = 'canonical/casting-law-levelup-material-references.v1.json';
const SNAPSHOT = { repository: 'LuceatLuxVestra42/langrisser-future-guide', commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c', tree: '08e1e6c2773730e60b258940e31494f68d65f86a', configDataSubtree: 'b18983f60cb054c2e6e094d64cdb98979211d7fc' };
const SOURCE = { path: 'data/configdata/ConfigDataCastingLawLevelUpInfo.json', blobSha1: '83b99ebff9c54523d7f9476b92e8b3d59229179f', sha256: '07b91384b3dab506d501d74b4e70b6535b84f5d620e0082c3e557afec146e849', byteLength: 232171, recordCount: 500 };
const IDS = [66,67,68,69,70,10066,10067,10068,10069,10070,56,57,58,59,60,10056,10057,10058,10059,10060,181,182,183,184,185,10181,10182,10183,10184,10185,196,197,198,199,200,10196,10197,10198,10199,10200,201,202,203,204,205,10201,10202,10203,10204,10205];
const INDEXES = [65,66,67,68,69,315,316,317,318,319,55,56,57,58,59,305,306,307,308,309,180,181,182,183,184,430,431,432,433,434,195,196,197,198,199,445,446,447,448,449,200,201,202,203,204,450,451,452,453,454];
const FIELDS = Array.from({ length: 6 }, (_, i) => [`Property${i + 1}_ID`, `Property${i + 1}_Value`]).flat();
const STATES = ['PRESENT','ABSENT','NULL','ZERO','EMPTY_STRING','EMPTY_ARRAY','EMPTY_OBJECT'];
const EXPECTED_SUMMARY = [
  [50,0,50,0], [50,0,50,0], [50,0,50,0], [48,2,48,2],
  [30,20,30,20], [28,22,28,22], [10,40,10,40], [9,41,9,41],
  [10,40,10,40], [10,40,10,40], [10,40,10,40], [8,42,8,42],
].map(([keyPresentCount,keyAbsentCount,present,absent]) => ({
  keyPresentCount, keyAbsentCount,
  stateCounts: { PRESENT: present, ABSENT: absent, NULL: 0, ZERO: 0, EMPTY_STRING: 0, EMPTY_ARRAY: 0, EMPTY_OBJECT: 0 },
}));
// Computed from the independently inspected, pinned Source projection. It is
// deliberately not derived from mutable Evidence or Canonical at validation time.
const SOURCE_PROJECTION_SHA256 = 'a5260c5654d97157429c3771fbbbf2268096012b261c0b3ed384a26d5a138e8b';
const check = (condition, code, message) => { if (!condition) throw new Error(`Casting Law LevelUp Property raw-detail validation failed [${code}]: ${message}`); };
const exactKeys = (value, keys, label) => check(value && typeof value === 'object' && !Array.isArray(value) && isDeepStrictEqual(Object.keys(value).sort(), [...keys].sort()), 'SCHEMA', `${label} keys drift`);
const read = async (root, path) => lianaCastingInput(path, JSON.parse(await readFile(resolve(root, path), 'utf8')));
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const sourceType = value => value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
const sourceState = value => value === null ? 'NULL' : value === 0 ? 'ZERO' : value === '' ? 'EMPTY_STRING' : Array.isArray(value) && value.length === 0 ? 'EMPTY_ARRAY' : value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0 ? 'EMPTY_OBJECT' : 'PRESENT';

export function validateCastingLawLevelUpPropertyRawDetailsData({ evidence, canonical, references, templates, rawDetails, rawEvidence, previous, materials }) {
  check(evidence.schemaVersion === 1 && evidence.claimType === 'casting-law-levelup-property-raw-details' && evidence.owner === 'shared-casting-law-levelup-property-raw-detail', 'EVIDENCE', 'Owner/schema identity drift');
  check(isDeepStrictEqual(evidence.sourceSnapshot, SNAPSHOT) && isDeepStrictEqual(evidence.source, SOURCE), 'SOURCE_PIN', 'fixed Source commit/tree/blob/hash/length/population drift');
  check(references?.records?.length === 50 && isDeepStrictEqual(references.records.map(x => x.levelUpInfoId), IDS) && isDeepStrictEqual(references.records.map(x => x.levelUpSourceArrayIndex), INDEXES), 'SELECTION', 'existing selected LevelUp IDs/order/indexes drift');
  check(references.records.every(x => [14,12,37,40,41].includes(x.templateId)), 'TEMPLATE_SELECTION', 'selected Template set drift');
  check(templates?.records?.length === 5, 'TEMPLATE_REGRESSION', 'existing Template Raw Detail population drift');
  check(rawDetails?.records?.length === 50 && isDeepStrictEqual(rawDetails.sourceOrder, IDS), 'RAW_REGRESSION', 'existing LevelUp Raw Detail population/order drift');
  check(previous?.records?.length === 45, 'PREVIOUS_REGRESSION', 'existing Previous-Level references drift');
  check(materials?.records?.length === 115 && materials?.itemEndpoints?.length === 18, 'MATERIAL_REGRESSION', 'existing material or ItemInfo populations drift');
  check(rawEvidence?.records?.length === 50, 'RAW_EVIDENCE_REGRESSION', 'existing source field inventory population drift');

  check(evidence.selectionEvidence?.referenceCanonical === REF && isDeepStrictEqual(evidence.selectionEvidence.templateIdsInSourceOrder, [14,12,37,40,41]), 'SELECTION_EVIDENCE', 'selection source or template ordering drift');
  check(isDeepStrictEqual(evidence.selectionEvidence.levelUpIdsInReferenceOrder, IDS) && isDeepStrictEqual(evidence.selectionEvidence.sourceIndexesInReferenceOrder, INDEXES), 'SELECTION_IDS', 'selected IDs or Source indexes differ from existing reference');
  check(isDeepStrictEqual(evidence.selectionEvidence.referenceRows, references.records), 'REFERENCE_PROVENANCE', 'preserved Template→LevelUp reference rows differ');
  check(isDeepStrictEqual(evidence.admission?.admittedSourceFields, FIELDS) && evidence.admission?.sourceIdentityField === 'ID' && evidence.admission?.sourceIdentityNamespace === 'ConfigDataCastingLawLevelUpInfo.ID', 'ADMITTED_FIELDS', 'admission field set or identity namespace drift');
  check(isDeepStrictEqual(evidence.admission?.existingAdmittedSourceFields, ['ID','Name','LevelUpGoldCost']) && isDeepStrictEqual(evidence.admission?.nonAdmittedSourceFields, ['LevelupMaterialsCost','PreCastingLawLevelID']), 'FIELD_BOUNDARY', 'existing or non-admitted field boundary drift');
  check(evidence.admission?.propertyIdNamespaceOrMeaning === 'NOT_ADMITTED' && evidence.admission?.runtimeOrPublicationMeaning === 'NOT_ADMITTED', 'SEMANTIC_BOUNDARY', 'unapproved Property meaning or publication claim');

  const records = evidence.sourceFieldInventory?.records;
  check(Array.isArray(records) && records.length === 50 && isDeepStrictEqual(records.map(x => x.levelUpInfoId), IDS) && isDeepStrictEqual(records.map(x => x.sourceArrayIndex), INDEXES), 'SOURCE_RECORDS', 'expected exactly the 50 ordered Source records');
  check(isDeepStrictEqual(evidence.sourceFieldInventory?.fieldNames, FIELDS), 'FIELD_NAMES', '12-field ordered Source inventory drift');
  for (const [i, record] of records.entries()) {
    exactKeys(record, ['levelUpInfoId','sourceArrayIndex','recordLocator','propertyObservations'], 'Evidence Source record');
    check(record.levelUpInfoId === IDS[i] && record.sourceArrayIndex === INDEXES[i] && record.recordLocator === `ConfigDataCastingLawLevelUpInfo#ID=${IDS[i]}`, 'RECORD_LOCATOR', `record locator drift at ${i}`);
    check(Array.isArray(record.propertyObservations) && record.propertyObservations.length === 12 && isDeepStrictEqual(record.propertyObservations.map(x => x.field), FIELDS), 'PROPERTY_FIELDS', `Property field set/order drift for ${record.levelUpInfoId}`);
    for (const observation of record.propertyObservations) {
      const present = observation.keyPresent === true;
      exactKeys(observation, present ? ['field','keyPresent','state','sourceType','fieldLocator','rawValue'] : ['field','keyPresent','state','sourceType','fieldLocator'], 'Evidence Property observation');
      check(FIELDS.includes(observation.field) && typeof observation.keyPresent === 'boolean', 'KEY_PRESENCE', 'invalid Property key presence');
      check(observation.fieldLocator === `ConfigDataCastingLawLevelUpInfo#ID=${record.levelUpInfoId}/${observation.field}`, 'FIELD_LOCATOR', 'Source field locator drift');
      if (!present) {
        check(observation.state === 'ABSENT' && observation.sourceType === 'absent' && !Object.hasOwn(observation, 'rawValue'), 'ABSENT', 'ABSENT key must have no value and no fabricated type');
      } else {
        check(STATES.includes(observation.state) && observation.state !== 'ABSENT' && observation.state === sourceState(observation.rawValue) && observation.sourceType === sourceType(observation.rawValue), 'PRESENT_STATE', 'present raw value, state, and type disagree');
      }
    }
  }
  const projection = records.map(r => ({ levelUpInfoId:r.levelUpInfoId, sourceArrayIndex:r.sourceArrayIndex, recordLocator:r.recordLocator, propertyObservations:r.propertyObservations }));
  check(digest(projection) === SOURCE_PROJECTION_SHA256, 'SOURCE_PROJECTION', 'independently pinned Source Property projection mismatch');

  check(Array.isArray(evidence.sourceFieldInventory.fieldSummary) && evidence.sourceFieldInventory.fieldSummary.length === FIELDS.length, 'FIELD_SUMMARY', 'field summary population mismatch');
  const summaryProjection = evidence.sourceFieldInventory.fieldSummary.map((row, i) => {
    exactKeys(row, ['field','keyPresentCount','keyAbsentCount','stateCounts'], 'Evidence Field summary');
    check(row.field === FIELDS[i] && isDeepStrictEqual(Object.keys(row.stateCounts).sort(), [...STATES].sort()), 'FIELD_SUMMARY_SCHEMA', `summary field/state set mismatch at ${i}`);
    const sourceObservations = records.flatMap(x => x.propertyObservations).filter(x => x.field === row.field);
    const actualStateCounts = Object.fromEntries(STATES.map(state => [state, sourceObservations.filter(x => x.state === state).length]));
    const presentCount = sourceObservations.filter(x => x.keyPresent).length;
    const absentCount = sourceObservations.filter(x => !x.keyPresent).length;
    check(row.keyPresentCount === presentCount && row.keyAbsentCount === absentCount && isDeepStrictEqual(row.stateCounts, actualStateCounts), 'FIELD_SUMMARY_PARITY', `${row.field} key presence and Field State counts disagree with observations`);
    check(row.keyPresentCount + row.keyAbsentCount === 50 && row.stateCounts.PRESENT + row.stateCounts.ZERO + row.stateCounts.NULL + row.stateCounts.EMPTY_STRING + row.stateCounts.EMPTY_ARRAY + row.stateCounts.EMPTY_OBJECT === row.keyPresentCount && row.stateCounts.ABSENT === row.keyAbsentCount, 'FIELD_SUMMARY_TOTAL', `${row.field} summary does not partition 50 records`);
    return { keyPresentCount: row.keyPresentCount, keyAbsentCount: row.keyAbsentCount, stateCounts: row.stateCounts };
  });
  check(isDeepStrictEqual(summaryProjection, EXPECTED_SUMMARY), 'EXPECTED_STATE_DISTRIBUTION', 'Source-pinned Key Presence or state distribution drift');

  const expectedPairSummary = [
    { propertyNumber:1,bothKeyPresent:50,idOnly:0,valueOnly:0,bothAbsent:0 },
    { propertyNumber:2,bothKeyPresent:48,idOnly:2,valueOnly:0,bothAbsent:0 },
    { propertyNumber:3,bothKeyPresent:28,idOnly:2,valueOnly:0,bothAbsent:20 },
    { propertyNumber:4,bothKeyPresent:9,idOnly:1,valueOnly:0,bothAbsent:40 },
    { propertyNumber:5,bothKeyPresent:10,idOnly:0,valueOnly:0,bothAbsent:40 },
    { propertyNumber:6,bothKeyPresent:8,idOnly:2,valueOnly:0,bothAbsent:40 },
  ];
  check(isDeepStrictEqual(evidence.sourceFieldInventory.pairSummary, expectedPairSummary), 'PAIR_SUMMARY', 'independent Property ID/Value key combinations drift');

  check(evidence.priorInventoryCrossCheck?.evidencePath === RAW_EVIDENCE && evidence.priorInventoryCrossCheck?.allSelectedRecordStatesMatch === true && isDeepStrictEqual(evidence.priorInventoryCrossCheck.fieldNames, FIELDS), 'PRIOR_INVENTORY', 'prior Raw Detail inventory cross-check metadata drift');
  for (const record of records) {
    const prior = rawEvidence.records.find(x => x.levelUpInfoId === record.levelUpInfoId);
    check(prior && prior.sourceArrayIndex === record.sourceArrayIndex, 'PRIOR_INVENTORY_ID', `no matching prior inventory for ${record.levelUpInfoId}`);
    for (const observation of record.propertyObservations) {
      const field = prior.fieldInventory.find(x => x.field === observation.field);
      check(field && field.state === observation.state && field.type === observation.sourceType, 'PRIOR_INVENTORY_STATE', `prior Source field inventory mismatch ${record.levelUpInfoId}.${observation.field}`);
    }
  }

  check(evidence.transformation?.method === 'For each selected LevelUp ID, locate exactly one ConfigDataCastingLawLevelUpInfo record by numeric ID equality; preserve each of the 12 Property keys independently. Missing keys have state ABSENT and no rawValue property. Present values retain original JSON type and value. No pairing, fill, conversion, or semantic join is applied.', 'TRANSFORMATION', 'Source-to-Canonical transformation drift');
  check(evidence.limitation === 'Source-native Property1_ID through Property6_ID and Property1_Value through Property6_Value observations only. No Property definition, stat name, unit, scale, combat effect, formula, runtime application, progression, cost/material consumption, localization, asset, or publication meaning is admitted.', 'LIMITATION', 'semantic limitation drift');

  exactKeys(canonical, ['schemaVersion','scope','sourceOrder','records'], 'Canonical');
  check(canonical.schemaVersion === 1 && canonical.scope === 'Selected shared Casting Law LevelUp Property1-6 source-native raw fields only; independent key presence, source state, original value/type, and source locator. No Property meaning, external relation, runtime effect, or publication.', 'CANONICAL_SCOPE', 'Canonical scope drift');
  check(isDeepStrictEqual(canonical.sourceOrder, IDS) && canonical.records.length === 50, 'CANONICAL_POPULATION', 'Canonical must preserve exact 50-record source selection order');
  const expectedCanonical = records.map(record => ({
    levelUpInfoId: record.levelUpInfoId,
    sourceArrayIndex: record.sourceArrayIndex,
    recordLocator: record.recordLocator,
    properties: record.propertyObservations.map(observation => ({
      field: observation.field,
      keyPresent: observation.keyPresent,
      state: observation.state,
      sourceType: observation.sourceType,
      ...(observation.keyPresent ? { rawValue: observation.rawValue } : {}),
      fieldLocator: observation.fieldLocator,
      evidenceProvenance: `${E}#sourceFieldInventory/records/levelUpInfoId=${record.levelUpInfoId}/field=${observation.field}`,
    })),
  }));
  check(isDeepStrictEqual(canonical.records, expectedCanonical), 'CANONICAL_PARITY', 'Canonical differs from independently pinned Source Property projection');
  check(canonical.records.every(record => record.properties.every(property => !Object.hasOwn(property, 'meaning') && !Object.hasOwn(property, 'statName') && !Object.hasOwn(property, 'unit') && !Object.hasOwn(property, 'formula') && !Object.hasOwn(property, 'published'))), 'SEMANTIC_BOUNDARY', 'unapproved Property meaning or publication field present');

  return { selectedRecords:50, propertyFields:12, fieldSummary:evidence.sourceFieldInventory.fieldSummary, propertyPairs:evidence.sourceFieldInventory.pairSummary, templateRawDetails:5, templateReferences:50, levelUpRawDetails:50, previousLevelReferences:45, materialRows:115, itemEndpoints:18 };
}

async function checkOriginalSelection(root) {
  const [evidence, canonical, references, templates, rawDetails, rawEvidence, previous, materials] = await Promise.all([
    read(root,E), read(root,C), read(root,REF), read(root,TEMPLATE), read(root,RAW), read(root,RAW_EVIDENCE), read(root,PREVIOUS), read(root,MATERIALS),
  ]);
  return validateCastingLawLevelUpPropertyRawDetailsData({ evidence, canonical, references, templates, rawDetails, rawEvidence, previous, materials });
}

function reportOriginalSelection(result) {
  process.stdout.write(`Casting Law LevelUp Property raw details: PASS (selected=${result.selectedRecords}; property fields=${result.propertyFields}; ID-only property pairs=7; existing claims preserved; no Property meaning/runtime/publication admitted)\n`);
  return result;
}

export async function validateCastingLawLevelUpPropertyRawDetails(root = process.cwd()) {
  return reportOriginalSelection(await checkOriginalSelection(root));
}

// Only the native CLI checks the full owner. The exported reader and the
// original inventory cross-check retain Liana's 50 selected endpoints.
const T9 = 'evidence/source/jobs/casting-law-template9-levelup-property-raw-details.v1.json';
const HERO = 'canonical/hero-casting-law-template-references.v1.json';
const HERO_SOURCE = 'evidence/source/jobs/hero-casting-law-template-references-99168-through-99217-fifty.v1.json';
const REGISTRY = 'canonical/hero-identities.v1.json';
const TEMPLATE_SOURCE = {
  path: 'data/configdata/ConfigDataCastingLawTemplateInfo.json',
  blobSha1: '3d3f403120324a258cc1e1d03dd4af3cf56ad10e',
  sha256: '8e26a550cfb55757daa5221a674281eebea1a71e0993e30b136b98fcc98c459d',
  byteLength: 14036, recordCount: 50,
};
const templateLocator = TEMPLATE_SOURCE.path + '#/8';
const t9Ids = [41,42,43,44,45,10041,10042,10043,10044,10045];
const t9Rows = [40,41,42,43,44,290,291,292,293,294];
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function checkHero(evidence, heroes, source, registry) {
  const expected = {
    heroId: 99203, sourceField: 'ConfigDataHeroInfo.CastingLawTemplates_ID', sourceArrayIndex: 1,
    templateId: 9, templateNamespace: 'ConfigDataCastingLawTemplateInfo.ID',
    evidenceProvenance: HERO_SOURCE + '#/heroRecords/35/fields/CastingLawTemplates_ID/1',
    endpointProvenance: HERO_SOURCE + '#/templateRecords/6/fields/ID',
  };
  check(isDeepStrictEqual(evidence.heroReference, expected) &&
    isDeepStrictEqual(heroes.records[889], expected) &&
    isDeepStrictEqual(heroes.records.filter(row => row.templateId === 9), [expected]) &&
    isDeepStrictEqual(source.heroRecords[35], {
      sourceArrayIndex: 185, registryEndpoint: REGISTRY + '#/records/182/heroId',
      fields: { ID: 99203, CastingLawTemplates_ID: [12,9,36,39,41] },
    }) && registry.records[182]?.heroId === 99203 &&
    isDeepStrictEqual(source.templateRecords[6], {sourceArrayIndex: 8, fields: {ID: 9}}),
    'T9_PROPERTY_HERO_ATTRIBUTION', 'expected Hero 99203 slot 1 at source row 185');
}

function checkObservation(claim, property, slot, index, recordLocator) {
  const field = FIELDS[index];
  const present = index < 4;
  const provenance = T9 + '#/records/' + slot + '/propertyObservations/' + index;
  for (const item of [claim, property]) {
    check(item?.field === field && item.fieldLocator === recordLocator + '/' + field,
      'T9_PROPERTY_LEVEL_LOCATOR', 'incorrect Property field locator');
    check(item.keyPresent === present && Object.hasOwn(item, 'rawValue') === present,
      'T9_PROPERTY_PRESENCE', 'Property key presence changed');
    check(item.sourceType === (present ? 'number' : 'absent') &&
      (!present || sourceType(item.rawValue) === 'number'),
      'T9_PROPERTY_TYPE', 'Property JSON type changed');
    check(item.state === (present ? 'PRESENT' : 'ABSENT') &&
      (!present || sourceState(item.rawValue) === 'PRESENT'),
      'T9_PROPERTY_STATE', 'Property state changed');
  }
  const keys = ['field','keyPresent','state','sourceType','fieldLocator'];
  if (present) keys.push('rawValue');
  exactKeys(claim, keys, 'Template 9 observation');
  check(isDeepStrictEqual(property, {...claim, evidenceProvenance: provenance}),
    'T9_PROPERTY_PARITY', 'Property observation or provenance differs');
  const tuple = [field, present, claim.state, claim.sourceType];
  if (present) tuple.push(claim.rawValue);
  return tuple;
}

async function validateTemplate9() {
  const files = new Map(await Promise.all([C, E, T9, REF, HERO, HERO_SOURCE, REGISTRY]
    .map(async path => [path, await readFile(path)])));
  const parse = path => JSON.parse(files.get(path));
  const owner = parse(C), evidence = parse(T9), references = parse(REF);
  check(owner.records.length === 60 && owner.sourceOrder.length === 60 && evidence.records.length === 10,
    'T9_PROPERTY_POPULATION', 'expected 50 original and ten Template 9 endpoints');
  check(new Set(owner.sourceOrder).size === 60 && isDeepStrictEqual(owner.sourceOrder, [...IDS, ...t9Ids]) &&
    isDeepStrictEqual(owner.records.map(row => row.levelUpInfoId), owner.sourceOrder) &&
    isDeepStrictEqual(evidence.records.map(row => row.levelUpInfoId), t9Ids),
    'T9_PROPERTY_ORDER', 'duplicate or out-of-order LevelUp IDs');
  check(evidence.schemaVersion === 1 && isDeepStrictEqual(evidence.sourceSnapshot, SNAPSHOT) &&
    isDeepStrictEqual(evidence.templateSource, TEMPLATE_SOURCE) && isDeepStrictEqual(evidence.levelSource, SOURCE),
    'T9_PROPERTY_SOURCE_PIN', 'frozen source metadata changed');
  check(evidence.templateId === 9 && evidence.templateLocator === templateLocator && references.sourceOrder[23] === 9,
    'T9_PROPERTY_TEMPLATE_LOCATOR', 'expected Template 9 at source row 8');
  checkHero(evidence, parse(HERO), parse(HERO_SOURCE), parse(REGISTRY));

  const tuples = t9Ids.map((id, slot) => {
    const row = owner.records[50 + slot], claim = evidence.records[slot];
    const physical = t9Rows[slot], recordLocator = 'ConfigDataCastingLawLevelUpInfo#ID=' + id;
    check(claim.slot === slot && claim.slotLocator === templateLocator + '/CastingLawLevelUpInfoList/' + slot,
      'T9_PROPERTY_TEMPLATE_LOCATOR', 'incorrect Template 9 slot');
    // The reference index is a slot. Both Property documents use physical LevelUp rows.
    check(row.sourceArrayIndex === physical && claim.sourceArrayIndex === physical &&
      row.recordLocator === recordLocator && claim.recordLocator === recordLocator &&
      claim.levelLocator === SOURCE.path + '#/' + physical &&
      isDeepStrictEqual(references.records[230 + slot], {
        templateId: 9, sourceField: 'ConfigDataCastingLawTemplateInfo.CastingLawLevelUpInfoList',
        sourceArrayIndex: slot, levelUpInfoId: id, levelUpEndpointNamespace: 'ConfigDataCastingLawLevelUpInfo.ID',
        levelUpSourceArrayIndex: physical, levelUpRecordLocator: recordLocator,
      }), 'T9_PROPERTY_LEVEL_LOCATOR', 'incorrect LevelUp source row');
    exactKeys(row, ['levelUpInfoId','sourceArrayIndex','recordLocator','properties'], 'Template 9 row');
    check(row.properties.length === FIELDS.length && claim.propertyObservations.length === FIELDS.length,
      'T9_PROPERTY_POPULATION', 'expected twelve observations per LevelUp');
    const observations = FIELDS.map((_, i) =>
      checkObservation(claim.propertyObservations[i], row.properties[i], slot, i, recordLocator));
    return [9, slot, id, physical, observations];
  });
  check(digest(tuples) === '766be0c3ba6022920e10d7eacc2b2467245529d81debef4585bd0982a11c4cac',
    'T9_PROPERTY_SOURCE_PROJECTION', 'frozen Property observations changed');

  // Keep the original domain diagnostics ahead of the generic byte pins.
  const original = await checkOriginalSelection(process.cwd());
  const prefix = {...owner, sourceOrder: owner.sourceOrder.slice(0,50), records: owner.records.slice(0,50)};
  const restored = JSON.stringify(prefix, null, 2) + '\n';
  check(Buffer.byteLength(restored) === 261416 &&
    sha256(restored) === '149e4a0ead9c057226c60c67ddaa1aad9a6fd90796219a3a63d4c30e35065ee1' &&
    sha256(files.get(E)) === '5426872e5c56072ed80917e129be9d7eb47d4f15197a68db0142661ec9e60bc7',
    'T9_PROPERTY_PRIOR_BYTES', 'original Property owner or evidence changed');
  check(sha256(files.get(REF)) === 'b8c73fa07acfb4821bc48785977222ecdf687e0542d3ad36d2c64c7db6352e24' &&
    sha256(files.get(HERO)) === 'f56d7be48557dd9665b797fc376a54e88b878821d0f9d981afe39fa55bc9004e' &&
    sha256(files.get(HERO_SOURCE)) === 'e03214dee85eb55c68e22602acac66e273d17ec098a83f5df1d318a1ae8fc84f',
    'T9_PROPERTY_REFERENCE_BYTES', 'existing reference evidence changed');
  check(sha256(files.get(T9)) === 'd371a5d5932dd82f10f2e1a72583dcac943acb7ce563b37f4e2fc2a5a7389f4a',
    'T9_PROPERTY_EVIDENCE_BYTES', 'Template 9 evidence changed');
  return original;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    reportOriginalSelection(await validateTemplate9());
    console.log('Casting Law Template 9 LevelUp Property raw details: PASS (10 endpoints; 40 present; 80 absent; internal only)');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
