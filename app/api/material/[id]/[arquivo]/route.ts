import { createReadStream, promises as fs } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { caminhoSeguro, MIME } from "@/lib/material";

type Ctx = { params: Promise<{ id: string; arquivo: string }> };

/**
 * Exibe o arquivo (pré-visualização) ou baixa com ?download=1.
 * Envia em partes (stream) e aceita Range, para vídeos grandes tocarem e avançarem sem travar.
 */
export async function GET(request: Request, { params }: Ctx) {
  const { id, arquivo } = await params;
  const nome = decodeURIComponent(arquivo);
  const alvo = caminhoSeguro(id, nome);
  if (!alvo) return new Response("Arquivo inválido", { status: 400 });

  let tamanho: number;
  try {
    const st = await fs.stat(alvo);
    if (!st.isFile()) throw new Error();
    tamanho = st.size;
  } catch {
    return new Response("Arquivo não encontrado", { status: 404 });
  }

  const download = new URL(request.url).searchParams.has("download");
  const headers: Record<string, string> = {
    "Content-Type": MIME[path.extname(nome).toLowerCase()] ?? "application/octet-stream",
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store",
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(nome)}`,
  };

  if (tamanho === 0) return new Response(null, { headers: { ...headers, "Content-Length": "0" } });

  const range = request.headers.get("range");
  const m = range && !download ? /^bytes=(\d*)-(\d*)$/.exec(range) : null;
  if (m && (m[1] || m[2])) {
    let inicio = m[1] ? Number(m[1]) : Math.max(0, tamanho - Number(m[2]));
    let fim = m[1] && m[2] ? Number(m[2]) : tamanho - 1;
    fim = Math.min(fim, tamanho - 1);
    if (inicio > fim || inicio >= tamanho) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${tamanho}` } });
    }
    inicio = Math.max(0, inicio);
    return new Response(stream(alvo, inicio, fim), {
      status: 206,
      headers: { ...headers, "Content-Length": String(fim - inicio + 1), "Content-Range": `bytes ${inicio}-${fim}/${tamanho}` },
    });
  }

  return new Response(stream(alvo, 0, tamanho - 1), {
    headers: { ...headers, "Content-Length": String(tamanho) },
  });
}

function stream(arquivo: string, inicio: number, fim: number) {
  return Readable.toWeb(createReadStream(arquivo, { start: inicio, end: fim })) as ReadableStream<Uint8Array>;
}

/** Remove um arquivo do material do post */
export async function DELETE(_request: Request, { params }: Ctx) {
  const { id, arquivo } = await params;
  const alvo = caminhoSeguro(id, decodeURIComponent(arquivo));
  if (!alvo) return Response.json({ erro: "Arquivo inválido" }, { status: 400 });
  try {
    await fs.unlink(alvo);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ erro: "Arquivo não encontrado" }, { status: 404 });
  }
}
