"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useSession} from "../../hooks/useSession";
import {historyController} from "../../controllers/HistoryController";
import {growthStatusLabels,riskLabels} from "../../lib/growthStatus";

// Grafik tinggi/panjang badan terhadap umur untuk satu anak, dengan batas WHO -2 SD dari hasil yang tersimpan.
function GrowthChart({items}){
 const points=items.map(x=>({age:x.measurements.age_month,height:Number(x.measurements.height_cm),cutoff:x.raw_result?.who_screening?.reference?.minus_2_sd_cm})).sort((a,b)=>a.age-b.age);
 if(!points.length)return null;
 const W=560,H=280,L=48,R=16,T=16,B=40;
 const ages=points.map(p=>p.age),values=points.flatMap(p=>p.cutoff!=null?[p.height,p.cutoff]:[p.height]);
 const minAge=Math.min(...ages),maxAge=Math.max(...ages),ageSpan=Math.max(maxAge-minAge,1);
 const minV=Math.floor(Math.min(...values)-2),maxV=Math.ceil(Math.max(...values)+2);
 const x=a=>points.length===1?L+(W-L-R)/2:L+(a-minAge)/ageSpan*(W-L-R);
 const y=v=>T+(maxV-v)/(maxV-minV)*(H-T-B);
 const line=list=>list.map((p,i)=>(i?"L":"M")+x(p.age).toFixed(1)+" "+y(p.value).toFixed(1)).join(" ");
 const heightLine=line(points.map(p=>({age:p.age,value:p.height})));
 const cutoffPoints=points.filter(p=>p.cutoff!=null).map(p=>({age:p.age,value:p.cutoff}));
 const ticks=[minV,Math.round((minV+maxV)/2),maxV];
 return <figure style={{margin:"0 0 20px"}}>
  <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Grafik tinggi badan anak terhadap umur">
   {ticks.map(t=><g key={t}><line x1={L} x2={W-R} y1={y(t)} y2={y(t)} stroke="var(--line)"/><text x={L-8} y={y(t)+4} fontSize="12" textAnchor="end" fill="var(--muted)">{t}</text></g>)}
   <line x1={L} x2={W-R} y1={H-B} y2={H-B} stroke="var(--muted)"/>
   {[...new Set(ages)].map(a=><text key={a} x={x(a)} y={H-B+18} fontSize="12" textAnchor="middle" fill="var(--muted)">{a}</text>)}
   <text x={(L+W-R)/2} y={H-4} fontSize="12" textAnchor="middle" fill="var(--muted)">Umur (bulan)</text>
   <text x={12} y={(T+H-B)/2} fontSize="12" textAnchor="middle" fill="var(--muted)" transform={`rotate(-90 12 ${(T+H-B)/2})`}>cm</text>
   {cutoffPoints.length>0&&<path d={line(cutoffPoints)} fill="none" stroke="var(--red)" strokeWidth="2" strokeDasharray="6 4"/>}
   {cutoffPoints.map((p,i)=><circle key={"c"+i} cx={x(p.age)} cy={y(p.value)} r="3" fill="var(--red)"/>)}
   <path d={heightLine} fill="none" stroke="var(--green)" strokeWidth="3"/>
   {points.map((p,i)=><circle key={"h"+i} cx={x(p.age)} cy={y(p.height)} r="5" fill="var(--green)"><title>{p.age} bulan: {p.height} cm</title></circle>)}
  </svg>
  <figcaption style={{fontSize:13,color:"var(--muted)"}}>Garis hijau: tinggi/panjang badan anak. Garis merah putus-putus: batas WHO −2 SD (di bawahnya termasuk rentang stunting). Grafik ini bukan diagnosis medis.</figcaption>
 </figure>;
}

export default function HistoryPage(){
 const {session,ready}=useSession(),userId=session?.user?.id;
 const [items,setItems]=useState([]),[message,setMessage]=useState(""),[loading,setLoading]=useState(false),[selected,setSelected]=useState(null),[childId,setChildId]=useState("");
 useEffect(()=>{let active=true;setItems([]);setSelected(null);setChildId("");setMessage("");setLoading(!!userId);if(userId)historyController.list(userId).then(data=>{if(active)setItems(data);}).catch(e=>{if(active)setMessage(e.message);}).finally(()=>{if(active)setLoading(false);});return ()=>{active=false;};},[userId]);
 if(!ready)return <div className="container form-shell">Memuat akun...</div>;
 if(!userId)return <div className="container form-shell"><h2>Riwayat pemeriksaan</h2><p>Riwayat hanya tersedia untuk pengguna yang masuk. Hasil guest tidak disimpan ke database.</p><Link className="btn btn-primary" href="/login">Masuk</Link></div>;
 const children=[...new Map(items.map(x=>[x.measurements.children.child_id,x.measurements.children.name])).entries()];
 const activeChild=childId||children[0]?.[0]||"";
 const shown=items.filter(x=>x.measurements.children.child_id===activeChild);
 return <div className="container form-shell"><h2>Riwayat pemeriksaan</h2>{loading&&<p>Memuat riwayat...</p>}{message&&<div className="error" role="alert">{message}</div>}
 {!loading&&!message&&!items.length&&<div className="empty"><h3>Belum ada riwayat</h3><Link href="/screening" className="btn btn-primary">Mulai screening</Link></div>}
 {children.length>0&&<div className="field" style={{marginBottom:16}}><label htmlFor="history-child">Pilih anak</label><select id="history-child" value={activeChild} onChange={e=>{setChildId(e.target.value);setSelected(null);}}>{children.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></div>}
 {shown.length>0&&<div className="card" style={{marginBottom:16}}><h3>Grafik pertumbuhan</h3><GrowthChart items={shown}/></div>}
 {shown.map(x=><div className="card" key={x.prediction_id} style={{marginBottom:12}}><h3>{x.measurements.children.name}</h3><p>{x.measurements.measured_at} · {x.measurements.age_month} bulan · {x.raw_result?.ml_prediction?riskLabels[x.raw_result.risk_level]:growthStatusLabels[x.growth_status]||x.growth_status}</p><button className="btn btn-secondary" onClick={()=>setSelected(selected===x.prediction_id?null:x.prediction_id)}> {selected===x.prediction_id?"Tutup detail":"Lihat detail"}</button>
 {selected===x.prediction_id&&<div><p>Tinggi/panjang: {x.measurements.height_cm} cm · Berat: {x.measurements.weight_kg} kg</p><p>{x.recommendation}</p>{x.raw_result?.ml_prediction&&<p>Model {x.raw_result.ml_prediction.model_name}: {x.raw_result.ml_prediction.class_label==="Yes"?"terindikasi stunting":"tidak terindikasi stunting"}. Acuan WHO: {growthStatusLabels[x.growth_status]||x.growth_status}</p>}<p>Hasil bukan diagnosis medis.</p></div>}</div>)}</div>;
}
