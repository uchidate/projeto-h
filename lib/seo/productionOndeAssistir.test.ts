import { describe, expect, it } from 'vitest'
import messages from '@/messages/pt/entity.json'
import { descricaoOndeAssistir, respostaOndeAssistir, tituloOndeAssistir, usaPadraoOndeAssistir, type Fmt } from './productionOndeAssistir'

const seo = messages.production.seo as Record<string, string>
// ICU mínimo só para o teste: {var} e plural de um número.
const fmt: Fmt = (key, vars = {}) =>
    seo[key]
        .replace(/\{count, plural, one \{([^}]*)\} other \{([^}]*)\}\}/g, (_m, um, outros) => (vars.count === 1 ? um : outros).replace('#', String(vars.count)))
        .replace(/\{(\w+)\}/g, (_m, k) => String(vars[k] ?? ''))

describe('tituloOndeAssistir', () => {
    it('usa o padrão completo quando cabe', () => {
        expect(tituloOndeAssistir('Drama X', 2025, fmt)).toBe('Drama X (2025): onde assistir, elenco e sinopse')
    })
    it('sem a marca, o padrão completo cabe em obras de nome médio', () => {
        expect(tituloOndeAssistir('A Batalha dos Destinos', 2026, fmt)).toBe('A Batalha dos Destinos (2026): onde assistir, elenco e sinopse')
    })
    it('encurta para caber em 65 caracteres, mantendo "onde assistir"', () => {
        expect(tituloOndeAssistir('Um Nome De Obra Bem Comprido', 2025, fmt)).toBe('Um Nome De Obra Bem Comprido (2025): onde assistir e elenco')
    })
    it('nome muito longo: fica o mais curto, ainda com "onde assistir"', () => {
        expect(tituloOndeAssistir('O Retorno de um Gangster no Ensino Médio', 2024, fmt)).toBe('O Retorno de um Gangster no Ensino Médio (2024): onde assistir')
    })
    it('sem ano, não deixa parênteses vazios', () => {
        expect(tituloOndeAssistir('Drama X', undefined, fmt)).toBe('Drama X: onde assistir, elenco e sinopse')
    })
})

describe('descricaoOndeAssistir', () => {
    const base = { titulo: 'Drama X', ano: 2025, tipo: 'série sul-coreana', episodios: 16 }
    it('traz episódios, Brasil e elenco quando cabe, em até 155 caracteres', () => {
        const d = descricaoOndeAssistir({ ...base, brasil: ['Netflix'], elenco: ['Ator A', 'Ator B'] }, fmt)
        expect(d).toBe('Drama X (2025): série sul-coreana, 16 episódios. Onde assistir no Brasil: Netflix. Elenco: Ator A, Ator B.')
        expect(d.length).toBeLessThanOrEqual(155)
    })
    it('Brasil vazio vira "sem streaming confirmado"; sem informação não afirma nada', () => {
        expect(descricaoOndeAssistir({ ...base, brasil: [] }, fmt)).toContain('Sem streaming confirmado no Brasil.')
        expect(descricaoOndeAssistir({ ...base }, fmt)).not.toMatch(/Brasil/)
    })
    it('nunca passa de 155 caracteres', () => {
        const d = descricaoOndeAssistir({ ...base, titulo: 'Um Título Muito Longo De Série Coreana Com Várias Palavras', brasil: ['Netflix', 'Viki', 'Disney+'], elenco: ['Nome Comprido Um', 'Nome Comprido Dois', 'Nome Comprido Três'] }, fmt)
        expect(d.length).toBeLessThanOrEqual(155)
    })
})

describe('respostaOndeAssistir', () => {
    it('Brasil confirmado, sem streaming ou só catálogo, nessa ordem de preferência', () => {
        expect(respostaOndeAssistir('X', ['Netflix'], ['Viki'], fmt)).toContain('No Brasil, X está disponível em Netflix')
        expect(respostaOndeAssistir('X', [], ['Viki'], fmt)).toContain('Não há streaming confirmado de X no Brasil')
        expect(respostaOndeAssistir('X', undefined, ['Viki'], fmt)).toContain('Viki')
        expect(respostaOndeAssistir('X', undefined, [], fmt)).toBeNull()
    })
})

describe('ondas', () => {
    it('onda 1: só as duas de maior tráfego', () => {
        expect(usaPadraoOndeAssistir('a-batalha-dos-destinos', 1)).toBe(true)
        expect(usaPadraoOndeAssistir('mask', 1)).toBe(false)
        expect(usaPadraoOndeAssistir('qualquer-outra', 1)).toBe(false)
    })
    it('onda 2 soma as oito seguintes; onda 3 libera o catálogo', () => {
        expect(usaPadraoOndeAssistir('mask', 2)).toBe(true)
        expect(usaPadraoOndeAssistir('qualquer-outra', 2)).toBe(false)
        expect(usaPadraoOndeAssistir('qualquer-outra', 3)).toBe(true)
    })
    it('o repositório sai na onda 1', () => {
        expect(usaPadraoOndeAssistir('mask')).toBe(false)
    })
})
