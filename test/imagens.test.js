const assert = require('node:assert/strict');
const { once } = require('node:events');
const test = require('node:test');
const { loadImage, createCanvas } = require('canvas');
const { createHash } = require('node:crypto');
const { existsSync } = require('node:fs');
const path = require('node:path');
const app = require('../api');
const { emblemaOriginal } = require('../lib/artes');
const asset = nome => path.join(__dirname, '../api/assets', nome);
const hash = dados => createHash('sha256').update(dados).digest('hex');
const regiao = (ctx, x, y) => hash(Buffer.from(ctx.getImageData(x, y, 150, 150).data));
async function hashSpriteDoCartao(png, x, y) {
    const canvas = createCanvas(600, 400);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(await loadImage(png), 0, 0);
    return regiao(ctx, x, y);
}
function hashSpriteEsperado(sprite, x, y, fundo) {
    const canvas = createCanvas(600, 400);
    const ctx = canvas.getContext('2d');
    if (fundo) ctx.drawImage(fundo, 0, 0, 600, 400);
    else { ctx.fillStyle = '#0f0c29'; ctx.fillRect(0, 0, 600, 400); }
    ctx.drawImage(sprite, x, y, 150, 150);
    return regiao(ctx, x, y);
}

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
    const sprites = new Map();
    const novos = new Set(['paladino','berserker','ilusionista','assassino','cacador','sacerdote','inquisidor','campones']);
    for (const classe of classes) {
        const sprite = novos.has(classe) ? await loadImage(asset(classe + '.png')) : emblemaOriginal(classe + '.png');
        sprites.set(classe, sprite);
        if (novos.has(classe)) {
            assert.equal(sprite.width, 320, classe);
            assert.equal(sprite.height, 320, classe);
            const canvas = createCanvas(320, 320);
            const ctx = canvas.getContext('2d');
            ctx.drawImage(sprite, 0, 0);
            const pixels = ctx.getImageData(0, 0, 320, 320).data;
            let transparente = false, visivel = false;
            for (let i = 3; i < pixels.length; i += 4) { transparente ||= pixels[i] === 0; visivel ||= pixels[i] > 0; }
            assert.ok(transparente && visivel, `PNG recortado e visível: ${classe}`);
        }
        rotas.push('teste?nome=Lua&classe=' + classe, 'batalha?monstro=goblin&classe=' + classe);
    }
    const imagens = new Map();
    // Nomes de assets de monstros/eventos também são classes inválidas.
    for (const classe of ['lordedosossos', 'desconhecida', 'goblin', 'bau', 'slime']) {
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
    // HTTP 200 pode ocultar um sprite ausente: compare os pixels realmente desenhados com cada asset.
    const fundo = emblemaOriginal('floresta.jpg');
    const perfil = new Map(), batalha = new Map();
    for (const classe of classes) {
        const p = await hashSpriteDoCartao(imagens.get('teste?nome=Lua&classe=' + classe), 420, 190);
        const b = await hashSpriteDoCartao(imagens.get('batalha?monstro=goblin&classe=' + classe), 50, 200);
        assert.equal(p, hashSpriteEsperado(sprites.get(classe), 420, 190), `perfil desenha ${classe}`);
        assert.equal(b, hashSpriteEsperado(sprites.get(classe), 50, 200, fundo), `batalha desenha ${classe}`);
        perfil.set(classe, p); batalha.set(classe, b);
    }
    assert.equal(new Set(perfil.values()).size, classes.length, 'sprites de perfil distintos');
    assert.equal(new Set(batalha.values()).size, classes.length, 'sprites de batalha distintos');
    assert.equal(existsSync(asset('lordedosossos.png')), false, 'arquivo antigo renomeado');
    for (const [alias, original] of [['lordedosossos', 'lorde_ossos'], ['desconhecida', 'campones'], ['goblin', 'campones'], ['bau', 'campones'], ['slime', 'campones']]) {
        const prefixo = 'batalha?monstro=goblin&classe=';
        assert.equal(hash(imagens.get(prefixo + alias)), hash(imagens.get(prefixo + original)), `batalha: ${alias} usa ${original}`);
        assert.equal(await hashSpriteDoCartao(imagens.get('teste?nome=Lua&classe=' + alias), 420, 190), perfil.get(original), `perfil: ${alias} usa ${original}`);
    }
});
