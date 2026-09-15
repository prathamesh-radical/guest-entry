import { RefreshControl, ScrollView, View, Text, Dimensions, TextInput as RNTextInput, TextInput } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import useFunctions from '../hooks/useFunctions';
import { AnimatedScreen } from '../components/AnimatedScreen';
import { useCallback, useContext, useState, useMemo } from 'react';
import { MyContext } from '../context/ContextProvider';
import { ActivityIndicator, Avatar, Button, Divider, Icon, IconButton } from 'react-native-paper';
import { Styles } from '../styles/Profile';
import LinearGradient from 'react-native-linear-gradient';
import ProfileSkeleton from '../skeleton/Profile';

export default function ProfileScreen() {
    const {
        loading, loader, userData, refreshKey, refreshing, onRefresh, visitorData, orientation, setGradientColor, userDataToUpdate, handleChange, appTheme
    } = useContext(MyContext);
    const { Wrapper, handleUpdateUserData } = useFunctions();

    const route = useRoute();
    const navigation = useNavigation();
    const [isEditing, setIsEditing] = useState(false);

    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });
    const userName = userData[0]?.first_name + ' ' + userData[0]?.last_name;
    const initials = (userData[0]?.first_name?.[0] || '').toUpperCase() + (userData[0]?.last_name?.[0] || '').toUpperCase();

    let daysActive = 0;
    if (userData[0]?.date) {
        const joinDate = new Date(userData[0].date);
        const today = new Date();
        const diffTime = Math.abs(today - joinDate);
        daysActive = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    const thisMonthVisitors = useMemo(() => {
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();

        return visitorData?.filter(visitor => {
            if (!visitor.date) return false;
            const visitorDate = new Date(visitor.date);
            return visitorDate.getMonth() === currentMonth && visitorDate.getFullYear() === currentYear;
        })?.length || 0;
    }, [visitorData]);

    useFocusEffect(
        useCallback(() => {
            Wrapper(route);
            setGradientColor(['#E84E49', '#F8A634']);
            return;
        }, [refreshKey])
    );

    const handleSave = async (event) => {
        event.preventDefault();
        await handleUpdateUserData(event);
        setIsEditing(false);
    };

    const toggleEditMode = (event) => {
        if (isEditing) {
            handleSave(event);
        } else {
            setIsEditing(true);
        }
    };

    if (loading || loader > 0) {
        return <ProfileSkeleton theme={appTheme} />;
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <IconButton icon="arrow-left" size={20} iconColor={styles.headerIconColor} onPress={() => navigation.goBack()} />
                <View>
                    <Text style={styles.headerTitle}>My Profile</Text>
                    <Text style={styles.headerSubtitle}>Manage your profile details</Text>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#1B7EDA']}
                        tintColor="#1B7EDA"
                    />
                }
            >
                <AnimatedScreen>
                    <View style={styles.profileCard}>
                        <Avatar.Text
                            size={100}
                            label={initials}
                            style={styles.avatar}
                            labelStyle={styles.avatarLabel}
                        />
                        <Text style={styles.userName}>{userName}</Text>
                        <View style={styles.badgeContainer}>
                            <Icon source="shield-check" size={14} color="#fff" />
                            <Text style={styles.badgeText}>Security Manager</Text>
                        </View>
                    </View>

                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleContainer}>
                            <Icon source="circle" size={10} color="#1B7EDA" />
                            <Text style={styles.sectionTitle}>Personal Information</Text>
                            <View style={styles.editIconContainer}>
                                {loading ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <IconButton
                                        mode='outlined'
                                        icon={isEditing ? "content-save-outline" : "pencil-outline"}
                                        iconColor={appTheme === "Dark" ? "#fff" : "#000"}
                                        size={15}
                                        onPress={toggleEditMode}
                                    />
                                )}
                            </View>
                        </View>
                        <View style={styles.infoItem}>
                            <View style={styles.nameContainer}>
                                <View style={{ flex: 1, width: '48%' }}>
                                    <Text style={styles.label}>First Name</Text>
                                    <View style={[styles.inputFieldWrapper, { borderColor: "#1E88E5" }]}>
                                        <Icon source="account-outline" size={20} color="#1E88E5" />
                                        <TextInput
                                            style={[styles.nativeInput, { color: styles.inputTextColor }]}
                                            value={userDataToUpdate?.first_name || ''}
                                            onChangeText={(text) => handleChange("first_name")(text)}
                                            placeholder="First Name"
                                            placeholderTextColor={styles.placeholderColor}
                                            editable={isEditing}
                                            cursorColor="#fff"
                                        />
                                    </View>
                                </View>

                                {/* Last Name Field */}
                                <View style={{ flex: 1, width: '48%' }}>
                                    <Text style={styles.label}>Last Name</Text>
                                    <View
                                        style={[
                                            styles.inputFieldWrapper, { backgroundColor: styles.inputBgColor, borderColor: "#26A69A" }
                                        ]}
                                    >
                                        <Icon source="account-outline" size={20} color="#26A69A" />
                                        <TextInput
                                            style={[styles.nativeInput, { color: styles.inputTextColor }]}
                                            value={userDataToUpdate?.last_name || ''}
                                            onChangeText={(text) => handleChange("last_name")(text)}
                                            placeholder="Last Name"
                                            placeholderTextColor={styles.placeholderColor}
                                            editable={isEditing}
                                            cursorColor="#fff"
                                        />
                                    </View>
                                </View>
                            </View>
                            <Text style={[styles.label, { marginTop: 10 }]}>Phone Number</Text>
                            <View style={[styles.inputFieldWrapper, { borderColor: "#1E88E5", marginTop: 0 }]}>
                                <Icon source="phone-outline" size={20} color="#1E88E5" />
                                <TextInput
                                    style={[styles.nativeInput, { color: styles.inputTextColor }]}
                                    value={userDataToUpdate?.phone_no != null ? String(userDataToUpdate.phone_no) : ''}
                                    onChangeText={(text) => handleChange("phone_no")(text)}
                                    placeholder="Phone Number"
                                    placeholderTextColor={styles.placeholderColor}
                                    keyboardType="numeric"
                                    editable={isEditing}
                                    cursorColor="#fff"
                                />
                            </View>

                            {/* Email Field */}
                            <Text style={[styles.label, { marginTop: 10 }]}>Email Address</Text>
                            <View
                                style={[
                                    styles.inputFieldWrapper,
                                    { backgroundColor: styles.inputBgColor, borderColor: "#26A69A", marginTop: 0 }
                                ]}
                            >
                                <Icon source="email-outline" size={20} color="#26A69A" />
                                <TextInput
                                    style={[styles.nativeInput, { color: styles.inputTextColor }]}
                                    value={userDataToUpdate?.email || ''}
                                    onChangeText={(text) => handleChange("email")(text)}
                                    placeholder="Email Address"
                                    placeholderTextColor={styles.placeholderColor}
                                    keyboardType="email-address"
                                    editable={isEditing}
                                    cursorColor="#fff"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>
                    </View>

                    <View style={styles.statsContainer}>
                        <View style={styles.statsTitleContainer}>
                            <Icon source="circle" size={10} color="#35A375" />
                            <Text style={styles.statsTitle}>Performance Stats</Text>
                            <View style={styles.editIconContainer}>
                                <Icon source="seal-variant" size={18} color="#43A047" />
                            </View>
                        </View>
                        <View style={styles.stats}>
                            <LinearGradient
                                colors={['#419C45', '#246D29']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.statCard}
                            >
                                <View style={[styles.statIcon, { backgroundColor: "#428846" }]}></View>
                                <Text style={styles.statNumber}>{thisMonthVisitors}</Text>
                                <Text style={styles.statLabel}>Visitors Registered</Text>
                                <Text style={styles.statSubLabel}>📈 This month</Text>
                            </LinearGradient>
                            <LinearGradient
                                colors={['#1D85E2', '#0D49A4']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.statCard}
                            >
                                <View style={[styles.statIcon, { backgroundColor: "#2C72C4" }]}></View>
                                <Text style={styles.statNumber}>{daysActive}</Text>
                                <Text style={styles.statLabel}>Days Active</Text>
                                <Text style={styles.statSubLabel}>📅 Since joining</Text>
                            </LinearGradient>
                        </View>
                    </View>
                </AnimatedScreen>
            </ScrollView>
        </View>
    );
}