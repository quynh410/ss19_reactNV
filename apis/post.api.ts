import { Category, Comment, Post, PostsResponse } from "../types";
import axiosInstance from "../utils/axiosInstance";

export async function getPosts(): Promise<PostsResponse> {
  const response = await axiosInstance.get("articles/all");
  return (response?.data?.data ?? response?.data ?? []) as PostsResponse;
}

export async function getPostById(id: string): Promise<Post> {
  const response = await axiosInstance.get(`articles/${id}`);
  return (response?.data?.data ?? response?.data ?? {}) as Post;
}

export async function getPostComments(id: string): Promise<Comment[]> {
  const response = await axiosInstance.get(`articles/${id}/comments`);
  return (response?.data?.data ?? response?.data ?? []) as Comment[];
}

export async function getCategories(): Promise<Category[]> {
  const response = await axiosInstance.get("categories");
  return (response?.data?.data ?? response?.data ?? []) as Category[];
}

// Tạo bình luận mới cho bài viết
export async function createComment(
  postId: string,
  payload: { content: string; parentId?: string }
): Promise<Comment> {
  const response = await axiosInstance.post(`articles/${postId}/comments`, payload);
  return (response?.data?.data ?? response?.data ?? {}) as Comment;
}

// ===== MY POSTS CRUD OPERATIONS =====

export type CreatePostPayload = {
  title: string;
  content: string;
  image?: string;
  status: "published" | "draft";
};

export type UpdatePostPayload = {
  title?: string;
  content?: string;
  image?: string;
  status?: "published" | "draft";
};

// Lấy danh sách bài viết của tôi
export async function getMyPosts(): Promise<Post[]> {
  const response = await axiosInstance.get("articles/my-posts");
  return (response?.data?.data ?? response?.data ?? []) as Post[];
}

// Tạo bài viết mới
export async function createPost(payload: CreatePostPayload): Promise<Post> {
  const response = await axiosInstance.post("articles", payload);
  return (response?.data?.data ?? response?.data ?? {}) as Post;
}

// Cập nhật bài viết
export async function updatePost(postId: string, payload: UpdatePostPayload): Promise<Post> {
  const response = await axiosInstance.put(`articles/${postId}`, payload);
  return (response?.data?.data ?? response?.data ?? {}) as Post;
}

// Xóa bài viết
export async function deletePost(postId: string): Promise<void> {
  await axiosInstance.delete(`articles/${postId}`);
}

// ===== SAVED POSTS OPERATIONS =====

// Lấy danh sách bài viết đã lưu
export async function getSavedPosts(): Promise<Post[]> {
  const response = await axiosInstance.get("articles/saved");
  return (response?.data?.data ?? response?.data ?? []) as Post[];
}

// Lưu bài viết
export async function savePost(postId: string): Promise<void> {
  await axiosInstance.post(`articles/${postId}/save`);
}

// Bỏ lưu bài viết
export async function unsavePost(postId: string): Promise<void> {
  await axiosInstance.delete(`articles/${postId}/save`);
}