const {test,expect}=require("@playwright/test");

// Membuka halaman dan menunggu status login selesai dimuat, sehingga formulir siap diisi.
async function buka(page,url){
  await page.goto(url);
  await expect(page.locator("#main-nav").getByText(/^(Masuk|Keluar)$/)).toBeAttached();
}

// Data contoh pengujian: anak perempuan, 12 bulan, tinggi 74 cm, berat 9 kg, masih menyusu.
const DATA={age:"12",sex:"female",height:"74",weight:"9",bf:"still"};
async function isiScreening(page,ubah={}){
  await buka(page,"/screening");
  await expect(page.getByRole("button",{name:"Klasifikasikan"})).toBeEnabled();
  for(const [id,nilai] of Object.entries({...DATA,...ubah})){
    if(id==="sex"||id==="bf")await page.locator("#"+id).selectOption(nilai);
    else await page.locator("#"+id).fill(nilai);
  }
}
const klasifikasikan=page=>page.getByRole("button",{name:"Klasifikasikan"}).click();

// Data harus ditolak: tetap di halaman yang sama dan kolom terkait menampilkan pesan validasi browser.
async function harusDitolak(page,id,url){
  const kolom=page.locator("#"+id);
  await expect(kolom).toBeFocused();
  const pesan=await kolom.evaluate(el=>el.validationMessage);
  expect(pesan).not.toBe("");
  test.info().annotations.push({type:"Pesan validasi",description:pesan});
  await expect(page).toHaveURL(url);
}

// Melampirkan screenshot dan versi browser ke laporan sebagai bukti.
async function bukti(page,nama="Bukti tampilan",opsi={}){
  const info=test.info(),versi=page.context().browser().version();
  if(!info.annotations.some(a=>a.type==="Browser"))info.annotations.push({type:"Browser",description:"Google Chrome "+versi});
  await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"})); // agar navigasi tidak menutupi isi halaman
  const style="nextjs-portal{display:none}"; // sembunyikan ikon mode dev Next.js
  await info.attach(nama,{body:await page.screenshot({fullPage:true,style,...opsi}),contentType:"image/png"});
}
module.exports={test,expect,buka,isiScreening,klasifikasikan,harusDitolak,bukti};
