import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons, FontAwesome6 } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useAuth } from '@clerk/clerk-expo';
import { useMutation } from 'convex/react';
import { api } from '@/convex/_generated/api';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

export default function CreateScreen() {
  const { top } = useSafeAreaInsets();
  const { userProfile } = useUserProfile();
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const [content, setContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<ImagePicker.ImagePickerAsset[]>(
    []
  );

  const addThread = useMutation(api.messages.addThread);
  const generateUploadUrl = useMutation(api.messages.generateUploadUrl);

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
    const postUrl = await generateUploadUrl();
    const response = await fetch(image!.uri);
    const blob = await response.blob();

    const result = await fetch(postUrl, {
      method: 'POST',
      headers: { 'Content-Type': image!.mimeType! },
      body: blob,
    });
    const { storageId } = await result.json();
    return storageId;
  };

  const handlePost = async () => {
    if (!isSignedIn) {
      Alert.alert('Sign In Required', 'You need to sign in to post.');
      return;
    }

    if (!content.trim() && mediaFiles.length === 0) {
      Alert.alert(
        'Empty Post',
        'Please add some content or media to your post.'
      );
      return;
    }

    setIsPosting(true);
    try {
      const mediaStorageIds = await Promise.all(
        mediaFiles.map(file => uploadMediaFile(file))
      );

      await addThread({
        content: content,
        mediaFiles: mediaStorageIds,
      });

      // Success feedback
      Alert.alert(
        'Post Created! 🎉',
        'Your post has been published successfully.',
        [
          {
            text: 'View Feed',
            onPress: () => router.replace('/(auth)/(tabs)/feed'),
          },
          {
            text: 'Create Another',
            onPress: () => {
              setContent('');
              setMediaFiles([]);
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to create post. Please try again.');
    } finally {
      setIsPosting(false);
    }
  };

  const clearAll = () => {
    if (content.trim() || mediaFiles.length > 0) {
      Alert.alert(
        'Clear Content?',
        'This will remove all your content and media.',
        [
          {
            text: 'Clear',
            onPress: () => {
              setContent('');
              setMediaFiles([]);
            },
            style: 'destructive',
          },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    }
  };

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Create Post</Text>
        <TouchableOpacity onPress={clearAll} style={styles.clearButton}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* User Info */}
        <View style={styles.userSection}>
          <Image
            source={{
              uri:
                userProfile?.imageUrl ||
                'https://via.placeholder.com/50x50/cccccc/ffffff?text=?',
            }}
            style={styles.avatar}
          />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>
              {isSignedIn
                ? `${userProfile?.first_name || ''} ${userProfile?.last_name || ''}`
                : 'Guest User'}
            </Text>
            <Text style={styles.userHandle}>
              @{userProfile?.username || 'guest'}
            </Text>
          </View>
        </View>

        {/* Text Input */}
        <TextInput
          style={styles.textInput}
          placeholder={
            !isSignedIn ? 'Sign in to create posts' : "What's on your mind?"
          }
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
          editable={isSignedIn}
          maxLength={280}
        />

        {/* Character Count */}
        <Text style={styles.characterCount}>{content.length}/280</Text>

        {/* Media Preview */}
        {mediaFiles.length > 0 && (
          <ScrollView
            horizontal
            style={styles.mediaPreview}
            showsHorizontalScrollIndicator={false}
          >
            {mediaFiles.map((file, index) => (
              <View key={index} style={styles.mediaContainer}>
                <Image source={{ uri: file.uri }} style={styles.mediaImage} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => removeImage(index)}
                >
                  <Ionicons name="close" size={16} color="white" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, !isSignedIn && styles.disabledButton]}
            onPress={() => isSignedIn && selectImage('library')}
            disabled={!isSignedIn}
          >
            <Ionicons
              name="images-outline"
              size={24}
              color={isSignedIn ? Colors.secondary : Colors.disabled}
            />
            <Text
              style={[
                styles.actionButtonText,
                !isSignedIn && styles.disabledText,
              ]}
            >
              Photo
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, !isSignedIn && styles.disabledButton]}
            onPress={() => isSignedIn && selectImage('camera')}
            disabled={!isSignedIn}
          >
            <Ionicons
              name="camera-outline"
              size={24}
              color={isSignedIn ? Colors.secondary : Colors.disabled}
            />
            <Text
              style={[
                styles.actionButtonText,
                !isSignedIn && styles.disabledText,
              ]}
            >
              Camera
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, !isSignedIn && styles.disabledButton]}
            disabled={!isSignedIn}
            onPress={() =>
              isSignedIn && Alert.alert('GIF', 'GIF functionality coming soon')
            }
          >
            <MaterialIcons
              name="gif"
              size={24}
              color={isSignedIn ? Colors.secondary : Colors.disabled}
            />
            <Text
              style={[
                styles.actionButtonText,
                !isSignedIn && styles.disabledText,
              ]}
            >
              GIF
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, !isSignedIn && styles.disabledButton]}
            disabled={!isSignedIn}
            onPress={() =>
              isSignedIn &&
              Alert.alert('Poll', 'Poll functionality coming soon')
            }
          >
            <Ionicons
              name="stats-chart-outline"
              size={24}
              color={isSignedIn ? Colors.secondary : Colors.disabled}
            />
            <Text
              style={[
                styles.actionButtonText,
                !isSignedIn && styles.disabledText,
              ]}
            >
              Poll
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Post Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.postButton,
            (!isSignedIn ||
              isPosting ||
              (!content.trim() && mediaFiles.length === 0)) &&
              styles.disabledPostButton,
          ]}
          onPress={handlePost}
          disabled={
            !isSignedIn ||
            isPosting ||
            (!content.trim() && mediaFiles.length === 0)
          }
        >
          {isPosting ? (
            <ActivityIndicator size="small" color={Colors.buttonText} />
          ) : (
            <Text
              style={[
                styles.postButtonText,
                (!isSignedIn || (!content.trim() && mediaFiles.length === 0)) &&
                  styles.disabledPostButtonText,
              ]}
            >
              {!isSignedIn ? 'Sign In to Post' : 'Post'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.divider,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.primary,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.itemBackground,
  },
  clearButtonText: {
    color: Colors.secondary,
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 2,
  },
  userHandle: {
    fontSize: 14,
    color: Colors.secondary,
  },
  textInput: {
    fontSize: 18,
    lineHeight: 24,
    color: Colors.primary,
    minHeight: 120,
    textAlignVertical: 'top',
    paddingVertical: 16,
    paddingHorizontal: 0,
  },
  characterCount: {
    textAlign: 'right',
    color: Colors.secondary,
    fontSize: 12,
    marginBottom: 16,
  },
  mediaPreview: {
    marginBottom: 16,
  },
  mediaContainer: {
    position: 'relative',
    marginRight: 12,
  },
  mediaImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: Colors.overlay,
    borderRadius: 12,
    padding: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.divider,
    marginBottom: 16,
  },
  actionButton: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    minWidth: 80,
  },
  actionButtonText: {
    marginTop: 4,
    fontSize: 12,
    color: Colors.secondary,
    fontWeight: '500',
  },
  disabledButton: {
    opacity: 0.5,
  },
  disabledText: {
    color: Colors.disabled,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.divider,
  },
  postButton: {
    backgroundColor: Colors.buttonPrimary,
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  disabledPostButton: {
    backgroundColor: Colors.buttonDisabled,
    shadowOpacity: 0,
    elevation: 0,
  },
  postButtonText: {
    color: Colors.buttonText,
    fontSize: 16,
    fontWeight: '600',
  },
  disabledPostButtonText: {
    color: Colors.buttonTextDisabled,
  },
});
