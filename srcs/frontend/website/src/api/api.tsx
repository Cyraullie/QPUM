const API_URL = import.meta.env.VITE_API_URL;
const WS_URL =  import.meta.env.VITE_WS_URL;

export async function apiRequest(
    endpoint: string,
    options: RequestInit = {}
) {
    const response = await fetch(
        `${API_URL}${endpoint}`,
        {
            credentials: "include",
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        let message = `API error: ${response.status}`;

        if (typeof data.error === "string") {
            message = data.error;
        } else if (typeof data.detail === "string") {
            message = data.detail;
        } else {
            const firstError = Object.values(data)[0];

            if (typeof firstError === "string") {
                message = firstError;
            } else if (
                Array.isArray(firstError) &&
                typeof firstError[0] === "string"
            ) {
                message = firstError[0];
            }
        }

        throw new Error(message);
    }

    return data;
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