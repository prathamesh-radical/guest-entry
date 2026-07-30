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
    },
};

export const Styles = ({ width, height, isPortrait, theme = 'Dark' }) => {
    const colors = themeColors[theme] || themeColors.Dark;

    return StyleSheet.create({
        container: {
            flex: 1,
            justifyContent: 'center',
            backgroundColor: colors.background,
            borderRadius: 16,
            marginVertical: 16,
            padding: 20,
            borderWidth: 1,
            borderColor: colors.border,
        },
        modalContent: {
            backgroundColor: colors.background,
            padding: 30,
            borderRadius: 10,
            width: isPortrait ? '90%' : '60%',
            borderWidth: 1,
            borderColor: colors.border,
        },
        modalTitle: {
            color: colors.heading,
            fontSize: 18,
            fontWeight: '600',
            marginBottom: 16,
        },
        label: {
            color: colors.label,
            fontSize: 14,
            fontWeight: '500',
            marginBottom: 4,
        },
        nameContainer: {
            flexDirection: "row",
            justifyContent: "center",
            gap: "4%",
            width: "100%",
        },
        nameFieldContainer: {
            flex: 1,
            justifyContent: "center",
        },
        nameField: {
            backgroundColor: colors.inputBackground,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            fontSize: 16,
            marginTop: 5,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: colors.inputBorder,
        },
        inputField: {
            backgroundColor: colors.inputBackground,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            fontSize: 16,
            marginBottom: 12,
            borderWidth: 1,
            borderColor: colors.inputBorder,
            width: "100%",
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
            gap: "4%",
            marginVertical: 8,
        },
        button: {
            justifyContent: 'center',
            alignContent: 'center',
            borderRadius: 10,
            width: '48%',
            height: 45,
        },
        buttonLabelStyle: {
            color: '#fff',
            fontSize: 18,
        },
        cancelBtn: {
            color: colors.btnText
        },
        cancelButtonBorder: colors.border,
    });
};