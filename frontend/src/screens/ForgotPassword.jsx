import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useContext, useRef, useState } from 'react';
import {
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    RefreshControl,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { Button, Icon } from 'react-native-paper';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { MyContext } from '../context/ContextProvider';
import useFunctions from '../hooks/useFunctions';
import { Styles } from '../styles/ForgotPassword';
import EmailInput, { PasswordInput } from '../ui/InputFields';
import { BACKEND_URL } from '../utils/constants';
import LoadingScreen from './LoadingScreen';

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const EMPTY_OTP = ['', '', '', '', '', ''];

export default function ForgotPassword() {
    const route = useRoute();
    const navigation = useNavigation();
    const { Wrapper } = useFunctions();
    const {
        loading,
        refreshing,
        onRefresh,
        orientation,
        appTheme,
        setGradientColor,
        showToast,
        handleChange,
    } = useContext(MyContext);
    const [email, setEmail] = useState(route.params?.email || '');
    const [otpDigits, setOtpDigits] = useState(EMPTY_OTP);
    const [otpSent, setOtpSent] = useState(false);
    const [resetToken, setResetToken] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [sendingOtp, setSendingOtp] = useState(false);
    const [verifyingOtp, setVerifyingOtp] = useState(false);
    const [resettingPassword, setResettingPassword] = useState(false);
    const otpInputRefs = useRef([]);
    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });

    useFocusEffect(
        useCallback(() => {
            Wrapper(route);
            setGradientColor(['#5B4678', '#5B4678']);
        }, []),
    );

    const clearRecoveryState = () => {
        setOtpDigits(EMPTY_OTP);
        setOtpSent(false);
        setResetToken('');
        setNewPassword('');
        setConfirmPassword('');
    };

    const handleEmailChange = value => {
        setEmail(value);
        clearRecoveryState();
    };

    const handleOtpChange = (value, index) => {
        const digits = value.replace(/\D/g, '');
        const nextDigits = [...otpDigits];

        if (!digits) {
            nextDigits[index] = '';
            setOtpDigits(nextDigits);
            return;
        }

        const acceptedDigits = digits.slice(0, EMPTY_OTP.length - index);
        acceptedDigits.split('').forEach((digit, offset) => {
            nextDigits[index + offset] = digit;
        });
        setOtpDigits(nextDigits);

        const nextIndex = index + acceptedDigits.length;
        if (nextIndex < EMPTY_OTP.length) {
            otpInputRefs.current[nextIndex]?.focus();
        } else {
            otpInputRefs.current[EMPTY_OTP.length - 1]?.blur();
        }
    };

    const requestOtp = async () => {
        const normalizedEmail = email.trim().toLowerCase();
        if (!EMAIL_PATTERN.test(normalizedEmail)) {
            showToast({
                type: 'error',
                title: 'Invalid email',
                message: 'Please enter a valid email address.',
            });
            return;
        }

        setSendingOtp(true);
        try {
            const response = await fetch(
                `${BACKEND_URL}/api/auth/send-password-reset-otp`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: normalizedEmail }),
                },
            );
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Could not send the reset code.');
            }

            setEmail(normalizedEmail);
            setOtpSent(true);
            setOtpDigits(EMPTY_OTP);
            setResetToken('');
            setNewPassword('');
            setConfirmPassword('');
            showToast({
                type: 'success',
                title: 'Check your email',
                message: data.message,
            });
        } catch (error) {
            showToast({
                type: 'error',
                title: 'Could not send code',
                message: error.message,
            });
        } finally {
            setSendingOtp(false);
        }
    };

    const verifyOtp = async () => {
        const otp = otpDigits.join('');
        if (otp.length !== EMPTY_OTP.length) {
            showToast({
                type: 'error',
                title: 'Incomplete code',
                message: 'Enter all 6 digits from the email.',
            });
            return;
        }

        setVerifyingOtp(true);
        try {
            const response = await fetch(
                `${BACKEND_URL}/api/auth/verify-password-reset-otp`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: email.trim().toLowerCase(), otp }),
                },
            );
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'The reset code could not be verified.');
            }

            setResetToken(data.resetToken);
            setOtpDigits(EMPTY_OTP);
            showToast({
                type: 'success',
                title: 'Code verified',
                message: data.message,
            });
        } catch (error) {
            showToast({
                type: 'error',
                title: 'Verification failed',
                message: error.message,
            });
        } finally {
            setVerifyingOtp(false);
        }
    };

    const resetPassword = async () => {
        if (!newPassword || !confirmPassword) {
            showToast({
                type: 'error',
                title: 'Password required',
                message: 'Enter and confirm your new password.',
            });
            return;
        }
        if (newPassword !== confirmPassword) {
            showToast({
                type: 'error',
                title: 'Passwords do not match',
                message: 'Please make sure both password fields match.',
            });
            return;
        }

        setResettingPassword(true);
        try {
            const response = await fetch(`${BACKEND_URL}/api/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email.trim().toLowerCase(),
                    reset_token: resetToken,
                    password: newPassword,
                    confirm_password: confirmPassword,
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Could not reset the password.');
            }

            handleChange('email')(email.trim().toLowerCase());
            handleChange('password')('');
            showToast({
                type: 'success',
                title: 'Password reset',
                message: data.message,
            });
            navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
            });
        } catch (error) {
            showToast({
                type: 'error',
                title: 'Password reset failed',
                message: error.message,
            });
        } finally {
            setResettingPassword(false);
        }
    };

    if (loading) {
        return <LoadingScreen />;
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#5B4678']}
                    />
                }>
                <AnimatedScreen style={styles.animatedWrapper}>
                    <View style={styles.iconContainer}>
                        <Icon
                            source="shield-lock-outline"
                            size={40}
                            color={appTheme === 'Dark' ? '#fff' : '#000'}
                        />
                    </View>
                    <Text style={styles.heading}>Reset Password</Text>
                    <Text style={styles.subHead}>
                        Recover access to your secure dashboard
                    </Text>

                    <View style={styles.formContainer}>
                        <Text style={styles.label}>Email Address</Text>
                        <EmailInput
                            placeholder="admin@example.com"
                            styles={styles.inputField}
                            contentStyles={styles.inputFieldContent}
                            value={email}
                            onChangeText={handleEmailChange}
                        />
                        <Button
                            mode="contained-tonal"
                            icon="email-fast-outline"
                            style={styles.button}
                            labelStyle={styles.buttonLabelStyle}
                            onPress={requestOtp}
                            loading={sendingOtp}
                            disabled={sendingOtp || verifyingOtp || resettingPassword}>
                            {otpSent ? 'Resend Code' : 'Send Code'}
                        </Button>

                        {otpSent && !resetToken && (
                            <>
                                <Text style={styles.helperText}>
                                    If this email is registered, a 6-digit code has been sent.
                                </Text>
                                <Text style={styles.label}>Verification Code</Text>
                                <View style={styles.otpBoxes}>
                                    {otpDigits.map((digit, index) => (
                                        <TextInput
                                            key={`otp-${index}`}
                                            ref={ref => {
                                                otpInputRefs.current[index] = ref;
                                            }}
                                            style={styles.otpBox}
                                            value={digit}
                                            onChangeText={value => handleOtpChange(value, index)}
                                            onKeyPress={({ nativeEvent }) => {
                                                if (
                                                    nativeEvent.key === 'Backspace' &&
                                                    !otpDigits[index] &&
                                                    index > 0
                                                ) {
                                                    otpInputRefs.current[index - 1]?.focus();
                                                }
                                            }}
                                            keyboardType="number-pad"
                                            autoComplete="one-time-code"
                                            textContentType="oneTimeCode"
                                            selectionColor="#1E80DE"
                                            accessibilityLabel={`Verification code digit ${index + 1}`}
                                        />
                                    ))}
                                </View>
                                <Button
                                    mode="contained-tonal"
                                    style={[styles.button, { marginTop: 12 }]}
                                    labelStyle={styles.buttonLabelStyle}
                                    onPress={verifyOtp}
                                    loading={verifyingOtp}
                                    disabled={verifyingOtp || sendingOtp}>
                                    Verify Code
                                </Button>
                            </>
                        )}

                        {resetToken ? (
                            <>
                                <View style={styles.verifiedRow}>
                                    <Icon source="check-circle-outline" size={18} color="#00C850" />
                                    <Text style={styles.verifiedText}>
                                        Code verified. Choose a new password.
                                    </Text>
                                </View>
                                <Text style={styles.label}>New Password</Text>
                                <PasswordInput
                                    styles={styles.inputField}
                                    contentStyles={styles.inputFieldContent}
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                />
                                <Text style={styles.label}>Confirm New Password</Text>
                                <PasswordInput
                                    styles={styles.inputField}
                                    contentStyles={styles.inputFieldContent}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                />
                                <Button
                                    mode="contained-tonal"
                                    icon="lock-reset"
                                    style={styles.button}
                                    labelStyle={styles.buttonLabelStyle}
                                    onPress={resetPassword}
                                    loading={resettingPassword}
                                    disabled={resettingPassword || !newPassword || !confirmPassword}>
                                    Reset Password
                                </Button>
                            </>
                        ) : null}

                        <Text style={styles.text}>
                            Remember your password?{'  '}
                            <Text
                                style={styles.linkText}
                                onPress={() => navigation.navigate('Login')}>
                                Sign In
                            </Text>
                        </Text>
                    </View>
                </AnimatedScreen>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}