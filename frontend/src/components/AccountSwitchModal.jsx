import React, { useContext, useEffect, useState } from 'react';
import {
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Avatar, Divider, Icon } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { getAccountSessions, saveAccountSessions } from '../utils/accountSessions';
import { MyContext } from '../context/ContextProvider';

export default function AccountSwitchModal({ visible, onDismiss, appTheme = 'Dark', onSwitched }) {
  const navigation = useNavigation();
  const { triggerDataRefresh, userData } = useContext(MyContext);
  const [sessions, setSessions] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const { width } = Dimensions.get('window');

  useEffect(() => {
    if (!visible) return;

    const loadSessions = async () => {
      const [savedSessions, id, token] = await Promise.all([
        getAccountSessions(),
        AsyncStorage.getItem('id'),
        AsyncStorage.getItem('token'),
      ]);
      setActiveId(id);

      let sessionsForDisplay = savedSessions;
      if (id && token) {
        const profile = userData?.[0];
        const activeSession = {
          id: String(id),
          token,
          email: profile?.email || '',
          name: [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') ||
            savedSessions.find(session => String(session.id) === String(id))?.name ||
            'Guest Entry account',
          profileUrl: profile?.profile_url ||
            savedSessions.find(session => String(session.id) === String(id))?.profileUrl ||
            null,
        };

        const withoutActive = savedSessions.filter(session => String(session.id) !== String(id));
        sessionsForDisplay = await saveAccountSessions([activeSession, ...withoutActive]);
      }

      setSessions(sessionsForDisplay);
    };

    loadSessions();
  }, [visible, userData]);

  const switchAccount = async (account) => {
    await AsyncStorage.setItem('token', account.token);
    await AsyncStorage.setItem('id', String(account.id));
    setActiveId(String(account.id));
    triggerDataRefresh();
    onDismiss();
    onSwitched?.();
  };

  const isDark = appTheme === 'Dark';
  const colors = {
    overlay: 'rgba(0, 0, 0, 0.55)',
    card: isDark ? '#1E242B' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#1A1F26',
    subText: isDark ? '#A7AFBD' : '#667085',
    border: isDark ? '#343B45' : '#E6E8EC',
    selected: isDark ? '#172638' : '#EEF6FF',
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <TouchableWithoutFeedback onPress={onDismiss}>
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <TouchableWithoutFeedback>
            <View style={[styles.card, { width: Math.min(width - 32, 380), backgroundColor: colors.card }]}>
              <View style={styles.header}>
                <View>
                  <Text style={[styles.title, { color: colors.text }]}>Switch account</Text>
                  <Text style={[styles.subtitle, { color: colors.subText }]}>Choose an account</Text>
                </View>
                <TouchableOpacity
                  onPress={onDismiss}
                  style={[styles.closeButton, { backgroundColor: isDark ? '#2B323C' : '#F1F3F5' }]}
                >
                  <Icon source="close" size={18} color={colors.text} />
                </TouchableOpacity>
              </View>

              <Divider style={{ backgroundColor: colors.border }} />

              {sessions.map(account => {
                const selected = String(account.id) === activeId;
                const name = account.name || account.email || 'Guest Entry account';
                const initials = name
                  .split(' ')
                  .map(part => part[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <TouchableOpacity
                    key={String(account.id)}
                    style={[
                      styles.accountRow,
                      selected && { backgroundColor: colors.selected, borderColor: '#1B7EDA' },
                      { borderColor: colors.border },
                    ]}
                    onPress={() => !selected && switchAccount(account)}
                    disabled={selected}
                  >
                    {account.profileUrl ? (
                      <Avatar.Image size={44} source={{ uri: account.profileUrl }} />
                    ) : (
                      <Avatar.Text
                        size={44}
                        label={initials}
                        style={{ backgroundColor: selected ? '#1B7EDA' : '#607D8B' }}
                      />
                    )}
                    <View style={styles.accountText}>
                      <Text numberOfLines={1} style={[styles.accountName, { color: colors.text }]}>{name}</Text>
                      <Text numberOfLines={1} style={[styles.accountEmail, { color: colors.subText }]}>
                        {selected ? 'Active account' : account.email || `Account ${account.id}`}
                      </Text>
                    </View>
                    {selected && <Icon source="check-circle" size={22} color="#35A375" />}
                  </TouchableOpacity>
                );
              })}

              {sessions.length < 2 && (
                <TouchableOpacity
                  style={[styles.addRow, { borderColor: colors.border }]}
                  onPress={() => {
                    onDismiss();
                    navigation.navigate('Login', { switchingAccount: true });
                  }}
                >
                  <View style={[styles.addIcon, { backgroundColor: isDark ? '#2B323C' : '#EEF2F6' }]}>
                    <Icon source="plus" size={20} color="#1B7EDA" />
                  </View>
                  <Text style={[styles.addText, { color: colors.text }]}>Add account</Text>
                </TouchableOpacity>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  card: { borderRadius: 18, padding: 16, elevation: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '700' },
  subtitle: { fontSize: 13, marginTop: 2 },
  closeButton: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginTop: 10,
  },
  accountText: { flex: 1, marginHorizontal: 12 },
  accountName: { fontSize: 15, fontWeight: '700' },
  accountEmail: { fontSize: 12, marginTop: 3 },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 12,
    paddingTop: 12,
  },
  addIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  addText: { fontSize: 15, fontWeight: '600', marginLeft: 12 },
});
