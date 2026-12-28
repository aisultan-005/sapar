const BASE_URL =
    import.meta.env.VITE_API_URL?.trim() ||
    (import.meta.env.DEV ? "/api" : "");

/** Без адреса сервера не ждём ответа зря: подбор сразу идёт по каталогу. */
export const hasServer = Boolean(BASE_URL);

let clerkTokenGetter = null;

/** Вызывается из ClerkApiTokenBridge после загрузки Clerk. */
export function setClerkTokenGetter(fn) {
    clerkTokenGetter = typeof fn === "function" ? fn : null;
}

async function buildHeaders(extra = {}) {
    const headers = { "Content-Type": "application/json", ...extra };
    if (!clerkTokenGetter) return headers;
    try {
        const token = await clerkTokenGetter();
        if (token) headers.Authorization = `Bearer ${token}`;
    } catch {
        /* без сессии */
    }
    return headers;
}

const request = async (endpoint, options = {}) => {
    if (!hasServer) throw new Error("API: адрес сервера не задан");
    const headers = await buildHeaders(options.headers);
    const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
    return res.json();
};

export const api = {
    get:  (url, opts)       => request(url, opts),
    post: (url, body, opts) => request(url, { ...opts, method: "POST", body: JSON.stringify(body) }),
};
