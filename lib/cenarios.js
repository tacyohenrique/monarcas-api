'use strict';

// Original scene silhouettes in the stable 600 × 400 card coordinate system.
// Stage lighting stays behind the HUD; each site also differs by form.
function poligono(ctx, cor, pontos) {
    ctx.fillStyle = cor;
    ctx.beginPath();
    for (const [i, [x, y]] of pontos.entries()) {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
}

function arco(ctx, x, base, largura, altura, cor) {
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.lineTo(x, base - altura * .64);
    ctx.quadraticCurveTo(x + largura / 2, base - altura * 1.36, x + largura, base - altura * .64);
    ctx.lineTo(x + largura, base);
    ctx.closePath();
    ctx.fill();
}

function paisagem(ctx, arquivo) {
    switch (arquivo) {
    case 'floresta.jpg':
        for (let i = 0; i < 12; ++i) {
            const x = i * 56 - 10, y = 100 + (i * 31) % 77;
            ctx.fillStyle = '#172f28';
            ctx.fillRect(x + 16, y + 53, 8, 48);
            poligono(ctx, '#294d40', [[x+20,y],[x-6,y+66],[x+46,y+66]]);
            poligono(ctx, '#233e36', [[x+20,y+21],[x-13,y+88],[x+52,y+88]]);
        }
        break;
    case 'caverna.png':
        poligono(ctx, '#262534', [[0,0],[600,0],[600,81],[0,62]]);
        for (let i=0; i<12; i++) {
            const x=i*52;
            poligono(ctx, '#363546', [[x,39],[x+16,84+(i*37)%85],[x+35,43]]);
        }
        break;
    case 'corredor.png':
        for (let i=0; i<4; i++) {
            const w=550-i*100, x=(600-w)/2, b=345-i*20, h=305-i*63;
            arco(ctx,x,b,w,h,'#36454d');
            arco(ctx,x+12,b,w-24,h-15,'#1b252c');
        }
        break;
    case 'entrada.png':
        ctx.fillStyle='#3b4440';
        ctx.fillRect(170,104,260,141);
        for(let i=0;i<8;i++)ctx.fillRect(170+34*i,87,20,25);
        arco(ctx,228,245,144,139,'#202a28');
        for(let i=0;i<5;i++){
            const y=246+i*8;ctx.fillStyle=i%2?'#373e38':'#44483e';ctx.fillRect(219-i*8,y,162+i*16,8);
        }
        break;
    case 'vulcao.png':
        poligono(ctx,'#403438', [[80,259],[254,102],[293,109],[326,100],[503,259]]);
        poligono(ctx,'#ab674a', [[254,102],[293,109],[326,100],[300,121],[315,151],[294,143],[305,183],[275,143],[287,121]]);
        for(let i=0;i<4;i++){ctx.fillStyle='rgba(100,81,78,.56)';ctx.beginPath();ctx.ellipse(287+i*10,91-i*14,14+i*6,10+i*3,0,0,Math.PI*2);ctx.fill();}
        break;
    case 'abismo.png':
        poligono(ctx,'#24383c',[[0,127],[145,125],[230,163],[167,207],[135,334],[0,400]]);
        poligono(ctx,'#293b41',[[600,125],[452,142],[386,178],[450,218],[471,346],[600,400]]);
        for(let i=0;i<6;i++) {
            const x=240+(i*53)%128, y=107+i*24;
            poligono(ctx,'#5b7779',[[x,y-7],[x+6,y],[x,y+12],[x-6,y]]);
        }
        break;
    }
}
module.exports = {paisagem};
