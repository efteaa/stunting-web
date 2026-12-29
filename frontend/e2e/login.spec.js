// Tabel 4.4: black-box testing fitur pengguna login. Nomor test sama dengan nomor baris pada tabel.
// Baris 1 (Register) diuji manual karena setiap percobaan membuat akun baru dan butuh konfirmasi email.
// Test hanya membuat dan menghapus profil berawalan "Uji Otomatis"; data lain pada akun tidak diubah.
const fs=require("node:fs"),path=require("node:path");
const {test,expect,buka,isiScreening,klasifikasikan,harusDitolak,bukti}=require("./helpers");
const berkas=path.join(__dirname,"..",".env.e2e");
if(fs.existsSync(berkas))process.loadEnvFile(berkas);
const {E2E_EMAIL,E2E_PASSWORD,E2E_EMAIL_2,E2E_PASSWORD_2}=process.env;

const kode=Date.now().toString().slice(-6);
const AWALAN="Uji Otomatis "+kode;
const ANAK_A=AWALAN+" A",ANAK_B=AWALAN+" B",ANAK_AWAL=AWALAN+" Awal";
let page; // satu halaman dipakai bersama agar sesi login tetap sama

// Nilai diisi lewat evaluate supaya email dan password tidak tertulis di laporan.
const isiRahasia=(p,id,nilai)=>p.locator("#"+id).evaluate((el,v)=>{
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(el,v);
  el.dispatchEvent(new Event("input",{bubbles:true}));
},nilai);
async function login(p,email,password){
  await buka(p,"/login");
  await isiRahasia(p,"email",email);
  await isiRahasia(p,"password",password);
  await p.getByRole("button",{name:"Masuk"}).click();
}
const kartu=(p,nama)=>p.locator(".card").filter({has:p.getByRole("heading",{name:nama,exact:true})});
async function bukaDataAnak(p){
  const dimuat=p.waitForResponse(r=>r.url().includes("/rest/v1/children")&&r.request().method()==="GET");
  await buka(p,"/children");
  await dimuat;
}
async function tambahAnak(p,nama){
  await bukaDataAnak(p);
  await p.locator("#name").fill(nama);
  await p.locator("#gender").selectOption("female");
  await p.locator("#birthdate").fill("2025-12-01");
  await p.getByRole("button",{name:"Simpan"}).click();
  await expect(kartu(p,nama)).toBeVisible();
}
async function hapusAnak(p,nama){
  p.once("dialog",d=>d.accept());
  await kartu(p,nama).getByRole("button",{name:"Hapus"}).click();
  await expect(kartu(p,nama)).toHaveCount(0);
}
async function screeningAnak(p,nama,tinggi){
  await buka(p,"/screening");
  await p.locator("#child").selectOption({label:nama});
  for(const [id,nilai] of [["age","12"],["height",tinggi],["weight","9"]])await p.locator("#"+id).fill(nilai);
  await p.locator("#bf").selectOption("still");
  await klasifikasikan(p);
  await expect(p.getByText("Hasil tersimpan pada akun.")).toBeVisible();
}
const pilihAnak=(p,nama)=>p.getByLabel("Pilih anak").selectOption({label:nama});

test.describe.configure({mode:"serial"});
test.skip(!E2E_EMAIL||!E2E_PASSWORD,"Isi akun uji di frontend/.env.e2e (lihat e2e/README.md).");

test.beforeAll(async({browser})=>{page=await browser.newPage();});
test.afterAll(async()=>{
  // Bersihkan profil uji bila pengujian berhenti di tengah jalan.
  if(!page||page.isClosed())return;
  await buka(page,"/children");
  if(await page.locator("#main-nav").getByText("Keluar").count()){
    await bukaDataAnak(page);
    await page.waitForTimeout(500);
    for(const nama of [ANAK_A,ANAK_B,ANAK_AWAL])if(await kartu(page,nama).count())await hapusAnak(page,nama);
  }
  await page.context().close();
});

test("03 Login: password yang salah ditolak",async()=>{
  await login(page,E2E_EMAIL,"bukan-password-"+kode);
  await expect(page.locator(".form-card .error")).not.toBeEmpty();
  await expect(page).toHaveURL("/login");
  await bukti(page,"Bukti tampilan",{mask:[page.locator("#email")]});
});
test("02 Login: email dan password yang benar",async()=>{
  await login(page,E2E_EMAIL,E2E_PASSWORD);
  await expect(page).toHaveURL("/children");
  await expect(page.getByRole("heading",{name:"Data anak"})).toBeVisible();
  await bukti(page);
});
test("04 Tambah profil anak: profil baru muncul pada daftar",async()=>{
  await tambahAnak(page,ANAK_AWAL);
  await bukti(page);
});
test("05 Ubah profil anak: nama pada daftar berubah",async()=>{
  await kartu(page,ANAK_AWAL).getByRole("button",{name:"Ubah"}).click();
  await page.locator("#name").fill(ANAK_A);
  await page.getByRole("button",{name:"Simpan"}).click();
  await expect(kartu(page,ANAK_A)).toBeVisible();
  await expect(kartu(page,ANAK_AWAL)).toHaveCount(0);
  await bukti(page);
});
test("06 Batal menghapus profil: profil tetap ada",async()=>{
  page.once("dialog",d=>d.dismiss());
  await kartu(page,ANAK_A).getByRole("button",{name:"Hapus"}).click();
  await bukaDataAnak(page);
  await expect(kartu(page,ANAK_A)).toBeVisible();
  await bukti(page);
});
test("08 Screening: formulir tanpa profil anak ditolak",async()=>{
  await buka(page,"/screening");
  await expect(page.locator("#child")).toBeVisible();
  for(const [id,nilai] of [["age","12"],["height","74"],["weight","9"]])await page.locator("#"+id).fill(nilai);
  await page.locator("#sex").selectOption("female");
  await page.locator("#bf").selectOption("still");
  await klasifikasikan(page);
  await harusDitolak(page,"child","/screening");
  await bukti(page);
});
test("09 Screening: hasil tersimpan pada akun",async()=>{
  await screeningAnak(page,ANAK_A,"74");
  await bukti(page);
});
test("11 Riwayat: daftar pemeriksaan dan grafik tampil",async()=>{
  await buka(page,"/history");
  await pilihAnak(page,ANAK_A);
  await expect(kartu(page,ANAK_A)).toContainText("Risiko rendah");
  await expect(page.getByRole("img",{name:"Grafik tinggi badan anak terhadap umur"})).toBeVisible();
  await bukti(page);
});
test("12 Detail riwayat: dibuka lalu ditutup",async()=>{
  await page.getByRole("button",{name:"Lihat detail"}).click();
  await expect(page.getByText("Tinggi/panjang: 74 cm",{exact:false})).toBeVisible();
  await bukti(page,"Detail terbuka");
  await page.getByRole("button",{name:"Tutup detail"}).click();
  await expect(page.getByText("Tinggi/panjang: 74 cm",{exact:false})).toHaveCount(0);
});
test("13 Pilih anak: daftar dan grafik berganti",async()=>{
  await tambahAnak(page,ANAK_B);
  await screeningAnak(page,ANAK_B,"65");
  await buka(page,"/history");
  for(const [nama,status] of [[ANAK_A,"Risiko rendah"],[ANAK_B,"Risiko tinggi"]]){
    await pilihAnak(page,nama);
    await expect(kartu(page,nama)).toContainText(status);
    await expect(kartu(page,nama===ANAK_A?ANAK_B:ANAK_A)).toHaveCount(0);
    await bukti(page,nama===ANAK_A?"Anak A dipilih":"Anak B dipilih");
  }
});
test("14 Riwayat antar-browser: riwayat yang sama tampil",async({browser})=>{
  const lain=await browser.newPage(); // sesi baru yang terpisah, seperti browser lain
  await login(lain,E2E_EMAIL,E2E_PASSWORD);
  await expect(lain).toHaveURL("/children");
  await buka(lain,"/history");
  await pilihAnak(lain,ANAK_A);
  await expect(kartu(lain,ANAK_A)).toContainText("Risiko rendah");
  await bukti(lain);
  await lain.context().close();
});
test("10 dan 15 Akun lain: riwayat kosong dan data akun pertama tidak tampil",async({browser})=>{
  test.skip(!E2E_EMAIL_2||!E2E_PASSWORD_2,"Butuh akun uji kedua yang belum pernah screening.");
  const lain=await browser.newPage();
  await login(lain,E2E_EMAIL_2,E2E_PASSWORD_2);
  await expect(lain).toHaveURL("/children");
  await bukaDataAnak(lain);
  await expect(lain.getByText(AWALAN,{exact:false})).toHaveCount(0);
  await bukti(lain,"Data Anak akun kedua");
  await buka(lain,"/history");
  await expect(lain.getByText("Belum ada riwayat")).toBeVisible();
  await bukti(lain,"Riwayat akun kedua");
  await lain.context().close();
});
test("07 Hapus profil anak: profil dan riwayatnya terhapus",async()=>{
  await bukaDataAnak(page);
  for(const nama of [ANAK_A,ANAK_B])await hapusAnak(page,nama);
  await bukti(page,"Data Anak setelah dihapus");
  const dimuat=page.waitForResponse(r=>r.url().includes("/rest/v1/predictions"));
  await buka(page,"/history");
  await dimuat;
  await expect(page.getByText("Memuat riwayat...")).toHaveCount(0);
  await expect(page.getByText(AWALAN,{exact:false})).toHaveCount(0);
  await bukti(page,"Riwayat setelah dihapus");
});
test("16 Logout: kembali ke Beranda dan menu Masuk tampil",async()=>{
  await page.getByRole("button",{name:"Keluar"}).click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("#main-nav").getByRole("link",{name:"Masuk"})).toBeVisible();
  await bukti(page);
});
