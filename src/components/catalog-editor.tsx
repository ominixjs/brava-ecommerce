"use client";

/* eslint-disable @next/next/no-img-element -- pré-visualização de imagem do catálogo (URL externa ou caminho local) */

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import catalogoSite from "@/data/catalogo.json";
import { resolverImagem } from "@/lib/catalog";
import {
  HEX_RE,
  produtoNovo,
  serializarCatalogo,
  slugify,
  validarCatalogo,
  type CatalogoJson,
  type CategoriaJson,
  type ProdutoJson,
  type Selo,
} from "@/lib/catalogo-modelo";
import { formatPrice } from "@/lib/format";

const RASCUNHO_KEY = "brava_catalogo_rascunho_v1";
const catalogoDoSite = catalogoSite as CatalogoJson;

function lerRascunho(): CatalogoJson | null {
  try {
    const bruto = window.localStorage.getItem(RASCUNHO_KEY);
    if (!bruto) return null;
    const { erros, catalogo } = validarCatalogo(JSON.parse(bruto));
    return erros.length ? null : catalogo;
  } catch {
    return null;
  }
}

const assinarNada = () => () => {};
// Miniatura leve só para exibição no editor: as fotos do catálogo vêm em
// 900x1200, mas na lista aparecem com poucos centímetros. Pedir a versão
// pequena ao CDN evita baixar dezenas de fotos grandes no celular.
// O endereço guardado no catalogo.json não muda.
function miniatura(src: string, largura: number): string {
  try {
    const url = new URL(src);
    if (url.hostname !== "images.pexels.com") return src;
    url.searchParams.set("w", String(largura));
    url.searchParams.set("h", String(Math.round((largura * 4) / 3)));
    return url.toString();
  } catch {
    return src;
  }
}


function slugUnico(base: string, existentes: Set<string>): string {
  let slug = base || "produto";
  let contador = 2;
  while (existentes.has(slug)) {
    slug = `${base}-${contador}`;
    contador += 1;
  }
  return slug;
}

export function CatalogEditor() {
  // Rascunho salvo neste navegador tem prioridade sobre o catálogo do site.
  const rascunho = useSyncExternalStore(assinarNada, lerRascunho, () => null);
  const [editado, setEditado] = useState<CatalogoJson | null>(null);
  const catalogo = editado ?? rascunho ?? catalogoDoSite;
  const usandoRascunho = editado === null && rascunho !== null;

  const [aba, setAba] = useState<"produtos" | "categorias">("produtos");
  const [busca, setBusca] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [selecionado, setSelecionado] = useState(0);
  const [erros, setErros] = useState<string[]>([]);
  const [mensagem, setMensagem] = useState("");
  const arquivoRef = useRef<HTMLInputElement>(null);

  // Rascunho automático: toda edição fica salva neste navegador.
  useEffect(() => {
    if (editado === null) return;
    try {
      window.localStorage.setItem(RASCUNHO_KEY, serializarCatalogo(editado));
    } catch {
      // localStorage indisponível: o download do JSON continua funcionando.
    }
  }, [editado]);

  const atualizar = (novo: CatalogoJson) => {
    setEditado(novo);
    setMensagem("");
  };

  const produto: ProdutoJson | undefined = catalogo.produtos[selecionado];

  const produtosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return catalogo.produtos
      .map((item, indice) => ({ item, indice }))
      .filter(({ item }) => {
        if (filtroCategoria && item.categoria !== filtroCategoria) return false;
        if (!termo) return true;
        return [item.nome, item.slug, item.categoria].some((campo) =>
          campo.toLowerCase().includes(termo),
        );
      });
  }, [catalogo.produtos, busca, filtroCategoria]);

  const atualizarProduto = (patch: Partial<ProdutoJson>) => {
    if (!produto) return;
    atualizar({
      ...catalogo,
      produtos: catalogo.produtos.map((item, indice) =>
        indice === selecionado ? { ...item, ...patch } : item,
      ),
    });
  };

  const adicionarProduto = () => {
    const slugs = new Set(catalogo.produtos.map((item) => item.slug));
    const categoria = filtroCategoria || catalogo.categorias[0]?.slug || "";
    const ordem =
      Math.max(
        0,
        ...catalogo.produtos
          .filter((item) => item.categoria === categoria)
          .map((item) => item.ordem),
      ) + 1;
    const novo: ProdutoJson = {
      ...produtoNovo(categoria),
      slug: slugUnico("novo-produto", slugs),
      nome: "Novo produto",
      ordem,
    };
    atualizar({ ...catalogo, produtos: [...catalogo.produtos, novo] });
    setSelecionado(catalogo.produtos.length);
    setBusca("");
    setFiltroCategoria("");
    setErros([]);
  };

  const duplicarProduto = () => {
    if (!produto) return;
    const slugs = new Set(catalogo.produtos.map((item) => item.slug));
    const copia: ProdutoJson = {
      ...produto,
      slug: slugUnico(`${produto.slug}-copia`, slugs),
      nome: `${produto.nome} (cópia)`,
      galeria: [...produto.galeria],
      cores: produto.cores.map((cor) => ({ ...cor })),
      tamanhos: [...produto.tamanhos],
    };
    const produtos = [...catalogo.produtos];
    produtos.splice(selecionado + 1, 0, copia);
    atualizar({ ...catalogo, produtos });
    setSelecionado(selecionado + 1);
  };

  const excluirProduto = () => {
    if (!produto) return;
    if (!window.confirm(`Excluir "${produto.nome}" do catálogo?`)) return;
    const produtos = catalogo.produtos.filter((_, indice) => indice !== selecionado);
    atualizar({ ...catalogo, produtos });
    setSelecionado(Math.max(0, Math.min(selecionado, produtos.length - 1)));
  };

  const atualizarCategoria = (indice: number, patch: Partial<CategoriaJson>) => {
    const anterior = catalogo.categorias[indice];
    const categorias = catalogo.categorias.map((item, i) =>
      i === indice ? { ...item, ...patch } : item,
    );
    // Trocar o slug da categoria atualiza os produtos que apontam para ela.
    const produtos =
      patch.slug && anterior && patch.slug !== anterior.slug
        ? catalogo.produtos.map((item) =>
            item.categoria === anterior.slug
              ? { ...item, categoria: patch.slug as string }
              : item,
          )
        : catalogo.produtos;
    atualizar({ categorias, produtos });
  };

  const adicionarCategoria = () => {
    const slugs = new Set(catalogo.categorias.map((item) => item.slug));
    atualizar({
      ...catalogo,
      categorias: [
        ...catalogo.categorias,
        {
          slug: slugUnico("nova-categoria", slugs),
          nome: "Nova categoria",
          descricao: "",
          imagem: "",
          ordem: catalogo.categorias.length + 1,
        },
      ],
    });
  };

  const excluirCategoria = (indice: number) => {
    const categoria = catalogo.categorias[indice];
    if (!categoria) return;
    const emUso = catalogo.produtos.filter(
      (item) => item.categoria === categoria.slug,
    ).length;
    if (emUso > 0) {
      setErros([
        `A categoria "${categoria.nome}" tem ${emUso} produto(s). Mova os produtos para outra categoria antes de excluir.`,
      ]);
      return;
    }
    if (!window.confirm(`Excluir a categoria "${categoria.nome}"?`)) return;
    atualizar({
      ...catalogo,
      categorias: catalogo.categorias.filter((_, i) => i !== indice),
    });
  };

  const salvarJson = () => {
    const { erros: problemas } = validarCatalogo(catalogo);
    if (problemas.length) {
      setErros(problemas);
      setMensagem("");
      return;
    }
    setErros([]);
    const blob = new Blob([serializarCatalogo(catalogo)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "catalogo.json";
    link.click();
    URL.revokeObjectURL(url);
    setMensagem(
      "catalogo.json baixado. Envie o arquivo para o BIM publicar (ou substitua src/data/catalogo.json no repositório).",
    );
  };

  const copiarJson = async () => {
    const { erros: problemas } = validarCatalogo(catalogo);
    if (problemas.length) {
      setErros(problemas);
      return;
    }
    setErros([]);
    try {
      await navigator.clipboard.writeText(serializarCatalogo(catalogo));
      setMensagem("JSON copiado.");
    } catch {
      setErros(["Não foi possível copiar. Use o botão Salvar catalogo.json."]);
    }
  };

  const importarJson = async (arquivo: File) => {
    try {
      const textoArquivo = await arquivo.text();
      const { erros: problemas, catalogo: importado } = validarCatalogo(
        JSON.parse(textoArquivo),
      );
      if (problemas.length || !importado) {
        setErros(problemas.length ? problemas : ["Arquivo inválido."]);
        return;
      }
      atualizar(importado);
      setSelecionado(0);
      setBusca("");
      setFiltroCategoria("");
      setErros([]);
      setMensagem(
        `Catálogo importado: ${importado.produtos.length} produtos e ${importado.categorias.length} categorias.`,
      );
    } catch {
      setErros(["Não foi possível ler o arquivo. Confira se é um JSON válido."]);
    }
  };

  const restaurarSite = () => {
    if (!window.confirm("Descartar as edições e voltar ao catálogo atual do site?"))
      return;
    try {
      window.localStorage.removeItem(RASCUNHO_KEY);
    } catch {
      // segue mesmo sem localStorage
    }
    setEditado(catalogoDoSite);
    setSelecionado(0);
    setErros([]);
    setMensagem("Catálogo do site restaurado.");
  };

  const errosDoProduto = produto ? validarProduto(produto, catalogo) : {};

  return (
    <div className="shell py-12">
      <p className="eyebrow">Editor</p>
      <h1 className="mt-4 text-[clamp(1.9rem,4vw,2.6rem)]">Editor do catálogo</h1>
      <p className="mt-3 max-w-2xl text-stone">
        Edite produtos e categorias e clique em <strong>Salvar catalogo.json</strong>{" "}
        para baixar o arquivo atualizado. Depois envie o arquivo para o BIM publicar
        (ou substitua <code>src/data/catalogo.json</code> no repositório) — o editor
        sozinho não grava no GitHub. Suas edições ficam salvas como rascunho neste
        navegador.
      </p>
      {usandoRascunho ? (
        <p className="mt-3 max-w-2xl text-sm text-clay">
          Rascunho restaurado deste navegador (ainda não publicado).
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-primary" onClick={salvarJson}>
          Salvar catalogo.json
        </button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => arquivoRef.current?.click()}
        >
          Importar JSON
        </button>
        <input
          ref={arquivoRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(event) => {
            const arquivo = event.target.files?.[0];
            if (arquivo) void importarJson(arquivo);
            event.target.value = "";
          }}
        />
        <button type="button" className="btn btn-outline" onClick={copiarJson}>
          Copiar JSON
        </button>
        <button type="button" className="btn btn-quiet" onClick={restaurarSite}>
          Restaurar catálogo do site
        </button>
      </div>

      {mensagem ? <p className="mt-4 text-sm text-stone">{mensagem}</p> : null}
      {erros.length ? (
        <div className="mt-4 border border-line bg-shell p-4">
          <p className="text-sm font-medium text-clay">
            Corrija antes de salvar ({erros.length}):
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-clay">
            {erros.map((erro) => (
              <li key={erro}>{erro}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-10 flex gap-6 border-b border-line">
        {(
          [
            ["produtos", `Produtos (${catalogo.produtos.length})`],
            ["categorias", `Categorias (${catalogo.categorias.length})`],
          ] as const
        ).map(([valor, rotulo]) => (
          <button
            key={valor}
            type="button"
            onClick={() => setAba(valor)}
            className={`pb-3 text-[0.8rem] uppercase tracking-[0.12em] transition-colors ${
              aba === valor
                ? "border-b-2 border-ink text-ink"
                : "text-stone hover:text-ink"
            }`}
          >
            {rotulo}
          </button>
        ))}
      </div>

      {aba === "produtos" ? (
        <div className="mt-8 grid gap-10 lg:grid-cols-[320px_1fr] lg:gap-14">
          <div>
            <label className="field-label" htmlFor="editor-busca">
              Buscar produto
            </label>
            <input
              id="editor-busca"
              className="field"
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              placeholder="Nome ou slug"
            />
            <label className="field-label mt-4" htmlFor="editor-filtro">
              Categoria
            </label>
            <select
              id="editor-filtro"
              className="field"
              value={filtroCategoria}
              onChange={(event) => setFiltroCategoria(event.target.value)}
            >
              <option value="">Todas</option>
              {catalogo.categorias.map((categoria) => (
                <option key={categoria.slug} value={categoria.slug}>
                  {categoria.nome}
                </option>
              ))}
            </select>

            <ul className="mt-5 divide-y divide-line border-y border-line">
              {produtosFiltrados.map(({ item, indice }) => (
                <li key={`${item.slug}-${indice}`}>
                  <button
                    type="button"
                    onClick={() => setSelecionado(indice)}
                    className={`flex w-full items-center gap-3 px-2 py-3 text-left transition-colors ${
                      indice === selecionado ? "bg-shell" : "hover:bg-shell"
                    }`}
                  >
                    {item.imagem ? (
                      <img
                        src={miniatura(resolverImagem(item.imagem), 144)}
                        alt=""
                        className="h-11 w-9 shrink-0 object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span className="grid h-11 w-9 shrink-0 place-items-center bg-sand text-[0.6rem] text-stone">
                        sem foto
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.92rem]">{item.nome}</span>
                      <span className="block text-xs text-stone">
                        {item.categoria} · {formatPrice(Math.round(item.preco * 100))}
                        {item.selo ? ` · ${item.selo}` : ""}
                        {item.destaque ? " · destaque" : ""}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
              {produtosFiltrados.length === 0 ? (
                <li className="px-2 py-4 text-sm text-stone">
                  Nenhum produto encontrado.
                </li>
              ) : null}
            </ul>

            <button
              type="button"
              className="btn btn-outline mt-5 w-full"
              onClick={adicionarProduto}
            >
              Adicionar produto
            </button>
          </div>

          {produto ? (
            <ProdutoForm
              key={selecionado}
              produto={produto}
              categorias={catalogo.categorias}
              erros={errosDoProduto}
              onChange={atualizarProduto}
              onDuplicar={duplicarProduto}
              onExcluir={excluirProduto}
            />
          ) : (
            <p className="text-stone">Nenhum produto no catálogo.</p>
          )}
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {catalogo.categorias.map((categoria, indice) => (
            <section key={indice} className="border border-line bg-shell p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <h2 className="text-[1.2rem]">{categoria.nome || "Categoria"}</h2>
                <button
                  type="button"
                  className="text-sm text-clay underline underline-offset-4"
                  onClick={() => excluirCategoria(indice)}
                >
                  Excluir categoria
                </button>
              </div>
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <Campo
                  rotulo="Nome"
                  valor={categoria.nome}
                  onChange={(valor) => atualizarCategoria(indice, { nome: valor })}
                />
                <Campo
                  rotulo="Slug (URL)"
                  valor={categoria.slug}
                  onChange={(valor) => atualizarCategoria(indice, { slug: valor })}
                />
                <div className="md:col-span-2">
                  <Campo
                    rotulo="Descrição"
                    valor={categoria.descricao}
                    onChange={(valor) =>
                      atualizarCategoria(indice, { descricao: valor })
                    }
                  />
                </div>
                <Campo
                  rotulo="Imagem (caminho /produtos/... ou URL https)"
                  valor={categoria.imagem}
                  onChange={(valor) => atualizarCategoria(indice, { imagem: valor })}
                />
                <CampoNumero
                  rotulo="Ordem"
                  valor={categoria.ordem}
                  onChange={(valor) => atualizarCategoria(indice, { ordem: valor })}
                />
              </div>
              {categoria.imagem ? (
                <img
                  src={miniatura(resolverImagem(categoria.imagem), 384)}
                  alt={categoria.nome}
                  className="mt-5 h-28 w-24 object-cover"
                  loading="lazy"
                />
              ) : null}
            </section>
          ))}
          <button type="button" className="btn btn-outline" onClick={adicionarCategoria}>
            Adicionar categoria
          </button>
        </div>
      )}
    </div>
  );
}

function validarProduto(
  produto: ProdutoJson,
  catalogo: CatalogoJson,
): Record<string, string> {
  const erros: Record<string, string> = {};
  if (!produto.nome.trim()) erros.nome = "Informe o nome.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(produto.slug))
    erros.slug = "Use letras minúsculas, números e hífens.";
  else if (
    catalogo.produtos.filter((item) => item.slug === produto.slug).length > 1
  )
    erros.slug = "Já existe outro produto com esse slug.";
  if (!catalogo.categorias.some((categoria) => categoria.slug === produto.categoria))
    erros.categoria = "Escolha uma categoria existente.";
  if (!(produto.preco > 0)) erros.preco = "Preço deve ser maior que zero.";
  if (produto.precoAntigo !== null && !(produto.precoAntigo > 0))
    erros.precoAntigo = "Preço antigo deve ser maior que zero, ou deixe vazio.";
  produto.cores.forEach((cor, indice) => {
    if (!HEX_RE.test(cor.hex))
      erros[`cor-${indice}`] = "Hex inválido. Use o formato #RRGGBB.";
  });
  return erros;
}

function Campo({
  rotulo,
  valor,
  onChange,
  erro,
  placeholder,
}: {
  rotulo: string;
  valor: string;
  onChange: (valor: string) => void;
  erro?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="field-label">{rotulo}</label>
      <input
        className="field"
        value={valor}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {erro ? <p className="mt-1 text-sm text-clay">{erro}</p> : null}
    </div>
  );
}

function CampoTexto({
  rotulo,
  valor,
  onChange,
  linhas = 3,
}: {
  rotulo: string;
  valor: string;
  onChange: (valor: string) => void;
  linhas?: number;
}) {
  return (
    <div>
      <label className="field-label">{rotulo}</label>
      <textarea
        className="field"
        rows={linhas}
        value={valor}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function CampoNumero({
  rotulo,
  valor,
  onChange,
  erro,
  passo,
}: {
  rotulo: string;
  valor: number;
  onChange: (valor: number) => void;
  erro?: string;
  passo?: string;
}) {
  return (
    <div>
      <label className="field-label">{rotulo}</label>
      <input
        className="field"
        type="number"
        min="0"
        step={passo ?? "1"}
        value={Number.isFinite(valor) ? valor : ""}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {erro ? <p className="mt-1 text-sm text-clay">{erro}</p> : null}
    </div>
  );
}

function ProdutoForm({
  produto,
  categorias,
  erros,
  onChange,
  onDuplicar,
  onExcluir,
}: {
  produto: ProdutoJson;
  categorias: CategoriaJson[];
  erros: Record<string, string>;
  onChange: (patch: Partial<ProdutoJson>) => void;
  onDuplicar: () => void;
  onExcluir: () => void;
}) {
  const [galeriaTexto, setGaleriaTexto] = useState(produto.galeria.join("\n"));
  const [tamanhosTexto, setTamanhosTexto] = useState(produto.tamanhos.join(", "));

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[1.4rem]">{produto.nome || "Produto"}</h2>
        <div className="flex gap-4 text-sm">
          <button
            type="button"
            className="underline underline-offset-4 hover:text-clay"
            onClick={onDuplicar}
          >
            Duplicar
          </button>
          <button
            type="button"
            className="text-clay underline underline-offset-4"
            onClick={onExcluir}
          >
            Excluir produto
          </button>
        </div>
      </div>

      <section>
        <h3 className="text-[1.15rem]">Dados do produto</h3>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <Campo
            rotulo="Nome"
            valor={produto.nome}
            erro={erros.nome}
            onChange={(valor) => onChange({ nome: valor })}
          />
          <div>
            <Campo
              rotulo="Slug (URL)"
              valor={produto.slug}
              erro={erros.slug}
              onChange={(valor) => onChange({ slug: valor })}
            />
            <button
              type="button"
              className="mt-1 text-xs text-stone underline underline-offset-4 hover:text-ink"
              onClick={() => onChange({ slug: slugify(produto.nome) })}
            >
              Gerar slug do nome
            </button>
          </div>
          <div>
            <label className="field-label">Categoria</label>
            <select
              className="field"
              value={produto.categoria}
              onChange={(event) => onChange({ categoria: event.target.value })}
            >
              {categorias.map((categoria) => (
                <option key={categoria.slug} value={categoria.slug}>
                  {categoria.nome}
                </option>
              ))}
            </select>
            {erros.categoria ? (
              <p className="mt-1 text-sm text-clay">{erros.categoria}</p>
            ) : null}
          </div>
          <CampoNumero
            rotulo="Ordem na categoria"
            valor={produto.ordem}
            onChange={(valor) => onChange({ ordem: valor })}
          />
          <div className="md:col-span-2">
            <CampoTexto
              rotulo="Resumo"
              valor={produto.resumo}
              linhas={2}
              onChange={(valor) => onChange({ resumo: valor })}
            />
          </div>
          <div className="md:col-span-2">
            <CampoTexto
              rotulo="Descrição"
              valor={produto.descricao}
              linhas={4}
              onChange={(valor) => onChange({ descricao: valor })}
            />
          </div>
          <Campo
            rotulo="Material / composição"
            valor={produto.material}
            onChange={(valor) => onChange({ material: valor })}
          />
          <Campo
            rotulo="Cuidados"
            valor={produto.cuidados}
            onChange={(valor) => onChange({ cuidados: valor })}
          />
        </div>
      </section>

      <section>
        <h3 className="text-[1.15rem]">Preço e estoque</h3>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <CampoNumero
            rotulo="Preço (R$)"
            valor={produto.preco}
            passo="0.01"
            erro={erros.preco}
            onChange={(valor) => onChange({ preco: valor })}
          />
          <div>
            <label className="field-label">Preço antigo (R$, opcional)</label>
            <input
              className="field"
              type="number"
              min="0"
              step="0.01"
              value={produto.precoAntigo ?? ""}
              placeholder="Sem desconto"
              onChange={(event) =>
                onChange({
                  precoAntigo:
                    event.target.value === "" ? null : Number(event.target.value),
                })
              }
            />
            {erros.precoAntigo ? (
              <p className="mt-1 text-sm text-clay">{erros.precoAntigo}</p>
            ) : null}
          </div>
          <CampoNumero
            rotulo="Estoque"
            valor={produto.estoque}
            onChange={(valor) => onChange({ estoque: valor })}
          />
          <div>
            <label className="field-label">Selo</label>
            <select
              className="field"
              value={produto.selo ?? ""}
              onChange={(event) =>
                onChange({
                  selo: (event.target.value || null) as Selo | null,
                })
              }
            >
              <option value="">Nenhum</option>
              <option value="novidade">Novidade</option>
              <option value="quente">Quente</option>
            </select>
          </div>
          <label className="flex cursor-pointer items-center gap-3 self-end pb-3">
            <input
              type="checkbox"
              checked={produto.destaque}
              onChange={(event) => onChange({ destaque: event.target.checked })}
              className="accent-[#1b1917]"
            />
            <span className="text-[0.95rem]">Destaque (Mais escolhidos)</span>
          </label>
        </div>
      </section>

      <section>
        <h3 className="text-[1.15rem]">Imagens</h3>
        <p className="mt-2 max-w-2xl text-sm text-stone">
          Caminho de arquivo no repositório (<code>/produtos/arquivo.jpg</code>, foto
          em <code>public/produtos/</code>) ou URL https externa. Link do Google
          Drive direto não é recomendado.
        </p>
        <div className="mt-5 grid gap-5 md:grid-cols-[1fr_auto]">
          <Campo
            rotulo="Imagem principal"
            valor={produto.imagem}
            placeholder="/produtos/meu-produto-1.jpg"
            onChange={(valor) => onChange({ imagem: valor })}
          />
          {produto.imagem ? (
            <img
              src={miniatura(resolverImagem(produto.imagem), 448)}
              alt={produto.nome}
              className="h-32 w-28 object-cover"
            />
          ) : null}
        </div>
        <div className="mt-5">
          <label className="field-label">Galeria (uma imagem por linha)</label>
          <textarea
            className="field"
            rows={4}
            value={galeriaTexto}
            placeholder={"/produtos/meu-produto-1.jpg\n/produtos/meu-produto-2.jpg"}
            onChange={(event) => {
              setGaleriaTexto(event.target.value);
              onChange({
                galeria: event.target.value
                  .split("\n")
                  .map((linha) => linha.trim())
                  .filter(Boolean),
              });
            }}
          />
          {produto.galeria.length ? (
            <div className="mt-3 flex flex-wrap gap-3">
              {produto.galeria.map((imagem) => (
                <img
                  key={imagem}
                  src={miniatura(resolverImagem(imagem), 256)}
                  alt=""
                  className="h-20 w-16 object-cover"
                  loading="lazy"
                />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section>
        <h3 className="text-[1.15rem]">Cores e tamanhos</h3>
        <div className="mt-5 space-y-3">
          {produto.cores.map((cor, indice) => (
            <div key={indice} className="grid items-end gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
              <Campo
                rotulo={indice === 0 ? "Nome da cor" : ""}
                valor={cor.nome}
                onChange={(valor) =>
                  onChange({
                    cores: produto.cores.map((item, i) =>
                      i === indice ? { ...item, nome: valor } : item,
                    ),
                  })
                }
              />
              <input
                type="color"
                aria-label={`Cor ${cor.nome}`}
                value={HEX_RE.test(cor.hex) ? cor.hex : "#000000"}
                className="h-12 w-14 cursor-pointer border border-line bg-shell p-1"
                onChange={(event) =>
                  onChange({
                    cores: produto.cores.map((item, i) =>
                      i === indice ? { ...item, hex: event.target.value } : item,
                    ),
                  })
                }
              />
              <div>
                <input
                  className="field w-28"
                  value={cor.hex}
                  aria-label="Hex da cor"
                  onChange={(event) =>
                    onChange({
                      cores: produto.cores.map((item, i) =>
                        i === indice ? { ...item, hex: event.target.value } : item,
                      ),
                    })
                  }
                />
                {erros[`cor-${indice}`] ? (
                  <p className="mt-1 text-sm text-clay">{erros[`cor-${indice}`]}</p>
                ) : null}
              </div>
              <button
                type="button"
                className="pb-3 text-sm text-clay underline underline-offset-4"
                onClick={() =>
                  onChange({
                    cores: produto.cores.filter((_, i) => i !== indice),
                  })
                }
              >
                Remover
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() =>
              onChange({ cores: [...produto.cores, { nome: "", hex: "#EDE3D4" }] })
            }
          >
            Adicionar cor
          </button>
        </div>

        <div className="mt-6">
          <label className="field-label">Tamanhos (separados por vírgula)</label>
          <input
            className="field"
            value={tamanhosTexto}
            placeholder="Casal, Queen, King"
            onChange={(event) => {
              setTamanhosTexto(event.target.value);
              onChange({
                tamanhos: event.target.value
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean),
              });
            }}
          />
        </div>
      </section>
    </div>
  );
}
