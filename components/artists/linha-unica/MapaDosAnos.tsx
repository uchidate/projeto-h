import { useTranslations } from 'next-intl'
import Image from 'next/image'
import type { PremioDoAno } from '@/lib/artists/emMusica'
import { chaveDoItem, type Faixa, type ItemDaLinha } from '@/lib/artists/linhaUnica'
import { COR } from './comum'

type T = ReturnType<typeof useTranslations<'client.linha'>>

interface Props {
    t: T
    faixas: Faixa[]
    faixaDeAnos: number[]
    itens: ItemDaLinha[]
    premios: PremioDoAno[]
    anosComAlgo: number[]
    estreiaDoGrupo: number
    primeiro: number
    ultimo: number
    nome: (f: Faixa) => string
    irPara: (ano: number) => void
}

/** O mapa de cima: uma coluna por ano, uma linha por faixa; clicar leva ao ano. */
export function MapaDosAnos({ t, faixas, faixaDeAnos, itens, premios, anosComAlgo, estreiaDoGrupo, primeiro, ultimo, nome, irPara }: Props) {
    return (
    <div className="mt-5 flex gap-1.5 rounded-2xl bg-[#17131b] px-2 pb-1 pt-2 sm:gap-2 sm:px-4">
        <div aria-hidden className="w-[62px] shrink-0 sm:w-24">
            {faixas.map(f => (
                <p key={f} className="flex h-5 items-center truncate text-[9px] font-black uppercase tracking-wider sm:h-11 sm:text-[11px]" style={{ color: COR[f] }}>{nome(f)}</p>
            ))}
        </div>
        <ol className="flex min-w-0 flex-1 gap-0.5 sm:gap-1">
            {faixaDeAnos.map(ano => {
                const doAno = itens.filter(i => i.ano === ano)
                const premiado = premios.some(p => p.ano === ano)
                return (
                    <li key={ano} className="min-w-0 flex-1">
                        <button type="button" disabled={!anosComAlgo.includes(ano)} onClick={() => irPara(ano)} aria-label={t('mapaAno', { ano: String(ano), count: doAno.length })} className="block w-full">
                            {faixas.map(f => {
                                const naFaixa = doAno.filter(i => i.faixa === f)
                                const estreia = f === 'grupo' && ano === estreiaDoGrupo
                                const cheio = naFaixa.length > 0 || estreia
                                return (
                                    <span key={f} className="flex h-5 items-center justify-center gap-0.5 overflow-hidden border-b border-white/10 sm:h-11">
                                        <span className="h-4 w-full rounded-[3px] sm:hidden" style={{ background: cheio ? COR[f] : '#2d2735' }} />
                                        {estreia && <span className="hidden h-8 w-6 items-center justify-center rounded text-white sm:flex" style={{ background: COR[f] }}>★</span>}
                                        {naFaixa.slice(0, estreia ? 1 : 2).map(i => {
                                            const src = i.musica ? i.musica.coverUrl : i.obra.capa
                                            return (
                                                <span key={chaveDoItem(i)} className="relative hidden h-8 w-6 shrink-0 overflow-hidden rounded border sm:block" style={{ borderColor: COR[f], background: COR[f] }}>
                                                    {src && <Image src={src} alt="" fill sizes="24px" unoptimized={!!i.musica} className="object-cover" />}
                                                </span>
                                            )
                                        })}
                                        {naFaixa.length > 2 && <span className="hidden text-[9px] text-white/60 xl:inline">+{naFaixa.length - 2}</span>}
                                    </span>
                                )
                            })}
                        </button>
                        <span aria-hidden className="block pt-1 text-center font-mono text-[9px] font-bold text-white/55 sm:text-[11px]">
                            {premiado && <span className="hidden sm:inline">🏆</span>}
                            <span className={ano === primeiro || ano === ultimo ? '' : faixaDeAnos.length > 12 ? 'hidden' : 'hidden sm:inline'}>{ano}</span>
                        </span>
                    </li>
                )
            })}
        </ol>
    </div>
    )
}
