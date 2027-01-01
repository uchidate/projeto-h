import type { Ficha } from './modelo'
import { H2, COL } from './comum'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { getWPImage, stripHtml } from '@/lib/utils'
import { GroupMembersTable } from '@/components/groups/GroupMembersTable'
import { VerRapido } from '@/components/groups/VerRapido'

/** Seção da ficha do grupo: Integrantes. */
export function SecaoIntegrantes({ f }: { f: Ficha }) {
    const { accent, activeMembers, linhaDe, linhas, memberPositions, name, rapido, rotuloPosicao, t, textosRapido } = f
    return (
        <>
            {activeMembers.length > 0 && (
                <section id="membros" className={`scroll-mt-28 py-10 max-md:py-5 sm:py-12 `} data-bloco="grupo-integrantes">
                    <div className={COL}>
                        <div className="flex items-baseline justify-between gap-4">
                            <h2 className={H2}>{t('members')}<span className="ml-3.5 font-sans text-[13px] font-semibold text-muted sm:text-[14px]">{activeMembers.length}</span></h2>
                        </div>
                        <ul className={`mt-6 grid grid-cols-2 gap-x-3 gap-y-5 max-md:hidden sm:mt-7 sm:gap-5 md:grid-cols-[repeat(auto-fill,minmax(144px,172px))]`}>
                            {activeMembers.map(m => {
                                const foto = getWPImage(m._embedded, m.featured_image_url)
                                const nome = stripHtml(m.title?.rendered ?? '')
                                const linha = linhaDe(m.slug)
                                const pos = (memberPositions[m.slug] ?? []).map(rotuloPosicao)
                                const meta = [...pos, linha?.idade != null ? t('years', { count: linha.idade }) : null].filter(Boolean).join(t('positionSep'))
                                return (
                                    <li key={m.id} className="relative">
                                        {/* Fora do link: o toque na foto continua indo à ficha. */}
                                        <VerRapido membro={rapido(m)} textos={textosRapido} className="absolute right-2 top-2 z-10 flex h-8 items-center gap-1.5 rounded-full bg-black/65 px-3 text-[12px] font-bold text-white backdrop-blur-sm transition-colors hover:bg-accent-a11y" />
                                        <Link href={`/artists/${m.slug}`} className="group block">
                                            <span className="relative block aspect-3/4 md:aspect-4/5 overflow-hidden bg-surface shadow-[0_18px_44px_rgba(0,0,0,.55)]">
                                                {foto && <Image src={foto.src} alt={foto.alt || nome} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />}
                                            </span>
                                            <span className="mt-3 flex items-baseline justify-between gap-2">
                                                <span className="truncate text-[16px] font-bold sm:text-[17px]">{nome}</span>
                                                {m.acf?.name_hangul && <span className="hidden shrink-0 text-[13px] text-muted sm:inline">{m.acf.name_hangul}</span>}
                                            </span>
                                            {meta && <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.06em] sm:text-[11px]" style={{ color: accent }}>{meta}</span>}
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                        {/* No celular as fotos estão no topo da página; aqui vão só os nomes, para não repeti-las. */}
                        <div className="mt-4 md:hidden">
                            <p className="mb-2 text-[12px] font-bold text-muted">{t('quickView')}</p>
                            <div className="flex flex-wrap gap-2">
                                {activeMembers.map(m => (
                                    <VerRapido key={m.id} membro={rapido(m)} textos={textosRapido} className="flex h-11 items-center rounded-full border border-border-strong px-4 text-[13px] font-semibold text-foreground">
                                        {stripHtml(m.title?.rendered ?? '')}
                                    </VerRapido>
                                ))}
                            </div>
                        </div>
                        {linhas.length > 0 && (
                            <details className="mt-5 sm:mt-6">
                                <summary className="touch-target flex h-12 cursor-pointer list-none items-center justify-center border border-border-strong text-[14px] font-semibold sm:inline-flex sm:h-auto sm:border-0 sm:text-[14px]" style={{ color: accent }}>{t('agePosition')} ▾</summary>
                                <div className="mt-3"><GroupMembersTable groupName={name} linhas={linhas} /></div>
                            </details>
                        )}
                    </div>
                </section>
            )}
        </>
    )
}
