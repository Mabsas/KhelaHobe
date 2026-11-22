
import jwt from "jsonwebtoken";
import pool from "../db/pool.js"; // using pool so that middleware can retrieve account status from PstgreSQL  
import { JWT_SECRET } from "../config/jwt.js";

const authenticateUser = async (req, res, next) => {
  // 1. Get the Authorization header
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: "Authentication token is required"
    });
  }

  // 2. Validate Bearer token format
  const parts = authHeader.split(" ");

  if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
    return res.status(401).json({
      success: false,
      message: "Invalid authentication format"
    });
  }

  // 3. Verify the JWT
  let decoded;

  try {
    decoded = jwt.verify(parts[1], JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token"
    });
  }

  // 4. Make sure the token contains a user ID
  if (!decoded.userId) {
    return res.status(401).json({
      success: false,
      message: "Invalid authentication token"
    });
  }

  try {
    // 5. Check the user's current account status in PostgreSQL
    const result = await pool.query(
      `SELECT id, role, status
       FROM users
       WHERE id = $1`,
      [decoded.userId]
    );

    // 6. Reject tokens belonging to nonexistent users
    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "User account not found"
      });
    }

    const user = result.rows[0];

    // 7. Only ACTIVE accounts can access protected routes
    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active"
      });
    }

    // 8. Attach current database user information to the request
    req.user = {
      userId: user.id,
      role: user.role
    };

    // 9. Continue to the next middleware/controller
    next();

  } catch (error) {
    next(error);
  }
};

export default authenticateUser;
