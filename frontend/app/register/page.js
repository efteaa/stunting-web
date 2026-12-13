"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {authController} from "../../controllers/AuthController";

export default function RegisterPage(){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 const router=useRouter();
 async function submit(e){e.preventDefault();setMessage("");if(password!==confirm){setMessage("Konfirmasi password tidak sama.");return;}setBusy(true);
 try{const data=await authController.signUp(email,password);if(data.session)router.replace("/children");else setMessage("Periksa email untuk konfirmasi akun, lalu masuk.");}catch(err){setMessage(err.message);}finally{setBusy(false);}}
 return <div className="container login-box"><div className="form-head"><h2>Daftar akun</h2><p>Simpan profil dan riwayat pemeriksaan anak secara pribadi.</p></div>
 <form className="form-card" onSubmit={submit}><div className="field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div>
 <div className="field"><label htmlFor="password">Password (minimal 8 karakter)</label><input id="password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/></div>
 <div className="field"><label htmlFor="confirm">Konfirmasi password</label><input id="confirm" type="password" autoComplete="new-password" required value={confirm} onChange={e=>setConfirm(e.target.value)}/></div>
 {message&&<div className="notice" role="status">{message}</div>}<button className="btn btn-primary" disabled={busy}>Daftar</button><p>Sudah memiliki akun? <Link href="/login">Masuk</Link></p></form></div>;
}
