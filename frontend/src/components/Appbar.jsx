import React, { useContext, useState } from 'react';
import { Appbar, IconButton, useTheme } from 'react-native-paper';
import { Styles } from '../styles/AppBar';
import LinearGradient from 'react-native-linear-gradient';
import { MyContext } from '../context/ContextProvider';
import useFunctions from '../hooks/useFunctions';
import LogoutModal from './LogoutModal';
import MenuItem from './MenuItem';
import useTranslation from '../hooks/useTranslation';

export default function AppBar({ title, backAction }) {
    const t = useTranslation();
    const { gradientColor } = useContext(MyContext);
    const { handleLogoutAction } = useFunctions();
    const [logoutVisible, setLogoutVisible] = useState(false);
    const [menuVisible, setMenuVisible] = useState(false);
    const theme = useTheme();
    const styles = Styles(theme);
    
    const displayStyle = ["Signup", "Login", "ForgotPassword"].includes(title) ? "none" : "flex";

    return (
        <>
            <LogoutModal 
                visible={logoutVisible}
                onDismiss={() => setLogoutVisible(false)}
                onConfirm={() => {
                    setLogoutVisible(false);
                    handleLogoutAction();
                }}
            />
            
            <MenuItem 
                visible={menuVisible}
                logoutVisible={logoutVisible}
                setLogoutVisible={setLogoutVisible}
                onClose={() => setMenuVisible(false)}
                onOpen={() => setMenuVisible(true)}
            />
            
            <LinearGradient
                colors={gradientColor}
                start={{ x: 0, y: 0 }} 
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
            >
                <Appbar.Header 
                    style={[
                        styles.appbar_container, 
                        { 
                            display: displayStyle, 
                            backgroundColor: 'transparent' 
                        }
                    ]}
                >
                    {backAction}
                    <Appbar.Content
                        title={typeof title === 'string' ? t(title) : title}
                        color="#fff"
                        style={styles.appbar_title}
                    />
                    
                    <IconButton
                        icon="dots-vertical"
                        iconColor="#fff"
                        size={24} 
                        onPress={() => setMenuVisible(true)}
                        style={styles.appbar_icon}
                    />
                </Appbar.Header>
            </LinearGradient>
        </>
    );
}