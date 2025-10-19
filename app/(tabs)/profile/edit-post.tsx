import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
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

type Post = {
  id: string;
  title: string;
  content: string;
  image: string;
  status: "published" | "draft";
  createdAt?: string;
  updatedAt?: string;
};

// Mock data - in real app this would come from API
const MOCK_POSTS: Post[] = [
  {
    id: "1",
    title: "10 Mẹo hay để tối ưu hiệu năng React Native",
    content: "Nội dung chi tiết của bài viết... Lập trình React Native đòi hỏi sự chú ý đến từng chi tiết nhỏ để đảm bảo ứng dụng không chỉ hoạt động đúng mà còn mượt mà. Trong bài viết này, chúng ta sẽ tìm hiểu về các kỹ thuật tối ưu hiệu năng quan trọng nhất.",
    image: "https://images.unsplash.com/photo-1607703703520-bb2a8e3523f4?q=80&w=2070&auto=format&fit=crop",
    status: "published",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "p2",
    title: "Hướng dẫn xây dựng UI/UX đẹp mắt với Expo Router",
    content: "Hướng dẫn chi tiết về UI/UX với Expo Router... Thiết kế giao diện người dùng đẹp mắt và trải nghiệm người dùng tốt là yếu tố quan trọng trong việc phát triển ứng dụng mobile.",
    image: "https://cdn.prod.website-files.com/687e8dc61ba884e5a78c6f60/689da954b61200eca29e687e_UI-va-UX.jpeg",
    status: "draft",
    createdAt: "2024-01-14T15:30:00Z",
    updatedAt: "2024-01-14T15:30:00Z",
  },
];

export default function EditPostScreen() {
  const router = useRouter();
  const { postId } = useLocalSearchParams<{ postId: string }>();
  
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load post data on component mount
  useEffect(() => {
    loadPostData();
  }, [postId]);

  const loadPostData = async () => {
    try {
      setLoading(true);
      
      // Load from AsyncStorage first, fallback to mock data
      const savedPosts = await AsyncStorage.getItem('myPosts');
      let posts = [];
      
      if (savedPosts) {
        posts = JSON.parse(savedPosts);
      } else {
        posts = MOCK_POSTS;
      }
      
      const post = posts.find((p: any) => p.id === postId);
      
      if (post) {
        setTitle(post.title);
        setContent(post.content);
        setImage(post.image);
      } else {
        Alert.alert("Lỗi", "Không tìm thấy bài viết");
        router.back();
      }
    } catch (error) {
      console.error('Error loading post:', error);
      Alert.alert("Lỗi", "Không thể tải dữ liệu bài viết");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!title.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tiêu đề bài viết");
      return;
    }
    if (!content.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập nội dung bài viết");
      return;
    }

    try {
      setIsUpdating(true);
      
      // Update post in AsyncStorage
      const savedPosts = await AsyncStorage.getItem('myPosts');
      let posts = [];
      
      if (savedPosts) {
        posts = JSON.parse(savedPosts);
      }
      
      const postIndex = posts.findIndex((p: any) => p.id === postId);
      if (postIndex !== -1) {
        posts[postIndex] = {
          ...posts[postIndex],
          title: title.trim(),
          content: content.trim(),
          image: image || posts[postIndex].image,
          status: 'published',
          updatedAt: new Date().toISOString(),
        };
        
        await AsyncStorage.setItem('myPosts', JSON.stringify(posts));
      }
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      Alert.alert(
        "Thành công", 
        "Bài viết đã được cập nhật thành công!",
        [
          {
            text: "OK",
            onPress: () => router.back()
          }
        ]
      );
    } catch (error) {
      console.error('Error updating post:', error);
      Alert.alert("Lỗi", "Không thể cập nhật bài viết. Vui lòng thử lại.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập ít nhất tiêu đề hoặc nội dung");
      return;
    }

    try {
      setIsSavingDraft(true);
      
      // Update post in AsyncStorage
      const savedPosts = await AsyncStorage.getItem('myPosts');
      let posts = [];
      
      if (savedPosts) {
        posts = JSON.parse(savedPosts);
      }
      
      const postIndex = posts.findIndex((p: any) => p.id === postId);
      if (postIndex !== -1) {
        posts[postIndex] = {
          ...posts[postIndex],
          title: title.trim(),
          content: content.trim(),
          image: image || posts[postIndex].image,
          status: 'draft',
          updatedAt: new Date().toISOString(),
        };
        
        await AsyncStorage.setItem('myPosts', JSON.stringify(posts));
      }
      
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

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      </SafeAreaView>
    );
  }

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
                  isUpdating && styles.disabledButton
                ]}
                onPress={handleUpdate}
                disabled={isUpdating}
              >
                <Text style={styles.publishButtonText}>
                  {isUpdating ? "Đang cập nhật..." : "Cập nhật"}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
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
    width: "100%",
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
