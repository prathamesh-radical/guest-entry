import React, { useCallback, useEffect, useRef } from 'react';
import {
    Animated,
    Dimensions,
    Easing,
    Image,
    ImageBackground,
    StatusBar,
    StyleSheet,
    TouchableOpacity,
    View,
    Text,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { checkBiometricAvailability, triggerSystemAuth } from '../utils/biometricAuth';

const { height, width } = Dimensions.get('window');

export default function AppLockScreen({ theme, onUnlock }) {
    const pulseScale = useRef(new Animated.Value(0.9)).current;
    const pulseOpacity = useRef(new Animated.Value(0.65)).current;
    const rings = [useRef(new Animated.Value(1)).current, useRef(new Animated.Value(1)).current, useRef(new Animated.Value(1)).current];
    const isDark = theme === 'Dark';

    const handleAuth = useCallback(async () => {
        const status = await checkBiometricAvailability();
        if (!status.available) {
            Alert.alert(
                'Security Required',
                'Your phone does not have a PIN, pattern, password, or fingerprint set.',
            );
            return;
        }

        const result = await triggerSystemAuth();
        if (result.success) {
            onUnlock();
        } else if (result.error !== 'cancelled') {
            Alert.alert('Authentication Failed', 'Unable to authenticate. Please try again.');
        }
    }, [onUnlock]);

    useEffect(() => {
        const pulse = Animated.loop(
            Animated.parallel([
                Animated.sequence([
                    Animated.timing(pulseScale, { toValue: 1.12, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                    Animated.timing(pulseScale, { toValue: 0.9, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                ]),
                Animated.sequence([
                    Animated.timing(pulseOpacity, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                    Animated.timing(pulseOpacity, { toValue: 0.65, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                ]),
            ]),
        );

        const ringAnimations = rings.map((ring, index) => Animated.loop(
            Animated.sequence([
                Animated.delay(index * 350),
                Animated.timing(ring, { toValue: 1.65, duration: 1400, easing: Easing.out(Easing.ease), useNativeDriver: true }),
                Animated.timing(ring, { toValue: 1, duration: 0, useNativeDriver: true }),
            ]),
        ));

        pulse.start();
        ringAnimations.forEach(animation => animation.start());
        const timer = setTimeout(handleAuth, 500);

        return () => {
            pulse.stop();
            ringAnimations.forEach(animation => animation.stop());
            clearTimeout(timer);
        };
    }, [handleAuth, pulseOpacity, pulseScale, rings]);

    const primaryText = isDark ? '#FFFFFF' : '#092A78';
    const mutedText = isDark ? '#E7EEFF' : '#173B87';
    const lockCardBackground = isDark ? 'rgba(20, 42, 99, 0.88)' : 'rgba(255, 255, 255, 0.62)';
    const lockCardBorder = isDark ? '#6AAEFF' : '#168FF6';

    return (
        <ImageBackground
            source={isDark
                ? require('../../assets/images/lock-bg-dark.png')
                : require('../../assets/images/lock-bg-light.png')}
            style={styles.background}
            resizeMode="cover"
        >
            <StatusBar
                translucent
                backgroundColor="transparent"
                barStyle={isDark ? 'light-content' : 'dark-content'}
            />
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.brandSection}>
                    <Image
                        source={require('../../assets/images/logo.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                </View>

                <View style={[styles.lockCard, { backgroundColor: lockCardBackground, borderColor: lockCardBorder }]}>
                    <Text style={[styles.lockTitle, { color: isDark ? '#FFFFFF' : '#174BAA' }]}>App Locked</Text>
                    <Text style={[styles.lockSubtitle, { color: mutedText }]}>Unlock to access your dashboard</Text>
                </View>

                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel="Unlock app with fingerprint"
                    activeOpacity={0.75}
                    onPress={handleAuth}
                    style={styles.fingerprintSection}
                >
                    {rings.map((ring, index) => (
                        <Animated.View
                            key={index}
                            style={[
                                styles.rippleRing,
                                {
                                    borderColor: isDark ? '#38DFF8' : '#168FF6',
                                    transform: [{ scale: ring }],
                                    opacity: ring.interpolate({ inputRange: [1, 1.65], outputRange: [0.55, 0] }),
                                },
                            ]}
                        />
                    ))}
                    <Animated.View
                        style={[
                            styles.fingerprintOuter,
                            {
                                transform: [{ scale: pulseScale }],
                                opacity: pulseOpacity,
                            },
                        ]}
                    >
                        <View style={styles.fingerprintInner}>
                            <Icon name="fingerprint" size={Math.min(width * 0.23, 92)} color="#FFFFFF" />
                        </View>
                    </Animated.View>
                </TouchableOpacity>

                <View style={styles.footerRow}>
                    <Icon name="lock" size={34} color={primaryText} />
                    <Text style={[styles.footerText, { color: primaryText }]}>Touch the fingerprint sensor</Text>
                </View>
            </SafeAreaView>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    background: { flex: 1, width: '100%', height: '100%' },
    safeArea: { flex: 1, alignItems: 'center', paddingHorizontal: '15%' },
    brandSection: { alignItems: 'center' },
    logo: { width: 320, height: 320 },
    lockCard: {
        width: '100%',
        paddingVertical: 24,
        borderRadius: 42,
        borderWidth: 3,
        alignItems: 'center',
        shadowColor: '#168FF6',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.28,
        shadowRadius: 12,
        elevation: 8,
    },
    lockTitle: { fontSize: Math.min(width * 0.105, 52), fontWeight: '900' },
    lockSubtitle: { fontSize: Math.min(width * 0.055, 28), fontWeight: '600', marginTop: 5 },
    fingerprintSection: {
        width: 220,
        height: 220,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 40,
    },
    rippleRing: {
        position: 'absolute',
        width: 150,
        height: 150,
        borderRadius: 75,
        borderWidth: 2,
    },
    fingerprintOuter: {
        width: 178,
        height: 178,
        borderRadius: 89,
        borderWidth: 8,
        borderColor: '#168FF6',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(15, 53, 142, 0.78)',
        shadowColor: '#20CFF5',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.85,
        shadowRadius: 18,
        elevation: 12,
    },
    fingerprintInner: {
        width: 146,
        height: 146,
        borderRadius: 73,
        borderWidth: 5,
        borderColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#123C9A',
    },
    footerRow: { position: 'absolute', bottom: height * 0.07, flexDirection: 'row', alignItems: 'center', gap: 12 },
    footerText: { fontSize: Math.min(width * 0.047, 24), fontWeight: '700' },
});
