import {apiRequest} from "./api";

export function getSessionList(){
	return apiRequest(
		"/games/",
		{
			method: "GET",
		}
	);
}

export function delSession(session_id:number){
	return apiRequest(
		"/games/" + session_id + "/",
		{
			method: "DELETE",
		}
	)
}

export function createSession(
	start_date:string,
	end_date:string,
	pools:number[],
	room:string
){
	return apiRequest(
		"/games/",
		{
			method: "POST",
            body:JSON.stringify({
                start_date,
                end_date,
                pools,
				room
            })
		}
	);
}

export function changeStatusSession(
	session_id:number,
	status:string
){
	return apiRequest(
		"/games/" + session_id + "/",
		{
			method: "PATCH",
			body:JSON.stringify({
				status
			})
		}
	)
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