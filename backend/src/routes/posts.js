import express from 'express';
import {
  getAllPosts,
  getPostById,
  getPostBySlug,
  createPost,
  updatePost,
  deletePost,
  getUserPosts,
  getPopularPosts,
  getRecentPosts
} from '../controllers/postsController.js';
import { authenticate, optionalAuth } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';

const router = express.Router();

// Public routes (with optional authentication for like status)
router.get('/', optionalAuth, getAllPosts);
router.get('/popular', getPopularPosts);
router.get('/recent', getRecentPosts);
router.get('/user/:userId', getUserPosts);
router.get('/slug/:slug', optionalAuth, getPostBySlug);
router.get('/:id', optionalAuth, getPostById);

// Protected routes
router.post('/', authenticate, validate(schemas.createPost), createPost);
router.put('/:id', authenticate, validate(schemas.createPost), updatePost);
router.delete('/:id', authenticate, deletePost);

export default router;
