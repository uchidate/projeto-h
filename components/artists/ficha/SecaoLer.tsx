import type { Ficha } from './modelo'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { stripHtml, imagemDe } from '@/lib/utils'
import { BOTAO, Sec } from './comum'
import { comDestaque } from '@/lib/ui/corDeDestaque'

export function SecaoLer({ f }: { f: Ficha }) {
    const { accent, name, relatedPosts, t, temLer } = f
    return (
        <>
            {/* Leitura */}
            {temLer && (
                <Sec id="ler" kicker={t('readKicker')} title={t('readTitle')}>
                    <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
                        {relatedPosts.slice(0, 3).map(p => {
                            const capa = imagemDe(p)
                            return (
                                <li key={p.id}>
                                    <Link href={`/blog/${p.slug}`} className="group block h-full overflow-hidden border border-border bg-surface hover:border-accent/60">
                                        <span className="relative block aspect-[16/9] overflow-hidden bg-background">
                                            {capa && <Image src={capa.src} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />}
                                        </span>
                                        <span className="block p-5">
                                            <span className="block text-sz-16 font-bold leading-snug">{stripHtml(p.title?.rendered ?? '')}</span>
                                            <span className="mt-1.5 block text-sz-13 text-muted">{t('article')}</span>
                                        </span>
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                    <Link href={`/blog?search=${encodeURIComponent(name)}`} className={`${BOTAO} list-none border-(--ac) text-(--ac)`} style={comDestaque(accent)}>{t('seeAllArticles')}</Link>
                </Sec>
            )}
        </>
    )
}
