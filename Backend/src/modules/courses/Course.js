const { pool, callProcedure } = require('../../config/db');

module.exports = {
  getAll: async () => {
    try {
      const [rows] = await pool.query(`
        SELECT c.*, d.name AS department_name
        FROM courses c
        LEFT JOIN departments d ON c.department_id = d.id
        WHERE c.is_delete = 0 OR c.is_delete IS NULL
        ORDER BY c.id ASC
      `);
      return rows;
    } catch (err) {
      return callProcedure('GetCourses');
    }
  },

  getById: async (id) => {
    try {
      const [rows] = await pool.query(`
        SELECT c.*, d.name AS department_name
        FROM courses c
        LEFT JOIN departments d ON c.department_id = d.id
        WHERE c.id = ? AND (c.is_delete = 0 OR c.is_delete IS NULL)
      `, [id]);
      return rows[0] || null;
    } catch (err) {
      return callProcedure('GetCourseById', [id]);
    }
  },

  create: (data) =>
    callProcedure('CreateCourse', [
      data.code, data.name, data.department_id, data.duration, data.fee
    ]),

  update: (id, data) =>
    callProcedure('UpdateCourse', [
      id, data.code, data.name, data.department_id, data.duration, data.fee, data.status
    ]),

  remove: async (id) => {
    try {
      const [res] = await pool.query('UPDATE courses SET is_delete = 1 WHERE id = ?', [id]);
      return [{ affected: res.affectedRows }];
    } catch (err) {
      console.warn('[Course.remove] soft delete error:', err.message);
      return callProcedure('DeleteCourse', [id]);
    }
  }
};
