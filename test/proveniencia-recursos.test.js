'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

// SHA-256 calculados dos 34 arquivos efetivamente distribuídos na base 4d5c2cd.
// Comparar conteúdo, não nome/extensão: renomear ou mover um original não basta.
// Este teste não prova autoria de imagens novas nem a ausência de derivados.
const originaisSemProcedencia = new Set([
    // abismo.png
    '87eb2421e9507c44bf4b67d3f390eccc2b20e07776ac769d51a9675746c8d5e6',
    // armadilha.png
    '2b8804aa45eb80854988a465f18356c98114a6251da6f7f41e97a164b7dac6eb',
    // arquimago.png
    'ed976e28c5c9a992d83b39e7906ea22ab77f2af1fa5c38d233beaa44bca290cf',
    // bau.png
    'bdc3ec1d6808adf8537c5d975a49b0bafbb9978a577afc16b2cdbe9b4898b28c',
    // caverna.png
    '01667c1f1ce920027ca76abb990792ebb9ed7725d98700b03bc79d01d8136c7c',
    // clerigo.png
    '47266d441e4d414b7bff3ff4c183ebd5e7841f468ec719f9881b8c18d7b8637d',
    // corredor.png
    'cc738afe566bfb45715b2dd34977405dbf9c4302b9ff8ca67a278f4eb2c7fdf5',
    // demonio.png
    'f650b891b9ee13fd66eeba6dc409dbab0bb1c1c634b6f97ab27ed945196529a3',
    // deus_caido.png
    '3f35a6e23f0f96e5e956b93a8f501b621ee278857784d13ba219820c8216d798',
    // dragao_bebe.png
    'e301386ccfe151fa06f4ccc50e0851df7f7cc220e29f92d1b1f0e277e5fff2db',
    // dragao_primordial.png
    'c0ee0cf09cd3ad949fc34cf55fe3a312d2aa16267eeb805be579dd462196ab77',
    // elemental.png
    'a1feaf06db33966542b3d6310c6a0a086dc0beed70f284fce1da132b18528dc5',
    // entrada.png
    'b209892eb66f93ec5c140d1c248d87cca0b0319a3e0a52486a55b396c1175312',
    // esqueleto.png
    '2630ac7dda1e68bdb7a2326a6cee57335625631fe0ee5904ea4ae1ba08c53517',
    // fenix.png
    'cdc673f0ece4e8948a45c8c72e9313e73a32ce2e0d8380127dbd559864ca68bd',
    // floresta.jpg
    'c616af96cda4f8823a625f74e9c8166bb2f15c057aada9e163b5428dfdc50457',
    // goblin.png
    '8561e7a0a593019f6d959713a8a334abb28c68c78ab51816eddc854089ffcff3',
    // golem.png
    '4fd4e66c1489a5a08de725da9c0c6cd57879139ada2fb974356bd8c5b81487a0',
    // guerreiro.png
    '0cf7f7e28b39a0ba444207e2d8d439519cac97af42859a1b6303d6ae70bf5f4a',
    // ladino.png
    '3eebb68a2394b1949f1f288ea55ad5f937bde0850cac30ce3fc6d4cbf4065fe3',
    // lich.png
    'bd7353437e10e901b1eeb3eb8f5d17019ab1585ddc7eee5c4999d56ca034302d',
    // lobo.png
    '1eabde7ff1c790badf2c574bcdc8ce3f379b704bea52b3aef46b8a8d9ff7829f',
    // lorde_ossos.png
    '6a9e418503a71b58731ab42aa54f2416072f5fa3256787bd723ef959541442dd',
    // mago.png
    'eb01bd1037b3e4f2c81e50a5bb6899f92947622cf5419a48ca25b91cfe143f83',
    // morcego.png
    '4eba8f1343aec5d5716bba711dee67a3c8de00669712ef8ca6f716e13245e58a',
    // necromante.png
    'ea6c918192e823b1ea1b368a139c98d2317bfc481dd7ff9cb7e1b7760e8b9542',
    // princesa.png
    '0ae404463b6967277fb86646c6c4ecff301974ede8bb40474b8b1180e38eb30e',
    // rei_goblin.png
    '2c2f2a1bd007dfac369434bd6eb81444ee6215718e8e7c61596b13ef426444a1',
    // rei_lich.png
    '3162b1e41b2b70b65c1ac80c6eb8c18c0bb856ec86f372d0ef8d59184b22ed0f',
    // slime.png
    '8c3160412a3bc46cb71264740def430c63bca65beb0750d0bd92bf3d06355216',
    // sombra.png
    '994635b134f41a5fde3254a5405191c3a7ffd5e5211ebca51cf38af23a224a94',
    // troll.png
    '3b51a4c4a165568e1463a16d08beb14778b2703d9468594c5b4ae2ec9f018764',
    // troll_anciao.png
    '84b364588ea4e0d3be993d682c1e4c3271bf4aa8fc154ef67e8df20e1c36890c',
    // vulcao.png
    '87b42ddf5aa8507571bc47011c3768f3dc12ec360beaa215ed7eea7245da69c8',
]);
test('a lista real do pacote npm não redistribui os 34 binários legados, mesmo renomeados', () => {
    const cwd = join(__dirname, '..');
    // --dry-run e --ignore-scripts não escrevem tarball nem executam lifecycle de publicação.
    const [pack] = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--ignore-scripts', '--json'], {
        cwd, encoding: 'utf8'
    }));
    assert.equal(originaisSemProcedencia.size, 34);
    const encontrados = pack.files.filter(({ path }) => originaisSemProcedencia.has(
        createHash('sha256').update(readFileSync(join(cwd, path))).digest('hex')
    )).map(({ path }) => path);
    assert.deepEqual(encontrados, [], 'o pacote ainda inclui originais cuja procedência não foi comprovada');
    for (const arquivo of ['api/PressStart2P-Regular.ttf', 'api/OFL-PressStart2P.txt']) {
        assert.ok(pack.files.some(({ path }) => path === arquivo), 'falta no pacote: ' + arquivo);
    }
});
