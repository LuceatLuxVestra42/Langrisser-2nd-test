import { projectApprovedFullDetailRecords } from './full-detail-public-population-contract.mjs';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const fail = (message) => { throw new Error('Hero portrait expansion validation failed: ' + message); };
const check = (condition, message) => { if (!condition) fail(message); };
const targets = [28, 32, 52, 53];
const legacyPortraitIds = [5, 6, 8];
const presentationIds = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 25, 26, 27, 28, 29, 32, 33, 37, 40, 52, 53, 55, 56, 60, 67, 89];

// These five source files do not extend the historical evidence or publication sets.
async function validateBasicSourceAssets(root, readJson, canonical, publication, generated) {
  const ids = [16, 18, 19, 20, 21];
  const raw = await readFile(resolve(root, 'docs/decisions/hero-basic-portrait-source-asset-admission.v1.json'));
  const decision = JSON.parse(raw);
  const rows = decision.records;
  check(Array.isArray(rows) && JSON.stringify(rows.map(r => r.heroId)) === JSON.stringify(ids), 'basic source ID order');
  check(decision.scope === 'BASIC_PORTRAIT_SOURCE_ASSET_ONLY' && decision.portraitPublicationApproved === false
    && decision.fullDetailPublicationApproved === false && decision.publicBuildEligible === false
    && decision.runtimeConsumesThisDecision === false, 'basic source publication boundary');
  const identities = (await readJson('canonical/hero-identities.v1.json')).records;
  const index = (await readJson('generated/hero-index.v1.json')).heroes;
  const decimal = value => typeof value === 'string' && /^-?\d+$/.test(value);
  for (const [i, row] of rows.entries()) {
    const id = row.heroId;
    const owners = identities.filter(h => h.heroId === id);
    check(owners.length === 1 && owners[0].provenance === 'evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=' + id,
      'basic source identity for ' + id);
    check(row.charImageId === id && row.heroInfoIndex === [15,17,18,19,20][i] && row.charImageInfoIndex === [14,16,17,18,19][i],
      'basic source FK or physical index for ' + id);
    check(row.targetPng === 'assets/portraits/hero-' + id + '.png' && row.sourcePng.path === 'public/images/heroes/cards/' + id + '.png',
      'basic source PNG path for ' + id);
    const selection = row.extractionSelection;
    check(selection.selectionStatus === 'UNIQUE_REFERENCED_SPRITE' && selection.hA6Status === 'VERIFIED_EXACT_H_A5_HASH'
      && decimal(selection.prefabPathId) && decimal(selection.spritePathId)
      && selection.texturePathIds.length === 1 && decimal(selection.texturePathIds[0]), 'basic source selection for ' + id);
    check(!canonical.records.some(h => h.id === id || h.portrait === row.targetPng), 'basic source Canonical exposure for ' + id);
    check(!publication.approvedScope.detailHeroIds.includes(id) && !generated.heroes.some(h => h.id === id || h.portrait === row.targetPng)
      && !index.some(h => h.heroId === id && 'portrait' in h), 'basic source public exposure for ' + id);
  }
  // Bind all reviewed provenance, limitations and PNG pins before using the decision as evidence.
  check(createHash('sha256').update(raw).digest('hex') === 'b024f0f1df63f0ad527e6693b62a3aa8affe73f5e273768a021f796caa7f82e8',
    'basic source decision SHA-256');

  async function loadFollowup(path, batchIds, sha256, label, verify = () => {}) {
    const batchRaw = await readFile(resolve(root, path));
    const batch = JSON.parse(batchRaw);
    const followups = batch.records;
    check(Array.isArray(followups) && JSON.stringify(followups.map(row => row.heroId)) === JSON.stringify(batchIds),
      `basic ${label} source ID order`);
    check(batch.schemaVersion === 1 && batch.scope === decision.scope
      && batch.portraitPublicationApproved === false && batch.fullDetailPublicationApproved === false
      && batch.publicBuildEligible === false && batch.runtimeConsumesThisDecision === false,
      `basic ${label} source publication boundary`);
    verify(batch, followups);
    check(createHash('sha256').update(batchRaw).digest('hex') === sha256,
      `basic ${label} source decision SHA-256`);
    for (const row of followups) {
      const id = row.heroId;
      const owners = identities.filter(hero => hero.heroId === id);
      check(owners.length === 1 && owners[0].provenance === row.identityProvenance,
        `basic ${label} source identity for ` + id);
      check(!canonical.records.some(hero => hero.id === id || hero.portrait === row.targetPng),
        `basic ${label} source Canonical exposure for ` + id);
      check(!publication.approvedScope.detailHeroIds.includes(id)
        && !generated.heroes.some(hero => hero.id === id || hero.portrait === row.targetPng)
        && !index.some(hero => hero.heroId === id && 'portrait' in hero), `basic ${label} source public exposure for ` + id);
    }
    return followups;
  }

  const batchIds = [22,23,24,30,31,34,35,36,38,39,41,43,44,45,47,49,51,57,59,61,62,63,64,65,69,70,71,72,73,74,75,76,77,78,79,81,82,83,84,85,86,87,88,91,92,93,94,95,96,97,99,100,101,102,103,104,105,109,110,111,112,113,114,115,116];
  const secondIds = [118,119,120,121,122,123,124,125,126,127,129,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,99162,99163,99165,99167,99168,99169,99171,99172,99173,99174,99177,99179,99180,99181,99182,99183,99184,99185,99186,99187,99188,99189,99190,99191,99192,99193,99194,99195,99196,99199,99200,99201,99202,99203,99204,99205];
  const followups = await loadFollowup(
    'docs/decisions/hero-basic-portrait-source-asset-first65.v1.json', batchIds,
    '575dc69018c8f7ee75ac506247ff2397ebf435b2b69568ce0e67bf7d256a1b8e', 'first65');
  const secondRows = await loadFollowup(
    'docs/decisions/hero-basic-portrait-source-asset-second65.v1.json', secondIds,
    '5b928cd2930b3688c1fcd52db2aa9f531f511a0360c2566294a5710359fa5e42', 'second65');
  const thirdIds = [99206,99207,99209,99210,99211,99212,99213,99214,99215,99216,99217,99218,99219,99220,99221,99222,99223,99224,99226,99227,99228,99229,99230,99231,99232,99233,99235,99236,99238,99239,99240,99241,99242,99243,99244,99245,99246,99247,99248,99250,99251,99252,99253,99254,99255,99256,99257,99258,99262,99263,99264,99265,99266,99267,99268,99269,99270,99271,99272,99273,99274,99275,99276,99277,99278];
  const thirdRows = await loadFollowup(
    'docs/decisions/hero-basic-portrait-source-asset-third65.v1.json', thirdIds,
    '3c70f2c9c72d04760e727ca8efdd1666ee1f4df5d284fcf4ebc1299e7192511d', 'third65');
  const residualIds = [99279,99280,99281,99283,99284,99285,99286];
  const residualRows = await loadFollowup(
    'docs/decisions/hero-basic-portrait-source-asset-residual7.v1.json', residualIds,
    '08c6870428c123b022b4ad7ed8d234ad8bb09c4996f49887c813d822deaf929e', 'residual7');
  const dominantIds = [98,106,108,130,99161];
  const dominantPathIds = new Map([[98,["-7541184713464428611","-759962979427269920","-3684756918900584514"]],[106,["-1744715398704397611","7644445838493507739","7409105282955426592"]],[108,["8486911003302986343","-5680421742995081920","-8319524460845388150"]],[130,["-400956747993709391","-269264755136361868","-2498005904255146410"]],[99161,["1402458152347205466","7364350403588435553","8257001368943127309"]]]);
  function signedPathId(value) {
    if (typeof value !== 'string' || !/^(?:0|-?[1-9]\d*)$/.test(value)) return false;
    const exact = BigInt(value);
    return exact >= -(1n << 63n) && exact < (1n << 63n);
  }
  function verifyDominantBatch(batch, records, expectedPathIds, label) {
    const prefix = 'basic ' + label + ' ';
    check(batch.selectionType === 'DOMINANT_REFERENCED_SPRITE', prefix + 'batch selection');
    for (const row of records) {
      const selection = row.extractionSelection;
      check(selection?.selectionStatus === 'DOMINANT_REFERENCED_SPRITE'
        && selection.hA6Status === 'VERIFIED_EXACT_H_A5_HASH', prefix + 'record selection for ' + row.heroId);
      const [width, height] = row.sourcePng.dimensions;
      check(selection.winnerPixelArea === width * height && selection.winnerPixelArea >= 250000,
        prefix + 'recorded winning area for ' + row.heroId);
      const exact = [selection.prefabPathId, selection.spritePathId, ...selection.texturePathIds];
      check(exact.every(signedPathId) && JSON.stringify(exact) === JSON.stringify(expectedPathIds.get(row.heroId)),
        prefix + 'exact signed PathIDs for ' + row.heroId);
      const rank = selection.rankedSprites;
      check(Array.isArray(rank) && rank.length >= 2
        && new Set(rank.map(item => item.spritePathId)).size === rank.length
        && rank.every((item, index) => signedPathId(item.spritePathId)
          && Array.isArray(item.texturePathIds) && item.texturePathIds.length > 0 && item.texturePathIds.every(signedPathId)
          && Number.isSafeInteger(item.width) && item.width > 0 && Number.isSafeInteger(item.height) && item.height > 0
          && Number.isSafeInteger(item.area) && item.area === item.width * item.height
          && (index === 0 || item.area <= rank[index - 1].area)),
        prefix + 'coherent physical ranking for ' + row.heroId);
      check(rank[0].spritePathId === selection.spritePathId
        && JSON.stringify(rank[0].texturePathIds) === JSON.stringify(selection.texturePathIds)
        && rank[0].width === width && rank[0].height === height
        && rank[0].area === selection.winnerPixelArea && rank[1].area === selection.runnerUpPixelArea
        && rank[0].area >= 3 * rank[1].area, prefix + 'physical winner and runner-up for ' + row.heroId);
    }
  }
  const dominantRows = await loadFollowup(
    'docs/decisions/hero-basic-portrait-source-asset-dominant-pilot5.v1.json', dominantIds,
    '22db890aff82421a45f997b6a2ab7e10a58eb8272bcd78fe79e8614181f34fc2', 'dominant5',
    (batch, records) => verifyDominantBatch(batch, records, dominantPathIds, 'dominant5'));
  const dominantRemainingIds = [99164,99166,99170,99175,99176,99178,99197,99198,99208,99225,99234,99237,99249,99259,99260,99261,99282,99287];
  const dominantRemainingPathIds = new Map([[99164,["5872996763685893906","-2598919300486784040","1804120076370945973"]],[99166,["-3542517102837925925","2744745124459651401","2013569430868650764"]],[99170,["-2401987246906616608","-2129192540807575131","-4859880989776120521"]],[99175,["73774552272634070","3356999651332741804","-4833922540550636275"]],[99176,["-8290045819798945761","8266045326856618253","-1607756054875326087"]],[99178,["-4476067770906626189","-4041955888722139366","7589779937870357222"]],[99197,["-5030651618882390732","-2638622388184033889","154533760879698853"]],[99198,["7274259848057773937","-2876436678212990673","2639114593603935840"]],[99208,["-8058380286818806046","936737144461563234","-9064659555176746874"]],[99225,["-4173131177266721058","5872438820352812243","-3642198132969253965"]],[99234,["-1375036035372088829","-8306447539815152151","-5383722043745070603"]],[99237,["3316574694882000797","-3814910903538180979","-7388242230275074063"]],[99249,["5084170907714887324","7228790697229902563","1766219836045462061"]],[99259,["-104396076490098240","39880725770242146","-6334654712304216978"]],[99260,["-5165070837564308334","8056692540819688038","-260014595512488090"]],[99261,["6150292164938143435","-7683434853820018831","-4523917507522762077"]],[99282,["-8166964607422042055","5435858421883080113","-5372867766167306026"]],[99287,["-5808078711525315164","2614809339822692555","-4613794061260414964"]]]);
  const dominantRemainingRows = await loadFollowup(
    'docs/decisions/hero-basic-portrait-source-asset-dominant-remaining18.v1.json', dominantRemainingIds,
    '540732f654085cc28944b8e149e6b6dcd5ab71051a71a4e78a2f65d5c1495ecc', 'dominant18',
    (batch, records) => verifyDominantBatch(batch, records, dominantRemainingPathIds, 'dominant18'));
  const externalIds = [17,42,48,54,58];
  const externalBundles = new Map([[17,["ui_heropainting_sr_abs.b","294750FF12725BF5B8DF906B6CFAB702AF6352F7BAAF2203553E3E5EACDE8ED2","begin_ui_heropainting_sr_abs.b","93D7B9BF9B51D4150AB99002AD5DC9BEDEE774BFCE03A9E0FF3CFC600E350654","CAB-88f0558e5e0c6113f9a2b6b3ac148577","CAB-449306b2e1d91b3d0488afd4cf8795b3",{"fileId":1,"name":"CAB-449306b2e1d91b3d0488afd4cf8795b3","path":"archive:/CAB-449306b2e1d91b3d0488afd4cf8795b3/CAB-449306b2e1d91b3d0488afd4cf8795b3"},{"fromPathId":"7143522942381199881","fromType":"MonoBehaviour","fieldPath":"m_Sprite","fileId":1,"pathId":"4585273470779511484"}]],[42,["ui_heropainting_r_abs.b","4F5E6D8202DC62E483CB090973BE9FFB80B0B96B0354358259EEF62BC8BBCA25","begin_ui_heropainting_r_abs.b","71A830A444269E9611D74D8F9E880783FFEF291E2F2D9E34F29EF1CB0E21AB49","CAB-5754d2c1010414866bcbba6a0496f457","CAB-ad691494a2b1c74d163884aa3e6bc4c5",{"fileId":1,"name":"CAB-ad691494a2b1c74d163884aa3e6bc4c5","path":"archive:/CAB-ad691494a2b1c74d163884aa3e6bc4c5/CAB-ad691494a2b1c74d163884aa3e6bc4c5"},{"fromPathId":"-1580800606395254799","fromType":"MonoBehaviour","fieldPath":"m_Sprite","fileId":1,"pathId":"-1345126711857629338"}]],[48,["ui_heropainting_r_abs.b","4F5E6D8202DC62E483CB090973BE9FFB80B0B96B0354358259EEF62BC8BBCA25","begin_ui_heropainting_r_abs.b","71A830A444269E9611D74D8F9E880783FFEF291E2F2D9E34F29EF1CB0E21AB49","CAB-5754d2c1010414866bcbba6a0496f457","CAB-ad691494a2b1c74d163884aa3e6bc4c5",{"fileId":1,"name":"CAB-ad691494a2b1c74d163884aa3e6bc4c5","path":"archive:/CAB-ad691494a2b1c74d163884aa3e6bc4c5/CAB-ad691494a2b1c74d163884aa3e6bc4c5"},{"fromPathId":"29403640057232899","fromType":"MonoBehaviour","fieldPath":"m_Sprite","fileId":1,"pathId":"-6778876449489667602"}]],[54,["ui_heropainting_ssr_abs.b","818942EA601B584D007D97A0E2A388554AFBAF6A83A36302E241601015D87492","begin_ui_heropainting_ssr_abs.b","7C1551C8A4626CAA0BAB5E83A6A5BC4B3EF804E831D570C724D94193C4569F8A","CAB-f709789ec91929912f68d208c3e9500b","CAB-f98de9a3e780ec8db877b26cd1e16984",{"fileId":1,"name":"CAB-f98de9a3e780ec8db877b26cd1e16984","path":"archive:/CAB-f98de9a3e780ec8db877b26cd1e16984/CAB-f98de9a3e780ec8db877b26cd1e16984"},{"fromPathId":"-8376537844449747323","fromType":"MonoBehaviour","fieldPath":"m_Sprite","fileId":1,"pathId":"5723520368758793740"}]],[58,["ui_heropainting_sr_abs.b","294750FF12725BF5B8DF906B6CFAB702AF6352F7BAAF2203553E3E5EACDE8ED2","begin_ui_heropainting_sr_abs.b","93D7B9BF9B51D4150AB99002AD5DC9BEDEE774BFCE03A9E0FF3CFC600E350654","CAB-88f0558e5e0c6113f9a2b6b3ac148577","CAB-449306b2e1d91b3d0488afd4cf8795b3",{"fileId":1,"name":"CAB-449306b2e1d91b3d0488afd4cf8795b3","path":"archive:/CAB-449306b2e1d91b3d0488afd4cf8795b3/CAB-449306b2e1d91b3d0488afd4cf8795b3"},{"fromPathId":"-7509746007544106034","fromType":"MonoBehaviour","fieldPath":"m_Sprite","fileId":1,"pathId":"-6012079287645789318"}]]]);
  const externalPathIds = new Map([[17,["8747362378180039864","4585273470779511484","6002435023447627361"]],[42,["-4240744206772383864","-1345126711857629338","-3677735280092055737"]],[48,["3391699448028039286","-6778876449489667602","861973535868453794"]],[54,["6325683872791150880","5723520368758793740","7281377949232435825"]],[58,["7154202918453224328","-6012079287645789318","3376719834818787104"]]]);
  function verifyExternalBatch(batch, records, expectedBundles, expectedPathIds, label) {
    const prefix = 'basic ' + label + ' ';
    check(batch.selectionType === 'EXTERNAL_DEPENDENCY_SPRITE_FILEID1', prefix + 'batch selection');
    for (const row of records) {
      const selection = row.extractionSelection;
      check(selection?.selectionStatus === 'EXTERNAL_DEPENDENCY_SPRITE_FILEID1'
        && selection.hA6Status === 'VERIFIED_EXACT_H_A5_HASH', prefix + 'record selection for ' + row.heroId);
      check(selection.externalFileId === 1, prefix + 'fileID for ' + row.heroId);
      const recordedBundles = [selection.bundleName, selection.recordedBundleSha256,
        selection.dependencyBundleName, selection.dependencyBundleSha256, selection.ownerCAB, selection.dependencyCAB,
        selection.serializedExternal, selection.externalSpriteRef];
      check(selection.bundleName !== selection.dependencyBundleName
        && JSON.stringify(recordedBundles) === JSON.stringify(expectedBundles.get(row.heroId)),
        prefix + 'owner/dependency bundle for ' + row.heroId);
      check(selection.dependencySlot === 0 && Array.isArray(selection.assetBundleDependencies)
        && selection.assetBundleDependencies.length === 1 && selection.assetBundleDependencies[0] === selection.dependencyBundleName,
        prefix + 'dependency slot for ' + row.heroId);
      const exact = [selection.prefabPathId, selection.spritePathId, ...selection.texturePathIds];
      check(exact.every(signedPathId) && JSON.stringify(exact) === JSON.stringify(expectedPathIds.get(row.heroId)),
        prefix + 'exact signed PathIDs for ' + row.heroId);
      check(selection.serializedExternal?.fileId === 1 && selection.serializedExternal.name === selection.dependencyCAB
        && selection.externalSpriteRef?.fileId === 1 && selection.externalSpriteRef.pathId === selection.spritePathId
        && selection.textureFileId === 0, prefix + 'serialized references for ' + row.heroId);
    }
  }
  const externalRows = await loadFollowup(
    'docs/decisions/hero-basic-portrait-source-asset-external-pilot5.v1.json', externalIds,
    '4f3797dc042df4ad2ba4179e9ae537a7548149b39c1d12133d69a033d29677d8', 'external5',
    (batch, records) => verifyExternalBatch(batch, records, externalBundles, externalPathIds, 'external5'));
  const externalFinalIds = [66,80];
  const externalFinalBundles = new Map([[66,["ui_heropainting_ssr_abs.b","818942EA601B584D007D97A0E2A388554AFBAF6A83A36302E241601015D87492","begin_ui_heropainting_ssr_abs.b","7C1551C8A4626CAA0BAB5E83A6A5BC4B3EF804E831D570C724D94193C4569F8A","CAB-f709789ec91929912f68d208c3e9500b","CAB-f98de9a3e780ec8db877b26cd1e16984",{"fileId":1,"name":"CAB-f98de9a3e780ec8db877b26cd1e16984","path":"archive:/CAB-f98de9a3e780ec8db877b26cd1e16984/CAB-f98de9a3e780ec8db877b26cd1e16984"},{"fromPathId":"-2271875948001453928","fromType":"MonoBehaviour","fieldPath":"m_Sprite","fileId":1,"pathId":"8685837478397507741"}]],[80,["ui_heropainting_ssr_abs.b","818942EA601B584D007D97A0E2A388554AFBAF6A83A36302E241601015D87492","begin_ui_heropainting_ssr_abs.b","7C1551C8A4626CAA0BAB5E83A6A5BC4B3EF804E831D570C724D94193C4569F8A","CAB-f709789ec91929912f68d208c3e9500b","CAB-f98de9a3e780ec8db877b26cd1e16984",{"fileId":1,"name":"CAB-f98de9a3e780ec8db877b26cd1e16984","path":"archive:/CAB-f98de9a3e780ec8db877b26cd1e16984/CAB-f98de9a3e780ec8db877b26cd1e16984"},{"fromPathId":"913881231965003660","fromType":"MonoBehaviour","fieldPath":"m_Sprite","fileId":1,"pathId":"7739944957935562931"}]]]);
  const externalFinalPathIds = new Map([[66,["-5672947588303562871","8685837478397507741","7107507118759330455"]],[80,["1390657845131952734","7739944957935562931","7747863799803620895"]]]);
  const externalFinalRows = await loadFollowup(
    'docs/decisions/hero-basic-portrait-source-asset-external-final2.v1.json', externalFinalIds,
    '51b26dea0fa0aa4c389f58792d3ffc97746839b664f9cc20c9fc11faba8f9be8', 'external2',
    (batch, records) => verifyExternalBatch(batch, records, externalFinalBundles, externalFinalPathIds, 'external2'));
  const admittedIds = [...ids, ...batchIds, ...secondIds, ...thirdIds, ...residualIds, ...dominantIds, ...dominantRemainingIds, ...externalIds, ...externalFinalIds];

  const dir = resolve(root, 'assets/portraits');
  check((await lstat(dir)).isDirectory(), 'basic source portrait directory');
  const entries = await readdir(dir, { withFileTypes: true });
  const names = entries.filter(e => e.isFile()).map(e => e.name).sort();
  check(entries.every(e => e.isFile() || (e.name === 'sp' && e.isDirectory())) && names.length === 267 && admittedIds.every(id => names.includes('hero-' + id + '.png')),
    'basic source portrait inventory');
  const blob = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest();
  for (const { heroId, sourcePng, targetPng } of [...rows, ...followups, ...secondRows, ...thirdRows, ...residualRows, ...dominantRows, ...dominantRemainingRows, ...externalRows, ...externalFinalRows]) {
    const bytes = await readFile(resolve(root, targetPng));
    check(bytes.length >= 33 && bytes.subarray(0, 16).toString('hex') === '89504e470d0a1a0a0000000d49484452',
      'basic PNG signature or IHDR for ' + heroId);
    check(bytes.readUInt32BE(16) === sourcePng.dimensions[0] && bytes.readUInt32BE(20) === sourcePng.dimensions[1],
      'basic PNG dimensions for ' + heroId);
    check(bytes.length === sourcePng.bytes && createHash('sha256').update(bytes).digest('hex') === sourcePng.sha256
      && blob(bytes).toString('hex') === sourcePng.gitBlob, 'basic PNG byte identity for ' + heroId);
  }
  // Recreate the pre-admission Git tree from the working files, including in CI copies without .git.
  const prior = [];
  for (const name of names) {
    if (admittedIds.some(id => name === 'hero-' + id + '.png')) continue;
    const file = resolve(dir, name);
    check(((await lstat(file)).mode & 0o111) === 0, 'executable portrait ' + name);
    prior.push(Buffer.from('100644 ' + name + '\0'), blob(await readFile(file)));
  }
  const body = Buffer.concat(prior);
  check(createHash('sha1').update('tree ' + body.length + '\0').update(body).digest('hex') === '78c9d66165c4ecc7477d78857c9035fd48147f4b',
    'prior 30 portrait assets changed');
}

async function validateSpSourceAssets(root, readJson, canonical, publication, generated) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const index = await readJson('generated/hero-index.v1.json');
  const identities = await readJson('canonical/hero-identities.v1.json');
  const spOwners = await readJson('evidence/source/configdata/ConfigDataSPHeroInfo.records-sp-relation.v1.json');
  const ownerIds = [1,3,4,6,7,8,9,10,11,12,13,14,25,26,27,29,33,37,40,53,55,56,60,67,89];
  check(Array.isArray(spOwners) && same(spOwners.map(row => row.ID).sort((a, b) => a - b), ownerIds),
    'SP source existing owner population');
  const pilotBindings = {
    1: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=1",12,1012,1081,"Spine/Char/Mathew_ABS/Mathew_SP_Prefab.prefab",12,0,"329e0f06a934268a3c9ca55698ff7c1f9e0cb6f44721fb2524b623e4ac991901","assets/portraits/hero-1.png"],
    3: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=3",10,1010,1079,"Spine/Char/Grenier_ABS/Grenier_SP_Prefab.prefab",10,1,"bc8bcdd3006ea11a74da3bfbf55a4b2faddbec70766bd535cddeb6d462367a4b","assets/portraits/hero-3.png"],
    4: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=4",15,1015,1084,"Spine/Char/Aimeeda_ABS/Aimeeda_SP_Prefab.prefab",15,2,"4cb06d230145fc0c5633307454e985dd2f21b83e405e79d77e26078c4bdd8e66","assets/portraits/hero-4.png"],
    6: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=6",13,1013,1082,"Spine/Char/Leon_ABS/Leon_SP_Prefab.prefab",13,3,"3fde9e1d477bfb8c7426e11036a7432f213237ef36944706948789a2e1c717da","assets/portraits/hero-6.png"],
    7: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=7",14,1014,1083,"Spine/Char/Bernhardt_ABS/Bernhardt_SP_Prefab.prefab",14,4,"22ce5b99d39bf9f31644330628c634c83ca7f85794a9fa3ebca664002b0c84fa","assets/portraits/hero-7.png"],
  };
  const finalBindings = {
    8: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=8",7,1007,1076,"Spine/Char/Lana_ABS/Lana_SP_Prefab.prefab",7,5,"683a624eaa1ffede97775af1a743d669c26d97bd383c14c01f0e3f782135c5ee","assets/portraits/hero-8.png"],
    9: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=9",20,1020,1089,"Spine/Char/Bozel_ABS/Bozel_SP_Prefab.prefab",20,6,"06c0fa63ea9421e2f589a638e66525ef4fa17104d5683089ceba55dfebe27e53","assets/portraits/hero-9.png"],
    10: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=10",11,1011,1080,"Spine/Char/Ledin_ABS/Ledin_SP_Prefab.prefab",11,7,"12b6dcf9e2bb08e55d5aca15918f55f580379b2ea0526a442442beb43dea87e2","assets/portraits/hero-10.png"],
    11: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=11",6,1006,1075,"Spine/Char/Nahm_ABS/Nahm_SP_Prefab.prefab",6,8,"4a882e8376c6e747ecd63998ae4e9e05e1f8dd8d6adc1c985b3d93e7f95c51e9","assets/portraits/hero-11.png"],
    12: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=12",0,1000,1069,"Spine/Char/Elwin_ABS/Elwin_SP_Prefab.prefab",0,9,"a88558e3f8dafff5c4869fab1bcbab8248c75b0573d2fc0cc5cef34342002b2d","assets/portraits/hero-12.png"],
    13: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=13",3,1003,1072,"Spine/Char/Hein_ABS/Hein_DarkDragonWizardSP_Prefab.prefab",3,10,"0a46cd039934bcdf0df0fea6177809949e4ac3e36947e6b9c3277e854a999873","assets/portraits/hero-13.png"],
    14: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=14",5,1005,1074,"Spine/Char/Sherry_ABS/Sherry_SP_Prefab.prefab",5,11,"f4d4adc5502f6ab2283deb6fa7e4f8983b556fbd44a92c686d335f80b5a86f33","assets/portraits/hero-14.png"],
    25: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=25",4,1004,1073,"Spine/Char/Alutemurat_ABS/Alutemurat_SP_Prefab.prefab",4,12,"9074c90b6b3200c7afea5a049add876895357d06cad8c26b2c7634cfb26a747c","assets/portraits/hero-25.png"],
    26: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=26",19,1019,1088,"Spine/Char/Luna_ABS/Luna_SP_Prefab.prefab",19,13,"65e3c1ce407d4d37dabc43464d2c8bf68935234e40d731b6cc3cd0fab756f776","assets/portraits/hero-26.png"],
    27: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=27",9,1009,1078,"Spine/Char/Dehault_ABS/Dehault_SP_Prefab.prefab",9,14,"edd19a54f003f613d84b6e17f67a3793aba163df3de5701432c2cf4588db7034","assets/portraits/hero-27.png"],
    29: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=29",17,1017,1086,"Spine/Char/Tialice_ABS/Tialice_SP_Prefab.prefab",17,15,"c597ff70e97b7292b030978507cc8ca006491b960f55bb59523ccdad5c6279b7","assets/portraits/hero-29.png"],
    33: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=33",1,1001,1070,"Spine/Char/Freya_ABS/Freya_SP_Prefab.prefab",1,16,"d711ab454367a00e6b80b61b3718c1895f7283f1cd9bb93120059bd605ff5e4d","assets/portraits/hero-33.png"],
    37: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=37",24,1024,1093,"Spine/Char/Zigodlla_ABS/Zigodlla_SP_Prefab.prefab",24,17,"8addf342cf0ae3c5db5c3d5bcded4505d690df5fe37bafcfcc613b8cd412ae25","assets/portraits/hero-37.png"],
    40: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=40",8,1008,1077,"Spine/Char/Rune_ABS/Rune_SP_Prefab.prefab",8,18,"b7e5b3629bb6f72f2bf4d89648ad279ca1421367302bce01c4760057da05b398","assets/portraits/hero-40.png"],
    53: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=53",16,1016,1085,"Spine/Char/Ranford_ABS/Ranford_SP_Prefab.prefab",16,19,"891f0619d1964a6cf7d1b8cb936a20103053df6c7188306fd3edd2d29a6fb4a5","assets/portraits/hero-53.png"],
    55: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=55",18,1018,1087,"Spine/Char/Landius_ABS/Landius_SP_Prefab.prefab",18,20,"6ece05a3b98c3fb17656a7cdb47bce96726a79dbbf11c8e4acba10a6b3cbfc83","assets/portraits/hero-55.png"],
    56: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=56",22,1022,1091,"Spine/Char/Rachel_ABS/Rachel_SP_Prefab.prefab",22,21,"d505029823f1fbea0680fffe60c1968d39136e64c06b3fbdac088a6b35246d90","assets/portraits/hero-56.png"],
    60: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=60",2,1002,1071,"Spine/Char/Sigma_ABS/Sigma_SP_Prefab.prefab",2,22,"1dd8c6abdc1a60e5aa7abfbac1bed83a8e3b184e8bba8aede82e48749e1f979b","assets/portraits/hero-60.png"],
    67: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=67",23,1023,1092,"Spine/Char/Omega_ABS/Omega_SP_Prefab.prefab",23,23,"8bc388e09a85f7910856d75fce917c3567eb3afb04f14a9357ecd333082827a3","assets/portraits/hero-67.png"],
    89: ["evidence/source/configdata/ConfigDataHeroInfo.records-playable-identity.v1.json#ID=89",21,1021,1090,"Spine/Char/Yulia_ABS/Yulia_SP_Prefab.prefab",21,24,"3dc5793ca6a80b1f4fba6786d8ed6b61b6eb75adbd7f44cb87361c135bea1405","assets/portraits/hero-89.png"],
  };

  async function validateBatch(path, ids, bindings, expectedSHA) {
    const raw = await readFile(resolve(root, path));
    const decision = JSON.parse(raw);
    check(decision.schemaVersion === 1 && decision.scope === 'SP_PORTRAIT_SOURCE_ONLY'
      && Array.isArray(decision.records) && same(decision.records.map(row => row.heroId), ids), 'SP source ordered IDs');
    check(decision.portraitPublicationApproved === false && decision.fullDetailPublicationApproved === false
      && decision.publicBuildEligible === false && decision.runtimeConsumesThisDecision === false, 'SP source publication boundary');
    for (const row of decision.records) {
      const id = row.heroId;
      const expected = bindings[id];
      const owner = identities.records.filter(item => item.heroId === id);
      check(owner.length === 1 && owner[0].provenance === expected[0] && row.identityLocator === expected[0],
        'SP source identity for ' + id);
      check(same([row.spHeroRow, row.charImageId, row.charImageRow, row.spine, row.censusRow, row.renderRow, row.bundleSha256], expected.slice(1, 8))
        && row.spineVersion === '3.3.05' && row.pose?.animation === 'idle_Normal' && row.pose.time === 0, 'SP source physical join for ' + id);
      check(row.target === 'assets/portraits/sp/hero-' + id + '.webp' && row.source?.path === 'public/images/heroes/sp/' + id + '.webp',
        'SP source exact paths for ' + id);
      const detail = generated.heroes.filter(item => item.id === id);
      check(publication.approvedScope.detailHeroIds.includes(id) && detail.length === 1 && detail[0].portrait === expected[8]
        && row.currentPublicBasic === expected[8], 'SP source preserved basic PNG for ' + id);
    }
    check(createHash('sha256').update(raw).digest('hex') === expectedSHA, 'SP source decision SHA-256');
    return decision.records;
  }

  const pilot = await validateBatch(
    'docs/decisions/hero-sp-portrait-source-asset-admission.v1.json',
    [1,3,4,6,7], pilotBindings, '6280291747d2bc1839063fc8fc3fbc59517385e578c8a67c519fbb1b9c83cc16',
  );
  const final = await validateBatch(
    'docs/decisions/hero-sp-portrait-source-asset-final20.v1.json',
    [8,9,10,11,12,13,14,25,26,27,29,33,37,40,53,55,56,60,67,89], finalBindings, 'c6ee5e9d997b032161b721408c38d4251646e1af0668ab19a99e4bd7346cce90',
  );
  const records = [...pilot, ...final];
  check(same(records.map(row => row.heroId).sort((a, b) => a - b), ownerIds), 'SP source complete owner coverage');
  check([canonical, publication, generated, index].every(value => !JSON.stringify(value).includes('assets/portraits/sp/')),
    'SP source public reference');
  const dir = resolve(root, 'assets/portraits/sp');
  check((await lstat(dir)).isDirectory(), 'SP source directory');
  const entries = await readdir(dir, { withFileTypes: true });
  check(entries.every(entry => entry.isFile())
    && same(entries.map(entry => entry.name).sort(), ownerIds.map(id => 'hero-' + id + '.webp').sort()), 'SP source portrait inventory');
  for (const row of records) {
    const bytes = await readFile(resolve(root, row.target));
    check(bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP',
      'SP source WebP header for ' + row.heroId);
    const gitBlob = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
    check(bytes.length === row.source.bytes && createHash('sha256').update(bytes).digest('hex') === row.source.sha256
      && gitBlob === row.source.gitBlob, 'SP source WebP exact bytes for ' + row.heroId);
  }
}

export async function validateHeroPortraitExpansion(root = process.cwd()) {
  const readJson = async (path) => JSON.parse(await readFile(resolve(root, path), 'utf8'));
  const evidence = await readJson('evidence/source/portraits/hero-portrait-expansion.v1.json');
  const charDoc = await readJson('evidence/source/configdata/ConfigDataCharImageInfo.records-hero-expansion.v1.json');
  const charRows = charDoc.records;
  const heroRows = await readJson('evidence/source/configdata/ConfigDataHeroInfo.records-hero-expansion.v1.json');
  const canonical = await readJson('canonical/heroes.v1.json');
  const publication = await readJson('docs/decisions/hero-index-publication.v1.json');
  const publicRecords = projectApprovedFullDetailRecords(canonical, publication);
  const slice = await readJson('evidence/source/portraits/hero-portrait-slice.v1.json');
  const prior = await readJson('evidence/source/portraits/hero-portrait-prior-validation.v1.json');
  const generated = await readJson('generated/hero-slice.v1.json');
  check(evidence.schemaVersion === 1 && evidence.canonical === false && evidence.generated === false && evidence.productionRuntimeDependency === false, 'evidence metadata drift');
  check(evidence.source.repository === 'LuceatLuxVestra42/langrisser-future-guide' && evidence.source.commit === '6475e63ee23d18adf733756c26a14fa9e3ed662c' && evidence.source.heroInfo.gitBlobSha1 === '728daab3370f0c7779449663ea02e638677944d4' && evidence.source.charImageInfo.gitBlobSha1 === '397afb3e76c0fe4f3e424c04ba68459ff48d74c5', 'ConfigData source pin drift');
  check(JSON.stringify(evidence.scope.heroIds) === JSON.stringify(targets), 'portrait target scope drift');
  check(Array.isArray(evidence.records) && JSON.stringify(evidence.records.map((r) => r.heroId)) === JSON.stringify(targets), 'portrait evidence population must contain exactly [28,32,52,53] in stable order');
  check(Array.isArray(charRows) && JSON.stringify(charRows.map((r) => r.ID)) === JSON.stringify(targets) && new Set(charRows.map((r) => r.ID)).size === 4, 'preserved CharImageInfo ID population drift');
  check(Array.isArray(heroRows) && targets.every((id) => heroRows.filter((r) => r.ID === id).length === 1), 'HeroInfo target ID resolution is not unique');
  check(JSON.stringify(publicRecords.map((r) => r.id)) === JSON.stringify(presentationIds), 'presentation canonical population must be exactly the admitted 29-Hero set');
  check(JSON.stringify(generated.heroes.map((r) => r.id)) === JSON.stringify(presentationIds), 'generated presentation population must be exactly the admitted 29-Hero set');
  check(JSON.stringify(slice.scope.heroes) === JSON.stringify(legacyPortraitIds) && slice.records.length === 3 && prior.records.length === 3, 'existing Hero 5/6/8 evidence scope changed');
  const sourceHeroes = new Map(heroRows.map((row) => [row.ID, row]));
  const sourceChars = new Map(charRows.map((row) => [row.ID, row]));
  for (const row of evidence.records) {
    const h = sourceHeroes.get(row.heroId);
    const c = sourceChars.get(row.charImageId);
    check(h && h.CharImage_ID === row.charImageId, 'HeroInfo explicit CharImage_ID mismatch for ' + row.heroId);
    check(c && c.HeroPainting === row.heroPainting, 'CharImageInfo exact ID / HeroPainting mismatch for ' + row.heroId);
    check(row.relationClass === 'B' && row.charImageIdClass === 'A' && row.heroPaintingRoleClass === 'B' && row.sourceAssetClass === 'B' && row.reproducibilityClass === 'B', 'portrait claim class drift for ' + row.heroId);
    check(row.heroInfoLocator === 'evidence/source/configdata/ConfigDataHeroInfo.records-hero-expansion.v1.json#ID=' + row.heroId + '/CharImage_ID' && row.charImageInfoLocator === 'evidence/source/configdata/ConfigDataCharImageInfo.records-hero-expansion.v1.json#ID=' + row.charImageId, 'source locator mismatch for ' + row.heroId);
    const extraction = row.predecessorExtraction;
    const sourcePng = row.predecessorPng;
    const asset = row.extractedSourcePng;
    check(extraction.heroId === row.heroId && extraction.sourceArtworkPath === row.heroPainting && extraction.selectionStatus === 'UNIQUE_REFERENCED_SPRITE', 'extraction record/selection mismatch for ' + row.heroId);
    check(/^-?\d+$/.test(extraction.prefabPathId) && /^-?\d+$/.test(extraction.spritePathId) && /^-?\d+$/.test(extraction.texturePathId), 'Unity object path IDs invalid for ' + row.heroId);
    check(extraction.recordGitBlobSha1 && extraction.bundleSha256 && extraction.bundleMd5 && extraction.bundleCrc32 && extraction.bundleBytes > 0 && extraction.packageBytes > 0, 'bundle/package provenance incomplete for ' + row.heroId);
    check(sourcePng.path === 'public/images/heroes/cards/' + row.heroId + '.png' && sourcePng.gitBlobSha1 && asset.path === 'assets/portraits/hero-' + row.heroId + '.png', 'PNG locator mismatch for ' + row.heroId);
    check(sourcePng.bytes === asset.bytes && sourcePng.sha256 === asset.sha256 && sourcePng.width === asset.width && sourcePng.height === asset.height, 'recorded PNG metadata mismatch for ' + row.heroId);
    const full = resolve(root, asset.path);
    check(full.startsWith(resolve(root) + sep), 'asset path escapes repository for ' + row.heroId);
    const bytes = await readFile(full);
    check(bytes.length === asset.bytes, 'PNG byte length mismatch for ' + row.heroId);
    check(createHash('sha256').update(bytes).digest('hex') === asset.sha256, 'PNG SHA-256 mismatch for ' + row.heroId);
    const gitSha = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
    check(gitSha === sourcePng.gitBlobSha1, 'PNG Git blob parity mismatch for ' + row.heroId);
    check(bytes.length >= 24 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])), 'invalid PNG signature for ' + row.heroId);
    check(bytes.readUInt32BE(16) === asset.width && bytes.readUInt32BE(20) === asset.height && asset.width > 0 && asset.height > 0, 'PNG dimensions mismatch for ' + row.heroId);
  }
  const union = [...new Set([...legacyPortraitIds, ...evidence.records.map((r) => r.heroId)])].sort((a, b) => a - b);
  check(JSON.stringify(union) === JSON.stringify([5,6,8,28,32,52,53]), 'portrait evidence population union must be exactly [5,6,8,28,32,52,53]');
  await validateBasicSourceAssets(root, readJson, canonical, publication, generated);
  await validateSpSourceAssets(root, readJson, canonical, publication, generated);
  process.stdout.write('Hero portrait expansion: PASS (7 portrait evidence IDs; 29 approved presentation IDs; exact source and PNG blob parity; 5 source-only portraits; 65 additional source-only portraits; 65 further source-only portraits; 65 third-batch source-only portraits; 7 remaining same-type source-only portraits; 5 dominant source-only portraits; 18 remaining dominant source-only portraits; 5 external-dependency source-only portraits; 2 final external-dependency source-only portraits)\n');
}
await validateHeroPortraitExpansion();
