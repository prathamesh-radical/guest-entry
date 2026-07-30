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
            alignItems: 'center',
            shadowColor: colors.shadowColor
        },
        leftHeader: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center'
        },
        btnContainer: {
            flexDirection: 'row',
            gap: 20,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 8,
        },
        addButtonText: {
            color: '#fff',
            fontSize: 16,
            fontWeight: '600',
            marginLeft: 8,
        },
        backButton: {
            backgroundColor: colors.cardBackground,
            borderRadius: 10,
            margin: 0,
        },
        headerTitle: {
            fontSize: 20,
            fontWeight: '700',
            color: colors.text,
            marginLeft: 8,
        },
        headerSubtitle: {
            fontSize: 14,
            color: colors.subText,
            marginLeft: 8,
            marginTop: 4,
        },
        
        // Tabs Container
        tabsContainer: {
            flexDirection: 'row',
            backgroundColor: colors.background,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            paddingHorizontal: 8,
            marginTop: 5
        },

        tabButton: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 10,
            paddingBottom: 10,
            paddingHorizontal: 12,
            borderBottomWidth: 2,
            borderBottomColor: 'transparent',
            gap: 6,
        },

        activeTabButton: {
            borderBottomColor: '#DC2626',
        },

        tabButtonText: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.subText,
        },

        activeTabButtonText: {
            color: '#DC2626',
        },

        scrollContent: {
            paddingHorizontal: isPortrait ? "3%" : "10%",
            paddingVertical: 15,
            paddingBottom: 20,
        },

        // Empty State Styles
        emptyContainer: {
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 100,
            paddingHorizontal: 16,
        },
        emptyText: {
            fontSize: 18,
            fontWeight: '600',
            color: colors.text,
            marginTop: 16,
        },
        emptySubText: {
            fontSize: 14,
            color: colors.subText,
            marginTop: 8,
            textAlign: 'center',
        },

        // Empty Trash Button
        emptyTrashButton: {
            backgroundColor: '#DC2626',
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 10,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            marginVertical: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
        },
        emptyTrashButtonText: {
            color: colors.btnText,
            marginLeft: 8,
            fontWeight: '600',
            fontSize: 14,
        },

        // Grid Layout
        gridContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            paddingHorizontal: 0,
        },

        gridItem: {
            width: isPortrait ? '100%' : '48%',
            marginBottom: 12,
            paddingHorizontal: isPortrait ? 0 : 6,
        },

        // Card Styles
        card: {
            backgroundColor: colors.cardBackground,
            borderRadius: 12,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.border,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
        },

        cardSelected: {
            borderColor: '#DC2626',
            borderWidth: 2,
            backgroundColor: 'rgba(220, 38, 38, 0.1)',
        },

        cardContent: {
            padding: 12,
        },

        cardTitleContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 10,
            gap: 8,
        },

        numberBadge: {
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: 'rgba(220, 38, 38, 0.15)',
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: 'rgba(220, 38, 38, 0.3)',
        },

        badgeText: {
            color: '#DC2626',
            fontWeight: 'bold',
            fontSize: 12,
        },

        cardTitle: {
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
            flex: 1,
        },

        cardDetails: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
        },

        cardDate: {
            fontSize: 12,
            color: colors.subText,
            fontWeight: '500',
        },

        iconButtonContainer: {
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
        },

        iconButton: {
            position: 'absolute',
            right: 10,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 8,
            paddingHorizontal: 4,
            marginBottom: 12,
        },
    });
};