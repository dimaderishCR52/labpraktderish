import React, { useMemo, useState } from 'react';
import {
    Alert,
    ListRenderItemInfo,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { router } from 'expo-router';
import { getErrorMessage } from '../../src/api/client';
import TaskCard from '../../src/components/task/TaskCard';
import TaskProgress from '../../src/components/task/TaskProgress';
import TaskStats from '../../src/components/task/TaskStats';
import AppButton from '../../src/components/ui/AppButton';
import AppInput from '../../src/components/ui/AppInput';
import EmptyState from '../../src/components/ui/EmptyState';
import LoadingState from '../../src/components/ui/LoadingState';
import Screen from '../../src/components/ui/Screen';
import SegmentedControl from '../../src/components/ui/SegmentedControl';
import UndoSnackbar from '../../src/components/ui/UndoSnackbar';
import { showRequestError } from '../../src/features/tasks/showRequestError';
import { useTasksQuery } from '../../src/features/tasks/useTasksQuery';
import { useUpdateTask } from '../../src/features/tasks/useTaskMutations';
import { useNewTaskId } from '../../src/hooks/useNewTaskId';
import { useUndoRemove } from '../../src/hooks/useUndoRemove';
import { useTheme } from '../../src/hooks/useTheme';
import { radius, spacing } from '../../src/theme/spacing';
import { Task, TaskFilter, TaskSort } from '../../src/types/task';
import {
    FILTER_OPTIONS,
    filterTasks,
    SORT_OPTIONS,
    sortByDeadline,
    sortByPriority,
} from '../../src/utils/task';
const NO_TASKS: Task[] = [];

export default function HomeScreen() {
    const { colors } = useTheme();
    const [filter, setFilter] = useState<TaskFilter>('all');
    const [sort, setSort] = useState<TaskSort>('newest');
    const [query, setQuery] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    // Все задачи (для статистики и подсветки новых) и список по серверному фильтру.
    const allQuery = useTasksQuery('all');
    const listQuery = useTasksQuery(filter);
    const updateTask = useUpdateTask();
    const { removedTask, removeWithUndo, undo } = useUndoRemove();
    const newTaskId = useNewTaskId(allQuery.data);

    const visibleTasks = useMemo(() => {
        const result = filterTasks(listQuery.data ?? NO_TASKS, query);
        if (sort === 'priority') return sortByPriority(result);
        if (sort === 'deadline') return sortByDeadline(result);
        return result;
    }, [listQuery.data, sort, query]);

    const isSearching = query.trim().length > 0;

    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            await Promise.all(
                filter === 'all'
                    ? [listQuery.refetch()]
                    : [listQuery.refetch(), allQuery.refetch()],
            );
        } finally {
            setRefreshing(false);
        }
    };

    const handleToggle = (task: Task) => {
        updateTask.mutate(
            { id: task.id, input: { status: task.status === 'completed' ? 'active' : 'completed' } },
            { onError: showRequestError },
        );
    };

    const confirmRemove = (task: Task) => {
        Alert.alert('Удалить задачу?', `«${task.title}»`, [
            { text: 'Отмена', style: 'cancel' },
            { text: 'Удалить', style: 'destructive', onPress: () => removeWithUndo(task) },
        ]);
    };

    let emptyComponent: React.ReactElement;
    if (listQuery.isPending) {
        emptyComponent = <LoadingState message="Загрузка задач…" />;
    } else if (listQuery.isError) {
        emptyComponent = (
            <EmptyState
                icon="⚠️"
                title="Не удалось загрузить задачи"
                description={getErrorMessage(listQuery.error)}
                actionLabel="Повторить"
                onAction={() => {
                    void listQuery.refetch();
                }}
            />
        );
    } else if (isSearching) {
        emptyComponent = (
            <EmptyState
                icon="🔍"
                title="Ничего не найдено"
                description="Измените запрос или выберите другой фильтр"
            />
        );
    } else {
        emptyComponent = (
            <EmptyState
                icon="📝"
                title="Список пока пуст"
                description="Добавьте задачу или выберите другой фильтр"
            />
        );
    }

    return (
        <Screen>
            <Animated.FlatList
                data={visibleTasks}
                keyExtractor={(item: Task) => item.id}
                itemLayoutAnimation={LinearTransition}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        tintColor={colors.accent}
                        colors={[colors.accent]}
                    />
                }
                renderItem={({ item }: ListRenderItemInfo<Task>) => (
                    <TaskCard
                        task={item}
                        highlighted={item.id === newTaskId}
                        onOpen={() => router.push({ pathname: '/task/[id]', params: { id: item.id } })}
                        onEdit={() =>
                            router.push({ pathname: '/task/edit/[id]', params: { id: item.id } })
                        }
                        onToggle={() => handleToggle(item)}
                        onRemove={() => confirmRemove(item)}
                    />
                )}
                ListHeaderComponent={
                    <View>
                        <Text style={[styles.title, { color: colors.text }]}>Campus Planner</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                            Планировщик учебных задач
                        </Text>

                        <TaskStats tasks={allQuery.data ?? NO_TASKS} />
                        <TaskProgress tasks={allQuery.data ?? NO_TASKS} />

                        {listQuery.isError && listQuery.data ? (
                            <View style={[styles.banner, { backgroundColor: colors.card }]}>
                                <Text style={{ color: colors.danger, flex: 1 }}>
                                    Не удалось обновить данные. Показаны сохранённые.
                                </Text>
                                <TouchableOpacity
                                    onPress={() => {
                                        void listQuery.refetch();
                                    }}
                                >
                                    <Text style={{ color: colors.accent, fontWeight: '600' }}>
                                        Повторить
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        ) : null}

                        <AppInput
                            placeholder="Поиск по названию или предмету"
                            value={query}
                            onChangeText={setQuery}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                        <SegmentedControl options={FILTER_OPTIONS} value={filter} onChange={setFilter} />
                        <SegmentedControl options={SORT_OPTIONS} value={sort} onChange={setSort} />

                        <AppButton
                            title="+ Добавить задачу"
                            onPress={() => router.push('/task/new')}
                            style={styles.addButton}
                        />

                        <View style={styles.sectionRow}>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Список задач</Text>
                            <TouchableOpacity onPress={() => router.push('/settings')}>
                                <Text style={{ color: colors.accent, fontWeight: '600' }}>Настройки</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                }
                ListEmptyComponent={emptyComponent}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            />

            <UndoSnackbar
                message={removedTask ? `Задача «${removedTask.title}» удалена` : null}
                actionLabel="Отменить"
                onAction={undo}
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    content: { paddingBottom: spacing.xl },
    title: { fontSize: 30, fontWeight: '800' },
    subtitle: { fontSize: 15, marginTop: spacing.xs, marginBottom: 18 },
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        borderRadius: radius.md,
        padding: spacing.md,
        marginBottom: spacing.md,
    },
    addButton: { marginBottom: 18 },
    sectionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: { fontSize: 21, fontWeight: '700' },
});