import { AmazonForaDoBrasil } from '@/components/amazon/AmazonForaDoBrasil'
import Link from '@/components/i18n/LocalizedLink'
import { juntarSameAs, urlWikipedia } from '@/lib/seo/entidade'
import { useLocale, useTranslations } from 'next-intl'
import { href } from '@/lib/i18n/routes'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'
import type { WPGroup, WPArtist, WPPost, WPAgency } from '@/lib/wordpress/types'
import type { ArchiveHub } from '@/lib/guias/types'
import { getWPImage, stripHtml, parseAcfDate } from '@/lib/utils'
import { formatDate } from '@/lib/i18n/format'
import { labelsFor } from '@/lib/i18n/labels'
import { firstSentence } from '@/lib/seo/firstSentence'
import { SITE_URL } from '@/lib/constants/site'
import { JsonLd } from '@/components/seo/JsonLd'
import type { DiscographyAlbum } from '@/components/groups/GroupDiscography'
import { GroupHero } from '@/components/groups/GroupHero'
import { rotuloDaPosicao } from '@/lib/constants/rotulo-posicao'
import { ScrollToTop } from '@/components/ui/ScrollToTop'
import { ReadingBar } from '@/components/ui/ReadingBar'
import type { Aba } from '@/lib/artists/abas'
import { QuizWidget } from '@/components/ui/QuizWidget'
import { QuizFacts } from '@/components/ui/QuizFacts'
import type { EntityFAQItem } from '@/components/seo/EntityFAQ'
import { renderProfileEntries } from '@/components/profiles/ProfileSection'
import { buildGroupProfileModel, countActiveMembers } from '@/lib/profiles/groupProfile'
import { buildGroupProfileEntries } from '@/components/profiles/GroupProfileBlocks'
import type { EntityOrganizationContext } from '@/lib/agencies/network'
import { toRgba } from '@/lib/theme/color'
import { ProfileProseStyles } from '@/components/profiles/ProfileProseStyles'
import { GroupFichaC } from '@/components/groups/GroupFichaC'
import { ChamadaEmMovimento } from '@/components/movimento/ChamadaEmMovimento'
import type { ItemDoIndice } from '@/lib/movimento/paginas'
import { ProximosShows } from '@/components/agenda/ProximosShows'
import { MarcarGrupoVisto } from '@/components/agenda/MarcarGrupoVisto'
import { isInterstitial } from '@/components/profiles/ProfileSection'
import { RegistrarVisita } from '@/components/artists/lista/RegistrarVisita'
import { CompreEnMexico } from '@/components/ui/CompreEnMexico'
import { LojaDestaque } from '@/components/ui/LojaDestaque'
import { repartirSemRepetir } from '@/lib/wordpress/store-pagina'
import { ShopRelatedSection } from '@/components/ui/ShopRelatedSection'
import type { StoreProduct } from '@/lib/wordpress/store'
import type { MencaoAcervo } from '@/lib/wordpress/mentions'
import { MencionadoAcervo } from '@/components/companies/MencionadoAcervo'

interface Props {
    /** Página em movimento deste grupo, se houver. */
    especial?: ItemDoIndice | null
    group: WPGroup
    members?: WPArtist[]
    relatedPosts?: WPPost[]
    agency?: WPAgency
    organizationContext?: EntityOrganizationContext
    relatedGroups?: WPGroup[]
    discography?: DiscographyAlbum[]
    soloReleases?: Record<string, DiscographyAlbum[]>
    relatedHubs?: ArchiveHub[]
    shopProducts?: StoreProduct[]
    /** true quando shopProducts é a vitrine geral (o grupo ainda não tem produto próprio). */
    shopFallback?: boolean
    /** Empresas que o acervo já associa a este grupo. */
    companyMentions?: MencaoAcervo[]
}

export function GroupDetailPage({ group, members = [], relatedPosts = [], agency, organizationContext, relatedGroups = [], discography = [], soloReleases = {}, relatedHubs = [], shopProducts = [], shopFallback = false, companyMentions = [], especial }: Props) {
    const t = useTranslations('profile')
    const tEntity = useTranslations('entity')
    const tC = useTranslations('profile.groupC')
    const tPos = useTranslations('client.positionsPage')
    const rotuloPosicao = (p: string) => rotuloDaPosicao(tPos, p)
    const locale = useLocale()
    const model = buildGroupProfileModel(group, undefined, locale)
    const {
        name, acf, memberCount, year, disbandYear,
        accent, yearsActive, generation, socialEntries, hasBio,
    } = model
    const image = getWPImage(group._embedded, group.featured_image_url, name)
    const groupUrl = `${SITE_URL}${href('group', { slug: group.slug }, locale)}`

    const agencyName = agency ? stripHtml(agency.title.rendered) : null

    const { formerEntries } = model
    const formerSlugs = new Set(formerEntries.map(e => e.slug))
    const memberPositions = group.member_positions ?? {}
    const activeMembers = members.filter(m => !formerSlugs.has(m.slug))
    const formerMembers = members.filter(m => formerSlugs.has(m.slug))
    // Ex-integrante sem ficha no CPT: entra como nome, não como card com link.
    const carregados = new Set(members.map(m => m.slug))
    const formerSemFicha = formerEntries.filter(e => !carregados.has(e.slug))
    const activeCount = countActiveMembers(members.map(m => m.slug), [...formerSlugs], memberCount)

    // Respostas diretas às buscas reais do GSC ("em que ano o meovv debutou",
    // "empresa do meovv", "quantos integrantes"). O texto antigo de "quem é"
    // ("é apresentado no site em um perfil...") não respondia nada.
    const bioLead = firstSentence(stripHtml(group.content.rendered))
    const debutDate = acf.debut_date && /^\d{8}$|^\d{4}-\d{2}-\d{2}$/.test(acf.debut_date)
        ? formatDate(parseAcfDate(acf.debut_date), undefined, locale)
        : null
    const activeNames = activeMembers.map(member => stripHtml(member.title.rendered))
    const faqItems = [
        {
            question: t('group.faq.whoQ', { name }),
            answer: bioLead || (hasBio ? t('group.faq.whoABio', { name }) : t('group.faq.whoANoBio', { name })),
        },
        year
            ? {
                question: t('group.faq.debutQ', { name }),
                answer: t('group.faq.debutA', { name, year: debutDate ?? String(year), agency: agencyName ? t('group.faq.debutAgency', { agency: agencyName }) : '' }),
            }
            : null,
        activeCount > 0
            ? {
                question: t('group.faq.membersQ', { name }),
                // Nomes só quando todas as integrantes ativas têm ficha: lista
                // parcial numa resposta de "quantos" induziria ao erro.
                answer: activeNames.length === activeCount
                    ? t('group.faq.membersANames', { name, count: activeCount, names: activeNames.join(', ') })
                    : t('group.faq.membersA', {
                        name,
                        count: activeCount,
                        former: formerEntries.length > 0 ? t('group.faq.membersFormer', { count: formerEntries.length }) : '',
                    }),
            }
            : null,
        agencyName
            ? {
                question: t('group.faq.agencyQ', { name }),
                answer: t('group.faq.agencyA', { name, agency: agencyName }),
            }
            : null,
        acf.fandom_name
            ? {
                question: t('group.faq.fandomQ', { name }),
                answer: t('group.faq.fandomA', { name, fandom: acf.fandom_name }),
            }
            : null,
    ].filter(Boolean).slice(0, 5) as EntityFAQItem[]

    /* ── Registro único de blocos (mesma arquitetura do perfil de artista) ────
    // Nav (ReadingBar) e ordem de render derivam DESTA lista — antes eram duas
    // contabilidades manuais (navLinks + JSX solto) na "ordem narrativa:
    // contexto → identidade → profundidade → exploração". Os blocos do grupo
    // usam SectionTitleBar com eyebrows próprios ("Dossiê"/"Formação"), não
    // numeração — todos numbered:false; e todos layout:self porque as seções
    // vivem DENTRO da coluna principal (layout com sidebar), não em page-wrap
    // próprio como no artista.
    */
    const entries = buildGroupProfileEntries({
        group, model, members, activeMembers, formerMembers, formerSemFicha, memberPositions,
        relatedPosts, relatedGroups, discography, agency, agencyName, organizationContext, faqItems, t, locale,
    })


    // Ficha "C" (venceu o teste A/B em 2026-09-27): integrantes primeiro, cinco abas e o resto recolhido no mesmo HTML.
    const magra = members.length === 0 && !model.hasBio
    const { nodes: sectionNodes } = renderProfileEntries(entries, { parentProvidesRail: true, medir: { prefixo: 'ficha-grupo', ids: ['membros', 'discografia', 'relacionados', 'artigos'] } })

    const nodesC: Record<string, React.ReactNode> = {}
    const restoC: React.ReactNode[] = []
    const DESENHADOS = new Set(['sobre', 'membros', 'videos', 'discografia', 'spotify', 'votacao', 'identidade', 'relacionados', 'artigos', 'faq'])
    entries.forEach((e, i) => {
        if (isInterstitial(e) || !e.present) return
        nodesC[e.id] = sectionNodes[i]
        if (!DESENHADOS.has(e.id) && !['analise', 'trajetoria', 'recordes'].includes(e.id)) restoC.push(sectionNodes[i])
    })
    // Como na ficha de artista: cada aba diz o que há e quanto, e a faixa do celular mostra a seção em que a pessoa está.
    const anchorsC = [
        activeMembers.length > 0 && { href: '#membros', label: tC('tabs.membros'), quantos: activeMembers.length },
        (model.videoList.length > 0 || discography.length > 0 || !!acf.spotify) && { href: '#musica', label: tC('tabs.musica'), quantos: discography.length || undefined },
        ((acf.story_chapters ?? []).length > 0) && { href: '#carreira', label: tC('tabs.carreira') },
        (members.length > 1 || !!acf.color) && { href: '#fandom', label: tC('tabs.fandom') },
        relatedPosts.length > 0 && { href: '#ler', label: tC('tabs.ler'), quantos: relatedPosts.length },
    ].filter(Boolean) as Aba[]

    // Cada produto aparece uma vez: os dois da lateral saem da prateleira (antes a mesma lista aparecia nos dois blocos).
    const [[destaqueA, destaqueB]] = repartirSemRepetir(shopProducts.filter(p => !p.descoberta), [2])
    const idsLateral = new Set([destaqueA, destaqueB].filter(Boolean).map(p => p.id))
    const prateleiraGrupo = shopProducts.filter(p => !idsLateral.has(p.id))
    const lojaLateral = destaqueA ? (
        <>
            <LojaDestaque tamanho="grande" product={destaqueA} bloco="ficha-grupo-loja-lateral" contexto={`grupo:${group.slug}:lateral`}
                title={shopFallback ? 'Da nossa Loja' : `Para fãs de ${name}`} />
            {destaqueB && <LojaDestaque tamanho="grande" product={destaqueB} bloco="ficha-grupo-loja-lateral-2" contexto={`grupo:${group.slug}:lateral2`} title="Tem mais na Loja" />}
        </>
    ) : null

    return (
        <>
            <div hidden data-variante="grupo-c" />
            <RegistrarVisita item={{ slug: group.slug, nome: name, foto: image?.src ?? null, papel: acf.type ? labelsFor(locale).groupType(acf.type) : null, tipo: 'grupo' }} />
            <JsonLd
                data={{
                    '@context': 'https://schema.org',
                    '@type': 'MusicGroup',
                    name,
                    alternateName: acf.name_hangul,
                    url: groupUrl,
                    image: image?.src,
                    foundingDate: year ? `${year}` : undefined,
                    genre: 'K-Pop',
                    sameAs: juntarSameAs(
                        [urlWikipedia((acf as { wikipedia_title?: string }).wikipedia_title, group.content?.rendered)],
                        socialEntries.map(s => s.href),
                        acf.website ? [acf.website] : [],
                    ),
                    member: activeMembers.length > 0 ? activeMembers.map(member => {
                        const positions = memberPositions[member.slug] ?? []
                        return {
                            '@type': 'Person',
                            name: stripHtml(member.title.rendered),
                            url: `${SITE_URL}${href('artist', { slug: member.slug }, locale)}`,
                            ...(positions.length > 0 ? { jobTitle: positions.map(rotuloPosicao).join(', ') } : {}),
                        }
                    }) : undefined,
                }}
            />
            <style dangerouslySetInnerHTML={{ __html: `
                .group-accent-text { color: ${accent}; }
                .group-accent-border { border-color: ${toRgba(accent, 0.4)}; }
                .group-accent-bg { background: ${toRgba(accent, 0.08)}; }
                .group:hover .member-card-border {
                    border-color: ${toRgba(accent, 0.45)};
                    box-shadow: 0 20px 40px ${toRgba(accent, 0.1)};
                }
            ` }} />
            <ProfileProseStyles scope="group-bio" accent={accent} />

            <ReadingBar backHref={href('groups', undefined, locale)} backLabel={tEntity('breadcrumb.groups')} tagLabel={generation ?? undefined} tagColor={accent} title={name} pageUrl={groupUrl} pageAnchors={anchorsC.map(a => ({ href: a.href, label: a.quantos ? `${a.label} (${a.quantos})` : a.label }))} caminho={[{ href: href('home', undefined, locale), label: tEntity('breadcrumb.home') }, { href: href('groups', undefined, locale), label: tEntity('breadcrumb.groups') }]} />

            <GroupHero
                groupId={group.id}
                name={name}
                image={image}
                acf={acf}
                accent={accent}
                agencyName={agencyName}
                agencySlug={agency?.slug ?? null}
                generation={generation}
                disbandYear={disbandYear}
                debutYear={year}
                yearsActive={yearsActive}
                totalMembers={activeCount > 0 ? activeCount : members.length}
                temClipes={model.videoList.length > 0}
                chamada={<ChamadaEmMovimento item={especial} />}
                rostos={activeMembers.map(m => ({
                    slug: m.slug, nome: stripHtml(m.title?.rendered ?? ''),
                    foto: getWPImage(m._embedded, m.featured_image_url)?.src,
                    posicao: (memberPositions[m.slug] ?? []).map(rotuloPosicao).join(', '),
                }))}
            />

            <GroupFichaC
                agenda={<><MarcarGrupoVisto grupoId={group.id} /><ProximosShows grupoId={group.id} locale={locale} /></>}
                group={group} model={model} activeMembers={activeMembers} formerMembers={formerMembers} formerSemFicha={formerSemFicha} memberPositions={memberPositions}
                relatedGroups={relatedGroups} relatedPosts={relatedPosts} discography={discography} soloReleases={soloReleases}
                agencyName={agencyName} generation={generation} magra={magra}
                lojaLateral={lojaLateral} nodes={nodesC} resto={restoC} quiz={<QuizFacts entityId={group.id} entitySlug={group.slug} entityType="group" entityName={name} />}
            />
            <ShopRelatedSection bloco="ficha-grupo-loja" title={shopFallback ? 'Para sua coleção' : `${name} na sua coleção`} products={prateleiraGrupo}
                href={shopFallback ? '/loja' : `/loja/grupo/${group.slug}`} verTudoLabel={shopFallback ? 'Ver toda a loja' : `Ver tudo de ${name}`}
                contexto={shopFallback ? 'grupo:fallback' : `grupo:${group.slug}`} />
            <CompreEnMexico locale={locale} contexto={`grupo:${group.slug}:mx`} />
            {locale === 'en' && (
                <div className="page-wrap py-6">
                    <AmazonForaDoBrasil tipo="grupo" slug={group.slug} nome={name} />
                </div>
            )}
            {companyMentions.length > 0 && (
                <div className="page-wrap py-6">
                    <MencionadoAcervo mentions={companyMentions} title="Marcas associadas no acervo" />
                </div>
            )}

            {/* Guias só existem em português. */}
            {locale === DEFAULT_LOCALE && relatedHubs.length > 0 && (
                <div className="page-wrap py-8 border-t border-border/40">
                    <div className="mb-4">
                        <p className="font-mono text-[10px] font-black uppercase tracking-[0.14em] text-muted">{t('explore')}</p>
                        <h2 className="text-[18px] font-black tracking-[-0.03em]">{t('relatedGuides')}</h2>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {relatedHubs.map(hub => (
                            <Link key={hub.slug} href={`/guias/${hub.slug}`}
                                className="touch-target border border-border bg-surface p-4 transition-colors hover:border-accent/60 hover:bg-accent/5">
                                <h3 className="text-[15px] font-black leading-snug text-foreground">{hub.shortTitle}</h3>
                                <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-muted">{hub.description}</p>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            <QuizWidget category="k-pop" />

            <ScrollToTop />
        </>
    )
}
