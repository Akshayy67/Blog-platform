import Joi from 'joi';

export const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    
    next();
  };
};

// Validation schemas
export const schemas = {
  register: Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30)
      .required()
      .messages({
        'string.alphanum': 'Username must contain only alphanumeric characters',
        'string.min': 'Username must be at least 3 characters long',
        'string.max': 'Username must not exceed 30 characters',
        'any.required': 'Username is required'
      }),
    
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    
    password: Joi.string()
      .min(6)
      .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)'))
      .required()
      .messages({
        'string.min': 'Password must be at least 6 characters long',
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
        'any.required': 'Password is required'
      }),
    
    firstName: Joi.string()
      .min(2)
      .max(50)
      .optional()
      .messages({
        'string.min': 'First name must be at least 2 characters long',
        'string.max': 'First name must not exceed 50 characters'
      }),
    
    lastName: Joi.string()
      .min(2)
      .max(50)
      .optional()
      .messages({
        'string.min': 'Last name must be at least 2 characters long',
        'string.max': 'Last name must not exceed 50 characters'
      }),
    
    bio: Joi.string()
      .max(500)
      .optional()
      .messages({
        'string.max': 'Bio must not exceed 500 characters'
      })
  }),

  login: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    
    password: Joi.string()
      .required()
      .messages({
        'any.required': 'Password is required'
      })
  }),

  updateProfile: Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30)
      .optional()
      .messages({
        'string.alphanum': 'Username must contain only alphanumeric characters',
        'string.min': 'Username must be at least 3 characters long',
        'string.max': 'Username must not exceed 30 characters'
      }),
    
    email: Joi.string()
      .email()
      .optional()
      .messages({
        'string.email': 'Please provide a valid email address'
      }),
    
    firstName: Joi.string()
      .min(2)
      .max(50)
      .optional()
      .allow('')
      .messages({
        'string.min': 'First name must be at least 2 characters long',
        'string.max': 'First name must not exceed 50 characters'
      }),
    
    lastName: Joi.string()
      .min(2)
      .max(50)
      .optional()
      .allow('')
      .messages({
        'string.min': 'Last name must be at least 2 characters long',
        'string.max': 'Last name must not exceed 50 characters'
      }),
    
    bio: Joi.string()
      .max(500)
      .optional()
      .allow('')
      .messages({
        'string.max': 'Bio must not exceed 500 characters'
      })
  }),

  createPost: Joi.object({
    title: Joi.string()
      .min(5)
      .max(255)
      .required()
      .messages({
        'string.min': 'Title must be at least 5 characters long',
        'string.max': 'Title must not exceed 255 characters',
        'any.required': 'Title is required'
      }),
    
    content: Joi.string()
      .min(10)
      .required()
      .messages({
        'string.min': 'Content must be at least 10 characters long',
        'any.required': 'Content is required'
      }),
    
    excerpt: Joi.string()
      .max(500)
      .optional()
      .allow('')
      .messages({
        'string.max': 'Excerpt must not exceed 500 characters'
      }),
    
    status: Joi.string()
      .valid('draft', 'published')
      .optional()
      .default('published')
      .messages({
        'any.only': 'Status must be either draft or published'
      })
  }),

  createComment: Joi.object({
    content: Joi.string()
      .min(1)
      .max(1000)
      .required()
      .messages({
        'string.min': 'Comment cannot be empty',
        'string.max': 'Comment must not exceed 1000 characters',
        'any.required': 'Comment content is required'
      }),
    
    postId: Joi.number()
      .integer()
      .positive()
      .required()
      .messages({
        'number.base': 'Post ID must be a number',
        'number.integer': 'Post ID must be an integer',
        'number.positive': 'Post ID must be positive',
        'any.required': 'Post ID is required'
      }),
    
    parentId: Joi.number()
      .integer()
      .positive()
      .optional()
      .messages({
        'number.base': 'Parent ID must be a number',
        'number.integer': 'Parent ID must be an integer',
        'number.positive': 'Parent ID must be positive'
      })
  })
};
