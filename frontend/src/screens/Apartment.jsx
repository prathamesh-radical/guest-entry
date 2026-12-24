import React, { useCallback, useContext, useState } from 'react';
import { Dimensions, RefreshControl, ScrollView, View, TouchableOpacity } from 'react-native';
import { useFocusEffect, useRoute, useNavigation } from '@react-navigation/native';
import { IconButton, Searchbar, Text, Checkbox } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Styles } from '../styles/Apartment';
import useFunctions from '../hooks/useFunctions';
import { MyContext } from '../context/ContextProvider';
import AddApartmentModal from '../ui/modal/AddApartmentModal';
import DropDownPicker from 'react-native-dropdown-picker';
import { AnimatedScreen } from '../components/AnimatedScreen';
import AlertModal from '../ui/modal/AlertModal';
import EditApartmentModal from '../ui/modal/EditApartmentModal';
import ApartmentSkeleton from '../skeleton/Apartment';
import useTranslation from "../hooks/useTranslation.js";


export default function Apartment() {
  const t = useTranslation();
    const {
        apartmentData: data, refreshing, onRefresh, orientation, setGradientColor, appTheme, moveApartmentToTrash, showToast, trashData, loader
    } = useContext(MyContext);
    const { Wrapper } = useFunctions();
    const [searchQuery, setSearchQuery] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [showAlert, setShowAlert] = useState(false);
    const [selectedApartment, setSelectedApartment] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState(null);
    const [items, setItems] = useState([
        { label: t("S. No."), value: 'sno' },
        { label: t("Name"), value: 'name' },
    ]);
    const [sortColumn, setSortColumn] = useState('sno');
    const [sortDirection, setSortDirection] = useState({
        sno: 'descending',
        name: 'ascending',
    });
    const [isBulkMode, setIsBulkMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [showBulkDeleteAlert, setShowBulkDeleteAlert] = useState(false);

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

    const getDeletedApartmentIds = () => {
        return trashData.map(item => item.originalId);
    };

    const filteredData = data.filter((item) => {
        const isDeleted = getDeletedApartmentIds().includes(item.id);
        return !isDeleted && item.apartment_name.toLowerCase().includes(searchQuery.toLowerCase());
    });

    const sortedData = [...filteredData].sort((a, b) => {
        if (sortColumn === 'sno') {
            return sortDirection.sno === 'ascending' ? -1 : 1;
        } else if (sortColumn === 'name') {
            const nameA = `${a.first_name || ''} ${a.last_name || ''}`.trim().toLowerCase();
            const nameB = `${b.first_name || ''} ${b.last_name || ''}`.trim().toLowerCase();
            return sortDirection.name === 'ascending'
                ? nameA.localeCompare(nameB)
                : nameB.localeCompare(nameA);
        }
        return 0;
    });

    const toggleSort = (columnKey) => {
        setSortColumn(columnKey);
        setSortDirection((prev) => ({
            ...prev,
            [columnKey]: prev[columnKey] === 'ascending' ? 'descending' : 'ascending',
        }));
    };

    const handleValueChange = (selectedValue) => {
        if (selectedValue) {
            toggleSort(selectedValue);
        }
    };

    const toggleCheckbox = (apartmentId) => {
        setSelectedIds(prevIds => {
            const newIds = new Set(prevIds);
            if (newIds.has(apartmentId)) {
                newIds.delete(apartmentId);
            } else {
                newIds.add(apartmentId);
            }

            if (newIds.size === 0) {
                setIsBulkMode(false);
            }

            return newIds;
        });
    };

    const toggleSelectAll = () => {
        if (selectedIds.size === sortedData.length) {
            setSelectedIds(new Set());
            setIsBulkMode(false);
        } else {
            setSelectedIds(new Set(sortedData.map(item => item.id)));
        }
    };

    const handleBulkDelete = async () => {
        try {
            const apartmentsToDelete = sortedData.filter(item => selectedIds.has(item.id));
            let successCount = 0;

            for (const apartment of apartmentsToDelete) {
                const result = await moveApartmentToTrash(apartment.id, apartment);
                if (result) {
                    successCount++;
                }
            }

            if (successCount > 0) {
                showToast({
                    type: 'success',
                    title: t("Apartments Deleted"),
                    message: t('{count} apartment(s) moved to trash.', { count: successCount }),
                });
                setShowBulkDeleteAlert(false);
                setSelectedIds(new Set());
                setIsBulkMode(false);
            } else {
                showToast({
                    type: 'error',
                    title: t("Error"),
                    message: t("Failed to delete apartments"),
                });
            }
        } catch (error) {
            showToast({
                type: 'error',
                title: t("Error"),
                message: t("Failed to delete apartments"),
            });
        }
    };

    const handleConfirmDelete = async (event) => {
        try {
            const result = await moveApartmentToTrash(selectedApartment.id, selectedApartment);
            if (result) {
                showToast({
                    type: 'success',
                    title: t("Apartment Deleted"),
                    message: t("Apartment moved to trash. You can restore it later."),
                });
                setShowAlert(false);
                setSelectedApartment(null);
            } else {
                showToast({
                    type: 'error',
                    title: t("Error"),
                    message: t("Failed to delete apartment"),
                });
            }
        } catch (error) {
            showToast({
                type: 'error',
                title: t("Error"),
                message: t("Failed to delete apartment"),
            });
        }
    };

    if (loader > 0) {
        return <ApartmentSkeleton theme={appTheme} />;
    }

    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                {isBulkMode ? (
                    <>
                        <View style={styles.leftHeader}>
                            <IconButton
                                icon="close"
                                size={20}
                                iconColor={styles.headerIconColor}
                                onPress={() => {
                                    setIsBulkMode(false);
                                    setSelectedIds(new Set());
                                }}
                            />
                            <Text style={styles.headerTitle}>{selectedIds.size}{t("selected")}</Text>
                        </View>
                        <View style={styles.btnContainer}>
                            <TouchableOpacity style={styles.deleteButton} onPress={toggleSelectAll}>
                                <Text style={styles.addButtonText}>
                                    {(selectedIds.size === sortedData.length && sortedData.length) > 0 ? 'Deselect All' : 'Select All'}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.deleteButton} onPress={() => setShowBulkDeleteAlert(true)}>
                                <Icon name="trash-can-outline" size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    </>
                ) : (
                    <>
                        <View style={styles.leftHeader}>
                            <IconButton icon="arrow-left" size={20} iconColor={styles.headerIconColor} onPress={() => navigation.goBack()} />
                            <Text style={styles.headerTitle}>{t("Apartment Management")}</Text>
                        </View>
                        <View style={styles.btnContainer}>
                            <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(!showForm)}>
                                <Icon name="plus" size={20} color="#fff" />
                                <Text style={styles.addButtonText}>{t("Add")}</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                )}
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#6600ff']} />}
            >
                <AnimatedScreen>
                    {showForm && !isBulkMode && (
                        <AddApartmentModal setShowForm={setShowForm} />
                    )}

                    <View style={styles.searchBarContainer}>
                        <Searchbar
                            placeholder={t("Search apartments...")}
                            placeholderTextColor={styles.placeholderColor}
                            icon="magnify"
                            iconColor={styles.placeholderColor}
                            clearIcon='close'
                            elevation={0}
                            inputStyle={[styles.searchBarInput, { color: styles.searchInputColor }]}
                            autoCorrect={false}
                            spellCheck={false}
                            onChangeText={setSearchQuery}
                            value={searchQuery}
                            style={styles.searchBar}
                        />
                        <DropDownPicker
                            open={open}
                            value={value}
                            items={items}
                            setOpen={setOpen}
                            setValue={setValue}
                            setItems={setItems}
                            onChangeValue={handleValueChange}
                            placeholder={t("Sort by")}
                            placeholderStyle={styles.placeholder}
                            style={styles.dropdown}
                            textStyle={styles.text}
                            dropDownContainerStyle={styles.dropdownContainer}
                            arrowIconStyle={styles.arrowIcon}
                            tickIconStyle={styles.tickIcon}
                            iconContainerStyle={styles.iconContainer}
                            listItemLabelStyle={{ color: styles.dropdownTextColor }}
                            listMode="SCROLLVIEW"
                            scrollViewProps={{
                                nestedScrollEnabled: true,
                            }}
                            zIndex={3000}
                            zIndexInverse={1000}
                        />
                    </View>

                    {sortedData.length === 0 ? (
                        <View style={styles.nodatacontainer}>
                            <Text style={styles.noDataText}>
                                {searchQuery ? 'No apartment match your search.' : 'No apartment found.'}
                            </Text>
                        </View>
                    ) : (
                        <View style={styles.gridContainer}>
                            {sortedData.map((item, index) => (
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
                                        }
                                    }}
                                >
                                    <View style={[
                                        styles.card,
                                        isBulkMode && selectedIds.has(item.id) && styles.cardSelected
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
                                        <View style={styles.cardContent}>
                                            <View style={styles.cardTitleContainer}>
                                                <View style={styles.numberBadge}>
                                                    <Text style={styles.badgeText}>{t("#")}{index + 1}</Text>
                                                </View>
                                                <Text style={styles.cardTitle}>{item.apartment_name}</Text>
                                            </View>
                                            <View style={styles.cardDetails}>
                                                <View style={styles.cardContent}>
                                                    <Text style={styles.cardDate}>{item.total_floors || 0}{t("Floors")}</Text>
                                                    <Text style={styles.cardDate}>{t("Added:")}{item.date ? new Date(item.date).toLocaleDateString('en-GB') : null}
                                                    </Text>
                                                </View>
                                                {!isBulkMode && (
                                                    <View style={styles.iconButtonContainer}>
                                                        <IconButton
                                                            icon="square-edit-outline"
                                                            size={20}
                                                            iconColor="#1E90FF"
                                                            onPress={() => {
                                                                setSelectedApartment(item);
                                                                setShowEditModal(true);
                                                            }}
                                                        />
                                                        <IconButton
                                                            icon="delete"
                                                            size={20}
                                                            iconColor="#FF0000"
                                                            onPress={() => {
                                                                setSelectedApartment(item);
                                                                setShowAlert(true);
                                                            }}
                                                        />
                                                    </View>
                                                )}
                                            </View>
                                            <View style={styles.iconButton}>
                                                <Icon name="office-building" size={28} color="#1E90FF" />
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
                            name: selectedApartment?.apartment_name || '',
                        })}
                        onConfirm={(event) => handleConfirmDelete(event)}
                        onCancel={() => {
                            setShowAlert(false);
                            setSelectedApartment(null);
                        }}
                    />
                    <AlertModal
                        visible={showBulkDeleteAlert}
                        title={t("Move to Trash?")}
                        message={t('{count} apartment(s) will be moved to trash. You can restore them later.', { count: selectedIds.size })}
                        onConfirm={handleBulkDelete}
                        onCancel={() => setShowBulkDeleteAlert(false)}
                    />
                    <EditApartmentModal
                        visible={showEditModal}
                        onClose={() => {
                            setShowEditModal(false);
                            setSelectedApartment(null);
                        }}
                        selectedApartment={selectedApartment}
                    />
                </AnimatedScreen>
            </ScrollView>
        </View>
    );
}