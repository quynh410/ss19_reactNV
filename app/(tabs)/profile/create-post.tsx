import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type PostStatus = "published" | "draft";

export default function CreatePostScreen() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const handlePublish = async () => {
    if (!title.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tiêu đề bài viết");
      return;
    }
    if (!content.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập nội dung bài viết");
      return;
    }

    try {
      setIsPublishing(true);
      
      // Tạo bài viết mới với ID ngẫu nhiên
      const newPost = {
        id: `post_${Date.now()}`,
        title: title.trim(),
        content: content.trim(),
        image: image || "https://images.unsplash.com/photo-1607703703520-bb2a8e3523f4?q=80&w=2070&auto=format&fit=crop",
        status: "published" as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        authorName: "Tác giả", // Có thể lấy từ user profile
        authorAvatar: "https://i.pravatar.cc/150", // Có thể lấy từ user profile
      };
      
      // Lưu vào AsyncStorage để persist data
      const existingPosts = JSON.parse(await AsyncStorage.getItem('myPosts') || '[]');
      const updatedPosts = [newPost, ...existingPosts];
      await AsyncStorage.setItem('myPosts', JSON.stringify(updatedPosts));
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      Alert.alert(
        "Thành công", 
        "Bài viết đã được đăng thành công!",
        [
          {
            text: "OK",
            onPress: () => router.back()
          }
        ]
      );
    } catch (error) {
      console.error('Error publishing post:', error);
      Alert.alert("Lỗi", "Không thể đăng bài viết. Vui lòng thử lại.");
    } finally {
      setIsPublishing(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập ít nhất tiêu đề hoặc nội dung");
      return;
    }

    try {
      setIsSavingDraft(true);
      
      // Tạo bản nháp với ID ngẫu nhiên
      const newDraft = {
        id: `draft_${Date.now()}`,
        title: title.trim(),
        content: content.trim(),
        image: image || "https://images.unsplash.com/photo-1607703703520-bb2a8e3523f4?q=80&w=2070&auto=format&fit=crop",
        status: "draft" as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      // Lưu vào AsyncStorage để persist data
      const existingPosts = JSON.parse(await AsyncStorage.getItem('myPosts') || '[]');
      const updatedPosts = [newDraft, ...existingPosts];
      await AsyncStorage.setItem('myPosts', JSON.stringify(updatedPosts));
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      Alert.alert(
        "Thành công", 
        "Bản nháp đã được lưu!",
        [
          {
            text: "OK",
            onPress: () => router.back()
          }
        ]
      );
    } catch (error) {
      console.error('Error saving draft:', error);
      Alert.alert("Lỗi", "Không thể lưu bản nháp. Vui lòng thử lại.");
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleImageUrlChange = (url: string) => {
    setImage(url);
  };

  const handleRemoveImage = () => {
    setImage(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="close" size={28} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={[styles.draftButton, isSavingDraft && styles.disabledButton]}
                onPress={handleSaveDraft}
                disabled={isSavingDraft}
              >
                <Text style={styles.draftButtonText}>
                  {isSavingDraft ? "Đang lưu..." : "Lưu nháp"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.publishButton, 
                  isPublishing && styles.disabledButton
                ]}
                onPress={handlePublish}
                disabled={isPublishing}
              >
                <Text style={styles.publishButtonText}>
                  {isPublishing ? "Đang đăng..." : "Đăng bài"}
                </Text>
              </TouchableOpacity>
            </View>
          ),
        }}
      />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.imageSection}>
          <Text style={styles.sectionLabel}>Ảnh bìa bài viết</Text>
          <TextInput
            style={styles.imageUrlInput}
            placeholder="Nhập link ảnh bìa (URL)..."
            placeholderTextColor="#aaa"
            value={image || ''}
            onChangeText={handleImageUrlChange}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {image && (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: image }} style={styles.imagePreview} />
              <TouchableOpacity 
                style={styles.removeImageButton}
                onPress={handleRemoveImage}
              >
                <Ionicons name="close-circle" size={24} color="#ef4444" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <TextInput
          style={styles.titleInput}
          placeholder="Tiêu đề bài viết..."
          placeholderTextColor="#aaa"
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />
        <Text style={styles.characterCount}>{title.length}/100</Text>

        <TextInput
          style={styles.contentInput}
          placeholder="Nội dung của bạn..."
          placeholderTextColor="#aaa"
          value={content}
          onChangeText={setContent}
          multiline
          textAlignVertical="top"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  scrollContainer: { padding: 20 },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  publishButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  publishButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
  draftButton: {
    backgroundColor: "#6b7280",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  draftButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
  disabledButton: {
    opacity: 0.6,
  },
  imageSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  imageUrlInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
    marginBottom: 10,
  },
  imagePreviewContainer: {
    position: 'relative',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  titleInput: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 5,
    borderBottomWidth: 1,
    borderColor: "#f0f0f0",
    paddingBottom: 10,
    color: '#333',
  },
  characterCount: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginBottom: 15,
  },
  contentInput: {
    fontSize: 18,
    lineHeight: 28,
    textAlignVertical: "top",
    minHeight: 300,
    color: '#333',
  },
});
