import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Post = {
  id: string;
  title: string;
  status: "published" | "draft";
  image: string;
  content?: string;
  createdAt?: string;
  updatedAt?: string;
};

// Mock data - in real app this would come from API
const MOCK_MY_POSTS: Post[] = [
  {
    id: "1",
    title: "10 Mẹo hay để tối ưu hiệu năng React Native",
    status: "published",
    image: "https://images.viblo.asia/0f642be7-fd85-4522-a773-33ba769faa16.png",
    content: "Nội dung chi tiết về tối ưu hiệu năng React Native...",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "p2",
    title: "Hướng dẫn xây dựng UI/UX đẹp mắt với Expo Router",
    status: "draft",
    image:
      "https://cdn.prod.website-files.com/687e8dc61ba884e5a78c6f60/689da954b61200eca29e687e_UI-va-UX.jpeg",
    content: "Hướng dẫn chi tiết về UI/UX với Expo Router...",
    createdAt: "2024-01-14T15:30:00Z",
    updatedAt: "2024-01-14T15:30:00Z",
  },
  {
    id: "p3",
    title: "State Management trong React Native với Zustand",
    status: "published",
    image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=2070&auto=format&fit=crop",
    content: "Tìm hiểu về state management với Zustand...",
    createdAt: "2024-01-13T09:15:00Z",
    updatedAt: "2024-01-13T09:15:00Z",
  },
];

const PostRow = ({ 
  item, 
  onEdit, 
  onDelete 
}: { 
  item: Post; 
  onEdit: (postId: string) => void;
  onDelete: (postId: string) => void;
}) => {
  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <View style={styles.postRow}>
      <Image source={{ uri: item.image }} style={styles.postImage} />
      <View style={styles.postInfo}>
        <Text style={styles.postTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.postDate}>
          {formatDate(item.createdAt)}
        </Text>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor:
                item.status === "published" ? "#4ade80" : "#facc15",
            },
          ]}
        >
          <Text style={styles.statusText}>
            {item.status === "published" ? "Đã xuất bản" : "Bản nháp"}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() => onEdit(item.id)}
          style={styles.actionButton}
        >
          <Ionicons name="pencil-outline" size={22} color="#3b82f6" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => onDelete(item.id)}
          style={styles.actionButton}
        >
          <Ionicons name="trash-outline" size={22} color="#ef4444" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function MyPostsScreen() {
  const router = useRouter();
  const [myPosts, setMyPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Load my posts on component mount
  useEffect(() => {
    loadMyPosts();
  }, []);

  // Refresh posts when screen comes into focus (e.g., returning from create/edit)
  useFocusEffect(
    useCallback(() => {
      loadMyPosts();
    }, [])
  );

  const loadMyPosts = async () => {
    try {
      setLoading(true);
      // Load from AsyncStorage first, fallback to mock data
      const savedPosts = await AsyncStorage.getItem('myPosts');
      if (savedPosts) {
        const parsedPosts = JSON.parse(savedPosts);
        setMyPosts(parsedPosts);
      } else {
        // Initialize with mock data if no saved posts
        setMyPosts(MOCK_MY_POSTS);
        await AsyncStorage.setItem('myPosts', JSON.stringify(MOCK_MY_POSTS));
      }
    } catch (error) {
      console.error('Error loading my posts:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách bài viết của bạn');
      // Fallback to mock data on error
      setMyPosts(MOCK_MY_POSTS);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMyPosts();
    setRefreshing(false);
  };

  const handleEditPost = (postId: string) => {
    router.push(`/profile/edit-post?postId=${postId}`);
  };

  const handleDeletePost = (postId: string) => {
    const post = myPosts.find(p => p.id === postId);
    Alert.alert(
      "Xóa bài viết",
      `Bạn có chắc chắn muốn xóa bài viết "${post?.title}"?`,
      [
        {
          text: "Hủy",
          style: "cancel",
        },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              // Remove from local state
              const updatedPosts = myPosts.filter(post => post.id !== postId);
              setMyPosts(updatedPosts);
              
              // Update AsyncStorage
              await AsyncStorage.setItem('myPosts', JSON.stringify(updatedPosts));
              
              Alert.alert('Thành công', 'Đã xóa bài viết');
            } catch (error) {
              console.error('Error deleting post:', error);
              Alert.alert('Lỗi', 'Không thể xóa bài viết');
            }
          },
        },
      ]
    );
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
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push("/profile/create-post")}
              style={styles.addButton}
            >
              <Ionicons name="add-circle" size={32} color="#22c55e" />
            </TouchableOpacity>
          ),
        }}
      />
      <FlatList<Post>
        data={myPosts}
        renderItem={({ item }: { item: Post }) => (
          <PostRow 
            item={item} 
            onEdit={handleEditPost}
            onDelete={handleDeletePost}
          />
        )}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#3b82f6']}
            tintColor="#3b82f6"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Bạn chưa có bài viết nào.</Text>
            <Text style={styles.emptySubtext}>
              Nhấn vào nút + để tạo bài viết đầu tiên
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  postRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    backgroundColor: 'white',
  },
  postImage: { 
    width: 80, 
    height: 80, 
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
  },
  postInfo: { 
    flex: 1, 
    marginLeft: 15,
    justifyContent: 'center',
  },
  postTitle: { 
    fontSize: 16, 
    fontWeight: "600",
    color: '#333',
    lineHeight: 22,
    marginBottom: 4,
  },
  postDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusText: { 
    fontSize: 12, 
    fontWeight: "bold", 
    color: "white" 
  },
  actions: { 
    flexDirection: "row", 
    gap: 10,
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
  },
  addButton: {
    padding: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    marginTop: 100,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 18,
    fontWeight: '600',
    color: "#666",
  },
  emptySubtext: {
    textAlign: "center",
    marginTop: 10,
    fontSize: 14,
    color: "#999",
    lineHeight: 20,
  },
});
