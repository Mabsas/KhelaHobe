const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    // Check whether authentication has already identified the user
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // Check whether the user's role is allowed
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action"
      });
    }

    // User has an allowed role
    next();
  };
};

export default authorizeRoles;