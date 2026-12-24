import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export default async function Invite({ searchParams }: { searchParams: Promise<{ code?: string; error?: string }> }) {
  const { code = '', error } = await searchParams
  async function register(formData: FormData) {
    'use server'
    const inviteCode = String(formData.get('code') || '')
    const email = String(formData.get('email') || '')
    const password = String(formData.get('password') || '')
    const username = String(formData.get('username') || '')
    const admin = createAdminClient()
    const { data: invite } = await admin.from('invites').select('id, created_by, expires_at, used_at').eq('token', inviteCode).maybeSingle()
    if (!invite || invite.used_at || new Date(invite.expires_at) < new Date()) redirect('/invite?error=Приглашение%20недействительно')
    const supabase = await createClient()
    const { data, error: authError } = await supabase.auth.signUp({ email, password, options: { data: { username } } })
    if (authError || !data.user) redirect('/invite?error=Не%20удалось%20создать%20аккаунт')
    const { error: consumeError } = await admin.from('invites').update({ used_at: new Date().toISOString(), used_by: data.user.id }).eq('id', invite.id).is('used_at', null)
    if (consumeError) redirect('/invite?error=Не%20удалось%20активировать%20приглашение')
    redirect('/login')
  }
  return <main className="shell"><div className="form"><Link href="/" className="logo">SouSol<span style={{color:'#a78bfa'}}>.</span></Link><h1>Тебя пригласили!</h1><p className="muted">Создай аккаунт, чтобы присоединиться к друзьям.</p>
    {error && <p className="error">{error}</p>}
    <form action={register}><input type="hidden" name="code" value={code}/><label>Твой никнейм<input className="field" name="username" required minLength={2} maxLength={24}/></label><label>Электронная почта<input className="field" name="email" type="email" required/></label><label>Пароль<input className="field" name="password" type="password" minLength={8} required/></label><button className="btn" style={{width:'100%'}}>Создать аккаунт</button></form>
    <p className="muted">Уже есть аккаунт? <Link href="/login" style={{color:'#c4a8f4'}}>Войти</Link></p></div></main>
}
