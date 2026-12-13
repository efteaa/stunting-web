"use client";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {useState} from "react";
import {useSession} from "../hooks/useSession";
import {authController} from "../controllers/AuthController";
export default function NavBar(){
 const {session,ready}=useSession(),router=useRouter(),[error,setError]=useState("");
 async function logout(){try{await authController.signOut();router.replace("/");}catch(e){setError(e.message);}}
 return <div className="nav-shell"><div className="container nav">
 <Link href="/" className="brand"><span className="logo-dot">↗</span><span>StuntAware</span></Link>
 <nav className="nav-links"><Link href="/">Beranda</Link><Link href="/education">Edukasi</Link><Link href="/contact">Bantuan</Link>
 {ready&&(session?<><Link href="/children">Data Anak</Link><Link href="/history">Riwayat</Link><button className="btn btn-secondary" onClick={logout}>Keluar</button></>:<><Link href="/register">Daftar</Link><Link href="/login">Masuk</Link></>)}
 <Link href="/screening" className="nav-cta">Mulai Screening</Link></nav></div>{error&&<div role="alert" className="container error">{error}</div>}</div>;
}
