const API_URL = import.meta.env.VITE_API_URL;
const WS_URL =  import.meta.env.VITE_WS_URL;

const NO_REFRESH = ["/login/", "/register/", "/api/token/verify"];

let refreshPromise: Promise<boolean> | null = null;

export function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_URL}/api/token/verify/`, {
      method: "POST",
      credentials: "include",
    })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest(
    endpoint: string,
    options: RequestInit = {},
  	retry = true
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
	if (response.status === 401 && retry && !NO_REFRESH.includes(endpoint)) {
		if (await refreshSession()) {
		return apiRequest(endpoint, options, false);
		}
	}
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