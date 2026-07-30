import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Modal, Portal, Button, Icon, Divider } from 'react-native-paper';
import { MyContext } from '../context/ContextProvider';

const FinalDeleteConfirmationModal = ({ visible, onDismiss, onConfirm, loading }) => {
    const { appTheme } = useContext(MyContext);
    const confirmStyles = getStyles(appTheme);

    return (
        <Portal>
            <Modal
                visible={visible}
                onDismiss={onDismiss}
                contentContainerStyle={confirmStyles.modalCard}
            >
                <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
                    <View style={confirmStyles.content}>
                        {/* Warning Icon */}
                        <View style={confirmStyles.iconCircle}>
                            <Icon source="alert-circle-outline" size={45} color="#FF5252" />
                        </View>

                        <Text style={confirmStyles.title}>Are you absolutely sure?</Text>
                        
                        <View style={confirmStyles.warningBox}>
                            <Text style={confirmStyles.warningText}>
                                This action is irreversible. All your visitors data, settings, and profile information will be deleted forever.
                            </Text>
                        </View>

                        <View style={confirmStyles.detailsContainer}>
                            <View style={confirmStyles.bulletItem}>
                                <Icon source="close-circle-outline" size={18} color="#FF8A80" />
                                <Text style={confirmStyles.detailText}>You will lose access to this account immediately.</Text>
                            </View>
                            <View style={confirmStyles.bulletItem}>
                                <Icon source="close-circle-outline" size={18} color="#FF8A80" />
                                <Text style={confirmStyles.detailText}>All history and reports will be wiped out.</Text>
                            </View>
                        </View>

                        <Divider style={confirmStyles.divider} />

                        <View style={confirmStyles.actions}>
                            <Button 
                                mode="outlined" 
                                onPress={onDismiss} 
                                style={confirmStyles.cancelBtn}
                                labelStyle={{ color: confirmStyles.cancelBtnText.color }}
                            >
                                No, Keep Account
                            </Button>
                            <Button 
                                mode="contained" 
                                loading={loading}
                                onPress={onConfirm} 
                                style={confirmStyles.deleteBtn}
                                labelStyle={{ fontWeight: 'bold', color: '#fff' }}
                            >
                                Yes, Delete
                            </Button>
                        </View>
                    </View>
                </ScrollView>
            </Modal>
        </Portal>
    );
};

const getStyles = (theme = 'Dark') => {
    const themeColors = {
        Dark: {
            background: '#1c222a',
            border: '#4D1A1A',
            text: '#fff',
            detailText: '#B0BEC5',
            warningText: '#FF8A80',
            warningBoxBg: 'rgba(255, 82, 82, 0.05)',
            warningBoxBorder: 'rgba(255, 82, 82, 0.2)',
            divider: '#303841',
            cancelBtnBorder: '#444',
            cancelBtnText: '#aaa',
        },
        Light: {
            background: '#f5f5f5',
            border: '#FFE0E0',
            text: '#1a1f26',
            detailText: '#666',
            warningText: '#E53935',
            warningBoxBg: 'rgba(255, 82, 82, 0.08)',
            warningBoxBorder: 'rgba(255, 82, 82, 0.3)',
            divider: '#e0e0e0',
            cancelBtnBorder: '#ddd',
            cancelBtnText: '#666',
        },
    };

    const colors = themeColors[theme] || themeColors.Dark;

    return StyleSheet.create({
        modalCard: {
            backgroundColor: colors.background,
            margin: 20,
            borderRadius: 24,
            borderWidth: 1,
            borderColor: colors.border,
            maxHeight: '80%',
            overflow: 'hidden',
        },
        content: {
            padding: 25,
            alignItems: 'center',
        },
        iconCircle: {
            width: 80,
            height: 80,
            backgroundColor: 'rgba(255, 82, 82, 0.1)',
            borderRadius: 40,
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 20,
        },
        title: {
            fontSize: 22,
            fontWeight: 'bold',
            color: colors.text,
            textAlign: 'center',
            marginBottom: 15,
        },
        warningBox: {
            backgroundColor: colors.warningBoxBg,
            padding: 15,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.warningBoxBorder,
            marginBottom: 20,
        },
        warningText: {
            color: colors.warningText,
            textAlign: 'center',
            fontSize: 14,
            lineHeight: 20,
            fontWeight: '500',
        },
        detailsContainer: {
            width: '100%',
            gap: 12,
            marginBottom: 10,
        },
        bulletItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },
        detailText: {
            color: colors.detailText,
            fontSize: 13,
            flex: 1,
        },
        divider: {
            width: '100%',
            height: 1,
            backgroundColor: colors.divider,
            marginVertical: 20,
        },
        actions: {
            flexDirection: 'row',
            gap: 12,
        },
        cancelBtn: {
            flex: 1,
            borderColor: colors.cancelBtnBorder,
            borderRadius: 12,
        },
        cancelBtnText: {
            color: colors.cancelBtnText,
        },
        deleteBtn: {
            flex: 1,
            backgroundColor: '#EE4242',
            borderRadius: 12,
        }
    });
};

export default FinalDeleteConfirmationModal;