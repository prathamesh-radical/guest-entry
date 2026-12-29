import React, { createContext, useCallback, useEffect, useState } from 'react';
import { AppState, Dimensions, Platform } from 'react-native';
import Toast from 'react-native-toast-message';
import { ErrorToast, InfoToast, SuccessToast } from '../ui/Toast';
import AsyncStorage from '@react-native-async-storage/async-storage';
import useFetch from '../hooks/useFetch';
import { jwtDecode } from 'jwt-decode';
import { navigationRef } from '../navigation/NavigationService';
import SpInAppUpdates, { IAUInstallStatus, IAUUpdateKind } from 'sp-react-native-in-app-updates';
import { getBuildNumber } from 'react-native-device-info';
import { BACKEND_URL } from '../utils/constants';
import { translate } from '../utils/translations';


export const MyContext = createContext();
const TRASH_STORAGE_KEY = 'apartment_trash';
const FLAT_TRASH_STORAGE_KEY = 'flat_trash';
const VISITOR_TRASH_STORAGE_KEY = 'visitor_trash';

export const MyContextProvider = ({ children }) => {
    const [refreshKey, setRefreshKey] = useState(0);
    const [refreshing, setRefreshing] = useState(false);
    const [isTokenChecked, setIsTokenChecked] = useState(false);
    const [appTheme, setAppTheme] = useState('Dark');
    const [appLanguage, setAppLanguage] = useState('English');
    const [appLockEnabled, setAppLockEnabled] = useState(false);
    const [isAppUnlocked, setIsAppUnlocked] = useState(false);
    const t = useCallback((message, values) => translate(appLanguage, message, values), [appLanguage]);
    const [trashData, setTrashData] = useState([]);
    const [flatTrashData, setFlatTrashData] = useState([]);
    const [visitorTrashData, setVisitorTrashData] = useState([]);

    const triggerDataRefresh = () => {
        setRefreshKey(prevKey => prevKey + 1);
    };

    const triggerUpdateCheck = useCallback(async () => {
        try {
            const inAppUpdates = new SpInAppUpdates();
            const currentVersionCode = Number(getBuildNumber());

            if (!Number.isFinite(currentVersionCode)) {
                return;
            }

            const result = await inAppUpdates.checkNeedsUpdate({
                curVersion: String(currentVersionCode),
                customVersionComparator: (storeVersion, currentVersion) =>
                    Number(storeVersion) > Number(currentVersion)
                        ? 1
                        : Number(storeVersion) < Number(currentVersion)
                            ? -1
                            : 0,
            });

            if (result.shouldUpdate) {
                let updateType;

                if (result.other?.isFlexibleUpdateAllowed) {
                    updateType = IAUUpdateKind.FLEXIBLE;
                } else if (result.other?.isImmediateUpdateAllowed) {
                    updateType = IAUUpdateKind.IMMEDIATE;
                }

                if (updateType !== undefined) {
                    if (updateType === IAUUpdateKind.FLEXIBLE) {
                        inAppUpdates.addStatusUpdateListener(status => {
                            if (status.status === IAUInstallStatus.DOWNLOADED) {
                                inAppUpdates.installUpdate();
                            }
                        });
                    }

                    await inAppUpdates.startUpdate({ updateType });
                }
            }
        } catch (error) {
            console.warn('In-app update check failed:', error);
        }
    }, []);

    useEffect(() => {
        if (Platform.OS === 'android') {
            triggerUpdateCheck();
        }
    }, [triggerUpdateCheck]);

    useEffect(() => {
        const loadTrashData = async () => {
            try {
                const trash = await AsyncStorage.getItem(TRASH_STORAGE_KEY);
                if (trash) {
                    setTrashData(JSON.parse(trash));
                }
            } catch (error) {
                throw error;
            }
        };
        loadTrashData();
    }, [refreshKey]);

    useEffect(() => {
        const loadFlatTrashData = async () => {
            try {
                const flatTrash = await AsyncStorage.getItem(FLAT_TRASH_STORAGE_KEY);
                if (flatTrash) {
                    setFlatTrashData(JSON.parse(flatTrash));
                }
            } catch (error) {
                throw error;
            }
        };
        loadFlatTrashData();
    }, [refreshKey]);

    useEffect(() => {
        const loadVisitorTrashData = async () => {
            try {
                const visitorTrash = await AsyncStorage.getItem(VISITOR_TRASH_STORAGE_KEY);
                if (visitorTrash) {
                    setVisitorTrashData(JSON.parse(visitorTrash));
                }
            } catch (error) {
                throw error;
            }
        };
        loadVisitorTrashData();
    }, [refreshKey]);

    // Save apartment trash data to AsyncStorage
    const saveTrashData = async (trash) => {
        try {
            await AsyncStorage.setItem(TRASH_STORAGE_KEY, JSON.stringify(trash));
            setTrashData(trash);
        } catch (error) {
            throw error;
        }
    };

    // Save flat trash data to AsyncStorage
    const saveFlatTrashData = async (flatTrash) => {
        try {
            await AsyncStorage.setItem(FLAT_TRASH_STORAGE_KEY, JSON.stringify(flatTrash));
            setFlatTrashData(flatTrash);
        } catch (error) {
            throw error;
        }
    };

    // Save visitor trash data to AsyncStorage
    const saveVisitorTrashData = async (visitorTrash) => {
        try {
            await AsyncStorage.setItem(VISITOR_TRASH_STORAGE_KEY, JSON.stringify(visitorTrash));
            setVisitorTrashData(visitorTrash);
        } catch (error) {
            throw error;
        }
    };

    // Soft delete apartment (move to trash)
    const moveApartmentToTrash = async (apartmentId, apartmentData) => {
        try {
            const trashItem = {
                ...apartmentData,
                deletedAt: new Date().toISOString(),
                originalId: apartmentId,
            };
            const updatedTrash = [...trashData, trashItem];
            await saveTrashData(updatedTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    // Soft delete flat (move to trash)
    const moveFlatToTrash = async (flatId, flatData) => {
        try {
            const trashItem = {
                ...flatData,
                deletedAt: new Date().toISOString(),
                originalId: flatId,
            };
            const updatedFlatTrash = [...flatTrashData, trashItem];
            await saveFlatTrashData(updatedFlatTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    // Restore apartment from trash
    const restoreApartmentFromTrash = async (trashId) => {
        try {
            const updatedTrash = trashData.filter(item => item.originalId !== trashId);
            await saveTrashData(updatedTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    // Restore flat from trash
    const restoreFlatFromTrash = async (trashId) => {
        try {
            const updatedFlatTrash = flatTrashData.filter(item => item.originalId !== trashId);
            await saveFlatTrashData(updatedFlatTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    // Permanently delete apartment from trash
    const permanentlyDeleteFromTrash = async (trashId) => {
        try {
            const { token, user_id } = await getAuth();
            await axios.delete(`${BACKEND_URL}/api/apartment/deleteApartment`, {
                params: { user_id },
                data: { id: trashId },
                headers: { Authorization: `Bearer ${token}` },
            });

            const updatedTrash = trashData.filter(item => item.originalId !== trashId);
            await saveTrashData(updatedTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    // Permanently delete flat from trash
    const permanentlyDeleteFlatFromTrash = async (trashId) => {
        try {
            const { token, user_id } = await getAuth();
            await axios.delete(`${BACKEND_URL}/api/flat/deleteFlat`, {
                params: { user_id },
                data: { id: trashId },
                headers: { Authorization: `Bearer ${token}` },
            });

            const updatedFlatTrash = flatTrashData.filter(item => item.originalId !== trashId);
            await saveFlatTrashData(updatedFlatTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    // Soft delete visitor (move to trash)
    const moveVisitorToTrash = async (visitorId, visitorData) => {
        try {
            const trashItem = {
                ...visitorData,
                deletedAt: new Date().toISOString(),
                originalId: visitorId,
            };
            const updatedVisitorTrash = [...visitorTrashData, trashItem];
            await saveVisitorTrashData(updatedVisitorTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    // Restore visitor from trash
    const restoreVisitorFromTrash = async (trashId) => {
        try {
            const updatedVisitorTrash = visitorTrashData.filter(item => item.originalId !== trashId);
            await saveVisitorTrashData(updatedVisitorTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    // Permanently delete visitor from trash
    const permanentlyDeleteVisitorFromTrash = async (trashId) => {
        try {
            const { token, user_id } = await getAuth();
            await axios.delete(`${BACKEND_URL}/api/visitors/deleteVisitor`, {
                params: { user_id },
                data: { id: trashId },
                headers: { Authorization: `Bearer ${token}` },
            });

            const updatedVisitorTrash = visitorTrashData.filter(item => item.originalId !== trashId);
            await saveVisitorTrashData(updatedVisitorTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    // Bulk permanently delete apartments from trash + DB
    const bulkPermanentlyDeleteFromTrash = async (trashIds) => {
        try {
            const { token, user_id } = await getAuth();
            await axios.delete(`${BACKEND_URL}/api/apartment/bulkDeleteApartment`, {
                params: { user_id },
                data: { ids: trashIds },
                headers: { Authorization: `Bearer ${token}` },
            });

            const updatedTrash = trashData.filter(item => !trashIds.includes(item.originalId));
            await saveTrashData(updatedTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    // Bulk permanently delete flats from trash + DB
    const bulkPermanentlyDeleteFlatFromTrash = async (trashIds) => {
        try {
            const { token, user_id } = await getAuth();
            await axios.delete(`${BACKEND_URL}/api/flat/bulkDeleteFlat`, {
                params: { user_id },
                data: { ids: trashIds },
                headers: { Authorization: `Bearer ${token}` },
            });

            const updatedFlatTrash = flatTrashData.filter(item => !trashIds.includes(item.originalId));
            await saveFlatTrashData(updatedFlatTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    // Bulk permanently delete visitors from trash + DB
    const bulkPermanentlyDeleteVisitorFromTrash = async (trashIds) => {
        try {
            const { token, user_id } = await getAuth();
            await axios.delete(`${BACKEND_URL}/api/visitors/bulkDeleteVisitor`, {
                params: { user_id },
                data: { ids: trashIds },
                headers: { Authorization: `Bearer ${token}` },
            });

            const updatedVisitorTrash = visitorTrashData.filter(item => !trashIds.includes(item.originalId));
            await saveVisitorTrashData(updatedVisitorTrash);
            triggerDataRefresh();
            return true;
        } catch (error) {
            return false;
        }
    };

    const handleLogout = async (reason = "manual") => {
        try {
            await AsyncStorage.removeItem("token");
            await AsyncStorage.removeItem("id");
            showToast({
                type: 'success',
                title: reason === "expired" ? "Session Expired" : "Logout Successful",
                message: reason === "expired" ? "Please login again." : "You have successfully logged out.",
            });
            triggerDataRefresh();
            if (navigationRef.isReady()) {
                navigationRef.reset({
                    index: 0,
                    routes: [{ name: "Login" }],
                });
            } else {
                throw new Error("Navigation not ready. Delay navigating...");
            }
        } catch (error) {
            showToast({
                type: 'error',
                title: t("Logout Failed"),
                message: error.message,
            });
        }
    };

    useEffect(() => {
        let logoutTimer;

        const checkTokenExpiration = async () => {
            const token = await AsyncStorage.getItem("token");
            setIsTokenChecked(true);

            if (token) {
                try {
                    const decoded = jwtDecode(token);

                    if (decoded?.exp) {
                        const expiryTime = decoded.exp * 1000;
                        const currentTime = Date.now();
                        const timeUntilExpiry = expiryTime - currentTime;

                        if (timeUntilExpiry <= 0) {
                            await handleLogout("expired");
                        } else {
                            logoutTimer = setTimeout(() => {
                                (async () => {
                                    await handleLogout("expired");
                                })();
                            }, timeUntilExpiry);
                        }
                    }
                } catch (error) {
                    await handleLogout("expired");
                } finally {
                    setIsTokenChecked(true);
                }
            }
        };

        checkTokenExpiration();

        return () => {
            if (logoutTimer) clearTimeout(logoutTimer);
        };
    }, []);

    useEffect(() => {
        const loadTheme = async () => {
            try {
                const savedTheme = await AsyncStorage.getItem("appTheme");
                if (savedTheme) {
                    setAppTheme(savedTheme);
                }
            } catch (error) {
                throw error;
            }
        };
        loadTheme();
    }, []);

    useEffect(() => {
        const loadAppLockPreference = async () => {
            try {
                const savedAppLock = await AsyncStorage.getItem("appLockEnabled");
                const enabled = savedAppLock === "true";
                setAppLockEnabled(enabled);
                setIsAppUnlocked(!enabled);
            } catch (error) {
                throw error;
            }
        };
        loadAppLockPreference();
    }, []);

    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState) => {
            if ((nextAppState === 'inactive' || nextAppState === 'background') && appLockEnabled) {
                setIsAppUnlocked(false);
            }
        });

        return () => subscription.remove();
    }, [appLockEnabled]);

    const updateAppLock = async (enabled) => {
        const token = await AsyncStorage.getItem('token');
        const response = await fetch(`${BACKEND_URL}/api/auth/updateUserAppLock`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ enabled }),
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not update app lock preference.');
        }

        try {
            setAppLockEnabled(enabled);
            setIsAppUnlocked(true);
            await AsyncStorage.setItem("appLockEnabled", enabled ? "true" : "false");
        } catch (error) {
            throw error;
        }
    };

    const updateTheme = async (theme) => {
        try {
            setAppTheme(theme);
            await AsyncStorage.setItem("appTheme", theme);
        } catch (error) {
            throw error;
        }
    };

    const updateLanguage = async (language) => {
        const token = await AsyncStorage.getItem('token');
        const response = await fetch(`${BACKEND_URL}/api/auth/updateUserLanguage`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify({ language }),
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Could not update language preference.');
        }

        setAppLanguage(language);
    };

    const { data: apartmentData, loading: apartmentLoading } = useFetch('/api/apartment', refreshKey);
    const { data: flatData, loading: flatLoading } = useFetch('/api/flat', refreshKey);
    const { data: visitorData, loading: visitorLoading } = useFetch('/api/visitor', refreshKey);
    const { data: userData, loading: userLoading } = useFetch('/api/user', refreshKey);
    useEffect(() => {
        const savedLanguage = userData?.[0]?.language;
        if (typeof savedLanguage === 'string' && savedLanguage) {
            setAppLanguage(savedLanguage);
        }
    }, [userData]);
    useEffect(() => {
        if (userData?.[0]?.app_lock_enabled !== undefined) {
            const enabled = Number(userData[0].app_lock_enabled) === 1;
            setAppLockEnabled(enabled);
            AsyncStorage.setItem("appLockEnabled", enabled ? "true" : "false").catch(() => {});
        }
    }, [userData]);
    const [wrapperProps, setWrapperProps] = useState({ title: t(""), backAction: null });
    const [modalsVisible, setModalsVisible] = useState({
        menu: false,
        apartment: false,
        flat: false,
        flatsort: false,
        visitsort: false,
        historysort: false,
        calendarVisitors: false,
        calendarCustom: false,
    });
    const [loading, setLoading] = useState(false);
    const [registerFormData, setRegisterFormData] = useState({
        first_name: null,
        last_name: null,
        phone_no: null,
        email: null,
        profile_url: null,
        password: null,
        confirm_password: null,
    });
    const [loginFormData, setLoginFormData] = useState({ email: null, password: null });
    const [addApartment, setAddApartment] = useState({ apartment_name: null, total_floors: null });
    const [updateApartment, setUpdateApartment] = useState({ apartment_name: null, total_floors: null });
    const [flatFormData, setFlatFormData] = useState({
        first_name: null,
        last_name: null,
        phone_no: null,
        apartment_name: null,
        floor_no: null,
        flat_no: null,
    });
    const [updateFlatFormData, setUpdateFlatFormData] = useState({
        first_name: null,
        last_name: null,
        phone_no: null,
        apartment_name: null,
        floor_no: null,
        flat_no: null,
    });
    const [value, setValue] = useState(null);
    const [dropdownValues, setDropdownValues] = useState({ vehicle_type: null, apartment: null, floor: null, flat: null });
    const [visitorFormData, setVisitorFormData] = useState({
        first_name: null,
        last_name: null,
        phone_no: null,
        address: null,
        isActive: true,
        vehicle_type: null,
        vehicle_no: null,
        apartment_name: null,
        floor_no: null,
        flat_no: null,
        person_to_meet: null,
    });
    const [updateVisitorFormData, setUpdateVisitorFormData] = useState({
        first_name: null,
        last_name: null,
        phone_no: null,
        address: null,
        isActive: true,
        vehicle_type: null,
        vehicle_no: null,
        apartment_name: null,
        floor_no: null,
        flat_no: null,
        person_to_meet: null,
    });
    const [section, setSection] = useState(null);
    const [userDataToUpdate, setUserDataToUpdate] = useState({
        first_name: null, last_name: null, phone_no: null, email: null
    });
    const [userPasswordUpdate, setUserPasswordUpdate] = useState({ new_password: null, confirm_password: null });
    const [verifyPassword, setVerifyPassword] = useState({ password: '', confirmPassword: '' });
    const [selected, setSelected] = useState();
    const [orientation, setOrientation] = useState('portrait');
    const [securePassword, setSecurePassword] = useState(true);
    const [secureConfirmPassword, setSecureConfirmPassword] = useState(true);
    const [gradientColor, setGradientColor] = useState(['#E53B35', '#F7A526']);
    const loader = apartmentLoading + flatLoading + visitorLoading + userLoading;
    const MORE_ICON = Platform.OS === 'ios' ? 'dots-horizontal' : 'dots-vertical';

    useEffect(() => {
        setUserDataToUpdate((prev) => ({
            ...prev,
            first_name: userData[0]?.first_name,
            last_name: userData[0]?.last_name,
            phone_no: userData[0]?.phone_no,
            email: userData[0]?.email,
        }));
    }, [userData]);

    const onAddToggleSwitch = () => {
        setVisitorFormData((prev) => ({
            ...prev,
            isActive: !prev.isActive,
        }));
    }

    const onUpdateToggleSwitch = () => {
        setUpdateVisitorFormData((prev) => ({
            ...prev,
            isActive: !prev.isActive,
        }));
    }

    const toggleSecurePassword = () => {
        setSecurePassword(!securePassword);
    };

    const toggleSecureConfirmPassword = () => {
        setSecureConfirmPassword(!secureConfirmPassword);
    };

    const getOrientation = () => {
        const { width, height } = Dimensions.get('window');
        return width > height ? 'landscape' : 'portrait';
    };

    useEffect(() => {
        const updateOrientation = () => {
            setOrientation(getOrientation());
        };

        const subscription = Dimensions.addEventListener('change', updateOrientation);

        updateOrientation();

        return () => subscription?.remove();
    }, []);

    const handleChange = (field) => (value) => {
        setRegisterFormData(prev => ({ ...prev, [field]: value }));
        setLoginFormData(prev => ({ ...prev, [field]: value }));
        setAddApartment(prev => ({ ...prev, [field]: value }));
        setUpdateApartment(prev => ({ ...prev, [field]: value }));
        setFlatFormData(prev => ({ ...prev, [field]: value }));
        setUpdateFlatFormData(prev => ({ ...prev, [field]: value }));
        setVisitorFormData(prev => ({ ...prev, [field]: value }));
        setUpdateVisitorFormData(prev => ({ ...prev, [field]: value }));
        setUserDataToUpdate(prev => ({ ...prev, [field]: value }));
        setUserPasswordUpdate(prev => ({ ...prev, [field]: value }));
        setVerifyPassword(prev => ({ ...prev, [field]: value }));
    };

    const toggleModal = (modalKey, isVisible) => {
        setModalsVisible(prev => ({
            ...prev,
            [modalKey]: isVisible,
        }));
    };

    function handleSetNull() {
        setRegisterFormData({
            first_name: null,
            last_name: null,
            profile_url: null,
            email: null,
            password: null,
            confirm_password: null,
        });
        setLoginFormData({ email: null, password: null });
        setAddApartment({ apartment_name: null, total_floors: null });
        setUpdateApartment({ apartment_name: null, total_floors: null });
        setValue(null);
        setFlatFormData({
            first_name: null,
            last_name: null,
            phone_no: null,
            apartment_name: null,
            floor_no: null,
            flat_no: null,
        });
        setUpdateFlatFormData({
            first_name: null,
            last_name: null,
            phone_no: null,
            apartment_name: null,
            floor_no: null,
            flat_no: null,
        });
        setDropdownValues({ vehicle_type: null, apartment: null, floor: null, flat: null });
        setVisitorFormData({
            first_name: null,
            last_name: null,
            phone_no: null,
            address: null,
            isActive: true,
            vehicle_type: null,
            vehicle_no: null,
            apartment_name: null,
            floor_no: null,
            flat_no: null,
            person_to_meet: null,
        });
        setUpdateVisitorFormData({
            first_name: null,
            last_name: null,
            phone_no: null,
            address: null,
            isActive: true,
            vehicle_type: null,
            vehicle_no: null,
            apartment_name: null,
            floor_no: null,
            flat_no: null,
            person_to_meet: null,
        });
        setUserDataToUpdate({
            first_name: userData[0]?.first_name,
            last_name: userData[0]?.last_name,
            phone_no: userData[0]?.phone_no,
            email: userData[0]?.email,
            password: null,
            confirm_password: null,
        });
        setUserPasswordUpdate({
            current_password: null,
            new_password: null,
            confirm_password: null,
        });
        setVerifyPassword({
            password: null,
            confirm_password: null,
        });
        setSelected();
    }

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(() => {
            setRefreshing(false);
            handleSetNull();
            triggerDataRefresh();
        }, 2000);
    }, [handleSetNull, triggerDataRefresh]);

    function showToast({ type, title, message }) {
        Toast.show({
            type: type || 'Default Type',
            text1: title || 'Default message.',
            text2: message || 'Default message.',
            position: 'top',
        });
    }

    const toastConfig = {
        success: SuccessToast,
        error: ErrorToast,
        info: InfoToast,
    };

    const values = {
        wrapperProps, setWrapperProps, MORE_ICON, modalsVisible, toggleModal, registerFormData, handleChange, handleSetNull, showToast, toastConfig, loading, setLoading, loginFormData, refreshKey, refreshing, onRefresh, isTokenChecked, triggerDataRefresh, addApartment, updateApartment, value, setValue, loader, apartmentData, handleLogout, flatFormData, flatData, dropdownValues, setDropdownValues, visitorFormData, setVisitorFormData, visitorData, userData, section, setSection, orientation, selected, setSelected, securePassword, toggleSecurePassword, secureConfirmPassword, toggleSecureConfirmPassword, gradientColor, setGradientColor, userDataToUpdate, setUserDataToUpdate, userPasswordUpdate, verifyPassword, setVerifyPassword, updateFlatFormData, setUpdateApartment, setFlatFormData, setUpdateFlatFormData, updateVisitorFormData, setUpdateVisitorFormData, onAddToggleSwitch, onUpdateToggleSwitch, appTheme, updateTheme, appLanguage, updateLanguage, appLockEnabled, updateAppLock, isAppUnlocked, setIsAppUnlocked, trashData, moveApartmentToTrash, restoreApartmentFromTrash, permanentlyDeleteFromTrash, flatTrashData, moveFlatToTrash, restoreFlatFromTrash, permanentlyDeleteFlatFromTrash, visitorTrashData, moveVisitorToTrash, restoreVisitorFromTrash, permanentlyDeleteVisitorFromTrash, bulkPermanentlyDeleteFromTrash, bulkPermanentlyDeleteFlatFromTrash, bulkPermanentlyDeleteVisitorFromTrash
    };

    return (
        <MyContext.Provider value={values}>
            {children}
        </MyContext.Provider>
    );
};