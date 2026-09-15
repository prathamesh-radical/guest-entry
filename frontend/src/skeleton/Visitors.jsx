import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

export default function VisitorsSkeleton({ theme = 'Dark' }) {
    const { height, width } = Dimensions.get('window');
    const isPortrait = width < height;
    const shimmerColors = theme === 'Light'
        ? ['#e8e8e8', '#f8f8f8', '#e8e8e8']
        : ['#252d35', '#394550', '#252d35'];

    const colors = theme === 'Light'
        ? { background: '#f5f5f5', cardBackground: '#ffffff', border: '#e8e8e8' }
        : { background: '#12171C', cardBackground: '#1E242B', border: '#2A2A2A' };

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.background,
            paddingHorizontal: isPortrait ? width * 0.04 : width * 0.08,
            paddingTop: 12,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            paddingBottom: 14,
        },
        backButton: {
            width: 36,
            height: 36,
            borderRadius: 18,
        },
        titleWrap: {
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
            borderRadius: 14,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 16,
            gap: 14,
        },
        searchRow: {
            flexDirection: 'row',
            gap: 8,
            marginBottom: 6,
        },
        searchBar: {
            flex: 1,
            height: 42,
            borderRadius: 10,
        },
        sortBar: {
            width: 42,
            height: 42,
            borderRadius: 10,
        },
        filterLine: {
            width: '60%',
            height: 38,
            borderRadius: 10,
            marginBottom: 8,
        },
        statsRow: {
            flexDirection: 'row',
            gap: 10,
            marginVertical: 6,
        },
        statCard: {
            flex: 1,
            height: 74,
            borderRadius: 12,
        },
        cardRow: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 12,
            marginTop: 8,
        },
        listCard: {
            width: '100%',
            height: 170,
            borderRadius: 14,
        },
    });

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.backButton} />
                <View style={styles.titleWrap}>
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.titleBar} />
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.subtitleBar} />
                </View>
            </View>

            <View style={styles.panel}>
                <View style={styles.searchRow}>
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.searchBar} />
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.sortBar} />
                </View>
                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.filterLine} />

                <View style={styles.statsRow}>
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.statCard} />
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.statCard} />
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.statCard} />
                </View>
            </View>

            <View style={styles.cardRow}>
                {[1, 2, 3].map((item) => (
                    <ShimmerPlaceholder
                        key={`visitor-card-${item}`}
                        shimmerColors={shimmerColors}
                        style={styles.listCard}
                    />
                ))}
            </View>
        </View>
    );
}
