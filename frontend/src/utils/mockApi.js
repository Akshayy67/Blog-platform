// Mock API service for development when backend is not available

const mockPosts = [
  {
    id: 1,
    title: "Welcome to Our Blog Platform",
    slug: "welcome-to-our-blog-platform",
    excerpt:
      "This is a sample blog post to demonstrate our platform's capabilities. Experience the power of modern web development with our comprehensive blogging solution.",
    content: `# Welcome to Our Blog Platform

This is a comprehensive blog platform built with modern web technologies. It features user authentication, post management, comments, and much more!

## Features

- **User Authentication**: Secure login and registration system
- **Post Management**: Create, edit, and delete blog posts
- **Comments System**: Engage with readers through comments
- **Admin Panel**: Comprehensive admin dashboard
- **Responsive Design**: Works perfectly on all devices

## Getting Started

To get started with our platform, simply register for an account and start creating amazing content!

### Creating Your First Post

1. Click on "Create Post" in the navigation
2. Add a compelling title and excerpt
3. Write your content using our rich editor
4. Publish when you're ready!

We hope you enjoy using our platform!`,
    featured_image: null,
    status: "published",
    author_id: 1,
    author: {
      id: 1,
      username: "admin",
      first_name: "Admin",
      last_name: "User",
      email: "admin@example.com",
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    tags: ["welcome", "blog", "platform"],
    likes_count: 15,
    comments_count: 8,
  },
  {
    id: 2,
    title: "Getting Started with React Development",
    slug: "getting-started-with-react-development",
    excerpt:
      "Learn the fundamentals of React development in this comprehensive guide. Perfect for beginners and intermediate developers looking to enhance their skills.",
    content: `# Getting Started with React Development

React is a powerful JavaScript library for building user interfaces. In this guide, we'll cover the essential concepts you need to know.

## What is React?

React is a declarative, efficient, and flexible JavaScript library for building user interfaces. It lets you compose complex UIs from small and isolated pieces of code called "components".

## Key Concepts

### Components
Components are the building blocks of React applications. They can be either functional or class-based.

### JSX
JSX is a syntax extension for JavaScript that looks similar to XML or HTML.

### Props
Props are how you pass data from parent to child components.

### State
State is how you manage data that changes over time in your component.

## Getting Started

To create a new React app, you can use Create React App:

\`\`\`bash
npx create-react-app my-app
cd my-app
npm start
\`\`\`

Happy coding!`,
    featured_image: null,
    status: "published",
    author_id: 1,
    author: {
      id: 1,
      username: "admin",
      first_name: "Admin",
      last_name: "User",
      email: "admin@example.com",
    },
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    tags: ["react", "javascript", "tutorial", "development"],
    likes_count: 23,
    comments_count: 12,
  },
  {
    id: 3,
    title: "Building Modern Web Applications",
    slug: "building-modern-web-applications",
    excerpt:
      "Explore the latest trends and technologies in modern web development. From frameworks to deployment strategies.",
    content: `# Building Modern Web Applications

The web development landscape is constantly evolving. Let's explore the current trends and best practices.

## Modern Tech Stack

- **Frontend**: React, Vue, Angular
- **Backend**: Node.js, Python, Go
- **Database**: PostgreSQL, MongoDB, Redis
- **Deployment**: Docker, Kubernetes, Vercel

## Best Practices

1. **Performance First**: Optimize for speed and user experience
2. **Mobile Responsive**: Design for all screen sizes
3. **Accessibility**: Make your app usable by everyone
4. **Security**: Implement proper authentication and authorization

Stay tuned for more insights!`,
    featured_image: null,
    status: "published",
    author_id: 1,
    author: {
      id: 1,
      username: "admin",
      first_name: "Admin",
      last_name: "User",
      email: "admin@example.com",
    },
    created_at: new Date(Date.now() - 172800000).toISOString(),
    updated_at: new Date(Date.now() - 172800000).toISOString(),
    tags: ["web development", "modern", "technology"],
    likes_count: 31,
    comments_count: 18,
  },
];

const mockUser = {
  id: 1,
  username: "admin",
  email: "admin@example.com",
  first_name: "Admin",
  last_name: "User",
  role: "admin",
  bio: "Platform administrator and content creator",
  avatar_url: null,
  created_at: new Date().toISOString(),
};

const mockComments = [
  {
    id: 1,
    post_id: 1,
    parent_id: null,
    content:
      "Great introduction to the platform! Looking forward to creating content here.",
    author_id: 2,
    username: "john_doe",
    first_name: "John",
    last_name: "Doe",
    avatar_url: null,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
    likes_count: 3,
  },
  {
    id: 2,
    post_id: 1,
    parent_id: 1,
    content: "I agree! The features look amazing.",
    author_id: 3,
    username: "jane_smith",
    first_name: "Jane",
    last_name: "Smith",
    avatar_url: null,
    created_at: new Date(Date.now() - 1800000).toISOString(),
    updated_at: new Date(Date.now() - 1800000).toISOString(),
    likes_count: 1,
  },
];

// Simulate API delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// User storage functions
const getStoredUsers = () => {
  const stored = localStorage.getItem("blog_platform_users");
  if (stored) {
    return JSON.parse(stored);
  }
  return [];
};

const saveUser = (user) => {
  const users = getStoredUsers();
  users.push(user);
  localStorage.setItem("blog_platform_users", JSON.stringify(users));
};

const findUserByEmail = (email) => {
  const users = getStoredUsers();
  return users.find((user) => user.email === email);
};

const findUserByUsername = (username) => {
  const users = getStoredUsers();
  return users.find((user) => user.username === username);
};

export const mockApi = {
  // Posts
  async getPosts(params = {}) {
    await delay(500);
    const { page = 1, limit = 10, search = "" } = params;

    let filteredPosts = mockPosts.filter((post) => {
      return (
        !search ||
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(search.toLowerCase())
      );
    });

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedPosts = filteredPosts.slice(startIndex, endIndex);

    const totalPages = Math.ceil(filteredPosts.length / limit);
    const currentPage = parseInt(page);

    return {
      success: true,
      data: {
        posts: paginatedPosts,
        pagination: {
          currentPage,
          totalPages,
          totalPosts: filteredPosts.length,
          hasNextPage: currentPage < totalPages,
          hasPrevPage: currentPage > 1,
          // Legacy fields for compatibility
          page: currentPage,
          limit: parseInt(limit),
          total: filteredPosts.length,
          pages: totalPages,
        },
      },
    };
  },

  async getPostBySlug(slug) {
    await delay(300);
    const post = mockPosts.find((p) => p.slug === slug);

    if (!post) {
      throw new Error("Post not found");
    }

    return {
      success: true,
      post,
    };
  },

  async getPostById(id) {
    await delay(300);
    const post = mockPosts.find((p) => p.id === parseInt(id));

    if (!post) {
      throw new Error("Post not found");
    }

    return {
      success: true,
      post,
    };
  },

  async getUserPosts(userId, params = {}) {
    await delay(400);
    const { page = 1, limit = 10 } = params;

    let filteredPosts = mockPosts.filter(
      (post) => post.author_id === parseInt(userId)
    );

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedPosts = filteredPosts.slice(startIndex, endIndex);

    const totalPages = Math.ceil(filteredPosts.length / limit);
    const currentPage = parseInt(page);

    return {
      success: true,
      data: {
        posts: paginatedPosts,
        pagination: {
          currentPage,
          totalPages,
          totalPosts: filteredPosts.length,
          hasNextPage: currentPage < totalPages,
          hasPrevPage: currentPage > 1,
          // Legacy fields for compatibility
          page: currentPage,
          limit: parseInt(limit),
          total: filteredPosts.length,
          pages: totalPages,
        },
      },
    };
  },

  async getPopularPosts(params = {}) {
    await delay(400);
    const { page = 1, limit = 10 } = params;

    // Sort by likes_count descending
    let sortedPosts = [...mockPosts].sort(
      (a, b) => b.likes_count - a.likes_count
    );

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedPosts = sortedPosts.slice(startIndex, endIndex);

    const totalPages = Math.ceil(sortedPosts.length / limit);
    const currentPage = parseInt(page);

    return {
      success: true,
      data: {
        posts: paginatedPosts,
        pagination: {
          currentPage,
          totalPages,
          totalPosts: sortedPosts.length,
          hasNextPage: currentPage < totalPages,
          hasPrevPage: currentPage > 1,
          // Legacy fields for compatibility
          page: currentPage,
          limit: parseInt(limit),
          total: sortedPosts.length,
          pages: totalPages,
        },
      },
    };
  },

  async getRecentPosts(params = {}) {
    await delay(400);
    const { page = 1, limit = 10 } = params;

    // Sort by created_at descending
    let sortedPosts = [...mockPosts].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedPosts = sortedPosts.slice(startIndex, endIndex);

    const totalPages = Math.ceil(sortedPosts.length / limit);
    const currentPage = parseInt(page);

    return {
      success: true,
      data: {
        posts: paginatedPosts,
        pagination: {
          currentPage,
          totalPages,
          totalPosts: sortedPosts.length,
          hasNextPage: currentPage < totalPages,
          hasPrevPage: currentPage > 1,
          // Legacy fields for compatibility
          page: currentPage,
          limit: parseInt(limit),
          total: sortedPosts.length,
          pages: totalPages,
        },
      },
    };
  },

  // Auth
  async login(credentials) {
    await delay(800);
    const { email, password } = credentials;

    // Check default admin user
    if (email === "admin@example.com" && password === "admin123") {
      return {
        success: true,
        data: {
          user: mockUser,
          token: "mock-jwt-token",
        },
      };
    }

    // Check stored users
    const storedUser = findUserByEmail(email);
    if (storedUser && storedUser.password === password) {
      const { password: _, ...userWithoutPassword } = storedUser;
      return {
        success: true,
        data: {
          user: userWithoutPassword,
          token: "mock-jwt-token",
        },
      };
    }

    throw new Error("Invalid credentials");
  },

  async register(userData) {
    console.log("Mock API: Register called with:", userData);
    await delay(1000);

    // Basic validation
    if (!userData.email || !userData.password || !userData.username) {
      console.log("Mock API: Registration failed - missing required fields");
      throw new Error("Missing required fields");
    }

    // Check if user already exists
    const existingUserByEmail = findUserByEmail(userData.email);
    if (existingUserByEmail) {
      console.log("Mock API: Registration failed - email already exists");
      throw new Error("Email already registered");
    }

    const existingUserByUsername = findUserByUsername(userData.username);
    if (existingUserByUsername) {
      console.log("Mock API: Registration failed - username already exists");
      throw new Error("Username already taken");
    }

    const newUser = {
      id: Date.now(),
      ...userData,
      role: "user",
      bio: null,
      avatar_url: null,
      created_at: new Date().toISOString(),
    };

    // Save user to localStorage
    saveUser(newUser);

    // Return user without password
    const { password: _, ...userWithoutPassword } = newUser;

    const result = {
      success: true,
      data: {
        user: userWithoutPassword,
        token: "mock-jwt-token",
      },
    };

    console.log("Mock API: Registration successful:", result);
    return result;
  },

  async getCurrentUser() {
    await delay(200);
    return {
      success: true,
      data: { user: mockUser },
    };
  },

  async updateProfile(userData) {
    await delay(500);
    // In a real app, this would update the user in the database
    // For mock, we'll just return the updated user data
    const updatedUser = {
      ...mockUser,
      ...userData,
      updated_at: new Date().toISOString(),
    };

    return {
      success: true,
      data: { user: updatedUser },
    };
  },

  async changePassword(passwordData) {
    await delay(500);
    const { currentPassword, newPassword } = passwordData;

    // In a real app, you would verify the current password
    // For mock, we'll just simulate success
    if (!currentPassword || !newPassword) {
      throw new Error("Current password and new password are required");
    }

    return {
      success: true,
      message: "Password changed successfully",
    };
  },

  async createPost(postData) {
    await delay(1000);
    const newPost = {
      id: Date.now(),
      ...postData,
      slug: postData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, ""),
      author: {
        id: 1,
        username: "admin",
        first_name: "Admin",
        last_name: "User",
        email: "admin@example.com",
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      tags: [],
      likes_count: 0,
      comments_count: 0,
    };

    // Add to mock posts (in a real app, this would be saved to database)
    mockPosts.unshift(newPost);

    return {
      success: true,
      post: newPost,
    };
  },

  async updatePost(id, postData) {
    await delay(800);
    const postIndex = mockPosts.findIndex((p) => p.id === parseInt(id));

    if (postIndex === -1) {
      throw new Error("Post not found");
    }

    const updatedPost = {
      ...mockPosts[postIndex],
      ...postData,
      updated_at: new Date().toISOString(),
    };

    mockPosts[postIndex] = updatedPost;

    return {
      success: true,
      post: updatedPost,
    };
  },

  async deletePost(id) {
    await delay(500);
    const postIndex = mockPosts.findIndex((p) => p.id === parseInt(id));

    if (postIndex === -1) {
      throw new Error("Post not found");
    }

    mockPosts.splice(postIndex, 1);

    return {
      success: true,
      message: "Post deleted successfully",
    };
  },

  // Comments
  async getComments(postId) {
    await delay(400);
    const postComments = mockComments.filter(
      (c) => c.post_id === parseInt(postId)
    );
    return {
      success: true,
      data: { comments: postComments },
    };
  },

  async createComment(commentData) {
    await delay(600);
    const newComment = {
      id: Date.now(),
      ...commentData,
      author_id: mockUser.id,
      username: mockUser.username,
      first_name: mockUser.first_name,
      last_name: mockUser.last_name,
      avatar_url: mockUser.avatar_url,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      likes_count: 0,
    };

    return {
      success: true,
      data: { comment: newComment },
    };
  },

  async updateComment(id, commentData) {
    await delay(500);
    const commentIndex = mockComments.findIndex((c) => c.id === parseInt(id));

    if (commentIndex === -1) {
      throw new Error("Comment not found");
    }

    const updatedComment = {
      ...mockComments[commentIndex],
      ...commentData,
      updated_at: new Date().toISOString(),
    };

    mockComments[commentIndex] = updatedComment;

    return {
      success: true,
      data: { comment: updatedComment },
    };
  },

  async deleteComment(id) {
    await delay(300);
    const commentIndex = mockComments.findIndex((c) => c.id === parseInt(id));

    if (commentIndex === -1) {
      throw new Error("Comment not found");
    }

    mockComments.splice(commentIndex, 1);

    return {
      success: true,
      message: "Comment deleted successfully",
    };
  },

  async getUserComments(userId, params = {}) {
    await delay(400);
    const { page = 1, limit = 10 } = params;

    let filteredComments = mockComments.filter(
      (comment) => comment.author_id === parseInt(userId)
    );

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedComments = filteredComments.slice(startIndex, endIndex);

    return {
      success: true,
      data: {
        comments: paginatedComments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: filteredComments.length,
          pages: Math.ceil(filteredComments.length / limit),
        },
      },
    };
  },

  async getRecentComments(params = {}) {
    await delay(400);
    const { page = 1, limit = 10 } = params;

    // Sort by created_at descending
    let sortedComments = [...mockComments].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedComments = sortedComments.slice(startIndex, endIndex);

    return {
      success: true,
      data: {
        comments: paginatedComments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: sortedComments.length,
          pages: Math.ceil(sortedComments.length / limit),
        },
      },
    };
  },

  async moderateComment(id, status) {
    await delay(300);
    const commentIndex = mockComments.findIndex((c) => c.id === parseInt(id));

    if (commentIndex === -1) {
      throw new Error("Comment not found");
    }

    mockComments[commentIndex].status = status;
    mockComments[commentIndex].updated_at = new Date().toISOString();

    return {
      success: true,
      data: { comment: mockComments[commentIndex] },
    };
  },

  async getPendingComments(params = {}) {
    await delay(400);
    const { page = 1, limit = 10 } = params;

    // Filter comments with pending status
    let pendingComments = mockComments.filter(
      (comment) => comment.status === "pending"
    );

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedComments = pendingComments.slice(startIndex, endIndex);

    return {
      success: true,
      data: {
        comments: paginatedComments,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: pendingComments.length,
          pages: Math.ceil(pendingComments.length / limit),
        },
      },
    };
  },

  // Likes API
  async togglePostLike(postId) {
    await delay(300);
    const post = mockPosts.find((p) => p.id === parseInt(postId));

    if (!post) {
      throw new Error("Post not found");
    }

    // Get current user's like status for this post (simplified - using localStorage)
    const likeKey = `post_like_${postId}_${mockUser.id}`;
    const isCurrentlyLiked = localStorage.getItem(likeKey) === "true";

    // Toggle like status
    const newLikedStatus = !isCurrentlyLiked;
    localStorage.setItem(likeKey, newLikedStatus.toString());

    // Update like count based on the toggle
    if (newLikedStatus) {
      post.likes_count += 1;
    } else {
      post.likes_count = Math.max(0, post.likes_count - 1);
    }

    return {
      success: true,
      data: {
        action: newLikedStatus ? "liked" : "unliked",
        liked: newLikedStatus,
        likes_count: post.likes_count,
        likesCount: post.likes_count, // For compatibility
      },
    };
  },

  async toggleCommentLike(commentId) {
    await delay(300);
    const comment = mockComments.find((c) => c.id === parseInt(commentId));

    if (!comment) {
      throw new Error("Comment not found");
    }

    // Toggle like count (simplified - in real app would track user likes)
    comment.likes_count =
      comment.likes_count > 0
        ? comment.likes_count - 1
        : comment.likes_count + 1;

    return {
      success: true,
      data: {
        liked: comment.likes_count > 0,
        likes_count: comment.likes_count,
      },
    };
  },

  async getPostLikes(postId, params = {}) {
    await delay(200);
    return {
      success: true,
      data: { likes: [], total: 0 },
    };
  },

  async getCommentLikes(commentId, params = {}) {
    await delay(200);
    return {
      success: true,
      data: { likes: [], total: 0 },
    };
  },

  async getUserLikedPosts(userId, params = {}) {
    await delay(300);
    return {
      success: true,
      data: { posts: [], total: 0 },
    };
  },

  async getUserLikedComments(userId, params = {}) {
    await delay(300);
    return {
      success: true,
      data: { comments: [], total: 0 },
    };
  },

  async getUserLikeStats(userId) {
    await delay(200);
    return {
      success: true,
      data: {
        total_likes_given: 0,
        total_likes_received: 0,
        posts_liked: 0,
        comments_liked: 0,
      },
    };
  },
};
