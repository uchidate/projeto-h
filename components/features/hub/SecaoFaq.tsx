import type { Hub } from './modelo'
import { SectionTitleBar } from '@/components/ui/SectionTitleBar'

/** Seção do guia: Faq. */
export function SecaoFaq({ f }: { f: Hub }) {
    const { hub, page } = f
    return (
        <>
        {hub.faq.length > 0 && page === 1 && (
            <section className="order-2" itemScope itemType="https://schema.org/FAQPage">
                <SectionTitleBar eyebrow="Tire suas dúvidas" title="Perguntas frequentes" />
                <div className="grid gap-px bg-border sm:grid-cols-2">
                    {hub.faq.map((item, i) => (
                        <div key={item.question} className={`bg-background p-5${hub.faq.length % 2 === 1 && i === hub.faq.length - 1 ? ' sm:col-span-2' : ''}`} itemScope itemType="https://schema.org/Question" itemProp="mainEntity">
                            <h3 className="text-[13px] font-black text-foreground leading-snug" itemProp="name">{item.question}</h3>
                            <div itemScope itemType="https://schema.org/Answer" itemProp="acceptedAnswer">
                                <p className="mt-2 text-[13px] leading-6 text-muted" itemProp="text">{item.answer}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        )}
        </>
    )
}
