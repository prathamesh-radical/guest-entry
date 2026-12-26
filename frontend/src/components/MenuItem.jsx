import { View, StyleSheet, TouchableOpacity, Text, Dimensions, Modal, TouchableWithoutFeedback, ScrollView } from 'react-native';
import { useContext, useState } from 'react';
import { Icon, Divider } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { MyContext } from '../context/ContextProvider';
import { themeColors } from '../styles/Dashboard';
import LogoutModal from './LogoutModal';
import useFunctions from '../hooks/useFunctions';
import useTranslation from "../hooks/useTranslation.js";
import AccountSwitchModal from './AccountSwitchModal';


const MenuItem = ({ visible, onClose, logoutVisible, setLogoutVisible }) => {
  const t = useTranslation();
  const { appTheme } = useContext(MyContext);
  const { handleLogoutAction } = useFunctions();
  const navigation = useNavigation();
  const { width, height } = Dimensions.get('window');
  const colors = themeColors[appTheme] || themeColors.Dark;
  const [accountSwitchVisible, setAccountSwitchVisible] = useState(false);

  const closeMenu = () => {
    if (onClose) onClose();
  };

  const handleNavigation = (screen, params = {}) => {
    closeMenu();
    navigation.navigate(screen, params);
  };

  const s = makeStyles(colors, width, height);

  const ActionItem = ({ icon, title, onPress, color = colors.text }) => (
    <TouchableOpacity style={s.menuItemRow} onPress={onPress}>
      <Icon source={icon} size={22} color={color} />
      <Text style={[s.menuItemText, { color }]}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <>
      <Modal
        visible={visible ?? false}
        transparent={true}
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <TouchableWithoutFeedback onPress={closeMenu}>
          <View style={s.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={s.modalContent}>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={s.scrollContainer}
                >
                  <ActionItem
                    icon="account-switch-outline"
                    title={t("Switch Account")}
                    onPress={() => {
                      closeMenu();
                      setAccountSwitchVisible(true);
                    }}
                  />
                  <ActionItem
                    icon="trash-can-outline"
                    title={t("Trash")}
                    onPress={() => handleNavigation('Trash')}
                  />
                  <ActionItem
                    icon="cog-outline"
                    title={t("Settings")}
                    onPress={() => handleNavigation('Settings')}
                  />

                  <Divider style={{ backgroundColor: colors.border }} />

                  <ActionItem
                    icon="power"
                    color={'red'}
                    title={t("Logout")}
                    onPress={() => {
                      onClose();
                      setLogoutVisible(true);
                    }}
                  />
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <AccountSwitchModal
        visible={accountSwitchVisible}
        onDismiss={() => setAccountSwitchVisible(false)}
        appTheme={appTheme}
        onSwitched={() => {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Security Hub' }],
          });
        }}
      />
      <LogoutModal
        visible={logoutVisible}
        onDismiss={() => setLogoutVisible(false)}
        onConfirm={() => {
          setLogoutVisible(false);
          handleLogoutAction();
        }}
      />
    </>
  );
};

export default MenuItem;

const makeStyles = (colors, width, height) =>
  StyleSheet.create({
    modalOverlay: {
      flex: 1,
      justifyContent: 'flex-start',
      alignItems: 'flex-end',
      paddingTop: 40,
    },
    modalContent: {
      backgroundColor: colors.cardBackground,
      width: 180,
      marginRight: 10,
      marginTop: 8,
      borderRadius: 12,
      elevation: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      maxHeight: height * 0.6,
    },
    scrollContainer: {
      paddingVertical: 8,
      paddingHorizontal: 0,
    },
    menuItemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    menuItemText: {
      fontSize: 14,
      fontWeight: '500',
      marginLeft: 16,
    },
  });