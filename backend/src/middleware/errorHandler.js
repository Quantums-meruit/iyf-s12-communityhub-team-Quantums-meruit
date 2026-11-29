const errorHandler = (err, req, res, next) => {
  console.error(err.stack || err.message);

  const errorStatus = err.statusCode || err.status;
  const statusCode =
    Number.isInteger(errorStatus) && errorStatus >= 400 && errorStatus <= 599
      ? errorStatus
      : 500;

  res.status(statusCode).json({
    error: err.message || "Internal Server Error",
  });
};

module.exports = errorHandler;
