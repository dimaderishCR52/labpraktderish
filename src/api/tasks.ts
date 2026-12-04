import {
    CreateTaskInput,
    Task,
    TaskFilter,
    TaskPriority,
    TaskStatus,
    UpdateTaskInput,
} from '../types/task';
import { apiRequest } from './client';
import { ApiError } from './http';

// Контракт Campus API: список приходит как { items }, одна задача как { item }.

const INVALID_RESPONSE = 'Сервер вернул некорректный ответ.';

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isPriority(value: unknown): value is TaskPriority {
    return value === 'low' || value === 'medium' || value === 'high';
}

function isStatus(value: unknown): value is TaskStatus {
    return value === 'active' || value === 'completed';
}

function parseTask(raw: unknown): Task {
    if (
        !isRecord(raw) ||
        typeof raw.id !== 'string' ||
        typeof raw.title !== 'string' ||
        typeof raw.subject !== 'string' ||
        !isPriority(raw.priority) ||
        !isStatus(raw.status) ||
        typeof raw.createdAt !== 'string'
    ) {
        throw new ApiError(INVALID_RESPONSE);
    }

    const task: Task = {
        id: raw.id,
        title: raw.title,
        subject: raw.subject,
        priority: raw.priority,
        status: raw.status,
        createdAt: raw.createdAt,
    };

    // На сервере dueDate: string | null. В приложении null означает «срока нет».
    if (typeof raw.dueDate === 'string') task.dueDate = raw.dueDate;

    return task;
}

function parseTaskResponse(data: unknown): Task {
    if (!isRecord(data)) throw new ApiError(INVALID_RESPONSE);
    return parseTask(data.item);
}

function parseTaskListResponse(data: unknown): Task[] {
    if (!isRecord(data) || !Array.isArray(data.items)) throw new ApiError(INVALID_RESPONSE);
    return data.items.map(parseTask);
}

/** Тело запроса. При изменении очищенный срок отправляется как null. */
function toPayload(input: UpdateTaskInput, mode: 'create' | 'update'): Record<string, unknown> {
    const payload: Record<string, unknown> = {};
    if (input.title !== undefined) payload.title = input.title;
    if (input.subject !== undefined) payload.subject = input.subject;
    if (input.priority !== undefined) payload.priority = input.priority;
    if (input.status !== undefined) payload.status = input.status;

    if ('dueDate' in input) {
        if (input.dueDate !== undefined) payload.dueDate = input.dueDate;
        else if (mode === 'update') payload.dueDate = null;
    }
    return payload;
}

export async function getTasks(token: string, status: TaskFilter = 'all'): Promise<Task[]> {
    const params = new URLSearchParams();
    if (status !== 'all') params.set('status', status);
    const query = params.toString();
    return parseTaskListResponse(await apiRequest(query ? `/tasks?${query}` : '/tasks', token));
}

export async function getTaskById(id: string, token: string): Promise<Task> {
    return parseTaskResponse(await apiRequest(`/tasks/${encodeURIComponent(id)}`, token));
}

export async function createTask(input: CreateTaskInput, token: string): Promise<Task> {
    const data = await apiRequest('/tasks', token, {
        method: 'POST',
        body: JSON.stringify(toPayload(input, 'create')),
    });
    return parseTaskResponse(data);
}

export async function updateTask(
    id: string,
    input: UpdateTaskInput,
    token: string,
): Promise<Task> {
    const data = await apiRequest(`/tasks/${encodeURIComponent(id)}`, token, {
        method: 'PATCH',
        body: JSON.stringify(toPayload(input, 'update')),
    });
    return parseTaskResponse(data);
}

export async function deleteTask(id: string, token: string): Promise<void> {
    await apiRequest(`/tasks/${encodeURIComponent(id)}`, token, { method: 'DELETE' });
}