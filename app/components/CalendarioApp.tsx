"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { BANCO, ORIGENS, legendaCompleta, type Post, type Status } from "@/data/posts";
import type { Arquivo, MaterialPorPost } from "@/lib/material";

const COR: Record<string, string> = {
  Reels: "var(--reels)",
  Carrossel: "var(--carrossel)",
  Card: "var(--estatico)",
};
const STATUS: Status[] = ["Em edição", "Roteiro pronto", "Pronto", "Agendado", "Publicado"];
const ESPECIAIS: Record<number, string> = { 15: "Arquiteto", 24: "Véspera", 25: "Natal", 31: "Réveillon" };
const DOW = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const DOW_LONG = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const CHAVE_STATUS = "anjos-calendario:status";

// Status marcado neste navegador (fica salvo no computador de quem usa)
const ouvintes = new Set<() => void>();
function assinarStatus(cb: () => void) {
  ouvintes.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    ouvintes.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
const lerStatus = () => localStorage.getItem(CHAVE_STATUS) ?? "{}";
function salvarStatus(valor: Record<string, Status>) {
  localStorage.setItem(CHAVE_STATUS, JSON.stringify(valor));
  ouvintes.forEach((cb) => cb());
}

const dataDe = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const kb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const urlArquivo = (id: string, nome: string, op: { download?: boolean; v?: "thumb" | "mp4" } = {}) =>
  `/api/material/${id}/${encodeURIComponent(nome)}${op.download ? "?download=1" : op.v ? `?v=${op.v}` : ""}`;

/** Imagem leve para miniaturas: a .jpg gerada no servidor, ou a própria foto enquanto ela não existe */
function srcMiniatura(id: string, a: Arquivo) {
  if (a.thumb) return urlArquivo(id, a.nome, { v: "thumb" });
  return a.tipo === "imagem" ? urlArquivo(id, a.nome) : null;
}
function capaDe(id: string, arqs: Arquivo[]) {
  const a = arqs.find((x) => x.thumb) ?? arqs.find((x) => x.tipo === "imagem");
  return a ? { src: srcMiniatura(id, a)!, video: a.tipo === "video" } : null;
}

function baixarTexto(nome: string, texto: string, tipo = "text/plain;charset=utf-8") {
  const blob = new Blob(["﻿" + texto], { type: tipo });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    const t = document.createElement("textarea");
    t.value = texto;
    document.body.appendChild(t);
    t.select();
    document.execCommand("copy");
    t.remove();
  }
}

export default function CalendarioApp({ posts, materialInicial }: { posts: Post[]; materialInicial: MaterialPorPost }) {
  const [view, setView] = useState<"cal" | "list">("cal");
  const [fFormato, setFFormato] = useState("");
  const [fPilar, setFPilar] = useState("");
  const [fOrigem, setFOrigem] = useState("");
  const [fStatus, setFStatus] = useState("");
  const [fMaterial, setFMaterial] = useState("");
  const [aberto, setAberto] = useState<string | null>(null);
  const [bancoAberto, setBancoAberto] = useState(false);
  const [material, setMaterial] = useState<MaterialPorPost>(materialInicial);
  const statusBruto = useSyncExternalStore(assinarStatus, lerStatus, () => "{}");
  const statusLocal = useMemo<Record<string, Status>>(() => {
    try {
      return JSON.parse(statusBruto);
    } catch {
      return {};
    }
  }, [statusBruto]);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const avisar = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  const statusDe = useCallback((p: Post) => statusLocal[p.id] ?? p.status, [statusLocal]);
  const mudarStatus = (id: string, s: Status) => {
    salvarStatus({ ...statusLocal, [id]: s });
    avisar(`Status alterado para "${s}"`);
  };

  const filtrados = useMemo(
    () =>
      posts.filter((p) => {
        const temMat = (material[p.id]?.length ?? 0) > 0;
        return (
          (!fFormato || p.formato === fFormato) &&
          (!fPilar || p.pilar === fPilar) &&
          (!fOrigem || p.origem === fOrigem) &&
          (!fStatus || statusDe(p) === fStatus) &&
          (!fMaterial || (fMaterial === "com" ? temMat : !temMat))
        );
      }),
    [posts, material, fFormato, fPilar, fOrigem, fStatus, fMaterial, statusDe],
  );

  const uniq = (k: keyof Post) => [...new Set(posts.map((p) => p[k]))];
  const publicados = posts.filter((p) => statusDe(p) === "Publicado").length;
  const comMaterial = posts.filter((p) => (material[p.id]?.length ?? 0) > 0).length;
  const qtd = (f: string) => posts.filter((p) => p.formato === f).length;

  // navegação no painel
  const idx = aberto ? posts.findIndex((p) => p.id === aberto) : -1;
  const post = idx >= 0 ? posts[idx] : null;
  useEffect(() => {
    if (!aberto) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "SELECT") return;
      if (e.key === "Escape") setAberto(null);
      if (e.key === "ArrowRight" && idx < posts.length - 1) setAberto(posts[idx + 1].id);
      if (e.key === "ArrowLeft" && idx > 0) setAberto(posts[idx - 1].id);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [aberto, idx, posts]);

  function exportarCSV() {
    const col = ["Data", "Origem", "Formato", "Tema", "Status", "Rede", "Pilar", "Legenda", "Hashtags", "CTA", "Observações", "Material"];
    const q = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const linhas = filtrados.map((p) =>
      [p.data.split("-").reverse().join("/"), p.origem, p.formato, p.tema, statusDe(p), p.rede, p.pilar, p.legenda, p.hashtags, p.cta, p.obs + (p.orientacao ? `\n\nORIENTAÇÃO DA ARTE\n${p.orientacao}` : ""), (material[p.id] ?? []).map((a) => a.nome).join(" | ")]
        .map(q)
        .join(";"),
    );
    baixarTexto("calendario-anjos-dezembro-2026.csv", [col.map(q).join(";"), ...linhas].join("\r\n"), "text/csv;charset=utf-8");
    avisar("Planilha CSV baixada");
  }

  function exportarLegendas() {
    const texto = filtrados
      .filter((p) => p.legenda)
      .map((p) => `===== ${p.data.split("-").reverse().join("/")} · ${p.formato} · ${p.tema} =====\n\n${legendaCompleta(p)}\n`)
      .join("\n");
    baixarTexto("legendas-anjos-dezembro-2026.txt", texto);
    avisar("Legendas baixadas");
  }

  return (
    <>
      <header className="hero">
        <div className="top">
          <div className="hero-main">
            <div className="eyebrow">Marketing · Redes sociais</div>
            <h1>
              Calendário de <span>postagens</span>
            </h1>
            <p className="sub">
              Dezembro de 2026 · Campanha Anjos &amp; Le Creuset e conteúdos do mês. Abra um post para copiar a legenda,
              baixar o material e marcar como publicado.
            </p>
            <div className="stats">
              {[
                [posts.length, "posts no mês"],
                [posts.filter((p) => p.origem === "Franquia").length, "da franquia"],
                [posts.filter((p) => p.origem === "Agência").length, "da agência"],
                [qtd("Reels"), "reels"],
                [qtd("Carrossel"), "carrosséis"],
                [qtd("Card"), "cards"],
                [comMaterial, "com material"],
                [publicados, "publicados"],
              ].map(([n, l]) => (
                <div className="stat" key={l}>
                  <b>{n}</b>
                  <span>{l}</span>
                </div>
              ))}
            </div>
            <div className="progress" title={`${publicados} de ${posts.length} publicados`}>
              <i style={{ width: `${(publicados / posts.length) * 100}%` }} />
            </div>
          </div>
          <div className="hero-actions">
            <button className="btn btn-gold" onClick={exportarLegendas}>
              ⬇ Todas as legendas
            </button>
            <button className="btn btn-line" onClick={exportarCSV}>
              ⬇ Planilha CSV
            </button>
            <a className="btn btn-line" href="/calendario-dezembro-2026.pdf" target="_blank" rel="noreferrer">
              📄 PDF do calendário
            </a>
            <button className="btn btn-line" onClick={() => setBancoAberto(true)}>
              🎬 Banco Le Creuset ({material[BANCO.id]?.length ?? 0})
            </button>
          </div>
        </div>
      </header>

      <main className="wrap">
        <div className="bar">
          <div className="views">
            <button className={view === "cal" ? "on" : ""} onClick={() => setView("cal")}>
              Calendário
            </button>
            <button className={view === "list" ? "on" : ""} onClick={() => setView("list")}>
              Lista
            </button>
          </div>
          <select value={fFormato} onChange={(e) => setFFormato(e.target.value)} aria-label="Formato">
            <option value="">Todos os formatos</option>
            {uniq("formato").map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <select value={fPilar} onChange={(e) => setFPilar(e.target.value)} aria-label="Pilar">
            <option value="">Todos os pilares</option>
            {uniq("pilar").map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <select value={fOrigem} onChange={(e) => setFOrigem(e.target.value)} aria-label="Origem">
            <option value="">Franquia e agência</option>
            {ORIGENS.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <select value={fStatus} onChange={(e) => setFStatus(e.target.value)} aria-label="Status">
            <option value="">Todos os status</option>
            {STATUS.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          <select value={fMaterial} onChange={(e) => setFMaterial(e.target.value)} aria-label="Material">
            <option value="">Com e sem material</option>
            <option value="com">Já tem material</option>
            <option value="sem">Falta material</option>
          </select>
          <span className="spacer" />
          <span className="bar-count">
            {filtrados.length} de {posts.length} posts
          </span>
        </div>
        <div className="legend">
          {Object.entries(COR).map(([k, c]) => (
            <span key={k}>
              <i style={{ background: c }} />
              {k}
            </span>
          ))}
          <span>
            <i className="orig-ag-dot" />
            Agência (borda dourada) · sem borda = Franquia
          </span>
          <span>📎 tem material</span>
          <span>✓ publicado</span>
        </div>

        {view === "cal" ? (
          <Calendario posts={filtrados} material={material} statusDe={statusDe} abrir={setAberto} />
        ) : (
          <Lista posts={filtrados} material={material} statusDe={statusDe} abrir={setAberto} />
        )}
      </main>

      {post && (
        <Painel
          key={post.id}
          post={post}
          status={statusDe(post)}
          arquivos={material[post.id] ?? []}
          temAnterior={idx > 0}
          temProximo={idx < posts.length - 1}
          anterior={() => setAberto(posts[idx - 1].id)}
          proximo={() => setAberto(posts[idx + 1].id)}
          fechar={() => setAberto(null)}
          mudarStatus={(s) => mudarStatus(post.id, s)}
          setArquivos={(a) => setMaterial((m) => ({ ...m, [post.id]: a }))}
          avisar={avisar}
        />
      )}

      {bancoAberto && (
        <Gaveta titulo={BANCO.titulo} subtitulo="Material de apoio da campanha · não está no calendário" fechar={() => setBancoAberto(false)}>
          <p className="note">Vídeos brutos da campanha Anjos &amp; Le Creuset para usar nos posts (ex.: cena 3 do Bate-bola de 19/12).</p>
          <Material
            pasta={BANCO.id}
            titulo="Arquivos"
            arquivos={material[BANCO.id] ?? []}
            setArquivos={(a) => setMaterial((m) => ({ ...m, [BANCO.id]: a }))}
            avisar={avisar}
          />
        </Gaveta>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

type ListaProps = {
  posts: Post[];
  material: MaterialPorPost;
  statusDe: (p: Post) => Status;
  abrir: (id: string) => void;
};

function CapaChip({ id, arqs }: { id: string; arqs: Arquivo[] }) {
  const capa = capaDe(id, arqs);
  if (!capa) return null;
  return (
    <span className="chip-capa">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={capa.src} alt="" loading="lazy" />
      {capa.video && <i>▶</i>}
    </span>
  );
}

/** Celular: rola a agenda até hoje (ou o próximo dia com post) */
function irParaHoje() {
  const hoje = new Date();
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const dias = [...document.querySelectorAll<HTMLElement>(".ag-dia")];
  const alvo = dias.find((el) => el.id.slice(4) >= iso(hoje)) ?? dias[dias.length - 1];
  alvo?.scrollIntoView({ behavior: "smooth", block: "center" });
}

function Calendario({ posts, material, statusDe, abrir }: ListaProps) {
  const inicio = new Date(2026, 11, 1).getDay();
  const dias = 31;
  const celulas = Math.ceil((inicio + dias) / 7) * 7;
  const hoje = new Date().toDateString();
  return (
    <section className="cal">
      <div className="cal-head">
        <h2>
          Dezembro <b>2026</b>
        </h2>
        <span className="cal-hint">Clique num post para abrir · ← → navegam entre posts</span>
        <button className="btn btn-line btn-sm hoje-btn" onClick={irParaHoje}>
          Hoje
        </button>
      </div>
      <div className="grid">
        {DOW.map((d) => (
          <div className="dow" key={d}>
            {d}
          </div>
        ))}
        {Array.from({ length: celulas }, (_, i) => {
          const d = i - inicio + 1;
          const noMes = d >= 1 && d <= dias;
          const data = new Date(2026, 11, d);
          const doDia = noMes ? posts.filter((p) => dataDe(p.data).getDate() === d) : [];
          return (
            <div key={i} className={`day ${noMes ? "" : "out"} ${noMes && data.toDateString() === hoje ? "today" : ""}`}>
              <div className="n">
                <span>{data.getDate()}</span>
                {noMes && ESPECIAIS[d] && <em>★ {ESPECIAIS[d]}</em>}
              </div>
              {doDia.map((p) => {
                const pub = statusDe(p) === "Publicado";
                const edit = statusDe(p) === "Em edição";
                return (
                  <button key={p.id} className={`chip ${pub ? "done" : ""} ${edit ? "edit" : ""} ${p.origem === "Agência" ? "ag" : ""}`} style={{ background: COR[p.formato] }} onClick={() => abrir(p.id)} title={`${p.tema} · ${p.origem} · ${statusDe(p)}`}>
                    <CapaChip id={p.id} arqs={material[p.id] ?? []} />
                    <small>
                      <span>
                        {p.formato} · {p.origem === "Agência" ? "AG" : "FR"}
                      </span>
                      <span>
                        {(material[p.id]?.length ?? 0) > 0 && "📎"}
                        {pub && "✓"}
                      </span>
                    </small>
                    {edit && <span className="edit-flag">✎ Em edição</span>}
                    <span className="t">{p.tema}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
      <Agenda posts={posts} material={material} statusDe={statusDe} abrir={abrir} />
    </section>
  );
}

/** Celular: o mês vira uma agenda dia a dia (a grade de 7 colunas não cabe na tela). */
function Agenda({ posts, material, statusDe, abrir }: ListaProps) {
  const hoje = new Date().toDateString();
  const dias = [...new Set(posts.map((p) => p.data))].sort();
  if (!dias.length) return <p className="empty agenda" style={{ padding: 16 }}>Nenhum post com esses filtros.</p>;
  return (
    <div className="agenda">
      {dias.map((dia) => {
        const d = dataDe(dia);
        return (
          <div key={dia} id={`dia-${dia}`} className={`ag-dia ${d.toDateString() === hoje ? "today" : ""}`}>
            <div className="ag-data">
              <b>{d.getDate()}</b>
              <span>{DOW[d.getDay()]}</span>
              {ESPECIAIS[d.getDate()] && <em>★ {ESPECIAIS[d.getDate()]}</em>}
            </div>
            <div className="ag-posts">
              {posts
                .filter((p) => p.data === dia)
                .map((p) => {
                  const st = statusDe(p);
                  return (
                    <button key={p.id} className={`chip ag-chip ${st === "Publicado" ? "done" : ""} ${st === "Em edição" ? "edit" : ""} ${p.origem === "Agência" ? "ag" : ""}`} style={{ background: COR[p.formato] }} onClick={() => abrir(p.id)}>
                      <CapaChip id={p.id} arqs={material[p.id] ?? []} />
                      <small>
                        <span>
                          {p.formato} · {p.origem === "Agência" ? "AG" : "FR"}
                        </span>
                        <span>
                          {(material[p.id]?.length ?? 0) > 0 && "📎"}
                          {st === "Publicado" && "✓"}
                        </span>
                      </small>
                      {st === "Em edição" && <span className="edit-flag">✎ Em edição</span>}
                      <span className="t">{p.tema}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Lista({ posts, material, statusDe, abrir }: ListaProps) {
  if (!posts.length) return <p className="empty" style={{ padding: 20 }}>Nenhum post com esses filtros.</p>;
  return (
    <section className="list">
      {posts.map((p) => {
        const d = dataDe(p.data);
        const arqs = material[p.id] ?? [];
        const capa = capaDe(p.id, arqs);
        const st = statusDe(p);
        return (
          <button className="card" key={p.id} style={{ borderLeftColor: COR[p.formato] }} onClick={() => abrir(p.id)}>
            <div className="date-badge">
              <b>{d.getDate()}</b>
              <span>{DOW[d.getDay()]}</span>
            </div>
            <div className="thumb">
              {capa ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={capa.src} alt="" loading="lazy" />
                  {capa.video && <i className="thumb-play">▶</i>}
                </>
              ) : (
                <span>{arqs.length ? "📎" : "sem material"}</span>
              )}
            </div>
            <div>
              <h3>{p.tema}</h3>
              <p>{p.gancho}</p>
              <div className="tags">
                <span className="tag" style={{ background: COR[p.formato], color: "#fff" }}>
                  {p.formato}
                </span>
                <span className={`tag orig ${p.origem === "Agência" ? "orig-ag" : "orig-fr"}`}>{p.origem}</span>
                <span className="tag">{p.rede}</span>
                <span className="tag">{p.pilar}</span>
                {arqs.length > 0 && <span className="tag">📎 {arqs.length} arquivo{arqs.length > 1 ? "s" : ""}</span>}
              </div>
            </div>
            <span className={`status st-${STATUS.indexOf(st)}`}>{st}</span>
          </button>
        );
      })}
    </section>
  );
}

type PainelProps = {
  post: Post;
  status: Status;
  arquivos: Arquivo[];
  temAnterior: boolean;
  temProximo: boolean;
  anterior: () => void;
  proximo: () => void;
  fechar: () => void;
  mudarStatus: (s: Status) => void;
  setArquivos: (a: Arquivo[]) => void;
  avisar: (m: string) => void;
};

function Painel({ post: p, status, arquivos, temAnterior, temProximo, anterior, proximo, fechar, mudarStatus, setArquivos, avisar }: PainelProps) {
  const d = dataDe(p.data);
  const completa = legendaCompleta(p);
  const pendencias = completa.match(/\[[^\]]+\]/g) ?? [];

  // Celular: abre o menu de compartilhar com o material (Instagram, TikTok, WhatsApp...)
  async function compartilhar() {
    await copiar(completa);
    try {
      const files = await Promise.all(
        arquivos
          .filter((a) => a.tipo !== "outro")
          .map(async (a) => {
            const b = await (await fetch(urlArquivo(p.id, a.nome))).blob();
            return new File([b], a.nome, { type: b.type });
          }),
      );
      const dados: ShareData = files.length ? { files, text: completa } : { text: completa, title: p.tema };
      if (navigator.canShare?.(dados)) {
        await navigator.share(dados);
        avisar("Legenda copiada — é só colar no post");
      } else {
        avisar("Legenda copiada. Compartilhar arquivos só funciona no celular — use “Baixar tudo (.zip)”.");
      }
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") avisar("Legenda copiada. Use “Baixar tudo (.zip)” para o material.");
    }
  }

  const redes = [
    p.rede.includes("Instagram") && { nome: "Instagram", url: "https://www.instagram.com/" },
    p.rede.includes("TikTok") && { nome: "TikTok", url: "https://www.tiktok.com/upload" },
    p.rede.includes("Facebook") && { nome: "Facebook", url: "https://business.facebook.com/latest/composer" },
  ].filter(Boolean) as { nome: string; url: string }[];

  return (
    <>
      <div className="overlay" onClick={fechar} />
      <aside className="panel" role="dialog" aria-label={p.tema}>
        <div className="panel-top">
          <div className="row">
            <small>
              {DOW_LONG[d.getDay()]}, {d.getDate()} de dezembro · {p.formato}
            </small>
            <div className="nav-posts">
              <button className="icon-btn" onClick={anterior} disabled={!temAnterior} aria-label="Post anterior">
                ‹
              </button>
              <button className="icon-btn" onClick={proximo} disabled={!temProximo} aria-label="Próximo post">
                ›
              </button>
              <button className="icon-btn" onClick={fechar} aria-label="Fechar">
                ✕
              </button>
            </div>
          </div>
          <h3>{p.tema}</h3>
          <div className="panel-tags">
            <span className="tag" style={{ background: COR[p.formato], color: "#fff" }}>{p.formato}</span>
            <span className={`tag ${p.origem === "Agência" ? "orig-ag" : "orig-fr"}`}>{p.origem}</span>
            <span className={`status st-${STATUS.indexOf(status)}`}>{status}</span>
            <span className="tag tag-dark">{p.rede}</span>
          </div>
        </div>

        <div className="panel-body">
          {status === "Em edição" && (
            <div className="edit-banner">
              <b>✎ EM EDIÇÃO</b>
              <span>Este conteúdo ainda não está pronto para postar{arquivos.length === 0 ? " — o material será anexado quando a edição terminar" : ""}.</span>
            </div>
          )}
          {/* MATERIAL */}
          <Material pasta={p.id} titulo="Material do post" arquivos={arquivos} setArquivos={setArquivos} avisar={avisar} />

          {/* LEGENDA */}
          {!completa ? (
            <section>
              <div className="sec-title">
                <h4>Legenda</h4>
              </div>
              <div className="note">A legenda deste post ainda não foi enviada.</div>
            </section>
          ) : (
          <section>
            <div className="sec-title">
              <h4>Legenda pronta</h4>
              <span className="count">{completa.length} / 2.200 caracteres</span>
            </div>
            <div className="caption">
              {completa.split(/(\[[^\]]+\]|#[\p{L}\p{N}_]+)/u).map((parte, i) =>
                parte.startsWith("#") ? (
                  <span key={i} className="ht">{parte}</span>
                ) : parte.startsWith("[") ? (
                  <mark key={i}>{parte}</mark>
                ) : (
                  parte
                ),
              )}
            </div>
            {pendencias.length > 0 && (
              <div className="note" style={{ marginTop: 10 }}>
                ⚠ Antes de postar, preencha: {pendencias.join(", ")}
              </div>
            )}
            <div className="actions">
              <button className="btn btn-navy" onClick={() => copiar(completa).then(() => avisar("Legenda copiada! É só colar no post."))}>
                📋 Copiar legenda
              </button>
              {p.hashtags && (
                <button className="btn btn-line" onClick={() => copiar(p.hashtags).then(() => avisar("Hashtags copiadas"))}>
                  # Copiar hashtags
                </button>
              )}
              <button className="btn btn-line" onClick={() => { baixarTexto(`legenda-${p.id}.txt`, completa); avisar("Legenda baixada"); }}>
                ⬇ .txt
              </button>
            </div>
          </section>
          )}

          {/* POSTAR */}
          <section>
            <div className="sec-title">
              <h4>Postar</h4>
            </div>
            <ol className="steps">
              <li>Copie a legenda (ou use “Baixar tudo”, que leva legenda + material num .zip).</li>
              <li>Abra a rede social, crie o post e anexe o material.</li>
              <li>Cole a legenda e publique.</li>
              <li>Volte aqui e marque o status como “Publicado”.</li>
            </ol>
            <div className="actions">
              <button className="btn btn-gold" onClick={compartilhar}>
                📲 Compartilhar (celular)
              </button>
              {redes.map((r) => (
                <a key={r.nome} className="btn btn-line" href={r.url} target="_blank" rel="noreferrer" onClick={() => copiar(completa).then(() => avisar(`Legenda copiada — abrindo ${r.nome}`))}>
                  Abrir {r.nome} ↗
                </a>
              ))}
            </div>
          </section>

          {/* DETALHES */}
          <section className="meta">
            <div>
              <label>Status</label>
              <select value={status} onChange={(e) => mudarStatus(e.target.value as Status)}>
                {STATUS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Origem</label>
              <div>
                <span className={`tag orig ${p.origem === "Agência" ? "orig-ag" : "orig-fr"}`}>{p.origem}</span>
              </div>
            </div>
            <div>
              <label>Rede</label>
              <div>{p.rede}</div>
            </div>
            <div>
              <label>Pilar</label>
              <div>{p.pilar}</div>
            </div>
            <div>
              <label>CTA</label>
              <div>{p.cta || "—"}</div>
            </div>
          </section>
          {p.orientacao && (
            <div className="briefing">
              <b>🎨 Orientação da arte</b>
              <div>{p.orientacao}</div>
            </div>
          )}
          {p.obs && (
            <div className="note">
              <b>Observação:</b> {p.obs}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

function Gaveta({ titulo, subtitulo, fechar, children }: { titulo: string; subtitulo: string; fechar: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [fechar]);
  return (
    <>
      <div className="overlay" onClick={fechar} />
      <aside className="panel" role="dialog" aria-label={titulo}>
        <div className="panel-top">
          <div className="row">
            <small>{subtitulo}</small>
            <button className="icon-btn" onClick={fechar} aria-label="Fechar">
              ✕
            </button>
          </div>
          <h3>{titulo}</h3>
        </div>
        <div className="panel-body">{children}</div>
      </aside>
    </>
  );
}

type MaterialProps = {
  pasta: string;
  titulo: string;
  arquivos: Arquivo[];
  setArquivos: (a: Arquivo[]) => void;
  avisar: (m: string) => void;
};

function Material({ pasta, titulo, arquivos, setArquivos, avisar }: MaterialProps) {
  const [over, setOver] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const total = arquivos.reduce((s, a) => s + a.tamanho, 0);
  const idx = Math.min(sel, Math.max(0, arquivos.length - 1));
  const atual = arquivos[idx];

  async function enviar(files: FileList | File[]) {
    const lista = Array.from(files);
    if (!lista.length) return;
    setEnviando(true);
    const fd = new FormData();
    lista.forEach((f) => fd.append("arquivos", f));
    try {
      const r = await fetch(`/api/material/${pasta}`, { method: "POST", body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro);
      setArquivos([...arquivos, ...j.salvos].sort((a: Arquivo, b: Arquivo) => a.nome.localeCompare(b.nome, "pt-BR", { numeric: true })));
      avisar(`${j.salvos.length} arquivo(s) adicionado(s)`);
    } catch (e) {
      avisar(`Erro ao enviar: ${e instanceof Error ? e.message : "tente novamente"}`);
    } finally {
      setEnviando(false);
    }
  }

  async function excluir(a: Arquivo) {
    if (!confirm(`Excluir "${a.nome}"? O arquivo será apagado da pasta material/${pasta}.`)) return;
    const r = await fetch(urlArquivo(pasta, a.nome), { method: "DELETE" });
    if (r.ok) {
      setArquivos(arquivos.filter((x) => x.nome !== a.nome));
      avisar("Arquivo excluído");
    } else avisar("Não foi possível excluir");
  }

  return (
    <section>
      <div className="sec-title">
        <h4>
          {titulo} ({arquivos.length}
          {total > 0 && ` · ${kb(total)}`})
        </h4>
        {arquivos.length > 0 && (
          <a className="btn btn-gold btn-sm" href={`/api/material/${pasta}/kit`} onClick={() => avisar("Preparando o .zip — o download começa em instantes")}>
            ⬇ Baixar tudo (.zip)
          </a>
        )}
      </div>

      {atual ? (
        <>
          <Visor key={atual.nome} pasta={pasta} a={atual} />
          <div className="visor-info">
            <div className="visor-nome">
              <b>{atual.nome}</b>
              <small>
                {atual.tipo === "video" ? "Vídeo" : atual.tipo === "imagem" ? "Foto" : "Arquivo"} · {kb(atual.tamanho)}
                {arquivos.length > 1 && ` · ${idx + 1} de ${arquivos.length}`}
              </small>
            </div>
            <div className="visor-acoes">
              <a className="btn btn-navy btn-sm" href={urlArquivo(pasta, atual.nome, { download: true })} download={atual.nome}>
                ⬇ Baixar original
              </a>
              <a className="btn btn-line btn-sm" href={urlArquivo(pasta, atual.nome)} target="_blank" rel="noreferrer">
                Abrir ↗
              </a>
              <button className="btn btn-line btn-sm del" onClick={() => excluir(atual)} aria-label={`Excluir ${atual.nome}`}>
                🗑
              </button>
            </div>
          </div>
          {arquivos.length > 1 && (
            <div className="tira" role="listbox" aria-label="Arquivos">
              {arquivos.map((a, i) => {
                const src = srcMiniatura(pasta, a);
                return (
                  <button key={a.nome} className={i === idx ? "on" : ""} onClick={() => setSel(i)} title={a.nome} role="option" aria-selected={i === idx}>
                    {src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt="" loading="lazy" />
                    ) : (
                      <span>{a.tipo === "video" ? "🎬" : "📄"}</span>
                    )}
                    {a.tipo === "video" && <i>▶</i>}
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <p className="empty">Nenhum material nesta pasta ainda.</p>
      )}

      <div
        className={`drop ${over ? "over" : ""}`}
        style={{ marginTop: 12 }}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          enviar(e.dataTransfer.files);
        }}
      >
        {enviando ? (
          "Enviando… (vídeos grandes podem levar alguns minutos)"
        ) : (
          <>
            <b>＋ Adicionar arquivos</b> — toque ou arraste aqui
          </>
        )}
        <input ref={input} type="file" multiple hidden accept="image/*,video/*,.pdf,.psd,.zip,.docx" onChange={(e) => e.target.files && enviar(e.target.files)} />
      </div>
    </section>
  );
}

/** Mostra a foto ou toca o vídeo. Vídeos usam a prévia .mp4 leve quando ela já foi gerada. */
function Visor({ pasta, a }: { pasta: string; a: Arquivo }) {
  const [falhou, setFalhou] = useState(false);
  const ext = a.nome.split(".").pop()?.toLowerCase();
  if (a.tipo === "imagem") {
    return (
      <div className="visor">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={urlArquivo(pasta, a.nome)} alt={a.nome} />
      </div>
    );
  }
  if (a.tipo === "video") {
    const poster = a.thumb ? urlArquivo(pasta, a.nome, { v: "thumb" }) : undefined;
    return (
      <div className="visor">
        {falhou ? (
          <div className="visor-erro">
            {poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={poster} alt="" />
            )}
            <p>
              <b>Este vídeo (.{ext}) não toca direto no navegador.</b>
              <br />
              {a.mp4 ? "Tente abrir em outra aba ou baixe o original." : "A versão para celular está sendo preparada no servidor — recarregue a página em alguns minutos, ou baixe o original."}
            </p>
          </div>
        ) : (
          <video
            src={urlArquivo(pasta, a.nome, a.mp4 ? { v: "mp4" } : {})}
            poster={poster}
            controls
            playsInline
            preload="metadata"
            onError={() => setFalhou(true)}
          />
        )}
        {!a.mp4 && !falhou && ext !== "mp4" && <span className="visor-aviso">Original · versão leve em preparo</span>}
      </div>
    );
  }
  return (
    <div className="visor visor-doc">
      <span>📄 .{ext}</span>
    </div>
  );
}
