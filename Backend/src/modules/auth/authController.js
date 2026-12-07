const authService = require('./authService');
const { success, error } = require('../../utils/responseHelper');
const { pool } = require('../../config/db');

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const result = await authService.login(username, password);

    if (!result.valid) {
      return error(res, 'Incorrect password or username', 401);
    }

    try {
      const u = result.user || {};
      let branchName = u.branch_name || u.branch || '';
      if (!branchName) {
        const [bRows] = await pool.query(
          'SELECT b.name FROM users usr LEFT JOIN branches b ON usr.branch_id = b.id WHERE usr.username = ? LIMIT 1',
          [u.username || username || '']
        );
        branchName = bRows[0]?.name || '';
      }
      await pool.query(
        'INSERT INTO login_history (user_id, username, branch_name) VALUES (?, ?, ?)',
        [u.id || null, u.username || username || '', branchName || 'All']
      );
    } catch (logErr) {
      console.warn('[authController.login] login_history insert skipped:', logErr.message);
    }

    return success(res, result, 'Login successful');
  } catch (err) {
    next(err);
  }
};

const me = (req, res) => {
  return success(res, req.user, 'Current user');
};

const logout = (req, res) => {
  // JWT is stateless; client discards the token.
  return success(res, null, 'Logged out');
};

module.exports = { login, me, logout };
