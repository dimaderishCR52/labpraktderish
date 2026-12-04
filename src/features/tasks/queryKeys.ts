import { AuthUser } from '../../api/auth';
import { TaskFilter } from '../../types/task';

export type UserKey = string | number;

export function getUserKey(user: AuthUser | null): UserKey {
    if (!user) return 'anonymous';
    return user.id ?? user.login ?? user.email ?? 'me';
}

export const taskKeys = {
    all: (userKey: UserKey) => ['tasks', userKey] as const,
    list: (userKey: UserKey, status: TaskFilter) => ['tasks', userKey, { status }] as const,
    detail: (userKey: UserKey, id: string) => ['tasks', userKey, id] as const,
};