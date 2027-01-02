import type { Ficha } from './modelo'
import { H2, COL } from './comum'
import { stripHtml } from '@/lib/utils'
import { CartaoDeIntegrante } from '@/components/groups/integrante/CartaoDeIntegrante'
import { GroupMembersTable } from '@/components/groups/GroupMembersTable'
import { VerRapido } from '@/components/groups/VerRapido'
import { comDestaque } from '@/lib/ui/corDeDestaque'
import { Expansivel } from '@/components/ui/Expansivel'

/** Seção da ficha do grupo: Integrantes. */
export function SecaoIntegrantes({ f }: { f: Ficha }) {
    const { accent, activeMembers, linhaDe, linhas, memberPositions, name, rapido, rotuloPosicao, t, textosRapido } = f
    return (
        <>
            {activeMembers.length > 0 && (
                <section id="membros" className={`scroll-mt-28 py-10 max-md:py-5 sm:py-12 `} data-bloco="grupo-integrantes">
                    <div className={COL}>
                        <div className="flex items-baseline justify-between gap-4">
                            <h2 className={H2}>{t('members')}<span className="ml-3.5 font-sans text-sz-13 font-semibold text-muted sm:text-sz-14">{activeMembers.length}</span></h2>
                        </div>
                        <ul className={`mt-6 grid grid-cols-2 gap-x-3 gap-y-5 max-md:hidden sm:mt-7 sm:gap-5 md:grid-cols-[repeat(auto-fill,minmax(144px,172px))]`}>
                            {activeMembers.map(m => {
                                const linha = linhaDe(m.slug)
                                const pos = (memberPositions[m.slug] ?? []).map(rotuloPosicao)
                                const meta = [...pos, linha?.idade != null ? t('years', { count: linha.idade }) : null].filter(Boolean).join(t('positionSep'))
                                return (
                                    <CartaoDeIntegrante key={m.id} variante="ficha" membro={m} accent={accent} meta={meta}
                                        acao={<VerRapido membro={rapido(m)} textos={textosRapido} className="absolute right-2 top-2 z-10 flex h-8 items-center gap-1.5 rounded-full bg-black/65 px-3 text-sz-12 font-bold text-white backdrop-blur-sm transition-colors hover:bg-accent-a11y" />} />
                                )
                            })}
                        </ul>
                        {/* No celular as fotos estão no topo da página; aqui vão só os nomes, para não repeti-las. */}
                        <div className="mt-4 md:hidden">
                            <p className="mb-2 text-sz-12 font-bold text-muted">{t('quickView')}</p>
                            <div className="flex flex-wrap gap-2">
                                {activeMembers.map(m => (
                                    <VerRapido key={m.id} membro={rapido(m)} textos={textosRapido} className="flex h-11 items-center rounded-full border border-border-strong px-4 text-sz-13 font-semibold text-foreground">
                                        {stripHtml(m.title?.rendered ?? '')}
                                    </VerRapido>
                                ))}
                            </div>
                        </div>
                        {linhas.length > 0 && (
                            <Expansivel className="mt-5 sm:mt-6" resumoClassName="touch-target flex h-12 list-none items-center justify-center border border-border-strong text-sz-14 font-semibold sm:inline-flex sm:h-auto sm:border-0 sm:text-sz-14 text-(--ac)" style={comDestaque(accent)} resumo={<>{t('agePosition')} ▾</>}>
                                <div className="mt-3"><GroupMembersTable groupName={name} linhas={linhas} /></div>
                            </Expansivel>
                        )}
                    </div>
                </section>
            )}
        </>
    )
}
