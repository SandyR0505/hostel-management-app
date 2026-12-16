export default function Brand({subtitle='Hostel management'}:{subtitle?:string}){
  return <div className="brand"><span className="brand-mark" aria-hidden="true">H</span><span className="brand-copy"><strong>Hostel Desk</strong><small>{subtitle}</small></span></div>;
}
