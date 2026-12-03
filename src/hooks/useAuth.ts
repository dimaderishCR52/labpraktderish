import { useContext } from 'react';
import { AuthContext, AuthContextValue } from '../auth/AuthContext';

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth должен использоваться внутри AuthProvider');
    }
    return context;
}