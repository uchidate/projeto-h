'use client'

import { useEffect } from 'react'
import { anoDoCabecalho, chamada, hojeEmBrasilia, lerPeriodo, situacao } from '@/lib/blog/agenda'

/**
 * Marca, no navegador, as tabelas de datas da matéria: próximo item em destaque, passados apagados. Roda no
 * cliente porque a página fica em cache e "em 3 dias" envelheceria. A tabela continua a mesma (texto, fontes
 * e busca); só ganha marcas. Tabela sem nada por vir fica intocada: pode ser um histórico, não uma agenda.
 * `<figure class="wp-block-table sem-agenda">` desliga numa tabela específica.
 */
export function marcarAgendas(raiz: ParentNode, hoje: number) {
    for (const tabela of raiz.querySelectorAll<HTMLTableElement>('.wp-article-content table')) {
        if (tabela.dataset.agenda || tabela.closest('.sem-agenda')) continue
        const ano = anoDoCabecalho(tabela.querySelector('thead th, tr th')?.textContent ?? '')
        if (ano === undefined) continue
        const linhas = [...tabela.querySelectorAll<HTMLTableRowElement>('tbody tr')].flatMap(linha => {
            const celula = linha.cells[0]
            const periodo = celula ? lerPeriodo(celula.textContent ?? '', ano) : null
            return periodo ? [{ linha, celula, ...situacao(periodo, hoje) }] : []
        })
        const proxima = linhas.filter(l => l.estado !== 'passou').sort((a, b) => a.dias - b.dias)[0]
        if (linhas.length < 2 || !proxima) continue

        tabela.dataset.agenda = 'viva'
        for (const l of linhas) {
            l.linha.dataset.estado = l === proxima ? 'proxima' : l.estado
            const selo = document.createElement('span')
            selo.className = 'agenda-selo'
            selo.textContent = l.selo
            l.celula.append(selo)
        }
        const aviso = document.createElement('p')
        aviso.className = 'agenda-chamada'
        aviso.textContent = chamada(proxima)
        const bloco = tabela.closest('figure') ?? tabela
        bloco.before(aviso)
    }
}

export function AgendaViva() {
    useEffect(() => { marcarAgendas(document, hojeEmBrasilia()) }, [])
    return null
}
