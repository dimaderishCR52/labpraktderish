import React, { useRef } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import Animated, { FadeOutDown, SlideInDown } from 'react-native-reanimated';
import { useTheme } from '../../hooks/useTheme';
import { radius, spacing } from '../../theme/spacing';

interface UndoSnackbarProps {
    /** Текст плашки. null — плашка скрыта. */
    message: string | null;
    actionLabel: string;
    onAction: () => void;
}

export default function UndoSnackbar({ message, actionLabel, onAction }: UndoSnackbarProps) {
    const { colors } = useTheme();
    // Запоминаем последний текст, чтобы он не пропадал во время анимации исчезновения.
    const lastMessage = useRef('');
    if (message) lastMessage.current = message;

    if (!message) return null;

    return (
        <Animated.View
            entering={SlideInDown.duration(250)}
            exiting={FadeOutDown.duration(300)}
            style={[styles.container, { backgroundColor: colors.primary }]}
        >
            <Text style={[styles.text, { color: colors.onPrimary }]} numberOfLines={1}>
                {lastMessage.current}
            </Text>
            <TouchableOpacity onPress={onAction} hitSlop={8}>
                <Text style={[styles.action, { color: colors.onPrimary }]}>{actionLabel}</Text>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: spacing.md,
        right: spacing.md,
        bottom: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
        borderRadius: radius.md,
        paddingVertical: 14,
        paddingHorizontal: spacing.md,
        elevation: 6,
    },
    text: { flex: 1, fontSize: 14 },
    action: { fontSize: 14, fontWeight: '800', textDecorationLine: 'underline' },
});