"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {useSession} from "../../hooks/useSession";
import {childController} from "../../controllers/ChildController";
const empty={name:"",gender:"",birth_date:""};
export default function ChildProfilePage(){
 const {session,ready}=useSession(),userId=session?.user?.id;
 const [items,setItems]=useState([]),[form,setForm]=useState(empty),[editing,setEditing]=useState(null),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{let active=true;setItems([]);setEditing(null);setForm(empty);setMessage("");if(userId)childController.list(userId).then(x=>{if(active)setItems(x);}).catch(e=>{if(active)setMessage(e.message);});return ()=>{active=false;};},[userId]);
 async function save(e){e.preventDefault();setBusy(true);setMessage("");try{await childController.save(userId,editing,form);setItems(await childController.list(userId));setEditing(null);setForm(empty);}catch(e){setMessage(e.message);}finally{setBusy(false);}}
 async function remove(id){if(!window.confirm("Hapus profil ini beserta seluruh riwayat pemeriksaannya?"))return;setBusy(true);setMessage("");try{await childController.remove(userId,id);setItems(await childController.list(userId));if(editing===id){setEditing(null);setForm(empty);}}catch(e){setMessage(e.message);}finally{setBusy(false);}}
 if(!ready)return <div className="container form-shell">Memuat akun...</div>;
 if(!userId)return <div className="container form-shell"><h2>Data anak</h2><p>Masuk untuk mengelola profil anak.</p><Link href="/login" className="btn btn-primary">Masuk</Link></div>;
 return <div className="container form-shell"><h2>Data anak</h2><p>Tambah, ubah, atau hapus profil anak.</p>
 {message&&<div className="error" role="alert">{message}</div>}
 <div className="grid-2">{items.map(x=><div className="card" key={x.child_id}><h3>{x.name}</h3><p>{x.gender==="female"?"Perempuan":"Laki-laki"} · {x.birth_date||"Tanggal lahir belum diisi"}</p>
 <div className="actions"><button disabled={busy} className="btn btn-secondary" onClick={()=>{setEditing(x.child_id);setForm({name:x.name,gender:x.gender,birth_date:x.birth_date||""});}}>Ubah</button><button disabled={busy} className="btn btn-secondary" onClick={()=>remove(x.child_id)}>Hapus</button></div></div>)}</div>
 <form className="form-card" onSubmit={save} style={{marginTop:20}}><h3>{editing?"Ubah profil":"Tambah profil"}</h3><div className="field"><label htmlFor="name">Nama anak</label><input id="name" value={form.name} required maxLength={80} onChange={e=>setForm({...form,name:e.target.value})}/></div>
 <div className="field"><label htmlFor="gender">Jenis kelamin</label><select id="gender" required value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}><option value="">Pilih</option><option value="female">Perempuan</option><option value="male">Laki-laki</option></select></div>
 <div className="field"><label htmlFor="birthdate">Tanggal lahir (opsional)</label><input id="birthdate" type="date" value={form.birth_date} max={new Date().toISOString().slice(0,10)} onChange={e=>setForm({...form,birth_date:e.target.value})}/></div>
 <div className="actions"><button disabled={busy} className="btn btn-primary">Simpan</button><button type="button" disabled={busy} className="btn btn-secondary" onClick={()=>{setEditing(null);setForm(empty);}}>Batal</button><Link className="btn btn-secondary" href="/screening">Mulai screening</Link></div></form></div>;
}
