const { pool, callProcedure } = require('../../config/db');

module.exports = {
  getAll: async (branchId, limit, offset) => {
    try {
      let sql = `
        SELECT r.*, s.name AS student_name, a.name AS to_account_name, b.name AS branch_name
        FROM receipts r
        LEFT JOIN students s ON r.student_id = s.id
        LEFT JOIN accounts a ON r.to_account_id = a.id
        LEFT JOIN branches b ON r.branch_id = b.id
        WHERE (r.is_delete = 0 OR r.is_delete IS NULL)
      `;
      const params = [];
      if (branchId) {
        sql += ` AND r.branch_id = ?`;
        params.push(branchId);
      }
      sql += ` ORDER BY r.receipt_date DESC, r.id DESC`;
      if (limit) {
        sql += ` LIMIT ? OFFSET ?`;
        params.push(Number(limit) || 1000, Number(offset) || 0);
      }
      const [rows] = await pool.query(sql, params);
      return rows;
    } catch (err) {
      return callProcedure('GetReceipts', [branchId, limit, offset]);
    }
  },

  getById: async (id) => {
    try {
      const [rows] = await pool.query(`
        SELECT r.*, s.name AS student_name, a.name AS to_account_name, b.name AS branch_name
        FROM receipts r
        LEFT JOIN students s ON r.student_id = s.id
        LEFT JOIN accounts a ON r.to_account_id = a.id
        LEFT JOIN branches b ON r.branch_id = b.id
        WHERE r.id = ? AND (r.is_delete = 0 OR r.is_delete IS NULL)
      `, [id]);
      return rows[0] || null;
    } catch (err) {
      return callProcedure('GetReceiptById', [id]);
    }
  },

  create: (data) =>
    callProcedure('CreateReceipt', [
      data.receipt_no, data.receipt_date, data.received_from, data.student_id,
      data.course, data.branch_id, data.amount, data.voucher_no, data.details,
      data.to_account_id, data.payment_mode, data.reference_no, data.remark
    ]),

  update: (id, data) =>
    callProcedure('UpdateReceipt', [
      id, data.receipt_date || null, data.received_from || '', data.student_id || null,
      data.course || '', data.branch_id || null, data.amount || 0,
      data.voucher_no || '', data.details || '', data.to_account_id || null
    ]),

  remove: async (id) => {
    try {
      const [res] = await pool.query('UPDATE receipts SET is_delete = 1 WHERE id = ?', [id]);
      return [{ affected: res.affectedRows }];
    } catch (err) {
      console.warn('[Receipt.remove] soft delete error:', err.message);
      return callProcedure('DeleteReceipt', [id]);
    }
  }
};
