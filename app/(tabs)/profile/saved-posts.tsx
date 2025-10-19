import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type SavedPost = {
  id: string;
  title: string;
  author: string;
  image: string;
};

// Mock data - in real app this would come from API
const MOCK_SAVED_POSTS: SavedPost[] = [
  {
    id: "2",
    title: "Hướng dẫn xây dựng UI/UX đẹp mắt với Expo Router",
    author: "Ngọ Văn Quý",
    image:
      "https://devopsify.co/wp-content/uploads/2023/07/1_RLn8J9mFSo6O9N6jf7Pomw1.png",
  },
  {
    id: "4",
    title: "So sánh Redux Toolkit và TanStack Query",
    author: "Ngọ Văn Quý",
    image:
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=2070&auto=format&fit=crop",
  },
  {
    id: "5",
    title: "Tối ưu hiệu năng React Native với Flipper",
    author: "Nguyễn Văn A",
    image:
      "https://images.unsplash.com/photo-1607703703520-bb2a8e3523f4?q=80&w=2070&auto=format&fit=crop",
  },
];

const SavedPostCard = ({ 
  item, 
  onUnsave 
}: { 
  item: SavedPost; 
  onUnsave: (postId: string) => void;
}) => (
  <View style={styles.card}>
    <Image source={{ uri: item.image }} style={styles.cardImage} />
    <View style={styles.cardContent}>
      <Text
        onPress={() =>
          router.push({
            pathname: "/posts/[id]",
            params: { id: item.id },
          })
        }
        style={styles.cardTitle}
      >
        {item.title}
      </Text>
      <Text style={styles.cardAuthor}>bởi {item.author}</Text>
    </View>
    <TouchableOpacity 
      style={styles.bookmarkButton}
      onPress={() => onUnsave(item.id)}
    >
      <Ionicons name="bookmark" size={24} color="#3b82f6" />
    </TouchableOpacity>
  </View>
);

export default function SavedPostsScreen() {
  const [savedPosts, setSavedPosts] = useState<SavedPost[]>([]);
  const [loading, setLoading] = useState(true);

  // Load saved posts on component mount
  useEffect(() => {
    loadSavedPosts();
  }, []);

  const loadSavedPosts = async () => {
    try {
      setLoading(true);
      // In real app, this would be an API call
      // const posts = await getSavedPosts();
      setSavedPosts(MOCK_SAVED_POSTS);
    } catch (error) {
      console.error('Error loading saved posts:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách bài viết đã lưu');
    } finally {
      setLoading(false);
    }
  };

  const handleUnsavePost = (postId: string) => {
    Alert.alert(
      'Bỏ lưu bài viết',
      'Bạn có chắc chắn muốn bỏ lưu bài viết này?',
      [
        {
          text: 'Hủy',
          style: 'cancel',
        },
        {
          text: 'Bỏ lưu',
          style: 'destructive',
          onPress: async () => {
            try {
              // In real app, this would be an API call
              // await unsavePost(postId);
              
              // Remove from local state
              setSavedPosts(prevPosts => 
                prevPosts.filter(post => post.id !== postId)
              );
              
              Alert.alert('Thành công', 'Đã bỏ lưu bài viết');
            } catch (error) {
              console.error('Error unsaving post:', error);
              Alert.alert('Lỗi', 'Không thể bỏ lưu bài viết');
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
      <FlatList
        data={savedPosts}
        renderItem={({ item }) => (
          <SavedPostCard 
            item={item} 
            onUnsave={handleUnsavePost}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 10 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="bookmark-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Bạn chưa lưu bài viết nào.</Text>
            <Text style={styles.emptySubtext}>
              Nhấn vào biểu tượng bookmark để lưu bài viết yêu thích
            </Text>
          </View>
        }
        refreshing={loading}
        onRefresh={loadSavedPosts}
      />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  card: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: 10,
    padding: 10,
    margin: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardImage: { width: 70, height: 70, borderRadius: 8 },
  cardContent: { flex: 1, marginLeft: 15 },
  cardTitle: { 
    fontSize: 16, 
    fontWeight: "bold",
    color: '#333',
    lineHeight: 22,
  },
  cardAuthor: { 
    fontSize: 14, 
    color: "gray", 
    marginTop: 4 
  },
  bookmarkButton: { 
    padding: 10,
    borderRadius: 20,
    backgroundColor: '#f0f8ff',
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
