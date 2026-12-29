// Konfigurasi black-box testing untuk Bab 4 (Tabel 4.3 dan 4.4).
// Jalankan backend dan frontend lebih dulu, lalu: npm run test:e2e
const {defineConfig}=require("@playwright/test");
module.exports=defineConfig({
  testDir:"./e2e",
  globalSetup:require.resolve("./e2e/global-setup.js"),
  workers:1,
  timeout:90000,
  expect:{timeout:20000},
  outputDir:"./test-results/blackbox",
  reporter:[["list"],["html",{outputFolder:"playwright-report",open:"never",title:"Laporan Black-box Testing StuntAware"}]],
  use:{
    baseURL:"http://localhost:3000",
    channel:"chrome", // memakai Google Chrome yang sudah terpasang di komputer
    viewport:{width:1366,height:768},
    locale:"id-ID",
    timezoneId:"Asia/Jakarta"
  }
});
