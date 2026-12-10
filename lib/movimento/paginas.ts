import kimJiWon from './kim-ji-won.json'

/**
 * Páginas "em movimento": a rolagem dá play num ensaio em vídeo (`/artists/<slug>/movimento`).
 *
 * Para criar outra, gere os quadros com a skill `pagina-em-movimento` (comandos `montar` e `site`),
 * envie a pasta `site/` para `wp-content/uploads/movimento/<slug>/` e acrescente uma entrada aqui.
 * `de` e `ate` vão de 0 a 1 ao longo da rolagem.
 */
export interface PaginaEmMovimento {
    slug: string
    nome: string
    /** Palavra gigante da abertura, desenhada atrás da pessoa. */
    palavra: string
    /** Pasta pública com `q/0001.webp` (quadros) e `r/0001.webp` (recortes). */
    imagens: string
    quadros: { total: number; centros: number[]; cortes: number[] }
    /** Momentos em que o cenário vira cor e só a pessoa fica. */
    palcos: { de: number; ate: number; cores: [string, string]; palavra: string }[]
    legendas: { de: number; ate: number; olho: string; titulo: string; texto?: string }[]
    credito: { texto: string; fonte: string; licenca: string; licencaUrl: string }
}

const PAGINAS: Record<string, PaginaEmMovimento> = {
    'kim-ji-won': {
        slug: 'kim-ji-won',
        nome: 'Kim Ji-won',
        palavra: 'KIM JI-WON',
        imagens: 'https://www.hallyuhub.com.br/wp-content/uploads/movimento/kim-ji-won',
        quadros: kimJiWon,
        palcos: [
            { de: 0.225, ate: 0.285, cores: ['#f2c9a0', '#b4573a'], palavra: 'KIM JI-WON' },
            { de: 0.545, ate: 0.605, cores: ['#8fb9b4', '#16404a'], palavra: '김지원' },
            { de: 0.83, ate: 0.89, cores: ['#d9a441', '#4a2410'], palavra: 'RAINHA' },
        ],
        legendas: [
            { de: 0.12, ate: 0.23, olho: '김지원', titulo: 'Seul, 19 de outubro de 1992' },
            { de: 0.27, ate: 0.38, olho: '2013 · Herdeiros', titulo: 'A rival que ninguém esqueceu', texto: 'Como Rachel Yoo, ela ganha o público internacional.' },
            { de: 0.43, ate: 0.54, olho: '2016 · Descendentes do Sol', titulo: 'A tenente Yoon Myung-joo' },
            { de: 0.59, ate: 0.69, olho: '2017 · Lutando pelo Meu Caminho', titulo: 'O primeiro grande papel de protagonista' },
            { de: 0.73, ate: 0.83, olho: '2022 · Meu Diário para a Liberdade', titulo: 'Silêncio que diz tudo' },
            { de: 0.87, ate: 0.99, olho: '2024', titulo: 'Rainha das Lágrimas', texto: 'Hong Hae-in transforma o nome dela em assunto no mundo inteiro.' },
        ],
        credito: {
            texto: 'Imagens: ensaio de Marie Claire Korea, editado em quadros e recortes',
            fonte: 'https://commons.wikimedia.org/wiki/File:(Marie_Claire_Korea)_%EC%A7%80%EC%A7%80_%EC%95%8A%EC%9D%84_%EA%B9%80%EC%A7%80%EC%9B%90.webm',
            licenca: 'CC BY 3.0',
            licencaUrl: 'https://creativecommons.org/licenses/by/3.0/',
        },
    },
}

export function paginaEmMovimento(slug: string): PaginaEmMovimento | null {
    return Object.hasOwn(PAGINAS, slug) ? PAGINAS[slug] : null
}

export const slugsEmMovimento = () => Object.keys(PAGINAS)

/** O recorte só é desenhado na abertura e nos palcos; fora disso nem é baixado. */
export function usaRecorte(progresso: number, palcos: PaginaEmMovimento['palcos']): boolean {
    return progresso < 0.11 || palcos.some(p => progresso > p.de - 0.03 && progresso < p.ate + 0.03)
}

/**
 * Ordem de download: um quadro a cada 4 (a página já abre), depois a cada 2, depois o resto.
 * Em tela estreita ou com economia de dados, para no "a cada 2".
 */
export function ordemDeCarga(total: number, completo: boolean): { inicial: number[]; resto: number[] } {
    const todos = Array.from({ length: total }, (_, i) => i)
    const inicial = todos.filter(i => i % 4 === 0 || i === total - 1)
    const meio = todos.filter(i => i % 4 === 2 && i !== total - 1)
    const impares = completo ? todos.filter(i => i % 2 === 1 && i !== total - 1) : []
    return { inicial, resto: [...meio, ...impares] }
}
