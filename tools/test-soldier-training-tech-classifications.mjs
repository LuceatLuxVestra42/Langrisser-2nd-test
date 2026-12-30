import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  parseClassificationEvidence,
  parseFollowupClassificationEvidence,
  parseCrossArmyClassificationEvidence,
  validateTrainingTechClassificationAdmission,
  parseResidualClassificationEvidence,
  validateTrainingTechClassificationFullAdmission,
  parsePassiveClassificationEvidence,
  validateTrainingTechClassificationPassivePilot,
  parsePassiveFollowupClassificationEvidence,
  validateTrainingTechClassificationPassiveFollowup,
  parseSpecificClassificationEvidence,
  validateTrainingTechClassificationSpecificPilot,
  parseSpecificFollowupClassificationEvidence,
  validateTrainingTechClassificationSpecificFollowup,
  parseGrowthClassificationEvidence,
  parseGrowthFollowupClassificationEvidence,
  parseGrowthFinalClassificationEvidence,
  validateTrainingTechClassificationGrowthFinal,
  validateTrainingTechClassificationGrowthFollowup,
  validateTrainingTechClassificationGrowthPilot,
  validateTrainingTechClassificationCohorts,
  validateTrainingTechClassifications,
} from './validate-soldier-training-tech-classifications.mjs';

const load = path => readFileSync(new URL(`../${path}`, import.meta.url));
const withGrowthFinal = JSON.parse(load('canonical/soldier-training-tech-classifications.v1.json'));
const withGrowthFollowup = { ...withGrowthFinal, records: withGrowthFinal.records.slice(0, 227) };
const withGrowth = { ...withGrowthFollowup, records: withGrowthFollowup.records.slice(0, 162) };
const withSpecificFollowup = { ...withGrowth, records: withGrowth.records.slice(0, 157) };
const withSpecific = { ...withSpecificFollowup, records: withSpecificFollowup.records.slice(0, 135) };
const withPassiveFollowup = { ...withSpecific, records: withSpecific.records.slice(0, 130) };
const withPassive = { ...withPassiveFollowup, records: withPassiveFollowup.records.slice(0, 89) };
const full = { ...withPassive, records: withPassive.records.slice(0, 84) };
const admitted = { ...full, records: full.records.slice(0, 19) };
const all = { ...admitted, records: admitted.records.slice(0, 14) };
const owner = { ...all, records: all.records.slice(0, 5) };
const proofBytes = load('evidence/source/configdata/soldier-training-tech-classification-lancer-stat-pilot5.v1.json');
const proof = parseClassificationEvidence(proofBytes);
assert.deepEqual(Buffer.from(JSON.stringify(proof) + "\n"), proofBytes, "classification proof canonical fixture encoding");
validateTrainingTechClassifications(owner, proof);

const invalidOwners = [
  ['exposed public scope', data => { data.scope = 'PUBLIC'; }, /classification owner scope/],
  ['duplicate admission', data => { data.records[1].techId = 201; }, /classification admission ordered IDs/],
  ['missing admission', data => { data.records.pop(); }, /classification admission ordered IDs/],
  ['unapproved admission', data => { data.records[4].techId = 210; }, /classification admission ordered IDs/],
  ['reordered admission', data => { data.records.reverse(); }, /classification admission ordered IDs/],
  ['wrong Army', data => { data.records[0].armyIds = [2]; }, /classification owner Army/],
  ['wrong classification', data => { data.records[0].classification = 'COMMON_PASSIVE'; }, /classification owner label/],
  ['crossed provenance', data => { data.records[0].provenance = data.records[1].provenance; }, /classification source link/],
  ['inferred tier', data => { data.records[0].tier = 'T3'; }, /classification record fields/],
  ['unapproved display name', data => { data.records[0].name = 'test'; }, /classification record fields/],
];
for (const [label, alter, expected] of invalidOwners) {
  const candidate = structuredClone(owner);
  alter(candidate);
  assert.throws(() => validateTrainingTechClassifications(candidate, proof), expected, label);
}

const alteredProofs = [
  ['source-row change', data => { data.records[0].sourceRow += 1; }],
  ['TechType change', data => { data.records[0].techType = 0; }],
  ['Army change', data => { data.records[0].armyIds = [2]; }],
  ['class change', data => { data.records[0].label = 'COMMON_PASSIVE'; }],
  ['level-reference reordering', data => { data.records[0].levelRefs.reverse(); }],
  ['crossed level locator', data => { data.records[0].levelRefs[0].rawRow += 1; }],
  ['duplicated level reference', data => { data.records[0].levelRefs[1] = data.records[0].levelRefs[0]; }],
  ['source-blob replacement', data => { data.source[0].gitBlob = '0'.repeat(40); }],
];
for (const [label, alter] of alteredProofs) {
  const candidate = structuredClone(proof);
  alter(candidate);
  assert.throws(() => parseClassificationEvidence(Buffer.from(JSON.stringify(candidate) + '\n')),
    /classification evidence digest/, label);
}

const followupBytes = load('evidence/source/configdata/soldier-training-tech-classification-lancer-stat-followup9.v1.json');
const followup = parseFollowupClassificationEvidence(followupBytes);
assert.deepEqual(Buffer.from(JSON.stringify(followup) + '\n'), followupBytes);
validateTrainingTechClassificationCohorts(all, proof, followup);

for (const [index, id] of [[5, 201], [5, 101], [13, 228]]) {
  const modified = structuredClone(all);
  modified.records[index].techId = id;
  assert.throws(() => validateTrainingTechClassificationCohorts(modified, proof, followup),
    /classification admission complete ordered IDs/);
}
const wrongArmy = structuredClone(all);
wrongArmy.records[5].armyIds = [2];
assert.throws(() => validateTrainingTechClassificationCohorts(wrongArmy, proof, followup),
  /classification owner Army/);
const crossed = structuredClone(all);
crossed.records[5].provenance = crossed.records[0].provenance;
assert.throws(() => validateTrainingTechClassificationCohorts(crossed, proof, followup),
  /classification source link/);
const reordered = structuredClone(followup);
reordered.records[0].levelRefs.reverse();
assert.throws(() => parseFollowupClassificationEvidence(Buffer.from(JSON.stringify(reordered) + '\n')),
  /classification evidence digest/);
assert.throws(() => parseFollowupClassificationEvidence(proofBytes), /classification evidence digest/);

const crossArmyBytes = load('evidence/source/configdata/soldier-training-tech-classification-cross-army-common-stat-pilot5.v1.json');
const crossArmy = parseCrossArmyClassificationEvidence(crossArmyBytes);
assert.deepEqual(Buffer.from(JSON.stringify(crossArmy) + '\n'), crossArmyBytes);
validateTrainingTechClassificationAdmission(admitted, proof, followup, crossArmy);

const crossArmyBoundaryCases = [
  [14, [3], 'swap to another admitted cohort'],
  [16, [5, 4], 'reverse a two-Army cohort'],
  [17, [6, 6], 'duplicate an Army'],
  [18, [7, 8, 9], 'sort a three-Army cohort'],
  [18, [8, 9, 11], 'foreign Army in a cohort'],
];
for (const [index, army, label] of crossArmyBoundaryCases) {
  const alteredOwner = structuredClone(admitted);
  alteredOwner.records[index].armyIds = army;
  assert.throws(() => validateTrainingTechClassificationAdmission(alteredOwner, proof, followup, crossArmy),
    /classification owner Army/, label);
  const alteredSource = structuredClone(crossArmy);
  alteredSource.records[index - 14].armyIds = army;
  assert.throws(() => validateTrainingTechClassificationAdmission(alteredOwner, proof, followup, alteredSource),
    /classification proof Army/, label);
}
const duplicateTech = structuredClone(admitted);
duplicateTech.records[14].techId = duplicateTech.records[15].techId;
assert.throws(() => validateTrainingTechClassificationAdmission(duplicateTech, proof, followup, crossArmy),
  /classification admission complete ordered IDs/);
const wrongProvenance = structuredClone(admitted);
wrongProvenance.records[14].provenance = wrongProvenance.records[13].provenance;
assert.throws(() => validateTrainingTechClassificationAdmission(wrongProvenance, proof, followup, crossArmy),
  /classification source link/);
const swappedLevels = structuredClone(crossArmy);
swappedLevels.records[0].levelRefs.reverse();
assert.throws(() => parseCrossArmyClassificationEvidence(Buffer.from(JSON.stringify(swappedLevels) + '\n')),
  /classification evidence digest/);
assert.throws(() => parseCrossArmyClassificationEvidence(followupBytes), /classification evidence digest/);
const residualBytes = load('evidence/source/configdata/soldier-training-tech-classification-cross-army-common-stat-residual65.v1.json');
const residual = parseResidualClassificationEvidence(residualBytes);
assert.deepEqual(Buffer.from(JSON.stringify(residual) + '\n'), residualBytes);
validateTrainingTechClassificationFullAdmission(full, proof, followup, crossArmy, residual);

const firstResidual = admitted.records.length;
for (const [label, alter, diagnostic] of [
  ['missing residual ID', records => { records.pop(); }, /classification full admission complete ordered IDs/],
  ['duplicate earlier ID', records => { records[firstResidual].techId = 101; }, /classification full admission complete ordered IDs/],
  ['unapproved replacement', records => { records[firstResidual].techId = 99999; }, /classification full admission complete ordered IDs/],
  ['wrong Army', records => { records[firstResidual].armyIds = [3]; }, /classification owner Army/],
  ['wrong proof link', records => { records[firstResidual].provenance = records[14].provenance; }, /classification source link/],
]) {
  const candidate = structuredClone(full);
  alter(candidate.records);
  assert.throws(() => validateTrainingTechClassificationFullAdmission(candidate, proof, followup, crossArmy, residual),
    diagnostic, label);
}

const reorderedArmy = structuredClone(residual);
const multiArmy = reorderedArmy.records.find(record => record.armyIds.length === 3);
multiArmy.armyIds.reverse();
assert.throws(() => validateTrainingTechClassificationFullAdmission(full, proof, followup, crossArmy, reorderedArmy),
  /classification proof Army/);
for (const [label, change] of [
  ['reordered FKs', refs => { refs.reverse(); }],
  ['crossed physical index', refs => { refs[0].rawRow += 1; }],
  ['duplicate FK', refs => { refs[1] = refs[0]; }],
]) {
  const altered = structuredClone(residual);
  change(altered.records[0].levelRefs);
  assert.throws(() => parseResidualClassificationEvidence(Buffer.from(JSON.stringify(altered) + '\n')),
    /classification evidence digest/, label);
}
assert.throws(() => parseResidualClassificationEvidence(crossArmyBytes), /classification evidence digest/);
const passiveBytes = load('evidence/source/configdata/soldier-training-tech-classification-common-passive-pilot5.v1.json');
const passive = parsePassiveClassificationEvidence(passiveBytes);
assert.deepEqual(Buffer.from(JSON.stringify(passive) + '\n'), passiveBytes);
validateTrainingTechClassificationPassivePilot(withPassive, proof, followup, crossArmy, residual, passive);

for (const [name, change, diagnostic] of [
  ['wrong source class', rows => { rows[0].label = 'COMMON_STAT'; }, /classification proof label/],
  ['wrong raw class number', rows => { rows[0].techType = 1; }, /classification proof TechType/],
  ['crossed physical tech row', rows => { rows[0].sourceRow = rows[1].sourceRow; }, /classification passive physical Tech row/],
  ['missing ordered FK', rows => { rows[0].levelRefs.pop(); }, /classification passive ordered physical FK/],
  ['reversed FK order', rows => { rows[0].levelRefs.reverse(); }, /classification passive ordered physical FK/],
  ['same FK id but wrong physical row', rows => { rows[0].levelRefs[0].rawRow++; }, /classification passive ordered physical FK/],
  ['duplicate FK', rows => { rows[0].levelRefs[1] = rows[0].levelRefs[0]; }, /classification passive ordered physical FK/],
  ['different selected tech FK', rows => { rows[0].levelRefs[0] = rows[1].levelRefs[0]; }, /classification passive ordered physical FK/],
  ['unadmitted effect', rows => { rows[0].effect = {}; }, /classification passive proof fields/],
]) {
  const candidate = structuredClone(passive);
  change(candidate.records);
  assert.throws(() => validateTrainingTechClassificationPassivePilot(withPassive, proof, followup, crossArmy, residual, candidate),
    diagnostic, name);
}
const wrongOwnerClass = structuredClone(withPassive);
wrongOwnerClass.records[84].classification = 'COMMON_STAT';
assert.throws(() => validateTrainingTechClassificationPassivePilot(wrongOwnerClass, proof, followup, crossArmy, residual, passive),
  /classification owner label/);
const duplicateOwnerId = structuredClone(withPassive);
duplicateOwnerId.records[84].techId = duplicateOwnerId.records[83].techId;
assert.throws(() => validateTrainingTechClassificationPassivePilot(duplicateOwnerId, proof, followup, crossArmy, residual, passive),
  /classification passive admission complete ordered IDs/);
assert.throws(() => parsePassiveClassificationEvidence(residualBytes), /classification evidence digest/);
const passiveFollowupBytes = load('evidence/source/configdata/soldier-training-tech-classification-common-passive-followup41.v1.json');
const passiveFollowup = parsePassiveFollowupClassificationEvidence(passiveFollowupBytes);
assert.deepEqual(Buffer.from(JSON.stringify(passiveFollowup) + '\n'), passiveFollowupBytes);
validateTrainingTechClassificationPassiveFollowup(withPassiveFollowup, proof, followup, crossArmy, residual, passive, passiveFollowup);

for (const [name, change, diagnostic] of [
  ['wrong new TechType', rows => { rows[0].techType = 1; }, /classification proof TechType/],
  ['wrong new class', rows => { rows[0].label = 'COMMON_STAT'; }, /classification proof label/],
  ['wrong new Army', rows => { rows[0].armyIds = [999]; }, /classification proof Army/],
  ['wrong physical Tech row', rows => { rows[0].sourceRow = rows[1].sourceRow; }, /classification passive physical Tech row/],
  ['reordered new FK', rows => { rows[0].levelRefs.reverse(); }, /classification passive ordered physical FK/],
  ['altered new FK locator', rows => { rows[0].levelRefs[0].rawRow++; }, /classification passive ordered physical FK/],
  ['duplicate new FK', rows => { rows[0].levelRefs[1] = rows[0].levelRefs[0]; }, /classification passive ordered physical FK/],
  ['prior pilot FK copied into new batch', rows => { rows[0].levelRefs[0] = passive.records[0].levelRefs[0]; }, /classification passive ordered physical FK/],
]) {
  const candidate = structuredClone(passiveFollowup);
  change(candidate.records);
  assert.throws(() => validateTrainingTechClassificationPassiveFollowup(
    withPassiveFollowup, proof, followup, crossArmy, residual, passive, candidate), diagnostic, name);
}
const duplicateFromPilot = structuredClone(withPassiveFollowup);
duplicateFromPilot.records[89].techId = duplicateFromPilot.records[84].techId;
assert.throws(() => validateTrainingTechClassificationPassiveFollowup(
  duplicateFromPilot, proof, followup, crossArmy, residual, passive, passiveFollowup), /classification passive followup complete ordered IDs/);
assert.throws(() => parsePassiveFollowupClassificationEvidence(passiveBytes), /classification evidence digest/);
const specificBytes = load('evidence/source/configdata/soldier-training-tech-classification-soldier-specific-pilot5.v1.json');
const specific = parseSpecificClassificationEvidence(specificBytes);
const soldiers = JSON.parse(load('canonical/soldiers.v1.json'));
assert.deepEqual(Buffer.from(JSON.stringify(specific) + '\n'), specificBytes);
const checkSpecific = (owner = withSpecific, proofCandidate = specific, soldierAuthority = soldiers) =>
  validateTrainingTechClassificationSpecificPilot(owner, proof, followup, crossArmy, residual, passive, passiveFollowup, proofCandidate, soldierAuthority);
checkSpecific();

for (const [name, mutate, diagnostic] of [
  ['protected growth label', rows => { rows[0].label = 'SOLDIER_GROWTH'; }, /classification specific proof label/],
  ['wrong raw type', rows => { rows[0].techType = 3; }, /classification specific proof TechType/],
  ['invented Army proof', rows => { rows[0].armyIds = [2]; }, /classification specific proof fields/],
  ['wrong native relation', rows => { rows[0].soldierIds = rows[1].soldierIds; }, /classification specific source Soldier/],
  ['wrong physical source row', rows => { rows[0].sourceRow++; }, /classification specific physical Tech row/],
  ['reversed level order', rows => { rows[0].levelRefs.reverse(); }, /classification specific ordered physical FK/],
  ['wrong physical level row', rows => { rows[0].levelRefs[0].rawRow++; }, /classification specific ordered physical FK/],
  ['copied level FK', rows => { rows[0].levelRefs[1] = rows[0].levelRefs[0]; }, /classification specific ordered physical FK/],
  ['admission creep into unlock data', rows => { rows[0].SoldierIDUnlocked = 804; }, /classification specific proof fields/],
]) {
  const changed = structuredClone(specific);
  mutate(changed.records);
  assert.throws(() => checkSpecific(withSpecific, changed), diagnostic, name);
}
const unownedSoldier = structuredClone(soldiers);
unownedSoldier.records = unownedSoldier.records.filter(row => row.id !== 201);
assert.throws(() => checkSpecific(withSpecific, specific, unownedSoldier), /classification specific unique NORMAL Soldier authority/);
const duplicateSoldier = structuredClone(soldiers);
duplicateSoldier.records.push(duplicateSoldier.records.find(row => row.id === 201 && row.variant === 'NORMAL'));
assert.throws(() => checkSpecific(withSpecific, specific, duplicateSoldier), /classification specific unique NORMAL Soldier authority/);
const incorrectlyAdmit632 = structuredClone(withSpecific);
incorrectlyAdmit632.records[130].techId = 632;
assert.throws(() => checkSpecific(incorrectlyAdmit632), /classification specific admission ordered IDs/);
const inferredArmy = structuredClone(withSpecific);
inferredArmy.records[130].armyIds = [2];
assert.throws(() => checkSpecific(inferredArmy), /classification specific owner fields/);
assert.throws(() => parseSpecificClassificationEvidence(passiveFollowupBytes), /classification evidence digest/);
const specificFollowupBytes = load('evidence/source/configdata/soldier-training-tech-classification-soldier-specific-followup22.v1.json');
const specificFollowup = parseSpecificFollowupClassificationEvidence(specificFollowupBytes);
assert.deepEqual(Buffer.from(JSON.stringify(specificFollowup) + '\n'), specificFollowupBytes);
const checkSpecificFollowup = (owner = withSpecificFollowup, evidence = specificFollowup, authority = soldiers) =>
  validateTrainingTechClassificationSpecificFollowup(owner, proof, followup, crossArmy, residual, passive, passiveFollowup,
    specific, evidence, authority);
checkSpecificFollowup();

for (const [name, alter, error] of [
  ['wrong soldier', rows => { rows[0].soldierIds = rows[1].soldierIds; }, /classification specific source Soldier/],
  ['crossed tech row', rows => { rows[0].sourceRow = rows[1].sourceRow; }, /classification specific physical Tech row/],
  ['reordered levels', rows => { rows[0].levelRefs.reverse(); }, /classification specific ordered physical FK/],
  ['crossed level locator', rows => { rows[0].levelRefs[0].rawRow++; }, /classification specific ordered physical FK/],
  ['held 632 FK', rows => { rows[0].levelRefs[0] = { id: 6320, rawRow: 2595 }; }, /classification specific ordered physical FK/],
  ['invented army', rows => { rows[0].armyIds = [2]; }, /classification specific proof fields/],
]) {
  const changed = structuredClone(specificFollowup);
  alter(changed.records);
  assert.throws(() => checkSpecificFollowup(withSpecificFollowup, changed), error, name);
}
const incorrectlyAdmitHeld632 = structuredClone(withSpecificFollowup);
incorrectlyAdmitHeld632.records[135].techId = 632;
assert.throws(() => checkSpecificFollowup(incorrectlyAdmitHeld632), /classification specific followup admission ordered IDs/);
const duplicatePilotInFollowup = structuredClone(withSpecificFollowup);
duplicatePilotInFollowup.records[135].techId = 106;
assert.throws(() => checkSpecificFollowup(duplicatePilotInFollowup), /classification specific followup admission ordered IDs/);
const removedFollowupSoldier = structuredClone(soldiers);
removedFollowupSoldier.records = removedFollowupSoldier.records.filter(row => row.id !== 234);
assert.throws(() => checkSpecificFollowup(withSpecificFollowup, specificFollowup, removedFollowupSoldier),
  /classification specific unique NORMAL Soldier authority/);
assert.throws(() => parseSpecificFollowupClassificationEvidence(specificBytes), /classification evidence digest/);
const growthBytes = load('evidence/source/configdata/soldier-training-tech-classification-soldier-growth-pilot5.v1.json');
const growth = parseGrowthClassificationEvidence(growthBytes);
assert.deepEqual(Buffer.from(JSON.stringify(growth) + '\n'), growthBytes);
const spRelations = JSON.parse(load('canonical/sp-soldier-normal-relations.v1.json'));
const checkGrowth = (owner = withGrowth, evidence = growth, authority = soldiers, relations = spRelations) =>
  validateTrainingTechClassificationGrowthPilot(owner, proof, followup, crossArmy, residual, passive, passiveFollowup,
    specific, specificFollowup, evidence, authority, relations);
checkGrowth();

for (const [name, change, error] of [
  ['wrong class', rows => { rows[4].label = 'SOLDIER_SPECIFIC_PROGRESSION'; }, /classification growth proof label/],
  ['wrong TechType', rows => { rows[0].techType = 1; }, /classification growth proof TechType/],
  ['enemy duplicate alias', rows => { rows[4].soldierIds = [804]; }, /classification growth source Soldier order/],
  ['swap native NORMAL/SP', rows => { rows[4].soldierIds.reverse(); }, /classification growth source Soldier order/],
  ['wrong physical Tech row', rows => { rows[4].sourceRow = 252; }, /classification growth physical Tech row/],
  ['reorder ordered levels', rows => { rows[4].levelRefs.reverse(); }, /classification growth ordered physical FK/],
  ['copy enemy duplicate level', rows => { rows[4].levelRefs[0] = { id: 6320, rawRow: 2595 }; }, /classification growth ordered physical FK/],
  ['invented Army', rows => { rows[0].armyIds = [2]; }, /classification growth proof fields/],
  ['unlock facet creep', rows => { rows[4].SoldierIDUnlocked = 804; }, /classification growth proof fields/],
]) {
  const changed = structuredClone(growth);
  change(changed.records);
  assert.throws(() => checkGrowth(withGrowth, changed), error, name);
}
const mixedUpOwner = structuredClone(withGrowth);
mixedUpOwner.records[161].techId = 632;
assert.throws(() => checkGrowth(mixedUpOwner), /classification growth admission ordered IDs/);
const wrongPair = structuredClone(spRelations);
wrongPair.records.find(row => row.spSoldierId === 5812).normalSoldierId = 804;
assert.throws(() => checkGrowth(withGrowth, growth, soldiers, wrongPair), /classification growth direct SP relation/);
const missingSP = structuredClone(soldiers);
missingSP.records = missingSP.records.filter(row => row.id !== 5812);
assert.throws(() => checkGrowth(withGrowth, growth, missingSP), /classification growth unique SP Soldier authority/);
assert.throws(() => parseGrowthClassificationEvidence(specificFollowupBytes), /classification evidence digest/);
const growthFollowupBytes = load('evidence/source/configdata/soldier-training-tech-classification-soldier-growth-first65.v1.json');
const growthFollowup = parseGrowthFollowupClassificationEvidence(growthFollowupBytes);
assert.deepEqual(Buffer.from(JSON.stringify(growthFollowup) + '\n'), growthFollowupBytes);
const checkGrowthFollowup = (owner = withGrowthFollowup, evidence = growthFollowup, authority = soldiers, relations = spRelations) =>
  validateTrainingTechClassificationGrowthFollowup(owner, proof, followup, crossArmy, residual, passive, passiveFollowup,
    specific, specificFollowup, growth, evidence, authority, relations);
checkGrowthFollowup();

for (const [name, change, error] of [
  ['wrong class', rows => { rows[0].label = 'SOLDIER_SPECIFIC_PROGRESSION'; }, /classification growth proof label/],
  ['wrong TechType', rows => { rows[0].techType = 3; }, /classification growth proof TechType/],
  ['swapped NORMAL and SP', rows => { rows[0].soldierIds.reverse(); }, /classification growth source Soldier order/],
  ['wrong raw Tech row', rows => { rows[0].sourceRow = rows[1].sourceRow; }, /classification growth physical Tech row/],
  ['duplicate level', rows => { rows[0].levelRefs[1] = rows[0].levelRefs[0]; }, /classification growth ordered physical FK/],
  ['foreign level', rows => { rows[0].levelRefs[0] = rows[1].levelRefs[0]; }, /classification growth ordered physical FK/],
  ['wrong raw level row', rows => { rows[0].levelRefs[0].rawRow++; }, /classification growth ordered physical FK/],
  ['reordered levels', rows => { rows[0].levelRefs.reverse(); }, /classification growth ordered physical FK/],
  ['new prerequisite field', rows => { rows[0].PreTechIDs = [113]; }, /classification growth proof fields/],
  ['altered proof order', rows => { [rows[0], rows[1]] = [rows[1], rows[0]]; }, /classification growth source ordered IDs/],
]) {
  const changed = structuredClone(growthFollowup);
  change(changed.records);
  assert.throws(() => checkGrowthFollowup(withGrowthFollowup, changed), error, name);
}
for (const held of [239, 632, 666]) {
  const changed = structuredClone(withGrowthFollowup);
  changed.records[162].techId = held;
  assert.throws(() => checkGrowthFollowup(changed), /classification growth follow-up admission ordered IDs/);
}
const wrongFollowupPair = structuredClone(spRelations);
wrongFollowupPair.records.find(row => row.spSoldierId === 5216).normalSoldierId = 804;
assert.throws(() => checkGrowthFollowup(withGrowthFollowup, growthFollowup, soldiers, wrongFollowupPair),
  /classification growth direct SP relation/);
const missingFollowupNormal = { ...soldiers, records: soldiers.records.filter(row => row.id !== 216) };
assert.throws(() => checkGrowthFollowup(withGrowthFollowup, growthFollowup, missingFollowupNormal),
  /classification growth unique NORMAL Soldier authority/);
const invalidPriorGrowth = structuredClone(withGrowthFollowup);
invalidPriorGrowth.records[161].provenance = invalidPriorGrowth.records[162].provenance;
assert.throws(() => checkGrowthFollowup(invalidPriorGrowth), /classification growth source link/);
assert.throws(() => parseGrowthFollowupClassificationEvidence(growthBytes), /classification evidence digest/);
const growthFinalBytes = load('evidence/source/configdata/soldier-training-tech-classification-soldier-growth-final57.v1.json');
const growthFinal = parseGrowthFinalClassificationEvidence(growthFinalBytes);
assert.deepEqual(Buffer.from(JSON.stringify(growthFinal) + '\n'), growthFinalBytes);
const checkGrowthFinal = (owner = withGrowthFinal, evidence = growthFinal, relations = spRelations) =>
  validateTrainingTechClassificationGrowthFinal(owner, proof, followup, crossArmy, residual, passive, passiveFollowup,
    specific, specificFollowup, growth, growthFollowup, evidence, soldiers, relations);
checkGrowthFinal();
const finalPairIndex = growthFinal.records.findIndex(row => row.soldierIds.length === 2);
assert.ok(finalPairIndex >= 0, 'expected an admitted final NORMAL/SP pair');

for (const [name, change, error] of [
  ['wrong class', rows => { rows[0].label = 'SOLDIER_SPECIFIC_PROGRESSION'; }, /classification growth proof label/],
  ['wrong TechType', rows => { rows[0].techType = 3; }, /classification growth proof TechType/],
  ['swapped NORMAL and SP', rows => { rows[finalPairIndex].soldierIds.reverse(); }, /classification growth source Soldier order/],
  ['wrong raw Tech row', rows => { rows[0].sourceRow = rows[1].sourceRow; }, /classification growth physical Tech row/],
  ['duplicate level', rows => { rows[0].levelRefs[1] = rows[0].levelRefs[0]; }, /classification growth ordered physical FK/],
  ['foreign level', rows => { rows[0].levelRefs[0] = rows[1].levelRefs[0]; }, /classification growth ordered physical FK/],
  ['wrong raw level row', rows => { rows[0].levelRefs[0].rawRow++; }, /classification growth ordered physical FK/],
  ['reordered levels', rows => { rows[0].levelRefs.reverse(); }, /classification growth ordered physical FK/],
  ['new prerequisite field', rows => { rows[0].PreTechIDs = [113]; }, /classification growth proof fields/],
  ['altered proof order', rows => { [rows[0], rows[1]] = [rows[1], rows[0]]; }, /classification growth source ordered IDs/],
]) {
  const changed = structuredClone(growthFinal);
  change(changed.records);
  assert.throws(() => checkGrowthFinal(withGrowthFinal, changed), error, name);
}
for (const held of [239, 632, 666]) {
  const changed = structuredClone(withGrowthFinal);
  changed.records[227].techId = held;
  assert.throws(() => checkGrowthFinal(changed), /classification growth final admission ordered IDs/);
}
const finalSp = growthFinal.records[finalPairIndex].soldierIds[1];
const wrongFinalPair = structuredClone(spRelations);
wrongFinalPair.records.find(row => row.spSoldierId === finalSp).normalSoldierId = 804;
assert.throws(() => checkGrowthFinal(withGrowthFinal, growthFinal, wrongFinalPair), /classification growth direct SP relation/);
const invalidPriorGrowthFollowup = structuredClone(withGrowthFinal);
invalidPriorGrowthFollowup.records[226].provenance = invalidPriorGrowthFollowup.records[227].provenance;
assert.throws(() => checkGrowthFinal(invalidPriorGrowthFollowup), /classification growth source link/);
assert.throws(() => parseGrowthFinalClassificationEvidence(growthFollowupBytes), /classification evidence digest/);
console.log('TrainingTech classification boundaries: 11 positive and 141 rejected fixtures');
