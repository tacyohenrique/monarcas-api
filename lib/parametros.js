'use strict';
const { validarUrlAvatar } = require('./avatar');

class ParametroInvalido extends Error {}
const invalido = () => { throw new ParametroInvalido('Parâmetros inválidos.'); };
const texto = (valor, fallback) => {
    if (valor === undefined) return fallback;
    if (typeof valor !== 'string' || !valor.trim() || [...valor].length > 80 || /[\u0000-\u001f\u007f-\u009f]/u.test(valor)) invalido();
    return valor.trim();
};
const identificador = (valor, fallback) => {
    if (valor === undefined) return fallback;
    if (typeof valor !== 'string' || !/^[a-z0-9_]{1,48}$/i.test(valor)) invalido();
    return valor.toLowerCase();
};
const numero = (valor, fallback, minimo = 0) => {
    if (valor === undefined) return fallback;
    if (typeof valor !== 'string' || !/^\d{1,15}$/.test(valor)) invalido();
    const resultado = Number(valor);
    if (!Number.isSafeInteger(resultado) || resultado < minimo) invalido();
    return resultado;
};
const perfil = new Set(['nome','classe','nivel','xp','maxxp','hp','maxhp','mp','maxmp','money','str','vit','dex','intel','pfp']);
const batalha = new Set(['nome','classe','monstro','nomeinimigo','hp','maxhp','mp','maxmp','hpmonstro','maxhpmonstro','local','pet','arte']);
const CLASSES_COM_ARTE = new Set(['guerreiro','mago','ladino','clerigo','necromante','paladino','berserker','arquimago','ilusionista','assassino','cacador','sacerdote','inquisidor','lich','lorde_ossos','princesa','campones']);
const MOBS_COM_ARTE = new Set(['slime','lobo','goblin','rei_goblin','morcego','esqueleto','troll','troll_anciao','elemental','golem','dragao_bebe','fenix','demonio','sombra','rei_lich','deus_caido','dragao_primordial','guardiao_torre']);
const EVENTOS = new Set(['entrada','bau','armadilha','corredor','vazio']);
const FUNDOS={floresta:'floresta.jpg',caverna:'caverna.png',vulcao:'vulcao.png',abismo:'abismo.png',dungeon:'corredor.png',torre:'torre.png'};
const PETS={lobo_bebe:'lobo',slime_pet:'slime',golem_mini:'golem',fenix_bebe:'fenix',lobo:'lobo',slime:'slime',golem:'golem',fenix:'fenix'};
const classeConhecida=nome=>CLASSES_COM_ARTE.has(nome)||nome==='lordedosossos';
const alvoConhecido=nome=>MOBS_COM_ARTE.has(nome)||EVENTOS.has(nome)||classeConhecida(nome);
const publico = new Set(['classe','monstro','local','pet','arte']);
function validarParametros(query, rota) {
    const permitidos = rota === 'perfil' ? perfil : batalha;
    if (Object.entries(query).some(([chave, valor]) => !permitidos.has(chave) || typeof valor !== 'string')) invalido();
    const p = {
        nome: texto(query.nome, 'Desconhecido'), classe: identificador(query.classe, rota === 'perfil' ? 'guerreiro' : 'campones'),
        hp: numero(query.hp, rota === 'perfil' ? 0 : 100), maxhp: numero(query.maxhp, 100, 1),
        mp: numero(query.mp, 0), maxmp: numero(query.maxmp, 200, 1),
        publico: Object.keys(query).every(chave => publico.has(chave))
    };
    if (query.arte !== undefined && (rota !== 'batalha' || query.arte !== '1')) invalido();
    if (rota === 'perfil') {
        Object.assign(p, { nivel: numero(query.nivel, 1, 1), xp: numero(query.xp, 0), maxxp: numero(query.maxxp, 100, 1),
            money: numero(query.money, 0), str: numero(query.str, 5), vit: numero(query.vit, 5), dex: numero(query.dex, 5), intel: numero(query.intel, 5) });
        if (query.pfp !== undefined) {
            try { p.pfp = validarUrlAvatar(query.pfp); } catch { invalido(); }
        }
    } else {
        Object.assign(p, { monstro: identificador(query.monstro, 'goblin'), nomeinimigo: texto(query.nomeinimigo, undefined),
            hpmonstro: numero(query.hpmonstro,100), maxhpmonstro: numero(query.maxhpmonstro,100,1),
            local: identificador(query.local,'floresta'), pet: identificador(query.pet,undefined) });
    }
    // Identificadores desconhecidos podem conter dados arbitrários; não vão ao cache público.
    p.publico=p.publico&&classeConhecida(p.classe)&&(rota==='perfil'||(alvoConhecido(p.monstro)&&Object.hasOwn(FUNDOS,p.local)&&(!p.pet||Object.hasOwn(PETS,p.pet))));
    // O consumidor desenha HUD e dados pessoais localmente. Preserve pedidos
    // legados mistos como privados, sem reutilizar a imagem pública sem HUD.
    if (rota === 'batalha' && query.arte === '1' && p.publico) p.soArte = true;
    return p;
}
module.exports = { validarParametros, ParametroInvalido, CLASSES_COM_ARTE, EVENTOS, FUNDOS, PETS, alvoConhecido };
