# Catálogo da loja — `catalogo.json`

Este arquivo é a **fonte única** dos produtos e categorias da loja.
O site lê `src/data/catalogo.json` na hora de gerar as páginas: alterou o
JSON e fez deploy, o catálogo muda. Para editar sem mexer no arquivo na mão,
use o **editor visual** em `/editor` no site (ele carrega este catálogo,
valida e baixa o `catalogo.json` atualizado).

## Estrutura

```json
{
  "categorias": [ ... ],
  "produtos": [ ... ]
}
```

## Categoria

| Atributo    | Tipo   | O que é                                                        |
| ----------- | ------ | -------------------------------------------------------------- |
| `slug`      | texto  | Identificador na URL: letras minúsculas, números e hífens.     |
| `nome`      | texto  | Nome exibido (ex.: `Cama`).                                    |
| `descricao` | texto  | Frase curta exibida na home e no catálogo.                     |
| `imagem`    | texto  | Foto da categoria (ver "Imagens" abaixo).                      |
| `ordem`     | número | Posição na lista (1 aparece primeiro).                         |

## Produto

| Atributo      | Tipo          | O que é                                                                 |
| ------------- | ------------- | ----------------------------------------------------------------------- |
| `slug`        | texto         | Identificador na URL (`/produtos/<slug>`). Único, minúsculas e hífens. |
| `nome`        | texto         | Nome do produto.                                                        |
| `categoria`   | texto         | `slug` de uma categoria existente.                                      |
| `resumo`      | texto         | Frase curta do card e do topo da página do produto.                     |
| `descricao`   | texto         | Descrição completa na página do produto.                                |
| `material`    | texto         | Composição do produto (ex.: `100% algodão`).                            |
| `cuidados`    | texto         | Instruções de lavagem/cuidado.                                          |
| `preco`       | número        | Preço em **reais, com ponto decimal**: `199.90` (não use `199,90`).     |
| `precoAntigo` | número/`null` | Preço "de" riscado e selo de desconto; `null` quando não há desconto.   |
| `imagem`      | texto         | Foto principal (ver "Imagens" abaixo).                                  |
| `galeria`     | lista         | Fotos extras da página do produto (pode ser `[]`).                      |
| `cores`       | lista         | Opções de cor: `[{ "nome": "Cru", "hex": "#EDE3D4" }]` (hex `#RRGGBB`). |
| `tamanhos`    | lista         | Opções de tamanho: `["Casal", "Queen", "King"]` (pode ser `[]`).        |
| `estoque`     | número        | Quantidade em estoque.                                                  |
| `destaque`    | `true`/`false`| `true` entra na seção "Mais escolhidos" da home.                        |
| `selo`        | texto/`null`  | `"novidade"`, `"quente"` ou `null` (sem selo).                          |
| `ordem`       | número        | Posição dentro da categoria (1 aparece primeiro).                       |

## Imagens

Dois jeitos de linkar, nos campos `imagem` e `galeria`:

1. **Arquivo no repositório (recomendado):** coloque a foto em
   `public/produtos/` e use o caminho começando com barra:
   `"/produtos/jogo-de-cama-algodao-1.jpg"`. A foto vai junto no deploy,
   carrega rápido e não depende de terceiros. Nomeie pelo slug do produto
   (`<slug>-1.jpg`, `<slug>-2.jpg`...).
2. **URL externa:** link direto da imagem em outro servidor:
   `"https://exemplo.com/fotos/produto.jpg"`. Funciona, mas se o outro
   servidor apagar ou bloquear a foto, ela some da loja.

**Google Drive direto não é recomendado:** o link do Drive abre a página de
visualização, não a imagem, e costuma quebrar. Baixe a foto do Drive e suba
em `public/produtos/` (opção 1).

## Exemplo completo de produto novo

```json
{
  "slug": "jogo-de-cama-algodao",
  "nome": "Jogo de Cama Algodão",
  "categoria": "cama",
  "resumo": "4 peças em algodão macio para o dia a dia.",
  "descricao": "Lençol de elástico, lençol plano e duas fronhas em algodão respirável, com acabamento reforçado nas bordas.",
  "material": "100% algodão",
  "cuidados": "Lavar à máquina em água fria, ciclo delicado.",
  "preco": 199.90,
  "precoAntigo": 249.90,
  "imagem": "/produtos/jogo-de-cama-algodao-1.jpg",
  "galeria": [
    "/produtos/jogo-de-cama-algodao-1.jpg",
    "/produtos/jogo-de-cama-algodao-2.jpg"
  ],
  "cores": [
    { "nome": "Cru", "hex": "#EDE3D4" },
    { "nome": "Areia", "hex": "#D9C6AE" }
  ],
  "tamanhos": ["Casal", "Queen", "King"],
  "estoque": 20,
  "destaque": false,
  "selo": "novidade",
  "ordem": 9
}
```

## Publicar uma alteração

1. Edite no `/editor` e clique em **Salvar catalogo.json** (baixa o arquivo),
   ou edite este arquivo na mão.
2. Substitua `src/data/catalogo.json` pelo arquivo novo no repositório
   (ou envie o arquivo para o BIM publicar).
3. O deploy no GitHub Pages acontece a cada alteração na `main`.

O editor sozinho **não grava no GitHub** — site estático não tem servidor
nem credencial para isso. Ele baixa o JSON pronto; a publicação é o passo 2.
