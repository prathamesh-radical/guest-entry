import React, { useContext } from 'react';
import { Text, TextInput, Dimensions, View } from 'react-native';
import { ActivityIndicator, Button } from 'react-native-paper';
import { MyContext } from '../../context/ContextProvider';
import useFunctions from '../../hooks/useFunctions';
import { Styles } from '../../styles/AddApartmentModal';
import useTranslation from "../../hooks/useTranslation.js";


export default function AddApartmentModal({ setShowForm }) {
  const t = useTranslation();
    const { addApartment: formData, loading, handleChange, orientation, appTheme } = useContext(MyContext);
    const { handleAddApartment } = useFunctions();
    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });

    return (
        <View style={styles.container}>
            <Text style={styles.modalTitle}>{t("Add New Apartment")}</Text>
            <Text style={styles.label}>{t("Apartment Name *")}</Text>
            <TextInput
                style={[styles.inputField, { color: styles.inputTextColor }]}
                placeholder={t("Enter apartment name")}
                placeholderTextColor={styles.placeholderColor}
                value={formData?.apartment_name}
                keyboardType="default"
                onChangeText={(text) => handleChange("apartment_name")(text)}
            />
            <Text style={[styles.label, {marginTop: 15}]}>{t("No. of Floors *")}</Text>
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
                    children={loading ? <ActivityIndicator color="#fff" size="small" /> : t('Add Apartment')}
                    mode="contained-tonal"
                    style={[styles.button, { backgroundColor: '#1E90FF' }]}
                    labelStyle={styles.buttonLabelStyle}
                    onPress={(event) => handleAddApartment(event, setShowForm)}
                />
                <Button
                    children={t("Cancel")}
                    mode="contained-tonal"
                    style={[styles.button, { backgroundColor: 'transparent', borderWidth: 1, borderColor: styles.cancelButtonBorder }]}
                    labelStyle={[styles.buttonLabelStyle, styles.cancelBtn]}
                    onPress={() => setShowForm(false)}
                />
            </View>
        </View>
    );
}