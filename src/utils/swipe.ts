export const SWIPE_ACTION_THRESHOLD = 96;
export const SWIPE_MAX_TRANSLATION = 140;
export const SWIPE_ACTIVATION_OFFSET = 15;
export const SWIPE_FAIL_OFFSET_Y = 12;
export const SWIPE_SPRING_CONFIG = { damping: 18, stiffness: 180, mass: 0.8 };

export type SwipeAction = 'complete' | 'remove' | 'none';

/** Ограничивает смещение карточки, чтобы она не уезжала бесконечно. */
export function clampSwipeTranslation(value: number): number {
    'worklet';
    return Math.min(SWIPE_MAX_TRANSLATION, Math.max(-SWIPE_MAX_TRANSLATION, value));
}

/** Определяет, достигнут ли порог действия: вправо — выполнить, влево — удалить. */
export function resolveSwipeAction(translationX: number): SwipeAction {
    'worklet';
    if (translationX >= SWIPE_ACTION_THRESHOLD) return 'complete';
    if (translationX <= -SWIPE_ACTION_THRESHOLD) return 'remove';
    return 'none';
}