# Monarcas API

**Português** · [English](README.en.md)

Serviço de renderização de imagens do [MonarcasBot](https://github.com/tacyohenrique/MonarcasBot), feito com Express e Canvas. Os comandos de perfil, batalha e dungeon do bot usam esta API para gerar cartões em PNG de 600 × 400 pixels.

## Execução local

Use Node.js 22, a versão testada no CI. Instale as dependências e inicie o servidor:

```bash
npm ci
npm test
npm start
```

O servidor local atende em `127.0.0.1:3000`. Para trocar a porta no Linux, use `PORT=3100 npm start`. O Canvas pode exigir dependências nativas na instalação, dependendo da plataforma. Não é necessário ter uma sessão do WhatsApp para rodar a API ou os testes locais.

Em outro terminal, faça pedidos com personagens fictícios:

```bash
curl -f 'http://127.0.0.1:3000/api/teste?nome=Lua&classe=mago&nivel=3&hp=60&maxhp=100' -o perfil.png
curl -f 'http://127.0.0.1:3000/api/batalha?nome=Lua&classe=guerreiro&monstro=goblin&local=dungeon' -o batalha.png
```

## Rotas

As rotas usam o método GET, recebem parâmetros na query string e, quando a renderização é bem-sucedida, retornam `Content-Type: image/png`. Os parâmetros são opcionais; envie os identificadores de artes existentes e valores numéricos válidos.

### GET /api/teste

Cartão de perfil, com atributos, barras de status e arte da classe.

| Parâmetros | O que representam |
| --- | --- |
| `nome`, `classe`, `nivel` | Nome do personagem, classe e nível. O nome do parâmetro de nível é `nivel`, não `level`. |
| `xp`, `maxxp` | Experiência atual e máxima. |
| `hp`, `maxhp`, `mp`, `maxmp` | Vida e mana atuais e máximas. |
| `money`, `str`, `vit`, `dex`, `intel` | Moedas, força, vitalidade, destreza e inteligência. |
| `pfp` | URL opcional da imagem de avatar usada pela integração. Sem ela, ou se a imagem não carregar, o cartão é gerado sem avatar. |

### GET /api/batalha

Cartão de combate ou cena de dungeon.

| Parâmetros | O que representam |
| --- | --- |
| `nome`, `classe` | Nome e classe do jogador. |
| `monstro` | Identificador do inimigo ou evento de dungeon. |
| `hp`, `maxhp` | Vida atual e máxima do jogador. |
| `hpmonstro`, `maxhpmonstro` | Vida atual e máxima do inimigo. |
| `local` | Cenário. Use `dungeon` para o corredor. |
| `pet` | Identificador opcional da arte do companheiro. |

Os eventos `entrada`, `bau`, `armadilha`, `corredor` e `vazio` são cenas, não combates. Um cenário sem arte usa a floresta como alternativa, e um inimigo sem arte usa o sprite do goblin.

## Artes e integração

As duas rotas procuram recursos em `api/assets/`. Classes desconhecidas usam o sprite de camponês; o identificador antigo `lordedosossos` permanece compatível com `lorde_ossos`. Veja os [créditos das artes](api/assets/CREDITOS.md).

Os cartões podem ser armazenados em cache pelo serviço. Use exemplos fictícios, não inclua dados pessoais ou credenciais nas URLs e só utilize imagens que você tenha autorização para compartilhar.

## Vercel e validação

A Vercel encaminha as rotas `/api/` para `api/index.js` conforme [vercel.json](vercel.json). A importação do módulo exporta o aplicativo Express sem abrir uma porta; `npm start` inicia apenas o servidor local.

O bot atualmente referencia `monarcas-api-x9yn.vercel.app` nos comandos de perfil e testes visuais, e `monarcas-api.vercel.app` no motor de batalha e dungeon. O endereço canônico definido pelo mantenedor é `https://monarcas-api.vercel.app`. O domínio com sufixo permanece em uso pelos consumidores legados até uma migração validada; esta documentação não altera a configuração em execução.

O [CI](.github/workflows/ci.yml) roda `npm ci` e `npm test` com Node.js 22 em pushes para a main e pull requests com destino à main. Os [testes de renderização](test/imagens.test.js) verificam recursos locais, status HTTP, tipo e dimensões do PNG e compatibilidade de sprites. Eles não verificam avatares remotos, todos os eventos e combinações de parâmetros, nem o funcionamento da implantação na Vercel ou do WhatsApp.

Ao atualizar personagens, inclua os recursos em `api/assets/`, confira os testes e inspecione os cartões gerados localmente antes de publicar.

[Trello público](https://trello.com/b/vBWJFeCv)
