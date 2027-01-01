# Créditos e procedência das artes

Os 44 nomes abaixo são os identificadores históricos, não uma lista de arquivos distribuídos. A API mantém **10 imagens** e desenha **34 substitutos** a partir de formas geométricas. Nenhum desses substitutos abre a imagem antiga ou usa seus pixels. Os seis cenários têm silhuetas próprias (árvores, estalactites, arcos, entrada, vulcão ou abismo) em 600 × 400; os outros 28 são escudos com siglas distintas de duas letras, em 150 × 150. O personagem, o inimigo, os eventos e o cenário continuam identificáveis no catálogo, mas não são visualmente idênticos às ilustrações retiradas. Os emblemas usam a fonte genérica sem serifa disponível no ambiente; hashes de pixels conferidos em uma execução não garantem rasterização idêntica em outros sistemas.

- **Oito sprites de classe:** o [registro da entrega MB-035](https://github.com/tacyohenrique/monarcas-api/commit/ea6cd50245f40b2ed6c0a5645a9d6208702117ed) descreve geração com OpenAI ImageGen e recorte da prancha em PNGs transparentes de 320 × 320. Os bytes desses oito arquivos não mudaram. Isto documenta a origem declarada pelo projeto; não é prova de titularidade nem licença independente de redistribuição. A classe desconhecida usa o camponês; o alias legado `lordedosossos` aponta para `lorde_ossos`.
- **Torre e guardião:** o [gerador na revisão MB-053](https://github.com/tacyohenrique/monarcas-api/blob/447dab69ab024b60ed56db635c228c37f9455b8d/scripts/gerar-torre.js) desenha ambos com Canvas, sem imagens de entrada nem recursos externos. O cenário é 600 × 400 e o guardião é 320 × 320.
- **34 identificadores legados:** não foi apresentada origem ou licença verificável. Os binários não estão nesta árvore/nos pacotes novos. Os hashes abaixo identificam os arquivos da [base anterior](https://github.com/tacyohenrique/monarcas-api/commit/4d5c2cd61b84478a494f560983c3a497ae76ccc7); não foram reescritos histórico, releases ou publicações antigas. Falta de comprovação não é prova de infração. Os substitutos estão no [gerador recuperado](../../lib/artes.js), nas [silhuetas de cenário](../../lib/cenarios.js) e no [catálogo de classes](../../lib/classes.js).
- **Fonte:** `PressStart2P-Regular.ttf`, Press Start 2P v3.000. A fonte e a [SIL Open Font License 1.1 integral](../OFL-PressStart2P.txt) correspondem à [revisão fixa do Google Fonts](https://github.com/google/fonts/tree/d50d12f162efc7bde4ce60f64b03949c56c9f317/ofl/pressstart2p). SHA-256 da fonte: `034c77f1f05ec89421e4a63f0e3a4ca1ecf852cc6d2bf611f126f275728e017d`; da licença: `705960c3281a5765ecc0b59bd4ed7ca59eed165748076bc2fc3e8fdbfeb944b0`. Atribuição: Copyright 2012 The Press Start 2P Project Authors; nome reservado “Press Start 2P”. A OFL se refere à fonte, não às imagens.

As dimensões, formatos e quantidades de bytes da tabela descrevem a **base inventariada**, inclusive os JPEGs que tinham extensão PNG. Nos 34 casos removidos, o hash corresponde ao original, não à nova renderização.

| Arquivo | Dimensões nativas | Formato real | Bytes no inventário da base | Origem/licença documentada | SHA-256 do original retirado |
|---|---:|---|---:|---|---|
| `abismo.png` | 736 × 414 | JPEG | 52380 | Legado: origem e licença não verificadas; substituído por desenho procedural | `87eb2421e9507c44bf4b67d3f390eccc2b20e07776ac769d51a9675746c8d5e6` |
| `armadilha.png` | 82 × 92 | PNG | 8402 | Legado: origem e licença não verificadas; substituído por desenho procedural | `2b8804aa45eb80854988a465f18356c98114a6251da6f7f41e97a164b7dac6eb` |
| `arquimago.png` | 500 × 500 | PNG | 414702 | Legado: origem e licença não verificadas; substituído por desenho procedural | `ed976e28c5c9a992d83b39e7906ea22ab77f2af1fa5c38d233beaa44bca290cf` |
| `assassino.png` | 320 × 320 | PNG | 86901 | ImageGen segundo o registro MB-035; licença separada não apresentada | — |
| `bau.png` | 96 × 96 | PNG | 13131 | Legado: origem e licença não verificadas; substituído por desenho procedural | `bdc3ec1d6808adf8537c5d975a49b0bafbb9978a577afc16b2cdbe9b4898b28c` |
| `berserker.png` | 320 × 320 | PNG | 125082 | ImageGen segundo o registro MB-035; licença separada não apresentada | — |
| `cacador.png` | 320 × 320 | PNG | 108464 | ImageGen segundo o registro MB-035; licença separada não apresentada | — |
| `campones.png` | 320 × 320 | PNG | 80337 | ImageGen segundo o registro MB-035; licença separada não apresentada | — |
| `caverna.png` | 480 × 270 | JPEG | 12147 | Legado: origem e licença não verificadas; substituído por desenho procedural | `01667c1f1ce920027ca76abb990792ebb9ed7725d98700b03bc79d01d8136c7c` |
| `clerigo.png` | 500 × 500 | PNG | 191674 | Legado: origem e licença não verificadas; substituído por desenho procedural | `47266d441e4d414b7bff3ff4c183ebd5e7841f468ec719f9881b8c18d7b8637d` |
| `corredor.png` | 1920 × 1080 | JPEG | 329443 | Legado: origem e licença não verificadas; substituído por desenho procedural | `cc738afe566bfb45715b2dd34977405dbf9c4302b9ff8ca67a278f4eb2c7fdf5` |
| `demonio.png` | 107 × 121 | PNG | 27849 | Legado: origem e licença não verificadas; substituído por desenho procedural | `f650b891b9ee13fd66eeba6dc409dbab0bb1c1c634b6f97ab27ed945196529a3` |
| `deus_caido.png` | 905 × 1024 | PNG | 1097353 | Legado: origem e licença não verificadas; substituído por desenho procedural | `3f35a6e23f0f96e5e956b93a8f501b621ee278857784d13ba219820c8216d798` |
| `dragao_bebe.png` | 463 × 431 | PNG | 39491 | Legado: origem e licença não verificadas; substituído por desenho procedural | `e301386ccfe151fa06f4ccc50e0851df7f7cc220e29f92d1b1f0e277e5fff2db` |
| `dragao_primordial.png` | 2080 × 2048 | PNG | 4268641 | Legado: origem e licença não verificadas; substituído por desenho procedural | `c0ee0cf09cd3ad949fc34cf55fe3a312d2aa16267eeb805be579dd462196ab77` |
| `elemental.png` | 458 × 436 | PNG | 26436 | Legado: origem e licença não verificadas; substituído por desenho procedural | `a1feaf06db33966542b3d6310c6a0a086dc0beed70f284fce1da132b18528dc5` |
| `entrada.png` | 600 × 337 | JPEG | 24689 | Legado: origem e licença não verificadas; substituído por desenho procedural | `b209892eb66f93ec5c140d1c248d87cca0b0319a3e0a52486a55b396c1175312` |
| `esqueleto.png` | 447 × 447 | PNG | 145812 | Legado: origem e licença não verificadas; substituído por desenho procedural | `2630ac7dda1e68bdb7a2326a6cee57335625631fe0ee5904ea4ae1ba08c53517` |
| `fenix.png` | 95 × 76 | PNG | 11017 | Legado: origem e licença não verificadas; substituído por desenho procedural | `cdc673f0ece4e8948a45c8c72e9313e73a32ce2e0d8380127dbd559864ca68bd` |
| `floresta.jpg` | 800 × 650 | JPEG | 108089 | Legado: origem e licença não verificadas; substituído por desenho procedural | `c616af96cda4f8823a625f74e9c8166bb2f15c057aada9e163b5428dfdc50457` |
| `goblin.png` | 81 × 98 | PNG | 21604 | Legado: origem e licença não verificadas; substituído por desenho procedural | `8561e7a0a593019f6d959713a8a334abb28c68c78ab51816eddc854089ffcff3` |
| `golem.png` | 433 × 461 | PNG | 102784 | Legado: origem e licença não verificadas; substituído por desenho procedural | `4fd4e66c1489a5a08de725da9c0c6cd57879139ada2fb974356bd8c5b81487a0` |
| `guardiao_torre.png` | 320 × 320 | PNG | 14410 | Procedural (MB-053); código-fonte versionado | — |
| `guerreiro.png` | 310 × 339 | PNG | 104350 | Legado: origem e licença não verificadas; substituído por desenho procedural | `0cf7f7e28b39a0ba444207e2d8d439519cac97af42859a1b6303d6ae70bf5f4a` |
| `ilusionista.png` | 320 × 320 | PNG | 124813 | ImageGen segundo o registro MB-035; licença separada não apresentada | — |
| `inquisidor.png` | 320 × 320 | PNG | 101403 | ImageGen segundo o registro MB-035; licença separada não apresentada | — |
| `ladino.png` | 380 × 657 | PNG | 226288 | Legado: origem e licença não verificadas; substituído por desenho procedural | `3eebb68a2394b1949f1f288ea55ad5f937bde0850cac30ce3fc6d4cbf4065fe3` |
| `lich.png` | 488 × 512 | PNG | 170377 | Legado: origem e licença não verificadas; substituído por desenho procedural | `bd7353437e10e901b1eeb3eb8f5d17019ab1585ddc7eee5c4999d56ca034302d` |
| `lobo.png` | 78 × 88 | PNG | 11057 | Legado: origem e licença não verificadas; substituído por desenho procedural | `1eabde7ff1c790badf2c574bcdc8ce3f379b704bea52b3aef46b8a8d9ff7829f` |
| `lorde_ossos.png` | 520 × 479 | PNG | 387020 | Legado: origem e licença não verificadas; substituído por desenho procedural | `6a9e418503a71b58731ab42aa54f2416072f5fa3256787bd723ef959541442dd` |
| `mago.png` | 201 × 250 | PNG | 67783 | Legado: origem e licença não verificadas; substituído por desenho procedural | `eb01bd1037b3e4f2c81e50a5bb6899f92947622cf5419a48ca25b91cfe143f83` |
| `morcego.png` | 33 × 30 | PNG | 1797 | Legado: origem e licença não verificadas; substituído por desenho procedural | `4eba8f1343aec5d5716bba711dee67a3c8de00669712ef8ca6f716e13245e58a` |
| `necromante.png` | 219 × 219 | PNG | 51906 | Legado: origem e licença não verificadas; substituído por desenho procedural | `ea6c918192e823b1ea1b368a139c98d2317bfc481dd7ff9cb7e1b7760e8b9542` |
| `paladino.png` | 320 × 320 | PNG | 108565 | ImageGen segundo o registro MB-035; licença separada não apresentada | — |
| `princesa.png` | 263 × 292 | PNG | 122675 | Legado: origem e licença não verificadas; substituído por desenho procedural | `0ae404463b6967277fb86646c6c4ecff301974ede8bb40474b8b1180e38eb30e` |
| `rei_goblin.png` | 34 × 46 | PNG | 4276 | Legado: origem e licença não verificadas; substituído por desenho procedural | `2c2f2a1bd007dfac369434bd6eb81444ee6215718e8e7c61596b13ef426444a1` |
| `rei_lich.png` | 455 × 520 | PNG | 236938 | Legado: origem e licença não verificadas; substituído por desenho procedural | `3162b1e41b2b70b65c1ac80c6eb8c18c0bb856ec86f372d0ef8d59184b22ed0f` |
| `sacerdote.png` | 320 × 320 | PNG | 107701 | ImageGen segundo o registro MB-035; licença separada não apresentada | — |
| `slime.png` | 310 × 281 | PNG | 24163 | Legado: origem e licença não verificadas; substituído por desenho procedural | `8c3160412a3bc46cb71264740def430c63bca65beb0750d0bd92bf3d06355216` |
| `sombra.png` | 300 × 300 | PNG | 85707 | Legado: origem e licença não verificadas; substituído por desenho procedural | `994635b134f41a5fde3254a5405191c3a7ffd5e5211ebca51cf38af23a224a94` |
| `torre.png` | 600 × 400 | PNG | 42697 | Procedural (MB-053); código-fonte versionado | — |
| `troll.png` | 320 × 320 | PNG | 132545 | Legado: origem e licença não verificadas; substituído por desenho procedural | `3b51a4c4a165568e1463a16d08beb14778b2703d9468594c5b4ae2ec9f018764` |
| `troll_anciao.png` | 361 × 459 | PNG | 315132 | Legado: origem e licença não verificadas; substituído por desenho procedural | `84b364588ea4e0d3be993d682c1e4c3271bf4aa8fc154ef67e8df20e1c36890c` |
| `vulcao.png` | 1000 × 500 | JPEG | 160965 | Legado: origem e licença não verificadas; substituído por desenho procedural | `87b42ddf5aa8507571bc47011c3768f3dc12ec360beaa215ed7eea7245da69c8` |
