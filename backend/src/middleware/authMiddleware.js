import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/jwt.js";

const authenticateUser = (req, res, next) => {
  try {
    // Get the Authorization header
    const authHeader = req.headers.authorization;

    // Check whether the header exists
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required"
      });
    }

    // Check the Bearer token format
    const parts = authHeader.split(" ");

    if (parts.length !== 2 || parts[0] !== "Bearer") {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication format"
      });
    }

    const token = parts[1];

    // Verify the token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Store authenticated user information in the request
    req.user = decoded;

    // Continue to the next middleware or controller
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token"
    });
  }
};

export default authenticateUser;