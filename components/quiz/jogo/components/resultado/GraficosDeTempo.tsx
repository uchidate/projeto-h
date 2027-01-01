import { Clock } from 'lucide-react'
import type { QuizQuestion } from '@/lib/wordpress/quiz'
import { ScoreTimeline } from '../ScoreTimeline'
import { TimeChart } from '../TimeChart'
import type { T } from './comum'

interface Props {
    answers: (number | null)[]
    questions: QuizQuestion[]
    timeHistory: number[]
    maxTime: number
    avgTime: string
    fastAnswers: number
    t: T
}

export function GraficosDeTempo({ answers, questions, timeHistory, maxTime, avgTime, fastAnswers, t }: Props) {
    return (
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
        <div className="border border-border bg-surface p-4">
            <p className="text-[10px] font-black uppercase tracking-[0.15em] text-muted mb-3">{t('res.mapa')}</p>
            <ScoreTimeline answers={answers} questions={questions} />
            <p className="text-[10px] text-muted mt-2">{t('res.mapaLegenda')}</p>
        </div>
        <div className="border border-border bg-surface p-4">
            <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-black uppercase tracking-[0.15em] text-muted flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />{t('res.tempoPorPergunta')}
                </p>
                <div className="flex items-center gap-3 text-[10px] text-muted">
                    <span>{t('res.media')} <span className="font-black text-foreground">{avgTime}s</span></span>
                    <span>{t('res.rapidas')} <span className="font-black text-green-400">{fastAnswers}</span></span>
                </div>
            </div>
            <TimeChart times={timeHistory} maxTime={maxTime} />
            <div className="flex items-center gap-3 mt-2 text-[10px] text-muted">
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-400 inline-block" />{t('res.rapido')}</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-amber-400 inline-block" />{t('res.medio')}</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-red-400 inline-block" />{t('res.lento')}</span>
            </div>
        </div>
        </div>
    )
}
