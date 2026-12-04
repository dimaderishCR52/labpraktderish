import React from 'react';
import { router } from 'expo-router';
import TaskForm from '../../../src/components/task/TaskForm';
import { useCreateTask } from '../../../src/features/tasks/useTaskMutations';
import { CreateTaskInput } from '../../../src/types/task';

export default function NewTaskScreen() {
    const createTask = useCreateTask();

    const handleSave = async (input: CreateTaskInput) => {
        await createTask.mutateAsync(input);
        router.back();
    };

    return <TaskForm onSave={handleSave} />;
}