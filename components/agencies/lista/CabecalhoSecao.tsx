

/** Cabeçalho de seção: faixa lateral, kicker em mono e título. `forte` é o da seção principal (Big 4). */
export function CabecalhoSecao({ kicker, titulo, forte = false }: { kicker: string; titulo: React.ReactNode; forte?: boolean }) {
    return (
        <div className={`flex items-center gap-3 mb-5 border-b pb-3 ${forte ? 'border-foreground' : 'border-foreground/10'}`}>
            <div className={`h-7 w-1 shrink-0 ${forte ? 'bg-accent' : 'bg-foreground/20'}`} />
            <div>
                <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">{kicker}</p>
                <h2 className={`text-lg font-black tracking-[-0.03em]${forte ? ' flex items-center gap-2' : ''}`}>{titulo}</h2>
            </div>
        </div>
    )
}
