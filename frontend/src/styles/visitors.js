import { StyleSheet } from "react-native";

export const themeColors = {
    Dark: {
        background: '#12171C',
        cardBackground: '#1E242B',
        text: '#fff',
        btnText: '#fff',
        subText: '#B0BEC5',
        label: '#B0BEC5',
        border: 'rgba(255, 255, 255, 0.1)',
        inputBackground: '#1D2C2D',
        inputBorder: '#1E88E5',
        heading: '#1A78D4',
        cardText: '#BACFE7',
        cardTitle: '#D2E3F4',
        filterBg: '#0f1419',
        filterInputBg: '#252d36',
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
        heading: '#1A78D4',
        cardText: '#555',
        cardTitle: '#1a1f26',
        filterBg: '#f0f0f0',
        filterInputBg: '#ffffff',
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
            alignItems: 'center',
            padding: 10,
            backgroundColor: colors.background,
            paddingHorizontal: isPortrait ? 0 : "1%",
            elevation: 8,
            shadowColor: colors.shadowColor
        },
        leftHeader: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center'
        },
        headerTitle: {
            fontSize: 20,
            fontWeight: 'bold',
            color: colors.text,
        },
        headerSubtitle: {
            fontSize: 13,
            color: colors.subText,
        },
        btnContainer: {
            flexDirection: 'row',
            gap: 20,
            justifyContent: 'center',
            alignItems: 'center',
            marginRight: 8,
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
        filterSection: {
            flex: 1,
            backgroundColor: colors.cardBackground,
            padding: 16,
            paddingTop: 10,
            marginTop: 10,
            marginBottom: isPortrait ? "4%" : "3%",
            borderRadius: 10,
            marginHorizontal: isPortrait ? "3%" : 0,
            elevation: 10,
        },
        filterMainContainer: {
            flex: 1,
            flexDirection: !isPortrait && 'row',
            justifyContent: !isPortrait && 'space-between',
            alignItems: !isPortrait && 'center',
            gap: 5,
            width: '100%',
        },
        filterSubContainer: {
            flex: 1,
            justifyContent: 'center',
            marginRight: isPortrait ? 0 : "3%"
        },
        sectionTitleContainer: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            marginBottom: 10,
        },
        sectionTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: colors.text,
        },
        searchRow: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 10,
            gap: 5,
            width: '100%',
        },
        searchContainer: {
            flex: 1,
        },
        searchBar: {
            backgroundColor: colors.filterInputBg,
            borderRadius: 8,
            elevation: 0,
            height: 40,
            width: "97%",
            borderWidth: 1,
            borderColor: colors.border,
        },
        searchInput: {
            color: colors.text,
            fontSize: 14,
            marginTop: isPortrait ? "-4%" : "-0.7%",
        },
        filterButton: {
            backgroundColor: colors.filterInputBg,
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 8,
            flexDirection: 'row',
            alignItems: 'center',
            minWidth: 100,
            borderWidth: 1,
            borderColor: colors.border,
        },
        filterButtonText: {
            color: colors.text,
            fontSize: 14,
            fontWeight: '500',
        },
        filterIcon: {
            margin: 0,
            padding: 0,
        },
        filterByDateButton: {
            flex: 1,
            gap: 5,
            backgroundColor: colors.filterInputBg,
            borderRadius: 8,
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 10,
            height: 40,
            borderWidth: 1,
            borderColor: colors.border,
        },
        filterDateContainer: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
        },
        filterPlaceholder: {
            color: colors.subText,
            fontSize: 14,
        },
        selectedDate: {
            color: colors.text,
            fontSize: 14,
        },
        closeBtn: {
            borderColor: "red",
        },
        calendarIcon: {
            margin: 0,
            marginRight: 4,
        },
        statsRow: {
            flex: 1,
            flexDirection: 'row',
            gap: isPortrait ? 10 : 20,
        },
        statsContainer: {
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 12,
            paddingLeft: isPortrait ? 13 : 20,
            paddingVertical: 10,
        },
        statCard: {
            flex: 1,
            borderRadius: 12,
            paddingVertical: 10,
            paddingHorizontal: 13,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        statContent: {
            flex: 1,
        },
        statLabel: {
            fontSize: 12,
            color: 'rgba(255, 255, 255, 0.8)',
        },
        statValue: {
            fontSize: 24,
            fontWeight: 'bold',
            color: '#fff',
        },
        statIcon: {
            margin: 0,
            position: 'absolute',
            right: isPortrait ? 0 : 13,
        },
        listContainer: {
            flex: 1,
        },
        listContent: {
            paddingTop: 8,
            marginHorizontal: isPortrait ? 0 : "2%",
        },
        visitorListContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: isPortrait ? 'center' : 'space-between',
            paddingHorizontal: isPortrait ? "3%" : 0,
            zIndex: -1
        },
        gridItem: {
            width: isPortrait ? "100%" : "49%",
            marginBottom: 15,
        },
        visitorCard: {
            backgroundColor: colors.cardBackground,
            borderRadius: 12,
            padding: 15,
            paddingBottom: 10,
            borderLeftWidth: 3,
            borderLeftColor: '#6600ff',
            boxShadow: '0px 2px 4px #6600ff',
            zIndex: -1,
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
        cardHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 5,
        },
        cardHeaderLeft: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
        },
        visitorNumber: {
            backgroundColor: colors.filterInputBg,
            fontSize: 14,
            paddingHorizontal: 8,
            borderRadius: 8,
            color: colors.label,
            fontWeight: 'bold',
            borderWidth: 1,
            borderColor: colors.border,
        },
        visitorName: {
            fontSize: 16,
            fontWeight: 'bold',
            color: colors.text,
        },
        statusBadge: {
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 12,
        },
        statusText: {
            fontSize: 11,
            color: '#fff',
            fontWeight: '600',
            textTransform: 'lowercase',
        },
        dateTime: {
            fontSize: 12,
            color: colors.subText,
        },
        cardBody: {
            gap: 0,
            padding: 0,
            margin: 0
        },
        infoRow: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        infoIcon: {
            margin: 0,
        },
        infoText: {
            fontSize: 13,
            color: colors.cardText,
        },
        iconButtonContainer: {
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'flex-end',
            position: 'absolute',
            top: -10,
            right: -12,
        },
        iconButton: {
            position: 'absolute',
            top: -10,
            right: -10,
            padding: 8,
        },
        noDataContainer: {
            padding: 40,
            alignItems: 'center',
        },
        noDataText: {
            fontSize: 16,
            color: colors.subText,
        },
    });
};