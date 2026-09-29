import {apiRequest} from "./api";

export function getAccountList(){
	return apiRequest(
		"/users/",
		{
			method: "GET",
		}
	);
}
