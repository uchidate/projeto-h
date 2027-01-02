'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { usePathname, useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import { trackRecirculacao } from '@/lib/analytics'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import { localizarCaminho } from '@/lib/i18n/localizar-caminho'
import type { NoMapa } from '@/lib/mapa/tipos'
import { comDestaque } from '@/lib/ui/corDeDestaque'

export type { NoMapa }

export interface CentroMapa {
    label: string
    img?: string | null
    /** Página da entidade; com `tipo`, habilita recentrar o mapa ao clicar num nó. */
    href?: string
    tipo?: 'artist' | 'group' | 'production'
}

interface Props {
    centro: CentroMapa
    nos: NoMapa[]
    accent: string
    ariaLabel: string
    /** Textos do controle de recentrar; `abrir` leva `{name}`. Vêm do servidor: o cliente só recebe o namespace `client`. */
    textos: { voltar: string; abrir: string }
}

/** Anel de dentro em ângulos iguais; cada nó de fora cai no vão entre dois de dentro, para não colidir. */
function posicionar(nos: NoMapa[]) {
    const fora = (n: NoMapa) => (n.anel ?? (n.tipo === 'obra' ? 'fora' : 'dentro')) === 'fora'
    const interno = nos.filter(n => !fora(n))
    const externo = nos.filter(fora)
    const passo = 360 / Math.max(interno.length, 1)
    const dentro = interno.map((n, i) => ({ n, raio: 26, graus: -90 + passo * i }))
    // Cada nó de fora fica no meio do vão entre dois de dentro, espalhados pelo anel.
    const fora2 = externo.map((n, i) => {
        const vao = Math.floor((i * interno.length) / Math.max(externo.length, 1))
        return { n, raio: 41, graus: -90 + passo * (vao + 0.5) }
    })
    return [...dentro, ...fora2]
}

/**
 * Mapa radial: a entidade no centro (artista, grupo ou produção), os vínculos mais próximos no anel
 * de dentro e os secundários no de fora. Só entram vínculos já confirmados no catálogo.
 * Posição por trigonometria (left/top em %), linhas em SVG e `cqw` para manter as proporções
 * em qualquer largura; o hover acende a linha do nó sem JavaScript.
 */
const TIPO_DO_NO: Record<NoMapa['tipo'], 'artist' | 'group' | 'production'> = { artista: 'artist', grupo: 'group', obra: 'production' }

export function MapaConexoes({ centro: centroInicial, nos: nosIniciais, accent, ariaLabel, textos }: Props) {
    const pathname = usePathname()
    const router = useRouter()
    const locale = useLocale() as Locale
    const [estado, setEstado] = useState({ centro: centroInicial, nos: nosIniciais })
    const [historico, setHistorico] = useState<typeof estado[]>([])
    const [carregando, setCarregando] = useState(false)
    const { centro, nos } = estado
    const itens = posicionar(nos).map(it => {
        const rad = (it.graus * Math.PI) / 180
        // Arredonda: Math.cos/sin diferem na última casa entre Node e navegador, e isso quebra a hidratação.
        return { ...it, x: Math.round((50 + it.raio * Math.cos(rad)) * 100) / 100, y: Math.round((50 + it.raio * Math.sin(rad)) * 100) / 100 }
    })

    async function recentrar(e: React.MouseEvent, n: NoMapa, posicao: number) {
        // Com modificador (nova aba) ou sem JS, o link segue normal.
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        // Um segundo clique durante a busca empilharia o mesmo centro duas vezes no "voltar".
        if (carregando) return
        trackRecirculacao({ bloco: 'mapa-conexoes', posicao, destino: n.href, origem: pathname })
        const slug = n.href.split('/').pop() ?? ''
        setCarregando(true)
        try {
            const idioma = locale === DEFAULT_LOCALE ? '' : `&idioma=${locale}`
            const r = await fetch(`/api/conexoes?tipo=${TIPO_DO_NO[n.tipo]}&slug=${encodeURIComponent(slug)}${idioma}`)
            if (!r.ok) throw new Error(String(r.status))
            const d = (await r.json()) as { centro: CentroMapa; nos: NoMapa[] }
            if (d.nos.length < 2) throw new Error('vazio')
            setHistorico(h => [...h, estado])
            setEstado({ centro: d.centro, nos: d.nos })
        } catch {
            router.push(localizarCaminho(n.href, locale))
        } finally {
            setCarregando(false)
        }
    }

    return (
        <div>
            <nav aria-label={ariaLabel} data-bloco="mapa-conexoes" aria-busy={carregando}
                className={`relative mx-auto aspect-square w-full max-w-[720px] transition-opacity [container-type:inline-size] ${carregando ? 'opacity-60' : ''}`}>
                {/* key força a animação de entrada a repetir a cada novo centro */}
                <div key={centro.href ?? centro.label} className="absolute inset-0">
                    {itens.map(({ n, x, y }, i) => (
                        <div key={`${n.tipo}-${n.href}`} className="group/no pointer-events-none absolute inset-0"
                            style={{ ['--atraso' as string]: `${i * 90}ms` }}>
                            <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
                                <line x1="50" y1="50" x2={x} y2={y} pathLength={1} vectorEffect="non-scaling-stroke"
                                    className="mapa-linha stroke-border transition-colors group-hover/no:stroke-[var(--cor-mapa)]"
                                    strokeWidth="1" style={{ ['--cor-mapa' as string]: accent }} />
                            </svg>
                            <Link href={n.href} onClick={e => recentrar(e, n, i + 1)}
                                className="mapa-no pointer-events-auto absolute block -translate-x-1/2 -translate-y-1/2 outline-offset-4"
                                style={{ left: `${x}%`, top: `${y}%` }}>
                                <span className={`relative flex items-center justify-center overflow-hidden bg-surface text-[3.4cqw] font-bold transition-transform duration-200 group-hover/no:scale-110 ${n.tipo === 'obra' ? 'h-[12cqw] w-[8.5cqw]' : 'h-[10cqw] w-[10cqw] rounded-full border-2'}`}
                                    style={n.tipo === 'obra'
                                        ? { boxShadow: `0.8cqw 0.8cqw 0 ${accent}, 0 1.2cqw 3cqw rgba(0,0,0,.45)` }
                                        : { borderColor: n.tipo === 'grupo' ? accent : 'var(--color-border)', boxShadow: n.tipo === 'grupo' ? `0 0 0 0.7cqw color-mix(in srgb, ${accent} 22%, transparent)` : undefined }}>
                                    {n.img
                                        ? <Image src={n.img} alt="" fill sizes="96px" className="object-cover object-top" />
                                        : n.label.charAt(0)}
                                </span>
                                <span className={`absolute left-1/2 top-full line-clamp-2 w-[18cqw] -translate-x-1/2 text-center leading-tight transition-colors ${
                                    n.tipo === 'obra'
                                        ? "mt-[1.6cqw] font-[family-name:var(--font-playfair)] text-[2.8cqw] font-bold italic text-foreground sm:text-[2.1cqw]"
                                        : n.tipo === 'grupo'
                                            ? 'mx-auto mt-[0.8cqw] w-fit max-w-[18cqw] bg-accent px-[1cqw] py-[0.3cqw] font-mono text-[2.1cqw] font-black uppercase tracking-[0.06em] text-[#0d0b0f] sm:text-[1.6cqw]'
                                            : 'mt-1 text-[2.5cqw] font-semibold text-muted group-hover/no:text-foreground sm:text-[1.9cqw]'
                                }`}>
                                    {n.label}
                                </span>
                            </Link>
                        </div>
                    ))}
                    <div className="absolute left-1/2 top-1/2 flex w-[22cqw] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center">
                        <span className="relative block h-[17cqw] w-[17cqw] overflow-hidden rounded-full border-[3px] bg-surface" style={{ borderColor: accent, boxShadow: `0 0 0 1.4cqw color-mix(in srgb, ${accent} 18%, transparent), 0 2cqw 6cqw rgba(0,0,0,.5)` }}>
                            {centro.img && <Image src={centro.img} alt="" fill sizes="160px" className="object-cover object-top" />}
                        </span>
                        <span className="mt-[1cqw] font-[family-name:var(--font-playfair)] text-[3.6cqw] font-bold leading-tight text-foreground sm:text-[2.8cqw]">{centro.label}</span>
                    </div>
                </div>
            </nav>
            {historico.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-sz-13">
                    <button type="button" disabled={carregando} onClick={() => { const h = historico[historico.length - 1]; setEstado(h); setHistorico(historico.slice(0, -1)) }}
                        className="touch-target border border-border px-4 py-2 font-semibold text-muted hover:border-accent hover:text-accent">
                        {textos.voltar}
                    </button>
                    {centro.href && (
                        <Link href={centro.href}
                            onClick={() => trackRecirculacao({ bloco: 'mapa-conexoes-abrir', posicao: historico.length, destino: centro.href ?? '', origem: pathname })}
                            className="touch-target border px-4 py-2 font-semibold text-foreground hover:text-accent border-(--ac)" style={comDestaque(accent)}>
                            {textos.abrir.replace('{name}', centro.label)}
                        </Link>
                    )}
                </div>
            )}
        </div>
    )
}
