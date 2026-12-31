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

function equipIds(rows, selected) {
  return new Set(rows.filter(selected).map(row => row.id));
}

export function validateGeneralSsrMaxEffectSource({ evidenceBytes, identity, generated, skills }) {
  const evidence = JSON.parse(evidenceBytes.toString('utf8'));
  assert.equal(evidence.schemaVersion, 1, 'source-only schema');
  assert.equal(evidence.status, 'SOURCE_CAPTURED_NOT_ADMITTED', 'source-only status');
  assert.deepEqual(evidence.records.map(row => row.equipmentId), approvedRows.map(row => row.equipmentId), 'ordered pilot membership');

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
