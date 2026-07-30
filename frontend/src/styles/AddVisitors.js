import { StyleSheet } from 'react-native';

export const themeColors = {
    Dark: {
        background: '#152019',
        cardBackground: '#1C1F1D',
        text: '#FFFFFF',
        btnText: '#FFFFFF',
        subText: '#AAAAAA',
        label: '#FFFFFF',
        border: '#404040',
        inputBackground: '#4A4A4A',
        inputBorder: '#555555',
        inputReadOnly: '#1E1E1E',
        inputReadOnlyBorder: '#333',
        inputReadOnlyText: '#888',
        counterBackground: '#3A3A3A',
        counterValue: '#2A2A2A',
        autoFieldText: '#59AC5E',
        sectionBorder: '#2A2A2A',
        shadowColor: '#fff'
    },
    Light: {
        background: '#f5f5f5',
        cardBackground: '#ffffff',
        text: '#1a1f26',
        btnText: '#fff',
        subText: '#666',
        label: '#1a1f26',
        border: 'rgba(0, 0, 0, 0.1)',
        inputBackground: '#ffffff',
        inputBorder: '#ddd',
        inputReadOnly: '#f0f0f0',
        inputReadOnlyBorder: '#ddd',
        inputReadOnlyText: '#999',
        counterBackground: '#f0f0f0',
        counterValue: '#e0e0e0',
        autoFieldText: '#43A049',
        sectionBorder: '#e0e0e0',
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
        scrollContainer: {
            flexGrow: 1,
            backgroundColor: colors.background,
            marginTop: 5,
            paddingVertical: 10,
            paddingHorizontal: isPortrait ? width * 0.03 : height * 0.15,
        },
        headerContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingTop: 5,
            paddingBlock: 10,
            backgroundColor: colors.background,
            paddingHorizontal: isPortrait ? 0 : '1%',
            elevation: 10,
            shadowColor: colors.shadowColor
        },
        headerContent: {
            justifyContent: 'center',
        },
        headerTitle: {
            fontSize: 20,
            fontWeight: 'bold',
            color: colors.text,
        },
        headerSubtitle: {
            fontSize: 13,
            color: colors.subText,
            fontWeight: '400',
        },
        sectionContainer: {
            marginBottom: 5,
            backgroundColor: colors.cardBackground,
            borderRadius: 12,
            padding: 20,
            paddingTop: 10,
            borderWidth: 1,
            borderColor: colors.border,
        },
        sectionHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 8,
            paddingBottom: 10,
            borderBottomWidth: 1,
            borderBottomColor: colors.sectionBorder,
        },
        sectionHeaderTopMargin: {
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: colors.sectionBorder,
        },
        sectionDot: {
            width: 8,
            height: 8,
            borderRadius: 4,
            marginRight: 10,
        },
        sectionTitle: {
            fontSize: 15,
            fontWeight: '600',
            color: colors.text,
        },
        nameRow: {
            flexDirection: 'row',
            gap: 15,
        },
        nameContain: {
            flex: 1,
            flexDirection: 'column',
        },
        fieldLabel: {
            fontSize: 14,
            fontWeight: '500',
            color: colors.label,
            marginBottom: 8,
        },
        inputField: {
            backgroundColor: colors.inputBackground,
            borderWidth: 1,
            borderColor: colors.inputBorder,
            borderRadius: 8,
            paddingHorizontal: 15,
            paddingVertical: 10,
            fontSize: 13,
            color: colors.text,
            marginBottom: 15,
        },
        inputFieldReadOnly: {
            backgroundColor: colors.inputReadOnly,
            borderWidth: 1,
            borderColor: colors.inputReadOnlyBorder,
            borderRadius: 8,
            paddingHorizontal: 15,
            paddingVertical: 10,
            fontSize: 13,
            color: colors.inputReadOnlyText,
            marginBottom: 15,
        },
        textArea: {
            minHeight: 70,
            textAlignVertical: 'top',
            paddingTop: 12,
        },
        dropdownStyle: {
            backgroundColor: colors.inputBackground,
            borderColor: colors.inputBorder,
            borderRadius: 8,
            minHeight: 40,
            marginBottom: 15,
            paddingHorizontal: 15,
        },
        dropDownContainerStyle: {
            backgroundColor: colors.inputBackground,
            borderColor: colors.inputBorder,
            borderRadius: 8,
            marginTop: 2,
            zIndex: 9999,
            maxHeight: 150,
        },
        dropdownListItemLabelStyle: {
            fontSize: 13,
            color: colors.text,
            fontWeight: '500',
        },
        dropdownPlaceholderStyle: {
            color: colors.subText,
            fontSize: 13,
        },
        dropdownTextStyle: {
            fontSize: 13,
            color: colors.text,
            fontWeight: '500',
        },
        dropdownArrowIconStyle: {
            tintColor: colors.subText,
        },
        dropdownTickIconStyle: {
            tintColor: colors.text,
        },
        vehicleRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 15,
        },
        vehicleTypeContainer: {
            flex: 1,
            flexDirection: 'column',
        },
        buttonContainer: {
            borderRadius: 10,
        },
        submitButton: {
            backgroundColor: 'transparent',
            borderRadius: 12,
            paddingVertical: 3,
            elevation: 3,
            shadowColor: '#4CAF50',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
        },
        submitButtonLabel: {
            fontSize: 16,
            fontWeight: '600',
            color: colors.btnText,
        },

        // Visitor Count & Is Active Row
        visitorCountRow: {
            flexDirection: 'row',
            gap: 15,
            alignItems: 'flex-start',
            marginBottom: 15,
        },
        counterContainer: {
            flex: 1,
            flexDirection: 'column',
        },
        isActiveContainer: {
            flex: 1,
            flexDirection: 'column',
            justifyContent: 'center',
        },

        // Visitor Count Counter
        counterRow: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.counterBackground,
            borderRadius: 10,
            height: 35,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.inputBorder,
        },
        counterBtn: {
            flex: 1,
            height: '100%',
            alignItems: 'center',
            justifyContent: 'center',
        },
        counterValue: {
            width: 50,
            height: '100%',
            textAlign: 'center',
            textAlignVertical: 'center',
            fontSize: 16,
            fontWeight: 'bold',
            color: colors.text,
            backgroundColor: colors.counterValue,
            borderLeftWidth: 1,
            borderRightWidth: 1,
            borderColor: colors.inputBorder,
        },

        // Switch Wrapper for Is Active
        switchWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            backgroundColor: colors.inputBackground,
            borderWidth: 1,
            borderColor: colors.inputBorder,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 8,
            height: 35,
        },
        switchStatus: {
            fontSize: 13,
            fontWeight: '500',
            color: colors.text,
        },

        // Auto Date / Time display
        autoField: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            backgroundColor: colors.inputReadOnly,
            borderWidth: 1,
            borderColor: colors.inputReadOnlyBorder,
            borderRadius: 8,
            paddingHorizontal: 12,
            paddingVertical: 10,
            marginBottom: 15,
        },
        autoFieldText: {
            color: colors.autoFieldText,
            fontSize: 13,
            fontWeight: '500',
        },

        // Error text style
        errorText: {
            color: '#FF6B6B',
            fontSize: 12,
            marginTop: -10,
            marginBottom: 8,
            fontWeight: '500',
        },
    });
};