import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// O AdSense exige /ads.txt na raiz do domínio; sem ele o Google avisa "ads.txt não encontrado" e limita a receita.
// O arquivo mora em public/ (servido estático pelo Next e copiado pelo Dockerfile).
describe('public/ads.txt', () => {
    const conteudo = readFileSync(new URL('../public/ads.txt', import.meta.url), 'utf8')

    it('declara o publisher do Google como DIRECT, com o ID da certificação do Google', () => {
        expect(conteudo).toMatch(/^google\.com, pub-\d{10,}, DIRECT, f08c47fec0942fa0$/m)
    })

    it('tem só linhas no formato do IAB (registro ou comentário)', () => {
        for (const linha of conteudo.split('\n').filter(Boolean)) {
            expect(linha).toMatch(/^(#.*|[a-z0-9.-]+, [A-Za-z0-9-]+, (DIRECT|RESELLER)(, [a-f0-9]+)?)$/)
        }
    })
})
