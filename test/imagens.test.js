const assert = require('node:assert/strict');
const { once } = require('node:events');
const test = require('node:test');
const { loadImage } = require('canvas');
const app = require('../api');

test('renderiza os cartões em PNG usando os recursos locais', async t => {
    const server = app.listen(0, '127.0.0.1');
    t.after(() => new Promise(resolve => server.close(resolve)));
    await once(server, 'listening');
    const classes = [
        'guerreiro', 'mago', 'ladino', 'clerigo', 'necromante', 'paladino', 'berserker',
        'arquimago', 'ilusionista', 'assassino', 'cacador', 'sacerdote', 'inquisidor',
        'lich', 'lorde_ossos', 'princesa', 'campones'
    ];
    const rotas = ['teste', 'batalha?classe=guerreiro&monstro=goblin&local=dungeon'];
    for (const classe of classes) {
        await loadImage(require('node:path').join(__dirname, '../api/assets', classe + '.png'));
        rotas.push('teste?nome=Lua&classe=' + classe, 'batalha?monstro=goblin&classe=' + classe);
    }
    const imagens = new Map();
    for (const classe of ['lordedosossos', 'desconhecida']) {
        rotas.push('teste?nome=Lua&classe=' + classe, 'batalha?monstro=goblin&classe=' + classe);
    }
    for (const rota of rotas) {
        await t.test(rota, async () => {
            const resposta = await fetch(`http://127.0.0.1:${server.address().port}/api/${rota}`);
            assert.equal(resposta.status, 200);
            assert.match(resposta.headers.get('content-type'), /^image\/png/);
            const png = Buffer.from(await resposta.arrayBuffer());
            imagens.set(rota, png);
            const imagem = await loadImage(png);
            assert.equal(imagem.width, 600);
            assert.equal(imagem.height, 400);
        });
    }
    for (const [alias, original] of [['lordedosossos', 'lorde_ossos'], ['desconhecida', 'campones']]) {
        const prefixo = 'batalha?monstro=goblin&classe=';
        assert.deepEqual(imagens.get(prefixo + alias), imagens.get(prefixo + original));
    }
});
