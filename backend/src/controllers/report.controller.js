const db = require('../config/database');

class ReportController {
  static async getTopUsers(req, res, next) {
    try {
      // GET /reports/top-users?limit=10
      // Query: ranking pengguna berdasarkan total pengeluaran (gunakan window function RANK())
      const limit = parseInt(req.query.limit) || 10;

      const query = `
        WITH user_spending AS (
          SELECT
            u.id,
            u.name,
            u.username,
            u.email,
            COALESCE(SUM(t.total), 0) as total_spent
          FROM users u
          LEFT JOIN transactions t ON u.id = t.user_id AND t.status = 'paid'
          GROUP BY u.id, u.name, u.username, u.email
        )
        SELECT
          id,
          name,
          username,
          email,
          total_spent,
          RANK() OVER (ORDER BY total_spent DESC) as rank
        FROM user_spending
        ORDER BY total_spent DESC, name ASC
        LIMIT $1
      `;

      const result = await db.query(query, [limit]);

      res.status(200).json({
        success: true,
        message: `Top ${result.rows.length} users by spending retrieved successfully`,
        payload: {
          users: result.rows,
          limit: limit,
          total_records: result.rows.length
        }
      });
    } catch (error) {
      console.error('Error in getTopUsers:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error while retrieving top users',
        payload: null
      });
    }
  }

  static async getItemsSold(req, res, next) {
    try {
      // GET /reports/items-sold
      // Query: total quantity terjual dan total pendapatan per item (gunakan JOIN dan SUM)
      const query = `
        SELECT
          i.id,
          i.name,
          i.price,
          i.stock,
          COALESCE(SUM(t.quantity), 0) as total_quantity_sold,
          COALESCE(SUM(t.total), 0) as total_revenue,
          COUNT(t.id) as total_transactions
        FROM items i
        LEFT JOIN transactions t ON i.id = t.item_id AND t.status = 'paid'
        GROUP BY i.id, i.name, i.price, i.stock
        ORDER BY total_revenue DESC, total_quantity_sold DESC, i.name ASC
      `;

      const result = await db.query(query);

      // Calculate summary statistics
      const totalRevenue = result.rows.reduce((sum, item) => sum + parseInt(item.total_revenue), 0);
      const totalQuantitySold = result.rows.reduce((sum, item) => sum + parseInt(item.total_quantity_sold), 0);

      res.status(200).json({
        success: true,
        message: 'Items sold report retrieved successfully',
        payload: {
          items: result.rows,
          summary: {
            total_items: result.rows.length,
            total_revenue: totalRevenue,
            total_quantity_sold: totalQuantitySold
          }
        }
      });
    } catch (error) {
      console.error('Error in getItemsSold:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error while retrieving items sold report',
        payload: null
      });
    }
  }

  static async getMonthlySales(req, res, next) {
    try {
      // GET /reports/monthly-sales?year=2026
      // Query: ringkasan penjualan bulanan (gunakan date_trunc dan GROUP BY)
      const year = parseInt(req.query.year) || new Date().getFullYear();

      const query = `
        WITH monthly_sales AS (
          SELECT
            DATE_TRUNC('month', t.created_at) as month,
            COUNT(t.id) as total_transactions,
            COALESCE(SUM(t.quantity), 0) as total_quantity,
            COALESCE(SUM(t.total), 0) as total_revenue
          FROM transactions t
          WHERE EXTRACT(YEAR FROM t.created_at) = $1
            AND t.status = 'paid'
          GROUP BY DATE_TRUNC('month', t.created_at)
        ),
        all_months AS (
          SELECT
            generate_series(
              DATE_TRUNC('month', ($1 || '-01-01')::date),
              DATE_TRUNC('month', ($1 || '-12-01')::date),
              '1 month'::interval
            ) as month
        )
        SELECT
          am.month,
          TO_CHAR(am.month, 'Month YYYY') as month_name,
          EXTRACT(MONTH FROM am.month) as month_number,
          COALESCE(ms.total_transactions, 0) as total_transactions,
          COALESCE(ms.total_quantity, 0) as total_quantity,
          COALESCE(ms.total_revenue, 0) as total_revenue
        FROM all_months am
        LEFT JOIN monthly_sales ms ON am.month = ms.month
        ORDER BY am.month
      `;

      const result = await db.query(query, [year]);

      // Calculate summary statistics
      const totalTransactions = result.rows.reduce((sum, month) => sum + parseInt(month.total_transactions), 0);
      const totalQuantity = result.rows.reduce((sum, month) => sum + parseInt(month.total_quantity), 0);
      const totalRevenue = result.rows.reduce((sum, month) => sum + parseInt(month.total_revenue), 0);
      const monthsWithSales = result.rows.filter(month => month.total_transactions > 0).length;

      res.status(200).json({
        success: true,
        message: `Monthly sales report for ${year} retrieved successfully`,
        payload: {
          year: year,
          monthly_data: result.rows,
          summary: {
            total_transactions: totalTransactions,
            total_quantity: totalQuantity,
            total_revenue: totalRevenue,
            months_with_sales: monthsWithSales,
            avg_monthly_revenue: monthsWithSales > 0 ? Math.round(totalRevenue / 12) : 0
          }
        }
      });
    } catch (error) {
      console.error('Error in getMonthlySales:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error while retrieving monthly sales report',
        payload: null
      });
    }
  }
}

module.exports = ReportController;