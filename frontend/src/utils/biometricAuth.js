import { Platform } from 'react-native';
import { checkBiometricSupport, enableBioMetric } from 'react-native-biometric-check';

export const checkBiometricAvailability = () => new Promise((resolve) => {
    try {
        checkBiometricSupport((result) => {
            resolve({ available: String(result).toUpperCase().includes('SUCCESS') });
        });
    } catch (error) {
        resolve({ available: false });
    }
});

export const triggerSystemAuth = () => new Promise((resolve) => {
    try {
        const title = Platform.OS === 'ios' ? 'Authentication Required' : 'App Locked';
        const message = 'Enter phone PIN, pattern, password or use fingerprint to unlock';

        enableBioMetric(title, message, (result) => {
            const normalized = typeof result === 'string' ? result.toUpperCase() : result;

            if (normalized === 'SUCCESS' || normalized === 5 || normalized === '5'
                || (typeof normalized === 'string' && (
                    normalized.includes('SUCCESS') || normalized.includes('VERIFIED')
                ))) {
                resolve({ success: true });
                return;
            }

            if (normalized === 10 || normalized === 11 || normalized === '10' || normalized === '11'
                || (typeof normalized === 'string' && normalized.includes('CANCEL'))) {
                resolve({ success: false, error: 'cancelled' });
                return;
            }

            resolve({ success: false, error: 'Authentication failed' });
        });
    } catch (error) {
        resolve({ success: false, error: 'Error during authentication' });
    }
});
