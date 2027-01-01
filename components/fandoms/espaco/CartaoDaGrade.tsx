import Image from 'next/image'
import Link from '@/components/i18n/LocalizedLink'
import { contorno, tinta } from '@/lib/fandoms/cor'
import { BotaoSou, SeloData } from './BotaoSou'
import { SOMBRA, type CartaoTorcida, type TFandoms } from './tipos'

interface Props {
    c: CartaoTorcida
    marcada: boolean
    onAlternar: (grupoId: number) => void
    t: TFandoms
}

export function CartaoDaGrade({ c, marcada, onAlternar, t }: Props) {
    const ink = tinta(c.cor)
    const legenda = c.grupos.length > 2 ? t('groupsCount', { count: c.grupos.length }) : c.grupos.join(' · ')
    return (
        <div key={c.slug} className={`group relative flex min-h-[96px] items-center gap-3 p-3.5 transition-transform hover:-translate-y-0.5 ${SOMBRA} ${contorno(c.cor)}`} style={{ background: c.cor, color: ink }}>
            <span className="relative h-[52px] w-[52px] shrink-0 overflow-hidden bg-[#15102b]">
                {c.foto && <Image src={c.foto} alt={t('photoAlt', { group: c.grupos[0], fandom: c.nome })} fill sizes="52px" className={`object-cover object-top ${c.encerrado ? 'grayscale' : ''}`} />}
            </span>
            <span className="min-w-0 flex-1">
                <Link href={`/fandoms/${c.slug}`} className="block truncate text-[19px] font-black leading-tight after:absolute after:inset-0 after:content-['']">{c.nome}</Link>
                <span className="block truncate text-[12px] font-bold opacity-85">{legenda}{c.ano ? ` · ${c.ano}` : ''}</span>
                {c.encerrado && <span className="block text-[10px] font-black uppercase tracking-widest opacity-75">{t('ended')}</span>}
                <SeloData dias={c.diasProximaData} />
            </span>
            <span className="relative z-10"><BotaoSou grupoId={c.grupoId} marcada={marcada} onAlternar={onAlternar} cor={c.nome} /></span>
        </div>
    )
}
