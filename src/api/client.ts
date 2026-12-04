import { ApiError, authorizedFetch, isUnauthorized } from './http';

/** Тексты для пользователя. Сообщения сервера в интерфейс не попадают. */
function userMessage(status: number): string {
    if (status === 400) return 'Проверьте введённые данные и попробуйте ещё раз.';
    if (status === 401) return 'Сессия истекла. Войдите снова.';
    if (status === 403) return 'Нет доступа к этому действию.';
    if (status === 404) return 'Запись не найдена.';
    if (status >= 500) return 'Сервер временно недоступен. Попробуйте позже.';
    return 'Не удалось выполнить запрос. Попробуйте ещё раз.';
}

/** Защищённый запрос к API. Возвращает разобранный JSON или undefined (для 204). */
export async function apiRequest(
    path: string,
    token: string,
    init: RequestInit = {},
): Promise<unknown> {
    const headers = new Headers(init.headers);
    if (init.body !== undefined && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    const response = await authorizedFetch(path, token, { ...init, headers });

    if (isUnauthorized(response)) throw new ApiError(userMessage(401), 401);
    if (!response.ok) throw new ApiError(userMessage(response.status), response.status);

    if (response.status === 204) return undefined;
    const text = await response.text();
    if (!text) return undefined;

    try {
        const data: unknown = JSON.parse(text);
        return data;
    } catch {
        throw new ApiError('Сервер вернул непонятный ответ. Попробуйте позже.', response.status);
    }
}

export function requireToken(token: string | null): string {
    if (!token) throw new ApiError(userMessage(401), 401);
    return token;
}

export function isUnauthorizedError(error: unknown): boolean {
    return error instanceof ApiError && error.status === 401;
}

export function getErrorMessage(error: unknown): string {
    if (error instanceof ApiError) return error.message;
    return 'Произошла непредвиденная ошибка. Попробуйте ещё раз.';
}