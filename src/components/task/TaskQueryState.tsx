import React from 'react';
import { router } from 'expo-router';
import { ApiError } from '../../api/http';
import { getErrorMessage } from '../../api/client';
import EmptyState from '../ui/EmptyState';
import LoadingState from '../ui/LoadingState';

interface TaskQueryStateProps {
    isPending: boolean;
    error: Error | null;
    onRetry: () => void;
}

export default function TaskQueryState({ isPending, error, onRetry }: TaskQueryStateProps) {
    if (isPending) return <LoadingState message="Загрузка задачи…" />;

    if (error instanceof ApiError && error.status === 404) {
        return (
            <EmptyState
                icon="❓"
                title="Задача не найдена"
                description="Возможно, она была удалена."
                actionLabel="Вернуться назад"
                onAction={() => router.back()}
            />
        );
    }

    return (
        <EmptyState
            icon="⚠️"
            title="Не удалось загрузить задачу"
            description={getErrorMessage(error)}
            actionLabel="Повторить"
            onAction={onRetry}
        />
    );
}