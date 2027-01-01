import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { Check, ChevronRight, Share2, X } from 'lucide-react'
import type { Irmaos, SugestaoDaFaixa, Sugestoes, TBarra, TCliente } from './tipos'

interface Props {
    sugestoes: Sugestoes | null | undefined
    destaque: SugestaoDaFaixa | undefined
    carrossel: SugestaoDaFaixa[]
    irmaos: Irmaos | undefined
    backHref: string
    backLabel: string
    shared: boolean
    onShare: () => void
    onClose: () => void
    t: TBarra
    tc: TCliente
}

export function PainelDeSugestoes({ sugestoes, destaque, carrossel, irmaos, backHref, backLabel, shared, onShare, onClose, t, tc }: Props) {
    return (
        <>
            <button type="button" tabIndex={-1} aria-label={tc('common.close')} onClick={onClose} className="pointer-events-auto fixed inset-0 -z-10 cursor-default bg-black/40" />
            <div className="pointer-events-auto absolute inset-x-0 top-full max-h-[60vh] overflow-y-auto rounded-b-2xl border-b border-border bg-background p-4 shadow-xl">
                {sugestoes && destaque && (
                    <div className="mb-4">
                        <p className="flex items-center justify-between gap-3 font-mono text-[10.5px] font-black uppercase tracking-[0.14em] text-muted">
                            <span className="min-w-0 truncate">{sugestoes.origem ? `${t('proximoNaLista')} · ${sugestoes.origem.rotulo}` : destaque.texto}</span>
                            {sugestoes.origem && <Link href={sugestoes.origem.href} className="shrink-0 font-sans text-[12px] font-semibold normal-case tracking-normal text-foreground underline underline-offset-2">{t('verLista')} →</Link>}
                        </p>
                        <Link href={destaque.href} data-motivo={destaque.motivo} className="group mt-2.5 flex items-center gap-3.5 rounded-2xl border border-accent/30 bg-accent/10 p-3 transition-colors hover:border-accent">
                            {destaque.foto ? <Image src={destaque.foto} alt="" width={64} height={64} className="shrink-0 rounded-full object-cover object-top ring-2 ring-background" style={{ width: 64, height: 64 }} /> : <span aria-hidden className="h-16 w-16 shrink-0 rounded-full bg-surface ring-2 ring-background" />}
                            <span className="min-w-0">
                                <span className="block truncate font-[family-name:var(--font-playfair)] text-[20px] font-semibold leading-tight">{destaque.nome}</span>
                                {destaque.papel && <span className="mt-0.5 block truncate text-[12.5px] text-muted">{destaque.papel}</span>}
                            </span>
                            <span aria-hidden className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-a11y text-white transition-transform group-hover:translate-x-0.5"><ChevronRight size={18} /></span>
                        </Link>
                        {carrossel.length > 0 && (
                            <>
                                <p className="mt-4 font-mono text-[10.5px] font-black uppercase tracking-[0.14em] text-muted">{sugestoes.origem ? carrossel[0].texto : t('tambem')}</p>
                                <ul className="-mx-4 mt-2.5 flex gap-3.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
                                    {carrossel.map(v => (
                                        <li key={v.href} className="w-[64px] shrink-0">
                                            <Link href={v.href} data-motivo={v.motivo} className="block text-center">
                                                {v.foto ? <Image src={v.foto} alt="" width={56} height={56} className="mx-auto rounded-full object-cover object-top ring-2 ring-background outline outline-1 outline-border" style={{ width: 56, height: 56 }} /> : <span aria-hidden className="mx-auto block h-14 w-14 rounded-full bg-surface" />}
                                                <span className="mt-1.5 block text-[11.5px] font-semibold leading-tight [overflow-wrap:anywhere] line-clamp-2">{v.nome}</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>
                )}
                {irmaos && irmaos.itens.length > 0 && (
                    <>
                <p className="mb-2 font-mono text-[11px] font-black uppercase tracking-widest text-muted">{t('outrosDoGrupo', { grupo: irmaos.grupo })}</p>
                <ul className="flex flex-wrap gap-2">
                    {irmaos.itens.map(i => (
                        <li key={i.href}><Link href={i.href} className="touch-target inline-flex items-center rounded-lg border border-border px-3 text-[13px] font-semibold hover:border-accent hover:text-accent">{i.label}</Link></li>
                    ))}
                </ul>
                    </>
                )}
                <Link href={backHref} className="mt-3 inline-flex text-[13px] font-bold underline underline-offset-2">{t('verTodos', { secao: backLabel })} →</Link>
                <div className="mt-4 grid grid-cols-2 gap-2">
                    <button type="button" onClick={onShare} className="touch-target flex items-center justify-center gap-1.5 rounded-full border border-border-strong text-[13px] font-semibold text-foreground hover:border-foreground">
                        {shared ? <Check size={14} aria-hidden /> : <Share2 size={14} aria-hidden />} {shared ? t('shared') : t('share')}
                    </button>
                <button type="button" onClick={onClose} className="touch-target flex items-center justify-center gap-1.5 rounded-full border border-border-strong text-[13px] font-semibold text-foreground hover:border-foreground">
                    <X size={14} aria-hidden /> {tc('common.close')}
                </button>
                </div>
            </div>
        </>
    )
}
