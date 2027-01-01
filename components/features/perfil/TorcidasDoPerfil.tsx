import Link from '@/components/i18n/LocalizedLink'
import { tinta, contorno } from '@/lib/fandoms/cor'
import type { TorcidaDoPerfil } from '@/components/features/PerfilClient'
import type { TPerfil } from './comum'

export function TorcidasDoPerfil({ torcidas, t }: { torcidas: TorcidaDoPerfil[]; t: TPerfil }) {
    return (
        <section className="bg-[#15102b] p-6 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="font-[family-name:var(--font-playfair)] text-[22px] font-extrabold text-white">{t('fandomsTitle')}</h2>
                <Link href="/fandoms" className="text-[12px] font-bold text-[#c9c2ee] underline underline-offset-2 hover:text-white">{t('fandomsManage')}</Link>
            </div>
            {torcidas.length > 0 ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {torcidas.map(f => {
                        const ink = tinta(f.cor)
                        return (
                            <Link key={f.slug} href={`/fandoms/${f.slug}`} className={`block p-4 transition-transform hover:-translate-y-0.5 ${contorno(f.cor)}`} style={{ background: f.cor, color: ink }}>
                                <p className="text-[11px] font-black uppercase tracking-[0.08em]">{f.grupo}</p>
                                <p className="mt-1 font-[family-name:var(--font-playfair)] text-[26px] font-extrabold leading-none">{f.nome}</p>
                            </Link>
                        )
                    })}
                </div>
            ) : (
                <p className="mt-4 text-[13px] leading-relaxed text-[#c9c2ee]">
                    {t('fandomsEmptyA')} <Link href="/fandoms" className="font-bold text-white underline">{t('fandomsEmptyLink')}</Link> {t('fandomsEmptyB')}
                </p>
            )}
        </section>
    )
}
