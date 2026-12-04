import { Alert } from 'react-native';
import { getErrorMessage, isUnauthorizedError } from '../../api/client';

export function showRequestError(error: unknown): void {
    if (isUnauthorizedError(error)) return;
    Alert.alert('Ошибка', getErrorMessage(error));
}