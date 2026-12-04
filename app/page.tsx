import { Suspense } from "react";
import { connection } from "next/server";
import { POSTS } from "@/data/posts";
import { listarMaterial } from "@/lib/material";
import { agendarFaltantes } from "@/lib/preview";
import CalendarioApp from "./components/CalendarioApp";

export default function Page() {
  return (
    <>
      <div className="site-header">
        <div className="in">
          <div className="wordmark">
            {/* Troque pelo logo oficial: coloque o arquivo em /public e use <img src="/logo-anjos.png" alt="Anjos Colchões & Sofás" height={46} /> */}
            <div className="logo" aria-hidden>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#d1ad6e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 13c-3-4-8-4-9-1 2 0 4 1 5 3" />
                <path d="M12 13c3-4 8-4 9-1-2 0-4 1-5 3" />
                <circle cx="12" cy="7" r="2.2" />
              </svg>
            </div>
            <div>
              <b>Anjos</b>
              <small>Colchões &amp; Sofás</small>
            </div>
          </div>
          <nav className="site-nav">
            <span className="on">Calendário</span>
            <span>Legendas</span>
            <span>Material</span>
          </nav>
          <span className="btn btn-gold">Dezembro 2026</span>
        </div>
      </div>

      <Suspense fallback={<p className="loading">Carregando calendário…</p>}>
        <CalendarioComMaterial />
      </Suspense>

      <footer className="site-footer">Uso interno · Calendário editorial Anjos Colchões &amp; Sofás</footer>
    </>
  );
}

/** Lê a pasta /material a cada acesso, para mostrar sempre o que já foi colocado lá. */
async function CalendarioComMaterial() {
  await connection();
  const material = await listarMaterial();
  agendarFaltantes(material); // gera em segundo plano as prévias que ainda faltam
  return <CalendarioApp posts={POSTS} materialInicial={material} />;
}
