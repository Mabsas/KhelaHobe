const errorMiddleware = (error, req, res, next) => {
  const requestedStatusCode = Number(error.statusCode);
  const statusCode =
    Number.isInteger(requestedStatusCode) &&
    requestedStatusCode >= 400 &&
    requestedStatusCode < 500
      ? requestedStatusCode
      : 500;

  if (statusCode === 500) {
    // Keep detailed diagnostics in server logs, not in the API response.
    console.error("Internal server error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      errors: null
    });
  }

  console.error("Request error:", error.message);

  return res.status(statusCode).json({
    success: false,
    message: error.message || "Request failed",
    errors: error.errors || null
  });
};

export default errorMiddleware;