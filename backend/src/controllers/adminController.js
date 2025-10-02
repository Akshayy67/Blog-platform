import { User, Post, Comment } from '../models/index.js';

export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = User.count();
    const totalPosts = Post.count({ status: null }); // All posts regardless of status
    const publishedPosts = Post.count({ status: 'published' });
    const draftPosts = Post.count({ status: 'draft' });
    const totalComments = Comment.count({ status: null }); // All comments
    const pendingComments = Comment.count({ status: 'pending' });
    const approvedComments = Comment.count({ status: 'approved' });

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers
        },
        posts: {
          total: totalPosts,
          published: publishedPosts,
          draft: draftPosts
        },
        comments: {
          total: totalComments,
          pending: pendingComments,
          approved: approvedComments
        }
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const users = User.findAll(parseInt(limit), offset);
    const totalUsers = User.count();
    const totalPages = Math.ceil(totalUsers / parseInt(limit));

    // Add stats for each user
    const usersWithStats = users.map(user => {
      const publicProfile = User.getPublicProfile(user);
      return {
        ...publicProfile,
        stats: {
          postsCount: User.getPostsCount(user.id),
          commentsCount: User.getCommentsCount(user.id)
        }
      };
    });

    res.json({
      success: true,
      data: {
        users: usersWithStats,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalUsers,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getAllPosts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      search
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    const options = {
      limit: parseInt(limit),
      offset,
      status: status || null, // null means all statuses
      search: search || null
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
    console.error('Admin get all posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const existingPost = Post.findById(parseInt(id));
    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    Post.delete(parseInt(id));

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Admin delete post error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    const existingComment = Comment.findById(parseInt(id));
    if (!existingComment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    Comment.delete(parseInt(id));

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    console.error('Admin delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be user or admin'
      });
    }

    const existingUser = User.findById(parseInt(id));
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent changing own role
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role'
      });
    }

    const updatedUser = User.update(parseInt(id), {
      username: existingUser.username,
      email: existingUser.email,
      firstName: existingUser.first_name,
      lastName: existingUser.last_name,
      bio: existingUser.bio,
      avatarUrl: existingUser.avatar_url
    });

    // Update role separately (would need to add this method to User model)
    // For now, we'll use a direct database update
    import db from '../database.js';
    const stmt = db.prepare('UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run(role, parseInt(id));

    const finalUser = User.findById(parseInt(id));
    const publicProfile = User.getPublicProfile(finalUser);

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: { user: publicProfile }
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
