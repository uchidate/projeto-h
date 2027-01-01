import Link from '@/components/i18n/LocalizedLink'
import { SERIF, type T } from './comum'

export function ContinueExplorando({ t }: { t: T }) {
    return (
        <section className="border-t border-border bg-surface/60 py-9 sm:py-11" data-bloco="lista-explorar">
            <div className="page-wrap">
                <h2 className={`${SERIF} text-[26px] font-semibold leading-tight sm:text-[34px]`}>{t('keepExploring')}</h2>
                <ul className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4">
                    {[[t('linkGroups'), '/groups'], [t('linkAgencies'), '/agencies'], [t('linkBirthdays'), '/artists/birthdays']].map(([nome, href], i) => (
                        <li key={href}>
                            <Link href={href} data-posicao={i + 1} className={`block border border-border px-[18px] py-5 hover:border-accent/60 sm:px-6 sm:py-7 ${SERIF} text-[22px] sm:text-[26px]`}>{nome} →</Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
