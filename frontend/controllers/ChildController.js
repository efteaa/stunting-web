import {childRepository} from "../repositories/ChildRepository";
export class ChildController {
  constructor(repository=childRepository){this.repository=repository;}
  list(userId){return this.repository.list(userId);}
  save(userId,id,input){
    const name=input.name.trim();
    if(!name||name.length>80||!["female","male"].includes(input.gender))throw new Error("Lengkapi nama dan jenis kelamin.");
    if(input.birth_date && input.birth_date>new Date().toISOString().slice(0,10))throw new Error("Tanggal lahir tidak boleh di masa depan.");
    const profile={name,gender:input.gender,birth_date:input.birth_date||null};
    return id?this.repository.update(userId,id,profile):this.repository.create(userId,profile);
  }
  remove(userId,id){return this.repository.remove(userId,id);}
}
export const childController=new ChildController();
