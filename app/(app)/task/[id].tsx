import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import TaskQueryState from '../../../src/components/task/TaskQueryState';
import AppButton from '../../../src/components/ui/AppButton';
import Screen from '../../../src/components/ui/Screen';
import { showRequestError } from '../../../src/features/tasks/showRequestError';
import { useDeleteTask, useUpdateTask } from '../../../src/features/tasks/useTaskMutations';
import { useTaskQuery } from '../../../src/features/tasks/useTaskQuery';
import { useTaskIdParam } from '../../../src/hooks/useTaskIdParam';
import { useTheme } from '../../../src/hooks/useTheme';
import { radius, spacing } from '../../../src/theme/spacing';
import {
    formatDateForDisplay,
    isOverdue,
    PRIORITY_LABELS,
    STATUS_LABELS,
} from '../../../src/utils/task';

function Info({ label, value, danger = false }: { label: string; value: string; danger?: boolean }) {
    const { colors } = useTheme();
    return (
        <View style={{ marginTop: spacing.md }}>
            <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{label}</Text>
            <Text style={{ color: danger ? colors.danger : colors.text, fontSize: 17, marginTop: 3 }}>
                {value}
            </Text>
        </View>
    );
}

export default function TaskDetailsScreen() {
    const id = useTaskIdParam();
    const { colors } = useTheme();
    const query = useTaskQuery(id);
    const updateTask = useUpdateTask();
    const deleteTask = useDeleteTask();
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

    const completed = task.status === 'completed';
    const overdue = isOverdue(task);
    const busy = updateTask.isPending || deleteTask.isPending;

    const handleToggle = () => {
        updateTask.mutate(
            { id: task.id, input: { status: completed ? 'active' : 'completed' } },
            { onError: showRequestError },
        );
    };

    const handleRemove = () => {
        Alert.alert('Удалить задачу?', 'Это действие нельзя отменить.', [
            { text: 'Отмена', style: 'cancel' },
            {
                text: 'Удалить',
                style: 'destructive',
                onPress: () =>
                    deleteTask.mutate(task.id, {
                        onSuccess: () => router.back(),
                        onError: showRequestError,
                    }),
            },
        ]);
    };

    const toggleTitle = updateTask.isPending
        ? 'Сохранение…'
        : completed
            ? 'Вернуть в активные'
            : 'Отметить выполненной';

    return (
        <Screen scroll>
            <View style={[styles.card, { backgroundColor: colors.card }]}>
                <Text style={[styles.title, { color: colors.text }]}>{task.title}</Text>
                <Info label="Предмет" value={task.subject} />
                <Info label="Приоритет" value={PRIORITY_LABELS[task.priority]} />
                <Info label="Статус" value={STATUS_LABELS[task.status]} />
                {task.dueDate ? (
                    <Info
                        label="Срок"
                        value={
                            overdue
                                ? `${formatDateForDisplay(task.dueDate)} (просрочено)`
                                : formatDateForDisplay(task.dueDate)
                        }
                        danger={overdue}
                    />
                ) : null}
            </View>

            <AppButton title={toggleTitle} onPress={handleToggle} disabled={busy} style={styles.button} />
            <AppButton
                title="Редактировать"
                variant="secondary"
                onPress={() =>
                    router.push({ pathname: '/task/edit/[id]', params: { id: task.id } })
                }
                disabled={busy}
                style={styles.button}
            />
            <AppButton
                title={deleteTask.isPending ? 'Удаление…' : 'Удалить'}
                variant="secondary"
                onPress={handleRemove}
                disabled={busy}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    card: { borderRadius: radius.lg, padding: 18, marginBottom: 18 },
    title: { fontSize: 23, fontWeight: '800' },
    button: { marginBottom: 12 },
});