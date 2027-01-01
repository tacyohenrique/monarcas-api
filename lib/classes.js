'use strict';
// Canonical public art catalog. It decides accepted IDs and their actual render source.
// The neutral default has a sprite but is not a selectable RPG class.
const CLASSES = Object.freeze({
    guerreiro: 'procedural',
    mago: 'procedural',
    ladino: 'procedural',
    clerigo: 'procedural',
    necromante: 'procedural',
    paladino: 'arquivo',
    berserker: 'arquivo',
    arquimago: 'procedural',
    ilusionista: 'arquivo',
    assassino: 'arquivo',
    cacador: 'arquivo',
    sacerdote: 'arquivo',
    inquisidor: 'arquivo',
    lich: 'procedural',
    lorde_ossos: 'procedural',
    princesa: 'procedural',
    campones: 'arquivo'
});
const CLASSE_PADRAO='campones';
const ALIASES=Object.freeze({lordedosossos:'lorde_ossos'});
const classeCanonica=id=>Object.hasOwn(ALIASES,id)?ALIASES[id]:id;
const classeConhecida=id=>Object.hasOwn(CLASSES,classeCanonica(id));
module.exports={CLASSES,CLASSE_PADRAO,ALIASES,classeCanonica,classeConhecida};
