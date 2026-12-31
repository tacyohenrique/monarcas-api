const nomeVisivel=(nome)=>String(nome).replace(/_/g,' ').trim();
function textoAjustado(ctx,valor,maximo){
    const texto=nomeVisivel(valor);
    if(ctx.measureText(texto).width<=maximo)return texto;
    const letras=[...texto];
    while(letras.length && ctx.measureText(letras.join('')+'…').width>maximo)letras.pop();
    return letras.length?letras.join('')+'…':'…';
}
module.exports={nomeVisivel,textoAjustado};
