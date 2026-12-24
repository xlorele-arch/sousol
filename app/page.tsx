
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

const games = [
  ['🏦','Монополия','Покупай улицы, торгуйся и строй свою империю.','В разработке'],
  ['🕵️','Codenames','Объединяйтесь в команды и угадывайте слова.','В разработке'],
  ['🔴','Squid Game','Проходи испытания и оставайся в игре.','В разработке'],
  ['🎭','Мафия','Попробуй вычислить мафию среди друзей.','Скоро']
]

export default async function Home() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  let accountLink = '/login'

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()

    accountLink = profile?.role === 'owner' ? '/owner' : '/account'
  }

  return (
    <main className="shell">
      <nav className="nav">
        <div>
          <div className="logo">SouSol<span>.</span></div>
          <div className="tag">PRIVATE GAMING CLUB</div>
        </div>

        <Link className="pill" href={accountLink}>
          {user ? 'Аккаунт' : 'Войти'}
        </Link>
      </nav>

      <section className="hero">
        <div className="eyebrow">ТОЛЬКО СВОИ · ТОЛЬКО ИГРЫ</div>
        <h1>Твоя компания.<br/>Твои правила.</h1>

        <p className="muted">
          Закрытое игровое пространство, где друзья собираются за одним столом — даже на расстоянии.
        </p>

        <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:26}}>
          <Link className="btn" href={accountLink}>
            {user ? 'Мой аккаунт' : 'Войти в SouSol'}
          </Link>

          <span className="pill">Доступ по приглашениям</span>
        </div>
      </section>

      <section className="section">
        <div className="eyebrow">ИГРОВАЯ КОЛЛЕКЦИЯ</div>
        <h2>Выбери свою игру</h2>

        <div className="cards">
          {games.map(([emoji,name,desc,status]) => (
            <article className="card" key={name}>
              <div className="emoji">{emoji}</div>
              <h3>{name}</h3>
              <p className="muted">{desc}</p>
              <span className="pill">{status}</span>
            </article>
          ))}
        </div>
      </section>

      <div className="footer">SOUSOL © PRIVATE FRIENDS CLUB</div>
    </main>
  )
}
