/**
 * Post do Instagram como as telas copiadas do App do Aluno (Biblioteca, Posts) esperam.
 * No Studio os posts são os vídeos próprios do Augusto (tabela videos, scope "own"):
 * VideoRow tem todos estes campos.
 */
export interface PostRow {
  id: string;
  ig_media_id: string | null;
  caption: string | null;
  media_type: string | null;
  thumbnail_url: string | null;
  permalink: string | null;
  posted_at: string | null;
  views: number | null;
  reach: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  metrics: Record<string, number> | null;
  metrics_updated_at: string | null;
}
