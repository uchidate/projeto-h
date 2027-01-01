'use client'

import { montarHub } from './hub/modelo'
import type { HubProps } from './hub/tipos'
import { JsonLd } from './hub/comum'
import { urlPublica } from '@/lib/i18n/url-publica'
import { SITE_NAME } from '@/lib/constants/site'
import { htmlLang } from '@/lib/i18n/format'
import { useEffect } from 'react'
import { ScrollToTop } from '@/components/ui/ScrollToTop'
import { HubDestaques } from '@/components/features/HubDestaques'
import { trackHubView } from '@/lib/analytics'

import { SecaoTopoLista } from './hub/SecaoTopoLista'
import { SecaoFiltros } from './hub/SecaoFiltros'
import { SecaoSobre } from './hub/SecaoSobre'
import { SecaoBuscas } from './hub/SecaoBuscas'
import { SecaoLista } from './hub/SecaoLista'
import { SecaoFaq } from './hub/SecaoFaq'
import { SecaoBlog } from './hub/SecaoBlog'
import { SecaoRelacionados } from './hub/SecaoRelacionados'


export function HubPageContent(props: HubProps) {
    const f = montarHub(props)
    const { abertura, allItems, canonical, destaques, hub, introBloco, lojaMeio, page, quiz, siteUrl, soloGuia, total } = f

    useEffect(() => {
        trackHubView({ slug: hub.slug, kind: hub.kind, title: hub.title })
    }, [hub.slug, hub.kind, hub.title])

    return (
        <>
            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'CollectionPage',
                name: hub.title,
                description: hub.description,
                url: canonical,
                inLanguage: htmlLang(),
                publisher: { '@type': 'Organization', name: `${SITE_NAME}`, url: siteUrl },
            }} />

            {allItems.length > 0 && (
                <JsonLd data={{
                    '@context': 'https://schema.org',
                    '@type': 'ItemList',
                    name: hub.title,
                    url: canonical,
                    numberOfItems: total,
                    itemListElement: allItems.map((item, i) => ({
                        '@type': 'ListItem',
                        position: (page - 1) * 48 + i + 1,
                        url: item.url,
                        name: item.name,
                    })),
                }} />
            )}

            {hub.faq.length > 0 && (
                <JsonLd data={{
                    '@context': 'https://schema.org',
                    '@type': 'FAQPage',
                    mainEntity: hub.faq.map(item => ({
                        '@type': 'Question',
                        name: item.question,
                        acceptedAnswer: { '@type': 'Answer', text: item.answer },
                    })),
                }} />
            )}

            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Guias', item: urlPublica('/guias') },
                    { '@type': 'ListItem', position: 2, name: hub.shortTitle, item: canonical },
                ],
            }} />

            <SecaoTopoLista f={f} />

            <SecaoFiltros f={f} />

            <div className="page-wrap flex flex-col gap-12 py-8">

                

                <SecaoSobre f={f} />

                <SecaoBuscas f={f} />

                {/* Ordem visual: lista antes do texto de apoio (`order-1`) e das seções finais (`order-2`). Medido: no celular a 1ª produção aparecia depois de ~1,6 telas de introdução, chips e "O que você vai encontrar"; o DOM segue na ordem original para o texto continuar indexável. */}
                <HubDestaques items={destaques} eyebrow="Comece por aqui" title="Em alta e bem avaliadas" />

                {abertura}
                {soloGuia && introBloco}

                <SecaoLista f={f} />

                <SecaoFaq f={f} />

                {page === 1 && lojaMeio && <div className="order-2">{lojaMeio}</div>}

                <SecaoBlog f={f} />

                {page === 1 && quiz && <div className="order-2">{quiz}</div>}

                <SecaoRelacionados f={f} />

            </div>

            <ScrollToTop />
        </>
    )
}
