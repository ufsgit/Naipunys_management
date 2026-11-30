const { pool, callProcedure } = require('../../config/db');

module.exports = {
  getAll: async (branchId) => {
    try {
      const [rows] = await pool.query(`
        SELECT a.*, b.name AS branch_name
        FROM accounts a
        LEFT JOIN branches b ON a.branch_id = b.id
        WHERE (a.is_delete = 0 OR a.is_delete IS NULL)
          AND (? IS NULL OR a.branch_id = ?)
        ORDER BY a.id ASC
      `, [branchId || null, branchId || null]);
      return rows;
    } catch (err) {
      return callProcedure('GetAccounts', [branchId]);
    }
  },

  getById: async (id) => {
    try {
      const [rows] = await pool.query(`
        SELECT a.*, b.name AS branch_name
        FROM accounts a
        LEFT JOIN branches b ON a.branch_id = b.id
        WHERE a.id = ? AND (a.is_delete = 0 OR a.is_delete IS NULL)
      `, [id]);
      return rows[0] || null;
    } catch (err) {
      return callProcedure('GetAccountById', [id]);
    }
  },

  create: (data) =>
    callProcedure('CreateAccount', [
      data.account_code, data.name, data.type, data.branch_id,
      data.opening_balance, data.current_balance
    ]),

  update: (id, data) =>
    callProcedure('UpdateAccount', [
      id, data.account_code, data.name, data.type, data.branch_id,
      data.opening_balance, data.current_balance, data.status
    ]),

  remove: async (id) => {
    try {
      const [res] = await pool.query('UPDATE accounts SET is_delete = 1 WHERE id = ?', [id]);
      return [{ affected: res.affectedRows }];
    } catch (err) {
      console.warn('[Account.remove] soft delete error:', err.message);
      return callProcedure('DeleteAccount', [id]);
    }
  },

  getBranchConfigs: (accountId) =>
    callProcedure('GetAccountBranchConfigs', [accountId])
};
