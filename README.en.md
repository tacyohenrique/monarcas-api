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

`GET /` shows public examples of profile, battle, dungeon and tower cards without player information.

The image endpoints use GET, accept query string parameters and return `Content-Type: image/png` when rendering succeeds. Parameters are optional. Use existing asset identifiers, short names and safe non-negative integer values (maxima and level must be positive). Invalid, duplicate, unknown or structured parameters return a short HTTP 400 response.

### GET /api/teste

Profile card with attributes, status bars and class artwork.

| Parameters | Meaning |
| --- | --- |
| `nome`, `classe`, `nivel` | Character name, class and level. The level parameter is named `nivel`, not `level`. |
| `xp`, `maxxp` | Current and maximum experience. |
| `hp`, `maxhp`, `mp`, `maxmp` | Current and maximum health and mana. |
| `money`, `str`, `vit`, `dex`, `intel` | Coins, strength, vitality, dexterity and intelligence. |
| `pfp` | Optional HTTPS avatar URL on the exact approved hosts below. A permitted avatar that fails to load is omitted. |

### GET /api/batalha

Combat card or dungeon scene.

| Parameters | Meaning |
| --- | --- |
| `nome`, `classe` | Player name and class. |
| `monstro` | Enemy identifier or dungeon event. |
| `hp`, `maxhp`, `mp`, `maxmp` | Player’s current and maximum health and mana. |
| `hpmonstro`, `maxhpmonstro` | Enemy's current and maximum health. |
| `local`, `nomeinimigo` | Setting (`dungeon` or `torre`, among the maps), optional enemy name. |
| `pet` | Optional companion artwork identifier. |

The `entrada`, `bau`, `armadilha`, `corredor` and `vazio` events are scenes rather than battles. A setting with missing artwork falls back to the forest, while an enemy with missing artwork falls back to the goblin sprite.

## Artwork and integration

Both endpoints look for resources in `api/assets/`. Unknown classes use the peasant sprite; the old `lordedosossos` identifier remains compatible with `lorde_ossos`. See the [artwork credits](api/assets/CREDITOS.md). Legacy artwork with unverified provenance or rights retains the exact bytes and paths from the base; file optimization and replacement await rights confirmation.

Only non-personal cards using known image identifiers are cacheable. See the safeguards below. Use fictional examples and only images you are authorized to share.

## Vercel and validation

Vercel routes `/` and `/api/` requests to `api/index.js` according to [vercel.json](vercel.json). Importing the module exports the Express app without opening a port; `npm start` starts the local server only.

The bot currently references `monarcas-api-x9yn.vercel.app` in profile and visual test commands, and `monarcas-api.vercel.app` in the battle and dungeon engine. The canonical address chosen by the maintainer is `https://monarcas-api.vercel.app`. The suffixed domain remains in use by legacy consumers until a validated migration; this documentation does not change the running configuration.

[CI](.github/workflows/ci.yml) runs `npm ci` and `npm test` with Node.js 22 on pushes to main and pull requests targeting main. The [rendering tests](test/imagens.test.js) check local resources, HTTP status, PNG type and dimensions, and sprite compatibility. Contract tests cover fake avatar DNS/transport, validation, public/private cache and six 360-pixel battles. They do not call real avatars or verify deployment/WhatsApp at runtime.

When updating characters, include the resources in `api/assets/`, run the tests and inspect the locally generated cards before publishing.

[Public Trello board](https://trello.com/b/vBWJFeCv)

## Image and avatar safeguards

Battle accepts `mp`, `maxmp`, optional `nomeinimigo`, and `local=torre&monstro=guardiao_torre`. HP/MP bars show numeric values; long names are measured and truncated. Only known public image identifiers without player names, individual statistics or avatars are cached for 60 seconds (bounded in-memory cache). Other requests are `private, no-store`. Avatars are restricted to HTTPS exact hosts `pps.whatsapp.net` and `i.imgur.com`, pinned validated public IPv4 over TLS, no redirects, at most 1 MiB, approximately 3 seconds for DNS/download, PNG/JPEG up to 1024 pixels per side. Invalid URLs are rejected; unavailable permitted avatars are omitted. Do not put private information or credentials in URLs. Synthetic tests exercise fake DNS/transport and six 360-pixel fight cards, not real remote avatars or deployment. See the [asset provenance inventory](api/assets/CREDITOS.md); legacy rights remain unverified.
