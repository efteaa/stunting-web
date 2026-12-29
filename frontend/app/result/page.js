"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useSession} from "../../hooks/useSession";
import {growthStatusLabels,riskLabels} from "../../lib/growthStatus";
const mlLabels={model_disabled:"Model klasifikasi tidak diaktifkan.",model_not_available:"File model belum tersedia."};
export default function ResultPage(){
 const {session,ready}=useSession();
 const [data,setData]=useState(null);useEffect(()=>{try{setData(JSON.parse(sessionStorage.getItem("stuntaware_latest")||"null"));}catch{}},[]);
 if(!ready)return <div className="container result-shell">Memuat sesi...</div>;
 if(!data||data.ownerId!==(session?.user?.id||null))return <div className="container result-shell"><h2>Belum ada hasil screening</h2><Link href="/screening">Mulai screening</Link></div>;
 const {input,result}=data,ref=result.who_screening?.reference;
 return <div className="container result-shell"><div className="result-hero"><span className="kicker">Hasil screening</span><h2>{input.child_name||"Anak"}</h2><p>{input.age_month} bulan · {input.gender==="female"?"Perempuan":"Laki-laki"}</p>
 <div className="metrics"><div className="metric"><small>Tinggi / panjang</small><strong>{input.height_cm} cm</strong></div><div className="metric"><small>Berat</small><strong>{input.weight_kg} kg</strong></div><div className="metric"><small>Kategori risiko</small><strong>{riskLabels[result.risk_level]}</strong></div></div>
 <h3>Informasi tindak lanjut</h3><p>{result.recommendation}</p>{ref&&<p className="helper">Pembanding acuan WHO: {growthStatusLabels[result.growth_status]||result.growth_status}. Ambang −3 SD: {ref.minus_3_sd_cm} cm; −2 SD: {ref.minus_2_sd_cm} cm. Berat badan tidak menentukan kategori tinggi menurut umur.</p>}
 <div className="card"><h3>Klasifikasi model</h3>{result.ml_prediction?<><p>Model {result.ml_prediction.model_name}: {result.ml_prediction.class_label==="Yes"?"terindikasi stunting":"tidak terindikasi stunting"}</p><p>Hasil model bukan diagnosis atau perkiraan risiko masa depan.</p></>:<p>{mlLabels[result.ml_status]||"Klasifikasi ML belum tersedia."} Hasil di atas menggunakan acuan WHO.</p>}</div>
 <p>{result.saved?"Hasil tersimpan pada akun.":"Hasil tidak disimpan ke database."}</p><div className="notice">{result.disclaimer}</div></div><div className="actions"><Link href="/screening" className="btn btn-primary">Screening lagi</Link><Link href="/education" className="btn btn-secondary">Baca edukasi</Link>{result.saved&&<Link href="/history" className="btn btn-secondary">Lihat riwayat</Link>}</div></div>;
}
