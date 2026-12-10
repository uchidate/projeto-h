import type { PaginaEmMovimento } from '@/lib/movimento/paginas'

/** Licença livre obriga a dizer de quem é o vídeo e sob qual licença. */
export function Creditos({ creditos, frases }: { creditos: PaginaEmMovimento['creditos']; frases?: PaginaEmMovimento['frases'] }) {
    return (
        <ul className="max-w-[640px] space-y-1 text-[12px] leading-relaxed text-muted">
            {creditos.map(c => (
                <li key={c.fonte}>
                    <a href={c.fonte} target="_blank" rel="noopener noreferrer" className="underline">{c.texto}</a>
                    {', '}
                    <a href={c.licencaUrl} target="_blank" rel="noopener noreferrer" className="underline">{c.licenca}</a>
                </li>
            ))}
            {frases && <li>Frases nos vídeos: <a href={frases.url} target="_blank" rel="noopener noreferrer" className="underline">{frases.texto}</a>.</li>}
        </ul>
    )
}
