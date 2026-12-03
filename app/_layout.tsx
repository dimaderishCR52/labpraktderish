import React from 'react';
import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from '../src/auth/AuthContext';
import { ThemeProvider } from '../src/context/ThemeContext';
import { TasksProvider } from '../src/context/TasksContext';
import { useAuth } from '../src/hooks/useAuth';
import { useTheme } from '../src/hooks/useTheme';
import { useTasks } from '../src/hooks/useTasks';

function RootNavigator() {
    const { colors, isReady: themeReady } = useTheme();
    const { isReady: tasksReady } = useTasks();
    const { isLoading, isAuthenticated } = useAuth();

    // Пока восстанавливается сессия, группу маршрутов не выбираем.
    if (!themeReady || !tasksReady || isLoading) {
        return (
            <View
                style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: colors.background,
                }}
            >
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Protected guard={!isAuthenticated} redirectTo="/">
                <Stack.Screen name="(auth)" />
            </Stack.Protected>

            <Stack.Protected guard={isAuthenticated} redirectTo="/login">
                <Stack.Screen name="(app)" />
            </Stack.Protected>
        </Stack>
    );
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <ThemeProvider>
                <AuthProvider>
                    <TasksProvider>
                        <RootNavigator />
                    </TasksProvider>
                </AuthProvider>
            </ThemeProvider>
        </GestureHandlerRootView>
    );
}