import assert from 'node:assert/strict';
import { HERO_MINIMAL_DETAIL_FORTY_BATCH_PATH } from './hero-minimal-detail-forty-batch-contract.mjs';
import { HERO_MINIMAL_DETAIL_THIRTY_ONE_BATCH_PATH } from './hero-minimal-detail-thirty-one-batch-contract.mjs';

export const remainingRarityEvidencePath = 'evidence/source/hero-rarity-99197-and-forty-batch.v1.json';
export const remainingRarityDecisionPath = 'docs/decisions/hero-99197-and-forty-minimal-base-rarity-publication.v1.json';
// Each tuple names a HeroInfo ID, its observed array index and its numeric Rank.
const remainingThirtyOne = [
  [99197, 179, 4],
];
const forty = [
  [99198, 180, 4], [99199, 181, 4], [99203, 185, 4], [99204, 186, 4],
  [99205, 187, 4], [99206, 188, 4], [99207, 189, 4], [99208, 190, 4],
  [99212, 194, 4], [99213, 195, 4], [99214, 196, 4], [99215, 197, 4],
  [99216, 198, 4], [99217, 199, 4], [99218, 200, 4], [99219, 201, 4],
  [99220, 202, 4], [99221, 203, 4], [99225, 207, 6], [99226, 208, 4],
  [99227, 209, 4], [99228, 210, 4], [99229, 211, 4], [99230, 212, 4],
  [99231, 213, 4], [99233, 215, 4], [99234, 216, 4], [99238, 220, 4],
  [99239, 221, 4], [99240, 222, 4], [99241, 223, 4], [99243, 225, 4],
  [99244, 226, 4], [99249, 231, 4], [99250, 232, 4], [99252, 234, 4],
  [99253, 235, 4], [99254, 236, 4], [99255, 237, 4], [99259, 241, 4],
];
const remainingRaritySource = [...remainingThirtyOne, ...forty];
export const remainingRarityIds = remainingRaritySource.map(([heroId]) => heroId);
const rarityScope = 'CN ConfigData snapshot 2026-09-02';
const retainedRanks = 'evidence/source/configdata/ConfigDataRankInfo.json';

export function validateRemainingRarityOwner(evidence, rankInfo, identities, owner) {
  if (evidence.schemaVersion !== 1 || evidence.sourceScope !== rarityScope
    || evidence.repository !== 'LuceatLuxVestra42/langrisser-future-guide'
    || evidence.commit !== '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    || evidence.heroInfo.path !== 'data/configdata/ConfigDataHeroInfo.json'
    || evidence.heroInfo.blobSha1 !== '728daab3370f0c7779449663ea02e638677944d4'
    || evidence.rankInfo.path !== 'data/configdata/ConfigDataRankInfo.json'
    || evidence.rankInfo.blobSha1 !== 'c8a5bb9ece5e3d2869075da68c98f5e3e88f3c0b'
    || evidence.heroInfo.bytes !== 16894185 || evidence.rankInfo.bytes !== 261
    || evidence.records.length !== remainingRaritySource.length || evidence.rankInfo.definitions.length !== 2) {
    throw new Error('Remaining rarity pinned source metadata or excerpt scope mismatch');
  }
  for (const [i, [id, label]] of [[4, 'SSR'], [6, 'LLR']].entries()) {
    const def = evidence.rankInfo.definitions[i];
    if (def.ID !== id || def.idLocator !== `#/${id}/ID` || def.labelLocator !== `#/${id}/Desc`
      || def.Desc !== label || rankInfo[id]?.ID !== id || rankInfo[id]?.Desc !== label) {
      throw new Error('Remaining RankInfo definition mismatch for Rank ' + id);
    }
  }
  for (const [i, [heroId, index, rank]] of remainingRaritySource.entries()) {
    const row = evidence.records[i];
    if (row.ID !== heroId || row.idLocator !== `#/${index}/ID` || row.rankLocator !== `#/${index}/Rank`) {
      throw new Error('Hero ' + heroId + ' rarity source ID or locator mismatch');
    }
    if (row.Rank !== rank) throw new Error(`Hero ${heroId} source Rank expected ${rank}, actual ${row.Rank}`);
  }
  if (owner.schemaVersion !== 1 || owner.sourceScope !== rarityScope) throw new Error('Remaining rarity Owner scope mismatch');
  return evidence.records.map(({ ID, Rank }, i) => {
    const matches = owner.records.filter(row => row.heroId === ID);
    const [row] = matches;
    if (matches.length !== 1 || !identities.records.some(hero => hero.heroId === ID) || row.rankId !== Rank
      || row.provenance?.rank !== remainingRarityEvidencePath + '#/records/' + i + '/Rank') {
      throw new Error('Hero ' + ID + ' rarity Owner rank attribution mismatch');
    }
    if (row.label !== rankInfo[Rank].Desc || row.provenance?.label !== `${retainedRanks}#/${Rank}/Desc`) {
      throw new Error('Hero ' + ID + ' rarity Owner label attribution mismatch');
    }
    return row;
  });
}

export function validateRemainingRarityDecision(decision, ownerRows) {
  if (!decision) throw new Error('Remaining rarity publication decision missing');
  if (decision.status !== 'APPROVED') throw new Error('Remaining rarity publication status: ' + decision.status);
  assert.deepEqual(Object.keys(decision).sort(),
    ['approval', 'consumers', 'decisionType', 'position', 'schemaVersion', 'sourceScope', 'status', 'surface']);
  if (decision.schemaVersion !== 1 || decision.decisionType !== 'HERO_99197_AND_FORTY_MINIMAL_BASE_RARITY'
    || decision.approval?.role !== 'USER' || !decision.approval.quote?.trim()
    || decision.sourceScope !== rarityScope || decision.surface !== 'HERO_MINIMAL_DETAIL'
    || decision.position !== 'AFTER_REVIEWED_NAME_BEFORE_OWN_EXCLUSIVE_EQUIPMENT') {
    throw new Error('Remaining rarity publication scope mismatch');
  }
  const consumers = [[HERO_MINIMAL_DETAIL_THIRTY_ONE_BATCH_PATH, remainingThirtyOne], [HERO_MINIMAL_DETAIL_FORTY_BATCH_PATH, forty]];
  assert.equal(decision.consumers.length, consumers.length, 'Remaining rarity consumer count');
  const byHero = new Map(ownerRows.map(row => [row.heroId, row]));
  return consumers.map(([path, source], groupIndex) => {
    const group = decision.consumers[groupIndex];
    assert.deepEqual(Object.keys(group).sort(), ['heroes', 'path']);
    assert.equal(group.path, path, 'Remaining rarity consumer path');
    assert.equal(group.heroes.length, source.length, 'Remaining rarity approval size');
    for (const [i, [heroId]] of source.entries()) {
      const { rankId, label } = byHero.get(heroId);
      assert.deepEqual(group.heroes[i], { heroId, rankId, label }, 'Remaining rarity approval attribution for Hero ' + heroId);
    }
    return group.heroes;
  });
}
