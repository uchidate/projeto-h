import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import type { ObraNaTela } from '@/lib/artists/naTela'

/** Visão em capas da seção "Na tela": pôster, nota, título, ano e os botões de marcar. Acima do `limite`, a obra fica escondida (já está no HTML). */
export function GradeDeCapas({ obras, limite, nota, botoes }: {
    obras: ObraNaTela[]
    limite: number
    nota: (o: ObraNaTela) => string
    botoes: (o: ObraNaTela) => ReactNode
}) {
    return (
        <ul className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
            {obras.map((o, i) => (
                <li key={o.slug} className={`min-w-0 ${i >= limite ? 'hidden' : ''}`}>
                    <Link href={`/productions/${o.slug}`} className="block">
                        <span className="relative block aspect-[2/3] overflow-hidden bg-surface">
                            {o.capa && <Image src={o.capa} alt="" fill sizes="(min-width: 1024px) 200px, 33vw" className="object-cover" />}
                            {o.nota > 0 && <span className="absolute left-1.5 top-1.5 bg-black/80 px-1.5 py-0.5 text-[12px] font-extrabold text-white">{nota(o)}</span>}
                        </span>
                        <span className="mt-1.5 line-clamp-2 min-h-[2.6em] text-[12px] font-extrabold leading-snug">{o.titulo}</span>
                        <span className="block text-[12px] text-muted">{o.ano || ''}</span>
                    </Link>
                    <div className="mt-1.5 grid gap-1.5">{botoes(o)}</div>
                </li>
            ))}
        </ul>
    )
}
