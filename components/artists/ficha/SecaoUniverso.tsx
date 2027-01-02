import type { Ficha } from './modelo'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { stripHtml, imagemDe } from '@/lib/utils'
import { BOTAO, Sec, Anuncio } from './comum'
import { comDestaque } from '@/lib/ui/corDeDestaque'

export function SecaoUniverso({ f }: { f: Ficha }) {
    const { accent, grupo, membros, nomeGrupo, semAnuncio, t, temUniverso } = f
    return (
        <>
            {/* Universo: integrantes do grupo (quando há grupo) ou colegas do mesmo catálogo */}
            {temUniverso && (
                <Sec id="universo" kicker={t('universeKicker')} title={grupo ? t('insideGroup', { group: nomeGrupo ?? '' }) : t('alsoTitle')}>
                    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                        {membros.slice(0, grupo ? 11 : 3).map(r => {
                            const foto = imagemDe(r)
                            const nome = stripHtml(r.title?.rendered ?? '')
                            return (
                                <li key={r.id}>
                                    <Link href={`/artists/${r.slug}`} className="flex items-center gap-4 border border-border bg-surface p-4 hover:border-accent/60 sm:p-[18px]">
                                        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full text-sz-26 font-bold" style={{ background: `linear-gradient(135deg, ${accent}, #5a2a6a)` }}>
                                            {foto ? <Image src={foto.src} alt="" fill sizes="64px" className="object-cover object-top" /> : nome.charAt(0)}
                                        </span>
                                        <span><span className="block text-sz-16 font-bold">{nome}</span><span className="mt-1 block text-sz-13 text-muted">{t('seeProfile')}</span></span>
                                    </Link>
                                </li>
                            )
                        })}
                        {grupo && (
                            <li>
                                <Link href={`/groups/${grupo.slug}`} className="flex items-center gap-4 border p-4 hover:opacity-90 sm:p-[18px] border-(--ac)" style={comDestaque(accent)}>
                                    <span aria-hidden className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-sz-26 font-bold text-[#0d0b0f] bg-(--ac)" style={comDestaque(accent)}>{(nomeGrupo ?? '').charAt(0)}</span>
                                    <span><span className="block text-sz-16 font-bold">{nomeGrupo}</span><span className="mt-1 block text-sz-13 text-(--ac)" style={comDestaque(accent)}>{t('groupPage')}</span></span>
                                </Link>
                            </li>
                        )}
                    </ul>
                    {grupo && <Link href={`/groups/${grupo.slug}`} className={`${BOTAO} list-none border-(--ac) text-(--ac)`} style={comDestaque(accent)}>{t('exploreUniverse', { group: nomeGrupo ?? '' })}</Link>}
                </Sec>
            )}
            {!semAnuncio && temUniverso && <Anuncio placement="artist_apos_universo" />}
        </>
    )
}
