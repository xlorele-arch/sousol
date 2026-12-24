
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

type Props = {
  params: Promise<{
    username: string
  }>
}

export default async function PublicProfile({ params }: Props) {
  const { username } = await params
  const supabase = await createClient()

  const { data: profile, error } = await supabase
    .from('profiles')
    .select(
      'username, role, avatar_url, banner_url, bio, status, created_at'
    )
    .eq('username', username)
    .maybeSingle()

  if (error || !profile) {
    notFound()
  }

  const isOwner = profile.role?.toLowerCase() === 'owner'
  const bannerUrl = profile.banner_url?.trim()
  const avatarUrl = profile.avatar_url?.trim()

  return (
    <main className="shell account-shell">
      <nav className="nav account-nav">
        <Link href="/" className="logo">
          SouSol<span>.</span>
        </Link>

        <Link href="/account" className="btn secondary">
          Личный кабинет
        </Link>
      </nav>

      <section className="profile-page">
        <div className="profile-cover">
          <div className="profile-banner">
            {bannerUrl ? (
              <img
                key={bannerUrl}
                src={bannerUrl}
                alt={`Баннер профиля ${profile.username}`}
                className="public-profile-banner-image"
              />
            ) : (
              <div className="banner-placeholder">
                <span>SOUSOL</span>
              </div>
            )}
          </div>

          <div className="profile-identity">
            <div className="profile-avatar-wrap">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={`Аватар ${profile.username}`}
                  className="profile-avatar"
                />
              ) : (
                <div className="profile-avatar avatar-placeholder">
                  {profile.username?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="profile-main-info">
              <div className="profile-name-row">
                <h1>{profile.username}</h1>

                {isOwner && (
                  <span className="owner-mark" title="Владелец">
                    ♛
                  </span>
                )}
              </div>

              <p className="profile-role">
                {isOwner ? 'Владелец' : 'Участник'}
              </p>

              {profile.status && (
                <p className="profile-status">
                  <span className="status-dot" />
                  {profile.status}
                </p>
              )}

              <div className="profile-bio">
                {profile.bio || 'Участник пока ничего не рассказал о себе.'}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        SOUSOL © 2026 · ВСЕ ПРАВА ЗАЩИЩЕНЫ
      </footer>
    </main>
  )
}
