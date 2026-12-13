import {historyRepository} from "../repositories/HistoryRepository";
export class HistoryController {
  constructor(repository=historyRepository){this.repository=repository;}
  list(userId){return this.repository.list(userId);}
}
export const historyController=new HistoryController();
