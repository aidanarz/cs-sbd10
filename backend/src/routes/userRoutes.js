const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller');
const { authenticateToken } = require('../middleware/authMiddleware');
const { userRegistrationValidation, userLoginValidation, userUpdateValidation, userIdQueryValidation, validate } = require('../utils/validators');

// Public routes
router.post('/register', userRegistrationValidation, validate, UserController.register);
router.post('/login', userLoginValidation, validate, UserController.login);

// Protected routes (require JWT authentication)
router.put('/update', authenticateToken, userUpdateValidation, validate, UserController.updateProfile);
router.get('/history', authenticateToken, UserController.getTransactionHistory);
router.get('/total-spent', authenticateToken, UserController.getTotalSpent);
router.get('/:email', authenticateToken, UserController.getUserByEmail);
module.exports = router;