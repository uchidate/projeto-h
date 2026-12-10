/* eslint-disable @next/next/no-img-element -- quadro já otimizado, o mesmo que o especial usa */
import Link from '@/components/i18n/LocalizedLink'
import { listarEspeciais } from '@/lib/movimento/receitas'

/** Na home: os especiais por assunto, em cartões grandes. Some quando não há nenhum. */
export async function FaixaDeEspeciais() {
    const temas = (await listarEspeciais()).filter(i => i.tipo === 'tema').reverse().slice(0, 6)
    if (!temas.length) return null
    return (
        <section data-bloco="home-especiais" aria-label="Especiais" className="border border-border bg-[#0b0908] py-4 text-white">
            <p className="px-4 font-mono text-[11px] font-black uppercase tracking-[0.14em] text-[#ff9dbd]">Especiais para ver rolando</p>
            <ul className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 [scrollbar-width:none]">
                {temas.map(t => (
                    <li key={t.slug} className={`shrink-0 snap-start ${temas.length === 1 ? 'w-full' : 'w-[78%] sm:w-[46%] lg:w-[32%]'}`}>
                        <Link href={`/especiais/${t.slug}`} prefetch={false} className="group relative block aspect-[16/10] overflow-hidden rounded-xl">
                            <img src={t.capa} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none" />
                            <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/20 to-transparent p-4">
                                <span className="font-serif text-[24px] font-bold leading-tight">{t.nome}</span>
                                <span className="mt-1 text-[12px] font-bold text-[#ff9dbd]">Ver agora ▶</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
