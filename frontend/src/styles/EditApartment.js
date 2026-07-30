import { StyleSheet, Dimensions } from 'react-native';

export const themeColors = {
    Dark: {
        background: '#0A0A0A',
        modalBackground: '#1A1A1A',
        text: '#ffffff',
        subText: '#B0BEC5',
        label: '#ffffff',
        border: '#2A2A2A',
        inputBackground: '#2A2A2A',
        inputBorder: '#333',
        placeholderText: '#aaa',
        heading: '#1E90FF',
        btnText: '#fff'
    },
    Light: {
        background: 'rgba(0, 0, 0, 0.3)',
        modalBackground: '#ffffff',
        text: '#1a1f26',
        subText: '#666',
        label: '#555',
        border: '#e0e0e0',
        inputBackground: '#f9f9f9',
        inputBorder: '#ddd',
        placeholderText: '#999',
        heading: '#1A78D4',
        btnText: '#000'
    },
};

export const Styles = ({ width, height, isPortrait, theme = 'Dark' }) => {
    const colors = themeColors[theme] || themeColors.Dark;

    return StyleSheet.create({
        blurContainer: {
            flexGrow: 1,
            backgroundColor: theme === 'Dark' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.3)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        modalContainer: {
            width: '100%',
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 20,
        },
        modal: {
            backgroundColor: colors.modalBackground,
            borderRadius: 16,
            paddingVertical: 16,
            paddingHorizontal: 20,
            width: isPortrait ? '100%' : '60%',
            borderWidth: 1,
            borderColor: colors.border,
            elevation: 2,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
        },
        modalTitle: {
            color: colors.heading,
            fontSize: 20,
            fontWeight: '600',
            marginBottom: 20,
            textAlign: 'center',
        },
        nameContainer: {
            flexDirection: 'row',
            gap: 20,
        },
        nameFieldContainer: {
            width: '100%',
        },
        label: {
            color: colors.label,
            fontSize: 14,
            fontWeight: '500',
            marginBottom: 4,
        },
        inputField: {
            backgroundColor: colors.inputBackground,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            fontSize: 16,
            borderWidth: 1,
            borderColor: colors.inputBorder,
        },
        inputTextColor: colors.text,
        placeholderColor: colors.placeholderText,
        dropdownStyle: {
            borderColor: colors.inputBorder,
            backgroundColor: colors.inputBackground,
            minHeight: 45,
            paddingHorizontal: 15,
            marginBottom: 10,
        },
        dropDownContainerStyle: {
            borderColor: colors.inputBorder,
            backgroundColor: colors.inputBackground,
        },
        dropdownTextColor: colors.text,
        buttonContainer: {
            flexDirection: 'row',
            gap: isPortrait ? '5%' : "4%",
        },
        button: {
            justifyContent: 'center',
            alignContent: 'center',
            borderRadius: 10,
            width: isPortrait ? '48%' : '48%',
            height: 45,
            marginTop: "6%",
        },
        buttonLabelStyle: {
            color: '#fff',
            fontSize: 14,
        },
        cancelBtn: {
            color: colors.btnText
        },
        cancelButtonBorder: colors.border,
    });
};