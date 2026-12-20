import type { Locale } from '@/lib/i18n/config'

/**
 * Nomes de cidade e país da agenda, que a base grava em português. Só entra o que difere do português
 * nos outros idiomas; o que não está aqui aparece como foi gravado (Bangkok, Chicago, Manila…).
 * Ordem: [en, es, ja].
 */
const NOMES: Record<string, [string, string, string]> = {
    'Amsterdã': ['Amsterdam', 'Ámsterdam', 'アムステルダム'],
    'Antuérpia': ['Antwerp', 'Amberes', 'アントワープ'],
    'Auckland': ['Auckland', 'Auckland', 'オークランド'],
    'Bangkok': ['Bangkok', 'Bangkok', 'バンコク'],
    'Berlim': ['Berlin', 'Berlín', 'ベルリン'],
    'Bogotá': ['Bogotá', 'Bogotá', 'ボゴタ'],
    'Bruxelas': ['Brussels', 'Bruselas', 'ブリュッセル'],
    'Chicago': ['Chicago', 'Chicago', 'シカゴ'],
    'Cidade do México': ['Mexico City', 'Ciudad de México', 'メキシコシティ'],
    'Colônia': ['Cologne', 'Colonia', 'ケルン'],
    'Cracóvia': ['Kraków', 'Cracovia', 'クラクフ'],
    'Fort Worth': ['Fort Worth', 'Fort Worth', 'フォートワース'],
    'Hong Kong': ['Hong Kong', 'Hong Kong', '香港'],
    'Incheon': ['Incheon', 'Incheon', '仁川'],
    'Jacarta': ['Jakarta', 'Yakarta', 'ジャカルタ'],
    'Kobe': ['Kobe', 'Kobe', '神戸'],
    'Kuala Lumpur': ['Kuala Lumpur', 'Kuala Lumpur', 'クアラルンプール'],
    'Londres': ['London', 'Londres', 'ロンドン'],
    'Los Angeles': ['Los Angeles', 'Los Ángeles', 'ロサンゼルス'],
    'Lyon': ['Lyon', 'Lyon', 'リヨン'],
    'Manila': ['Manila', 'Manila', 'マニラ'],
    'Melbourne': ['Melbourne', 'Melbourne', 'メルボルン'],
    'Nova York': ['New York', 'Nueva York', 'ニューヨーク'],
    'Saitama': ['Saitama', 'Saitama', 'さいたま'],
    'Santiago': ['Santiago', 'Santiago', 'サンティアゴ'],
    'Seul': ['Seoul', 'Seúl', 'ソウル'],
    'Singapura': ['Singapore', 'Singapur', 'シンガポール'],
    'Sydney': ['Sydney', 'Sídney', 'シドニー'],
    'São Paulo': ['São Paulo', 'São Paulo', 'サンパウロ'],
    'Taipé': ['Taipei', 'Taipéi', '台北'],
    'Toronto': ['Toronto', 'Toronto', 'トロント'],
    'Tóquio': ['Tokyo', 'Tokio', '東京'],
    'Vancouver': ['Vancouver', 'Vancouver', 'バンクーバー'],
    // Países
    'Alemanha': ['Germany', 'Alemania', 'ドイツ'],
    'Bélgica': ['Belgium', 'Bélgica', 'ベルギー'],
    'Coreia do Sul': ['South Korea', 'Corea del Sur', '韓国'],
    'França': ['France', 'Francia', 'フランス'],
    'Holanda': ['Netherlands', 'Países Bajos', 'オランダ'],
    'Japão': ['Japan', 'Japón', '日本'],
    'Polônia': ['Poland', 'Polonia', 'ポーランド'],
    'Reino Unido': ['United Kingdom', 'Reino Unido', 'イギリス'],
}

const COLUNA: Partial<Record<Locale, 0 | 1 | 2>> = { en: 0, es: 1, ja: 2 }

/** "Tóquio, Japão" → "Tokyo, Japan". Cada trecho separado por vírgula é traduzido; "(encore)" e o resto ficam. */
export function lugarNoIdioma(texto: string, locale: Locale): string {
    const coluna = COLUNA[locale]
    if (coluna === undefined) return texto
    return texto
        .split(', ')
        .map((trecho) => {
            const [, nome = trecho, sufixo = ''] = trecho.match(/^(.*?)(\s*\([^)]*\))?$/) ?? []
            return `${NOMES[nome]?.[coluna] ?? nome}${sufixo}`
        })
        .join(', ')
}
