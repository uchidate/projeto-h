import blackpink from './blackpink.json'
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
    credito: Credito
    /** Quadro usado como miniatura no cartão da ficha (padrão: o primeiro). */
    capa?: number
    /** Grupo: o filme é cortado em trechos, intercalados com o conteúdo da ficha. */
    trechos?: Record<'chegada' | 'integrantes' | 'juntas' | 'palco', Trecho>
    outrosCreditos?: Credito[]
}

export interface Credito { texto: string; fonte: string; licenca: string; licencaUrl: string }
export interface Trecho { de: number; ate: number }

/** Grupos usam outra rota (`/groups/<slug>/movimento`), com o conteúdo da ficha em volta dos vídeos. */
export const GRUPOS_EM_MOVIMENTO: Record<string, PaginaEmMovimento> = {
    blackpink: {
        slug: 'blackpink',
        nome: 'BLACKPINK',
        palavra: 'BLACKPINK',
        imagens: 'https://www.hallyuhub.com.br/wp-content/uploads/movimento/blackpink',
        capa: 252,
        quadros: blackpink,
        palcos: [
            { de: 0.302, ate: 0.348, cores: ['#ff9fc4', '#b0155a'], palavra: 'JISOO' },
            { de: 0.426, ate: 0.47, cores: ['#c9b6ff', '#2c1a63'], palavra: 'JENNIE' },
            { de: 0.537, ate: 0.58, cores: ['#ffd9a8', '#9c3d2b'], palavra: 'ROSÉ' },
            { de: 0.648, ate: 0.688, cores: ['#8fe0d2', '#0d4a52'], palavra: 'LISA' },
            { de: 0.742, ate: 0.775, cores: ['#ff7ab0', '#14060d'], palavra: 'BLACKPINK' },
        ],
        legendas: [
            { de: 0.085, ate: 0.15, olho: '8 de agosto de 2016', titulo: 'Quatro garotas estreiam com Square One' },
            { de: 0.17, ate: 0.29, olho: 'Antes disso, anos como trainees', titulo: '“Estrear, estrear, estrear.”', texto: '“Era a única coisa na nossa cabeça.” Lisa' },
            { de: 0.355, ate: 0.42, olho: 'Jisoo', titulo: '“Tínhamos os mesmos problemas.”', texto: '“Então era melhor conversar entre nós.”' },
            { de: 0.475, ate: 0.53, olho: 'Jennie', titulo: '“É parte da minha família.”', texto: '“Não dá para negar a sua família.”' },
            { de: 0.585, ate: 0.64, olho: 'Rosé', titulo: '“Só nós, comendo com quem a gente ama.”', texto: 'Sobre o que faz as quatro se sentirem pessoas comuns.' },
            { de: 0.692, ate: 0.73, olho: 'Lisa', titulo: '“O hip-hop está no meu sangue.”' },
            { de: 0.782, ate: 0.85, olho: '2022–2023 · Born Pink World Tour', titulo: '1,8 milhão de ingressos', texto: 'Em 66 shows, um recorde para um grupo vocal.' },
            { de: 0.872, ate: 0.995, olho: '2026', titulo: '100 milhões de inscritos', texto: 'A primeira artista musical a chegar lá no YouTube.' },
        ],
        trechos: {
            chegada: { de: 0, ate: 0.296 },
            integrantes: { de: 0.296, ate: 0.73 },
            juntas: { de: 0.73, ate: 0.852 },
            palco: { de: 0.852, ate: 1 },
        },
        credito: { texto: 'Vídeo de NEWSEN no Golden Disc Awards 2019', fonte: 'https://commons.wikimedia.org/wiki/File:190106_-NEWSEN-_%EB%B8%94%EB%9E%99%ED%95%91%ED%81%AC(BLACKPINK),_%EC%88%98%EC%A4%8D%EC%9D%80_%EB%A7%8E%EC%9D%80_%EC%86%8C%EB%85%80%EC%A7%80%EB%A7%8C_%EB%8F%8B%EB%B3%B4%EC%9D%B4%EB%8A%94_%EC%95%84%EB%A6%84%EB%8B%A4%EC%9A%B4_%EB%AF%B8%EB%AA%A8_(Glden_Disc_Awards_2019)_(11).webm', licenca: 'CC BY 3.0', licencaUrl: 'https://creativecommons.org/licenses/by/3.0/' },
        outrosCreditos: [
            { texto: 'Vídeo de Marie Claire Korea', fonte: 'https://commons.wikimedia.org/wiki/File:(Marie_Claire_Korea)_-%EB%A7%88%EB%A6%AC25%EC%A3%BC%EB%85%84_%EC%8A%A4%ED%83%80%EB%93%A4%EC%9D%98_%EC%B6%95%ED%95%98_%EB%A6%B4%EB%A0%88%EC%9D%B4_-_%EB%B8%94%EB%9E%99%ED%95%91%ED%81%AC.webm', licenca: 'CC BY 3.0', licencaUrl: 'https://creativecommons.org/licenses/by/3.0/' },
            { texto: 'Vídeo do show no Kyocera Dome', fonte: 'https://commons.wikimedia.org/wiki/File:BLACKPINK_IN_KYOCERA_DOME_OSAKA.webm', licenca: 'CC BY-SA 3.0', licencaUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' },
        ],
    },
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
