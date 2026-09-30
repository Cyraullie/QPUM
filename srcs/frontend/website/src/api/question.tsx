import {apiRequest} from "./api";

//TODO delete pool
export function getQuestionList(){
	return apiRequest(
		"/questions/",
		{
			method: "GET",
		}
	);
}


//export function deletePool(
//	pool_id:number
//){
//	return apiRequest(
//		"/pools/" + pool_id + "/delete/",
//		{
//			method: "DELETE",
//		}
//	);
//}