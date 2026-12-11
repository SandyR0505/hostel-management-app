import {NextResponse} from 'next/server';
import {supabaseServer} from '../../../../lib/supabase/server';

function normalizePhone(value:string){
  const digits=value.replace(/\D/g,'');
  if(digits.length===10)return `91${digits}`;
  if(digits.length>=11&&digits.length<=15)return digits;
  return null;
}

export async function POST(req:Request){
  const supabase=await supabaseServer();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return NextResponse.json({error:'Sign in required'},{status:401});
  const {data:profile}=await supabase.from('profiles').select('role').eq('id',user.id).single();
  if(profile?.role!=='admin')return NextResponse.json({error:'Admin access required'},{status:403});

  const required=['WHATSAPP_ACCESS_TOKEN','WHATSAPP_PHONE_NUMBER_ID','WHATSAPP_TEMPLATE_NAME'];
  if(required.some(key=>!process.env[key]))return NextResponse.json({error:'WhatsApp is not configured. Add the Cloud API token, phone number ID, and approved template name to the server environment.'},{status:503});

  let input:{residentId?:string;period?:string};
  try{input=await req.json()}catch{return NextResponse.json({error:'Invalid request'},{status:400})}
  if(!input.residentId||!/^\d{4}-\d{2}$/.test(input.period||''))return NextResponse.json({error:'Choose a resident and billing month.'},{status:400});
  const {data:resident,error}=await supabase.from('residents').select('full_name,mobile,monthly_rent,active').eq('id',input.residentId).single();
  if(error||!resident||!resident.active)return NextResponse.json({error:'Active resident not found.'},{status:404});
  const phone=normalizePhone(resident.mobile);
  if(!phone)return NextResponse.json({error:'Resident mobile must be a 10-digit Indian number or include its country code.'},{status:400});

  const version=process.env.WHATSAPP_GRAPH_API_VERSION||'v27.0';
  const language=process.env.WHATSAPP_TEMPLATE_LANGUAGE||'en_US';
  const hostel=process.env.HOSTEL_NAME||'Hostel Desk';
  const response=await fetch(`https://graph.facebook.com/${version}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,{
    method:'POST',
    headers:{Authorization:`Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,'Content-Type':'application/json'},
    body:JSON.stringify({messaging_product:'whatsapp',to:phone,type:'template',template:{name:process.env.WHATSAPP_TEMPLATE_NAME,language:{code:language},components:[{type:'body',parameters:[{type:'text',text:hostel},{type:'text',text:resident.full_name},{type:'text',text:input.period},{type:'text',text:String(resident.monthly_rent)}]}]}}),
    cache:'no-store',
  });
  const result=await response.json().catch(()=>({}));
  if(!response.ok)return NextResponse.json({error:result.error?.message||'WhatsApp could not send the template message.'},{status:502});
  return NextResponse.json({ok:true,messageId:result.messages?.[0]?.id||null});
}
