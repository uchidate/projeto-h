import { CookieBanner } from '@/components/consent/CookieBanner'
import { NavegacaoDeListagem } from '@/components/layout/NavegacaoDeListagem'
import { RolagemAoTopo } from '@/components/layout/RolagemAoTopo'
import { RastroDeNavegacao } from '@/components/navegacao/RastroDeNavegacao'
import { AlturaDaAncora } from '@/components/layout/AlturaDaAncora'
import { BarraDeNavegacao } from '@/components/navegacao/BarraDeNavegacao'
import { RastreioDeRecirculacao } from '@/components/analytics/RastreioDeRecirculacao'
import { SinalDeHumano } from '@/components/analytics/SinalDeHumano'
import { SinalDeRobo } from '@/components/analytics/SinalDeRobo'
import { AdSenseLoader } from '@/components/anuncios/AdSenseLoader'
import { AdStickyBottom } from '@/components/anuncios/AdStickyBottom'
import { ADSENSE } from '@/lib/config/ads'
import { UMAMI, CLARITY } from '@/lib/constants/site'
import { UmamiScript } from '@/components/analytics/UmamiScript'
import { GoogleTagScript } from '@/components/analytics/GoogleTagScript'
import { ClarityScript } from '@/components/analytics/ClarityScript'
import { RastreioDeExperiencia } from '@/components/analytics/RastreioDeExperiencia'
import { RastreioDeAnuncios } from '@/components/analytics/RastreioDeAnuncios'

// Âncora própria desligada em 2026-11-18: a âncora automática do Google (ligada no painel do AdSense)
// já aparece em ~65% das páginas e, em 6 de 7 vezes que a nossa aparecia, as duas ficavam juntas no
// rodapé (page_ads, 54 páginas). Fica uma âncora só, a do Google, que tem botão de fechar.
const STICKY_LIGADO = false

/** Consentimento, navegação auxiliar, analytics e anúncios: tudo o que fica depois do rodapé. */
export function RastreadoresDoSite({ googleTag }: { googleTag: string | null }) {
    return (
        <>
            {/* LGPD / GDPR — ver lib/consent.ts */}
            <CookieBanner />
            <NavegacaoDeListagem />
            <RolagemAoTopo />
            <RastroDeNavegacao />
            <AlturaDaAncora />
            <BarraDeNavegacao />
            <RastreioDeRecirculacao />
            <SinalDeHumano />
            <SinalDeRobo />
            <RastreioDeExperiencia />
            <RastreioDeAnuncios />

            {/*
              * Umami — analytics proprio, sem cookies e sem dados pessoais.
              *
              * Fora do banner de consentimento de proposito: diferente do
              * Google, o Umami nao grava cookie nem identifica visitante, e
              * `data-do-not-track` faz o script se calar sozinho para quem
              * sinaliza DNT no navegador.
              *
              * lazyOnload pelo mesmo motivo do GA: analytics nao disputa a
              * hidratacao. O script tem ~2KB e dispara apos o load, entao a
              * contagem de pageview continua correta.
              *
              * Nao carrega em /entrar e /cadastro — 45% dos pageviews eram
              * robo nessas duas telas. Ver o componente.
              */}
            {UMAMI.src && UMAMI.websiteId && (
                <UmamiScript
                    src={UMAMI.src}
                    websiteId={UMAMI.websiteId}
                    hostUrl={UMAMI.hostUrl}
                    domains={UMAMI.domains}
                />
            )}

            {/* Microsoft Clarity — só com aceite explícito no banner e fora de
                /entrar e /cadastro. Ver o componente. */}
            {CLARITY.projectId && <ClarityScript projectId={CLARITY.projectId} />}

            {/* Google Tag — ID gerenciado pelo Site Kit no WordPress */}
            {/* Carrega só para quem o GA consegue medir — 174 KB que iam
                para todo visitante, com ~95% sem consentimento. Ver o
                componente. */}
            {googleTag && <GoogleTagScript id={googleTag} />}

            {/*
              * AdSense — carregado após interação do usuário (afterInteractive).
              * Estratégia: Auto Ads ativo no painel AdSense + slots manuais estratégicos.
              * Não usamos Auto Ads via código aqui pois o painel controla melhor.
              */}
            <AdSenseLoader />

            {/* Ad sticky mobile — aparece após load + 2,5s, com botão fechar */}
            {/* Religado em 2026-11-16 por decisão do dono: fica ligado mesmo disputando a tela com o banner de
            consentimento (motivo do desligamento em 2026-09-26). O banner fica por cima (z-index máximo). */}
            {STICKY_LIGADO && ADSENSE.slots.sticky && <AdStickyBottom slot={ADSENSE.slots.sticky} />}
        </>
    )
}
