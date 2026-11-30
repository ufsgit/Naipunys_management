const { pool, callProcedure } = require('../../config/db');

module.exports = {
  getByType: async (type) => {
    try {
      const [rows] = await pool.query(
        'SELECT * FROM settings WHERE type = ? AND (is_delete = 0 OR is_delete IS NULL) ORDER BY sort_order ASC, id ASC',
        [type]
      );
      return rows;
    } catch (err) {
      return callProcedure('GetSettingsByType', [type]);
    }
  },

  create: (data) =>
    callProcedure('CreateSetting', [data.type, data.code, data.name, data.sort_order]),

  update: (id, data) =>
    callProcedure('UpdateSetting', [id, data.name, data.sort_order, data.status]),

  remove: async (id) => {
    try {
      const [res] = await pool.query('UPDATE settings SET is_delete = 1 WHERE id = ?', [id]);
      return [{ affected: res.affectedRows }];
    } catch (err) {
      console.warn('[Setting.remove] soft delete error:', err.message);
      return callProcedure('DeleteSetting', [id]);
    }
  }
};
