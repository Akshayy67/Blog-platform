import { Like, Post, Comment } from '../models/index.js';

export const togglePostLike = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    // Check if post exists
    const post = Post.findById(parseInt(postId));
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const result = Like.likePost(parseInt(postId), userId);
    const likesCount = Like.getPostLikesCount(parseInt(postId));

    res.json({
      success: true,
      message: `Post ${result.action} successfully`,
      data: {
        action: result.action,
        likesCount,
        isLiked: result.action === 'liked'
      }
    });
  } catch (error) {
    console.error('Toggle post like error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const toggleCommentLike = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;

    // Check if comment exists
    const comment = Comment.findById(parseInt(commentId));
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    const result = Like.likeComment(parseInt(commentId), userId);
    const likesCount = Like.getCommentLikesCount(parseInt(commentId));

    res.json({
      success: true,
      message: `Comment ${result.action} successfully`,
      data: {
        action: result.action,
        likesCount,
        isLiked: result.action === 'liked'
      }
    });
  } catch (error) {
    console.error('Toggle comment like error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getPostLikes = async (req, res) => {
  try {
    const { postId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Check if post exists
    const post = Post.findById(parseInt(postId));
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const likes = Like.getPostLikes(parseInt(postId), parseInt(limit), offset);
    const totalLikes = Like.getPostLikesCount(parseInt(postId));
    const totalPages = Math.ceil(totalLikes / parseInt(limit));

    res.json({
      success: true,
      data: {
        likes,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalLikes,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get post likes error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getCommentLikes = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Check if comment exists
    const comment = Comment.findById(parseInt(commentId));
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const likes = Like.getCommentLikes(parseInt(commentId), parseInt(limit), offset);
    const totalLikes = Like.getCommentLikesCount(parseInt(commentId));
    const totalPages = Math.ceil(totalLikes / parseInt(limit));

    res.json({
      success: true,
      data: {
        likes,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalLikes,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get comment likes error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getUserLikedPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const likedPosts = Like.getUserLikedPosts(parseInt(userId), parseInt(limit), offset);

    res.json({
      success: true,
      data: { likedPosts }
    });
  } catch (error) {
    console.error('Get user liked posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getUserLikedComments = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const likedComments = Like.getUserLikedComments(parseInt(userId), parseInt(limit), offset);

    res.json({
      success: true,
      data: { likedComments }
    });
  } catch (error) {
    console.error('Get user liked comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getUserLikeStats = async (req, res) => {
  try {
    const { userId } = req.params;

    const likesReceived = Like.getUserLikesReceived(parseInt(userId));
    const likesGiven = Like.getUserLikesGiven(parseInt(userId));

    res.json({
      success: true,
      data: {
        likesReceived,
        likesGiven
      }
    });
  } catch (error) {
    console.error('Get user like stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
