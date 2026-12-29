"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useEffect,useState} from "react";
import {useSession} from "../hooks/useSession";
import {authController} from "../controllers/AuthController";
export default function NavBar(){
 const {session,ready}=useSession(),router=useRouter(),[error,setError]=useState(""),[menuOpen,setMenuOpen]=useState(false);
 useEffect(()=>{if(!menuOpen)return;const onKey=e=>{if(e.key==="Escape")setMenuOpen(false);};window.addEventListener("keydown",onKey);return ()=>window.removeEventListener("keydown",onKey);},[menuOpen]);
 async function logout(){try{await authController.signOut();router.replace("/");}catch(e){setError(e.message);}}
 return <div className="nav-shell"><div className="container nav">
 <Link href="/" className="brand" onClick={()=>setMenuOpen(false)}><span className="logo-dot">↗</span><span>StuntAware</span></Link>
 <button type="button" className="nav-toggle" aria-label={menuOpen?"Tutup menu":"Buka menu"} aria-expanded={menuOpen} aria-controls="main-nav" onClick={()=>setMenuOpen(open=>!open)}><span></span><span></span><span></span></button>
 <nav id="main-nav" className={menuOpen?"nav-links open":"nav-links"} onClick={e=>{if(e.target.closest("a,button"))setMenuOpen(false);}}><Link href="/">Beranda</Link><Link href="/education">Edukasi</Link><Link href="/contact">Bantuan</Link>
 {ready&&(session?<><Link href="/children">Data Anak</Link><Link href="/history">Riwayat</Link><button className="btn btn-secondary" onClick={logout}>Keluar</button></>:<><Link href="/register">Daftar</Link><Link href="/login">Masuk</Link></>)}
 <Link href="/screening" className="nav-cta">Mulai Screening</Link></nav></div>{error&&<div role="alert" className="container error">{error}</div>}</div>;
}
