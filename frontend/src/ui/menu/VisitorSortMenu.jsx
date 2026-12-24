import React, { useContext, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import { MyContext } from '../../context/ContextProvider';
import useTranslation from "../../hooks/useTranslation.js";


export default function VisitorSortMenu({ toggleSort }) {
  const t = useTranslation();
    const { orientation, appTheme } = useContext(MyContext);
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState(null);
    const [items, setItems] = useState([
        { label: t("S. No."), value: 'sno' },
        { label: t("Visitor Name"), value: 'vname' },
        { label: t("Phone No."), value: 'pno' },
        { label: t("Address"), value: 'address' },
        { label: t("Vehicle Type"), value: 'vtype' },
        { label: t("Vehicle No"), value: 'vno' },
        { label: t("Person to meet"), value: 'ptm' },
        { label: t("Apartment Name"), value: 'apartmentname' },
        { label: t("Floor No."), value: 'floorno' },
        { label: t("Flat No."), value: 'flatno' },
        { label: t("Date"), value: 'date' },
    ]);
    const { height, width } = Dimensions.get('window');
    const isPortrait = orientation === 'portrait';
    const styles = Styles({ width, height, isPortrait, theme: appTheme });

    const handleValueChange = (selectedValue) => {
        if (selectedValue) {
            toggleSort(selectedValue);
            setValue(selectedValue);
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
                listItemLabelStyle={{ color: styles.text.color }}
                listMode="SCROLLVIEW"
                scrollViewProps={{
                    nestedScrollEnabled: true,
                }}
                zIndex={3000}
                zIndexInverse={1000}
                dropDownDirection='BOTTOM'
            />
        </View>
    );
}

const themeColors = {
    Dark: {
        background: '#12171C',
        dropdownBg: '#252d36',
        text: '#fff',
        placeholder: '#888',
        border: 'rgba(255, 255, 255, 0.1)',
        listBg: '#252d36',
        listItemText: '#fff',
        icon: '#888',
        tickIcon: '#fff',
    },
    Light: {
        background: '#f5f5f5',
        dropdownBg: '#ffffff',
        text: '#1a1f26',
        placeholder: '#999',
        border: 'rgba(0, 0, 0, 0.1)',
        listBg: '#ffffff',
        listItemText: '#1a1f26',
        icon: '#999',
        tickIcon: '#1E88E5',
    },
};

const Styles = ({ width, height, isPortrait, theme = 'Dark' }) => {
    const colors = themeColors[theme] || themeColors.Dark;

    return StyleSheet.create({
        container: {
            width: isPortrait ? "30%" : "30%",
            zIndex: 3000,
        },
        dropdown: {
            backgroundColor: colors.dropdownBg,
            borderRadius: 8,
            minHeight: 40,
            paddingHorizontal: 10,
            borderWidth: 1,
            borderColor: colors.border,
            zIndex: 9999
        },
        dropdownContainer: {
            backgroundColor: colors.listBg,
            borderRadius: 8,
            maxHeight: 500,
            borderWidth: 1,
            borderColor: colors.border,
        },
        placeholder: {
            color: colors.placeholder,
            fontSize: 14,
        },
        text: {
            color: colors.text,
            fontSize: 14,
        },
        arrowIcon: {
            tintColor: colors.icon,
        },
        tickIcon: {
            tintColor: colors.tickIcon,
        },
        iconContainer: {
            right: 10,
        },
    });
};