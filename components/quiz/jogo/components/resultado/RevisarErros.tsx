import { useState } from 'react'
import { BookOpen, ChevronDown, ChevronUp, Target } from 'lucide-react'
import Link from '@/components/i18n/LocalizedLink'
import type { QuizQuestion } from '@/lib/wordpress/quiz'
import { CATEGORY_META } from '../../lib/config'
import { QuestionText } from '../QuestionText'
import type { T } from './comum'

interface Props {
    questions: QuizQuestion[]
    answers: (number | null)[]
    wrongCount: number
    t: T
}

export function RevisarErros({ questions, answers, wrongCount, t }: Props) {
    const [showReview, setShowReview] = useState(false)
    return (
            <div className="border border-border mb-4 overflow-hidden">
                <button type="button" onClick={() => setShowReview(v => !v)}
                    className="w-full flex items-center justify-between px-4 py-3.5 bg-surface hover:bg-surface/80 transition-colors text-left">
                    <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-red-400" />
                        <span className="text-[13px] font-black">{t('res.revisar')}</span>
                        <span className="font-mono text-[11px] text-red-400">{t('res.erradas', { n: wrongCount })}</span>
                    </div>
                    {showReview ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
                </button>
                {showReview && (
                    <div className="divide-y divide-border">
                        {questions.map((q, i) => {
                            if (answers[i] === q.correct) return null
                            const meta = CATEGORY_META[q.category]
                            return (
                                <div key={q.id} className="px-4 py-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        {meta && <meta.Icon className={`w-3 h-3 ${meta.color}`} />}
                                        <span className="text-[10px] font-mono text-muted">Q{i+1}</span>
                                    </div>
                                    <p className="text-[14px] font-semibold mb-3"><QuestionText text={q.question} /></p>
                                    <div className="grid gap-1.5 mb-3">
                                        {q.options.map((opt, j) => (
                                            <div key={j} className={`px-3 py-2 text-[13px] border ${j === q.correct ? 'border-green-500/50 bg-green-500/10 text-green-400' : j === answers[i] ? 'border-red-500/50 bg-red-500/10 text-red-400' : 'border-border text-muted opacity-50'}`}>
                                                <span className="font-black mr-2">{String.fromCharCode(65 + j)}.</span>{opt}
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-[12px] text-foreground-subtle border-l-2 border-green-500 pl-3"><QuestionText text={q.explanation} /></p>
                                    {q.relatedHref && (
                                        <Link href={q.relatedHref} className="mt-2 inline-flex items-center gap-1 text-[12px] text-accent hover:underline">
                                            <BookOpen className="w-3 h-3" />{q.relatedLabel ?? t('partida.saibaMais')}
                                        </Link>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
    )
}
