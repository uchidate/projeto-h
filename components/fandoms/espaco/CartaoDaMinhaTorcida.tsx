import Link from '@/components/i18n/LocalizedLink'
import { contorno, tinta } from '@/lib/fandoms/cor'
import { Novidades } from './Novidades'
import { SOMBRA_G, type CartaoTorcida, type TFandoms } from './tipos'

interface Props {
    c: CartaoTorcida
    onRemover: (grupoId: number) => void
    t: TFandoms
}

export function CartaoDaMinhaTorcida({ c, onRemover, t }: Props) {
    const ink = tinta(c.cor)
    return (
        <div key={c.slug} className={`relative flex flex-col gap-4 overflow-hidden p-6 sm:p-8 ${SOMBRA_G} ${contorno(c.cor)}`} style={{ background: c.cor, color: ink }}>
            <p className="text-[12px] font-black uppercase tracking-[0.1em]">{t('yoursEyebrow', { group: c.grupos[0] })}</p>
            <p className="font-[family-name:var(--font-playfair)] text-[56px] font-extrabold leading-[0.95] sm:text-[80px]">{c.nome}</p>
            <div className="flex flex-wrap gap-3">
                <Link href={`/fandoms/${c.slug}`} className="touch-target inline-flex items-center px-5 py-3 text-[14px] font-black" style={{ background: ink, color: c.cor }}>{t('seeFanClub')}</Link>
                <Link href="/quiz" className="touch-target inline-flex items-center bg-[#ffe14d] px-5 py-3 text-[14px] font-black text-[#15102b]">{t('doQuiz')}</Link>
                {c.grupoId != null && (
                    <button type="button" onClick={() => onRemover(c.grupoId!)} className="touch-target px-2 py-3 text-[13px] font-bold underline">{t('remove')}</button>
                )}
            </div>
            <Novidades torcidaSlug={c.slug} ink={ink} />
        </div>
    )
}
