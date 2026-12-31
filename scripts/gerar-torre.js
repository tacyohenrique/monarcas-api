// Arte original procedural para Monarcas API, sem recursos externos.
const {createCanvas}=require('canvas');
const {writeFileSync}=require('node:fs'); const path=require('node:path');
const destino=path.join(__dirname,'../api/assets');
const poly=(ctx,pontos,cor)=>{ctx.fillStyle=cor;ctx.beginPath();pontos.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();};
const torre=createCanvas(600,400),t=torre.getContext('2d');
const grad=t.createLinearGradient(0,0,0,400);grad.addColorStop(0,'#111c35');grad.addColorStop(.55,'#29334a');grad.addColorStop(1,'#10151e');t.fillStyle=grad;t.fillRect(0,0,600,400);
// Piso e paredes em perspectiva, janela central e archotes.
poly(t,[[0,400],[600,400],[390,228],[210,228]],'#55576a');
for(let i=0;i<7;i++){const y=245+i*i*3.8;t.strokeStyle='#303747';t.lineWidth=2;t.beginPath();t.moveTo(0,y);t.lineTo(600,y);t.stroke();}
for(let i=-3;i<=3;i++){t.beginPath();t.moveTo(300,228);t.lineTo(300+i*120,400);t.stroke();}
for(const lado of [0,1]){
 const x=lado?470:35;
 t.fillStyle='#161d2e';t.fillRect(x,0,95,285);t.fillStyle='#4b536a';t.fillRect(x+10,0,19,285);t.fillStyle='#303a52';t.fillRect(x+65,0,18,285);
 for(let i=25;i<280;i+=31){t.fillStyle='#1c2636';t.fillRect(x+4,i,87,3);}
 const lamp=x+47,glow=t.createRadialGradient(lamp,105,4,lamp,105,70);glow.addColorStop(0,'rgba(255,164,55,.55)');glow.addColorStop(1,'rgba(255,140,30,0)');t.fillStyle=glow;t.fillRect(lamp-70,35,140,140);
 poly(t,[[lamp,77],[lamp-12,100],[lamp-7,118],[lamp+10,118],[lamp+15,101]],'#fb8f32');poly(t,[[lamp,89],[lamp-5,110],[lamp+6,113],[lamp+8,104]],'#ffde78');t.fillStyle='#3b261d';t.fillRect(lamp-6,118,12,28);
}
t.fillStyle='#141a2b';t.beginPath();t.moveTo(236,220);t.lineTo(236,120);t.quadraticCurveTo(300,32,364,120);t.lineTo(364,220);t.closePath();t.fill();
t.strokeStyle='#71768a';t.lineWidth=8;t.stroke();t.fillStyle='#222e47';t.fillRect(249,130,102,90);t.strokeStyle='#101827';t.lineWidth=4;t.beginPath();t.moveTo(300,85);t.lineTo(300,220);t.stroke();t.beginPath();t.moveTo(250,160);t.lineTo(350,160);t.stroke();
writeFileSync(path.join(destino,'torre.png'),torre.toBuffer('image/png'));
const guard=createCanvas(320,320),g=guard.getContext('2d');
// Guardião de pedra e cobre, silhueta larga, sem cópia de personagem existente.
g.fillStyle='rgba(10,16,29,.27)';g.beginPath();g.ellipse(160,294,93,15,0,0,Math.PI*2);g.fill();
poly(g,[[107,186],[213,186],[233,269],[211,288],[170,284],[160,238],[150,284],[109,288],[87,269]],'#31364d');
poly(g,[[98,118],[222,118],[248,163],[211,209],[109,209],[72,163]],'#545d77');
poly(g,[[112,126],[208,126],[207,177],[160,207],[113,177]],'#747d91');
poly(g,[[160,134],[188,153],[160,182],[132,153]],'#dc8c49');poly(g,[[160,144],[178,153],[160,172],[142,153]],'#ffe0a0');
poly(g,[[95,130],[66,145],[47,221],[73,240],[104,178]],'#394158');poly(g,[[225,130],[254,145],[273,221],[247,240],[216,178]],'#394158');
poly(g,[[53,199],[83,210],[73,245],[41,232]],'#686e83');poly(g,[[267,199],[237,210],[247,245],[279,232]],'#686e83');
poly(g,[[112,56],[130,32],[190,32],[208,56],[206,114],[180,137],[140,137],[114,114]],'#384056');
poly(g,[[119,58],[137,41],[183,41],[201,58],[196,92],[124,92]],'#68748d');
poly(g,[[112,93],[208,93],[199,109],[178,124],[142,124],[121,109]],'#2b3146');
g.fillStyle='#f7ab59';g.fillRect(132,92,19,7);g.fillRect(169,92,19,7);
poly(g,[[142,32],[151,12],[160,32],[169,12],[178,32]],'#cc8448');
for(const x of [83,237]){g.fillStyle='#c48245';g.fillRect(x,153,3,22);}
writeFileSync(path.join(destino,'guardiao_torre.png'),guard.toBuffer('image/png'));
