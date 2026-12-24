
'use client'

import { useEffect, useState, type FormEvent } from 'react'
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

const MAX_SIZE = 5 * 1024 * 1024

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]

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

  const [avatarPreview, setAvatarPreview] = useState('')
  const [bannerPreview, setBannerPreview] = useState('')

  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview('')
      return
    }

    const url = URL.createObjectURL(avatarFile)
    setAvatarPreview(url)

    return () => URL.revokeObjectURL(url)
  }, [avatarFile])

  useEffect(() => {
    if (!bannerFile) {
      setBannerPreview('')
      return
    }

    const url = URL.createObjectURL(bannerFile)
    setBannerPreview(url)

    return () => URL.revokeObjectURL(url)
  }, [bannerFile])

  function validateFile(file: File | null) {
    if (!file) return true

    if (!ALLOWED_TYPES.includes(file.type)) {
      setMessage('Используй JPG, PNG, WebP или GIF.')
      setSuccess(false)
      return false
    }

    if (file.size > MAX_SIZE) {
      setMessage('Размер изображения не должен превышать 5 МБ.')
      setSuccess(false)
      return false
    }

    return true
  }

  async function uploadImage(
    file: File,
    type: 'avatar' | 'banner'
  ) {
    const supabase = createClient()

    const extensionMap: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/gif': 'gif',
    }

    const extension = extensionMap[file.type]

    if (!extension) {
      throw new Error('Неподдерживаемый формат изображения.')
    }

    const path = `${userId}/${type}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('profile-media')
      .upload(path, file, {
        upsert: true,
        contentType: file.type,
        cacheControl: '0',
      })

    if (uploadError) {
      throw new Error(
        `Storage (${type}): ${uploadError.message}`
      )
    }

    const { data } = supabase.storage
      .from('profile-media')
      .getPublicUrl(path)

    if (!data.publicUrl) {
      throw new Error('Не удалось получить публичную ссылку изображения.')
    }

    return data.publicUrl
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setMessage('')
    setSuccess(false)

    const cleanUsername = username.trim()

    if (!cleanUsername) {
      setMessage('Никнейм не может быть пустым.')
      return
    }

    if (cleanUsername.length > 32) {
      setMessage('Максимальная длина никнейма — 32 символа.')
      return
    }

    if (!validateFile(avatarFile) || !validateFile(bannerFile)) {
      return
    }

    setSaving(true)

    let stage = 'проверка авторизации'

    try {
      const supabase = createClient()

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError) {
        throw new Error(`Авторизация: ${authError.message}`)
      }

      if (!user || user.id !== userId) {
        throw new Error('Сессия пользователя недействительна. Войди снова.')
      }

      let nextAvatar = avatar
      let nextBanner = banner

      if (avatarFile) {
        stage = 'загрузка аватара'
        nextAvatar = await uploadImage(avatarFile, 'avatar')
      }

      if (bannerFile) {
        stage = 'загрузка баннера'
        nextBanner = await uploadImage(bannerFile, 'banner')
      }

      stage = 'обновление профиля в Supabase'

      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          username: cleanUsername,
          avatar_url: nextAvatar || null,
          banner_url: nextBanner || null,
          bio: bio.trim() || null,
          status: status.trim() || null,
        })
        .eq('id', userId)

      if (updateError) {
        throw new Error(updateError.message)
      }

      setUsername(cleanUsername)
      setAvatar(nextAvatar)
      setBanner(nextBanner)

      setAvatarFile(null)
      setBannerFile(null)

      setSuccess(true)
      setMessage('Изменения успешно сохранены!')

    } catch (error) {
      console.error(`Ошибка на этапе: ${stage}`, error)

      const details =
        error instanceof Error
          ? error.message
          : String(error)

      setSuccess(false)
      setMessage(`Не удалось сохранить профиль (${stage}): ${details}`)

    } finally {
      setSaving(false)
    }
  }

  const isOwner = role?.toLowerCase() === 'owner'

  const currentAvatar = avatarPreview || avatar
  const currentBanner = bannerPreview || banner

  return (
    <div className="profile-page">

      <section className="profile-cover">

        <div
          className="profile-banner"
          style={
            currentBanner
              ? { backgroundImage: `url("${currentBanner}")` }
              : undefined
          }
        >
          {!currentBanner && (
            <div className="banner-placeholder">
              <span>SOUSOL</span>
            </div>
          )}

          <label className="banner-edit">
            <span>▧</span>
            Изменить баннер

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(event) => {
                const file = event.target.files?.[0] || null
                setBannerFile(file)
                event.target.value = ''
              }}
            />
          </label>
        </div>

        <div className="profile-identity">

          <div className="profile-avatar-wrap">
            {currentAvatar ? (
              <img
                className="profile-avatar"
                src={currentAvatar}
                alt="Аватар пользователя"
              />
            ) : (
              <div className="profile-avatar avatar-placeholder">
                {username.charAt(0).toUpperCase() || '?'}
              </div>
            )}

            <span className="online-indicator" />
          </div>

          <div className="profile-main-info">

            <div className="profile-name-row">
              <h1>{username}</h1>

              {isOwner && (
                <span className="owner-mark" title="Владелец SouSol">
                  ★
                </span>
              )}
            </div>

            <div className="profile-status">
              <span className="status-dot" />
              {status || 'Без статуса'}
            </div>

            <div className="profile-role">
              {isOwner ? '♛ Владелец' : '✦ Участник'}
            </div>

            <p className="profile-bio">
              {bio || 'Пока здесь ничего не написано.'}
            </p>

          </div>
        </div>

        <div className="profile-email">
          {email}
        </div>

      </section>

      <section className="editor-card">

        <div className="editor-heading">

          <div className="editor-icon">✦</div>

          <div>
            <div className="eyebrow">ПЕРСОНАЛИЗАЦИЯ</div>
            <h2>Редактор профиля</h2>

            <p className="muted">
              Создай уникальный образ в сообществе SouSol.
            </p>
          </div>

        </div>

        <form onSubmit={saveProfile}>

          <div className="editor-grid">

            <div className="editor-field">

              <label>Аватар пользователя</label>

              <label className="avatar-upload">

                {currentAvatar ? (
                  <img
                    src={currentAvatar}
                    alt="Предпросмотр аватара"
                  />
                ) : (
                  <span className="upload-placeholder">＋</span>
                )}

                <span className="upload-overlay">✎</span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null
                    setAvatarFile(file)
                    event.target.value = ''
                  }}
                />

              </label>

              <p className="field-hint">
                JPG, PNG, WebP, GIF · до 5 МБ
              </p>

            </div>

            <div className="editor-field banner-field">

              <label>Баннер профиля</label>

              <label
                className="banner-preview"
                style={
                  currentBanner
                    ? { backgroundImage: `url("${currentBanner}")` }
                    : undefined
                }
              >

                {!currentBanner && (
                  <span>Выбрать изображение</span>
                )}

                <span className="banner-preview-edit">✎</span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null
                    setBannerFile(file)
                    event.target.value = ''
                  }}
                />

              </label>

              <p className="field-hint">
                Рекомендуется широкий формат
              </p>

            </div>

            <div className="editor-field">

              <label htmlFor="username">Никнейм</label>

              <input
                id="username"
                className="field luxury-field"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                maxLength={32}
                required
              />

              <div className="character-count">
                {username.length}/32
              </div>

            </div>

            <div className="editor-field">

              <label htmlFor="status">Статус</label>

              <input
                id="status"
                className="field luxury-field"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                maxLength={80}
                placeholder="Например: Ищу команду 🎮"
              />

              <div className="character-count">
                {status.length}/80
              </div>

            </div>

          </div>

          <div className="editor-field bio-field">

            <label htmlFor="bio">О себе (BIO)</label>

            <textarea
              id="bio"
              className="field luxury-field"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              maxLength={300}
              rows={4}
              placeholder="Расскажи о себе, своих играх и интересах..."
            />

            <div className="character-count">
              {bio.length}/300
            </div>

          </div>

          <div className="editor-bottom">

            <div className="profile-access">
              <span>Роль аккаунта</span>

              <strong>
                {isOwner ? '♛ OWNER' : '✦ MEMBER'}
              </strong>
            </div>

            <button
              className="btn save-profile-btn"
              type="submit"
              disabled={saving}
            >
              {saving
                ? 'Сохраняем...'
                : '✓  Сохранить изменения'}
            </button>

          </div>

          {message && (
            <div
              className={`profile-message ${success ? 'success' : 'error'}`}
              role="status"
            >
              {success ? '✓ ' : '! '}
              {message}
            </div>
          )}

        </form>

      </section>

    </div>
  )
}
