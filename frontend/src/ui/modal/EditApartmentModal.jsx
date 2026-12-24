import React, { useContext, useEffect } from 'react';
import { Text, TextInput, Dimensions, View, Modal } from 'react-native';
import { ActivityIndicator, Button } from 'react-native-paper';
import { MyContext } from '../../context/ContextProvider';
import useFunctions from '../../hooks/useFunctions';
import { Styles } from '../../styles/EditApartment';
import useTranslation from "../../hooks/useTranslation.js";


export default function EditApartmentModal({ visible, onClose, selectedApartment }) {
  const t = useTranslation();
    const { updateApartment: formData, loading, handleChange, orientation, setUpdateApartment, appTheme } = useContext(MyContext);
    const { handleUpdateApartment } = useFunctions();
    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });

    useEffect(() => {
        setUpdateApartment((prev) => ({
            ...prev,
            apartment_name: selectedApartment?.apartment_name || '',
            total_floors: selectedApartment?.total_floors?.toString() || '',
        }));
    }, [selectedApartment]);

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View style={styles.blurContainer}>
                <View style={styles.modalContainer}>
                    <View style={styles.modal}>
                        <Text style={styles.modalTitle}>{t("Edit Apartment")}</Text>
                        <Text style={styles.label}>{t("Apartment Name *")}</Text>
                        <TextInput
                            style={[styles.inputField, { color: styles.inputTextColor }]}
                            placeholder={t("Enter apartment name")}
                            placeholderTextColor={styles.placeholderColor}
                            value={formData?.apartment_name}
                            keyboardType="default"
                            onChangeText={(text) => handleChange("apartment_name")(text)}
                        />
                        <Text style={[styles.label, { marginTop: 15 }]}>{t("No. of Floors *")}</Text>
                        <TextInput
                            style={[styles.inputField, { color: styles.inputTextColor }]}
                            placeholder={t("Enter number of floors")}
                            placeholderTextColor={styles.placeholderColor}
                            value={formData?.total_floors}
                            keyboardType="numeric"
                            onChangeText={(text) => handleChange("total_floors")(text)}
                        />
                        <View style={styles.buttonContainer}>
                            <Button
                                children={loading ? <ActivityIndicator color="#fff" size="small" /> : t('Update')}
                                mode="contained-tonal"
                                style={[styles.button, { backgroundColor: '#1E90FF' }]}
                                labelStyle={styles.buttonLabelStyle}
                                onPress={(event) => handleUpdateApartment(event, selectedApartment.id, onClose)}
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
            </View>
        </Modal>
    );
}