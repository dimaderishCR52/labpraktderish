import { useMutation, useQueryClient } from '@tanstack/react-query';
import { requireToken } from '../../api/client';
import {
    createTask as createTaskRequest,
    deleteTask as deleteTaskRequest,
    updateTask as updateTaskRequest,
} from '../../api/tasks';
import { useAuth } from '../../hooks/useAuth';
import { CreateTaskInput, UpdateTaskInput } from '../../types/task';
import { getUserKey, taskKeys } from './queryKeys';

export function useCreateTask() {
    const { accessToken, user } = useAuth();
    const queryClient = useQueryClient();
    const userKey = getUserKey(user);

    return useMutation({
        mutationFn: (input: CreateTaskInput) => createTaskRequest(input, requireToken(accessToken)),
        onSuccess: () => {
            void queryClient.invalidateQueries({ queryKey: taskKeys.all(userKey) });
        },
    });
}

interface UpdateTaskVariables {
    id: string;
    input: UpdateTaskInput;
}

export function useUpdateTask() {
    const { accessToken, user } = useAuth();
    const queryClient = useQueryClient();
    const userKey = getUserKey(user);

    return useMutation({
        mutationFn: ({ id, input }: UpdateTaskVariables) =>
            updateTaskRequest(id, input, requireToken(accessToken)),
        onSuccess: (_task, { id }) => {
            void queryClient.invalidateQueries({ queryKey: taskKeys.all(userKey) });
            void queryClient.invalidateQueries({ queryKey: taskKeys.detail(userKey, id) });
        },
    });
}

export function useDeleteTask() {
    const { accessToken, user } = useAuth();
    const queryClient = useQueryClient();
    const userKey = getUserKey(user);

    return useMutation({
        mutationFn: (id: string) => deleteTaskRequest(id, requireToken(accessToken)),
        onSuccess: (_result, id) => {
            void queryClient.invalidateQueries({ queryKey: taskKeys.all(userKey) });
            void queryClient.invalidateQueries({ queryKey: taskKeys.detail(userKey, id) });
        },
    });
}