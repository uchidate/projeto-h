'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import Link from '@/components/i18n/LocalizedLink'
import { getServerConsent, recusouConsentimento, subscribeConsent } from '@/lib/consent'
import { assinarRecentes, esquecer, interpretarRecentes, lerRecentesCru, limparRecentes, paraContinuar, pelaMetade, tipoDe, type Recente, type Tipo } from '@/lib/artists/recentes'
import { CHAVE_RETOMAR } from '@/lib/artists/retomar'
import { assinarMarcas, marcas, marcasNoServidor } from '@/lib/obras/marcadas'

const ROTA: Record<Tipo, string> = { artista: 'artists', grupo: 'groups', producao: 'productions', artigo: 'blog' }
const NO_MAXIMO = 8

const href = (r: Recente) => `/${ROTA[tipoDe(r)]}/${r.slug}`

function haQuanto(em: number, locale: string, agora: number): string {
    const f = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
    const minutos = Math.floor((agora - em) / 60_000)
    // "agora", em vez de "este minuto".
    if (minutos < 2) return f.format(0, 'second')
    if (minutos < 60) return f.format(-minutos, 'minute')
    return minutos < 1440 ? f.format(-Math.floor(minutos / 60), 'hour') : f.format(-Math.floor(minutos / 1440), 'day')
}

function retomar(r: Recente) {
    if (!pelaMetade(r)) return
    try { window.sessionStorage.setItem(CHAVE_RETOMAR, r.slug) } catch { /* abre do começo */ }
}

interface Props {
    /** Mostra só este tipo (página de séries). */
    apenas?: Exclude<Tipo, 'artista'>
    /** O assunto da página: põe um item dele na frente quando não há leitura pela metade. */
    preferido?: Tipo
    /** Dentro de um container que já tem as margens da página. */
    semMargem?: boolean
}

/**
 * Uma linha com o item mais útil para retomar; os outros abrem num toque. Não aparece para quem nunca
 * abriu nada.
 */
export function ContinueDeOndeParou({ apenas, preferido, semMargem = false }: Props) {
    const t = useTranslations('client.continuar')
    const locale = useLocale()
    // No servidor e na hidratação o snapshot é vazio: a linha só aparece depois, sem descompasso de HTML.
    const cru = useSyncExternalStore(assinarRecentes, lerRecentesCru, () => '')
    const marcadas = useSyncExternalStore(assinarMarcas, marcas, marcasNoServidor)
    // Quem recusa o consentimento não vê a linha e tem o histórico já guardado apagado (nunca no servidor: snapshot falso).
    const recusou = useSyncExternalStore(subscribeConsent, recusouConsentimento, () => getServerConsent() !== null)
    useEffect(() => { if (recusou) limparRecentes() }, [recusou])
    const [aberto, setAberto] = useState(false)
    const [agora] = useState(() => Date.now())

    const todos = useMemo(
        () => (recusou ? [] : paraContinuar(interpretarRecentes(cru).filter(r => !apenas || r.tipo === apenas), preferido ?? apenas).slice(0, NO_MAXIMO)),
        [cru, recusou, apenas, preferido],
    )
    if (todos.length === 0) return null
    const [primeiro, ...resto] = todos

    const detalhe = (r: Recente) => {
        const marca = r.tipo === 'producao' ? marcadas[r.slug] : undefined
        if (marca) return t(marca === 'vi' ? 'jaVi' : 'queroVer')
        if (pelaMetade(r)) return t('lido', { p: r.lido! })
        if (r.em) return haQuanto(r.em, locale, agora)
        return r.papel && (!r.idioma || r.idioma === locale) ? r.papel : ''
    }

    const linha = (r: Recente, posicao: number) => (
        <Link href={href(r)} onClick={() => retomar(r)} data-posicao={posicao} className="group flex min-h-11 min-w-0 flex-1 items-center gap-2.5">
            <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-surface">
                {r.foto && <Image src={r.foto} alt="" fill sizes="32px" className="object-cover object-top" />}
            </span>
            <span className="min-w-0 truncate text-[13px] font-semibold group-hover:text-accent">{r.nome}</span>
            <span className={`shrink-0 text-[11.5px] ${pelaMetade(r) ? 'font-semibold text-accent' : 'text-muted'}`}>{detalhe(r)}</span>
        </Link>
    )
    const tirar = (r: Recente) => (
        <button type="button" onClick={() => esquecer(r)} aria-label={t('remover', { nome: r.nome })} className="h-11 w-9 shrink-0 text-[15px] text-muted hover:text-foreground">×</button>
    )

    return (
        <section aria-label={t('titulo')} data-bloco="lista-continue" className={`min-w-0 ${semMargem ? '' : 'page-wrap pt-3'}`}>
            <div className="border-b border-border">
                <div className="flex items-center gap-3">
                    <span className="hidden shrink-0 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-muted sm:block">{t('titulo')}</span>
                    <span aria-hidden className="shrink-0 text-[15px] text-muted sm:hidden">↺</span>
                    {linha(primeiro, 1)}
                    {resto.length > 0 && (
                        <button type="button" aria-expanded={aberto} aria-label={aberto ? t('menos') : t('mais', { n: resto.length })} onClick={() => setAberto(!aberto)}
                            className="h-11 shrink-0 px-2 text-[12px] font-bold text-muted hover:text-foreground">
                            {aberto ? '▴' : `+${resto.length} ▾`}
                        </button>
                    )}
                    {(aberto || resto.length === 0) && tirar(primeiro)}
                </div>
                {aberto && resto.length > 0 && (
                    <div className="border-t border-border pb-1">
                        <ul className="grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
                            {resto.map((r, i) => (
                                <li key={`${tipoDe(r)}:${r.slug}`} className="flex min-w-0 items-center">
                                    {linha(r, i + 2)}
                                    {tirar(r)}
                                </li>
                            ))}
                        </ul>
                        <button type="button" onClick={limparRecentes} className="touch-target text-[12px] text-muted underline hover:text-foreground">{t('limpar')}</button>
                    </div>
                )}
            </div>
        </section>
    )
}
