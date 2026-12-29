// Tabel 4.3: black-box testing fitur guest. Nomor test sama dengan nomor baris pada tabel.
const {test,expect,buka,isiScreening,klasifikasikan,harusDitolak,bukti}=require("./helpers");
const HP={width:360,height:740};

test("01 Navigasi desktop: setiap menu membuka halaman yang sesuai",async({page})=>{
  await buka(page,"/");
  for(const [menu,url] of [["Edukasi","/education"],["Bantuan","/contact"],["Daftar","/register"],["Masuk","/login"],["Mulai Screening","/screening"],["Beranda","/"]]){
    await page.locator("#main-nav").getByRole("link",{name:menu,exact:true}).click();
    await expect(page).toHaveURL(url);
  }
  await bukti(page);
});
test("02 Home: tombol Mulai screening dan Pelajari stunting",async({page})=>{
  await buka(page,"/");
  await bukti(page);
  await page.getByRole("link",{name:"Pelajari stunting"}).click();
  await expect(page).toHaveURL("/education");
  await buka(page,"/");
  await page.getByRole("link",{name:"Mulai screening →"}).click();
  await expect(page).toHaveURL("/screening");
});
for(const [no,tinggi,label,anjuran] of [
  ["03","74","Risiko rendah","pemantauan"],
  ["04","68","Risiko sedang","pengukuran ulang"],
  ["05","65","Risiko tinggi","Konsultasikan"]
])test(`${no} Screening: tinggi ${tinggi} cm menampilkan "${label}"`,async({page})=>{
  await isiScreening(page,{height:tinggi});
  await klasifikasikan(page);
  await expect(page).toHaveURL("/result");
  await expect(page.getByText(label,{exact:true})).toBeVisible();
  await expect(page.locator(".result-hero")).toContainText(anjuran);
  await expect(page.getByText("Model XGBoost:",{exact:false})).toBeVisible();
  await expect(page.getByText("Hasil tidak disimpan ke database.")).toBeVisible();
  await bukti(page);
});
test("06 Screening: data opsional diisi dan nama tampil pada hasil",async({page})=>{
  await isiScreening(page,{name:"Anak Contoh",bw:"2.8",bl:"49",bf:"never"});
  await klasifikasikan(page);
  await expect(page.getByRole("heading",{name:"Anak Contoh"})).toBeVisible();
  await bukti(page);
});
test("07 Batas usia: 0 bulan dan 60 bulan diterima",async({page})=>{
  for(const [age,height,weight] of [["0","49","3.2"],["60","109","18"]]){
    await isiScreening(page,{age,height,weight});
    await klasifikasikan(page);
    await expect(page).toHaveURL("/result");
    await expect(page.locator(".result-hero")).toContainText(age+" bulan");
    await bukti(page,"Usia "+age+" bulan");
  }
});
test("08 Validasi usia: -1 bulan dan 61 bulan ditolak",async({page})=>{
  for(const age of ["-1","61"]){
    await isiScreening(page,{age});
    await klasifikasikan(page);
    await harusDitolak(page,"age","/screening");
    await bukti(page,"Usia "+age+" bulan");
  }
});
test("09 Validasi data wajib: tinggi atau jenis kelamin kosong ditolak",async({page})=>{
  for(const id of ["height","sex"]){
    await isiScreening(page,{[id]:""});
    await klasifikasikan(page);
    await harusDitolak(page,id,"/screening");
    await bukti(page,id==="sex"?"Jenis kelamin kosong":"Tinggi kosong");
  }
});
test("10 Validasi pengukuran: tinggi 20 cm dan berat 60 kg ditolak",async({page})=>{
  for(const [id,nilai] of [["height","20"],["weight","60"]]){
    await isiScreening(page,{[id]:nilai});
    await klasifikasikan(page);
    await harusDitolak(page,id,"/screening");
    await bukti(page,id==="height"?"Tinggi 20 cm":"Berat 60 kg");
  }
});
test("11 Reset formulir: seluruh isian kembali kosong",async({page})=>{
  await isiScreening(page,{name:"Anak Contoh"});
  await page.getByRole("button",{name:"Reset"}).click();
  for(const id of ["name","age","sex","height","weight","bf"])await expect(page.locator("#"+id)).toHaveValue("");
  await bukti(page);
});
test("12 Halaman hasil: tombol Baca edukasi dan Screening lagi",async({page})=>{
  for(const [tombol,url] of [["Baca edukasi","/education"],["Screening lagi","/screening"]]){
    await isiScreening(page);
    await klasifikasikan(page);
    await page.getByRole("link",{name:tombol}).click();
    await expect(page).toHaveURL(url);
    await bukti(page,"Setelah menekan "+tombol);
  }
});
test("13 Halaman hasil: dibuka tanpa melakukan screening",async({page})=>{
  await buka(page,"/result");
  await expect(page.getByText("Belum ada hasil screening")).toBeVisible();
  await bukti(page);
});
test("14 Riwayat: dibuka tanpa login",async({page})=>{
  await buka(page,"/history");
  await expect(page.getByText("Riwayat hanya tersedia untuk pengguna yang masuk.",{exact:false})).toBeVisible();
  await bukti(page);
});
test("15 Data Anak: dibuka tanpa login",async({page})=>{
  await buka(page,"/children");
  await expect(page.getByText("Masuk untuk mengelola profil anak.")).toBeVisible();
  await bukti(page);
});
test("16 Register: konfirmasi password berbeda",async({page})=>{
  await buka(page,"/register");
  await page.locator("#email").fill("contoh@example.com");
  await page.locator("#password").fill("contoh-sandi-1");
  await page.locator("#confirm").fill("contoh-sandi-2");
  await page.getByRole("button",{name:"Daftar"}).click();
  await expect(page.getByText("Konfirmasi password tidak sama.")).toBeVisible();
  await bukti(page);
});
test("17 Register: password kurang dari 8 karakter",async({page})=>{
  await buka(page,"/register");
  await page.locator("#email").fill("contoh@example.com");
  // Diketik per huruf karena browser hanya memeriksa panjang minimum pada isian yang diketik.
  await page.locator("#password").pressSequentially("abc");
  await page.locator("#confirm").pressSequentially("abc");
  await page.getByRole("button",{name:"Daftar"}).click();
  await harusDitolak(page,"password","/register");
  await bukti(page);
});
test("18 Login: email dan password kosong",async({page})=>{
  await buka(page,"/login");
  await page.getByRole("button",{name:"Masuk"}).click();
  await harusDitolak(page,"email","/login");
  await bukti(page);
});
test("19 Lanjut sebagai guest: halaman Screening terbuka",async({page})=>{
  await buka(page,"/login");
  await page.getByRole("link",{name:"Lanjut sebagai guest"}).click();
  await expect(page).toHaveURL("/screening");
  await bukti(page);
});
test("20 Gangguan server: pesan kesalahan tampil",async({page})=>{
  await page.route("**/predict",route=>route.abort()); // simulasi server tidak dapat dihubungi
  await isiScreening(page);
  await klasifikasikan(page);
  await expect(page.locator(".form-card .error")).not.toBeEmpty();
  await expect(page).toHaveURL("/screening");
  await bukti(page);
});
test("21 Tampilan mobile: sembilan halaman pada lebar 360 piksel",async({page})=>{
  await page.setViewportSize(HP);
  await isiScreening(page);
  await klasifikasikan(page);
  await expect(page).toHaveURL("/result");
  await expect(page.locator(".result-hero")).toBeVisible();
  for(const url of ["/result","/","/education","/contact","/register","/login","/screening","/children","/history"]){
    if(url!=="/result")await buka(page,url);
    const lebih=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    expect(lebih,"Halaman "+url+" tidak boleh bergeser ke samping").toBeLessThanOrEqual(0);
    await bukti(page,"Halaman "+url);
  }
});
test("22 Navigasi mobile: semua menu dapat diakses lewat hamburger",async({page})=>{
  await page.setViewportSize(HP);
  await buka(page,"/");
  for(const [menu,url] of [["Edukasi","/education"],["Bantuan","/contact"],["Daftar","/register"],["Masuk","/login"],["Beranda","/"]]){
    await page.getByRole("button",{name:"Buka menu"}).click();
    if(menu==="Edukasi")await bukti(page,"Menu terbuka",{fullPage:false});
    await page.locator("#main-nav").getByRole("link",{name:menu,exact:true}).click();
    await expect(page).toHaveURL(url);
    await expect(page.locator("#main-nav")).toBeHidden();
  }
});
