import { StyleSheet } from 'react-native';
import { themeColors } from './Login';

export const Styles = ({ isPortrait, theme = 'Dark' }) => {
    const colors = themeColors[theme] || themeColors.Dark;

    return StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: '#5B4678',
        },
        scrollContainer: {
            flexGrow: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: isPortrait ? 24 : 20,
        },
        animatedWrapper: {
            width: '100%',
            justifyContent: 'center',
            alignItems: 'center',
        },
        iconContainer: {
            backgroundColor: colors.iconBg,
            padding: 15,
            borderRadius: 20,
            borderWidth: 2,
            borderColor: colors.iconBorder,
            elevation: 10,
        },
        heading: {
            fontSize: 28,
            fontWeight: 'bold',
            color: '#fff',
            marginTop: 10,
        },
        subHead: {
            color: '#E4D9F0',
            marginTop: 6,
            marginBottom: 16,
            fontSize: 16,
            textAlign: 'center',
        },
        formContainer: {
            justifyContent: 'center',
            backgroundColor: colors.formBackground,
            width: isPortrait ? '95%' : '70%',
            padding: 18,
            borderRadius: 15,
            elevation: 10,
            borderWidth: 1,
            borderColor: colors.formBorder,
        },
        label: {
            textAlign: 'left',
            color: colors.label,
            marginLeft: 2,
            fontWeight: 'bold',
            fontSize: 15,
        },
        inputField: {
            width: '100%',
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
        button: {
            justifyContent: 'center',
            alignContent: 'center',
            borderWidth: 1,
            borderColor: colors.buttonBorder,
            borderRadius: 5,
            backgroundColor: colors.buttonBg,
            marginVertical: 8,
            width: '100%',
        },
        buttonLabelStyle: {
            color: colors.buttonText,
            fontSize: 17,
        },
        helperText: {
            color: colors.placeholder,
            fontSize: 13,
            marginBottom: 10,
        },
        otpBoxes: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: 7,
            marginTop: 4,
        },
        otpBox: {
            flex: 1,
            height: 50,
            borderWidth: 1,
            borderColor: colors.inputBorder,
            borderRadius: 8,
            backgroundColor: colors.inputBackground,
            color: colors.text,
            fontSize: 20,
            fontWeight: 'bold',
            textAlign: 'center',
            paddingHorizontal: 0,
        },
        verifiedText: {
            color: '#66D98A',
            fontSize: 14,
            fontWeight: '600',
        },
        verifiedRow: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            marginVertical: 8,
        },
        text: {
            marginVertical: 8,
            textAlign: 'center',
            fontSize: 14,
            color: colors.placeholder,
        },
        linkText: {
            fontWeight: 'bold',
            color: colors.linkText,
            fontSize: 16,
        },
    });
};