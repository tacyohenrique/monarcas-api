'use strict';
const {createCanvas}=require('canvas');

const {CLASSES}=require('./classes');
const {paisagem}=require('./cenarios');
// Independently distinguish glyphs that would otherwise collide (AR/GO/LO).
const siglasEspeciais = new Map([['arquimago.png','AQ'],['goblin.png','GB'],['lobo.png','LB']]);
// Class sprites derive from the same catalog as the HTTP validator and renderer.
// Non-class assets retain a separate allowlist: names never come from arbitrary paths.
const arquivos=new Set([
    'torre.png','guardiao_torre.png',
    ...Object.keys(CLASSES).filter(id=>CLASSES[id]==='arquivo').map(id=>id+'.png')
]);
const fundos=new Set(['abismo.png','caverna.png','corredor.png','entrada.png','floresta.jpg','vulcao.png']);
const emblemas=new Set([
    'armadilha','bau','demonio','deus_caido','dragao_bebe','dragao_primordial',
    'elemental','esqueleto','fenix','goblin','golem','lobo','morcego',
    'rei_goblin','rei_lich','slime','sombra','troll','troll_anciao',
    ...Object.keys(CLASSES).filter(id=>CLASSES[id]==='procedural')
].map(n=>n+'.png'));
function origemArte(arquivo){
    if(arquivos.has(arquivo))return 'arquivo';
    if(fundos.has(arquivo)||emblemas.has(arquivo))return 'procedural';
    return null;
}
// Substitutos neutros, criados de coordenadas e do identificador público;
// não leem, amostram ou modificam a arte antiga. Sem cache para nomes desconhecidos.
function emblemaOriginal(arquivo) {
    if(origemArte(arquivo)!=='procedural')throw new Error('Identificador sem emblema');
    let seed=7;for(const c of arquivo)seed=(seed*31+c.charCodeAt(0))>>>0;
    const hue=seed%360;
    if(fundos.has(arquivo)){
        const c=createCanvas(600,400),g=c.getContext('2d');
        const grad=g.createLinearGradient(0,0,0,400);
        grad.addColorStop(0,`hsl(${hue}, 30%, 18%)`);grad.addColorStop(1,`hsl(${hue}, 28%, 9%)`);g.fillStyle=grad;g.fillRect(0,0,600,400);
        for(let i=0;i<9;i++){const x=i*80-40,y=90+(seed >>> ((i * 3) % 24)) % 95;g.fillStyle=`hsl(${hue}, 22%, ${16+i%3}%)`;g.beginPath();g.moveTo(x-100,400);g.lineTo(x+20,y);g.lineTo(x+150,400);g.fill();}
        paisagem(g,arquivo);
        return c;
    }
    const c=createCanvas(150,150),g=c.getContext('2d');
    g.fillStyle=`hsl(${hue}, 42%, 27%)`;g.strokeStyle=`hsl(${hue}, 68%, 74%)`;g.lineWidth=6;
    g.beginPath();g.moveTo(75,10);g.lineTo(125,32);g.lineTo(116,97);g.lineTo(75,136);g.lineTo(34,97);g.lineTo(25,32);g.closePath();g.fill();g.stroke();
    const partes=arquivo.split('.')[0].split('_');const selo=siglasEspeciais.get(arquivo) || (partes.length>1 ? partes[0][0]+partes[1][0] : partes[0].slice(0,2)).toUpperCase();
    g.font='bold 36px sans-serif';g.textAlign='center';g.fillStyle='#ffffff';g.fillText(selo,75,85);
    return c;
}
module.exports={origemArte,emblemaOriginal};
