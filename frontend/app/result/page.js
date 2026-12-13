"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useSession} from "../../hooks/useSession";
const labels={severely_stunted_range:"Di bawah −3 SD",stunted_range:"Di bawah −2 SD",not_stunted_by_hfa_cutoff:"Tidak di bawah −2 SD"};
const mlLabels={experimental_model_disabled:"Model penelitian belum diaktifkan.",outside_training_support:"Data berada di luar cakupan pelatihan model.",model_not_available:"File model belum tersedia."};
export default function ResultPage(){
 const {session,ready}=useSession();
 const [data,setData]=useState(null);useEffect(()=>{try{setData(JSON.parse(sessionStorage.getItem("stuntaware_latest")||"null"));}catch{}},[]);
 if(!ready)return <div className="container result-shell">Memuat sesi...</div>;
 if(!data||data.ownerId!==(session?.user?.id||null))return <div className="container result-shell"><h2>Belum ada hasil screening</h2><Link href="/screening">Mulai screening</Link></div>;
 const {input,result}=data,ref=result.who_screening?.reference;
 return <div className="container result-shell"><div className="result-hero"><span className="kicker">Hasil screening antropometri</span><h2>{input.child_name||"Anak"}</h2><p>{input.age_month} bulan · {input.gender==="female"?"Perempuan":"Laki-laki"}</p>
 <div className="metrics"><div className="metric"><small>Tinggi / panjang</small><strong>{input.height_cm} cm</strong></div><div className="metric"><small>Berat</small><strong>{input.weight_kg} kg</strong></div><div className="metric"><small>Rentang acuan WHO</small><strong style={{fontSize:16}}>{labels[result.growth_status]||result.growth_status}</strong></div></div>
 <h3>Informasi tindak lanjut</h3><p>{result.recommendation}</p>{ref&&<p className="helper">Ambang −3 SD: {ref.minus_3_sd_cm} cm; −2 SD: {ref.minus_2_sd_cm} cm. Berat badan tidak menentukan kategori tinggi menurut umur.</p>}
 <div className="card"><h3>Klasifikasi model penelitian</h3>{result.ml_prediction?<><p>Kelas dataset: {result.ml_prediction.class_label} ({result.ml_prediction.model_name})</p><p>Hasil eksperimental, bukan diagnosis atau perkiraan risiko masa depan.</p></>:<p>{mlLabels[result.ml_status]||"Klasifikasi ML belum tersedia."} Hasil di atas menggunakan acuan WHO.</p>}</div>
 <p>{result.saved?"Hasil tersimpan pada akun.":"Hasil tidak disimpan ke database."}</p><div className="notice">{result.disclaimer}</div></div><div className="actions"><Link href="/screening" className="btn btn-primary">Screening lagi</Link><Link href="/education" className="btn btn-secondary">Baca edukasi</Link>{result.saved&&<Link href="/history" className="btn btn-secondary">Lihat riwayat</Link>}</div></div>;
}
