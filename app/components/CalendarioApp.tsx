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
const urlArquivo = (id: string, nome: string, download = false) =>
  `/api/material/${id}/${encodeURIComponent(nome)}${download ? "?download=1" : ""}`;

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
                  <button key={p.id} className={`chip ${pub ? "done" : ""} ${edit ? "edit" : ""} ${p.origem === "Agência" ? "ag" : ""}`} style={{ background: COR[p.formato] }} onClick={() => abrir(p.id)} title={`Origem: ${p.origem}`}>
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
          <div key={dia} className={`ag-dia ${d.toDateString() === hoje ? "today" : ""}`}>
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
                    <button key={p.id} className={`chip ${st === "Publicado" ? "done" : ""} ${st === "Em edição" ? "edit" : ""} ${p.origem === "Agência" ? "ag" : ""}`} style={{ background: COR[p.formato] }} onClick={() => abrir(p.id)}>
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
        const capa = arqs.find((a) => a.tipo === "imagem") ?? arqs.find((a) => a.tipo === "video");
        const st = statusDe(p);
        return (
          <button className="card" key={p.id} style={{ borderLeftColor: COR[p.formato] }} onClick={() => abrir(p.id)}>
            <div className="date-badge">
              <b>{d.getDate()}</b>
              <span>{DOW[d.getDay()]}</span>
            </div>
            <div className="thumb">
              {capa?.tipo === "imagem" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={urlArquivo(p.id, capa.nome)} alt="" loading="lazy" />
              ) : capa?.tipo === "video" ? (
                <video src={urlArquivo(p.id, capa.nome)} muted preload="metadata" />
              ) : (
                <span>sem material</span>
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
        </div>

        <div className="panel-body">
          {status === "Em edição" && (
            <div className="edit-banner">
              <b>✎ EM EDIÇÃO</b>
              <span>Este conteúdo ainda não está pronto para postar{arquivos.length === 0 ? " — o material será anexado quando a edição terminar" : ""}.</span>
            </div>
          )}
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

          {/* MATERIAL */}
          <Material pasta={p.id} titulo="Material do post" arquivos={arquivos} setArquivos={setArquivos} avisar={avisar} />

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
  const input = useRef<HTMLInputElement>(null);
  const total = arquivos.reduce((s, a) => s + a.tamanho, 0);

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
        <a className="btn btn-gold btn-sm" href={`/api/material/${pasta}/kit`} onClick={() => avisar("Preparando o .zip — o download começa em instantes")}>
          ⬇ Baixar tudo (.zip)
        </a>
      </div>
      {arquivos.length > 0 ? (
        <div className="files">
          {arquivos.map((a) => {
            const ext = a.nome.split(".").pop()?.toLowerCase();
            return (
              <div className="file" key={a.nome}>
                <div className="pv">
                  {a.tipo === "imagem" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={urlArquivo(pasta, a.nome)} alt={a.nome} loading="lazy" />
                  ) : a.tipo === "video" ? (
                    <video src={urlArquivo(pasta, a.nome)} controls muted preload="metadata">
                      Prévia indisponível — baixe o arquivo
                    </video>
                  ) : (
                    <span>📄 .{ext}</span>
                  )}
                </div>
                <div className="nm">
                  {a.nome}
                  <small>
                    {kb(a.tamanho)}
                    {ext === "mov" && " · .mov pode não ter prévia no navegador"}
                  </small>
                </div>
                <div className="fa">
                  <a href={urlArquivo(pasta, a.nome, true)} download={a.nome}>
                    ⬇ Baixar
                  </a>
                  <a href={urlArquivo(pasta, a.nome)} target="_blank" rel="noreferrer">
                    Abrir
                  </a>
                  <button className="del" onClick={() => excluir(a)} aria-label={`Excluir ${a.nome}`}>
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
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
          "Enviando…"
        ) : (
          <>
            <b>Arraste arquivos aqui</b> ou clique para adicionar
            <br />
            <small>Ficam salvos em material/{pasta}</small>
          </>
        )}
        <input ref={input} type="file" multiple hidden accept="image/*,video/*,.pdf,.psd,.zip,.docx" onChange={(e) => e.target.files && enviar(e.target.files)} />
      </div>
    </section>
  );
}
