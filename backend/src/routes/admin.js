import express from 'express';
import {
  getDashboardStats,
  getAllUsers,
  getAllPosts,
  deletePost,
  deleteComment,
  updateUserRole
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import Joi from 'joi';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getAllUsers);

const updateRoleSchema = Joi.object({
  role: Joi.string()
    .valid('user', 'admin')
    .required()
    .messages({
      'any.only': 'Role must be either user or admin',
      'any.required': 'Role is required'
    })
});

router.put('/users/:id/role', validate(updateRoleSchema), updateUserRole);

// Content management
router.get('/posts', getAllPosts);
router.delete('/posts/:id', deletePost);
router.delete('/comments/:id', deleteComment);

export default router;
