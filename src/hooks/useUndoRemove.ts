import { useCallback, useEffect, useRef, useState } from 'react';
import { useCreateTask, useDeleteTask } from '../features/tasks/useTaskMutations';
import { showRequestError } from '../features/tasks/showRequestError';
import { Task } from '../types/task';

const UNDO_TIMEOUT_MS = 5000;

export function useUndoRemove() {
    const { mutate: deleteMutate } = useDeleteTask();
    const { mutate: createMutate } = useCreateTask();
    const [removedTask, setRemovedTask] = useState<Task | null>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearTimer = useCallback(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    useEffect(() => clearTimer, [clearTimer]);

    const removeWithUndo = useCallback(
        (task: Task) => {
            deleteMutate(task.id, {
                onSuccess: () => {
                    setRemovedTask(task);
                    clearTimer();
                    timerRef.current = setTimeout(() => setRemovedTask(null), UNDO_TIMEOUT_MS);
                },
                onError: showRequestError,
            });
        },
        [deleteMutate, clearTimer],
    );

    const undo = useCallback(() => {
        if (!removedTask) return;
        clearTimer();
        createMutate(
            {
                title: removedTask.title,
                subject: removedTask.subject,
                priority: removedTask.priority,
                dueDate: removedTask.dueDate,
            },
            { onError: showRequestError },
        );
        setRemovedTask(null);
    }, [removedTask, createMutate, clearTimer]);

    return { removedTask, removeWithUndo, undo };
}