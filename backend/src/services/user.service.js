const User = require('../models/user.model');
const { AppError } = require('../middleware/errorHandler');
const bcrypt = require('bcrypt');

class UserService {
  static async register({ name, username, email, phone, password }) {
    // Check if user already exists by email
    const existingUserByEmail = await User.findByEmail(email);
    if (existingUserByEmail) {
      throw new AppError('User with this email already exists', 400);
    }
    // Note: username uniqueness is enforced by database constraint

    // Hash password using bcrypt 
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const user = await User.create({
      name,
      username,
      email,
      phone,
      password: hashedPassword,
    });

    return user;
  }

  static async login(email, password) {
    console.log('Debug: Login attempt with email:', email);
    console.log('Debug: Login attempt with password:', password);

    const user = await User.findByEmail(email);
    console.log('Debug: User found in database:', user ? 'YES' : 'NO');

    if (!user) {
      console.log('Debug: User not found, throwing error');
      throw new AppError('Invalid email or password', 401);
    }

    console.log('Debug: User found with ID:', user.id);
    console.log('Debug: Stored password in DB:', user.password);
    console.log('Debug: Input password:', password);
    console.log('Debug: Password starts with $2b$:', user.password.startsWith('$2b$'));

    // Check if password is already hashed (starts with $2b$) or plain text
    let isPasswordValid;
    if (user.password.startsWith('$2b$')) {
      // Password is hashed, use bcrypt compare
      console.log('Debug: Using bcrypt compare for hashed password');
      isPasswordValid = await bcrypt.compare(password, user.password);
    } else {
      // Password is plain text (for development/testing only)
      console.log('Debug: Using plain text comparison');
      isPasswordValid = password === user.password;
      console.log('Warning: Using plain text password comparison (not secure for production)');
    }

    console.log('Debug: Password validation result:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('Debug: Password validation failed, throwing error');
      throw new AppError('Invalid email or password', 401);
    }

    console.log('Debug: Login successful, returning user data');
    // No JWT, just return user data
    return { user: { id: user.id, name: user.name, username: user.username, email: user.email, phone: user.phone, balance: user.balance } };
  }

  static async updateProfile(id, updateData) {
    // Hash password 
    if (updateData.password) {
      const saltRounds = 10;
      updateData.password = await bcrypt.hash(updateData.password, saltRounds);
    }

    const updatedUser = await User.update(id, updateData);
    if (!updatedUser) {
      throw new AppError('User not found', 404);
    }
    return updatedUser;
  }

  static async getUserById(id) {
    const user = await User.findById(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  }

  static async getTransactionHistory(userId) {
    // Use JOIN query to get transaction history with item details
    const transactions = await User.getTransactionHistoryWithJoin(userId);
    return transactions;
  }

  static async getTotalSpent(userId) {
    // Use SQL aggregate function (SUM) for total spent
    const total = await User.getTotalSpentWithAggregate(userId);
    return total;
  }

  static async getUserByEmail(email) {
    const result = await User.findByEmail(email);
    return result;
  }
}

module.exports = UserService;