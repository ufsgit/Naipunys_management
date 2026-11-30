const Report = require('./Report');

const getFeePending = async (branchId, status, from, to) => Report.getFeePending(branchId || null, status || null, from || null, to || null);

const getFeeReceipt = async (fromDate, toDate) => Report.getFeeReceipt(fromDate, toDate);

const getBranchAccountReport = async (fromDate, toDate, branchId) =>
  Report.getBranchAccountReport(fromDate, toDate, branchId || null);

module.exports = { getFeePending, getFeeReceipt, getBranchAccountReport };
