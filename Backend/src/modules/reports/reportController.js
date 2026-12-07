const reportService = require('./reportService');
const { success, error } = require('../../utils/responseHelper');

const getFeePending = async (req, res, next) => {
  try {
    let { branch_id, branchId, status, from, to } = req.query;
    const clean = (v) => (!v || v === 'undefined' || v === 'null' || v === 'All' || v === 'all' ? null : v);
    branch_id = clean(branch_id || branchId);
    status = clean(status);
    from = clean(from);
    to = clean(to);
    return success(res, await reportService.getFeePending(branch_id, status, from, to), 'Fee pending report');
  } catch (err) { next(err); }
};

const getFeeReceipt = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) return error(res, 'from and to dates are required', 400);
    return success(res, await reportService.getFeeReceipt(from, to), 'Fee receipt report');
  } catch (err) { next(err); }
};

const getBranchAccountReport = async (req, res, next) => {
  try {
    const { from, to, branch_id } = req.query;
    return success(res, await reportService.getBranchAccountReport(from, to, branch_id), 'Branch account report');
  } catch (err) { next(err); }
};

const getLoginReport = async (req, res, next) => {
  try {
    return success(res, await reportService.getLoginReport(), 'Login report');
  } catch (err) { next(err); }
};

module.exports = { getFeePending, getFeeReceipt, getBranchAccountReport, getLoginReport };
