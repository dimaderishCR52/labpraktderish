export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

const REQUEST_TIMEOUT_MS = 15000;

/** Ошибка API. status === null означает, что ответа от сервера не было (сеть, таймаут). */
export class ApiError extends Error {
    readonly status: number | null;

    constructor(message: string, status: number | null = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

/** Запрос без авторизации. */
export async function publicFetch(path: string, init: RequestInit = {}): Promise<Response> {
    if (!API_URL) {
        throw new ApiError('Не задан адрес сервера. Укажите EXPO_PUBLIC_API_URL в файле .env.');
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const headers = new Headers(init.headers);
        headers.set('Accept', 'application/json');
        return await fetch(`${API_URL}${path}`, { ...init, headers, signal: controller.signal });
    } catch {
        throw new ApiError('Не удалось подключиться к серверу. Проверьте соединение и попробуйте ещё раз.');
    } finally {
        clearTimeout(timer);
    }
}

/** Защищённый запрос: добавляет Bearer-токен и возвращает ответ как есть (со статусом). */
export async function authorizedFetch(
    path: string,
    token: string,
    init: RequestInit = {},
): Promise<Response> {
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${token}`);
    return publicFetch(path, { ...init, headers });
}

/** Только 401 означает, что токен недействителен. Другие ошибки сессию не завершают. */
export function isUnauthorized(response: Response): boolean {
    return response.status === 401;
}