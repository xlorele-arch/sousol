
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>
}) {
  const params = await searchParams

  async function signIn(formData: FormData) {
    'use server'

    const supabase = await createClient()

    const email = String(formData.get('email') || '')
    const password = String(formData.get('password') || '')

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error || !data.user) {
      redirect('/login?error=Неверная%20почта%20или%20пароль')
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .maybeSingle()

    if (profileError) {
      redirect('/login?error=Не%20удалось%20проверить%20права%20аккаунта')
    }

    if (profile?.role === 'owner') {
      redirect('/owner')
    }

    redirect('/')
  }

  return (
    <main className="shell">
      <div className="form">
        <Link href="/" className="logo">
          SouSol<span style={{ color: '#a78bfa' }}>.</span>
        </Link>

        <h1>С возвращением</h1>
        <p className="muted">
          Войди в свой закрытый игровой клуб.
        </p>

        {params.error && <p className="error">{params.error}</p>}

        <form action={signIn}>
          <label>
            Электронная почта
            <input
              className="field"
              name="email"
              type="email"
              required
            />
          </label>

          <label>
            Пароль
            <input
              className="field"
              name="password"
              type="password"
              required
            />
          </label>

          <button className="btn" style={{ width: '100%' }}>
            Войти
          </button>
        </form>

        <p className="muted">
          Есть приглашение?{' '}
          <Link href="/invite" style={{ color: '#c4a8f4' }}>
            Зарегистрироваться
          </Link>
        </p>
      </div>
    </main>
  )
}
