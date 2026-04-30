const UserService = require('../services/user.service');
const jwt = require('jsonwebtoken');
const { AppError } = require('../middleware/errorHandler');

class AuthController {
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        throw new AppError('Email and password are required', 400);
      }

      // Use existing UserService.login for authentication
      const result = await UserService.login(email, password);
      const user = result.user;

      // Generate JWT token
      const tokenPayload = {
        userId: user.id,
        email: user.email,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
      };

      const token = jwt.sign(tokenPayload, process.env.JWT_SECRET);

      // Return response in the requested format
      res.status(200).json({
        success: true,
        message: 'Login successful',
        payload: {
          token: token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            balance: user.balance
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;