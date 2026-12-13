import {supabase} from "../lib/supabase";

export class AuthController {
  client() { if (!supabase) throw new Error("Layanan akun belum dikonfigurasi."); return supabase; }
  async signUp(email, password) {
    const {data,error} = await this.client().auth.signUp({email,password});
    if(error) throw new Error(error.message);
    return data;
  }
  async signIn(email, password) {
    const {data,error} = await this.client().auth.signInWithPassword({email,password});
    if(error) throw new Error(error.message);
    sessionStorage.removeItem("stuntaware_latest");
    localStorage.removeItem("stuntaware_history");
    return data;
  }
  async signOut() {
    const {error} = await this.client().auth.signOut();
    if(error) throw new Error(error.message);
    sessionStorage.removeItem("stuntaware_latest");
    localStorage.removeItem("stuntaware_history");
  }
}
export const authController = new AuthController();
