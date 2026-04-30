const TransactionService = require('../services/transaction.service');
const { AppError } = require('../middleware/errorHandler');
const redis = require('../database/redis');

class TransactionController {
  static async createTransaction(req, res, next) {
    try {
      const { item_id, quantity, description } = req.body;
      // Use userId from JWT token for security
      const user_id = req.user.userId;

      const transaction = await TransactionService.createTransaction({ user_id, item_id, quantity, description });

      const streamMessageId = await redis.xadd(
        'transaction-logs',
        '*',
        'userId',
        String(transaction.user_id),
        'itemId',
        String(transaction.item_id),
        'total',
        String(transaction.total)
      );

      res.status(201).json({
        success: true,
        message: 'Transaction created successfully',
        payload: {
          ...transaction,
          stream_message_id: streamMessageId,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTransactionById(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      const transaction = await TransactionService.getTransactionById(id);

      if (transaction.user_id !== userId) {
        throw new AppError('You can only view your own transactions', 403);
      }

      res.status(200).json({
        success: true,
        message: 'Transaction retrieved successfully',
        payload: transaction,
      });
    } catch (error) {
      next(error);
    }
  }

  static async payTransaction(req, res, next) {
    try {
      const { id } = req.params;
      // Use userId from JWT token for security
      const user_id = req.user.userId;

      // Use database transaction for atomicity (BEGIN/COMMIT/ROLLBACK)
      const result = await TransactionService.payTransaction(id, user_id);
      res.status(200).json({
        success: true,
        message: 'Payment successful',
        payload: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteTransaction(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      // Check transaction ownership before deletion
      const transaction = await TransactionService.getTransactionById(id);
      if (transaction.user_id !== userId) {
        throw new AppError('You can only delete your own transactions', 403);
      }

      await TransactionService.deleteTransaction(id);
      res.status(200).json({
        success: true,
        message: 'Transaction deleted successfully',
        payload: null,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TransactionController;