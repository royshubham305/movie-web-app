import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
export default async function AdminLayout({children}){
 try{
  const supabase=createClient(cookies());
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect('/login');
  const {data:profile}=await supabase.from('profiles').select('role,status').eq('id',user.id).single();
  if(!['owner','admin','editor'].includes(profile?.role) || profile?.status==='paused') redirect('/login');
 }catch(error){ if(error?.digest?.startsWith('NEXT_REDIRECT')) throw error; redirect('/login'); }
 return children;
}
