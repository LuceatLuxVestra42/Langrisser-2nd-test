import { createHash } from 'node:crypto';
import { referenceScopeThrough99287, referenceScopeThrough99267, referenceScopeThrough99217, referenceScopeThrough99167, fiftyHeroReferenceScope, thirtyHeroReferenceScope, tenHeroReferenceScope, batchReferenceScope, previousReferenceScope, lianaCastingInput } from './liana-casting-input.mjs';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const EVIDENCE = 'evidence/source/jobs/hero15-casting-law-template-references.v1.json';
const CANONICAL = 'canonical/hero-casting-law-template-references.v1.json';
const EXPECTED_IDS = [14, 12, 37, 40, 41];
const TEMPLATE_LOCATORS = [
  { sourceArrayIndex: 11, recordLocator: 'ConfigDataCastingLawTemplateInfo#ID=12', fields: { ID: 12 } },
  { sourceArrayIndex: 13, recordLocator: 'ConfigDataCastingLawTemplateInfo#ID=14', fields: { ID: 14 } },
  { sourceArrayIndex: 36, recordLocator: 'ConfigDataCastingLawTemplateInfo#ID=37', fields: { ID: 37 } },
  { sourceArrayIndex: 39, recordLocator: 'ConfigDataCastingLawTemplateInfo#ID=40', fields: { ID: 40 } },
  { sourceArrayIndex: 40, recordLocator: 'ConfigDataCastingLawTemplateInfo#ID=41', fields: { ID: 41 } },
];
const check = (condition, message) => { if (!condition) throw new Error(message); };

export function validateHero15CastingLawTemplateReferencesData({ evidence, canonical }) {
  check(evidence.schemaVersion === 1 && evidence.claimType === 'hero15-casting-law-template-source-references', 'Casting Law evidence contract mismatch');
  check(evidence.scope.includes('No cost') && evidence.scope.includes('publication'), 'Casting Law evidence scope boundary missing');
  assert.deepEqual(evidence.sourceSnapshot, {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
    tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
  }, 'Frozen source snapshot mismatch');
  assert.deepEqual(evidence.heroSource, {
    path: 'data/configdata/ConfigDataHeroInfo.json',
    blobSha1: '728daab3370f0c7779449663ea02e638677944d4',
    sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b',
    recordCount: 28789,
    sourceArrayIndex: 14,
    recordLocator: 'ConfigDataHeroInfo#ID=15',
    fields: { ID: 15, CastingLawTemplates_ID: EXPECTED_IDS },
    fieldLocator: 'ConfigDataHeroInfo#ID=15/CastingLawTemplates_ID',
  }, 'Hero source pin, locator, or reference values mismatch');
  assert.deepEqual(evidence.templateSource, {
    path: 'data/configdata/ConfigDataCastingLawTemplateInfo.json',
    blobSha1: '3d3f403120324a258cc1e1d03dd4af3cf56ad10e',
    sha256: '8e26a550cfb55757daa5221a674281eebea1a71e0993e30b136b98fcc98c459d',
    recordCount: 50,
    endpointNamespace: 'ConfigDataCastingLawTemplateInfo.ID',
  }, 'Template source pin mismatch');
  assert.deepEqual(evidence.templateRecords, TEMPLATE_LOCATORS, 'Template endpoint evidence mismatch');
  check(evidence.interpretation.evidenceClass === 'A_DIRECT_SOURCE_REFERENCE', 'Evidence class mismatch');
  check(evidence.interpretation.transformation.includes('source order') && evidence.interpretation.transformation.includes('No sorting or deduplication'), 'Source order transformation mismatch');
  check(evidence.interpretation.limitation.includes('outside this admission'), 'Semantic limitation missing');

  assert.deepEqual(Object.keys(canonical).sort(), ['records', 'schemaVersion', 'scope'].sort(), 'Casting Law Canonical schema drift');
  check(canonical.schemaVersion === 1 && canonical.records.length === 5, 'Casting Law Canonical population mismatch');
  check(canonical.scope.includes('no cost') && canonical.scope.includes('publication'), 'Casting Law Canonical scope boundary missing');
  const expected = EXPECTED_IDS.map((templateId, sourceArrayIndex) => ({
    heroId: 15,
    sourceField: 'ConfigDataHeroInfo.CastingLawTemplates_ID',
    sourceArrayIndex,
    templateId,
    templateNamespace: 'ConfigDataCastingLawTemplateInfo.ID',
    evidenceProvenance: `${EVIDENCE}#heroSource/fields/CastingLawTemplates_ID/${sourceArrayIndex}`,
    endpointProvenance: `${EVIDENCE}#templateRecords/${TEMPLATE_LOCATORS.findIndex(row => row.fields.ID === templateId)}`,
  }));
  assert.deepEqual(canonical.records, expected, 'Casting Law references or provenance mismatch');
  const forbidden = ['cost', 'gold', 'material', 'slot', 'mastery', 'unlock', 'effect', 'skill', 'publication'];
  check(!canonical.records.some(row => Object.keys(row).some(key => forbidden.some(term => key.toLowerCase().includes(term)))), 'Out-of-scope Casting Law semantic field found');
  return { heroId: 15, templateReferences: 5, orderedTemplateIds: EXPECTED_IDS, materialOrEffectSemantics: false, publication: false };
}

export const batchEvidencePath = 'evidence/source/jobs/hero-casting-law-template-references-17-18-20-21-30.v1.json';
const registryPath = 'canonical/hero-identities.v1.json';

// Extracted independently from the pinned physical arrays, in Hero FK order.
const heroReferences = [
  [17, 16, [28, 37, 40, 41]],
  [18, 17, [14, 12, 37, 40, 41]],
  [20, 19, [3, 1, 29, 32, 41]],
  [21, 20, [1, 5, 29, 32, 41]],
  [30, 29, [28, 37, 40, 41]],
];
const templateEndpoints = [
  [1, 0], [3, 2], [5, 4], [12, 11], [14, 13], [28, 27],
  [29, 28], [32, 31], [37, 36], [40, 39], [41, 40],
];

export const tenHeroEvidencePath = 'evidence/source/jobs/hero-casting-law-template-references-31-34-35-36-38-39-49-51-54-57.v1.json';
const tenHeroReferences = [
  [31, 30, [14, 12, 37, 40, 41]],
  [34, 33, [4, 3, 30, 33, 41]],
  [35, 34, [14, 12, 37, 40, 41]],
  [36, 35, [4, 6, 30, 33, 41]],
  [38, 37, [50, 29, 32, 41]],
  [39, 38, [4, 6, 30, 33, 41]],
  [49, 48, [2, 4, 30, 33, 41]],
  [51, 50, [14, 12, 37, 40, 41]],
  [54, 53, [14, 12, 36, 39, 41]],
  [57, 56, [14, 12, 37, 40, 41]],
];
const tenHeroEndpoints = [
  [2, 1], [3, 2], [4, 3], [6, 5], [12, 11], [14, 13],
  [29, 28], [30, 29], [32, 31], [33, 32], [36, 35], [37, 36],
  [39, 38], [40, 39], [41, 40], [50, 49],
];

export const thirtyHeroEvidencePath = 'evidence/source/jobs/hero-casting-law-template-references-1-through-44-thirty.v1.json';
const thirtyHeroReferences = [
  [1, 1, [3, 4, 30, 33, 41]],
  [3, 2, [2, 6, 29, 32, 41]],
  [4, 3, [14, 12, 37, 40, 41]],
  [5, 4, [14, 12, 36, 39, 41]],
  [6, 5, [3, 1, 29, 32, 41]],
  [7, 6, [3, 5, 29, 32, 41]],
  [8, 7, [14, 12, 37, 40, 41]],
  [9, 8, [28, 37, 40, 41]],
  [10, 9, [5, 3, 29, 32, 41]],
  [11, 10, [6, 4, 30, 33, 41]],
  [12, 11, [3, 1, 29, 32, 41]],
  [13, 12, [14, 12, 37, 40, 41]],
  [14, 13, [1, 2, 30, 33, 41]],
  [19, 18, [5, 2, 30, 33, 41]],
  [22, 21, [28, 37, 40, 41]],
  [23, 22, [4, 6, 30, 33, 41]],
  [24, 23, [3, 1, 29, 32, 41]],
  [25, 24, [1, 2, 30, 33, 41]],
  [26, 25, [6, 1, 30, 33, 41]],
  [27, 26, [4, 2, 29, 32, 41]],
  [28, 27, [4, 6, 30, 33, 41]],
  [29, 28, [14, 12, 37, 40, 41]],
  [32, 31, [3, 2, 29, 32, 41]],
  [33, 32, [2, 1, 29, 32, 41]],
  [37, 36, [1, 5, 30, 33, 41]],
  [40, 39, [3, 5, 29, 32, 41]],
  [41, 40, [2, 5, 30, 33, 41]],
  [42, 41, [4, 6, 30, 33, 41]],
  [43, 42, [14, 12, 37, 40, 41]],
  [44, 43, [3, 1, 29, 32, 41]],
];
const thirtyHeroEndpoints = [
  [1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5],
  [12, 11], [14, 13], [28, 27], [29, 28], [30, 29], [32, 31],
  [33, 32], [36, 35], [37, 36], [39, 38], [40, 39], [41, 40],
];

export const fiftyHeroEvidencePath = 'evidence/source/jobs/hero-casting-law-template-references-45-through-102-fifty.v1.json';
const fiftyHeroReferences = [
  [45, 44, [2, 1, 30, 33, 41]],
  [47, 46, [3, 1, 29, 32, 41]],
  [48, 47, [2, 1, 29, 32, 41]],
  [52, 51, [2, 1, 30, 33, 41]],
  [53, 52, [3, 4, 29, 32, 41]],
  [55, 54, [3, 2, 29, 32, 41]],
  [56, 55, [14, 12, 37, 40, 41]],
  [58, 57, [2, 3, 29, 32, 41]],
  [59, 58, [28, 37, 40, 41]],
  [60, 59, [4, 6, 30, 33, 41]],
  [61, 60, [14, 12, 37, 40, 41]],
  [62, 61, [2, 3, 30, 33, 41]],
  [63, 62, [3, 4, 29, 32, 41]],
  [64, 63, [3, 1, 29, 32, 41]],
  [65, 64, [2, 1, 30, 33, 41]],
  [66, 65, [2, 1, 30, 33, 41]],
  [67, 66, [4, 6, 30, 33, 41]],
  [69, 67, [2, 1, 29, 32, 41]],
  [70, 68, [3, 4, 30, 33, 41]],
  [71, 69, [28, 37, 40, 41]],
  [72, 70, [3, 4, 29, 32, 41]],
  [73, 71, [4, 6, 30, 33, 41]],
  [74, 72, [14, 12, 37, 40, 41]],
  [75, 73, [28, 37, 40, 41]],
  [76, 74, [3, 1, 29, 32, 41]],
  [77, 75, [3, 1, 29, 32, 41]],
  [78, 76, [4, 6, 30, 33, 41]],
  [79, 77, [3, 1, 29, 32, 41]],
  [80, 78, [2, 1, 29, 32, 41]],
  [81, 79, [14, 12, 37, 40, 41]],
  [82, 80, [19, 30, 33, 41]],
  [83, 81, [4, 6, 30, 33, 41]],
  [84, 82, [14, 12, 37, 40, 41]],
  [85, 83, [2, 1, 30, 33, 41]],
  [86, 84, [3, 1, 29, 32, 41]],
  [87, 85, [3, 4, 29, 32, 41]],
  [88, 86, [4, 6, 30, 33, 41]],
  [89, 87, [12, 14, 35, 38, 41]],
  [91, 88, [2, 1, 29, 32, 41]],
  [92, 89, [14, 12, 37, 40, 41]],
  [93, 90, [14, 12, 35, 38, 41]],
  [94, 91, [50, 35, 38, 41]],
  [95, 92, [4, 6, 30, 33, 41]],
  [96, 93, [14, 12, 37, 40, 41]],
  [97, 94, [2, 1, 29, 32, 41]],
  [98, 95, [2, 1, 30, 33, 41]],
  [99, 96, [46, 29, 32, 41]],
  [100, 97, [14, 12, 37, 40, 41]],
  [101, 98, [3, 1, 29, 32, 41]],
  [102, 99, [14, 12, 37, 40, 41]],
];
const fiftyHeroEndpoints = [
  [1, 0], [2, 1], [3, 2], [4, 3], [6, 5], [12, 11],
  [14, 13], [19, 18], [28, 27], [29, 28], [30, 29], [32, 31],
  [33, 32], [35, 34], [37, 36], [38, 37], [40, 39], [41, 40],
  [46, 45], [50, 49],
];

export const evidenceThrough99167Path = 'evidence/source/jobs/hero-casting-law-template-references-103-through-99167-fifty.v1.json';
const referencesThrough99167 = [
  [103, 100, [4, 6, 30, 33, 41]],
  [104, 101, [3, 1, 29, 32, 41]],
  [105, 102, [14, 12, 37, 40, 41]],
  [106, 103, [3, 5, 29, 32, 41]],
  [108, 104, [28, 37, 40, 41]],
  [109, 105, [14, 12, 37, 40, 41]],
  [110, 106, [3, 1, 30, 33, 41]],
  [111, 107, [14, 12, 37, 40, 41]],
  [112, 108, [3, 1, 29, 32, 41]],
  [113, 109, [14, 12, 37, 40, 41]],
  [114, 110, [19, 29, 32, 41]],
  [115, 111, [3, 1, 29, 32, 41]],
  [116, 112, [28, 37, 40, 41]],
  [118, 113, [3, 4, 29, 32, 41]],
  [119, 114, [14, 12, 37, 40, 41]],
  [120, 115, [14, 12, 37, 40, 41]],
  [121, 116, [4, 6, 30, 33, 41]],
  [122, 117, [3, 1, 29, 32, 41]],
  [123, 118, [3, 1, 29, 32, 41]],
  [124, 119, [3, 1, 29, 32, 41]],
  [125, 120, [14, 12, 37, 40, 41]],
  [126, 121, [28, 36, 39, 41]],
  [127, 122, [2, 5, 30, 33, 41]],
  [129, 123, [14, 12, 37, 40, 41]],
  [130, 124, [3, 1, 29, 32, 41]],
  [131, 125, [28, 36, 39, 41]],
  [132, 126, [1, 5, 29, 32, 41]],
  [133, 127, [3, 4, 29, 32, 41]],
  [134, 128, [28, 37, 40, 41]],
  [135, 129, [3, 4, 29, 32, 41]],
  [136, 130, [1, 2, 29, 32, 41]],
  [137, 131, [3, 4, 29, 32, 41]],
  [138, 132, [4, 6, 30, 33, 41]],
  [139, 133, [3, 1, 29, 32, 41]],
  [140, 134, [3, 4, 29, 32, 41]],
  [141, 135, [14, 12, 36, 39, 41]],
  [142, 136, [4, 6, 30, 33, 41]],
  [143, 137, [3, 4, 29, 32, 41]],
  [144, 138, [3, 1, 29, 32, 41]],
  [145, 139, [3, 4, 29, 32, 41]],
  [146, 140, [4, 6, 29, 32, 41]],
  [147, 141, [4, 6, 30, 33, 41]],
  [148, 142, [4, 6, 29, 32, 41]],
  [99161, 143, [14, 12, 35, 38, 41]],
  [99162, 144, [4, 6, 30, 33, 41]],
  [99163, 145, [14, 12, 37, 40, 41]],
  [99164, 146, [3, 4, 29, 32, 41]],
  [99165, 147, [14, 12, 37, 40, 41]],
  [99166, 148, [1, 2, 30, 33, 41]],
  [99167, 149, [4, 6, 30, 33, 41]],
];
const endpointsThrough99167 = [
  [1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5],
  [12, 11], [14, 13], [19, 18], [28, 27], [29, 28], [30, 29],
  [32, 31], [33, 32], [35, 34], [36, 35], [37, 36], [38, 37],
  [39, 38], [40, 39], [41, 40],
];

export const evidenceThrough99217Path = 'evidence/source/jobs/hero-casting-law-template-references-99168-through-99217-fifty.v1.json';
const referencesThrough99217 = [
  [99168, 150, [14, 12, 37, 40, 41]],
  [99169, 151, [14, 12, 37, 40, 41]],
  [99170, 152, [3, 1, 29, 32, 41]],
  [99171, 153, [14, 12, 37, 40, 41]],
  [99172, 154, [2, 5, 30, 33, 41]],
  [99173, 155, [14, 12, 35, 38, 41]],
  [99174, 156, [19, 30, 33, 41]],
  [99175, 157, [1, 2, 30, 33, 41]],
  [99176, 158, [3, 1, 29, 32, 41]],
  [99177, 159, [14, 12, 37, 40, 41]],
  [99178, 160, [14, 12, 37, 40, 41]],
  [99179, 161, [3, 4, 29, 32, 41]],
  [99180, 162, [1, 2, 30, 33, 41]],
  [99181, 163, [4, 6, 30, 33, 41]],
  [99182, 164, [3, 1, 29, 32, 41]],
  [99183, 165, [4, 6, 30, 33, 41]],
  [99184, 166, [14, 12, 37, 40, 41]],
  [99185, 167, [28, 37, 40, 41]],
  [99186, 168, [3, 4, 29, 32, 41]],
  [99187, 169, [28, 37, 40, 41]],
  [99188, 170, [28, 37, 40, 41]],
  [99189, 171, [4, 6, 30, 33, 41]],
  [99190, 172, [2, 1, 29, 32, 41]],
  [99191, 173, [14, 12, 37, 40, 41]],
  [99192, 174, [1, 2, 30, 33, 41]],
  [99193, 175, [4, 6, 30, 33, 41]],
  [99194, 176, [3, 4, 29, 32, 41]],
  [99195, 177, [3, 5, 29, 32, 41]],
  [99196, 178, [14, 12, 37, 40, 41]],
  [99197, 179, [28, 37, 40, 41]],
  [99198, 180, [3, 1, 29, 32, 41]],
  [99199, 181, [14, 12, 37, 40, 41]],
  [99200, 182, [6, 4, 30, 33, 41]],
  [99201, 183, [3, 4, 29, 32, 41]],
  [99202, 184, [1, 2, 30, 33, 41]],
  [99203, 185, [12, 9, 36, 39, 41]],
  [99204, 186, [4, 6, 30, 33, 41]],
  [99205, 187, [14, 12, 37, 40, 41]],
  [99206, 188, [3, 1, 29, 32, 41]],
  [99207, 189, [14, 12, 37, 40, 41]],
  [99208, 190, [1, 2, 29, 32, 41]],
  [99209, 191, [14, 10, 37, 40, 41]],
  [99210, 192, [14, 10, 37, 40, 41]],
  [99211, 193, [3, 4, 29, 32, 41]],
  [99212, 194, [3, 5, 29, 32, 41]],
  [99213, 195, [5, 2, 30, 33, 41]],
  [99214, 196, [6, 4, 30, 33, 41]],
  [99215, 197, [3, 1, 29, 32, 41]],
  [99216, 198, [3, 4, 29, 32, 41]],
  [99217, 199, [1, 2, 29, 32, 41]],
];
const endpointsThrough99217 = [
  [1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5],
  [9, 8], [10, 9], [12, 11], [14, 13], [19, 18], [28, 27],
  [29, 28], [30, 29], [32, 31], [33, 32], [35, 34], [36, 35],
  [37, 36], [38, 37], [39, 38], [40, 39], [41, 40],
];

export const evidenceThrough99267Path = 'evidence/source/jobs/hero-casting-law-template-references-99218-through-99267-fifty.v1.json';
const referencesThrough99267 = [
  [99218, 200, [3, 2, 29, 32, 41]],
  [99219, 201, [28, 37, 40, 41]],
  [99220, 202, [28, 37, 40, 41]],
  [99221, 203, [3, 5, 30, 33, 41]],
  [99222, 204, [28, 37, 40, 41]],
  [99223, 205, [3, 4, 29, 32, 41]],
  [99224, 206, [3, 4, 29, 32, 41]],
  [99225, 207, [14, 12, 37, 40, 41]],
  [99226, 208, [3, 2, 29, 32, 41]],
  [99227, 209, [1, 2, 30, 33, 41]],
  [99228, 210, [3, 4, 29, 32, 41]],
  [99229, 211, [14, 12, 37, 40, 41]],
  [99230, 212, [3, 4, 29, 32, 41]],
  [99231, 213, [28, 37, 40, 41]],
  [99232, 214, [14, 12, 37, 40, 41]],
  [99233, 215, [3, 1, 29, 32, 41]],
  [99234, 216, [1, 4, 29, 32, 41]],
  [99235, 217, [3, 4, 29, 32, 41]],
  [99236, 218, [6, 4, 30, 33, 41]],
  [99237, 219, [14, 12, 37, 40, 41]],
  [99238, 220, [14, 12, 37, 40, 41]],
  [99239, 221, [14, 12, 37, 40, 41]],
  [99240, 222, [14, 12, 37, 40, 41]],
  [99241, 223, [2, 5, 30, 33, 41]],
  [99242, 224, [1, 2, 30, 33, 41]],
  [99243, 225, [6, 4, 30, 33, 41]],
  [99244, 226, [14, 12, 37, 40, 41]],
  [99245, 227, [3, 4, 29, 32, 41]],
  [99246, 228, [1, 2, 30, 33, 41]],
  [99247, 229, [6, 4, 30, 33, 41]],
  [99248, 230, [14, 12, 37, 40, 41]],
  [99249, 231, [6, 4, 30, 33, 41]],
  [99250, 232, [3, 4, 29, 32, 41]],
  [99251, 233, [6, 4, 30, 33, 41]],
  [99252, 234, [3, 1, 29, 32, 41]],
  [99253, 235, [3, 4, 29, 32, 41]],
  [99254, 236, [3, 1, 29, 32, 41]],
  [99255, 237, [1, 2, 30, 33, 41]],
  [99256, 238, [3, 4, 29, 32, 41]],
  [99257, 239, [28, 37, 40, 41]],
  [99258, 240, [3, 2, 29, 32, 41]],
  [99259, 241, [3, 1, 29, 32, 41]],
  [99260, 242, [6, 4, 30, 33, 41]],
  [99261, 243, [14, 12, 37, 40, 41]],
  [99262, 244, [1, 3, 29, 32, 41]],
  [99263, 245, [1, 3, 29, 32, 41]],
  [99264, 246, [1, 3, 29, 32, 41]],
  [99265, 247, [2, 5, 29, 32, 41]],
  [99266, 248, [3, 5, 29, 32, 41]],
  [99267, 249, [28, 37, 40, 41]],
];
const endpointsThrough99267 = [
  [1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5],
  [12, 11], [14, 13], [28, 27], [29, 28], [30, 29], [32, 31],
  [33, 32], [37, 36], [40, 39], [41, 40],
];

export const evidenceThrough99287Path = 'evidence/source/jobs/hero-casting-law-template-references-99268-through-99287-twenty.v1.json';
const referencesThrough99287 = [
  [99268, 250, [4, 6, 30, 33, 41]],
  [99269, 251, [6, 4, 30, 33, 41]],
  [99270, 252, [3, 4, 29, 32, 41]],
  [99271, 253, [14, 12, 37, 40, 41]],
  [99272, 254, [3, 4, 29, 32, 41]],
  [99273, 255, [3, 1, 29, 32, 41]],
  [99274, 256, [14, 12, 37, 40, 41]],
  [99275, 257, [3, 1, 29, 32, 41]],
  [99276, 258, [4, 6, 30, 33, 41]],
  [99277, 259, [1, 2, 30, 33, 41]],
  [99278, 260, [3, 2, 29, 32, 41]],
  [99279, 261, [3, 4, 29, 32, 41]],
  [99280, 262, [14, 12, 37, 40, 41]],
  [99281, 263, [2, 5, 30, 33, 41]],
  [99282, 264, [1, 2, 30, 33, 41]],
  [99283, 265, [14, 12, 37, 40, 41]],
  [99284, 266, [3, 4, 29, 32, 41]],
  [99285, 267, [14, 12, 37, 40, 41]],
  [99286, 268, [1, 2, 30, 33, 41]],
  [99287, 269, [28, 37, 40, 41]],
];
const endpointsThrough99287 = [
  [1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5],
  [12, 11], [14, 13], [28, 27], [29, 28], [30, 29], [32, 31],
  [33, 32], [37, 36], [40, 39], [41, 40],
];

function validateBatchRows({ canonical, registry, evidence }, start, path, heroReferences, templateEndpoints) {
  const { heroRecords, templateRecords, ...header } = evidence;
  assert.deepEqual(header, {
    schemaVersion: 1,
    sourceSnapshot: {
      repository: 'LuceatLuxVestra42/langrisser-future-guide',
      commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
      tree: '08e1e6c2773730e60b258940e31494f68d65f86a',
    },
    heroSource: {
      path: 'data/configdata/ConfigDataHeroInfo.json', byteLength: 16894185, recordCount: 28789,
      blobSha1: '728daab3370f0c7779449663ea02e638677944d4',
      sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b',
    },
    templateSource: {
      path: 'data/configdata/ConfigDataCastingLawTemplateInfo.json', byteLength: 14036, recordCount: 50,
      blobSha1: '3d3f403120324a258cc1e1d03dd4af3cf56ad10e',
      sha256: '8e26a550cfb55757daa5221a674281eebea1a71e0993e30b136b98fcc98c459d',
    },
  }, 'Casting Law batch source pins mismatch');
  assert.deepEqual(templateRecords, templateEndpoints.map(([id, index]) => ({
    sourceArrayIndex: index, fields: { ID: id },
  })), 'Casting Law template endpoint position mismatch');
  check(heroRecords.length === heroReferences.length, 'Casting Law Hero evidence population mismatch');
  let position = start;
  for (const [slot, [heroId, index, ids]] of heroReferences.entries()) {
    const source = heroRecords[slot];
    check(source.fields.ID === heroId && source.sourceArrayIndex === index, `Hero ${heroId} source position mismatch`);
    assert.deepEqual(source.fields.CastingLawTemplates_ID, ids, `Hero ${heroId} source order mismatch`);
    const registered = registry.records.flatMap((row, i) => row.heroId === heroId ? [i] : []);
    check(registered.length === 1, `Hero ${heroId} registry endpoint mismatch`);
    assert.deepEqual(source, {
      sourceArrayIndex: index, registryEndpoint: `${registryPath}#/records/${registered[0]}/heroId`,
      fields: { ID: heroId, CastingLawTemplates_ID: ids },
    }, `Hero ${heroId} evidence record mismatch`);

    for (const [sourceArrayIndex, templateId] of ids.entries()) {
      const row = canonical.records[position++];
      const label = `Hero ${heroId} sourceArrayIndex=${sourceArrayIndex}`;
      const endpointSlot = templateEndpoints.findIndex(([id]) => id === templateId);
      const evidenceProvenance = `${path}#/heroRecords/${slot}/fields/CastingLawTemplates_ID/${sourceArrayIndex}`;
      const endpointProvenance = `${path}#/templateRecords/${endpointSlot}/fields/ID`;
      check(row.evidenceProvenance === evidenceProvenance, label + ' evidenceProvenance mismatch');
      check(row.endpointProvenance === endpointProvenance, label + ' endpointProvenance mismatch');
      assert.deepEqual(row, {
        heroId, sourceField: 'ConfigDataHeroInfo.CastingLawTemplates_ID', sourceArrayIndex,
        templateId, templateNamespace: 'ConfigDataCastingLawTemplateInfo.ID', evidenceProvenance, endpointProvenance,
      }, label + ' reference mismatch');
    }
  }
}

export function validateCastingReferenceBatch({ canonical, evidence, registry }) {
  check(canonical.scope === batchReferenceScope, 'Casting Law batch scope mismatch');
  const previousCount = 10;
  const expectedHeroes = [
    ...Array(5).fill(15), ...Array(5).fill(16),
    ...heroReferences.flatMap(([id, , references]) => references.map(() => id)),
  ];
  assert.deepEqual(canonical.records.map(row => row.heroId), expectedHeroes, 'Casting Law closed owner population mismatch');

  validateBatchRows({ canonical, registry, evidence }, previousCount, batchEvidencePath, heroReferences, templateEndpoints);
  const preserved = { ...canonical, scope: previousReferenceScope, records: canonical.records.slice(0, previousCount) };
  const digest = createHash('sha256').update(JSON.stringify(preserved)).digest('hex');
  check(digest === '233bb2d959906a0e7b29e3fff6313a75055bc0415d09ab7bd5bfadd82a35202a', 'Casting Law preserved owner mismatch');
}

export function validateTenHeroCastingReferences({ canonical, registry, evidence, previousEvidence }) {
  check(canonical.scope === tenHeroReferenceScope, 'Casting Law batch scope mismatch');
  const previousCount = 33;
  const expectedHeroes = tenHeroReferences.flatMap(([id, , references]) => references.map(() => id));
  assert.deepEqual(canonical.records.slice(previousCount).map(row => row.heroId), expectedHeroes, 'Casting Law closed owner population mismatch');
  validateBatchRows({ canonical, registry, evidence }, previousCount, tenHeroEvidencePath, tenHeroReferences, tenHeroEndpoints);

  const preserved = { ...canonical, scope: batchReferenceScope, records: canonical.records.slice(0, previousCount) };
  validateCastingReferenceBatch({ canonical: preserved, registry, evidence: previousEvidence });
  const digest = createHash('sha256').update(JSON.stringify(preserved)).digest('hex');
  check(digest === '503465b3a969d2f1809e40ccb8530a9927ed3b79df9695098f94480fb2d3ffe9', 'Casting Law preserved 33-row owner mismatch');
}

export function validateThirtyHeroCastingReferences({ canonical, registry, latestEvidence, evidence, previousEvidence }) {
  check(canonical.scope === thirtyHeroReferenceScope, 'Casting Law batch scope mismatch');
  const previousCount = 82;
  const expectedHeroes = thirtyHeroReferences.flatMap(([id, , refs]) => refs.map(() => id));
  assert.deepEqual(canonical.records.slice(previousCount).map(row => row.heroId), expectedHeroes, 'Casting Law closed owner population mismatch');
  validateBatchRows({ canonical, registry, evidence: latestEvidence }, previousCount, thirtyHeroEvidencePath, thirtyHeroReferences, thirtyHeroEndpoints);

  const preserved = { ...canonical, scope: tenHeroReferenceScope, records: canonical.records.slice(0, previousCount) };
  validateTenHeroCastingReferences({ canonical: preserved, registry, evidence, previousEvidence });
  const digest = createHash('sha256').update(JSON.stringify(preserved)).digest('hex');
  check(digest === '7d4939f1a7d25509bd0b49c28a19d98e954ba70034ef1068cd1d2f645502613b', 'Casting Law preserved 82-row owner mismatch');
}

export function validateFiftyHeroCastingReferences({ canonical, registry, fiftyHeroEvidence, ...priorEvidence }) {
  check(canonical.scope === fiftyHeroReferenceScope, 'Casting Law batch scope mismatch');
  const previousCount = 230;
  const expectedHeroes = fiftyHeroReferences.flatMap(([id, , refs]) => refs.map(() => id));
  assert.deepEqual(canonical.records.slice(previousCount).map(row => row.heroId), expectedHeroes, 'Casting Law closed owner population mismatch');
  validateBatchRows({ canonical, registry, evidence: fiftyHeroEvidence }, previousCount, fiftyHeroEvidencePath, fiftyHeroReferences, fiftyHeroEndpoints);

  const preserved = { ...canonical, scope: thirtyHeroReferenceScope, records: canonical.records.slice(0, previousCount) };
  validateThirtyHeroCastingReferences({ canonical: preserved, registry, ...priorEvidence });
  const digest = createHash('sha256').update(JSON.stringify(preserved)).digest('hex');
  check(digest === 'ebfd7c0c1356482b6ce8c162cc849e416febeed2284a4a3b9d11093531fafa22', 'Casting Law preserved 230-row owner mismatch');
}

export function validateCastingReferencesThrough99167({ canonical, registry, evidenceThrough99167, ...priorEvidence }) {
  check(canonical.scope === referenceScopeThrough99167, 'Casting Law batch scope mismatch');
  const previousCount = 474;
  const expectedHeroes = referencesThrough99167.flatMap(([id, , refs]) => refs.map(() => id));
  assert.deepEqual(canonical.records.slice(previousCount).map(row => row.heroId), expectedHeroes, 'Casting Law closed owner population mismatch');
  validateBatchRows({ canonical, registry, evidence: evidenceThrough99167 }, previousCount, evidenceThrough99167Path, referencesThrough99167, endpointsThrough99167);

  const preserved = { ...canonical, scope: fiftyHeroReferenceScope, records: canonical.records.slice(0, previousCount) };
  validateFiftyHeroCastingReferences({ canonical: preserved, registry, ...priorEvidence });
  const digest = createHash('sha256').update(JSON.stringify(preserved)).digest('hex');
  check(digest === 'b161d953880ce718b10b9ce97d2c39fd13ec86d6d34aecf3dcad2c9b0a760a0b', 'Casting Law preserved 474-row owner mismatch');
}

export function validateCastingReferencesThrough99217({ canonical, registry, evidenceThrough99217, ...priorEvidence }) {
  check(canonical.scope === referenceScopeThrough99217, 'Casting Law batch scope mismatch');
  const previousCount = 718;
  const expectedHeroes = referencesThrough99217.flatMap(([id, , refs]) => refs.map(() => id));
  assert.deepEqual(canonical.records.slice(previousCount).map(row => row.heroId), expectedHeroes, 'Casting Law closed owner population mismatch');
  validateBatchRows({ canonical, registry, evidence: evidenceThrough99217 }, previousCount, evidenceThrough99217Path, referencesThrough99217, endpointsThrough99217);

  const preserved = { ...canonical, scope: referenceScopeThrough99167, records: canonical.records.slice(0, previousCount) };
  validateCastingReferencesThrough99167({ canonical: preserved, registry, ...priorEvidence });
  const digest = createHash('sha256').update(JSON.stringify(preserved)).digest('hex');
  check(digest === '754073032633e350a99541ef5c5ec4e07527067a153c2ef2195ba354f757738a', 'Casting Law preserved 718-row owner mismatch');
}

export function validateCastingReferencesThrough99267({ canonical, registry, evidenceThrough99267, ...priorEvidence }) {
  check(canonical.scope === referenceScopeThrough99267, 'Casting Law batch scope mismatch');
  const previousCount = 963;
  const expectedHeroes = referencesThrough99267.flatMap(([id, , refs]) => refs.map(() => id));
  assert.deepEqual(canonical.records.slice(previousCount).map(row => row.heroId), expectedHeroes, 'Casting Law closed owner population mismatch');
  validateBatchRows({ canonical, registry, evidence: evidenceThrough99267 }, previousCount, evidenceThrough99267Path, referencesThrough99267, endpointsThrough99267);

  const preserved = { ...canonical, scope: referenceScopeThrough99217, records: canonical.records.slice(0, previousCount) };
  validateCastingReferencesThrough99217({ canonical: preserved, registry, ...priorEvidence });
  const digest = createHash('sha256').update(JSON.stringify(preserved)).digest('hex');
  check(digest === '4c4ba05e5bbb80b4978194845795991a8482848b0f0a195412f5ccc76b1505f3', 'Casting Law preserved 963-row owner mismatch');
}

export function validateCastingReferencesThrough99287({ canonical, registry, evidenceThrough99287, ...priorEvidence }) {
  check(canonical.scope === referenceScopeThrough99287, 'Casting Law batch scope mismatch');
  const previousCount = 1207;
  const expectedHeroes = referencesThrough99287.flatMap(([id, , refs]) => refs.map(() => id));
  assert.deepEqual(canonical.records.slice(previousCount).map(row => row.heroId), expectedHeroes, 'Casting Law closed owner population mismatch');
  validateBatchRows({ canonical, registry, evidence: evidenceThrough99287 }, previousCount, evidenceThrough99287Path, referencesThrough99287, endpointsThrough99287);

  const preserved = { ...canonical, scope: referenceScopeThrough99267, records: canonical.records.slice(0, previousCount) };
  validateCastingReferencesThrough99267({ canonical: preserved, registry, ...priorEvidence });
  const digest = createHash('sha256').update(JSON.stringify(preserved)).digest('hex');
  check(digest === '227a60a625e034540fb1c55c978cd7e99771dfd87c62db040c356defd6a04c42', 'Casting Law preserved 1207-row owner mismatch');
}

export async function validateHero15CastingLawTemplateReferences(root = process.cwd()) {
  const read = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const [rawOwner, previousEvidence, batch, latestEvidence, fiftyHeroEvidence, evidenceThrough99167, evidenceThrough99217, evidenceThrough99267, evidenceThrough99287, registry, evidence] = await Promise.all(
    [CANONICAL, batchEvidencePath, tenHeroEvidencePath, thirtyHeroEvidencePath, fiftyHeroEvidencePath, evidenceThrough99167Path, evidenceThrough99217Path, evidenceThrough99267Path, evidenceThrough99287Path, registryPath, EVIDENCE].map(read)
  );
  validateCastingReferencesThrough99287({ canonical: rawOwner, registry, evidence: batch, previousEvidence, latestEvidence, fiftyHeroEvidence, evidenceThrough99167, evidenceThrough99217, evidenceThrough99267, evidenceThrough99287 });
  const canonical = lianaCastingInput(CANONICAL, rawOwner);
  const result = validateHero15CastingLawTemplateReferencesData({ evidence, canonical });
  process.stdout.write('Casting Law batch: PASS (1207 preserved references, 99 additional direct references across twenty heroes)\n');
  process.stdout.write('Hero 15 Casting Law template references: PASS (5 direct ordered references; no costs, effects, or publication admitted)\n');
  return result;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) await validateHero15CastingLawTemplateReferences();
