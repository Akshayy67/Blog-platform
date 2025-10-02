import db from '../database.js';

class Like {
  // Post likes
  static likePost(postId, userId) {
    try {
      const stmt = db.prepare(`
        INSERT INTO post_likes (post_id, user_id)
        VALUES (?, ?)
      `);
      stmt.run(postId, userId);
      return { success: true, action: 'liked' };
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        // Already liked, so unlike
        return this.unlikePost(postId, userId);
      }
      throw error;
    }
  }

  static unlikePost(postId, userId) {
    const stmt = db.prepare(`
      DELETE FROM post_likes 
      WHERE post_id = ? AND user_id = ?
    `);
    const result = stmt.run(postId, userId);
    return { 
      success: result.changes > 0, 
      action: 'unliked' 
    };
  }

  static isPostLikedByUser(postId, userId) {
    const stmt = db.prepare(`
      SELECT 1 FROM post_likes 
      WHERE post_id = ? AND user_id = ?
    `);
    return !!stmt.get(postId, userId);
  }

  static getPostLikesCount(postId) {
    const stmt = db.prepare(`
      SELECT COUNT(*) as count FROM post_likes 
      WHERE post_id = ?
    `);
    return stmt.get(postId).count;
  }

  static getPostLikes(postId, limit = 10, offset = 0) {
    const stmt = db.prepare(`
      SELECT pl.*, u.username, u.first_name, u.last_name, u.avatar_url
      FROM post_likes pl
      JOIN users u ON pl.user_id = u.id
      WHERE pl.post_id = ?
      ORDER BY pl.created_at DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(postId, limit, offset);
  }

  // Comment likes
  static likeComment(commentId, userId) {
    try {
      const stmt = db.prepare(`
        INSERT INTO comment_likes (comment_id, user_id)
        VALUES (?, ?)
      `);
      stmt.run(commentId, userId);
      return { success: true, action: 'liked' };
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        // Already liked, so unlike
        return this.unlikeComment(commentId, userId);
      }
      throw error;
    }
  }

  static unlikeComment(commentId, userId) {
    const stmt = db.prepare(`
      DELETE FROM comment_likes 
      WHERE comment_id = ? AND user_id = ?
    `);
    const result = stmt.run(commentId, userId);
    return { 
      success: result.changes > 0, 
      action: 'unliked' 
    };
  }

  static isCommentLikedByUser(commentId, userId) {
    const stmt = db.prepare(`
      SELECT 1 FROM comment_likes 
      WHERE comment_id = ? AND user_id = ?
    `);
    return !!stmt.get(commentId, userId);
  }

  static getCommentLikesCount(commentId) {
    const stmt = db.prepare(`
      SELECT COUNT(*) as count FROM comment_likes 
      WHERE comment_id = ?
    `);
    return stmt.get(commentId).count;
  }

  static getCommentLikes(commentId, limit = 10, offset = 0) {
    const stmt = db.prepare(`
      SELECT cl.*, u.username, u.first_name, u.last_name, u.avatar_url
      FROM comment_likes cl
      JOIN users u ON cl.user_id = u.id
      WHERE cl.comment_id = ?
      ORDER BY cl.created_at DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(commentId, limit, offset);
  }

  // User activity
  static getUserLikedPosts(userId, limit = 10, offset = 0) {
    const stmt = db.prepare(`
      SELECT pl.*, p.title, p.slug, p.excerpt, p.featured_image,
             u.username as author_username, u.first_name as author_first_name, u.last_name as author_last_name
      FROM post_likes pl
      JOIN posts p ON pl.post_id = p.id
      JOIN users u ON p.author_id = u.id
      WHERE pl.user_id = ? AND p.status = 'published'
      ORDER BY pl.created_at DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(userId, limit, offset);
  }

  static getUserLikedComments(userId, limit = 10, offset = 0) {
    const stmt = db.prepare(`
      SELECT cl.*, c.content, c.post_id,
             u.username as comment_author_username, u.first_name as comment_author_first_name, u.last_name as comment_author_last_name,
             p.title as post_title, p.slug as post_slug
      FROM comment_likes cl
      JOIN comments c ON cl.comment_id = c.id
      JOIN users u ON c.author_id = u.id
      JOIN posts p ON c.post_id = p.id
      WHERE cl.user_id = ? AND c.status = 'approved'
      ORDER BY cl.created_at DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(userId, limit, offset);
  }

  // Statistics
  static getUserLikesReceived(userId) {
    const postLikes = db.prepare(`
      SELECT COUNT(*) as count FROM post_likes pl
      JOIN posts p ON pl.post_id = p.id
      WHERE p.author_id = ?
    `).get(userId).count;

    const commentLikes = db.prepare(`
      SELECT COUNT(*) as count FROM comment_likes cl
      JOIN comments c ON cl.comment_id = c.id
      WHERE c.author_id = ?
    `).get(userId).count;

    return {
      post_likes: postLikes,
      comment_likes: commentLikes,
      total: postLikes + commentLikes
    };
  }

  static getUserLikesGiven(userId) {
    const postLikes = db.prepare(`
      SELECT COUNT(*) as count FROM post_likes
      WHERE user_id = ?
    `).get(userId).count;

    const commentLikes = db.prepare(`
      SELECT COUNT(*) as count FROM comment_likes
      WHERE user_id = ?
    `).get(userId).count;

    return {
      post_likes: postLikes,
      comment_likes: commentLikes,
      total: postLikes + commentLikes
    };
  }
}

export default Like;
