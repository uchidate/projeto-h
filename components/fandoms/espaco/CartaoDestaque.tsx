import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { contorno, tinta } from '@/lib/fandoms/cor'
import { BotaoSou, SeloData } from './BotaoSou'
import { SOMBRA_G, type CartaoTorcida, type TFandoms } from './tipos'

interface Props {
    c: CartaoTorcida
    marcada: boolean
    onAlternar: (grupoId: number) => void
    t: TFandoms
}

export function CartaoDestaque({ c, marcada, onAlternar, t }: Props) {
    const ink = tinta(c.cor)
    return (
        <div key={c.slug} className={`group relative flex h-[190px] flex-col justify-between overflow-hidden p-4 transition-transform hover:-translate-y-1 sm:h-[220px] sm:p-5 ${SOMBRA_G} ${contorno(c.cor)}`} style={{ background: c.cor, color: ink }}>
            <span className="relative z-10 flex items-start justify-between gap-2">
                <span className="relative block h-14 w-14 overflow-hidden bg-[#15102b]">
                    {c.foto && <Image src={c.foto} alt={t('photoAlt', { group: c.grupos[0], fandom: c.nome })} fill sizes="56px" className="object-cover object-top" />}
                </span>
                <BotaoSou grupoId={c.grupoId} marcada={marcada} onAlternar={onAlternar} cor={c.nome} />
            </span>
            <span className="relative">
                <Link href={`/fandoms/${c.slug}`} className="block font-[family-name:var(--font-playfair)] text-[38px] font-extrabold leading-none after:absolute after:inset-[-200px_-40px_-40px_-40px] after:content-[''] sm:text-[46px]">{c.nome}</Link>
                <span className="mt-1 block text-[13px] font-bold">{c.grupos[0]}{c.ano ? ` · ${c.ano}` : ''}</span>
                <SeloData dias={c.diasProximaData} />
            </span>
        </div>
    )
}
