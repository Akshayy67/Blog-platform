import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Mock data for testing
const mockPosts = [
  {
    id: 1,
    title: "Welcome to Our Blog Platform",
    slug: "welcome-to-our-blog-platform",
    excerpt: "This is a sample blog post to demonstrate our platform's capabilities.",
    content: "# Welcome to Our Blog Platform\n\nThis is a comprehensive blog platform built with modern web technologies. It features user authentication, post management, comments, and much more!",
    featured_image: null,
    status: "published",
    author_id: 1,
    author: {
      id: 1,
      username: "admin",
      first_name: "Admin",
      last_name: "User",
      email: "admin@example.com"
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    tags: ["welcome", "blog", "platform"],
    likes_count: 5,
    comments_count: 2
  },
  {
    id: 2,
    title: "Getting Started with React",
    slug: "getting-started-with-react",
    excerpt: "Learn the basics of React development in this comprehensive guide.",
    content: "# Getting Started with React\n\nReact is a powerful JavaScript library for building user interfaces...",
    featured_image: null,
    status: "published",
    author_id: 1,
    author: {
      id: 1,
      username: "admin",
      first_name: "Admin",
      last_name: "User",
      email: "admin@example.com"
    },
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    tags: ["react", "javascript", "tutorial"],
    likes_count: 12,
    comments_count: 8
  }
];

const mockUser = {
  id: 1,
  username: "admin",
  email: "admin@example.com",
  first_name: "Admin",
  last_name: "User",
  role: "admin",
  bio: "Platform administrator",
  avatar_url: null,
  created_at: new Date().toISOString()
};

// Routes
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Blog Platform API is running!',
    timestamp: new Date().toISOString()
  });
});

// Posts routes
app.get('/api/posts', (req, res) => {
  const { page = 1, limit = 10, search = '', status = 'published' } = req.query;
  
  let filteredPosts = mockPosts.filter(post => {
    const matchesSearch = !search || 
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !status || post.status === status;
    return matchesSearch && matchesStatus;
  });

  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + parseInt(limit);
  const paginatedPosts = filteredPosts.slice(startIndex, endIndex);

  res.json({
    success: true,
    data: {
      posts: paginatedPosts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredPosts.length,
        pages: Math.ceil(filteredPosts.length / limit)
      }
    }
  });
});

app.get('/api/posts/:slug', (req, res) => {
  const { slug } = req.params;
  const post = mockPosts.find(p => p.slug === slug);
  
  if (!post) {
    return res.status(404).json({
      success: false,
      message: 'Post not found'
    });
  }

  res.json({
    success: true,
    data: { post }
  });
});

// Auth routes
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (email === 'admin@example.com' && password === 'admin123') {
    res.json({
      success: true,
      data: {
        user: mockUser,
        token: 'mock-jwt-token'
      }
    });
  } else {
    res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
});

app.post('/api/auth/register', (req, res) => {
  const { username, email, password, first_name, last_name } = req.body;
  
  const newUser = {
    id: 2,
    username,
    email,
    first_name,
    last_name,
    role: 'user',
    bio: null,
    avatar_url: null,
    created_at: new Date().toISOString()
  };

  res.status(201).json({
    success: true,
    data: {
      user: newUser,
      token: 'mock-jwt-token'
    }
  });
});

app.get('/api/auth/me', (req, res) => {
  res.json({
    success: true,
    data: { user: mockUser }
  });
});

// Comments routes
app.get('/api/posts/:postId/comments', (req, res) => {
  res.json({
    success: true,
    data: { comments: [] }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Minimal Blog Platform API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
