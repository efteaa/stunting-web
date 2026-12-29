const {test,expect}=require("@playwright/test");
test("UC-03 and UC-04 guest screening without database history",async({page})=>{
 await page.goto("/");
 await expect(page.getByRole("heading",{name:"Pahami pertumbuhan anak dengan lebih jelas."})).toBeVisible();
 await page.screenshot({path:"test-results/home.png",fullPage:true});
 await page.goto("/screening");
 await page.getByLabel("Usia (bulan)").fill("12");
 await page.getByLabel("Jenis kelamin").selectOption("female");
 await page.getByLabel("Panjang / tinggi badan (cm)").fill("68");
 await page.getByLabel("Berat badan (kg)").fill("7");
 await page.getByLabel("Status menyusu (ASI)").selectOption("still");
 await page.screenshot({path:"test-results/screening.png",fullPage:true});
 await page.getByRole("button",{name:"Klasifikasikan"}).click();
 await expect(page).toHaveURL(/\/result$/);
 await expect(page.getByText("Hasil tidak disimpan ke database.")).toBeVisible();
 await expect(page.getByText("File model belum tersedia.",{exact:false})).toBeVisible();
 await page.evaluate(()=>window.scrollTo(0,0));
 await page.screenshot({path:"test-results/result.png",fullPage:true});
 await page.goto("/history");
 await expect(page.getByText("Riwayat hanya tersedia",{exact:false})).toBeVisible();
 await page.screenshot({path:"test-results/history-guest.png",fullPage:true});
});
test("guest public pages",async({page})=>{
 for(const [route,heading,name] of [["/register","Daftar akun","register"],["/login","Masuk","login"],["/education","Kenali indikator pertumbuhan dengan benar","education"],["/contact","Informasi tindak lanjut","contact"]]){
   await page.goto(route);await expect(page.getByRole("heading",{name:heading,exact:true})).toBeVisible();
   await page.screenshot({path:"test-results/"+name+".png",fullPage:true});
 }
 await page.goto("/children");await expect(page.getByText("Masuk untuk mengelola profil anak.")).toBeVisible();
 await page.screenshot({path:"test-results/children-guest.png",fullPage:true});
});
test("mobile screening and reset", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/screening");
  await page.getByLabel("Usia (bulan)").fill("12");
  await page.getByRole("button",{name:"Reset"}).click();
  await expect(page.getByLabel("Usia (bulan)")).toHaveValue("");
  await page.getByLabel("Usia (bulan)").fill("12");
  await page.getByLabel("Jenis kelamin").selectOption("female");
  await page.getByLabel("Panjang / tinggi badan (cm)").fill("68");
  await page.getByLabel("Berat badan (kg)").fill("7");
  await page.getByLabel("Status menyusu (ASI)").selectOption("still");
  await page.getByRole("button",{name:"Klasifikasikan"}).click();
  await expect(page).toHaveURL(/\/result$/);
  await expect(page.getByText("Hasil tidak disimpan ke database.")).toBeVisible();
});
