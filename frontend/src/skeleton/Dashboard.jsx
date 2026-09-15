import React from 'react';
import { Dimensions, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';
import { Styles } from '../styles/Dashboard';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

export default function DashboardSkeleton({ theme = 'Dark' }) {
	const { height, width } = Dimensions.get('window');
	const isPortrait = width < height;
	const styles = Styles({ width, height, isPortrait, theme });
	const shimmerColors = theme === 'Light'
		? ['#e8e8e8', '#f8f8f8', '#e8e8e8']
		: ['#252d35', '#394550', '#252d35'];

	const shimmerStyle = { backgroundColor: styles.skeletonBase.backgroundColor };

	return (
		<View style={styles.container}>
			<View style={styles.skeletonScrollContainer}>
				<View style={styles.skeletonHeader}>
					<ShimmerPlaceholder
						shimmerColors={shimmerColors}
						style={[styles.skeletonIcon, shimmerStyle]}
					/>
					<ShimmerPlaceholder
						shimmerColors={shimmerColors}
						style={[styles.skeletonHeaderText, shimmerStyle]}
					/>
					<ShimmerPlaceholder
						shimmerColors={shimmerColors}
						style={[styles.skeletonIcon, shimmerStyle]}
					/>
				</View>
				<ShimmerPlaceholder
					shimmerColors={shimmerColors}
					style={[styles.skeletonHeading, shimmerStyle]}
				/>

				<View style={styles.cardContainer}>
					{[1, 2, 3, 4].map(item => (
						<ShimmerPlaceholder
							key={`top-card-${item}`}
							shimmerColors={shimmerColors}
							style={[styles.skeletonCard, shimmerStyle]}
						/>
					))}
				</View>

				<View style={styles.skeletonSectionHeading}>
					<ShimmerPlaceholder
						shimmerColors={shimmerColors}
						style={[styles.skeletonSectionIcon, shimmerStyle]}
					/>
					<ShimmerPlaceholder
						shimmerColors={shimmerColors}
						style={[styles.skeletonSectionText, shimmerStyle]}
					/>
					<ShimmerPlaceholder
						shimmerColors={shimmerColors}
						style={[styles.skeletonDivider, shimmerStyle]}
					/>
				</View>
				<View style={styles.analyticsContainer}>
					{[1, 2, 3, 4, 5].map(item => (
						<ShimmerPlaceholder
							key={`analytics-${item}`}
							shimmerColors={shimmerColors}
							style={[styles.skeletonAnalyticsCard, shimmerStyle]}
						/>
					))}
				</View>

				<View style={styles.skeletonSectionHeading}>
					<ShimmerPlaceholder
						shimmerColors={shimmerColors}
						style={[styles.skeletonSectionIcon, shimmerStyle]}
					/>
					<ShimmerPlaceholder
						shimmerColors={shimmerColors}
						style={[styles.skeletonSectionText, shimmerStyle]}
					/>
					<ShimmerPlaceholder
						shimmerColors={shimmerColors}
						style={[styles.skeletonDivider, shimmerStyle]}
					/>
				</View>
				<ShimmerPlaceholder
					shimmerColors={shimmerColors}
					style={[styles.skeletonRegisterButton, shimmerStyle]}
				/>
				<View style={styles.grpBtn}>
					{[1, 2].map(item => (
						<ShimmerPlaceholder
							key={`action-${item}`}
							shimmerColors={shimmerColors}
							style={[styles.skeletonActionButton, shimmerStyle]}
						/>
					))}
				</View>
			</View>
		</View>
	);
}
