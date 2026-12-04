import "server-only";
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { caminhoPreview, caminhoSeguro, type MaterialPorPost } from "@/lib/material";

/**
 * Gera, em segundo plano e um de cada vez, as prévias que o navegador consegue tocar:
 *  - miniatura .jpg (480px) de fotos e vídeos
 *  - vídeo .mp4 H.264 de até 1280px, com faststart (os originais .mov em HEVC/5K não tocam em muitos celulares)
 * O original nunca é alterado: o download continua entregando o arquivo da câmera.
 */
const FFMPEG = process.env.FFMPEG_PATH || "ffmpeg";
const fila: { id: string; nome: string; video: boolean }[] = [];
const naFila = new Set<string>();
let rodando = false;
let semFfmpeg = false;

export function agendarFaltantes(material: MaterialPorPost) {
  for (const [id, arquivos] of Object.entries(material)) {
    for (const a of arquivos) {
      if (a.tipo === "outro") continue;
      if (!a.thumb || (a.tipo === "video" && !a.mp4)) agendar(id, a.nome, a.tipo === "video");
    }
  }
}

export function agendar(id: string, nome: string, video: boolean) {
  if (semFfmpeg) return;
  const chave = `${id}/${nome}`;
  if (naFila.has(chave)) return;
  naFila.add(chave);
  fila.push({ id, nome, video });
  void processar();
}

export async function apagarPreviews(id: string, nome: string) {
  await Promise.all(["thumb", "mp4"].map((t) => fs.rm(caminhoPreview(id, nome, t as "thumb" | "mp4"), { force: true })));
}

async function processar() {
  if (rodando) return;
  rodando = true;
  try {
    while (fila.length && !semFfmpeg) {
      const item = fila.shift()!;
      try {
        await gerar(item.id, item.nome, item.video);
      } catch (e) {
        console.error(`[preview] falhou ${item.id}/${item.nome}:`, (e as Error).message);
      } finally {
        naFila.delete(`${item.id}/${item.nome}`);
      }
    }
  } finally {
    rodando = false;
  }
}

async function gerar(id: string, nome: string, video: boolean) {
  const origem = caminhoSeguro(id, nome);
  if (!origem) return;
  const thumb = caminhoPreview(id, nome, "thumb");
  await fs.mkdir(path.dirname(thumb), { recursive: true });

  if (!(await existe(thumb))) {
    const escala = ["-vf", "scale='min(480,iw)':-2", "-frames:v", "1", "-q:v", "4"];
    const tmp = thumb + ".tmp.jpg";
    try {
      await ffmpeg([...(video ? ["-ss", "1"] : []), "-i", origem, ...escala, tmp]);
    } catch {
      await ffmpeg(["-i", origem, ...escala, tmp]); // vídeo com menos de 1s
    }
    await fs.rename(tmp, thumb);
  }

  const mp4 = caminhoPreview(id, nome, "mp4");
  if (video && !(await existe(mp4))) {
    const tmp = mp4 + ".tmp.mp4";
    await ffmpeg([
      "-i", origem,
      "-map", "0:v:0", "-map", "0:a:0?",
      "-vf", "scale=w='if(gte(iw,ih),min(1280,iw),-2)':h='if(gte(iw,ih),-2,min(1280,ih))',format=yuv420p",
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "25", "-profile:v", "high", "-level", "4.0",
      "-c:a", "aac", "-b:a", "128k", "-ac", "2",
      "-movflags", "+faststart",
      tmp,
    ]);
    await fs.rename(tmp, mp4);
  }
}

const existe = (p: string) => fs.access(p).then(() => true, () => false);

function ffmpeg(args: string[]) {
  return new Promise<void>((ok, falha) => {
    const p = spawn(/*turbopackIgnore: true*/ FFMPEG, /*turbopackIgnore: true*/ ["-y", "-hide_banner", "-loglevel", "error", "-threads", "2", ...args], { stdio: ["ignore", "ignore", "pipe"] });
    let erro = "";
    p.stderr.on("data", (d) => (erro = (erro + d).slice(-600)));
    p.on("error", (e) => {
      semFfmpeg = true;
      console.error("[preview] ffmpeg não encontrado — prévias desativadas:", e.message);
      falha(e);
    });
    p.on("close", (code) => (code === 0 ? ok() : falha(new Error(erro.trim() || `ffmpeg saiu com ${code}`))));
  });
}
