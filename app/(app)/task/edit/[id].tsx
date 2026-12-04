import React from 'react';
import { router } from 'expo-router';
import TaskForm from '../../../../src/components/task/TaskForm';
import TaskQueryState from '../../../../src/components/task/TaskQueryState';
import Screen from '../../../../src/components/ui/Screen';
import { useUpdateTask } from '../../../../src/features/tasks/useTaskMutations';
import { useTaskQuery } from '../../../../src/features/tasks/useTaskQuery';
import { useTaskIdParam } from '../../../../src/hooks/useTaskIdParam';
import { CreateTaskInput } from '../../../../src/types/task';

export default function EditTaskScreen() {
    const id = useTaskIdParam();
    const query = useTaskQuery(id);
    const updateTask = useUpdateTask();
    const task = query.data;

    if (!task) {
        return (
            <Screen>
                <TaskQueryState
                    isPending={query.isPending}
                    error={query.error}
                    onRetry={() => {
                        void query.refetch();
                    }}
                />
            </Screen>
        );
    }

    const handleSave = async (input: CreateTaskInput) => {
        await updateTask.mutateAsync({ id: task.id, input });
        router.back();
    };

    return <TaskForm initialTask={task} onSave={handleSave} />;
}