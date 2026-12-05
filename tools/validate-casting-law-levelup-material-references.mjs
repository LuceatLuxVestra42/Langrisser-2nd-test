import { lianaCastingInput } from './liana-casting-input.mjs';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
const E='evidence/source/jobs/casting-law-levelup-material-references.v1.json';
const C='canonical/casting-law-levelup-material-references.v1.json';
const REL='canonical/casting-law-template-level-references.v1.json';
const PIN={repository:'LuceatLuxVestra42/langrisser-future-guide',commit:'6475e63ee23d18adf733756c26a14fa9e3ed662c',tree:'08e1e6c2773730e60b258940e31494f68d65f86a',configDataSubtree:'b18983f60cb054c2e6e094d64cdb98979211d7fc'};
const LEVEL={path:'data/configdata/ConfigDataCastingLawLevelUpInfo.json',blobSha1:'83b99ebff9c54523d7f9476b92e8b3d59229179f',sha256:'07b91384b3dab506d501d74b4e70b6535b84f5d620e0082c3e557afec146e849',byteLength:232171,recordCount:500,selectedFieldProjectionSha256:'498d835ca25ed66eb1a39532a5eb1fbb2e2cc36519c4ec7ca2a0b29226347f6a'};
const ITEM={path:'data/configdata/ConfigDataItemInfo.json',blobSha1:'fd34c0a83bd403c1fd01d34f3439e4c24a794f5e',sha256:'99a037c766aeb9f1342f8033897d6786b88060126495fd201c0db1fcac761683',byteLength:963728,recordCount:2250,endpointNamespace:'ConfigDataItemInfo.ID'};
const LEGACY={repository:'LuceatLuxVestra42/langrisser-future-guide',refCommit:'57fb1b1262f475d24a3ddd8dc0d5883c2eabe4ff',path:'data/contracts/hero-casting-law-materials.v1.json',blobSha1:'9a3b29dec4f594923b5fe6dd8508ae757a6d69f7',relationRule:'LevelupMaterialsCost[].GoodsType == 6: Id -> ConfigDataItemInfo.ID by explicit numeric equality',use:'Transformation precedent only; does not transfer Legacy status or admission.'};
const ITEM_ENDPOINTS=[[3267,458],[3281,472],[3295,486],[3308,499],[3309,500],[3310,501],[3265,456],[3279,470],[3293,484],[3270,461],[3284,475],[3298,489],[3273,464],[3287,478],[3301,492],[3274,465],[3288,479],[3302,493]].map(([itemId,sourceArrayIndex])=>({itemId,sourceArrayIndex,recordLocator:`ConfigDataItemInfo#ID=${itemId}`,fields:{ID:itemId}}));
const check=(x,c,m)=>{if(!x)throw new Error(`Casting Law LevelUp material reference validation failed [${c}]: ${m}`);};
const read=async(root,p)=>JSON.parse(await readFile(resolve(root,p),'utf8'));
const projectionDigest=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex');
function materialReference(level, materialSlot) {
  return {
    levelUpInfoId: level.levelUpInfoId,
    levelUpSourceArrayIndex: level.sourceArrayIndex,
    levelUpRecordLocator: level.recordLocator,
    sourceField: 'ConfigDataCastingLawLevelUpInfo.LevelupMaterialsCost',
    sourceArrayIndex: materialSlot,
    rawMaterial: level.rawValue[materialSlot],
    goodsEndpointNamespace: 'ConfigDataItemInfo.ID',
  };
}
export function validateCastingLawLevelUpMaterialReferencesData({evidence,canonical,templateLevelReferences}){
 check(evidence.schemaVersion===1&&evidence.claimType==='casting-law-template-levelup-material-references'&&evidence.owner==='casting-law-levelup-material-reference','EVIDENCE','owner/schema drift');
 check(isDeepStrictEqual(evidence.sourceSnapshot,PIN)&&isDeepStrictEqual(evidence.levelUpSource,LEVEL)&&isDeepStrictEqual(evidence.itemSource,ITEM)&&isDeepStrictEqual(evidence.legacyContract,LEGACY),'SOURCE_PIN','Source or precedent pin drift');
 check(evidence.scope?.meaning==='Raw LevelupMaterialsCost rows and GoodsType=6 ItemInfo.ID endpoint existence only.','SCOPE','scope drift');
 check(templateLevelReferences.records.length===50,'DEPENDENCY','Template-LevelUp relation population changed');
 check(evidence.levelRecords.length===50&&evidence.materialRecords.length===115,'POPULATION','selected record or material row population drift');
 const allowedLevelIds=new Set(templateLevelReferences.records.map(r=>r.levelUpInfoId));
 check(evidence.levelRecords.every(r=>allowedLevelIds.has(r.levelUpInfoId)&&r.field==='LevelupMaterialsCost'&&r.rawValue.length>0),'LEVEL_ROWS','unexpected LevelUp record or source field');
 check(isDeepStrictEqual(evidence.levelRecords.map(r=>({templateId:r.templateId,templateSourceArrayIndex:r.templateSourceArrayIndex,levelUpInfoId:r.levelUpInfoId,sourceArrayIndex:r.sourceArrayIndex,recordLocator:r.recordLocator})),templateLevelReferences.records.map(r=>({templateId:r.templateId,templateSourceArrayIndex:r.sourceArrayIndex,levelUpInfoId:r.levelUpInfoId,sourceArrayIndex:r.levelUpSourceArrayIndex,recordLocator:r.levelUpRecordLocator}))), 'LEVEL_ORDER', 'selected LevelUp records differ from ordered Template-LevelUp relations');
 const digestRows=evidence.levelRecords.map(r=>({ID:r.levelUpInfoId,LevelupMaterialsCost:r.rawValue}));
 check(projectionDigest(digestRows)===LEVEL.selectedFieldProjectionSha256,'SOURCE_PROJECTION','pinned selected raw field projection mismatch');
 const expected=[];
 for(const r of evidence.levelRecords){
  check(Array.isArray(r.rawValue),'MATERIAL_TYPE','LevelupMaterialsCost is not an array');
  for(let i=0;i<r.rawValue.length;i++){
   const row=r.rawValue[i];check(row.GoodsType===6&&Number.isSafeInteger(row.Id)&&Number.isSafeInteger(row.Count),'MATERIAL_ROW','malformed raw GoodsType/Id/Count row');
   expected.push(materialReference(r, i));
  }
 }
 check(isDeepStrictEqual(evidence.materialRecords,expected),'TRANSFORMATION','material rows differ from source arrays/order');
 check(isDeepStrictEqual(evidence.itemEndpoints,ITEM_ENDPOINTS),'ITEM_ENDPOINT','exact ItemInfo ID endpoints or source locators drift');
 const itemIds=new Set(ITEM_ENDPOINTS.map(r=>r.itemId));check(expected.every(r=>itemIds.has(r.rawMaterial.Id)),'ITEM_JOIN','material ItemInfo endpoint is missing');
 check(canonical.schemaVersion===1&&canonical.scope==='Selected Casting Law LevelUp source material rows with GoodsType=6 and direct ConfigDataItemInfo.ID endpoint presence; raw references only, no runtime cost or consumption meaning.','CANONICAL_SCOPE','canonical scope drift');
 check(isDeepStrictEqual(canonical.records,expected)&&isDeepStrictEqual(canonical.itemEndpoints,ITEM_ENDPOINTS),'CANONICAL_PARITY','canonical/source evidence mismatch');
 check(canonical.records.every(r=>!Object.hasOwn(r,'heroId')&&!Object.hasOwn(r,'jobId')&&!Object.hasOwn(r,'paid')&&!Object.hasOwn(r,'consumed')&&!Object.hasOwn(r,'unlockCondition')&&!Object.hasOwn(r,'runtimeEffect')),'BOUNDARY','Hero relation or runtime/payment meaning mixed into raw reference');
 return {levelRecords:50,materialRows:115,itemEndpoints:18,materialConsumption:'NOT_ADMITTED',goldDeduction:'NOT_ADMITTED'};
}
// [Template slot, LevelUp ID, physical LevelUp row] in the pinned ConfigData snapshot.
const upperRange = {
  templateId: 1, name: 'upper', code: 'T1',
  levels: [[5, 10001, 250], [6, 10002, 251], [7, 10003, 252], [8, 10004, 253], [9, 10005, 254]],
  digest: 'd46c66b51597f2e1e903041919441906ca9d7bc5f6a6c2ec162999d96a9dd675',
};
const lowerRange = {
  templateId: 1, name: 'lower', code: 'T1_LOWER',
  levels: [[0, 1, 0], [1, 2, 1], [2, 3, 2], [3, 4, 3], [4, 5, 4]],
  digest: 'ed89e59c83c38c9b36f66d289b8e72ddf412ebd4ea0ad82c7f6b51b433d5d759',
};
const template2UpperRange = {
  templateId: 2, name: 'upper', code: 'T2',
  levels: [[5, 10006, 255], [6, 10007, 256], [7, 10008, 257], [8, 10009, 258], [9, 10010, 259]],
  digest: '60c63dde398e0e09fe7aad059608e022cdc3805d1261c579f5b06cc1c44ba4d5',
};
const template2LowerRange = {
  templateId: 2, name: 'lower', code: 'T2_LOWER',
  levels: [[0, 6, 5], [1, 7, 6], [2, 8, 7], [3, 9, 8], [4, 10, 9]],
  digest: 'a53b1d7e5c8cbea053861e56a15efff43b14b3e5e5340506620250cfc1509c99',
};

const template30UpperRange = {
  templateId: 30, name: 'upper', code: 'T30',
  levels: [[5, 10146, 395], [6, 10147, 396], [7, 10148, 397], [8, 10149, 398], [9, 10150, 399]],
  digest: '0baa4e13fe02cc00263de851efc6145a78be4707c7a6668311547c0fb29c8df7',
};

const template30LowerRange = {
  templateId: 30, name: 'lower', code: 'T30_LOWER',
  levels: [[0, 146, 145], [1, 147, 146], [2, 148, 147], [3, 149, 148], [4, 150, 149]],
  digest: 'dc8c538e3553976a5ab5d62f02bf282d28ba6e3e0c3164641cb52ccfacd3df16',
};

const template33UpperRange = {
  templateId: 33, name: 'upper', code: 'T33',
  levels: [[5, 10161, 410], [6, 10162, 411], [7, 10163, 412], [8, 10164, 413], [9, 10165, 414]],
  digest: '116786eb59398cba6b5b60d975eddb085cae197f4dae163c462ccebc54426c83',
};

const template33LowerRange = {
  templateId: 33, name: 'lower', code: 'T33_LOWER',
  levels: [[0, 161, 160], [1, 162, 161], [2, 163, 162], [3, 164, 163], [4, 165, 164]],
  digest: 'e8b49a6c77500c26ff8860cce0760b59fb5533827d80e8e6832aa6554c85de47',
};

const template29UpperRange = {
  templateId: 29, name: 'upper', code: 'T29',
  levels: [[5, 10141, 390], [6, 10142, 391], [7, 10143, 392], [8, 10144, 393], [9, 10145, 394]],
  digest: '6eca43517132a3515dfd771b8d5cb06d678e12ee7432cef324e9056989dcdbe2',
};

const template29LowerRange = {
  templateId: 29, name: 'lower', code: 'T29_LOWER',
  levels: [[0, 141, 140], [1, 142, 141], [2, 143, 142], [3, 144, 143], [4, 145, 144]],
  digest: 'd2a413608f52eb827cca142415dcb59f3720aafdf5581d85c4bd8bfdc090abad',
};

function itemExcerpts(positions) {
  return positions.map(([itemId, sourceArrayIndex]) => ({
    itemId, sourceArrayIndex, recordLocator: 'ConfigDataItemInfo#ID=' + itemId, fields: { ID: itemId },
  }));
}
const lowerItemEndpoints = itemExcerpts([[3261, 452], [3275, 466], [3289, 480]]);
const template2LowerItemEndpoints = itemExcerpts([[3262, 453], [3276, 467], [3290, 481]]);
const template30LowerItemEndpoints = itemExcerpts([[3269, 460], [3283, 474], [3297, 488]]);
const template33LowerItemEndpoints = itemExcerpts([[3272, 463], [3286, 477], [3300, 491]]);
const template29LowerItemEndpoints = itemExcerpts([[3268, 459], [3282, 473], [3296, 487]]);

const template32UpperRange = {
  templateId: 32, name: 'upper', code: 'T32',
  levels: [[5, 10156, 405], [6, 10157, 406], [7, 10158, 407], [8, 10159, 408], [9, 10160, 409]],
  digest: 'f5e6614d89c2405dd452386f33dd5cb989ec1b8905de0201941ca4ece65eb7ca',
};

const template32LowerRange = {
  templateId: 32, name: 'lower', code: 'T32_LOWER',
  levels: [[0, 156, 155], [1, 157, 156], [2, 158, 157], [3, 159, 158], [4, 160, 159]],
  digest: 'd4a12cfcba8d6e507334f0b78b30100a6220aef7a2dc524365e75ec713f754a6',
};
const template32LowerItemEndpoints = itemExcerpts([[3271, 462], [3285, 476], [3299, 490]]);

const template3UpperRange = {
  templateId: 3, name: 'upper', code: 'T3',
  levels: [[5, 10011, 260], [6, 10012, 261], [7, 10013, 262], [8, 10014, 263], [9, 10015, 264]],
  digest: 'f9a7ce3a73e4aab82599a7bf598f275c80e0c3b2b14f598e5c9ea02d8221968b',
};

const template3LowerRange = {
  templateId: 3, name: 'lower', code: 'T3_LOWER',
  levels: [[0, 11, 10], [1, 12, 11], [2, 13, 12], [3, 14, 13], [4, 15, 14]],
  digest: 'c98ba4e6d9ea4f1f98871337dd7d320ebd16116a5aa007614da83c0c657bfde1',
};
const template3LowerItemEndpoints = itemExcerpts([[3263, 454], [3277, 468], [3291, 482]]);

const template4UpperRange = {
  templateId: 4, name: 'upper', code: 'T4',
  levels: [[5, 10016, 265], [6, 10017, 266], [7, 10018, 267], [8, 10019, 268], [9, 10020, 269]],
  digest: 'd62905dc05a91f8ca0cf5380f8cb1d68357635e56efc3185647aaf4c0fb3e529',
};

const template4LowerRange = {
  templateId: 4, name: 'lower', code: 'T4_LOWER',
  levels: [[0, 16, 15], [1, 17, 16], [2, 18, 17], [3, 19, 18], [4, 20, 19]],
  digest: 'c82353caad40ae877e133921324a7f9e5abcc8bc246eee8189adcfd8c21b417c',
};
const template4LowerItemEndpoints = itemExcerpts([[3264, 455], [3278, 469], [3292, 483]]);

const template5UpperRange = {
  templateId: 5, name: 'upper', code: 'T5',
  levels: [[5, 10021, 270], [6, 10022, 271], [7, 10023, 272], [8, 10024, 273], [9, 10025, 274]],
  digest: '9f2aa66ac1d18205561dd36f42543eba53bead6f0a66b65f8a8523e7bdd7b647',
};

const template5LowerRange = {
  templateId: 5, name: 'lower', code: 'T5_LOWER',
  levels: [[0, 21, 20], [1, 22, 21], [2, 23, 22], [3, 24, 23], [4, 25, 24]],
  digest: '038384a19ad1b5ac271e2f66d1064c2d33c54b579c6352aacee6d17a9a2a31c0',
};
const template5LowerItemEndpoints = itemExcerpts([[3265, 456], [3279, 470], [3293, 484]]);

const template6UpperRange = {
  templateId: 6, name: 'upper', code: 'T6',
  levels: [[5, 10026, 275], [6, 10027, 276], [7, 10028, 277], [8, 10029, 278], [9, 10030, 279]],
  digest: '573adc5764891154697cbb65366e4adafeb3a6b44b5ec485eec90b5840f2d661',
};

const template6LowerRange = {
  templateId: 6, name: 'lower', code: 'T6_LOWER',
  levels: [[0, 26, 25], [1, 27, 26], [2, 28, 27], [3, 29, 28], [4, 30, 29]],
  digest: '79bc01d250e36534bb18abf2ba3624693b040464f48c6f53e58e7dd1c8e9a69c',
};
const template6LowerItemEndpoints = itemExcerpts([[3266, 457], [3280, 471], [3294, 485]]);

const template28UpperRange = {
  templateId: 28, name: 'upper', code: 'T28',
  levels: [[5, 10136, 385], [6, 10137, 386], [7, 10138, 387], [8, 10139, 388], [9, 10140, 389]],
  digest: 'a2dc856aeb0e28c43d7c5f9147ae237a961ccd1fa56890ea6247af9d89eb68d5',
};

const template28LowerRange = {
  templateId: 28, name: 'lower', code: 'T28_LOWER',
  levels: [[0, 136, 135], [1, 137, 136], [2, 138, 137], [3, 139, 138], [4, 140, 139]],
  digest: '569548f3d2ac10ff9e1e9309bbfa3822ab2e11d6e963e86d14cc84f30a4a9b75',
};
const template28LowerItemEndpoints = itemExcerpts([[3267, 458], [3281, 472], [3295, 486]]);

const template36UpperRange = {
  templateId: 36, name: 'upper', code: 'T36',
  levels: [[5, 10176, 425], [6, 10177, 426], [7, 10178, 427], [8, 10179, 428], [9, 10180, 429]],
  digest: 'f0b4f5147625f55bb333f3b7f5893ec868e2befacd833a7e103105f326dd3ef1',
};

const template36LowerRange = {
  templateId: 36, name: 'lower', code: 'T36_LOWER',
  levels: [[0, 176, 175], [1, 177, 176], [2, 178, 177], [3, 179, 178], [4, 180, 179]],
  digest: 'f8ff8070a379a695a0aad086c72ba295a42cc12f275323043e901661f380e02c',
};

const template39UpperRange = {
  templateId: 39, name: 'upper', code: 'T39',
  levels: [[5, 10191, 440], [6, 10192, 441], [7, 10193, 442], [8, 10194, 443], [9, 10195, 444]],
  digest: 'a4e7d265b9a8454119060eab417a6f5715abb04bfb8eb132dcbd123e9bbe18f1',
};

const template39LowerRange = {
  templateId: 39, name: 'lower', code: 'T39_LOWER',
  levels: [[0, 191, 190], [1, 192, 191], [2, 193, 192], [3, 194, 193], [4, 195, 194]],
  digest: '58aa05fbc1e69af22141f18f0cfdfed8e7a1853957a730ab16096ad53bfcf8e4',
};

const template35UpperRange = {
  templateId: 35, name: 'upper', code: 'T35',
  levels: [[5, 10171, 420], [6, 10172, 421], [7, 10173, 422], [8, 10174, 423], [9, 10175, 424]],
  digest: 'ce19b571d06d8c555e52d8d3ba1a22ebd01710a21581848be04a7ce51ea416be',
};

const template35LowerRange = {
  templateId: 35, name: 'lower', code: 'T35_LOWER',
  levels: [[0, 171, 170], [1, 172, 171], [2, 173, 172], [3, 174, 173], [4, 175, 174]],
  digest: '7e8556784358712b24339d063aeb81221ec018cbf7803ea724a54e045a0b559e',
};

const template38UpperRange = {
  templateId: 38, name: 'upper', code: 'T38',
  levels: [[5, 10186, 435], [6, 10187, 436], [7, 10188, 437], [8, 10189, 438], [9, 10190, 439]],
  digest: 'ba2d77e253f86340c1dae73ac12ae87dfeb04d0ca4d14e375db8b7658ff54404',
};

const template38LowerRange = {
  templateId: 38, name: 'lower', code: 'T38_LOWER',
  levels: [[0, 186, 185], [1, 187, 186], [2, 188, 187], [3, 189, 188], [4, 190, 189]],
  digest: '4279250828616cc6c7ef3e2bff5abf28166406cdc361165fcfcc09c510aeef65',
};

const template19UpperRange = {
  templateId: 19, name: 'upper', code: 'T19',
  levels: [[5, 10091, 340], [6, 10092, 341], [7, 10093, 342], [8, 10094, 343], [9, 10095, 344]],
  digest: 'f1cd21cbd740ae1e6d09baa18c900589c6ab8830e7dad55e5a259e5f6106da40',
};

const template19LowerRange = {
  templateId: 19, name: 'lower', code: 'T19_LOWER',
  levels: [[0, 91, 90], [1, 92, 91], [2, 93, 92], [3, 94, 93], [4, 95, 94]],
  digest: 'f1f47c0893fca8aae5daee4186aafcb50498549d0620cc50fe892086444c771a',
};

const template10UpperRange = {
  templateId: 10, name: 'upper', code: 'T10',
  levels: [[5, 10046, 295], [6, 10047, 296], [7, 10048, 297], [8, 10049, 298], [9, 10050, 299]],
  digest: '2eb4ac64ca7b294db50731a5acc6a0e82b2c87aa734748cdf80e6897531ddfec',
};

const template10LowerRange = {
  templateId: 10, name: 'lower', code: 'T10_LOWER',
  levels: [[0, 46, 45], [1, 47, 46], [2, 48, 47], [3, 49, 48], [4, 50, 49]],
  digest: '6138b32ae5e0bc9c7c70d744c0dc0010293ddb27b8c2ddae493731b45d8fe167',
};

const template50UpperRange = {
  templateId: 50, name: 'upper', code: 'T50',
  levels: [[5, 10246, 495], [6, 10247, 496], [7, 10248, 497], [8, 10249, 498], [9, 10250, 499]],
  digest: 'acc5a61802867b90cbe7bce2e126e80846b04c80b7ded063c5a199e6f249e3f0',
};

const template50LowerRange = {
  templateId: 50, name: 'lower', code: 'T50_LOWER',
  levels: [[0, 246, 245], [1, 247, 246], [2, 248, 247], [3, 249, 248], [4, 250, 249]],
  digest: '9dc4169bc77a7d1713f54a08b87f74a1897148bce64a98d301f35b832002d435',
};

const template9UpperRange = {
  templateId: 9, name: 'upper', code: 'T9',
  levels: [[5, 10041, 290], [6, 10042, 291], [7, 10043, 292], [8, 10044, 293], [9, 10045, 294]],
  digest: '58c1e4fb78a1cfee34c0287dd8b9f0637a0dda6fe3ae343d1227adc574b5ce66',
};

const template46UpperRange = {
  templateId: 46, name: 'upper', code: 'T46',
  levels: [[5, 10226, 475], [6, 10227, 476], [7, 10228, 477], [8, 10229, 478], [9, 10230, 479]],
  digest: 'c68fcf7e82fdcd44571e36bdd7c4caf9112f7a7484fd502bc85d1528ffc1f35d',
};

const template9LowerRange = {
  templateId: 9, name: 'lower', code: 'T9_LOWER',
  levels: [[0, 41, 40], [1, 42, 41], [2, 43, 42], [3, 44, 43], [4, 45, 44]],
  digest: '5529f72fab3cb87659d14d6726edaa0d20688af7e103d5798c8defcae7de6863',
};

const template46LowerRange = {
  templateId: 46, name: 'lower', code: 'T46_LOWER',
  levels: [[0, 226, 225], [1, 227, 226], [2, 228, 227], [3, 229, 228], [4, 230, 229]],
  digest: '5c7464c56d02a5cfdba6330f99f656de768e06266bfef9b9af43cd68d4f69f99',
};

function hasOnlyKeys(record, keys) {
  return record != null && isDeepStrictEqual(Object.keys(record).sort(), [...keys].sort());
}

function validateTemplateLevels(range, levels, parents, otherLevels) {
  const originalIds = new Set(otherLevels.map(row => row.levelUpInfoId));
  check(levels.length === range.levels.length && parents.length === levels.length,
    range.code + '_SCOPE', 'expected five ' + range.name + ' Template ' + range.templateId + ' levels');
  for (const [i, [slot, id]] of range.levels.entries()) {
    const parent = parents[i];
    const level = levels[i];
    check(level?.templateId === range.templateId && level.templateSourceArrayIndex === slot && level.levelUpInfoId === id
      && !originalIds.has(id) && parent.sourceArrayIndex === slot && parent.levelUpInfoId === id
      && parent.sourceField === 'ConfigDataCastingLawTemplateInfo.CastingLawLevelUpInfoList'
      && parent.levelUpEndpointNamespace === 'ConfigDataCastingLawLevelUpInfo.ID',
    range.code + '_SCOPE', 'unexpected level or parent slot for Template ' + range.templateId + ' slot ' + slot);
  }

  check(levels.every(level => level.field === 'LevelupMaterialsCost'),
    range.code + '_LEVEL_FIELD', 'expected LevelupMaterialsCost on every ' + range.name + ' level');
  for (const [i, [, id, physicalRow]] of range.levels.entries()) {
    const level = levels[i];
    const parent = parents[i];
    const locator = 'ConfigDataCastingLawLevelUpInfo#ID=' + id;
    check(hasOnlyKeys(level, ['templateId', 'templateSourceArrayIndex', 'levelUpInfoId', 'sourceArrayIndex', 'recordLocator', 'field', 'rawValue'])
      && level.sourceArrayIndex === physicalRow && level.recordLocator === locator
      && parent.levelUpSourceArrayIndex === physicalRow && parent.levelUpRecordLocator === locator,
    range.code + '_LEVEL_LOCATOR', 'unexpected LevelUp excerpt or parent locator for ' + id);
  }

  const projection = levels.map(level => ({ ID: level.levelUpInfoId, LevelupMaterialsCost: level.rawValue }));
  check(projectionDigest(projection) === range.digest,
    range.code + '_SOURCE_PROJECTION', range.name + ' material arrays differ from the pinned source');
}

function checkUpperShape(range, upperEvidence, upperCanonical) {
  check(hasOnlyKeys(upperEvidence, ['levelRecords']) && Array.isArray(upperEvidence.levelRecords)
    && hasOnlyKeys(upperCanonical, ['records']) && Array.isArray(upperCanonical.records),
  range.code + '_EXTENSION', 'full material documents must include their Template ' + range.templateId + ' upper sections');
}

function validateUpperMaterials(range, levels, materials, relations, otherLevels, itemEndpoints) {
  const parents = relations.records.filter(row => row.templateId === range.templateId && row.sourceArrayIndex >= 5);
  validateTemplateLevels(range, levels, parents, otherLevels);
  const itemIds = new Set(itemEndpoints.map(row => row.itemId));
  const expected = levels.flatMap(level => level.rawValue.map((material, slot) => {
    check(material.GoodsType === 6 && Number.isSafeInteger(material.Id) && Number.isSafeInteger(material.Count)
      && [3308, 3309, 3310].includes(material.Id) && itemIds.has(material.Id),
    range.code + '_ITEM_JOIN', 'unexpected material or missing ItemInfo endpoint');
    return materialReference(level, slot);
  }));
  check(expected.length === 11 && isDeepStrictEqual(materials, expected),
    range.code + '_CANONICAL', 'upper material references differ from the ordered source transformation');
}

function validateLowerMaterials(range, expectedEndpoints, evidence, canonical, relations, otherLevels, historicalEndpoints) {
  const reuseHistorical = historicalEndpoints !== undefined;
  const evidenceKeys = reuseHistorical ? ['levelRecords'] : ['levelRecords', 'itemEndpoints'];
  check(hasOnlyKeys(evidence, evidenceKeys) && Array.isArray(evidence.levelRecords)
    && (reuseHistorical || Array.isArray(evidence.itemEndpoints)) && hasOnlyKeys(canonical, ['records']) && Array.isArray(canonical.records),
  range.code + '_EXTENSION', 'full material documents must include their Template ' + range.templateId + ' lower sections');

  const parents = relations.records.filter(row => row.templateId === range.templateId && row.sourceArrayIndex < 5);
  validateTemplateLevels(range, evidence.levelRecords, parents, otherLevels);
  const endpoints = reuseHistorical
    ? historicalEndpoints.filter(row => expectedEndpoints.some(expected => expected.itemId === row.itemId))
    : evidence.itemEndpoints;
  check(isDeepStrictEqual(endpoints, expectedEndpoints),
    range.code + '_ITEM_ENDPOINT', 'lower ItemInfo excerpts differ from their pinned physical rows');

  const itemIds = new Set(endpoints.map(row => row.itemId));
  const expected = evidence.levelRecords.flatMap(level => level.rawValue.map((material, slot) => {
    check(material.GoodsType === 6 && Number.isSafeInteger(material.Id) && Number.isSafeInteger(material.Count)
      && itemIds.has(material.Id), range.code + '_ITEM_JOIN', 'unexpected material or missing lower ItemInfo endpoint');
    return materialReference(level, slot);
  }));
  check(expected.length === 12 && isDeepStrictEqual(canonical.records, expected),
    range.code + '_CANONICAL', 'lower material references differ from the ordered source transformation');
}

export function validateFullMaterialReferences({ evidence, canonical, templateLevelReferences }) {
  const { template9Lower: template9LowerEvidence, template46Lower: template46LowerEvidence, ...throughTemplate46UpperEvidence } = evidence;
  const { template9Upper: template9Evidence, template46Upper: template46Evidence, ...throughTemplate50Evidence } = throughTemplate46UpperEvidence;
  const { template50Lower: template50LowerEvidence, ...throughTemplate50UpperEvidence } = throughTemplate50Evidence;
  const { template50Upper: template50Evidence, ...throughTemplate10Evidence } = throughTemplate50UpperEvidence;
  const { template10Lower: template10LowerEvidence, ...throughTemplate10UpperEvidence } = throughTemplate10Evidence;
  const { template10Upper: template10Evidence, ...throughTemplate19Evidence } = throughTemplate10UpperEvidence;
  const { template19Lower: template19LowerEvidence, ...throughTemplate19UpperEvidence } = throughTemplate19Evidence;
  const { template19Upper: template19Evidence, ...throughTemplate38Evidence } = throughTemplate19UpperEvidence;
  const { template38Lower: template38LowerEvidence, ...throughTemplate38UpperEvidence } = throughTemplate38Evidence;
  const { template9Lower: template9LowerCanonical, template46Lower: template46LowerCanonical, ...throughTemplate46UpperCanonical } = canonical;
  const { template9Upper: template9Canonical, template46Upper: template46Canonical, ...throughTemplate50Canonical } = throughTemplate46UpperCanonical;
  const { template50Lower: template50LowerCanonical, ...throughTemplate50UpperCanonical } = throughTemplate50Canonical;
  const { template50Upper: template50Canonical, ...throughTemplate10Canonical } = throughTemplate50UpperCanonical;
  const { template10Lower: template10LowerCanonical, ...throughTemplate10UpperCanonical } = throughTemplate10Canonical;
  const { template10Upper: template10Canonical, ...throughTemplate19Canonical } = throughTemplate10UpperCanonical;
  const { template19Lower: template19LowerCanonical, ...throughTemplate19UpperCanonical } = throughTemplate19Canonical;
  const { template19Upper: template19Canonical, ...throughTemplate38Canonical } = throughTemplate19UpperCanonical;
  const { template38Lower: template38LowerCanonical, ...throughTemplate38UpperCanonical } = throughTemplate38Canonical;
  const { template38Upper: template38Evidence, ...throughTemplate35Evidence } = throughTemplate38UpperEvidence;
  const { template38Upper: template38Canonical, ...throughTemplate35Canonical } = throughTemplate38UpperCanonical;
  const { template35Lower: template35LowerEvidence, ...throughTemplate35UpperEvidence } = throughTemplate35Evidence;
  const { template35Lower: template35LowerCanonical, ...throughTemplate35UpperCanonical } = throughTemplate35Canonical;
  const { template35Upper: template35Evidence, ...throughTemplate39Evidence } = throughTemplate35UpperEvidence;
  const { template35Upper: template35Canonical, ...throughTemplate39Canonical } = throughTemplate35UpperCanonical;
  const { template39Lower: template39LowerEvidence, ...throughTemplate39UpperEvidence } = throughTemplate39Evidence;
  const { template39Lower: template39LowerCanonical, ...throughTemplate39UpperCanonical } = throughTemplate39Canonical;
  const { template39Upper: template39Evidence, ...throughTemplate36Evidence } = throughTemplate39UpperEvidence;
  const { template39Upper: template39Canonical, ...throughTemplate36Canonical } = throughTemplate39UpperCanonical;
  const { template36Lower: template36LowerEvidence, ...throughTemplate36UpperEvidence } = throughTemplate36Evidence;
  const { template36Lower: template36LowerCanonical, ...throughTemplate36UpperCanonical } = throughTemplate36Canonical;
  const { template36Upper: template36Evidence, ...throughTemplate28Evidence } = throughTemplate36UpperEvidence;
  const { template36Upper: template36Canonical, ...throughTemplate28Canonical } = throughTemplate36UpperCanonical;
  const { template28Lower: template28LowerEvidence, ...throughTemplate28UpperEvidence } = throughTemplate28Evidence;
  const { template28Lower: template28LowerCanonical, ...throughTemplate28UpperCanonical } = throughTemplate28Canonical;
  const { template28Upper: template28Evidence, ...throughTemplate6Evidence } = throughTemplate28UpperEvidence;
  const { template28Upper: template28Canonical, ...throughTemplate6Canonical } = throughTemplate28UpperCanonical;
  const { template6Lower: template6LowerEvidence, ...throughTemplate6UpperEvidence } = throughTemplate6Evidence;
  const { template6Lower: template6LowerCanonical, ...throughTemplate6UpperCanonical } = throughTemplate6Canonical;
  const { template6Upper: template6Evidence, ...throughTemplate5Evidence } = throughTemplate6UpperEvidence;
  const { template6Upper: template6Canonical, ...throughTemplate5Canonical } = throughTemplate6UpperCanonical;
  const { template5Lower: template5LowerEvidence, ...throughTemplate5UpperEvidence } = throughTemplate5Evidence;
  const { template5Lower: template5LowerCanonical, ...throughTemplate5UpperCanonical } = throughTemplate5Canonical;
  const { template5Upper: template5Evidence, ...throughTemplate4Evidence } = throughTemplate5UpperEvidence;
  const { template5Upper: template5Canonical, ...throughTemplate4Canonical } = throughTemplate5UpperCanonical;
  const { template4Lower: template4LowerEvidence, ...throughTemplate4UpperEvidence } = throughTemplate4Evidence;
  const { template4Lower: template4LowerCanonical, ...throughTemplate4UpperCanonical } = throughTemplate4Canonical;
  const { template4Upper: template4Evidence, ...throughTemplate3Evidence } = throughTemplate4UpperEvidence;
  const { template4Upper: template4Canonical, ...throughTemplate3Canonical } = throughTemplate4UpperCanonical;
  const { template3Lower: template3LowerEvidence, ...throughTemplate3UpperEvidence } = throughTemplate3Evidence;
  const { template3Lower: template3LowerCanonical, ...throughTemplate3UpperCanonical } = throughTemplate3Canonical;
  const { template3Upper: template3Evidence, ...throughTemplate32Evidence } = throughTemplate3UpperEvidence;
  const { template3Upper: template3Canonical, ...throughTemplate32Canonical } = throughTemplate3UpperCanonical;
  const { template32Lower: template32LowerEvidence, ...throughTemplate32UpperEvidence } = throughTemplate32Evidence;
  const { template32Lower: template32LowerCanonical, ...throughTemplate32UpperCanonical } = throughTemplate32Canonical;
  const { template32Upper: template32Evidence, ...throughTemplate29Evidence } = throughTemplate32UpperEvidence;
  const { template32Upper: template32Canonical, ...throughTemplate29Canonical } = throughTemplate32UpperCanonical;
  const { template29Lower: template29LowerEvidence, ...throughTemplate29UpperEvidence } = throughTemplate29Evidence;
  const { template29Lower: template29LowerCanonical, ...throughTemplate29UpperCanonical } = throughTemplate29Canonical;
  const { template29Upper: template29Evidence, ...throughTemplate33Evidence } = throughTemplate29UpperEvidence;
  const { template29Upper: template29Canonical, ...throughTemplate33Canonical } = throughTemplate29UpperCanonical;
  const { template33Lower: template33LowerEvidence, ...throughTemplate33UpperEvidence } = throughTemplate33Evidence;
  const { template33Lower: template33LowerCanonical, ...throughTemplate33UpperCanonical } = throughTemplate33Canonical;
  const { template33Upper: template33Evidence, ...throughTemplate30Evidence } = throughTemplate33UpperEvidence;
  const { template33Upper: template33Canonical, ...throughTemplate30Canonical } = throughTemplate33UpperCanonical;
  const { template30Lower: template30LowerEvidence, ...throughTemplate30UpperEvidence } = throughTemplate30Evidence;
  const { template30Lower: template30LowerCanonical, ...throughTemplate30UpperCanonical } = throughTemplate30Canonical;
  const { template30Upper: template30Evidence, ...throughTemplate2Evidence } = throughTemplate30UpperEvidence;
  const { template30Upper: template30Canonical, ...throughTemplate2Canonical } = throughTemplate30UpperCanonical;
  const { template2Lower: template2LowerEvidence, ...throughTemplate2UpperEvidence } = throughTemplate2Evidence;
  const { template2Lower: template2LowerCanonical, ...throughTemplate2UpperCanonical } = throughTemplate2Canonical;
  const { template2Upper, ...throughTemplate1Evidence } = throughTemplate2UpperEvidence;
  const { template2Upper: template2Canonical, ...throughTemplate1Canonical } = throughTemplate2UpperCanonical;
  const { template1Lower: lowerEvidence, ...priorEvidence } = throughTemplate1Evidence;
  const { template1Lower: lowerCanonical, ...priorCanonical } = throughTemplate1Canonical;
  const { template1Upper: upperEvidence, ...originalEvidence } = priorEvidence;
  const { template1Upper: upperCanonical, ...originalCanonical } = priorCanonical;
  checkUpperShape(upperRange, upperEvidence, upperCanonical);

  const original = validateCastingLawLevelUpMaterialReferencesData({
    evidence: originalEvidence,
    canonical: originalCanonical,
    templateLevelReferences: lianaCastingInput(REL, templateLevelReferences),
  });
  check(projectionDigest(originalCanonical) === 'aa9ad14fb1440c3f057a3d43b66a3d2fd10edb39545d0b3e8abfef8e66ab7213'
    && projectionDigest(originalEvidence) === '6f03eac22a41d667094f14e8a3d1fd7d6938625b7d0eee7d683083e69ea9ccd3',
  'ORIGINAL_DOCUMENTS', 'original material documents changed');
  validateUpperMaterials(upperRange, upperEvidence.levelRecords, upperCanonical.records, templateLevelReferences,
    originalEvidence.levelRecords, originalEvidence.itemEndpoints);
  check(projectionDigest(priorCanonical) === 'c1a759930eb144122faf20475fabdb3aa8514d9c200dc6fbba2ed4e2bab07ca1'
    && projectionDigest(priorEvidence) === 'd31b38b172cc3db4c159c5f919e6126dfc383129a92950b990a2928323ed8ca9',
  'PRIOR_DOCUMENTS', 'material documents through the upper section changed');
  validateLowerMaterials(lowerRange, lowerItemEndpoints, lowerEvidence, lowerCanonical, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords]);
  check(projectionDigest(throughTemplate1Canonical) === 'ccfe5f2eb7ef240f90bd5f40b70300001b509abcf3b1755f6b8e21c3eae8826a'
    && projectionDigest(throughTemplate1Evidence) === '43d671ec6ee6dd6a6ad7d655b12edff6b30b550882099cabd692835b659b4baf',
  'TEMPLATE1_DOCUMENTS', 'material documents through Template 1 changed');
  checkUpperShape(template2UpperRange, template2Upper, template2Canonical);
  validateUpperMaterials(template2UpperRange, template2Upper.levelRecords, template2Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate2UpperCanonical) === 'c7a7969c66a38aa3531c89b2e495f989debb0e909f54cc63db45bd4a23f0fc30'
    && projectionDigest(throughTemplate2UpperEvidence) === 'c653c7daed1725f3b4a2ff8ced63f3058957dac26239c59e64f4faa0fbeb2fc0',
  'TEMPLATE2_UPPER_DOCUMENTS', 'material documents through Template 2 upper changed');
  validateLowerMaterials(template2LowerRange, template2LowerItemEndpoints, template2LowerEvidence, template2LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords,
      ...lowerEvidence.levelRecords, ...template2Upper.levelRecords]);
  check(projectionDigest(throughTemplate2Canonical) === '51025d3b81540945c4fec220aa07805fb3f826aab3cb4457c9f36bacd2ec9a96'
    && projectionDigest(throughTemplate2Evidence) === '0c61e7b126f7ad5acec5c5a6c2dc66ea8597c5d01ea931d621ae6dec57bdfd26',
  'TEMPLATE2_DOCUMENTS', 'material documents through Template 2 changed');
  checkUpperShape(template30UpperRange, template30Evidence, template30Canonical);
  validateUpperMaterials(template30UpperRange, template30Evidence.levelRecords, template30Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate30UpperCanonical) === 'e3901b9aaeba71972b8713ae3669e01c75ee99f4bad8470a9c8f317c69805c14'
    && projectionDigest(throughTemplate30UpperEvidence) === 'e259a9f59fe04e2c4d69d3ab8416dddc163847d5f9700661a96dd957126c59e6',
  'TEMPLATE30_UPPER_DOCUMENTS', 'material documents through Template 30 upper changed');
  validateLowerMaterials(template30LowerRange, template30LowerItemEndpoints, template30LowerEvidence, template30LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords]);
  check(projectionDigest(throughTemplate30Canonical) === '311844ddd597b39ee5702344ab342f16c9892528a878b1acdeea2433d76702cc'
    && projectionDigest(throughTemplate30Evidence) === 'dbc1e364bec8b9ed92d4b1bd57d5f55e76a2068dfab3dc0196a20904ea304787',
  'TEMPLATE30_DOCUMENTS', 'material documents through Template 30 changed');
  checkUpperShape(template33UpperRange, template33Evidence, template33Canonical);
  validateUpperMaterials(template33UpperRange, template33Evidence.levelRecords, template33Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate33UpperCanonical) === 'e8ee4107b818381ea8788bc62e94513b6ec9eaf03d7ebed198d36547530cdf39'
    && projectionDigest(throughTemplate33UpperEvidence) === '2b1735e93b2950f02ba9436fa6c6e226e0af1b1dcf718c79d4a4203e36e9ff41',
  'TEMPLATE33_UPPER_DOCUMENTS', 'material documents through Template 33 upper changed');
  validateLowerMaterials(template33LowerRange, template33LowerItemEndpoints, template33LowerEvidence, template33LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords]);
  check(projectionDigest(throughTemplate33Canonical) === 'c7e7a203d2cee4bf1d2a38144e8425c99b35a2089a4a439d329ca8a6136e874b'
    && projectionDigest(throughTemplate33Evidence) === '7b1059a26206e7103e88b48f5cdb9b9dfe0684d6618d986b200fd1fb3f46faa0',
  'TEMPLATE33_DOCUMENTS', 'material documents through Template 33 changed');
  checkUpperShape(template29UpperRange, template29Evidence, template29Canonical);
  validateUpperMaterials(template29UpperRange, template29Evidence.levelRecords, template29Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords],
    originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate29UpperCanonical) === 'cbc1a68e56cd85fd5b81c88ab1b3de3b4be2bc40ae75fd99d53087459352b29e'
    && projectionDigest(throughTemplate29UpperEvidence) === '32f72d96d5f44d1635ca1aedf5963ebacd15cf1481de69fbd1d5753533bacc94',
  'TEMPLATE29_UPPER_DOCUMENTS', 'material documents through Template 29 upper changed');
  validateLowerMaterials(template29LowerRange, template29LowerItemEndpoints, template29LowerEvidence, template29LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords]);
  check(projectionDigest(throughTemplate29Canonical) === 'cd904f63fff3abc86a42258de09ae71a3a332d2e27e8abc91550aab183e66451'
    && projectionDigest(throughTemplate29Evidence) === '077ea9a8e3748336735dea93ccf9be864b87e94c600f69f0e5b7aa0ff72d2e93',
  'TEMPLATE29_DOCUMENTS', 'material documents through Template 29 changed');
  checkUpperShape(template32UpperRange, template32Evidence, template32Canonical);
  validateUpperMaterials(template32UpperRange, template32Evidence.levelRecords, template32Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate32UpperCanonical) === '89e5ae53b68a308852a5128478c6bcbb062b30aea32b66a6666a9ba9ff2416a7'
    && projectionDigest(throughTemplate32UpperEvidence) === '7cdf38c7fa0b5d834c6335828c3e9f30f8fed22edd00031865b848d0e6e39825',
  'TEMPLATE32_UPPER_DOCUMENTS', 'material documents through Template 32 upper changed');
  validateLowerMaterials(template32LowerRange, template32LowerItemEndpoints, template32LowerEvidence, template32LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords]);
  check(projectionDigest(throughTemplate32Canonical) === '2e39b2eea36fafb68d06b3c1cee988567441774d7e1e9b3d0273f4b8ec9e0b17'
    && projectionDigest(throughTemplate32Evidence) === '43f483633a9bd553aac9ce376f445c56bfd2d994457171b1fae7153c796bfee4',
  'TEMPLATE32_DOCUMENTS', 'material documents through Template 32 changed');
  checkUpperShape(template3UpperRange, template3Evidence, template3Canonical);
  validateUpperMaterials(template3UpperRange, template3Evidence.levelRecords, template3Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate3UpperCanonical) === '7c2ab8b40be791ab9e016d9775dffcf577095ca7ce4e3f78d21d338301614263'
    && projectionDigest(throughTemplate3UpperEvidence) === 'b0217c140cb078fb06621093e412ddea46b44cf8d4df4df9a603cf8b532b0ebd',
  'TEMPLATE3_UPPER_DOCUMENTS', 'material documents through Template 3 upper changed');
  validateLowerMaterials(template3LowerRange, template3LowerItemEndpoints, template3LowerEvidence, template3LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords]);
  check(projectionDigest(throughTemplate3Canonical) === '31cafdbda6a97647980e58f6ae141eb888b369357c72cd3078fa588690ef734e'
    && projectionDigest(throughTemplate3Evidence) === '0d41e40195b1744d9a0840fc343a1b7136c01a86ade81ada72e374a09982f35e',
  'TEMPLATE3_DOCUMENTS', 'material documents through Template 3 changed');
  checkUpperShape(template4UpperRange, template4Evidence, template4Canonical);
  validateUpperMaterials(template4UpperRange, template4Evidence.levelRecords, template4Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate4UpperCanonical) === '76ca01e8c2267f4e93534c0cb33c8f0f5802990cd85720f91dedc9c5b89ed593'
    && projectionDigest(throughTemplate4UpperEvidence) === 'db4a2ead2cf39e43e17191ccdb512c23dc390bdc6317b65515b9c0923754ef2f',
  'TEMPLATE4_UPPER_DOCUMENTS', 'material documents through Template 4 upper changed');
  validateLowerMaterials(template4LowerRange, template4LowerItemEndpoints, template4LowerEvidence, template4LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords, ...template4Evidence.levelRecords]);
  check(projectionDigest(throughTemplate4Canonical) === '100309742edeac39da812944790b0c6509aede2e981e847cc0b8f87d9481ca8c'
    && projectionDigest(throughTemplate4Evidence) === '05edb5ed288b995df49d969668be63bdbead0376e9173c5a32c7ba7f346f3662',
  'TEMPLATE4_DOCUMENTS', 'material documents through Template 4 changed');
  checkUpperShape(template5UpperRange, template5Evidence, template5Canonical);
  validateUpperMaterials(template5UpperRange, template5Evidence.levelRecords, template5Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate5UpperCanonical) === 'ca2e32c826199afa829d136b12fcfa62b78195be212862a2065518266da87716'
    && projectionDigest(throughTemplate5UpperEvidence) === '2973341a3b9473e5e1e43aead935f27cf8fd00f91e9400eef4032a613f3c6cab',
  'TEMPLATE5_UPPER_DOCUMENTS', 'material documents through Template 5 upper changed');
  validateLowerMaterials(template5LowerRange, template5LowerItemEndpoints, template5LowerEvidence, template5LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords],
    originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate5Canonical) === '8018402676c6c3ad418bf496ed6cdcb50f47e44d17428cb3959b789dc7223dd7'
    && projectionDigest(throughTemplate5Evidence) === '7cfaf477fc7cf7d8cbc9608fac7857ec94a0cd027cf58be2bf500b66ecde106a',
  'TEMPLATE5_DOCUMENTS', 'material documents through Template 5 changed');
  checkUpperShape(template6UpperRange, template6Evidence, template6Canonical);
  validateUpperMaterials(template6UpperRange, template6Evidence.levelRecords, template6Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate6UpperCanonical) === '66856e4151eb27534f18d7a8c932c859452771b454f9cdb21d7dd1f7cfd440a7'
    && projectionDigest(throughTemplate6UpperEvidence) === '5be1d16b86401f0e1af815b1258da3b106ac7fc52d7d9c7db105c0781ee58f20',
  'TEMPLATE6_UPPER_DOCUMENTS', 'material documents through Template 6 upper changed');
  validateLowerMaterials(template6LowerRange, template6LowerItemEndpoints, template6LowerEvidence, template6LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords]);
  check(projectionDigest(throughTemplate6Canonical) === 'cf19b13556a97cdb16707ef9d77abb847c7806351808d65aabd9a1be124861d5'
    && projectionDigest(throughTemplate6Evidence) === 'bdd947411d3258e815eeb14bb6280e2b745758128673d38c7a7b437d9a78f228',
  'TEMPLATE6_DOCUMENTS', 'material documents through Template 6 changed');
  checkUpperShape(template28UpperRange, template28Evidence, template28Canonical);
  validateUpperMaterials(template28UpperRange, template28Evidence.levelRecords, template28Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate28UpperCanonical) === 'a9f659fb7982fc463974fb530f1f70409a20459bde09c960f62bd254673ec1e9'
    && projectionDigest(throughTemplate28UpperEvidence) === '69593653f20fa91513921a1bbabac4321979853488b2c2f077937a6d6211b73b',
  'TEMPLATE28_UPPER_DOCUMENTS', 'material documents through Template 28 upper changed');
  validateLowerMaterials(template28LowerRange, template28LowerItemEndpoints, template28LowerEvidence, template28LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate28Canonical) === 'cd1fa0986eecf38a9c911f1c24eefb61937f5546f776bd1826934b4264952cc6'
    && projectionDigest(throughTemplate28Evidence) === '7c27c8d7c2e501315df93f2faf24f45523c7392a9153be0b93ac9dcc0756f14e',
  'TEMPLATE28_DOCUMENTS', 'material documents through Template 28 changed');
  checkUpperShape(template36UpperRange, template36Evidence, template36Canonical);
  validateUpperMaterials(template36UpperRange, template36Evidence.levelRecords, template36Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate36UpperCanonical) === '9f33d5df84ede868f34272db1ed960e3a017533e228545802f9db116913f998f'
    && projectionDigest(throughTemplate36UpperEvidence) === '7462db6a1b23b3b56d43e06a651f41cd13095da70140a6e1cc219827277f47f0',
  'TEMPLATE36_UPPER_DOCUMENTS', 'material documents through Template 36 upper changed');
  validateLowerMaterials(template36LowerRange, template30LowerItemEndpoints, template36LowerEvidence, template36LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords, ...template36Evidence.levelRecords], template30LowerEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate36Canonical) === '4275673f6c961c0931cc0826d236fa24c6950a8f7b46d28eef6d59c954e04cff'
    && projectionDigest(throughTemplate36Evidence) === 'c29d3c6adad5eac0f050da0f6ade9be2b9ec9270bc8630485b1080587cfc1847',
  'TEMPLATE36_DOCUMENTS', 'material documents through Template 36 changed');
  checkUpperShape(template39UpperRange, template39Evidence, template39Canonical);
  validateUpperMaterials(template39UpperRange, template39Evidence.levelRecords, template39Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords,
      ...template36Evidence.levelRecords, ...template36LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate39UpperCanonical) === '104f23f9c00c991d7fe63e8744073966b4d425d1fa27fd33a1a303103f1aeedf'
    && projectionDigest(throughTemplate39UpperEvidence) === 'fc2a9410cdaf25efdf0c3e3163af63bde61aab9ac88b8e5a5df1f0fbfa55a674',
  'TEMPLATE39_UPPER_DOCUMENTS', 'material documents through Template 39 upper changed');
  validateLowerMaterials(template39LowerRange, template33LowerItemEndpoints, template39LowerEvidence, template39LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords,
      ...template36Evidence.levelRecords, ...template36LowerEvidence.levelRecords, ...template39Evidence.levelRecords], template33LowerEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate39Canonical) === 'fd0f240cfc28c40c8d158967a31ff9a26ed283c67a7671902531e9685efc0d70'
    && projectionDigest(throughTemplate39Evidence) === '97e5c596ab3afeace4e4fc4c0c00f1340bf74edd11303d0b9886001a313daaf9',
  'TEMPLATE39_DOCUMENTS', 'material documents through Template 39 changed');
  checkUpperShape(template35UpperRange, template35Evidence, template35Canonical);
  validateUpperMaterials(template35UpperRange, template35Evidence.levelRecords, template35Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords,
      ...template36Evidence.levelRecords, ...template36LowerEvidence.levelRecords,
      ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate35UpperCanonical) === 'a34798866713c376bacffc66c4ca0993d34fdc14385fd7b73e6bdcebedd45acd'
    && projectionDigest(throughTemplate35UpperEvidence) === '3dbf09f9203f25971a4ce799943ee2f9050c0ada784b9b51c58c9a09a85291f5',
  'TEMPLATE35_UPPER_DOCUMENTS', 'material documents through Template 35 upper changed');
  validateLowerMaterials(template35LowerRange, template29LowerItemEndpoints, template35LowerEvidence, template35LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords,
      ...template36Evidence.levelRecords, ...template36LowerEvidence.levelRecords,
      ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords, ...template35Evidence.levelRecords], template29LowerEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate35Canonical) === '5f85bde81c47d0ef75d3ee2f7e60f2c6f9e9b3a1526138d9f095ad79a5c98cf1'
    && projectionDigest(throughTemplate35Evidence) === '8de2f28c5ed9eb0a4a339cb8e396eb8acff8eaa97759e38756d77edabe839603',
  'TEMPLATE35_DOCUMENTS', 'material documents through Template 35 changed');
  checkUpperShape(template38UpperRange, template38Evidence, template38Canonical);
  validateUpperMaterials(template38UpperRange, template38Evidence.levelRecords, template38Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords,
      ...template36Evidence.levelRecords, ...template36LowerEvidence.levelRecords,
      ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords,
      ...template35Evidence.levelRecords, ...template35LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate38UpperCanonical) === '4bad18b628b3c79046e0d75d6855ddcc1740d6baceb19a219d9a35389fe16f06'
    && projectionDigest(throughTemplate38UpperEvidence) === '07313001d416c1a3d88557389bfaa76f968e07f4839df5063ef7ee2071c4547a',
  'TEMPLATE38_UPPER_DOCUMENTS', 'material documents through Template 38 upper changed');
  validateLowerMaterials(template38LowerRange, template32LowerItemEndpoints, template38LowerEvidence, template38LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords,
      ...template36Evidence.levelRecords, ...template36LowerEvidence.levelRecords,
      ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords, ...template35Evidence.levelRecords,
      ...template35LowerEvidence.levelRecords, ...template38Evidence.levelRecords], template32LowerEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate38Canonical) === '8c804135dd16408aafbec6e026f26ce4279984f8174fd5362ab4fb7a47b00001'
    && projectionDigest(throughTemplate38Evidence) === '2b091220e2785bdce2b8230d4ff3bd07778bc2e6c63d5936e619b347e7b89972',
  'TEMPLATE38_DOCUMENTS', 'material documents through Template 38 changed');
  checkUpperShape(template19UpperRange, template19Evidence, template19Canonical);
  validateUpperMaterials(template19UpperRange, template19Evidence.levelRecords, template19Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords, ...template36Evidence.levelRecords,
      ...template36LowerEvidence.levelRecords, ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords,
      ...template35Evidence.levelRecords, ...template35LowerEvidence.levelRecords, ...template38Evidence.levelRecords,
      ...template38LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate19UpperCanonical) === 'acad3567f6fa9fe7e9035b0ea3be837c7fa5b3410b7550595df884026f94df99'
    && projectionDigest(throughTemplate19UpperEvidence) === '829927914fe142ea5d542ea3f60573d60d98363c1ba20dcbfd9b0e3941a69a32',
  'TEMPLATE19_UPPER_DOCUMENTS', 'material documents through Template 19 upper changed');
  validateLowerMaterials(template19LowerRange, template5LowerItemEndpoints, template19LowerEvidence, template19LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords, ...template36Evidence.levelRecords,
      ...template36LowerEvidence.levelRecords, ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords,
      ...template35Evidence.levelRecords, ...template35LowerEvidence.levelRecords, ...template38Evidence.levelRecords,
      ...template38LowerEvidence.levelRecords, ...template19Evidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate19Canonical) === '115be81819f7cddd4b346dbc4e71f55985ec807d74d494362d56460816a05c64'
    && projectionDigest(throughTemplate19Evidence) === 'e1c61b8310a89aac4009038a1bfcbb99aec6b0fb96abc8f0535243a64ab6f3cf',
  'TEMPLATE19_DOCUMENTS', 'material documents through Template 19 changed');
  checkUpperShape(template10UpperRange, template10Evidence, template10Canonical);
  validateUpperMaterials(template10UpperRange, template10Evidence.levelRecords, template10Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords, ...template36Evidence.levelRecords,
      ...template36LowerEvidence.levelRecords, ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords,
      ...template35Evidence.levelRecords, ...template35LowerEvidence.levelRecords, ...template38Evidence.levelRecords,
      ...template38LowerEvidence.levelRecords, ...template19Evidence.levelRecords,
      ...template19LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate10UpperCanonical) === '89f1f282bd9afd87b3224f33beb8b5ab74dff091ccc76c4803669cb1a1d4631f'
    && projectionDigest(throughTemplate10UpperEvidence) === 'ad64cb4e512f00fdd3e6e0c0b7decaf842dd45305bee53859ed19b761cf41160',
  'TEMPLATE10_UPPER_DOCUMENTS', 'material documents through Template 10 upper changed');
  validateLowerMaterials(template10LowerRange, template3LowerItemEndpoints, template10LowerEvidence, template10LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords, ...template36Evidence.levelRecords,
      ...template36LowerEvidence.levelRecords, ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords,
      ...template35Evidence.levelRecords, ...template35LowerEvidence.levelRecords, ...template38Evidence.levelRecords,
      ...template38LowerEvidence.levelRecords, ...template19Evidence.levelRecords, ...template19LowerEvidence.levelRecords,
      ...template10Evidence.levelRecords], template3LowerEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate10Canonical) === '7714e264a2082db3267b4868d29e3cd856de5dc7372311989a73a9b14801e1a2'
    && projectionDigest(throughTemplate10Evidence) === 'da51aad6e8bd688e7b6d48e33f04395ac7212141a9ffc88aa72ea97321df04d5',
  'TEMPLATE10_DOCUMENTS', 'material documents through Template 10 changed');
  checkUpperShape(template50UpperRange, template50Evidence, template50Canonical);
  validateUpperMaterials(template50UpperRange, template50Evidence.levelRecords, template50Canonical.records, templateLevelReferences,
    [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords, ...template36Evidence.levelRecords,
      ...template36LowerEvidence.levelRecords, ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords,
      ...template35Evidence.levelRecords, ...template35LowerEvidence.levelRecords, ...template38Evidence.levelRecords,
      ...template38LowerEvidence.levelRecords, ...template19Evidence.levelRecords,
      ...template19LowerEvidence.levelRecords, ...template10Evidence.levelRecords,
      ...template10LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate50UpperCanonical) === '99c337bd61692fb90fd85ea1e7df6c4c8a956dff6db77c0532414c003f355178'
    && projectionDigest(throughTemplate50UpperEvidence) === '35e54c0aaab18cd60ca6274b17c45c50a78a2ea4cf23257707369bb2e8e69ade',
  'TEMPLATE50_UPPER_DOCUMENTS', 'material documents through Template 50 upper changed');
  validateLowerMaterials(template50LowerRange, template28LowerItemEndpoints, template50LowerEvidence, template50LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords, ...template36Evidence.levelRecords,
      ...template36LowerEvidence.levelRecords, ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords,
      ...template35Evidence.levelRecords, ...template35LowerEvidence.levelRecords, ...template38Evidence.levelRecords,
      ...template38LowerEvidence.levelRecords, ...template19Evidence.levelRecords, ...template19LowerEvidence.levelRecords,
      ...template10Evidence.levelRecords, ...template10LowerEvidence.levelRecords, ...template50Evidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate50Canonical) === 'fe34395349cfc3fc1f8c23cb304fb3d5e0cf78a0be667447d60b100a9ffd506b'
    && projectionDigest(throughTemplate50Evidence) === '02092c36800bd99812c28b0f77fb1fb7db2aca5a51d9f111d280b97be9b91454',
  'TEMPLATE50_DOCUMENTS', 'material documents through Template 50 changed');
  checkUpperShape(template9UpperRange, template9Evidence, template9Canonical);
  validateUpperMaterials(template9UpperRange, template9Evidence.levelRecords, template9Canonical.records,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords, ...template36Evidence.levelRecords,
      ...template36LowerEvidence.levelRecords, ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords,
      ...template35Evidence.levelRecords, ...template35LowerEvidence.levelRecords, ...template38Evidence.levelRecords,
      ...template38LowerEvidence.levelRecords, ...template19Evidence.levelRecords, ...template19LowerEvidence.levelRecords,
      ...template10Evidence.levelRecords, ...template10LowerEvidence.levelRecords, ...template50Evidence.levelRecords, ...template50LowerEvidence.levelRecords], originalEvidence.itemEndpoints);
  checkUpperShape(template46UpperRange, template46Evidence, template46Canonical);
  validateUpperMaterials(template46UpperRange, template46Evidence.levelRecords, template46Canonical.records,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords, ...template36Evidence.levelRecords,
      ...template36LowerEvidence.levelRecords, ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords,
      ...template35Evidence.levelRecords, ...template35LowerEvidence.levelRecords, ...template38Evidence.levelRecords,
      ...template38LowerEvidence.levelRecords, ...template19Evidence.levelRecords, ...template19LowerEvidence.levelRecords,
      ...template10Evidence.levelRecords, ...template10LowerEvidence.levelRecords, ...template50Evidence.levelRecords, ...template50LowerEvidence.levelRecords, ...template9Evidence.levelRecords], originalEvidence.itemEndpoints);
  check(projectionDigest(throughTemplate46UpperCanonical) === 'f18df4ce4f64f70069fd883c9342c803ed9990433069aa430facad3ebe32e1c8'
    && projectionDigest(throughTemplate46UpperEvidence) === '786e7c545760c7eab35b5dcb8876a0cd82ba778e202286080d4414df42eb3ce9',
  'TEMPLATE46_UPPER_DOCUMENTS', 'material documents through Template 46 upper changed');
  validateLowerMaterials(template9LowerRange, template2LowerItemEndpoints, template9LowerEvidence, template9LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords, ...template36Evidence.levelRecords,
      ...template36LowerEvidence.levelRecords, ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords,
      ...template35Evidence.levelRecords, ...template35LowerEvidence.levelRecords, ...template38Evidence.levelRecords,
      ...template38LowerEvidence.levelRecords, ...template19Evidence.levelRecords, ...template19LowerEvidence.levelRecords,
      ...template10Evidence.levelRecords, ...template10LowerEvidence.levelRecords, ...template50Evidence.levelRecords, ...template50LowerEvidence.levelRecords, ...template9Evidence.levelRecords, ...template46Evidence.levelRecords], template2LowerEvidence.itemEndpoints);
  validateLowerMaterials(template46LowerRange, template3LowerItemEndpoints, template46LowerEvidence, template46LowerCanonical,
    templateLevelReferences, [...originalEvidence.levelRecords, ...upperEvidence.levelRecords, ...lowerEvidence.levelRecords,
      ...template2Upper.levelRecords, ...template2LowerEvidence.levelRecords, ...template30Evidence.levelRecords,
      ...template30LowerEvidence.levelRecords, ...template33Evidence.levelRecords, ...template33LowerEvidence.levelRecords,
      ...template29Evidence.levelRecords, ...template29LowerEvidence.levelRecords, ...template32Evidence.levelRecords,
      ...template32LowerEvidence.levelRecords, ...template3Evidence.levelRecords, ...template3LowerEvidence.levelRecords,
      ...template4Evidence.levelRecords, ...template4LowerEvidence.levelRecords, ...template5Evidence.levelRecords,
      ...template5LowerEvidence.levelRecords, ...template6Evidence.levelRecords, ...template6LowerEvidence.levelRecords,
      ...template28Evidence.levelRecords, ...template28LowerEvidence.levelRecords, ...template36Evidence.levelRecords,
      ...template36LowerEvidence.levelRecords, ...template39Evidence.levelRecords, ...template39LowerEvidence.levelRecords,
      ...template35Evidence.levelRecords, ...template35LowerEvidence.levelRecords, ...template38Evidence.levelRecords,
      ...template38LowerEvidence.levelRecords, ...template19Evidence.levelRecords, ...template19LowerEvidence.levelRecords,
      ...template10Evidence.levelRecords, ...template10LowerEvidence.levelRecords, ...template50Evidence.levelRecords, ...template50LowerEvidence.levelRecords, ...template9Evidence.levelRecords, ...template46Evidence.levelRecords, ...template9LowerEvidence.levelRecords], template3LowerEvidence.itemEndpoints);
  return original;
}

export async function validateCastingLawLevelUpMaterialReferences(root=process.cwd()){
 const [evidence,canonical,templateLevelReferences]=await Promise.all([read(root,E),read(root,C),read(root,REL)]);
 const out=validateFullMaterialReferences({evidence,canonical,templateLevelReferences});
 process.stdout.write(`Casting Law LevelUp material references: PASS (levels=${out.levelRecords}; rows=${out.materialRows}; ItemInfo endpoints=${out.itemEndpoints}; Template 1 upper=5 levels/11 rows; lower=5 levels/12 rows/3 endpoints; no payment or consumption semantics)\n`);return out;
}
if(process.argv[1]&&resolve(process.argv[1])===resolve('tools/validate-casting-law-levelup-material-references.mjs'))await validateCastingLawLevelUpMaterialReferences();
