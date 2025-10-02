import { Comment, Post, Like } from '../models/index.js';

export const getCommentsByPostId = async (req, res) => {
  try {
    const { postId } = req.params;
    
    // Check if post exists
    const post = Post.findById(parseInt(postId));
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    const comments = Comment.findByPostId(parseInt(postId));

    // Add like status for authenticated users
    if (req.user) {
      const addLikeStatus = (commentList) => {
        commentList.forEach(comment => {
          comment.isLikedByUser = Like.isCommentLikedByUser(comment.id, req.user.id);
          if (comment.replies && comment.replies.length > 0) {
            addLikeStatus(comment.replies);
          }
        });
      };
      addLikeStatus(comments);
    }

    res.json({
      success: true,
      data: { comments }
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const createComment = async (req, res) => {
  try {
    const { content, postId, parentId } = req.body;
    const authorId = req.user.id;

    // Check if post exists
    const post = Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }

    // Check if parent comment exists (for replies)
    if (parentId) {
      const parentComment = Comment.findById(parentId);
      if (!parentComment) {
        return res.status(404).json({
          success: false,
          message: 'Parent comment not found'
        });
      }
      
      // Ensure parent comment belongs to the same post
      if (parentComment.post_id !== postId) {
        return res.status(400).json({
          success: false,
          message: 'Parent comment does not belong to this post'
        });
      }
    }

    const commentData = {
      content,
      postId,
      authorId,
      parentId: parentId || null,
      status: 'approved' // Auto-approve for now, can be changed to 'pending' for moderation
    };

    const comment = Comment.create(commentData);

    res.status(201).json({
      success: true,
      message: 'Comment created successfully',
      data: { comment }
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    const existingComment = Comment.findById(parseInt(id));
    if (!existingComment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check authorization (author or admin)
    if (existingComment.author_id !== userId && userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own comments'
      });
    }

    const updatedComment = Comment.update(parseInt(id), {
      content: content || existingComment.content,
      status: existingComment.status
    });

    res.json({
      success: true,
      message: 'Comment updated successfully',
      data: { comment: updatedComment }
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const existingComment = Comment.findById(parseInt(id));
    if (!existingComment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    // Check authorization (author or admin)
    if (existingComment.author_id !== userId && userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own comments'
      });
    }

    Comment.delete(parseInt(id));

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getUserComments = async (req, res) => {
  try {
    const { userId } = req.params;
    const {
      page = 1,
      limit = 10
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    const options = {
      limit: parseInt(limit),
      offset
    };

    const comments = Comment.findByAuthorId(parseInt(userId), options);
    const totalComments = Comment.count({ authorId: parseInt(userId) });
    const totalPages = Math.ceil(totalComments / parseInt(limit));

    res.json({
      success: true,
      data: {
        comments,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalComments,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get user comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getRecentComments = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const comments = Comment.getRecent(parseInt(limit));

    res.json({
      success: true,
      data: { comments }
    });
  } catch (error) {
    console.error('Get recent comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const moderateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be pending, approved, or rejected'
      });
    }

    const existingComment = Comment.findById(parseInt(id));
    if (!existingComment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found'
      });
    }

    const updatedComment = Comment.updateStatus(parseInt(id), status);

    res.json({
      success: true,
      message: `Comment ${status} successfully`,
      data: { comment: updatedComment }
    });
  } catch (error) {
    console.error('Moderate comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

export const getPendingComments = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    const comments = Comment.getPending(parseInt(limit), offset);
    const totalComments = Comment.count({ status: 'pending' });
    const totalPages = Math.ceil(totalComments / parseInt(limit));

    res.json({
      success: true,
      data: {
        comments,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalComments,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get pending comments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};
