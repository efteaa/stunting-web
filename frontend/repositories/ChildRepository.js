import {supabase} from "../lib/supabase";
function checked({data,error}){if(error)throw new Error(error.message);return data;}

export class ChildRepository {
  async list(userId){return checked(await supabase.from("children").select("child_id,name,gender,birth_date").eq("user_id",userId).order("created_at"));}
  async create(userId,profile){return checked(await supabase.from("children").insert({...profile,user_id:userId}).select().single());}
  async update(userId,id,profile){return checked(await supabase.from("children").update(profile).eq("user_id",userId).eq("child_id",id).select().single());}
  async remove(userId,id){return checked(await supabase.from("children").delete().eq("user_id",userId).eq("child_id",id).select("child_id").single());}
}
export const childRepository=new ChildRepository();
