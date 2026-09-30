import {apiRequest} from "./api";

export function createPool(){
	return apiRequest(
		"/pools/",
		{
			method: "POST",
		}
	);
}

export function deletePool(
    pool_id:number
){
	return apiRequest(
		"/pools/" + pool_id + "/delete/",
		{
			method: "DELETE",
		}
	);
}