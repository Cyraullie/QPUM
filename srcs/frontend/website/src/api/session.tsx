import {apiRequest} from "./api";

export function getSessionList(){
	return apiRequest(
		"/games/",
		{
			method: "GET",
		}
	);
}


