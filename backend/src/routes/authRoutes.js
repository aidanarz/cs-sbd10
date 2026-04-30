const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth.controller');
const { userLoginValidation, validate } = require('../utils/validators');

// JWT Authentication endpoint
router.post('/login', userLoginValidation, validate, AuthController.login);


module.exports = router;