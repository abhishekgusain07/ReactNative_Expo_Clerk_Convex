import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import {
  TouchableOpacity,
  Text,
  Alert,
  ActionSheetIOS,
  Platform,
} from 'react-native';

const Layout = () => {
  const router = useRouter();

  const handleThreeDotsMenu = () => {
    const options = ['Share Thread', 'Save Draft', 'Settings', 'Cancel'];
    const cancelButtonIndex = 3;

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex,
        },
        buttonIndex => {
          switch (buttonIndex) {
            case 0:
              // Share functionality can be implemented later
              Alert.alert('Share', 'Share functionality coming soon');
              break;
            case 1:
              Alert.alert('Draft Saved', 'Your thread has been saved as draft');
              break;
            case 2:
              // Navigate to settings
              Alert.alert('Settings', 'Settings functionality coming soon');
              break;
          }
        }
      );
    } else {
      // Android fallback
      Alert.alert('Thread Options', 'Choose an action', [
        {
          text: 'Share Thread',
          onPress: () =>
            Alert.alert('Share', 'Share functionality coming soon'),
        },
        {
          text: 'Save Draft',
          onPress: () =>
            Alert.alert('Draft Saved', 'Your thread has been saved as draft'),
        },
        {
          text: 'Settings',
          onPress: () =>
            Alert.alert('Settings', 'Settings functionality coming soon'),
        },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  const handleCancel = () => {
    Alert.alert('Discard thread?', '', [
      {
        text: 'Discard',
        onPress: () => {
          if (router.canDismiss()) {
            router.dismiss();
          } else {
            router.back();
          }
        },
        style: 'destructive',
      },
      {
        text: 'Save Draft',
        style: 'cancel',
      },
      {
        text: 'Cancel',
        style: 'cancel',
      },
    ]);
  };

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: 'white' },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="(modal)/create"
        options={{
          presentation: 'modal',
          title: 'New thread',
          headerLeft: () => (
            <TouchableOpacity onPress={handleCancel}>
              <Text style={{ color: '#000', fontSize: 16 }}>Cancel</Text>
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity onPress={handleThreeDotsMenu}>
              <Ionicons
                name="ellipsis-horizontal-circle"
                size={24}
                color="#000"
              />
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen
        name="(modal)/edit-profile"
        options={{
          presentation: 'modal',
          title: 'Edit profile',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.dismiss()}>
              <Text>Cancel</Text>
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen
        name="(modal)/reply/[id]"
        options={{
          presentation: 'modal',
          title: 'Reply',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.dismiss()}>
              <Text>Cancel</Text>
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen
        name="(modal)/image/[url]"
        options={{
          presentation: 'fullScreenModal',
          title: '',
          headerStyle: { backgroundColor: 'black' },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.dismiss()}>
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity>
              <Ionicons
                name="ellipsis-horizontal-circle"
                size={24}
                color="white"
              />
            </TouchableOpacity>
          ),
        }}
      />
    </Stack>
  );
};
export default Layout;
