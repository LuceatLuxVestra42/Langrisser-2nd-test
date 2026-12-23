import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { loadPublicNormalSoldierLocalization, loadValidatedNormalSoldierKoLocalization, parseNormalSoldierSource, validateNormalSoldierKoLocalization } from './validate-normal-soldier-ko-localization.mjs';

const sourcePath = 'evidence/localization/source/normal-soldier-names-ko.v1.txt';
const evidencePath = 'evidence/localization/normal-soldier-names-ko.v1.json';
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const [soldiers, canonical, evidence, manifest, rawSource, spBytes] = await Promise.all([
  read('canonical/soldiers.v1.json'),
  read('canonical/normal-soldier-localizations-ko.v1.json'),
  read(evidencePath),
  read('evidence/localization/source/normal-soldier-names-ko.source-manifest.v1.json'),
  readFile(sourcePath),
  readFile('evidence/source/configdata/ConfigDataSPSoldierInfo.records-all-sp-soldiers.v1.json'),
]);
assert.equal(createHash('sha256').update(spBytes).digest('hex'), 'ba41a6a37c873a5cc6196bd3135d2b656896e808741cd2b1df56a555ab888500');
const publicIds = JSON.parse(spBytes).records.map(row => row.NormalSoliderId).sort((a, b) => a - b);
assert.equal(new Set(publicIds).size, 56);
const publicIdentities = { schemaVersion: 1, records: publicIds.map(id => ({ entity: 'Soldier', id, variant: 'NORMAL' })) };
const args = { soldiers, publicIdentities, canonical, evidence, manifest, rawSource };
const lowTier = [
  [100, '창병', 21, 1], [200, '보병', 41, 21], [300, '기병', 62, 42],
  [303, '늑대', 65, 45], [400, '히포그리프', 83, 63],
];
const added = [[500, "머맨", 99, 79], [600, "궁수", 113, 93], [617, "마법 견습생", 122, 102], [625, "궁기병", 127, 107], [800, "승병", 145, 125], [1000, "해골병사", 160, 140], [1102, "도적", 177, 157]];
const t2 = [
  [101, '정예 창병', 22, 2], [201, '정예 보병', 42, 22], [301, '정예 기병', 63, 43],
  [401, '그리폰', 84, 64], [601, '엘프', 114, 94],
];
const final22 = [[103, "아마존", 24, 4], [104, "바위 골렘", 25, 5], [213, "오크", 46, 26], [228, "투사", 50, 30], [234, "메이드", 52, 32], [304, "본디노", 66, 46], [323, "팔라딘", 72, 52], [407, "그렘린", 87, 67], [416, "페가수스", 90, 70], [501, "마스터 머맨", 100, 80], [503, "랍스터", 102, 82], [603, "발리스타", 116, 96], [604, "다크 엘프", 117, 97], [618, "마법 수련생", 123, 103], [619, "견습 마녀", 124, 104], [628, "샤프슈터", 128, 108], [801, "전도사", 146, 126], [808, "무투승", 150, 130], [1003, "해골 전사", 161, 141], [1012, "해골 사수", 164, 144], [1100, "로그", 175, 155], [1108, "쿠노이치", 180, 160]];
const approved = [
  ...final22,
  ...t2,
  ...added,
  ...lowTier,
  [131, "교국 위병", 35, 15], [133, "성스러운 방패 친위대", 37, 17], [134, "파도를 부르는 자", 38, 18], [135, "산맥의 수호자", 39, 19], [202, "중장 보병", 43, 23], [219, "오우거", 48, 28], [246, "바바리안", 56, 36], [247, "사막 용병단", 57, 37], [249, "상아 부대", 59, 39], [250, "숲의 무용가", 60, 40], [251, "광야의 격투가", 61, 41], [302, "중장기병", 64, 44], [317, "근위기병", 70, 50], [333, "유니콘", 75, 55], [334, "다크 스콜피온", 76, 56], [336, "머신 나이트", 77, 57], [337, "골든 나이트", 78, 58], [338, "왕도마뱀 기사", 79, 59], [339, "불꽃 집행자", 80, 60], [341, "밀림 켄타우로스", 82, 62], [403, "천사", 86, 66], [420, "아이언 엔젤", 92, 72], [424, "태양의 전투매", 95, 75], [425, "무지개 페가수스", 96, 76], [426, "암흑 크리스탈 용기병", 97, 77], [427, "검은 페가수스 나이트", 98, 78], [502, "머맨 로드", 101, 81], [510, "리자드 맨", 105, 85], [512, "심해의 해적", 107, 87], [513, "빙하 원소", 108, 88], [515, "섬의 특사", 110, 90], [516, "명계의 손길", 111, 91], [517, "파도의 역린", 112, 92], [613, "화염 저격수", 120, 100], [616, "투석기", 121, 101], [635, "드워프 모험가", 131, 111], [639, "공성 쇠뇌", 135, 115], [640, "요정 예언자", 136, 116], [642, "갑판 포병", 138, 118], [643, "황야 탐사대", 139, 119], [645, "마법술사", 141, 121], [646, "외날개의 화살", 142, 122], [647, "금지된 숲의 영령술사", 143, 123], [648, "제이드 날개 궁수", 144, 124], [813, "숲의 사제", 153, 133], [814, "속죄자", 154, 134], [818, "빛의 세인트", 158, 138], [1006, "중장 해골", 162, 142], [1009, "듀라한", 163, 143], [1032, "늑대인간", 167, 147], [1033, "죽음의 도끼병", 168, 148], [1035, "계약 마법 조각상", 170, 150], [1036, "지옥 마핵", 171, 151], [1037, "마충 거대 수호자", 172, 152], [1038, "결정체 마령", 173, 153], [1104, "사무라이", 178, 158], [1112, "고블린 나이트", 182, 162], [1114, "밀림 나이트엘프", 184, 164], [1115, "방주의 암살자", 185, 165], [1116, "아인 유랑자", 186, 166], [1117, "암흑 날개 가시", 187, 167], [1118, "심해의 복수자", 188, 168],
  [102, '중장 창병', 23, 3], [105, '대지 골렘', 26, 6], [106, '할버드', 27, 7],
  [112, '용암 골렘', 28, 8], [128, '수정 골렘', 32, 12],
  [340, '상아 굴복자', 81, 61], [806, '무녀', 149, 129], [817, '바람과 꽃을 찬송하는 자', 157, 137], [819, '산별 구조대', 159, 139],
];
const admittedIds = [...publicIds, ...approved.map(([id]) => id)].sort((a, b) => a - b);
assert.deepEqual(canonical.records.map(row => row.soldierId), admittedIds);
assert.deepEqual(evidence.records.map(row => row.soldierId), admittedIds);
const sourceRows = parseNormalSoldierSource(rawSource.toString('utf8'));
assert.deepEqual(manifest.excludedNonTargetIds, sourceRows.filter(row => !admittedIds.includes(row.id)).map(row => row.id).sort((a, b) => a - b));
for (const [id, nameKo, line, row] of approved) {
  assert.deepEqual(sourceRows.find(r => r.id === id), { id, name: nameKo, line, row });
  assert.deepEqual(evidence.records.find(r => r.soldierId === id), {
    soldierId: id, nameKo, sourceArtifact: sourcePath, sourceLocator: `SoldierID=${id}`,
    sourceLine: line, sourceRow: row, evidenceClass: 'A',
  });
  assert.deepEqual(canonical.records.find(r => r.soldierId === id), {
    soldierId: id, nameKo, evidenceClass: 'A', provenance: `${evidencePath}#SoldierID=${id}`,
  });
}
const validated = validateNormalSoldierKoLocalization(args);
assert.equal(validated.localizedCount, 166);
assert.equal(validated.excludedCount, 2);
const root = process.cwd();
const full = await loadValidatedNormalSoldierKoLocalization(root);
assert.deepEqual(full.canonical.records, canonical.records);
assert.equal(full.result.localizedCount, 166);
const publicNames = (await loadPublicNormalSoldierLocalization(root)).normalLocalizations.records;
assert.deepEqual(publicNames.map(row => row.soldierId), publicIds);
assert.deepEqual(publicNames.map(({ soldierId, nameKo }) => [soldierId, nameKo]),
  publicIds.map(id => [id, sourceRows.find(row => row.id === id).name]));
assert.deepEqual(publicNames, validated.publicRecords);

assert.throws(() => parseNormalSoldierSource('SoldierID\t한국명\n115\t\t빈 이름'), /malformed source row/);
assert.throws(() => parseNormalSoldierSource('SoldierID\t한국명\n115\t'), /empty\/malformed Korean name/);
const fail = (change, pattern) => {
  const input = structuredClone(args);
  change(input);
  assert.throws(() => validateNormalSoldierKoLocalization(input), pattern);
};
const priorScope = 'Korean display labels for the 56 existing public NORMAL Soldier endpoints and four internal NORMAL identities (340, 806, 817, 819). This evidence does not establish the full NORMAL Soldier population.';
fail(x => { x.manifest.claimScope = priorScope; }, /claim scope mismatch$/);
fail(x => { x.canonical.sourceScope = priorScope + ' Official Korean-server provenance is unverified.'; }, /canonical scope mismatch$/);
fail(x => { x.manifest.selectedRowCount = 60; }, /manifest selected row count mismatch$/);
fail(x => {
  x.canonical.records.find(r => r.soldierId === 102).nameKo = x.evidence.records.find(r => r.soldierId === 102).nameKo = '대지 골렘';
}, /source\/canonical name mismatch 102$/);
const row340 = rows => rows.find(row => row.soldierId === 340);
const neighbor = sourceRows.find(row => row.line === 80);
assert.deepEqual(neighbor, { id: 339, name: '불꽃 집행자', line: 80, row: 60 });
fail(x => { row340(x.evidence.records).sourceLine = neighbor.line; }, /evidence locator or schema mismatch 340/);
fail(x => {
  row340(x.evidence.records).nameKo = neighbor.name;
  row340(x.canonical.records).nameKo = neighbor.name;
}, /source\/canonical name mismatch 340/);
fail(x => { x.soldiers.records = x.soldiers.records.filter(row => row.id !== 340); }, /expected one registered NORMAL identity for 340/);
fail(x => { x.soldiers.records.find(row => row.id === 340).variant = 'SP'; }, /expected one registered NORMAL identity for 340/);
fail(x => { x.manifest.targetIds = x.manifest.targetIds.filter(id => id !== 340); }, /manifest approved target ID set mismatch/);
fail(x => {
  const rows = x.evidence.records;
  const index = rows.findIndex(row => row.soldierId === 806);
  rows[index] = structuredClone(row340(rows));
  assert.equal(rows.length, 166);
  assert.equal(rows.filter(row => row.soldierId === 340).length, 2);
  assert.ok(!rows.some(row => row.soldierId === 806));
}, /duplicate evidence ID/);
fail(x => { x.canonical.records.pop(); }, /coverage mismatch/);
fail(x => { x.canonical.records.push({ ...x.canonical.records[0], soldierId: 999999 }); }, /coverage mismatch/);
fail(x => { x.canonical.records[1].soldierId = x.canonical.records[0].soldierId; }, /duplicate canonical ID/);
fail(x => { x.canonical.records[0].nameKo += 'X'; }, /name mismatch/);
fail(x => { x.canonical.records.find(row => row.soldierId === 806).nameKo += 'X'; }, /name mismatch 806/);
fail(x => { x.canonical.records[0].soldierId = 999999; }, /target ID set mismatch/);
fail(x => { x.canonical.records[0].soldierId = 136; }, /target ID set mismatch/);
fail(x => { x.evidence.records.pop(); }, /coverage mismatch/);
fail(x => { x.evidence.records[0].nameKo += 'X'; }, /name mismatch/);
fail(x => { x.canonical.records[0].provenance += 'x'; }, /provenance or schema mismatch/);
for (const field of ['sourceLocator', 'sourceLine', 'sourceRow']) {
  fail(x => { x.evidence.records.find(row => row.soldierId === 817)[field] = -1; }, /evidence locator or schema mismatch 817/);
}
fail(x => { x.rawSource = Buffer.from(rawSource.toString('utf8').replace('115\t', '115\t\t')); }, /source hash mismatch/);
fail(x => {
  x.rawSource = Buffer.from(rawSource.toString('utf8').replace('115\t근위창병', '115\t'));
  x.manifest.sourceSha256 = createHash('sha256').update(x.rawSource).digest('hex');
  x.manifest.sourceBytes = x.rawSource.length;
}, /source hash mismatch/);
fail(x => { x.manifest.sourceSha256 = '0'.repeat(64); }, /source provenance mismatch/);

// An admitted identity and an exact source name still require separate localization approval.
const with136 = structuredClone(args);
with136.soldiers.records.push({
  entity: 'Soldier', id: 136, variant: 'NORMAL',
  provenance: 'evidence/source/configdata/ConfigDataSoldierInfo.records-hero-15-normal-identities.v1.json#ID=136',
});
assert.deepEqual(validateNormalSoldierKoLocalization(with136), validated);
const replacement = { id: 136, name: '잿빛 호위대', line: 40, row: 20 };
assert.deepEqual(sourceRows.find(row => row.id === 136), replacement);
const c = with136.canonical.records.find(row => row.soldierId === 819);
Object.assign(c, { soldierId: 136, nameKo: replacement.name, provenance: `${evidencePath}#SoldierID=136` });
const e = with136.evidence.records.find(row => row.soldierId === 819);
Object.assign(e, { soldierId: 136, nameKo: replacement.name, sourceLocator: 'SoldierID=136', sourceLine: 40, sourceRow: 20 });
with136.manifest.targetIds = with136.manifest.targetIds.map(id => id === 819 ? 136 : id).sort((a, b) => a - b);
with136.manifest.excludedNonTargetIds = with136.manifest.excludedNonTargetIds.map(id => id === 136 ? 819 : id).sort((a, b) => a - b);
for (const doc of [with136.canonical, with136.evidence]) {
  doc.records.sort((a, b) => a.soldierId - b.soldierId);
  assert.equal(doc.records.length, 166);
  assert.deepEqual(doc.records.map(row => row.soldierId), with136.manifest.targetIds);
}
assert.equal(with136.publicIdentities.records.length, 56);
assert.throws(() => validateNormalSoldierKoLocalization(with136), /manifest approved target ID set mismatch/);

process.stdout.write('NORMAL Soldier KO localization negatives: PASS (source, keys, ordering, name, locators, provenance, coherent 136 substitution)\n');
fail(x => { x.evidence.records.find(r => r.soldierId === 131).sourceLocator = 'SoldierID=133'; }, /evidence locator or schema mismatch 131/);
fail(x => { x.canonical.records.find(r => r.soldierId === 640).nameKo = '신령 예언자'; }, /source\/canonical name mismatch 640/);

fail(x => {
  x.canonical.records[0].nameKo = x.evidence.records[0].nameKo = '보병';
}, /source\/canonical name mismatch 100$/);
fail(x => { x.canonical.records[0].provenance = evidencePath + '#SoldierID=200'; }, /canonical provenance or schema mismatch 100$/);
const addedIds = added.map(([id]) => id);
const prevHash = obj => createHash('sha256').update(JSON.stringify(obj, null, 2) + '\n').digest('hex');
const previous = structuredClone({ canonical, evidence, manifest });
const finalIds = final22.map(([id]) => id);
for (const doc of [previous.canonical, previous.evidence]) doc.records = doc.records.filter(r => !finalIds.includes(r.soldierId));
previous.manifest.targetIds = previous.manifest.targetIds.filter(id => !finalIds.includes(id));
previous.manifest.excludedNonTargetIds = [...previous.manifest.excludedNonTargetIds, ...finalIds].sort((a,b) => a-b);
previous.manifest.selectedRowCount = 144;
const beforeFinal = previous.manifest.claimScope.replace(/110 internal NORMAL identities \([\d, ]+\)/,
  `eighty-eight internal NORMAL identities (${previous.manifest.targetIds.filter(id => !publicIds.includes(id)).join(', ')})`);
previous.canonical.sourceScope = previous.canonical.sourceScope.replace(previous.manifest.claimScope, beforeFinal);
previous.manifest.claimScope = beforeFinal;
previous.manifest.extraction = previous.manifest.extraction.replace('62 additional T3 IDs, twelve T1 IDs and 27 T2 IDs', '62 additional T3 IDs, twelve T1 IDs and five T2 pilot IDs');
previous.manifest.knownLimitations[1] = previous.manifest.knownLimitations[1].replace('110 internal', '88 internal');
assert.equal(prevHash(previous.canonical), '87b12042069c065d2db3deb73c569e42adc715fcf6518b2ab78b7cc91dc652c6');
assert.equal(prevHash(previous.evidence), '0f01dd21b0c0bed4f14062792d030fe5b7d70b49582dca5c84f5fdad678fd4a5');
assert.equal(prevHash(previous.manifest), '5af193fa8e24d2f185f29ef1f5569d803ad775d495952105ce2ba090a819ef16');
const t2Ids = t2.map(([id]) => id);
for (const doc of [previous.canonical, previous.evidence]) doc.records = doc.records.filter(r => !t2Ids.includes(r.soldierId));
const beforeT2 = previous.manifest;
beforeT2.targetIds = beforeT2.targetIds.filter(id => !t2Ids.includes(id));
beforeT2.excludedNonTargetIds = [...beforeT2.excludedNonTargetIds, ...t2Ids].sort((a, b) => a - b);
beforeT2.selectedRowCount = 139;
const scopeBeforeT2 = beforeT2.claimScope.replace(/eighty-eight internal NORMAL identities \([\d, ]+\)/,
  `eighty-three internal NORMAL identities (${beforeT2.targetIds.filter(id => !publicIds.includes(id)).join(', ')})`);
previous.canonical.sourceScope = previous.canonical.sourceScope.replace(beforeT2.claimScope, scopeBeforeT2);
beforeT2.claimScope = scopeBeforeT2;
beforeT2.extraction = beforeT2.extraction.replace('62 additional T3 IDs, twelve T1 IDs and five T2 pilot IDs', '62 additional T3 IDs five T1 pilot IDs and seven further T1 IDs');
beforeT2.knownLimitations[1] = beforeT2.knownLimitations[1].replace('88 internal', '83 internal');
assert.equal(prevHash(previous.canonical), 'd7aba80b8f07be952d03eb3dd6f2e6cc2728e899e238ca6d0290a58c72a41686');
assert.equal(prevHash(previous.evidence), '63971786f5c90cbd7266e96250aeba823e29385bbff8b6c9f3274ec27d99e559');
assert.equal(prevHash(previous.manifest), '8570a6778dee6ed01d6fca61c98001267b92f0a64e899479b6bb5f996b6419ce');

for (const doc of [previous.canonical, previous.evidence]) doc.records = doc.records.filter(r => !addedIds.includes(r.soldierId));
previous.manifest.targetIds = previous.manifest.targetIds.filter(id => !addedIds.includes(id));
previous.manifest.excludedNonTargetIds = [...previous.manifest.excludedNonTargetIds, ...addedIds].sort((a,b) => a-b);
previous.manifest.selectedRowCount = 132;
const previousScope = previous.manifest.claimScope.replace(/eighty-three internal NORMAL identities \([\d, ]+\)/,
  `seventy-six internal NORMAL identities (${previous.manifest.targetIds.filter(id => !publicIds.includes(id)).join(', ')})`);
previous.canonical.sourceScope = previous.canonical.sourceScope.replace(previous.manifest.claimScope, previousScope);
previous.manifest.claimScope = previousScope;
previous.manifest.extraction = previous.manifest.extraction.replace('five T1 pilot IDs and seven further T1 IDs', 'and five T1 pilot IDs');
previous.manifest.knownLimitations[1] = previous.manifest.knownLimitations[1].replace('83 internal', '76 internal');
assert.equal(prevHash(previous.canonical), '940bc634eca49af9ce6311c81129027ee8af78b7391a7b7dd46d977ed9809e9a');
assert.equal(prevHash(previous.evidence), 'cf4e7ace1bf431e44d091f6d78b1276dcad1fe04a799db66b12e73d7a6f5b789');
assert.equal(prevHash(previous.manifest), '74e7141c91c78e37f1e4c2d7e22bcb93c67c89fb4d837838207593a4ca3ff4c0');
const lowIds = lowTier.map(([id]) => id);
const prior = structuredClone(previous);
const priorHash = obj => createHash('sha256').update(JSON.stringify(obj, null, 2) + '\n').digest('hex');
for (const doc of [prior.canonical, prior.evidence]) doc.records = doc.records.filter(r => !lowIds.includes(r.soldierId));
const m = prior.manifest;
m.targetIds = m.targetIds.filter(id => !lowIds.includes(id));
m.excludedNonTargetIds = [...m.excludedNonTargetIds, ...lowIds].sort((a, b) => a - b);
m.selectedRowCount = m.targetIds.length;
const oldPrivate = m.targetIds.filter(id => !publicIds.includes(id));
const oldScope = m.claimScope.replace(/seventy-six internal NORMAL identities \([\d, ]+\)/,
  `seventy-one internal NORMAL identities (${oldPrivate.join(', ')})`);
prior.canonical.sourceScope = prior.canonical.sourceScope.replace(m.claimScope, oldScope);
m.claimScope = oldScope;
m.extraction = m.extraction.replace('five T3 pilot IDs, 62 additional T3 IDs and five T1 pilot IDs', 'five pilot IDs and 62 approved internal IDs');
m.knownLimitations[1] = m.knownLimitations[1].replace('76 internal', '71 internal');
assert.equal(priorHash(prior.canonical), 'ffedf2db7a0ad6ea007c18fa32f2eda3494eedfd37a06e87ec849a68c1d2c49a');
assert.equal(priorHash(prior.evidence), '09955163234764774039cc9ea7de40d21876a4d1d0c65bc8ee8a98347789340f');
assert.equal(priorHash(m), '69ce3cbbc80c29458185f51010cefc995de05140036c98cb287ada3ca35fbdf9');
console.log('Low-tier Korean label controls: PASS (5 Project labels and restored owners)');

fail(x => { x.canonical.records.find(r => r.soldierId === 500).provenance = evidencePath + '#SoldierID=600'; }, /canonical provenance or schema mismatch 500$/);

fail(x => { x.canonical.records.find(r => r.soldierId === 101).nameKo = '정예 보병'; }, /source\/canonical name mismatch 101$/);
fail(x => { x.evidence.records.find(r => r.soldierId === 101).sourceLine = 42; }, /evidence locator or schema mismatch 101$/);
fail(x => { x.canonical.records.find(r => r.soldierId === 101).provenance = evidencePath + '#SoldierID=201'; },
  /canonical provenance or schema mismatch 101$/);
console.log('T2 pilot Project names: PASS (5 labels and restored pre-T2 owners)');
