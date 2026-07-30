import React, { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Modal, Portal, Button, Icon } from 'react-native-paper';
import { MyContext } from '../context/ContextProvider';

const LogoutModal = ({ visible, onDismiss, onConfirm }) => {
    const { appTheme } = useContext(MyContext);
    const styles = getStyles(appTheme);

    return (
        <Portal>
            <Modal
                visible={visible}
                onDismiss={onDismiss}
                contentContainerStyle={styles.modalCard}
            >
                <View style={styles.iconCircle}>
                    <Icon source="logout" size={35} color="#E84E49" />
                </View>

                <Text style={styles.title}>Confirm Logout</Text>
                <Text style={styles.subtitle}>
                    Are you sure you want to sign out of your account?
                </Text>

                <View style={styles.actions}>
                    <Button 
                        mode="outlined" 
                        onPress={onDismiss} 
                        style={styles.cancelBtn}
                        labelStyle={styles.cancelBtnLabel}
                    >
                        Stay
                    </Button>
                    <Button 
                        mode="contained" 
                        onPress={onConfirm} 
                        style={styles.logoutBtn}
                        labelStyle={styles.logoutBtnLabel}
                    >
                        Logout
                    </Button>
                </View>
            </Modal>
        </Portal>
    );
};

const getStyles = (theme = 'Dark') => {
    const themeColors = {
        Dark: {
            background: '#1c222a',
            text: '#fff',
            subtitle: '#888',
            border: '#303841',
            buttonBorder: '#444',
            cancelLabel: '#aaa',
        },
        Light: {
            background: '#f5f5f5',
            text: '#1a1f26',
            subtitle: '#666',
            border: '#e0e0e0',
            buttonBorder: '#ccc',
            cancelLabel: '#666',
        },
    };

    const colors = themeColors[theme] || themeColors.Dark;

    return StyleSheet.create({
        modalCard: {
            backgroundColor: colors.background,
            margin: 30,
            padding: 25,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: colors.border,
            alignItems: 'center',
        },
        iconCircle: {
            width: 70,
            height: 70,
            backgroundColor: 'rgba(232, 78, 73, 0.1)',
            borderRadius: 35,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 15,
        },
        title: {
            fontSize: 20,
            fontWeight: 'bold',
            color: colors.text,
            textAlign: 'center',
        },
        subtitle: {
            fontSize: 14,
            color: colors.subtitle,
            textAlign: 'center',
            marginTop: 8,
            marginBottom: 25,
        },
        actions: {
            flexDirection: 'row',
            gap: 12,
            width: '100%',
        },
        cancelBtn: {
            flex: 1,
            borderColor: colors.buttonBorder,
            borderRadius: 12,
        },
        cancelBtnLabel: {
            color: colors.cancelLabel,
            fontWeight: '600',
        },
        logoutBtn: {
            flex: 1,
            backgroundColor: '#E84E49',
            borderRadius: 12,
        },
        logoutBtnLabel: {
            fontWeight: 'bold',
            color: '#fff',
        },
    });
};

export default LogoutModal;