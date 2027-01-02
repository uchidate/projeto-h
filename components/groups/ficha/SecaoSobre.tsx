import { HtmlDoWordPress } from '@/components/ui/HtmlDoWordPress'
import type { Ficha } from './modelo'
import { KICKER, SERIF, COL } from './comum'
import { ProfileSidebarAd } from '@/components/profiles/ProfileSidebarAd'
import { TextoRecolhivel } from '@/components/blocks/TextoRecolhivel'
import { highlightProse } from '@/lib/profiles/highlightProse'

/** Seção da ficha do grupo: Sobre. */
export function SecaoSobre({ f }: { f: Ficha }) {
    const { contentAfter, contentBefore, ficha, lojaLateral, model, name, semAnuncio, t } = f
    return (
        <>
            {(model.hasBio || ficha.length > 0) && (
                <section id="sobre" className="scroll-mt-28 border-t border-border py-10 sm:py-12">
                    <div className={`${COL} grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16`}>
                        <div className="max-w-[720px]">
                            <h2 className={`${SERIF} text-[26px] font-semibold leading-tight sm:text-[34px]`}>{t('about', { name })}</h2>
                            <div className="group-bio mt-5">
                                <HtmlDoWordPress className="profile-prose prose prose-lg max-w-none prose-a:text-accent prose-a:no-underline dark:prose-invert" html={highlightProse(contentBefore, name)} />
                                {contentAfter && <TextoRecolhivel label="Continuar lendo"><HtmlDoWordPress className="profile-prose prose prose-lg max-w-none prose-a:text-accent dark:prose-invert" html={highlightProse(contentAfter, name)} /></TextoRecolhivel>}
                            </div>
                        </div>
                        <aside>
                            <p className={`${KICKER} mb-1.5 text-[10px] text-muted`}>{t('aboutSide')}</p>
                            <dl>
                                {ficha.map(([k, v]) => (
                                    <div key={k} className="border-t border-border py-3">
                                        <dt className={`${KICKER} text-[10px] text-muted`}>{k}</dt>
                                        <dd className="mt-1 text-[15px] font-bold leading-snug">{v}</dd>
                                    </div>
                                ))}
                            </dl>
                            {lojaLateral && <div className="mt-6 hidden flex-col gap-4 lg:flex">{lojaLateral}</div>}
                            {!semAnuncio && <div className="mt-5 hidden lg:block"><ProfileSidebarAd analyticsPlacement="group_lateral_fixa" /></div>}
                        </aside>
                    </div>
                </section>
            )}
        </>
    )
}
