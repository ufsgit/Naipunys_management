const { pool, callProcedure } = require('../../config/db');

module.exports = {
  getAll: async () => {
    try {
      const [rows] = await pool.query('SELECT * FROM roles WHERE is_delete = 0 OR is_delete IS NULL ORDER BY id ASC');
      return rows;
    } catch (err) {
      return callProcedure('GetRoles');
    }
  },

  create: (data) =>
    callProcedure('CreateRole', [data.name, data.role_under || data.under || data.description || '']),

  update: (id, data) =>
    callProcedure('UpdateRole', [id, data.name, data.role_under || data.under || data.description || '', data.status || 'Active']),

  remove: async (id) => {
    try {
      const [res] = await pool.query('UPDATE roles SET is_delete = 1 WHERE id = ?', [id]);
      return [{ affected: res.affectedRows }];
    } catch (err) {
      console.warn('[Role.remove] soft delete error:', err.message);
      return callProcedure('DeleteRole', [id]);
    }
  }
};
