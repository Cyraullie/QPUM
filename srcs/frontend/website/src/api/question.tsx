import {apiRequest} from "./api";


export function getQuestionList(){
	return apiRequest(
		"/questions/",
		{
			method: "GET",
		}
	);
}

export function createQuestion(
	pool_id:number,
	question:string,
	answer:string
){
	return apiRequest(
		"/questions/",
		{
			method: "POST",
            body:JSON.stringify({
                question,
                answer,
                pool_id,
            })
		}
	);
}

export function delQuestion(
    question_id:number
){
	return apiRequest(
		"/questions/" + question_id + "/delete/",
		{
			method: "DELETE",
		}
	);
}

export function updateQuestion(
    question_id:number,
	answer?:string,
	question?:string
) {
	return apiRequest(
		"/questions/" + question_id + "/update/",
		{
			method: "PATCH",
            body:JSON.stringify({
                question,
                answer
            })
		}
	)
}