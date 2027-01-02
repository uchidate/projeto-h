import { useLocale, useTranslations } from 'next-intl'
import { montarFicha } from './ficha/modelo'
import type { FichaProps } from './ficha/tipos'
import { COL, Anuncio } from './ficha/comum'

import { SecaoAbas } from './ficha/SecaoAbas'
import { SecaoIntegrantes } from './ficha/SecaoIntegrantes'
import { SecaoComeceAqui } from './ficha/SecaoComeceAqui'
import { SecaoConexoes } from './ficha/SecaoConexoes'
import { SecaoMusica } from './ficha/SecaoMusica'
import { SecaoForaDoGrupo } from './ficha/SecaoForaDoGrupo'
import { SecaoCarreira } from './ficha/SecaoCarreira'
import { SecaoFormacao } from './ficha/SecaoFormacao'
import { SecaoSobre } from './ficha/SecaoSobre'
import { SecaoFandom } from './ficha/SecaoFandom'
import { SecaoLeitura } from './ficha/SecaoLeitura'
import { comDestaque } from '@/lib/ui/corDeDestaque'
import { Expansivel } from '@/components/ui/Expansivel'

/**
 * Corpo da página de grupo na proposta "Página de grupo": integrantes primeiro, depois música, carreira,
 * sobre, fandom e leitura. O que a proposta não mostra fica recolhido no mesmo HTML.
 */
export function GroupFichaC(props: FichaProps) {
    const f = montarFicha(props, {
        t: useTranslations('profile.groupC'), tPos: useTranslations('client.positionsPage'), locale: useLocale(),
    })
    const { accent, agenda, nodes, quiz, resto, semAnuncio, t, temCarreira } = f

    return (
        <>
            <SecaoAbas f={f} />

            {/* Primeiro anúncio logo depois do topo, para aparecer na primeira rolagem (dono, 2026-12-04). */}
            {!semAnuncio && <Anuncio placement="group_topo" />}

            {agenda}

            <SecaoIntegrantes f={f} />

            <SecaoComeceAqui f={f} />

            {quiz}

            <SecaoConexoes f={f} />

            <SecaoMusica f={f} />

            <SecaoForaDoGrupo f={f} />

            <SecaoCarreira f={f} />
            {!semAnuncio && temCarreira && <Anuncio placement="group_apos_carreira" />}

            <SecaoFormacao f={f} />

            <SecaoSobre f={f} />

            <SecaoFandom f={f} />

            <SecaoLeitura f={f} />


            {!semAnuncio && nodes.faq && <Anuncio placement="group_pre_faq" layout="leaderboard" />}
            {nodes.faq && <section className="border-t border-border py-10 sm:py-12"><div className={COL}>{nodes.faq}</div></section>}

            {resto.length > 0 && (
                <section className="border-t border-border py-8">
                    <div className={COL}>
                        <Expansivel resumoClassName="touch-target inline-flex h-11 list-none items-center border px-5 text-sz-14 font-bold border-(--ac) text-(--ac)" style={comDestaque(accent)} resumo={t('fullSheet')}>
                            <div className="mt-6 space-y-10">{resto}</div>
                        </Expansivel>
                    </div>
                </section>
            )}
        </>
    )
}
