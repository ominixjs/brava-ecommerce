# Brava · e-commerce de cama, mesa, banho e decoração

Loja virtual (catálogo, sacola, checkout e pedido) construída com **Next.js 16
(App Router) + React 19 + Tailwind CSS v4**, publicada como **site estático no
GitHub Pages, sem banco de dados e sem servidor**.

O desenho segue o briefing: poucas cores (osso, areia, grafite e um único acento terracota),
poucos botões, informação direta e tipografia serifada para títulos.

## O que está funcionando

| Frente | Detalhe |
| --- | --- |
| Home | Hero editorial, 4 categorias, 8 produtos mais escolhidos, bloco de materiais |
| Catálogo (`/produtos/`) | Filtro por categoria, busca por texto e ordenação (relevância, preço, novidades), no navegador |
| Produto (`/produtos/[slug]/`) | Galeria clicável, cor, medida, quantidade, composição, cuidados e prazo; "Adicionar à sacola" e "Comprar agora" (vai direto ao checkout) |
| Sacola (`/carrinho/`) | Quantidade, remoção, subtotal, frete estimado e aviso de frete grátis |
| Checkout (`/checkout/`) | Dados, endereço, entrega (padrão/expressa), pagamento (Pix, cartão parcelado ou boleto) e observação |
| Pedido (`/pedido/?code=BRV-XXXXXX`) | Status, itens, endereço, frete, total, QR Code Pix, "Comprar novamente" e cancelamento enquanto aguarda pagamento |
| Conteúdo | `/sobre/` e `/ajuda/` (frete, trocas, pagamento, cuidados) |
| Newsletter | Formulário no rodapé |

Regras de negócio: frete grátis acima de **R$ 299**, frete padrão **R$ 24,90**
(5 a 9 dias úteis), expressa **R$ 39,90** (2 a 4 dias úteis), 10x sem juros, troca grátis
em 30 dias.

## Sem banco: onde ficam sacola, pedido e newsletter

Como o GitHub Pages só serve arquivos estáticos, não há servidor nem banco:

- **Catálogo** (4 categorias, 28 produtos) fica no código, em `src/lib/catalog.ts`.
  Para mudar produto, preço ou foto, edite esse arquivo e faça push na `main`.
- **Sacola** fica no `localStorage` do navegador do visitante (`brava_cart_v1`).
- **Pedido** confirmado fica no `localStorage` do navegador onde a compra foi feita
  (`brava_orders_v1`) e a confirmação abre em `/pedido/?code=BRV-XXXXXX`. O link só
  mostra o pedido naquele mesmo navegador.
- **Newsletter** guarda o e-mail só no navegador (`brava_newsletter_v1`).
- **Sem envio de e-mail**: confirmações e status ficam só na página do pedido,
  neste navegador.

## Compra e pagamento

Fluxo: produto → "Adicionar à sacola" ou "Comprar agora" → checkout → página do
pedido com status. A camada de pagamento fica em `src/lib/payments.ts` e a
configuração em `src/lib/payment-config.ts`.

- **Pix**: ao confirmar, a página do pedido mostra QR Code e copia-e-cola
  (payload EMV/BR Code com valor e código do pedido, validade de 30 minutos com
  contagem) e o botão "Já fiz o pagamento", que muda o status para em
  análise/separação. **Para ativar o Pix real**, preencha `pixKey`,
  `receiverName` e `receiverCity` em `src/lib/payment-config.ts` com os dados
  da conta que vai receber e faça push na `main`. Enquanto estiverem vazios, a
  página do pedido avisa que a chave Pix ainda não foi configurada e nenhum QR
  Code é gerado. A conferência do recebimento é manual (sem banco/servidor, o
  site não confirma o Pix sozinho).
- **Cartão de crédito**: número com máscara, validação (Luhn), bandeira
  (Visa, Mastercard, Elo, Amex, Hipercard), validade, CVV e parcelas de 1 a 10x
  sem juros sobre o total com frete. **Está em modo demonstração**
  (`CARD_PAYMENT_MODE = "demo"` em `src/lib/payments.ts`): valida e simula a
  aprovação, **sem cobrar nada** — a tela avisa isso. O pedido guarda só
  bandeira, últimos 4 dígitos e parcelas; número completo e CVV nunca são
  salvos.
- **Boleto**: vencimento em 2 dias úteis e liberação até 2 dias úteis após a
  confirmação do pagamento, como consta na página de Ajuda. Sem gateway, ainda
  não há boleto com código de barras gerado.

**O que falta para pagamento real no cartão/boleto:** contratar um gateway
(ex.: Mercado Pago), criar a conta e as credenciais, e implementar a chamada
dentro de `processCardPayment()` em `src/lib/payments.ts` (a assinatura já está
pronta). Cobrança de verdade também pede um servidor/banco para confirmar o
pagamento com segurança (webhook) e guardar os pedidos fora do navegador do
cliente — decisão adiada por enquanto.

## Estrutura

```
src/
  app/            rotas e globals.css (identidade visual)
  components/     header, footer, logo, cards, galeria, sacola, checkout e pedido
  lib/            catalog.ts (categorias e produtos), data.ts (consultas no catálogo),
                  cart.ts (sacola local), orders.ts (pedido/newsletter locais),
                  payments.ts (cartão demo, payload Pix, boleto),
                  payment-config.ts (chave Pix da loja), format.ts (preços e frete)
.github/workflows/deploy.yml   build + deploy no GitHub Pages a cada push na main
```

## Rodando localmente

```bash
npm install
npm run dev     # abre em http://localhost:3000/brava-ecommerce/
npm run build   # gera o site estático em out/
```

O `basePath` é `/brava-ecommerce` (nome do repositório), por isso o endereço local
também leva esse prefixo. Scripts de validação: `npm run build`, `npm run typecheck`,
`npm run lint`.

## Fotos

As fotos dos produtos são URLs de `images.pexels.com` definidas em `src/lib/catalog.ts`.

**Foto provisória:** o ZIP original não trazia `public/images/hero.jpg` nem
`editorial.jpg`. A home e a página Sobre usam, por enquanto, as imagens editoriais
do Pexels que já estavam referenciadas no projeto (`heroImage` e `editorialImage` em
`src/lib/catalog.ts`), mantendo o mesmo layout. Para trocar pelas fotos definitivas,
basta mudar essas duas constantes (ou apontar para arquivos em `public/images/`).

A marca é o componente `src/components/logo.tsx` (wordmark BRAVA + marca de quatro
quadrados com o quadrado terracota).

## Deploy

URL esperada: **https://ominixjs.github.io/brava-ecommerce/**

Toda alteração com push na branch `main` faz deploy automaticamente pelo GitHub
Actions (`.github/workflows/deploy.yml`): `npm ci`, `npm run build`, upload da pasta
`out/` e publicação no GitHub Pages.

Pré-requisitos no GitHub (uma vez só):

1. Repositório público `brava-ecommerce` na conta `ominixjs`, com este código na `main`.
2. Em **Settings → Pages**, fonte **GitHub Actions**.
