import { getTranslations } from 'next-intl/server'
import Image from 'next/image'
import { Music, ShoppingBag, Sparkles, Utensils } from 'lucide-react'
import Link from '@/components/i18n/LocalizedLink'
import { postLink } from '@/components/home/postLink'
import { href as rota } from '@/lib/i18n/routes'
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config'
import { intlLocale } from '@/lib/i18n/format'
import { getWPImage, stripHtml, formatDatePt } from '@/lib/utils'
import { AbasCelular } from '@/components/home/AbasCelular'
import { FaixaComSetas } from '@/components/ui/FaixaComSetas'
import { HomeProdutoMini } from '@/components/home/HomeProdutoMini'
import type { EditoriaMontada } from '@/lib/home/editorias'
import type { PrateleirasEditorias } from '@/lib/home/editorias-loja'

/** Ícone do assunto de cada prateleira (K-pop, comida, beleza). */
function IconeDaPrateleira({ chave }: { chave: string }) {
    const Icone = { kpop: Music, doramas: Utensils, cultura: Sparkles }[chave] ?? ShoppingBag
    return <Icone size={18} className="shrink-0" aria-hidden />
}

type Props = {
    editorias: EditoriaMontada[]
    prateleiras?: PrateleirasEditorias
    locale?: Locale
}

/**
 * Editorias em colunas (K-Pop, Doramas e filmes, Cultura e K-Beauty): o visitante
 * escolhe o assunto em vez de percorrer um feed único. Cada coluna é uma barra
 * colorida, uma matéria de abertura e uma lista curta. Coluna com poucos posts some.
 */
export async function HomeEditorias({ editorias: colunas, prateleiras = {}, locale = DEFAULT_LOCALE }: Props) {
    if (!colunas.length) return null
    const t = await getTranslations({ locale, namespace: 'home.editorias' })
    const data = (date: string) => formatDatePt(date, intlLocale(locale))
    const blog = rota('blog', undefined, locale)

    return (
        <section aria-label={t('rotulo')} className="px-0 py-0">
            <AbasCelular rotulo={t('rotulo')} abas={colunas.map(({ coluna }) => ({ chave: coluna.chave, rotulo: t(coluna.chave), cor: coluna.cor }))}
                className={`grid gap-3.5 lg:gap-6 ${colunas.length === 3 ? 'lg:grid-cols-3' : colunas.length === 2 ? 'lg:grid-cols-2' : ''}`}>
                {colunas.map(({ coluna, posts: itens }) => {
                    const [abertura, ...resto] = itens
                    const imagem = getWPImage(abertura._embedded, abertura.featured_image_url)
                    const titulo = stripHtml(abertura.title.rendered)
                    return (
                        <div key={coluna.chave} className="flex min-w-0 flex-col border border-border bg-background">
                            <div className="flex items-center justify-between px-4 py-2.5 text-white" style={{ backgroundColor: coluna.cor }}>
                                <h2 className="font-mono text-[11px] font-black uppercase tracking-[0.14em]">{t(coluna.chave)}</h2>
                                <Link href={`${blog}?category=${coluna.categoria}`} className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] hover:underline">{t('verMais')}</Link>
                            </div>
                            <Link {...postLink(abertura.slug, locale)} className="group block p-4 pb-3">
                                <div className="relative aspect-video overflow-hidden bg-surface">
                                    {imagem && <Image src={imagem.src} alt={imagem.alt || titulo} fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover" />}
                                </div>
                                <p className="mt-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted">{data(abertura.date)}</p>
                                <h3 className="mt-1.5 font-serif text-home-title-sm font-medium text-foreground transition-colors group-hover:text-accent">{titulo}</h3>
                            </Link>
                            <div className="px-4 pb-3">
                                {resto.map(post => {
                                    const img = getWPImage(post._embedded, post.featured_image_url)
                                    const nome = stripHtml(post.title.rendered)
                                    return (
                                        <Link key={post.id} {...postLink(post.slug, locale)} className="group flex items-start gap-3 border-t border-border py-3.5 lg:py-3">
                                            <div className="relative hidden aspect-video w-32 shrink-0 overflow-hidden bg-surface lg:block xl:w-36">
                                                {img && <Image src={img.src} alt={img.alt || nome} fill sizes="144px" className="object-cover" />}
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-[15px] font-bold leading-snug text-foreground transition-colors group-hover:text-accent line-clamp-3 lg:text-[13px]">{nome}</h3>
                                                <p className="mt-1 hidden font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-muted lg:block">{data(post.date)}</p>
                                            </div>
                                        </Link>
                                    )
                                })}
                            </div>
                            {(prateleiras[coluna.chave]?.length ?? 0) > 0 && (
                                <div className="mx-4 mb-4 mt-auto overflow-hidden rounded-xl border-2 bg-surface" style={{ borderColor: coluna.cor }}>
                                    {/* Faixa na cor da coluna: diz de longe se a caixa é de K-pop, de comida ou de beleza. */}
                                    <div className="flex items-center gap-2 px-3 py-2 text-white" style={{ backgroundColor: coluna.cor }}>
                                        <IconeDaPrateleira chave={coluna.chave} />
                                        <p className="min-w-0 flex-1 truncate text-[15px] font-extrabold uppercase tracking-wide">{t(`loja.${coluna.chave}`)}</p>
                                        <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-[0.08em]">{t('loja.naLoja')}</span>
                                    </div>
                                    {/* Fileira com botões de anterior/próximo: mais produtos no mesmo espaço, sem depender de arrastar. */}
                                    <FaixaComSetas className="gap-2 p-2.5" setasNoCelular>
                                        {prateleiras[coluna.chave]!.map((p, i) => <div key={p.id} className="w-[44%] shrink-0 snap-start [&>*]:h-full"><HomeProdutoMini product={p} posicao={i + 1} contexto={`home_editoria_${coluna.chave}`} /></div>)}
                                    </FaixaComSetas>
                                </div>
                            )}
                        </div>
                    )
                })}
            </AbasCelular>
        </section>
    )
}
