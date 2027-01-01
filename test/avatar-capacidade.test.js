'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { criarCarregadorAvatar } = require('../lib/avatar');

test('avatares não criam fila de rede quando a instância está ocupada', async () => {
    let downloads = 0, liberar, aoDecodificar;
    const decodificando = new Promise(resolve => { aoDecodificar = resolve; });
    const aguardar = new Promise(resolve => { liberar = resolve; });
    const carregar = criarCarregadorAvatar({
        limite: 1,
        baixar: async () => { downloads++; return Buffer.from([1]); },
        decodificar: async () => { aoDecodificar(); await aguardar; return 'imagem'; }
    });
    const primeira = carregar('fixture');
    await decodificando;
    await assert.rejects(carregar('fixture'), /indisponível/);
    assert.equal(downloads, 1);
    liberar();
    assert.equal(await primeira, 'imagem');
    assert.equal(await carregar('fixture'), 'imagem');
    assert.equal(downloads, 2);
});

test('uma falha de download ou decodificação não prende a vaga de avatar', async () => {
    let downloads = 0;
    const carregar = criarCarregadorAvatar({
        limite: 1,
        baixar: async () => {
            downloads++;
            if (downloads === 1) throw Error('falha sintética de rede');
            return downloads;
        },
        decodificar: async n => {
            if (n === 2) throw Error('falha sintética de imagem');
            return 'ok';
        }
    });
    await assert.rejects(carregar('fixture'), /falha sintética de rede/);
    await assert.rejects(carregar('fixture'), /falha sintética de imagem/);
    assert.equal(await carregar('fixture'), 'ok');
});
