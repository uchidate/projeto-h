import { LinkExterno } from '@/components/ui/LinkExterno'
import type { PaginaEmMovimento } from '@/lib/movimento/paginas'

/** Licença livre obriga a dizer de quem é o vídeo e sob qual licença. */
export function Creditos({ creditos, frases }: { creditos: PaginaEmMovimento['creditos']; frases?: PaginaEmMovimento['frases'] }) {
    return (
        <ul className="max-w-[640px] space-y-1 text-[12px] leading-relaxed text-muted">
            {creditos.map(c => (
                <li key={c.fonte}>
                    <LinkExterno href={c.fonte} className="underline">{c.texto}</LinkExterno>
                    {', '}
                    <LinkExterno href={c.licencaUrl} className="underline">{c.licenca}</LinkExterno>
                </li>
            ))}
            {frases && <li>Frases nos vídeos: <LinkExterno href={frases.url} className="underline">{frases.texto}</LinkExterno>.</li>}
        </ul>
    )
}
