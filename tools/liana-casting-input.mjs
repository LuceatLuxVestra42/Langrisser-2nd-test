// The full-detail consumers own the original Hero 15 population, including shared Template 41.
const templates = [14, 12, 37, 40, 41];
const levels = new Set([
  66, 67, 68, 69, 70, 10066, 10067, 10068, 10069, 10070,
  56, 57, 58, 59, 60, 10056, 10057, 10058, 10059, 10060,
  181, 182, 183, 184, 185, 10181, 10182, 10183, 10184, 10185,
  196, 197, 198, 199, 200, 10196, 10197, 10198, 10199, 10200,
  201, 202, 203, 204, 205, 10201, 10202, 10203, 10204, 10205,
]);

const referenceBoundary = ' explicit ConfigDataHeroInfo.CastingLawTemplates_ID source references to ConfigDataCastingLawTemplateInfo.ID only; no cost, equipment, mastery, unlock, effect, or publication claims.';
export const previousReferenceScope = 'Hero 15 and 16' + referenceBoundary;
export const batchReferenceScope = 'Heroes 15, 16, 17, 18, 20, 21, and 30' + referenceBoundary;

export const tenHeroReferenceScope = 'Heroes 15, 16, 17, 18, 20, 21, 30, 31, 34, 35, 36, 38, 39, 49, 51, 54, 57' + referenceBoundary;

const thirtyHeroPopulation = 'Heroes 15, 16, 17, 18, 20, 21, 30, 31, 34, 35, 36, 38, 39, 49, 51, 54, 57, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 19, 22, 23, 24, 25, 26, 27, 28, 29, 32, 33, 37, 40, 41, 42, 43, 44';
export const thirtyHeroReferenceScope = thirtyHeroPopulation + referenceBoundary;
const fiftyHeroPopulation = thirtyHeroPopulation + ', 45, 47, 48, 52, 53, 55, 56, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102';
export const fiftyHeroReferenceScope = fiftyHeroPopulation + referenceBoundary;
const populationThrough99167 = fiftyHeroPopulation + ', 103, 104, 105, 106, 108, 109, 110, 111, 112, 113, 114, 115, 116, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 99161, 99162, 99163, 99164, 99165, 99166, 99167';
export const referenceScopeThrough99167 = populationThrough99167 + referenceBoundary;
const populationThrough99217 = populationThrough99167 + ', 99168, 99169, 99170, 99171, 99172, 99173, 99174, 99175, 99176, 99177, 99178, 99179, 99180, 99181, 99182, 99183, 99184, 99185, 99186, 99187, 99188, 99189, 99190, 99191, 99192, 99193, 99194, 99195, 99196, 99197, 99198, 99199, 99200, 99201, 99202, 99203, 99204, 99205, 99206, 99207, 99208, 99209, 99210, 99211, 99212, 99213, 99214, 99215, 99216, 99217';
export const referenceScopeThrough99217 = populationThrough99217 + referenceBoundary;
const populationThrough99267 = populationThrough99217 + ', 99218, 99219, 99220, 99221, 99222, 99223, 99224, 99225, 99226, 99227, 99228, 99229, 99230, 99231, 99232, 99233, 99234, 99235, 99236, 99237, 99238, 99239, 99240, 99241, 99242, 99243, 99244, 99245, 99246, 99247, 99248, 99249, 99250, 99251, 99252, 99253, 99254, 99255, 99256, 99257, 99258, 99259, 99260, 99261, 99262, 99263, 99264, 99265, 99266, 99267';
export const referenceScopeThrough99267 = populationThrough99267 + referenceBoundary;
export const referenceScopeThrough99287 = populationThrough99267 + ', 99268, 99269, 99270, 99271, 99272, 99273, 99274, 99275, 99276, 99277, 99278, 99279, 99280, 99281, 99282, 99283, 99284, 99285, 99286, 99287' + referenceBoundary;

export function lianaCastingInput(path, document) {
  let records, sourceOrder;
  let scope = document.scope;
  switch (path) {
    case 'canonical/hero-casting-law-template-references.v1.json':
      records = document.records.filter(row => row.heroId === 15);
      if (scope !== previousReferenceScope && scope !== batchReferenceScope && scope !== tenHeroReferenceScope && scope !== thirtyHeroReferenceScope && scope !== fiftyHeroReferenceScope && scope !== referenceScopeThrough99167 && scope !== referenceScopeThrough99217 && scope !== referenceScopeThrough99267 && scope !== referenceScopeThrough99287) throw new Error('Casting Law reference owner scope mismatch');
      scope = 'Hero 15' + referenceBoundary;
      break;
    case 'canonical/casting-law-template-raw-details.v1.json':
      records = document.records.filter(row => templates.includes(row.templateId));
      break;
    case 'canonical/casting-law-template-level-references.v1.json':
      records = document.records.filter(row => templates.includes(row.templateId));
      sourceOrder = document.sourceOrder.filter(id => templates.includes(id));
      break;
    case 'canonical/casting-law-levelup-material-references.v1.json': {
      const { template1Upper, template1Lower, template2Upper, template2Lower, template30Upper, template30Lower, template33Upper, template33Lower, template29Upper, template29Lower, template32Upper, template32Lower, template3Upper, template3Lower, template4Upper, template4Lower, template5Upper, template5Lower, template6Upper, template6Lower, template28Upper, template28Lower, template36Upper, template36Lower, template39Upper, template39Lower, template35Upper, template35Lower, template38Upper, template38Lower, template19Upper, template19Lower, template10Upper, template10Lower, template50Upper, template50Lower, template9Upper, template46Upper, template9Lower, template46Lower, ...original } = document;
      return original;
    }
    case 'canonical/casting-law-levelup-previous-level-references.v1.json':
      return {
        ...document,
        selectedLevelUpIds: document.selectedLevelUpIds.filter(id => levels.has(id)),
        sourceOrder: document.sourceOrder.filter(id => levels.has(id)),
        records: document.records.filter(row => levels.has(row.levelUpInfoId)),
      };
    case 'canonical/casting-law-levelup-property-raw-details.v1.json':
      records = document.records.filter(row => levels.has(row.levelUpInfoId));
      sourceOrder = document.sourceOrder.filter(id => levels.has(id));
      break;
    case 'canonical/casting-law-levelup-raw-details.v1.json':
      records = document.records.filter(row => levels.has(row.levelUpInfoId));
      sourceOrder = document.sourceOrder.filter(id => levels.has(id));
      scope = scope.replace('ID and LevelUpGoldCost; Name only for the original 50 records', 'ID, Name, LevelUpGoldCost');
      break;
    default:
      return document;
  }
  return { ...document, scope, records, ...(sourceOrder && { sourceOrder }) };
}
