const test=require('node:test');const assert=require('node:assert/strict');const{once,EventEmitter}=require('node:events');const{Readable}=require('node:stream');
const{createCanvas,loadImage}=require('canvas');const{mkdirSync,writeFileSync,readdirSync,readFileSync}=require('node:fs');const path=require('node:path');
const app=require('../api');const{validarParametros}=require('../lib/parametros');const{validarUrlAvatar,ipv4Publico,baixarAvatar,dimensoesAvatar}=require('../lib/avatar');const{textoAjustado}=require('../lib/texto');
async function servidor(t){const s=app.listen(0,'127.0.0.1');t.after(()=>new Promise(r=>s.close(r)));await once(s,'listening');return `http://127.0.0.1:${s.address().port}`;}
const pngPequeno=()=>{const c=createCanvas(10,10);const ctx=c.getContext('2d');ctx.fillStyle='#f80';ctx.fillRect(0,0,10,10);return c.toBuffer('image/png');};

test('MB054: homepage, parâmetros inválidos curtos, cache público e bypass de dados individuais',async t=>{
 const base=await servidor(t);const home=await fetch(base);assert.equal(home.status,200);const html=await home.text();for(const termo of ['/api/teste','/api/batalha','guardiao_torre'])assert.ok(html.includes(termo));
 for(const rota of ['/api/teste?hp=abc','/api/teste?hp=-1','/api/teste?mp=1.5','/api/teste?maxmp=0','/api/teste?nivel=1e3','/api/teste?hp=1&hp=2','/api/teste?desconhecido=1','/api/batalha?local%5Bx%5D=torre','/api/teste?pfp=http%3A%2F%2Fpps.whatsapp.net%2Favatar','/api/teste?pfp=https%3A%2F%2Fexample.invalid%2Favatar','/api/batalha?hpmonstro=-5']){
  const r=await fetch(base+rota);assert.equal(r.status,400,rota);assert.equal(await r.text(),'Parâmetros inválidos.');assert.match(r.headers.get('cache-control'),/no-store/);
 }
 const pub='/api/teste?classe=mago';const a=await fetch(base+pub);assert.equal(a.headers.get('x-image-cache'),'MISS');assert.match(a.headers.get('cache-control'),/public/);const bytes=Buffer.from(await a.arrayBuffer());
 const b=await fetch(base+pub);assert.equal(b.headers.get('x-image-cache'),'HIT');assert.deepEqual(Buffer.from(await b.arrayBuffer()),bytes);
 for(const rota of ['/api/teste?classe=mago&nome=Fixture','/api/batalha?classe=paladino&hp=50','/api/teste?classe=identificador_desconhecido','/api/batalha?monstro=nome_arbitrario'])for(let i=0;i<2;i++){
  const r=await fetch(base+rota);assert.equal(r.status,200);assert.equal(r.headers.get('x-image-cache'),'BYPASS');assert.match(r.headers.get('cache-control'),/private, no-store/);await r.arrayBuffer();
 }
 assert.equal(validarParametros({pfp:'https://pps.whatsapp.net/fixture.png'},'perfil').publico,false);
});

test('MB-053: marcador arte=1 do bot é aceito só na batalha e continua cacheável',async t=>{
 const base=await servidor(t);
 const resposta=await fetch(base+'/api/batalha?classe=guerreiro&monstro=goblin&local=dungeon&arte=1');
 assert.equal(resposta.status,200);
 assert.match(resposta.headers.get('content-type'),/^image\/png/);
 assert.match(resposta.headers.get('cache-control'),/public/);
 for(const rota of ['/api/batalha?arte=0','/api/batalha?arte=true','/api/teste?arte=1']){
  const invalida=await fetch(base+rota);
  assert.equal(invalida.status,400,rota);
 }
});

test('MB054: avatar só HTTPS/domínios permitidos; DNS pin, redirect, tamanho e timeout sem rede',async()=>{
 for(const url of ['http://pps.whatsapp.net/a','https://example.invalid/a','https://pps.whatsapp.net.example.invalid/a','https://user:pass@pps.whatsapp.net/a','https://pps.whatsapp.net:444/a','https://pps.whatsapp.net/a#b'])assert.throws(()=>validarUrlAvatar(url));
 for(const ip of ['127.0.0.1','10.0.0.2','172.16.0.1','192.168.0.1','169.254.1.1','100.64.0.1','224.1.1.1','::1','192.0.2.1'])assert.equal(ipv4Publico(ip),false);
 let chamadas=0;const url='https://pps.whatsapp.net/fixture.png';const ip='93.184.216.34'; // somente fixture de endereço público, sem conexão
 const resolver=async(h,opts)=>{assert.equal(h,'pps.whatsapp.net');assert.equal(opts.family,4);return[{address:ip,family:4}];};
 const fake=(status,tipo,dados,length=dados.length)=>(u,opts,cb)=>{chamadas++;assert.equal(u.hostname,'pps.whatsapp.net');assert.equal(opts.family,4);opts.lookup('pps.whatsapp.net',{},(err,pinned,familia)=>{assert.ifError(err);assert.equal(pinned,ip);assert.equal(familia,4);});const req=new EventEmitter();req.end=()=>{const res=Readable.from([dados]);res.headers={'content-type':tipo,'content-length':String(length)};res.statusCode=status;cb(res);};return req;};
 const png=pngPequeno();assert.deepEqual(dimensoesAvatar(png,'image/png'),[10,10]);
 assert.deepEqual(await baixarAvatar(url,{resolver,requisitar:fake(200,'image/png',png)}),png);
 await assert.rejects(baixarAvatar(url,{resolver,requisitar:fake(302,'image/png',png)}),/inválida/);
 await assert.rejects(baixarAvatar(url,{resolver,requisitar:fake(200,'image/png',png,2000),limiteBytes:1000}),/inválida/);
 await assert.rejects(baixarAvatar(url,{resolver,requisitar:fake(200,'image/png',Buffer.alloc(1200),0),limiteBytes:1000}),/limite/);
 await assert.rejects(baixarAvatar(url,{resolver,requisitar:fake(200,'text/html',png)}),/inválida/);
 const gigante=Buffer.from(png);gigante.writeUInt32BE(5000,16);await assert.rejects(baixarAvatar(url,{resolver,requisitar:fake(200,'image/png',gigante)}),/Dimensões/);
 const antes=chamadas;await assert.rejects(baixarAvatar(url,{resolver:async()=>[{address:'10.1.2.3',family:4}],requisitar:fake(200,'image/png',png)}),/Destino/);assert.equal(chamadas,antes);
 await assert.rejects(baixarAvatar(url,{resolver:async()=>{await new Promise(r=>setTimeout(r,50));return[{address:ip,family:4}]},requisitar:fake(200,'image/png',png),limiteMs:5}),/indisponível/);assert.equal(chamadas,antes);
});

test('MB053: seis combates a 360 px, acentos/nome medido, torre e HP/MP',async t=>{
 const base=await servidor(t),c=createCanvas(360,240),ctx=c.getContext('2d');
 ctx.font='16px "RetroFont", sans-serif';const nome=textoAjustado(ctx,'Herói_da_Fênix_com_nome_muito_longo',100);assert.ok(!nome.includes('_')&&nome.endsWith('…')&&ctx.measureText(nome).width<=100);
 const cenas=[['mago','slime','floresta','Herói_da_Fênix'],['guerreiro','troll','caverna','Guerreiro_de_Ébano'],['necromante','dragao_bebe','vulcao','Álvaro'],['clerigo','sombra','abismo','Clérigo_da_Luz'],['paladino','guardiao_torre','torre','Paladino_Áureo'],['lorde_ossos','rei_lich','torre','Guardião_das_Sombras']];
 const hashes=new Set();const pasta=process.env.MB053_EVIDENCIA_DIR;if(pasta)mkdirSync(pasta,{recursive:true});
 for(let i=0;i<cenas.length;i++){
  const[classe,monstro,local,nome]=cenas[i],qs=new URLSearchParams({classe,monstro,local,nome,nomeinimigo:local==='torre'?'Guardião do Andar '+(i+1):monstro,hp:'87',maxhp:'145',mp:'28',maxmp:'90',hpmonstro:'98',maxhpmonstro:'120'});
  const r=await fetch(`${base}/api/batalha?${qs}`);assert.equal(r.status,200);const img=await loadImage(Buffer.from(await r.arrayBuffer()));assert.deepEqual([img.width,img.height],[600,400]);
  if(i===4){const atual=createCanvas(600,400),esperado=createCanvas(600,400),a=atual.getContext('2d'),e=esperado.getContext('2d');a.drawImage(img,0,0);e.drawImage(await loadImage(path.join(__dirname,'../api/assets/torre.png')),0,0,600,400);e.drawImage(await loadImage(path.join(__dirname,'../api/assets/guardiao_torre.png')),400,200,150,150);const digest=x=>require('node:crypto').createHash('sha256').update(Buffer.from(x.getImageData(400,200,150,150).data)).digest('hex');assert.equal(digest(a),digest(e),'tower really draws original guardian');}
  ctx.clearRect(0,0,360,240);ctx.drawImage(img,0,0,360,240);const output=c.toBuffer();hashes.add(require('node:crypto').createHash('sha256').update(output).digest('hex'));assert.deepEqual([c.width,c.height],[360,240]);if(pasta)writeFileSync(path.join(pasta,`luta-${i+1}-${local}.png`),output);
 }
 assert.equal(hashes.size,6);
});

test('MB065: cada arte local e a fonte têm registro nos créditos; novas artes têm dimensão apropriada',async()=>{
 const assets=path.join(__dirname,'../api/assets'),creditos=readFileSync(path.join(assets,'CREDITOS.md'),'utf8');
 for(const f of readdirSync(assets).filter(f=>/\.(png|jpg)$/.test(f))){assert.ok(creditos.includes('`'+f+'`'),f);if(f==='torre.png'||f==='guardiao_torre.png'){const img=await loadImage(path.join(assets,f));assert.deepEqual([img.width,img.height],f==='torre.png'?[600,400]:[320,320],f);}}
 assert.ok(creditos.includes('PressStart2P-Regular.ttf'));assert.ok(creditos.includes('SIL Open Font License'));
});
