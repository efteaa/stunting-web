const API_URL=process.env.NEXT_PUBLIC_API_URL||"http://127.0.0.1:8000";
export class ScreeningController {
  async predict(payload,session){
    const headers={"Content-Type":"application/json"};
    if(session)headers.Authorization="Bearer "+session.access_token;
    const res=await fetch(API_URL+"/predict",{method:"POST",headers,body:JSON.stringify(payload)});
    if(!res.ok){
      const data=await res.json().catch(()=>({}));
      const msg=typeof data.detail==="string"?data.detail:"Periksa kembali data pengukuran dan coba lagi.";
      throw new Error(msg);
    }
    return res.json();
  }
}
export const screeningController=new ScreeningController();
