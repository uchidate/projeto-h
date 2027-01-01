import type { Ficha } from './modelo'
import { H2, COL } from './comum'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { getWPImage, stripHtml } from '@/lib/utils'

/** Seção da ficha do grupo: Formacao. */
export function SecaoFormacao({ f }: { f: Ficha }) {
    const { accent, activeMembers, formerMembers, formerSemFicha, t, temFormacao } = f
    return (
        <>
            {temFormacao && (
                <section id="formacao" className="scroll-mt-28 border-t border-border py-10 sm:py-12" data-bloco="grupo-formacao">
                    <div className={COL}>
                        <h2 className={H2}>{t('lineupTitle')}</h2>
                        <p className="mt-2 text-[15px] text-muted">{t('lineupSub')}</p>
                        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-5">
                            {[...activeMembers.map(m => ({ m, ex: false })), ...formerMembers.map(m => ({ m, ex: true }))].map(({ m, ex }) => {
                                const foto = getWPImage(m._embedded, m.featured_image_url)
                                const nome = stripHtml(m.title?.rendered ?? '')
                                return (
                                    <li key={m.id} className={ex ? 'opacity-60' : undefined}>
                                        <Link href={`/artists/${m.slug}`} className="block">
                                            <span className="relative block aspect-3/4 overflow-hidden bg-surface">{foto && <Image src={foto.src} alt={foto.alt || nome} fill sizes="(max-width: 640px) 50vw, 20vw" className="object-cover object-top" />}</span>
                                            <span className="mt-2.5 block truncate text-[15px] font-bold">{nome}</span>
                                            <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: ex ? 'var(--muted)' : accent }}>{ex ? t('lineupFormer') : t('lineupActive')}</span>
                                        </Link>
                                    </li>
                                )
                            })}
                            {formerSemFicha.map(e => (
                                <li key={e.slug} className="opacity-60">
                                    <span className="flex aspect-3/4 items-end bg-surface p-3 text-[15px] font-bold">{e.name}</span>
                                    <span className="mt-2.5 block font-mono text-[10px] uppercase tracking-[0.1em] text-muted">{t('lineupFormer')}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}
        </>
    )
}
