import type { Vizinhanca } from '@/lib/artists/listaContexto'

/** Quem sugerir na ficha e por quê: o motivo é o que a pessoa lê antes de tocar. */
export interface Sugestao {
    slug: string
    nome: string
    foto: string | null
    /** Frase factual curta ("Do grupo BTS", "Próximo em Em alta"). */
    texto: string
    /** Quem é, quando se sabe ("Cantora"). */
    papel?: string | null
    /** Para medir o clique por motivo (Umami). */
    motivo: 'conexao' | 'lista'
}

export interface Conexao { slug: string; nome: string; foto: string | null; texto: string }

interface Entrada {
    atual: string
    conexoes: Conexao[]
    vizinhos: Vizinhanca | null
    /** Já abertos neste aparelho: ficam por último, só para completar. */
    vistos: ReadonlySet<string>
    textoProximo: (lista: string) => string
    textoAnterior: (lista: string) => string
    max?: number
}

/**
 * Escolhe até `max` sugestões, nesta ordem: duas conexões reais ainda não vistas (grupo, elenco), o próximo
 * da lista de onde a pessoa veio, mais conexões, o anterior da lista e, por fim, o que ela já viu.
 * Conexão pesa mais que a ordem da lista porque quem veio de um ranking já viu essa ordem.
 */
export function escolherSugestoes({ atual, conexoes, vizinhos, vistos, textoProximo, textoAnterior, max = 4 }: Entrada): Sugestao[] {
    const con = (c: Conexao): Sugestao => ({ ...c, motivo: 'conexao' })
    const lista = (i: { slug: string; nome: string; foto: string | null; papel?: string | null } | null | undefined, texto: string): Sugestao[] =>
        i ? [{ slug: i.slug, nome: i.nome, foto: i.foto, papel: i.papel ?? null, texto, motivo: 'lista' }] : []
    const novas = conexoes.filter(c => c.slug !== atual && !vistos.has(c.slug))
    const velhas = conexoes.filter(c => c.slug !== atual && vistos.has(c.slug))
    const ordem: Sugestao[] = [
        ...novas.slice(0, 2).map(con),
        ...lista(vizinhos?.proximo, vizinhos ? textoProximo(vizinhos.rotulo) : ''),
        ...novas.slice(2).map(con),
        ...lista(vizinhos?.anterior, vizinhos ? textoAnterior(vizinhos.rotulo) : ''),
        ...velhas.map(con),
    ]
    const vistosNaFila = new Set<string>()
    return ordem.filter(s => s.slug !== atual && !vistosNaFila.has(s.slug) && vistosNaFila.add(s.slug)).slice(0, max)
}
