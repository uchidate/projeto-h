import { CompartilharBotao } from '@/components/ui/CompartilharBotao'
import { EntityActionBar } from '@/components/ui/EntityActionBar'
import { ContentStateButton } from '@/components/features/ContentStateButton'

/** Cartão de fim de artigo: compartilhar, salvar e marcar como lido. */
export function CompartilharArtigo({ postId, postUrl, title }: { postId: number; postUrl: string; title: string }) {
    return (
        <div className="mt-4 rounded-md border border-border bg-surface p-5">
            <p className="font-bold text-foreground mb-1">Gostou? Compartilhe com outros fãs.</p>
            <p className="text-[12px] text-muted mb-4">Cada compartilhamento ajuda a comunidade a descobrir mais conteúdo sobre cultura coreana.</p>
            <EntityActionBar>
                <CompartilharBotao url={postUrl} title={title} menuSide="up" />
                <span className="text-border/50 text-[11px] hidden sm:inline">·</span>
                <ContentStateButton objectId={postId} objectType="post" state="saved" label="Salvar leitura" activeLabel="Salvo" />
                <ContentStateButton objectId={postId} objectType="post" state="read" label="Marcar como lido" activeLabel="Lido" />
            </EntityActionBar>
        </div>
    )
}
