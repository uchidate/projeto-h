import { LinkExterno } from '@/components/ui/LinkExterno'
import { useTranslations } from 'next-intl'
import { SobreposicaoDeGrao } from '@/components/blocks/SobreposicaoDeGrao'
import { comDestaque } from '@/lib/ui/corDeDestaque'

interface Props {
    quote: string
    author: string
    context?: string
    sourceUrl?: string
    accent: string
}

/** Citação de capa, estilo revista — abre a leitura com a voz de uma integrante. */
export function CitacaoDestacada({ quote, author, context, sourceUrl, accent }: Props) {
    const t = useTranslations('profile.ui')
    return (
        <section aria-label={t('quoteOf', { author })} style={comDestaque(accent)} className="relative overflow-hidden border border-border bg-featured px-6 py-7 text-featured-fg sm:px-10 sm:py-9">
            <SobreposicaoDeGrao opacity={0.05} />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-2 -top-5 select-none font-serif text-[110px] font-black leading-none text-(--ac) opacity-[0.14] sm:text-[150px]"
            >
                &ldquo;
            </span>
            <blockquote className="relative mx-auto max-w-3xl">
                <p className="font-serif text-[19px] font-bold leading-[1.35] tracking-[-0.02em] sm:text-sz-26">
                    {quote}
                </p>
                <footer className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <cite className="not-italic font-mono text-sz-11 font-black uppercase tracking-widest text-(--ac)">
                        {author}
                    </cite>
                    {context && <span className="font-mono text-sz-10 uppercase tracking-widest text-featured-muted">{context}</span>}
                    {sourceUrl && (
                        <LinkExterno href={sourceUrl} className="font-mono text-sz-10 font-black uppercase tracking-widest text-featured-muted underline decoration-featured-border underline-offset-4 hover:text-featured-fg">
                            {t('readSource')}
                        </LinkExterno>
                    )}
                </footer>
            </blockquote>
        </section>
    )
}
