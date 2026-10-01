import {apiRequest} from "./api";

export function getSessionList(){
	return apiRequest(
		"/games/",
		{
			method: "GET",
		}
	);
}

export function registerSession(
	sessionCode:string | undefined
){
	return apiRequest(
		"/games/" + sessionCode + "/join/",
		{
			method: "POST",
		}
	);
}

export function unregisterSession(
	sessionCode:string | undefined
){
	return apiRequest(
		"/games/" + sessionCode + "/unjoin/",
		{
			method: "DELETE",
		}
	);
}