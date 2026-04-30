const UserService = require('../services/user.service');
const { AppError } = require('../middleware/errorHandler');
const redis = require('../database/redis');

class UserController {
  static async register(req, res, next) {
    try {
      const { name, username, email, phone, password } = req.body;
      const user = await UserService.register({ name, username, email, phone, password });
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        payload: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await UserService.login(email, password);
      res.status(200).json({
        success: true,
        message: 'Login successful',
        payload: result.user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const { id, name, username, email, phone, password, balance } = req.body;

      const existingUser = await UserService.getUserById(id);

      const updatedUser = await UserService.updateProfile(id, { name, username, email, phone, password, balance });

      const cacheKeysToDelete = [existingUser?.email, updatedUser?.email]
        .filter(Boolean)
        .map((userEmail) => `user:${userEmail}`);

      if (cacheKeysToDelete.length > 0) {
        await redis.del(...cacheKeysToDelete);
      }

      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        payload: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTransactionHistory(req, res, next) {
    try {
      // Use userId from JWT token for security
      const userId = req.user.userId;
      console.log('Debug: User ID from JWT token:', userId);
      console.log('Debug: JWT user object:', req.user);

      const history = await UserService.getTransactionHistory(userId);
      console.log('Debug: Transaction history result:', history);
      console.log('Debug: Number of transactions found:', history.length);

      res.status(200).json({
        success: true,
        message: 'Transaction history retrieved',
        payload: history,
      });
    } catch (error) {
      console.log('Debug: Error in getTransactionHistory:', error);
      next(error);
    }
  }

  static async getTotalSpent(req, res, next) {
    try {
      // Use userId from JWT token for security
      const userId = req.user.userId;
      const totalSpent = await UserService.getTotalSpent(userId);
      res.status(200).json({
        success: true,
        message: 'Total spent retrieved',
        payload: { total_spent: totalSpent },
      });
    } catch (error) {
      next(error);
    }
  }

    static async getUserByEmail (req, res, next) {
    try {
      const { email }  = req.params;
      const cacheKey = `user:${email}`;
      const cacheData = await redis.get(cacheKey);

      if (cacheData) {
        return res.status(200).json({
          success: true,
          message: 'Email retrieved successfully',
          payload: JSON.parse(cacheData),
        });
      }
      
      const user = await UserService.getUserByEmail(email);

      await redis.set(cacheKey, JSON.stringify(user), 'EX', 60);
      
      res.status(200).json({
        success: true,
        message: 'cache miss',
        payload: user,
      });
      
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;