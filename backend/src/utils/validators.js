const { body, param, query } = require('express-validator');

// Regex patterns for validation
const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=\[\]{};':"\\|,.<>\/?]).{10,}$/;
const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
const phoneRegex = /^\+?[\d][\d\s\-]{7,}$/;

// Validation rules
const userRegistrationValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 100 }).withMessage('Name must be at most 100 characters'),
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3, max: 20 }).withMessage('Username must be between 3 and 20 characters')
    .matches(usernameRegex).withMessage('Username must contain only letters, numbers, and underscores'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .matches(emailRegex).withMessage('Invalid email format'),
  body('phone')
    .optional()
    .trim()
    .matches(phoneRegex).withMessage('Invalid phone number format. Use international format (e.g., +1234567890)'),
  body('password')
    .trim()
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 10 }).withMessage('Password must be at least 10 characters')
    .matches(passwordRegex).withMessage('Password must contain at least one uppercase letter, one lowercase letter, one digit, and one special character'),
];

const userLoginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .matches(emailRegex).withMessage('Invalid email format'),
  body('password')
    .trim()
    .notEmpty().withMessage('Password is required'),
];

const userUpdateValidation = [
  body('id')
    .notEmpty().withMessage('User ID is required')
    .isInt({ min: 1 }).withMessage('User ID must be a positive integer')
    .toInt(),
  body('name')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Name must be at most 100 characters'),
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 20 }).withMessage('Username must be between 3 and 20 characters')
    .matches(usernameRegex).withMessage('Username must contain only letters, numbers, and underscores'),
  body('email')
    .optional()
    .trim()
    .matches(emailRegex).withMessage('Invalid email format'),
  body('phone')
    .optional()
    .trim()
    .matches(phoneRegex).withMessage('Invalid phone number format. Use international format (e.g., +1234567890)'),
  body('password')
    .optional()
    .trim()
    .isLength({ min: 10 }).withMessage('Password must be at least 10 characters')
    .matches(passwordRegex).withMessage('Password must contain at least one uppercase letter, one lowercase letter, one digit, and one special character'),
  body('balance')
    .optional()
    .isInt({ min: 0 }).withMessage('Balance must be a non-negative integer')
    .toInt(),
];

const transactionCreationValidation = [
  body('item_id')
    .notEmpty().withMessage('Item ID is required')
    .isInt({ min: 1 }).withMessage('Item ID must be a positive integer')
    .toInt(),
  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isInt({ min: 1, max: 10000 }).withMessage('Quantity must be a positive integer between 1 and 10000')
    .toInt(),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description must be at most 500 characters'),
];

const transactionIdValidation = [
  param('id')
    .notEmpty().withMessage('Transaction ID is required')
    .isInt({ min: 1 }).withMessage('Transaction ID must be a positive integer')
    .toInt(),
];

const transactionPaymentValidation = [
  param('id')
    .notEmpty().withMessage('Transaction ID is required')
    .isInt({ min: 1 }).withMessage('Transaction ID must be a positive integer')
    .toInt(),
  // user_id now comes from JWT token, not request body
];

const userIdQueryValidation = [
  query('user_id')
    .notEmpty().withMessage('User ID is required')
    .isInt({ min: 1 }).withMessage('User ID must be a positive integer')
    .toInt(),
];

const validate = (req, res, next) => {
  const errors = require('express-validator').validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map(err => err.msg);
    return res.status(400).json({
      success: false,
      message: messages.join('. '),
      payload: null,
    });
  }
  next();
};

module.exports = {
  // Regex patterns
  emailRegex,
  passwordRegex,
  usernameRegex,
  phoneRegex,
  // Validation rules
  userRegistrationValidation,
  userLoginValidation,
  userUpdateValidation,
  userIdQueryValidation,
  transactionCreationValidation,
  transactionIdValidation,
  transactionPaymentValidation,
  validate,
};