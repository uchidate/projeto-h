import { SITE_NAME } from '@/lib/constants/site'
import { getTranslations } from 'next-intl/server'
import { DEFAULT_LOCALE, LOCALE_META, type Locale } from '@/lib/i18n/config'
import { buildAlternates } from '@/lib/i18n/alternates'
import { availableLocales, localizeEntity, semTraducao } from '@/lib/i18n/entity-translation'
import { href } from '@/lib/i18n/routes'
import { rotuloDoSetorEm } from '@/lib/i18n/rotulos-ficha'
import { intlLocale } from '@/lib/i18n/format'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCompanyBySlug, getCompanies, getRelatedCompanies, countCompaniesInChaebolGroup, emojiDoSetor } from '@/lib/wordpress/companies'
import { SITE_URL } from '@/lib/constants/site'
import { stripHtml, getWPImage, slugify, normalizeWPImageHost } from '@/lib/utils'
import { buildWordPressMetadata } from '@/lib/seo/wordpress'
import { buildBreadcrumbSchema, buildOrganizationSchema } from '@/lib/seo/jsonld'
import { JsonLd } from '@/components/seo/JsonLd'
import { WpEditSetter } from '@/components/ui/WpEditContext'
import { LojaEmLinha } from '@/components/loja/LojaEmLinha'
import { CitadoNoBlog } from '@/components/ui/CitadoNoBlog'
import { getVitrineVinculada, buildVitrineMatcher } from '@/lib/wordpress/vitrine'
import { getPostsQueCitam } from '@/lib/wordpress/posts'
import { getMencoesNoAcervo } from '@/lib/wordpress/mentions'
import { MencionadoAcervo } from '@/components/companies/MencionadoAcervo'
import { metaDescription } from '@/lib/seo/metaDescription'
import { ProfileSection } from '@/components/profiles/ProfileSection'
import { GroupAnimatedStats } from '@/components/groups/GroupAnimatedStats'
import { ConexoesChaebol } from '@/components/companies/ConexoesChaebol'
import { CompanyFounderQuote } from '@/components/companies/CompanyFounderQuote'
import { CompanyMilestonesTimeline } from '@/components/companies/CompanyMilestonesTimeline'
import { CabecalhoEmpresa } from '@/components/companies/ficha/CabecalhoEmpresa'
import { ProdutosConhecidos } from '@/components/companies/ficha/ProdutosConhecidos'
import { BarraLateralEmpresa } from '@/components/companies/ficha/BarraLateralEmpresa'
import { EmpresasRelacionadas } from '@/components/companies/ficha/EmpresasRelacionadas'
import { CompanyGallery } from '@/components/companies/CompanyGallery'


type Params = Promise<{ slug: string; locale?: Locale }>

export async function slugsPreGerados() {
    try {
        const { items, totalPages } = await getCompanies({ perPage: 100, orderby: 'date' })
        const slugs = items.map(c => ({ slug: c.slug }))
        if (totalPages > 1) {
            for (let p = 2; p <= totalPages; p++) {
                const { items: more } = await getCompanies({ page: p, perPage: 100 })
                slugs.push(...more.map(c => ({ slug: c.slug })))
            }
        }
        return slugs
    } catch { return [] }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const { slug, locale = DEFAULT_LOCALE } = await params
    const found = await getCompanyBySlug(slug)
    if (!found) return {}
    // Sem tradução publicada: a ficha em português, fora do índice e com canonical no original.
    if (semTraducao(found, locale)) {
        return { ...(await generateMetadata({ params: Promise.resolve({ slug }) })), robots: { index: false, follow: true } }
    }
    const company = localizeEntity(found, locale, 'company')
    const t = await getTranslations({ locale, namespace: 'entity.company' })

    const name = stripHtml(company.title.rendered)
    const korean = company.acf?.name_korean
    const industry = (await rotuloDoSetorEm(company.acf?.industry, locale)) ?? t('defaultIndustry')
    // "CJ ENM (CJ ENM)": o nome coreano cadastrado às vezes repete o próprio nome.
    const showKorean = korean && !korean.toLowerCase().includes(name.toLowerCase())
    // Rank Math primeiro (como artista, grupo e produção); sem ele, o modelo e o excerpt.
    const title = company.meta?.rank_math_title?.trim()
        || (showKorean ? t('metaTitleKorean', { name, korean, industry }) : t('metaTitle', { name, industry }))
    const resumo = stripHtml(company.excerpt?.rendered || company.content?.rendered || '')
    const year = company.acf?.founded_year
    const description = company.meta?.rank_math_description?.trim() || (resumo
        ? metaDescription(resumo)
        : year
            ? t('metaDescriptionFounded', { name, industry: industry.toLowerCase(), year })
            : t('metaDescription', { name, industry: industry.toLowerCase() }))
    const image = getWPImage(company._embedded, company.featured_image_url)
    const url = `${SITE_URL}${href('company', { slug }, locale)}`

    return buildWordPressMetadata({
        title, description, url, image,
        languages: buildAlternates('company', { slug }, locale, availableLocales(found)).languages,
        ogLocale: LOCALE_META[locale].ogLocale,
    })
}

export default async function CompanyPage({ params }: { params: Params }) {
    const { slug, locale = DEFAULT_LOCALE } = await params
    const sourceCompany = await getCompanyBySlug(slug)
    if (!sourceCompany) notFound()
    const company = localizeEntity(sourceCompany, locale, 'company')
    const ui = await getTranslations({ locale, namespace: 'entity.company.ui' })
    // Blog e loja existem só em português: fora dele a ficha não os mostra.
    const soPt = locale === DEFAULT_LOCALE

    const acf = company.acf ?? {}
    const name = stripHtml(company.title.rendered)
    const img = getWPImage(company._embedded, company.featured_image_url)
    const indLabel = await rotuloDoSetorEm(acf.industry, locale)
    const indEmoji = emojiDoSetor(acf.industry)
    const companyUrl = `${SITE_URL}${href('company', { slug }, locale)}`

    // O índice de menções guarda o título em português: na ficha traduzida, `name` é o título traduzido e cairia na busca por texto (LIKE) a cada página.
    const nomeNoAcervo = stripHtml(sourceCompany.title.rendered)
    const [vitrine, posts, mentions] = await Promise.all([
        getVitrineVinculada(acf.linked_products, [name, ...(acf.global_brands ?? []), ...(acf.famous_products ?? [])], `empresa:${slug}`),
        getPostsQueCitam(nomeNoAcervo),
        getMencoesNoAcervo(nomeNoAcervo, 3, { excluirCpt: 'company', excluirSlug: slug }),
    ])

    const hasOwnChaebolGroup = !!acf.chaebol_group && acf.chaebol_group.trim().toLowerCase() !== name.trim().toLowerCase()
    const [relatedCompanies, siblingCount, naLojaMatcher] = await Promise.all([
        getRelatedCompanies(company.id, acf.industry, 6, hasOwnChaebolGroup ? acf.chaebol_group : null),
        hasOwnChaebolGroup ? countCompaniesInChaebolGroup(acf.chaebol_group!) : Promise.resolve(0),
        buildVitrineMatcher(),
    ])
    // Hub só vale a pena com pelo menos mais uma empresa do mesmo grupo no acervo.
    const groupHubHref = hasOwnChaebolGroup && siblingCount > 1 ? href('companyGroup', { slug: slugify(acf.chaebol_group!) }, locale) : null
    // Mesma blindagem contra autorreferência do ConexoesChaebol: sem isso, a
    // seção renderiza vazia (só título) pra fichas como a da Abib.
    const setoresRelacionados: Record<number, string | null> = Object.fromEntries(
        await Promise.all(relatedCompanies.map(async c => [c.id, await rotuloDoSetorEm(c.acf?.industry, locale)] as const)),
    )
    const hasOtherGlobalBrands = (acf.global_brands ?? []).some(b => b.trim().toLowerCase() !== name.trim().toLowerCase())

    const stats = [
        acf.founded_year && { label: ui('founded'), value: String(acf.founded_year) },
        acf.employees && { label: ui('employees'), value: acf.employees.toLocaleString(intlLocale(locale)) },
        acf.revenue && { label: ui('revenue'), value: acf.revenue },
    ].filter((s): s is { label: string; value: string } => Boolean(s))

    // "Nome do produto|URL da imagem" — URL é opcional, mesmo padrão pipe-delimited de awards/milestones
    const products = (acf.famous_products ?? []).map(p => {
        const [prodName, prodImage] = p.split('|').map(s => s.trim())
        return { name: prodName, image: prodImage ? normalizeWPImageHost(prodImage) : null }
    })

    const breadcrumbSchema = buildBreadcrumbSchema([
        { name: `${SITE_NAME}`, url: SITE_URL },
        { name: ui('breadcrumb'), url: `${SITE_URL}${href('companies', undefined, locale)}` },
        { name: name, url: companyUrl },
    ])

    const organizationSchema = buildOrganizationSchema({
        name,
        url: acf.website || companyUrl,
        logo: img?.src,
        description: company.excerpt?.rendered ? stripHtml(company.excerpt.rendered) : undefined,
        foundingDate: acf.founded_year,
        sameAs: [acf.website, acf.instagram].filter((v): v is string => Boolean(v)),
    })

    return (
        <>
            <WpEditSetter postId={company.id} postType="company" />
            <JsonLd data={breadcrumbSchema} />
            <JsonLd data={organizationSchema} />

            <CabecalhoEmpresa name={name} img={img} indEmoji={indEmoji} indLabel={indLabel} acf={acf}
                excerpt={company.excerpt?.rendered} ui={ui} />

            {stats.length > 0 && <GroupAnimatedStats stats={stats} accent="var(--color-accent)" />}

            {/* Produtos mais conhecidos — abre as ofertas da loja sem sair da página */}
            {soPt && products.length > 0 && (
                <ProdutosConhecidos products={products} vitrine={vitrine} indEmoji={indEmoji} slug={slug} ui={ui} />
            )}


            {acf.founder_quote_text && (
                <ProfileSection id="citacao" indented={false}>
                    <CompanyFounderQuote
                        quote={acf.founder_quote_text}
                        author={acf.founder_quote_author || acf.founder || name}
                        context={acf.founder_quote_context}
                        accent="var(--color-accent)"
                    />
                </ProfileSection>
            )}

            {acf.milestones && acf.milestones.length > 0 && (
                <ProfileSection id="historia" indented={false}>
                    <CompanyMilestonesTimeline milestones={acf.milestones} accent="var(--color-accent)" />
                </ProfileSection>
            )}

            {acf.gallery_urls && acf.gallery_urls.length > 0 && (
                <ProfileSection id="galeria" indented={false}>
                    <CompanyGallery name={name} urls={acf.gallery_urls} />
                </ProfileSection>
            )}

            {(hasOwnChaebolGroup || hasOtherGlobalBrands) && (
                <ProfileSection id="conexoes" indented={false}>
                    <ConexoesChaebol
                        companyName={name}
                        chaebolGroup={acf.chaebol_group}
                        groupHubHref={groupHubHref}
                        globalBrands={acf.global_brands}
                    />
                </ProfileSection>
            )}

            <ProfileSection id="conteudo" indented={false}>
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-10">
                    {/* Conteúdo */}
                    <div>
                        {company.content.rendered && (
                            <div className="wp-article-content"
                                dangerouslySetInnerHTML={{ __html: company.content.rendered }} />
                        )}
                    </div>

                    <BarraLateralEmpresa acf={acf} modified={company.modified} locale={locale} ui={ui} />
                </div>
            </ProfileSection>

            {/* Loja e blog */}
            {soPt && (vitrine.length > 0 || posts.length > 0 || mentions.length > 0) && (
                <ProfileSection id="loja-blog" indented={false}>
                    <div className="space-y-6">
                        <LojaEmLinha products={vitrine} bloco="empresa-ficha" contexto={`empresa:${slug}`} title={ui('shopTitle')}
                            href={`/loja/empresa/${slug}`} verTudoLabel={ui('shopSeeAll')} />
                        <CitadoNoBlog posts={posts} />
                        <MencionadoAcervo mentions={mentions} />
                    </div>
                </ProfileSection>
            )}

            {/* Relacionadas */}
            {relatedCompanies.length > 0 && (
                <ProfileSection id="relacionadas" indented={false}>
                    <EmpresasRelacionadas relatedCompanies={relatedCompanies} setoresRelacionados={setoresRelacionados}
                        naLojaMatcher={naLojaMatcher} soPt={soPt} locale={locale} ui={ui} />
                </ProfileSection>
            )}
        </>
    )
}
