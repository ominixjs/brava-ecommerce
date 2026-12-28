// Modelo do catálogo em JSON (src/data/catalogo.json).
// Atributos em português para edição manual ou pelo editor em /editor.
// Guia completo: src/data/README-catalogo.md

export type Selo = "novidade" | "quente";

export type CategoriaJson = {
  slug: string;
  nome: string;
  descricao: string;
  imagem: string;
  ordem: number;
};

export type CorJson = {
  nome: string;
  hex: string;
};

export type ProdutoJson = {
  slug: string;
  nome: string;
  categoria: string;
  resumo: string;
  descricao: string;
  material: string;
  cuidados: string;
  /** Preço em reais, com ponto decimal: 199.90 */
  preco: number;
  /** Preço "de" riscado, em reais; null quando não há desconto. */
  precoAntigo: number | null;
  imagem: string;
  galeria: string[];
  cores: CorJson[];
  tamanhos: string[];
  estoque: number;
  destaque: boolean;
  selo: Selo | null;
  ordem: number;
};

export type CatalogoJson = {
  categorias: CategoriaJson[];
  produtos: ProdutoJson[];
};

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function slugify(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function produtoNovo(categoria: string): ProdutoJson {
  return {
    slug: "",
    nome: "",
    categoria,
    resumo: "",
    descricao: "",
    material: "",
    cuidados: "",
    preco: 0,
    precoAntigo: null,
    imagem: "",
    galeria: [],
    cores: [],
    tamanhos: [],
    estoque: 0,
    destaque: false,
    selo: null,
    ordem: 1,
  };
}

const texto = (valor: unknown): string =>
  typeof valor === "string" ? valor : "";
const numero = (valor: unknown, padrao = 0): number =>
  typeof valor === "number" && Number.isFinite(valor) ? valor : padrao;
const listaTexto = (valor: unknown): string[] =>
  Array.isArray(valor) ? valor.filter((item): item is string => typeof item === "string") : [];

/**
 * Valida e normaliza um valor desconhecido como catálogo.
 * Retorna a lista de erros (vazia = válido) e, quando possível, o catálogo
 * normalizado com todos os atributos do modelo.
 */
export function validarCatalogo(valor: unknown): {
  erros: string[];
  catalogo: CatalogoJson | null;
} {
  const erros: string[] = [];
  if (typeof valor !== "object" || valor === null) {
    return { erros: ["O arquivo não contém um objeto JSON."], catalogo: null };
  }
  const bruto = valor as Record<string, unknown>;
  if (!Array.isArray(bruto.categorias)) erros.push('Falta a lista "categorias".');
  if (!Array.isArray(bruto.produtos)) erros.push('Falta a lista "produtos".');
  if (erros.length) return { erros, catalogo: null };

  const categorias: CategoriaJson[] = (bruto.categorias as unknown[]).map(
    (item, indice) => {
      const c = (typeof item === "object" && item !== null ? item : {}) as Record<
        string,
        unknown
      >;
      const categoria: CategoriaJson = {
        slug: texto(c.slug).trim(),
        nome: texto(c.nome).trim(),
        descricao: texto(c.descricao),
        imagem: texto(c.imagem).trim(),
        ordem: numero(c.ordem, indice + 1),
      };
      if (!SLUG_RE.test(categoria.slug))
        erros.push(`Categoria ${indice + 1}: slug inválido ("${categoria.slug}").`);
      if (!categoria.nome) erros.push(`Categoria ${indice + 1}: nome obrigatório.`);
      return categoria;
    },
  );

  const slugsCategorias = new Set<string>();
  for (const categoria of categorias) {
    if (slugsCategorias.has(categoria.slug))
      erros.push(`Slug de categoria repetido: "${categoria.slug}".`);
    slugsCategorias.add(categoria.slug);
  }

  const produtos: ProdutoJson[] = (bruto.produtos as unknown[]).map((item, indice) => {
    const p = (typeof item === "object" && item !== null ? item : {}) as Record<
      string,
      unknown
    >;
    const coresBrutas = Array.isArray(p.cores) ? p.cores : [];
    const produto: ProdutoJson = {
      slug: texto(p.slug).trim(),
      nome: texto(p.nome).trim(),
      categoria: texto(p.categoria).trim(),
      resumo: texto(p.resumo),
      descricao: texto(p.descricao),
      material: texto(p.material),
      cuidados: texto(p.cuidados),
      preco: numero(p.preco),
      precoAntigo:
        p.precoAntigo === null || p.precoAntigo === undefined
          ? null
          : numero(p.precoAntigo),
      imagem: texto(p.imagem).trim(),
      galeria: listaTexto(p.galeria),
      cores: coresBrutas.map((cor) => {
        const c = (typeof cor === "object" && cor !== null ? cor : {}) as Record<
          string,
          unknown
        >;
        return { nome: texto(c.nome).trim(), hex: texto(c.hex).trim() };
      }),
      tamanhos: listaTexto(p.tamanhos),
      estoque: numero(p.estoque),
      destaque: p.destaque === true,
      selo: p.selo === "novidade" || p.selo === "quente" ? p.selo : null,
      ordem: numero(p.ordem, indice + 1),
    };
    const rotulo = produto.nome || produto.slug || `produto ${indice + 1}`;
    if (!SLUG_RE.test(produto.slug))
      erros.push(`${rotulo}: slug inválido ("${produto.slug}"). Use letras minúsculas, números e hífens.`);
    if (!produto.nome) erros.push(`Produto ${indice + 1}: nome obrigatório.`);
    if (!slugsCategorias.has(produto.categoria))
      erros.push(`${rotulo}: categoria "${produto.categoria}" não existe na lista de categorias.`);
    if (!(produto.preco > 0)) erros.push(`${rotulo}: preço deve ser maior que zero.`);
    if (produto.precoAntigo !== null && !(produto.precoAntigo > 0))
      erros.push(`${rotulo}: preço antigo deve ser maior que zero ou null.`);
    if (p.selo !== null && p.selo !== undefined && produto.selo === null)
      erros.push(`${rotulo}: selo deve ser "novidade", "quente" ou null.`);
    for (const cor of produto.cores) {
      if (!cor.nome) erros.push(`${rotulo}: cor sem nome.`);
      if (!HEX_RE.test(cor.hex))
        erros.push(`${rotulo}: cor "${cor.nome}" com hex inválido ("${cor.hex}"). Use o formato #RRGGBB.`);
    }
    return produto;
  });

  const slugsProdutos = new Set<string>();
  for (const produto of produtos) {
    if (slugsProdutos.has(produto.slug))
      erros.push(`Slug de produto repetido: "${produto.slug}".`);
    slugsProdutos.add(produto.slug);
  }

  return { erros, catalogo: erros.length ? null : { categorias, produtos } };
}

/** Serializa o catálogo como o arquivo catalogo.json (preços com 2 casas). */
export function serializarCatalogo(catalogo: CatalogoJson): string {
  const textoJson = JSON.stringify(catalogo, null, 2) + "\n";
  return textoJson.replace(
    /("(?:preco|precoAntigo)": )(\d+(?:\.\d+)?)/g,
    (_, chave: string, valor: string) => chave + Number(valor).toFixed(2),
  );
}
