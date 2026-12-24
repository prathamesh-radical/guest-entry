import React, { useCallback, useContext, useState } from 'react';
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  View,
  TouchableOpacity,
} from 'react-native';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { Searchbar, Text, IconButton, Checkbox } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import useFunctions from '../hooks/useFunctions';
import AddFlatModal from '../ui/modal/AddFlatModal';
import { MyContext } from '../context/ContextProvider';
import { Styles } from '../styles/Flat';
import FlatSortMenu from '../ui/menu/FlatSortMenu';
import { AnimatedScreen } from '../components/AnimatedScreen';
import AlertModal from '../ui/modal/AlertModal';
import EditFlatModal from '../ui/modal/EditFlatModal';
import FlatsSkeleton from '../skeleton/Flats';
import useTranslation from "../hooks/useTranslation.js";


export default function Flat() {
  const t = useTranslation();
  const {
    flatData: data, refreshing, onRefresh, orientation, setGradientColor, appTheme, moveFlatToTrash, showToast, flatTrashData, loader
  } = useContext(MyContext);
  const [showForm, setShowForm] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [selectedFlat, setSelectedFlat] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [sortColumn, setSortColumn] = useState('sno');
  const [sortDirection, setSortDirection] = useState({
    sno: 'ascending',
    name: 'ascending',
    pno: 'ascending',
    apartmentname: 'ascending',
    floorno: 'ascending',
    flatno: 'ascending',
  });
  const [searchQuery, setSearchQuery] = useState('');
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
      setGradientColor(['#E84E49', '#F8A634']);
      setIsBulkMode(false);
      setSelectedIds(new Set());
      return;
    }, []),
  );

  const toggleSort = columnKey => {
    setSortColumn(columnKey);
    setSortDirection(prev => ({
      ...prev,
      [columnKey]: prev[columnKey] === 'ascending' ? 'descending' : 'ascending',
    }));
  };

  const getDeletedFlatIds = () => {
    return flatTrashData.map(item => item.originalId);
  };

  const displayFlatData = data.filter((flat) => {
    const isDeleted = getDeletedFlatIds().includes(flat.id);
    return !isDeleted;
  });

  const sortedData = [...displayFlatData].sort((a, b) => {
    if (sortColumn === 'sno') {
      return sortDirection.sno === 'ascending' ? 0 : -1;
    } else if (sortColumn === 'name') {
      const nameA = `${a.first_name || ''} ${a.last_name || ''}`
        .trim()
        .toLowerCase();
      const nameB = `${b.first_name || ''} ${b.last_name || ''}`
        .trim()
        .toLowerCase();
      return sortDirection.name === 'ascending'
        ? nameA.localeCompare(nameB)
        : nameB.localeCompare(nameA);
    } else if (sortColumn === 'pno') {
      const phoneA = a.phone_no || 0;
      const phoneB = b.phone_no || 0;
      return sortDirection.pno === 'ascending'
        ? phoneA - phoneB
        : phoneB - phoneA;
    } else if (sortColumn === 'floorno') {
      const floorA = a.floor_no || 0;
      const floorB = b.floor_no || 0;
      return sortDirection.floorno === 'ascending'
        ? floorA - floorB
        : floorB - floorA;
    } else if (sortColumn === 'flatno') {
      const flatA = a.flat_no || 0;
      const flatB = b.flat_no || 0;
      return sortDirection.flatno === 'ascending'
        ? flatA - flatB
        : flatB - flatA;
    } else if (sortColumn === 'apartmentname') {
      const apartmentA = a.apartment_name || '';
      const apartmentB = b.apartment_name || '';
      return sortDirection.apartmentname === 'ascending'
        ? apartmentA.localeCompare(apartmentB)
        : apartmentB.localeCompare(apartmentA);
    }
    return 0;
  });

  const filteredData = sortedData.filter((item, index) => {
    const sno =
      sortDirection.sno === 'ascending'
        ? (index + 1).toString()
        : (sortedData.length - index).toString();
    const fullName = `${item.first_name || ''} ${item.last_name || ''}`
      .trim()
      .toLowerCase();
    const phoneNo = item.phone_no?.toString().toLowerCase() || '';
    const floorNo = item.floor_no?.toString().toLowerCase() || '';
    const flatNo = item.flat_no?.toString().toLowerCase() || '';
    const apartmentName = item.apartment_name?.toLowerCase() || '';
    const query = searchQuery.toLowerCase();

    return (
      sno.includes(query) ||
      fullName.includes(query) ||
      phoneNo.includes(query) ||
      floorNo.includes(query) ||
      flatNo.includes(query) ||
      apartmentName.includes(query)
    );
  });

  const toggleCheckbox = (flatId) => {
    setSelectedIds(prevIds => {
      const newIds = new Set(prevIds);
      if (newIds?.has(flatId)) {
        newIds.delete(flatId);
      } else {
        newIds.add(flatId);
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
      const flatsToDelete = filteredData.filter(item => selectedIds?.has(item.id));
      let successCount = 0;

      for (const flat of flatsToDelete) {
        const result = await moveFlatToTrash(flat.id, flat);
        if (result) {
          successCount++;
        }
      }

      if (successCount > 0) {
        showToast({
          type: 'success',
          title: t("Flats Deleted"),
          message: t('{count} flat(s) moved to trash.', { count: successCount }),
        });
        setShowBulkDeleteAlert(false);
        setSelectedIds(new Set());
        setIsBulkMode(false);
      } else {
        showToast({
          type: 'error',
          title: t("Error"),
          message: t("Failed to delete flats"),
        });
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Error"),
        message: t("Failed to delete flats"),
      });
    }
  };

  const handleConfirmDelete = async () => {
    try {
      if (selectedFlat) {
        const result = await moveFlatToTrash(selectedFlat.id, selectedFlat);
        if (result) {
          showToast({
            type: 'success',
            title: t("Flat Moved to Trash"),
            message: t('{name} has been moved to trash.', {
              name: `${selectedFlat.first_name} ${selectedFlat.last_name}`,
            }),
          });
          setShowAlert(false);
          setSelectedFlat(null);
        } else {
          showToast({
            type: 'error',
            title: t("Error"),
            message: t("Failed to move flat to trash"),
          });
        }
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Error"),
        message: t("Failed to move flat to trash"),
      });
    }
  };

  if (loader > 0) {
    return <FlatsSkeleton theme={appTheme} />;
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
              <TouchableOpacity onPress={toggleSelectAll}>
                <Text style={styles.addButtonText}>
                  {(selectedIds.size === filteredData.length && filteredData.length) > 0 ? 'Deselect All' : 'Select All'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowBulkDeleteAlert(true)}>
                <Icon name="trash-can-outline" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            <View style={styles.leftHeader}>
              <IconButton
                icon="arrow-left"
                size={20}
                iconColor={styles.headerIconColor}
                onPress={() => navigation.goBack()}
              />
              <Text style={styles.headerTitle}>{t("Flat Management")}</Text>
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
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => onRefresh(setSortDirection)}
            colors={['#2196F3']}
          />
        }>
        <AnimatedScreen>
          {showForm && !isBulkMode && (
            <AddFlatModal setShowForm={setShowForm} />
          )}

          <View style={styles.searchContainer}>
            <Searchbar
              placeholder={t("Search flats...")}
              placeholderTextColor={styles.placeholderColor}
              iconColor={styles.placeholderColor}
              clearIcon="close"
              elevation={0}
              inputStyle={[styles.searchInput, { color: styles.searchInputColor }]}
              autoCorrect={true}
              spellCheck={true}
              onChangeText={setSearchQuery}
              value={searchQuery}
              style={styles.searchBar}
            />
            <FlatSortMenu toggleSort={toggleSort} />
          </View>

          {/* Flat Cards */}
          {filteredData.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {searchQuery
                  ? 'No flats match your search.'
                  : 'No flats found.'}
              </Text>
            </View>
          ) : (
            <View style={styles.flatCardsContainer}>
              {filteredData.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.gridItem,
                    { width: isPortrait ? '100%' : '48%' },
                  ]}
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
                    styles.flatCard,
                    isBulkMode && selectedIds?.has(item.id) && styles.cardSelected,
                    { flexDirection: isBulkMode ? 'row' : 'column', alignItems: isBulkMode && 'center', gap: 10 }
                  ]}>
                    {isBulkMode && (
                      <View style={styles.checkboxContainer}>
                        <Checkbox
                          status={selectedIds?.has(item.id) ? 'checked' : 'unchecked'}
                          onPress={() => toggleCheckbox(item.id)}
                          color="#1E90FF"
                        />
                      </View>
                    )}

                    {/* Card Header */}
                    <View style={styles.cardContainer}>
                      <View style={styles.cardHeader}>
                        <View style={styles.flatBadge}>
                          <Text style={styles.flatBadgeText}>{t("#")}{index + 1}</Text>
                        </View>
                        <View style={styles.flatTitleContainer}>
                          <Text style={styles.flatNumber}>{t("Flat")}{item.flat_no}</Text>
                          <View style={styles.floorNumberContainer}>
                            <Text style={styles.floorNumber}>{t("Floor")}{item.floor_no}
                            </Text>
                          </View>
                        </View>
                        {!isBulkMode && (
                          <TouchableOpacity style={styles.locationButton}>
                            <Icon
                              name="map-marker-outline"
                              size={40}
                              color="#2196F3"
                            />
                          </TouchableOpacity>
                        )}
                      </View>

                      {/* Card Content */}
                      <View style={styles.cardContent}>
                        <View style={styles.infoRow}>
                          <Icon name="map-marker-outline" size={16} color={styles.iconColor} />
                          <Text style={styles.infoText}>{item.apartment_name}</Text>
                        </View>
                        <View style={styles.infoRow}>
                          <Icon name="account-outline" size={16} color={styles.iconColor} />
                          <Text style={styles.infoText}>
                            {`${item.first_name || ''} ${item.last_name || ''
                              }`.trim()}
                          </Text>
                        </View>
                        <View style={styles.infoRow}>
                          <Icon name="phone-outline" size={16} color={styles.iconColor} />
                          <Text style={styles.infoText}>{item.phone_no}</Text>
                        </View>
                        <Text style={styles.dateText}>{t("Added:")}{' '}
                          {new Date(item.date).toLocaleDateString('en-GB') || null}
                        </Text>
                      </View>
                      {!isBulkMode && (
                        <View style={styles.iconButtonContainer}>
                          <IconButton
                            icon="square-edit-outline"
                            size={20}
                            iconColor="#1E90FF"
                            onPress={() => {
                              setSelectedFlat(item);
                              setShowEditModal(true);
                            }}
                          />
                          <IconButton
                            icon="delete"
                            size={20}
                            iconColor="#FF0000"
                            onPress={() => {
                              setSelectedFlat(item);
                              setShowAlert(true);
                            }}
                          />
                        </View>
                      )}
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
              name: `${selectedFlat?.first_name || ''} ${selectedFlat?.last_name || ''}`.trim(),
            })}
            onConfirm={handleConfirmDelete}
            onCancel={() => {
              setShowAlert(false);
              setSelectedFlat(null);
            }}
          />
          <AlertModal
            visible={showBulkDeleteAlert}
            title={t("Delete Flats?")}
            message={t('{count} flat(s) will be moved to trash. You can restore them later.', { count: selectedIds.size })}
            onConfirm={handleBulkDelete}
            onCancel={() => setShowBulkDeleteAlert(false)}
          />
          <EditFlatModal
            visible={showEditModal}
            onClose={() => {
              setShowEditModal(false);
              setSelectedFlat(null);
            }}
            selectedFlat={selectedFlat}
          />
        </AnimatedScreen>
      </ScrollView>
    </View>
  );
}