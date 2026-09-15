import React from 'react';
import { Dimensions, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { Styles } from '../styles/Apartment';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

export default function ApartmentSkeleton({ theme = 'Dark' }) {
    const { height, width } = Dimensions.get('window');
    const isPortrait = width < height;
    const styles = Styles({ width, height, isPortrait, theme });
    const shimmerColors = theme === 'Light'
        ? ['#e8e8e8', '#f8f8f8', '#e8e8e8']
        : ['#252525', '#3a3a3a', '#252525'];

    return (
        <View style={styles.container}>
            <View style={styles.skeletonHeaderContainer}>
                <View style={styles.skeletonHeaderLeft}>
                    <ShimmerPlaceholder
                        shimmerColors={shimmerColors}
                        style={styles.skeletonBackButton}
                    />
                    <ShimmerPlaceholder
                        shimmerColors={shimmerColors}
                        style={styles.skeletonHeaderTitle}
                    />
                </View>
                <ShimmerPlaceholder
                    shimmerColors={shimmerColors}
                    style={styles.skeletonAddButton}
                />
            </View>

            <View style={styles.skeletonScrollContainer}>
                <View style={styles.skeletonSearchContainer}>
                    <ShimmerPlaceholder
                        shimmerColors={shimmerColors}
                        style={styles.skeletonSearch}
                    />
                    <ShimmerPlaceholder
                        shimmerColors={shimmerColors}
                        style={styles.skeletonDropdown}
                    />
                </View>

                <View style={styles.gridContainer}>
                    {[1, 2, 3, 4, 5, 6].map(item => (
                        <View key={`apartment-card-${item}`} style={styles.gridItem}>
                            <ShimmerPlaceholder
                                shimmerColors={shimmerColors}
                                style={styles.skeletonCard}
                            />
                        </View>
                    ))}
                </View>
            </View>
        </View>
    );
}