import { RefreshControl, ScrollView, View, Text, Dimensions, TextInput as RNTextInput, TextInput, TouchableOpacity } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import useFunctions from '../hooks/useFunctions';
import { AnimatedScreen } from '../components/AnimatedScreen';
import LogoutModal from '../components/LogoutModal';
import { useCallback, useContext, useState, useMemo } from 'react';
import { MyContext } from '../context/ContextProvider';
import { ActivityIndicator, Avatar, Button, Divider, Icon, IconButton } from 'react-native-paper';
import { Styles } from '../styles/Profile';
import LinearGradient from 'react-native-linear-gradient';
import ProfileSkeleton from '../skeleton/Profile';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BACKEND_URL } from '../utils/constants';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import useTranslation from "../hooks/useTranslation.js";


export default function ProfileScreen() {
  const t = useTranslation();
    const {
        loading, loader, userData, refreshKey, refreshing, onRefresh, visitorData, orientation, setGradientColor, userDataToUpdate, setUserDataToUpdate, handleChange, appTheme, showToast, triggerDataRefresh
    } = useContext(MyContext);
    const { Wrapper, handleUpdateUserData, handleLogoutAction } = useFunctions();

    const route = useRoute();
    const navigation = useNavigation();
    const [isEditing, setIsEditing] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [logoutVisible, setLogoutVisible] = useState(false);
    const [emailOtp, setEmailOtp] = useState('');
    const [emailOtpSent, setEmailOtpSent] = useState(false);
    const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
    const [verifyingEmailOtp, setVerifyingEmailOtp] = useState(false);
    const [emailChangeOtp, setEmailChangeOtp] = useState('');
    const [emailChangeOtpSentFor, setEmailChangeOtpSentFor] = useState('');
    const [verifiedEmailChangeFor, setVerifiedEmailChangeFor] = useState('');
    const [sendingEmailChangeOtp, setSendingEmailChangeOtp] = useState(false);
    const [verifyingEmailChangeOtp, setVerifyingEmailChangeOtp] = useState(false);

    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });
    const userName = userData[0]?.first_name + ' ' + userData[0]?.last_name;
    const initials = (userData[0]?.first_name?.[0] || '').toUpperCase() + (userData[0]?.last_name?.[0] || '').toUpperCase();
    const savedEmail = (userData[0]?.email || '').trim().toLowerCase();
    const editedEmail = (userDataToUpdate?.email ?? userData[0]?.email ?? '').trim().toLowerCase();
    const isEmailChanged = editedEmail !== savedEmail;
    const isEmailVerified = Number(userData[0]?.email_verified) === 1 && !isEmailChanged;
    const isEmailChangeVerified =
        isEmailChanged && verifiedEmailChangeFor === editedEmail;

    const handleProfilePhotoUpload = async () => {
        setUploadingAvatar(true);

        try {
            const result = await launchImageLibrary({
                mediaType: 'photo',
                selectionLimit: 1,
                quality: 0.8,
            });
            if (result.didCancel) {
                return;
            }
            if (result.errorMessage) {
                throw new Error(result.errorMessage);
            }

            const asset = result.assets?.[0];
            if (!asset?.uri) {
                return;
            }

            const extensionByType = {
                'image/jpeg': 'jpg',
                'image/png': 'png',
                'image/webp': 'webp',
                'image/heic': 'heic',
                'image/heif': 'heif',
            };
            const extension = extensionByType[asset.type] || 'jpg';
            const localPath = `${RNFS.DocumentDirectoryPath}/profile-${Date.now()}.${extension}`;
            const sourcePath = asset.uri.startsWith('file://')
                ? decodeURIComponent(asset.uri.replace(/^file:\/\//, ''))
                : asset.uri;
            await RNFS.copyFile(sourcePath, localPath);

            const token = await AsyncStorage.getItem('token');
            if (!token) {
                throw new Error('Please sign in again to update your profile photo.');
            }

            const profileUrl = `file://${localPath}`;
            const response = await fetch(`${BACKEND_URL}/api/auth/update-profile-photo`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ profile_url: profileUrl }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Could not update your profile photo.');
            }

            triggerDataRefresh();
            showToast({
                type: 'success',
                title: t("Good!"),
                message: data.message,
            });
        } catch (error) {
            showToast({
                type: 'error',
                title: t("Could not update profile photo"),
                message: error.message,
            });
        } finally {
            setUploadingAvatar(false);
        }
    };

    const handleEmailChange = (text) => {
        handleChange("email")(text);
        setEmailOtp('');
        setEmailOtpSent(false);
        setEmailChangeOtp('');
        setEmailChangeOtpSentFor('');
        setVerifiedEmailChangeFor('');
    };

    const sendProfileEmailOtp = async () => {
        setSendingEmailOtp(true);
        try {
            const token = await AsyncStorage.getItem('token');
            if (!token) {
                throw new Error('Please sign in again to verify your email.');
            }

            const response = await fetch(`${BACKEND_URL}/api/auth/send-profile-email-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Could not send the verification code.');
            }

            setEmailOtp('');
            setEmailOtpSent(true);
            showToast({
                type: 'success',
                title: t("Code sent"),
                message: data.message,
            });
        } catch (error) {
            showToast({
                type: 'error',
                title: t("Could not send code"),
                message: error.message,
            });
        } finally {
            setSendingEmailOtp(false);
        }
    };

    const verifyProfileEmailOtp = async () => {
        if (!/^\d{6}$/.test(emailOtp.trim())) {
            showToast({
                type: 'error',
                title: t("Invalid code"),
                message: t("Enter the 6-digit code sent to your email."),
            });
            return;
        }

        setVerifyingEmailOtp(true);
        try {
            const token = await AsyncStorage.getItem('token');
            if (!token) {
                throw new Error('Please sign in again to verify your email.');
            }

            const response = await fetch(`${BACKEND_URL}/api/auth/verify-profile-email-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ otp: emailOtp.trim() }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Could not verify your email.');
            }

            setEmailOtp('');
            setEmailOtpSent(false);
            triggerDataRefresh();
            showToast({
                type: 'success',
                title: t("Email verified"),
                message: data.message,
            });
        } catch (error) {
            showToast({
                type: 'error',
                title: t("Verification failed"),
                message: error.message,
            });
        } finally {
            setVerifyingEmailOtp(false);
        }
    };

    const sendProfileEmailChangeOtp = async () => {
        if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(editedEmail)) {
            showToast({
                type: 'error',
                title: t("Invalid email"),
                message: t("Enter a valid new email address."),
            });
            return;
        }

        setSendingEmailChangeOtp(true);
        try {
            const token = await AsyncStorage.getItem('token');
            if (!token) {
                throw new Error('Please sign in again to verify your email.');
            }

            const response = await fetch(`${BACKEND_URL}/api/auth/send-profile-email-change-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ email: editedEmail }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Could not send the verification code.');
            }

            setEmailChangeOtp('');
            setEmailChangeOtpSentFor(editedEmail);
            setVerifiedEmailChangeFor('');
            showToast({
                type: 'success',
                title: t("Code sent"),
                message: data.message,
            });
        } catch (error) {
            showToast({
                type: 'error',
                title: t("Could not send code"),
                message: error.message,
            });
        } finally {
            setSendingEmailChangeOtp(false);
        }
    };

    const verifyProfileEmailChangeOtp = async () => {
        if (!/^\d{6}$/.test(emailChangeOtp.trim())) {
            showToast({
                type: 'error',
                title: t("Invalid code"),
                message: t("Enter the 6-digit code sent to your new email."),
            });
            return;
        }

        setVerifyingEmailChangeOtp(true);
        try {
            const token = await AsyncStorage.getItem('token');
            if (!token) {
                throw new Error('Please sign in again to verify your email.');
            }

            const response = await fetch(`${BACKEND_URL}/api/auth/verify-profile-email-change-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ email: editedEmail, otp: emailChangeOtp.trim() }),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Could not verify the new email.');
            }

            setVerifiedEmailChangeFor(editedEmail);
            setEmailChangeOtp('');
            showToast({
                type: 'success',
                title: t("New email verified"),
                message: data.message,
            });
        } catch (error) {
            showToast({
                type: 'error',
                title: t("Verification failed"),
                message: error.message,
            });
        } finally {
            setVerifyingEmailChangeOtp(false);
        }
    };

    let daysActive = 0;
    if (userData[0]?.date) {
        const joinDate = new Date(userData[0].date);
        const today = new Date();
        const diffTime = Math.abs(today - joinDate);
        daysActive = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    const thisMonthVisitors = useMemo(() => {
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();

        return visitorData?.filter(visitor => {
            if (!visitor.date) return false;
            const visitorDate = new Date(visitor.date);
            return visitorDate.getMonth() === currentMonth && visitorDate.getFullYear() === currentYear;
        })?.length || 0;
    }, [visitorData]);

    useFocusEffect(
        useCallback(() => {
            Wrapper(route);
            setGradientColor(['#E84E49', '#F8A634']);
            return;
        }, [refreshKey])
    );

    const handleSave = async (event) => {
        event.preventDefault();
        if (isEmailChanged && !isEmailChangeVerified) {
            showToast({
                type: 'error',
                title: t("Email verification required"),
                message: t("Verify the new email address before updating your profile."),
            });
            return;
        }

        const saved = await handleUpdateUserData(event);
        if (saved) {
            setIsEditing(false);
        }
    };

    const toggleEditMode = () => {
        if (isEditing) {
            setUserDataToUpdate({
                first_name: userData[0]?.first_name ?? '',
                last_name: userData[0]?.last_name ?? '',
                phone_no: userData[0]?.phone_no ?? '',
                email: userData[0]?.email ?? '',
            });
            setEmailChangeOtp('');
            setEmailChangeOtpSentFor('');
            setVerifiedEmailChangeFor('');
            setIsEditing(false);
        } else {
            setIsEditing(true);
        }
    };

    if (loading || loader > 0) {
        return <ProfileSkeleton theme={appTheme} />;
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <IconButton icon="arrow-left" size={20} iconColor={styles.headerIconColor} onPress={() => navigation.goBack()} />
                <View>
                    <Text style={styles.headerTitle}>{t("My Profile")}</Text>
                    <Text style={styles.headerSubtitle}>{t("Manage your profile details")}</Text>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#1B7EDA']}
                        tintColor="#1B7EDA"
                    />
                }
            >
                <AnimatedScreen>
                    <View style={styles.profileCard}>
                        <View style={styles.avatarWrapper}>
                            {userData[0]?.profile_url ? (
                                <Avatar.Image
                                    size={110}
                                    source={{ uri: userData[0].profile_url }}
                                    style={styles.avatar}
                                />
                            ) : (
                                <Avatar.Text
                                    size={100}
                                    label={initials}
                                    style={styles.avatar}
                                    labelStyle={styles.avatarLabel}
                                />
                            )}
                            <TouchableOpacity
                                style={styles.avatarUploadButton}
                                onPress={handleProfilePhotoUpload}
                                disabled={uploadingAvatar}
                                accessibilityRole="button"
                                accessibilityLabel={t("Upload profile photo")}>
                                {uploadingAvatar ? (
                                    <ActivityIndicator size={18} color="#fff" />
                                ) : (
                                    <Icon source="camera-plus" size={16} color="#fff" />
                                )}
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.userName}>{userName}</Text>
                        <View style={styles.badgeContainer}>
                            <Icon source="shield-check" size={14} color="#fff" />
                            <Text style={styles.badgeText}>{t("Security Manager")}</Text>
                        </View>
                    </View>

                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleContainer}>
                            <Icon source="circle" size={10} color="#1B7EDA" />
                            <Text style={styles.sectionTitle}>{t("Personal Information")}</Text>
                            <View style={styles.editIconContainer}>
                                {loading ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <IconButton
                                        mode='outlined'
                                        icon={isEditing ? "close" : "pencil-outline"}
                                        iconColor={appTheme === "Dark" ? "#fff" : "#000"}
                                        size={15}
                                        onPress={toggleEditMode}
                                    />
                                )}
                            </View>
                        </View>
                        <View style={styles.infoItem}>
                            <View style={styles.nameContainer}>
                                <View style={{ flex: 1, width: '48%' }}>
                                    <Text style={styles.label}>{t("First Name")}</Text>
                                    <View style={[styles.inputFieldWrapper, { borderColor: "#1E88E5" }]}>
                                        <Icon source="account-outline" size={20} color="#1E88E5" />
                                        <TextInput
                                            style={[
                                                styles.nativeInput, {
                                                    color: isEditing ? styles.inputEditingTextColor : styles.inputTextColor
                                                }
                                            ]}
                                            value={userDataToUpdate?.first_name || ''}
                                            onChangeText={(text) => handleChange("first_name")(text)}
                                            placeholder={t("First Name")}
                                            placeholderTextColor={styles.placeholderColor}
                                            editable={isEditing}
                                            cursorColor="#fff"
                                        />
                                    </View>
                                </View>

                                {/* Last Name Field */}
                                <View style={{ flex: 1, width: '48%' }}>
                                    <Text style={styles.label}>{t("Last Name")}</Text>
                                    <View
                                        style={[
                                            styles.inputFieldWrapper, { backgroundColor: styles.inputBgColor, borderColor: "#26A69A" }
                                        ]}
                                    >
                                        <Icon source="account-outline" size={20} color="#26A69A" />
                                        <TextInput
                                            style={[styles.nativeInput, { color: styles.inputTextColor }]}
                                            value={userDataToUpdate?.last_name || ''}
                                            onChangeText={(text) => handleChange("last_name")(text)}
                                            placeholder={t("Last Name")}
                                            placeholderTextColor={styles.placeholderColor}
                                            editable={isEditing}
                                            cursorColor="#fff"
                                        />
                                    </View>
                                </View>
                            </View>
                            <Text style={[styles.label, { marginTop: 10 }]}>{t("Email Address")}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                <View
                                    style={[
                                        styles.inputFieldWrapper,
                                        { flex: 1, backgroundColor: styles.inputBgColor, borderColor: "#26A69A", marginTop: 0 }
                                    ]}
                                >
                                    <Icon source="email-outline" size={20} color="#26A69A" />
                                    <TextInput
                                        style={[styles.nativeInput, { color: styles.inputTextColor }]}
                                        value={userDataToUpdate?.email || ''}
                                        placeholder={t("Email Address")}
                                        placeholderTextColor={styles.placeholderColor}
                                        keyboardType="email-address"
                                        editable={isEditing}
                                        cursorColor="#fff"
                                        autoCapitalize="none"
                                        onChangeText={handleEmailChange}
                                    />
                                </View>
                                {isEditing && isEmailChanged && !isEmailChangeVerified && (
                                    <Button
                                        mode="outlined"
                                        compact
                                        style={{ margin: 0, borderColor: "#1B7EDA", borderRadius: 10, paddingHorizontal: 8 }}
                                        labelStyle={{ fontSize: 12, marginHorizontal: 4 }}
                                        textColor="#1B7EDA"
                                        onPress={sendProfileEmailChangeOtp}
                                        loading={sendingEmailChangeOtp}
                                        disabled={sendingEmailChangeOtp || verifyingEmailChangeOtp}>
                                        {emailChangeOtpSentFor === editedEmail ? 'Resend' : 'Verify'}
                                    </Button>
                                )}
                                {isEditing && isEmailChangeVerified && (
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Icon source="check-circle" size={18} color="#2E7D32" />
                                        <Text style={{ color: '#2E7D32', fontWeight: '600', marginLeft: 4 }}>{t("Verified")}</Text>
                                    </View>
                                )}
                                {isEditing && !isEmailChanged && !isEmailVerified && savedEmail && (
                                    <Button
                                        mode="outlined"
                                        compact
                                        style={{ margin: 0, borderColor: "#1B7EDA", borderRadius: 10, paddingHorizontal: 8 }}
                                        labelStyle={{ fontSize: 12, marginHorizontal: 4 }}
                                        textColor="#1B7EDA"
                                        onPress={sendProfileEmailOtp}
                                        loading={sendingEmailOtp}
                                        disabled={sendingEmailOtp || verifyingEmailOtp}>
                                        {emailOtpSent ? 'Resend' : 'Verify'}
                                    </Button>
                                )}
                            </View>
                            <View>
                                {isEmailVerified ? (
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Icon source="check-circle" size={18} color="#2E7D32" />
                                        <Text style={{ color: '#2E7D32', fontWeight: '600', marginLeft: 6 }}>{t("Email verified")}</Text>
                                    </View>
                                ) : isEmailChanged ? (
                                    <>
                                        <Text style={{
                                            color: isEmailChangeVerified ? '#2E7D32' : styles.placeholderColor,
                                            fontSize: 13,
                                        }}>
                                            {isEmailChangeVerified
                                                ? 'New email verified. Press Update to save your changes.'
                                                : 'Verify the new email address before updating your profile.'}
                                        </Text>
                                        {emailChangeOtpSentFor === editedEmail && !isEmailChangeVerified && (
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                                                <TextInput
                                                    style={[styles.inputField, { flex: 1 }]}
                                                    placeholder={t("Enter 6-digit code")}
                                                    placeholderTextColor={styles.placeholderColor}
                                                    keyboardType="number-pad"
                                                    maxLength={6}
                                                    value={emailChangeOtp}
                                                    onChangeText={setEmailChangeOtp}
                                                />
                                                <Button
                                                    mode="outlined"
                                                    compact
                                                    style={{ margin: 0, borderColor: "#1B7EDA", borderRadius: 10, paddingHorizontal: 8 }}
                                                    labelStyle={{ fontSize: 12, marginHorizontal: 4 }}
                                                    textColor="#1B7EDA"
                                                    onPress={verifyProfileEmailChangeOtp}
                                                    loading={verifyingEmailChangeOtp}
                                                    disabled={verifyingEmailChangeOtp || sendingEmailChangeOtp}>{t("Confirm")}</Button>
                                            </View>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <Text style={{ color: styles.placeholderColor, fontSize: 13 }}>{t("This account email is not verified yet.")}</Text>
                                        {emailOtpSent && (
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                                                <TextInput
                                                    style={[styles.inputField, { flex: 1 }]}
                                                    placeholder={t("Enter 6-digit code")}
                                                    placeholderTextColor={styles.placeholderColor}
                                                    keyboardType="number-pad"
                                                    maxLength={6}
                                                    value={emailOtp}
                                                    onChangeText={setEmailOtp}
                                                />
                                                <Button
                                                    mode="outlined"
                                                    compact
                                                    style={{ margin: 0, borderColor: "#1B7EDA", borderRadius: 10, paddingHorizontal: 8 }}
                                                    labelStyle={{ fontSize: 12, marginHorizontal: 4 }}
                                                    textColor="#1B7EDA"
                                                    onPress={verifyProfileEmailOtp}
                                                    loading={verifyingEmailOtp}
                                                    disabled={verifyingEmailOtp || sendingEmailOtp}>{t("Confirm")}</Button>
                                            </View>
                                        )}
                                    </>
                                )}
                            </View>
                            <Text style={[styles.label, { marginTop: 10 }]}>{t("Phone Number")}</Text>
                            <View style={[styles.inputFieldWrapper, { borderColor: "#1E88E5", marginTop: 0 }]}>
                                <Icon source="phone-outline" size={20} color="#1E88E5" />
                                <TextInput
                                    style={[styles.nativeInput, { color: styles.inputTextColor }]}
                                    value={userDataToUpdate?.phone_no != null ? String(userDataToUpdate.phone_no) : ''}
                                    onChangeText={(text) => handleChange("phone_no")(text)}
                                    placeholder={t("Phone Number")}
                                    placeholderTextColor={styles.placeholderColor}
                                    keyboardType="numeric"
                                    editable={isEditing}
                                    cursorColor="#fff"
                                />
                            </View>
                            {isEditing && (
                                <Button
                                    mode="contained"
                                    icon="content-save-outline"
                                    style={{ marginTop: 10, borderRadius: 10 }}
                                    onPress={handleSave}>{t("Update")}</Button>
                            )}
                        </View>
                    </View>

                    <View style={styles.statsContainer}>
                        <View style={styles.statsTitleContainer}>
                            <Icon source="circle" size={10} color="#35A375" />
                            <Text style={styles.statsTitle}>{t("Performance Stats")}</Text>
                            <View style={styles.editIconContainer}>
                                <Icon source="seal-variant" size={18} color="#43A047" />
                            </View>
                        </View>
                        <View style={styles.stats}>
                            <LinearGradient
                                colors={['#419C45', '#246D29']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.statCard}
                            >
                                <View style={[styles.statIcon, { backgroundColor: "#428846" }]}></View>
                                <Text style={styles.statNumber}>{thisMonthVisitors}</Text>
                                <Text style={styles.statLabel}>{t("Visitors Registered")}</Text>
                                <Text style={styles.statSubLabel}>{t("📈 This month")}</Text>
                            </LinearGradient>
                            <LinearGradient
                                colors={['#1D85E2', '#0D49A4']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.statCard}
                            >
                                <View style={[styles.statIcon, { backgroundColor: "#2C72C4" }]}></View>
                                <Text style={styles.statNumber}>{daysActive}</Text>
                                <Text style={styles.statLabel}>{t("Days Active")}</Text>
                                <Text style={styles.statSubLabel}>{t("📅 Since joining")}</Text>
                            </LinearGradient>
                        </View>
                    </View>
                    <Button
                        mode="contained"
                        icon="logout"
                        buttonColor="#D32F2F"
                        textColor="#FFFFFF"
                        style={{ marginTop: 12, marginBottom: 12, borderRadius: 10 }}
                        onPress={() => setLogoutVisible(true)}>{t("Logout")}</Button>
                </AnimatedScreen>
            </ScrollView>
            <LogoutModal
                visible={logoutVisible}
                onDismiss={() => setLogoutVisible(false)}
                onConfirm={() => {
                    setLogoutVisible(false);
                    handleLogoutAction();
                }}
            />
        </View>
    );
}