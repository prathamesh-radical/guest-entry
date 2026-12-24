import React, {useEffect} from 'react';
import {Appearance, NativeModules} from 'react-native';
import {MyContextProvider} from './src/context/ContextProvider';
import AppContent from './src/AppContent';
import {NavigationContainer} from '@react-navigation/native';
import {navigationRef} from './src/navigation/NavigationService';
import NetworkStatusModal from './src/components/NetworkStatusModal';
export default function App() {
  useEffect(() => {
    NativeModules.EntrySplash.hide().catch(error => {
      console.error('Failed to hide the native launch screen', error);
    });
    Appearance.setColorScheme('light');
  }, []);

  return (
    <NavigationContainer independent={true} ref={navigationRef}>
      <MyContextProvider>
        <>
          <AppContent />
          <NetworkStatusModal />
        </>
      </MyContextProvider>
    </NavigationContainer>
  );
}
