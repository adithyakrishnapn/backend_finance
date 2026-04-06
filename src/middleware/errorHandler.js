const ApiError = require("../utils/ApiError");

module.exports = function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";
  const details = err.details || null;

  if (res.headersSent) {
    return next(err);
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource identifier",
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Duplicate resource detected",
      details: err.keyValue,
    });
  }

  if (err instanceof ApiError) {
    return res.status(statusCode).json({
      success: false,
      message,
      details,
    });
  }

  return res.status(statusCode).json({
    success: false,
    message,
    details,
  });
};
