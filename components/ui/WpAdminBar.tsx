'use client'
import { LinkExterno } from '@/components/ui/LinkExterno'
import { ADMIN_EMAILS } from '@/lib/constants/identidade.mjs'

import { useSession } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FileText, Tv, Plus, Pencil, BarChart2 } from 'lucide-react'
import { useWpEdit } from '@/components/ui/WpEditContext'
import { SITE_URL, WORDPRESS_ADMIN_URL } from '@/lib/constants/site'

const ADMIN = new Set(ADMIN_EMAILS)

export function WpAdminBar() {
    const { data: session } = useSession()
    const { editUrl } = useWpEdit()
    const pathname = usePathname()

    if (!session?.user?.email || !ADMIN.has(session.user.email)) return null

    const siteKitUrl = `${WORDPRESS_ADMIN_URL}/admin.php?page=googlesitekit-dashboard&permaURL=${encodeURIComponent(SITE_URL + pathname)}`

    return (
        <div className="fixed top-0 left-0 right-0 z-9999 flex h-7 items-center gap-0 bg-[#1d2327] text-[11px] text-[#a7aaad] font-sans">
            <LinkExterno
                href={WORDPRESS_ADMIN_URL}
               
               
                className="flex h-full items-center gap-1.5 px-3 hover:bg-[#2c3338] hover:text-white transition-colors"
            >
                <LayoutDashboard size={12} />
                WP Admin
            </LinkExterno>

            <LinkExterno
                href={`${WORDPRESS_ADMIN_URL}/edit.php?post_type=post`}
               
               
                className="flex h-full items-center gap-1.5 px-3 hover:bg-[#2c3338] hover:text-white transition-colors"
            >
                <FileText size={12} />
                Posts
            </LinkExterno>

            <LinkExterno
                href={`${WORDPRESS_ADMIN_URL}/edit.php?post_type=production`}
               
               
                className="flex h-full items-center gap-1.5 px-3 hover:bg-[#2c3338] hover:text-white transition-colors"
            >
                <Tv size={12} />
                Produções
            </LinkExterno>

            <LinkExterno
                href={`${WORDPRESS_ADMIN_URL}/post-new.php`}
               
               
                className="flex h-full items-center gap-1.5 px-3 hover:bg-[#2c3338] hover:text-white transition-colors"
            >
                <Plus size={12} />
                Novo post
            </LinkExterno>

            {editUrl && (
                <LinkExterno
                    href={editUrl}
                   
                   
                    className="flex h-full items-center gap-1.5 px-3 bg-[#2c3338] text-white hover:bg-[#3c4348] transition-colors border-l border-[#3c4348]"
                >
                    <Pencil size={11} />
                    Editar no WP
                </LinkExterno>
            )}

            <LinkExterno
                href={siteKitUrl}
               
               
                className="ml-auto flex h-full items-center gap-1.5 px-3 hover:bg-[#2c3338] hover:text-white transition-colors text-[#a7aaad]"
                title="Ver desempenho desta página no Site Kit"
            >
                <BarChart2 size={12} />
                Site Kit
            </LinkExterno>

            <div className="flex h-full items-center px-3 text-[#72777c] border-l border-[#3c4348]">
                {session?.user.name}
            </div>
        </div>
    )
}
