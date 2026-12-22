// Subpath `/config`, nao a raiz: importar `withSentryConfig` do pacote principal
// esta deprecado desde o @sentry/nextjs 10 e para de funcionar no v11. O aviso
// saia duas vezes em cada build — uma por processo que carrega este arquivo.
import { withSentryConfig } from '@sentry/nextjs/config'
import createNextIntlPlugin from 'next-intl/plugin'
import { SECURITY_HEADERS } from './lib/security/headers.mjs'
import { rewritesDasRotasMigradas } from './lib/i18n/rotas-migradas.mjs'
import { destinoEmPt } from './lib/i18n/endereco-pt.mjs'
import { SITE_DOMAIN, WORDPRESS_HOST, UMAMI_ORIGIN, identidadeFaltando } from './lib/constants/identidade.mjs'

// Build de producao sem a identidade do site configurada publicaria nome e
// dominio de exemplo. Aborta aqui, antes de compilar. Ver identidade.mjs.
if (process.env.NODE_ENV === 'production' && process.env.IDENTIDADE_PERMITE_PADRAO !== '1') {
    const faltando = identidadeFaltando()
    if (faltando.length > 0) {
        throw new Error(`Identidade do site ausente no build: ${faltando.join(', ')}`)
    }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
    // Dev em worktree (~/hh-work/wt-pub): o node_modules é symlink para fora da raiz e o Turbopack o recusa.
    // HH_TURBOPACK_ROOT=$HOME amplia a raiz só quando definido; build de produção não usa.
    ...(process.env.HH_TURBOPACK_ROOT ? { turbopack: { root: process.env.HH_TURBOPACK_ROOT } } : {}),
    output: 'standalone',
    // Proteção de descompasso de versão. Página aberta no build antigo que
    // navega depois de um deploy mandava o estado do roteador no formato velho
    // e o servidor novo respondia 500 ("The router state header was sent but
    // could not be parsed" — PHP-28, 10 eventos minutos após cada deploy). Com
    // um id por build, o Next detecta a troca e faz navegação completa.
    //
    // O id é o hash da ÁRVORE (scripts/lib/artefato.sh), o mesmo da release do
    // Sentry: build de conteúdo idêntico reaproveita a imagem e mantém o id.
    deploymentId: process.env.NEXT_DEPLOYMENT_ID || process.env.NEXT_PUBLIC_SENTRY_RELEASE || undefined,
    poweredByHeader: false,
    // O `next build` roda o tsc de novo (~34s no build do Docker), e o type-check
    // ja barra o merge no quality.yml. So o build da imagem o pula (Dockerfile);
    // `next build` local continua checando tipos.
    typescript: { ignoreBuildErrors: process.env.SKIP_BUILD_TYPECHECK === '1' },
    // Nao existe mais bloco `eslint` aqui: o Next 16 removeu a opcao e passou a
    // avisar "Unrecognized key(s) in object: 'eslint'" a cada build. O build
    // simplesmente nao roda mais ESLint, entao o antigo `ignoreDuringBuilds`
    // deixou de ter o que desligar.
    //
    // O lint continua onde sempre esteve de fato: `npm run lint` no quality.yml e
    // no gate do deploy. A razao original do flag (ESLint 9 + eslint-config-next
    // gerando JSON circular durante o build) ficou obsoleta junto com a opcao.
    // Prazo de cada página na geração estática (padrão do Next: 60 s). A listagem /groups faz 3 consultas
    // pesadas ao WP por idioma (~1,4 MB cada) e, com o build no mesmo servidor do WP sob carga, passou de 60 s nas
    // 3 tentativas e derrubou o deploy caa13b2 (19/12/2026: "Failed to build /[locale]/groups/page ... after 3
    // attempts"). Só alonga o build lento; a navegação pública não usa isto.
    staticPageGenerationTimeout: 180,
    experimental: {
        staleTimes: {
            dynamic: 0,
            static: 3600,
        },
        webpackBuildWorker: true,
        // Geração estática: ~1.091 páginas e ~2.300 chamadas ao WP no mesmo servidor do WP
        // (load até 16 em 4 núcleos). O limite de páginas por worker reduz rajadas, e
        // lib/wordpress/client.ts limita também os fetches concorrentes ao WP.
        staticGenerationMaxConcurrency: 4,
        staticGenerationRetryCount: 2,
        // `inlineCss` desligado em 2026-09-14 (ligado no #50 um dia antes).
        // O CSS do Tailwind tem 231KB sem compressão e o Next o embute não só no
        // <style> do HTML, mas também no payload RSC — HTML (2x), `.rsc` e
        // segmentos. Medido na imagem de produção: 3.568 arquivos pré-renderizados
        // carregavam a mesma cópia, ~800MB dos 1,4GB de `.next/server/app`
        // (imagem de 1,89GB). E como vai no RSC, cada navegação interna e cada
        // prefetch de link rebaixava o CSS, que com <link> fica em cache.
        // O ganho era só remover ~30KB (gzip) bloqueantes na primeira visita.
        // 404 com o site em volta para URL sem rota — ver app/global-not-found.tsx.
        globalNotFound: true,
    },
    images: {
        minimumCacheTTL: 31536000, // 1 ano — imagens WP são imutáveis por URL
        // Larguras aceitas pelo otimizador: as padrão do Next 16 mais 512.
        // O Bingbot (e outros) pedem `/_next/image?...&w=512` e recebiam 400
        // (`"w" parameter (width) of 512 is not allowed`): 2.823 respostas em
        // 72h, medido em 2026-09-23, todas da aplicação e 93% antes da regra de
        // país na Cloudflare. As URLs vêm de fora (não estão no HTML atual), então
        // o jeito de não devolver erro a robô é aceitar a largura.
        imageSizes: [32, 48, 64, 96, 128, 256, 384, 512],
        // Next 16 só aceita os valores de `quality` explicitados aqui (o padrão
        // implícito é [75] só). 20/45 são os que os heróis full-bleed passam a
        // usar (fundo borrado e fundo de produção) — sem isto, a imagem quebra
        // com 400 em vez de otimizar.
        qualities: [20, 45, 75],
        remotePatterns: [
            // WordPress media servido pelo mesmo domínio
            {
                protocol: 'https',
                hostname: SITE_DOMAIN,
                pathname: '/wp-content/uploads/**',
            },
            // Imagens antigas com URL ja gravada no banco apontando pro dominio
            // anterior (guid/featured_image_url historicos) — mantido durante
            // a transicao para nao quebrar posts existentes.
            {
                protocol: 'https',
                hostname: WORDPRESS_HOST.replace(/^www\./, ''),
                pathname: '/wp-content/uploads/**',
            },
            // CDN de imagens externas (TMDb, etc.)
            {
                protocol: 'https',
                hostname: 'image.tmdb.org',
            },
            {
                protocol: 'https',
                hostname: '**.wp.com',
            },
            {
                protocol: 'https',
                hostname: 'img.youtube.com',
            },
            {
                protocol: 'https',
                hostname: 'i.ytimg.com',
            },
            // Avatar do Google OAuth
            {
                protocol: 'https',
                hostname: 'lh3.googleusercontent.com',
            },
            // Gravatar (avatares WordPress)
            {
                protocol: 'https',
                hostname: 'secure.gravatar.com',
            },
            {
                protocol: 'https',
                hostname: 'www.gravatar.com',
            },
            // Imagens de produto da loja (afiliados) — únicos dois hosts em uso
            // hoje nos store_products; sem isto o <Image> precisa de
            // `unoptimized` e baixa o arquivo original inteiro, sem redimensionar.
            {
                protocol: 'https',
                hostname: 'http2.mlstatic.com',
            },
            {
                protocol: 'https',
                hostname: '*.img.susercontent.com',
            },
        ],
    },
    async rewrites() {
        // Todos os desvios `?filtro` → `<lista>/filtrado` saem de lib/i18n/rotas-migradas.mjs.
        return {
            beforeFiles: [
                // Rotas já migradas para `app/[locale]`: o português continua sem prefixo na URL pública e
                // é servido internamente como `/pt/...`. O `/pt/...` digitado direto responde 404 no proxy.ts.
                // Lista única em lib/i18n/rotas-migradas.mjs (conferida por teste contra o registro e os arquivos).
                ...rewritesDasRotasMigradas(),
            ],
            afterFiles: [
            // O IndexNow exige o arquivo de verificação na raiz, com o nome da
            // própria chave. O padrão é restrito ao alfabeto da especificação e a
            // 8-128 caracteres para não capturar nenhum outro .txt; e este array
            // roda depois de `public/`, então robots.txt e ads.txt continuam
            // sendo servidos como arquivos estáticos.
                {
                    source: '/:key([a-zA-Z0-9-]{8,128}).txt',
                    destination: '/api/indexnow/key/:key',
                },
                // Umami servido pelo proprio dominio.
                //
                // O subdominio `umami.` com `/script.js` casa com padroes de listas
                // de bloqueio (EasyPrivacy), e o visitante bloqueado simplesmente
                // nao e contado — perda silenciosa, que aparece como queda de
                // audiencia sem causa. Servido de primeira parte, sob um caminho
                // neutro, o tracker deixa de casar com essas regras.
                {
                    source: '/stats/script.js',
                    destination: `${UMAMI_ORIGIN}/script.js`,
                },
                {
                    source: '/stats/api/send',
                    destination: `${UMAMI_ORIGIN}/api/send`,
                },
            ],
        }
    },
    async redirects() {
        const antigos = [
            // Caminho convencional; o índice dinâmico canônico permanece em
            // /sitemap-static.xml por compatibilidade com Search Console.
            { source: '/sitemap.xml', destination: '/sitemap-static.xml', permanent: true },
            // A rota /hubs/ virou /guias/ e o slug mudou junto, entao um curinga
            // /hubs/:slug -> /guias/:slug cairia noutro 404. Mapeamento explicito.
            // Sem tráfego nos ultimos 28 dias, mas a URL antiga esta indexada.
            // Aponta direto para o blog (ver redirect de /guias/grupos-4a-geracao-kpop
            // abaixo): sem isso encadearia dois redirects para o mesmo destino.
            { source: '/hubs/grupos-kpop-4a-geracao', destination: '/blog/melhores-grupos-kpop-4a-geracao', permanent: true },
            // Canibalização de SEO (22/09/2026): /guias/grupos-4a-geracao-kpop e
            // /blog/melhores-grupos-kpop-4a-geracao disputavam a mesma busca
            // ("grupos da 4ª geração"), título quase idêntico, nenhum dos dois subia
            // no Google (posição 6-9 em 28 dias). O post do blog é o conteúdo mais
            // forte (2785 vs 958 palavras); o guia virou redirect.
            { source: '/guias/grupos-4a-geracao-kpop', destination: '/blog/melhores-grupos-kpop-4a-geracao', permanent: true },
            // O guia de sobrevivência usava o mesmo filtro do de thriller (mesma lista de 428 itens) e foi tirado do índice (2026-10-25).
            { source: '/guias/doramas-sobrevivencia-coreanos', destination: '/guias/doramas-thriller-coreanos', permanent: true },
            // Dois guias de boy groups com o mesmo título e a mesma lista (28/11/2026). Ficou o de mais
            // impressões no Search Console (1405 × 224 em 28 dias); vale para os endereços traduzidos.
            { source: '/guias/grupos-kpop-boy-groups-famosos', destination: '/guias/grupos-masculinos-kpop', permanent: true },
            { source: '/en/guides/famous-k-pop-boy-groups', destination: '/en/guides/k-pop-boy-groups', permanent: true },
            { source: '/es/guides/boy-groups-famosos-de-kpop', destination: '/es/guides/boy-groups-de-kpop', permanent: true },
            { source: '/ja/guides/famous-k-pop-boy-groups', destination: '/ja/guides/k-pop-boy-groups', permanent: true },
            // Guia duplicado consolidado em 2026-11-02: os dois textos respondiam "lámen de caldo
            // ou molho seco". O guia de compra (29444) ficou e recebeu a seção sobre picância; o outro
            // não tinha impressões em 90 dias.
            { source: '/blog/lamen-coreano-caldo-molho-seco-picancia', destination: '/blog/lamen-coreano-no-brasil-preco-por-pacote', permanent: true },
            // Artigo despublicado em 2026-09-15: todo o texto partia da premissa de
            // que o MEOVV era da HYBE (e comparava o grupo com ILLIT e LE SSERAFIM
            // "dentro da empresa"). O MEOVV e da The Black Label. A ficha do grupo,
            // corrigida no mesmo dia, responde as mesmas buscas com os dados certos.
            { source: '/blog/meovv-hybe-grupo-felino-meow-kpop', destination: '/groups/meovv', permanent: true },
            // Fandom do TWS: a ficha dizia "TWSONE" e o nome oficial é "42" (corrigido em
            // 2026-11-03). O slug da torcida vem do nome, então /fandoms/twsone passou a 404.
            { source: '/fandoms/twsone', destination: '/fandoms/42', permanent: true },
            // Notícias duplicadas consolidadas em 2026-09-15: o pipeline publicou o
            // mesmo fato duas vezes em 24-48h. Duas páginas quase iguais competem
            // entre si e o Google tende a indexar só uma ("Descoberta, não
            // indexada"). Fica a versão mais completa e com mais impressões.
            { source: '/blog/cantora-kim-yoon-seol-de-singer-again-4-morre-aos-27-anos', destination: '/blog/morre-kim-yoon-seol-cantora-de-singer-again-4-aos-27-anos', permanent: true },
            { source: '/blog/boynextdoor-abre-primeira-turne-mundial-com-shows-em-seul', destination: '/blog/boynextdoor-esgota-pre-venda-e-abre-primeira-turne-mundial-em-seul', permanent: true },
            { source: '/blog/mr-kim-com-so-ji-sub-bate-recorde-de-audiencia-e-lidera-o-netflix-global', destination: '/blog/chief-kim-com-so-ji-sub-bate-recorde-de-audiencia-e-chega-ao-top-10-em-73-paises', permanent: true },
            { source: '/blog/nct-127-firma-parceria-com-sm-apos-recontrato-de-todos-os-membros', destination: '/blog/todos-os-sete-integrantes-do-nct-127-renovam-contrato-com-a-sm-entertainment', permanent: true },
            // Perfis do tripleS com o slug de outro nome, herdado da importação (2026-11-22): o título e o
            // texto já falavam da integrante certa; as versões em inglês já tinham o slug certo.
            { source: '/blog/lee-nak-young-triples', destination: '/blog/kim-na-kyoung-triples', permanent: true },
            { source: '/blog/lee-so-hyun-triples-artigo', destination: '/blog/park-so-hyun-triples', permanent: true },
            { source: '/blog/hwang-joo-bin-triples', destination: '/blog/joobin-triples', permanent: true },
            { source: '/blog/lee-seo-yeon-triples-artigo', destination: '/blog/yoon-seo-yeon-triples', permanent: true },
            { source: '/blog/kim-hye-rin-triples-artigo', destination: '/blog/jeong-hye-rin-triples', permanent: true },
            // A versão em inglês usa o slug do PT (/en/blog/<slug-pt>), então o endereço antigo em inglês também muda.
            { source: '/en/blog/lee-nak-young-triples', destination: '/en/blog/kim-na-kyoung-triples', permanent: true },
            { source: '/en/blog/lee-so-hyun-triples-artigo', destination: '/en/blog/park-so-hyun-triples', permanent: true },
            { source: '/en/blog/hwang-joo-bin-triples', destination: '/en/blog/joobin-triples', permanent: true },
            { source: '/en/blog/lee-seo-yeon-triples-artigo', destination: '/en/blog/yoon-seo-yeon-triples', permanent: true },
            { source: '/en/blog/kim-hye-rin-triples-artigo', destination: '/en/blog/jeong-hye-rin-triples', permanent: true },
            // Posts do blog reescritos em 2026-10 (i18n D5-a): o slug antigo afirmava
            // fato que o texto corrigido não sustenta (nome errado, 'queda', 'sold-out'...).
            // O slug novo reflete o título atual; o antigo continua indexado.
            { source: '/blog/jisoo-blackpink-irmao-kim-jung-hoon-caso-2025', destination: '/blog/jisoo-blackpink-caso-do-irmao-reportagens-2025', permanent: true },
            { source: '/blog/exo-a-geracao-que-vendeu-30-milhoes-de-albuns', destination: '/blog/exo-de-12-integrantes-em-2012-ao-reverxe-em-2026', permanent: true },
            { source: '/blog/nct-dream-choro-palco-encerramento-tour-dream-the-future-seoul', destination: '/blog/nct-dream-encerra-the-dream-show-4-com-seis-shows-em-seul', permanent: true },
            { source: '/blog/kwon-eunbi-nao-renova-woollim-entertainment-queda-agencia', destination: '/blog/kwon-eunbi-deixa-woollim-entertainment-anuncio-e-nova-agencia', permanent: true },
            { source: '/blog/newjeans-ascensao-meteorica-futuro', destination: '/blog/newjeans-do-debut-a-2026-recordes-disputa-com-a-ador-e-volta', permanent: true },
            { source: '/blog/blackpink-comeback-2026-o-que-esperar', destination: '/blog/blackpink-deadline-ep-2026-vendas-paradas-e-turne', permanent: true },
            { source: '/blog/kim-chae-won-da-le-sserafim-suspende-atividades-por-dor-na-garganta', destination: '/blog/kim-chae-won-le-sserafim-suspende-atividades-por-dor-no-pescoco', permanent: true },
            { source: '/blog/nuest-produce-101-pledis-hybe-relancamento', destination: '/blog/nuest-do-debut-em-2012-ao-fim-do-contrato-em-2022', permanent: true },
            { source: '/blog/tempest-yuehua-i-land-2-bad-blood-kpop', destination: '/blog/tempest-da-estreia-em-2022-a-turne-as-i-am', permanent: true },
            { source: '/blog/illit-belift-lab-magnetic-polemica-newjeans-kpop', destination: '/blog/illit-de-magnetic-a-pausa-de-moka', permanent: true },
            { source: '/en/blog/day6-closes-10-year-tour-with-3-sold-out-shows-at-kspo-dome', destination: '/en/blog/day6-closes-10-year-tour-with-3-shows-at-kspo-dome', permanent: true },
            // Faixas do EP AMORTAGE (Jisoo) sem conteúdo próprio: consolidadas no post do EP.
            { source: '/blog/hugs-and-kisses-jisoo-traducao-significado', destination: '/blog/amortage-jisoo-album-completo-analise-traducao', permanent: true },
            { source: '/blog/tears-jisoo-traducao-significado', destination: '/blog/amortage-jisoo-album-completo-analise-traducao', permanent: true },
            { source: '/blog/your-love-jisoo-traducao-significado', destination: '/blog/amortage-jisoo-album-completo-analise-traducao', permanent: true },
            // Posts de boato/opinião sem 2+ fontes de imprensa, despublicados (sem ação sobre ficha).
            { source: '/blog/acusacoes-falsas-jennie-blackpink-ataques-bts-rm-kanye-west', destination: '/blog', permanent: true },
            { source: '/blog/suga-bts-criticas-visuais-post-viral-netflix-bts-the-return', destination: '/blog', permanent: true },
            // Posts de perfil sobre nomes que não constam no elenco do grupo (conferido na Wikipédia en/ko e no TMDB): despublicados.
            { source: '/blog/joo-won-8turn-artigo', destination: '/groups/8turn', permanent: true },
            { source: '/blog/myung-suk-8turn-artigo', destination: '/groups/8turn', permanent: true },
            { source: '/blog/yong-geun-8turn-artigo', destination: '/groups/8turn', permanent: true },
            { source: '/blog/yoon-dong-8turn-artigo', destination: '/groups/8turn', permanent: true },
            { source: '/blog/kyung-ho-8turn-artigo', destination: '/groups/8turn', permanent: true },
            { source: '/blog/sung-ji-min-just-b', destination: '/groups/just-b', permanent: true },
            { source: '/blog/kim-da-bin-lapillus-artigo', destination: '/groups/lapillus', permanent: true },
            { source: '/blog/oh-ha-dam-lapillus', destination: '/groups/lapillus', permanent: true },
            { source: '/blog/lee-na-hyun-h1key', destination: '/groups/h1-key', permanent: true },
            { source: '/blog/yang-ye-lin-h1key', destination: '/groups/h1-key', permanent: true },
            { source: '/blog/jung-myung-hwa-classy', destination: '/groups/classy', permanent: true },
            { source: '/blog/kim-se-bin-classy', destination: '/groups/classy', permanent: true },
            { source: '/blog/shin-bo-eun-classy', destination: '/groups/classy', permanent: true },
            { source: '/blog/jungkook-bts-acusacao-comportamento-improprio-tiktok-izna-jungeun', destination: '/blog', permanent: true },
            // Faixas que não existem no álbum ROSIE (tracklist: 12 faixas, 6/12/2024):
            // os posts descreviam e 'traduziam' músicas inexistentes e foram despublicados.
            // O álbum é tratado no post de análise abaixo.
            { source: '/blog/dry-flowers-rose-blackpink-traducao-significado', destination: '/blog/rosie-rose-blackpink-album-completo-analise', permanent: true },
            { source: '/blog/tell-me-what-to-do-rose-blackpink-traducao-significado', destination: '/blog/rosie-rose-blackpink-album-completo-analise', permanent: true },
            { source: '/blog/dance-till-the-day-rose-blackpink-traducao-significado', destination: '/blog/rosie-rose-blackpink-album-completo-analise', permanent: true },
            { source: '/blog/do-it-again-rose-blackpink-traducao-significado', destination: '/blog/rosie-rose-blackpink-album-completo-analise', permanent: true },
            { source: '/blog/like-it-should-be-rose-blackpink-traducao-significado', destination: '/blog/rosie-rose-blackpink-album-completo-analise', permanent: true },
            { source: '/blog/hard-to-love-rose-blackpink-traducao-significado', destination: '/blog/rosie-rose-blackpink-album-completo-analise', permanent: true },
            // Faixas de ROSIE sem fonte própria suficiente para uma página: o crédito de
            // cada uma está nas páginas do álbum e dos singles; o post antigo reproduzia a letra.
            { source: '/blog/not-the-same-rose-blackpink-traducao-significado', destination: '/blog/rosie-rose-blackpink-album-completo-analise', permanent: true },
            { source: '/blog/stay-a-little-longer-rose-blackpink-traducao-significado', destination: '/blog/rosie-rose-blackpink-album-completo-analise', permanent: true },
            { source: '/blog/gameboy-rose-blackpink-traducao-significado', destination: '/blog/rosie-rose-blackpink-album-completo-analise', permanent: true },
            { source: '/blog/too-bad-rose-blackpink-traducao-significado', destination: '/blog/rosie-rose-blackpink-album-completo-analise', permanent: true },
            // Páginas de faixas do ROSIE reescritas sem a letra (que não era verificável):
            // o slug 'traducao-significado' não descreve mais o conteúdo.
            { source: '/blog/toxic-till-the-end-rose-blackpink-traducao-significado', destination: '/blog/toxic-till-the-end-rose-creditos-clipe-paradas', permanent: true },
            { source: '/blog/apt-rose-bruno-mars-traducao-significado', destination: '/blog/apt-rose-bruno-mars-creditos-jogo-paradas', permanent: true },
            { source: '/blog/number-one-girl-rose-blackpink-traducao-significado', destination: '/blog/number-one-girl-rose-lancamento-creditos-paradas', permanent: true },
            // Artistas duplicados mesclados em 2026-07-05 (mesmo artista, dois posts
            // no WP — slug "-2" era sempre o duplicado removido). Alguns já tinham
            // histórico real de busca no Google (ex: bona-2 com 568 impressões em
            // 28 dias) — sem redirect, viram 404 puro e perdem esse posicionamento.
            { source: '/artists/yves-loona-2', destination: '/artists/yves-loona', permanent: true },
            { source: '/artists/bona-2', destination: '/artists/bona', permanent: true },
            { source: '/artists/nana-2', destination: '/artists/nana', permanent: true },
            { source: '/artists/ryujin-2', destination: '/artists/ryujin', permanent: true },
            { source: '/artists/koo-jun-hoe-2', destination: '/artists/koo-jun-hoe', permanent: true },
            { source: '/artists/sooyoung-choi-2', destination: '/artists/sooyoung-choi', permanent: true },
            { source: '/artists/byun-jin-su-2', destination: '/artists/byun-jin-su', permanent: true },
            { source: '/artists/hyomin-2', destination: '/artists/hyomin', permanent: true },
            { source: '/artists/shin-dong-ryeok-2', destination: '/artists/shin-dong-ryeok', permanent: true },
            // Yoona (Girls' Generation) tinha duas fichas com o mesmo nome real e
            // data de nascimento: `yoona` (ligada ao grupo) e `yoona-2`, que era
            // onde estava o dossiê. O dossiê foi movido para a canônica e a
            // duplicata virou draft, com _oc_duplicata_de registrado.
            { source: '/artists/yoona-2', destination: '/artists/yoona', permanent: true },
            // Jungwoo (NCT) tinha duas fichas com a mesma data de nascimento:
            // `jungwoo` (créditos, foto, NCT DOJAEJUNG) e `jungwoo-nct` (dossiê).
            // O dossiê e o grupo NCT foram para a canônica; a duplicata vira draft.
            { source: '/artists/jungwoo-nct', destination: '/artists/jungwoo', permanent: true },
            // Lee Ji-hoon (1979): `lee-ji-hoon-2159482` duplicava `lee-ji-hoon`,
            // mesma data de nascimento; o único crédito foi movido.
            { source: '/artists/lee-ji-hoon-2159482', destination: '/artists/lee-ji-hoon', permanent: true },
            // Park Min-young tinha duas fichas: `park-min-young` (id 712, com data de
            // nascimento, imagem e bio propria) e `park-min-young-2` (id 11256), um stub
            // com a bio generica automatica. A duplicata virou draft, com _oc_duplicata_de.
            { source: '/artists/park-min-young-2', destination: '/artists/park-min-young', permanent: true },
            // Produção duplicada: "Agent Kim Reactivated" e "Manager Kim" sao a
            // mesma serie (김부장, SBS, 2026, TMDB 296206). A ficha duplicada
            // estava vazia — sem sinopse, elenco, ano ou tmdb_id — e mesmo assim
            // recebia 72 acessos por semana, dividindo com os 84 da canonica.
            // Artistas duplicados mesclados em 2026-08-30: 26 pessoas tinham duas
            // fichas cada (mesmo name_hangul e mesma data de nascimento). O padrao
            // era sempre o mesmo — um post vindo do catalogo de producoes, com
            // creditos de elenco e data em YYYYMMDD, e outro vindo da importacao de
            // idols, com sufixo de grupo no slug e data em YYYY-MM-DD. Os creditos de
            // elenco foram migrados para a canonica, os metadados ausentes copiados,
            // e a duplicata virou draft com _oc_duplicata_de registrado.
            { source: '/artists/sung-ji-min', destination: '/artists/lim-ji-min', permanent: true },
            { source: '/artists/park-jun-hyeong', destination: '/artists/hyeong-jun', permanent: true },
            { source: '/artists/jaehyuk-treasure', destination: '/artists/yoon-jae-hyuk', permanent: true },
            { source: '/artists/riwon-classy', destination: '/artists/kim-riwon', permanent: true },
            { source: '/artists/cha-ung-gi-to1', destination: '/artists/cha-woong-ki', permanent: true },
            { source: '/artists/kim-hye-bin', destination: '/artists/lee-hye-bin', permanent: true },
            { source: '/artists/kim-jin-woo-2', destination: '/artists/kim-jin-woo', permanent: true },
            { source: '/artists/kim-ji-sook-rainbow', destination: '/artists/kim-ji-sook-2047233', permanent: true },
            { source: '/artists/kim-se-jeong', destination: '/artists/kim-sejeong', permanent: true },
            { source: '/artists/park-chan-ace', destination: '/artists/kang-yu-chan', permanent: true },
            { source: '/artists/choi-jong-hyun', destination: '/artists/jr', permanent: true },
            { source: '/artists/park-jeong-hwa-exid', destination: '/artists/park-jeong-hwa-2', permanent: true },
            { source: '/artists/hong-so-yeong', destination: '/artists/hong-so-young', permanent: true },
            { source: '/artists/dawon-1875791', destination: '/artists/dawon', permanent: true },
            { source: '/artists/park-jun-q', destination: '/artists/kang-joon-kyu', permanent: true },
            { source: '/artists/han-eun-ji-everglow', destination: '/artists/han-eunji', permanent: true },
            { source: '/artists/moon-hee-joon-hot', destination: '/artists/moon-hee-joon', permanent: true },
            { source: '/artists/yoo-na-yun', destination: '/artists/kim-na-yun', permanent: true },
            { source: '/artists/kim-tae-woo-1629224', destination: '/artists/kim-tae-woo', permanent: true },
            { source: '/artists/yena', destination: '/artists/choi-ye-na', permanent: true },
            { source: '/artists/oh-seung-ah-rainbow', destination: '/artists/oh-seung-ah', permanent: true },
            { source: '/artists/kang-mi-na-gugudan', destination: '/artists/kang-mi-na', permanent: true },
            { source: '/artists/sung-ji-yeon-momoland', destination: '/artists/sung-ji-yeon-1875827', permanent: true },
            { source: '/artists/oh-ah-in', destination: '/artists/lee-ah-in', permanent: true },
            { source: '/artists/park-jun-hee', destination: '/artists/kim-jun-hee-ace', permanent: true },
            { source: '/artists/lim-na-young', destination: '/artists/im-na-young', permanent: true },
            { source: '/artists/park-si-eun-stayc', destination: '/artists/sieun', permanent: true },
            { source: '/productions/agent-kim-reactivated', destination: '/productions/manager-kim', permanent: true },
            // O TMDB devolve 'O Favor' e o slug sai do título, mas a URL indexada e que
            // recebe visita é a inglesa. Sem este redirect a página nasce certa e o
            // tráfego continua batendo em 404 — 13 sessões em 90 dias só nesta.
            { source: '/productions/the-favor', destination: '/productions/o-favor', permanent: true },
            // Já existia como in-between-seasons: o dedup por tmdb_id do importador
            // evitou criar duplicata, e o caso vira redirect em vez de página nova.
            { source: '/productions/in-between', destination: '/productions/in-between-seasons', permanent: true },
            // Fichas de produção cujo slug era o escape do título coreano ou japonês
            // (/productions/%eb%8b%ac...): endereço ilegível, sem título em português e
            // sem os 5 pontos de keywordInPermalink no Rank Math. O título internacional
            // veio do TMDB (mesma fonte do catálogo) e virou título, chave e slug em
            // 2026-09-19. Sem estes redirects, o que já estava indexado vira 404.
            { source: '/productions/%eb%82%a8%ea%b2%a8%ec%84%9c-%eb%ad%90%ed%95%98%ea%b2%8c', destination: '/productions/table-tales', permanent: true },
            { source: '/productions/%ec%9d%b4%ed%98%bc%ec%88%99%eb%a0%a4%ec%ba%a0%ed%94%84', destination: '/productions/divorce-re-boot-camp', permanent: true },
            { source: '/productions/%eb%82%b4%ea%b0%80-%eb%84%88%eb%a5%bc-%ec%9b%90%ed%95%b4%ec%84%9c', destination: '/productions/because-i-want-you', permanent: true },
            { source: '/productions/beyond-live-stray-kids-world-tour%e3%80%88dominate-celebrate%e3%80%89', destination: '/productions/stray-kids-world-tour-dominate-celebrate', permanent: true },
            { source: '/productions/%ec%b0%a8%eb%a6%b0%ea%b1%b4-%ec%97%86%ec%a7%80%eb%a7%8c', destination: '/productions/no-prepare', permanent: true },
            { source: '/productions/begins-%e2%89%a0-youth', destination: '/productions/begins-youth', permanent: true },
            { source: '/productions/%e5%89%a3', destination: '/productions/ken', permanent: true },
            { source: '/productions/mal%c2%b7mo%c2%b7e-the-secret-mission', destination: '/productions/mal-mo-e-the-secret-mission', permanent: true },
            { source: '/productions/sbs-%ec%9d%b8%ea%b8%b0%ea%b0%80%ec%9a%94', destination: '/productions/inkigayo', permanent: true },
            { source: '/productions/%ec%9e%8a%ed%98%80%ec%a7%84-%ed%99%a9%eb%85%80%eb%8a%94-%ed%8f%89%ed%99%94%eb%a1%ad%ea%b2%8c-%ec%82%b4%ea%b3%a0-%ec%8b%b6%ec%96%b4', destination: '/productions/the-forgotten-princess-just-wants-peace', permanent: true },
            { source: '/productions/%ec%95%84%ec%9d%b4%eb%8f%8c-%eb%af%bc%ec%9b%90%ec%8b%a4-%ed%97%88%ec%8b%a4%ec%9e%a5', destination: '/productions/idol-complaint-manager-hur', permanent: true },
            { source: '/productions/%e5%8b%87%e7%ab%8b%e5%bf%8d%e8%80%85', destination: '/productions/dragon-the-young-master', permanent: true },
            { source: '/productions/%ec%99%84%eb%93%9d%ec%9d%b4', destination: '/productions/punch', permanent: true },
            { source: '/productions/%ec%a0%84%ec%84%a4%ec%9d%98-%ea%b3%a0%ed%96%a5', destination: '/productions/korean-ghost-stories', permanent: true },
            { source: '/productions/%eb%82%b4-%eb%82%a8%ec%9e%90%ec%b9%9c%ea%b5%ac%eb%8a%94-%ec%a1%b0%ea%b0%81%eb%82%a8', destination: '/productions/my-boyfriend-is-a-sculpture', permanent: true },
            { source: '/productions/%e3%81%82%e3%82%8b%e5%84%aa%e3%81%97%e3%81%8d%e6%ae%ba%e4%ba%ba%e8%80%85%e3%81%ae%e8%a8%98%e9%8c%b2', destination: '/productions/a-record-of-sweet-murder', permanent: true },
            { source: '/productions/%ec%97%90%ec%8a%a4%ed%8c%8c-%eb%a7%88%ec%9d%b4-%ed%8d%bc%ec%8a%a4%ed%8a%b8-%ed%8e%98%ec%9d%b4%ec%a7%80', destination: '/productions/aespa-my-first-page', permanent: true },
            { source: '/productions/%e5%a4%a7%e9%ad%94%e7%a5%9e%e6%80%92%e3%82%8b', destination: '/productions/return-of-giant-majin', permanent: true },
            { source: '/productions/meus-84-m%c2%b2', destination: '/productions/meus-84-m2', permanent: true },
            { source: '/productions/%e3%83%81%e3%83%a3%e3%83%b3%e3%82%aa%e3%82%af%e3%81%ae%e6%89%8b%e7%b4%99', destination: '/productions/chang-oks-letter', permanent: true },
            { source: '/productions/%ec%89%90%ec%96%b4%ed%95%98%ec%9a%b0%ec%8a%a4', destination: '/productions/share-house', permanent: true },
            // Estas duas colidiram com slug já existente (way-back-home e alive são de
            // outras fichas) e receberam o ano no slug.
            { source: '/productions/%ec%a7%91%ec%9c%bc%eb%a1%9c-%ea%b0%80%eb%8a%94-%ea%b8%b8', destination: '/productions/way-back-home-2013', permanent: true },
            { source: '/productions/%ec%82%b0%eb%8b%a4', destination: '/productions/alive-2015', permanent: true },
            // Slug que não batia com a palavra-chave da própria ficha: kim-ju-hun contra
            // "kim joo-hun", e yoonchae-katseye contra "yoonchae jeung".
            { source: '/artists/kim-ju-hun', destination: '/artists/kim-joo-hun', permanent: true },
            { source: '/artists/yoonchae-katseye', destination: '/artists/yoonchae-jeung', permanent: true },
            // 404 de leitor (busca 2026-11-17): IU vive na ficha lee-ji-eun; /calendar é o /calendario.
            { source: '/artists/iu', destination: '/artists/lee-ji-eun', permanent: true },
            // Duas fichas da Yoon (STAYC), fundidas em 2026-12-03.
            { source: '/artists/sim-ja-yoon-stayc', destination: '/artists/yoon', permanent: true },
            { source: '/:locale(en|es|ja)/artists/sim-ja-yoon-stayc', destination: '/:locale/artists/yoon', permanent: true },
            // Hajoon, do The Rose, é Lee Ha-joon (2026-12-04).
            { source: '/artists/park-ha-jun', destination: '/artists/lee-ha-joon', permanent: true },
            { source: '/:locale(en|es|ja)/artists/park-ha-jun', destination: '/:locale/artists/lee-ha-joon', permanent: true },
            { source: '/calendar', destination: '/calendario', permanent: true },
            // Os mesmos apelidos de artista em inglês e espanhol: /en/artists/iu dava 404 (busca
            // 2026-11-18) com /en/artists/lee-ji-eun no ar. O segmento /artists é igual nos três idiomas.
            ...[
                ['kim-ju-hun', 'kim-joo-hun'],
                ['yoonchae-katseye', 'yoonchae-jeung'],
                ['iu', 'lee-ji-eun'],
            ].map(([de, para]) => ({ source: `/:locale(en|es)/artists/${de}`, destination: `/:locale/artists/${para}`, permanent: true })),
        ]
        return antigos.map((r) => ({ ...r, destination: destinoEmPt(r.destination) ?? r.destination }))
    },
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: SECURITY_HEADERS,
            },
            // Sem filtro as listas são estáticas (ISR); a variante <lista>/filtrado lê
            // searchParams e o Next a devolve `private, no-store`, que o Cloudflare
            // não guarda (0,7-1,0 s de TTFB por visita fria, medido em 2026-09-26).
            // O conteúdo não varia por visitante; 5 min de borda + SWR tiram a
            // renderização do caminho de quase todo mundo, filtrado ou não.
            {
                source: '/:lista(artists|groups|blog|productions|loja|comidas)',
                headers: [{ key: 'Cache-Control', value: 's-maxage=300, stale-while-revalidate=600' }],
            },
        ]
    },
}

// Aponta o next-intl para a configuração por requisição — ver lib/i18n/request.ts.
const withNextIntl = createNextIntlPlugin('./lib/i18n/request.ts')

export default withSentryConfig(withNextIntl(nextConfig), {
    // Organização na região da UE (o DSN é ingest.de.sentry.io): sem `sentryUrl`
    // o upload iria para sentry.io e responderia 404/401.
    org: process.env.SENTRY_ORG,
    project: process.env.SENTRY_PROJECT || 'php',
    sentryUrl: process.env.SENTRY_URL || 'https://de.sentry.io/',
    silent: true,
    widenClientFileUpload: true,
    // Replay/feedback saíram do cliente (ver instrumentation-client.ts) — os
    // excludes garantem que o webpack corte esses módulos do bundle mesmo
    // que alguma dependência os referencie.
    webpack: { treeshake: { removeDebugLogging: true, excludeReplayIframe: true, excludeReplayShadowDom: true, excludeReplayWorker: true } },
    // Só faz upload de source maps com o token (secret do build, ver Dockerfile).
    sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
    telemetry: false,
})
