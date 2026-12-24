import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useContext, useState } from 'react';
import { RefreshControl, ScrollView, View, TouchableOpacity, Dimensions } from 'react-native';
import useFunctions from '../hooks/useFunctions';
import { IconButton, Searchbar, Text, Icon, Checkbox } from 'react-native-paper';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { MyContext } from '../context/ContextProvider';
import CalendarModal from '../ui/modal/CalendarModal';
import VisitorSortMenu from '../ui/menu/VisitorSortMenu';
import { Styles } from '../styles/visitors';
import { formatDate, formatDateTime } from '../utils/formatData';
import LinearGradient from 'react-native-linear-gradient';
import AlertModal from '../ui/modal/AlertModal';
import VisitorsSkeleton from '../skeleton/Visitors';
import useTranslation from "../hooks/useTranslation.js";


export default function Visitors() {
  const t = useTranslation();
    const {
        visitorData: data, refreshing, onRefresh, orientation, selected, setSelected, setGradientColor, appTheme, moveVisitorToTrash, showToast, visitorTrashData, loader
    } = useContext(MyContext);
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
    const [showAlert, setShowAlert] = useState(false);
    const [selectedVisitor, setSelectedVisitor] = useState(null);
    const [isBulkMode, setIsBulkMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [showBulkDeleteAlert, setShowBulkDeleteAlert] = useState(false);
    const { Wrapper } = useFunctions();
    const route = useRoute();
    const navigation = useNavigation();
    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });

    useFocusEffect(
        useCallback(() => {
            Wrapper(route);
            setGradientColor(['#42BFF4', '#28AEC9', '#35ADA6']);
            setIsBulkMode(false);
            setSelectedIds(new Set());
            return;
        }, [])
    );

    const toggleSort = (columnKey) => {
        setSortColumn(columnKey);
        setSortDirection((prev) => ({
            ...prev,
            [columnKey]: prev[columnKey] === 'ascending' ? 'descending' : 'ascending',
        }));
    };

    const getDeletedVisitorIds = () => {
        return visitorTrashData.map(item => item.originalId);
    };

    const displayVisitorData = data.filter((visitor) => {
        const isDeleted = getDeletedVisitorIds().includes(visitor.id);
        return !isDeleted;
    });

    const sortedData = [...displayVisitorData].sort((a, b) => {
        if (sortColumn === 'sno') {
            return sortDirection.sno === 'descending' ? 1 : -1;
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

    const filteredData = sortedData.filter((item, index) => {
        const fullName = `${item.first_name || ''} ${item.last_name || ''}`.trim().toLowerCase();
        const phoneNo = item.phone_no?.toString().toLowerCase() || '';
        const floorNo = item.floor_no?.toString().toLowerCase() || '';
        const flatNo = item.flat_no?.toString().toLowerCase() || '';
        const apartmentName = item.apartment_name?.toLowerCase() || '';
        const address = item.address?.toLowerCase() || '';
        const vehicleType = item.vehicle_type?.toLowerCase() || '';
        const vehicleNo = item.vehicle_no?.toLowerCase() || '';
        const personToMeet = item.person_to_meet?.toLowerCase() || '';
        const dateTime = item.datetime || '';
        const datePart = dateTime ? new Date(dateTime).toISOString().split('T')[0] : '';
        const query = searchQuery.toLowerCase();
        const selectedDate = selected ? new Date(selected.getTime() - (selected.getTimezoneOffset() * 60000)).toISOString().split('T')[0] : null;
        const matchesDate = selectedDate ? datePart === selectedDate : true;

        return (
            matchesDate &&
            (
                fullName.includes(query) ||
                phoneNo.includes(query) ||
                floorNo.includes(query) ||
                flatNo.includes(query) ||
                apartmentName.includes(query) ||
                address.includes(query) ||
                vehicleType.includes(query) ||
                vehicleNo.includes(query) ||
                personToMeet.includes(query) ||
                datePart.includes(query)
            )
        );
    });

    const toggleCheckbox = (visitorId) => {
        setSelectedIds(prevIds => {
            const newIds = new Set(prevIds);
            if (newIds.has(visitorId)) {
                newIds.delete(visitorId);
            } else {
                newIds.add(visitorId);
            }

            if (newIds.size === 0) {
                setIsBulkMode(false);
            }

            return newIds;
        });
    };

    const toggleSelectAll = () => {
        if (selectedIds.size === filteredData.length) {
            setSelectedIds(new Set());
            setIsBulkMode(false);
        } else {
            setSelectedIds(new Set(filteredData.map(item => item.id)));
        }
    };

    const handleBulkDelete = async () => {
        try {
            const visitorsToDelete = filteredData.filter(item => selectedIds.has(item.id));
            let successCount = 0;

            for (const visitor of visitorsToDelete) {
                const result = await moveVisitorToTrash(visitor.id, visitor);
                if (result) {
                    successCount++;
                }
            }

            if (successCount > 0) {
                showToast({
                    type: 'success',
                    title: t("Visitors Deleted"),
                    message: t('{count} visitor(s) moved to trash.', { count: successCount }),
                });
                setShowBulkDeleteAlert(false);
                setSelectedIds(new Set());
                setIsBulkMode(false);
            } else {
                showToast({
                    type: 'error',
                    title: t("Error"),
                    message: t("Failed to delete visitors"),
                });
            }
        } catch (error) {
            showToast({
                type: 'error',
                title: t("Error"),
                message: t("Failed to delete visitors"),
            });
        }
    };

    const TotalActive = displayVisitorData?.map(item => item.is_active).filter(Boolean).length;
    const TotalDeparted = displayVisitorData?.map(item => !item.is_active).filter(Boolean).length;

    const totalVisitors = filteredData.length;

    let message = t('No visitor found.');
    if (searchQuery) {
        message = t('No visitor match your search.');
    } else if (selected && filteredData.length === 0) {
        message = t('No visitor found for the selected date.');
    }

    const handleConfirmDelete = async () => {
        try {
            if (selectedVisitor) {
                const result = await moveVisitorToTrash(selectedVisitor.id, selectedVisitor);
                if (result) {
                    showToast({
                        type: 'success',
                        title: t("Visitor Moved to Trash"),
                        message: t('{name} has been moved to trash.', {
                            name: `${selectedVisitor.first_name} ${selectedVisitor.last_name}`,
                        }),
                    });
                    setShowAlert(false);
                    setSelectedVisitor(null);
                } else {
                    showToast({
                        type: 'error',
                        title: t("Error"),
                        message: t("Failed to move visitor to trash"),
                    });
                }
            }
        } catch (error) {
            showToast({
                type: 'error',
                title: t("Error"),
                message: t("Failed to move visitor to trash"),
            });
        }
    };

    if (loader > 0) {
        return <VisitorsSkeleton theme={appTheme} />;
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                {isBulkMode ? (
                    <>
                        <View style={styles.leftHeader}>
                            <IconButton
                                icon="close"
                                size={20}
                                iconColor={appTheme === "Dark" ? "#fff" : "#000"}
                                onPress={() => {
                                    setIsBulkMode(false);
                                    setSelectedIds(new Set());
                                }}
                            />
                            <Text style={styles.headerTitle}>{selectedIds.size}{t("selected")}</Text>
                        </View>
                        <View style={styles.btnContainer}>
                            <TouchableOpacity onPress={toggleSelectAll}>
                                <Text style={styles.addButtonText}>
                                    {(selectedIds.size === filteredData.length && filteredData.length) > 0 ? 'Deselect All' : 'Select All'}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setShowBulkDeleteAlert(true)}>
                                <MaterialIcon name="trash-can-outline" size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    </>
                ) : (
                    <>
                        <IconButton
                            icon="arrow-left"
                            size={20}
                            color="#fff"
                            onPress={() => navigation.goBack()}
                            iconColor={appTheme === "Dark" ? "#fff" : "#000"}
                        />
                        <View>
                            <Text style={styles.headerTitle}>{t("Visitor Records")}</Text>
                            <Text style={styles.headerSubtitle}>{t("Comprehensive visitor management")}</Text>
                        </View>
                    </>
                )}
            </View>
            <ScrollView
                style={styles.listContainer}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled={true}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#6600ff']}
                    />
                }
            >
                <View style={styles.filterSection}>
                    <View style={styles.sectionTitleContainer}>
                        <Icon source="circle" size={10} color="#23A0EE" />
                        <Text style={styles.sectionTitle}>{t("Filter & Search")}</Text>
                    </View>
                    <View style={styles.filterMainContainer}>
                        <View style={styles.filterSubContainer}>
                            <View style={styles.searchRow}>
                                <View style={styles.searchContainer}>
                                    <Searchbar
                                        placeholder={t("Search visitors...")}
                                        placeholderTextColor="#888"
                                        iconColor="#888"
                                        clearIcon="close"
                                        elevation={0}
                                        inputStyle={styles.searchInput}
                                        onChangeText={setSearchQuery}
                                        value={searchQuery}
                                        style={styles.searchBar}
                                    />
                                </View>
                                <VisitorSortMenu toggleSort={toggleSort} />
                            </View>

                            <View style={styles.filterByDateButton}>
                                <View style={styles.filterDateContainer}>
                                    <CalendarModal modalKey="calendarVisitors" />
                                    {selected ? (
                                        <Text style={styles.selectedDate}>{formatDate(selected)}</Text>
                                    ) : (
                                        <Text style={styles.filterPlaceholder}>{t("Filter by date")}</Text>
                                    )}
                                </View>
                                {selected && (
                                    <IconButton
                                        icon="close"
                                        size={10}
                                        iconColor='red'
                                        mode='outlined'
                                        style={styles.closeBtn}
                                        onPress={() => setSelected(null)}
                                    />
                                )}
                            </View>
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
                                <Text style={styles.statValue}>{totalVisitors}</Text>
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
                                <Text style={styles.statValue}>{TotalActive}</Text>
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
                                <Text style={styles.statValue}>{TotalDeparted}</Text>
                            </View>
                            <IconButton icon="clock-outline" size={20} iconColor="#fff" style={styles.statIcon} />
                        </LinearGradient>
                    </View>
                </View>

                {/* Visitor List */}
                {filteredData?.length === 0 ? (
                    <View style={styles.noDataContainer}>
                        <Text style={styles.noDataText}>{message}</Text>
                    </View>
                ) : (
                    <View style={styles.visitorListContainer}>
                        {filteredData?.map((item, index) => (
                            <TouchableOpacity
                                key={item.id}
                                style={styles.gridItem}
                                onLongPress={() => {
                                    if (!isBulkMode) {
                                        setIsBulkMode(true);
                                        setSelectedIds(new Set([item.id]));
                                    } else {
                                        toggleCheckbox(item.id);
                                    }
                                }}
                                onPress={() => {
                                    if (isBulkMode) {
                                        toggleCheckbox(item.id);
                                    } else {
                                        navigation.navigate('Visitor Details', { item, index });
                                    }
                                }}
                            >
                                <View style={[
                                    styles.visitorCard,
                                    isBulkMode && selectedIds.has(item.id) && styles.cardSelected,
                                    isBulkMode && { flexDirection: 'row', alignItems: 'center' }
                                ]}>
                                    {isBulkMode && (
                                        <View style={styles.checkboxContainer}>
                                            <Checkbox
                                                status={selectedIds.has(item.id) ? 'checked' : 'unchecked'}
                                                onPress={() => toggleCheckbox(item.id)}
                                                color="#1E90FF"
                                            />
                                        </View>
                                    )}

                                    <View>
                                        <View style={styles.cardHeader}>
                                            <View style={styles.cardHeaderLeft}>
                                                <Text style={styles.visitorNumber}>{t("#")}{index + 1}
                                                </Text>
                                                <Text style={styles.visitorName}>
                                                    {item.first_name} {item.last_name}
                                                </Text>
                                            </View>
                                            {!isBulkMode && (<Text style={styles.dateTime}>{formatDateTime(item.datetime)}</Text>)}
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

                                            <View style={styles.infoRow}>
                                                <IconButton icon="car" size={16} iconColor="#29B6F6" style={styles.infoIcon} />
                                                <Text style={styles.infoText}>
                                                    {item.vehicle_type} {item.vehicle_no && `- ${item.vehicle_no}`}
                                                </Text>
                                            </View>

                                            <View style={styles.infoRow}>
                                                <IconButton icon="account-group" size={16} iconColor="#43A047" style={styles.infoIcon} />
                                                <Text style={styles.infoText}>{t("Meeting:")}{item.person_to_meet}</Text>
                                            </View>

                                            <View style={styles.infoRow}>
                                                <IconButton icon="map-marker" size={16} iconColor="#F9A825" style={styles.infoIcon} />
                                                <Text style={styles.infoText}>
                                                    {item.apartment_name}{t("- Flat")}{item.flat_no}{t(", Floor")}{item.floor_no}
                                                </Text>
                                            </View>

                                            {!isBulkMode && (
                                                <View style={styles.iconButtonContainer}>
                                                    <IconButton
                                                        icon="square-edit-outline"
                                                        size={20}
                                                        iconColor="#1E90FF"
                                                        onPress={() => navigation.navigate('Update Entry', { item })}
                                                    />
                                                    <IconButton
                                                        icon="delete"
                                                        size={20}
                                                        iconColor="#FF0000"
                                                        onPress={() => {
                                                            setSelectedVisitor(item);
                                                            setShowAlert(true);
                                                        }}
                                                    />
                                                </View>
                                            )}
                                        </View>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
                <AlertModal
                    visible={showAlert}
                    title={t("Move to Trash?")}
                    message={t('Are you sure you want to move {name} to trash? You can restore it later.', {
                        name: `${selectedVisitor?.first_name || ''} ${selectedVisitor?.last_name || ''}`.trim(),
                    })}
                    onConfirm={handleConfirmDelete}
                    onCancel={() => {
                        setShowAlert(false);
                        setSelectedVisitor(null);
                    }}
                />
                <AlertModal
                    visible={showBulkDeleteAlert}
                    title={t("Delete Visitors?")}
                    message={t('{count} visitor(s) will be moved to trash. You can restore them later.', { count: selectedIds.size })}
                    onConfirm={handleBulkDelete}
                    onCancel={() => setShowBulkDeleteAlert(false)}
                />
            </ScrollView>
        </View>
    );
}