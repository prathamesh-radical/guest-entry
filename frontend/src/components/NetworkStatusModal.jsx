import React, {useContext, useEffect, useState} from 'react';
import {Modal, Pressable, StyleSheet, Text, View} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {MyContext} from '../context/ContextProvider';
import useTranslation from "../hooks/useTranslation.js";


const isNetworkUnavailable = state =>
  state.isConnected === false || state.isInternetReachable === false;

export default function NetworkStatusModal() {
  const t = useTranslation();
  const {appTheme} = useContext(MyContext);
  const [isOffline, setIsOffline] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const styles = getStyles(appTheme);

  useEffect(() => {
    const updateConnection = state => {
      const unavailable = isNetworkUnavailable(state);
      setIsOffline(unavailable);
      if (!unavailable) {
        setIsDismissed(false);
      }
    };

    const unsubscribe = NetInfo.addEventListener(updateConnection);
    NetInfo.fetch()
      .then(updateConnection)
      .catch(error => {
        throw new Error('Failed to check network connectivity: ' + error.message);
      });

    return unsubscribe;
  }, []);

  const retryConnection = async () => {
    try {
      const state = await NetInfo.fetch();
      const unavailable = isNetworkUnavailable(state);
      setIsOffline(unavailable);
      if (!unavailable) {
        setIsDismissed(false);
      }
    } catch (error) {
      throw new Error('Failed to retry network connectivity check: ' + error.message);
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      statusBarTranslucent
      visible={isOffline && !isDismissed}
      onRequestClose={() => setIsDismissed(true)}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Icon name="wifi-off" size={32} color="#7C3AED" />
          </View>
          <Text style={styles.title}>{t("You're offline")}</Text>
          <Text style={styles.message}>{t("We can't connect to the internet right now. Check your connection and try again.")}</Text>
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setIsDismissed(true)}
              style={styles.secondaryButton}>
              <Text style={styles.secondaryLabel}>{t("Not now")}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={retryConnection}
              style={styles.primaryButton}>
              <Text style={styles.primaryLabel}>{t("Try again")}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const getStyles = (theme = 'Dark') => {
  const colors =
    theme === 'Light'
      ? {
          background: '#FFFFFF',
          text: '#1A1F26',
          subtitle: '#666666',
          border: '#E5E7EB',
          secondaryBackground: '#F3F4F6',
          secondaryText: '#374151',
        }
      : {
          background: '#1C222A',
          text: '#FFFFFF',
          subtitle: '#A0A7B2',
          border: '#303841',
          secondaryBackground: '#303841',
          secondaryText: '#E5E7EB',
        };

  return StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
      backgroundColor: 'rgba(0, 0, 0, 0.58)',
    },
    card: {
      width: '100%',
      maxWidth: 420,
      alignItems: 'center',
      padding: 24,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      elevation: 8,
      shadowColor: '#000000',
      shadowOffset: {width: 0, height: 6},
      shadowOpacity: 0.2,
      shadowRadius: 16,
    },
    iconCircle: {
      width: 64,
      height: 64,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
      borderRadius: 32,
      backgroundColor: 'rgba(124, 58, 237, 0.12)',
    },
    title: {
      color: colors.text,
      fontSize: 21,
      fontWeight: '700',
      textAlign: 'center',
    },
    message: {
      marginTop: 8,
      marginBottom: 24,
      color: colors.subtitle,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
    },
    actions: {
      flexDirection: 'row',
      width: '100%',
      gap: 12,
    },
    secondaryButton: {
      flex: 1,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
      backgroundColor: colors.secondaryBackground,
    },
    secondaryLabel: {
      color: colors.secondaryText,
      fontSize: 15,
      fontWeight: '600',
    },
    primaryButton: {
      flex: 1,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
      backgroundColor: '#7C3AED',
    },
    primaryLabel: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '600',
    },
  });
};
