import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createInvite, revokeInvite } from './actions'

export default async function Owner({ searchParams }: { searchParams: Promise<{ created?: string }> }) {
  const { created } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile, error: profileError } = await supabase
  .from('profiles')
  .select('role, username')
  .eq('id', user.id)
  .single()

console.log('OWNER DEBUG:', {
  userId: user.id,
  profile,
  profileError
})
  if (profile?.role !== 'owner') return <main className="shell"><h1>Панель OWNER закрыта</h1><p className="muted">У твоего аккаунта пока нет прав владельца.</p><Link className="btn" href="/">На главную</Link></main>
  const admin = createAdminClient()
  const { data: invites } = await admin.from('invites').select('id, token, created_at, used_at').order('created_at', { ascending: false }).limit(50)
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  return <main className="shell"><nav className="nav"><Link href="/" className="logo">SouSol<span style={{color:'#a78bfa'}}>.</span></Link><span className="pill">OWNER PANEL</span></nav>
    <div className="hero"><div className="eyebrow">УПРАВЛЕНИЕ КЛУБОМ</div><h1>Привет, {profile?.username || 'Owner'}.</h1><p className="muted">Создавай приглашения и зови друзей в SouSol.</p><form action={createInvite}><button className="btn">＋ Создать приглашение</button></form>
    {created && <div style={{marginTop:20}}><p className="success">Ссылка создана. Скопируй и отправь другу:</p><input className="field" readOnly value={`${site}/invite?code=${created}`}/></div>}</div>
    <section className="section"><h2>Приглашения</h2><div className="cards">{(invites || []).map(inv=><article className="card" key={inv.id}><span className="pill">{inv.used_at ? 'Использовано' : 'Активно'}</span><p className="muted">{new Date(inv.created_at).toLocaleString('ru-RU')}</p><input className="field" readOnly value={`${site}/invite?code=${inv.token}`}/>{!inv.used_at && <form action={revokeInvite}><input type="hidden" name="id" value={inv.id}/><button className="btn secondary">Отозвать</button></form>}</article>)}</div></section>
  </main>
}
