import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {Modal} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import NetworkStatusModal from '../src/components/NetworkStatusModal';

let mockNetInfoListener;

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: callback => {
    mockNetInfoListener = callback;
    return jest.fn();
  },
  fetch: jest.fn(),
}));

jest.mock('../src/context/ContextProvider', () => ({
  MyContext: require('react').createContext({appTheme: 'Dark'}),
}));

jest.mock('react-native-vector-icons/MaterialCommunityIcons', () => () => null);

test('shows an offline alert and hides it when internet access returns', async () => {
  jest.spyOn(NetInfo, 'fetch').mockResolvedValue({
    isConnected: true,
    isInternetReachable: true,
  });

  let renderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<NetworkStatusModal />);
  });

  const getModal = () => {
    if (!renderer) {
      throw new Error('Network modal was not rendered');
    }
    return renderer.root.findByType(Modal);
  };
  const emitNetworkState = state => {
    if (!mockNetInfoListener) {
      throw new Error('Network listener was not registered');
    }
    mockNetInfoListener(state);
  };

  expect(getModal().props.visible).toBe(false);

  ReactTestRenderer.act(() => {
    emitNetworkState({
      isConnected: false,
      isInternetReachable: null,
    });
  });
  expect(getModal().props.visible).toBe(true);

  ReactTestRenderer.act(() => {
    emitNetworkState({
      isConnected: true,
      isInternetReachable: true,
    });
  });
  expect(getModal().props.visible).toBe(false);

  ReactTestRenderer.act(() => {
    emitNetworkState({
      isConnected: true,
      isInternetReachable: false,
    });
  });
  expect(getModal().props.visible).toBe(true);

  ReactTestRenderer.act(() => {
    emitNetworkState({
      isConnected: true,
      isInternetReachable: true,
    });
  });
  expect(getModal().props.visible).toBe(false);
});
