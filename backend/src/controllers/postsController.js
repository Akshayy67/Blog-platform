import { Post, Like } from '../models/index.js';

export const getAllPosts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status = 'published',
      author,
      search
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    const options = {
      limit: parseInt(limit),
      offset,
      status,
      search: search || null
    };

    if (author) {
      options.authorId = parseInt(author);
    }

    const posts = Post.findAll(options);
    const totalPosts = Post.count(options);
    const totalPages = Math.ceil(totalPosts / parseInt(limit));

    // Add like status for authenticated users
    if (req.user) {
      posts.forEach(post => {
        post.isLikedByUser = Like.isPostLikedByUser(post.id, req.user.id);
      });
    }

    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalPosts,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const post = Post.findById(parseInt(id));

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Add like status for authenticated users
    if (req.user) {
      post.isLikedByUser = Like.isPostLikedByUser(post.id, req.user.id);
    }

    res.json({
      success: true,
      data: { post }
    });
  } catch (error) {
    console.error('Get post by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getPostBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const post = Post.findBySlug(slug);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Add like status for authenticated users
    if (req.user) {
      post.isLikedByUser = Like.isPostLikedByUser(post.id, req.user.id);
    }

    res.json({
      success: true,
      data: { post }
    });
  } catch (error) {
    console.error('Get post by slug error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const createPost = async (req, res) => {
  try {
    const { title, content, excerpt, status = 'published' } = req.body;
    const authorId = req.user.id;

    // Generate slug from title
    const baseSlug = Post.generateSlug(title);
    const slug = Post.ensureUniqueSlug(baseSlug);

    const postData = {
      title,
      slug,
      content,
      excerpt: excerpt || content.substring(0, 200) + '...',
      status,
      authorId
    };

    const post = Post.create(postData);

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: { post }
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, excerpt, status } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    const existingPost = Post.findById(parseInt(id));
    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check authorization (author or admin)
    if (existingPost.author_id !== userId && userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own posts'
      });
    }

    // Generate new slug if title changed
    let slug = existingPost.slug;
    if (title && title !== existingPost.title) {
      const baseSlug = Post.generateSlug(title);
      slug = Post.ensureUniqueSlug(baseSlug, parseInt(id));
    }

    const postData = {
      title: title || existingPost.title,
      slug,
      content: content || existingPost.content,
      excerpt: excerpt !== undefined ? excerpt : existingPost.excerpt,
      status: status || existingPost.status,
      featuredImage: existingPost.featured_image
    };

    const updatedPost = Post.update(parseInt(id), postData);

    res.json({
      success: true,
      message: 'Post updated successfully',
      data: { post: updatedPost }
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const existingPost = Post.findById(parseInt(id));
    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check authorization (author or admin)
    if (existingPost.author_id !== userId && userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own posts'
      });
    }

    Post.delete(parseInt(id));

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getUserPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const {
      page = 1,
      limit = 10,
      status = 'published'
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    const options = {
      limit: parseInt(limit),
      offset,
      status,
      authorId: parseInt(userId)
    };

    const posts = Post.findAll(options);
    const totalPosts = Post.count(options);
    const totalPages = Math.ceil(totalPosts / parseInt(limit));

    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalPosts,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getPopularPosts = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const posts = Post.getPopular(parseInt(limit));

    res.json({
      success: true,
      data: { posts }
    });
  } catch (error) {
    console.error('Get popular posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getRecentPosts = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const posts = Post.getRecent(parseInt(limit));

    res.json({
      success: true,
      data: { posts }
    });
  } catch (error) {
    console.error('Get recent posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
