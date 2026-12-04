import { ApiError, authorizedFetch, isUnauthorized } from './http';

function defaultMessage(status: number): string {
    if (status === 400) return 'Некорректный запрос.';
    if (status === 403) return 'Нет доступа к этому действию.';
    if (status === 404) return 'Не найдено.';
    if (status >= 500) return 'Ошибка сервера. Попробуйте позже.';
    return `Сервер вернул ошибку (${status}).`;
}

/** Сервер возвращает ошибки приложения в форме { error: string }. */
async function readServerMessage(response: Response): Promise<string | null> {
    try {
        const data: unknown = await response.json();
        if (typeof data === 'object' && data !== null) {
            const record = data as Record<string, unknown>;
            const message = record.error ?? record.message;
            if (typeof message === 'string' && message) return message;
        }
    } catch {
        // Тела с JSON нет (например, ответ инфраструктуры), используем текст по умолчанию.
    }
    return null;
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

    if (isUnauthorized(response)) throw new ApiError('Сессия истекла. Войдите снова.', 401);
    if (!response.ok) {
        const serverMessage = await readServerMessage(response);
        throw new ApiError(serverMessage ?? defaultMessage(response.status), response.status);
    }

    if (response.status === 204) return undefined;
    const text = await response.text();
    if (!text) return undefined;

    try {
        const data: unknown = JSON.parse(text);
        return data;
    } catch {
        throw new ApiError('Сервер вернул некорректный ответ.', response.status);
    }
}

export function requireToken(token: string | null): string {
    if (!token) throw new ApiError('Нет активной сессии.', 401);
    return token;
}

export function isUnauthorizedError(error: unknown): boolean {
    return error instanceof ApiError && error.status === 401;
}

export function getErrorMessage(error: unknown): string {
    if (error instanceof ApiError) return error.message;
    return 'Произошла непредвиденная ошибка. Попробуйте ещё раз.';
}