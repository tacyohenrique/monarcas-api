'use strict';
const {readdirSync} = require('node:fs');
const {join} = require('node:path');
const {execFileSync} = require('node:child_process');
const root = join(__dirname, '..');
function verificar(pasta) {
    for (const e of readdirSync(pasta, {withFileTypes:true})) {
        const caminho = join(pasta,e.name);
        if (e.isDirectory()) verificar(caminho);
        else if (e.isFile() && /\.[cm]?js$/.test(e.name)) execFileSync(process.execPath,['--check',caminho],{stdio:'inherit'});
    }
}
for(const pasta of ['api','lib','scripts','test']) verificar(join(root,pasta));
