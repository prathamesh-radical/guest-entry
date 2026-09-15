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
        cardTitle: '#fff',
    },
};

export const Styles = ({ width, height, isPortrait, theme = 'Dark' }) => {
    const colors = themeColors[theme] || themeColors.Dark;

    return StyleSheet.create({
        container: {
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: colors.background,
        },
        scrollContainer: {
            flexGrow: 1,
            alignContent: "center",
            paddingVertical: isPortrait ? "3%" : "2%",
            paddingHorizontal: isPortrait ? "3%" : "3%",
            backgroundColor: colors.background,
        },
        header: {
            flexDirection: "row",
            justifyContent: "center",
            alignContent: "center",
        },
        headerText: {
            color: colors.heading,
            fontSize: 17,
            fontWeight: "bold",
        },
        heading: {
            fontSize: 15,
            fontWeight: "bold",
            marginTop: 5,
            marginBottom: 10,
            color: colors.subText,
            textAlign: "center",
        },
        cardContainer: {
            flex: 1,
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            gap: 15,
            marginBottom: 15,
            width: "100%",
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
            color: colors.cardTitle,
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
            color: "#fff",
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
        headingTwoContainer: {
            flex: 1,
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            gap: 10,
            marginBottom: 10,
        },
        headingTwo: {
            fontSize: 15,
            fontWeight: "bold",
            color: colors.text,
        },
        divider: {
            borderColor: colors.heading,
            borderWidth: 1,
            width: isPortrait ? "57%" : "70%",
            alignSelf: "center",
        },
        analyticsContainer: {
            gap: 12,
            marginBottom: 20,
            marginHorizontal: !isPortrait && "3%",
        },
        analyticsCard: {
            backgroundColor: colors.cardBackground,
            borderRadius: 10,
            padding: 15,
            elevation: 105,
        },
        analyticsHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
        },
        analyticsValue: {
            fontSize: 18,
            fontWeight: "bold",
            color: colors.text,
            marginTop: 5,
        },
        analyticsProgressContainer: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
        },
        analyticsLabelContainer: {
            flexDirection: "row",
            gap: 10,
        },
        analyticsLabel: {
            fontSize: 13,
            color: colors.cardText,
            marginTop: 2,
        },
        analyticsIconContainer: {
            position: "absolute",
            right: 0,
            top: "1%",
            backgroundColor: "#a64dff",
            padding: 8,
            borderRadius: 10,
            elevation: 10,
        },
        progressLine: {
            height: 2,
            width: "90%",
            backgroundColor: "transparent",
            borderRadius: 5,
        },
        regiterButtonContainer: {
            flex: 1,
            justifySelf: "center",
            alignSelf: "center",
            paddingVertical: 3,
            borderRadius: 10,
            elevation: 10,
            boxShadow: "rgba(99, 102, 241, 0.776) 0px 0px 29.2732px 0px",
            width: isPortrait ? "100%" : "90%",
        },
        registerButton: {
            backgroundColor: "transparent",
        },
        registerButtonLabel: {
            color: colors.btnText,
        },
        grpBtn: {
            flex: 1,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 15,
            marginHorizontal: isPortrait ? "0%" : "3%",
        },
        buildButton: {
            paddingVertical: 3,
            width: "48%",
            borderRadius: 10,
            backgroundColor: colors.cardBackground,
            borderWidth: 1,
            borderColor: colors.border
        },

        // Skeleton Styles

        skeletonBase: {
            backgroundColor: theme === 'Light' ? '#e8e8e8' : '#252d35',
        },
        skeletonScrollContainer: {
            flex: 1,
            width: '100%',
            paddingVertical: isPortrait ? '3%' : '2%',
            paddingHorizontal: isPortrait ? '3%' : '3%',
        },
        skeletonHeader: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 8,
        },
        skeletonIcon: {
            width: 20,
            height: 20,
            borderRadius: 4,
        },
        skeletonHeaderText: {
            width: '58%',
            height: 20,
            borderRadius: 5,
        },
        skeletonHeading: {
            width: '70%',
            height: 16,
            borderRadius: 5,
            alignSelf: 'center',
            marginTop: 8,
            marginBottom: 15,
        },
        skeletonCard: {
            width: isPortrait ? '47.9%' : '46%',
            height: 120,
            borderRadius: 10,
        },
        skeletonSectionHeading: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            marginBottom: 10,
            marginTop: 250,
        },
        skeletonSectionIcon: {
            width: 20,
            height: 20,
            borderRadius: 4,
        },
        skeletonSectionText: {
            width: 120,
            height: 18,
            borderRadius: 5,
        },
        skeletonDivider: {
            flex: 1,
            height: 2,
            borderRadius: 2,
        },
        skeletonAnalyticsCard: {
            width: '100%',
            height: 82,
            borderRadius: 10,
        },
        skeletonRegisterButton: {
            width: isPortrait ? '100%' : '90%',
            height: 52,
            borderRadius: 10,
            alignSelf: 'center',
        },
        skeletonActionButton: {
            width: '48%',
            height: 52,
            borderRadius: 10,
        },
    });
};