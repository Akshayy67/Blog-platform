import express from 'express';
import {
  getCommentsByPostId,
  createComment,
  updateComment,
  deleteComment,
  getUserComments,
  getRecentComments,
  moderateComment,
  getPendingComments
} from '../controllers/commentsController.js';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';
import Joi from 'joi';

const router = express.Router();

// Public routes (with optional authentication for like status)
router.get('/post/:postId', optionalAuth, getCommentsByPostId);
router.get('/recent', getRecentComments);
router.get('/user/:userId', getUserComments);

// Protected routes
router.post('/', authenticate, validate(schemas.createComment), createComment);
router.put('/:id', authenticate, updateComment);
router.delete('/:id', authenticate, deleteComment);

// Admin routes
router.get('/pending', authenticate, authorize('admin'), getPendingComments);

// Moderation schema
const moderationSchema = Joi.object({
  status: Joi.string()
    .valid('pending', 'approved', 'rejected')
    .required()
    .messages({
      'any.only': 'Status must be pending, approved, or rejected',
      'any.required': 'Status is required'
    })
});

router.put('/:id/moderate', authenticate, authorize('admin'), validate(moderationSchema), moderateComment);

export default router;
