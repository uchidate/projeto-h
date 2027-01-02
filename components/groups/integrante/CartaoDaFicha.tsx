import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { stripHtml, imagemDe } from '@/lib/utils'
import type { WPArtist } from '@/lib/wordpress/types'
import { comDestaque } from '@/lib/ui/corDeDestaque'

/** Cartão do integrante na seção "Integrantes" da ficha do grupo: foto grande, nome, hangul e posição · idade na cor do grupo.
 *  O botão "ver rápido" fica fora do link (o toque na foto continua indo à ficha) e vem como `acao`. */
export function CartaoDaFicha({ membro, accent, meta, acao }: { membro: WPArtist; accent: string; meta: string; acao?: React.ReactNode }) {
    const foto = imagemDe(membro)
    const nome = stripHtml(membro.title?.rendered ?? '')
    return (
        <li className="relative" style={comDestaque(accent)}>
            {acao}
            <Link href={`/artists/${membro.slug}`} className="group block">
                <span className="relative block aspect-3/4 md:aspect-4/5 overflow-hidden bg-surface shadow-[0_18px_44px_rgba(0,0,0,.55)]">
                    {foto && <Image src={foto.src} alt={foto.alt || nome} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />}
                </span>
                <span className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="truncate text-sz-16 font-bold sm:text-sz-17">{nome}</span>
                    {membro.acf?.name_hangul && <span className="hidden shrink-0 text-sz-13 text-muted sm:inline">{membro.acf.name_hangul}</span>}
                </span>
                {meta && <span className="mt-1 block font-mono text-sz-10 uppercase tracking-[0.06em] sm:text-sz-11 text-(--ac)">{meta}</span>}
            </Link>
        </li>
    )
}
