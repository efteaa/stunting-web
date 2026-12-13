import {screeningController} from "../controllers/ScreeningController";
export function runScreening(payload,session){return screeningController.predict(payload,session);}
