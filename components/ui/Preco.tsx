/** Preço de produto. "A partir de R$ 39,00" mostra o "a partir de" numa linha pequena, sem estourar o cartão. */
export function Preco({ valor }: { valor: string | null }) {
    const faixa = /^a partir de (.+)$/i.exec(valor ?? '')
    if (!faixa) return <>{valor}</>
    return (
        <>
            <span className="block text-[11px] font-bold leading-tight opacity-70">a partir de</span>
            {faixa[1]}
        </>
    )
}
