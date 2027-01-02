import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Expansivel } from './Expansivel'

describe('Expansivel', () => {
    it('usa <details> nativo e deixa o conteúdo no HTML', () => {
        const html = renderToStaticMarkup(<Expansivel resumo="Ver ficha"><a href="/x">dentro</a></Expansivel>)
        expect(html).toContain('<details')
        expect(html).toContain('<summary')
        expect(html).toContain('href="/x"')
    })

    it('troca o resumo quando aberto', () => {
        const html = renderToStaticMarkup(<Expansivel resumo="ver mais" resumoAberto="ver menos">x</Expansivel>)
        expect(html).toContain('group-open/mais:hidden')
        expect(html).toContain('ver mais')
        expect(html).toContain('ver menos')
    })

    it('passa id, classes e estilo ao <details> e ao <summary>', () => {
        const html = renderToStaticMarkup(
            <Expansivel id="a" className="mt-6" resumoClassName="botao" style={{ '--ac': '#fff' } as React.CSSProperties} resumo="r">x</Expansivel>,
        )
        expect(html).toContain('id="a"')
        expect(html).toContain('mt-6')
        expect(html).toContain('cursor-pointer botao')
        expect(html).toContain('--ac:#fff')
    })
})
