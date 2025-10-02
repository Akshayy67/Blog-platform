const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// Mock data
const mockPosts = [
  {
    id: 1,
    title: "Welcome to Our Blog Platform",
    slug: "welcome-to-our-blog-platform",
    excerpt:
      "This is a sample blog post to demonstrate our platform's capabilities.",
    content:
      "# Welcome to Our Blog Platform\n\nThis is a comprehensive blog platform built with modern web technologies.",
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
    tags: ["welcome", "blog"],
    likes_count: 5,
    comments_count: 2,
  },
];

// Routes
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Blog Platform API is working!",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/posts", (req, res) => {
  const { page = 1, limit = 10, search = "" } = req.query;

  let filteredPosts = mockPosts.filter((post) => {
    return (
      !search ||
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(search.toLowerCase())
    );
  });

  res.json({
    success: true,
    data: {
      posts: filteredPosts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: filteredPosts.length,
        pages: Math.ceil(filteredPosts.length / limit),
      },
    },
  });
});

app.get("/api/posts/:slug", (req, res) => {
  const { slug } = req.params;
  const post = mockPosts.find((p) => p.slug === slug);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found",
    });
  }

  res.json({
    success: true,
    data: { post },
  });
});

// Auth routes
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (email === "admin@example.com" && password === "admin123") {
    res.json({
      success: true,
      data: {
        user: {
          id: 1,
          username: "admin",
          email: "admin@example.com",
          first_name: "Admin",
          last_name: "User",
          role: "admin",
        },
        token: "mock-jwt-token",
      },
    });
  } else {
    res.status(401).json({
      success: false,
      message: "Invalid credentials",
    });
  }
});

app.get("/api/auth/me", (req, res) => {
  res.json({
    success: true,
    data: {
      user: {
        id: 1,
        username: "admin",
        email: "admin@example.com",
        first_name: "Admin",
        last_name: "User",
        role: "admin",
      },
    },
  });
});

// Comments
app.get("/api/posts/:postId/comments", (req, res) => {
  res.json({
    success: true,
    data: { comments: [] },
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Working server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
