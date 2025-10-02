import db from '../database.js';
import bcrypt from 'bcryptjs';

class User {
  static create(userData) {
    const { username, email, password, firstName, lastName, bio, role = 'user' } = userData;
    
    const stmt = db.prepare(`
      INSERT INTO users (username, email, password_hash, first_name, last_name, bio, role)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(username, email, password, firstName, lastName, bio, role);
    return this.findById(result.lastInsertRowid);
  }

  static findById(id) {
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    return stmt.get(id);
  }

  static findByEmail(email) {
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email);
  }

  static findByUsername(username) {
    const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
    return stmt.get(username);
  }

  static findAll(limit = 50, offset = 0) {
    const stmt = db.prepare(`
      SELECT id, username, email, first_name, last_name, bio, avatar_url, role, created_at
      FROM users 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `);
    return stmt.all(limit, offset);
  }

  static update(id, userData) {
    const { username, email, firstName, lastName, bio, avatarUrl } = userData;
    
    const stmt = db.prepare(`
      UPDATE users 
      SET username = ?, email = ?, first_name = ?, last_name = ?, bio = ?, avatar_url = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    stmt.run(username, email, firstName, lastName, bio, avatarUrl, id);
    return this.findById(id);
  }

  static updatePassword(id, hashedPassword) {
    const stmt = db.prepare(`
      UPDATE users 
      SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    stmt.run(hashedPassword, id);
    return this.findById(id);
  }

  static delete(id) {
    const stmt = db.prepare('DELETE FROM users WHERE id = ?');
    return stmt.run(id);
  }

  static async hashPassword(password) {
    return await bcrypt.hash(password, 12);
  }

  static async comparePassword(password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
  }

  static getPublicProfile(user) {
    if (!user) return null;
    
    const { password_hash, ...publicProfile } = user;
    return publicProfile;
  }

  static count() {
    const stmt = db.prepare('SELECT COUNT(*) as count FROM users');
    return stmt.get().count;
  }

  static getPostsCount(userId) {
    const stmt = db.prepare('SELECT COUNT(*) as count FROM posts WHERE author_id = ?');
    return stmt.get(userId).count;
  }

  static getCommentsCount(userId) {
    const stmt = db.prepare('SELECT COUNT(*) as count FROM comments WHERE author_id = ?');
    return stmt.get(userId).count;
  }
}

export default User;
