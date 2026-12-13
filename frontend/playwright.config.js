const {defineConfig}=require("@playwright/test");
module.exports=defineConfig({
 testDir:"./tests",
 use:{baseURL:"http://127.0.0.1:3000",browserName:"chromium"},
 webServer:[
  {command:"npm run start -- --hostname 127.0.0.1",url:"http://127.0.0.1:3000",timeout:120000},
  {command:"python -m uvicorn app.main:app --host 127.0.0.1 --port 8000",cwd:"../backend",url:"http://127.0.0.1:8000/health",timeout:120000}
 ]
});