import { useEffect, useRef, useState } from 'react';
import { Task } from '../types/task';

export function useNewTaskId(tasks: Task[] | undefined): string | null {
    const knownIds = useRef<Set<string> | null>(null);
    const [newId, setNewId] = useState<string | null>(null);

    useEffect(() => {
        if (!tasks) return;

        // Первая загрузка списка: только запоминаем, ничего не подсвечиваем.
        if (knownIds.current === null) {
            knownIds.current = new Set(tasks.map((task) => task.id));
            return;
        }

        const known = knownIds.current;
        const fresh = tasks.find((task) => !known.has(task.id));
        knownIds.current = new Set(tasks.map((task) => task.id));
        if (!fresh) return;

        setNewId(fresh.id);
        const timer = setTimeout(() => setNewId(null), 1500);
        return () => clearTimeout(timer);
    }, [tasks]);

    return newId;
}