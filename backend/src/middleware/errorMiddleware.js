const errorMiddleware = (error, req, res, next) => {
  console.error("Error:", error.message);

  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: error.message || "Internal server error",
    errors: error.errors || null
  });
};

export default errorMiddleware;