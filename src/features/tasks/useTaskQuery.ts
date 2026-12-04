import { useQuery } from '@tanstack/react-query';
import { requireToken } from '../../api/client';
import { getTaskById } from '../../api/tasks';
import { useAuth } from '../../hooks/useAuth';
import { getUserKey, taskKeys } from './queryKeys';

/** Одна задача по id. */
export function useTaskQuery(id: string | undefined) {
    const { accessToken, user } = useAuth();
    const userKey = getUserKey(user);

    return useQuery({
        queryKey: taskKeys.detail(userKey, id ?? ''),
        queryFn: () => getTaskById(id ?? '', requireToken(accessToken)),
        enabled: Boolean(accessToken && user && id),
    });
}