import { StyleSheet } from 'react-native';

export const themeColors = {
    Dark: {
        background: '#1A1A1A',
        text: '#ffffff',
        label: '#ffffff',
        border: '#2A2A2A',
        inputBackground: '#2A2A2A',
        inputBorder: '#333',
        placeholderText: '#aaa',
        heading: '#1E90FF',
        btnText: '#fff'
    },
    Light: {
        background: '#ffffff',
        text: '#1a1f26',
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
        container: {
            justifyContent: 'center',
            backgroundColor: colors.background,
            borderRadius: 16,
            marginVertical: 16,
            padding: 20,
            borderWidth: 1,
            borderColor: colors.border,
        },
        modalTitle: {
            color: colors.heading,
            fontSize: 18,
            fontWeight: '600',
            marginBottom: 20,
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
            marginTop: 5,
            borderWidth: 1,
            borderColor: colors.inputBorder,
        },
        inputTextColor: colors.text,
        placeholderColor: colors.placeholderText,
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