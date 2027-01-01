const { test } = require('node:test');
const assert = require('node:assert/strict');
const { emblemaOriginal } = require('../lib/artes');

// The letter silhouettes must distinguish every neutral shield even if the
// palette is invisible. Compare only bright interior text, not the borders.
test('os 28 emblemas podem ser distinguidos sem usar suas cores', () => {
    const ids = ['armadilha','arquimago','bau','clerigo','demonio','deus_caido','dragao_bebe',
        'dragao_primordial','elemental','esqueleto','fenix','goblin','golem','guerreiro','ladino',
        'lich','lobo','lorde_ossos','mago','morcego','necromante','princesa','rei_goblin',
        'rei_lich','slime','sombra','troll','troll_anciao'];
    const seen = new Map();
    for (const id of ids) {
        const ctx = emblemaOriginal(id + '.png').getContext('2d');
        const {data} = ctx.getImageData(34, 44, 82, 53);
        let mask = '';
        for (let i=0; i<data.length; i+=4)
            mask += data[i] > 247 && data[i+1] > 247 && data[i+2] > 247 ? '1' : '0';
        assert.ok(mask.includes('1'), id + ' precisa de texto');
        assert.ok(!seen.has(mask), id + ' usa o mesmo selo de ' + seen.get(mask));
        seen.set(mask, id);
    }
});
