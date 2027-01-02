'use client'

import { useMemo } from 'react'
import Link from '@/components/i18n/LocalizedLink'
import { useLocale, useTranslations } from 'next-intl'
import {
    Share2, Flame, Zap, RotateCcw,
} from 'lucide-react'
import { SITE_NAME } from '@/lib/constants/site'
import type { Locale } from '@/lib/i18n/config'
import { href as rotaHref } from '@/lib/i18n/routes'
import type { QuizQuestion } from '@/lib/wordpress/quiz'
import { AdSlotInline } from '@/components/anuncios/AdSlotInline'
import { ADSENSE } from '@/lib/config/ads'
import { getResult, ehTema } from '../lib/config'
import { AvisoConsentimento } from '@/components/consent/AvisoConsentimento'
import { generateShareCard } from './ShareCard'
import { Confetti } from './Confetti'
import { AccuracyBar } from './AccuracyBar'
import { SOMBRA } from './resultado/comum'
import { PainelDeCategorias } from './resultado/PainelDeCategorias'
import { GraficosDeTempo } from './resultado/GraficosDeTempo'
import { RevisarErros } from './resultado/RevisarErros'
import { CategoriaMaisForte } from './resultado/CategoriaMaisForte'
import { EstudeCategoria } from './resultado/EstudeCategoria'

// ─── Result Screen ────────────────────────────────────────────────────────────

export function ResultScreen({ questions, answers, points, timeHistory, maxTime, bestStreak, onReset }: {
    questions: QuizQuestion[]
    answers: (number | null)[]
    points: number
    timeHistory: number[]
    maxTime: number
    bestStreak: number
    onReset: () => void
}) {
    const t = useTranslations('client.quiz')
    const locale = useLocale() as Locale
    const nomeCat = (c: string | undefined) => (ehTema(c) ? t(`categorias.${c}`) : (c ?? ''))

    const score  = answers.filter((a, i) => a === questions[i]?.correct).length
    const pct    = score / questions.length
    const faixa = getResult(pct)
    const result = { color: faixa.color, title: t(`resultado.${faixa.chave}.titulo`), sub: t(`resultado.${faixa.chave}.sub`) }
    const perfect = score === questions.length

    const scoreByCategory = useMemo(() => {
        const map: Record<string, { correct: number; total: number }> = {}
        questions.forEach((q, i) => {
            if (!map[q.category]) map[q.category] = { correct: 0, total: 0 }
            map[q.category].total++
            if (answers[i] === q.correct) map[q.category].correct++
        })
        return map
    }, [questions, answers])

    const relatedContent = useMemo(() =>
        questions.filter((q, i) => answers[i] !== q.correct && q.relatedHref)
            .slice(0, 3).map(q => ({ href: q.relatedHref!, label: q.relatedLabel!, category: q.category }))
    , [questions, answers])

    const wrongAnswers = questions.filter((_, i) => answers[i] !== questions[i].correct)
    const avgTime = timeHistory.length > 0 ? (timeHistory.reduce((a, b) => a + b, 0) / timeHistory.length).toFixed(1) : '—'
    const fastAnswers = timeHistory.filter(t => t <= maxTime * 0.4).length

    const weakestCat = useMemo(() => {
        const cats = Object.entries(scoreByCategory)
            .filter(([, v]) => v.total >= 2)
            .sort((a, b) => (a[1].correct / a[1].total) - (b[1].correct / b[1].total))
        return cats[0]?.[0] ?? null
    }, [scoreByCategory])

    const strongestCat = useMemo(() => {
        const cats = Object.entries(scoreByCategory)
            .filter(([, v]) => v.total >= 2 && v.correct / v.total >= 0.6)
            .sort((a, b) => (b[1].correct / b[1].total) - (a[1].correct / a[1].total))
        const best = cats[0]?.[0] ?? null
        return best !== weakestCat ? best : (cats[1]?.[0] ?? null)
    }, [scoreByCategory, weakestCat])

    const EXPLORE_HREF: Record<string, string> = {
        'k-drama':  rotaHref('productions', undefined, locale),
        'k-pop':    rotaHref('groups', undefined, locale),
        'cultura':  `${rotaHref('blog', undefined, locale)}?category=cultura`,
        'historia': `${rotaHref('blog', undefined, locale)}?category=cultura`,
    }
    const blogHref = rotaHref('blog', undefined, locale)
    const rotuloExplorar = (c: string | null) => (ehTema(c) ? t(`explorar.${c}`) : t('explorar.padrao'))

    const exploreHref  = EXPLORE_HREF[weakestCat ?? ''] ?? blogHref
    const exploreLabel = rotuloExplorar(weakestCat)

    const strongExploreHref  = EXPLORE_HREF[strongestCat ?? ''] ?? blogHref
    const strongExploreLabel = ehTema(strongestCat) ? t(`explorar.${strongestCat}`) : t('explorar.mais')

    const pontos = points.toLocaleString(locale)
    const shareText = t('res.compartilharTexto', {
        site: SITE_NAME, score, total: questions.length, pts: pontos,
        streak: bestStreak >= 3 ? t('res.compartilharSeq', { n: bestStreak }) : '',
    })

    const handleShare = async () => {
        const url = typeof window !== 'undefined' ? window.location.href : ''
        const blob = await generateShareCard({
            title: result.title, score, total: questions.length, points, streak: bestStreak, accent: result.color,
            labels: {
                header: 'HALLYUHUB · QUIZ',
                myResult: t('cartao.meuResultado'),
                scoreLine: t('cartao.deTotal', { score, total: questions.length, pts: pontos }),
                streakLine: t('cartao.sequencia', { n: bestStreak }),
                cta: t('cartao.faca', { host: `${SITE_NAME.toLowerCase()}.com.br${rotaHref('quiz', undefined, locale)}` }),
            },
        }).catch(() => null)
        const file = blob ? new File([blob], 'quiz-hallyuhub.png', { type: 'image/png' }) : null

        // Fechar a janela de compartilhamento é desistência: não abre de novo, não baixa nem copia nada.
        const compartilhou = async (dados: ShareData) => {
            try { await navigator.share(dados); return true } catch (erro) { return (erro as Error)?.name === 'AbortError' }
        }
        const dados = { title: t('res.compartilharTitulo'), text: shareText, url }
        if (file && navigator.canShare?.({ files: [file] })) {
            if (await compartilhou({ ...dados, files: [file] })) return
        }
        if (typeof navigator.share === 'function') {
            if (await compartilhou(dados)) return
        }
        if (file) {
            const a = document.createElement('a')
            a.href = URL.createObjectURL(file)
            a.download = file.name
            a.click()
            URL.revokeObjectURL(a.href)
        }
        navigator.clipboard?.writeText(`${shareText} ${url}`)
    }

    const radius = 54
    const circ   = 2 * Math.PI * radius
    const dash   = circ * pct


    return (
        <>
            {perfect && <Confetti />}
            <style>{`
                @keyframes cffall { 0%{transform:translateY(0) rotate(0deg);opacity:1} 100%{transform:translateY(100vh) rotate(720deg);opacity:0} }
                @keyframes drawin { from{stroke-dashoffset:${circ}} to{stroke-dashoffset:${circ - dash}} }
            `}</style>

            <div className="bg-[#f3efff] text-[#15102b] [--color-bg:#f3efff] [--color-border:#b9aee6] [--color-foreground:#15102b] [--color-muted:#5a4d99] [--color-surface:#ffffff] dark:bg-[#15102b] dark:text-white dark:[--color-bg:#15102b] dark:[--color-border:#3a2f6b] dark:[--color-foreground:#ffffff] dark:[--color-muted:#c9c2ee] dark:[--color-surface:#1f1840]">
            <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
                <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <span className="inline-block -rotate-2 bg-[#ffe14d] px-3 py-1 text-[12px] font-black tracking-[0.08em] text-[#15102b]">{result.sub.toUpperCase()}</span>
                        <h1 className="mt-3 font-[family-name:var(--font-playfair)] text-[40px] font-extrabold leading-none sm:text-[56px]">
                            {perfect ? '🏆 ' : pct >= 0.6 ? '🎉 ' : '💪 '}{result.title}
                        </h1>
                    </div>
                    {bestStreak >= 3 && (
                        <div className={`flex items-center gap-2 bg-[#ffe14d] px-3 py-2 text-[#15102b] ${SOMBRA}`}>
                            <span className="text-[18px]">🔥</span>
                            <div>
                                <p className="text-[14px] font-black">{t('res.sequenciaDe', { n: bestStreak })}</p>
                                <p className="text-[11px] font-bold">{t('res.melhorSequencia')}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Score + categorias */}
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                    <div className={`flex flex-col items-center justify-center border-[3px] border-[#15102b] bg-surface p-6 text-center dark:border-white/30 ${SOMBRA}`}>
                        <div className="relative inline-flex items-center justify-center mb-4">
                            <svg width="140" height="140" viewBox="0 0 140 140" className="-rotate-90">
                                <circle cx="70" cy="70" r={radius} fill="none" strokeWidth="10" stroke="var(--color-border)" />
                                <circle cx="70" cy="70" r={radius} fill="none" strokeWidth="10"
                                    stroke={result.color} strokeLinecap="round"
                                    strokeDasharray={circ} strokeDashoffset={circ - dash}
                                    style={{ animation: 'drawin 1s ease 0.3s both' }}
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-4xl font-black tabular-nums">{score}</span>
                                <span className="text-sm text-muted font-semibold">{t('res.deTotal', { total: questions.length })}</span>
                            </div>
                        </div>
                        <div className="mb-3 flex items-center gap-2 bg-[#ffe14d] px-5 py-2 text-[#15102b]">
                            <Zap className="h-4 w-4" />
                            <span className="text-base font-black">{t('hist.pts', { n: pontos })}</span>
                        </div>
                        <div className="w-full mt-2">
                            <AccuracyBar correct={score} total={questions.length} />
                        </div>
                    </div>

                    <PainelDeCategorias scoreByCategory={scoreByCategory} relatedContent={relatedContent} color={result.color} nomeCat={nomeCat} t={t} />
                </div>

                {/* Timeline + tempo */}
                <GraficosDeTempo answers={answers} questions={questions} timeHistory={timeHistory} maxTime={maxTime} avgTime={avgTime} fastAnswers={fastAnswers} t={t} />

                {/* Revisar erros */}
                {wrongAnswers.length > 0 && (
                    <RevisarErros questions={questions} answers={answers} wrongCount={wrongAnswers.length} t={t} />
                )}

                {ADSENSE.slots.inline && (
                    <div className="mb-8">
                        <AdSlotInline slot={ADSENSE.slots.inline} layout="content" analyticsPlacement="quiz_result" />
                    </div>
                )}

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 flex-wrap mb-10">
                    <button type="button" onClick={onReset}
                        className="flex items-center justify-center gap-2 bg-[#ff5fa2] px-6 py-3.5 text-[15px] font-black text-[#15102b] transition-transform hover:-translate-y-0.5 ${SOMBRA}">
                        <RotateCcw className="w-4 h-4" />{t('res.novamente')}
                    </button>
                    <button type="button" onClick={handleShare}
                        className="flex items-center justify-center gap-2 bg-[#38e1c0] px-6 py-3.5 text-[15px] font-black text-[#15102b] transition-transform hover:-translate-y-0.5 shadow-[5px_5px_0_#15102b] dark:shadow-[5px_5px_0_#000]">
                        <Share2 className="w-4 h-4" />{t('res.compartilhar')}
                    </button>
                    <Link href={exploreHref}
                        className="flex items-center justify-center gap-2 bg-[#ffe14d] px-6 py-3.5 text-[15px] font-black text-[#15102b] transition-transform hover:-translate-y-0.5 shadow-[5px_5px_0_#15102b] dark:shadow-[5px_5px_0_#000]">
                        <Flame className="w-4 h-4" />{exploreLabel}
                    </Link>
                </div>
                <AvisoConsentimento recurso="placar" className="mb-10" />

                {/* Categoria mais forte */}
                {strongestCat && (
                    <CategoriaMaisForte strongestCat={strongestCat} scoreByCategory={scoreByCategory} nomeCat={nomeCat}
                        strongExploreHref={strongExploreHref} strongExploreLabel={strongExploreLabel} t={t} />
                )}

                {weakestCat && (
                    <EstudeCategoria weakestCat={weakestCat} nomeCat={nomeCat} locale={locale} t={t} />
                )}
            </div>
            </div>
        </>
    )
}
