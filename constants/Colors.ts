import { Platform, PlatformColor } from 'react-native';

export const Colors = {
  background: '#FDF8FF',
  border: '#acacac',
  itemBackground: '#f5f5f5',
  
  // Text colors
  primary: '#000000',
  secondary: '#666666',
  placeholder: '#999999',
  disabled: '#cccccc',
  
  // Button colors
  buttonPrimary: '#000000',
  buttonSecondary: '#f5f5f5',
  buttonDisabled: '#e0e0e0',
  buttonText: '#ffffff',
  buttonTextSecondary: '#000000',
  buttonTextDisabled: '#666666',
  
  // Status colors
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FF9800',
  
  // UI elements
  divider: '#e0e0e0',
  shadow: 'rgba(0, 0, 0, 0.1)',
  overlay: 'rgba(0, 0, 0, 0.5)',

  // ...Platform.select({
  //   ios: {
  //     submit: PlatformColor('systemBlueColor'),
  //   },
  //   android: {
  //     submit: PlatformColor('@android:color/system_primary_light'),
  //   },
  //   default: { submit: 'black' },
  // }),
};
