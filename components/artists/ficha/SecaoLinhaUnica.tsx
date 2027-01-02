import type { Ficha } from './modelo'
import { PlayerDeVideo } from '@/components/blocks/PlayerDeVideo'
import { PlayerSpotify } from '@/components/blocks/PlayerSpotify'
import { ArtistCarreira } from '@/components/artists/ArtistCarreira'
import { lancamentosDe } from '@/lib/artists/emMusica'
import { LinhaUnica } from '@/components/artists/LinhaUnica'
import { itensDaLinha } from '@/lib/artists/linhaUnica'
import { COL, BOTAO, Anuncio } from './comum'
import { comDestaque } from '@/lib/ui/corDeDestaque'
import { Expansivel } from '@/components/ui/Expansivel'

export function SecaoLinhaUnica({ f }: { f: Ficha }) {
    const { accent, acf, anoDe4, discografiaDoGrupo, grafias, grupo, keyMetrics, lancamentos, linhaUnica, momentos, name, nomeGrupo, obrasDaTela, premiosPorAno, semAnuncio, spotify, storyChapters, t, tc, titulos, videos } = f
    return linhaUnica && (
        <>
            <section id="carreira" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
                <div className={COL}>
                    {/* Âncoras antigas continuam levando a algum lugar. */}
                    <span id="obras" className="block scroll-mt-28" />
                    {videos.length === 0 && <span id="musica" className="block scroll-mt-28" />}
                    <LinhaUnica
                        titulo={tc('linha.titulo', { name })}
                        nome={name}
                        anoDeNascimento={anoDe4(acf.birth_date)}
                        itens={itensDaLinha(lancamentos, obrasDaTela, lancamentosDe(discografiaDoGrupo), nomeGrupo ?? '')}
                        grupo={nomeGrupo ?? ''}
                        estreiaDoGrupo={anoDe4(grupo?.acf?.debut_date)}
                        momentos={momentos}
                        premios={premiosPorAno}
                        accent={accent}
                        alternativas={grafias.length > 0 ? tc('filmography.alsoSpelled', { names: grafias.join(', ') }) : undefined}
                        clipes={videos.length > 0 && <PlayerDeVideo videos={videos} accent={accent} />}
                        rodape={spotify && <PlayerSpotify spotifyUrl={spotify} name={name} accent={accent} />}
                    />
                    {storyChapters.length > 0 && (
                        <Expansivel id="carreira-completa" className="mt-6 scroll-mt-28" resumoClassName={`${BOTAO} list-none border-(--ac) text-(--ac)`} style={comDestaque(accent)} resumo={t('timelineFull')}>
                            <div className="mt-2">
                                <ArtistCarreira id="capitulos" eyebrow={titulos.dossier} titulo={titulos.story} tituloPremios={titulos.awards} capitulos={storyChapters} metricas={keyMetrics} premios={[]} accent={accent} />
                            </div>
                        </Expansivel>
                    )}
                </div>
            </section>
            {!semAnuncio && <Anuncio placement="artist_apos_obras" />}
        </>
    )
}
