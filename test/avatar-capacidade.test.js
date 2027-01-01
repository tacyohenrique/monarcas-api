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

test('timeout dá fallback sem liberar uma consulta DNS que ainda não terminou', async t => {
    const dns = require('node:dns/promises');
    const { baixarAvatar } = require('../lib/avatar');
    const pendentes = [];
    let consultas = 0;
    t.mock.method(dns, 'lookup', () => {
        consultas++;
        return new Promise(resolve => pendentes.push(resolve));
    });
    // Nenhum endereço é retornado e nenhum transporte externo é usado.
    const opcoes = {
        limiteMs: 12,
        requisitar: () => assert.fail('não deve haver rede')
    };
    const buscar = () => baixarAvatar('https://i.imgur.com/fixture.png', opcoes);
    // AbortSignal.timeout usa um timer unref: mantenha o loop vivo só neste teste.
    const guarda = setTimeout(() => {}, 2000);
    try {
        await Promise.all(Array.from({ length: 4 }, () => assert.rejects(buscar(), /indisponível/)));
        assert.equal(consultas, 4);
        await assert.rejects(buscar(), /indisponível/);
        assert.equal(consultas, 4, 'uma consulta vencida ainda ocupa seu slot DNS');
        pendentes.shift()([]);
        await new Promise(resolve => setImmediate(resolve));
        const proxima = assert.rejects(buscar(), /Destino/);
        assert.equal(consultas, 5, 'apenas uma consulta realmente encerrada libera a vaga');
        pendentes.pop()([]);
        await proxima;
    } finally {
        for (const resolver of pendentes) resolver([]);
        clearTimeout(guarda);
    }
});
