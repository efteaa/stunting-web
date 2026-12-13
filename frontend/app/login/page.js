"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {authController} from "../../controllers/AuthController";

export default function LoginPage(){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
 const router=useRouter();
 async function submit(e){e.preventDefault();setBusy(true);setMessage("");try{await authController.signIn(email,password);router.replace("/children");}catch(err){setMessage(err.message);}finally{setBusy(false);}}
 return <div className="container login-box"><div className="form-head"><h2>Masuk</h2><p>Akses profil anak dan riwayat pemeriksaan.</p></div>
 <form className="form-card" onSubmit={submit}><div className="field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></div>
 <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></div>
 {message&&<div className="error" role="alert">{message}</div>}<button className="btn btn-primary" disabled={busy}>Masuk</button><p>Belum memiliki akun? <Link href="/register">Daftar</Link></p><Link href="/screening">Lanjut sebagai guest</Link></form></div>;
}
