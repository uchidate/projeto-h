import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import type { WPGroup } from '@/lib/wordpress/types'
import { getWPImage, getYear, stripHtml } from '@/lib/utils'

/** Tema e textos do cartão em linha (página da torcida): fundo e tinta da torcida, mais o convite para abrir a ficha. */
export interface TemaEmLinha {
    cor: string
    tinta: string
    ver: string
    fotoAlt: (nome: string) => string
    desde: (ano: number) => string
    encerrado: string
}

/** Variante em linha do `GroupTile`: foto pequena ao lado do nome, hangul, "desde {ano}" e um botão "ver ficha", na cor da torcida. */
export function CartaoEmLinha({ group, tema }: { group: WPGroup; tema: TemaEmLinha }) {
    const img = getWPImage(group._embedded, group.featured_image_url)
    const name = stripHtml(group.title.rendered)
    const acf = group.acf ?? {}
    const ano = getYear(acf.debut_date)
    const ativo = acf.active !== false
    return (
        <Link href={`/groups/${group.slug}`}
            className="group flex items-center gap-4 p-4 transition-transform hover:-translate-y-0.5 shadow-[5px_5px_0_#15102b] dark:shadow-[5px_5px_0_#000]"
            style={{ background: tema.cor, color: tema.tinta }}>
            <span className="relative h-[84px] w-[84px] shrink-0 overflow-hidden bg-[#15102b]">
                {img && <Image src={img.src} alt={tema.fotoAlt(name)} fill sizes="84px" className={`object-cover object-top ${ativo ? '' : 'grayscale'}`} />}
            </span>
            <span className="min-w-0">
                <span className="block truncate text-[22px] font-black leading-tight">{name}</span>
                {acf.name_hangul && <span className="block truncate text-[13px] font-bold opacity-80">{acf.name_hangul}</span>}
                <span className="mt-1 block text-[12px] font-bold">{ano ? tema.desde(ano) : ''}{!ativo ? tema.encerrado : ''}</span>
                <span className="mt-2 inline-block bg-[#15102b] px-2.5 py-1 text-[11px] font-black text-white">{tema.ver}</span>
            </span>
        </Link>
    )
}
