import express from 'express';
import {
  togglePostLike,
  toggleCommentLike,
  getPostLikes,
  getCommentLikes,
  getUserLikedPosts,
  getUserLikedComments,
  getUserLikeStats
} from '../controllers/likesController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Like/Unlike routes (protected)
router.post('/posts/:postId', authenticate, togglePostLike);
router.post('/comments/:commentId', authenticate, toggleCommentLike);

// Get likes routes (public)
router.get('/posts/:postId', getPostLikes);
router.get('/comments/:commentId', getCommentLikes);

// User activity routes (public)
router.get('/users/:userId/posts', getUserLikedPosts);
router.get('/users/:userId/comments', getUserLikedComments);
router.get('/users/:userId/stats', getUserLikeStats);

export default router;
