'use client'

import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { TrailerModal } from '@/components/ui/TrailerModal'
import { enderecoDoPlayer } from '@/lib/artists/emMusica'
import type { Faixa, ItemDaLinha } from '@/lib/artists/linhaUnica'
import type { MarcaMusica } from '@/lib/musica/marcadas'
import type { Marca } from '@/lib/obras/marcadas'
import { intlLocale } from '@/lib/i18n/format'
import type { Locale } from '@/lib/i18n/config'
import { BOTAO, COR, NOME_DO_TIPO } from './comum'

type T = ReturnType<typeof useTranslations<'client.linha'>>

interface Props {
    item: ItemDaLinha
    t: T
    locale: Locale
    accent: string
    nome: (f: Faixa) => string
    tocando: string
    setTocando: (id: string) => void
    musicasMarcadas: Readonly<Record<MarcaMusica, readonly string[]>>
    obrasMarcadas: Record<string, Marca | undefined>
    marcarMusica: (id: string, marca: MarcaMusica) => void
    marcarObra: (slug: string, marca: Marca) => void
}

export function CartaoDaLinha({ item, t, locale, accent, nome, tocando, setTocando, musicasMarcadas, obrasMarcadas, marcarMusica, marcarObra }: Props) {
    const marcar = (rotulo: string, nomeDoItem: string, ligado: boolean, onClick: () => void) => (
        <button type="button" aria-pressed={ligado} aria-label={`${rotulo}: ${nomeDoItem}`} title={rotulo} onClick={onClick}
            className={`${BOTAO} ${ligado ? 'text-white' : 'border-border-strong text-muted'}`} style={ligado ? { background: accent, borderColor: accent } : undefined}>
            ✓<span className="hidden sm:inline">{rotulo}</span>
        </button>
    )
    const segundo = (simbolo: string, rotulo: string, nomeDoItem: string, ligado: boolean, onClick: () => void) => (
        <button type="button" aria-pressed={ligado} aria-label={`${rotulo}: ${nomeDoItem}`} title={rotulo} onClick={onClick}
            className={`${BOTAO} ${ligado ? '' : 'border-border text-muted'}`} style={ligado ? { borderColor: accent, color: accent } : undefined}>{simbolo}</button>
    )

    const rotuloDaFaixa = <strong style={{ color: COR[item.faixa] }}>{nome(item.faixa)}</strong>
    const caixa = 'min-w-0 rounded-xl border-b-[3px] bg-surface p-2 shadow-lg shadow-black/10'
    if (item.musica) {
        const m = item.musica
        const player = enderecoDoPlayer(m.spotifyUrl)
        const aberto = tocando === m.id
        const capa = (
            <>
                {m.coverUrl && <Image src={m.coverUrl} alt="" fill sizes="68px" className="object-cover" unoptimized />}
                <span aria-hidden className="absolute inset-0 m-auto flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[9px] text-black">{aberto ? '■' : '▶'}</span>
            </>
        )
        return (
            <div className={caixa} style={{ borderBottomColor: COR[item.faixa] }}>
                <div className="flex items-center gap-2.5">
                    {player ? (
                        <button type="button" onClick={() => setTocando(aberto ? '' : m.id)} aria-expanded={aberto} aria-label={t('ouvir', { titulo: m.title })} className="relative h-[52px] w-[52px] rounded-lg sm:h-[68px] sm:w-[68px] shrink-0 overflow-hidden bg-border">{capa}</button>
                    ) : (
                        <a href={m.spotifyUrl} target="_blank" rel="noopener noreferrer" aria-label={t('ouvir', { titulo: m.title })} className="relative h-[52px] w-[52px] rounded-lg sm:h-[68px] sm:w-[68px] shrink-0 overflow-hidden bg-border">{capa}</a>
                    )}
                    <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-[13.5px] font-bold leading-snug">{m.title}</p>
                        <p className="text-[12px] text-muted">{rotuloDaFaixa} · {t(`tipo.${NOME_DO_TIPO[m.type]}`)}</p>
                        {m.articleHref && <Link href={m.articleHref} className="text-[12px] font-bold underline underline-offset-2">{t('artigo')}</Link>}
                    </div>
                    {marcar(t('jaOuvi'), m.title, musicasMarcadas.ouvi.includes(m.id), () => marcarMusica(m.id, 'ouvi'))}
                    {segundo('♥', t('favorita'), m.title, musicasMarcadas.favorita.includes(m.id), () => marcarMusica(m.id, 'favorita'))}
                </div>
                {aberto && player && (
                    <iframe src={player} title={m.title} height={m.type === 'SINGLE' ? 152 : 352} loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" className="mt-2 w-full border-0" />
                )}
            </div>
        )
    }
    const o = item.obra
    return (
        <div className={caixa} style={{ borderBottomColor: COR[item.faixa] }}>
            <div className="flex items-center gap-2.5">
                <Link href={`/productions/${o.slug}`} tabIndex={-1} aria-hidden className="relative h-[72px] w-[52px] rounded-lg sm:h-[88px] sm:w-[62px] shrink-0 overflow-hidden bg-border">
                    {o.capa && <Image src={o.capa} alt="" fill sizes="68px" className="object-cover" />}
                </Link>
                <div className="min-w-0 flex-1">
                    <Link href={`/productions/${o.slug}`} className="line-clamp-2 text-[13.5px] font-bold leading-snug hover:underline">{o.titulo}</Link>
                    <p className="text-[12px] text-muted">
                        {rotuloDaFaixa} · {t(`tipo.${o.tipo}`)}
                        {o.nota > 0 && ` · ★ ${new Intl.NumberFormat(intlLocale(locale), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(o.nota)}`}
                    </p>
                    {o.trailer && <TrailerModal url={o.trailer} titulo={o.titulo} rotulo={t('trailer')} fechar={t('fecharTrailer')} className="inline-flex min-h-7 items-center text-[12px] font-bold underline underline-offset-2" />}
                </div>
                {marcar(t('jaVi'), o.titulo, obrasMarcadas[o.slug] === 'vi', () => marcarObra(o.slug, 'vi'))}
                {segundo('＋', t('quero'), o.titulo, obrasMarcadas[o.slug] === 'quero', () => marcarObra(o.slug, 'quero'))}
            </div>
        </div>
    )
}
