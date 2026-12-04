import { promises as fs } from "node:fs";
import path from "node:path";
import { caminhoSeguro, tipoDe } from "@/lib/material";
import { agendar } from "@/lib/preview";

type Ctx = { params: Promise<{ id: string }> };

/** Recebe arquivos (campo "arquivos") e salva em material/<id>/ */
export async function POST(request: Request, { params }: Ctx) {
  const { id } = await params;
  const dir = caminhoSeguro(id);
  if (!dir) return Response.json({ erro: "Post inválido" }, { status: 400 });

  const form = await request.formData();
  const arquivos = form.getAll("arquivos").filter((f): f is File => f instanceof File);
  if (arquivos.length === 0) return Response.json({ erro: "Nenhum arquivo enviado" }, { status: 400 });

  await fs.mkdir(dir, { recursive: true });
  const salvos = [];
  for (const arq of arquivos) {
    // nome limpo: sem caminhos, sem caracteres problemáticos
    const base = path.basename(arq.name).replace(/[^\p{L}\p{N}._ -]/gu, "_").replace(/^\.+/, "") || "arquivo";
    let nome = base;
    const ext = path.extname(base);
    for (let i = 2; await existe(path.join(/*turbopackIgnore: true*/ dir, nome)); i++) nome = `${path.basename(base, ext)} (${i})${ext}`;
    const alvo = caminhoSeguro(id, nome);
    if (!alvo) continue;
    await fs.writeFile(alvo, Buffer.from(await arq.arrayBuffer()));
    const tipo = tipoDe(nome);
    salvos.push({ nome, tamanho: arq.size, tipo });
    if (tipo !== "outro") agendar(id, nome, tipo === "video");
  }
  return Response.json({ salvos });
}

async function existe(p: string) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}
