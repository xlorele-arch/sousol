
'use client'

import { useState, type FormEvent } from 'react'
import { createClient } from '@/lib/supabase/client'

type Props = {
  userId: string
  username: string
  email: string
  role: string
  avatarUrl: string | null
  bannerUrl: string | null
  bio: string | null
  status: string | null
}

export default function ProfileEditor({
  userId,
  username: initialUsername,
  email,
  role,
  avatarUrl: initialAvatar,
  bannerUrl: initialBanner,
  bio: initialBio,
  status: initialStatus,
}: Props) {
  const [username, setUsername] = useState(initialUsername)
  const [bio, setBio] = useState(initialBio || '')
  const [status, setStatus] = useState(initialStatus || '')
  const [avatar, setAvatar] = useState(initialAvatar || '')
  const [banner, setBanner] = useState(initialBanner || '')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [bannerFile, setBannerFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  async function uploadImage(file: File, type: 'avatar' | 'banner') {
    const supabase = createClient()
    const extension = file.type.split('/')[1].replace('jpeg', 'jpg')
    const path = `${userId}/${type}.${extension}`

    const { error } = await supabase.storage
      .from('profile-media')
      .upload(path, file, {
        upsert: true,
        contentType: file.type,
      })

    if (error) throw error

    const { data } = supabase.storage
      .from('profile-media')
      .getPublicUrl(path)

    return data.publicUrl
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')

    if (!username.trim()) {
      setMessage('Никнейм не может быть пустым.')
      return
    }

    if (username.trim().length > 32) {
      setMessage('Никнейм должен быть не длиннее 32 символов.')
      return
    }

    for (const file of [avatarFile, bannerFile]) {
      if (!file) continue

      if (
        !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)
      ) {
        setMessage('Используй JPG, PNG, WebP или GIF.')
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        setMessage('Размер каждого изображения — максимум 5 МБ.')
        return
      }
    }

    setSaving(true)

    try {
      let nextAvatar = avatar
      let nextBanner = banner

      if (avatarFile) {
        nextAvatar = await uploadImage(avatarFile, 'avatar')
      }

      if (bannerFile) {
        nextBanner = await uploadImage(bannerFile, 'banner')
      }

      const supabase = createClient()

      const { error } = await supabase
        .from('profiles')
        .update({
          username: username.trim(),
          avatar_url: nextAvatar || null,
          banner_url: nextBanner || null,
          bio: bio.trim() || null,
          status: status.trim() || null,
        })
        .eq('id', userId)

      if (error) throw error

      setAvatar(nextAvatar)
      setBanner(nextBanner)
      setAvatarFile(null)
      setBannerFile(null)
      setMessage('Профиль успешно сохранён!')
    } catch (error) {
      console.error('Ошибка сохранения профиля:', error)

      const details =
        error && typeof error === 'object' && 'message' in error
          ? String(error.message)
          : String(error)

      setMessage(`Ошибка: ${details}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="section">
      <div className="card">
        <div className="eyebrow">ТВОЙ ПРОФИЛЬ</div>
        <h2>Настройки профиля</h2>

        <div
          style={{
            height: 150,
            borderRadius: 16,
            margin: '20px 0',
            background: banner
              ? `center / cover no-repeat url("${banner}")`
              : 'linear-gradient(120deg, #442568, #17111f 70%)',
            border: '1px solid #49345f',
          }}
        />

        <form onSubmit={saveProfile}>
          <label className="muted">Баннер профиля</label>
          <input
            className="field"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(event) =>
              setBannerFile(event.target.files?.[0] || null)
            }
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              margin: '22px 0',
            }}
          >
            {avatar ? (
              <img
                src={avatar}
                alt="Аватар"
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #8b5cf6',
                }}
              />
            ) : (
              <div
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: '50%',
                  background: '#38274e',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 28,
                }}
              >
                👤
              </div>
            )}

            <div>
              <strong>Аватар</strong>
              <p className="muted">{email}</p>
            </div>
          </div>

          <label className="muted">Загрузить аватар</label>
          <input
            className="field"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(event) =>
              setAvatarFile(event.target.files?.[0] || null)
            }
          />

          <label className="muted">Никнейм</label>
          <input
            className="field"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            maxLength={32}
            required
          />

          <label className="muted">О себе</label>
          <textarea
            className="field"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            maxLength={300}
            rows={4}
            placeholder="Расскажи немного о себе..."
          />

          <label className="muted">Статус</label>
          <input
            className="field"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            maxLength={80}
            placeholder="Например: Ищу команду 🎮"
          />

          <p className="muted">
            {role === 'owner' ? 'Владелец SouSol' : 'Участник SouSol'}
          </p>

          <p className="muted">{email}</p>

          {message && (
            <p className="muted" role="status">
              {message}
            </p>
          )}

          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Сохраняем...' : 'Сохранить профиль'}
          </button>
        </form>
      </div>
    </section>
  )
}
