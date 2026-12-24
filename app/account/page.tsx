
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProfileEditor from './profile-editor'

async function signOut() {
  'use server'

  const supabase = await createClient()
  await supabase.auth.signOut()

  redirect('/login')
}

export default async function Account() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('username, role, avatar_url, banner_url, bio, status')
    .eq('id', user.id)
    .maybeSingle()

  if (error || !profile) {
    redirect('/login')
  }

  return (
    <main className="shell account-shell">
      <nav className="nav account-nav">
        <Link href="/" className="logo">
          SouSol<span>.</span>
        </Link>

        <div className="account-nav-right">
          <span className="pill">Личный кабинет</span>

          <form action={signOut}>
            <button className="btn secondary logout-btn" type="submit">
              Выйти
            </button>
          </form>
        </div>
      </nav>

      <ProfileEditor
        userId={user.id}
        username={profile.username}
        email={user.email || ''}
        role={profile.role}
        avatarUrl={profile.avatar_url}
        bannerUrl={profile.banner_url}
        bio={profile.bio}
        status={profile.status}
      />

      <footer className="footer">
        SOUSOL © 2026 · ВСЕ ПРАВА ЗАЩИЩЕНЫ
      </footer>
    </main>
  )
}
