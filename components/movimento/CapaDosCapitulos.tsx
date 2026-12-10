/* eslint-disable @next/next/no-img-element -- quadro do próprio vídeo, já no tamanho certo */
import type { Capitulo, Filme } from '@/lib/movimento/paginas'

// Quadro deitado (16:9) dentro de um cartão em pé (4:5): só 45% da largura aparece, e ela segue a pessoa.
const VISIVEL = (4 / 5) / (16 / 9)
export const enquadrar = (centro = 0.5) => `${Math.round(Math.min(1, Math.max(0, (centro - VISIVEL / 2) / (1 - VISIVEL))) * 100)}% 30%`

export const fotoDoQuadro = (pagina: Filme, quadro: number) => ({
    src: `${pagina.imagens}/q/${String(quadro).padStart(4, '0')}.webp`,
    posicao: enquadrar(pagina.quadros.centros[quadro - 1]),
})

/** Os rostos do especial logo na entrada: cada um leva ao seu capítulo. */
export function CapaDosCapitulos({ capitulos, pagina }: { capitulos: (Capitulo & { numero: number })[]; pagina: Filme }) {
    return (
        <nav aria-label="Capítulos" className="mt-6">
            <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
                {capitulos.map(c => (
                    <li key={c.numero}>
                        <a href={`#cap-${c.numero}`} className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-[#0b0908]">
                            <img src={`${pagina.imagens}/q/${String(c.retrato).padStart(4, '0')}.webp`} alt="" style={{ objectPosition: enquadrar(pagina.quadros.centros[c.retrato - 1]) }}
                                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2 pb-2 pt-8 text-white">
                                <span className="block text-[10px] font-bold tracking-[0.12em] text-[#ffd9a8]">{c.obra.split(' · ')[0]}</span>
                                <span className="block text-[13px] font-extrabold leading-tight sm:text-[15px]">{c.nome}</span>
                            </span>
                        </a>
                    </li>
                ))}
            </ol>
        </nav>
    )
}
