const { pool, callProcedure } = require('../../config/db');

module.exports = {
  getAll: async () => {
    try {
      const [rows] = await pool.query('SELECT * FROM departments WHERE is_delete = 0 OR is_delete IS NULL ORDER BY id ASC');
      return rows;
    } catch (err) {
      return callProcedure('GetDepartments');
    }
  },

  getById: async (id) => {
    try {
      const [rows] = await pool.query('SELECT * FROM departments WHERE id = ? AND (is_delete = 0 OR is_delete IS NULL)', [id]);
      return rows[0] || null;
    } catch (err) {
      return callProcedure('GetDepartmentById', [id]);
    }
  },

  create: (data) =>
    callProcedure('CreateDepartment', [
      data.code, data.name, data.head_of_department_id
    ]),

  update: (id, data) =>
    callProcedure('UpdateDepartment', [
      id, data.code, data.name, data.head_of_department_id, data.status
    ]),

  remove: async (id) => {
    try {
      const [res] = await pool.query('UPDATE departments SET is_delete = 1 WHERE id = ?', [id]);
      return [{ affected: res.affectedRows }];
    } catch (err) {
      console.warn('[Department.remove] soft delete error:', err.message);
      return callProcedure('DeleteDepartment', [id]);
    }
  }
};
