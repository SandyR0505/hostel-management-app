import {redirect} from 'next/navigation';import {supabaseServer} from '../../lib/supabase/server';import AdminWorkspace from './workspace';
export default async function AdminPage(){const s=await supabaseServer();const {data:{user}}=await s.auth.getUser();if(!user)redirect('/login');const {data:isAdmin,error}=await s.rpc('is_admin');if(error||!isAdmin)redirect('/');return <AdminWorkspace/>}
