// Customer-only test endpoint
const customerTest = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Customer authorization successful",
    data: {
      userId: req.user.userId,
      role: req.user.role
    }
  });
};

// Super admin-only test endpoint
const adminTest = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Super admin authorization successful",
    data: {
      userId: req.user.userId,
      role: req.user.role
    }
  });
};

export {
  customerTest,
  adminTest
};