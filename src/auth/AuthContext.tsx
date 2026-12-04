import React, { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { AuthUser, Credentials, getCurrentUser, signIn as apiSignIn } from '../api/auth';
import { ApiError, authorizedFetch, isUnauthorized } from '../api/http';
import { queryClient } from '../api/queryClient';
import { setUnauthorizedListener } from '../api/unauthorized';
import { readToken, removeToken, saveToken } from './authStorage';

export interface AuthContextValue {
    user: AuthUser | null;
    accessToken: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    /** Пояснение, если сохранённую сессию не удалось проверить (например, нет сети). */
    sessionNotice: string | null;
    signIn: (credentials: Credentials) => Promise<void>;
    signOut: () => Promise<void>;
    /** Защищённый запрос; при ответе 401 завершает сессию. */
    authFetch: (path: string, init?: RequestInit) => Promise<Response>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [sessionNotice, setSessionNotice] = useState<string | null>(null);

    // Восстановление сессии при запуске.
    useEffect(() => {
        let active = true;

        async function restoreSession() {
            try {
                const token = await readToken();
                if (!token) return;

                try {
                    const currentUser = await getCurrentUser(token);
                    if (!active) return;
                    setUser(currentUser);
                    setAccessToken(token);
                } catch (error) {
                    if (error instanceof ApiError && error.status === 401) {
                        // Токен недействителен: удаляем его.
                        await removeToken().catch(() => {});
                    } else if (active) {
                        // Сети нет или сервер недоступен: токен не трогаем.
                        setSessionNotice(
                            'Не удалось проверить сохранённую сессию. Проверьте соединение и войдите снова.',
                        );
                    }
                }
            } finally {
                if (active) setIsLoading(false);
            }
        }

        restoreSession();
        return () => {
            active = false;
        };
    }, []);

    const signIn = useCallback(async (credentials: Credentials) => {
        const result = await apiSignIn(credentials);
        await saveToken(result.accessToken);
        setAccessToken(result.accessToken);
        setUser(result.user);
        setSessionNotice(null);
    }, []);

    const signOut = useCallback(async () => {
        try {
            await removeToken();
        } catch {
            // Даже если удалить из хранилища не удалось, локальную сессию закрываем.
        } finally {
            setUser(null);
            setAccessToken(null);
            // Кэш серверных данных предыдущего пользователя не должен остаться.
            queryClient.clear();
        }
    }, []);

    // Любой ответ 401 из кэша запросов завершает сессию.
    useEffect(() => {
        setUnauthorizedListener(() => {
            void signOut();
        });
        return () => setUnauthorizedListener(null);
    }, [signOut]);

    const authFetch = useCallback(
        async (path: string, init?: RequestInit) => {
            if (!accessToken) throw new ApiError('Нет активной сессии.', 401);
            const response = await authorizedFetch(path, accessToken, init);
            if (isUnauthorized(response)) await signOut();
            return response;
        },
        [accessToken, signOut],
    );

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            accessToken,
            isLoading,
            isAuthenticated: user !== null && accessToken !== null,
            sessionNotice,
            signIn,
            signOut,
            authFetch,
        }),
        [user, accessToken, isLoading, sessionNotice, signIn, signOut, authFetch],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}