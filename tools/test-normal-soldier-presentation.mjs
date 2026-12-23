import { projectPublicSoldierBfMovePoints } from './validate-soldier-bf-move-points.mjs';
import { createHash } from 'node:crypto';
import { projectPublicNormalStats } from './validate-normal-soldier-base-stats.mjs';
import assert from 'node:assert/strict';
import { loadPublicNormalSoldierLocalization } from './validate-normal-soldier-ko-localization.mjs';
import { readFile } from 'node:fs/promises';
import { renderNormalSoldiers } from './generate.mjs';
import { validateNormalSoldierPresentation } from './validate-normal-soldier-presentation.mjs';

const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));
const [{ identities, normalLocalizations: localizations }, document, moveOwner, soldierSkillRelations, skills] = await Promise.all([
  loadPublicNormalSoldierLocalization(),
  readJson('canonical/normal-soldier-base-stats.v1.json'),
  readJson('canonical/soldier-bf-move-points.v1.json'),
  readJson('canonical/soldier-skill-relations.v1.json'),
  readJson('canonical/skills.v1.json'),
]);
const baseStats = projectPublicNormalStats(document, identities);
const movePoints = projectPublicSoldierBfMovePoints(moveOwner);
const render = (ids = identities, names = localizations, stats = baseStats, points = movePoints, edges = soldierSkillRelations, skillOwner = skills) =>
  renderNormalSoldiers(ids, names, stats, points, edges, skillOwner);
const generated = render();
const mixedPoints = { ...movePoints, records: [...movePoints.records, moveOwner.internalNormal.records[0]] };
assert.throws(() => render(identities, localizations, baseStats, mixedPoints),
  /BF_MovePoint SP Soldier ID set does not exactly match identity/);
// Full ordered renderer arguments and output at the public baseline.
const digest = value => createHash('sha256').update(value).digest('hex');
assert.equal(digest(JSON.stringify([identities, localizations, baseStats, movePoints, soldierSkillRelations, skills])),
  'b81f226e40926962f6f466e2412657375592c0b3f66a92521d098b9269fa29c5');
assert.equal(digest(generated), '907cef6a8fb7b631bf99fb3f8117bb32136fb5ddc54f142562f2602a2ded2ae6');
const validate = (text) => validateNormalSoldierPresentation(identities, localizations, baseStats, text, movePoints, soldierSkillRelations, skills);
const mustFail = (label, action) => {
  let failed = false;
  try { action(); } catch { failed = true; }
  if (!failed) throw new Error(`regression did not fail: ${label}`);
};

validate(generated);
const leaked = JSON.parse(generated);
leaked.soldiers.push({ normalSoldierId: 340 });
assert.throws(() => validate(JSON.stringify(leaked)), /unsupported NORMAL Soldier presentation population/);
const internalNames = await readJson('canonical/normal-soldier-localizations-ko.v1.json');
for (const id of [340, 806, 817, 819]) {
  const admitted = internalNames.records.find(row => row.soldierId === id);
  if (!admitted) throw new Error(`Missing privately admitted fixture name ${id}`);
  for (const records of [[...localizations.records, admitted], [admitted, ...localizations.records.slice(1)]]) {
    const names = { ...localizations, records };
    assert.throws(() => render(identities, names), /NORMAL localization SP Soldier ID set does not exactly match identity/);
  }
  const leaked = JSON.parse(generated);
  leaked.soldiers[0].normalSoldierId = id;
  leaked.soldiers[0].nameKo = admitted.nameKo;
  mustFail(`unauthorized public card or mapping ${id}`, () => validate(`${JSON.stringify(leaked, null, 2)}\n`));
  const renamed = JSON.parse(generated);
  renamed.soldiers[0].nameKo = admitted.nameKo;
  mustFail(`unauthorized public name ${id}`, () => validate(`${JSON.stringify(renamed, null, 2)}\n`));
}

mustFail('missing localization', () => render(identities, { ...localizations, records: localizations.records.slice(1) }));
mustFail('duplicate localization', () => render(identities, { ...localizations, records: [...localizations.records, localizations.records[0]] }));
mustFail('missing base stats', () => render(identities, localizations, { ...baseStats, records: baseStats.records.slice(1) }));
mustFail('duplicate base stats', () => render(identities, localizations, { ...baseStats, records: [...baseStats.records, baseStats.records[0]] }));
mustFail('missing BF_MovePoint', () => render(identities, localizations, baseStats, { ...movePoints, records: movePoints.records.slice(1) }));
mustFail('duplicate BF_MovePoint', () => render(identities, localizations, baseStats, { ...movePoints, records: [...movePoints.records, movePoints.records[0]] }));
const duplicatedIdentity = { ...identities, records: [...identities.records, identities.records.find((row) => row.entity === 'Soldier' && row.variant === 'NORMAL')] };
mustFail('duplicate NORMAL identity', () => render(duplicatedIdentity));
mustFail('missing Skill relation edge', () => render(identities, localizations, baseStats, movePoints, { ...soldierSkillRelations, records: soldierSkillRelations.records.slice(1) }));
mustFail('duplicate Skill relation edge', () => render(identities, localizations, baseStats, movePoints, { ...soldierSkillRelations, records: [...soldierSkillRelations.records, soldierSkillRelations.records[0]] }));
mustFail('wrong Skill target endpoint', () => render(identities, localizations, baseStats, movePoints, { ...soldierSkillRelations, records: soldierSkillRelations.records.map((edge, index) => index === 0 ? { ...edge, targetSkillId: 999999 } : edge) }));
mustFail('NORMAL/SP Skill relation contamination', () => render(identities, localizations, baseStats, movePoints, { ...soldierSkillRelations, records: soldierSkillRelations.records.map((edge) => edge.sourceSoldierId === 115 ? { ...edge, sourceSoldierId: 5115 } : edge) }));
mustFail('out-of-scope Soldier relation expansion', () => render(identities, localizations, baseStats, movePoints, { ...soldierSkillRelations, records: [...soldierSkillRelations.records, { ...soldierSkillRelations.records[0], sourceSoldierId: 118 }] }));
mustFail('duplicate exact Skill identity endpoint', () => render(identities, localizations, baseStats, movePoints, soldierSkillRelations, { ...skills, records: [...skills.records, skills.records[0]] }));
mustFail('missing exact Skill identity endpoint', () => render(identities, localizations, baseStats, movePoints, soldierSkillRelations, { ...skills, records: skills.records.filter((skill) => skill.skillId !== soldierSkillRelations.records[0].targetSkillId) }));

const unpublishedSoldier = JSON.parse(generated);
unpublishedSoldier.soldiers[0].normalSoldierId = 999999;
mustFail('unpublished NORMAL endpoint', () => validate(`${JSON.stringify(unpublishedSoldier, null, 2)}\n`));

const missingName = JSON.parse(generated);
missingName.soldiers[0].nameKo = '';
mustFail('empty generated name', () => validate(`${JSON.stringify(missingName, null, 2)}\n`));
const missingMovePoint = JSON.parse(generated);
delete missingMovePoint.soldiers[0].bfMovePoint;
mustFail('missing generated BF_MovePoint', () => validate(`${JSON.stringify(missingMovePoint, null, 2)}\n`));
const wrongMovePoint = JSON.parse(generated);
wrongMovePoint.soldiers[0].bfMovePoint += 1;
mustFail('wrong generated BF_MovePoint', () => validate(`${JSON.stringify(wrongMovePoint, null, 2)}\n`));
const missingStat = JSON.parse(generated);
delete missingStat.soldiers[0].baseStats.magicDefense;
mustFail('missing generated stat', () => validate(`${JSON.stringify(missingStat, null, 2)}\n`));
const duplicate = JSON.parse(generated);
duplicate.soldiers[1].normalSoldierId = duplicate.soldiers[0].normalSoldierId;
mustFail('duplicate generated ID', () => validate(`${JSON.stringify(duplicate, null, 2)}\n`));
mustFail('stale generated consumer', () => validate(generated.replace('근위창병', '잘못된 이름')));
const wrongSkillName = JSON.parse(generated);
wrongSkillName.soldiers.find((soldier) => soldier.normalSoldierId === 115).skillReferences[0].nameCn += '변조';
mustFail('generated Skill name mutation', () => validate(`${JSON.stringify(wrongSkillName, null, 2)}\n`));
const wrongSkillDescription = JSON.parse(generated);
wrongSkillDescription.soldiers.find((soldier) => soldier.normalSoldierId === 115).skillReferences[0].descriptionCn += '변조';
mustFail('generated Skill description mutation', () => validate(`${JSON.stringify(wrongSkillDescription, null, 2)}\n`));
const unauthorizedSemantics = JSON.parse(generated);
unauthorizedSemantics.soldiers.find((soldier) => soldier.normalSoldierId === 115).skillReferences[0].gameLevel = 1;
mustFail('unapproved game-level field', () => validate(`${JSON.stringify(unauthorizedSemantics, null, 2)}\n`));
const nonTargetExpansion = JSON.parse(generated);
nonTargetExpansion.soldiers.find((soldier) => soldier.normalSoldierId !== 115).skillReferences = [];
mustFail('non-target Skill payload expansion', () => validate(`${JSON.stringify(nonTargetExpansion, null, 2)}\n`));
// A numeric error at every exact endpoint must fail the independent owner comparison.
for (const soldier of JSON.parse(generated).soldiers) {
  for (const field of ['hp', 'attack', 'defense', 'magicDefense']) {
    const changed = JSON.parse(generated);
    changed.soldiers.find(row => row.normalSoldierId === soldier.normalSoldierId).baseStats[field] += 1;
    assert.throws(() => validate(`${JSON.stringify(changed, null, 2)}\n`),
      new RegExp(`Canonical NORMAL stat parity mismatch: Soldier ${soldier.normalSoldierId} ${field}`));
  }
}

// Exercise an actual producer-code mutation in memory, retaining all other producer logic.
// Strip only its CLI branch; no repository files or generated values are written.
const producerSource = await readFile(new URL('./generate.mjs', import.meta.url), 'utf8');
const producerLibrary = producerSource.slice(0, producerSource.indexOf('const invokedPath ='))
  .replace("'./soldier-training-tech-presentation-contract.mjs'",
    JSON.stringify(new URL('./soldier-training-tech-presentation-contract.mjs', import.meta.url).href))
  .replace("'./exclusive-equipment-hero-navigation-contract.mjs'",
    JSON.stringify(new URL('./exclusive-equipment-hero-navigation-contract.mjs', import.meta.url).href))
  .replace("'./hero-15-integrated-publication-contract.mjs'",
    JSON.stringify(new URL('./hero-15-integrated-publication-contract.mjs', import.meta.url).href))
  .replace("'./hero-16-integrated-publication-contract.mjs'",
    JSON.stringify(new URL('./hero-16-integrated-publication-contract.mjs', import.meta.url).href))
  .replace("'./hero-minimal-detail-batch-contract.mjs'",
    JSON.stringify(new URL('./hero-minimal-detail-batch-contract.mjs', import.meta.url).href))
  .replace("'./hero-minimal-detail-ten-batch-contract.mjs'",
    JSON.stringify(new URL('./hero-minimal-detail-ten-batch-contract.mjs', import.meta.url).href))
  .replace("'./hero-minimal-detail-twenty-batch-contract.mjs'",
    JSON.stringify(new URL('./hero-minimal-detail-twenty-batch-contract.mjs', import.meta.url).href))
  .replace("'./hero-minimal-detail-thirty-batch-contract.mjs'",
    JSON.stringify(new URL('./hero-minimal-detail-thirty-batch-contract.mjs', import.meta.url).href))
  .replace("'./hero-minimal-detail-thirty-one-batch-contract.mjs'",
    JSON.stringify(new URL('./hero-minimal-detail-thirty-one-batch-contract.mjs', import.meta.url).href))
  .replace("'./hero-minimal-detail-forty-batch-contract.mjs'",
    JSON.stringify(new URL('./hero-minimal-detail-forty-batch-contract.mjs', import.meta.url).href))
  .replace("'./full-detail-portrait-projection-contract.mjs'",
    JSON.stringify(new URL('./full-detail-portrait-projection-contract.mjs', import.meta.url).href))
  .replace("'./full-detail-public-population-contract.mjs'",
    JSON.stringify(new URL('./full-detail-public-population-contract.mjs', import.meta.url).href));
assert.ok(producerSource.indexOf('const invokedPath =') > 0, 'Producer library boundary must exist');
for (const field of ['hp', 'attack', 'defense', 'magicDefense']) {
  const original = `baseStats: { hp: values.hp, attack: values.attack, defense: values.defense, magicDefense: values.magicDefense }`;
  assert.equal(producerLibrary.split(original).length, 2, 'NORMAL projection mutation must target exactly one production expression');
  const mutated = producerLibrary.replace(original, original.replace(`${field}: values.${field}`, `${field}: values.${field} + 1`));
  const producerUrl = `data:text/javascript;base64,${Buffer.from(mutated).toString('base64')}`;
  const mutant = await import(producerUrl);
  const wrongGenerated = mutant.renderNormalSoldiers(identities, localizations, baseStats, movePoints, soldierSkillRelations, skills);
  // Prove shared-producer freshness would accept its own erroneous numeric result.
  assert.equal(wrongGenerated, mutant.renderNormalSoldiers(identities, localizations, baseStats, movePoints, soldierSkillRelations, skills));
  assert.throws(() => validate(wrongGenerated), new RegExp(`Canonical NORMAL stat parity mismatch: Soldier 115 ${field}`));
}
process.stdout.write('NORMAL Soldier presentation regressions: PASS (56 exact IDs; 224 independent field mutations; 4 producer-code mutants; existing scope, schema and freshness negatives)\n');
