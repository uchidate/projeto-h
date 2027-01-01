'use client'

import Link from '@/components/i18n/LocalizedLink'
import { useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { useLocale, useTranslations } from 'next-intl'
import { href } from '@/lib/i18n/routes'
import type { Locale } from '@/lib/i18n/config'
import { useTorcidasEscolhidas } from '@/components/fandoms/espaco/useTorcidasEscolhidas'
import { CartaoDaMinhaTorcida } from '@/components/fandoms/espaco/CartaoDaMinhaTorcida'
import { CartaoDestaque } from '@/components/fandoms/espaco/CartaoDestaque'
import { CartaoDaGrade } from '@/components/fandoms/espaco/CartaoDaGrade'
import type { CartaoTorcida } from '@/components/fandoms/espaco/tipos'

export type { CartaoTorcida } from '@/components/fandoms/espaco/tipos'
export { BotaoTorcida } from '@/components/fandoms/espaco/BotaoTorcida'

// Torcidas para quem ainda não escolheu nenhuma: as mais conhecidas, se existirem na lista.
const DESTAQUES = ['ARMY', 'BLINK', 'ONCE', 'STAY']
const MAX_EXIBIDAS = 6

/** Espaço do fã: escolher a(s) torcida(s), um painel só delas e o catálogo completo em cartões coloridos. */
export function EspacoDoFa({ cartoes, busca }: { cartoes: CartaoTorcida[]; busca?: string }) {
    const t = useTranslations('client.fandoms')
    const locale = useLocale() as Locale
    const { data: session } = useSession()
    const { idsEscolhidos, alternar } = useTorcidasEscolhidas()
    const escolhidas = useMemo(() => cartoes.filter(c => c.grupoId != null && idsEscolhidos.includes(c.grupoId)).map(c => c.slug), [cartoes, idsEscolhidos])
    const porSlug = useMemo(() => new Map(cartoes.map(c => [c.slug, c])), [cartoes])
    const minhas = escolhidas.map(s => porSlug.get(s)).filter((c): c is CartaoTorcida => !!c).slice(0, MAX_EXIBIDAS)
    const destaques = useMemo(() => DESTAQUES.map(n => cartoes.find(c => c.nome.toUpperCase() === n)).filter((c): c is CartaoTorcida => !!c), [cartoes])
    const resto = cartoes.filter(c => !escolhidas.includes(c.slug))

    return (
        <div>
            {minhas.length > 0 && (
                <section aria-labelledby="minhas-titulo" className="mb-12">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <h2 id="minhas-titulo" className="font-[family-name:var(--font-playfair)] text-[28px] font-extrabold sm:text-[34px]">{t('yours')}</h2>
                        {session?.user && (
                            <Link href="/perfil" className="text-[13px] font-black underline underline-offset-2">{t('seeProfile')}</Link>
                        )}
                    </div>
                    <div className="mt-5 grid gap-5 md:grid-cols-2">
                        {minhas.map(c => <CartaoDaMinhaTorcida key={c.slug} c={c} onRemover={alternar} t={t} />)}
                    </div>
                    {!session?.user && (
                        <p className="mt-3 text-[12px] text-muted">
                            <Link href={`/entrar?callbackUrl=${encodeURIComponent(href('fandoms', undefined, locale))}`} className="font-bold underline">{t('loginLink')}</Link>{t('loginPost')}
                        </p>
                    )}
                </section>
            )}

            {minhas.length === 0 && destaques.length > 0 && !busca && (
                <section aria-labelledby="comece-titulo" className="mb-12">
                    <h2 id="comece-titulo" className="font-[family-name:var(--font-playfair)] text-[28px] font-extrabold sm:text-[34px]">{t('startHere')}</h2>
                    <div className="mt-5 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
                        {destaques.map(c => <CartaoDestaque key={c.slug} c={c} marcada={c.grupoId != null && idsEscolhidos.includes(c.grupoId)} onAlternar={alternar} t={t} />)}
                    </div>
                </section>
            )}

            <section aria-labelledby="todas-titulo">
                <h2 id="todas-titulo" className="font-[family-name:var(--font-playfair)] text-[28px] font-extrabold sm:text-[34px]">{minhas.length > 0 ? t('discover') : t('all')}</h2>
                <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {resto.map(c => <CartaoDaGrade key={c.slug} c={c} marcada={c.grupoId != null && idsEscolhidos.includes(c.grupoId)} onAlternar={alternar} t={t} />)}
                </div>
            </section>
        </div>
    )
}
