import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual as equal } from 'node:util';
import { loadAndValidateGeneralSsrPublication } from './validate-general-ssr-equipment-publication.mjs';

const ownerPath = 'canonical/general-ssr-equipment-lv50-stats.v1.json';
const proofPath = 'evidence/source/equipment/general-ssr-equipment-lv50-stats-pilot.v1.json';
const source = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  path: 'data/configdata/ConfigDataEquipmentInfo.json',
  bytes: 1343806,
  sha256: 'b4e4a27c68a7038c1b282140b82a634c9d18c348f79b9e6d411840c7ffe54e70',
  gitBlob: '353c4f00b44a2ba0f8eb32dd03a76c3224635d04',
};
// Frozen ID, physical row, ordered [property, base, growth per ten levels] slots.
const pilot = [
  [6, '/5', [[2, 8, 18], [6, 5, 10]]],
  [52, '/51', [[2, 9, 20], [6, 4, 8]]],
  [73, '/72', [[3, 5, 10], [1, 34, 112]]],
  [115, '/114', [[4, 6, 14], [5, 4, 8]]],
  [134, '/133', [[1, 73, 210]]],
];
const first65 = [[7,"/6",[[2,8,18],[6,5,10]]],[8,"/7",[[2,8,18],[6,5,10]]],[13,"/12",[[2,9,20],[6,4,8]]],[14,"/13",[[2,9,20],[1,25,84]]],[15,"/14",[[2,9,20],[6,4,8]]],[22,"/21",[[2,10,22],[1,21,70]]],[23,"/22",[[2,10,22],[1,21,70]]],[24,"/23",[[2,10,22],[1,21,70]]],[30,"/29",[[2,7,16],[1,34,112]]],[31,"/30",[[2,7,16],[1,34,112]]],[32,"/31",[[2,7,16],[1,34,112]]],[38,"/37",[[2,7,16],[1,34,112]]],[39,"/38",[[2,7,16],[1,34,112]]],[40,"/39",[[2,7,16],[1,34,112]]],[46,"/45",[[4,9,20],[1,25,84]]],[47,"/46",[[4,9,20],[1,25,84]]],[48,"/47",[[4,9,20],[1,25,84]]],[53,"/52",[[2,9,20],[6,4,8]]],[59,"/58",[[3,6,12],[1,25,84]]],[60,"/59",[[3,6,12],[1,25,84]]],[66,"/65",[[3,5,11],[1,29,98]]],[67,"/66",[[3,5,11],[1,29,98]]],[74,"/73",[[3,5,10],[1,34,112]]],[80,"/79",[[5,4,9],[1,34,112]]],[81,"/80",[[5,4,9],[1,34,112]]],[87,"/86",[[5,5,11],[1,25,84]]],[88,"/87",[[5,5,11],[1,25,84]]],[94,"/93",[[5,6,12],[1,21,70]]],[95,"/94",[[5,6,12],[1,21,70]]],[99,"/98",[[2,6,14],[3,4,8]]],[100,"/99",[[3,4,9],[1,29,98]]],[106,"/105",[[2,6,14],[1,29,98]]],[107,"/106",[[4,6,14],[5,4,8]]],[108,"/107",[[4,6,14],[5,4,8]]],[114,"/113",[[2,6,14],[1,29,98]]],[116,"/115",[[4,6,14],[1,29,98]]],[120,"/119",[[5,4,9],[1,29,98]]],[121,"/120",[[4,6,14],[1,29,98]]],[122,"/121",[[2,6,14],[1,29,98]]],[126,"/125",[[5,4,9],[1,29,98]]],[127,"/126",[[4,6,14],[1,29,98]]],[128,"/127",[[4,6,14],[5,4,8]]],[132,"/131",[[3,4,9],[1,29,98]]],[133,"/132",[[4,6,14],[5,4,8]]],[137,"/136",[[2,8,18],[6,5,10]]],[140,"/139",[[2,9,20],[1,25,84]]],[144,"/142",[[2,10,22],[1,21,70]]],[147,"/145",[[4,7,16],[1,34,112]]],[150,"/148",[[2,7,16],[1,34,112]]],[153,"/151",[[4,9,20],[1,25,84]]],[157,"/155",[[2,9,20],[6,4,8]]],[158,"/156",[[2,9,20],[6,4,8]]],[163,"/161",[[3,6,12],[1,25,84]]],[164,"/162",[[3,6,12],[1,25,84]]],[165,"/163",[[3,6,12],[1,25,84]]],[166,"/164",[[3,6,12],[1,25,84]]],[171,"/169",[[3,5,11],[1,29,98]]],[172,"/170",[[3,5,11],[1,29,98]]],[173,"/171",[[3,5,11],[1,29,98]]],[174,"/172",[[3,5,11],[1,29,98]]],[179,"/177",[[3,5,10],[1,34,112]]],[180,"/178",[[3,5,10],[1,34,112]]],[181,"/179",[[3,5,10],[1,34,112]]],[182,"/180",[[3,5,10],[1,34,112]]],[187,"/185",[[5,4,9],[1,34,112]]]];
const firstPath = "evidence/source/equipment/general-ssr-equipment-lv50-stats-first65.v1.json";
const second65 = [[188,"/186",[[5,4,9],[1,34,112]]],[189,"/187",[[5,4,9],[1,34,112]]],[190,"/188",[[5,4,9],[1,34,112]]],[195,"/193",[[5,5,11],[1,25,84]]],[196,"/194",[[5,5,11],[1,25,84]]],[197,"/195",[[5,5,11],[1,25,84]]],[198,"/196",[[5,5,11],[1,25,84]]],[203,"/201",[[5,6,12],[1,21,70]]],[204,"/202",[[5,6,12],[1,21,70]]],[205,"/203",[[5,6,12],[1,21,70]]],[206,"/204",[[5,6,12],[1,21,70]]],[209,"/207",[[4,7,16],[1,34,112]]],[210,"/208",[[4,9,20],[1,25,84]]],[212,"/209",[[4,9,20],[1,25,84]]],[213,"/210",[[4,9,20],[1,25,84]]],[214,"/211",[[4,9,20],[1,25,84]]],[256,"/214",[[3,4,9],[1,29,98]]],[257,"/215",[[3,4,9],[1,29,98]]],[258,"/216",[[2,6,14],[1,29,98]]],[260,"/217",[[2,6,14],[3,4,8]]],[261,"/218",[[2,6,14],[3,4,8]]],[262,"/219",[[4,6,14],[5,4,8]]],[263,"/220",[[3,4,9],[1,29,98]]],[264,"/221",[[4,6,14],[5,4,8]]],[269,"/226",[[5,6,12],[1,21,70]]],[270,"/227",[[2,6,14],[5,4,8]]],[271,"/228",[[3,6,12],[1,25,84]]],[272,"/229",[[4,7,16],[1,34,112]]],[282,"/239",[[2,9,20],[6,4,8]]],[283,"/240",[[4,9,20],[1,25,84]]],[284,"/241",[[2,7,16],[1,34,112]]],[285,"/242",[[3,4,9],[5,4,8]]],[299,"/256",[[2,9,20],[6,4,8]]],[400,"/257",[[3,5,11],[1,29,98]]],[401,"/258",[[5,5,11],[1,25,84]]],[402,"/259",[[4,6,14],[1,29,98]]],[407,"/264",[[5,4,9],[1,34,112]]],[408,"/265",[[2,7,16],[1,34,112]]],[409,"/266",[[3,6,12],[1,25,84]]],[410,"/267",[[3,5,10],[1,34,112]]],[419,"/276",[[3,5,11],[1,29,98]]],[420,"/277",[[5,6,12],[1,21,70]]],[421,"/278",[[2,6,14],[4,6,14]]],[422,"/279",[[2,10,22],[1,21,70]]],[430,"/287",[[3,6,12],[1,25,84]]],[431,"/288",[[5,6,12],[1,21,70]]],[432,"/289",[[4,9,20],[1,25,84]]],[433,"/290",[[2,6,14],[6,3,7]]],[442,"/299",[[5,5,11],[1,25,84]]],[443,"/300",[[3,5,10],[1,34,112]]],[444,"/301",[[2,8,18],[6,4,10]]],[445,"/302",[[2,6,14],[3,4,8]]],[456,"/313",[[2,9,20],[1,25,84]]],[457,"/314",[[3,6,12],[1,25,84]]],[458,"/315",[[5,6,12],[1,21,70]]],[459,"/316",[[2,6,14],[1,29,98]]],[468,"/325",[[4,9,20],[1,25,84]]],[469,"/326",[[3,5,10],[1,34,112]]],[470,"/327",[[5,6,12],[1,21,70]]],[471,"/328",[[3,4,9],[5,4,8]]],[480,"/337",[[4,6,14],[5,4,8]]],[481,"/338",[[5,6,12],[1,21,70]]],[482,"/339",[[3,5,11],[1,29,98]]],[483,"/340",[[2,7,16],[1,34,112]]],[491,"/348",[[2,7,16],[1,34,112]]]];
const secondPath = "evidence/source/equipment/general-ssr-equipment-lv50-stats-second65.v1.json";
const final63 = [[492,"/349",[[3,6,12],[1,25,84]]],[493,"/350",[[5,4,9],[1,34,112]]],[494,"/351",[[2,6,14],[3,4,8]]],[503,"/360",[[3,5,10],[1,34,112]]],[504,"/361",[[4,6,14],[1,29,98]]],[505,"/362",[[5,5,11],[1,25,84]]],[506,"/363",[[2,9,20],[6,4,8]]],[515,"/372",[[2,7,16],[1,34,112]]],[516,"/373",[[3,5,11],[1,29,98]]],[517,"/374",[[5,6,12],[1,21,70]]],[518,"/375",[[4,6,14],[1,29,98]]],[527,"/384",[[4,9,20],[1,25,84]]],[528,"/385",[[3,6,12],[1,25,84]]],[529,"/386",[[5,4,9],[1,34,112]]],[530,"/387",[[3,4,9],[1,29,98]]],[541,"/398",[[2,9,20],[6,4,8]]],[542,"/399",[[3,5,10],[1,34,112]]],[543,"/400",[[5,5,11],[1,25,84]]],[544,"/401",[[2,6,14],[3,4,8]]],[553,"/410",[[2,9,20],[1,25,84]]],[554,"/411",[[3,5,11],[1,29,98]]],[555,"/412",[[5,6,12],[1,21,70]]],[556,"/413",[[2,6,14],[4,6,14]]],[563,"/420",[[2,7,16],[1,34,112]]],[564,"/421",[[3,6,12],[1,25,84]]],[565,"/422",[[5,4,9],[1,34,112]]],[566,"/423",[[2,6,14],[1,29,98]]],[574,"/431",[[2,9,20],[6,4,8]]],[575,"/432",[[3,5,10],[1,34,112]]],[576,"/433",[[5,5,11],[1,25,84]]],[577,"/434",[[3,4,9],[5,4,8]]],[583,"/440",[[4,9,20],[1,25,84]]],[584,"/441",[[3,5,11],[1,29,98]]],[585,"/442",[[5,4,9],[1,34,112]]],[586,"/443",[[2,6,14],[4,6,14]]],[591,"/448",[[2,8,18],[6,4,10]]],[592,"/449",[[3,6,12],[1,25,84]]],[593,"/450",[[5,6,12],[1,21,70]]],[594,"/451",[[1,29,98],[4,6,14]]],[599,"/456",[[2,6,14],[3,4,8]]],[600,"/457",[[5,5,11],[1,25,84]]],[601,"/458",[[3,5,10],[1,34,112]]],[602,"/459",[[2,9,20],[1,25,84]]],[607,"/464",[[2,6,14],[4,6,14]]],[608,"/465",[[5,4,9],[1,34,112]]],[609,"/466",[[3,5,11],[1,29,98]]],[610,"/467",[[2,7,16],[1,34,112]]],[615,"/472",[[2,10,22],[1,21,70]]],[616,"/473",[[5,5,11],[1,25,84]]],[617,"/474",[[3,5,10],[1,34,112]]],[618,"/475",[[2,6,14],[4,6,14]]],[623,"/480",[[2,7,16],[1,34,112]]],[624,"/481",[[3,6,12],[1,25,84]]],[625,"/482",[[5,6,12],[1,21,70]]],[626,"/483",[[2,6,14],[4,6,14]]],[630,"/487",[[2,9,20],[1,25,84]]],[631,"/488",[[3,5,11],[1,29,98]]],[632,"/489",[[5,4,9],[1,34,112]]],[633,"/490",[[3,4,9],[5,4,8]]],[639,"/496",[[2,8,18],[6,4,10]]],[640,"/497",[[3,5,11],[1,29,98]]],[641,"/498",[[5,6,12],[1,21,70]]],[642,"/499",[[2,6,14],[4,6,14]]]];
const finalPath = "evidence/source/equipment/general-ssr-equipment-lv50-stats-final63.v1.json";
const ids = [...pilot, ...first65, ...second65, ...final63].map(([id]) => id);
const slotKeys = [1, 2].map(n => [`Property${n}_ID`, `Property${n}_Value`, `Property${n}_LevelUpValue`]);
const rawKeys = new Set(['ID', 'Rank', ...slotKeys.flat()]);
const integer = n => Number.isSafeInteger(n) && n >= 0;
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const keys = (v, names) => object(v) && Object.keys(v).length === names.length && names.every(k => Object.hasOwn(v, k));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function check(ok, reason) {
  if (!ok) throw new Error(`General SSR Equipment Lv50 validation failed: ${reason}`);
}

async function readDocument(root, file, label) {
  let bytes;
  try {
    bytes = await readFile(resolve(root, file));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    check(false, `${label} file missing`);
  }
  try {
    return { bytes, data: JSON.parse(bytes) };
  } catch {
    check(false, `${label} JSON invalid`);
  }
}

function unique(values, label) {
  const seen = new Set();
  for (const id of values) {
    check(!seen.has(id), `duplicate ${label} Equipment ID=${id}`);
    seen.add(id);
  }
}

function validateProofRow({ recordLocator, rawFields: raw }, [id, locator, expected], prefix = "") {
  check(recordLocator === locator, `${prefix}frozen physical locator mismatch for ID=${id}`);
  check(raw.Rank === 4, `${prefix}frozen Rank mismatch for ID=${id}`);
  const slots = [];
  for (const [i, fields] of slotKeys.entries()) {
    const present = fields.filter(key => Object.hasOwn(raw, key));
    const shapeError = `${prefix}frozen slot shape mismatch for ID=${id}`;
    check(present.length === (i < expected.length ? 3 : 0), shapeError);
    if (!present.length) continue;
    const [propertyId, base, growth] = fields.map(key => raw[key]);
    check(integer(propertyId) && propertyId >= 1 && propertyId <= 6 && integer(base) && integer(growth), shapeError);
    slots.push([propertyId, base, growth]);
  }
  check(equal(slots, expected), `${prefix}frozen property literal mismatch for ID=${id}`);
  return slots;
}

export function validateGeneralSsrEquipmentLv50Stats(owner, proof, nextProof, lastProof, finalProof, equipmentIdentity, approvedPublicIds) {
  check(keys(owner, ['schemaVersion', 'scope', 'level', 'records']) && owner.schemaVersion === 1
    && owner.scope === 'Internal General SSR Equipment level-50 stats complete approved cohort' && owner.level === 50
    && Array.isArray(owner.records) && owner.records.every(row =>
      keys(row, ['equipmentId', 'properties', 'provenance']) && integer(row.equipmentId)), 'owner schema mismatch');
  check(keys(proof, ['schemaVersion', 'source', 'records']) && proof.schemaVersion === 1
    && Array.isArray(proof.records) && proof.records.every(row =>
      keys(row, ['recordLocator', 'rawFields']) && object(row.rawFields) && integer(row.rawFields.ID)
      && Object.keys(row.rawFields).every(key => rawKeys.has(key))), 'proof schema mismatch');
  check(equal(proof.source, source), 'proof source pin mismatch');
  check(keys(nextProof, ['schemaVersion','source','records']) && nextProof.schemaVersion === 1 && Array.isArray(nextProof.records) && nextProof.records.every(row => keys(row,['recordLocator','rawFields']) && object(row.rawFields) && integer(row.rawFields.ID) && Object.keys(row.rawFields).every(key => rawKeys.has(key))), 'first65 proof schema mismatch');
  check(equal(nextProof.source, source), 'first65 proof source pin mismatch');

  const ownerIds = owner.records.map(row => row.equipmentId);
  unique(ownerIds, 'owner');
  for (const id of ownerIds) {
    const matches = equipmentIdentity.records.filter(row => row.id === id);
    check(matches.length === 1 && matches[0].entity === 'Equipment' && matches[0].population === 'GENERAL_SSR',
      `owner identity mismatch for ID=${id}`);
  }
  for (const id of ownerIds) check(approvedPublicIds.includes(id), `owner public eligibility mismatch for ID=${id}`);
  check(equal(ownerIds, ids), 'owner ID set or order mismatch');
  const proofIds = proof.records.map(row => row.rawFields.ID);
  unique(proofIds, 'proof');
  check(equal(proofIds, pilot.map(x => x[0])), 'proof ID set or order mismatch');
  const properties = proof.records.map((row, i) => validateProofRow(row, pilot[i]));

  for (const [i, row] of owner.records.entries()) {
    if (i === 5) {
    const nextIds = nextProof.records.map(row => row.rawFields.ID);
    unique(nextIds, 'first65 proof');
    check(equal(nextIds, first65.map(x => x[0])), 'first65 proof ID set or order mismatch');
    properties.push(...nextProof.records.map((row,i) => validateProofRow(row, first65[i], 'first65 ')));
    }
    if (i === 70) {
      check(keys(lastProof, ['schemaVersion','source','records']) && lastProof.schemaVersion === 1 && Array.isArray(lastProof.records) && lastProof.records.every(row => keys(row,['recordLocator','rawFields']) && object(row.rawFields) && integer(row.rawFields.ID) && Object.keys(row.rawFields).every(key => rawKeys.has(key))), 'second65 proof schema mismatch');
      check(equal(lastProof.source, source), 'second65 proof source pin mismatch');
      const lastIds = lastProof.records.map(row => row.rawFields.ID);
      unique(lastIds, 'second65 proof');
      check(equal(lastIds, second65.map(x => x[0])), 'second65 proof ID set or order mismatch');
      properties.push(...lastProof.records.map((row,i) => validateProofRow(row, second65[i], 'second65 ')));
    }
    if (i === 135) {
      check(keys(finalProof, ['schemaVersion','source','records']) && finalProof.schemaVersion === 1 && Array.isArray(finalProof.records) && finalProof.records.every(row => keys(row,['recordLocator','rawFields']) && object(row.rawFields) && integer(row.rawFields.ID) && Object.keys(row.rawFields).every(key => rawKeys.has(key))), 'final63 proof schema mismatch');
      check(equal(finalProof.source, source), 'final63 proof source pin mismatch');
      const finalIds = finalProof.records.map(row => row.rawFields.ID);
      unique(finalIds, 'final63 proof');
      check(equal(finalIds, final63.map(x => x[0])), 'final63 proof ID set or order mismatch');
      properties.push(...finalProof.records.map((row,i) => validateProofRow(row, final63[i], 'final63 ')));
    }
    const id = row.equipmentId;
    check(row.provenance === `${i < 5 ? proofPath : i < 70 ? firstPath : i < 135 ? secondPath : finalPath}#/records/${i < 5 ? i : i < 70 ? i - 5 : i < 135 ? i - 70 : i - 135}`, `owner proof pointer mismatch for ID=${id}`);
    const slotError = `owner property slot mismatch for ID=${id}`;
    check(Array.isArray(row.properties) && row.properties.length === properties[i].length, slotError);
    for (const [j, [propertyId, base, growth]] of properties[i].entries()) {
      const slot = row.properties[j];
      check(keys(slot, ['slot', 'propertyId', 'maxValue']) && slot.slot === j + 1 && slot.propertyId === propertyId, slotError);
      const maxValue = Math.round(base + growth * 49 / 10);
      check(integer(slot.maxValue) && slot.maxValue === maxValue, `owner level-50 value mismatch for ID=${id}`);
    }
  }
}

export async function loadAndValidateGeneralSsrEquipmentLv50Stats(root, equipmentIdentity, approvedPublicIds) {
  const owner = await readDocument(root, ownerPath, 'owner');
  const proof = await readDocument(root, proofPath, 'proof');
  const nextProof = await readDocument(root, firstPath, 'first65 proof');
  const lastProof = await readDocument(root, secondPath, 'second65 proof');
  const finalProof = await readDocument(root, finalPath, 'final63 proof');
  validateGeneralSsrEquipmentLv50Stats(owner.data, proof.data, nextProof.data, lastProof.data, finalProof.data, equipmentIdentity, approvedPublicIds);
  check(sha(proof.bytes) === 'f735228ae9c99d904868c52522df75ed31eaf45fb14f6a222c7b1ea850ae9cad', 'proof bytes mismatch');
  check(sha(nextProof.bytes) === '017b546fa5ea811885336e5285e1f442aabc8311da8aee01b3830f3bb805b2be', 'first65 proof bytes mismatch');
  const restored = {...owner.data, scope: 'Internal General SSR Equipment level-50 stats pilot', records: owner.data.records.slice(0,5)};
  check(sha(Buffer.from(JSON.stringify(restored, null, 2) + '\n')) === 'fcea814b06b0cf1c5e9322e25e1b965f0e5f9158352cac7d4823b3d15121d60a', 'pilot owner restoration mismatch');
  check(sha(lastProof.bytes) === '11538f6e6453ebeafedd775dfbd7370a59ad90c541e342cdd8b1cd59b63ac636', 'second65 proof bytes mismatch');
  const restored70 = {...owner.data, scope: 'Internal General SSR Equipment level-50 stats pilot and first batch', records: owner.data.records.slice(0,70)};
  check(sha(Buffer.from(JSON.stringify(restored70, null, 2) + '\n')) === 'aa4c944964d134f815fa914dfd87631c126e16fa30310c0ac941631c6e3964e0', 'first65 owner restoration mismatch');
  check(sha(finalProof.bytes) === 'a616bdd3ccd36b163fcc95f8f84c334a8c91a448a884280391cdb89740d2f997', 'final63 proof bytes mismatch');
  const restored135 = {...owner.data, scope: 'Internal General SSR Equipment level-50 stats pilot and two batches', records: owner.data.records.slice(0,135)};
  check(sha(Buffer.from(JSON.stringify(restored135, null, 2) + '\n')) === '9dedb611b42ba857ca8a8e095fd0414633262f2c0b8bb9ea7050ad709278e1da', 'second65 owner restoration mismatch');
  check(sha(owner.bytes) === 'ba4a2ac718c868d58603cb635b03122c2e81eee5684247c5abb599fdf850169d', 'owner bytes mismatch');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const { approvedPublicIds } = await loadAndValidateGeneralSsrPublication();
    const identity = JSON.parse(await readFile('canonical/general-ssr-equipment.v1.json'));
    await loadAndValidateGeneralSsrEquipmentLv50Stats(process.cwd(), identity, approvedPublicIds);
    console.log(`General SSR Equipment Lv50: PASS (${ids.length} records)`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
