import { StyleSheet } from 'react-native';

export const themeColors = {
    Dark: {
        background: '#1A1A1A',
        cardBackground: '#1A1A1A',
        text: '#ffffff',
        subText: '#B0BEC5',
        border: '#2A2A2A',
        heading: '#1A78D4',
        searchBackground: '#1A1A1A',
        placeholderText: '#888',
        shadowColor: '#fff'
    },
    Light: {
        background: '#ffffff',
        cardBackground: '#ffffff',
        text: '#1a1f26',
        subText: '#666',
        border: '#e0e0e0',
        heading: '#1A78D4',
        searchBackground: '#f9f9f9',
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
        headerContainer: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 8,
            backgroundColor: colors.background,
            elevation: 100,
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
            width: 190,
            height: 22,
            borderRadius: 5,
        },
        skeletonAddButton: {
            width: 78,
            height: 40,
            borderRadius: 10,
        },
        skeletonScrollContainer: {
            flex: 1,
            backgroundColor: colors.background,
            paddingHorizontal: isPortrait ? width * 0.04 : height * 0.15,
        },
        skeletonSearchContainer: {
            flexDirection: 'row',
            gap: 10,
            marginBottom: isPortrait ? width * 0.03 : height * 0.03,
        },
        skeletonSearch: {
            width: isPortrait ? '71%' : '65%',
            height: 40,
            borderRadius: 12,
        },
        skeletonDropdown: {
            width: isPortrait ? '26%' : '30%',
            height: 40,
            borderRadius: 12,
        },
        skeletonCard: {
            width: '100%',
            height: isPortrait ? 108 : 120,
            borderRadius: 16,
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
            backgroundColor: '#1E90FF',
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
        bulkActionBar: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: 12,
            backgroundColor: colors.cardBackground,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
        },
        selectAllButton: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        selectAllText: {
            color: colors.text,
            fontSize: 14,
            fontWeight: '600',
        },
        cancelBulkButton: {
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 8,
            backgroundColor: colors.border,
        },
        cancelBulkText: {
            color: colors.text,
            fontSize: 14,
            fontWeight: '600',
        },
        searchBarContainer: {
            flexDirection: "row",
            gap: 10,
            marginBottom: isPortrait ? width * 0.03 : height * 0.03,
            alignItems: 'center',
            paddingHorizontal: 0,
        },
        searchBar: {
            height: 40,
            borderRadius: 12,
            backgroundColor: colors.searchBackground,
            borderWidth: 1,
            borderColor: colors.border,
            elevation: 0,
            width: isPortrait ? '71%' : '65%',
        },
        searchBarInput: {
            marginTop: isPortrait ? "-4%" : "-0.7%",
            height: 48,
            fontSize: 14,
        },
        searchInputColor: colors.text,
        clearIcon: {
            zIndex: 9999,
            tintColor: colors.text,
        },
        placeholderColor: colors.placeholderText,
        bulkSelectButton: {
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: colors.searchBackground,
            borderWidth: 1,
            borderColor: colors.border,
            justifyContent: 'center',
            alignItems: 'center',
        },
        scrollContainer: {
            flexGrow: 1,
            backgroundColor: colors.background,
            paddingHorizontal: isPortrait ? width * 0.04 : height * 0.15,
        },
        subContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        dropdown: {
            borderRadius: 12,
            backgroundColor: colors.searchBackground,
            borderWidth: 1,
            borderColor: colors.border,
            minHeight: 40,
            width: isPortrait ? '26%' : '30%',
            paddingHorizontal: 8,
        },
        dropdownContainer: {
            backgroundColor: colors.searchBackground,
            borderColor: colors.border,
            borderRadius: 8,
            maxHeight: 500,
            width: isPortrait ? '26%' : '30%',
        },
        dropdownTextColor: colors.text,
        placeholder: {
            color: colors.placeholderText,
            fontSize: 14,
        },
        text: {
            color: colors.text,
            fontSize: 14,
        },
        arrowIcon: {
            tintColor: colors.placeholderText,
        },
        tickIcon: {
            tintColor: colors.text,
        },
        iconContainer: {
            right: 10,
        },
        gridContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
        },
        gridItem: {
            width: isPortrait ? '100%' : '48%',
            marginBottom: 12,
        },
        card: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.cardBackground,
            borderRadius: 16,
            padding: 16,
            borderWidth: 1,
            borderColor: colors.border,
            elevation: 2,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
        },
        cardSelected: {
            borderColor: '#1E90FF',
            borderWidth: 2,
            backgroundColor: 'rgba(30, 144, 255, 0.1)',
        },
        checkboxContainer: {
            marginRight: 12,
            paddingVertical: 4,
        },
        cardContent: {
            flex: 1,
        },
        cardTitleContainer: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        numberBadge: {
            backgroundColor: '#00CBA9',
            borderRadius: 8,
            paddingVertical: 5,
            marginRight: 12,
            minWidth: 35,
            alignItems: 'center',
            justifyContent: 'center',
        },
        textBadge: {
            backgroundColor: '#FFC107',
            borderRadius: 8,
            paddingVertical: 5,
            marginRight: 12,
            minWidth: 35,
            alignItems: 'center',
            justifyContent: 'center',
        },
        badgeText: {
            color: '#fff',
            fontSize: 14,
            fontWeight: 'bold',
        },
        cardTitle: {
            color: colors.text,
            fontSize: 16,
            fontWeight: 'bold',
        },
        cardDetails: {
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 5,
        },
        cardSubtitle: {
            color: colors.subText,
            fontSize: 13,
            marginBottom: 2,
        },
        cardDate: {
            color: colors.subText,
            fontSize: 14,
        },
        iconButtonContainer: {
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'flex-end',
            position: 'absolute',
            top: 0,
            right: -12,
        },
        iconButton: {
            position: 'absolute',
            top: -10,
            right: -10,
            padding: 8,
        },
        nodatacontainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 40,
        },
        noDataText: {
            color: colors.subText,
            fontSize: 14,
        },
    });
};