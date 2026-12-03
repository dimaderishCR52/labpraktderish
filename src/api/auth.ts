import { ApiError, authorizedFetch, isUnauthorized, publicFetch } from './http';

export interface Credentials {
    login: string;
    password: string;
}

export interface AuthUser {
    id?: string | number;
    login?: string;
    name?: string;
    email?: string;
}

export interface LoginResult {
    accessToken: string;
    expiresIn: number | null;
    user: AuthUser;
}

const INVALID_RESPONSE = 'Сервер вернул некорректный ответ.';

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function asString(value: unknown): string | undefined {
    return typeof value === 'string' ? value : undefined;
}

/** Принимает как { id, login, ... }, так и { user: { ... } }. */
function parseUser(data: unknown): AuthUser {
    if (!isRecord(data)) throw new ApiError(INVALID_RESPONSE);
    const raw = isRecord(data.user) ? data.user : data;
    const id = typeof raw.id === 'string' || typeof raw.id === 'number' ? raw.id : undefined;
    return {
        id,
        login: asString(raw.login) ?? asString(raw.username),
        name: asString(raw.name),
        email: asString(raw.email),
    };
}

async function readJson(response: Response): Promise<unknown> {
    try {
        return await response.json();
    } catch {
        throw new ApiError(INVALID_RESPONSE);
    }
}

export async function signIn(credentials: Credentials): Promise<LoginResult> {
    const response = await publicFetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
    });

    if (response.status === 401) throw new ApiError('Неверный логин или пароль.', 401);
    if (!response.ok) {
        throw new ApiError(`Сервер вернул ошибку (${response.status}). Попробуйте позже.`, response.status);
    }

    const data = await readJson(response);
    if (!isRecord(data) || typeof data.accessToken !== 'string' || !data.accessToken) {
        throw new ApiError(INVALID_RESPONSE);
    }

    return {
        accessToken: data.accessToken,
        expiresIn: typeof data.expiresIn === 'number' ? data.expiresIn : null,
        user: parseUser(data),
    };
}

export async function getCurrentUser(token: string): Promise<AuthUser> {
    const response = await authorizedFetch('/auth/me', token);

    if (isUnauthorized(response)) throw new ApiError('Сессия истекла. Войдите снова.', 401);
    if (!response.ok) {
        throw new ApiError(`Сервер вернул ошибку (${response.status}).`, response.status);
    }

    return parseUser(await readJson(response));
}