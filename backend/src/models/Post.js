import db from '../database.js';

class Post {
  static create(postData) {
    const { title, slug, content, excerpt, featuredImage, status = 'published', authorId } = postData;
    
    const stmt = db.prepare(`
      INSERT INTO posts (title, slug, content, excerpt, featured_image, status, author_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(title, slug, content, excerpt, featuredImage, status, authorId);
    return this.findById(result.lastInsertRowid);
  }

  static findById(id) {
    const stmt = db.prepare(`
      SELECT p.*, u.username, u.first_name, u.last_name, u.avatar_url
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.id = ?
    `);
    return stmt.get(id);
  }

  static findBySlug(slug) {
    const stmt = db.prepare(`
      SELECT p.*, u.username, u.first_name, u.last_name, u.avatar_url
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.slug = ?
    `);
    return stmt.get(slug);
  }

  static findAll(options = {}) {
    const { 
      limit = 10, 
      offset = 0, 
      status = 'published', 
      authorId = null,
      search = null 
    } = options;

    let query = `
      SELECT p.*, u.username, u.first_name, u.last_name, u.avatar_url,
             (SELECT COUNT(*) FROM comments WHERE post_id = p.id AND status = 'approved') as comments_count,
             (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as likes_count
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE 1=1
    `;
    
    const params = [];

    if (status) {
      query += ' AND p.status = ?';
      params.push(status);
    }

    if (authorId) {
      query += ' AND p.author_id = ?';
      params.push(authorId);
    }

    if (search) {
      query += ' AND (p.title LIKE ? OR p.content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  static update(id, postData) {
    const { title, slug, content, excerpt, featuredImage, status } = postData;
    
    const stmt = db.prepare(`
      UPDATE posts 
      SET title = ?, slug = ?, content = ?, excerpt = ?, featured_image = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    stmt.run(title, slug, content, excerpt, featuredImage, status, id);
    return this.findById(id);
  }

  static delete(id) {
    const stmt = db.prepare('DELETE FROM posts WHERE id = ?');
    return stmt.run(id);
  }

  static count(options = {}) {
    const { status = 'published', authorId = null, search = null } = options;

    let query = 'SELECT COUNT(*) as count FROM posts WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (authorId) {
      query += ' AND author_id = ?';
      params.push(authorId);
    }

    if (search) {
      query += ' AND (title LIKE ? OR content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const stmt = db.prepare(query);
    return stmt.get(...params).count;
  }

  static generateSlug(title) {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  }

  static ensureUniqueSlug(baseSlug, excludeId = null) {
    let slug = baseSlug;
    let counter = 1;

    while (true) {
      let query = 'SELECT id FROM posts WHERE slug = ?';
      const params = [slug];

      if (excludeId) {
        query += ' AND id != ?';
        params.push(excludeId);
      }

      const stmt = db.prepare(query);
      const existing = stmt.get(...params);

      if (!existing) {
        return slug;
      }

      slug = `${baseSlug}-${counter}`;
      counter++;
    }
  }

  static getPopular(limit = 5) {
    const stmt = db.prepare(`
      SELECT p.*, u.username, u.first_name, u.last_name, u.avatar_url,
             (SELECT COUNT(*) FROM comments WHERE post_id = p.id AND status = 'approved') as comments_count,
             (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as likes_count
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.status = 'published'
      ORDER BY likes_count DESC, comments_count DESC, p.created_at DESC
      LIMIT ?
    `);
    return stmt.all(limit);
  }

  static getRecent(limit = 5) {
    const stmt = db.prepare(`
      SELECT p.*, u.username, u.first_name, u.last_name, u.avatar_url
      FROM posts p
      JOIN users u ON p.author_id = u.id
      WHERE p.status = 'published'
      ORDER BY p.created_at DESC
      LIMIT ?
    `);
    return stmt.all(limit);
  }
}

export default Post;
