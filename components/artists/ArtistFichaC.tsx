import { useLocale, useTranslations } from 'next-intl'
import { Fragment, type ReactNode } from 'react'
import { ordemDaFicha, type SecaoDaFicha } from '@/lib/artists/ordemDaFicha'
import { montarFicha } from './ficha/modelo'
import type { FichaProps } from './ficha/tipos'
import { ArtistAtalhos } from '@/components/artists/ArtistAtalhos'
import { COL, Anuncio } from './ficha/comum'

import { TopoFicha } from './ficha/TopoFicha'
import { AbasFicha } from './ficha/AbasFicha'
import { VisaoGeral } from './ficha/VisaoGeral'
import { SecaoMarcos } from './ficha/SecaoMarcos'
import { SecaoPremios } from './ficha/SecaoPremios'
import { SecaoCarreira } from './ficha/SecaoCarreira'
import { SecaoMusica } from './ficha/SecaoMusica'
import { SecaoLinhaUnica } from './ficha/SecaoLinhaUnica'
import { SecaoObras } from './ficha/SecaoObras'
import { SecaoMapa } from './ficha/SecaoMapa'
import { SecaoUniverso } from './ficha/SecaoUniverso'
import { SecaoLer } from './ficha/SecaoLer'
import { comDestaque } from '@/lib/ui/corDeDestaque'
import { Expansivel } from '@/components/ui/Expansivel'

/**
 * Ficha C, seguindo a proposta "Página de artista v2" (Jisoo): topo com ações, abas, atalhos por intenção,
 * visão geral curta, carreira em fases, música, obras, universo e leitura. O que a proposta não mostra
 * (análise, redes, hall da fama etc.) fica recolhido em "Ficha completa", no mesmo HTML.
 */
export function ArtistFichaC(props: FichaProps) {
    const f = montarFicha(props, {
        t: useTranslations('profile.artistC'), tp: useTranslations('profile'), tc: useTranslations('client'), locale: useLocale(),
    })
    const { abreEmMusica, abreNaTela, accent, atalhos, atorPrincipalDaFicha, emMusica, linhaUnica, lojaMeio, naTela, nodes, quiz, resto, semAnuncio, t, temMarcos } = f

    const secoes: Record<SecaoDaFicha, ReactNode> = {
        linhaUnica: <SecaoLinhaUnica f={f} />,
        obras: <SecaoObras f={f} />,
        anuncioObras: !semAnuncio && <Anuncio placement="artist_apos_obras" />,
        premios: <SecaoPremios f={f} />,
        carreira: <SecaoCarreira f={f} />,
        musica: <SecaoMusica f={f} />,
        lojaMeio: lojaMeio && <div className="page-wrap my-8">{lojaMeio}</div>,
        ler: <SecaoLer f={f} />,
        mapa: <SecaoMapa f={f} />,
        universo: <SecaoUniverso f={f} />,
    }

    return (
        <>
            <TopoFicha f={f} />

            <AbasFicha f={f} />

            {/* Atalhos por intenção */}
            <ArtistAtalhos destinos={atalhos} accent={accent} />

            {/* Primeiro anúncio logo depois do topo, para aparecer na primeira rolagem (dono, 2026-12-04).
                Fica fora do topo: nada entre o nome e os botões. Também deixa o mapa colado na visão geral. */}
            {!semAnuncio && <Anuncio placement="artist_topo" />}

            <VisaoGeral f={f} />

            {!linhaUnica && !abreNaTela && !abreEmMusica && <SecaoMapa f={f} />}

            {quiz}

            {temMarcos && !naTela && !emMusica && !linhaUnica && <SecaoMarcos f={f} />}

            {/* Ordem por tipo de perfil: lib/artists/ordemDaFicha.ts (a mesma das abas). */}
            {ordemDaFicha({ linhaUnica, abreNaTela, abreEmMusica, ator: atorPrincipalDaFicha }).map(id => <Fragment key={id}>{secoes[id]}</Fragment>)}

            {nodes.faq}

            {/* Tudo o que a proposta não mostra, recolhido e no HTML */}
            {resto.length > 0 && (
                <section className="border-t border-border py-8">
                    <div className={COL}>
                        <Expansivel resumoClassName="touch-target inline-flex h-11 list-none items-center border px-5 text-sz-14 font-bold border-(--ac) text-(--ac)" style={comDestaque(accent)} resumo={t('completeSheet')}>
                            <div className="mt-6">{resto}</div>
                        </Expansivel>
                    </div>
                </section>
            )}
        </>
    )
}
