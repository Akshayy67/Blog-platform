import db from '../database.js';

class Comment {
  static create(commentData) {
    const { content, postId, authorId, parentId = null, status = 'approved' } = commentData;
    
    const stmt = db.prepare(`
      INSERT INTO comments (content, post_id, author_id, parent_id, status)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(content, postId, authorId, parentId, status);
    return this.findById(result.lastInsertRowid);
  }

  static findById(id) {
    const stmt = db.prepare(`
      SELECT c.*, u.username, u.first_name, u.last_name, u.avatar_url,
             (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) as likes_count
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.id = ?
    `);
    return stmt.get(id);
  }

  static findByPostId(postId, options = {}) {
    const { status = 'approved', includeReplies = true } = options;

    let query = `
      SELECT c.*, u.username, u.first_name, u.last_name, u.avatar_url,
             (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) as likes_count
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.post_id = ? AND c.status = ?
    `;

    const params = [postId, status];

    if (!includeReplies) {
      query += ' AND c.parent_id IS NULL';
    }

    query += ' ORDER BY c.created_at ASC';

    const stmt = db.prepare(query);
    const comments = stmt.all(...params);

    if (includeReplies) {
      return this.organizeComments(comments);
    }

    return comments;
  }

  static findReplies(parentId) {
    const stmt = db.prepare(`
      SELECT c.*, u.username, u.first_name, u.last_name, u.avatar_url,
             (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) as likes_count
      FROM comments c
      JOIN users u ON c.author_id = u.id
      WHERE c.parent_id = ? AND c.status = 'approved'
      ORDER BY c.created_at ASC
    `);
    return stmt.all(parentId);
  }

  static findByAuthorId(authorId, options = {}) {
    const { limit = 10, offset = 0, status = 'approved' } = options;

    const stmt = db.prepare(`
      SELECT c.*, u.username, u.first_name, u.last_name, u.avatar_url,
             p.title as post_title, p.slug as post_slug,
             (SELECT COUNT(*) FROM comment_likes WHERE comment_id = c.id) as likes_count
      FROM comments c
      JOIN users u ON c.author_id = u.id
      JOIN posts p ON c.post_id = p.id
      WHERE c.author_id = ? AND c.status = ?
      ORDER BY c.created_at DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(authorId, status, limit, offset);
  }

  static update(id, commentData) {
    const { content, status } = commentData;
    
    const stmt = db.prepare(`
      UPDATE comments 
      SET content = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    stmt.run(content, status, id);
    return this.findById(id);
  }

  static updateStatus(id, status) {
    const stmt = db.prepare(`
      UPDATE comments 
      SET status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    stmt.run(status, id);
    return this.findById(id);
  }

  static delete(id) {
    const stmt = db.prepare('DELETE FROM comments WHERE id = ?');
    return stmt.run(id);
  }

  static count(options = {}) {
    const { postId = null, authorId = null, status = 'approved' } = options;

    let query = 'SELECT COUNT(*) as count FROM comments WHERE status = ?';
    const params = [status];

    if (postId) {
      query += ' AND post_id = ?';
      params.push(postId);
    }

    if (authorId) {
      query += ' AND author_id = ?';
      params.push(authorId);
    }

    const stmt = db.prepare(query);
    return stmt.get(...params).count;
  }

  static organizeComments(comments) {
    const commentMap = new Map();
    const rootComments = [];

    // First pass: create comment objects and map them
    comments.forEach(comment => {
      comment.replies = [];
      commentMap.set(comment.id, comment);
    });

    // Second pass: organize into tree structure
    comments.forEach(comment => {
      if (comment.parent_id) {
        const parent = commentMap.get(comment.parent_id);
        if (parent) {
          parent.replies.push(comment);
        }
      } else {
        rootComments.push(comment);
      }
    });

    return rootComments;
  }

  static getRecent(limit = 5) {
    const stmt = db.prepare(`
      SELECT c.*, u.username, u.first_name, u.last_name, u.avatar_url,
             p.title as post_title, p.slug as post_slug
      FROM comments c
      JOIN users u ON c.author_id = u.id
      JOIN posts p ON c.post_id = p.id
      WHERE c.status = 'approved'
      ORDER BY c.created_at DESC
      LIMIT ?
    `);
    return stmt.all(limit);
  }

  static getPending(limit = 10, offset = 0) {
    const stmt = db.prepare(`
      SELECT c.*, u.username, u.first_name, u.last_name, u.avatar_url,
             p.title as post_title, p.slug as post_slug
      FROM comments c
      JOIN users u ON c.author_id = u.id
      JOIN posts p ON c.post_id = p.id
      WHERE c.status = 'pending'
      ORDER BY c.created_at DESC
      LIMIT ? OFFSET ?
    `);
    return stmt.all(limit, offset);
  }
}

export default Comment;
