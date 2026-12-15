import {supabase} from "../lib/supabase";
export class HistoryRepository {
  async list(userId){
    const {data,error}=await supabase.from("predictions")
      .select("prediction_id,risk_status,growth_status,recommendation,created_at,raw_result,measurements!inner(age_month,height_cm,weight_kg,measured_at,children!inner(child_id,name,gender,user_id))")
      .eq("measurements.children.user_id",userId).order("created_at",{ascending:false});
    if(error)throw new Error(error.message);
    return data;
  }
}
export const historyRepository=new HistoryRepository();
