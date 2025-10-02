import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5001;
const JWT_SECRET = "your-super-secret-jwt-key-change-this-in-production";

// Initialize SQLite database
const dbPath = path.join(__dirname, "blog.db");
const db = new Database(dbPath);

// Enable foreign keys
db.pragma("foreign_keys = ON");

// Create tables
const initDatabase = () => {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username VARCHAR(50) UNIQUE NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      first_name VARCHAR(50),
      last_name VARCHAR(50),
      bio TEXT,
      avatar_url VARCHAR(255),
      role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Posts table
  db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title VARCHAR(255) NOT NULL,
      slug VARCHAR(255) UNIQUE NOT NULL,
      excerpt TEXT,
      content TEXT NOT NULL,
      featured_image VARCHAR(255),
      status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
      author_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Comments table
  db.exec(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      parent_id INTEGER,
      content TEXT NOT NULL,
      author_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
      FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Create likes table
  db.exec(`
    CREATE TABLE IF NOT EXISTS likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(post_id, user_id),
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  console.log("✅ Database tables initialized");
};

// Initialize database
initDatabase();

// Create default admin user if it doesn't exist
const createDefaultAdmin = async () => {
  try {
    console.log("🔍 Checking for existing admin user...");
    const existingAdmin = db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get("admin@example.com");

    if (!existingAdmin) {
      console.log("👤 Creating default admin user...");
      const hashedPassword = await bcrypt.hash("admin123", 12);
      db.prepare(
        `
        INSERT INTO users (username, email, password_hash, first_name, last_name, role)
        VALUES (?, ?, ?, ?, ?, ?)
      `
      ).run(
        "admin",
        "admin@example.com",
        hashedPassword,
        "Admin",
        "User",
        "admin"
      );

      console.log(
        "✅ Default admin user created (admin@example.com / admin123)"
      );
    } else {
      console.log("👤 Admin user already exists");
    }
  } catch (error) {
    console.error("❌ Error creating default admin user:", error);
  }
};

createDefaultAdmin();

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Auth middleware
const authenticateToken = (req, res, next) => {
  console.log(`🔐 Auth check for ${req.method} ${req.path}`);
  const authHeader = req.headers["authorization"];
  console.log(`📋 Auth header: ${authHeader ? "Present" : "Missing"}`);
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    console.log(`❌ No token provided`);
    return res.status(401).json({
      success: false,
      message: "Access token required",
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.log(`❌ Token verification failed: ${err.message}`);
      return res.status(403).json({
        success: false,
        message: "Invalid or expired token",
      });
    }
    console.log(`✅ Token verified for user: ${user.username}`);
    req.user = user;
    next();
  });
};

// Database queries
const queries = {
  createUser: db.prepare(`
    INSERT INTO users (username, email, password_hash, first_name, last_name)
    VALUES (?, ?, ?, ?, ?)
  `),

  getUserByEmail: db.prepare("SELECT * FROM users WHERE email = ?"),
  getUserByUsername: db.prepare("SELECT * FROM users WHERE username = ?"),
  getUserById: db.prepare("SELECT * FROM users WHERE id = ?"),

  createPost: db.prepare(`
    INSERT INTO posts (title, slug, excerpt, content, featured_image, status, author_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `),

  getAllPosts: db.prepare(`
    SELECT p.*, u.username, u.first_name, u.last_name, u.email
    FROM posts p
    JOIN users u ON p.author_id = u.id
    WHERE p.status = 'published'
    ORDER BY p.created_at DESC
  `),

  getPostBySlug: db.prepare(`
    SELECT p.*, u.username, u.first_name, u.last_name, u.email
    FROM posts p
    JOIN users u ON p.author_id = u.id
    WHERE p.slug = ?
  `),

  getCommentsByPostId: db.prepare(`
    SELECT c.*, u.username, u.first_name, u.last_name, u.avatar_url
    FROM comments c
    JOIN users u ON c.author_id = u.id
    WHERE c.post_id = ?
    ORDER BY c.created_at ASC
  `),

  createPost: db.prepare(`
    INSERT INTO posts (title, slug, content, excerpt, featured_image, status, author_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `),

  updatePost: db.prepare(`
    UPDATE posts
    SET title = ?, slug = ?, content = ?, excerpt = ?, featured_image = ?, status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `),

  deletePost: db.prepare(`
    DELETE FROM posts WHERE id = ?
  `),

  getPostById: db.prepare(`
    SELECT
      p.*,
      u.username,
      u.first_name,
      u.last_name,
      u.avatar_url,
      COUNT(DISTINCT c.id) as comments_count,
      COUNT(DISTINCT l.id) as likes_count
    FROM posts p
    JOIN users u ON p.author_id = u.id
    LEFT JOIN comments c ON p.id = c.post_id
    LEFT JOIN likes l ON p.id = l.post_id
    WHERE p.id = ?
    GROUP BY p.id
  `),

  createComment: db.prepare(`
    INSERT INTO comments (post_id, author_id, content, parent_id)
    VALUES (?, ?, ?, ?)
  `),
};

// Routes
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Blog Platform API with Database is running!",
    timestamp: new Date().toISOString(),
  });
});

// Auth routes
app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, email, password, first_name, last_name } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Username, email, and password are required",
      });
    }

    // Check if user already exists
    const existingUserByEmail = queries.getUserByEmail.get(email);
    if (existingUserByEmail) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const existingUserByUsername = queries.getUserByUsername.get(username);
    if (existingUserByUsername) {
      return res.status(400).json({
        success: false,
        message: "Username already taken",
      });
    }

    // Hash password
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);

    // Create user
    const result = queries.createUser.run(
      username,
      email,
      password_hash,
      first_name || "",
      last_name || ""
    );

    // Get the created user
    const newUser = queries.getUserById.get(result.lastInsertRowid);

    // Remove password hash from response
    const { password_hash: _, ...userWithoutPassword } = newUser;

    // Generate JWT token
    const token = jwt.sign(
      {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      success: true,
      data: {
        user: userWithoutPassword,
        token,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Get user by email
    const user = queries.getUserByEmail.get(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Remove password hash from response
    const { password_hash: _, ...userWithoutPassword } = user;

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      data: {
        user: userWithoutPassword,
        token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
});

app.get("/api/auth/profile", authenticateToken, (req, res) => {
  try {
    const user = queries.getUserById.get(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const { password_hash: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      data: { user: userWithoutPassword },
    });
  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get profile",
    });
  }
});

// Posts routes
app.get("/api/posts", (req, res) => {
  try {
    const posts = queries.getAllPosts.all();

    // Transform data to match frontend expectations
    const transformedPosts = posts.map((post) => ({
      ...post,
      author: {
        id: post.author_id,
        username: post.username,
        first_name: post.first_name,
        last_name: post.last_name,
        email: post.email,
      },
      tags: [], // TODO: Implement tags
      likes_count: 0, // TODO: Implement likes
      comments_count: 0, // TODO: Implement comment count
    }));

    res.json({
      success: true,
      data: {
        posts: transformedPosts,
        pagination: {
          page: 1,
          limit: 10,
          total: transformedPosts.length,
          pages: 1,
        },
      },
    });
  } catch (error) {
    console.error("Get posts error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get posts",
    });
  }
});

app.get("/api/posts/slug/:slug", (req, res) => {
  try {
    const { slug } = req.params;
    const post = queries.getPostBySlug.get(slug);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Transform data to match frontend expectations
    const transformedPost = {
      ...post,
      author: {
        id: post.author_id,
        username: post.username,
        first_name: post.first_name,
        last_name: post.last_name,
        email: post.email,
      },
      tags: [], // TODO: Implement tags
      likes_count: 0, // TODO: Implement likes
      comments_count: 0, // TODO: Implement comment count
    };

    res.json({
      success: true,
      data: { post: transformedPost },
    });
  } catch (error) {
    console.error("Get post error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get post",
    });
  }
});

// Get post by ID
app.get("/api/posts/:id", (req, res) => {
  try {
    const { id } = req.params;
    const post = queries.getPostById.get(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    // Transform data to match frontend expectations
    const transformedPost = {
      ...post,
      author: {
        id: post.author_id,
        username: post.username,
        first_name: post.first_name,
        last_name: post.last_name,
        avatar_url: post.avatar_url,
      },
    };

    res.json({
      success: true,
      data: { post: transformedPost },
    });
  } catch (error) {
    console.error("Get post by ID error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get post",
    });
  }
});

// Create new post
app.post("/api/posts", authenticateToken, (req, res) => {
  try {
    const {
      title,
      content,
      excerpt,
      featured_image,
      status = "draft",
    } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required",
      });
    }

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const result = queries.createPost.run(
      title,
      slug,
      content,
      excerpt || "",
      featured_image || null,
      status,
      req.user.id
    );

    const newPost = queries.getPostById.get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      data: { post: newPost },
      message: "Post created successfully",
    });
  } catch (error) {
    console.error("Create post error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create post",
    });
  }
});

// Update post
app.put("/api/posts/:id", authenticateToken, (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, excerpt, featured_image, status } = req.body;

    // Check if post exists and user has permission
    const existingPost = queries.getPostById.get(id);
    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (existingPost.author_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You don't have permission to edit this post",
      });
    }

    // Generate new slug if title changed
    const slug = title
      ? title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
      : existingPost.slug;

    queries.updatePost.run(
      title || existingPost.title,
      slug,
      content || existingPost.content,
      excerpt !== undefined ? excerpt : existingPost.excerpt,
      featured_image !== undefined
        ? featured_image
        : existingPost.featured_image,
      status || existingPost.status,
      id
    );

    const updatedPost = queries.getPostById.get(id);

    res.json({
      success: true,
      data: { post: updatedPost },
      message: "Post updated successfully",
    });
  } catch (error) {
    console.error("Update post error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update post",
    });
  }
});

// Delete post
app.delete("/api/posts/:id", authenticateToken, (req, res) => {
  try {
    const { id } = req.params;

    // Check if post exists and user has permission
    const existingPost = queries.getPostById.get(id);
    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (existingPost.author_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You don't have permission to delete this post",
      });
    }

    queries.deletePost.run(id);

    res.json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Delete post error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete post",
    });
  }
});

// Create comment
app.post("/api/comments", authenticateToken, (req, res) => {
  try {
    const { post_id, content, parent_id = null } = req.body;

    if (!post_id || !content) {
      return res.status(400).json({
        success: false,
        message: "Post ID and content are required",
      });
    }

    const result = queries.createComment.run(
      post_id,
      req.user.id,
      content,
      parent_id
    );

    res.status(201).json({
      success: true,
      data: {
        comment: {
          id: result.lastInsertRowid,
          post_id,
          author_id: req.user.id,
          content,
          parent_id,
          created_at: new Date().toISOString(),
        },
      },
      message: "Comment created successfully",
    });
  } catch (error) {
    console.error("Create comment error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create comment",
    });
  }
});

// Comments routes
app.get("/api/comments/post/:postId", (req, res) => {
  try {
    const { postId } = req.params;
    const comments = queries.getCommentsByPostId.all(postId);

    res.json({
      success: true,
      data: { comments },
    });
  } catch (error) {
    console.error("Get comments error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get comments",
    });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong!",
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Blog Platform API with Database running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`💾 Database: ${dbPath}`);
});

export default app;
