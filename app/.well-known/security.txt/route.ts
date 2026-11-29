import { CONTACT_EMAIL } from '@/lib/constants/identidade.mjs'
import { SITE_URL } from '@/lib/constants/site'
import { buildSecurityTxt } from '@/lib/seo/securityTxt'

// RFC 9116: o Expires precisa ficar no futuro, então o arquivo é regerado uma vez por dia.
export const revalidate = 86400

export function GET() {
    return new Response(buildSecurityTxt({ contato: CONTACT_EMAIL, siteUrl: SITE_URL }), {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
        },
    })
}
