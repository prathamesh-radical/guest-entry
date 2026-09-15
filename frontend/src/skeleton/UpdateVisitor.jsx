import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

export default function UpdateVisitorSkeleton({ theme = 'Dark' }) {
    const { height, width } = Dimensions.get('window');
    const isPortrait = width < height;
    const shimmerColors = theme === 'Light'
        ? ['#e8e8e8', '#f8f8f8', '#e8e8e8']
        : ['#252d35', '#394550', '#252d35'];

    const colors = theme === 'Light'
        ? { background: '#f5f5f5', cardBackground: '#ffffff', border: '#e8e8e8' }
        : { background: '#152019', cardBackground: '#1C1F1D', border: '#2A2A2A' };

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.background,
            paddingHorizontal: isPortrait ? width * 0.04 : width * 0.18,
            paddingTop: 10,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 12,
            gap: 12,
        },
        backButton: {
            width: 36,
            height: 36,
            borderRadius: 18,
        },
        headerTextWrap: {
            flex: 1,
            gap: 8,
        },
        titleBar: {
            width: '55%',
            height: 20,
            borderRadius: 8,
        },
        subtitleBar: {
            width: '42%',
            height: 12,
            borderRadius: 6,
        },
        panel: {
            backgroundColor: colors.cardBackground,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 16,
            padding: 18,
            gap: 16,
        },
        sectionHeader: {
            width: '48%',
            height: 16,
            borderRadius: 8,
            marginBottom: 10,
        },
        row: {
            flexDirection: 'row',
            gap: 12,
        },
        field: {
            flex: 1,
            height: 42,
            borderRadius: 8,
        },
        fieldLarge: {
            height: 52,
            borderRadius: 8,
        },
        counterRow: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 2,
            gap: 12,
        },
        counterBox: {
            width: '48%',
            height: 36,
            borderRadius: 10,
        },
        button: {
            height: 46,
            borderRadius: 12,
            marginTop: 10,
        },
    });

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.backButton} />
                <View style={styles.headerTextWrap}>
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.titleBar} />
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.subtitleBar} />
                </View>
            </View>

            <View style={styles.panel}>
                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.sectionHeader} />
                <View style={styles.row}>
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.field} />
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.field} />
                </View>
                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.fieldLarge} />
                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.fieldLarge} />
                <View style={styles.counterRow}>
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.counterBox} />
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.counterBox} />
                </View>

                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.sectionHeader} />
                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.fieldLarge} />

                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.sectionHeader} />
                <View style={styles.row}>
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.field} />
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.field} />
                </View>

                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.sectionHeader} />
                <View style={styles.row}>
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.field} />
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.field} />
                </View>
                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.fieldLarge} />
                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.button} />
            </View>
        </View>
    );
}
