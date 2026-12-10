import Link from '@/components/i18n/LocalizedLink'
import { useLocale } from 'next-intl'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import { GRUPOS_EM_MOVIMENTO, paginaEmMovimento } from '@/lib/movimento/paginas'

/** Convite no topo da ficha para a página em movimento. Não aparece para quem não tem uma (nem fora do português). */
export function ChamadaEmMovimento({ slug, grupo = false }: { slug: string; grupo?: boolean }) {
    const locale = useLocale()
    const pagina = grupo ? (Object.hasOwn(GRUPOS_EM_MOVIMENTO, slug) ? GRUPOS_EM_MOVIMENTO[slug] : null) : paginaEmMovimento(slug)
    if (!pagina || locale !== DEFAULT_LOCALE) return null
    return (
        // O topo do grupo é sempre escuro; o do artista acompanha o tema.
        <Link href={`/${grupo ? 'groups' : 'artists'}/${slug}/movimento`} data-bloco={grupo ? 'ficha-grupo-movimento' : 'ficha-artista-movimento'} prefetch={false}
            className={`touch-target group mt-4 flex max-w-[460px] items-center gap-3.5 overflow-hidden rounded-xl border pr-4 backdrop-blur-sm transition-colors hover:border-accent ${grupo ? 'relative border-featured-border bg-white/5' : 'border-border-strong bg-background/60'}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- quadro já otimizado, o mesmo que a página usa */}
            <img src={`${pagina.imagens}/q/${String(pagina.capa ?? 1).padStart(4, '0')}.webp`} alt="" width={112} height={72} loading="lazy" decoding="async"
                className="h-[72px] w-[112px] shrink-0 object-cover transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none" />
            <span className="min-w-0 flex-1">
                <span className="block font-mono text-[10px] font-black uppercase tracking-[0.14em] text-accent">Especial</span>
                <span className={`mt-0.5 block text-[15px] font-extrabold leading-tight ${grupo ? 'text-featured-fg' : 'text-foreground'}`}>{pagina.nome} em movimento</span>
                <span className={`mt-0.5 block text-[12px] leading-snug ${grupo ? 'text-featured-fg/70' : 'text-muted'}`}>{grupo ? 'A história do grupo em vídeos que andam com a rolagem' : 'Role a página e veja o ensaio ganhar vida'}</span>
            </span>
            <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-[13px] font-black text-[#0d0b0f]">▶</span>
        </Link>
    )
}
