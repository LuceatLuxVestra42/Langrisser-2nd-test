import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual as equal } from 'node:util';
import { validateExclusiveEquipmentIdentity } from './validate-exclusive-equipment-identity.mjs';

const ownerPath = 'canonical/exclusive-equipment-lv50-stats.v1.json';
const proofPath = 'evidence/source/equipment/exclusive-equipment-lv50-stats-pilot5.v1.json';
const scope = 'Internal Exclusive Equipment level-50 numeric stats pilot';
const firstScope = 'Internal Exclusive Equipment level-50 numeric stats pilot and first batch';
const firstPath = 'evidence/source/equipment/exclusive-equipment-lv50-stats-first65.v1.json';
const first = [[277, "/234"], [278, "/235"], [279, "/236"], [280, "/237"], [281, "/238"], [286, "/243"], [287, "/244"], [292, "/249"], [293, "/250"], [294, "/251"], [295, "/252"], [296, "/253"], [297, "/254"], [298, "/255"], [403, "/260"], [404, "/261"], [405, "/262"], [406, "/263"], [411, "/268"], [412, "/269"], [413, "/270"], [414, "/271"], [415, "/272"], [416, "/273"], [417, "/274"], [418, "/275"], [423, "/280"], [424, "/281"], [425, "/282"], [426, "/283"], [427, "/284"], [428, "/285"], [429, "/286"], [434, "/291"], [435, "/292"], [436, "/293"], [437, "/294"], [438, "/295"], [439, "/296"], [440, "/297"], [441, "/298"], [446, "/303"], [447, "/304"], [448, "/305"], [449, "/306"], [450, "/307"], [451, "/308"], [452, "/309"], [453, "/310"], [454, "/311"], [455, "/312"], [460, "/317"], [461, "/318"], [462, "/319"], [463, "/320"], [464, "/321"], [465, "/322"], [466, "/323"], [467, "/324"], [472, "/329"], [473, "/330"], [474, "/331"], [475, "/332"], [476, "/333"], [477, "/334"]];
const secondScope = 'Internal Exclusive Equipment level-50 numeric stats pilot and two batches';
const secondPath = 'evidence/source/equipment/exclusive-equipment-lv50-stats-second65.v1.json';
const second = [[478, "/335"], [479, "/336"], [484, "/341"], [485, "/342"], [486, "/343"], [487, "/344"], [488, "/345"], [489, "/346"], [490, "/347"], [495, "/352"], [496, "/353"], [497, "/354"], [498, "/355"], [499, "/356"], [500, "/357"], [501, "/358"], [502, "/359"], [507, "/364"], [508, "/365"], [509, "/366"], [510, "/367"], [511, "/368"], [512, "/369"], [513, "/370"], [514, "/371"], [519, "/376"], [520, "/377"], [521, "/378"], [522, "/379"], [523, "/380"], [524, "/381"], [525, "/382"], [526, "/383"], [531, "/388"], [532, "/389"], [533, "/390"], [534, "/391"], [535, "/392"], [536, "/393"], [537, "/394"], [538, "/395"], [539, "/396"], [540, "/397"], [545, "/402"], [546, "/403"], [547, "/404"], [548, "/405"], [549, "/406"], [550, "/407"], [551, "/408"], [552, "/409"], [557, "/414"], [558, "/415"], [559, "/416"], [560, "/417"], [561, "/418"], [562, "/419"], [567, "/424"], [568, "/425"], [569, "/426"], [570, "/427"], [571, "/428"], [572, "/429"], [573, "/430"], [578, "/435"]];
const finalScope = 'Internal Exclusive Equipment level-50 numeric stats complete approved cohort';
const finalPath = 'evidence/source/equipment/exclusive-equipment-lv50-stats-final32.v1.json';
const finalRows = [[579, "/436"], [580, "/437"], [581, "/438"], [582, "/439"], [587, "/444"], [588, "/445"], [589, "/446"], [590, "/447"], [595, "/452"], [596, "/453"], [597, "/454"], [598, "/455"], [603, "/460"], [604, "/461"], [605, "/462"], [606, "/463"], [611, "/468"], [612, "/469"], [613, "/470"], [614, "/471"], [619, "/476"], [620, "/477"], [621, "/478"], [622, "/479"], [627, "/484"], [628, "/485"], [629, "/486"], [634, "/491"], [635, "/492"], [636, "/493"], [637, "/494"], [643, "/500"]];
const sources = {
  equipment: {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    ref: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
    path: 'data/configdata/ConfigDataEquipmentInfo.json',
    bytes: 1343806,
    sha256: 'b4e4a27c68a7038c1b282140b82a634c9d18c348f79b9e6d411840c7ffe54e70',
    gitBlob: '353c4f00b44a2ba0f8eb32dd03a76c3224635d04'
  },
  consumer: {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    ref: '7318905d9bc95f058b9599823a199f54793ebe26',
    path: 'data/generated/equipment_stage3_5_exclusive_consumer.json',
    bytes: 685033,
    sha256: 'a10c2a7e1c4f5ff5d4d15d6a2526bcf72216ca508c6ae8f5735217063278b56a',
    gitBlob: '014885f23a507f6c0171172290f010a351e015c5'
  },
  formula: {
    repository: 'LuceatLuxVestra42/langrisser-future-guide',
    ref: '7318905d9bc95f058b9599823a199f54793ebe26',
    path: 'scripts/build-equipment-stage2-4-stats.mjs',
    bytes: 3266,
    sha256: '9554947a60659405d4ec0d4d7622a81cb421b4e0c02f01767f829f9d8c6d7589',
    gitBlob: '1497d9f37d5299ad7019c7c50e2cdc6661ed58b4'
  }
};
// The two identical stat pairs on 273 and 638 still have distinct physical rows.
const pilot = [[273, '/230'], [638, '/495'], [274, '/231'], [275, '/232'], [276, '/233']];
const ids = pilot.map(([id]) => id);
const rawKeys = ['ID', 'Rank', 'Property1_ID', 'Property1_Value', 'Property1_LevelUpValue',
  'Property2_ID', 'Property2_Value', 'Property2_LevelUpValue'];
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const exactKeys = (value, keys) => value !== null && typeof value === 'object' &&
  !Array.isArray(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
function check(ok, reason) {
  if (!ok) throw new Error('Exclusive Equipment Lv50 stats validation failed: ' + reason);
}

async function load(path, role) {
  let bytes;
  try {
    bytes = await readFile(path);
  } catch (error) {
    check(error.code !== 'ENOENT', role + ' file missing');
    throw error;
  }
  try {
    return { bytes, data: JSON.parse(bytes.toString('utf8')) };
  } catch (error) {
    check(!(error instanceof SyntaxError), role + ' JSON invalid');
    throw error;
  }
}

function unique(values, role) {
  const seen = new Set();
  for (const id of values) {
    check(!seen.has(id), 'duplicate ' + role + ' Equipment ID=' + id);
    seen.add(id);
  }
}

function validatePilot(owner, proof, approved) {
  check(exactKeys(owner, ['schemaVersion', 'scope', 'level', 'records']) &&
    owner.schemaVersion === 1 && owner.scope === scope && owner.level === 50 &&
    Array.isArray(owner.records) && owner.records.every(row =>
      exactKeys(row, ['equipmentId', 'properties', 'provenance']) && Number.isSafeInteger(row.equipmentId) &&
      Array.isArray(row.properties) && row.properties.length === 2 &&
      row.properties.every(property => exactKeys(property, ['slot', 'propertyId', 'maxValue']))),
  'owner schema mismatch');
  check(exactKeys(proof, ['schemaVersion', 'sources', 'records']) && proof.schemaVersion === 1 &&
    Array.isArray(proof.records) && proof.records.every(row =>
      exactKeys(row, ['recordLocator', 'rawFields']) && exactKeys(row.rawFields, rawKeys) &&
      Number.isSafeInteger(row.rawFields.ID)), 'proof schema mismatch');
  check(equal(proof.sources, sources), 'proof source pin mismatch');

  const ownerIds = owner.records.map(row => row.equipmentId);
  unique(ownerIds, 'owner');
  for (const id of ownerIds) check(approved.has(id), 'owner Equipment ID is not approved Exclusive Equipment: ' + id);
  check(equal(ownerIds, ids), 'owner ID set or order mismatch');
  const proofIds = proof.records.map(row => row.rawFields.ID);
  unique(proofIds, 'proof');
  check(equal(proofIds, ids), 'proof Equipment ID set or order mismatch');

  for (const [i, [id, locator]] of pilot.entries()) {
    const { recordLocator, rawFields } = proof.records[i];
    check(recordLocator === locator, 'equipment physical locator mismatch for ID=' + id);
    check(rawFields.Rank === 4, 'equipment Rank mismatch for ID=' + id);
    check(rawKeys.every(key => Number.isSafeInteger(rawFields[key]) && rawFields[key] >= 0),
      'equipment raw integer mismatch for ID=' + id);
  }
  // Frozen ordered raw projection, independent of the submitted values and their derived totals.
  check(sha256(JSON.stringify(proof.records)) === '360ac9bc4e3ba7167fbdec7d6a541279efadd8f1e632ed51bd3dd2941921b0ab',
    'proof ordered raw projection digest mismatch');
  for (const [i, row] of owner.records.entries()) {
    const raw = proof.records[i].rawFields;
    const properties = [1, 2].map(slot => {
      const key = 'Property' + slot;
      return {
        slot,
        propertyId: raw[key + '_ID'],
        maxValue: Math.round(raw[key + '_Value'] + raw[key + '_LevelUpValue'] * 49 / 10)
      };
    });
    check(equal(row.properties, properties), 'owner typed Lv50 stats mismatch for ID=' + row.equipmentId);
    check(row.provenance === proofPath + '#/records/' + i, 'owner proof pointer mismatch for ID=' + row.equipmentId);
  }
}

export async function loadAndValidateExclusiveEquipmentLv50Stats(root) {
  const canonical = JSON.parse(await readFile(resolve(root, 'canonical/exclusive-equipment.v1.json'), 'utf8'));
  const evidenceText = await readFile(resolve(root, 'evidence/exclusive-equipment-identity.v1.json'), 'utf8');
  validateExclusiveEquipmentIdentity({ canonical, evidence: JSON.parse(evidenceText), evidenceText });
  const owner = await load(resolve(root, ownerPath), 'owner');
  const proof = await load(resolve(root, proofPath), 'proof');
  const approved = new Set(canonical.records.map(row => row.equipmentId));
  const entire = owner.data;
  const isFinal = entire && !Array.isArray(entire) && entire.scope===finalScope;
  const whole = isFinal ? {...entire,scope:secondScope,records:Array.isArray(entire.records)?entire.records.slice(0,135):entire.records} : entire;
  const isSecond = whole && !Array.isArray(whole) && whole.scope === secondScope;
  const full = isSecond ? {...whole, scope:firstScope, records:Array.isArray(whole.records) ? whole.records.slice(0,70) : whole.records} : whole;
  const isFirst = full && !Array.isArray(full) && full.scope === firstScope;
  const previous = isFirst ? { ...full, scope, records: Array.isArray(full.records) ? full.records.slice(0, 5) : full.records } : full;
  validatePilot(previous, proof.data, approved);
  check(sha256(proof.bytes) === 'dd7ef6215fa024dd52c8a0ce71e745f15957ae86928091e91f0b8f3169fe5a67', 'proof bytes mismatch');
  const restored = isFirst ? Buffer.from(JSON.stringify(previous, null, 2) + '\n') : owner.bytes;
  check(sha256(restored) === 'f261a93b429287d1ec89c1c4e0c1f1ed926d9205cf80ba1438f3c9461b3060d3', isFirst ? 'owner restore bytes mismatch' : 'owner bytes mismatch');
  check(isFirst, 'first65 owner scope mismatch');
  check(Array.isArray(full.records), 'first65 owner schema mismatch');
  const next = await load(resolve(root, firstPath), 'first65 proof');
  const suffix = full.records.slice(5);
  check(suffix.every(row => exactKeys(row, ['equipmentId','properties','provenance']) && Number.isSafeInteger(row.equipmentId) && Array.isArray(row.properties) && row.properties.length === 2 && row.properties.every(x => exactKeys(x,['slot','propertyId','maxValue']))), 'first65 owner schema mismatch');
  check(exactKeys(next.data,['schemaVersion','sources','records']) && next.data.schemaVersion===1 && Array.isArray(next.data.records) && next.data.records.every(row=>exactKeys(row,['recordLocator','rawFields']) && exactKeys(row.rawFields,rawKeys) && Number.isSafeInteger(row.rawFields.ID)), 'first65 proof schema mismatch');
  check(equal(next.data.sources,sources),'first65 proof source pin mismatch');
  const ownerIds=full.records.map(x=>x.equipmentId); unique(ownerIds,'owner');
  for (const id of ownerIds) check(approved.has(id),'owner Equipment ID is not approved Exclusive Equipment: '+id);
  check(equal(suffix.map(x=>x.equipmentId),first.map(x=>x[0])),'first65 owner ID set or order mismatch');
  const proofIds=next.data.records.map(x=>x.rawFields.ID); unique(proofIds,'first65 proof');
  check(equal(proofIds,first.map(x=>x[0])),'first65 proof Equipment ID set or order mismatch');
  for (const [i,[id,loc]] of first.entries()) {
    const row=next.data.records[i]; check(row.recordLocator===loc,'first65 equipment physical locator mismatch for ID='+id);
    check(row.rawFields.Rank===4,'first65 equipment Rank mismatch for ID='+id);
    check(rawKeys.every(k=>Number.isSafeInteger(row.rawFields[k]) && row.rawFields[k]>=0),'first65 equipment raw integer mismatch for ID='+id);
  }
  check(sha256(JSON.stringify(next.data.records))==='c14f4dc112e8da413fc09d712647d1765a1f18ab3a261f3312f982161547be7e','first65 proof ordered raw projection digest mismatch');
  for (const [i,row] of suffix.entries()) {
    const raw=next.data.records[i].rawFields;
    const expected=[1,2].map(slot=>({slot,propertyId:raw['Property'+slot+'_ID'],maxValue:Math.round(raw['Property'+slot+'_Value']+raw['Property'+slot+'_LevelUpValue']*49/10)}));
    check(equal(row.properties,expected),'first65 owner typed Lv50 stats mismatch for ID='+row.equipmentId);
    check(row.provenance===firstPath+'#/records/'+i,'first65 owner proof pointer mismatch for ID='+row.equipmentId);
  }
  check(sha256(next.bytes)==='d9ceb0146f00c9e5c1e3aaf6b386453a2b672cdc2703ff222f8c1f2a434b1349','first65 proof bytes mismatch');
  const restored70=isSecond ? Buffer.from(JSON.stringify(full,null,2)+'\n') : owner.bytes;
  check(sha256(restored70)==='3f0d38e9566acb199f7fed8ff70bb61609fea1c6edc4c55d931f10f72f94eadf',isSecond ? 'first65 owner restore bytes mismatch' : 'owner bytes mismatch');
  check(isSecond,'second65 owner scope mismatch');
  check(Array.isArray(whole.records),'second65 owner schema mismatch');
  const last=await load(resolve(root,secondPath),'second65 proof');
  const tail=whole.records.slice(70);
  check(tail.every(row=>exactKeys(row,['equipmentId','properties','provenance']) && Number.isSafeInteger(row.equipmentId) && Array.isArray(row.properties) && row.properties.length===2 && row.properties.every(x=>exactKeys(x,['slot','propertyId','maxValue']))),'second65 owner schema mismatch');
  check(exactKeys(last.data,['schemaVersion','sources','records']) && last.data.schemaVersion===1 && Array.isArray(last.data.records) && last.data.records.every(row=>exactKeys(row,['recordLocator','rawFields']) && exactKeys(row.rawFields,rawKeys) && Number.isSafeInteger(row.rawFields.ID)),'second65 proof schema mismatch');
  check(equal(last.data.sources,sources),'second65 proof source pin mismatch');
  const all=whole.records.map(x=>x.equipmentId);unique(all,'owner');for(const id of all)check(approved.has(id),'owner Equipment ID is not approved Exclusive Equipment: '+id);
  check(equal(tail.map(x=>x.equipmentId),second.map(x=>x[0])),'second65 owner ID set or order mismatch');
  const proofIds2=last.data.records.map(x=>x.rawFields.ID);unique(proofIds2,'second65 proof');check(equal(proofIds2,second.map(x=>x[0])),'second65 proof Equipment ID set or order mismatch');
  for(const [i,[id,loc]] of second.entries()) {const row=last.data.records[i];check(row.recordLocator===loc,'second65 equipment physical locator mismatch for ID='+id);check(row.rawFields.Rank===4,'second65 equipment Rank mismatch for ID='+id);check(rawKeys.every(k=>Number.isSafeInteger(row.rawFields[k])&&row.rawFields[k]>=0),'second65 equipment raw integer mismatch for ID='+id)}
  check(sha256(JSON.stringify(last.data.records))==='43082a573763623d237d88ca3e4350c8007a8d00c545649bb4538201704d6719','second65 proof ordered raw projection digest mismatch');
  for(const [i,row] of tail.entries()){const raw=last.data.records[i].rawFields;const expected=[1,2].map(slot=>({slot,propertyId:raw['Property'+slot+'_ID'],maxValue:Math.round(raw['Property'+slot+'_Value']+raw['Property'+slot+'_LevelUpValue']*49/10)}));check(equal(row.properties,expected),'second65 owner typed Lv50 stats mismatch for ID='+row.equipmentId);check(row.provenance===secondPath+'#/records/'+i,'second65 owner proof pointer mismatch for ID='+row.equipmentId)}
  check(sha256(last.bytes)==='1623214b07957a2adb05adbb152c91b18ad3375c3baa3c0d4875d7f51f592e41','second65 proof bytes mismatch');
  const restored135=isFinal ? Buffer.from(JSON.stringify(whole,null,2)+'\n') : owner.bytes;
  check(sha256(restored135)==='995baa417743ce0246385f4151d2e857c0f69676f52e5d754e6429d6907181d2',isFinal?'second65 owner restore bytes mismatch':'owner bytes mismatch');
  check(isFinal,'final32 owner scope mismatch');
  check(Array.isArray(entire.records),'final32 owner schema mismatch');
  const end=await load(resolve(root,finalPath),'final32 proof');
  const finalSuffix=entire.records.slice(135);
  check(finalSuffix.every(row=>exactKeys(row,['equipmentId','properties','provenance'])&&Number.isSafeInteger(row.equipmentId)&&Array.isArray(row.properties)&&row.properties.length===2&&row.properties.every(x=>exactKeys(x,['slot','propertyId','maxValue']))),'final32 owner schema mismatch');
  check(exactKeys(end.data,['schemaVersion','sources','records'])&&end.data.schemaVersion===1&&Array.isArray(end.data.records)&&end.data.records.every(row=>exactKeys(row,['recordLocator','rawFields'])&&exactKeys(row.rawFields,rawKeys)&&Number.isSafeInteger(row.rawFields.ID)),'final32 proof schema mismatch');
  check(equal(end.data.sources,sources),'final32 proof source pin mismatch');
  check(finalSuffix.length===32,'final32 owner row count mismatch');
  const allFinal=entire.records.map(x=>x.equipmentId);unique(allFinal,'owner');for(const id of allFinal)check(approved.has(id),'owner Equipment ID is not approved Exclusive Equipment: '+id);
  check(equal(finalSuffix.map(x=>x.equipmentId),finalRows.map(x=>x[0])),'final32 owner ID set or order mismatch');
  check(allFinal.length===approved.size && allFinal.every(id=>approved.has(id)),'final32 owner approved Equipment ID set mismatch');
  const finalIds=end.data.records.map(x=>x.rawFields.ID);unique(finalIds,'final32 proof');check(equal(finalIds,finalRows.map(x=>x[0])),'final32 proof Equipment ID set or order mismatch');
  for(const [i,[id,loc]] of finalRows.entries()){const row=end.data.records[i];check(row.recordLocator===loc,'final32 equipment physical locator mismatch for ID='+id);check(row.rawFields.Rank===4,'final32 equipment Rank mismatch for ID='+id);check(rawKeys.every(k=>Number.isSafeInteger(row.rawFields[k])&&row.rawFields[k]>=0),'final32 equipment raw integer mismatch for ID='+id)}
  check(sha256(JSON.stringify(end.data.records))==='f364a8eae555b72d86eda3ea40470b16c21a2184ed3e04bb87416bf2ffd8d2c3','final32 proof ordered raw projection digest mismatch');
  for(const [i,row] of finalSuffix.entries()){const raw=end.data.records[i].rawFields;const expected=[1,2].map(slot=>({slot,propertyId:raw['Property'+slot+'_ID'],maxValue:Math.round(raw['Property'+slot+'_Value']+raw['Property'+slot+'_LevelUpValue']*49/10)}));check(equal(row.properties,expected),'final32 owner typed Lv50 stats mismatch for ID='+row.equipmentId);check(row.provenance===finalPath+'#/records/'+i,'final32 owner proof pointer mismatch for ID='+row.equipmentId)}
  check(sha256(end.bytes)==='a800fb881dd5f7456bd6987a34850aa24ef00b7e7877e5f716fe8ac8b2554062','final32 proof bytes mismatch');
  check(sha256(owner.bytes)==='1ab7dc69a08eb7caa3a45812b08d919113ab786c7e6684843fe8d4a0ca771640','owner bytes mismatch');return entire.records;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const records = await loadAndValidateExclusiveEquipmentLv50Stats(process.cwd());
    const count = records.reduce((sum, row) => sum + row.properties.length, 0);
    process.stdout.write('Exclusive Equipment Lv50 stats: PASS (' + records.length + ' records; ' + count + ' properties)\n');
  } catch (error) {
    process.stderr.write(error.message + '\n');
    process.exitCode = 1;
  }
}
