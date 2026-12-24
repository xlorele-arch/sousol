'use server'
import { randomBytes } from 'crypto'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function createInvite() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'owner') throw new Error('Только OWNER может создавать приглашения')
  const token = randomBytes(24).toString('hex')
  const admin = createAdminClient()
const { error } = await admin
  .from('invites')
  .insert({ token, created_by: user.id })

if (error) {
  console.error('CREATE INVITE ERROR:', {
    code: error.code,
    message: error.message,
    details: error.details,
    hint: error.hint
  })

  throw new Error('Не удалось создать приглашение: ' + error.message)
}
  redirect('/owner?created=' + token)
}

export async function revokeInvite(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'owner') throw new Error('Только OWNER')
  const id = String(formData.get('id'))
  const admin = createAdminClient()
  await admin.from('invites').delete().eq('id', id).is('used_at', null)
  redirect('/owner')
}
