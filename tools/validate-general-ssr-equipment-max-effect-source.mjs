import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

export const maxEffectSourcePath = 'evidence/source/equipment/general-ssr-equipment-max-effect-source-pilot5.v1.json';
const approvedEvidenceSha256 = 'aae7bf320f598ade9c0d2c0b006c9d895afcfbb0b1f579eee83186feec3d4ef5';
const approvedRows = [
  { equipmentId: 6, equipmentRow: 5, skillRow: 11300, stageRow: 0, maxEffectSkillId: 50069 },
  { equipmentId: 7, equipmentRow: 6, skillRow: 11467, stageRow: 1, maxEffectSkillId: 50236 },
  { equipmentId: 8, equipmentRow: 7, skillRow: 11290, stageRow: 2, maxEffectSkillId: 50059 },
  { equipmentId: 13, equipmentRow: 12, skillRow: 11305, stageRow: 3, maxEffectSkillId: 50074 },
  { equipmentId: 14, equipmentRow: 13, skillRow: 11436, stageRow: 4, maxEffectSkillId: 50205 },
];

export const repeatMaxEffectSourcePath = 'evidence/source/equipment/general-ssr-equipment-max-effect-source-first65.v1.json';
const approvedRepeatEvidenceSha256 = '55733a54549c21002f825012e7acd6f7576f10a8ccc787fbab4e844d73804f69';
const approvedRepeatRows = [
  { equipmentId: 15, equipmentRow: 14, skillRow: 11310, stageRow: 5, maxEffectSkillId: 50079 },
  { equipmentId: 22, equipmentRow: 21, skillRow: 11549, stageRow: 6, maxEffectSkillId: 50322 },
  { equipmentId: 23, equipmentRow: 22, skillRow: 11509, stageRow: 7, maxEffectSkillId: 50281 },
  { equipmentId: 24, equipmentRow: 23, skillRow: 11334, stageRow: 8, maxEffectSkillId: 50103 },
  { equipmentId: 30, equipmentRow: 29, skillRow: 11519, stageRow: 9, maxEffectSkillId: 50292 },
  { equipmentId: 31, equipmentRow: 30, skillRow: 11349, stageRow: 10, maxEffectSkillId: 50118 },
  { equipmentId: 32, equipmentRow: 31, skillRow: 11524, stageRow: 11, maxEffectSkillId: 50297 },
  { equipmentId: 38, equipmentRow: 37, skillRow: 11554, stageRow: 12, maxEffectSkillId: 50327 },
  { equipmentId: 39, equipmentRow: 38, skillRow: 11319, stageRow: 13, maxEffectSkillId: 50088 },
  { equipmentId: 40, equipmentRow: 39, skillRow: 11462, stageRow: 14, maxEffectSkillId: 50231 },
  { equipmentId: 46, equipmentRow: 45, skillRow: 11529, stageRow: 15, maxEffectSkillId: 50302 },
  { equipmentId: 47, equipmentRow: 46, skillRow: 11370, stageRow: 16, maxEffectSkillId: 50139 },
  { equipmentId: 48, equipmentRow: 47, skillRow: 11360, stageRow: 17, maxEffectSkillId: 50129 },
  { equipmentId: 52, equipmentRow: 51, skillRow: 11559, stageRow: 18, maxEffectSkillId: 50332 },
  { equipmentId: 53, equipmentRow: 52, skillRow: 11365, stageRow: 19, maxEffectSkillId: 50134 },
  { equipmentId: 59, equipmentRow: 58, skillRow: 11270, stageRow: 20, maxEffectSkillId: 50039 },
  { equipmentId: 60, equipmentRow: 59, skillRow: 11329, stageRow: 21, maxEffectSkillId: 50098 },
  { equipmentId: 73, equipmentRow: 72, skillRow: 11401, stageRow: 24, maxEffectSkillId: 50170 },
  { equipmentId: 74, equipmentRow: 73, skillRow: 11539, stageRow: 25, maxEffectSkillId: 50312 },
  { equipmentId: 80, equipmentRow: 79, skillRow: 11411, stageRow: 26, maxEffectSkillId: 50180 },
  { equipmentId: 81, equipmentRow: 80, skillRow: 11614, stageRow: 27, maxEffectSkillId: 50391 },
  { equipmentId: 94, equipmentRow: 93, skillRow: 11406, stageRow: 30, maxEffectSkillId: 50175 },
  { equipmentId: 95, equipmentRow: 94, skillRow: 11534, stageRow: 31, maxEffectSkillId: 50307 },
  { equipmentId: 99, equipmentRow: 98, skillRow: 11569, stageRow: 32, maxEffectSkillId: 50342 },
  { equipmentId: 100, equipmentRow: 99, skillRow: 11574, stageRow: 33, maxEffectSkillId: 50348 },
  { equipmentId: 106, equipmentRow: 105, skillRow: 11544, stageRow: 34, maxEffectSkillId: 50317 },
  { equipmentId: 107, equipmentRow: 106, skillRow: 11396, stageRow: 35, maxEffectSkillId: 50165 },
  { equipmentId: 108, equipmentRow: 107, skillRow: 11809, stageRow: 36, maxEffectSkillId: 50586 },
  { equipmentId: 114, equipmentRow: 113, skillRow: 11814, stageRow: 37, maxEffectSkillId: 50591 },
  { equipmentId: 115, equipmentRow: 114, skillRow: 11344, stageRow: 38, maxEffectSkillId: 50113 },
  { equipmentId: 116, equipmentRow: 115, skillRow: 11431, stageRow: 39, maxEffectSkillId: 50200 },
  { equipmentId: 120, equipmentRow: 119, skillRow: 11594, stageRow: 40, maxEffectSkillId: 50370 },
  { equipmentId: 121, equipmentRow: 120, skillRow: 11452, stageRow: 41, maxEffectSkillId: 50221 },
  { equipmentId: 122, equipmentRow: 121, skillRow: 11376, stageRow: 42, maxEffectSkillId: 50145 },
  { equipmentId: 126, equipmentRow: 125, skillRow: 11339, stageRow: 43, maxEffectSkillId: 50108 },
  { equipmentId: 127, equipmentRow: 126, skillRow: 11441, stageRow: 44, maxEffectSkillId: 50210 },
  { equipmentId: 128, equipmentRow: 127, skillRow: 11446, stageRow: 45, maxEffectSkillId: 50215 },
  { equipmentId: 132, equipmentRow: 131, skillRow: 11819, stageRow: 46, maxEffectSkillId: 50596 },
  { equipmentId: 133, equipmentRow: 132, skillRow: 11589, stageRow: 47, maxEffectSkillId: 50365 },
  { equipmentId: 134, equipmentRow: 133, skillRow: 11457, stageRow: 48, maxEffectSkillId: 50226 },
  { equipmentId: 137, equipmentRow: 136, skillRow: 11824, stageRow: 49, maxEffectSkillId: 50601 },
  { equipmentId: 140, equipmentRow: 139, skillRow: 11829, stageRow: 50, maxEffectSkillId: 50606 },
  { equipmentId: 144, equipmentRow: 142, skillRow: 11834, stageRow: 51, maxEffectSkillId: 50611 },
  { equipmentId: 147, equipmentRow: 145, skillRow: 11839, stageRow: 52, maxEffectSkillId: 50616 },
  { equipmentId: 150, equipmentRow: 148, skillRow: 11844, stageRow: 53, maxEffectSkillId: 50621 },
  { equipmentId: 153, equipmentRow: 151, skillRow: 11849, stageRow: 54, maxEffectSkillId: 50626 },
  { equipmentId: 157, equipmentRow: 155, skillRow: 11854, stageRow: 55, maxEffectSkillId: 50631 },
  { equipmentId: 158, equipmentRow: 156, skillRow: 11859, stageRow: 56, maxEffectSkillId: 50636 },
  { equipmentId: 163, equipmentRow: 161, skillRow: 11864, stageRow: 57, maxEffectSkillId: 50641 },
  { equipmentId: 164, equipmentRow: 162, skillRow: 11869, stageRow: 58, maxEffectSkillId: 50646 },
  { equipmentId: 165, equipmentRow: 163, skillRow: 11874, stageRow: 59, maxEffectSkillId: 50651 },
  { equipmentId: 171, equipmentRow: 169, skillRow: 11884, stageRow: 61, maxEffectSkillId: 50661 },
  { equipmentId: 172, equipmentRow: 170, skillRow: 11889, stageRow: 62, maxEffectSkillId: 50666 },
  { equipmentId: 173, equipmentRow: 171, skillRow: 11894, stageRow: 63, maxEffectSkillId: 50671 },
  { equipmentId: 174, equipmentRow: 172, skillRow: 11899, stageRow: 64, maxEffectSkillId: 50676 },
  { equipmentId: 179, equipmentRow: 177, skillRow: 11904, stageRow: 65, maxEffectSkillId: 50681 },
  { equipmentId: 180, equipmentRow: 178, skillRow: 11909, stageRow: 66, maxEffectSkillId: 50686 },
  { equipmentId: 181, equipmentRow: 179, skillRow: 11914, stageRow: 67, maxEffectSkillId: 50691 },
  { equipmentId: 182, equipmentRow: 180, skillRow: 11919, stageRow: 68, maxEffectSkillId: 50696 },
  { equipmentId: 187, equipmentRow: 185, skillRow: 11924, stageRow: 69, maxEffectSkillId: 50701 },
  { equipmentId: 188, equipmentRow: 186, skillRow: 11929, stageRow: 70, maxEffectSkillId: 50706 },
  { equipmentId: 189, equipmentRow: 187, skillRow: 11934, stageRow: 71, maxEffectSkillId: 50711 },
  { equipmentId: 195, equipmentRow: 193, skillRow: 11944, stageRow: 73, maxEffectSkillId: 50721 },
  { equipmentId: 196, equipmentRow: 194, skillRow: 11949, stageRow: 74, maxEffectSkillId: 50726 },
  { equipmentId: 197, equipmentRow: 195, skillRow: 11954, stageRow: 75, maxEffectSkillId: 50731 },
];

function equipIds(rows, selected) {
  return new Set(rows.filter(selected).map(row => row.id));
}

export function validateGeneralSsrMaxEffectSource(inputs) {
  validateSourceBatch(inputs, approvedRows, approvedEvidenceSha256, 'ordered pilot membership');
}

export function validateGeneralSsrRepeatMaxEffectSource(inputs) {
  validateSourceBatch(inputs, approvedRepeatRows, approvedRepeatEvidenceSha256, 'ordered repeat membership');
}

function validateSourceBatch({ evidenceBytes, identity, generated, skills }, approvedRows, approvedEvidenceSha256, membershipError) {
  const evidence = JSON.parse(evidenceBytes.toString('utf8'));
  assert.equal(evidence.schemaVersion, 1, 'source-only schema');
  assert.equal(evidence.status, 'SOURCE_CAPTURED_NOT_ADMITTED', 'source-only status');
  assert.deepEqual(evidence.records.map(row => row.equipmentId), approvedRows.map(row => row.equipmentId), membershipError);

  const general = equipIds(identity.records, row => row.entity === 'Equipment' && row.population === 'GENERAL_SSR');
  const publicIds = new Set(generated.equipment.map(row => row.equipmentId));
  const canonicalSkills = new Set(skills.records.map(row => row.skillId));
  for (const [i, expected] of approvedRows.entries()) {
    const row = evidence.records[i];
    assert(general.has(row.equipmentId) && publicIds.has(row.equipmentId), 'admitted general SSR equipment endpoint');
    assert.deepEqual([row.equipmentRow, row.skillRow, row.stageRow],
      [expected.equipmentRow, expected.skillRow, expected.stageRow], 'physical source rows');
    assert.deepEqual(row.orderedSkillLevels, [10, 20, 30, 40, 50], 'native ordered skill levels');
    assert(Array.isArray(row.orderedSkillIds) && row.orderedSkillIds.length === 5
      && new Set(row.orderedSkillIds).size === 5
      && row.orderedSkillIds.every(id => Number.isSafeInteger(id) && id > 0), 'native ordered skill IDs');
    assert(row.maxEffectSkillId === expected.maxEffectSkillId
      && row.orderedSkillIds.at(-1) === expected.maxEffectSkillId, 'terminal exact SkillInfo join');
    assert(!canonicalSkills.has(row.maxEffectSkillId), 'existing canonical Skill overlap requires separate review');
    assert(typeof row.sourceName === 'string' && row.sourceName.length > 0
      && typeof row.sourceDesc === 'string' && row.sourceDesc.length > 0, 'raw Name and Desc');
  }
  assert.equal(createHash('sha256').update(evidenceBytes).digest('hex'), approvedEvidenceSha256, 'reviewed raw source evidence bytes');
}
