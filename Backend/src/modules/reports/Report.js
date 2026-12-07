const { pool, callProcedure } = require('../../config/db');

module.exports = {
  getFeePending: async (branchId, status, fromDate, toDate) => {
    try {
      let query = `
        SELECT s.id, s.name, s.phone, s.branch_id, b.name AS branch_name, s.status, s.admission_date,
          GREATEST(0, s.fees_total - COALESCE(
            (SELECT SUM(r.amount) FROM receipts r WHERE (r.is_delete = 0 OR r.is_delete IS NULL) AND (r.student_id = s.id OR (r.student_id IS NULL AND LOWER(r.received_from) = LOWER(s.name)))),
            s.fees_paid,
            0
          )) AS balance_amount
        FROM students s
        LEFT JOIN branches b ON s.branch_id = b.id
        WHERE (s.is_delete = 0 OR s.is_delete IS NULL)
          AND (? IS NULL OR s.branch_id = ?)
      `;
      const params = [branchId || null, branchId || null];
      if (status && status !== 'All' && status !== 'undefined' && status !== 'null') {
        query += ` AND LOWER(s.status) = LOWER(?)`;
        params.push(status);
      }
      if (fromDate && fromDate !== 'undefined' && fromDate !== 'null' && fromDate !== toDate) {
        query += ` AND s.admission_date >= ?`;
        params.push(fromDate);
      }
      if (toDate && toDate !== 'undefined' && toDate !== 'null') {
        query += ` AND s.admission_date <= ?`;
        params.push(toDate);
      }
      query += ` HAVING balance_amount > 0 ORDER BY s.name`;
      const [rows] = await pool.query(query, params);
      return rows;
    } catch (e) {
      return callProcedure('GetFeePendingReport', [branchId]);
    }
  },

  getFeeReceipt: (fromDate, toDate) =>
    callProcedure('GetFeeReceiptReport', [fromDate, toDate]),

  getBranchAccountReport: async (fromDate, toDate, branchId) => {
    // 1. Calculate Opening Balance prior to fromDate
    let openingBalance = 0;
    if (fromDate) {
      let obRSql = `SELECT COALESCE(SUM(amount), 0) AS total FROM receipts WHERE (is_delete = 0 OR is_delete IS NULL) AND receipt_date < ?`;
      const obRParams = [fromDate];
      if (branchId) {
        obRSql += ` AND branch_id = ?`;
        obRParams.push(branchId);
      }
      const [rRows] = await pool.query(obRSql, obRParams);

      let obPSql = `SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE (is_delete = 0 OR is_delete IS NULL) AND payment_date < ?`;
      const obPParams = [fromDate];
      if (branchId) {
        obPSql += ` AND branch_id = ?`;
        obPParams.push(branchId);
      }
      const [pRows] = await pool.query(obPSql, obPParams);

      const priorReceipts = Number(rRows[0]?.total || 0);
      const priorPayments = Number(pRows[0]?.total || 0);
      openingBalance = priorReceipts - priorPayments;
    }

    // 2. Fetch period transactions
    let sql = `
      SELECT
        p.payment_date AS date,
        p.paid_to AS details,
        p.voucher_no AS voucherNumber,
        p.amount AS payment,
        0.00 AS receipt,
        COALESCE(p.remarks, p.category, '') AS description,
        p.branch_id,
        b.name AS branch_name
      FROM payments p
      LEFT JOIN branches b ON p.branch_id = b.id
      WHERE (p.is_delete = 0 OR p.is_delete IS NULL)
    `;
    const params1 = [];
    if (fromDate) {
      sql += ` AND p.payment_date >= ?`;
      params1.push(fromDate);
    }
    if (toDate) {
      sql += ` AND p.payment_date <= ?`;
      params1.push(toDate);
    }
    if (branchId) {
      sql += ` AND p.branch_id = ?`;
      params1.push(branchId);
    }

    sql += `
      UNION ALL
      SELECT
        r.receipt_date AS date,
        COALESCE(s.name, r.received_from, 'Student Fee') AS details,
        COALESCE(r.voucher_no, r.receipt_no, '') AS voucherNumber,
        0.00 AS payment,
        r.amount AS receipt,
        COALESCE(r.details, r.remark, '') AS description,
        r.branch_id,
        b.name AS branch_name
      FROM receipts r
      LEFT JOIN students s ON r.student_id = s.id
      LEFT JOIN branches b ON r.branch_id = b.id
      WHERE (r.is_delete = 0 OR r.is_delete IS NULL)
    `;
    const params2 = [];
    if (fromDate) {
      sql += ` AND r.receipt_date >= ?`;
      params2.push(fromDate);
    }
    if (toDate) {
      sql += ` AND r.receipt_date <= ?`;
      params2.push(toDate);
    }
    if (branchId) {
      sql += ` AND r.branch_id = ?`;
      params2.push(branchId);
    }

    sql += ` ORDER BY date ASC, voucherNumber ASC`;

    const [rows] = await pool.query(sql, [...params1, ...params2]);

    const totalReceipt = rows.reduce((sum, r) => sum + (Number(r.receipt) || 0), 0);
    const totalPayment = rows.reduce((sum, r) => sum + (Number(r.payment) || 0), 0);
    const closingBalance = openingBalance + totalReceipt - totalPayment;

    return {
      openingBalance,
      totalReceipt,
      totalPayment,
      closingBalance,
      rows
    };
  },

  getLoginReport: async () => {
    const [rows] = await pool.query(`
      SELECT
        DATE_FORMAT(lh.login_at, '%Y-%m-%d') AS date,
        DATE_FORMAT(lh.login_at, '%h:%i %p') AS time,
        lh.username AS user,
        COALESCE(NULLIF(lh.branch_name, 'All'), b.name, 'All') AS branch
      FROM login_history lh
      LEFT JOIN users u ON lh.username = u.username
      LEFT JOIN branches b ON u.branch_id = b.id
      ORDER BY lh.login_at DESC
      LIMIT 500
    `);
    return rows;
  }
};
