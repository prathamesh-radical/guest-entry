import { StyleSheet } from "react-native";

export const themeColors = {
    Dark: {
        background: '#0f1419',
        cardBackground: '#1E242B',
        text: '#ffffff',
        subText: '#8b92a7',
        btnText: '#ffffff',
        label: '#B0BEC5',
        border: 'rgba(255, 255, 255, 0.1)',
        inputBackground: '#1D2C2D',
        buttonBg: '#1a2332',
        sectionCard: '#1a2332',
        heading: '#1A78D4',
        cardText: '#D2E3F4',
        placeholderText: '#8b92a7',
        shadowColor: '#fff'
    },
    Light: {
        background: '#f5f5f5',
        cardBackground: '#ffffff',
        text: '#1a1f26',
        subText: '#666',
        btnText: '#fff',
        label: '#555',
        border: 'rgba(0, 0, 0, 0.1)',
        inputBackground: '#f9f9f9',
        buttonBg: '#f0f0f0',
        sectionCard: '#ffffff',
        heading: '#1A78D4',
        cardText: '#333',
        placeholderText: '#999',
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
            paddingVertical: 10,
            backgroundColor: colors.background,
            marginHorizontal: isPortrait ? 0 : "1%",
            alignItems: 'center',
            elevation: 10,
            shadowColor: colors.shadowColor
        },
        headerIconColor: colors.text,
        backButton: {
            backgroundColor: colors.cardBackground,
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
            paddingBottom: 20,
        },

        // Profile Card Styles
        profileCard: {
            backgroundColor: colors.cardBackground,
            borderRadius: 10,
            padding: 30,
            alignItems: 'center',
            marginBottom: 10,
            borderWidth: 1,
            borderColor: colors.border,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 5,
        },
        avatar: {
            backgroundColor: '#1B7EDA',
            borderWidth: 5,
            borderColor: colors.cardBackground,
            shadowColor: '#1B7EDA',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 10,
            marginBottom: 16,
        },
        avatarLabel: {
            fontSize: 40,
            fontWeight: '700',
            color: '#fff',
        },
        userName: {
            fontSize: 22,
            fontWeight: '700',
            color: colors.text,
            marginBottom: 8,
        },
        badgeContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: '#1B7EDA',
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
            gap: 6,
        },
        badgeText: {
            color: '#fff',
            fontSize: 12,
            fontWeight: '600',
        },

        // Performance Stats
        statsContainer: {
            flex: 1,
            flexDirection: 'column',
            gap: 12,
            backgroundColor: colors.cardBackground,
            padding: 20,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: colors.border,
        },
        statsTitleContainer: {
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        statsTitle: {
            fontSize: 16,
            fontWeight: '700',
            color: colors.text,
            marginLeft: 10,
        },
        stats: {
            flex: 1,
            flexDirection: 'row',
            gap: 12,
        },
        statCard: {
            flex: 1,
            borderRadius: 16,
            padding: 15,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 3,
        },
        statIcon: {
            position: "absolute",
            right: 0,
            padding: 25,
            borderTopRightRadius: 16,
            borderBottomLeftRadius: 50,
            backgroundColor: '#419C45',
        },
        statNumber: {
            fontSize: 32,
            fontWeight: '700',
            color: '#fff',
            marginBottom: 4,
        },
        statLabel: {
            fontSize: 13,
            color: '#fff',
            fontWeight: '600',
            marginBottom: 4,
            opacity: 0.9,
        },
        statSubLabel: {
            fontSize: 11,
            color: '#fff',
            opacity: 0.8,
        },

        // Section Header
        sectionHeader: {
            flexDirection: 'column',
            justifyContent: 'space-between',
            marginBottom: 16,
            backgroundColor: colors.cardBackground,
            paddingVertical: 10,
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
            paddingVertical: 5,
            gap: 5,
        },
        nameContainer: {
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
        },
        label: {
            color: colors.label,
            fontSize: 13,
            fontWeight: '500',
        },
        inputContainer: {
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "row",
            gap: 20,
        },
        inputFieldWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.inputBackground,
            borderWidth: 1,
            borderColor: "#1E88E5",
            borderRadius: 10,
            paddingHorizontal: 12,
            marginTop: 5,
        },
        inputBgColor: colors.inputBackground,
        inputTextColor: colors.text,
        placeholderColor: colors.placeholderText,
        inputIcon: {
            marginRight: 10,
        },
        nativeInput: {
            flex: 1,
            fontSize: 15,
            height: 40,
            marginLeft: 5,
        },
        inputField: {
            color: colors.text,
            height: 40,
            borderWidth: 1,
            borderTopLeftRadius: 10,
            borderTopRightRadius: 10,
            borderColor: "#1E88E5",
            borderRadius: 10,
            backgroundColor: colors.inputBackground,
            paddingHorizontal: 15,
        },

        // Info Card
        infoCard: {
            backgroundColor: colors.cardBackground,
            borderRadius: 16,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.border,
        },
        infoItemBorder: {
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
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