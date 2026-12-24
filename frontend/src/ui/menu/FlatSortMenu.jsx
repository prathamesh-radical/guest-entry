import React, { useContext, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import { MyContext } from '../../context/ContextProvider';
import useTranslation from "../../hooks/useTranslation.js";


export default function FlatSortMenu({ toggleSort }) {
  const t = useTranslation();
    const { orientation, appTheme } = useContext(MyContext);
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState(null);
    const [items, setItems] = useState([
        { label: t("S. No."), value: 'sno' },
        { label: t("Name"), value: 'name' },
        { label: t("Phone No."), value: 'pno' },
        { label: t("Apartment Name"), value: 'apartmentname' },
        { label: t("Floor No."), value: 'floorno' },
        { label: t("Flat No."), value: 'flatno' },
    ]);
    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });

    const handleValueChange = (selectedValue) => {
        if (selectedValue) {
            toggleSort(selectedValue);
        }
    };

    return (
        <View style={styles.container}>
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
                listItemLabelStyle={{ color: styles.listItemColor }}
                listMode="SCROLLVIEW"
                scrollViewProps={{
                    nestedScrollEnabled: true,
                }}
                zIndex={3000}
                zIndexInverse={1000}
                theme="DARK"
                dropDownDirection='BOTTOM'
            />
        </View>
    );
}

const themeColors = {
    Dark: {
        background: '#1A1A1A',
        text: '#ffffff',
        border: '#2A2A2A',
        placeholderText: '#888',
    },
    Light: {
        background: '#f9f9f9',
        text: '#1a1f26',
        border: '#e0e0e0',
        placeholderText: '#999',
    },
};

const Styles = ({ width, height, isPortrait, theme = 'Dark' }) => {
    const colors = themeColors[theme] || themeColors.Dark;

    return StyleSheet.create({
        container: {
            width: isPortrait ? "27%" : "30%",
            zIndex: 3000,
        },
        dropdown: {
            borderRadius: 12,
            backgroundColor: colors.background,
            borderWidth: 1,
            borderColor: colors.border,
            minHeight: 40,
            paddingHorizontal: 10,
        },
        dropdownContainer: {
            backgroundColor: colors.background,
            borderColor: colors.border,
            borderRadius: 8,
            maxHeight: 500,
        },
        placeholder: {
            color: colors.placeholderText,
            fontSize: 14,
        },
        text: {
            color: colors.text,
            fontSize: 14,
        },
        listItemColor: colors.text,
        arrowIcon: {
            tintColor: colors.placeholderText,
        },
        tickIcon: {
            tintColor: colors.text,
        },
        iconContainer: {
            right: 10,
        },
    });
};