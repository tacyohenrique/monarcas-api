# Monarcas API

[Português](README.md) · **English**

Image service for [MonarcasBot](https://github.com/tacyohenrique/MonarcasBot). Both endpoints return 600 × 400 PNG images.

## Run locally

Use Node.js 22. Run `npm ci`, `npm test` and `npm start`. The server listens at `127.0.0.1:3000` by default. On Linux, use `PORT=3100 npm start` to change the port.

Try these requests with fictional characters in a separate terminal:

```bash
curl -f 'http://127.0.0.1:3000/api/teste?nome=Lua&classe=mago&hp=60&maxhp=100' -o perfil.png
curl -f 'http://127.0.0.1:3000/api/batalha?classe=guerreiro&monstro=goblin&local=dungeon' -o batalha.png
```

The profile accepts level, experience and mana through `nivel`, `xp`, `maxxp`, `mp` and `maxmp`. Battle parameters include `hp`, `maxhp`, `hpmonstro` and `maxhpmonstro`. Tests use the font and images in `api/` without a bot session.

## Vercel

Vercel routes `/api/` to `api/index.js` according to `vercel.json`. Importing the module exports the Express app without opening a port. When updating characters, include assets in `api/assets/` and run the rendering test before submitting.

[Public Trello board](https://trello.com/b/vBWJFeCv)
