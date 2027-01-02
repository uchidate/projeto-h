import { LinkExterno } from '@/components/ui/LinkExterno'
import { Fragment, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import Link from '@/components/i18n/LocalizedLink'
import { dividirObras, type LinkDaSecao, type ObraDaSecao, type SecaoNoHallyuhub } from '@/lib/profiles/secaoNoHallyuhub'

/**
 * Seção "No HallyuHub" da ficha de artista, desenhada dos dados (ver lib/profiles/secaoNoHallyuhub.ts).
 * Todas as obras ficam no HTML: as 10 primeiras à vista e as demais dentro de <details> ("ver mais"), então os links seguem
 * rastreáveis e a tradução só precisa dos rótulos, que vêm das mensagens (profile.artistC.secao), não de texto gravado.
 */

/** Junta nós de React com o conectivo do idioma ("A, B e C" / "A, B, and C" / "A、B、C") sem montar a frase na mão. */
function lista(nodes: ReactNode[], locale: string): ReactNode {
    if (nodes.length <= 1) return nodes[0] ?? null
    const partes = new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).formatToParts(nodes.map((_, i) => String(i)))
    return partes.map((p, i) => (p.type === 'element' ? <Fragment key={i}>{nodes[Number(p.value)]}</Fragment> : <Fragment key={i}>{p.value}</Fragment>))
}

function Obra({ o, como }: { o: ObraDaSecao; como: string }) {
    const detalhe = [o.ano, o.papel ? `${como} ${o.papel}` : ''].filter((x) => x !== null && x !== '').join(', ')
    return (
        <>
            <Link href={`/productions/${o.slug}`}>{o.titulo}</Link>
            {detalhe ? ` (${detalhe})` : ''}
        </>
    )
}

const Externo = ({ url, children }: { url: string; children: ReactNode }) => (
    <LinkExterno href={url}>{children}</LinkExterno>
)

export function SecaoNoHallyuhub({ secao, nome }: { secao: SecaoNoHallyuhub; nome: string }) {
    const t = useTranslations('profile.artistC.secao')
    // O próprio código do idioma ('pt', 'en', 'es', 'ja') já é uma etiqueta válida para Intl.ListFormat.
    const locale = useLocale()
    const { visiveis, resto } = dividirObras(secao.obras)
    const como = t('as')
    const fim = t('end')
    const videos: LinkDaSecao[] = secao.videos
    const gruposAtuais = secao.grupos.filter((g) => !g.ex)
    const gruposEx = secao.grupos.filter((g) => g.ex)

    return (
        <section className="oc-secao-hallyuhub mt-10 profile-prose prose max-w-none prose-a:text-accent prose-a:no-underline dark:prose-invert" aria-label={t('title', { name: nome })}>
            <h2 className="text-lg font-bold">{t('title', { name: nome })}</h2>
            {visiveis.length > 0 && (
                <p>
                    {t('cast')} {lista(visiveis.map((o) => <Obra key={o.slug} o={o} como={como} />), locale)}{fim}
                </p>
            )}
            {resto.length > 0 && (
                <details>
                    <summary className="cursor-pointer font-semibold">{t('seeMore', { count: resto.length })}</summary>
                    <p>{lista(resto.map((o) => <Obra key={o.slug} o={o} como={como} />), locale)}{fim}</p>
                </details>
            )}
            {gruposAtuais.length > 0 && (
                <p>{t('alsoMember')} {lista(gruposAtuais.map((g) => <Link key={g.slug} href={`/groups/${g.slug}`}>{g.nome}</Link>), locale)}{fim}</p>
            )}
            {gruposEx.length > 0 && (
                <p>{t('alsoFormer')} {lista(gruposEx.map((g) => <Link key={g.slug} href={`/groups/${g.slug}`}>{g.nome}</Link>), locale)}{fim}</p>
            )}
            {secao.agencia && <p>{t('agency')} <Link href={`/agencies/${secao.agencia.slug}`}>{secao.agencia.nome}</Link>{fim}</p>}
            {videos.length > 0 && (
                <p>{t('videos')} {lista(videos.map((v) => <Externo key={v.url} url={v.url}>{v.titulo}</Externo>), locale)}{fim}</p>
            )}
            {secao.instagram && <p>{t('instagram')} <Externo url={secao.instagram}>{t('instagramNome')}</Externo>{fim}</p>}
            {secao.wikipedia && <p>{t('wikipedia')} <Externo url={secao.wikipedia}>{t('wikipediaNome')}</Externo>{fim}</p>}
        </section>
    )
}
