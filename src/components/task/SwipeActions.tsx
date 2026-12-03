import React from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
    Extrapolation,
    SharedValue,
    interpolate,
    useAnimatedStyle,
} from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';
import { radius, spacing } from '../../theme/spacing';
import { SWIPE_ACTION_THRESHOLD } from '../../utils/swipe';

interface SwipeActionsProps {
    translateX: SharedValue<number>;
    completed: boolean;
}

export default function SwipeActions({ translateX, completed }: SwipeActionsProps) {
    const { colors } = useTheme();

    const completeStyle = useAnimatedStyle(() => ({
        opacity: interpolate(translateX.value, [0, SWIPE_ACTION_THRESHOLD], [0, 1], Extrapolation.CLAMP),
    }));

    const removeStyle = useAnimatedStyle(() => ({
        opacity: interpolate(translateX.value, [-SWIPE_ACTION_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP),
    }));

    return (
        <>
            <Animated.View
                style={[
                    styles.area,
                    styles.left,
                    { backgroundColor: colors.success, pointerEvents: 'none' },
                    completeStyle,
                ]}
            >
                <Text style={[styles.label, { color: colors.onPrimary }]}>
                    {completed ? '↺ Вернуть в активные' : '✓ Выполнить'}
                </Text>
            </Animated.View>
            <Animated.View
                style={[
                    styles.area,
                    styles.right,
                    { backgroundColor: colors.danger, pointerEvents: 'none' },
                    removeStyle,
                ]}
            >
                <Text style={[styles.label, { color: colors.onPrimary }]}>Удалить ✕</Text>
            </Animated.View>
        </>
    );
}

const styles = StyleSheet.create({
    area: {
        ...StyleSheet.absoluteFill,
        borderRadius: radius.md,
        justifyContent: 'center',
        paddingHorizontal: spacing.lg,
    },
    left: { alignItems: 'flex-start' },
    right: { alignItems: 'flex-end' },
    label: { fontSize: 15, fontWeight: '700' },
});