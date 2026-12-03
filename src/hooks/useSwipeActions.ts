import { usePanGesture } from 'react-native-gesture-handler';
import { SharedValue, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
    clampSwipeTranslation,
    resolveSwipeAction,
    SWIPE_ACTIVATION_OFFSET,
    SWIPE_FAIL_OFFSET_Y,
    SWIPE_SPRING_CONFIG,
} from '../utils/swipe';

interface UseSwipeActionsParams {
    /** Свайп вправо дальше порога. */
    onComplete: () => void;
    /** Свайп влево дальше порога. */
    onRemoveRequest: () => void;
}

export function useSwipeActions({ onComplete, onRemoveRequest }: UseSwipeActionsParams) {
    const translateX = useSharedValue(0);

    const gesture = usePanGesture({
        // Жест включается только после заметного горизонтального движения,
        // поэтому обычное нажатие по карточке продолжает работать.
        activeOffsetX: [-SWIPE_ACTIVATION_OFFSET, SWIPE_ACTIVATION_OFFSET],
        // Вертикальное движение отдаётся списку для прокрутки.
        failOffsetY: [-SWIPE_FAIL_OFFSET_Y, SWIPE_FAIL_OFFSET_Y],
        onUpdate: (event) => {
            translateX.value = clampSwipeTranslation(event.translationX);
        },
        onDeactivate: (event) => {
            const action = event.canceled ? 'none' : resolveSwipeAction(translateX.value);

            // В любом случае карточка плавно возвращается на место.
            translateX.value = withSpring(0, SWIPE_SPRING_CONFIG);

            // Бизнес-логика живёт в React, поэтому вызываем её на JS-потоке.
            if (action === 'complete') scheduleOnRN(onComplete);
            else if (action === 'remove') scheduleOnRN(onRemoveRequest);
        },
    });

    return { gesture, translateX: translateX as SharedValue<number> };
}