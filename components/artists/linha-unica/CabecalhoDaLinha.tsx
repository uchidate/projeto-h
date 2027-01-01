import { useTranslations } from 'next-intl'
import type { PremioDoAno } from '@/lib/artists/emMusica'
import type { ItemDaLinha } from '@/lib/artists/linhaUnica'

type T = ReturnType<typeof useTranslations<'client.linha'>>

interface Props {
    t: T
    titulo: string
    alternativas?: string
    accent: string
    primeiro: number
    ultimo: number
    nomeDoArtista: string
    musicas: ItemDaLinha[]
    obras: ItemDaLinha[]
    premios: PremioDoAno[]
    ouvidas: number
    vistas: number
    total: number
    feitas: number
}

/** Título, contadores e a barra de progresso do fã. */
export function CabecalhoDaLinha({ t, titulo, alternativas, accent, primeiro, ultimo, nomeDoArtista, musicas, obras, premios, ouvidas, vistas, total, feitas }: Props) {
    return (
        <>
        <div className="flex flex-wrap items-end justify-between gap-4 border-t-2 pt-4" style={{ borderColor: accent }}>
            <div className="min-w-0">
                <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-muted">{t('kicker', { de: String(primeiro), ate: String(ultimo) })}</p>
                <h2 className="mt-1.5 font-[family-name:var(--font-playfair)] text-[24px] font-black leading-tight sm:text-[34px]">{titulo}</h2>
                {alternativas && <p className="mt-1 text-[12px] text-muted">{alternativas}</p>}
            </div>
            <dl className="flex gap-5 text-center text-[11px] text-muted" role="status">
                {musicas.length > 0 && <div><dd className="text-[20px] font-black text-foreground">{ouvidas}/{musicas.length}</dd><dt>{t('ouvidas')}</dt></div>}
                {obras.length > 0 && <div><dd className="text-[20px] font-black text-foreground">{vistas}/{obras.length}</dd><dt>{t('vistas')}</dt></div>}
                {premios.length > 0 && <div><dd className="text-[20px] font-black text-foreground">{premios.length}</dd><dt>{t('premios')}</dt></div>}
            </dl>
        </div>

        {total > 0 && (
            <div className="mt-4 sm:ml-auto sm:max-w-sm">
                <p className="mb-1.5 flex justify-between gap-3 text-[12px] font-bold"><span>{t('voceE', { name: nomeDoArtista })}</span><span>{t('deTotal', { feitas, total })}</span></p>
                <div aria-hidden className="h-2 overflow-hidden rounded-full bg-border">
                    <div className="h-full bg-linear-to-r from-[#8b6dff] via-[#e0257f] to-[#12a594]" style={{ width: `${(feitas / total) * 100}%` }} />
                </div>
            </div>
        )}
        </>
    )
}
