import type { FoodCategory } from '@/lib/wordpress/types'
import type { getTranslations } from 'next-intl/server'
import { FOOD_CATEGORY_LABELS } from '@/lib/wordpress/foods'

/** Tradutor da listagem de comidas (namespace entity.foodsList). */
export type T = Awaited<ReturnType<typeof getTranslations<'entity.foodsList'>>>

export type ComidasParams = { category?: string; vegetarian?: string; page?: string; occasion?: string; season?: string; maxSpicy?: string; region?: string }

export function buildComidasPath(sp: ComidasParams) {
    const ps = new URLSearchParams()
    if (sp.category) ps.set('category', sp.category)
    if (sp.vegetarian) ps.set('vegetarian', sp.vegetarian)
    if (sp.occasion) ps.set('occasion', sp.occasion)
    if (sp.season) ps.set('season', sp.season)
    if (sp.maxSpicy) ps.set('maxSpicy', sp.maxSpicy)
    if (sp.region) ps.set('region', sp.region)
    if (sp.page && sp.page !== '1') ps.set('page', sp.page)
    return `/comidas${ps.toString() ? `?${ps}` : ''}`
}

export const VALID_CATEGORIES = Object.keys(FOOD_CATEGORY_LABELS) as FoodCategory[]

export const CURATED_COLLECTIONS: Array<{ id: 'winter' | 'festival' | 'comfort' | 'hangover' | 'vegetarian' | 'noSpice'; emoji: string; params: { occasion?: string; season?: string; vegetarian?: string; maxSpicy?: string } }> = [
    { id: 'winter', emoji: '❄️', params: { season: 'winter' } },
    { id: 'festival', emoji: '🎉', params: { occasion: 'celebration' } },
    { id: 'comfort', emoji: '🤗', params: { occasion: 'comfort' } },
    { id: 'hangover', emoji: '🍶', params: { occasion: 'hangover' } },
    { id: 'vegetarian', emoji: '🥦', params: { vegetarian: 'true' } },
    { id: 'noSpice', emoji: '✅', params: { maxSpicy: '0' } },
]
