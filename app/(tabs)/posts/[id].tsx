import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createComment, getPostById, getPostComments } from "../../../apis/post.api";
import { Post as PostType } from "../../../types";

// --- ĐỊNH NGHĨA TYPE ĐỂ DÙNG LẠI ---
interface User {
  name: string;
  avatar: string;
}
interface CommentType {
  id: string;
  user: User;
  text: string;
  time: string;
  likes: number;
  replies: CommentType[];
}

// State data will replace fixed data via API
const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=1200&auto=format&fit=crop";

// --- COMPONENT CON (ĐÃ CẬP NHẬT) ---
const Comment = ({
  comment,
  level = 0,
  onReply,
}: {
  comment: CommentType;
  level?: number;
  onReply: (comment: CommentType) => void;
}) => (
  <View style={{ marginLeft: level * 20, marginTop: 15 }}>
    <View style={styles.commentContainer}>
      <Image
        source={{ uri: comment.user.avatar }}
        style={styles.commentAvatar}
      />
      <View style={styles.commentBody}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentUser}>{comment.user.name}</Text>
          <Text style={styles.commentTime}>{comment.time}</Text>
        </View>
        <Text style={styles.commentText}>{comment.text}</Text>
        <View style={styles.commentActions}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="heart-outline" size={18} />
            <Text style={styles.actionText}> {comment.likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onReply(comment)}
          >
            <Ionicons name="chatbubble-outline" size={18} />
            <Text style={styles.actionText}> Reply</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
    {comment.replies.map((reply) => (
      <Comment
        key={reply.id}
        comment={reply}
        level={level + 1}
        onReply={onReply}
      />
    ))}
  </View>
);

// --- MÀN HÌNH CHÍNH (ĐÃ CẬP NHẬT) ---
export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [post, setPost] = useState<PostType | null>(null);
  const [comments, setComments] = useState<CommentType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  // State để lưu thông tin bình luận đang được trả lời
  const [replyingTo, setReplyingTo] = useState<CommentType | null>(null);
  // State để lưu nội dung đang gõ
  const [commentText, setCommentText] = useState("");
  // Ref để focus vào TextInput
  const inputRef = useRef<TextInput>(null);

  const getCoverImageUrl = (p?: PostType | null) =>
    (p?.thumbnailUrl as any) || (p as any)?.image || (p as any)?.coverUrl || (p as any)?.thumbnail || DEFAULT_IMAGE;
  const getAuthorAvatarUrl = (p?: PostType | null) =>
    (p?.authorAvatar as any) || (p as any)?.author?.avatar || (p as any)?.user?.avatar || "https://i.pravatar.cc/150?u=a1";

  const handleReplyPress = (comment: CommentType) => {
    setReplyingTo(comment);
    inputRef.current?.focus();
  };

  // Hàm xử lý khi nhấn nút gửi
  const handleCommentSubmit = async () => {
    if (!commentText.trim()) return;
    try {
      const payload: any = { content: commentText };
      if (replyingTo) payload.parentId = replyingTo.id;
      const created = await createComment(String(id), payload);

      if (replyingTo) {
        setComments((prev) =>
          prev.map((c) =>
            c.id === replyingTo.id
              ? {
                  ...c,
                  replies: [
                    ...(c.replies || []),
                    {
                      id: String(created?.id || Math.random()),
                      user: {
                        name: created?.user?.name || "Bạn",
                        avatar: created?.user?.avatar || "https://i.pravatar.cc/150",
                      },
                      text: (created as any)?.text || (created as any)?.content || commentText,
                      time: (created as any)?.time || (created as any)?.createdAt || "",
                      likes: 0,
                      replies: [],
                    },
                  ],
                }
              : c
          )
        );
      } else {
        setComments((prev) => [
          {
            id: String(created?.id || Math.random()),
            user: {
              name: created?.user?.name || "Bạn",
              avatar: created?.user?.avatar || "https://i.pravatar.cc/150",
            },
            text: (created as any)?.text || (created as any)?.content || commentText,
            time: (created as any)?.time || (created as any)?.createdAt || "",
            likes: 0,
            replies: [],
          },
          ...prev,
        ]);
      }
    } catch (e) {
      Alert.alert("Lỗi", "Gửi bình luận thất bại, vui lòng thử lại.");
    } finally {
      setCommentText("");
      setReplyingTo(null);
      Keyboard.dismiss();
    }
  };

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const [p, c] = await Promise.all([
          getPostById(String(id)),
          getPostComments(String(id)).catch(() => []),
        ]);
        setPost(p);
        const normalized = (c as any[]).map((it) => ({
          id: String(it.id),
          user: {
            name: it.user?.name || it.authorName || "Ẩn danh",
            avatar: it.user?.avatar || it.authorAvatar || "https://i.pravatar.cc/150",
          },
          text: it.text || it.content || "",
          time: it.time || it.createdAt || "",
          likes: it.likes || 0,
          replies: Array.isArray(it.replies) ? it.replies : [],
        }));
        setComments(normalized as CommentType[]);
      } catch (e) {
        console.log("[PostDetail] fetch error:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView>
          <Image
            source={{ uri: getCoverImageUrl(post) }}
            style={styles.detailImage}
          />
          <View style={styles.contentContainer}>
            <Text
              numberOfLines={2}
              ellipsizeMode="tail"
              style={styles.detailTitle}
            >
              {post?.title || "Bài viết"}
            </Text>
            <View style={styles.authorSection}>
              <Image
                source={{ uri: getAuthorAvatarUrl(post) }}
                style={styles.authorAvatar}
              />
              <Text style={styles.authorName}>{post?.authorName || "Ẩn danh"}</Text>
            </View>
            <Text style={styles.detailContent}>{post?.content || ""}</Text>
          </View>

          <View style={styles.commentsSection}>
            <Text style={styles.commentsTitle}>
              Bình luận ({comments.length})
            </Text>
            {comments.map((comment) => (
              <Comment
                key={comment.id}
                comment={comment}
                onReply={handleReplyPress}
              />
            ))}
          </View>
        </ScrollView>

        {/* --- PHẦN NHẬP LIỆU ĐÃ CẬP NHẬT --- */}
        <View style={styles.commentInputWrapper}>
          {/* Hiển thị thông báo khi đang trả lời bình luận */}
          {replyingTo && (
            <View style={styles.replyingContainer}>
              <Text style={styles.replyingText}>
                Đang trả lời {replyingTo.user.name}
              </Text>
              <TouchableOpacity onPress={() => setReplyingTo(null)}>
                <Ionicons name="close-circle" size={20} color="#888" />
              </TouchableOpacity>
            </View>
          )}
          <View style={styles.commentInputContainer}>
            <TextInput
              ref={inputRef}
              placeholder="Viết bình luận..."
              style={styles.commentInput}
              value={commentText}
              onChangeText={setCommentText}
            />
            <TouchableOpacity onPress={handleCommentSubmit}>
              <Ionicons name="send" size={24} color="#007AFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// --- STYLESHEET (ĐÃ CẬP NHẬT) ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  keyboardAvoidingContainer: {
    // Style mới
    flex: 1,
  },
  detailImage: { width: "100%", height: 250 },
  contentContainer: { padding: 20 },
  detailTitle: { fontSize: 24, fontWeight: "bold" },
  authorSection: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 15,
  },
  authorAvatar: { width: 40, height: 40, borderRadius: 20 },
  authorName: { marginLeft: 10, fontSize: 16, fontWeight: "600" },
  detailContent: { fontSize: 16, lineHeight: 26, color: "#333" },
  commentsSection: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  commentsTitle: { fontSize: 18, fontWeight: "bold" },
  commentContainer: { flexDirection: "row" },
  commentAvatar: { width: 35, height: 35, borderRadius: 17.5 },
  commentBody: { flex: 1, marginLeft: 10 },
  commentHeader: { flexDirection: "row", alignItems: "center" },
  commentUser: { fontWeight: "bold" },
  commentTime: { marginLeft: 8, fontSize: 12, color: "gray" },
  commentText: { marginTop: 4 },
  commentActions: { flexDirection: "row", marginTop: 8 },
  actionButton: { flexDirection: "row", alignItems: "center", marginRight: 15 },
  actionText: { marginLeft: 4, color: "gray" },

  // Styles mới cho phần nhập liệu
  commentInputWrapper: {
    borderTopWidth: 1,
    borderTopColor: "#eee",
    backgroundColor: "white",
  },
  replyingContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: "#f0f0f0",
  },
  replyingText: {
    color: "#666",
    fontStyle: "italic",
  },
  commentInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  commentInput: {
    flex: 1,
    height: 40,
    backgroundColor: "#f0f0f0",
    borderRadius: 20,
    paddingHorizontal: 15,
    marginRight: 10,
  },
});
