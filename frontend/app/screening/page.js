"use client";
import {useState,useEffect} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {screeningController} from "../../controllers/ScreeningController";
import {childController} from "../../controllers/ChildController";
import {useSession} from "../../hooks/useSession";
const initial={child_id:"",child_name:"",age_month:"",gender:"",height_cm:"",weight_kg:"",birth_weight_kg:"",birth_length_cm:"",breastfeeding:""};
export default function ScreeningPage(){
 const [form,setForm]=useState(initial),[error,setError]=useState(""),[loading,setLoading]=useState(false),[children,setChildren]=useState([]);
 const {session,ready}=useSession(),userId=session?.user?.id,router=useRouter();
 useEffect(()=>{let active=true;setChildren([]);setForm(initial);setError("");if(userId)childController.list(userId).then(data=>{if(active)setChildren(data);}).catch(e=>{if(active)setError(e.message);});return ()=>{active=false;};},[userId]);
 const set=(k,v)=>setForm(x=>({...x,[k]:v}));
 function selectChild(id){const child=children.find(x=>x.child_id===id);setForm(x=>({...x,child_id:id,child_name:child?.name||"",gender:child?.gender||""}));}
 async function submit(e){e.preventDefault();setError("");if(!ready)return;
 if(session&&!form.child_id){setError("Pilih profil anak sebelum melakukan pemeriksaan.");return;}
 setLoading(true);
 try{const payload={...form,child_id:form.child_id||null,child_name:form.child_name.trim()||null,age_month:Number(form.age_month),height_cm:Number(form.height_cm),weight_kg:Number(form.weight_kg)};
 for(const k of ["birth_weight_kg","birth_length_cm"])payload[k]=form[k]===""?null:Number(form[k]);
 const result=await screeningController.predict(payload,session);
 sessionStorage.setItem("stuntaware_latest",JSON.stringify({input:payload,result,ownerId:userId||null}));router.push("/result");
 }catch(e){setError(e.message);}finally{setLoading(false);}}
 return <div className="container form-shell"><div className="form-head"><span className="kicker">Screening awal</span><h2>Masukkan data pertumbuhan anak</h2><p>{session?"Hasil pemeriksaan disimpan pada akun setelah klasifikasi berhasil.":"Mode guest: hasil ditampilkan untuk sesi ini dan tidak disimpan ke database."}</p></div>
 <form className="form-card" onSubmit={submit}><div className="form-grid">
 {session?<div className="field full"><label htmlFor="child">Profil anak *</label><select id="child" required value={form.child_id} onChange={e=>selectChild(e.target.value)}><option value="">Pilih profil</option>{children.map(x=><option key={x.child_id} value={x.child_id}>{x.name}</option>)}</select><Link href="/children">Kelola data anak</Link></div>:<div className="field full"><label htmlFor="name">Nama atau inisial (opsional)</label><input id="name" maxLength={80} value={form.child_name} onChange={e=>set("child_name",e.target.value)}/></div>}
 <div className="field"><label htmlFor="age">Usia (bulan) *</label><input id="age" required type="number" min={0} max={60} step={1} value={form.age_month} onChange={e=>set("age_month",e.target.value)}/></div>
 <div className="field"><label htmlFor="sex">Jenis kelamin *</label><select id="sex" required disabled={!!form.child_id} value={form.gender} onChange={e=>set("gender",e.target.value)}><option value="">Pilih</option><option value="female">Perempuan</option><option value="male">Laki-laki</option></select></div>
 <div className="field"><label htmlFor="height">Panjang / tinggi badan (cm) *</label><input id="height" required type="number" min={30.1} max={139.9} step=".1" value={form.height_cm} onChange={e=>set("height_cm",e.target.value)}/><span className="helper">Ukur berbaring sebelum 24 bulan; berdiri mulai 24 bulan.</span></div>
 <div className="field"><label htmlFor="weight">Berat badan (kg) *</label><input id="weight" required type="number" min={1.01} max={49.99} step=".01" value={form.weight_kg} onChange={e=>set("weight_kg",e.target.value)}/></div>
 <div className="field"><label htmlFor="bw">Berat lahir (kg)</label><input id="bw" type="number" min={.31} max={7.99} step=".01" value={form.birth_weight_kg} onChange={e=>set("birth_weight_kg",e.target.value)}/></div>
 <div className="field"><label htmlFor="bl">Panjang lahir (cm)</label><input id="bl" type="number" min={20.1} max={69.9} step=".1" value={form.birth_length_cm} onChange={e=>set("birth_length_cm",e.target.value)}/></div>
 <div className="field full"><label htmlFor="bf">Status menyusu (ASI) *</label><select id="bf" required value={form.breastfeeding} onChange={e=>set("breastfeeding",e.target.value)}><option value="">Pilih</option><option value="still">Masih menyusu</option><option value="stopped">Pernah, sudah berhenti</option><option value="never">Tidak pernah</option></select></div></div>
 {error&&<div className="error" role="alert">{error}</div>}<div className="notice">Screening bukan diagnosis medis. Hasil klasifikasi model dapat keliru dan perlu dikonfirmasi oleh tenaga kesehatan.</div>
 <div className="form-actions"><button type="button" className="btn btn-secondary" disabled={loading} onClick={()=>{setForm(initial);setError("");}}>Reset</button><button className="btn btn-primary" disabled={loading||!ready}>{loading?"Memproses...":"Klasifikasikan"}</button></div></form></div>;
}
