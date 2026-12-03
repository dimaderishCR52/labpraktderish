import * as SecureStore from 'expo-secure-store';

// SecureStore допускает в ключе только буквы, цифры, ".", "-" и "_".
export const ACCESS_TOKEN_KEY = 'campus-planner.access-token';

export async function saveToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
}

export async function readToken(): Promise<string | null> {
    try {
        return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    } catch {
        return null;
    }
}

export async function removeToken(): Promise<void> {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
}