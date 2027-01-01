import Link from '@/components/i18n/LocalizedLink'
import type { ItemDoMenu } from './comum'

interface Props {
    linksEsquerda: ItemDoMenu[]
    linksDireita: ItemDoMenu[]
    isActive: (href: string) => boolean
}

function LinkDoMenu({ link, isActive }: { link: ItemDoMenu; isActive: (href: string) => boolean }) {
    return (
        <Link
            href={link.href}
            aria-current={isActive(link.href) ? 'page' : undefined}
            className={`nav-link-underline flex h-full shrink-0 items-center text-[15px] font-bold tracking-[-0.02em] transition-colors ${isActive(link.href) ? 'is-active nav-link-active' : 'is-inactive nav-link-inactive'}`}
        >
            {link.label}
        </Link>
    )
}

/** Barra de links do desktop; Calendário e Quiz ficam à direita. */
export function LinksDoDesktop({ linksEsquerda, linksDireita, isActive }: Props) {
    return (
        <div className="navbar-dark-strip flex h-12 items-center border-b-2 border-foreground px-6 xl:px-10">
            <div className="flex h-full flex-1 items-center gap-3.5 overflow-x-auto xl:gap-8">
                {linksEsquerda.map((link) => <LinkDoMenu key={link.href} link={link} isActive={isActive} />)}
            </div>
            {/* Calendário e Quiz ficam à direita da barra, como no mockup */}
            <div className="ml-4 flex h-full shrink-0 items-center gap-3.5 xl:gap-8">
                {linksDireita.map((link) => <LinkDoMenu key={link.href} link={link} isActive={isActive} />)}
            </div>
        </div>
    )
}


