import React, { useState } from 'react';
import {
  View,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  Text,
  Alert,
  InputAccessoryView,
  ScrollView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { FontAwesome6, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useUserProfile } from '@/hooks/useUserProfile';
import { Stack, useRouter } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import * as ImagePicker from 'expo-image-picker';
import { Id } from '@/convex/_generated/dataModel';
import { useAuth } from '@clerk/clerk-expo';

type ThreadComposerProps = {
  isPreview?: boolean;
  isReply?: boolean;
  threadId?: Id<'messages'>;
};

const ThreadComposer: React.FC<ThreadComposerProps> = ({
  isPreview,
  isReply,
  threadId,
}) => {
  const router = useRouter();
  const [threadContent, setThreadContent] = useState('');
  const { userProfile } = useUserProfile();
  const { isSignedIn } = useAuth();
  const inputAccessoryViewID = 'uniqueID';
  const addThread = useMutation(api.messages.addThread);
  const [mediaFiles, setMediaFiles] = useState<ImagePicker.ImagePickerAsset[]>(
    []
  );
  const [isPosting, setIsPosting] = useState(false);
  const generateUploadUrl = useMutation(api.messages.generateUploadUrl);

  const handleSubmit = async () => {
    if (!isSignedIn) {
      Alert.alert(
        'Authentication Required',
        'You need to sign in to post threads.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Sign In',
            onPress: () => {
              router.dismiss();
              router.replace('/(public)');
            },
          },
        ]
      );
      return;
    }

    if (!threadContent.trim() && mediaFiles.length === 0) {
      Alert.alert(
        'Empty Post',
        'Please add some content or media to your thread.'
      );
      return;
    }

    setIsPosting(true);
    try {
      const mediaStorageIds = await Promise.all(
        mediaFiles.map(file => uploadMediaFile(file))
      );
      await addThread({
        threadId,
        content: threadContent,
        mediaFiles: mediaStorageIds,
      });

      // Clear form data
      setThreadContent('');
      setMediaFiles([]);

      // Show success feedback with navigation options
      Alert.alert(
        'Thread Posted Successfully! 🎉',
        'Where would you like to go next?',
        [
          {
            text: 'View Feed',
            onPress: () => {
              try {
                if (router.canDismiss()) {
                  router.dismiss();
                  setTimeout(() => {
                    router.replace('/(auth)/(tabs)/feed');
                  }, 150);
                } else {
                  router.replace('/(auth)/(tabs)/feed');
                }
              } catch (error) {
                console.error('Navigation error:', error);
                router.replace('/(auth)/(tabs)/feed');
              }
            },
          },
          {
            text: 'View Profile',
            onPress: () => {
              try {
                if (router.canDismiss()) {
                  router.dismiss();
                  setTimeout(() => {
                    router.replace('/(auth)/(tabs)/profile');
                  }, 150);
                } else {
                  router.replace('/(auth)/(tabs)/profile');
                }
              } catch (error) {
                console.error('Navigation error:', error);
                router.replace('/(auth)/(tabs)/profile');
              }
            },
          },
          {
            text: 'Create Another',
            onPress: () => {
              // Stay on create page - user can create another thread
            },
            style: 'cancel',
          },
        ],
        { cancelable: false }
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to post thread. Please try again.');
      console.error('Error posting thread:', error);
    } finally {
      setIsPosting(false);
    }
  };

  const handleCancel = () => {
    const dismissModal = () => {
      setThreadContent('');
      setMediaFiles([]);
      if (router.canDismiss()) {
        router.dismiss();
      } else {
        router.back();
      }
    };

    if (threadContent.trim() || mediaFiles.length > 0) {
      Alert.alert('Discard thread?', '', [
        {
          text: 'Discard',
          onPress: dismissModal,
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
    } else {
      dismissModal();
    }
  };

  const removeThread = () => {
    const dismissModal = () => {
      setThreadContent('');
      setMediaFiles([]);
      if (router.canDismiss()) {
        router.dismiss();
      } else {
        router.back();
      }
    };

    if (threadContent.trim() || mediaFiles.length > 0) {
      Alert.alert('Discard thread?', '', [
        {
          text: 'Discard',
          onPress: dismissModal,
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
    } else {
      dismissModal();
    }
  };

  const selectImage = async (source: 'camera' | 'library') => {
    const options: ImagePicker.ImagePickerOptions = {
      allowsEditing: true,
      aspect: [4, 3],
      mediaTypes: ['images'],
    };

    let result;

    if (source === 'camera') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      result = await ImagePicker.launchCameraAsync(options);
    } else {
      result = await ImagePicker.launchImageLibraryAsync(options);
    }

    if (!result.canceled) {
      setMediaFiles([result.assets[0], ...mediaFiles]);
    }
  };

  const removeImage = (index: number) => {
    setMediaFiles(mediaFiles.filter((_, i) => i !== index));
  };

  const uploadMediaFile = async (image: ImagePicker.ImagePickerAsset) => {
    // Step 1: Get a short-lived upload URL
    const postUrl = await generateUploadUrl();

    // Convert URI to blob
    const response = await fetch(image!.uri);
    const blob = await response.blob();

    // Step 2: POST the file to the URL
    const result = await fetch(postUrl, {
      method: 'POST',
      headers: { 'Content-Type': image!.mimeType! },
      body: blob,
    });
    const { storageId } = await result.json();
    return storageId;
  };

  const handleCreatePress = () => {
    if (!isSignedIn && isPreview) {
      Alert.alert(
        'Authentication Required',
        'You need to sign in to create threads.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Sign In',
            onPress: () => router.replace('/(public)'),
          },
        ]
      );
      return;
    }
    router.push('/(auth)/(modal)/create');
  };

  return (
    <TouchableOpacity onPress={handleCreatePress}>
      <View style={styles.topRow}>
        <Image
          source={{
            uri:
              userProfile?.imageUrl ||
              'https://via.placeholder.com/40x40/cccccc/ffffff?text=?',
          }}
          style={styles.avatar}
        />
        <View style={styles.centerContainer}>
          <Text style={styles.name}>
            {isSignedIn
              ? `${userProfile?.first_name || ''} ${userProfile?.last_name || ''}`
              : 'Guest User'}
          </Text>
          <TextInput
            style={styles.input}
            placeholder={
              !isSignedIn
                ? 'Sign in to post threads'
                : isReply
                  ? 'Reply to thread'
                  : "What's new?"
            }
            value={threadContent}
            onChangeText={setThreadContent}
            multiline
            autoFocus={!isPreview}
            inputAccessoryViewID={
              Platform.OS === 'ios' ? inputAccessoryViewID : undefined
            }
            editable={isSignedIn}
          />
          {mediaFiles.length > 0 && (
            <ScrollView horizontal>
              {mediaFiles.map((file, index) => (
                <View key={index} style={styles.mediaContainer}>
                  <Image source={{ uri: file.uri }} style={styles.mediaImage} />
                  <TouchableOpacity
                    style={styles.deleteIconContainer}
                    onPress={() => removeImage(index)}
                  >
                    <Ionicons name="close" size={16} color="white" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}
          <View style={styles.iconRow}>
            <TouchableOpacity
              style={[styles.iconButton, !isSignedIn && styles.disabledButton]}
              onPress={() => isSignedIn && selectImage('library')}
              disabled={!isSignedIn}
            >
              <Ionicons
                name="images-outline"
                size={24}
                color={isSignedIn ? Colors.secondary : Colors.disabled}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, !isSignedIn && styles.disabledButton]}
              onPress={() => isSignedIn && selectImage('camera')}
              disabled={!isSignedIn}
            >
              <Ionicons
                name="camera-outline"
                size={24}
                color={isSignedIn ? Colors.secondary : Colors.disabled}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, !isSignedIn && styles.disabledButton]}
              disabled={!isSignedIn}
              onPress={() =>
                isSignedIn &&
                Alert.alert('GIF', 'GIF functionality coming soon')
              }
            >
              <MaterialIcons
                name="gif"
                size={24}
                color={isSignedIn ? Colors.secondary : Colors.disabled}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, !isSignedIn && styles.disabledButton]}
              disabled={!isSignedIn}
              onPress={() =>
                isSignedIn &&
                Alert.alert(
                  'Voice Note',
                  'Voice note functionality coming soon'
                )
              }
            >
              <Ionicons
                name="mic-outline"
                size={24}
                color={isSignedIn ? Colors.secondary : Colors.disabled}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, !isSignedIn && styles.disabledButton]}
              disabled={!isSignedIn}
              onPress={() =>
                isSignedIn &&
                Alert.alert('Hashtags', 'Hashtag functionality coming soon')
              }
            >
              <FontAwesome6
                name="hashtag"
                size={24}
                color={isSignedIn ? Colors.secondary : Colors.disabled}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, !isSignedIn && styles.disabledButton]}
              disabled={!isSignedIn}
              onPress={() =>
                isSignedIn &&
                Alert.alert('Analytics', 'Analytics functionality coming soon')
              }
            >
              <Ionicons
                name="stats-chart-outline"
                size={24}
                color={isSignedIn ? Colors.secondary : Colors.disabled}
              />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          onPress={removeThread}
          style={[styles.cancelButton, { opacity: isPreview ? 0 : 1 }]}
        >
          <Ionicons name="close" size={24} color={Colors.border} />
        </TouchableOpacity>
      </View>

      {/* Post controls - Android always shows, iOS only shows when no InputAccessoryView */}
      {(Platform.OS === 'android' || isPreview) && (
        <View
          style={[styles.keyboardAccessory, styles.androidKeyboardAccessory]}
        >
          <Text style={styles.keyboardAccessoryText}>
            {isReply
              ? 'Everyone can reply and quote'
              : ' Profiles that you follow can reply and quote'}
          </Text>
          <TouchableOpacity
            style={[
              styles.submitButton,
              !isSignedIn && styles.disabledSubmitButton,
              isPosting && styles.loadingSubmitButton,
            ]}
            onPress={handleSubmit}
            disabled={!isSignedIn || isPosting}
          >
            {isPosting ? (
              <ActivityIndicator size="small" color={Colors.buttonText} />
            ) : (
              <Text
                style={[
                  styles.submitButtonText,
                  !isSignedIn && styles.disabledSubmitButtonText,
                ]}
              >
                {isSignedIn ? 'Post' : 'Sign In to Post'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* iOS-only InputAccessoryView */}
      {Platform.OS === 'ios' && !isPreview && (
        <InputAccessoryView nativeID={inputAccessoryViewID}>
          <View style={[styles.keyboardAccessory]}>
            <Text style={styles.keyboardAccessoryText}>
              {isReply
                ? 'Everyone can reply and quote'
                : ' Profiles that you follow can reply and quote'}
            </Text>
            <TouchableOpacity
              style={[
                styles.submitButton,
                !isSignedIn && styles.disabledSubmitButton,
                isPosting && styles.loadingSubmitButton,
              ]}
              onPress={handleSubmit}
              disabled={!isSignedIn || isPosting}
            >
              {isPosting ? (
                <ActivityIndicator size="small" color={Colors.buttonText} />
              ) : (
                <Text
                  style={[
                    styles.submitButtonText,
                    !isSignedIn && styles.disabledSubmitButtonText,
                  ]}
                >
                  {isSignedIn ? 'Post' : 'Sign In to Post'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </InputAccessoryView>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 0,
    padding: 16,
    paddingBottom: 12,
    gap: 12,
    backgroundColor: Colors.background,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  centerContainer: {
    flex: 1,
    minHeight: 120,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 4,
  },
  input: {
    fontSize: 16,
    lineHeight: 22,
    color: Colors.primary,
    minHeight: 60,
    textAlignVertical: 'top',
    paddingTop: 0,
  },
  cancelButton: {
    marginLeft: 8,
    alignSelf: 'flex-start',
    marginTop: 4,
    padding: 8,
    borderRadius: 20,
    backgroundColor: Colors.itemBackground,
  },
  iconRow: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.divider,
    marginTop: 8,
  },
  iconButton: {
    marginRight: 20,
    padding: 8,
    borderRadius: 8,
  },
  disabledButton: {
    opacity: 0.4,
  },
  keyboardAccessory: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingLeft: 64,
    gap: 12,
    backgroundColor: Colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.divider,
  },
  androidKeyboardAccessory: {
    paddingLeft: 16,
    marginTop: 8,
  },
  keyboardAccessoryText: {
    flex: 1,
    color: Colors.secondary,
    fontSize: 14,
    lineHeight: 20,
  },
  submitButton: {
    backgroundColor: Colors.buttonPrimary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  disabledSubmitButton: {
    backgroundColor: Colors.buttonDisabled,
    shadowOpacity: 0,
    elevation: 0,
  },
  loadingSubmitButton: {
    backgroundColor: Colors.buttonPrimary,
  },
  submitButtonText: {
    color: Colors.buttonText,
    fontWeight: '600',
    fontSize: 16,
  },
  disabledSubmitButtonText: {
    color: Colors.buttonTextDisabled,
  },
  mediaContainer: {
    position: 'relative',
    marginRight: 12,
    marginTop: 12,
    borderRadius: 8,
    overflow: 'hidden',
  },
  deleteIconContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: Colors.overlay,
    borderRadius: 16,
    padding: 6,
    zIndex: 1,
  },
  mediaImage: {
    width: 120,
    height: 160,
    borderRadius: 8,
  },
});

export default ThreadComposer;
