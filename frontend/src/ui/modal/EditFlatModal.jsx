import React, { useContext, useEffect, useState } from 'react';
import { Text, TextInput, Dimensions, View, Modal, ScrollView } from 'react-native';
import { ActivityIndicator, Button } from 'react-native-paper';
import { MyContext } from '../../context/ContextProvider';
import useFunctions from '../../hooks/useFunctions';
import { Styles } from '../../styles/EditApartment';
import DropDownPicker from 'react-native-dropdown-picker';
import useTranslation from "../../hooks/useTranslation.js";


export default function EditFlatModal({ visible, onClose, selectedFlat }) {
  const t = useTranslation();
    const { updateFlatFormData: formData, loading, handleChange, orientation, apartmentData, setUpdateFlatFormData, appTheme } = useContext(MyContext);
    const { handleUpdateFlat } = useFunctions();
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState([]);
    const [openFloor, setOpenFloor] = useState(false);
    const [floorItems, setFloorItems] = useState([]);
    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });

    useEffect(() => {
        if (selectedFlat && visible) {
            setUpdateFlatFormData((prev) => ({
                ...prev,
                first_name: selectedFlat.first_name,
                last_name: selectedFlat.last_name,
                phone_no: selectedFlat.phone_no,
                apartment_name: selectedFlat.apartment_name,
                floor_no: selectedFlat.floor_no?.toString(),
                flat_no: selectedFlat.flat_no?.toString(),
            }));
        }
    }, [selectedFlat, visible]);

    useEffect(() => {
        if (apartmentData) {
            setItems(apartmentData.map(apt => ({
                label: apt.apartment_name,
                value: apt.apartment_name
            })));
        }
    }, [apartmentData]);

    useEffect(() => {
        const aptName = formData.apartment_name || selectedFlat?.apartment_name;
        if (apartmentData && aptName) {
            const selectedApartment = apartmentData.find(item => item.apartment_name === aptName);
            if (selectedApartment) {
                const totalFloors = Number(selectedApartment.total_floors) || 0;
                const newFloorItems = Array.from({ length: totalFloors }, (_, i) => ({
                    label: (i + 1).toString(),
                    value: (i + 1).toString()
                }));
                setFloorItems(newFloorItems);
            } else {
                setFloorItems([]);
            }
        } else {
            setFloorItems([]);
        }
    }, [apartmentData, selectedFlat, formData.apartment_name]);

    const handleApartmentChange = (apartValue) => {
        if (apartValue) {
            const selectedApartment = apartmentData?.find(item => item.apartment_name === apartValue);
            if (selectedApartment) {
                const totalFloors = Number(selectedApartment.total_floors) || 0;
                const newFloorItems = Array.from({ length: totalFloors }, (_, i) => ({
                    label: (i + 1).toString(),
                    value: (i + 1).toString()
                }));
                setFloorItems(newFloorItems);
            } else {
                setFloorItems([]);
            }
        } else {
            setFloorItems([]);
        }

        setUpdateFlatFormData(prev => ({
            ...prev,
            apartment_name: apartValue,
            floor_no: null
        }));
    };

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <ScrollView contentContainerStyle={styles.blurContainer}>
                <View style={styles.modalContainer}>
                    <View style={styles.modal}>
                        <Text style={styles.modalTitle}>{t("Edit Flat")}</Text>
                        <View style={styles.nameContainer}>
                            <View style={[styles.nameFieldContainer, { width: "47%" }]}>
                                <Text style={styles.label}>{t("First Name *")}</Text>
                                <TextInput
                                    style={[styles.inputField, { color: styles.inputTextColor }]}
                                    placeholder={t("Enter first name")}
                                    placeholderTextColor={styles.placeholderColor}
                                    value={formData.first_name || ''}
                                    keyboardType="default"
                                    onChangeText={(text) => handleChange("first_name")(text)}
                                />
                            </View>
                            <View style={[styles.nameFieldContainer, { width: "47%" }]}>
                                <Text style={styles.label}>{t("Last Name *")}</Text>
                                <TextInput
                                    style={[styles.inputField, { color: styles.inputTextColor }]}
                                    placeholder={t("Enter last name")}
                                    placeholderTextColor={styles.placeholderColor}
                                    value={formData.last_name || ''}
                                    keyboardType="default"
                                    onChangeText={(text) => handleChange("last_name")(text)}
                                />
                            </View>
                        </View>
                        <View style={styles.nameFieldContainer}>
                            <Text style={[styles.label, { marginTop: 20 }]}>{t("Phone Number *")}</Text>
                            <TextInput
                                style={[styles.inputField, { color: styles.inputTextColor }]}
                                placeholder={t("Enter phone number")}
                                placeholderTextColor={styles.placeholderColor}
                                value={formData.phone_no || ''}
                                keyboardType="number-pad"
                                onChangeText={(text) => handleChange("phone_no")(text)}
                            />
                        </View>
                        <View style={styles.nameFieldContainer}>
                            <Text style={[styles.label, { marginTop: 20 }]}>{t("Apartment Name *")}</Text>
                            <DropDownPicker
                                open={open}
                                value={formData.apartment_name}
                                items={items}
                                setOpen={setOpen}
                                setValue={(callbackOrValue) => {
                                    const resolved = typeof callbackOrValue === 'function'
                                        ? callbackOrValue(formData.apartment_name)
                                        : callbackOrValue;
                                    handleApartmentChange(resolved);
                                }}
                                setItems={setItems}
                                placeholder={t("Select Apartment")}
                                placeholderStyle={{ color: styles.placeholderColor }}
                                listMode="SCROLLVIEW"
                                scrollViewProps={{ nestedScrollEnabled: true }}
                                style={styles.dropdownStyle}
                                dropDownContainerStyle={styles.dropDownContainerStyle}
                                arrowIconStyle={{ tintColor: styles.placeholderColor }}
                                listItemLabelStyle={{ fontSize: 15, color: styles.dropdownTextColor }}
                                listItemContainerStyle={{ height: 40 }}
                                textStyle={{ fontSize: 15, color: styles.inputTextColor }}
                                tickIconStyle={{ tintColor: styles.inputTextColor }}
                            />
                        </View>
                        <View style={[styles.nameContainer, { marginTop: 5 }]}>
                            <View style={[styles.nameFieldContainer, { width: "47%" }]}>
                                <Text style={styles.label}>{t("Floor No *")}</Text>
                                <DropDownPicker
                                    open={openFloor}
                                    value={formData.floor_no}
                                    items={floorItems}
                                    setOpen={setOpenFloor}
                                    setValue={(callback) => {
                                        const value = typeof callback === 'function' ? callback(formData.floor_no) : callback;
                                        handleChange("floor_no")(value);
                                    }}
                                    setItems={setFloorItems}
                                    placeholder={t("Select Floor")}
                                    placeholderStyle={{ color: styles.placeholderColor }}
                                    zIndex={3000}
                                    zIndexInverse={1000}
                                    listMode="SCROLLVIEW"
                                    scrollViewProps={{ nestedScrollEnabled: true }}
                                    style={styles.dropdownStyle}
                                    dropDownContainerStyle={styles.dropDownContainerStyle}
                                    arrowIconStyle={{ tintColor: styles.placeholderColor }}
                                    listItemLabelStyle={{ fontSize: 15, color: styles.dropdownTextColor }}
                                    listItemContainerStyle={{ height: 40 }}
                                    textStyle={{ fontSize: 15, color: styles.inputTextColor }}
                                    tickIconStyle={{ tintColor: styles.inputTextColor }}
                                />
                            </View>
                            <View style={[styles.nameFieldContainer, { width: "47%" }]}>
                                <Text style={styles.label}>{t("Flat No *")}</Text>
                                <TextInput
                                    style={[styles.inputField, { paddingHorizontal: 12, color: styles.inputTextColor }]}
                                    placeholder={t("101")}
                                    placeholderTextColor={styles.placeholderColor}
                                    value={formData.flat_no || ''}
                                    keyboardType="number-pad"
                                    onChangeText={(text) => handleChange("flat_no")(text)}
                                />
                            </View>
                        </View>
                        <View style={styles.buttonContainer}>
                            <Button
                                children={loading ? <ActivityIndicator color="#fff" size="small" /> : t('Update')}
                                mode="contained-tonal"
                                style={[styles.button, { backgroundColor: '#1E90FF' }]}
                                labelStyle={styles.buttonLabelStyle}
                                onPress={(event) => handleUpdateFlat(event, selectedFlat.id, onClose)}
                            />
                            <Button
                                children={t("Cancel")}
                                mode="contained-tonal"
                                style={[styles.button, { backgroundColor: 'transparent', borderWidth: 1, borderColor: styles.cancelButtonBorder }]}
                                labelStyle={[styles.buttonLabelStyle, styles.cancelBtn]}
                                onPress={onClose}
                            />
                        </View>
                    </View>
                </View>
            </ScrollView>
        </Modal>
    );
}