import Image from 'next/image'
import { Calendar, Pencil, Save, X } from 'lucide-react'
import { BrandDot } from '@/components/ui/BrandDot'
import type { TConta, TPerfil } from './comum'

interface Props {
    user: { name: string; email: string; image: string | null; bio: string }
    editing: boolean
    name: string
    bio: string
    saving: boolean
    error: string
    memberSince: string | null
    onNameChange: (v: string) => void
    onBioChange: (v: string) => void
    onSave: () => void
    onCancel: () => void
    onEdit: () => void
    t: TPerfil
    tc: TConta
}

export function CabecalhoDoPerfil({ user, editing, name, bio, saving, error, memberSince, onNameChange, onBioChange, onSave, onCancel, onEdit, t, tc }: Props) {
    return (
        <div className="mb-8 border border-border bg-surface">
            <div className="p-6 sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                    {/* Avatar */}
                    <div className="shrink-0">
                        {user.image ? (
                            <Image src={user.image} alt={user.name} width={96} height={96} className="object-cover border border-border" />
                        ) : (
                            <div className="flex h-24 w-24 items-center justify-center bg-accent-a11y text-4xl font-black text-white">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>

                    {/* Info / Edit */}
                    <div className="flex-1 min-w-0">
                        {editing ? (
                            <div className="space-y-3">
                                <div>
                                    <label htmlFor="perfil-nome" className="block text-[10px] font-black uppercase tracking-wider text-muted mb-1">{t('name')}</label>
                                    <input
                                        id="perfil-nome"
                                        value={name}
                                        onChange={e => onNameChange(e.target.value)}
                                        className="w-full border border-border bg-background px-3 py-2 text-[14px] text-foreground focus:border-accent focus:outline-hidden"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="perfil-bio" className="block text-[10px] font-black uppercase tracking-wider text-muted mb-1">{t('bio')}</label>
                                    <textarea
                                        id="perfil-bio"
                                        value={bio}
                                        onChange={e => onBioChange(e.target.value)}
                                        rows={3}
                                        maxLength={200}
                                        className="w-full border border-border bg-background px-3 py-2 text-[14px] text-foreground focus:border-accent focus:outline-hidden resize-none"
                                        placeholder={t('bioPlaceholder')}
                                    />
                                    <p className="text-[10px] text-muted text-right">{bio.length}/200</p>
                                </div>
                                {error && <p className="text-[13px] text-red-500">{error}</p>}
                                <div className="flex gap-2">
                                    <button type="button" onClick={onSave} disabled={saving}
                                        className="flex items-center gap-1.5 bg-accent-a11y px-4 py-2 text-[12px] font-black text-white hover:opacity-90 transition-opacity disabled:opacity-60">
                                        <Save size={13} /> {saving ? t('saving') : t('save')}
                                    </button>
                                    <button type="button" onClick={onCancel}
                                        className="flex items-center gap-1.5 border border-border px-4 py-2 text-[12px] font-black text-muted hover:border-foreground hover:text-foreground transition-colors">
                                        <X size={13} /> {t('cancel')}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <p className="font-mono text-[10px] font-black uppercase tracking-[0.16em] text-accent mb-1">{tc('common.profile')}</p>
                                <h1 className="text-[28px] font-black leading-tight tracking-tight mb-1">
                                    {name}<BrandDot />
                                </h1>
                                <p className="text-[13px] text-muted mb-3">{user.email}</p>
                                {bio ? (
                                    <p className="text-[14px] text-foreground/70 leading-relaxed max-w-lg mb-4">{bio}</p>
                                ) : (
                                    <p className="text-[13px] text-muted italic mb-4">{t('noBio')}</p>
                                )}
                                <div className="flex flex-wrap items-center gap-3">
                                    <button type="button" onClick={onEdit}
                                        className="flex items-center gap-1.5 border border-border px-3 py-1.5 text-[12px] font-black text-muted hover:border-accent hover:text-accent transition-colors">
                                        <Pencil size={12} /> {t('edit')}
                                    </button>
                                    {memberSince && (
                                        <span className="flex items-center gap-1.5 text-[12px] text-muted">
                                            <Calendar size={12} /> {t('memberSince', { date: memberSince })}
                                        </span>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
