const API_URL = import.meta.env.VITE_API_URL;
const WS_URL =  import.meta.env.VITE_WS_URL;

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



function wsUrl(path: string) {

	if (path.startsWith("ws://")) {
		return path;
	}

	const protocol = window.location.protocol === "https:" ? "wss" : "ws";
	return (protocol + "://" + window.location.host + path);
}

export default {
	ws: wsUrl(WS_URL)
}