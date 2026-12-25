import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import React, { useCallback, useContext, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  RefreshControl,
  Dimensions,
  Modal,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import useFunctions from '../hooks/useFunctions';
import { Styles } from '../styles/Registration';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { ActivityIndicator, Button, Icon } from 'react-native-paper';
import { MyContext } from '../context/ContextProvider';
import LinearGradient from 'react-native-linear-gradient';
import EmailInput, {
  ConfirmPasswordInput,
  NameInput,
  NumberInput,
  PasswordInput,
} from '../ui/InputFields';
import LoadingScreen from './LoadingScreen';
import { countryData } from '../data/countryData';
import { BACKEND_URL } from '../utils/constants';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import useTranslation from "../hooks/useTranslation.js";


export default function Registration() {
  const t = useTranslation();
  const {
    registerFormData: formData,
    loading,
    handleChange,
    refreshing,
    onRefresh,
    orientation,
    setGradientColor,
    showToast,
  } = useContext(MyContext);

  const [selectedCountry, setSelectedCountry] = useState(
    formData.country || 'United States',
  );
  const [pickerVisible, setPickerVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSentTo, setOtpSentTo] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [avatarUri, setAvatarUri] = useState(formData.profile_url || null);

  const { Wrapper, handleUserRegister } = useFunctions();
  const navigation = useNavigation();
  const route = useRoute();
  const { height, width } = Dimensions.get('window');
  const isPortrait = orientation === 'portrait';
  const styles = Styles({ width, height, isPortrait });
  const normalizedEmail = (formData.email || '').trim().toLowerCase();
  const isEmailVerified =
    Boolean(normalizedEmail) && verifiedEmail === normalizedEmail;
  const isOtpSent = Boolean(normalizedEmail) && otpSentTo === normalizedEmail;

  const handleEmailChange = text => {
    handleChange('email')(text);
    setOtp('');
    setOtpSentTo('');
    setVerifiedEmail('');
  };

  const requestEmailOtp = async () => {
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(normalizedEmail)) {
      showToast({
        type: 'error',
        title: t("Invalid email"),
        message: t("Please enter a valid email address."),
      });
      return;
    }

    setSendingOtp(true);
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/auth/send-registration-otp`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: normalizedEmail,
            first_name: formData.first_name,
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Could not send verification code.');
      }

      setOtp('');
      setOtpSentTo(normalizedEmail);
      setVerifiedEmail('');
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
      setSendingOtp(false);
    }
  };

  const verifyEmailOtp = async () => {
    if (!/^\d{6}$/.test(otp.trim())) {
      showToast({
        type: 'error',
        title: t("Invalid code"),
        message: t("Enter the 6-digit code sent to your email."),
      });
      return;
    }

    setVerifyingOtp(true);
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/auth/verify-registration-otp`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: normalizedEmail, otp: otp.trim() }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Could not verify email.');
      }

      setVerifiedEmail(normalizedEmail);
      setOtp('');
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
      setVerifyingOtp(false);
    }
  };

  const handleRegistrationSubmit = event => {
    if (!isEmailVerified) {
      showToast({
        type: 'error',
        title: t("Email verification required"),
        message:
          t("Verify your email address using the OTP before creating your account."),
      });
      return;
    }

    handleUserRegister(event);
  };

  useFocusEffect(
    useCallback(() => {
      Wrapper(route);
      setGradientColor(['#E53B35', '#E95233']);
      const initCountry = formData.country || selectedCountry;
      const initCode = countryData[initCountry]?.phoneCode || '+1';
      handleChange('country')(initCountry);
      handleChange('country_code')(initCode);
      return;
    }, []),
  );

  const sortedCountries = Object.keys(countryData).sort();

  const filteredCountries = sortedCountries.filter(c =>
    c.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (countryData[c]?.phoneCode || '').includes(searchQuery),
  );

  const handleCountrySelect = value => {
    setSelectedCountry(value);
    const code = countryData[value]?.phoneCode || '';
    handleChange('country')(value);
    handleChange('country_code')(code);
    setPickerVisible(false);
    setSearchQuery('');
  };

  const handleAvatarPick = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        quality: 0.8,
      });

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

      const profileUrl = `file://${localPath}`;
      setAvatarUri(profileUrl);
      handleChange('profile_url')(profileUrl);
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Could not save profile photo"),
        message: error.message,
      });
    }
  };

  const removeAvatar = () => {
    setAvatarUri(null);
    handleChange('profile_url')(null);
  };

  if (loading) return <LoadingScreen />;

  return (
    <LinearGradient
      colors={['#E53B35', '#F7A526']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}>
      <AnimatedScreen style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#E53B35']}
            />
          }>
          <View style={styles.iconContainer}>
            <Icon source="shield-outline" size={35} color="#fff" />
          </View>
          <Text style={styles.heading}>{t("Join SecureAccess")}</Text>
          <Text style={styles.subHead}>{t("Create your security dashboard")}</Text>
          <View style={styles.formContainer}>
            <View style={styles.avatarField}>
              <Text style={styles.label}>{t("Profile Photo")}</Text>
              <TouchableOpacity
                style={styles.avatarPicker}
                onPress={handleAvatarPick}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={t("Upload profile photo")}>
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Icon source="account" size={42} color="#C8C3BD" />
                  </View>
                )}
                <View style={styles.avatarCameraBadge}>
                  <Icon source="camera" size={17} color="#fff" />
                </View>
              </TouchableOpacity>
              <Text style={styles.avatarHelpText}>
                {avatarUri ? t("Tap to change photo") : t("Tap to upload a photo")}
              </Text>
              {avatarUri && (
                <TouchableOpacity
                  onPress={removeAvatar}
                  accessibilityRole="button"
                  accessibilityLabel={t("Remove profile photo")}>
                  <Text style={styles.avatarRemoveText}>{t("Remove photo")}</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Name Row */}
            <View style={styles.nameContainer}>
              <View style={styles.nameFieldContainer}>
                <Text style={styles.label}>{t("First Name *")}</Text>
                <NameInput
                  styles={[styles.inputField, { marginBottom: 10 }]}
                  value={formData.first_name}
                  placeholder={t("John")}
                  onChangeText={text => handleChange('first_name')(text)}
                />
              </View>
              <View style={styles.nameFieldContainer}>
                <Text style={styles.label}>{t("Last Name *")}</Text>
                <NameInput
                  styles={[styles.inputField, { marginBottom: 10 }]}
                  value={formData.last_name}
                  placeholder={t("Doe")}
                  onChangeText={text => handleChange('last_name')(text)}
                />
              </View>
            </View>

            {/* Email */}
            <Text style={styles.label}>{t("Email Address *")}</Text>
            <View style={styles.emailRow}>
              <EmailInput
                placeholder={t("john@example.com")}
                styles={[styles.inputField, styles.emailInput]}
                contentStyles={styles.inputFieldContent}
                value={formData.email}
                onChangeText={handleEmailChange}
              />
              {isEmailVerified && (
                <View style={styles.verifyIcon}>
                  <Icon source="check-circle-outline" size={20} color="#00C850" />
                </View>
              )}
              {formData.email && !isEmailVerified && (
                <Button
                  mode="contained"
                  compact
                  style={styles.verifyButton}
                  labelStyle={styles.verifyButtonLabel}
                  onPress={requestEmailOtp}
                  loading={sendingOtp}
                  disabled={sendingOtp || verifyingOtp}>
                  {isOtpSent ? 'Resend' : 'Verify'}
                </Button>
              )}
            </View>
            {isOtpSent && !isEmailVerified && (
              <View style={styles.otpRow}>
                <TextInput
                  style={[styles.inputField, styles.otpInput]}
                  placeholder={t("Enter 6-digit OTP")}
                  placeholderTextColor="#A89B94"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOtp}
                />
                <Button
                  mode="contained"
                  compact
                  style={styles.verifyButton}
                  labelStyle={styles.verifyButtonLabel}
                  onPress={verifyEmailOtp}
                  loading={verifyingOtp}
                  disabled={verifyingOtp || sendingOtp}>{t("Confirm")}</Button>
              </View>
            )}

            {/* Phone Number */}
            <Text style={styles.label}>{t("Phone Number *")}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <NumberInput
                placeholder={t("1234567890")}
                styles={[styles.inputField, { flex: 1, marginLeft: 0 }]}
                contentStyles={styles.inputFieldContent}
                value={formData.phone_no}
                onChangeText={text => handleChange('phone_no')(text)}
              />
            </View>

            {/* Country Picker */}
            <Text style={styles.label}>{t("Country *")}</Text>
            <TouchableOpacity
              style={styles.countryPickerButton}
              onPress={() => setPickerVisible(true)}
              activeOpacity={0.8}>
              <Text style={styles.countryPickerText}>
                {countryData[selectedCountry]?.phoneCode || ''}{' '}
                {selectedCountry}
              </Text>
              <Icon source="chevron-down" size={20} color="#EAEBEC" />
            </TouchableOpacity>

            {/* Country Search Modal */}
            <Modal
              visible={pickerVisible}
              transparent
              animationType="slide"
              onRequestClose={() => {
                setPickerVisible(false);
                setSearchQuery('');
              }}>
              <KeyboardAvoidingView
                style={styles.modalOverlay}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <TouchableOpacity
                  style={styles.modalBackdrop}
                  activeOpacity={1}
                  onPress={() => {
                    setPickerVisible(false);
                    setSearchQuery('');
                  }}
                />
                <View style={styles.modalContainer}>
                  {/* Modal Header */}
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>{t("Select Country")}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        setPickerVisible(false);
                        setSearchQuery('');
                      }}
                      style={styles.modalCloseBtn}>
                      <Icon source="close" size={22} color="#EAEBEC" />
                    </TouchableOpacity>
                  </View>

                  {/* Search Input */}
                  <View style={styles.searchContainer}>
                    <Icon source="magnify" size={20} color="#C8C3BD" />
                    <TextInput
                      style={styles.searchInput}
                      placeholder={t("Search country or code...")}
                      placeholderTextColor="#7A6F69"
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                      autoFocus
                      clearButtonMode="while-editing"
                    />
                    {searchQuery.length > 0 && (
                      <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <Icon source="close-circle" size={18} color="#C8C3BD" />
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Country List */}
                  {filteredCountries.length === 0 ? (
                    <View style={styles.emptyState}>
                      <Icon source="earth-off" size={36} color="#61524D" />
                      <Text style={styles.emptyText}>{t("No countries found")}</Text>
                    </View>
                  ) : (
                    <FlatList
                      data={filteredCountries}
                      keyExtractor={item => item}
                      keyboardShouldPersistTaps="handled"
                      showsVerticalScrollIndicator={false}
                      renderItem={({ item }) => {
                        const isSelected = item === selectedCountry;
                        return (
                          <TouchableOpacity
                            style={[
                              styles.countryItem,
                              isSelected && styles.countryItemSelected,
                            ]}
                            onPress={() => handleCountrySelect(item)}
                            activeOpacity={0.7}>
                            <Text style={styles.countryCode}>
                              {countryData[item]?.phoneCode || ''}
                            </Text>
                            <Text
                              style={[
                                styles.countryName,
                                isSelected && styles.countryNameSelected,
                              ]}>
                              {item}
                            </Text>
                            {isSelected && (
                              <Icon source="check" size={18} color="#F7A526" />
                            )}
                          </TouchableOpacity>
                        );
                      }}
                    />
                  )}
                </View>
              </KeyboardAvoidingView>
            </Modal>

            {/* Password */}
            <Text style={[styles.label, { marginTop: 0 }]}>{t("Create Password *")}</Text>
            <PasswordInput
              styles={styles.inputField}
              contentStyles={styles.inputFieldContent}
              value={formData.password}
              onChangeText={text => handleChange('password')(text)}
            />

            {/* Confirm Password */}
            <Text style={[styles.label, { marginTop: 0 }]}>{t("Confirm Password *")}</Text>
            <ConfirmPasswordInput
              styles={styles.inputField}
              contentStyles={styles.inputFieldContent}
              value={formData.confirm_password}
              onChangeText={text => handleChange('confirm_password')(text)}
            />

            <Button
              children={t("Create Account")}
              icon="shield-outline"
              mode="contained-tonal"
              style={styles.button}
              labelStyle={styles.buttonLabelStyle}
              onPress={handleRegistrationSubmit}
            />
            <Text style={styles.text}>{t("Already have an account?")}{'  '}
              <Text
                style={styles.linkText}
                onPress={() => navigation.navigate('Login')}>{t("Sign In")}</Text>
            </Text>
          </View>
        </ScrollView>
      </AnimatedScreen>
    </LinearGradient>
  );
}