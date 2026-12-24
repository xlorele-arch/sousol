
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function Account() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, role')
    .eq('id', user.id)
    .maybeSingle()

 <form action={signOut}>
  <button className="btn" type="submit">
    Выйти из аккаунта
  </button>
</form>

    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/')
  }

  return (
    <main className="shell">
      <nav className="nav">
        <Link href="/" className="logo">
          SouSol<span>.</span>
        </Link>
        <span className="pill">Личный кабинет</span>
      </nav>

      <section className="hero">
        <div className="eyebrow">ТВОЙ АККАУНТ</div>
        <h1>Привет, {profile?.username || 'игрок'}!</h1>
        <p className="muted">{user.email}</p>
        <p className="pill">
          {profile?.role === 'owner' ? 'Владелец' : 'Участник'}
        </p>

        <div style={{ display: 'flex', gap: 12, marginTop: 26, flexWrap: 'wrap' }}>
          <Link className="btn" href="/">
            На главную
          </Link>

          <form action={signOut}>
            <button className="pill">Выйти</button>
          </form>
        </div>
      </section>
    </main>
  )
}
