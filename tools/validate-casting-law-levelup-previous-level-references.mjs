import { pathToFileURL } from 'node:url';
import { lianaCastingInput } from './liana-casting-input.mjs';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const E='evidence/source/jobs/casting-law-levelup-previous-level-references.v1.json';
const C='canonical/casting-law-levelup-previous-level-references.v1.json';
const REF='canonical/casting-law-template-level-references.v1.json';
const RAW='canonical/casting-law-levelup-raw-details.v1.json';
const MAT='canonical/casting-law-levelup-material-references.v1.json';
const SNAPSHOT={repository:'LuceatLuxVestra42/langrisser-future-guide',commit:'6475e63ee23d18adf733756c26a14fa9e3ed662c',tree:'08e1e6c2773730e60b258940e31494f68d65f86a',configDataSubtree:'b18983f60cb054c2e6e094d64cdb98979211d7fc'};
const SOURCE={path:'data/configdata/ConfigDataCastingLawLevelUpInfo.json',blobSha1:'83b99ebff9c54523d7f9476b92e8b3d59229179f',sha256:'07b91384b3dab506d501d74b4e70b6535b84f5d620e0082c3e557afec146e849',byteLength:232171,recordCount:500};
const IDS=[66,67,68,69,70,10066,10067,10068,10069,10070,56,57,58,59,60,10056,10057,10058,10059,10060,181,182,183,184,185,10181,10182,10183,10184,10185,196,197,198,199,200,10196,10197,10198,10199,10200,201,202,203,204,205,10201,10202,10203,10204,10205];
const INDEXES=[65,66,67,68,69,315,316,317,318,319,55,56,57,58,59,305,306,307,308,309,180,181,182,183,184,430,431,432,433,434,195,196,197,198,199,445,446,447,448,449,200,201,202,203,204,450,451,452,453,454];
const OBSERVATION_SHA256='0f7a4cc1dba2fec39f4c79231c0116b5a7f4aaf60724aabe665c29b35266a00a';
const ENDPOINT_SHA256='f184129d99c17ddf90e92d908a328b51d11a3fd56e36ef069017f1c71b1eb79f';
const RELATION_SHA256='e2a7b5256a256f02d2921b371ebe2c4ac359294949d7639c733a225c3316982a';
const check=(x,code,msg)=>{if(!x)throw new Error(`Casting Law LevelUp Previous-Level reference validation failed [${code}]: ${msg}`);};
const exactKeys=(x,keys,label)=>check(x&&typeof x==='object'&&!Array.isArray(x)&&isDeepStrictEqual(Object.keys(x).sort(),[...keys].sort()),'SCHEMA',`${label} keys drift`);
const read=async(root,path)=>lianaCastingInput(path, JSON.parse(await readFile(resolve(root,path),'utf8')));
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');

// Searches the supplied full source population by exact ID equality. The selected
// relation population is intentionally not used to restrict endpoint lookup.
export function findUniqueLevelUpEndpoint(sourceRecords, endpointId){
  if(!Number.isSafeInteger(endpointId))return {status:'INVALID_ID',matches:[]};
  const matches=sourceRecords.map((record,index)=>record?.ID===endpointId?{record,index}:null).filter(Boolean);
  return {status:matches.length===1?'UNIQUE':matches.length===0?'MISSING':'AMBIGUOUS',matches};
}

export function validateCastingLawLevelUpPreviousLevelReferencesData({evidence,canonical,references,rawDetails,materials}){
  check(evidence.schemaVersion===1&&evidence.claimType==='casting-law-levelup-previous-level-references'&&evidence.owner==='shared-casting-law-levelup-previous-level-reference','EVIDENCE','Owner/schema drift');
  check(isDeepStrictEqual(evidence.sourceSnapshot,SNAPSHOT)&&isDeepStrictEqual(evidence.source,SOURCE),'SOURCE_PIN','fixed Source pin drift');
  check(references?.records?.length===50&&isDeepStrictEqual(references.records.map(x=>x.levelUpInfoId),IDS)&&isDeepStrictEqual(references.records.map(x=>x.levelUpSourceArrayIndex),INDEXES),'SELECTION','existing selected IDs/order/indexes drift');
  check(rawDetails?.records?.length===50&&isDeepStrictEqual(rawDetails.sourceOrder,IDS),'RAW_DETAIL_DEPENDENCY','existing LevelUp raw-detail population drift');
  check(materials?.records?.length===115&&materials?.itemEndpoints?.length===18,'MATERIAL_DEPENDENCY','existing LevelUp materials or ItemInfo scope drift');
  check(evidence.selectionEvidence?.referenceCanonical===REF&&isDeepStrictEqual(evidence.selectionEvidence?.templateIdsInSourceOrder,[14,12,37,40,41])&&isDeepStrictEqual(evidence.selectionEvidence?.levelUpIdsInReferenceOrder,IDS),'SELECTION_EVIDENCE','selection provenance drift');
  const rows=references.records.map(r=>({templateId:r.templateId,sourceField:r.sourceField,sourceArrayIndex:r.sourceArrayIndex,levelUpInfoId:r.levelUpInfoId,levelUpEndpointNamespace:r.levelUpEndpointNamespace,levelUpSourceArrayIndex:r.levelUpSourceArrayIndex,levelUpRecordLocator:r.levelUpRecordLocator}));
  check(isDeepStrictEqual(evidence.selectionEvidence.referenceRows,rows),'REFERENCE_PROVENANCE','existing ordered reference rows differ');
  check(evidence.sourcePopulationAudit?.recordCount===500&&evidence.sourcePopulationAudit?.identityField==='ID'&&evidence.sourcePopulationAudit?.identityType==='number'&&evidence.sourcePopulationAudit?.uniqueIdentityCount===500&&isDeepStrictEqual(evidence.sourcePopulationAudit?.duplicateIds,[])&&evidence.sourcePopulationAudit?.searchMethod==='Exact equality against every parsed Source record ID; no index-only endpoint acceptance.','SOURCE_IDENTITY_AUDIT','full Source identity scan or duplicate check drift');
  check(Array.isArray(evidence.observations)&&evidence.observations.length===50&&isDeepStrictEqual(evidence.observations.map(x=>x.levelUpInfoId),IDS)&&isDeepStrictEqual(evidence.observations.map(x=>x.sourceArrayIndex),INDEXES),'OBSERVATION_POPULATION','expected exactly the selected 50 ordered observations');
  for(const o of evidence.observations){
    const absent=o.fieldState==='ABSENT';
    exactKeys(o,absent?['levelUpInfoId','sourceArrayIndex','recordLocator','sourceField','fieldLocator','fieldState','sourceType','existingRawInventoryState','decision']:['levelUpInfoId','sourceArrayIndex','recordLocator','sourceField','fieldLocator','fieldState','sourceType','rawValue','existingRawInventoryState','decision'],'Source observation');
    check(o.sourceField==='PreCastingLawLevelID'&&o.recordLocator===`ConfigDataCastingLawLevelUpInfo#ID=${o.levelUpInfoId}`&&o.fieldLocator===`ConfigDataCastingLawLevelUpInfo#ID=${o.levelUpInfoId}.PreCastingLawLevelID`,'FIELD_LOCATOR','field locator drift');
    check(o.fieldState===(absent?'ABSENT':'PRESENT')&&o.sourceType===(absent?'absent':'number')&&o.existingRawInventoryState===o.fieldState&&o.decision===(absent?'NOT_ADMITTED':'ADMITTED'),'FIELD_STATE','field state or cross-check against prior inventory drift');
    if(!absent)check(Number.isSafeInteger(o.rawValue),'RAW_VALUE','present Previous-Level field is not an integer numeric Source value');
    else check(!Object.hasOwn(o,'rawValue'),'ABSENT_VALUE','ABSENT field must not have a fabricated value');
  }
  check(digest(evidence.observations)===OBSERVATION_SHA256,'SOURCE_OBSERVATION_PIN','independent expected Source observation digest mismatch');
  check(Array.isArray(evidence.endpointEvidence)&&evidence.endpointEvidence.length===45,'ENDPOINT_POPULATION','endpoint records must be determined from directly verified present values');
  const present=evidence.observations.filter(x=>x.fieldState==='PRESENT');
  check(isDeepStrictEqual(evidence.endpointEvidence.map(x=>x.levelUpInfoId),present.map(x=>x.levelUpInfoId)),'ENDPOINT_ORDER','endpoint evidence differs from present source fields or source selection order');
  for(const ep of evidence.endpointEvidence){
    check(ep.endpointNamespace==='ConfigDataCastingLawLevelUpInfo.ID'&&ep.sourceType==='number'&&ep.endpointType==='number'&&ep.endpointId===ep.previousLevelUpInfoId&&Number.isSafeInteger(ep.endpointId),'ENDPOINT_IDENTITY','endpoint namespace, ID, or type mismatch');
    check(ep.endpointMatchCount===1&&ep.endpointSearchPopulation===500&&ep.directSourceRecordVerified===true,'ENDPOINT_DIRECTNESS','endpoint must be uniquely matched against all 500 fixed Source records');
    check(ep.endpointRecordLocator===`ConfigDataCastingLawLevelUpInfo#ID=${ep.endpointId}`&&ep.endpointSourceArrayIndex===INDEXES[IDS.indexOf(ep.endpointId)],'ENDPOINT_LOCATOR','endpoint Source index/locator mismatch');
  }
  check(digest(evidence.endpointEvidence)===ENDPOINT_SHA256,'ENDPOINT_SOURCE_PIN','independent expected endpoint record projection mismatch');
  check(isDeepStrictEqual(evidence.structureObservation,{selfReferenceIds:[],duplicatePreviousEndpointIds:[],cycles:[],endpointInsideSelectedPopulation:45,endpointOutsideSelectedPopulation:0}),'STRUCTURE','observed relation structure drift');
  check(evidence.admission?.relationCount===45&&evidence.admission?.notAdmittedAbsentCount===5&&evidence.admission?.evidenceGapCount===0&&evidence.admission?.limitation==='Source-native reference and direct endpoint presence only; no runtime prerequisite, progression requirement, completion gate, unlock rule, gold/material consumption, Property meaning, localization, or publication.','ADMISSION_SCOPE','admission count or limitation drift');
  exactKeys(canonical,['schemaVersion','scope','sourceOrder','selectedLevelUpIds','records'],'Canonical');
  check(canonical.schemaVersion===1&&canonical.scope==='Verified source-native ConfigDataCastingLawLevelUpInfo.PreCastingLawLevelID references for the selected shared LevelUp population only; direct ConfigDataCastingLawLevelUpInfo.ID endpoint presence. No runtime progression or consumption meaning.','CANONICAL_SCOPE','Canonical scope drift');
  check(isDeepStrictEqual(canonical.selectedLevelUpIds,IDS)&&isDeepStrictEqual(canonical.sourceOrder,present.map(x=>x.levelUpInfoId))&&canonical.records.length===45,'CANONICAL_POPULATION','Canonical relation population/order drift');
  const expected= evidence.endpointEvidence.map(ep=>({levelUpInfoId:ep.levelUpInfoId,sourceField:'PreCastingLawLevelID',previousLevelUpInfoId:ep.previousLevelUpInfoId,endpointNamespace:ep.endpointNamespace,sourceRecordLocator:ep.sourceRecordLocator,endpointRecordLocator:ep.endpointRecordLocator,evidenceProvenance:`${E}#endpointEvidence/levelUpInfoId=${ep.levelUpInfoId}`}));
  check(isDeepStrictEqual(canonical.records,expected)&&digest(canonical.records)===RELATION_SHA256,'CANONICAL_PARITY','Canonical relations differ from the independently pinned admitted relation projection');
  check(new Set(canonical.records.map(x=>x.levelUpInfoId)).size===45&&new Set(canonical.records.map(x=>x.previousLevelUpInfoId)).size===45,'DUPLICATE','duplicate source or endpoint relation identity');
  check(canonical.records.every(x=>!Object.hasOwn(x,'runtimePrerequisite')&&!Object.hasOwn(x,'mustComplete')&&!Object.hasOwn(x,'goldCost')&&!Object.hasOwn(x,'materialCost')&&!Object.hasOwn(x,'propertyEffects')&&!Object.hasOwn(x,'published')),'SEMANTIC_BOUNDARY','runtime, cost, Property, or publication semantics mixed into relation');
  return {selected:50,fieldPresent:45,fieldAbsent:5,endpointVerified:45,relationCount:45,endpointInsideSelected:45,endpointOutsideSelected:0};
}

export async function validateCastingLawLevelUpPreviousLevelReferences(root=process.cwd()){
  const [evidence,canonical,references,rawDetails,materials]=await Promise.all([read(root,E),read(root,C),read(root,REF),read(root,RAW),read(root,MAT)]);
  const result=validateCastingLawLevelUpPreviousLevelReferencesData({evidence,canonical,references,rawDetails,materials});
  process.stdout.write(`Casting Law LevelUp Previous-Level references: PASS (selected=${result.selected}; PRESENT=${result.fieldPresent}; ABSENT=${result.fieldAbsent}; directly verified endpoints=${result.endpointVerified}; admitted relations=${result.relationCount}; no runtime progression semantics)\n`);
  return result;
}

// Direct observations of the pinned 500-row source. Each tuple contains the
// template ID and physical row, then slot-aligned IDs, rows and observed FK
// values. null denotes a missing key, never an admitted source value.
const sourceGroups = [
  [14,13,[66,67,68,69,70,10066,10067,10068,10069,10070],[65,66,67,68,69,315,316,317,318,319],[null,66,67,68,69,70,10066,10067,10068,10069]],
  [12,11,[56,57,58,59,60,10056,10057,10058,10059,10060],[55,56,57,58,59,305,306,307,308,309],[null,56,57,58,59,60,10056,10057,10058,10059]],
  [37,36,[181,182,183,184,185,10181,10182,10183,10184,10185],[180,181,182,183,184,430,431,432,433,434],[null,181,182,183,184,185,10181,10182,10183,10184]],
  [40,39,[196,197,198,199,200,10196,10197,10198,10199,10200],[195,196,197,198,199,445,446,447,448,449],[null,196,197,198,199,200,10196,10197,10198,10199]],
  [41,40,[201,202,203,204,205,10201,10202,10203,10204,10205],[200,201,202,203,204,450,451,452,453,454],[null,201,202,203,204,205,10201,10202,10203,10204]],
  [1,0,[1,2,3,4,5,10001,10002,10003,10004,10005],[0,1,2,3,4,250,251,252,253,254],[null,1,2,3,4,5,10001,10002,10003,10004]],
  [2,1,[6,7,8,9,10,10006,10007,10008,10009,10010],[5,6,7,8,9,255,256,257,258,259],[null,6,7,8,9,10,10006,10007,10008,10009]],
  [30,29,[146,147,148,149,150,10146,10147,10148,10149,10150],[145,146,147,148,149,395,396,397,398,399],[null,146,147,148,149,150,10146,10147,10148,10149]],
  [33,32,[161,162,163,164,165,10161,10162,10163,10164,10165],[160,161,162,163,164,410,411,412,413,414],[null,161,162,163,164,165,10161,10162,10163,10164]],
  [29,28,[141,142,143,144,145,10141,10142,10143,10144,10145],[140,141,142,143,144,390,391,392,393,394],[null,141,142,143,144,145,10141,10142,10143,10144]],
  [32,31,[156,157,158,159,160,10156,10157,10158,10159,10160],[155,156,157,158,159,405,406,407,408,409],[null,156,157,158,159,160,10156,10157,10158,10159]],
  [3,2,[11,12,13,14,15,10011,10012,10013,10014,10015],[10,11,12,13,14,260,261,262,263,264],[null,11,12,13,14,15,10011,10012,10013,10014]],
  [4,3,[16,17,18,19,20,10016,10017,10018,10019,10020],[15,16,17,18,19,265,266,267,268,269],[null,16,17,18,19,20,10016,10017,10018,10019]],
  [5,4,[21,22,23,24,25,10021,10022,10023,10024,10025],[20,21,22,23,24,270,271,272,273,274],[null,21,22,23,24,25,10021,10022,10023,10024]],
  [6,5,[26,27,28,29,30,10026,10027,10028,10029,10030],[25,26,27,28,29,275,276,277,278,279],[null,26,27,28,29,30,10026,10027,10028,10029]],
  [28,27,[136,137,138,139,140,10136,10137,10138,10139,10140],[135,136,137,138,139,385,386,387,388,389],[null,136,137,138,139,140,10136,10137,10138,10139]],
  [36,35,[176,177,178,179,180,10176,10177,10178,10179,10180],[175,176,177,178,179,425,426,427,428,429],[null,176,177,178,179,180,10176,10177,10178,10179]],
  [39,38,[191,192,193,194,195,10191,10192,10193,10194,10195],[190,191,192,193,194,440,441,442,443,444],[null,191,192,193,194,195,10191,10192,10193,10194]],
  [35,34,[171,172,173,174,175,10171,10172,10173,10174,10175],[170,171,172,173,174,420,421,422,423,424],[null,171,172,173,174,175,10171,10172,10173,10174]],
  [38,37,[186,187,188,189,190,10186,10187,10188,10189,10190],[185,186,187,188,189,435,436,437,438,439],[null,186,187,188,189,190,10186,10187,10188,10189]],
  [19,18,[91,92,93,94,95,10091,10092,10093,10094,10095],[90,91,92,93,94,340,341,342,343,344],[null,91,92,93,94,95,10091,10092,10093,10094]],
  [10,9,[46,47,48,49,50,10046,10047,10048,10049,10050],[45,46,47,48,49,295,296,297,298,299],[null,46,47,48,49,50,10046,10047,10048,10049]],
  [50,49,[246,247,248,249,250,10246,10247,10248,10249,10250],[245,246,247,248,249,495,496,497,498,499],[null,246,247,248,249,250,10246,10247,10248,10249]],
  [9,8,[41,42,43,44,45,10041,10042,10043,10044,10045],[40,41,42,43,44,290,291,292,293,294],[null,41,42,43,44,45,10041,10042,10043,10044]],
  [46,45,[226,227,228,229,230,10226,10227,10228,10229,10230],[225,226,227,228,229,475,476,477,478,479],[null,226,227,228,229,230,10226,10227,10228,10229]],
];
const remaining = 'evidence/source/jobs/casting-law-remaining20-templates-previous-level-references.v1.json';
const templateSource = {"path":"data/configdata/ConfigDataCastingLawTemplateInfo.json","blobSha1":"3d3f403120324a258cc1e1d03dd4af3cf56ad10e","sha256":"8e26a550cfb55757daa5221a674281eebea1a71e0993e30b136b98fcc98c459d","byteLength":14036,"recordCount":50};
const field = 'PreCastingLawLevelID';
const namespace = 'ConfigDataCastingLawLevelUpInfo.ID';
const locator = id => 'ConfigDataCastingLawLevelUpInfo#ID=' + id;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function requirePrevious(ok, code, detail) {
  check(ok, 'B20_PREVIOUS_' + code, detail);
}

async function validateWholeOwner() {
  const [ownerBytes, refBytes, oldBytes, newBytes] = await Promise.all(
    [C, REF, E, remaining].map(path => readFile(path)));
  const owner = JSON.parse(ownerBytes), refs = JSON.parse(refBytes);
  const old = JSON.parse(oldBytes), batch = JSON.parse(newBytes);
  const sources = [old, batch];
  const projection = [];
  const selected = sourceGroups.flatMap(group => group[2]);
  const physicalRows = new Map(sourceGroups.flatMap(([, , ids, rows]) =>
    ids.map((id, slot) => [id, rows[slot]])));
  const population = (list, size, label) =>
    requirePrevious(Array.isArray(list) && list.length === size, 'POPULATION', label);
  population(owner.selectedLevelUpIds, 250, 'selected IDs');
  population(refs.sourceOrder, 25, 'template selection');
  population(refs.records, 250, 'template slots');
  population(old.observations, 50, 'original observations');
  population(batch.observations, 200, 'remaining observations');
  requirePrevious(physicalRows.size === 250 && isDeepStrictEqual(owner.selectedLevelUpIds, selected),
    'ORDER', 'selected ID order');
  const admitted = [];
  for (const [group, [templateId, templateRow, ids, rows, predecessors]] of sourceGroups.entries()) {
    const templatePath = templateSource.path + '#/' + templateRow;
    requirePrevious(refs.sourceOrder[group] === templateId, 'ORDER', templatePath);
    for (const [slot, id] of ids.entries()) {
      const index = group * 10 + slot;
      const obs = index < 50 ? old.observations[index] : batch.observations[index - 50];
      const row = rows[slot], ref = refs.records[index];
      const name = locator(id), expected = predecessors[slot];
      requirePrevious(obs?.levelUpInfoId === id && ref?.levelUpInfoId === id &&
        ref.templateId === templateId && ref.sourceArrayIndex === slot, 'ORDER', name);
      requirePrevious(ref.levelUpSourceArrayIndex === row && ref.levelUpRecordLocator === name &&
        ref.sourceField === 'ConfigDataCastingLawTemplateInfo.CastingLawLevelUpInfoList' &&
        ref.levelUpEndpointNamespace === namespace && obs.sourceArrayIndex === row &&
        obs.recordLocator === name && obs.sourceField === field && obs.fieldLocator === name + '.' + field,
        'SOURCE_LOCATOR', name);
      if (index >= 50) {
        requirePrevious(obs.templateId === templateId && obs.slot === slot &&
          obs.templateRecordLocator === templatePath &&
          obs.slotLocator === templatePath + '/CastingLawLevelUpInfoList/' + slot &&
          obs.sourceRecordLocator === SOURCE.path + '#/' + row, 'SOURCE_LOCATOR', name);
      }
      const present = expected !== null;
      requirePrevious(obs.fieldState === (present ? 'PRESENT' : 'ABSENT') &&
        obs.sourceType === (present ? 'number' : 'absent') &&
        obs.decision === (present ? 'ADMITTED' : 'NOT_ADMITTED') &&
        Object.hasOwn(obs, 'rawValue') === present, 'FIELD_STATE', name);
      const tuple = [templateId, slot, id, row, obs.fieldState, obs.sourceType];
      if (present) {
        requirePrevious(obs.rawValue === expected && physicalRows.has(expected), 'SOURCE_BINDING', name);
        admitted.push(obs);
        tuple.push(obs.rawValue, physicalRows.get(expected));
      }
      projection.push(tuple);
    }
  }

  population(owner.records, 225, 'relations');
  population(owner.sourceOrder, 225, 'relation order');
  population(old.endpointEvidence, 45, 'original endpoints');
  population(batch.endpointEvidence, 180, 'remaining endpoints');
  const endpoints = sources.flatMap(evidence => evidence.endpointEvidence);
  for (const [index, {levelUpInfoId: id, rawValue: target}] of admitted.entries()) {
    const ep = endpoints[index], relation = owner.records[index], name = locator(id);
    requirePrevious(owner.sourceOrder[index] === id && ep?.levelUpInfoId === id &&
      relation?.levelUpInfoId === id, 'ORDER', name);
    requirePrevious(ep.previousLevelUpInfoId === target && ep.endpointId === target &&
      relation.previousLevelUpInfoId === target, 'SOURCE_BINDING', name);
    requirePrevious(ep.endpointRecordLocator === locator(target) &&
      ep.endpointSourceArrayIndex === physicalRows.get(target) &&
      relation.endpointRecordLocator === locator(target), 'ENDPOINT_LOCATOR', name);
    requirePrevious(ep.sourceRecordLocator === name && ep.sourceFieldLocator === name + '.' + field &&
      relation.sourceRecordLocator === name && relation.sourceField === field &&
      relation.evidenceProvenance === (index < 45 ? E : remaining) + '#endpointEvidence/levelUpInfoId=' + id,
      'SOURCE_LOCATOR', name);
    requirePrevious(ep.endpointNamespace === namespace && relation.endpointNamespace === namespace &&
      ep.sourceType === 'number' && ep.endpointType === 'number' && ep.endpointMatchCount === 1 &&
      ep.endpointSearchPopulation === SOURCE.recordCount && ep.directSourceRecordVerified === true,
      'ENDPOINT_IDENTITY', name);
    exactKeys(relation, ['levelUpInfoId','sourceField','previousLevelUpInfoId','endpointNamespace',
      'sourceRecordLocator','endpointRecordLocator','evidenceProvenance'], name);
  }
  requirePrevious(digest(projection.slice(50)) === '5a17482acad7933dec7e1bf5c5da5f31a94597ab74b29b26984a4e7163804910' &&
    digest(projection) === '2fced69031d2d427c0c34f6fe3d2f5bced188f3b25bc11f53e9f6dcb6deb95c9',
    'SOURCE_BINDING', 'frozen observations');
  requirePrevious(isDeepStrictEqual(batch.sourceSnapshot, SNAPSHOT) && isDeepStrictEqual(batch.source, SOURCE) &&
    isDeepStrictEqual(batch.templateSource, templateSource), 'SOURCE_PIN', 'source identities');
  const prefix = {...owner, selectedLevelUpIds: selected.slice(0, 50),
    records: owner.records.slice(0, 45), sourceOrder: owner.sourceOrder.slice(0, 45)};
  const prefixBytes = Buffer.from(JSON.stringify(prefix, null, 2) + '\n');
  requirePrevious(prefixBytes.length === 22673 &&
    sha(prefixBytes) === '0d5fd260a397419e4cca109541c03f87360a3d1639f43be8771dce1d0702293a' &&
    oldBytes.length === 70590 && sha(oldBytes) === '0fa0a36be797f6348dd6de716d1e1d837357ef995ca96decd0a29fe1ea015d00',
    'PREFIX_PIN', 'original selection');
  requirePrevious(sha(refBytes) === 'b8c73fa07acfb4821bc48785977222ecdf687e0542d3ad36d2c64c7db6352e24',
    'REFERENCE_PIN', REF);
  requirePrevious(sha(newBytes) === '726ac56b1d02094c3f4776c0d6ac2f20e4ecc32fa54481ce5324aa246103ea21', 'EVIDENCE_PIN', remaining);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    await validateWholeOwner();
    await validateCastingLawLevelUpPreviousLevelReferences();
    console.log('Casting Law remaining 20 templates Previous-Level references: PASS (200 selected; 180 source-present references; 20 absent; internal only)');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
