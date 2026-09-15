import React from 'react';
import { Dimensions, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { Styles } from '../styles/Profile';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

export default function ProfileSkeleton({ theme = 'Dark' }) {
    const { height, width } = Dimensions.get('window');
    const isPortrait = width < height;
    const styles = Styles({ width, height, isPortrait, theme });
    const shimmerColors = theme === 'Light'
        ? ['#e8e8e8', '#f8f8f8', '#e8e8e8']
        : ['#252d35', '#394550', '#252d35'];

    return (
        <View style={styles.container}>
            <View style={styles.skeletonHeader}>
                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.skeletonBackButton} />
                <View>
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.skeletonHeaderTitle} />
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.skeletonHeaderSubtitle} />
                </View>
            </View>

            <View style={styles.scrollContent}>
                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.skeletonProfileCard} />

                <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.skeletonSectionContainer} />

                <View style={styles.skeletonStatRow}>
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.skeletonStatCard} />
                    <ShimmerPlaceholder shimmerColors={shimmerColors} style={styles.skeletonStatCard} />
                </View>
            </View>
        </View>
    );
}
