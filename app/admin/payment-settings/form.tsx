'use client';
import {useEffect,useState} from 'react';
import {createBrowserClient} from '@supabase/ssr';
import Brand from '../../components/brand';

const bucket='hostel-payment-assets';
const supabase=()=>createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

type Settings={upi_id:string|null;upi_payee_name:string|null;upi_qr_path:string|null};

export default function PaymentSettingsForm(){
  const db=supabase();
  const [upiId,setUpiId]=useState('');
  const [payee,setPayee]=useState('');
  const [qrPath,setQrPath]=useState('');
  const [qrUrl,setQrUrl]=useState('');
  const [message,setMessage]=useState('Loading payment settings…');
  const [busy,setBusy]=useState(false);

  useEffect(()=>{void load()},[]);
  async function load(){
    const {data,error}=await db.from('hostel_settings').select('upi_id,upi_payee_name,upi_qr_path').eq('id',1).maybeSingle();
    if(error){setMessage('Run supabase/upi_payments_addon.sql in Supabase SQL Editor first.');return}
    const settings=data as Settings|null;
    setUpiId(settings?.upi_id||'');setPayee(settings?.upi_payee_name||'');setQrPath(settings?.upi_qr_path||'');
    if(settings?.upi_qr_path){const {data:file}=await db.storage.from(bucket).createSignedUrl(settings.upi_qr_path,3600);setQrUrl(file?.signedUrl||'')}
    setMessage('Enter the UPI details and upload the QR image. This data stays in your Supabase project, not GitHub.');
  }
  async function uploadQr(e:React.ChangeEvent<HTMLInputElement>){
    const file=e.target.files?.[0];if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>4*1024*1024){setMessage('Choose a JPG, PNG, or WebP image under 4 MB.');e.target.value='';return}
    setBusy(true);setMessage('Uploading QR privately…');
    const ext=file.type==='image/jpeg'?'jpg':file.type==='image/png'?'png':'webp';
    const path=`payment-qr/${crypto.randomUUID()}.${ext}`;
    const {error}=await db.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});
    if(error){setMessage(error.message);setBusy(false);e.target.value='';return}
    setQrPath(path);
    const {data:signed}=await db.storage.from(bucket).createSignedUrl(path,3600);setQrUrl(signed?.signedUrl||'');
    setMessage('QR uploaded privately. Click Save payment details to finish.');setBusy(false);e.target.value='';
  }
  async function save(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();setBusy(true);setMessage('Saving…');
    const {data:old}=await db.from('hostel_settings').select('upi_qr_path').eq('id',1).maybeSingle();
    const {error}=await db.from('hostel_settings').upsert({id:1,upi_id:upiId.trim()||null,upi_payee_name:payee.trim()||null,upi_qr_path:qrPath||null},{onConflict:'id'});
    if(error){setMessage(error.message);setBusy(false);return}
    if(old?.upi_qr_path&&old.upi_qr_path!==qrPath)await db.storage.from(bucket).remove([old.upi_qr_path]);
    setMessage('UPI payment details saved. Residents can now see them in Payments.');setBusy(false);
  }
  return <main><header><Brand subtitle="Direct UPI setup"/><a className="adminlink" href="/admin">Back to admin</a></header><section><h1>Direct UPI payments</h1><p>Save your UPI ID and upload your GPay QR. These payment details are stored in your authenticated Supabase project, not in the GitHub source. Residents enter the amount you have agreed with them.</p><form className="form" onSubmit={save}><label>UPI ID<input value={upiId} onChange={e=>setUpiId(e.target.value)} placeholder="yourname@bank" autoComplete="off"/></label><label>Account display name<input value={payee} onChange={e=>setPayee(e.target.value)} placeholder="Name residents should verify" autoComplete="off"/></label><label className="upload">Upload GPay QR (JPG, PNG, WebP; max 4 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadQr} disabled={busy}/></label><button disabled={busy}>Save payment details</button></form>{qrUrl&&<p><img src={qrUrl} alt="Private UPI QR preview" style={{display:'block',width:'min(100%,280px)',height:'auto',marginTop:20,border:'1px solid #e2e7ef',borderRadius:12}}/></p>}<p className="notice" aria-live="polite">{message}</p></section></main>;
}
