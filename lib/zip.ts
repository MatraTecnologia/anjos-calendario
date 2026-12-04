import "server-only";
import { createReadStream } from "node:fs";

// Gerador de ZIP em stream, sem compressão (formato "store"): imagens e vídeos já são
// comprimidos. Os arquivos são lidos do disco aos poucos, então pacotes de centenas de MB
// não ocupam a memória. Sem dependências. Limite do formato ZIP clássico: 4 GB por arquivo.

const TABELA = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crcParcial(c: number, dados: Uint8Array) {
  for (let i = 0; i < dados.length; i++) c = TABELA[(c ^ dados[i]) & 0xff] ^ (c >>> 8);
  return c;
}

async function crcArquivo(caminho: string) {
  let c = 0xffffffff;
  for await (const parte of createReadStream(caminho)) c = crcParcial(c, parte as Uint8Array);
  return (c ^ 0xffffffff) >>> 0;
}

export type EntradaZip =
  | { nome: string; dados: Uint8Array } // conteúdo em memória (ex.: legenda.txt)
  | { nome: string; caminho: string; tamanho: number }; // arquivo no disco

export function streamZip(entradas: EntradaZip[]): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(ctrl) {
      try {
        const centrais: Uint8Array[] = [];
        let offset = 0;
        for (const e of entradas) {
          const nomeB = enc.encode(e.nome);
          const tamanho = "dados" in e ? e.dados.length : e.tamanho;
          const crc = "dados" in e ? (crcParcial(0xffffffff, e.dados) ^ 0xffffffff) >>> 0 : await crcArquivo(e.caminho);

          const local = new DataView(new ArrayBuffer(30));
          local.setUint32(0, 0x04034b50, true);
          local.setUint16(4, 20, true);
          local.setUint16(6, 0x0800, true); // nomes em UTF-8
          local.setUint32(14, crc, true);
          local.setUint32(18, tamanho, true);
          local.setUint32(22, tamanho, true);
          local.setUint16(26, nomeB.length, true);
          ctrl.enqueue(new Uint8Array(local.buffer));
          ctrl.enqueue(nomeB);
          if ("dados" in e) ctrl.enqueue(e.dados);
          else for await (const parte of createReadStream(e.caminho)) ctrl.enqueue(parte as Uint8Array);

          const central = new DataView(new ArrayBuffer(46));
          central.setUint32(0, 0x02014b50, true);
          central.setUint16(4, 20, true);
          central.setUint16(6, 20, true);
          central.setUint16(8, 0x0800, true);
          central.setUint32(16, crc, true);
          central.setUint32(20, tamanho, true);
          central.setUint32(24, tamanho, true);
          central.setUint16(28, nomeB.length, true);
          central.setUint32(42, offset, true);
          centrais.push(new Uint8Array(central.buffer), nomeB);
          offset += 30 + nomeB.length + tamanho;
        }
        const tamCentral = centrais.reduce((s, b) => s + b.length, 0);
        centrais.forEach((b) => ctrl.enqueue(b));
        const fim = new DataView(new ArrayBuffer(22));
        fim.setUint32(0, 0x06054b50, true);
        fim.setUint16(8, entradas.length, true);
        fim.setUint16(10, entradas.length, true);
        fim.setUint32(12, tamCentral, true);
        fim.setUint32(16, offset, true);
        ctrl.enqueue(new Uint8Array(fim.buffer));
        ctrl.close();
      } catch (err) {
        ctrl.error(err);
      }
    },
  });
}

/** Tamanho final exato do ZIP (para o navegador mostrar o progresso do download) */
export function tamanhoZip(entradas: EntradaZip[]) {
  const enc = new TextEncoder();
  return entradas.reduce((s, e) => {
    const n = enc.encode(e.nome).length;
    const t = "dados" in e ? e.dados.length : e.tamanho;
    return s + 30 + n + t + 46 + n;
  }, 22);
}
