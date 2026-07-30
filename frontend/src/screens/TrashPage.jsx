import { View, Text, ScrollView, RefreshControl, Dimensions, TouchableOpacity } from 'react-native'
import React, { useCallback, useContext, useState } from 'react'
import { MyContext } from '../context/ContextProvider';
import useFunctions from '../hooks/useFunctions';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { IconButton, Tabs, Checkbox } from 'react-native-paper';
import { Styles } from '../styles/TrashPage';
import { AnimatedScreen } from '../components/AnimatedScreen';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AlertModal from '../ui/modal/AlertModal';

export default function TrashPage() {
    const {
        refreshing,
        refreshKey,
        onRefresh,
        orientation,
        setGradientColor,
        appTheme,
        trashData,
        restoreApartmentFromTrash,
        permanentlyDeleteFromTrash,
        emptyTrash,
        flatTrashData,
        restoreFlatFromTrash,
        permanentlyDeleteFlatFromTrash,
        emptyFlatTrash,
        visitorTrashData,
        restoreVisitorFromTrash,
        permanentlyDeleteVisitorFromTrash,
        emptyVisitorTrash,
        bulkRestoreApartmentFromTrash,
        bulkPermanentlyDeleteFromTrash,
        bulkRestoreFlatFromTrash,
        bulkPermanentlyDeleteFlatFromTrash,
        bulkRestoreVisitorFromTrash,
        bulkPermanentlyDeleteVisitorFromTrash,
        showToast
    } = useContext(MyContext);
    const { Wrapper } = useFunctions();
    const route = useRoute();
    const navigation = useNavigation();
    const [selectedTrashItem, setSelectedTrashItem] = useState(null);
    const [showAlert, setShowAlert] = useState(false);
    const [alertAction, setAlertAction] = useState(null);
    const [showEmptyTrashAlert, setShowEmptyTrashAlert] = useState(false);
    const [activeTab, setActiveTab] = useState('apartments');
    const [emptyTrashType, setEmptyTrashType] = useState(null);

    const [isBulkMode, setIsBulkMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [showBulkRestoreAlert, setShowBulkRestoreAlert] = useState(false);
    const [showBulkDeleteAlert, setShowBulkDeleteAlert] = useState(false);

    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });

    useFocusEffect(
        useCallback(() => {
            Wrapper(route);
            setGradientColor(['#DC2626', '#7F1D1D']);
            setIsBulkMode(false);
            setSelectedIds(new Set());
            return;
        }, [refreshKey])
    );

    // Reset bulk selection whenever the active tab changes
    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setIsBulkMode(false);
        setSelectedIds(new Set());
    };

    const getActiveData = () => {
        if (activeTab === 'apartments') return trashData || [];
        if (activeTab === 'flats') return flatTrashData || [];
        return visitorTrashData || [];
    };

    const getItemName = (item) => {
        if (activeTab === 'apartments') return item.apartment_name;
        return `${item.first_name} ${item.last_name}`;
    };

    const getTypeLabel = () => {
        if (activeTab === 'apartments') return 'Apartment';
        if (activeTab === 'flats') return 'Flat';
        return 'Visitor';
    };

    const toggleCheckbox = (itemId) => {
        setSelectedIds(prevIds => {
            const newIds = new Set(prevIds);
            if (newIds.has(itemId)) {
                newIds.delete(itemId);
            } else {
                newIds.add(itemId);
            }

            if (newIds.size === 0) {
                setIsBulkMode(false);
            }

            return newIds;
        });
    };

    const toggleSelectAll = () => {
        const activeData = getActiveData();
        if (selectedIds.size === activeData.length) {
            setSelectedIds(new Set());
            setIsBulkMode(false);
        } else {
            setSelectedIds(new Set(activeData.map(item => item.originalId)));
        }
    };

    const handleRestoreItem = async () => {
        try {
            let result;
            if (activeTab === 'apartments') {
                result = await restoreApartmentFromTrash(selectedTrashItem.originalId);
            } else if (activeTab === 'flats') {
                result = await restoreFlatFromTrash(selectedTrashItem.originalId);
            } else {
                result = await restoreVisitorFromTrash(selectedTrashItem.originalId);
            }

            if (result) {
                let itemName = '';
                let typeLabel = '';

                if (activeTab === 'apartments') {
                    itemName = selectedTrashItem.apartment_name;
                    typeLabel = 'Apartment';
                } else if (activeTab === 'flats') {
                    itemName = `${selectedTrashItem.first_name} ${selectedTrashItem.last_name}`;
                    typeLabel = 'Flat';
                } else {
                    itemName = `${selectedTrashItem.first_name} ${selectedTrashItem.last_name}`;
                    typeLabel = 'Visitor';
                }

                showToast({
                    type: 'success',
                    title: `${typeLabel} Restored`,
                    message: `${itemName} has been restored successfully.`,
                });
                setShowAlert(false);
                setSelectedTrashItem(null);
                setAlertAction(null);
            } else {
                showToast({
                    type: 'error',
                    title: 'Error',
                    message: 'Failed to restore item',
                });
            }
        } catch (error) {
            showToast({
                type: 'error',
                title: 'Error',
                message: 'Failed to restore item',
            });
        }
    };

    const handlePermanentDelete = async () => {
        try {
            let result;
            if (activeTab === 'apartments') {
                result = await permanentlyDeleteFromTrash(selectedTrashItem.originalId);
            } else if (activeTab === 'flats') {
                result = await permanentlyDeleteFlatFromTrash(selectedTrashItem.originalId);
            } else {
                result = await permanentlyDeleteVisitorFromTrash(selectedTrashItem.originalId);
            }

            if (result) {
                const itemName = activeTab === 'apartments'
                    ? selectedTrashItem.apartment_name
                    : `${selectedTrashItem.first_name} ${selectedTrashItem.last_name}`;

                showToast({
                    type: 'success',
                    title: 'Permanently Deleted',
                    message: `${itemName} has been permanently deleted.`,
                });
                setShowAlert(false);
                setSelectedTrashItem(null);
                setAlertAction(null);
            } else {
                showToast({
                    type: 'error',
                    title: 'Error',
                    message: 'Failed to delete item',
                });
            }
        } catch (error) {
            showToast({
                type: 'error',
                title: 'Error',
                message: 'Failed to delete item',
            });
        }
    };

    const handleEmptyTrash = async () => {
        try {
            let result;
            if (emptyTrashType === 'apartments') {
                result = await emptyTrash();
            } else if (emptyTrashType === 'flats') {
                result = await emptyFlatTrash();
            } else {
                result = await emptyVisitorTrash();
            }

            if (result) {
                let trashType = 'items';
                if (emptyTrashType === 'apartments') trashType = 'apartments';
                else if (emptyTrashType === 'flats') trashType = 'flats';
                else trashType = 'visitors';

                showToast({
                    type: 'success',
                    title: 'Trash Emptied',
                    message: `All deleted ${trashType} have been permanently removed.`,
                });
                setShowEmptyTrashAlert(false);
                setEmptyTrashType(null);
            } else {
                showToast({
                    type: 'error',
                    title: 'Error',
                    message: 'Failed to empty trash',
                });
            }
        } catch (error) {
            showToast({
                type: 'error',
                title: 'Error',
                message: 'Failed to empty trash',
            });
        }
    };

    const handleConfirmAlert = () => {
        if (alertAction === 'restore') {
            handleRestoreItem();
        } else if (alertAction === 'delete') {
            handlePermanentDelete();
        }
    };

    const handleBulkRestore = async () => {
        try {
            const activeData = getActiveData();
            const itemsToRestore = activeData.filter(item => selectedIds.has(item.originalId));
            let successCount = 0;

            for (const item of itemsToRestore) {
                let result;
                if (activeTab === 'apartments') {
                    result = await restoreApartmentFromTrash(item.originalId);
                } else if (activeTab === 'flats') {
                    result = await restoreFlatFromTrash(item.originalId);
                } else {
                    result = await restoreVisitorFromTrash(item.originalId);
                }
                if (result) {
                    successCount++;
                }
            }

            if (successCount > 0) {
                showToast({
                    type: 'success',
                    title: `${getTypeLabel()}s Restored`,
                    message: `${successCount} ${getTypeLabel().toLowerCase()}(s) restored successfully.`,
                });
                setShowBulkRestoreAlert(false);
                setSelectedIds(new Set());
                setIsBulkMode(false);
            } else {
                showToast({
                    type: 'error',
                    title: 'Error',
                    message: 'Failed to restore items',
                });
            }
        } catch (error) {
            showToast({
                type: 'error',
                title: 'Error',
                message: 'Failed to restore items',
            });
        }
    };

    const handleBulkDelete = async () => {
        try {
            const idsToDelete = Array.from(selectedIds);
            let result;

            if (activeTab === 'apartments') {
                result = await bulkPermanentlyDeleteFromTrash(idsToDelete);
            } else if (activeTab === 'flats') {
                result = await bulkPermanentlyDeleteFlatFromTrash(idsToDelete);
            } else {
                result = await bulkPermanentlyDeleteVisitorFromTrash(idsToDelete);
            }

            if (result) {
                showToast({
                    type: 'success',
                    title: `${getTypeLabel()}s Deleted`,
                    message: `${idsToDelete.length} ${getTypeLabel().toLowerCase()}(s) permanently deleted.`,
                });
                setShowBulkDeleteAlert(false);
                setSelectedIds(new Set());
                setIsBulkMode(false);
            } else {
                showToast({ type: 'error', title: 'Error', message: 'Failed to delete items' });
            }
        } catch (error) {
            showToast({ type: 'error', title: 'Error', message: 'Failed to delete items' });
        }
    };

    const getDeletedDate = (dateString) => {
        try {
            return new Date(dateString).toLocaleDateString('en-GB', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return 'Unknown';
        }
    };

    const renderApartmentTrash = () => (
        <>
            {trashData && trashData.length > 0 ? (
                <View style={styles.gridContainer}>
                    {trashData.map((item, index) => (
                        <TouchableOpacity
                            key={item.originalId}
                            style={styles.gridItem}
                            activeOpacity={isBulkMode ? 0.7 : 1}
                            onLongPress={() => {
                                if (!isBulkMode) {
                                    setIsBulkMode(true);
                                    setSelectedIds(new Set([item.originalId]));
                                } else {
                                    toggleCheckbox(item.originalId);
                                }
                            }}
                            onPress={() => {
                                if (isBulkMode) {
                                    toggleCheckbox(item.originalId);
                                }
                            }}
                        >
                            <View style={[
                                styles.card,
                                isBulkMode && selectedIds.has(item.originalId) && styles.cardSelected
                            ]}>
                                <View style={styles.cardContent}>
                                    <View style={styles.cardTitleContainer}>
                                        {isBulkMode && (
                                            <Checkbox
                                                status={selectedIds.has(item.originalId) ? 'checked' : 'unchecked'}
                                                onPress={() => toggleCheckbox(item.originalId)}
                                                color="#DC2626"
                                            />
                                        )}
                                        <View style={styles.numberBadge}>
                                            <Text style={styles.badgeText}>#{index + 1}</Text>
                                        </View>
                                        <Text style={styles.cardTitle}>{item.apartment_name}</Text>
                                    </View>
                                    {!isBulkMode && (
                                        <View style={styles.iconButton}>
                                            <Icon name="office-building" size={32} color="#DC2626" />
                                        </View>
                                    )}
                                    <View style={styles.cardDetails}>
                                        <View style={styles.cardContent}>
                                            <Text style={styles.cardDate}>{item.total_floors || 0} Floors</Text>
                                            <Text style={styles.cardDate}>
                                                Deleted: {getDeletedDate(item.deletedAt)}
                                            </Text>
                                        </View>
                                        {!isBulkMode && (
                                            <View style={styles.iconButtonContainer}>
                                                <IconButton
                                                    icon="restore"
                                                    size={20}
                                                    iconColor="#10b981"
                                                    onPress={() => {
                                                        setSelectedTrashItem(item);
                                                        setAlertAction('restore');
                                                        setShowAlert(true);
                                                    }}
                                                />
                                                <IconButton
                                                    icon="trash-can-outline"
                                                    size={20}
                                                    iconColor="#FF0000"
                                                    onPress={() => {
                                                        setSelectedTrashItem(item);
                                                        setAlertAction('delete');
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
            ) : (
                <View style={styles.emptyContainer}>
                    <Icon name="trash-can-outline" size={64} color={appTheme === "Dark" ? "#555" : "#ccc"} />
                    <Text style={styles.emptyText}>No Deleted Apartments</Text>
                    <Text style={styles.emptySubText}>Deleted apartments will appear here</Text>
                </View>
            )}
        </>
    );

    const renderFlatTrash = () => (
        <>
            {flatTrashData && flatTrashData.length > 0 ? (
                <View style={styles.gridContainer}>
                    {flatTrashData.map((item, index) => (
                        <TouchableOpacity
                            key={item.originalId}
                            style={styles.gridItem}
                            activeOpacity={isBulkMode ? 0.7 : 1}
                            onLongPress={() => {
                                if (!isBulkMode) {
                                    setIsBulkMode(true);
                                    setSelectedIds(new Set([item.originalId]));
                                } else {
                                    toggleCheckbox(item.originalId);
                                }
                            }}
                            onPress={() => {
                                if (isBulkMode) {
                                    toggleCheckbox(item.originalId);
                                }
                            }}
                        >
                            <View style={[
                                styles.card,
                                isBulkMode && selectedIds.has(item.originalId) && styles.cardSelected
                            ]}>
                                <View style={styles.cardContent}>
                                    <View style={styles.cardTitleContainer}>
                                        {isBulkMode && (
                                            <Checkbox
                                                status={selectedIds.has(item.originalId) ? 'checked' : 'unchecked'}
                                                onPress={() => toggleCheckbox(item.originalId)}
                                                color="#DC2626"
                                            />
                                        )}
                                        <View style={styles.numberBadge}>
                                            <Text style={styles.badgeText}>#{index + 1}</Text>
                                        </View>
                                        <Text style={styles.cardTitle}>
                                            {item.first_name} {item.last_name}
                                        </Text>
                                    </View>
                                    {!isBulkMode && (
                                        <View style={styles.iconButton}>
                                            <Icon name="home" size={32} color="#DC2626" />
                                        </View>
                                    )}
                                    <View style={styles.cardDetails}>
                                        <View style={styles.cardContent}>
                                            <Text style={styles.cardDate}>Flat {item.flat_no}, Floor {item.floor_no}</Text>
                                            <Text style={styles.cardDate}>{item.apartment_name}</Text>
                                            <Text style={styles.cardDate}>
                                                Deleted: {getDeletedDate(item.deletedAt)}
                                            </Text>
                                        </View>
                                        {!isBulkMode && (
                                            <View style={styles.iconButtonContainer}>
                                                <IconButton
                                                    icon="restore"
                                                    size={20}
                                                    iconColor="#10b981"
                                                    onPress={() => {
                                                        setSelectedTrashItem(item);
                                                        setAlertAction('restore');
                                                        setShowAlert(true);
                                                    }}
                                                />
                                                <IconButton
                                                    icon="trash-can-outline"
                                                    size={20}
                                                    iconColor="#FF0000"
                                                    onPress={() => {
                                                        setSelectedTrashItem(item);
                                                        setAlertAction('delete');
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
            ) : (
                <View style={styles.emptyContainer}>
                    <Icon name="trash-can-outline" size={64} color={appTheme === "Dark" ? "#555" : "#ccc"} />
                    <Text style={styles.emptyText}>No Deleted Flats</Text>
                    <Text style={styles.emptySubText}>Deleted flats will appear here</Text>
                </View>
            )}
        </>
    );

    const renderVisitorTrash = () => (
        <>
            {visitorTrashData && visitorTrashData.length > 0 ? (
                <View style={styles.gridContainer}>
                    {visitorTrashData.map((item, index) => (
                        <TouchableOpacity
                            key={item.originalId}
                            style={styles.gridItem}
                            activeOpacity={isBulkMode ? 0.7 : 1}
                            onLongPress={() => {
                                if (!isBulkMode) {
                                    setIsBulkMode(true);
                                    setSelectedIds(new Set([item.originalId]));
                                } else {
                                    toggleCheckbox(item.originalId);
                                }
                            }}
                            onPress={() => {
                                if (isBulkMode) {
                                    toggleCheckbox(item.originalId);
                                }
                            }}
                        >
                            <View style={[
                                styles.card,
                                isBulkMode && selectedIds.has(item.originalId) && styles.cardSelected
                            ]}>
                                <View style={styles.cardContent}>
                                    <View style={styles.cardTitleContainer}>
                                        {isBulkMode && (
                                            <Checkbox
                                                status={selectedIds.has(item.originalId) ? 'checked' : 'unchecked'}
                                                onPress={() => toggleCheckbox(item.originalId)}
                                                color="#DC2626"
                                            />
                                        )}
                                        <View style={styles.numberBadge}>
                                            <Text style={styles.badgeText}>#{index + 1}</Text>
                                        </View>
                                        <Text style={styles.cardTitle}>
                                            {item.first_name} {item.last_name}
                                        </Text>
                                    </View>
                                    {!isBulkMode && (
                                        <View style={styles.iconButton}>
                                            <Icon name="account-multiple" size={32} color="#DC2626" />
                                        </View>
                                    )}
                                    <View style={styles.cardDetails}>
                                        <View style={styles.cardContent}>
                                            <Text style={styles.cardDate}>{item.phone_no}</Text>
                                            <Text style={styles.cardDate}>{item.address}</Text>
                                            <Text style={styles.cardDate}>
                                                {item.apartment_name} - Flat {item.flat_no}
                                            </Text>
                                            <Text style={styles.cardDate}>
                                                Deleted: {getDeletedDate(item.deletedAt)}
                                            </Text>
                                        </View>
                                        {!isBulkMode && (
                                            <View style={styles.iconButtonContainer}>
                                                <IconButton
                                                    icon="restore"
                                                    size={20}
                                                    iconColor="#10b981"
                                                    onPress={() => {
                                                        setSelectedTrashItem(item);
                                                        setAlertAction('restore');
                                                        setShowAlert(true);
                                                    }}
                                                />
                                                <IconButton
                                                    icon="trash-can-outline"
                                                    size={20}
                                                    iconColor="#FF0000"
                                                    onPress={() => {
                                                        setSelectedTrashItem(item);
                                                        setAlertAction('delete');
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
            ) : (
                <View style={styles.emptyContainer}>
                    <Icon name="trash-can-outline" size={64} color={appTheme === "Dark" ? "#555" : "#ccc"} />
                    <Text style={styles.emptyText}>No Deleted Visitors</Text>
                    <Text style={styles.emptySubText}>Deleted visitors will appear here</Text>
                </View>
            )}
        </>
    );

    const activeData = getActiveData();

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
                            <Text style={styles.headerTitle}>{selectedIds.size} selected</Text>
                        </View>
                        <View style={styles.btnContainer}>
                            <TouchableOpacity onPress={toggleSelectAll}>
                                <Text style={styles.addButtonText}>
                                    {(selectedIds.size === activeData.length && activeData.length > 0) ? 'Deselect All' : 'Select All'}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setShowBulkRestoreAlert(true)}>
                                <Icon name="restore" size={20} color="#10b981" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => setShowBulkDeleteAlert(true)}>
                                <Icon name="trash-can-outline" size={20} color="#fff" />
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
                            <Text style={styles.headerTitle}>Trash</Text>
                            <Text style={styles.headerSubtitle}>Restore or permanently delete items</Text>
                        </View>
                    </>
                )}
            </View>

            <View style={styles.tabsContainer}>
                <TouchableOpacity
                    style={[
                        styles.tabButton,
                        activeTab === 'apartments' && styles.activeTabButton
                    ]}
                    onPress={() => handleTabChange('apartments')}
                >
                    <Icon name="office-building" size={18} color={activeTab === 'apartments' ? '#DC2626' : '#666'} />
                    <Text style={[
                        styles.tabButtonText,
                        activeTab === 'apartments' && styles.activeTabButtonText
                    ]}>
                        Apartments ({trashData?.length || 0})
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.tabButton,
                        activeTab === 'flats' && styles.activeTabButton
                    ]}
                    onPress={() => handleTabChange('flats')}
                >
                    <Icon name="home" size={18} color={activeTab === 'flats' ? '#DC2626' : '#666'} />
                    <Text style={[
                        styles.tabButtonText,
                        activeTab === 'flats' && styles.activeTabButtonText
                    ]}>
                        Flats ({flatTrashData?.length || 0})
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.tabButton,
                        activeTab === 'visitors' && styles.activeTabButton
                    ]}
                    onPress={() => handleTabChange('visitors')}
                >
                    <Icon name="account-multiple" size={18} color={activeTab === 'visitors' ? '#DC2626' : '#666'} />
                    <Text style={[
                        styles.tabButtonText,
                        activeTab === 'visitors' && styles.activeTabButtonText
                    ]}>
                        Visitors ({visitorTrashData?.length || 0})
                    </Text>
                </TouchableOpacity>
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
                    {activeTab === 'apartments' && renderApartmentTrash()}
                    {activeTab === 'flats' && renderFlatTrash()}
                    {activeTab === 'visitors' && renderVisitorTrash()}
                </AnimatedScreen>
            </ScrollView>

            {/* Restore/Delete Alert (single item) */}
            <AlertModal
                visible={showAlert}
                title={alertAction === 'restore' ? 'Restore Item?' : 'Permanently Delete?'}
                message={alertAction === 'restore'
                    ? `Are you sure you want to restore this ${activeTab === 'apartments' ? 'apartment' : activeTab === 'flats' ? 'flat' : 'visitor'}?`
                    : `This will permanently delete this ${activeTab === 'apartments' ? 'apartment' : activeTab === 'flats' ? 'flat' : 'visitor'}. This action cannot be undone.`
                }
                onConfirm={handleConfirmAlert}
                onCancel={() => {
                    setShowAlert(false);
                    setSelectedTrashItem(null);
                    setAlertAction(null);
                }}
            />

            {/* Empty Trash Alert */}
            <AlertModal
                visible={showEmptyTrashAlert}
                title="Empty Trash?"
                message={`All deleted ${emptyTrashType === 'apartments' ? 'apartments' : emptyTrashType === 'flats' ? 'flats' : 'visitors'} will be permanently removed. This action cannot be undone.`}
                onConfirm={handleEmptyTrash}
                onCancel={() => {
                    setShowEmptyTrashAlert(false);
                    setEmptyTrashType(null);
                }}
            />

            {/* Bulk Restore Alert */}
            <AlertModal
                visible={showBulkRestoreAlert}
                title="Restore Items?"
                message={`${selectedIds.size} ${getTypeLabel().toLowerCase()}(s) will be restored.`}
                onConfirm={handleBulkRestore}
                onCancel={() => setShowBulkRestoreAlert(false)}
            />

            {/* Bulk Permanent Delete Alert */}
            <AlertModal
                visible={showBulkDeleteAlert}
                title="Permanently Delete Items?"
                message={`${selectedIds.size} ${getTypeLabel().toLowerCase()}(s) will be permanently deleted. This action cannot be undone.`}
                onConfirm={handleBulkDelete}
                onCancel={() => setShowBulkDeleteAlert(false)}
            />
        </View>
    );
}