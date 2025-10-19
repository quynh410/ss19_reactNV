import { Stack, useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getPosts } from "../../../apis/post.api";
import { Post } from "../../../types";
import { getPublishedPosts, PublishedPost } from "../../../utils/publishedPosts";

export default function PostsListScreen() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [publishedPosts, setPublishedPosts] = useState<PublishedPost[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Merge API posts và published posts, ưu tiên published posts (bài viết của bạn)
  const getAllPosts = () => {
    const apiPosts = posts || [];
    const localPosts = publishedPosts || [];
    
    // Tạo map để tránh duplicate (nếu có cùng ID)
    const postMap = new Map();
    
    // Thêm API posts trước
    apiPosts.forEach(post => {
      const uniqueId = `api_${post.id}`;
      postMap.set(uniqueId, {
        id: uniqueId,
        originalId: post.id,
        title: post.title,
        content: post.content,
        authorName: post.authorName || "Tác giả",
        authorAvatar: post.authorAvatar || "https://i.pravatar.cc/150",
        thumbnailUrl: post.thumbnailUrl || "https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=1200&auto=format&fit=crop",
        createdAt: post.createdAt,
        source: 'api'
      });
    });
    
    // Thêm local posts (sẽ override nếu có cùng ID)
    localPosts.forEach(post => {
      const uniqueId = `local_${post.id}`;
      postMap.set(uniqueId, {
        id: uniqueId,
        originalId: post.id,
        title: post.title,
        content: post.content,
        authorName: post.authorName || "Tác giả",
        authorAvatar: post.authorAvatar || "https://i.pravatar.cc/150",
        thumbnailUrl: post.image,
        createdAt: post.createdAt,
        source: 'local'
      });
    });
    
    // Convert map to array và sort theo ngày tạo (mới nhất trước)
    return Array.from(postMap.values()).sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA;
    });
  };

  const fetchPosts = async () => {
    try {
      if (!refreshing) setLoading(true);
      
      // Load published posts from AsyncStorage
      const published = await getPublishedPosts();
      setPublishedPosts(published);
      
      // Also load from API (for fallback)
      const res = await getPosts();
      setPosts(res || []);
    } catch (e) {
      console.log("[Posts] getPosts error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Refresh when screen comes into focus (e.g., returning from create/edit)
  useFocusEffect(
    useCallback(() => {
      fetchPosts();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.item} onPress={() => router.push(`/posts/${item.originalId || item.id}`)}>
      <Image
        source={{ uri: item.thumbnailUrl || "https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=1200&auto=format&fit=crop" }}
        style={styles.thumb}
      />
      <View style={styles.meta}>
        <Text numberOfLines={2} style={styles.title}>{item.title}</Text>
        <View style={styles.authorRow}>
          {item.authorAvatar ? (
            <Image source={{ uri: item.authorAvatar }} style={styles.avatar} />
          ) : null}
          <Text style={styles.author}>{item.authorName || "Tác giả"}</Text>
          {item.createdAt ? <Text style={styles.dot}> • </Text> : null}
          <Text style={styles.date}>{item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : ""}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      {loading && !getAllPosts().length ? (
        <View style={styles.center}><ActivityIndicator color="#007AFF" /></View>
      ) : (
        <FlatList
          data={getAllPosts()}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={() => (
            <View style={styles.center}><Text>Chưa có bài viết</Text></View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  item: { flexDirection: "row" },
  thumb: { width: 96, height: 96, borderRadius: 10, backgroundColor: "#eee" },
  meta: { flex: 1, marginLeft: 12, justifyContent: "space-between" },
  title: { fontSize: 16, fontWeight: "600", color: "#111" },
  authorRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },
  avatar: { width: 18, height: 18, borderRadius: 9 },
  author: { marginLeft: 6, color: "#666", fontSize: 12 },
  dot: { color: "#999" },
  date: { color: "#999", fontSize: 12 },
});


