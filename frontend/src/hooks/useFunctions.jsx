import React, { useContext } from 'react';
import { MyContext } from '../context/ContextProvider';
import { Appbar, Icon } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image, StyleSheet, View } from 'react-native';
import { BACKEND_URL } from '../utils/constants';
import useTranslation from "./useTranslation.js";
import { addAccountSession } from '../utils/accountSessions';


export default function useFunctions() {
  const t = useTranslation();
  const {
    setWrapperProps,
    showToast,
    registerFormData,
    handleSetNull,
    setLoading,
    loginFormData,
    toggleModal,
    triggerDataRefresh,
    addApartment,
    updateApartment,
    handleLogout,
    flatFormData,
    visitorFormData,
    userDataToUpdate,
    userPasswordUpdate,
    updateFlatFormData,
    updateVisitorFormData,
    verifyPassword
  } = useContext(MyContext);
  const navigation = useNavigation();

  async function handleUserRegister(event) {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registerFormData),
      });

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        triggerDataRefresh();
        handleSetNull();
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginFormData),
      });

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        await AsyncStorage.setItem('token', data.token);
        await AsyncStorage.setItem('id', String(data?.userId));
        let accountDetails = null;
        try {
          const profileResponse = await fetch(`${BACKEND_URL}/api/user?user_id=${data.userId}`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${data.token}`,
            },
          });
          const profile = await profileResponse.json();
          if (profileResponse.ok) {
            accountDetails = Array.isArray(profile.user) ? profile.user[0] : profile.user;
          }
        } catch {}

        await addAccountSession({
          id: String(data.userId),
          token: data.token,
          email: accountDetails?.email || loginFormData.email,
          name: [accountDetails?.first_name, accountDetails?.last_name].filter(Boolean).join(' ') || loginFormData.email,
          profileUrl: accountDetails?.profile_url || null,
        });
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        handleSetNull();
        triggerDataRefresh();
        navigation.reset({
          index: 0,
          routes: [{ name: 'New Entry' }],
        });
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleAddApartment(event, setShowForm) {
    event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const id = await AsyncStorage.getItem('id');
      const response = await fetch(
        `${BACKEND_URL}/api/addApartment?user_id=${Number(id)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(addApartment),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        toggleModal('apartment', false);
        handleSetNull();
        triggerDataRefresh();
        setShowForm(false);
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateApartment(event, id, onClose) {
    event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const userId = await AsyncStorage.getItem('id');
      const response = await fetch(
        `${BACKEND_URL}/api/updateApartment?user_id=${Number(userId)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ...updateApartment, id: Number(id) }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        handleSetNull();
        triggerDataRefresh();
        onClose();
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteApartment(event, id, setShowAlert) {
    event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const userId = await AsyncStorage.getItem('id');
      const response = await fetch(
        `${BACKEND_URL}/api/deleteApartment?user_id=${Number(userId)}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ id: Number(id) }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        handleSetNull();
        triggerDataRefresh();
        setShowAlert(false);
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleAddFlat(event, setShowForm) {
    event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const id = await AsyncStorage.getItem('id');
      const response = await fetch(
        `${BACKEND_URL}/api/addFlat?user_id=${Number(id)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(flatFormData),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        handleSetNull();
        triggerDataRefresh();
        setShowForm(false);
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateFlat(event, id, onClose) {
    event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const userId = await AsyncStorage.getItem('id');
      const response = await fetch(
        `${BACKEND_URL}/api/updateFlat?user_id=${Number(userId)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ...updateFlatFormData, id: Number(id) }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        handleSetNull();
        triggerDataRefresh();
        onClose();
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteFlat(event, id, setShowAlert) {
    event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const userId = await AsyncStorage.getItem('id');
      const response = await fetch(
        `${BACKEND_URL}/api/deleteFlat?user_id=${Number(userId)}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ id: Number(id) }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        handleSetNull();
        triggerDataRefresh();
        setShowAlert(false);
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleAddVisitor(event, image) {
    event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const id = await AsyncStorage.getItem('id');

      let response;

      if (image) {
        const formData = new FormData();
        Object.keys(visitorFormData).forEach(key => {
          formData.append(key, visitorFormData[key]);
        });

        const uri = image;
        const fileName = uri.split('/').pop() || `photo_${Date.now()}.jpg`;
        const match = /\.(\w+)$/.exec(fileName);
        const type = match
          ? `image/${match[1] === 'jpg' ? 'jpeg' : match[1]}`
          : 'image/jpeg';

        formData.append('visitor_image', {
          uri,
          name: fileName,
          type,
        });

        response = await fetch(
          `${BACKEND_URL}/api/addVisitor?user_id=${Number(id)}`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formData,
          },
        );
      } else {
        response = await fetch(
          `${BACKEND_URL}/api/addVisitor?user_id=${Number(id)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(visitorFormData),
          },
        );
      }

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        handleSetNull();
        triggerDataRefresh();
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateVisitor(event, id) {
    event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const userId = await AsyncStorage.getItem('id');
      const response = await fetch(
        `${BACKEND_URL}/api/updateVisitor?user_id=${Number(userId)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ ...updateVisitorFormData, id: Number(id) }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        handleSetNull();
        triggerDataRefresh();
        navigation.navigate('Visitor Log');
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteVisitor(event, id, setShowAlert) {
    event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const userId = await AsyncStorage.getItem('id');
      const response = await fetch(
        `${BACKEND_URL}/api/deleteVisitor?user_id=${Number(userId)}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ id: Number(id) }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        handleSetNull();
        triggerDataRefresh();
        setShowAlert(false);
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateUserData(event) {
    event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const id = await AsyncStorage.getItem('id');
      const response = await fetch(
        `${BACKEND_URL}/api/auth/updateUserData?user_id=${Number(id)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(userDataToUpdate),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
        return false;
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        handleSetNull();
        triggerDataRefresh();
        return true;
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateUserPassword(event, setShowForm) {
    event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const id = await AsyncStorage.getItem('id');
      const response = await fetch(
        `${BACKEND_URL}/api/auth/updateUserPassword?user_id=${Number(id)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(userPasswordUpdate),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Oops!"),
          message: data.message,
        });
      } else {
        showToast({
          type: 'success',
          title: t("Good!"),
          message: data.message,
        });
        navigation.navigate('Settings');
        handleSetNull();
        triggerDataRefresh();
        setShowForm(false);
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyPassword(event, onSuccess) {
    if (event) event.preventDefault();
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const id = await AsyncStorage.getItem('id');
      const response = await fetch(
        `${BACKEND_URL}/api/auth/verifypassword?user_id=${Number(id)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(verifyPassword),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({ type: 'error', title: t("Error"), message: data.message });
      } else {
        showToast({ type: 'success', title: t("Verified"), message: data.message });
        handleSetNull(); // Password fields clear karne ke liye
        if (onSuccess) onSuccess(); // Next modal kholne ke liye
      }
    } catch (error) {
      showToast({ type: 'error', title: t("Oops!"), message: error.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteUserAccount() {
    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      const id = await AsyncStorage.getItem('id');

      const response = await fetch(
        `${BACKEND_URL}/api/auth/deleteuseraccount?user_id=${Number(id)}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        showToast({
          type: 'error',
          title: t("Deletion Failed"),
          message: data.message
        });
      } else {
        showToast({
          type: 'success',
          title: t("Account Deleted"),
          message: t("Your account and all data have been removed.")
        });

        // Account delete hone ke baad cleanup aur logout
        await AsyncStorage.removeItem("token");
        await AsyncStorage.removeItem("id");
        handleSetNull();
        triggerDataRefresh();

        // Login screen par redirect karein
        navigation.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      }
    } catch (error) {
      showToast({
        type: 'error',
        title: t("Oops!"),
        message: error.message
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleLogoutAction() {
    try {
      toggleModal('menu', false);
      await handleLogout();
    } catch (error) {
      showToast({
        type: 'error',
        message: error.message,
      });
    }
    toggleModal('menu', false);
  }

  async function Wrapper(route, name) {
    if (!route) return;

    let title = '';
    if (route?.name === 'CustomVisitors' || route?.name === 'Visitor Details') {
      title = 'Visitor Log';
    } else if (route?.name === 'Profile') {
      title = 'Your Profile';
    } else if (route?.name === 'Settings') {
      title = 'Settings';
    } else {
      title = route?.name;
    }

    setWrapperProps({
      title: title,
      backAction:
        route.name === 'Security Hub' ? (
          <View style={[styles.iconContainer, { backgroundColor: '#61A9E9' }]}>
            <Icon source="shield-outline" size={25} color="#fff" />
          </View>
        ) : route.name === 'New Entry' ? (
          <View style={[styles.iconContainer, { backgroundColor: '#7BBE89' }]}>
            <Image
              source={require('../../assets/icons/star.png')}
              style={{ width: 25, height: 25 }}
              tintColor="#fff"
            />
          </View>
        ) : route.name === 'Update Entry' ? (
          <View style={[styles.iconContainer, { backgroundColor: '#9F64FD' }]}>
            <Image
              source={require('../../assets/icons/star.png')}
              style={{ width: 25, height: 25 }}
              tintColor="#fff"
            />
          </View>
        ) : route.name === 'Visitor Log' ||
          route.name === 'Visitor Details' ||
          route.name === 'CustomVisitors' ? (
          <View style={[styles.iconContainer, { backgroundColor: '#6CCCF4' }]}>
            <Icon source="account-outline" size={25} color="#fff" />
          </View>
        ) : route.name === 'Buildings' ? (
          <View style={[styles.iconContainer, { backgroundColor: '#6CCBEE' }]}>
            <Icon source="shield-outline" size={25} color="#fff" />
          </View>
        ) : route.name === 'Residential Units' ? (
          <View style={[styles.iconContainer, { backgroundColor: '#EF7F70' }]}>
            <Icon source="shield-outline" size={25} color="#fff" />
          </View>
        ) : route.name === 'Profile' ? (
          <View style={[styles.iconContainer, { backgroundColor: '#EF7F70' }]}>
            <Icon source="account-outline" size={25} color="#fff" />
          </View>
        ) : route.name === 'Trash' ? (
          <View style={[styles.iconContainer, { backgroundColor: '#EF4444' }]}>
            <Icon source="trash-can-outline" size={25} color="#fff" />
          </View>
        ) : route.name === 'Settings' ? (
          <View style={[styles.iconContainer, { backgroundColor: '#64748B' }]}>
            <Icon source="cog-outline" size={25} color="#CBD5E1" />
          </View>
        ) : route.name === 'Analytics' ? (
          <View style={[styles.iconContainer, { backgroundColor: '#F9B868' }]}>
            <Icon source="shield-outline" size={25} color="#fff" />
          </View>
        ) : (
          <Appbar.BackAction
            color="#fff"
            size={25}
            onPress={() => navigation.goBack()}
          />
        ),
    });
  }

  return {
    Wrapper,
    handleUserRegister,
    handleLogin,
    handleAddApartment,
    handleDeleteApartment,
    handleUpdateApartment,
    handleAddFlat,
    handleUpdateFlat,
    handleDeleteFlat,
    handleAddVisitor,
    handleUpdateVisitor,
    handleDeleteVisitor,
    handleUpdateUserData,
    handleUpdateUserPassword,
    handleVerifyPassword,
    handleLogoutAction,
    handleDeleteUserAccount
  };
}

const styles = StyleSheet.create({
  iconContainer: {
    marginLeft: 10,
    marginRight: 15,
    padding: 8,
    borderRadius: 12,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 10,
  },
});
