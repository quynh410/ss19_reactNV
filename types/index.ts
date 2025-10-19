// Shared application types

export type Post = {
  id: string;
  title: string;
  content?: string;
  authorName?: string;
  authorAvatar?: string;
  thumbnailUrl?: string;
  createdAt?: string;
};

export type PostsResponse = Post[];

export type Category = {
  id?: string;
  name: string;
  icon?: string; 
};

export type User = {
  name?: string;
  avatar?: string;
};

export type Comment = {
  id: string;
  user?: User;
  authorName?: string; 
  authorAvatar?: string; 
  text?: string;
  content?: string; 
  time?: string;
  createdAt?: string;
  likes?: number;
  replies?: Comment[];
};