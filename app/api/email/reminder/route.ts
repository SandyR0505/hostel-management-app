import {NextResponse} from 'next/server';
import {Resend} from 'resend';
import {supabaseServer} from '../../../../lib/supabase/server';

function escapeHtml(value:string){
  return value.replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]||character));
}

export async function POST(req:Request){
  const supabase=await supabaseServer();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:'Sign in required'},{status:401});
  const {data:profile}=await supabase.from('profiles').select('role').eq('id',user.id).single();
  if(profile?.role!=='admin')return NextResponse.json({error:'Admin access required'},{status:403});

  if(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM){
    return NextResponse.json({error:'Email is not configured. Add RESEND_API_KEY and a verified EMAIL_FROM address to the server environment.'},{status:503});
  }
  let input:{residentId?:string;period?:string};
  try{input=await req.json()}catch{return NextResponse.json({error:'Invalid request'},{status:400})}
  if(!input.residentId||!/^(19|20|21)\d{2}-(0[1-9]|1[0-2])$/.test(input.period||'')){
    return NextResponse.json({error:'Choose a resident and billing month.'},{status:400});
  }
  const {data:resident,error}=await supabase.from('residents').select('full_name,email,monthly_rent,active').eq('id',input.residentId).single();
  if(error||!resident||!resident.active)return NextResponse.json({error:'Active resident not found.'},{status:404});
  if(!resident.email)return NextResponse.json({error:'This resident does not have an email address on file.'},{status:400});

  const hostel=process.env.HOSTEL_NAME||'Hostel Desk';
  const ownerEmail=process.env.HOSTEL_OWNER_EMAIL||process.env.ADMIN_EMAIL||'';
  const phones=(process.env.HOSTEL_CONTACT_PHONES||'9940707610, 9095321113').split(',').map(x=>x.trim()).filter(Boolean);
  const phoneText=phones.join(' / ');
  const month=new Date(`${input.period}-01T00:00:00`).toLocaleDateString('en-IN',{month:'long',year:'numeric',timeZone:'UTC'});
  const amount=new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(resident.monthly_rent)||0);
  const safeHostel=escapeHtml(hostel),safeName=escapeHtml(resident.full_name),safeMonth=escapeHtml(month),safeAmount=escapeHtml(amount);
  const contact=(ownerEmail?`<p>If you have a question, contact the hostel owner at <a href="mailto:${encodeURIComponent(ownerEmail)}">${escapeHtml(ownerEmail)}</a>.</p>`:'<p>If you have a question, please contact the hostel owner directly.</p>')+(phones.length?`<p>Mobile: ${phones.map(n=>`<a href="tel:${encodeURIComponent(n)}">${escapeHtml(n)}</a>`).join(' / ')}</p>`:'');
  const resend=new Resend(process.env.RESEND_API_KEY);
  const {data,error:sendError}=await resend.emails.send({
    from:process.env.EMAIL_FROM,
    to:resident.email,
    subject:`${hostel}: rent reminder for ${month}`,
    text:`${hostel} rent reminder\n\nHello ${resident.full_name}, your rent for ${month} (${amount}) is due. Please arrange payment by the due date. Any late fee will follow hostel policy. If you have already paid, please ignore this reminder. ${ownerEmail?`For questions, contact the hostel owner at ${ownerEmail}.`:'For questions, please contact the hostel owner directly.'}${phones.length?` Mobile: ${phoneText}.`:''}`,
    html:`<div style="font-family:Arial,sans-serif;line-height:1.6;color:#172033"><h2>${safeHostel} rent reminder</h2><p>Hello ${safeName},</p><p>Your rent for <strong>${safeMonth}</strong> (${safeAmount}) is due. Please arrange payment by the due date. Any late fee will follow hostel policy.</p><p>If you have already paid, please ignore this reminder.</p>${contact}<p>Thank you,<br>${safeHostel}</p></div>`,
  });
  if(sendError)return NextResponse.json({error:sendError.message||'Email could not be sent.'},{status:502});
  return NextResponse.json({ok:true,messageId:data?.id||null});
}
