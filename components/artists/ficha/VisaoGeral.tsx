import { HtmlDoWordPress } from '@/components/ui/HtmlDoWordPress'
import type { Ficha } from './modelo'
import { TextoRecolhivel } from '@/components/blocks/TextoRecolhivel'
import { highlightProse } from '@/lib/profiles/highlightProse'
import { SecaoNoHallyuhub } from '@/components/artists/SecaoNoHallyuhub'
import { secaoTemConteudo } from '@/lib/profiles/secaoNoHallyuhub'
import { KICKER, H2, COL } from './comum'
import { comDestaque } from '@/lib/ui/corDeDestaque'

/** Visão geral: bio curta, ficha rápida e destaques. */
export function VisaoGeral({ f }: { f: Ficha }) {
    const { accent, contentAfter, contentBefore, fatos, lojaLateral, name, secaoCalculada, t, tp } = f
    return (
            <section id="visao" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]" style={comDestaque(accent)}>
                <div className={COL}>
                    <p className={`${KICKER} text-muted`}>{t('overviewKicker')}</p>
                    <h2 className={`mt-2 ${H2}`}>{tp('ui.whoIs', { name })}</h2>
                    <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
                        <div className="artist-bio min-w-0">
                            <HtmlDoWordPress className="profile-prose prose prose-lg max-w-none prose-a:text-accent prose-a:no-underline dark:prose-invert" html={highlightProse(contentBefore, name)} />
                            {contentAfter && (
                                <TextoRecolhivel label={tp('ui.bio.continueReading')}>
                                    <HtmlDoWordPress className="profile-prose prose prose-lg max-w-none prose-a:text-accent dark:prose-invert" html={highlightProse(contentAfter, name)} />
                                </TextoRecolhivel>
                            )}
                            {secaoCalculada && secaoTemConteudo(secaoCalculada) && <SecaoNoHallyuhub secao={secaoCalculada} nome={name} />}
                        </div>
                        <div className="flex min-w-0 flex-col gap-8 self-start">
                            {fatos.length > 0 && (
                                <dl className="border-l-[3px] pl-5 text-sz-14 leading-8 text-foreground-subtle border-(--ac)">
                                    {fatos.map(([k, v]) => (
                                        <div key={k}><dt className="inline font-bold text-foreground">{k} </dt><dd className="inline">{v}</dd></div>
                                    ))}
                                </dl>
                            )}
                            {/* A coluna fica vazia abaixo da ficha rápida em tela larga; o celular já tem a faixa de loja. */}
                            {lojaLateral && <div className="hidden flex-col gap-4 lg:flex">{lojaLateral}</div>}
                        </div>
                    </div>
                </div>
            </section>
    )
}
