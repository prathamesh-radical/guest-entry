import { StyleSheet, Dimensions } from 'react-native';

export const themeColors = {
    Dark: {
        background: '#1A1A1A',
        text: '#ffffff',
        subText: '#ccc',
        border: '#2A2A2A',
        blurOverlay: 'rgba(0, 0, 0, 0.5)',
    },
    Light: {
        background: '#ffffff',
        text: '#1a1f26',
        subText: '#666',
        border: '#e0e0e0',
        blurOverlay: 'rgba(0, 0, 0, 0.3)',
    },
};

export const Styles = ({ width, height, isPortrait, theme = 'Dark' }) => {
    const colors = themeColors[theme] || themeColors.Dark;

    return StyleSheet.create({
        blurContainer: {
            flex: 1,
            backgroundColor: colors.blurOverlay,
            justifyContent: 'center',
            alignItems: 'center',
        },
        modalContainer: {
            width: '100%',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 20,
        },
        modal: {
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: colors.background,
            borderRadius: 16,
            paddingVertical: 16,
            marginBottom: 20,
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
            color: colors.text,
            fontSize: 20,
            fontWeight: '600',
            marginTop: 5,
            textAlign: 'center',
        },
        modalText: {
            color: colors.subText,
            fontSize: 16,
            marginTop: 5,
            textAlign: 'center',
        },
        modalButtonContainer: {
            flexDirection: 'row',
            justifyContent: 'center',
            gap: 20,
            marginTop: 20,
        },
        modalButton: {
            flex: 1,
            borderRadius: 8,
            alignItems: 'center',
        },
        modalButtonText: {
            color: '#fff',
            fontSize: 16,
            fontWeight: '600',
        },
    });
};