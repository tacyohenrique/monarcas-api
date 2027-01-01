'use strict';
const dns = require('node:dns/promises');
const https = require('node:https');
const { isIP } = require('node:net');
const { loadImage } = require('canvas');
const HOSTS_AVATAR = new Set(['pps.whatsapp.net','i.imgur.com']);
const LIMITE_BYTES = 1024 * 1024;
const LIMITE_MS = 3000;
const LIMITE_DIMENSAO = 1024;
const LIMITE_SIMULTANEO = 4;

function validarUrlAvatar(valor) {
    if (typeof valor !== 'string' || valor.length > 2048) throw Error('Avatar inválido.');
    let url;
    try { url = new URL(valor); } catch { throw Error('Avatar inválido.'); }
    if (url.protocol !== 'https:' || !HOSTS_AVATAR.has(url.hostname) || url.username || url.password || url.port || url.hash) throw Error('Avatar inválido.');
    return url;
}
function ipv4Publico(ip) {
    if (isIP(ip) !== 4) return false;
    const [a,b,c] = ip.split('.').map(Number);
    // Bloqueia redes privadas, loopback, link-local, CGNAT, benchmark, documentação,
    // multicast e endereços especiais/reservados. A conexão é somente IPv4.
    return !(a === 0 || a === 10 || a === 127 || a >= 224 || a === 100 && b >= 64 && b <= 127 ||
        a === 169 && b === 254 || a === 172 && b >= 16 && b <= 31 || a === 192 && (b === 168 || b === 0 || b === 88 && c === 99) ||
        a === 198 && (b === 18 || b === 19 || b === 51 && c === 100) || a === 203 && b === 0 && c === 113);
}
function dimensoesAvatar(bytes, tipo) {
    if (tipo === 'image/png' && bytes.length >= 24 && bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) && bytes.toString('ascii',12,16) === 'IHDR') {
        return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
    }
    if (tipo === 'image/jpeg' && bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
        for (let i=2; i+4 < bytes.length;) {
            if (bytes[i++] !== 0xff) break;
            while (bytes[i] === 0xff) i++;
            const marcador=bytes[i++];
            if (marcador === 0xda || marcador === 0xd9 || i+2 > bytes.length) break;
            const tamanho=bytes.readUInt16BE(i);
            if (tamanho < 2 || i+tamanho > bytes.length) break;
            if ([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marcador) && tamanho >= 8) return [bytes.readUInt16BE(i+5),bytes.readUInt16BE(i+3)];
            i+=tamanho;
        }
    }
    throw Error('Formato de avatar inválido.');
}
function abortavel(promise, signal) {
    if (signal.aborted) return Promise.reject(Error('Avatar indisponível.'));
    return new Promise((resolve,reject) => {
        const abortar=()=>reject(Error('Avatar indisponível.'));
        signal.addEventListener('abort',abortar,{once:true});
        Promise.resolve(promise).then(resolve,reject).finally(()=>signal.removeEventListener('abort',abortar));
    });
}
async function baixarAvatar(valor, { resolver=resolverAvatar, requisitar=https.request, limiteMs=LIMITE_MS, limiteBytes=LIMITE_BYTES }={}) {
    const url = validarUrlAvatar(valor instanceof URL ? valor.href : valor);
    const signal = AbortSignal.timeout(limiteMs);
    const respostas = await abortavel(resolver(url.hostname,{family:4,all:true}),signal);
    if (!Array.isArray(respostas) || !respostas.length || respostas.some(r=>r.family!==4 || !ipv4Publico(r.address))) throw Error('Destino de avatar inválido.');
    const ip=respostas[0].address;
    // TLS/SNI usa o hostname permitido, mas a conexão fica presa ao A já validado.
    // Não seguimos redirects (mesmo intra-host); nem há uma segunda resolução DNS.
    return abortavel(new Promise((resolve,reject)=>{
        const req=requisitar(url,{method:'GET',family:4,autoSelectFamily:false,signal,
            lookup:(_hostname,opcoes,cb)=>cb(null,opcoes?.all ? [{address:ip,family:4}] : ip,4),
            headers:{Accept:'image/png,image/jpeg','Accept-Encoding':'identity'}},res=>{
            const tipo=String(res.headers['content-type']||'').split(';')[0].trim().toLowerCase();
            const tamanho=Number(res.headers['content-length']||0);
            if (res.statusCode!==200 || !['image/png','image/jpeg'].includes(tipo) || !Number.isSafeInteger(tamanho) || tamanho<0 || tamanho>limiteBytes) {
                res.destroy();reject(Error('Resposta de avatar inválida.'));return;
            }
            let total=0;const partes=[];
            res.on('error',reject);
            res.on('data',parte=>{total+=parte.length;if(total>limiteBytes){res.destroy();reject(Error('Avatar excede limite.'));return;}partes.push(parte);});
            res.on('end',()=>{
                try { const bytes=Buffer.concat(partes); const [w,h]=dimensoesAvatar(bytes,tipo);
                    if(!w||!h||w>LIMITE_DIMENSAO||h>LIMITE_DIMENSAO)throw Error('Dimensões de avatar inválidas.');
                    resolve(bytes);
                } catch(e){reject(e);}
            });
        });
        req.on('error',reject);req.end();
    }),signal);
}
// Sem fila e sem retenção de URLs, endereços ou imagens nos contadores.
function limitarOperacoes(limite, executar) {
    if (!Number.isSafeInteger(limite) || limite < 1) throw new RangeError('Limite de avatares inválido.');
    let ativos = 0;
    return async (...args) => {
        if (ativos >= limite) throw Error('Avatar indisponível.');
        ativos++;
        try { return await executar(...args); }
        finally { ativos--; }
    };
}
// O timeout do chamador não cancela a operação nativa de dns.lookup. Não
// libere o slot DNS até essa operação terminar, mesmo após omitir o avatar.
const resolverAvatar = limitarOperacoes(LIMITE_SIMULTANEO, (...args) => dns.lookup(...args));
function criarCarregadorAvatar({ limite = LIMITE_SIMULTANEO, baixar = baixarAvatar, decodificar = loadImage } = {}) {
    return limitarOperacoes(limite, async url => decodificar(await baixar(url)));
}
const carregarAvatar = criarCarregadorAvatar();
module.exports={ validarUrlAvatar, ipv4Publico, dimensoesAvatar, baixarAvatar, carregarAvatar, criarCarregadorAvatar, LIMITE_BYTES, LIMITE_MS };
