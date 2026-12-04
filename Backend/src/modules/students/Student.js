const { pool, callProcedure } = require('../../config/db');

module.exports = {
  getAll: async (branchId, status, limit = 100, offset = 0) => {
    try {
      const query = `
        SELECT s.*, 
               c.name AS course_name, 
               b.name AS branch_name, 
               d.name AS department_name,
               ru.username AS registered_by_username,
               ru.full_name AS registered_by_name,
               (SELECT f.next_followup_date FROM follow_ups f WHERE f.student_id = s.id ORDER BY f.id DESC LIMIT 1) AS next_followup_date,
               (SELECT f.remarks FROM follow_ups f WHERE f.student_id = s.id ORDER BY f.id DESC LIMIT 1) AS latest_followup_remark,
               (SELECT f.status FROM follow_ups f WHERE f.student_id = s.id ORDER BY f.id DESC LIMIT 1) AS latest_followup_status,
               (SELECT u.username FROM follow_ups f LEFT JOIN users u ON f.assigned_to_id = u.id WHERE f.student_id = s.id ORDER BY f.id DESC LIMIT 1) AS assigned_to_name
        FROM students s
        LEFT JOIN courses c ON s.course_id = c.id
        LEFT JOIN branches b ON s.branch_id = b.id
        LEFT JOIN departments d ON s.department_id = d.id
        LEFT JOIN users ru ON s.registered_by = ru.id
        WHERE (s.is_delete = 0 OR s.is_delete IS NULL)
          AND (? IS NULL OR s.branch_id = ?)
          AND (? IS NULL OR s.status = ?)
        ORDER BY s.created_at DESC
        LIMIT ? OFFSET ?
      `;
      const [rows] = await pool.query(query, [
        branchId || null, branchId || null,
        status || null, status || null,
        Number(limit) || 100, Number(offset) || 0
      ]);
      return rows;
    } catch (e) {
      return callProcedure('GetStudents', [branchId, status, limit, offset]);
    }
  },

  getById: async (id) => {
    try {
      const query = `
        SELECT s.*, 
               c.name AS course_name, 
               b.name AS branch_name, 
               d.name AS department_name,
               ru.username AS registered_by_username,
               ru.full_name AS registered_by_name,
               (SELECT f.next_followup_date FROM follow_ups f WHERE f.student_id = s.id ORDER BY f.id DESC LIMIT 1) AS next_followup_date,
               (SELECT f.remarks FROM follow_ups f WHERE f.student_id = s.id ORDER BY f.id DESC LIMIT 1) AS latest_followup_remark,
               (SELECT f.status FROM follow_ups f WHERE f.student_id = s.id ORDER BY f.id DESC LIMIT 1) AS latest_followup_status,
               (SELECT u.username FROM follow_ups f LEFT JOIN users u ON f.assigned_to_id = u.id WHERE f.student_id = s.id ORDER BY f.id DESC LIMIT 1) AS assigned_to_name
        FROM students s
        LEFT JOIN courses c ON s.course_id = c.id
        LEFT JOIN branches b ON s.branch_id = b.id
        LEFT JOIN departments d ON s.department_id = d.id
        LEFT JOIN users ru ON s.registered_by = ru.id
        WHERE s.id = ? AND (s.is_delete = 0 OR s.is_delete IS NULL)
      `;
      const [rows] = await pool.query(query, [id]);
      return rows;
    } catch (e) {
      return callProcedure('GetStudentById', [id]);
    }
  },

  create: async (data) => {
    const result = await callProcedure('CreateStudent', [
      data.student_code, data.name, data.phone, data.email,
      data.parents_mobile, data.whatsapp, data.address, data.facebook,
      data.alt_email, data.enquiry_source, data.enquiry_type, data.course_id,
      data.branch_id, data.department_id, data.batch, data.admission_date,
      data.fees_total, data.fees_paid, data.status
    ]);
    const newId = Array.isArray(result)
      ? (result[0]?.id || result[0]?.[0]?.id || result[0]?.insertId)
      : (result?.id || result?.insertId);
    if (data.note) {
      try {
        if (newId) {
          await pool.query('UPDATE students SET note = ? WHERE id = ?', [data.note, newId]);
        } else if (data.student_code) {
          await pool.query('UPDATE students SET note = ? WHERE student_code = ?', [data.note, data.student_code]);
        }
      } catch (e) {
        console.warn('[Student.create] note column update skipped:', e.message);
      }
    }
    return result;
  },

  update: async (id, data) => {
    if (data.note !== undefined) {
      try {
        await pool.query('UPDATE students SET note = ? WHERE id = ?', [data.note, id]);
      } catch (e) {
        console.warn('[Student.update] note column update skipped:', e.message);
      }
    }
    if (data.is_registered !== undefined) {
      const regDate = data.is_registered ? (data.registered_date ? new Date(data.registered_date) : new Date()) : null;
      await pool.query(
        'UPDATE students SET is_registered = ?, registered_by = ?, registered_date = ? WHERE id = ?',
        [
          data.is_registered ? 1 : 0,
          data.is_registered ? (data.registered_by || 'admin') : null,
          regDate,
          id
        ]
      );
    }
    return callProcedure('UpdateStudent', [
      id, data.name, data.phone, data.email, data.course_id, data.branch_id,
      data.department_id, data.fees_total, data.fees_paid, data.status
    ]);
  },

  formatDateTime: (val) => {
    if (!val) return null;
    const d = new Date(val);
    if (isNaN(d.getTime())) return null;
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  },

  updateRegistration: async (id, isRegistered, registeredBy, registeredDate) => {
    const pad = (n) => String(n).padStart(2, '0');
    const d = registeredDate ? new Date(registeredDate) : new Date();
    const regDate = isRegistered
      ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
      : null;

    let regByUserId = null;
    let regByName = null;
    if (isRegistered) {
      const numUserId = Number(registeredBy);
      if (!isNaN(numUserId) && numUserId > 0) {
        regByUserId = numUserId;
        const [uRows] = await pool.query('SELECT username, full_name FROM users WHERE id = ?', [numUserId]);
        regByName = uRows[0]?.full_name || uRows[0]?.username || 'Administrator';
      } else if (typeof registeredBy === 'string' && registeredBy.trim()) {
        const [uRows] = await pool.query('SELECT id, username, full_name FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(full_name) = LOWER(?) LIMIT 1', [registeredBy.trim(), registeredBy.trim()]);
        regByUserId = uRows[0]?.id || 1;
        regByName = uRows[0]?.full_name || uRows[0]?.username || registeredBy.trim();
      } else {
        regByUserId = 1;
        regByName = 'Administrator';
      }
    }

    const query = `
      UPDATE students 
      SET is_registered = ?, 
          registered_by = ?, 
          registered_by_name = ?,
          registered_date = ? 
      WHERE id = ?
    `;
    const [result] = await pool.query(query, [
      isRegistered ? 1 : 0,
      regByUserId,
      regByName,
      regDate,
      id
    ]);
    return result;
  },

  updateRegistrationByName: async (name, isRegistered, registeredBy, registeredDate) => {
    const pad = (n) => String(n).padStart(2, '0');
    const d = registeredDate ? new Date(registeredDate) : new Date();
    const regDate = isRegistered
      ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
      : null;

    let regByUserId = null;
    let regByName = null;
    if (isRegistered) {
      const numUserId = Number(registeredBy);
      if (!isNaN(numUserId) && numUserId > 0) {
        regByUserId = numUserId;
        const [uRows] = await pool.query('SELECT username, full_name FROM users WHERE id = ?', [numUserId]);
        regByName = uRows[0]?.full_name || uRows[0]?.username || 'Administrator';
      } else if (typeof registeredBy === 'string' && registeredBy.trim()) {
        const [uRows] = await pool.query('SELECT id, username, full_name FROM users WHERE LOWER(username) = LOWER(?) OR LOWER(full_name) = LOWER(?) LIMIT 1', [registeredBy.trim(), registeredBy.trim()]);
        regByUserId = uRows[0]?.id || 1;
        regByName = uRows[0]?.full_name || uRows[0]?.username || registeredBy.trim();
      } else {
        regByUserId = 1;
        regByName = 'Administrator';
      }
    }

    const query = `
      UPDATE students 
      SET is_registered = ?, 
          registered_by = ?, 
          registered_by_name = ?,
          registered_date = ? 
      WHERE LOWER(name) = LOWER(?)
    `;
    const [result] = await pool.query(query, [
      isRegistered ? 1 : 0,
      regByUserId,
      regByName,
      regDate,
      name
    ]);
    return result;
  },

  remove: async (idOrName) => {
    try {
      const numId = Number(idOrName);
      if (!isNaN(numId) && numId > 0) {
        const [res] = await pool.query('UPDATE students SET is_delete = 1 WHERE id = ?', [numId]);
        return [{ affected: res.affectedRows }];
      } else {
        const [res] = await pool.query('UPDATE students SET is_delete = 1 WHERE LOWER(name) = LOWER(?)', [idOrName]);
        return [{ affected: res.affectedRows }];
      }
    } catch (err) {
      console.warn('[Student.remove] soft delete error:', err.message);
      return callProcedure('DeleteStudent', [idOrName]);
    }
  }
};

