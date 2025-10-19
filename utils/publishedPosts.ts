import AsyncStorage from '@react-native-async-storage/async-storage';

export type PublishedPost = {
  id: string;
  title: string;
  content: string;
  image: string;
  status: "published";
  createdAt: string;
  updatedAt: string;
  authorName?: string;
  authorAvatar?: string;
};

// Lấy tất cả bài viết đã đăng (status = "published")
export async function getPublishedPosts(): Promise<PublishedPost[]> {
  try {
    const savedPosts = await AsyncStorage.getItem('myPosts');
    if (savedPosts) {
      const allPosts = JSON.parse(savedPosts);
      // Chỉ lấy những bài viết đã đăng
      const publishedPosts = allPosts.filter((post: any) => post.status === 'published');
      return publishedPosts;
    }
    return [];
  } catch (error) {
    console.error('Error loading published posts:', error);
    return [];
  }
}

// Lưu bài viết đã đăng vào AsyncStorage
export async function savePublishedPost(post: PublishedPost): Promise<void> {
  try {
    const savedPosts = await AsyncStorage.getItem('myPosts');
    let allPosts = [];
    
    if (savedPosts) {
      allPosts = JSON.parse(savedPosts);
    }
    
    // Tìm xem bài viết đã tồn tại chưa
    const existingIndex = allPosts.findIndex((p: any) => p.id === post.id);
    
    if (existingIndex !== -1) {
      // Cập nhật bài viết hiện có
      allPosts[existingIndex] = post;
    } else {
      // Thêm bài viết mới
      allPosts.unshift(post); // Thêm vào đầu danh sách
    }
    
    await AsyncStorage.setItem('myPosts', JSON.stringify(allPosts));
  } catch (error) {
    console.error('Error saving published post:', error);
    throw error;
  }
}

// Xóa bài viết đã đăng
export async function deletePublishedPost(postId: string): Promise<void> {
  try {
    const savedPosts = await AsyncStorage.getItem('myPosts');
    if (savedPosts) {
      const allPosts = JSON.parse(savedPosts);
      const updatedPosts = allPosts.filter((post: any) => post.id !== postId);
      await AsyncStorage.setItem('myPosts', JSON.stringify(updatedPosts));
    }
  } catch (error) {
    console.error('Error deleting published post:', error);
    throw error;
  }
}

// Cập nhật bài viết đã đăng
export async function updatePublishedPost(postId: string, updates: Partial<PublishedPost>): Promise<void> {
  try {
    const savedPosts = await AsyncStorage.getItem('myPosts');
    if (savedPosts) {
      const allPosts = JSON.parse(savedPosts);
      const postIndex = allPosts.findIndex((p: any) => p.id === postId);
      
      if (postIndex !== -1) {
        allPosts[postIndex] = {
          ...allPosts[postIndex],
          ...updates,
          updatedAt: new Date().toISOString(),
        };
        await AsyncStorage.setItem('myPosts', JSON.stringify(allPosts));
      }
    }
  } catch (error) {
    console.error('Error updating published post:', error);
    throw error;
  }
}
