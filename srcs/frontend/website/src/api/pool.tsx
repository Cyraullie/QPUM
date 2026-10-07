import {apiRequest} from "./api";

export function createPool(){
	return apiRequest(
		"/pools/",
		{
			method: "POST",
		}
	);
}

export function delPool(
    pool_id:number
){
	return apiRequest(
		"/pools/" + pool_id + "/delete/",
		{
			method: "DELETE",
		}
	);
}