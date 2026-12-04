import { ApiError } from './http';

type Listener = () => void;

let listener: Listener | null = null;

export function setUnauthorizedListener(next: Listener | null): void {
    listener = next;
}

/** Вызывается кэшем запросов при любой ошибке. Реагирует только на 401. */
export function reportApiError(error: unknown): void {
    if (error instanceof ApiError && error.status === 401) listener?.();
}