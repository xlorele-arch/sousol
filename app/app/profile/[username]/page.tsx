
export default async function PublicProfile({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params

  return (
    <main style={{
      minHeight: '100vh',
      background: '#0b0911',
      color: '#f8f5ff',
      padding: 60,
      fontFamily: 'Arial'
    }}>
      <h1>SouSol — PROFILE ROUTE WORKS</h1>
      <p>Username: {username}</p>
    </main>
  )
}
