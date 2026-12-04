import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { BANCO, POSTS } from "@/data/posts";

/** Pasta onde fica o material de cada post: material/<id-do-post>/arquivo.ext */
export const MATERIAL_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "material");

export type Arquivo = { nome: string; tamanho: number; tipo: "imagem" | "video" | "outro" };
export type MaterialPorPost = Record<string, Arquivo[]>;

const IMG = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const VID = new Set([".mp4", ".mov", ".webm", ".m4v"]);

export const MIME: Record<string, string> = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
  ".gif": "image/gif", ".avif": "image/avif", ".mp4": "video/mp4", ".mov": "video/quicktime",
  ".webm": "video/webm", ".m4v": "video/mp4", ".pdf": "application/pdf", ".txt": "text/plain; charset=utf-8",
  ".zip": "application/zip", ".psd": "image/vnd.adobe.photoshop",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export function tipoDe(nome: string): Arquivo["tipo"] {
  const ext = path.extname(nome).toLowerCase();
  return IMG.has(ext) ? "imagem" : VID.has(ext) ? "video" : "outro";
}

/** Pastas válidas: uma por post + o banco de imagens */
export const PASTAS = [...POSTS.map((p) => p.id), BANCO.id];
const IDS = new Set(PASTAS);

/** Só aceita ids de posts conhecidos e nomes de arquivo simples (sem ../ nem barras). */
export function caminhoSeguro(id: string, nome?: string): string | null {
  if (!IDS.has(id)) return null;
  const dir = path.join(/*turbopackIgnore: true*/ MATERIAL_DIR, id);
  if (nome === undefined) return dir;
  if (!nome || nome !== path.basename(nome) || nome.startsWith(".")) return null;
  return path.join(/*turbopackIgnore: true*/ dir, nome);
}

export async function listarMaterial(): Promise<MaterialPorPost> {
  const out: MaterialPorPost = {};
  await Promise.all(
    PASTAS.map(async (id) => {
      const dir = path.join(/*turbopackIgnore: true*/ MATERIAL_DIR, id);
      let nomes: string[] = [];
      try {
        nomes = (await fs.readdir(dir)).filter((n) => !n.startsWith("."));
      } catch {
        nomes = [];
      }
      out[id] = (
        await Promise.all(
          nomes.map(async (nome) => {
            const st = await fs.stat(path.join(/*turbopackIgnore: true*/ dir, nome));
            return st.isFile() ? { nome, tamanho: st.size, tipo: tipoDe(nome) } : null;
          }),
        )
      )
        .filter((a): a is Arquivo => a !== null)
        .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR", { numeric: true }));
    }),
  );
  return out;
}
