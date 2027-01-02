import Link from '@/components/i18n/LocalizedLink'
import { Search } from 'lucide-react'
import { MobileMais } from '@/components/layout/nav/MobileMais'
import { BrandMark } from '@/components/ui/BrandMark'
import { BrandDot } from '@/components/ui/BrandDot'
import { UserMenu } from '@/components/ui/UserMenu'
import { SITE_NAME } from '@/lib/constants/site'
import type { ItemDoMenu, T } from './comum'

interface Props {
    homeHref: string
    abas: ItemDoMenu[]
    linksDoMais: ItemDoMenu[]
    foraDasAbas: boolean
    isActive: (href: string) => boolean
    onOpenSearch: () => void
    t: T
}

/** Mobile: logo, busca como ícone e conta; abaixo, abas em pílulas e "Mais". */
export function CabecalhoMobile({ homeHref, abas, linksDoMais, foraDasAbas, isActive, onOpenSearch, t }: Props) {
    return (
        <div className="lg:hidden">
            <div className="flex h-14 items-center gap-2 pl-4 pr-2">
                <Link href={homeHref} className="flex shrink-0 items-center gap-1.5 text-foreground" aria-label={t('nav.home', { site: SITE_NAME })}>
                    <BrandMark size={30} />
                    <span className="text-[19px] font-black tracking-[-0.035em]">{SITE_NAME}<BrandDot /></span>
                </Link>
                <button
                    type="button"
                    onClick={onOpenSearch}
                    className="touch-target ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface"
                    aria-label={t('nav.search')}
                >
                    <Search className="h-5 w-5" />
                </button>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center"><UserMenu /></div>
            </div>

            <nav aria-label={t('nav.mainNav')} className="grid h-11 grid-cols-5 border-b border-border">
                {abas.map(({ label, href }) => (
                    <Link
                        key={href}
                        href={href}
                        aria-current={isActive(href) ? 'page' : undefined}
                        className={`flex min-w-0 items-center justify-center border-b-2 px-0.5 text-[12px] tracking-[-0.01em] transition-colors min-[360px]:text-[13px] ${isActive(href) ? 'border-accent-a11y font-extrabold text-accent-a11y' : 'border-transparent font-semibold text-foreground hover:text-accent'}`}
                    >
                        <span className="truncate">{label}</span>
                    </Link>
                ))}
                <MobileMais links={linksDoMais} destacado={foraDasAbas} />
            </nav>
        </div>
    )
}
