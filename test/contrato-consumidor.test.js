'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createHash } = require('node:crypto');
const { join } = require('node:path');
const { createCanvas, loadImage } = require('canvas');
const app = require('../api');

// Public request shape of MonarcasBot/src/engine/cena-batalha.js at f16a1db.
// Fixtures are intentionally independent of the API's own class list.
const ids = ('guerreiro mago ladino clerigo necromante paladino berserker arquimago ilusionista '
    + 'assassino cacador sacerdote inquisidor lich lorde_ossos princesa campones').split(' ');
const hash = view => createHash('sha256').update(view).digest('hex');
function canvasPixels(img) {
    const ctx = createCanvas(img.width, img.height).getContext('2d');
    ctx.drawImage(img, 0, 0);
    return (x, y, w, h) => hash(ctx.getImageData(x, y, w, h).data);
}
async function local(t) {
    const srv = app.listen(0, '127.0.0.1');
    t.after(() => new Promise(resolve => srv.close(resolve)));
    await once(srv, 'listening');
    return 'http://127.0.0.1:' + srv.address().port + '/api/batalha?';
}

test('TH: os 17 cartões públicos têm sprite distinto, sem HUD do servidor ou contaminação do cache', async t => {
    const url = await local(t);
    // Torre é cenário raster preservado. A região de HUD deve ser idêntica ao fundo,
    // sem depender da mesma função de geração que estamos verificando.
    const fundo = canvasPixels(await loadImage(join(__dirname, '../api/assets/torre.png')));
    const recorte = [35, 111, 180, 88];
    const classePixels = new Set();
    for (const classe of ids) {
        const qs = new URLSearchParams({ arte: '1', classe, monstro: 'goblin', local: 'torre' });
        const r = await fetch(url + qs);
        assert.equal(r.status, 200, classe);
        assert.match(r.headers.get('cache-control'), /public/);
        assert.equal(r.headers.get('x-image-cache'), 'MISS');
        const png = await loadImage(Buffer.from(await r.arrayBuffer()));
        assert.deepEqual([png.width, png.height], [600, 400], classe);
        const region = canvasPixels(png);
        assert.equal(region(...recorte), fundo(...recorte), 'a API não deve compor HUD para ' + classe);
        classePixels.add(region(50, 200, 150, 150));
    }
    assert.equal(classePixels.size, 17, 'um sprite ausente não pode virar camponês em silêncio');

    const pub = 'classe=mago&local=torre&monstro=goblin';
    const get = async query => {
        const r = await fetch(url + query);
        assert.equal(r.status, 200);
        return { cache: r.headers.get('x-image-cache'), control: r.headers.get('cache-control'),
            hash: hash(Buffer.from(await r.arrayBuffer())) };
    };
    const arte = await get(pub + '&arte=1');
    assert.equal(arte.cache, 'HIT');
    const normal = await get(pub);
    assert.equal(normal.cache, 'MISS');
    assert.notEqual(normal.hash, arte.hash, 'a cena normal ainda tem HUD');
    const privada = await get(pub + '&nome=PessoaDeTeste&hp=17');
    assert.equal(privada.cache, 'BYPASS');
    assert.match(privada.control, /private.*no-store/);
    assert.notEqual(privada.hash, normal.hash);
    assert.deepEqual(await get(pub + '&arte=1'), arte, 'o cartão privado não polui arte');
    assert.deepEqual(await get(pub), { ...normal, cache: 'HIT' }, 'nem a cena normal');
});
