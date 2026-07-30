import { View, Text, Dimensions, ScrollView, RefreshControl, TouchableOpacity } from 'react-native'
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

export default function Settings() {
    const {
        loading, refreshKey, refreshing, onRefresh, orientation, setGradientColor, userPasswordUpdate, handleChange, appTheme, updateTheme, showToast
    } = useContext(MyContext);
    const { Wrapper, handleUpdateUserPassword, handleVerifyPassword, handleDeleteUserAccount } = useFunctions();
    const route = useRoute();
    const navigation = useNavigation();

    const [passwordVisible, setPasswordVisible] = useState({ current: false, newPass: false, confirm: false });
    const [showForm, setShowForm] = useState(false);
    const [showDangerZone, setShowDangerZone] = useState(false);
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
            title: 'Theme Updated',
            message: `App theme changed to ${theme} mode`,
        });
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

            <View style={styles.header}>
                <IconButton
                    icon="arrow-left"
                    size={20}
                    color="#fff"
                    onPress={() => navigation.goBack()}
                    iconColor={appTheme === "Dark" ? "#fff" : "#000"}
                />
                <View>
                    <Text style={styles.headerTitle}>General Settings</Text>
                    <Text style={styles.headerSubtitle}>Manage your account settings</Text>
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
                            <Text style={styles.sectionTitle}>Appearance Settings</Text>
                        </View>
                        <View style={styles.infoItem}>
                            <View style={styles.appearanceContainer}>
                                <Icon source="palette-outline" size={40} color="#7C3AED" />
                                <View style={styles.securityTextContainer}>
                                    <Text style={styles.securityLabel}>Theme & Display</Text>
                                    <Text style={styles.securityDescription}>Customize your app appearance and theme preferences</Text>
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
                                    <Text style={styles.themeLabel}>Dark Mode</Text>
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
                                    <Text style={styles.themeLabel}>Light Mode</Text>
                                    {appTheme === 'Light' && (
                                        <Icon source="check-circle" size={16} color="#7C3AED" style={{ position: 'absolute', top: 8, right: 8 }} />
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    {/* Security Settings Section */}
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleContainer}>
                            <Icon source="circle" size={10} color="#1B7EDA" />
                            <Text style={styles.sectionTitle}>Security Settings</Text>
                        </View>
                        <View style={styles.infoItem}>
                            <View style={styles.securityContainer}>
                                <Icon source="shield-lock" size={40} color="#EE4242" />
                                <View style={styles.securityTextContainer}>
                                    <Text style={styles.securityLabel}>Password Settings</Text>
                                    <Text style={styles.securityDescription}>Manage your password and security preferences</Text>
                                </View>
                            </View>
                            <Button
                                icon={showForm ? "lock-off" : "lock-reset"}
                                children={showForm ? "Cancel Change Password" : "Change Password"}
                                mode="contained-tonal"
                                style={[styles.button, { backgroundColor: showForm ? '#EE4242' : '#1E90FF' }]}
                                labelStyle={styles.buttonLabelStyle}
                                onPress={() => setShowForm(!showForm)}
                            />
                            {showForm && (
                                <>
                                    <Divider style={styles.divider} />
                                    <Text style={styles.label}>New Password</Text>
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
                                        placeholder="New Password"
                                        placeholderTextColor="#aaa"
                                        value={userPasswordUpdate?.new_password || ''}
                                        keyboardType="default"
                                        onChangeText={(text) => handleChange("new_password")(text)}
                                        underlineColor="transparent"
                                        activeUnderlineColor="transparent"
                                        cursorColor='#fff'
                                        secureTextEntry={!passwordVisible.newPass}
                                    />
                                    <Text style={[styles.label, { marginTop: 10 }]}>Confirm New Password</Text>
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
                                        placeholder="Confirm New Password"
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
                        </View>
                    </View>

                    {/* Danger Zone Section */}
                    <View style={[styles.sectionHeader, {marginBottom: 0}]}>
                        <View style={styles.sectionTitleContainer}>
                            <Icon source="circle" size={10} color="#FF5252" />
                            <Text style={styles.sectionTitle}>Danger Zone</Text>
                        </View>
                        <View style={styles.infoItem}>
                            {/* Header with Icon, Title, and Subtitle */}
                            <View style={styles.dangerContainer}>
                                <Icon source="alert-octagon" size={40} color="#FF5252" />
                                <View style={styles.securityTextContainer}>
                                    <Text style={styles.securityLabel}>Account Deletion</Text>
                                    <Text style={styles.securityDescription}>
                                        Permanently remove your account and data
                                    </Text>
                                </View>
                            </View>

                            {/* Toggle Button */}
                            <Button
                                icon={showDangerZone ? "chevron-up" : "alert-remove-outline"}
                                children={showDangerZone ? "Cancel Deletion" : "Delete Account"}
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
                                        <Text style={[styles.label, { color: '#FF8A80', fontWeight: '700', marginBottom: 5 }]}>
                                            Warning: This is permanent
                                        </Text>
                                        <Text style={[styles.securityDescription, { color: '#B0BEC5' }]}>
                                            • All visitor entry records will be deleted.{"\n"}
                                            • Your profile and settings will be removed.{"\n"}
                                            • This action cannot be reversed.
                                        </Text>
                                    </View>

                                    <Button
                                        icon="trash-can-outline"
                                        mode="contained"
                                        onPress={() => setIsDeleteModalVisible(true)}
                                        style={[styles.button, { backgroundColor: '#EE4242' }]}
                                        labelStyle={styles.buttonLabelStyle}
                                    >
                                        Delete Permanent
                                    </Button>
                                </View>
                            )}
                        </View>
                    </View>
                </AnimatedScreen>
            </ScrollView>
        </View>
    )
}