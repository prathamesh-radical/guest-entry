import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useContext, useState } from 'react';
import { Dimensions, RefreshControl, ScrollView, View, TouchableOpacity } from 'react-native';
import useFunctions from '../hooks/useFunctions';
import { IconButton, Searchbar, Text } from 'react-native-paper';
import { MyContext } from '../context/ContextProvider';
import CalendarModal from '../ui/modal/CalendarModal';
import { Styles } from '../styles/CustomVisitors';
import VisitorSortMenu from '../ui/menu/VisitorSortMenu';
import { formatDate, formatDateTime } from '../utils/formatData';
import LinearGradient from 'react-native-linear-gradient';
import { AnimatedScreen } from '../components/AnimatedScreen';
import useTranslation from "../hooks/useTranslation.js";


export default function CustomVisitors() {
  const t = useTranslation();
    const { refreshing, onRefresh, selected, orientation, setSelected, setGradientColor, appTheme } = useContext(MyContext);
    const [sortColumn, setSortColumn] = useState('sno');
    const [sortDirection, setSortDirection] = useState({
        sno: 'descending',
        vname: 'ascending',
        pno: 'ascending',
        address: 'ascending',
        vtype: 'ascending',
        vno: 'ascending',
        ptm: 'ascending',
        apartmentname: 'ascending',
        floorno: 'ascending',
        flatno: 'ascending',
        date: 'ascending',
    });
    const [searchQuery, setSearchQuery] = useState('');
    const { Wrapper } = useFunctions();
    const route = useRoute();
    const navigation = useNavigation();
    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });
    const { visitorData, period } = route?.params || {};

    useFocusEffect(
        useCallback(() => {
            Wrapper(route);
            setGradientColor(['#42BFF4', '#28AEC9', '#35ADA6']);
            return;
        }, [])
    );

    const sortedData = [...visitorData].sort((a, b) => {
        if (sortColumn === 'sno') {
            return sortDirection.sno === 'ascending' ? -1 : 1;
        } else if (sortColumn === 'vname') {
            const nameA = `${a.first_name || ''} ${a.last_name || ''}`.trim().toLowerCase();
            const nameB = `${b.first_name || ''} ${b.last_name || ''}`.trim().toLowerCase();
            return sortDirection.vname === 'ascending'
                ? nameA.localeCompare(nameB)
                : nameB.localeCompare(nameA);
        } else if (sortColumn === 'pno') {
            const phoneA = a.phone_no || 0;
            const phoneB = b.phone_no || 0;
            return sortDirection.pno === 'ascending' ? phoneA - phoneB : phoneB - phoneA;
        } else if (sortColumn === 'floorno') {
            const floorA = a.floor_no || 0;
            const floorB = b.floor_no || 0;
            return sortDirection.floorno === 'ascending' ? floorA - floorB : floorB - floorA;
        } else if (sortColumn === 'flatno') {
            const flatA = a.flat_no || 0;
            const flatB = b.flat_no || 0;
            return sortDirection.flatno === 'ascending' ? flatA - flatB : flatB - flatA;
        } else if (sortColumn === 'apartmentname') {
            const apartmentA = a.apartment_name || '';
            const apartmentB = b.apartment_name || '';
            return sortDirection.apartmentname === 'ascending'
                ? apartmentA.localeCompare(apartmentB)
                : apartmentB.localeCompare(apartmentA);
        } else if (sortColumn === 'address') {
            const addressA = a.address || '';
            const addressB = b.address || '';
            return sortDirection.address === 'ascending'
                ? addressA.localeCompare(addressB)
                : addressB.localeCompare(addressA);
        } else if (sortColumn === 'vtype') {
            const vehicleTypeA = a.vehicle_type || '';
            const vehicleTypeB = b.vehicle_type || '';
            return sortDirection.vtype === 'ascending'
                ? vehicleTypeA.localeCompare(vehicleTypeB)
                : vehicleTypeB.localeCompare(vehicleTypeA);
        } else if (sortColumn === 'vno') {
            const vehicleNoA = a.vehicle_no || '';
            const vehicleNoB = b.vehicle_no || '';
            return sortDirection.vno === 'ascending'
                ? vehicleNoA.localeCompare(vehicleNoB)
                : vehicleNoB.localeCompare(vehicleNoB);
        } else if (sortColumn === 'ptm') {
            const personToMeetA = a.person_to_meet || '';
            const personToMeetB = b.person_to_meet || '';
            return sortDirection.ptm === 'ascending'
                ? personToMeetA.localeCompare(personToMeetB)
                : personToMeetB.localeCompare(personToMeetA);
        } else if (sortColumn === 'date') {
            const dateA = new Date(a.datetime).toISOString().split('T')[0] || '';
            const dateB = new Date(b.datetime).toISOString().split('T')[0] || '';
            return sortDirection.date === 'ascending'
                ? dateA.localeCompare(dateB)
                : dateB.localeCompare(dateA);
        }
        return 0;
    });

    const filteredData = sortedData.filter((item) => {
        const fullName = `${item.first_name || ''} ${item.last_name || ''}`.trim().toLowerCase();
        const phoneNo = item.phone_no?.toString().toLowerCase() || '';
        const address = item.address?.toLowerCase() || '';
        const vehicleNo = item.vehicle_no?.toLowerCase() || '';
        const personToMeet = item.person_to_meet?.toLowerCase() || '';
        const apartmentName = item.apartment_name?.toLowerCase() || '';
        const dateTime = item.datetime || '';
        const datePart = dateTime ? new Date(dateTime).toISOString().split('T')[0] : '';
        const query = searchQuery.toLowerCase();

        const selectedDate = selected ? new Date(selected.getTime() - (selected.getTimezoneOffset() * 60000)).toISOString().split('T')[0] : null;
        const matchesDate = selectedDate ? datePart === selectedDate : true;

        const matchesSearch = !query || (
            fullName.includes(query) ||
            phoneNo.includes(query) ||
            address.includes(query) ||
            vehicleNo.includes(query) ||
            personToMeet.includes(query) ||
            apartmentName.includes(query) ||
            datePart.includes(query)
        );

        return matchesDate && matchesSearch;
    });

    const TotalActive = visitorData?.map(item => item.is_active).filter(Boolean).length;
    const TotalDeparted = visitorData?.map(item => !item.is_active).filter(Boolean).length;

    const totalVisitors = filteredData.length;

    const periodLabels = {
        yesterday: t('Yesterday'),
        today: t('Today'),
        thisWeek: t('This Week'),
        thisMonth: t('This Month'),
        thisYear: t('This Year'),
    };
    let message = t('No visitors from {period} found.', { period: periodLabels[period] || period });
    if (searchQuery) {
        message = t('No visitor match your search.');
    } else if (selected && filteredData.length === 0) {
        message = t('No visitor found for the selected date.');
    }

    let text = null;
    if (period === 'yesterday') {
        text = t("Yesterday's Visitors");
    } else if (period === 'today') {
        text = t("Today's Visitors");
    } else if (period === 'thisWeek') {
        text = t("This Week's Visitors");
    } else if (period === 'thisMonth') {
        text = t("This Month's Visitors");
    } else if (period === 'thisYear') {
        text = t("This Year's Visitors");
    } else {
        text = 'Visitor Records';
    }

    const toggleSort = (columnKey) => {
        setSortColumn(columnKey);
        setSortDirection((prev) => ({
            ...prev,
            [columnKey]: prev[columnKey] === 'ascending' ? 'descending' : 'ascending',
        }));
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <IconButton icon="arrow-left" size={20} onPress={() => navigation.goBack()} iconColor={styles.headerTitle.color} />
                <View>
                    <Text style={styles.headerTitle}>{text}</Text>
                    <Text style={styles.headerSubtitle}>{t("Comprehensive visitor management")}</Text>
                </View>
            </View>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#6600ff']}
                    />
                }
            >
                <AnimatedScreen>
                    <View style={styles.filterSection}>
                        <Text style={styles.sectionTitle}>{t("Filter & Search")}</Text>
                        <View style={styles.filterMainContainer}>
                            <View style={styles.filterSubContainer}>
                                <View style={styles.searchRow}>
                                    <Searchbar
                                        placeholder={t("Search visitors...")}
                                        placeholderTextColor={styles.filterPlaceholder.color}
                                        iconColor={styles.filterPlaceholder.color}
                                        clearIcon="close-circle-outline"
                                        clearButtonMode="while-editing"
                                        elevation={0}
                                        onChangeText={setSearchQuery}
                                        value={searchQuery}
                                        style={styles.searchBar}
                                        inputStyle={styles.searchInput}
                                    />

                                    <VisitorSortMenu toggleSort={toggleSort} />
                                </View>

                                <TouchableOpacity style={styles.filterByDateButton}>
                                    <View style={styles.filterDateContainer}>
                                        <CalendarModal modalKey="calendarCustom" />
                                        {selected ? (
                                            <Text style={styles.selectedDate}>{formatDate(selected)}</Text>
                                        ) : (
                                            <Text style={styles.filterPlaceholder}>{t("Filter by date")}</Text>
                                        )}
                                    </View>

                                    {selected && <IconButton icon="close" size={10} iconColor='red' mode='outlined' style={styles.closeBtn} onPress={() => setSelected(null)} />}
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={styles.statsRow}>
                            <LinearGradient
                                colors={['#1E88E5', '#1565C0']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.statsContainer}
                            >
                                <View style={styles.statContent}>
                                    <Text style={styles.statLabel}>{t("Total")}</Text>
                                    <Text style={styles.statNumber}>{totalVisitors}</Text>
                                </View>
                                <IconButton icon="trending-up" size={20} iconColor="#fff" style={styles.statIcon} />
                            </LinearGradient>
                            <LinearGradient
                                colors={['#43A047', '#2E7D32']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.statsContainer}
                            >
                                <View style={styles.statContent}>
                                    <Text style={styles.statLabel}>{t("Active")}</Text>
                                    <Text style={styles.statNumber}>{TotalActive}</Text>
                                </View>
                                <IconButton icon="account-outline" size={20} iconColor="#fff" style={styles.statIcon} />
                            </LinearGradient>
                            <LinearGradient
                                colors={['#26A69A', '#018A7C']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.statsContainer}
                            >
                                <View style={styles.statContent}>
                                    <Text style={styles.statLabel}>{t("Departed")}</Text>
                                    <Text style={styles.statNumber}>{TotalDeparted}</Text>
                                </View>
                                <IconButton icon="clock-outline" size={20} iconColor="#fff" style={styles.statIcon} />
                            </LinearGradient>
                        </View>
                    </View>

                    {filteredData?.length === 0 ? (
                        <View style={styles.noDataContainer}>
                            <Text style={styles.noDataText}>{message}</Text>
                        </View>
                    ) : (
                        <View style={styles.visitorListContainer}>
                            {filteredData?.map((item, index) => (
                                <TouchableOpacity
                                    key={item.id}
                                    style={styles.visitorCard}
                                    onPress={() => navigation.navigate('Visitor Details', { item, index })}
                                >
                                    <View style={styles.cardHeader}>
                                        <View style={styles.cardHeaderLeft}>
                                            <Text style={styles.visitorNumber}>{t("#")}{sortDirection.sno === 'ascending' ? filteredData.length - index : index + 1}
                                            </Text>
                                            <Text style={styles.visitorName}>{item.first_name} {item.last_name}</Text>
                                        </View>
                                        <Text style={styles.dateTime}>{formatDateTime(item.datetime)}</Text>
                                    </View>

                                    <View style={styles.cardBody}>
                                        <View style={styles.infoRow}>
                                            <IconButton icon="bell" size={16} iconColor={item?.is_active ? '#318235' : '#26A69A'} style={styles.infoIcon} />
                                            <Text style={[
                                                styles.visitorNumber,
                                                {
                                                    backgroundColor: item?.is_active ? '#318235' : 'transparent',
                                                    color: item?.is_active ? '#fff' : '#26A69A',
                                                    borderWidth: item?.is_active ? 0 : 1,
                                                    borderColor: item?.is_active ? 'transparent' : '#26A69A',
                                                }
                                            ]}>
                                                {item?.is_active ? 'Active' : 'Departed'}
                                            </Text>
                                        </View>

                                        <View style={styles.infoRow}>
                                            <IconButton icon="phone-outline" size={16} iconColor="#1E88E5" style={styles.infoIcon} />
                                            <Text style={styles.infoText}>{item.phone_no}</Text>
                                        </View>

                                        <View style={styles.infoRow}>
                                            <IconButton icon="map-marker" size={16} iconColor="#26A69A" style={styles.infoIcon} />
                                            <Text style={styles.infoText}>{item.address}</Text>
                                        </View>

                                        {item.vehicle_no && (
                                            <View style={styles.infoRow}>
                                                <IconButton icon="car" size={16} iconColor="#29B6F6" style={styles.infoIcon} />
                                                <Text style={styles.infoText}>
                                                    {item.vehicle_type} {item.vehicle_no && `- ${item.vehicle_no}`}
                                                </Text>
                                            </View>
                                        )}

                                        <View style={styles.infoRow}>
                                            <IconButton icon="account-tie" size={16} iconColor="#43A047" style={styles.infoIcon} />
                                            <Text style={styles.infoText}>{t("Meeting:")}{item.person_to_meet}</Text>
                                        </View>

                                        <View style={styles.infoRow}>
                                            <IconButton icon="map-marker" size={16} iconColor="#F9A825" style={styles.infoIcon} />
                                            <Text style={styles.infoText}>
                                                {item.apartment_name}{t("- Flat")}{item.flat_no}{t(", Floor")}{item.floor_no}
                                            </Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </AnimatedScreen>
            </ScrollView>
        </View>
    );
}