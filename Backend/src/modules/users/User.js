const { callProcedure, pool } = require('../../config/db');

module.exports = {
  getAll: async () => {
    try {
      const [rows] = await pool.query(`
        SELECT u.id, u.username, u.full_name, u.email, u.phone, u.role_id, u.branch_id, u.status, u.is_delete,
               r.name AS role_name, b.name AS branch_name
        FROM users u
        LEFT JOIN roles r ON u.role_id = r.id
        LEFT JOIN branches b ON u.branch_id = b.id
        WHERE u.is_delete = 0 OR u.is_delete IS NULL
        ORDER BY u.id ASC
      `);
      return rows;
    } catch (err) {
      return callProcedure('GetUsers');
    }
  },

  getById: async (id) => {
    try {
      const [rows] = await pool.query(`
        SELECT u.id, u.username, u.full_name, u.email, u.phone, u.role_id, u.branch_id, u.status, u.is_delete,
               r.name AS role_name, b.name AS branch_name
        FROM users u
        LEFT JOIN roles r ON u.role_id = r.id
        LEFT JOIN branches b ON u.branch_id = b.id
        WHERE u.id = ? AND (u.is_delete = 0 OR u.is_delete IS NULL)
      `, [id]);
      return rows[0] || null;
    } catch (err) {
      return callProcedure('GetUserById', [id]);
    }
  },

  findByUsername: (username, password) =>
    callProcedure('Loginuser', [username, password]),

  create: (data) =>
    callProcedure('CreateUser', [
      data.username, data.full_name, data.email, data.phone,
      data.role_id, data.branch_id, data.password || data.password_hash || 'admin123'
    ]),

  update: async (id, data) => {
    const result = await callProcedure('UpdateUser', [
      id, data.username, data.full_name, data.email, data.phone,
      data.role_id, data.branch_id, data.status || 'Active'
    ]);
    if (data.password && String(data.password).trim() && !String(data.password).includes('•')) {
      await pool.query(
        'UPDATE users SET password_hash = SHA2(?, 256) WHERE id = ?',
        [String(data.password).trim(), id]
      );
    }
    return result;
  },

  remove: async (id) => {
    try {
      const [res] = await pool.query('UPDATE users SET is_delete = 1 WHERE id = ?', [id]);
      return [{ affected: res.affectedRows }];
    } catch (err) {
      console.warn('[User.remove] soft delete error:', err.message);
      return callProcedure('DeleteUser', [id]);
    }
  }
};
