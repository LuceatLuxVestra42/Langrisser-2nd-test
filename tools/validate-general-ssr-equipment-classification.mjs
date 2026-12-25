import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { isDeepStrictEqual as equal } from 'node:util';
import { pathToFileURL } from 'node:url';
import { loadAndValidateGeneralSsrPublication } from './validate-general-ssr-equipment-publication.mjs';

const ownerPath = 'canonical/general-ssr-equipment-classification.v1.json';
const proofPath = 'evidence/source/equipment/general-ssr-equipment-classification-pilot.v1.json';
const origin = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c'
};
const sources = {
  equipment: {
    ...origin, path: 'data/configdata/ConfigDataEquipmentInfo.json', bytes: 1343806,
    sha256: 'b4e4a27c68a7038c1b282140b82a634c9d18c348f79b9e6d411840c7ffe54e70',
    gitBlob: '353c4f00b44a2ba0f8eb32dd03a76c3224635d04'
  },
  label: {
    ...origin, path: 'data/configdata/ConfigDataEquipmentLabelInfo.json', bytes: 1603,
    sha256: '936b4bca698e92f80990b34f5a24ad8573a6da271cd20fe81a74538daa4c8c4c',
    gitBlob: '20f119691731207c00d1e55a6d6159bef6b9f4af'
  }
};

// Equipment ID, physical row, EquipmentType (undefined means absent), Label.
const equipment = [
  [6, 5, undefined, 4], [13, 12, undefined, 3], [59, 58, 1, 8],
  [73, 72, 1, 10], [80, 79, 2, 11]
];
// Label ID, physical row, group, subtype from the frozen filter map.
const labels = [
  [3, 3, 'weapon', 'sword'], [4, 4, 'weapon', 'dagger'],
  [8, 8, 'armor', 'heavy'], [10, 10, 'armor', 'cloth'], [11, 11, 'headgear', 'heavy']
];
const weaponsPath = 'evidence/source/equipment/general-ssr-equipment-classification-weapons59.v1.json';
const weapons = [[7,6,4],[8,7,4],[14,13,3],[15,14,3],[22,21,2],[23,22,2],[24,23,2],[30,29,5],[31,30,5],[32,31,5],[38,37,1],[39,38,1],[40,39,1],[46,45,7],[47,46,7],[48,47,7],[52,51,6],[53,52,6],[137,136,4],[140,139,3],[144,142,2],[147,145,5],[150,148,1],[153,151,7],[157,155,6],[158,156,6],[209,207,5],[210,208,7],[212,209,7],[213,210,7],[214,211,7],[272,229,5],[282,239,3],[283,240,7],[284,241,1],[299,256,3],[408,265,5],[422,279,2],[432,289,7],[444,301,4],[456,313,3],[468,325,7],[483,340,1],[491,348,5],[506,363,6],[515,372,1],[527,384,7],[541,398,6],[553,410,3],[563,420,1],[574,431,6],[583,440,7],[591,448,4],[602,459,3],[610,467,5],[615,472,2],[623,480,1],[630,487,3],[639,496,4]];
const weaponLabels = [[1,1,'weapon','spear'],[2,2,'weapon','axe'],[3,3,'weapon','sword'],[4,4,'weapon','dagger'],[5,5,'weapon','hammer'],[6,6,'weapon','bow'],[7,7,'weapon','staff']];
const armorPath = 'evidence/source/equipment/general-ssr-equipment-classification-armor42.v1.json';
const armor = [[60,59,8],[66,65,9],[67,66,9],[74,73,10],[163,161,8],[164,162,8],[165,163,8],[166,164,8],[171,169,9],[172,170,9],[173,171,9],[174,172,9],[179,177,10],[180,178,10],[181,179,10],[182,180,10],[271,228,8],[400,257,9],[409,266,8],[410,267,10],[419,276,9],[430,287,8],[443,300,10],[457,314,8],[469,326,10],[482,339,9],[492,349,8],[503,360,10],[516,373,9],[528,385,8],[542,399,10],[554,411,9],[564,421,8],[575,432,10],[584,441,9],[592,449,8],[601,458,10],[609,466,9],[617,474,10],[624,481,8],[631,488,9],[640,497,9]];
const armorLabels = [[8,8,'armor','heavy'],[9,9,'armor','light'],[10,10,'armor','cloth']];
const headgearPath = 'evidence/source/equipment/general-ssr-equipment-classification-headgear42.v1.json';
const headgear = [[81,80,11],[87,86,12],[88,87,12],[94,93,13],[95,94,13],[187,185,11],[188,186,11],[189,187,11],[190,188,11],[195,193,12],[196,194,12],[197,195,12],[198,196,12],[203,201,13],[204,202,13],[205,203,13],[206,204,13],[269,226,13],[401,258,12],[407,264,11],[420,277,13],[431,288,13],[442,299,12],[458,315,13],[470,327,13],[481,338,13],[493,350,11],[505,362,12],[517,374,13],[529,386,11],[543,400,12],[555,412,13],[565,422,11],[576,433,12],[585,442,11],[593,450,13],[600,457,12],[608,465,11],[616,473,12],[625,482,13],[632,489,11],[641,498,13]];
const headgearLabels = [[11,11,'headgear','heavy'],[12,12,'headgear','light'],[13,13,'headgear','cloth']];
const groups = ['weapon', 'armor', 'headgear', 'accessory'];
const subtypes = {
  weapon: ['sword', 'dagger', 'spear', 'axe', 'hammer', 'bow', 'staff'],
  armor: ['heavy', 'light', 'cloth'],
  headgear: ['heavy', 'light', 'cloth'],
  accessory: ['attack', 'attack-intellect', 'intellect', 'defense']
};

const finalAccessoryPath = 'evidence/source/equipment/general-ssr-equipment-classification-accessory-final45.v1.json';
const accessoryPath = 'evidence/source/equipment/general-ssr-equipment-classification-accessory-pilot.v1.json';
const lv50OwnerPath = 'canonical/general-ssr-equipment-lv50-stats.v1.json';
const firstStats = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json';
const pilotStats = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-pilot.v1.json';
const secondStats = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json';
const statPins = [
  [firstStats, 19896, '017b546fa5ea811885336e5285e1f442aabc8311da8aee01b3830f3bb805b2be'],
  [pilotStats, 1805, 'f735228ae9c99d904868c52522df75ed31eaf45fb14f6a222c7b1ea850ae9cad'],
  [secondStats, 19950, '11538f6e6453ebeafedd775dfbd7370a59ad90c541e342cdd8b1cd59b63ac636'],
];
const accessorySources = {
  ...sources,
  olderList: {
    repository: origin.repository, ref: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
    path: 'data/generated/equipment_stage3_3_general_list.json', bytes: 127929,
    sha256: '3ab163ca2e952019d66a30d59b070fc30921c925a38078d5ff68f6c61543be29',
    gitBlob: '0a6bd77bfcd6995395b1936598f4b4ebf1f0c49f'
  },
  deployed: {
    repository: origin.repository, ref: 'f80ba567a418298ce5727b655448a37cae26dd81',
    path: 'equipment/index.html', bytes: 265404,
    sha256: '2d5db00b60fd7ffae740b7c2d4bc5e36efc36c26569136e30d1e8bdc0564fd01',
    gitBlob: 'c4d1f15d0c0871438da5396074a01ee241fa905a'
  },
  projection: {
    repository: origin.repository, ref: '7318905d9bc95f058b9599823a199f54793ebe26',
    path: 'src/lib/equipment-page.functions.ts', bytes: 8674,
    sha256: '2aef4f4cbc484ba787e213df58e8aebf587f85fd1e8fde62d2cffbdf45a79145',
    gitBlob: '451e8119921aa96ca7e9a50a2bb821f7418a8a19'
  },
};

const finalStats = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json';
// ID-bound ranges in the older list and deployed HTML, plus the independent Lv50 offsets.
const accessories = [
  {
    id: 99, index: 98, path: firstStats, offset: 29,
    older: {
      range: [43857, 44380], tuple: ['accessory', 'attack', 3, 0],
      sha256: '8b4beb2e8e4031cef7550a8928ff790b2fe4a0b14ba3e18e3406f91ef66e7fd2'
    },
    deployed: {
      range: [199639, 199845], tuple: ['accessory', 'attack', 3, 0],
      sha256: '1ddbcc4a62a477d2d98f5fea0d14041f16ddef347a3b1c63e60171e4907f6857'
    },
  },
  {
    id: 100, index: 99, path: firstStats, offset: 30,
    older: {
      range: [51898, 52402], tuple: ['accessory', 'defense', 3, 2],
      sha256: 'ce9d560776f67a304e277faa2414498a5ce903c8144a3078a4593f8f1b992b0b'
    },
    deployed: {
      range: [205955, 206160], tuple: ['accessory', 'defense', 3, 3],
      sha256: '7f16be0e35bbe25d2ab2e1a93a84528d800f989890996de3146629e9e4ea1329'
    },
  },
  {
    id: 107, index: 106, path: firstStats, offset: 32,
    older: {
      range: [47834, 48377], tuple: ['accessory', 'intellect', 3, 1],
      sha256: '07765e0c58257de271db40ceed34f4537ca70bbdc0c8e48a74372dfe5da108e7'
    },
    deployed: {
      range: [202745, 202957], tuple: ['accessory', 'intellect', 3, 2],
      sha256: '8d9e7d51bc7ee51642cf826ffb03cfe55e53b405b5e04e57df52a5c16af881f4'
    },
  },
  {
    id: 115, index: 114, path: pilotStats, offset: 3,
    older: {
      range: [56235, 56822], tuple: ['accessory', 'healing', 3, 3],
      sha256: 'c092649b376b0b03871759e22246976e01bb65725a2f583114614d57d371efb1'
    },
    deployed: {
      range: [209345, 209561], tuple: ['accessory', 'intellect', 3, 2],
      sha256: 'b8cc2e84cd26b2b8fcaf0fddebccacfda0f7d864c47b3affbf4699652aa411d6'
    },
  },
  {
    id: 421, index: 278, path: secondStats, offset: 42,
    older: {
      range: [100787, 101512], tuple: ['accessory', 'attack', 3, 0],
      sha256: '8e218fefeff948cf0f3c29edd647e695036d0da2137e4c30e91a25ccafb8464d'
    },
    deployed: {
      range: [243507, 243739], tuple: ['accessory', 'attack-intellect', 3, 1],
      sha256: '2136814d12b8ca3d09fd3d3eb90bbb7ffed5262a5c8230b03ba65eb047c38241'
    },
  },
];
const finalAccessories = [{"id":106,"index":105,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":31,"older":{"range":[44386,44927],"sha256":"f3e29907110bde3440470c2117236b70c2ed28d16b6585684edd3acb0fafd50d","tuple":["accessory","attack",3,0]},"deployed":{"range":[200044,200256],"sha256":"c59fde68d5cde3ab53a563b5e1d1641c836afe1e864de5dcb8a450a32f575603","tuple":["accessory","attack",3,0]}},{"id":108,"index":107,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":33,"older":{"range":[48383,48957],"sha256":"c32016dc1015a4488223d7f1f4aabacc428d2f3530158a66129049abfb96b1ad","tuple":["accessory","intellect",3,1]},"deployed":{"range":[203170,203387],"sha256":"8e61e998ad817923889267cb9311bc589ffca4e547d432dd6d8ed322edd7e2d7","tuple":["accessory","intellect",3,2]}},{"id":114,"index":113,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":34,"older":{"range":[44933,45485],"sha256":"5aeb6a69cae013af5d10d60d3307747264df60b3723d04f3c03ac64519132245","tuple":["accessory","attack",3,0]},"deployed":{"range":[200467,200680],"sha256":"80e51e6b71958e74ae83819a3dd46bdd9e1616555cf86756c7b371e4a7f0e1a3","tuple":["accessory","attack",3,0]}},{"id":116,"index":115,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":35,"older":{"range":[48963,49549],"sha256":"23d65a7aeb624705b0264f528aa1eeb1d04d86093e718f15ebd9e059f02fe00a","tuple":["accessory","intellect",3,1]},"deployed":{"range":[203626,203838],"sha256":"2e1a52e8bf80095a6f6821228efb7cfa47cc4749adc324031152180791683042","tuple":["accessory","intellect",3,2]}},{"id":120,"index":119,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":36,"older":{"range":[52408,52943],"sha256":"3302a5057c9ac27bcae1b4f1f4cbac2ceda0b158be4f4f2be68e3a7673b5939b","tuple":["accessory","defense",3,2]},"deployed":{"range":[206341,206554],"sha256":"edd473801a82504e03c62b0e9a9c89ab9ed135868bb2ba4a1a1e867dfeb1fd50","tuple":["accessory","defense",3,3]}},{"id":121,"index":120,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":37,"older":{"range":[49555,50115],"sha256":"eeacd32c731f2afbd5f7d126083aaf101bc433854efae830df3cf3f076647236","tuple":["accessory","intellect",3,1]},"deployed":{"range":[204094,204306],"sha256":"507a9074f1407406c391b491b27525e6a93c941e58106a9ad77ddc8004374734","tuple":["accessory","intellect",3,2]}},{"id":122,"index":121,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":38,"older":{"range":[45491,46082],"sha256":"934e5114b0ef75d31d73c7acdd3aa92b6dce8c339c8968e7900f413fcafcbdc2","tuple":["accessory","attack",3,0]},"deployed":{"range":[200898,201110],"sha256":"b6533f47252da3c4b2b788a96b209cbb9e08c017c04a2ccb810444ca9b403591","tuple":["accessory","attack",3,0]}},{"id":126,"index":125,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":39,"older":{"range":[52949,53478],"sha256":"13122e1ac63860e58c9b2b83c40e8c1a97f55efbbaebe9360026338bfda1673b","tuple":["accessory","defense",3,2]},"deployed":{"range":[206759,206953],"sha256":"507b67bec3ea1dc353e103f45f3f0721ece9b659ad8f72d16e089cf11958e4dd","tuple":["accessory","defense",3,3]}},{"id":127,"index":126,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":40,"older":{"range":[56828,57395],"sha256":"7c4b9cda95abba191f7336b9b4ad9d77f9c819262d0c21fc4c3a06b9c88f399f","tuple":["accessory","healing",3,3]},"deployed":{"range":[209817,210025],"sha256":"c17d6fc15902b404375fac1c95746f72e5a440ebca68962c6a35408abfadd9e8","tuple":["accessory","intellect",3,2]}},{"id":128,"index":127,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":41,"older":{"range":[50121,50699],"sha256":"b4e571cd2f55a3a6fecc69a915a2e13a15d02227a7b741072e7cf06826d89658","tuple":["accessory","intellect",3,1]},"deployed":{"range":[204536,204732],"sha256":"70d39182970913b1e9cecfed3929d7c96babb4446c7c55d6af7ac0ea5c63a0f5","tuple":["accessory","intellect",3,2]}},{"id":132,"index":131,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":42,"older":{"range":[53484,54045],"sha256":"4da9af10f9da4d9f4a5480d128ed3ecee57d3c931f566ea40b3e3f4cf9a07fe6","tuple":["accessory","defense",3,2]},"deployed":{"range":[207175,207387],"sha256":"300c3ce290a27ffb875b990ba48aba071ab3a5608228e60529e37a5d9bc04ec0","tuple":["accessory","defense",3,3]}},{"id":133,"index":132,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json","offset":43,"older":{"range":[57401,57944],"sha256":"f0edce64c3f862545944bba4819fde2a1ac736c9be74a8549c22eeaec857d401","tuple":["accessory","healing",3,3]},"deployed":{"range":[210269,210487],"sha256":"55fb65f10adcbd5001f813f015f20b8e0c90b79b7b8885bda22cbbab83180000","tuple":["accessory","intellect",3,2]}},{"id":134,"index":133,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-pilot.v1.json","offset":4,"older":{"range":[54051,54614],"sha256":"7a1f30f963d86b60c3c6c73450d809d6f0ff71490a7f1935627b1ed6d7960a53","tuple":["accessory","defense",3,2]},"deployed":{"range":[207619,207832],"sha256":"c8dab59e23f4bc2f738433b3d380470f18082b1f6ee1ecc45dc3ae6053327516","tuple":["accessory","defense",3,3]}},{"id":256,"index":214,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":16,"older":{"range":[54620,55146],"sha256":"ee76de3eb41db92303086d76ab1ddf999f305527d9eae06c5eb9cb56c66abdbf","tuple":["accessory","defense",3,2]},"deployed":{"range":[208065,208278],"sha256":"84e00396e4b143d4df6be7243e02e57ef8d46a7fdf1c591e666fd3d4980eef7e","tuple":["accessory","defense",3,3]}},{"id":257,"index":215,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":17,"older":{"range":[55152,55678],"sha256":"b714b02c0949b1a8fcf7c204d838faedc0f709077e4ab7defbf82679bace9924","tuple":["accessory","defense",3,2]},"deployed":{"range":[208491,208704],"sha256":"a0f9e53abb5df500092899f81b91e7de242b0a8ba77941c51d4e9d08f0b63f67","tuple":["accessory","defense",3,3]}},{"id":258,"index":216,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":18,"older":{"range":[46088,46649],"sha256":"d3c247a5de532bfd7eabc4286c58ad73df5851c3ce616a9862fca3623d2165f4","tuple":["accessory","attack",3,0]},"deployed":{"range":[201371,201592],"sha256":"9aef4e1e717dae2bc45f454c5f52045e1998eb22bbab419afbee60f1a6a77320","tuple":["accessory","attack",3,0]}},{"id":260,"index":217,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":19,"older":{"range":[46655,47272],"sha256":"5e69742879369f8ff743d630d7f7c8a7c3655b4b74ea823224406397c390ea18","tuple":["accessory","attack",3,0]},"deployed":{"range":[201814,202034],"sha256":"02ee233a27dfe49ca878c81782693423d604ee210ed3de049ce5578a50b58d28","tuple":["accessory","attack",3,0]}},{"id":261,"index":218,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":20,"older":{"range":[47278,47828],"sha256":"ddd292eb8a48525ab0c1c7da7d63a1b271b330a25300e686ef829ef9568bc9de","tuple":["accessory","attack",3,0]},"deployed":{"range":[202313,202527],"sha256":"5a0cb11d444dfa7ff15359a2a399edfe3a76aef7ad4ba2679d393494f494b2de","tuple":["accessory","attack",3,0]}},{"id":262,"index":219,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":21,"older":{"range":[50705,51290],"sha256":"de1a49beff05e5fd6955c35d298fe1778d9d98512126bb40fe11b1be2b7349b4","tuple":["accessory","intellect",3,1]},"deployed":{"range":[204996,205213],"sha256":"55d56254f2f77acb2e420aa600fc8f86aa9dac989686aeb8612e6316a59005bc","tuple":["accessory","intellect",3,2]}},{"id":263,"index":220,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":22,"older":{"range":[55684,56229],"sha256":"d25604e81916802b48a3c33b5a02bbc209af5606a6f92fa8469ae8b635a73bd5","tuple":["accessory","defense",3,2]},"deployed":{"range":[208917,209134],"sha256":"2e2e8df83c72a1586de80b9f45242798156b750ecc8010099db04235b9f6efd4","tuple":["accessory","defense",3,3]}},{"id":264,"index":221,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":23,"older":{"range":[51296,51892],"sha256":"2eb5c5d51c4cf6d0c2040bb39cf1c5a3330864a14fbabb8eecbb7f32b0bad072","tuple":["accessory","intellect",3,1]},"deployed":{"range":[205477,205706],"sha256":"e870411ad5811c7d7a440374c5882014e1dc6fafac264e9643b2c275eeaa597d","tuple":["accessory","intellect",3,2]}},{"id":270,"index":227,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":25,"older":{"range":[101518,102049],"sha256":"795722468bfc262d2581e5c8f003adfa63f016a00d2e7a68b622c3cf1a26c62d","tuple":["accessory","attack",3,0]},"deployed":{"range":[244132,244345],"sha256":"bb6b367655a413f0a4cdfab37e3ada578d4b0c7e619c5e91d59ae8d1dd3a954b","tuple":["accessory","attack",3,0]}},{"id":285,"index":242,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":31,"older":{"range":[105200,105787],"sha256":"9b8d5b36bb35f0ccb611281a2e4640776746070c0b3e49db5c460771bfca6ea2","tuple":["accessory","defense",3,2]},"deployed":{"range":[247065,247280],"sha256":"4d6175c67e8d1f7531295379118f43f46e204d503f4fc05417af56c7fccc7a89","tuple":["accessory","defense",3,3]}},{"id":402,"index":259,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":35,"older":{"range":[127345,127922],"sha256":"93848dae45924e8d05189d2472ab705d9b081c30e18f3b7a6ffbc07e2542dbd3","tuple":["accessory","healing",3,3]},"deployed":{"range":[263286,263499],"sha256":"1f4ed2dadec5396894925236a317c3874abf240de06ec0adf8caf00eb54bc6eb","tuple":["accessory","intellect",3,2]}},{"id":433,"index":290,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":47,"older":{"range":[100216,100781],"sha256":"922a0788083c535eaeda132dcd62f84ab4db210bdb37bbda5ae730bf73221e40","tuple":["accessory","attack",3,0]},"deployed":{"range":[243059,243276],"sha256":"a49d1195942848bd55abe7788e0092bca9ee0ee097638afae916f97dc254b49e","tuple":["accessory","attack",3,0]}},{"id":445,"index":302,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":51,"older":{"range":[99572,100210],"sha256":"8d625f2eda759b7967bbf8676e6fe350081c4a2a343cc9391f784346bae89b24","tuple":["accessory","attack",3,0]},"deployed":{"range":[242538,242753],"sha256":"a08d9aeb8ee55f77a5178d378721f8657c60cd468ec2d003ee45c078d7a0bafc","tuple":["accessory","attack",3,0]}},{"id":459,"index":316,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":55,"older":{"range":[98985,99566],"sha256":"0e22085990658dad8ac08521e385afe1602b201816f542f91fed93600dfab3e1","tuple":["accessory","attack",3,0]},"deployed":{"range":[242074,242298],"sha256":"cb8e95b9e7d06b7b8f2c59b77697c11a39058783880e54ec3d488989c65fb114","tuple":["accessory","attack",3,0]}},{"id":471,"index":328,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":59,"older":{"range":[104592,105194],"sha256":"576fcfebeac9c04ee26b49cfbed7ad6d6d8774ffe38e5b2f5945486717ea8910","tuple":["accessory","defense",3,2]},"deployed":{"range":[246580,246793],"sha256":"c9a9dd96319f382a93c5b190a6c7a07c5327083a51c7b7db3cbf9de80eab659d","tuple":["accessory","defense",3,3]}},{"id":480,"index":337,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json","offset":60,"older":{"range":[106571,107130],"sha256":"2cd1eefeb99cc91e6d93ddf74940c6363c30b2b2664f876d77f3f0aa2a18cc87","tuple":["accessory","healing",3,3]},"deployed":{"range":[248189,248407],"sha256":"f4de41cbdda6eb313d0665ff53a5abf5ac417cf276897f1a97db0282067e3168","tuple":["accessory","intellect",3,2]}},{"id":494,"index":351,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":2,"older":{"range":[98403,98979],"sha256":"8cd61e8d8655856bb6c1e9304036aab29df6800aa3dcc974968c3443bbf034b4","tuple":["accessory","attack",3,0]},"deployed":{"range":[241624,241843],"sha256":"ecfd71f1b04eb99599be76066c86803901e1a987f2c0d8765bad95f9d3435062","tuple":["accessory","attack",3,0]}},{"id":504,"index":361,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":4,"older":{"range":[102705,103344],"sha256":"1bd693a2e7a1a7b2a3e06717698e356dbc5cb7758a82960869dde0bb626f0786","tuple":["accessory","intellect",3,1]},"deployed":{"range":[245060,245281],"sha256":"2a55303285d3bfa5df4e54b2260b52e15ab2cb3003d12bcbc552e3e388fe759f","tuple":["accessory","intellect",3,2]}},{"id":518,"index":375,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":10,"older":{"range":[102055,102699],"sha256":"760373fc794db399d6160df4e960ba5c55a80c5cd56ce426de03a6bf5df1753a","tuple":["accessory","intellect",3,1]},"deployed":{"range":[244546,244770],"sha256":"24038deb6232118dce08e3d514b68bc86b6d2bf3311fde905c9a9c4b86adb1e4","tuple":["accessory","intellect",3,2]}},{"id":530,"index":387,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":14,"older":{"range":[103997,104586],"sha256":"031cf804d354d9d8fab62ace8a82a5e59a4e026b56eee048efe0beb920a80cc1","tuple":["accessory","defense",3,2]},"deployed":{"range":[246112,246334],"sha256":"91d6408be51d5750035f521707ca181890cea04c78a776f54dde0bda93f23a8b","tuple":["accessory","defense",3,3]}},{"id":544,"index":401,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":18,"older":{"range":[97773,98397],"sha256":"3fed209ad55f3e15da0feb440ce0f5e683989cd57ae51b8e78e19f4cfac14d50","tuple":["accessory","attack",3,0]},"deployed":{"range":[241114,241329],"sha256":"edffd9462850b2943634428808c645850716aa2e3f5f52e8c526fde985a7fe57","tuple":["accessory","attack",3,0]}},{"id":556,"index":413,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":22,"older":{"range":[97064,97767],"sha256":"7f04ff12494fc8d468993132224b1392630047583dbb5b269254415a7c8bdf88","tuple":["accessory","attack",3,0]},"deployed":{"range":[240511,240743],"sha256":"70046bb3c586ba1fb543b613bd8efddd5bdd73983b8ea9d210431289de140207","tuple":["accessory","attack-intellect",3,1]}},{"id":566,"index":423,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":26,"older":{"range":[96325,97058],"sha256":"3a51aa2a6c04d3a1fe8770fd23410228432f4d0c836fa26c472ba9b389a99e01","tuple":["accessory","attack",3,0]},"deployed":{"range":[239908,240130],"sha256":"a699d0fbc0c71ed9bb2ba0484b15153f6f9a66982e870492ccc802bddbd543f0","tuple":["accessory","attack",3,0]}},{"id":577,"index":434,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":30,"older":{"range":[103350,103991],"sha256":"97beb933b085fe4acee18a645e43c4067cf75b423ad4f3635a175353bd31d0bb","tuple":["accessory","defense",3,2]},"deployed":{"range":[245585,245808],"sha256":"c2062019c8f3286de2ab814d3422b6e2bdf5d97cb81fe0c2fd5bdccd6ffb2d03","tuple":["accessory","defense",3,3]}},{"id":586,"index":443,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":34,"older":{"range":[95621,96319],"sha256":"2b643ac229cc430a8cc2db39164a310be408d5e8aacdf9bb8212dbedd8f76516","tuple":["accessory","attack",3,0]},"deployed":{"range":[239310,239542],"sha256":"64f3281e5c77cd704f60811910c2652405c0dd05fc077433ffde09762cf33341","tuple":["accessory","attack-intellect",3,1]}},{"id":594,"index":451,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":38,"older":{"range":[105793,106565],"sha256":"07ab9d1d378b53ccacb9f2dad73e2b6ebc260997945f2d2c7aa9d79f2c559ea5","tuple":["accessory","healing",3,3]},"deployed":{"range":[247536,247754],"sha256":"64d4be480439dad94777d61c2f93168bb07a413ea65808d3e11f8d21b24ede85","tuple":["accessory","intellect",3,2]}},{"id":599,"index":456,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":39,"older":{"range":[125299,126043],"sha256":"1663a5e162f93612c905374cadf4afc23bd11c7620371d22525c91062f941f74","tuple":["accessory","attack",3,0]},"deployed":{"range":[262017,262232],"sha256":"30dde664aa0e3eec5cdb56788df0366f8b9877865ee21656889deeb4c650856f","tuple":["accessory","attack",3,0]}},{"id":607,"index":464,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":43,"older":{"range":[124696,125293],"sha256":"a4ded3dfb953d0a6f1b5ada22acd8d8876e8c606ccdcc5625544651e87424e6f","tuple":["accessory","attack",3,0]},"deployed":{"range":[261498,261733],"sha256":"e460628da969d117f61b60893bbec1ce0862aaf12bc636726719f1540e05760f","tuple":["accessory","attack-intellect",3,1]}},{"id":618,"index":475,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":50,"older":{"range":[124025,124690],"sha256":"23f135b1bcc3346ce411be9e3a96e43f91007151dd3651deddfddcfe8943583d","tuple":["accessory","attack",3,0]},"deployed":{"range":[260908,261143],"sha256":"07b67d8eac2707c75c65715a49f10ebedb6a25382e3a716dbd7f01047b399c75","tuple":["accessory","attack-intellect",3,1]}},{"id":626,"index":483,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":54,"older":{"range":[123280,124019],"sha256":"778f41bbee373b5d2e0de74d8976c2e22bcb3a3fe80ad5de6bdaa9a4cdf93e82","tuple":["accessory","attack",3,0]},"deployed":{"range":[260247,260479],"sha256":"22129fc96f499a4870f837a91f44ec154baa26402ff67491aca58be68fd614d7","tuple":["accessory","attack-intellect",3,1]}},{"id":633,"index":490,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":58,"older":{"range":[126624,127339],"sha256":"68e24a3447b31b971fba7c4c9f961980763493e7a72f241c21454b616c561ddd","tuple":["accessory","defense",3,2]},"deployed":{"range":[262666,262882],"sha256":"adb686befbdbdbafbf5f5867fb20716d479ffbdf340c7c32018c8c012b5a91dd","tuple":["accessory","defense",3,3]}},{"id":642,"index":499,"path":"evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json","offset":62,"older":{"range":[122494,123274],"sha256":"59bf1474dd5153796148b3dabc29954ac409ce6d7990485451f2361c2f0a73c4","tuple":["accessory","attack",3,0]},"deployed":{"range":[259548,259777],"sha256":"0bb2c2e569ba811df42dc3613115314ad19d6b38f2a9061d00903b1084f4c4d1","tuple":["accessory","attack-intellect",3,1]}}];

function check(ok, reason) {
  if (!ok) throw new Error('General SSR Equipment classification validation failed: ' + reason);
}

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function keys(value, required, optional = []) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && required.every(k => Object.hasOwn(value, k))
    && Object.keys(value).every(k => required.includes(k) || optional.includes(k));
}

async function readDocument(root, path, name) {
  let bytes;
  try {
    bytes = await readFile(resolve(root, path));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    check(false, name + ' file missing');
  }
  try {
    return { data: JSON.parse(bytes), bytes };
  } catch {
    check(false, name + ' JSON invalid');
  }
}

function unique(ids, name) {
  const seen = new Set();
  for (const id of ids) {
    check(!seen.has(id), 'duplicate ' + name + ' ID=' + id);
    seen.add(id);
  }
}

function proofRows(rows, required, optional) {
  return Array.isArray(rows) && rows.every(row => keys(row, ['recordLocator', 'rawFields'])
    && keys(row.rawFields, required, optional) && Number.isSafeInteger(row.rawFields.ID));
}

export function validateGeneralSsrEquipmentClassification(owner, proof, equipmentIdentity, approvedPublicIds) {
  check(keys(owner, ['schemaVersion', 'scope', 'records']) && owner.schemaVersion === 1
    && owner.scope === 'Internal General SSR Equipment frozen filter classification pilot, weapons, armor, headgear and accessory batches'
    && Array.isArray(owner.records) && owner.records.every(row =>
      keys(row, ['equipmentId', 'group', 'subtype', 'groupOrder', 'subtypeOrder', 'provenance'])
      && Number.isSafeInteger(row.equipmentId)), 'owner schema mismatch');
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'labels']) && proof.schemaVersion === 1
    && proofRows(proof.records, ['ID', 'Rank', 'Label'], ['EquipmentType'])
    && proofRows(proof.labels, ['ID']), 'proof schema mismatch');
  check(equal(proof.sources, sources), 'proof source pin mismatch');

  const ids = owner.records.map(row => row.equipmentId);
  unique(ids, 'owner Equipment');
  for (const id of ids) {
    const matches = equipmentIdentity.records.filter(row => row.id === id);
    check(matches.length === 1 && matches[0].entity === 'Equipment' && matches[0].population === 'GENERAL_SSR',
      'owner identity mismatch for ID=' + id);
  }
  for (const id of ids) check(approvedPublicIds.includes(id), 'owner public eligibility mismatch for ID=' + id);
  check(equal(ids, [...equipment, ...weapons, ...armor, ...headgear].map(([id]) => id).concat(accessories.map(item => item.id), finalAccessories.map(item => item.id))), 'owner ID set or order mismatch');
  for (const [rows, expected, name] of [[proof.records, equipment, 'proof Equipment'], [proof.labels, labels, 'Label']]) {
    const actual = rows.map(row => row.rawFields.ID);
    unique(actual, name);
    check(equal(actual, expected.map(([id]) => id)), name + ' ID set or order mismatch');
  }

  for (const [i, [id, index, type, label]] of equipment.entries()) {
    const { recordLocator, rawFields: raw } = proof.records[i];
    check(recordLocator === '/' + index, 'equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'equipment Rank mismatch for ID=' + id);
    check(type === undefined ? !Object.hasOwn(raw, 'EquipmentType') : Number.isSafeInteger(raw.EquipmentType),
      'equipment EquipmentType shape mismatch for ID=' + id);
    check(raw.EquipmentType === type, 'equipment EquipmentType literal mismatch for ID=' + id);
    check(raw.Label === label, 'equipment Label literal mismatch for ID=' + id);
  }
  const byLabel = new Map();
  for (const [i, [id, index, group, subtype]] of labels.entries()) {
    check(proof.labels[i].recordLocator === '/' + index, 'Label physical locator mismatch for ID=' + id);
    byLabel.set(id, { group, subtype });
  }
  for (const [i, { equipmentId, provenance, ...actual }] of owner.records.slice(0, 5).entries()) {
    const raw = proof.records[i].rawFields;
    const { group, subtype } = byLabel.get(raw.Label);
    const groupOrder = groups.indexOf(group);
    const subtypeOrder = subtypes[group].indexOf(subtype);
    check(provenance === proofPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(groupOrder === (raw.EquipmentType ?? 0) && subtypeOrder >= 0
      && equal(actual, { group, subtype, groupOrder, subtypeOrder }), 'owner classification mismatch for ID=' + equipmentId);
  }
}

export function validateWeaponsClassification(owner, proof) {
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'labels']) && proof.schemaVersion === 1
    && proofRows(proof.records, ['ID', 'Rank', 'Label'], ['EquipmentType'])
    && proofRows(proof.labels, ['ID']), 'weapons proof schema mismatch');
  check(equal(proof.sources, sources), 'weapons proof source pin mismatch');
  for (const [rows, expected, name] of [[proof.records, weapons, 'weapons proof Equipment'], [proof.labels, weaponLabels, 'weapons Label']]) {
    const ids = rows.map(row => row.rawFields.ID);
    unique(ids, name);
    check(equal(ids, expected.map(([id]) => id)), name + ' ID set or order mismatch');
  }
  for (const [i, [id, index, label]] of weapons.entries()) {
    const {recordLocator, rawFields: raw} = proof.records[i];
    check(recordLocator === '/' + index, 'weapons equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'weapons equipment Rank mismatch for ID=' + id);
    check(!Object.hasOwn(raw, 'EquipmentType'), 'weapons equipment EquipmentType shape mismatch for ID=' + id);
    check(raw.Label === label, 'weapons equipment Label literal mismatch for ID=' + id);
  }
  const byLabel = new Map();
  for (const [i, [id,index,group,subtype]] of weaponLabels.entries()) {
    check(proof.labels[i].recordLocator === '/' + index, 'weapons Label physical locator mismatch for ID=' + id);
    byLabel.set(id, {group, subtype});
  }
  for (const [i, {equipmentId, provenance, ...actual}] of owner.records.slice(5, 64).entries()) {
    const {group, subtype} = byLabel.get(proof.records[i].rawFields.Label);
    check(provenance === weaponsPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(equal(actual, {group, subtype, groupOrder: groups.indexOf(group), subtypeOrder: subtypes[group].indexOf(subtype)}),
      'owner classification mismatch for ID=' + equipmentId);
  }

}

export function validateArmorClassification(owner, proof) {
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'labels']) && proof.schemaVersion === 1
    && proofRows(proof.records, ['ID', 'Rank', 'Label'], ['EquipmentType'])
    && proofRows(proof.labels, ['ID']), 'armor proof schema mismatch');
  check(equal(proof.sources, sources), 'armor proof source pin mismatch');
  for (const [rows, expected, name] of [[proof.records, armor, 'armor proof Equipment'], [proof.labels, armorLabels, 'armor Label']]) {
    const ids = rows.map(row => row.rawFields.ID);
    unique(ids, name);
    check(equal(ids, expected.map(([id]) => id)), name + ' ID set or order mismatch');
  }
  for (const [i, [id, index, label]] of armor.entries()) {
    const {recordLocator, rawFields: raw} = proof.records[i];
    check(recordLocator === '/' + index, 'armor equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'armor equipment Rank mismatch for ID=' + id);
    check(Object.hasOwn(raw, 'EquipmentType') && Number.isSafeInteger(raw.EquipmentType),
      'armor equipment EquipmentType shape mismatch for ID=' + id);
    check(raw.EquipmentType === 1, 'armor equipment EquipmentType literal mismatch for ID=' + id);
    check(raw.Label === label, 'armor equipment Label literal mismatch for ID=' + id);
  }
  const byLabel = new Map();
  for (const [i,[id,index,group,subtype]] of armorLabels.entries()) {
    check(proof.labels[i].recordLocator === '/' + index, 'armor Label physical locator mismatch for ID=' + id);
    byLabel.set(id, {group,subtype});
  }
  for (const [i,{equipmentId,provenance,...actual}] of owner.records.slice(64, 106).entries()) {
    const {group,subtype} = byLabel.get(proof.records[i].rawFields.Label);
    check(provenance === armorPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(equal(actual, {group,subtype,groupOrder:groups.indexOf(group),subtypeOrder:subtypes[group].indexOf(subtype)}),
      'owner classification mismatch for ID=' + equipmentId);
  }
}

export function validateHeadgearClassification(owner, proof) {
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'labels']) && proof.schemaVersion === 1
    && proofRows(proof.records, ['ID', 'Rank', 'Label'], ['EquipmentType'])
    && proofRows(proof.labels, ['ID']), 'headgear proof schema mismatch');
  check(equal(proof.sources, sources), 'headgear proof source pin mismatch');
  for (const [rows, expected, name] of [[proof.records, headgear, 'headgear proof Equipment'], [proof.labels, headgearLabels, 'headgear Label']]) {
    const ids = rows.map(row => row.rawFields.ID);
    unique(ids, name);
    check(equal(ids, expected.map(([id]) => id)), name + ' ID set or order mismatch');
  }
  for (const [i, [id, index, label]] of headgear.entries()) {
    const {recordLocator, rawFields: raw} = proof.records[i];
    check(recordLocator === '/' + index, 'headgear equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'headgear equipment Rank mismatch for ID=' + id);
    check(Object.hasOwn(raw, 'EquipmentType') && Number.isSafeInteger(raw.EquipmentType),
      'headgear equipment EquipmentType shape mismatch for ID=' + id);
    check(raw.EquipmentType === 2, 'headgear equipment EquipmentType literal mismatch for ID=' + id);
    check(raw.Label === label, 'headgear equipment Label literal mismatch for ID=' + id);
  }
  const byLabel = new Map();
  for (const [i,[id,index,group,subtype]] of headgearLabels.entries()) {
    check(proof.labels[i].recordLocator === '/' + index, 'headgear Label physical locator mismatch for ID=' + id);
    byLabel.set(id, {group,subtype});
  }
  for (const [i,{equipmentId,provenance,...actual}] of owner.records.slice(106, 148).entries()) {
    const {group,subtype} = byLabel.get(proof.records[i].rawFields.Label);
    check(provenance === headgearPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(equal(actual, {group,subtype,groupOrder:groups.indexOf(group),subtypeOrder:subtypes[group].indexOf(subtype)}),
      'owner classification mismatch for ID=' + equipmentId);
  }
}

function checkAccessoryEvidence(proof) {
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'labels']) && proof.schemaVersion === 1
    && Array.isArray(proof.records) && proof.records.every(row =>
      keys(row, ['recordLocator', 'rawFields', 'older', 'deployed', 'lv50ProofPointer'])
      && keys(row.rawFields, ['ID', 'Rank', 'Label'], ['EquipmentType'])
      && Number.isSafeInteger(row.rawFields.ID))
    && proofRows(proof.labels, ['ID']), 'accessory proof schema mismatch');
  check(equal(proof.sources, accessorySources), 'accessory proof source pin mismatch');
  for (const [rows, ids, name] of [
    [proof.records, accessories.map(item => item.id), 'accessory proof Equipment'],
    [proof.labels, [14], 'accessory Label']
  ]) {
    const actual = rows.map(row => row.rawFields.ID);
    unique(actual, name);
    check(equal(actual, ids), name + ' ID set or order mismatch');
  }
  for (const [i, { id, index }] of accessories.entries()) {
    const { recordLocator, rawFields: raw } = proof.records[i];
    check(recordLocator === '/' + index, 'accessory equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'accessory equipment Rank mismatch for ID=' + id);
    check(Object.hasOwn(raw, 'EquipmentType') && Number.isSafeInteger(raw.EquipmentType),
      'accessory equipment EquipmentType shape mismatch for ID=' + id);
    check(raw.EquipmentType === 3, 'accessory equipment EquipmentType literal mismatch for ID=' + id);
    check(raw.Label === 14, 'accessory equipment Label literal mismatch for ID=' + id);
  }
  check(proof.labels[0].recordLocator === '/14', 'accessory Label physical locator mismatch for ID=14');
  for (const role of ['older', 'deployed']) {
    for (const [i, item] of accessories.entries()) {
      check(equal(proof.records[i][role], item[role]), 'accessory ' + role + ' binding mismatch for ID=' + item.id);
    }
  }
}

export function projectAccessory(olderSubtype, raw) {
  const positive = new Set();
  for (const slot of ['Property1', 'Property2']) {
    if (raw[slot + '_Value'] > 0) positive.add(raw[slot + '_ID']);
  }
  let subtype = olderSubtype === 'healing' ? 'intellect' : olderSubtype;
  if (positive.has(2) && positive.has(4)) subtype = 'attack-intellect';
  return ['accessory', subtype, 3, subtypes.accessory.indexOf(subtype)];
}

// The loader authenticates the files before passing their rows to this pure check.
export function validateAccessoryProjection(id, statOwner, statRow) {
  const item = accessories.find(entry => entry.id === id);
  const raw = statRow?.rawFields;
  check(item && statOwner?.equipmentId === id && statOwner.provenance === item.path + '#/records/' + item.offset
    && statRow?.recordLocator === '/' + item.index && raw?.ID === id && raw.Rank === 4,
    'accessory Lv50 row binding mismatch for ID=' + id);
  const tuple = projectAccessory(item.older.tuple[1], raw);
  check(equal(tuple, item.deployed.tuple), 'accessory projection mismatch for ID=' + id);
  return tuple;
}

async function validateAccessories(root, owner, proof) {
  checkAccessoryEvidence(proof);
  const stats = await readDocument(root, lv50OwnerPath, 'accessory Lv50 owner');
  check(stats.bytes.length === 72691
    && sha(stats.bytes) === 'ba4a2ac718c868d58603cb635b03122c2e81eee5684247c5abb599fdf850169d',
    'accessory Lv50 owner bytes mismatch');
  const byId = new Map(stats.data.records.map(row => [row.equipmentId, row]));
  for (const [i, { id, path, offset }] of accessories.entries()) {
    const pointer = path + '#/records/' + offset;
    check(byId.get(id)?.provenance === pointer && proof.records[i].lv50ProofPointer === pointer,
      'accessory Lv50 pointer mismatch for ID=' + id);
  }
  // Paths come exclusively from the frozen ledger, never from a submitted pointer.
  const proofs = new Map();
  for (const [path, bytes, hash] of statPins) {
    const doc = await readDocument(root, path, 'accessory Lv50 proof ' + path);
    check(doc.bytes.length === bytes && sha(doc.bytes) === hash, 'accessory Lv50 proof bytes mismatch for ' + path);
    proofs.set(path, doc.data.records);
  }
  const projected = accessories.map(({ id, path, offset }) =>
    validateAccessoryProjection(id, byId.get(id), proofs.get(path)[offset]));
  for (const [i, [group, subtype, groupOrder, subtypeOrder]] of projected.entries()) {
    const { equipmentId, provenance, ...actual } = owner.records[148 + i];
    check(provenance === accessoryPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(equal(actual, { group, subtype, groupOrder, subtypeOrder }), 'owner classification mismatch for ID=' + equipmentId);
  }
}

function checkFinalAccessoryEvidence(proof) {
  check(keys(proof, ['schemaVersion', 'sources', 'records', 'labels']) && proof.schemaVersion === 1
    && Array.isArray(proof.records) && proof.records.every(row =>
      keys(row, ['recordLocator', 'rawFields', 'older', 'deployed', 'lv50ProofPointer'])
      && keys(row.rawFields, ['ID', 'Rank', 'Label'], ['EquipmentType'])
      && Number.isSafeInteger(row.rawFields.ID))
    && proofRows(proof.labels, ['ID']), 'final accessory proof schema mismatch');
  check(equal(proof.sources, accessorySources), 'final accessory proof source pin mismatch');
  for (const [rows, ids, name] of [
    [proof.records, finalAccessories.map(item => item.id), 'final accessory proof Equipment'],
    [proof.labels, [14], 'final accessory Label']
  ]) {
    const actual = rows.map(row => row.rawFields.ID);
    unique(actual, name);
    check(equal(actual, ids), name + ' ID set or order mismatch');
  }
  for (const [i, { id, index }] of finalAccessories.entries()) {
    const { recordLocator, rawFields: raw } = proof.records[i];
    check(recordLocator === '/' + index, 'final accessory equipment physical locator mismatch for ID=' + id);
    check(raw.Rank === 4, 'final accessory equipment Rank mismatch for ID=' + id);
    check(Object.hasOwn(raw, 'EquipmentType') && Number.isSafeInteger(raw.EquipmentType),
      'final accessory equipment EquipmentType shape mismatch for ID=' + id);
    check(raw.EquipmentType === 3, 'final accessory equipment EquipmentType literal mismatch for ID=' + id);
    check(raw.Label === 14, 'final accessory equipment Label literal mismatch for ID=' + id);
  }
  check(proof.labels[0].recordLocator === '/14', 'final accessory Label physical locator mismatch for ID=14');
  for (const role of ['older', 'deployed']) {
    for (const [i, item] of finalAccessories.entries()) {
      check(equal(proof.records[i][role], item[role]), 'final accessory ' + role + ' binding mismatch for ID=' + item.id);
    }
  }
}

// The loader authenticates the files before passing their rows to this pure check.
export function validateFinalAccessoryProjection(id, statOwner, statRow) {
  const item = finalAccessories.find(entry => entry.id === id);
  const raw = statRow?.rawFields;
  check(item && statOwner?.equipmentId === id && statOwner.provenance === item.path + '#/records/' + item.offset
    && statRow?.recordLocator === '/' + item.index && raw?.ID === id && raw.Rank === 4,
    'final accessory Lv50 row binding mismatch for ID=' + id);
  const tuple = projectAccessory(item.older.tuple[1], raw);
  check(equal(tuple, item.deployed.tuple), 'final accessory projection mismatch for ID=' + id);
  return tuple;
}

async function validateFinalAccessories(root, owner, proof) {
  checkFinalAccessoryEvidence(proof);
  const stats = await readDocument(root, lv50OwnerPath, 'final accessory Lv50 owner');
  check(stats.bytes.length === 72691
    && sha(stats.bytes) === 'ba4a2ac718c868d58603cb635b03122c2e81eee5684247c5abb599fdf850169d',
    'final accessory Lv50 owner bytes mismatch');
  const byId = new Map(stats.data.records.map(row => [row.equipmentId, row]));
  for (const [i, { id, path, offset }] of finalAccessories.entries()) {
    const pointer = path + '#/records/' + offset;
    check(byId.get(id)?.provenance === pointer && proof.records[i].lv50ProofPointer === pointer,
      'final accessory Lv50 pointer mismatch for ID=' + id);
  }
  // Paths come exclusively from the frozen ledger, never from a submitted pointer.
  const proofs = new Map();
  for (const [path, bytes, hash] of [...statPins, [finalStats, 19352, 'a616bdd3ccd36b163fcc95f8f84c334a8c91a448a884280391cdb89740d2f997']]) {
    const doc = await readDocument(root, path, 'final accessory Lv50 proof ' + path);
    check(doc.bytes.length === bytes && sha(doc.bytes) === hash, 'final accessory Lv50 proof bytes mismatch for ' + path);
    proofs.set(path, doc.data.records);
  }
  const projected = finalAccessories.map(({ id, path, offset }) =>
    validateFinalAccessoryProjection(id, byId.get(id), proofs.get(path)[offset]));
  for (const [i, [group, subtype, groupOrder, subtypeOrder]] of projected.entries()) {
    const { equipmentId, provenance, ...actual } = owner.records[153 + i];
    check(provenance === finalAccessoryPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + equipmentId);
    check(equal(actual, { group, subtype, groupOrder, subtypeOrder }), 'owner classification mismatch for ID=' + equipmentId);
  }
}

export async function loadAndValidateGeneralSsrEquipmentClassification(root, equipmentIdentity, approvedPublicIds) {
  const owner = await readDocument(root, ownerPath, 'owner');
  const proof = await readDocument(root, proofPath, 'proof');
  validateGeneralSsrEquipmentClassification(owner.data, proof.data, equipmentIdentity, approvedPublicIds);
  check(sha(proof.bytes) === 'fb0c3fb2a626a5c2504d826cd6fd93a65719ed386a447e4d5c12212007f88bd1', 'proof bytes mismatch');
  const restored = {...owner.data, scope:'Internal General SSR Equipment frozen filter classification pilot', records:owner.data.records.slice(0,5)};
  check(sha(Buffer.from(JSON.stringify(restored,null,2)+'\n')) === 'f24eb1cdbcad454de4f8706975d91edb66f50d1724d9edea71e77ce4ca1f439c', 'owner bytes mismatch');
  const nextProof = await readDocument(root, weaponsPath, 'weapons proof');
  validateWeaponsClassification(owner.data, nextProof.data);
  check(sha(nextProof.bytes) === '58f34fbf9f0fe37b7a76fbfe8ce9a46a10e198a9a4cfcefa9b6906554104f7c4', 'weapons proof bytes mismatch');
  const restored64 = {...owner.data, scope:'Internal General SSR Equipment frozen filter classification pilot and weapons batch', records:owner.data.records.slice(0,64)};
  check(sha(Buffer.from(JSON.stringify(restored64,null,2)+'\n')) === 'a9879d43f7db42e67b034e88f2c56c03f4e2776821a7262163c31ebf0008e7f2', 'owner bytes mismatch');
  const armorProof = await readDocument(root, armorPath, 'armor proof');
  validateArmorClassification(owner.data, armorProof.data);
  check(sha(armorProof.bytes) === '1cb3322d3dd9377716c3b5157671f11353500b56761e0229309413a33095aa23', 'armor proof bytes mismatch');
  const restored106 = {...owner.data, scope:'Internal General SSR Equipment frozen filter classification pilot, weapons and armor batches', records:owner.data.records.slice(0,106)};
  check(sha(Buffer.from(JSON.stringify(restored106,null,2)+'\n')) === '5db4df11275b248fd6b9f1b850629d9a25aaeb7c7e6eb22a098fa5f1764cd6ea', 'owner bytes mismatch');
  const headgearProof = await readDocument(root, headgearPath, 'headgear proof');
  validateHeadgearClassification(owner.data, headgearProof.data);
  check(sha(headgearProof.bytes) === '997c98681323c82f0eb3f83a56b8b8565afc00bd9e26d4f94ce53fdb8971bc57', 'headgear proof bytes mismatch');
  const restored148 = {
    ...owner.data, scope: 'Internal General SSR Equipment frozen filter classification pilot, weapons, armor and headgear batches',
    records: owner.data.records.slice(0, 148)
  };
  check(sha(JSON.stringify(restored148, null, 2) + '\n') === 'e75cb0d49ce333d0f0a5aaaf04900b31bbce01e1f0a68cef3d4a0f5f036ecfc5', 'owner bytes mismatch');
  const accessoryProof = await readDocument(root, accessoryPath, 'accessory proof');
  await validateAccessories(root, owner.data, accessoryProof.data);
  check(sha(accessoryProof.bytes) === '70fef945909ad7a094ee92c1091d3e368c7a43ef49352407af847893c83dcea4', 'accessory proof bytes mismatch');
  const restored153 = {...owner.data, scope:'Internal General SSR Equipment frozen filter classification pilot, weapons, armor, headgear and accessory pilot batches', records:owner.data.records.slice(0,153)};
  check(sha(JSON.stringify(restored153,null,2)+'\n') === 'af896edc55ddf047836fdfc9d0b26ad61b9407a478184275c5c127e77ab8729b', 'owner bytes mismatch');
  const finalProof = await readDocument(root, finalAccessoryPath, 'final accessory proof');
  await validateFinalAccessories(root, owner.data, finalProof.data);
  check(sha(finalProof.bytes) === 'f43408c3106f4e8620136980a2158fa86df047cc070f395a36a868e776e9a103', 'final accessory proof bytes mismatch');
  check(sha(owner.bytes) === '4d354d2a2121f2068b3e0d0f294317b673f082aa0e8bd143d1268ad9b059d446', 'owner bytes mismatch');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const { approvedPublicIds } = await loadAndValidateGeneralSsrPublication();
    const identity = JSON.parse(await readFile('canonical/general-ssr-equipment.v1.json'));
    await loadAndValidateGeneralSsrEquipmentClassification(process.cwd(), identity, approvedPublicIds);
    console.log('General SSR Equipment classification: PASS (' + (equipment.length + weapons.length + armor.length + headgear.length + accessories.length + finalAccessories.length) + ' records)');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
