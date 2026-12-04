import { promises as fs } from "node:fs";
import path from "node:path";
import { BANCO, POSTS, legendaCompleta } from "@/data/posts";
import { caminhoSeguro } from "@/lib/material";
import { streamZip, tamanhoZip, type EntradaZip } from "@/lib/zip";

type Ctx = { params: Promise<{ id: string }> };

/** Baixa o "kit do post": legenda.txt + todo o material da pasta, num .zip */
export async function GET(_request: Request, { params }: Ctx) {
  const { id } = await params;
  const dir = caminhoSeguro(id);
  const post = POSTS.find((p) => p.id === id);
  if (!dir || (!post && id !== BANCO.id)) return new Response("Pasta inválida", { status: 400 });

  const entradas: EntradaZip[] = [];
  if (post) {
    const texto = [
      post.tema,
      `Data: ${post.data.split("-").reverse().join("/")} · ${post.formato} · ${post.rede}`,
      "",
      "LEGENDA",
      "-------",
      legendaCompleta(post) || "(legenda ainda não enviada)",
      "",
      post.cta ? `CTA: ${post.cta}` : "",
      post.obs ? `Observação: ${post.obs}` : "",
    ]
      .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
      .join("\r\n");
    entradas.push({ nome: "legenda.txt", dados: new TextEncoder().encode("﻿" + texto) });
  }

  try {
    for (const nome of (await fs.readdir(dir)).sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }))) {
      if (nome.startsWith(".")) continue;
      const caminho = path.join(/*turbopackIgnore: true*/ dir, nome);
      const st = await fs.stat(caminho);
      if (st.isFile()) entradas.push({ nome, caminho, tamanho: st.size });
    }
  } catch {
    // sem pasta de material: o kit leva só a legenda
  }

  return new Response(streamZip(entradas), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Length": String(tamanhoZip(entradas)),
      "Cache-Control": "no-store",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(`anjos-${id}.zip`)}`,
    },
  });
}
