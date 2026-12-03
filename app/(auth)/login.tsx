import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AppButton from '../../src/components/ui/AppButton';
import AppInput from '../../src/components/ui/AppInput';
import Screen from '../../src/components/ui/Screen';
import { ApiError } from '../../src/api/http';
import { useAuth } from '../../src/hooks/useAuth';
import { useTheme } from '../../src/hooks/useTheme';
import { radius, spacing } from '../../src/theme/spacing';

interface FormErrors {
    login?: string;
    password?: string;
}

function validate(login: string, password: string): FormErrors {
    const errors: FormErrors = {};
    if (!login.trim()) errors.login = 'Введите логин.';
    if (!password) errors.password = 'Введите пароль.';
    return errors;
}

export default function LoginScreen() {
    const { colors } = useTheme();
    const { signIn, sessionNotice } = useAuth();

    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<FormErrors>({});
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const submittingRef = useRef(false);

    const handleSubmit = async () => {
        if (submittingRef.current) return;

        const found = validate(login, password);
        setErrors(found);
        setSubmitError(null);
        if (Object.keys(found).length > 0) return;

        submittingRef.current = true;
        setSubmitting(true);
        try {
            await signIn({ login: login.trim(), password });
        } catch (error) {
            setSubmitError(
                error instanceof ApiError
                    ? error.message
                    : 'Не удалось выполнить вход. Попробуйте ещё раз.',
            );
        } finally {
            submittingRef.current = false;
            setSubmitting(false);
        }
    };

    return (
        <Screen scroll>
            <View style={[styles.form, { backgroundColor: colors.card }]}>
                <Text style={[styles.title, { color: colors.text }]}>Вход в Campus Planner</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    Введите данные учебной учётной записи.
                </Text>

                {sessionNotice ? (
                    <Text style={[styles.notice, { color: colors.textSecondary }]}>{sessionNotice}</Text>
                ) : null}

                <AppInput
                    label="Логин"
                    placeholder="Логин"
                    value={login}
                    onChangeText={setLogin}
                    error={errors.login}
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="username"
                    returnKeyType="next"
                    editable={!submitting}
                />
                <AppInput
                    label="Пароль"
                    placeholder="Пароль"
                    value={password}
                    onChangeText={setPassword}
                    error={errors.password}
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="password"
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                    editable={!submitting}
                />

                {submitError ? (
                    <Text style={[styles.error, { color: colors.danger }]}>{submitError}</Text>
                ) : null}

                <AppButton
                    title={submitting ? 'Вход...' : 'Войти'}
                    onPress={handleSubmit}
                    disabled={submitting}
                />
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    form: { borderRadius: radius.lg, padding: 18 },
    title: { fontSize: 23, fontWeight: '800' },
    subtitle: { fontSize: 14, marginTop: spacing.xs, marginBottom: 20 },
    notice: { fontSize: 13, lineHeight: 18, marginBottom: spacing.md },
    error: { fontSize: 14, marginBottom: spacing.md },
});