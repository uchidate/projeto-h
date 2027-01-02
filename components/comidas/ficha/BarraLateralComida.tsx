import { LinkExterno } from '@/components/ui/LinkExterno'
import type { AcfComida, Ui } from './comum'

interface Props {
    acf: AcfComida
    name: string
    ui: Ui
}

export function BarraLateralComida({ acf, name, ui }: Props) {
    return (
    <aside className="space-y-6">
        {/* Ingredientes */}
        {acf.main_ingredients && acf.main_ingredients.length > 0 && (
            <div className="rounded-xl border border-border bg-surface/40 p-5">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-3">{ui('ingredients')}</h3>
                <ul className="space-y-1">
                    {acf.main_ingredients.map(ing => (
                        <li key={ing} className="text-[13px] text-foreground/80">• {ing}</li>
                    ))}
                </ul>
            </div>
        )}

        {/* Onde comer */}
        {acf.where_to_find && (
            <div className="rounded-xl border border-border bg-surface/40 p-5">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-3">{ui('whereToEat')}</h3>
                <p className="text-[13px] text-foreground/80 leading-relaxed">{acf.where_to_find}</p>
                <LinkExterno
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${acf.region ?? ui('defaultPlace')}`)}`}
                   
                   
                    className="inline-flex items-center gap-1.5 mt-3 text-[12px] font-semibold text-accent hover:underline"
                >
                    📍 {ui('viewOnMap')}
                </LinkExterno>
            </div>
        )}

        {/* Ocasiões e estações */}
        {!!(acf.occasion?.length || acf.season?.length) && (
            <div className="rounded-xl border border-border bg-surface/40 p-5 space-y-4">
                {acf.occasion && acf.occasion.length > 0 && (
                    <div>
                        <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-2">{ui('occasion')}</h3>
                        <div className="flex flex-wrap gap-1.5">
                            {acf.occasion.map(occ => (
                                <span key={occ} className="px-2 py-0.5 rounded-full border border-border font-mono text-[10px] text-muted">{occ}</span>
                            ))}
                        </div>
                    </div>
                )}
                {acf.season && acf.season.length > 0 && (
                    <div>
                        <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-2">{ui('season')}</h3>
                        <div className="flex flex-wrap gap-1.5">
                            {acf.season.map(s => (
                                <span key={s} className="px-2 py-0.5 rounded-full border border-border font-mono text-[10px] text-muted">{s}</span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        )}

        {/* Curiosidades */}
        {acf.curiosidades && acf.curiosidades.length > 0 && (
            <div className="rounded-xl border border-surface-editorial bg-surface-editorial/30 p-5">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-accent mb-3">{ui('trivia')}</h3>
                <ul className="space-y-2">
                    {acf.curiosidades.map((c, i) => (
                        <li key={i} className="text-[13px] text-foreground/80 leading-relaxed">💡 {c}</li>
                    ))}
                </ul>
            </div>
        )}

        {/* Alérgenos */}
        {acf.allergens && acf.allergens.length > 0 && (
            <div className="rounded-xl border border-border bg-surface/40 p-5">
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-muted mb-2">{ui('allergens')}</h3>
                <div className="flex flex-wrap gap-1.5">
                    {acf.allergens.map(a => (
                        <span key={a} className="px-2 py-0.5 rounded-full border border-border font-mono text-[10px] text-muted">⚠️ {a}</span>
                    ))}
                </div>
            </div>
        )}
    </aside>
    )
}
