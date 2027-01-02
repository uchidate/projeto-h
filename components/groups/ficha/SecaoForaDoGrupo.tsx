import type { Ficha } from './modelo'
import { H2, COL } from './comum'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { stripHtml, imagemDe } from '@/lib/utils'
import { comDestaque } from '@/lib/ui/corDeDestaque'

/** Seção da ficha do grupo: ForaDoGrupo. */
export function SecaoForaDoGrupo({ f }: { f: Ficha }) {
    const { accent, foraDoGrupo, soloReleases, t } = f
    return (
        <>
            {foraDoGrupo.length > 0 && (
                <section id="solo" className="scroll-mt-28 border-t border-border py-10 sm:py-12" data-bloco="grupo-solo" style={comDestaque(accent)}>
                    <div className={COL}>
                        <h2 className={H2}>{t('soloTitle')}</h2>
                        <p className="mt-2 text-sz-15 text-muted">{t('soloSub')}</p>
                        <ul className="mt-6 grid gap-4 md:grid-cols-2">
                            {foraDoGrupo.map(m => {
                                const foto = imagemDe(m)
                                const nome = stripHtml(m.title?.rendered ?? '')
                                const rs = soloReleases[m.slug]
                                return (
                                    <li key={m.id} className="border border-border-strong bg-surface p-5">
                                        <Link href={`/artists/${m.slug}`} className="touch-target flex items-center gap-3.5">
                                            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-background">{foto && <Image src={foto.src} alt="" fill sizes="56px" className="object-cover object-top" />}</span>
                                            <span className="min-w-0"><span className="block truncate text-sz-18 font-bold">{nome}</span><span className="block text-sz-12 text-muted">{t('soloCount', { count: rs.length })}</span></span>
                                            <span className="ml-auto text-sz-13 font-semibold text-(--ac)">{t('soloSee')} →</span>
                                        </Link>
                                        <ul className="mt-4 grid grid-cols-4 gap-2.5 sm:grid-cols-5">
                                            {rs.slice(0, 5).map((r, i) => (
                                                <li key={r.id} className={i === 4 ? 'hidden sm:block' : undefined}>
                                                    <Link href={`/artists/${m.slug}#musica`} className="block">
                                                        <span className="relative block aspect-square overflow-hidden bg-background">{r.coverUrl && <Image src={r.coverUrl} alt={r.title} fill sizes="80px" className="object-cover" unoptimized />}</span>
                                                        <span className="mt-1.5 block truncate text-sz-12 font-bold">{r.title}</span>
                                                        {r.releaseYear && <span className="block text-sz-11 text-muted">{r.releaseYear}</span>}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                </section>
            )}
        </>
    )
}
