// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { anoDoCabecalho, hojeEmBrasilia, lerPeriodo, situacao } from '@/lib/blog/agenda'
import { marcarAgendas } from './AgendaViva'

const dia = (a: number, m: number, d: number) => Date.UTC(a, m - 1, d)
const hoje = dia(2026, 12, 5)

describe('datas da agenda', () => {
    it.each([
        ['5/12/2026', null, [dia(2026, 12, 5), dia(2026, 12, 5)]],
        ['8, 9 e 10/1/2027', null, [dia(2027, 1, 8), dia(2027, 1, 10)]],
        ['31/03 e 01/04/2027', null, [dia(2027, 3, 31), dia(2027, 4, 1)]],
        ['5 a 7/2', 2027, [dia(2027, 2, 5), dia(2027, 2, 7)]],
        ['30/12 a 2/1/2027', null, [dia(2026, 12, 30), dia(2027, 1, 2)]],
    ])('lê "%s"', (texto, ano, [inicio, fim]) => {
        expect(lerPeriodo(texto as string, ano as number | null)).toEqual({ inicio, fim })
    })

    it.each(['Julho e agosto de 2027', 'Setembro de 2027', '18/1', '31/2/2027', 'em breve', ''])('não adivinha "%s"', (texto) => {
        expect(lerPeriodo(texto)).toBeNull()
    })

    it('só a coluna "Data" conta, com o ano que ela trouxer', () => {
        expect([anoDoCabecalho('Data'), anoDoCabecalho('Data (2027)'), anoDoCabecalho('Cidade')]).toEqual([null, 2027, undefined])
    })

    it('diz o que passou, o que é hoje e o que vem', () => {
        const um = (d: number) => situacao({ inicio: dia(2026, 12, d), fim: dia(2026, 12, d) }, hoje).selo
        expect([um(4), um(5), um(6), um(16)]).toEqual(['já foi', 'hoje', 'amanhã', 'em 11 dias'])
        expect(situacao({ inicio: dia(2026, 12, 4), fim: dia(2026, 12, 6) }, hoje).selo).toBe('acontecendo')
    })

    it('hoje segue o horário de Brasília', () => {
        expect(hojeEmBrasilia(new Date('2026-12-06T01:00:00Z'))).toBe(dia(2026, 12, 5))
    })
})

describe('marcarAgendas', () => {
    const tabela = (cabecalho: string, datas: string[], classe = '') =>
        `<div class="wp-article-content"><figure class="wp-block-table ${classe}"><table><thead><tr><th>${cabecalho}</th><th>Local</th></tr></thead><tbody>${datas.map(d => `<tr><td>${d}</td><td>x</td></tr>`).join('')}</tbody></table></figure></div>`
    const estados = () => [...document.querySelectorAll<HTMLElement>('li.agenda-item')].map(l => l.dataset.estado)

    beforeEach(() => { document.body.innerHTML = '' })

    it('vira cartões: destaca a próxima, apaga as passadas e mantém a linha sem dia', () => {
        document.body.innerHTML = tabela('Data', ['1/12/2026', '12/12/2026', '25/12/2026', 'Julho de 2027'])
        marcarAgendas(document, hoje)
        marcarAgendas(document, hoje)
        expect(estados()).toEqual(['passou', 'proxima', 'futuro', 'sem-data'])
        expect(document.querySelectorAll('.agenda-chamada')).toHaveLength(1)
        expect(document.querySelector('.agenda-chamada')?.textContent).toBe('Próxima data em 7 dias')
        expect(document.querySelectorAll('.agenda-selo')).toHaveLength(3)
        expect(document.querySelector('table')?.hidden).toBe(true)
        expect(document.querySelectorAll('.agenda-data-texto')[0].textContent).toBe('Julho de 2027')
        expect(document.querySelector('li.agenda-item .agenda-data b')?.textContent).toBe('01')
    })

    it.each([
        ['outra primeira coluna', tabela('Música', ['12/12/2026', '25/12/2026'])],
        ['só datas passadas (histórico)', tabela('Data', ['1/12/2024', '2/12/2025'])],
        ['tabela desligada', tabela('Data', ['12/12/2026', '25/12/2026'], 'sem-agenda')],
        ['uma data só', tabela('Data', ['12/12/2026', 'em breve'])],
    ])('não mexe: %s', (_, html) => {
        document.body.innerHTML = html
        marcarAgendas(document, hoje)
        expect(document.querySelector('.agenda-chamada')).toBeNull()
        expect(document.querySelector('.agenda-selo')).toBeNull()
    })
})
