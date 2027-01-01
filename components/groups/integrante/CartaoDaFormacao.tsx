import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { getWPImage, stripHtml } from '@/lib/utils'
import type { WPArtist } from '@/lib/wordpress/types'

/** Cartão do integrante na "Formação" da ficha: foto, nome e a situação (ativo ou ex), com o ex esmaecido. */
export function CartaoDaFormacao({ membro, ex, accent, rotulo }: { membro: WPArtist; ex: boolean; accent: string; rotulo: string }) {
    const foto = getWPImage(membro._embedded, membro.featured_image_url)
    const nome = stripHtml(membro.title?.rendered ?? '')
    return (
        <li className={ex ? 'opacity-60' : undefined}>
            <Link href={`/artists/${membro.slug}`} className="block">
                <span className="relative block aspect-3/4 overflow-hidden bg-surface">{foto && <Image src={foto.src} alt={foto.alt || nome} fill sizes="(max-width: 640px) 50vw, 20vw" className="object-cover object-top" />}</span>
                <span className="mt-2.5 block truncate text-[15px] font-bold">{nome}</span>
                <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: ex ? 'var(--muted)' : accent }}>{rotulo}</span>
            </Link>
        </li>
    )
}
