import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'

/** Abertura das listagens no celular: o primeiro do ranking em imagem grande. No computador a faixa já mostra todos. */
export function DestaqueListagem({ href, imagem, titulo, meta, formato = 'foto' }: {
    href: string
    imagem?: { src: string; alt: string }
    titulo: string
    meta?: string
    /** `foto` para fotos de grupo (4:3); `capa` para imagens horizontais de dorama (16:10). */
    formato?: 'foto' | 'capa'
}) {
    if (!imagem?.src) return null
    return (
        <section className="page-wrap pt-3 sm:hidden" data-bloco="lista-destaque">
            <Link href={href} data-posicao={1} className={`group relative block overflow-hidden rounded-xl bg-surface ${formato === 'capa' ? 'aspect-16/10' : 'aspect-4/3'}`}>
                <Image src={imagem.src} alt={imagem.alt || titulo} fill priority sizes="(max-width: 640px) 100vw, 1px" className="object-cover object-[center_20%]" />
                <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 via-50% to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 font-mono text-[11px] font-black text-white">#1</span>
                <span className="absolute inset-x-0 bottom-0 block p-4">
                    <span className="line-clamp-2 block font-serif text-[28px] font-bold leading-[1.05] text-white [text-shadow:0_1px_4px_rgb(0_0_0/0.8)]">{titulo}</span>
                    {meta && <span className="mt-1 block font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-white/85">{meta}</span>}
                </span>
            </Link>
        </section>
    )
}
