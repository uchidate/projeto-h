import type { Ficha } from './modelo'
import { PlayerDeVideo } from '@/components/blocks/PlayerDeVideo'
import { Discografia } from '@/components/blocks/Discografia'
import { GroupSpotifyEmbed } from '@/components/groups/GroupSpotifyEmbed'
import { EmMusica } from '@/components/artists/EmMusica'
import { COL, Anuncio } from './comum'

export function SecaoMusica({ f }: { f: Ficha }) {
    const { accent, discography, emMusica, lancamentos, momentos, name, premiosPorAno, semAnuncio, spotify, tc, temMusica, videos } = f
    return (
        <>
            {/* Música: player e Spotify lado a lado, discografia abaixo */}
            {emMusica && (
                <section id="musica" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
                    <div className={COL}>
                        <EmMusica
                            titulo={tc('emMusica.titulo', { name })}
                            lancamentos={lancamentos}
                            accent={accent}
                            momentos={momentos}
                            premios={premiosPorAno}
                            clipes={videos.length > 0 && <PlayerDeVideo videos={videos} accent={accent} />}
                            rodape={spotify && <GroupSpotifyEmbed spotifyUrl={spotify} name={name} accent={accent} />}
                        />
                    </div>
                </section>
            )}
            {temMusica && !emMusica && (
                <section id="musica" className="scroll-mt-28 border-t border-border py-12 sm:py-[72px]">
                    <div className={`${COL} space-y-10`}>
                        {(videos.length > 0 || spotify) && (
                            <div className={`grid gap-8 ${videos.length > 0 && spotify ? 'lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-6' : ''}`}>
                                {videos.length > 0 && <PlayerDeVideo videos={videos} accent={accent} />}
                                {spotify && <GroupSpotifyEmbed spotifyUrl={spotify} name={name} accent={accent} />}
                            </div>
                        )}
                        {discography.length > 0 && <Discografia albums={discography} accent={accent} />}
                    </div>
                </section>
            )}
            {!semAnuncio && temMusica && <Anuncio placement="artist_apos_musica" />}
        </>
    )
}
