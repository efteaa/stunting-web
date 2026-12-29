// Memastikan website dan backend sudah berjalan sebelum pengujian dimulai.
module.exports=async()=>{
  for(const [nama,url] of [["Frontend","http://localhost:3000"],["Backend","http://localhost:8000/health"]]){
    const res=await fetch(url).catch(()=>null);
    if(!res?.ok)throw new Error(nama+" belum berjalan di "+url+". Jalankan dulu, lalu ulangi npm run test:e2e.");
  }
};
