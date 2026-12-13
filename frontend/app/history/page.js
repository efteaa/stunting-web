"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useSession} from "../../hooks/useSession";
import {historyController} from "../../controllers/HistoryController";
export default function HistoryPage(){
 const {session,ready}=useSession(),userId=session?.user?.id;
 const [items,setItems]=useState([]),[message,setMessage]=useState(""),[loading,setLoading]=useState(false),[selected,setSelected]=useState(null);
 useEffect(()=>{let active=true;setItems([]);setSelected(null);setMessage("");setLoading(!!userId);if(userId)historyController.list(userId).then(data=>{if(active)setItems(data);}).catch(e=>{if(active)setMessage(e.message);}).finally(()=>{if(active)setLoading(false);});return ()=>{active=false;};},[userId]);
 if(!ready)return <div className="container form-shell">Memuat akun...</div>;
 if(!userId)return <div className="container form-shell"><h2>Riwayat pemeriksaan</h2><p>Riwayat hanya tersedia untuk pengguna yang masuk. Hasil guest tidak disimpan ke database.</p><Link className="btn btn-primary" href="/login">Masuk</Link></div>;
 return <div className="container form-shell"><h2>Riwayat pemeriksaan</h2>{loading&&<p>Memuat riwayat...</p>}{message&&<div className="error" role="alert">{message}</div>}
 {!loading&&!message&&!items.length&&<div className="empty"><h3>Belum ada riwayat</h3><Link href="/screening" className="btn btn-primary">Mulai screening</Link></div>}
 {items.map(x=><div className="card" key={x.prediction_id} style={{marginBottom:12}}><h3>{x.measurements.children.name}</h3><p>{x.measurements.measured_at} · {x.measurements.age_month} bulan · {x.growth_status}</p><button className="btn btn-secondary" onClick={()=>setSelected(selected===x.prediction_id?null:x.prediction_id)}> {selected===x.prediction_id?"Tutup detail":"Lihat detail"}</button>
 {selected===x.prediction_id&&<div><p>Tinggi/panjang: {x.measurements.height_cm} cm · Berat: {x.measurements.weight_kg} kg</p><p>{x.recommendation}</p>{x.raw_result?.ml_prediction&&<p>Kelas model eksperimental: {x.raw_result.ml_prediction.class_label}</p>}<p>Hasil bukan diagnosis medis.</p></div>}</div>)}</div>;
}
