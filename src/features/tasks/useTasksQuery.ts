import { useQuery } from '@tanstack/react-query';
import { requireToken } from '../../api/client';
import { getTasks } from '../../api/tasks';
import { useAuth } from '../../hooks/useAuth';
import { TaskFilter } from '../../types/task';
import { getUserKey, taskKeys } from './queryKeys';

/** Список задач текущего пользователя. status — серверная фильтрация (часть ключа кэша). */
export function useTasksQuery(status: TaskFilter = 'all') {
    const { accessToken, user } = useAuth();
    const userKey = getUserKey(user);

    return useQuery({
        queryKey: taskKeys.list(userKey, status),
        queryFn: () => getTasks(requireToken(accessToken), status),
        enabled: Boolean(accessToken && user),
    });
}