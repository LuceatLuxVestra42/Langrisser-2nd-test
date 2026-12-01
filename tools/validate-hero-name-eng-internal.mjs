import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const evidencePath = 'evidence/source/configdata/ConfigDataHeroInfo.records-hero-name-eng-pilot.v1.json';
const ownerPath = 'canonical/hero-name-eng-internal.v1.json';
const approvedRows = [
  [17, 16, 'Eggbert'],
  [18, 17, 'Imelda'],
  [20, 19, 'Sonia'],
  [21, 20, 'Vargas'],
  [99201, 183, 'Sonia'],
  [30, 29, 'Leafani'],
  [31, 30, 'Sofia'],
  [34, 33, 'Kirikaze'],
  [35, 34, 'Angelica'],
  [36, 35, 'SilverWolf'],
  [38, 37, 'Jellioru&Lela'],
  [39, 38, 'Flakia'],
  [49, 48, 'Fana'],
  [51, 50, 'Schelfaniel'],
  [99235, 217, 'Captain&Baby'],
  [54, 53, 'Listell'],
  [57, 56, 'Wiler'],
  [58, 57, 'Serena'],
  [59, 58, 'Gizlof'],
  [61, 60, 'Lambda'],
  [62, 61, 'Alfred'],
  [63, 62, 'Lainforce'],
  [64, 63, 'Brenda'],
  [65, 64, 'Virash'],
  [66, 65, 'Clarett'],
  [87, 85, 'Betty'],
  [88, 86, 'Alustriel'],
  [91, 88, 'Emilia'],
  [92, 89, 'Prime Jessica'],
  [93, 90, 'MysteryKnight'],
  [94, 91, 'Aka'],
  [95, 92, 'Olivo'],
  [96, 93, 'Meropeni'],
  [97, 94, 'Elucia'],
  [98, 95, 'Vincent'],
  [99, 96, 'Clotaire'],
  [100, 97, 'Rozenciel'],
  [101, 98, 'Helena'],
  [102, 99, 'MagusOfTheTree'],
  [103, 100, 'Sirink'],
  [104, 101, 'Alpha'],
  [105, 102, 'Mu'],
  [106, 103, 'Epsilon'],
  [99206, 188, 'Iris'],
  [81, 79, 'Iris'],
  [19, 18, 'Lester'],
  [22, 21, 'Jessica'],
  [23, 22, 'Rouga'],
  [24, 23, 'Scott'],
  [41, 40, 'Pieru'],
  [42, 41, 'Diors'],
  [43, 42, 'Anna'],
  [44, 43, 'Lyatt'],
  [45, 44, 'Keith'],
  [47, 46, 'Leticia'],
  [48, 47, 'Aaron'],
  [69, 67, 'Estelle'],
  [70, 68, 'Joshua'],
  [71, 69, 'Renne'],
  [72, 70, 'Leonhardt'],
  [73, 71, 'Olivier'],
  [74, 72, 'Klose'],
  [75, 73, 'Deedlit'],
  [76, 74, 'Ashram'],
  [77, 75, 'Parn'],
  [78, 76, 'Pirotess'],
  [79, 77, 'SakuraShinguji'],
  [80, 78, 'SumireKanzaki'],
  [82, 80, 'Yusuke'],
  [83, 81, 'Hiei'],
  [84, 82, 'Kurama'],
  [85, 83, 'Toguro'],
  [86, 84, 'Kazuma'],
  [108, 104, 'KreugerTheWicked'],
  [109, 105, 'SissiWhite'],
  [110, 106, 'Ares'],
  [111, 107, 'Maiya'],
  [112, 108, 'Towa'],
  [113, 109, 'LightOfGenesis'],
  [114, 110, 'Mariel'],
  [115, 111, 'Rozalia'],
  [116, 112, 'Noemi'],
  [118, 113, 'AutokratoIV'],
  [119, 114, 'Lucretia'],
  [120, 115, 'Florentia'],
  [121, 116, 'Tsubame'],
  [122, 117, 'Hilda'],
  [123, 118, 'Werner'],
  [124, 119, 'Christiane'],
  [125, 120, 'Licorice'],
  [126, 121, 'Patyle'],
  [127, 122, 'Renata'],
  [129, 123, 'Gustav'],
  [130, 124, 'Michelle'],
  [131, 125, 'Altina'],
  [132, 126, 'Arianrhod'],
  [133, 127, 'Rean'],
  [134, 128, 'AinzOoalGown'],
  [135, 129, 'Albedo'],
  [136, 130, 'Shalltear'],
  [137, 131, 'Wataru'],
  [138, 132, 'Himiko'],
  [139, 133, 'Shibaraku'],
  [140, 134, 'Ryou'],
  [141, 135, 'Kayura'],
  [142, 136, 'Touma'],
  [143, 137, 'GintokiSakata'],
  [144, 138, 'Kagura'],
  [145, 139, 'ShinpachiShimura'],
  [146, 140, 'Selvaria'],
  [147, 141, 'Alicia'],
  [148, 142, 'Isara'],
  [99161, 143, 'LordOfCrimson'],
  [99162, 144, 'Suzette'],
  [99163, 145, 'Transcendent'],
  [99164, 146, 'Verner'],
  [99165, 147, 'Mariandel'],
  [99166, 148, 'Wehttam'],
  [99167, 149, 'Liza'],
  [99168, 150, 'Erma'],
  [99169, 151, 'Kertesz'],
  [99170, 152, 'EmperorLoviner'],
  [99171, 153, 'TheSaintOfArk'],
  [99172, 154, 'TheConsul'],
  [99173, 155, 'IronChancellor'],
  [99174, 156, 'Azusa'],
  [99175, 157, 'Oboro'],
  [99176, 158, 'Carolian'],
  [99177, 159, 'Kaguya'],
  [99178, 160, 'Ashumere'],
  [99179, 161, 'Rostam'],
  [99180, 162, 'WanderingDuelist'],
  [99181, 163, 'Julian'],
  [99182, 164, 'Ricky'],
  [99183, 165, 'McClaine'],
  [99184, 166, 'Lightbringer'],
  [99185, 167, 'Adankelmo'],
  [99186, 168, 'SwordofLight&Shadow'],
  [99187, 169, 'GirlInShell'],
  [99188, 170, 'RioBec'],
  [99189, 171, 'Zion'],
  [99190, 172, 'Polyal'],
  [99191, 173, 'Lugner'],
  [99192, 174, 'Grunhind'],
  [99193, 175, 'Yoa&Conna'],
  [99194, 176, 'Elaine'],
  [99195, 177, 'Van'],
  [99196, 178, 'Agnes'],
  [99197, 179, 'Awakener'],
  [99198, 180, 'Amadeus'],
  [99199, 181, 'Sagny'],
  [99200, 182, 'Kirika'],
  [99202, 184, 'Excela'],
  [99203, 185, 'Nymph'],
  [99204, 186, 'Tatalia'],
  [99205, 187, 'Tourmilk'],
  [99207, 189, 'Roland'],
  [99208, 190, 'Precia'],
  [99209, 191, 'Lina'],
  [99210, 192, 'Zelgadiss'],
  [99211, 193, 'Gourry'],
  [99212, 194, 'Apotheosis'],
  [99213, 195, 'Jack'],
  [99214, 196, 'Nemia'],
  [99215, 197, 'Andriole'],
  [99216, 198, 'Eshean'],
  [99217, 199, 'Hofmann'],
  [99218, 200, 'Isolde'],
  [99219, 201, 'Jayce'],
  [99220, 202, 'Patricia'],
  [99221, 203, 'Gunn'],
  [99222, 204, 'Archanfel'],
  [99223, 205, 'Sho'],
  [99224, 206, 'Agito'],
  [99225, 207, 'SovereignOfIceAbyss'],
  [99226, 208, 'Tyrantel'],
  [99227, 209, 'Tabres'],
  [99228, 210, 'Ymir'],
  [99229, 211, 'Celica'],
  [99230, 212, 'Seraphina'],
  [99231, 213, 'Virelia'],
  [99232, 214, 'Brightsummoner'],
  [99233, 215, 'Shion'],
  [99234, 216, 'Tiana'],
  [99236, 218, 'Mack&Ginzu'],
  [99237, 219, 'Enya'],
  [99238, 220, 'Alia'],
  [99239, 221, 'Ilia'],
  [99240, 222, 'Safreen'],
  [99241, 223, 'Nornorin'],
  [99242, 224, 'Dragonslayer'],
  [99243, 225, 'Hibiscus'],
  [99244, 226, 'Randele'],
  [99245, 227, 'Marie Rose'],
  [99246, 228, 'Nyotengu'],
  [99247, 229, 'Kasumi'],
  [99248, 230, 'Sylrna'],
  [99249, 231, 'Macaera'],
  [99250, 232, 'Shem'],
  [99251, 233, 'Gazesuccubus'],
  [99252, 234, 'Lukhmaan'],
  [99253, 235, 'Abishai'],
  [99254, 236, 'Reah'],
  [99255, 237, 'Elvis'],
  [99256, 238, 'Erza'],
  [99257, 239, 'Lucy'],
  [99258, 240, 'Natsu'],
  [99259, 241, 'Rapier'],
  [99260, 242, 'Sharikh'],
  [99261, 243, 'Humbaba'],
  [99262, 244, 'Bianca'],
  [99263, 245, 'Cybele'],
  [99264, 246, 'HeavenDefier'],
  [99265, 247, 'Reiga'],
  [99266, 248, 'Sanger'],
  [99267, 249, 'Reisalin Stout'],
  [99268, 250, 'Lila Decyrus'],
  [99269, 251, 'Klaudia Valentz'],
  [99270, 252, 'Taj'],
  [99271, 253, 'Lynn'],
  [99272, 254, 'Mullin'],
  [99273, 255, 'PureZalrahda'],
  [99274, 256, 'Ranka'],
  [99275, 257, 'Ora'],
  [99276, 258, 'Miyuki'],
  [99277, 259, 'D-Boy'],
  [99278, 260, 'Shinya'],
  [99279, 261, 'Ashi'],
  [99280, 262, 'Sallune'],
  [99281, 263, 'TidalVindicator'],
  [99282, 264, 'Banshee'],
  [99283, 265, 'Kumo'],
  [99284, 266, 'Gai'],
  [99285, 267, 'Shurato'],
  [99286, 268, 'Reiga'],
  [99287, 269, 'Necroblade'],
];
const heroIds = approvedRows.map(([id]) => id);
const source = {
  repository: 'LuceatLuxVestra42/langrisser-future-guide',
  commit: '6475e63ee23d18adf733756c26a14fa9e3ed662c',
  path: 'data/configdata/ConfigDataHeroInfo.json',
  gitBlobSha1: '728daab3370f0c7779449663ea02e638677944d4',
  sha256: '2385599493d2598aa3f7d6b2c76ecdfd8615d91f19b6241933986282fcb17f7b',
  byteLength: 16894185,
  recordCount: 28789,
};

function parseCandidate(text, path) {
  const document = JSON.parse(text);
  // JSON.parse validates syntax but discards earlier members with the same key.
  // Consume every string as one token so quoted braces and escaped keys are handled.
  const objects = [];
  for (const [token] of text.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)) {
    if (token === '{') objects.push(new Set());
    else if (token === '}') objects.pop();
    else if (token.endsWith(':')) {
      const key = JSON.parse(token.slice(0, -1));
      const seen = objects.at(-1);
      assert(!seen.has(key), path + ' duplicate JSON key ' + key);
      seen.add(key);
    }
  }
  return document;
}

function excludeClaim(heroId, path) {
  assert(!heroIds.includes(heroId), 'Hero ' + heroId + ' duplicate Name_Eng authority in ' + path);
}

async function checkExistingAuthorities(root, readJson) {
  const full = 'canonical/heroes.v1.json';
  for (const row of (await readJson(full)).records) {
    if (Object.hasOwn(row, 'nameEng')) excludeClaim(row.id, full);
  }

  const decisions = 'docs/decisions/';
  const publication = await readJson(decisions + 'hero-15-minimal-source-names-publication.v1.json');
  if (Object.hasOwn(publication, 'nameEn')) excludeClaim(publication.heroId, decisions + 'hero-15-minimal-source-names-publication.v1.json');
  const candidate = await readJson(decisions + 'hero-15-full-detail-record-field-candidate.v1.json');
  if (Object.hasOwn(candidate.record, 'nameEng')) excludeClaim(candidate.record.id, decisions + 'hero-15-full-detail-record-field-candidate.v1.json');
  const readiness = await readJson(decisions + 'hero-15-full-detail-migration-readiness.v1.json');
  if (readiness.fieldAssessments.nameEng) excludeClaim(readiness.target.heroId, decisions + 'hero-15-full-detail-migration-readiness.v1.json');

  // Only HeroInfo rows carry this claim. Other tables have independent ID namespaces.
  const groups = [
    ['evidence/source/configdata', 'ConfigDataHeroInfo.'],
    ['evidence/source/jobs', 'hero-job-connection-presentation-'],
    ['evidence/source/portraits', 'hero-portrait-'],
  ];
  for (const [directory, prefix] of groups) {
    for (const name of await readdir(join(root, directory))) {
      const path = directory + '/' + name;
      if (path === evidencePath || !name.startsWith(prefix) || !name.endsWith('.json')) continue;
      const doc = await readJson(path);
      if (doc.claim?.field === 'Name_Eng') excludeClaim(doc.claim.heroId, path);
      const rows = Array.isArray(doc) ? doc : [...(doc.records ?? []), ...(doc.inspectedSourceRows?.heroInfo ?? [])];
      for (const row of rows) {
        for (const fields of [row, row.fields, row.directSource?.heroInfo?.record]) {
          if (fields && Object.hasOwn(fields, 'Name_Eng')) excludeClaim(fields.ID, path);
        }
        if (Object.hasOwn(row, 'nameEng')) excludeClaim(row.heroId, path);
      }
    }
  }
}

export async function validateHeroNameEngInternal(root) {
  const read = path => readFile(join(root, path), 'utf8');
  const readJson = async path => JSON.parse(await read(path));
  const evidence = parseCandidate(await read(evidencePath), evidencePath);
  const owner = parseCandidate(await read(ownerPath), ownerPath);
  const expectedEvidence = approvedRows.map(([ID, recordIndex, Name_Eng]) => ({
    recordIndex, idPointer: '/' + recordIndex + '/ID', nameEngPointer: '/' + recordIndex + '/Name_Eng',
    fields: { ID, Name_Eng },
  }));
  const expectedOwner = approvedRows.map(([heroId, , nameEngRaw], k) => ({
    heroId, nameEngRaw, provenance: {
      heroId: evidencePath + '#/records/' + k + '/fields/ID',
      nameEngRaw: evidencePath + '#/records/' + k + '/fields/Name_Eng',
    },
  }));
  assert.deepEqual(evidence, { schemaVersion: 1, source, heroIds, records: expectedEvidence }, evidencePath);
  assert.deepEqual(owner, {
    schemaVersion: 1, responsibility: 'hero-info-name-eng-internal', heroIds, records: expectedOwner,
  }, ownerPath);

  const identities = await readJson('canonical/hero-identities.v1.json');
  for (const row of owner.records) {
    assert.equal(identities.records.filter(identity => identity.heroId === row.heroId).length, 1,
      'Hero ' + row.heroId + ' identity registration');
    for (const [field, locator] of Object.entries(row.provenance)) {
      const [path, pointer] = locator.split('#/');
      assert.equal(path, evidencePath);
      const value = pointer.split('/').reduce((object, key) => object[key], evidence);
      assert.equal(value, row[field], locator);
    }
  }
  await checkExistingAuthorities(root, readJson);
}
