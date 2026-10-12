const API_URL = "http://localhost:8000";
const WS_URL = "ws://localhost:8000";

export async function apiRequest(
    endpoint:string,
    options:RequestInit = {}
){

    const response = await fetch(
        `${API_URL}${endpoint}`,
        {
            credentials:"include",
            headers:{
                "Content-Type":"application/json",
                ...options.headers,
            },
            ...options,
        }
    );


    if(!response.ok){
        throw new Error(
            `API error: ${response.status}`
        );
    }


    return response.json();

}
//TODO check protocol
export default {
	ws: WS_URL
}