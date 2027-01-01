'use client'

import Link from '@/components/i18n/LocalizedLink'
import { useEffect, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import type { Locale } from '@/lib/i18n/config'

interface Artigo { slug: string; titulo: string; foto: string | null; data: string }
interface DataProxima { tipo: 'estreia' | 'aniversario'; quem: string; dia: string; dias: number; anos: number }

/** Últimos artigos e próximas datas da torcida. Cada bloco some sozinho se não houver dado ou se a consulta falhar. */
export function Novidades({ torcidaSlug, ink }: { torcidaSlug: string; ink: string }) {
    const t = useTranslations('client.fandoms')
    const locale = useLocale() as Locale
    const [artigos, setArtigos] = useState<Artigo[]>([])
    const [datas, setDatas] = useState<DataProxima[]>([])
    useEffect(() => {
        let vivo = true
        fetch(`/api/fandoms/novidades?torcida=${encodeURIComponent(torcidaSlug)}&lang=${locale}`)
            .then(r => (r.ok ? r.json() : { artigos: [], datas: [] }))
            .then(d => {
                if (!vivo) return
                if (Array.isArray(d.artigos)) setArtigos(d.artigos.slice(0, 2))
                if (Array.isArray(d.datas)) setDatas(d.datas.slice(0, 2))
            })
            .catch(() => {})
        return () => { vivo = false }
    }, [torcidaSlug, locale])
    if (artigos.length === 0 && datas.length === 0) return null
    const quando = (d: DataProxima) => (d.dias === 0 ? t('whenToday') : d.dias === 1 ? t('whenTomorrow') : t('whenInDays', { days: d.dias }))
    // O servidor manda o dia como dd/mm; fora do português isso leria-se mm/dd, então vira "5 Jul".
    const diaLegivel = (dia: string) => {
        const m = /^(\d{2})\/(\d{2})$/.exec(dia)
        return m && locale !== 'pt' ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(Date.UTC(2000, Number(m[2]) - 1, Number(m[1]))) : dia
    }
    return (
        <div className="space-y-4">
            {datas.length > 0 && (
                <div className="border-t-2 pt-4" style={{ borderColor: `${ink}55` }}>
                    <p className="text-[12px] font-black uppercase tracking-[0.1em]">{t('nextDates')}</p>
                    <ul className="mt-2 space-y-1.5">
                        {datas.map(d => (
                            <li key={`${d.tipo}-${d.quem}`} className="text-[15px] font-bold leading-snug">
                                {d.tipo === 'estreia' ? t('debutAnniv', { who: d.quem, years: d.anos }) : t('birthday', { who: d.quem, years: d.anos })}
                                <span className="font-medium opacity-80"> · {diaLegivel(d.dia)}, {quando(d)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {artigos.length > 0 && (
                <div className="border-t-2 pt-4" style={{ borderColor: `${ink}55` }}>
                    <p className="text-[12px] font-black uppercase tracking-[0.1em]">{t('news')}</p>
                    <ul className="mt-2 space-y-2">
                        {artigos.map(a => (
                            <li key={a.slug}>
                                <Link href={`/blog/${a.slug}`} className="block text-[15px] font-bold leading-snug underline-offset-2 hover:underline">{a.titulo}</Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}
