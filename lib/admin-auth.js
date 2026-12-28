import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
export const ADMIN_ROLES = ['owner', 'admin', 'editor'];
export async function getAdminContext() {
  const supabase = createClient(cookies());
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null };
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  return { supabase, user, profile };
}
export async function requireAdmin() {
  const ctx = await getAdminContext();
  if (!ctx.user) throw new Error('Not authenticated');
  if (!ADMIN_ROLES.includes(ctx.profile?.role) || ctx.profile?.status === 'paused') throw new Error('Unauthorized. Admin Desk is invite only.');
  return ctx;
}
export async function requireOwner() {
  const ctx = await requireAdmin();
  if (ctx.profile?.role !== 'owner') throw new Error('Only the owner can manage Admin Access.');
  return ctx;
}
export async function optionalAdmin() {
  try { return await requireAdmin(); } catch { return null; }
}
