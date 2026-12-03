import { useCallback, useEffect, useRef, useState } from 'react';
import { Task } from '../types/task';
import { useTasks } from './useTasks';

const UNDO_TIMEOUT_MS = 5000;

interface RemovedTask {
    task: Task;
    index: number;
}

export function useUndoRemove() {
    const { tasks, removeTask, restoreTask } = useTasks();
    const [removed, setRemoved] = useState<RemovedTask | null>(null);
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
            const index = Math.max(
                tasks.findIndex((item) => item.id === task.id),
                0,
            );
            removeTask(task.id);
            setRemoved({ task, index });
            clearTimer();
            timerRef.current = setTimeout(() => setRemoved(null), UNDO_TIMEOUT_MS);
        },
        [tasks, removeTask, clearTimer],
    );

    const undo = useCallback(() => {
        if (!removed) return;
        clearTimer();
        restoreTask(removed.task, removed.index);
        setRemoved(null);
    }, [removed, restoreTask, clearTimer]);

    return { removedTask: removed?.task ?? null, removeWithUndo, undo };
}