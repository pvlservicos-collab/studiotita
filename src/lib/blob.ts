/**
 * Helper fino sobre @vercel/blob para guardar cópias de vídeo/roteiros
 * quando necessário. Uso opcional — o app funciona normalmente sem
 * BLOB_READ_WRITE_TOKEN configurado (só não guarda cópia própria do vídeo).
 */
import { put } from "@vercel/blob";

export class BlobConfigError extends Error {}

export async function uploadVideoCopy(fileName: string, source: Blob | ArrayBuffer | Buffer) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new BlobConfigError(
      "BLOB_READ_WRITE_TOKEN não configurado. Defina no .env.local para habilitar cópias no Vercel Blob."
    );
  }
  const result = await put(fileName, source as any, {
    access: "public",
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
  return result.url;
}

const ehImagem = (b: Buffer) =>
  (b[0] === 0xff && b[1] === 0xd8) || b.subarray(1, 4).toString() === "PNG" || b.subarray(8, 12).toString() === "WEBP";

/**
 * Copia uma imagem da CDN da Meta (os links expiram em poucos dias) para o Blob,
 * num caminho fixo. Devolve o link do Blob, ou null se não deu (sem token, link
 * já vencido, resposta que não é imagem).
 */
export async function guardarImagem(caminho: string, url: string | null): Promise<string | null> {
  if (!url || !process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const r = await fetch(url);
    const b = Buffer.from(await r.arrayBuffer());
    if (!r.ok || !ehImagem(b)) return null;
    const out = await put(caminho, b, {
      access: "public",
      token: process.env.BLOB_READ_WRITE_TOKEN,
      addRandomSuffix: false,
      contentType: "image/jpeg",
    });
    return out.url;
  } catch {
    return null;
  }
}
