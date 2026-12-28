import { View, Text, Dimensions, ScrollView, RefreshControl, TouchableOpacity, Modal, Pressable } from 'react-native'
import React, { useCallback, useContext, useState } from 'react'
import { MyContext } from '../context/ContextProvider';
import useFunctions from '../hooks/useFunctions';
import { useFocusEffect, useRoute, useNavigation } from '@react-navigation/native';
import { IconButton, Button, ActivityIndicator, Divider, Icon } from 'react-native-paper';
import { Styles } from '../styles/Settings';
import { AnimatedScreen } from '../components/AnimatedScreen';
import DeleteAccountModal from '../components/DeleteAccountModal';
import FinalDeleteConfirmationModal from '../components/FinalDeleteConfirmationModal';
import { TextInput as PaperInput } from 'react-native-paper';
import useTranslation from "../hooks/useTranslation.js";
import { checkBiometricAvailability, triggerSystemAuth } from '../utils/biometricAuth';


const LANGUAGES = [
    'English',
    'Hindi',
    'Spanish',
    'French',
    'German',
    'Arabic',
    'Portuguese',
    'Chinese',
    'Japanese',
    'Indonesian',
];

export default function Settings() {
  const t = useTranslation();
    const {
        loading, refreshKey, refreshing, onRefresh, orientation, setGradientColor, userPasswordUpdate, handleChange, appTheme, updateTheme, appLanguage, updateLanguage, appLockEnabled, updateAppLock, setIsAppUnlocked, showToast
    } = useContext(MyContext);
    const { Wrapper, handleUpdateUserPassword, handleVerifyPassword, handleDeleteUserAccount } = useFunctions();
    const route = useRoute();
    const navigation = useNavigation();

    const [passwordVisible, setPasswordVisible] = useState({ current: false, newPass: false, confirm: false });
    const [showForm, setShowForm] = useState(false);
    const [showDangerZone, setShowDangerZone] = useState(false);
    const [isLanguagePickerVisible, setIsLanguagePickerVisible] = useState(false);
    const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
    const [isFinalConfirmVisible, setIsFinalConfirmVisible] = useState(false);

    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });

    useFocusEffect(
        useCallback(() => {
            Wrapper(route);
            setGradientColor(['#475569', '#0F172A']);
            return;
        }, [refreshKey])
    );

    const togglePasswordVisibility = (field) => {
        setPasswordVisible(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const onVerifyIdentity = (event) => {
        handleVerifyPassword(event, () => {
            setIsDeleteModalVisible(false);
            setIsFinalConfirmVisible(true);
        });
    };

    const handlePermanentDelete = async () => {
        await handleDeleteUserAccount();
        setIsFinalConfirmVisible(false);
    };

    const handleThemeChange = async (theme) => {
        await updateTheme(theme);
        showToast({
            type: 'success',
            title: t("Theme Updated"),
            message: t('App theme changed to {theme} mode', { theme: t(theme) }),
        });
    };

    const handleLanguageChange = async (language) => {
        if (language === appLanguage) {
            setIsLanguagePickerVisible(false);
            return;
        }

        try {
            await updateLanguage(language);
            setIsLanguagePickerVisible(false);
            showToast({
                type: 'success',
                title: t("Language Preference Updated"),
                message: t('Your preferred language is now {language}.', { language }),
            });
        } catch (error) {
            showToast({
                type: 'error',
                title: t("Language Preference Not Saved"),
                message: t("Please try selecting your language again."),
            });
        }
    };

    const handleAppLockChange = async (enabled) => {
        const biometricStatus = await checkBiometricAvailability();
        if (!biometricStatus.available) {
            showToast({
                type: 'error',
                title: t("Security Not Set"),
                message: t("Set a PIN, pattern, password, fingerprint, or face unlock on your phone first."),
            });
            return;
        }

        const authResult = await triggerSystemAuth();
        if (!authResult.success) {
            if (authResult.error !== 'cancelled') {
                showToast({
                    type: 'error',
                    title: t("Authentication Failed"),
                    message: t("Unable to authenticate. Please try again."),
                });
            }
            return;
        }

        try {
            await updateAppLock(enabled);
            setIsAppUnlocked(true);
            showToast({
                type: 'success',
                title: t("App Lock Updated"),
                message: enabled ? t("App lock is now enabled.") : t("App lock is now disabled."),
            });
        } catch (error) {
            showToast({
                type: 'error',
                title: t("App Lock Not Saved"),
                message: t("Please try changing app lock again."),
            });
        }
    };

    return (
        <View style={styles.container}>
            <DeleteAccountModal
                visible={isDeleteModalVisible}
                onDismiss={() => setIsDeleteModalVisible(false)}
                onConfirm={(event) => onVerifyIdentity(event)}
                loading={loading}
                styles={styles}
            />
            <FinalDeleteConfirmationModal
                visible={isFinalConfirmVisible}
                onDismiss={() => setIsFinalConfirmVisible(false)}
                onConfirm={handlePermanentDelete}
                loading={loading}
            />
            <Modal
                animationType="fade"
                transparent
                visible={isLanguagePickerVisible}
                onRequestClose={() => setIsLanguagePickerVisible(false)}
            >
                <View style={styles.languageModalOverlay}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t("Close language selection")}
                        onPress={() => setIsLanguagePickerVisible(false)}
                        style={styles.languageModalBackdrop}
                    />
                    <View style={styles.languageModalCard}>
                        <Text style={styles.languageModalTitle}>{t("Choose Language")}</Text>
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {LANGUAGES.map(language => (
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: appLanguage === language }}
                                    key={language}
                                    onPress={() => handleLanguageChange(language)}
                                    style={styles.languageOption}
                                >
                                    <Text style={styles.languageOptionLabel}>{language}</Text>
                                    {appLanguage === language && (
                                        <Icon source="check-circle" size={20} color="#7C3AED" />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            <View style={styles.header}>
                <IconButton
                    icon="arrow-left"
                    size={20}
                    color="#fff"
                    onPress={() => navigation.goBack()}
                    iconColor={appTheme === "Dark" ? "#fff" : "#000"}
                />
                <View>
                    <Text style={styles.headerTitle}>{t("General Settings")}</Text>
                    <Text style={styles.headerSubtitle}>{t("Manage your account settings")}</Text>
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
                    {/* Appearance Settings Section */}
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleContainer}>
                            <Icon source="circle" size={10} color="#7C3AED" />
                            <Text style={styles.sectionTitle}>{t("Appearance Settings")}</Text>
                        </View>
                        <View style={styles.infoItem}>
                            <View style={styles.appearanceContainer}>
                                <Icon source="palette-outline" size={40} color="#7C3AED" />
                                <View style={styles.securityTextContainer}>
                                    <Text style={styles.securityLabel}>{t("Theme & Display")}</Text>
                                    <Text style={styles.securityDescription}>{t("Customize your app appearance and theme preferences")}</Text>
                                </View>
                            </View>
                            
                            <View style={styles.themeOptionContainer}>
                                <TouchableOpacity
                                    onPress={() => handleThemeChange('Dark')}
                                    style={[
                                        styles.themeOption,
                                        appTheme === 'Dark' && { borderColor: '#7C3AED', borderWidth: 2 }
                                    ]}
                                >
                                    <View style={[styles.themePreview, { backgroundColor: '#1a1f26' }]} />
                                    <Text style={styles.themeLabel}>{t("Dark Mode")}</Text>
                                    {appTheme === 'Dark' && (
                                        <Icon source="check-circle" size={16} color="#7C3AED" style={{ position: 'absolute', top: 8, right: 8 }} />
                                    )}
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => handleThemeChange('Light')}
                                    style={[
                                        styles.themeOption,
                                        appTheme === 'Light' && { borderColor: '#7C3AED', borderWidth: 2 }
                                    ]}
                                >
                                    <View style={[styles.themePreview, { backgroundColor: '#f5f5f5' }]} />
                                    <Text style={styles.themeLabel}>{t("Light Mode")}</Text>
                                    {appTheme === 'Light' && (
                                        <Icon source="check-circle" size={16} color="#7C3AED" style={{ position: 'absolute', top: 8, right: 8 }} />
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    {/* Language Settings Section */}
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleContainer}>
                            <Icon source="circle" size={10} color="#7C3AED" />
                            <Text style={styles.sectionTitle}>{t("Language Settings")}</Text>
                        </View>
                        <View style={styles.infoItem}>
                            <View style={styles.appearanceContainer}>
                                <Icon source="translate" size={40} color="#7C3AED" />
                                <View style={styles.securityTextContainer}>
                                    <Text style={styles.securityLabel}>{t("Preferred Language")}</Text>
                                    <Text style={styles.securityDescription}>{t("Choose your preferred language")}</Text>
                                </View>
                            </View>
                            <TouchableOpacity
                                accessibilityRole="button"
                                accessibilityLabel={t('Preferred language, {language}', { language: appLanguage })}
                                onPress={() => setIsLanguagePickerVisible(true)}
                                style={styles.languagePickerButton}
                            >
                                <Text style={styles.languagePickerLabel}>{appLanguage}</Text>
                                <Icon source="chevron-down" size={24} color={appTheme === 'Dark' ? '#fff' : '#1a1f26'} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Security Settings Section */}
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleContainer}>
                            <Icon source="circle" size={10} color="#1B7EDA" />
                            <Text style={styles.sectionTitle}>{t("Security Settings")}</Text>
                        </View>
                        <View style={styles.infoItem}>
                            <View style={styles.securityContainer}>
                                <Icon source="shield-lock" size={40} color="#EE4242" />
                                <View style={styles.securityTextContainer}>
                                    <Text style={styles.securityLabel}>{t("Password Settings")}</Text>
                                    <Text style={styles.securityDescription}>{t("Manage your password and security preferences")}</Text>
                                </View>
                            </View>
                            <Button
                                icon={showForm ? "lock-off" : "lock-reset"}
                                children={showForm ? t('Cancel Change Password') : t('Change Password')}
                                mode="contained-tonal"
                                style={[styles.button, { backgroundColor: showForm ? '#EE4242' : '#1E90FF' }]}
                                labelStyle={styles.buttonLabelStyle}
                                onPress={() => setShowForm(!showForm)}
                            />
                            {showForm && (
                                <>
                                    <Divider style={styles.divider} />
                                    <Text style={styles.label}>{t("New Password")}</Text>
                                    <PaperInput
                                        left={<PaperInput.Icon icon="lock-outline" color="#26A69A" size={20} />}
                                        right={
                                            <PaperInput.Icon
                                                icon={passwordVisible.newPass ? "eye-outline" : "eye-off-outline"}
                                                color="#aaa"
                                                size={20}
                                                onPress={() => togglePasswordVisibility('newPass')}
                                            />
                                        }
                                        style={[styles.inputField, { backgroundColor: "#202D26", borderColor: "#26A69A" }]}
                                        textColor='#fff'
                                        placeholder={t("New Password")}
                                        placeholderTextColor="#aaa"
                                        value={userPasswordUpdate?.new_password || ''}
                                        keyboardType="default"
                                        onChangeText={(text) => handleChange("new_password")(text)}
                                        underlineColor="transparent"
                                        activeUnderlineColor="transparent"
                                        cursorColor='#fff'
                                        secureTextEntry={!passwordVisible.newPass}
                                    />
                                    <Text style={[styles.label, { marginTop: 10 }]}>{t("Confirm New Password")}</Text>
                                    <PaperInput
                                        left={<PaperInput.Icon icon="lock-outline" color="#1E88E5" size={20} />}
                                        right={
                                            <PaperInput.Icon
                                                icon={passwordVisible.confirm ? "eye-outline" : "eye-off-outline"}
                                                color="#aaa"
                                                size={20}
                                                onPress={() => togglePasswordVisibility('confirm')}
                                            />
                                        }
                                        style={[styles.inputField, { backgroundColor: "#1D2C2D", borderColor: "#1E88E5" }]}
                                        textColor='#fff'
                                        placeholder={t("Confirm New Password")}
                                        placeholderTextColor="#aaa"
                                        value={userPasswordUpdate?.confirm_password || ''}
                                        keyboardType="default"
                                        onChangeText={(text) => handleChange("confirm_password")(text)}
                                        underlineColor="transparent"
                                        activeUnderlineColor="transparent"
                                        cursorColor='#fff'
                                        secureTextEntry={!passwordVisible.confirm}
                                    />
                                    <Button
                                        icon={!loading ? "lock-check" : undefined}
                                        mode="contained-tonal"
                                        style={[styles.button, { backgroundColor: '#0EB57F' }]}
                                        labelStyle={styles.buttonLabelStyle}
                                        onPress={(event) => handleUpdateUserPassword(event, setShowForm)}
                                    >
                                        {loading ? <ActivityIndicator size="small" color="#fff" /> : "Update Password"}
                                    </Button>
                                </>
                            )}
                            <Divider style={[styles.divider, { marginTop: 14, marginBottom: 10 }]} />
                            <View style={styles.appLockRow}>
                                <View style={styles.appLockTextContainer}>
                                    <Text style={styles.appLockLabel}>{t("App Lock")}</Text>
                                    <Text style={styles.securityDescription}>
                                        {appLockEnabled ? t("App lock is on") : t("App lock is off")}
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    accessibilityRole="switch"
                                    accessibilityLabel={t("App Lock")}
                                    accessibilityState={{ checked: appLockEnabled }}
                                    activeOpacity={0.8}
                                    onPress={() => handleAppLockChange(!appLockEnabled)}
                                    style={[
                                        styles.appLockSwitch,
                                        appLockEnabled
                                            ? styles.appLockSwitchOn
                                            : styles.appLockSwitchOff,
                                    ]}
                                >
                                    <View
                                        style={[
                                            styles.appLockSwitchThumb,
                                            appLockEnabled
                                                ? styles.appLockSwitchThumbOn
                                                : styles.appLockSwitchThumbOff,
                                        ]}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    {/* Danger Zone Section */}
                    <View style={[styles.sectionHeader, {marginBottom: 0}]}>
                        <View style={styles.sectionTitleContainer}>
                            <Icon source="circle" size={10} color="#FF5252" />
                            <Text style={styles.sectionTitle}>{t("Danger Zone")}</Text>
                        </View>
                        <View style={styles.infoItem}>
                            {/* Header with Icon, Title, and Subtitle */}
                            <View style={styles.dangerContainer}>
                                <Icon source="alert-octagon" size={40} color="#FF5252" />
                                <View style={styles.securityTextContainer}>
                                    <Text style={styles.securityLabel}>{t("Account Deletion")}</Text>
                                    <Text style={styles.securityDescription}>{t("Permanently remove your account and data")}</Text>
                                </View>
                            </View>

                            {/* Toggle Button */}
                            <Button
                                icon={showDangerZone ? "chevron-up" : "alert-remove-outline"}
                                children={showDangerZone ? t('Cancel Deletion') : t('Delete Account')}
                                mode="contained-tonal"
                                style={[styles.button, { backgroundColor: showDangerZone ? '#444' : 'rgba(255, 82, 82, 0.15)' }]}
                                labelStyle={[styles.buttonLabelStyle, { color: '#FF5252' }]}
                                onPress={() => setShowDangerZone(!showDangerZone)}
                            />

                            {/* Expandable Content */}
                            {showDangerZone && (
                                <View style={styles.dangerFormContent}>
                                    <Divider style={[styles.divider, { backgroundColor: 'rgba(255, 82, 82, 0.2)' }]} />

                                    <View>
                                        <Text style={[styles.label, { color: '#FF8A80', fontWeight: '700', marginBottom: 5 }]}>{t("Warning: This is permanent")}</Text>
                                        <Text style={[styles.securityDescription, { color: '#B0BEC5' }]}>{t("• All visitor entry records will be deleted.")}{"\n"}{t("• Your profile and settings will be removed.")}{"\n"}{t("• This action cannot be reversed.")}</Text>
                                    </View>

                                    <Button
                                        icon="trash-can-outline"
                                        mode="contained"
                                        onPress={() => setIsDeleteModalVisible(true)}
                                        style={[styles.button, { backgroundColor: '#EE4242' }]}
                                        labelStyle={styles.buttonLabelStyle}
                                    >{t("Delete Permanent")}</Button>
                                </View>
                            )}
                        </View>
                    </View>
                </AnimatedScreen>
            </ScrollView>
        </View>
    )
}