const { pool, callProcedure } = require('../../config/db');

module.exports = {
  getAll: async () => {
    try {
      const [rows] = await pool.query('SELECT * FROM branches WHERE is_delete = 0 OR is_delete IS NULL ORDER BY id ASC');
      return rows;
    } catch (err) {
      return callProcedure('GetBranches');
    }
  },

  getById: async (id) => {
    try {
      const [rows] = await pool.query('SELECT * FROM branches WHERE id = ? AND (is_delete = 0 OR is_delete IS NULL)', [id]);
      return rows[0] || null;
    } catch (err) {
      return callProcedure('GetBranchById', [id]);
    }
  },

  create: (data) =>
    callProcedure('CreateBranch', [
      data.code, data.name, data.city, data.phone, data.address
    ]),

  update: (id, data) =>
    callProcedure('UpdateBranch', [
      id, data.code, data.name, data.city, data.phone, data.address, data.status
    ]),

  remove: async (id) => {
    try {
      const [res] = await pool.query('UPDATE branches SET is_delete = 1 WHERE id = ?', [id]);
      return [{ affected: res.affectedRows }];
    } catch (err) {
      console.warn('[Branch.remove] soft delete error:', err.message);
      return callProcedure('DeleteBranch', [id]);
    }
  }
};
