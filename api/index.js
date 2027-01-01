const express = require('express');
const { createCanvas, registerFont, loadImage } = require('canvas');
const path = require('node:path');
const fs = require('node:fs');
const { validarParametros, ParametroInvalido, EVENTOS, FUNDOS, PETS, alvoConhecido } = require('../lib/parametros');
const { origemArte, emblemaOriginal } = require('../lib/artes');
const {classeCanonica,classeConhecida,CLASSE_PADRAO}=require('../lib/classes');
const { carregarAvatar } = require('../lib/avatar');
const { textoAjustado } = require('../lib/texto');
const app = express();
app.disable('x-powered-by');
app.set('query parser','simple');
app.set('etag',false);
const LARGURA=600, ALTURA=400;
try { registerFont(path.join(__dirname,'PressStart2P-Regular.ttf'),{family:'RetroFont'}); }
catch { console.warn('Fonte interna indisponível.'); }

// Somente artes locais; jamais URLs recebidas do usuário.
const imageCache=new Map();
async function getCachedImage(nome){
    if(nome.endsWith('.png'))nome=classeCanonica(nome.slice(0,-4))+'.png';
    const origem=origemArte(nome);
    if(!origem)return null;
    if(imageCache.has(nome))return imageCache.get(nome);
    if(origem==='procedural'){
        const imagem=emblemaOriginal(nome);imageCache.set(nome,imagem);return imagem;
    }
    const arquivo=path.join(__dirname,'assets',nome);
    if(!fs.existsSync(arquivo))return null;
    try{const imagem=await loadImage(arquivo);imageCache.set(nome,imagem);return imagem;}catch{return null;}
}
async function spriteClasse(classe){
    const nome=classeCanonica(classe);
    if(classeConhecida(nome)){const sprite=await getCachedImage(nome+'.png');if(sprite)return sprite;}
    return getCachedImage(CLASSE_PADRAO+'.png');
}

function texto(ctx,valor,x,y,maximo,fonte,cor='#fff'){
    ctx.font=fonte;ctx.fillStyle=cor;ctx.fillText(textoAjustado(ctx,valor,maximo),x,y);
}
function barra(ctx,{x,y,w,h,valor,max,cor,rotulo}){
    ctx.fillStyle='#151b27';ctx.fillRect(x,y,w,h);
    ctx.fillStyle=cor;ctx.fillRect(x,y,Math.min(1,valor/max)*w,h);
    ctx.strokeStyle='#a9b4c2';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    const label=`${rotulo}: ${valor}/${max}`;
    let tamanho=16;ctx.font=`bold ${tamanho}px sans-serif`;
    while(tamanho>9 && ctx.measureText(label).width>w-10)ctx.font=`bold ${--tamanho}px sans-serif`;
    ctx.fillStyle='#fff';ctx.strokeStyle='#10131a';ctx.lineWidth=2.5;
    const ajustado=textoAjustado(ctx,label,w-10),linha=y+Math.floor((h+tamanho)/2)-1;
    ctx.strokeText(ajustado,x+5,linha);ctx.fillText(ajustado,x+5,linha);
}
function painel(ctx,x,y,w,h){ctx.fillStyle='rgba(9,13,22,0.92)';ctx.fillRect(x,y,w,h);}

async function renderPerfil(p){
    const canvas=createCanvas(LARGURA,ALTURA),ctx=canvas.getContext('2d');
    ctx.fillStyle='#0f0c29';ctx.fillRect(0,0,LARGURA,ALTURA);
    const bg=await getCachedImage(`bg_${p.classe}.png`);
    if(bg){ctx.drawImage(bg,0,0,LARGURA,ALTURA);ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillRect(0,0,LARGURA,ALTURA);}
    ctx.strokeStyle='#ffd700';ctx.lineWidth=10;ctx.strokeRect(10,10,580,380);
    texto(ctx,`HERÓI: ${p.nome}`,40,50,355,'18px "RetroFont", sans-serif');
    texto(ctx,`CLASSE: ${p.classe}`,40,82,355,'13px "RetroFont", sans-serif','#73c9ff');
    texto(ctx,`NÍVEL: ${p.nivel}`,40,110,355,'13px "RetroFont", sans-serif','#ffd700');
    texto(ctx,`MOEDAS: ${p.money} | VIT: ${p.vit}`,40,139,355,'bold 17px sans-serif');
    texto(ctx,`FOR: ${p.str} | DEX: ${p.dex} | INT: ${p.int}`,40,164,355,'bold 16px sans-serif');
    barra(ctx,{x:50,y:200,w:300,h:28,valor:p.hp,max:p.maxhp,cor:'#167b51',rotulo:'HP'});
    barra(ctx,{x:50,y:250,w:300,h:28,valor:p.xp,max:p.maxxp,cor:'#a3463c',rotulo:'XP'});
    barra(ctx,{x:50,y:300,w:300,h:28,valor:p.mp,max:p.maxmp,cor:'#1769b1',rotulo:'MP'});
    // O avatar é opcional, não fica em cache e só é carregado pelo cliente restrito.
    if(p.pfp)try{
        const avatar=await carregarAvatar(p.pfp);
        ctx.save();ctx.beginPath();ctx.arc(480,110,70,0,Math.PI*2);ctx.closePath();ctx.clip();
        ctx.drawImage(avatar,410,40,140,140);ctx.restore();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke();
    }catch{/* Perfil continua utilizável sem avatar. */}
    const sprite=await spriteClasse(p.classe);
    if(sprite)ctx.drawImage(sprite,420,190,150,150);
    return canvas.toBuffer('image/png');
}
async function renderBatalha(p){
    const canvas=createCanvas(LARGURA,ALTURA),ctx=canvas.getContext('2d');
    let bgNome=Object.hasOwn(FUNDOS,p.local)?FUNDOS[p.local]:'floresta.jpg';
    if(p.monstro==='entrada')bgNome='entrada.png';
    const fundo=await getCachedImage(bgNome)||await getCachedImage('floresta.jpg');
    if(fundo)ctx.drawImage(fundo,0,0,LARGURA,ALTURA);
    else{ctx.fillStyle='#191e29';ctx.fillRect(0,0,LARGURA,ALTURA);}
    if(p.local==='dungeon'&&p.monstro!=='entrada'){ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(0,0,LARGURA,ALTURA);}
    const isEvento=EVENTOS.has(p.monstro);
    const arteAlvo=alvoConhecido(p.monstro)?p.monstro:'goblin';
    const alvo=await getCachedImage(`${arteAlvo}.png`)||await getCachedImage('goblin.png');
    const petNome=p.pet&&Object.hasOwn(PETS,p.pet)?PETS[p.pet]:null;
    if(isEvento){
        if(['bau','armadilha'].includes(p.monstro)&&alvo)ctx.drawImage(alvo,225,200,150,150);
        if(petNome){const pet=await getCachedImage(`${petNome}.png`);if(pet)ctx.drawImage(pet,250,300,80,80);}
    }else{
        if(!p.soArte){
            // Contraste sem cobrir as regiões de desenho dos sprites.
            painel(ctx,25,18,550,40);
            texto(ctx,p.local==='torre'?'TORRE · BATALHA':'BATALHA',40,45,515,'16px "RetroFont", sans-serif','#ffe083');
            painel(ctx,35,111,180,88);painel(ctx,385,111,180,88);
            texto(ctx,p.nome,45,133,160,'12px "RetroFont", sans-serif');
            texto(ctx,p.nomeinimigo||p.monstro.toUpperCase(),395,133,160,'12px "RetroFont", sans-serif');
            barra(ctx,{x:45,y:142,w:160,h:24,valor:p.hp,max:p.maxhp,cor:'#14784d',rotulo:'HP'});
            barra(ctx,{x:45,y:172,w:160,h:24,valor:p.mp,max:p.maxmp,cor:'#1769b1',rotulo:'MP'});
            barra(ctx,{x:395,y:142,w:160,h:24,valor:p.hpmonstro,max:p.maxhpmonstro,cor:'#9c3e3b',rotulo:'HP'});
        }
        const jogador=await spriteClasse(p.classe);
        if(jogador)ctx.drawImage(jogador,50,200,150,150);
        if(petNome){const pet=await getCachedImage(`${petNome}.png`);if(pet)ctx.drawImage(pet,130,280,80,80);}
        if(alvo)ctx.drawImage(alvo,400,200,150,150);
        if(!p.soArte){painel(ctx,249,220,102,46);texto(ctx,'VS',269,251,62,'24px "RetroFont", sans-serif','#ffd700');}
    }
    return canvas.toBuffer('image/png');
}

// Apenas os cartões sem nome, atributos de jogador, HP individual ou avatar são públicos.
const CACHE_TTL_MS=60_000,CACHE_MAX=24;
const pngCache=new Map();
function respostaPng(res,png,publico,cache){
    res.set('Cache-Control',publico?'public, max-age=60, s-maxage=60':'private, no-store, max-age=0');
    res.set('X-Image-Cache',cache);
    res.type('image/png').send(png);
}
function rota(tipo,gerar){
    return async(req,res)=>{
        try{
            const p=validarParametros(req.query,tipo);
            const chave=p.publico?JSON.stringify([tipo,p]):null;
            if(chave){
                const entrada=pngCache.get(chave);
                if(entrada&&entrada.expira>Date.now())return respostaPng(res,entrada.png,true,'HIT');
                if(entrada)pngCache.delete(chave);
            }
            const png=await gerar(p);
            if(chave){
                for(const[k,v]of pngCache)if(v.expira<=Date.now())pngCache.delete(k);
                if(pngCache.size>=CACHE_MAX)pngCache.delete(pngCache.keys().next().value);
                pngCache.set(chave,{png,expira:Date.now()+CACHE_TTL_MS});
            }
            return respostaPng(res,png,p.publico,chave?'MISS':'BYPASS');
        }catch(e){
            res.set('Cache-Control','private, no-store');
            if(e instanceof ParametroInvalido)return res.status(400).type('text/plain').send('Parâmetros inválidos.');
            return res.status(500).type('text/plain').send('Erro ao gerar imagem.');
        }
    };
}
app.get('/',(req,res)=>res.set('Cache-Control','public, max-age=60').type('html').send(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Monarcas API</title><style>body{font:17px system-ui,sans-serif;background:#111827;color:#f1f5f9;max-width:720px;margin:auto;padding:24px}a{color:#8bd5ff}img{max-width:100%;height:auto;border:1px solid #64748b}code{color:#ffdc80}</style><main><h1>Monarcas API</h1><p>Cartões de RPG em PNG 600 × 400; exemplos sem dados de jogadores.</p><h2>Perfil — <code>GET /api/teste</code></h2><p><a href="/api/teste?classe=mago">Abrir perfil de exemplo</a></p><img src="/api/teste?classe=mago" width="360" height="240" alt="Cartão fictício de mago"><h2>Batalha — <code>GET /api/batalha</code></h2><p><a href="/api/batalha?classe=guerreiro&amp;monstro=goblin">Abrir combate de exemplo</a></p><img src="/api/batalha?classe=guerreiro&amp;monstro=goblin" width="360" height="240" alt="Combate fictício"><h2>Dungeon e torre</h2><p><a href="/api/batalha?local=dungeon&amp;monstro=bau">Cena de masmorra</a> · <a href="/api/batalha?local=torre&amp;monstro=guardiao_torre&amp;classe=paladino">Guardião da torre</a></p><p>Não informe dados pessoais ou credenciais em URLs. Parâmetros inválidos retornam HTTP 400.</p></main></html>`));
app.get('/api/teste',rota('perfil',renderPerfil));
app.get('/api/batalha',rota('batalha',renderBatalha));
module.exports=app;
if(require.main===module){const servidor=app.listen(Number(process.env.PORT||3000),'127.0.0.1',()=>console.log(`Monarcas API em http://127.0.0.1:${servidor.address().port}`));}
