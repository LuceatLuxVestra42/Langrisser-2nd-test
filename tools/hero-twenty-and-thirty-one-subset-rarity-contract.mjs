import assert from 'node:assert/strict';
import { HERO_MINIMAL_DETAIL_TWENTY_BATCH_PATH } from './hero-minimal-detail-twenty-batch-contract.mjs';
import { HERO_MINIMAL_DETAIL_THIRTY_ONE_BATCH_PATH } from './hero-minimal-detail-thirty-one-batch-contract.mjs';

export const subsetRarityEvidencePath = 'evidence/source/hero-rarity-twenty-and-thirty-one-subset.v1.json';
export const subsetRarityDecisionPath = 'docs/decisions/hero-twenty-and-thirty-one-subset-minimal-rarity-publication.v1.json';
// Each tuple names a HeroInfo ID, its observed array index and its numeric Rank.
const twenty = [
  [58, 57, 3], [59, 58, 4], [61, 60, 4], [62, 61, 3],
  [63, 62, 4], [64, 63, 4], [65, 64, 4], [66, 65, 4],
  [87, 85, 4], [88, 86, 4], [91, 88, 4], [92, 89, 4],
  [93, 90, 4], [94, 91, 4], [95, 92, 3], [96, 93, 3],
  [97, 94, 4], [98, 95, 4], [99, 96, 4], [100, 97, 4],
];
const thirtyOneSubset = [
  [99164, 146, 4], [99165, 147, 4], [99166, 148, 4], [99167, 149, 3],
  [99168, 150, 4], [99169, 151, 4], [99170, 152, 4], [99171, 153, 4],
  [99172, 154, 4], [99173, 155, 4], [99174, 156, 4], [99175, 157, 4],
  [99176, 158, 4], [99177, 159, 4], [99178, 160, 4], [99179, 161, 4],
  [99180, 162, 4], [99181, 163, 4], [99182, 164, 4], [99183, 165, 4],
  [99184, 166, 4], [99185, 167, 4], [99186, 168, 4], [99187, 169, 4],
  [99188, 170, 4], [99189, 171, 4], [99190, 172, 4], [99191, 173, 4],
  [99192, 174, 4], [99193, 175, 4],
];
const subsetRaritySource = [...twenty, ...thirtyOneSubset];
export const subsetRarityIds = subsetRaritySource.map(([heroId]) => heroId);
const rarityScope = 'CN ConfigData snapshot 2026-09-02';
const retainedRanks = 'evidence/source/configdata/ConfigDataRankInfo.json';

export function validateSubsetRarityOwner(evidence, rankInfo, identities, owner) {
  if (evidence.schemaVersion !== 1 || evidence.sourceScope !== rarityScope
    || evidence.repository !== 'LuceatLuxVestra42/langrisser-future-guide'
    || evidence.commit !== '6475e63ee23d18adf733756c26a14fa9e3ed662c'
    || evidence.heroInfo.path !== 'data/configdata/ConfigDataHeroInfo.json'
    || evidence.heroInfo.blobSha1 !== '728daab3370f0c7779449663ea02e638677944d4'
    || evidence.rankInfo.path !== 'data/configdata/ConfigDataRankInfo.json'
    || evidence.rankInfo.blobSha1 !== 'c8a5bb9ece5e3d2869075da68c98f5e3e88f3c0b'
    || evidence.heroInfo.bytes !== 16894185 || evidence.rankInfo.bytes !== 261
    || evidence.records.length !== subsetRaritySource.length || evidence.rankInfo.definitions.length !== 2) {
    throw new Error('Subset rarity pinned source metadata or excerpt scope mismatch');
  }
  for (const [i, [id, label]] of [[3, 'SR'], [4, 'SSR']].entries()) {
    const def = evidence.rankInfo.definitions[i];
    if (def.ID !== id || def.idLocator !== `#/${id}/ID` || def.labelLocator !== `#/${id}/Desc`
      || def.Desc !== label || rankInfo[id]?.ID !== id || rankInfo[id]?.Desc !== label) {
      throw new Error('Subset RankInfo definition mismatch for Rank ' + id);
    }
  }
  for (const [i, [heroId, index, rank]] of subsetRaritySource.entries()) {
    const row = evidence.records[i];
    if (row.ID !== heroId || row.idLocator !== `#/${index}/ID` || row.rankLocator !== `#/${index}/Rank`) {
      throw new Error('Hero ' + heroId + ' rarity source ID or locator mismatch');
    }
    if (row.Rank !== rank) throw new Error(`Hero ${heroId} source Rank expected ${rank}, actual ${row.Rank}`);
  }
  if (owner.schemaVersion !== 1 || owner.sourceScope !== rarityScope) throw new Error('Subset rarity Owner scope mismatch');
  return evidence.records.map(({ ID, Rank }, i) => {
    const matches = owner.records.filter(row => row.heroId === ID);
    const [row] = matches;
    if (matches.length !== 1 || !identities.records.some(hero => hero.heroId === ID) || row.rankId !== Rank
      || row.provenance?.rank !== subsetRarityEvidencePath + '#/records/' + i + '/Rank') {
      throw new Error('Hero ' + ID + ' rarity Owner rank attribution mismatch');
    }
    if (row.label !== rankInfo[Rank].Desc || row.provenance?.label !== `${retainedRanks}#/${Rank}/Desc`) {
      throw new Error('Hero ' + ID + ' rarity Owner label attribution mismatch');
    }
    return row;
  });
}

export function validateSubsetRarityDecision(decision, ownerRows) {
  if (!decision) throw new Error('Subset rarity publication decision missing');
  if (decision.status !== 'APPROVED') throw new Error('Subset rarity publication status: ' + decision.status);
  assert.deepEqual(Object.keys(decision).sort(),
    ['approval', 'consumers', 'decisionType', 'position', 'schemaVersion', 'sourceScope', 'status', 'surface']);
  if (decision.schemaVersion !== 1 || decision.decisionType !== 'TWENTY_AND_THIRTY_ONE_SUBSET_BASE_RARITY'
    || decision.approval?.role !== 'USER' || !decision.approval.quote?.trim()
    || decision.sourceScope !== rarityScope || decision.surface !== 'HERO_MINIMAL_DETAIL'
    || decision.position !== 'AFTER_REVIEWED_NAME_BEFORE_OWN_EXCLUSIVE_EQUIPMENT') {
    throw new Error('Subset rarity publication scope mismatch');
  }
  const consumers = [[HERO_MINIMAL_DETAIL_TWENTY_BATCH_PATH, twenty], [HERO_MINIMAL_DETAIL_THIRTY_ONE_BATCH_PATH, thirtyOneSubset]];
  assert.equal(decision.consumers.length, consumers.length, 'Subset rarity consumer count');
  const byHero = new Map(ownerRows.map(row => [row.heroId, row]));
  return consumers.map(([path, source], groupIndex) => {
    const group = decision.consumers[groupIndex];
    assert.deepEqual(Object.keys(group).sort(), ['heroes', 'path']);
    assert.equal(group.path, path, 'Subset rarity consumer path');
    assert.equal(group.heroes.length, source.length, 'Subset rarity approval size');
    for (const [i, [heroId]] of source.entries()) {
      const { rankId, label } = byHero.get(heroId);
      assert.deepEqual(group.heroes[i], { heroId, rankId, label }, 'Subset rarity approval attribution for Hero ' + heroId);
    }
    return group.heroes;
  });
}
