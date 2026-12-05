import { StyleSheet } from "react-native";

export const themeColors = {
    Dark: {
        primaryBackground: "#1E80DE",
        containerBackground: "#1E80DE",
        formBackground: "#29313B",
        text: "#FFFFFF",
        subText: "#ACCEEC",
        label: "#EAEBEC",
        placeholder: "#A3A9AF",
        inputBackground: "#252D33",
        inputBorder: "#50565B",
        iconBg: "#213345",
        iconBorder: "#354758",
        buttonBg: "#626F7B",
        buttonBorder: "#B4B7BA",
        buttonText: "#fff",
        linkText: "#E9EAEC",
        formBorder: "#3D4856",
    },
    Light: {
        primaryBackground: "#f5f5f5",
        containerBackground: "#f5f5f5",
        formBackground: "#ffffff",
        text: "#000",
        subText: "#ACCEEC",
        label: "#333",
        placeholder: "#999",
        inputBackground: "#f9f9f9",
        inputBorder: "#ddd",
        iconBg: "#e8e8e8",
        iconBorder: "#ccc",
        buttonBg: "#1E80DE",
        buttonBorder: "#1E80DE",
        buttonText: "#fff",
        linkText: "#1E80DE",
        formBorder: "#e0e0e0",
    },
};

export const Styles = ({ width, height, isPortrait, theme = 'Dark' }) => {
    const colors = themeColors[theme] || themeColors.Dark;

    return StyleSheet.create({
        container: {
            flexGrow: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: '#1E80DE',
            paddingVertical: !isPortrait && 20,
        },
        animatedWrapper: {
            width: '100%',
            justifyContent: "center",
            alignItems: 'center',
            marginTop: 30,
        },
        iconContainer: {
            backgroundColor: colors.iconBg,
            padding: 15,
            borderRadius: 20,
            borderWidth: 2,
            borderColor: colors.iconBorder,
            shadowColor: theme === 'Dark' ? '#fff' : '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: theme === 'Dark' ? 0.8 : 0.1,
            shadowRadius: 4,
            elevation: 10,
        },
        heading: {
            fontSize: 30,
            fontWeight: "bold",
            color: colors.text,
        },
        subHead: {
            color: colors.subText,
            marginBottom: 10,
            fontSize: 17,
        },
        formContainer: {
            justifyContent: "center",
            backgroundColor: colors.formBackground,
            width: isPortrait ? "95%" : "70%",
            padding: 16,
            borderRadius: 15,
            elevation: 10,
            borderWidth: 1,
            borderColor: colors.formBorder,
        },
        label: {
            textAlign: "left",
            color: colors.label,
            marginLeft: 2,
            fontWeight: "bold",
            fontSize: 15,
        },
        inputField: {
            width: "100%",
            height: 45,
            borderWidth: 1,
            borderColor: colors.inputBorder,
            borderRadius: 10,
            backgroundColor: colors.inputBackground,
            marginTop: 4,
            marginBottom: 8,
            fontSize: 15,
        },
        inputFieldContent: {
            color: colors.text,
        },
        forgotPasswordContainer: {
            alignItems: "flex-end",
        },
        forgotPasswordButton: {
            marginVertical: 0,
        },
        forgotPasswordLabel: {
            color: colors.linkText,
            fontSize: 14,
            fontWeight: "bold",
        },
        button: {
            justifyContent: 'center',
            alignContent: 'center',
            borderWidth: 1,
            borderColor: colors.buttonBorder,
            borderRadius: 5,
            backgroundColor: colors.buttonBg,
            marginVertical: 8,
            width: "100%",
        },
        buttonLabelStyle: {
            color: colors.buttonText,
            fontSize: 18,
        },
        text: {
            marginVertical: 8,
            textAlign: "center",
            fontSize: 15,
            color: colors.placeholder,
        },
        linkText: {
            fontWeight: "bold",
            color: colors.linkText,
            fontSize: 17,
        },
    });
};