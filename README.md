# Brava · e-commerce de cama, mesa, banho e decoração

Loja virtual completa (catálogo, sacola, checkout e pedido) construída com **Next.js 16
(App Router) + React 19 + PostgreSQL via Drizzle ORM + Tailwind CSS v4**.

O desenho segue o briefing: poucas cores (osso, areia, grafite e um único acento terracota),
poucos botões, informação direta e tipografia serifada para títulos.

## O que já está funcionando

| Frente | Detalhe |
| --- | --- |
| Home | Hero editorial, 4 categorias, 8 produtos mais escolhidos, bloco de materiais |
| Catálogo (`/produtos`) | Filtro por categoria, busca por texto e ordenação (relevância, preço, novidades) |
| Produto (`/produtos/[slug]`) | Galeria clicável, cor, medida, quantidade, composição, cuidados e prazo |
| Sacola (`/carrinho`) | Quantidade, remoção, subtotal, frete estimado e aviso de frete grátis |
| Checkout (`/checkout`) | Dados, endereço, entrega (padrão/expressa), pagamento e observação |
| Pedido (`/pedido/[code]`) | Confirmação com itens, endereço, frete e total |
| Conteúdo | `/sobre` e `/ajuda` (frete, trocas, pagamento, cuidados) |
| Newsletter | Formulário no rodapé gravando em `subscribers` |
| Saúde | `GET /api/health` valida a conexão com o PostgreSQL |

Regras de negócio: frete grátis acima de **R$ 299**, frete padrão **R$ 24,90**
(5 a 9 dias úteis), expressa **R$ 39,90** (2 a 4 dias úteis), 10x sem juros, troca grátis
em 30 dias.

## Estrutura

```
src/
  app/            rotas, layout, server actions (actions.ts) e globals.css
  components/     header, footer, logo, cards, formulários de sacola e checkout
  db/             schema Drizzle, seed (seed.ts / seed-data.ts) e conexão
  lib/            consultas (data.ts), sacola/cookies (cart.ts), preços (format.ts)
public/images/    fotos editoriais (hero.jpg, editorial.jpg)
```

Tabelas: `categories`, `products`, `carts`, `cart_items`, `orders`, `order_items`,
`subscribers`. A sacola é identificada por um cookie httpOnly (`brava_cart`) e persistida
no banco — funciona sem login.

## Rodando localmente

```bash
npm install
cp .env.example .env            # DATABASE_URL=postgresql://...
npx drizzle-kit push            # cria as tabelas
npx tsx src/db/seed.ts          # cadastra 4 categorias e 28 produtos
npm run dev
```

Scripts de validação: `npm run build`, `npm run typecheck`, `npm run lint`.

## Sobre a pasta do Google Drive

Não consegui acessar a pasta do Drive (não há credenciais/token neste ambiente), então
criei uma marca provisória: o logotipo é o componente `src/components/logo.tsx` (wordmark
BRAVA + marca de quatro quadrados com o quadrado terracota) e as fotos editoriais estão em
`public/images/`.

Para usar os seus arquivos:

1. Baixe logo e ícones do Drive e coloque em `public/brand/` (ex.: `public/brand/logo.svg`).
2. Em `src/components/logo.tsx`, troque o conteúdo do JSX por
   `<img src="/brand/logo.svg" alt="Brava" />` (ou importe como `next/image`).
3. As fotos dos produtos são URLs de `images.pexels.com` gravadas em `products.image_url` e
   `products.gallery` — troque pelas suas fotos com um `UPDATE` no banco, sem mexer no código.

## Deploy

O app já está no ar neste ambiente (build de produção + `/api/health` validado). Para um
deploy próprio:

1. Suba o repositório para o GitHub.
2. Crie um banco PostgreSQL gerenciado (Neon, Supabase, Railway, RDS...).
3. Na Vercel, importe o repositório e configure a variável `DATABASE_URL`.
4. Rode `npx drizzle-kit push` apontando para o banco de produção e, se quiser os mesmos
   produtos de demonstração, `npx tsx src/db/seed.ts` com `DATABASE_URL` de produção.

Nenhuma chave de API é necessária: não há gateway de pagamento integrado — o checkout
registra o pedido e o método escolhido (Pix, cartão ou boleto) em `orders.payment_method`,
pronto para ligar a um PSP depois.
