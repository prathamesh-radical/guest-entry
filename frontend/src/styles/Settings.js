import { StyleSheet } from "react-native";

export const themeColors = {
    Dark: {
        background: '#1a1f26',
        cardBackground: '#0f1419',
        text: '#fff',
        btnText: '#fff',
        subText: '#888',
        label: '#B0BEC5',
        border: 'rgba(255, 255, 255, 0.1)',
        inputBackground: '#1D2C2D',
        inputBorder: '#1E88E5',
        shadowColor: '#fff'
    },
    Light: {
        background: '#f5f5f5',
        cardBackground: '#ffffff',
        text: '#1a1f26',
        btnText: '#fff',
        subText: '#666',
        label: '#555',
        border: 'rgba(0, 0, 0, 0.1)',
        inputBackground: '#ffffff',
        inputBorder: '#1E88E5',
        shadowColor: '#000'
    },
};

export const Styles = ({ width, height, isPortrait, theme = 'Dark' }) => {
    const colors = themeColors[theme] || themeColors.Dark;

    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.background,
        },
        header: {
            flexDirection: 'row',
            paddingTop: 10,
            paddingBottom: 10,
            backgroundColor: colors.background,
            elevation: 10,
            shadowColor: colors.shadowColor
        },
        backButton: {
            backgroundColor: '#0f1419',
            borderRadius: 10,
            margin: 0,
        },
        headerTitle: {
            fontSize: 20,
            fontWeight: '700',
            color: colors.text,
        },
        headerSubtitle: {
            fontSize: 14,
            color: colors.subText,
        },
        scrollContent: {
            paddingHorizontal: isPortrait ? "3%" : "10%",
            paddingVertical: 15,
        },

        // Section Header
        sectionHeader: {
            flexDirection: 'column',
            justifyContent: 'space-between',
            marginBottom: 16,
            backgroundColor: colors.cardBackground,
            paddingVertical: 15,
            paddingHorizontal: 20,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: colors.border,
        },
        sectionTitleContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            backgroundColor: colors.cardBackground,
        },
        sectionTitle: {
            fontSize: 16,
            fontWeight: '700',
            color: colors.text,
        },
        editIconContainer: {
            flex: 1,
            alignItems: 'flex-end',
        },
        infoItem: {
            flexDirection: 'column',
            paddingVertical: 10,
            gap: 5,
        },
        label: {
            color: colors.label,
            fontSize: 13,
            fontWeight: '500',
        },
        inputField: {
            color: colors.text,
            height: 40,
            fontSize: 13,
            borderWidth: 1,
            borderTopLeftRadius: 10,
            borderTopRightRadius: 10,
            borderColor: colors.inputBorder,
            borderRadius: 10,
            backgroundColor: colors.inputBackground,
            paddingHorizontal: 15,
        },
        securityContainer: {
            flex: 1,
            flexDirection: 'row',
            gap: 10,
            justifyContent: 'center',
            alignItems: 'center',
            marginLeft: 10,
            backgroundColor: colors.cardBackground,
            borderRadius: 10,
        },
        securityTextContainer: {
            flex: 1,
            flexDirection: 'column',
            gap: 4,
        },
        securityLabel: {
            fontSize: 16,
            fontWeight: '700',
            color: colors.text,
        },
        securityDescription: {
            fontSize: 13,
            color: colors.subText,
        },
        appLockRow: {
            minHeight: 58,
            marginTop: 0,
            paddingHorizontal: 12,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.background,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        appLockTextContainer: {
            flex: 1,
            paddingRight: 12,
        },
        appLockLabel: {
            fontSize: 15,
            fontWeight: '700',
            color: colors.text,
            marginBottom: 2,
        },
        appLockSwitch: {
            width: 52,
            height: 32,
            borderRadius: 16,
            justifyContent: 'center',
            paddingHorizontal: 3,
        },
        appLockSwitchOn: {
            backgroundColor: '#7C3AED',
        },
        appLockSwitchOff: {
            backgroundColor: colors.subText,
        },
        appLockSwitchThumb: {
            width: 26,
            height: 26,
            borderRadius: 13,
            backgroundColor: '#FFFFFF',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.25,
            shadowRadius: 2,
            elevation: 3,
        },
        appLockSwitchThumbOn: {
            alignSelf: 'flex-end',
        },
        appLockSwitchThumbOff: {
            alignSelf: 'flex-start',
        },

        // Appearance Settings Styles
        appearanceContainer: {
            flex: 1,
            flexDirection: 'row',
            gap: 20,
            justifyContent: 'center',
            alignItems: 'center',
            marginLeft: 10,
            backgroundColor: colors.cardBackground,
            borderRadius: 10,
            marginBottom: 15,
        },
        themeOptionContainer: {
            flex: 1,
            flexDirection: 'row',
            gap: 12,
            justifyContent: 'space-between',
        },
        themeOption: {
            flex: 1,
            alignItems: 'center',
            gap: 8,
            backgroundColor: colors.cardBackground,
            paddingVertical: 12,
            borderRadius: 12,
            borderWidth: 2,
            borderColor: 'rgba(124, 58, 237, 0.3)',
        },
        themePreview: {
            width: 50,
            height: 50,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.border,
        },
        themeLabel: {
            fontSize: 12,
            fontWeight: '600',
            color: colors.text,
        },
        languagePickerButton: {
            minHeight: 52,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 14,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.background,
        },
        languagePickerLabel: {
            color: colors.text,
            fontSize: 15,
            fontWeight: '600',
        },
        languageModalOverlay: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 24,
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
        },
        languageModalBackdrop: {
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
        },
        languageModalCard: {
            width: '100%',
            maxWidth: 420,
            maxHeight: '75%',
            padding: 20,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.cardBackground,
        },
        languageModalTitle: {
            marginBottom: 10,
            color: colors.text,
            fontSize: 19,
            fontWeight: '700',
        },
        languageOption: {
            minHeight: 48,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 8,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
        },
        languageOptionLabel: {
            color: colors.text,
            fontSize: 15,
        },
        themeCheckmark: {
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 10,
        },

        button: {
            flex: 1,
            justifyContent: 'center',
            alignContent: 'center',
            borderRadius: 10,
            height: 45,
            marginTop: "4%",
        },
        buttonLabelStyle: {
            color: colors.btnText,
            fontSize: 14,
        },
        divider: {
            height: 1,
            backgroundColor: colors.border,
            marginBottom: 10,
        },

        // Danger Zone specific styles
        dangerContainer: {
            flexDirection: 'row',
            gap: 10,
            alignItems: 'center',
        },
        dangerFormContent: {
            marginTop: 10,
        },
        dangerZoneContainer: {
            marginTop: 20,
            backgroundColor: '#1C1616',
            borderRadius: 12,
            borderWidth: 1,
            borderColor: '#4D1A1A',
            overflow: 'hidden',
        },
        dangerHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            padding: 15,
            justifyContent: 'space-between',
        },
        dangerTitleContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
        },
        dangerTitle: {
            fontSize: 16,
            fontWeight: '700',
            color: '#FF5252',
        },
        dangerContent: {
            padding: 15,
            paddingTop: 0,
        },
        warningBox: {
            backgroundColor: 'rgba(255, 82, 82, 0.1)',
            padding: 12,
            borderRadius: 8,
            flexDirection: 'row',
            gap: 10,
            marginBottom: 15,
        },
        warningText: {
            flex: 1,
            color: '#FF8A80',
            fontSize: 13,
            lineHeight: 18,
        },
        bulletPoint: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            marginBottom: 8,
            paddingLeft: 5,
        },
        bulletText: {
            color: '#B0BEC5',
            fontSize: 13,
        },
        deleteButton: {
            marginTop: 10,
            borderColor: '#FF5252',
            borderWidth: 1,
            borderRadius: 8,
        },
        deleteButtonLabel: {
            color: '#FF5252',
            fontWeight: '700',
        },

        // Info Card
        infoCard: {
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            borderRadius: 16,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.05)',
        },
        infoItemBorder: {
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(255, 255, 255, 0.05)',
        },
        infoIconContainer: {
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: 'rgba(27, 126, 218, 0.1)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        infoContent: {
            flex: 1,
            gap: 4,
        },
        infoLabel: {
            fontSize: 13,
            color: colors.subText,
            fontWeight: '500',
        },
        infoValue: {
            fontSize: 15,
            color: colors.text,
            fontWeight: '600',
        },
    });
};