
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
    .select('username, role, avatar_url, banner_url, bio, status, created_at')
    .eq('username', username)
    .maybeSingle()

  if (error || !profile) {
    notFound()
  }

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

      <section className="profile-public">
        <div
          className="profile-cover"
          style={
            profile.banner_url
              ? { backgroundImage: `url("${profile.banner_url}")` }
              : undefined
          }
        />

        <div className="profile-identity">
          {profile.avatar_url ? (
            <img
              className="profile-avatar"
              src={profile.avatar_url}
              alt={`Аватар ${profile.username}`}
            />
          ) : (
            <div className="profile-avatar profile-avatar-placeholder">
              {profile.username?.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="profile-main-info">
            <h1>{profile.username}</h1>
            <p className="profile-role">
              {profile.role === 'owner' ? 'Владелец' : 'Участник'}
            </p>

            {profile.status && (
              <p className="profile-status">{profile.status}</p>
            )}
          </div>
        </div>

        <div className="profile-bio">
          <h2>О себе</h2>
          <p>
            {profile.bio || 'Участник пока ничего не рассказал о себе.'}
          </p>
        </div>
      </section>

      <footer className="footer">
        SOUSOL © 2026 · ВСЕ ПРАВА ЗАЩИЩЕНЫ
      </footer>
    </main>
  )
}
