/**
 * Conteúdo do /.well-known/security.txt (RFC 9116): o canal para quem achar uma
 * falha avisar. `Contact` e `Expires` são obrigatórios pela RFC; `Expires`
 * vence em um ano e é recalculado a cada geração, para nunca ficar vencido.
 */
export function buildSecurityTxt({
    contato,
    siteUrl,
    agora = new Date(),
}: {
    contato: string
    siteUrl: string
    agora?: Date
}): string {
    const expira = new Date(agora)
    expira.setUTCFullYear(expira.getUTCFullYear() + 1)
    return [
        `Contact: mailto:${contato}`,
        `Expires: ${expira.toISOString()}`,
        'Preferred-Languages: pt, en',
        `Canonical: ${siteUrl}/.well-known/security.txt`,
        '',
    ].join('\n')
}
