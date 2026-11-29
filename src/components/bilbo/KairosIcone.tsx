/**
 * Ícone do Kairós: o rosto dele, redondo (o mesmo do App do Aluno). Kairós é o
 * deus grego do momento certo — o agente avisa quando um vídeo do concorrente estoura.
 */
export default function KairosIcone({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/kairos-rosto.webp"
      alt=""
      aria-hidden
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`inline-block shrink-0 rounded-full bg-[#1a140c] object-cover ring-1 ring-gold-300/60 ${className}`}
    />
  );
}
