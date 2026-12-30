# Monarcas API

[Português](README.md) · **English**

Image rendering service for [MonarcasBot](https://github.com/tacyohenrique/MonarcasBot), built with Express and Canvas. The bot's profile, battle and dungeon commands use this API to generate 600 × 400 PNG cards.

## Run locally

Use Node.js 22, the version tested in CI. Install the dependencies and start the server:

```bash
npm ci
npm test
npm start
```

The local server listens at `127.0.0.1:3000`. On Linux, use `PORT=3100 npm start` to change the port. Canvas may require native installation dependencies depending on the platform. No WhatsApp session is required to run the API or local tests.

Try these requests with fictional characters in a separate terminal:

```bash
curl -f 'http://127.0.0.1:3000/api/teste?nome=Lua&classe=mago&nivel=3&hp=60&maxhp=100' -o perfil.png
curl -f 'http://127.0.0.1:3000/api/batalha?nome=Lua&classe=guerreiro&monstro=goblin&local=dungeon' -o batalha.png
```

## Endpoints

Both endpoints use GET, accept query string parameters and return `Content-Type: image/png` when rendering succeeds. Parameters are optional; use existing asset identifiers and valid numeric values.

### GET /api/teste

Profile card with attributes, status bars and class artwork.

| Parameters | Meaning |
| --- | --- |
| `nome`, `classe`, `nivel` | Character name, class and level. The level parameter is named `nivel`, not `level`. |
| `xp`, `maxxp` | Current and maximum experience. |
| `hp`, `maxhp`, `mp`, `maxmp` | Current and maximum health and mana. |
| `money`, `str`, `vit`, `dex`, `intel` | Coins, strength, vitality, dexterity and intelligence. |
| `pfp` | Optional avatar image URL used by the integration. If omitted or the image fails to load, the card renders without an avatar. |

### GET /api/batalha

Combat card or dungeon scene.

| Parameters | Meaning |
| --- | --- |
| `nome`, `classe` | Player name and class. |
| `monstro` | Enemy identifier or dungeon event. |
| `hp`, `maxhp` | Player's current and maximum health. |
| `hpmonstro`, `maxhpmonstro` | Enemy's current and maximum health. |
| `local` | Setting. Use `dungeon` for the corridor. |
| `pet` | Optional companion artwork identifier. |

The `entrada`, `bau`, `armadilha`, `corredor` and `vazio` events are scenes rather than battles. A setting with missing artwork falls back to the forest, while an enemy with missing artwork falls back to the goblin sprite.

## Artwork and integration

Both endpoints look for resources in `api/assets/`. Unknown classes use the peasant sprite; the old `lordedosossos` identifier remains compatible with `lorde_ossos`. See the [artwork credits](api/assets/CREDITOS.md).

Cards may be cached by the service. Use fictional examples, do not put personal data or credentials in URLs, and only use images you are authorized to share.

## Vercel and validation

Vercel routes `/api/` requests to `api/index.js` according to [vercel.json](vercel.json). Importing the module exports the Express app without opening a port; `npm start` starts the local server only.

The bot currently references `monarcas-api-x9yn.vercel.app` in profile and visual test commands, and `monarcas-api.vercel.app` in the battle and dungeon engine. The canonical address chosen by the maintainer is `https://monarcas-api.vercel.app`. The suffixed domain remains in use by legacy consumers until a validated migration; this documentation does not change the running configuration.

[CI](.github/workflows/ci.yml) runs `npm ci` and `npm test` with Node.js 22 on pushes to main and pull requests targeting main. The [rendering tests](test/imagens.test.js) check local resources, HTTP status, PNG type and dimensions, and sprite compatibility. They do not check remote avatars, every event and parameter combination, or the Vercel deployment or WhatsApp integration at runtime.

When updating characters, include the resources in `api/assets/`, run the tests and inspect the locally generated cards before publishing.

[Public Trello board](https://trello.com/b/vBWJFeCv)
