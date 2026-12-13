import Link from "next/link";
export default function ContactPage(){
 return <div className="container form-shell"><div className="form-head"><span className="kicker">Bantuan</span><h2>Informasi tindak lanjut</h2></div><div className="card"><h3>Pertanyaan mengenai pertumbuhan anak</h3><p>Hubungi Posyandu, Puskesmas, atau tenaga kesehatan untuk pengukuran dan penilaian lebih lanjut. StuntAware tidak menyediakan konsultasi medis langsung.</p><Link className="btn btn-secondary" href="/education">Baca materi edukasi</Link></div></div>;
}
