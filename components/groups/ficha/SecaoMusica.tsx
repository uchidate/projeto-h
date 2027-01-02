import type { Ficha } from './modelo'
import { H2, COL } from './comum'
import { PlayerDeVideo } from '@/components/blocks/PlayerDeVideo'
import { Discografia } from '@/components/blocks/Discografia'
import { GroupSpotifyEmbed } from '@/components/groups/GroupSpotifyEmbed'

/** Seção da ficha do grupo: Musica. */
export function SecaoMusica({ f }: { f: Ficha }) {
    const { accent, discography, name, spotify, t, temMusica, videoList } = f
    return (
        <>
            {temMusica && (
                <section id="musica" className="scroll-mt-28 border-t border-border py-10 sm:py-12">
                    <div className={`${COL} space-y-10`}>
                        <h2 className={H2}>{t('music')}</h2>
                        {(videoList.length > 0 || spotify) && (
                            <div className={`grid gap-8 ${videoList.length > 0 && spotify ? 'lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-6' : ''}`}>
                                {videoList.length > 0 && <PlayerDeVideo videos={videoList} accent={accent} />}
                                {spotify && <GroupSpotifyEmbed spotifyUrl={spotify} name={name} accent={accent} />}
                            </div>
                        )}
                        {discography.length > 0 && <Discografia albums={discography} accent={accent} />}
                    </div>
                </section>
            )}
        </>
    )
}
