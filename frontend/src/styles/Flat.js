import { StyleSheet } from 'react-native';

export const themeColors = {
    Dark: {
        background: '#1A1A1A',
        headerBackground: '#1A1A1A',
        cardBackground: '#2a2a2a',
        text: '#FFFFFF',
        subText: '#ccc',
        label: '#B0BEC5',
        border: '#2A2A2A',
        searchBackground: '#1A1A1A',
        placeholderText: '#aaa',
        iconColor: '#888',
        shadowColor: '#fff'
    },
    Light: {
        background: '#f5f5f5',
        headerBackground: '#ffffff',
        cardBackground: '#ffffff',
        text: '#1a1f26',
        subText: '#666',
        label: '#555',
        border: '#e0e0e0',
        searchBackground: '#f9f9f9',
        placeholderText: '#999',
        iconColor: '#999',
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
        headerContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 8,
            backgroundColor: colors.headerBackground,
            elevation: 8,
            shadowColor: colors.shadowColor
        },
        leftHeader: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center'
        },
        headerIconColor: colors.text,
        headerTitle: {
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
        },
        skeletonHeaderContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 8,
            paddingHorizontal: 8,
        },
        skeletonHeaderLeft: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },
        skeletonBackButton: {
            width: 32,
            height: 32,
            borderRadius: 16,
        },
        skeletonHeaderTitle: {
            width: 150,
            height: 22,
            borderRadius: 5,
        },
        skeletonAddButton: {
            width: 78,
            height: 40,
            borderRadius: 10,
        },
        skeletonScrollContent: {
            flex: 1,
            paddingBottom: 20,
            paddingTop: 0,
            paddingHorizontal: isPortrait ? '3%' : '8%',
        },
        skeletonSearchContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            marginVertical: 10,
            gap: 10,
        },
        skeletonSearch: {
            flex: 1,
            height: 40,
            borderRadius: 8,
        },
        skeletonSortButton: {
            width: 44,
            height: 40,
            borderRadius: 8,
        },
        skeletonFlatCard: {
            width: '100%',
            height: isPortrait ? 178 : 190,
            borderRadius: 12,
        },
        btnContainer: {
            flexDirection: 'row',
            gap: 20,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 8,
        },
        addButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#2196F3',
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 10,
            elevation: 2,
            shadowColor: '#fff',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
        },
        deleteButton: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#FF5252',
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 10,
            elevation: 2,
            shadowColor: '#fff',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
        },
        addButtonText: {
            color: '#fff',
            fontSize: 16,
            fontWeight: '600',
            marginLeft: 8,
        },

        // Search Bar
        searchContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            marginVertical: 10,
            gap: 10,
        },
        searchBar: {
            flex: 1,
            height: 40,
            backgroundColor: colors.searchBackground,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
            elevation: 0,
        },
        searchInput: {
            marginTop: isPortrait ? "-4%" : "-0.7%",
            height: 48,
            fontSize: 14,
        },
        searchInputColor: colors.text,
        placeholderColor: colors.placeholderText,
        dropdownIcon: {
            position: 'absolute',
            right: 0,
            margin: 0,
        },

        // Scroll Content
        scrollContent: {
            paddingBottom: 20,
            padding: 16,
            paddingTop: 0,
            paddingHorizontal: isPortrait ? "3%" : "8%",
        },

        // Flat Cards Container
        flatCardsContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 10,
        },

        // Grid Item
        gridItem: {
            marginBottom: 0,
        },

        // Flat Card
        flatCard: {
            flex: 1,
            backgroundColor: colors.cardBackground,
            borderRadius: 12,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.border,
            padding: 12,
        },

        cardSelected: {
            borderColor: '#1E90FF',
            borderWidth: 2,
            backgroundColor: 'rgba(30, 144, 255, 0.1)',
        },

        checkboxContainer: {
            marginBottom: 8,
            paddingVertical: 4,
        },

        // Card Header
        cardHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingBottom: 5,
        },
        flatBadge: {
            backgroundColor: '#00bcd4',
            width: 30,
            height: 25,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
        },
        flatBadgeText: {
            color: '#fff',
            fontSize: 14,
            fontWeight: 'bold',
        },
        flatTitleContainer: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            marginLeft: 12,
        },
        flatNumber: {
            color: colors.text,
            fontSize: 16,
            fontWeight: 'bold',
        },
        floorNumberContainer: {
            paddingHorizontal: 10,
            paddingVertical: 5,
            backgroundColor: colors.searchBackground,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
        },
        floorNumber: {
            color: colors.text,
            fontSize: 13,
            marginTop: 2,
        },
        locationButton: {
            position: "absolute",
            top: "20%",
            right: 0,
            padding: 8,
        },

        // Card Content
        cardContent: {
            paddingTop: 0,
        },
        infoRow: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 8,
        },
        infoText: {
            color: colors.subText,
            fontSize: 14,
            marginLeft: 8,
        },
        iconColor: colors.iconColor,

        // Card Footer
        dateText: {
            color: colors.label,
            fontSize: 12,
        },
        iconButtonContainer: {
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'flex-end',
            position: 'absolute',
            bottom: 5,
            right: 0,
        },
        iconButton: {
            position: 'absolute',
            top: -10,
            right: -10,
            padding: 8,
            backgroundColor: colors.cardBackground,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
        },

        // Empty State
        emptyContainer: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 60,
        },
        emptyText: {
            color: colors.label,
            fontSize: 16,
        },
    });
};