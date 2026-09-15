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
        inputBackground: '#ffffff',
        buttonBg: '#f0f0f0',
        sectionCard: '#ffffff',
        heading: '#1A78D4',
        cardText: '#555',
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
        scrollContainer: {
            paddingVertical: 5,
            paddingHorizontal: isPortrait ? 16 : "7%",
        },
        header: {
            flexDirection: 'row',
            paddingVertical: 10,
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: colors.background,
            elevation: 10,
            shadowColor: colors.shadowColor
        },
        headerRow: {
            flexDirection: 'row',
            alignItems: 'center',
        },
        title: {
            fontSize: 20,
            fontWeight: 'bold',
            color: colors.text,
        },
        subtitle: {
            fontSize: 14,
            color: colors.subText,
        },
        buttonContainer: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: 10,
            gap: "5%",
            marginRight: !isPortrait && "2.5%",
        },
        exportButton: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.buttonBg,
            paddingHorizontal: 10,
            height: 40,
            borderRadius: 8,
            marginRight: 5,
            gap: 6,
            borderWidth: 1,
            borderColor: colors.border,
        },
        exportText: {
            color: '#4ade80',
            fontSize: 14,
            fontWeight: '600',
        },
        periodSelector: {
            flexDirection: 'row',
            backgroundColor: colors.buttonBg,
            borderRadius: 8,
            padding: 4,
            marginTop: 5,
            marginBottom: 10,
            borderWidth: 1,
            borderColor: colors.border,
        },
        periodButton: {
            flex: 1,
            paddingVertical: 8,
            paddingHorizontal: 4,
            borderRadius: 6,
            alignItems: 'center',
        },
        periodButtonActive: {
            backgroundColor: colors.heading,
        },
        periodText: {
            color: colors.subText,
            fontSize: 13,
            fontWeight: '500',
        },
        periodTextActive: {
            color: '#fff',
        },
        cardContentContainer: {
            padding: 12,
            borderRadius: 10,
            width: "47.9%",
        },
        contentWrap: {
            flex: 1,
            flexDirection: "row",
            justifyContent: "space-between",
        },
        cardTitle: {
            color: '#fff',
            fontWeight: "bold",
            marginTop: 5,
            fontSize: 13,
        },
        iconMainContainer: {
            padding: 10,
            paddingBottom: 18,
            paddingLeft: 18,
            position: "absolute",
            borderTopRightRadius: 10,
            borderBottomLeftRadius: 50,
        },
        iconContainer: {
            padding: 8,
            borderRadius: 12,
            shadowColor: '#fff',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.8,
            shadowRadius: 4,
            elevation: 10,
        },
        cardSubTitle: {
            textAlign: "left",
            fontSize: 30,
            color: colors.text,
            fontWeight: "bold",
        },
        textContainer: {
            flex: 1,
            marginTop: 10,
        },
        cardText: {
            color: '#fff',
            fontSize: 13,
        },
        metricsGrid: {
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            gap: "5%",
            marginBottom: 15,
        },
        metricChange: {
            position: "absolute",
            bottom: 18,
            left: 13,
            fontSize: 13,
            color: '#e0f2fe',
        },
        sectionCard: {
            backgroundColor: colors.sectionCard,
            borderRadius: 12,
            padding: 16,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: colors.border,
        },
        sectionHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 16,
            gap: 8,
        },
        sectionDot: {
            width: 8,
            height: 8,
            borderRadius: 4,
        },
        sectionTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: colors.text,
            flex: 1,
        },
        vehicleItem: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#2563eb',
            padding: 14,
            borderRadius: 8,
            marginBottom: 8,
        },
        vehicleItemBike: {
            backgroundColor: '#1e3a5f',
        },
        vehicleLabel: {
            fontSize: 15,
            color: '#ffffff',
            fontWeight: '500',
        },
        vehicleBadge: {
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            paddingHorizontal: 12,
            paddingVertical: 4,
            borderRadius: 12,
        },
        vehicleCount: {
            fontSize: 14,
            color: '#ffffff',
            fontWeight: '600',
        },
        popularVehicle: {
            backgroundColor: '#0d4a3e',
            padding: 12,
            borderRadius: 8,
            flexDirection: 'column',
            gap: 8,
            marginTop: 8,
        },
        popularLabel: {
            fontSize: 13,
            color: '#4ade80',
            fontWeight: '500',
        },
        popularValue: {
            fontSize: 13,
            color: '#ffffff',
        },
        timeInsightItem: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 12,
            paddingHorizontal: 14,
            borderRadius: 8,
            marginBottom: 8,
        },
        timeInsightGold: {
            backgroundColor: '#78350f',
        },
        timeInsightGreen: {
            backgroundColor: '#0d4a3e',
        },
        timeInsightBlue: {
            backgroundColor: '#1e3a8a',
        },
        timeInsightLabel: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        timeInsightIcon: {
            width: 8,
            height: 8,
            borderRadius: 2,
        },
        timeInsightText: {
            fontSize: 14,
            color: '#ffffff',
            fontWeight: '500',
        },
        timeInsightValue: {
            fontSize: 14,
            fontWeight: '600',
        },
        timeInsightValueGold: {
            color: '#fbbf24',
        },
        timeInsightValueGreen: {
            color: '#4ade80',
        },
        timeInsightValueBlue: {
            color: '#60a5fa',
        },
        performanceCard: {
            backgroundColor: colors.sectionCard,
            borderRadius: 12,
            padding: 16,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: colors.border,
        },
        performanceLabel: {
            fontSize: 15,
            color: colors.text,
            marginBottom: 12,
            fontWeight: '500',
        },
        performanceBar: {
            height: 8,
            backgroundColor: colors.buttonBg,
            borderRadius: 4,
            overflow: 'hidden',
            marginBottom: 8,
            borderWidth: 1,
            borderColor: colors.border,
        },
        performanceProgress: {
            height: '100%',
            backgroundColor: '#4ade80',
            borderRadius: 4,
        },
        performanceScore: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
        },
        performanceScoreText: {
            fontSize: 13,
            color: colors.subText,
        },
        performanceBadge: {
            backgroundColor: '#0d4a3e',
            paddingHorizontal: 12,
            paddingVertical: 4,
            borderRadius: 6,
        },
        performanceBadgeText: {
            fontSize: 12,
            color: '#4ade80',
            fontWeight: '600',
        },
        skeletonHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingVertical: 10,
            paddingHorizontal: 8,
        },
        skeletonBackButton: {
            width: 32,
            height: 32,
            borderRadius: 16,
        },
        skeletonHeaderTitle: {
            width: 180,
            height: 22,
            borderRadius: 5,
            marginBottom: 4,
        },
        skeletonHeaderSubtitle: {
            width: 140,
            height: 16,
            borderRadius: 5,
        },
        skeletonButtonRow: {
            flexDirection: 'row',
            justifyContent: 'flex-end',
            gap: 10,
            marginBottom: 12,
        },
        skeletonActionButton: {
            width: 63,
            height: 36,
            borderRadius: 8,
        },
        skeletonPeriodSelector: {
            width: '100%',
            height: 42,
            borderRadius: 8,
            marginBottom: 12,
        },
        skeletonMetricRow: {
            flexDirection: 'row',
            gap: '5%',
            marginBottom: 15,
        },
        skeletonMetricCard: {
            width: '47.9%',
            height: 120,
            borderRadius: 10,
        },
        skeletonSectionCard: {
            width: '100%',
            height: 230,
            borderRadius: 12,
            marginBottom: 16,
        },
        skeletonPerformanceCard: {
            width: '100%',
            height: 150,
            borderRadius: 12,
        },
    });
};