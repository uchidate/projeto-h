import Image from 'next/image'
import type { getTranslations } from 'next-intl/server'
import Link from '@/components/i18n/LocalizedLink'
import { COR_CULTURA, MONO, type Guia } from './comum'

type T = Awaited<ReturnType<typeof getTranslations<'entity.cultura101'>>>

interface Props {
    t: T
    inicio: Guia[]
    capas: Map<string, string>
    resumos: Map<string, string>
}

/** Os guias de "comece por aqui", com capa e resumo. */
export function GuiasDeInicio({ t, inicio, capas, resumos }: Props) {
    return (
            <div className="grid gap-3 sm:grid-cols-2">
                {inicio.map(g => {
                    const capa = capas.get(g.href.replace('/blog/', ''))
                    const resumo = resumos.get(g.href.replace('/blog/', ''))
                    return (
                        <Link key={g.href} href={g.href} className="group block border-2 transition-colors hover:bg-surface" style={{ borderColor: COR_CULTURA }}>
                            {capa && (
                                <span className="relative block aspect-video overflow-hidden sm:aspect-[21/9] bg-surface">
                                    <Image src={capa} alt="" fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover transition-transform group-hover:scale-[1.02]" />
                                </span>
                            )}
                            <span className="flex items-center gap-4 px-5 py-4">
                                <span className="shrink-0 text-[36px] leading-none" aria-hidden="true">{g.emoji}</span>
                                <span className="min-w-0">
                                    <span className={`block text-[10px] ${MONO}`} style={{ color: COR_CULTURA }}>{t('startHere')}</span>
                                    <span className="block font-serif text-[22px] font-medium leading-tight text-foreground group-hover:text-accent">{g.label}</span>
                                    {resumo && <span className="mt-1 line-clamp-2 block text-[13px] leading-snug text-foreground/70">{resumo}</span>}
                                </span>
                            </span>
                        </Link>
                    )
                })}
            </div>
    )
}
