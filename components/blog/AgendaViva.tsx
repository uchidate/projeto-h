'use client'

import { useEffect } from 'react'
import { anoDoCabecalho, chamada, hojeEmBrasilia, lerPeriodo, situacao, type Periodo, type Situacao } from '@/lib/blog/agenda'

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

const el = (tag: string, classe: string, texto?: string) => {
    const e = document.createElement(tag)
    e.className = classe
    if (texto !== undefined) e.textContent = texto
    return e
}

/** O conteúdo da célula como está (links e notas de fonte continuam funcionando). */
const copiar = (de: HTMLElement, para: HTMLElement) => de.childNodes.forEach(n => para.append(n.cloneNode(true)))

/** "08" + "jan", "8–10" + "jan 2027"; sem data legível, o texto original. */
function blocoDaData(periodo: Periodo | null, texto: string, hoje: number): HTMLElement {
    const bloco = el('div', 'agenda-data')
    if (!periodo) {
        bloco.append(el('span', 'agenda-data-texto', texto))
        return bloco
    }
    const [i, f] = [new Date(periodo.inicio), new Date(periodo.fim)]
    const dias = periodo.inicio === periodo.fim
        ? String(i.getUTCDate()).padStart(2, '0')
        : `${i.getUTCDate()}–${f.getUTCDate()}`
    const mes = i.getUTCMonth() === f.getUTCMonth() ? MESES[i.getUTCMonth()] : `${MESES[i.getUTCMonth()]}–${MESES[f.getUTCMonth()]}`
    const ano = f.getUTCFullYear() !== new Date(hoje).getUTCFullYear() ? ` ${f.getUTCFullYear()}` : ''
    bloco.append(el('b', '', dias), el('small', '', mes + ano))
    return bloco
}

/**
 * Agenda viva: transforma, no navegador, a tabela de datas da matéria em cartões, com a próxima data em
 * destaque e as passadas apagadas. Roda no cliente porque a página fica em cache e "em 3 dias" envelheceria.
 * A tabela continua no HTML (busca e quem não roda JavaScript) e as fontes seguem na legenda. Tabela sem nada
 * por vir fica como está: pode ser histórico. `<figure class="wp-block-table sem-agenda">` desliga.
 */
export function marcarAgendas(raiz: ParentNode, hoje: number) {
    for (const tabela of raiz.querySelectorAll<HTMLTableElement>('.wp-article-content table')) {
        if (tabela.dataset.agenda || tabela.closest('.sem-agenda')) continue
        const colunas = [...(tabela.querySelector('tr')?.cells ?? [])].map(c => c.textContent?.trim() ?? '')
        const ano = anoDoCabecalho(colunas[0] ?? '')
        if (ano === undefined) continue
        const linhas = [...tabela.querySelectorAll<HTMLTableRowElement>('tbody tr')]
            .filter(linha => linha.cells.length > 1)
            .map(linha => {
                const periodo = lerPeriodo(linha.cells[0].textContent ?? '', ano)
                return { linha, periodo, estado: periodo ? situacao(periodo, hoje) : null }
            })
        const porVir = linhas.filter((l): l is typeof l & { estado: Situacao } => l.estado !== null && l.estado.estado !== 'passou')
        const proxima = [...porVir].sort((a, b) => a.estado.dias - b.estado.dias)[0]
        if (linhas.filter(l => l.estado).length < 2 || !proxima) continue

        const cabeca = el('div', 'agenda-cabeca')
        cabeca.append(el('strong', '', 'Agenda'), el('span', 'agenda-chamada', chamada(proxima.estado)))
        const lista = el('ol', 'agenda-cartoes')
        for (const l of linhas) {
            const [data, titulo, ...resto] = [...l.linha.cells]
            const item = el('li', 'agenda-item')
            item.dataset.estado = l === proxima ? 'proxima' : l.estado?.estado ?? 'sem-data'
            const meio = el('div', 'agenda-meio')
            const nome = el('div', 'agenda-nome')
            copiar(titulo, nome)
            meio.append(nome)
            const detalhe = el('div', 'agenda-detalhe')
            resto.forEach((celula, i) => {
                if (!celula.textContent?.trim()) return
                const parte = el('span', '')
                // Número solto não diz nada sem o nome da coluna ("3" → "Shows: 3").
                if (/^\d+$/.test(celula.textContent.trim())) parte.append(`${colunas[i + 2]}: `)
                copiar(celula, parte)
                detalhe.append(parte)
            })
            if (detalhe.childElementCount) meio.append(detalhe)
            item.append(blocoDaData(l.periodo, data.textContent?.trim() ?? '', hoje), meio)
            if (l.estado) item.append(el('span', 'agenda-selo', l.estado.selo))
            lista.append(item)
        }
        tabela.dataset.agenda = 'viva'
        tabela.hidden = true
        tabela.before(cabeca, lista)
        tabela.closest('figure')?.classList.add('agenda-figura')
    }
}

export function AgendaViva() {
    useEffect(() => { marcarAgendas(document, hojeEmBrasilia()) }, [])
    return null
}
