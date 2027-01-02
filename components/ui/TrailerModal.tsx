'use client'

import { LinkExterno } from '@/components/ui/LinkExterno'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { extractYoutubeId } from '@/lib/utils'

interface Props {
    /** Endereço do trailer no YouTube (qualquer formato aceito por `extractYoutubeId`). */
    url: string
    /** Título da obra: nomeia o diálogo e o vídeo para leitor de tela. */
    titulo: string
    /** Texto do gatilho, ex.: "Trailer". */
    rotulo: string
    fechar: string
    className: string
}

/**
 * Trailer numa janela sobre a página (2026-12-06): antes o link abria o YouTube em outra aba e o
 * visitante saía do site. O iframe só existe com a janela aberta, então não custa nada a quem não toca.
 * Endereço que não é de YouTube segue como link comum, para não perder o trailer.
 */
export function TrailerModal({ url, titulo, rotulo, fechar, className }: Props) {
    const id = extractYoutubeId(url)
    const [aberto, setAberto] = useState(false)
    const botaoFechar = useRef<HTMLButtonElement>(null)
    const gatilho = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        if (!aberto) return
        const botao = gatilho.current
        botaoFechar.current?.focus()
        const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false) }
        window.addEventListener('keydown', esc)
        return () => {
            window.removeEventListener('keydown', esc)
            botao?.focus()
        }
    }, [aberto])

    if (!id) {
        return <LinkExterno href={url} className={className}>▶ {rotulo}</LinkExterno>
    }

    return (
        <>
            <button ref={gatilho} type="button" onClick={() => setAberto(true)} aria-haspopup="dialog" className={className}>▶ {rotulo}</button>
            {aberto && createPortal(
                <div className="fixed inset-0 z-9999 flex items-center justify-center p-3 sm:p-6">
                    <button type="button" aria-label={fechar} tabIndex={-1} onClick={() => setAberto(false)} className="absolute inset-0 cursor-default bg-black/80" />
                    <div role="dialog" aria-modal="true" aria-label={`${rotulo}: ${titulo}`} className="relative w-full max-w-3xl">
                        <button ref={botaoFechar} type="button" onClick={() => setAberto(false)} aria-label={fechar} className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80">
                            <X size={18} />
                        </button>
                        <div className="aspect-video w-full overflow-hidden rounded-xl bg-black shadow-2xl">
                            <iframe
                                src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
                                title={`${rotulo}: ${titulo}`}
                                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                                allowFullScreen
                                className="h-full w-full"
                            />
                        </div>
                    </div>
                </div>,
                document.body,
            )}
        </>
    )
}
