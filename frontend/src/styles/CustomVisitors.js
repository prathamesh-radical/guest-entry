import { StyleSheet } from "react-native";

export const themeColors = {
    Dark: {
        background: '#12171C',
        cardBackground: '#1E242B',
        containerBackground: '#0f1419',
        text: '#fff',
        subText: '#B0BEC5',
        label: '#B0BEC5',
        border: 'rgba(255, 255, 255, 0.1)',
        inputBackground: '#252d36',
        inputBorder: '#1E88E5',
        heading: '#1A78D4',
        cardText: '#cbd5e1',
        cardTitle: '#D2E3F4',
        filterPlaceholder: '#888',
        shadowColor: '#fff'
    },
    Light: {
        background: '#f5f5f5',
        cardBackground: '#ffffff',
        containerBackground: '#efefef',
        text: '#1a1f26',
        subText: '#666',
        label: '#555',
        border: 'rgba(0, 0, 0, 0.1)',
        inputBackground: '#ffffff',
        inputBorder: '#1E88E5',
        heading: '#1A78D4',
        cardText: '#555',
        cardTitle: '#1a1f26',
        filterPlaceholder: '#999',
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
            paddingBottom: 12,
            backgroundColor: colors.background,
            paddingHorizontal: isPortrait ? 0 : "1%",
            alignItems: 'flex-start',
            elevation: 10,
            shadowColor: colors.shadowColor
        },
        headerTitle: {
            fontSize: 20,
            fontWeight: 'bold',
            color: colors.text,
        },
        headerSubtitle: {
            fontSize: 14,
            color: colors.subText,
        },
        filterByDateButton: {
            flex: 1,
            gap: 5,
            backgroundColor: colors.inputBackground,
            borderRadius: 8,
            flexDirection: 'row',
            alignItems: 'center',
            height: 45,
            borderWidth: 1,
            borderColor: colors.border,
        },
        filterDateContainer: {
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingHorizontal: 12,
        },
        filterPlaceholder: {
            color: colors.filterPlaceholder,
            fontSize: 14,
        },
        selectedDate: {
            color: colors.text,
            fontSize: 14,
        },
        filterSection: {
            flex: 1,
            backgroundColor: colors.containerBackground,
            padding: 16,
            paddingTop: 10,
            marginVertical: isPortrait ? "4%" : "2%",
            borderRadius: 10,
            borderWidth: 1,
            borderColor: colors.border,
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
            marginRight: isPortrait ? 0 : "3%",
            width: '100%',
        },
        sectionTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: colors.text,
            marginBottom: 10,
        },
        searchRow: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 12,
            gap: 5,
            width: '100%',
        },
        searchBar: {
            backgroundColor: colors.inputBackground,
            borderRadius: 8,
            elevation: 0,
            height: 40,
            width: isPortrait ? "67%" : "68%",
            marginRight: 5,
            borderWidth: 1,
            borderColor: colors.border,
        },
        searchInput: {
            color: colors.text,
            fontSize: 14,
            marginTop: isPortrait ? "-4%" : "-2%",
            width: "61%",
        },
        statsRow: {
            flex: 1,
            flexDirection: 'row',
            gap: isPortrait ? 10 : 20,
            marginTop: 12,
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
        statLabel: {
            color: '#fff',
            fontSize: 12,
            opacity: 0.9,
        },
        statContent: {
            flex: 1,
        },
        statNumber: {
            color: '#fff',
            fontSize: 24,
            fontWeight: 'bold',
        },
        statIcon: {
            margin: 0,
            position: 'absolute',
            right: isPortrait ? 0 : 13,
        },
        scrollView: {
            flex: 1,
        },
        scrollContainer: {
            padding: 15,
            paddingTop: 0,
            paddingHorizontal: "3%",
        },
        visitorListContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: isPortrait ? 'center' : 'space-between',
            gap: isPortrait ? 0 : 12,
        },
        visitorCard: {
            backgroundColor: colors.cardBackground,
            borderRadius: 12,
            padding: 15,
            marginBottom: isPortrait ? 15 : 5,
            width: isPortrait ? "100%" : "49%",
            borderLeftWidth: 3,
            borderLeftColor: '#6600ff',
            boxShadow: '0px 2px 4px #6600ff',
        },
        cardHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 5,
        },
        cardHeaderLeft: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            flex: 1,
        },
        visitorNumber: {
            backgroundColor: colors.containerBackground,
            fontSize: 14,
            paddingVertical: 3,
            paddingHorizontal: 8,
            borderRadius: 8,
            color: colors.subText,
            fontWeight: 'bold',
            borderWidth: 1,
            borderColor: colors.border,
        },
        visitorName: {
            color: colors.text,
            fontSize: 16,
            fontWeight: 'bold',
        },
        dateTime: {
            color: colors.subText,
            fontSize: 12,
        },
        cardBody: {
            gap: 0,
        },
        infoRow: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        infoIcon: {
            margin: 0,
            marginRight: 4,
        },
        infoText: {
            color: colors.cardText,
            fontSize: 13,
            flex: 1,
        },
        noDataContainer: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 60,
        },
        noDataText: {
            color: colors.subText,
            fontSize: 16,
        },
        closeBtn: {
            borderColor: "red",
        },
    });
};