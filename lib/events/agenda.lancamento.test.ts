import { describe, expect, it } from 'vitest'
import { arquivoDeCalendario, eDeShow, type EventoDaAgenda } from './agenda'

const base: EventoDaAgenda = { id: 1, grupoId: 1, inicio: '2099-02-01', fim: '2099-02-01', cidade: '', local: '', brasil: false, fonte: 'F' }

describe('eventos que não são show', () => {
    it('sem tipo vale show; fan meeting também; lançamento e estreia não', () => {
        expect(eDeShow(base)).toBe(true)
        expect(eDeShow({ tipo: 'fanmeeting' })).toBe(true)
        expect(eDeShow({ tipo: 'lancamento' })).toBe(false)
        expect(eDeShow({ tipo: 'estreia' })).toBe(false)
    })
    it('o calendário leva o nome do lançamento, não "em" e uma cidade vazia', () => {
        const ics = arquivoDeCalendario({ ...base, tipo: 'lancamento', titulo: 'Novo álbum' }, 'BTS')
        expect(ics).toContain('SUMMARY:BTS: Novo álbum')
        expect(ics).not.toContain('BTS em ')
    })
    it('show continua "grupo em cidade"', () => {
        expect(arquivoDeCalendario({ ...base, cidade: 'Seul' }, 'BTS')).toContain('SUMMARY:BTS em Seul')
    })
})
