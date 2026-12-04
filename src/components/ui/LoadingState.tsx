import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../hooks/useTheme';
import { spacing } from '../../theme/spacing';

export default function LoadingState({ message = 'Загрузка…' }: { message?: string }) {
    const { colors } = useTheme();

    return (
        <View style={styles.container}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.text, { color: colors.textSecondary }]}>{message}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { alignItems: 'center', paddingVertical: 40 },
    text: { marginTop: spacing.md, fontSize: 14 },
});