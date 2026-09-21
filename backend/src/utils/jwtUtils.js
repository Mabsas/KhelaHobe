import jwt from "jsonwebtoken";
import {
  JWT_SECRET,
  JWT_EXPIRES_IN
} from "../config/jwt.js";

const generateToken = ({ userId, role }) => {
  const payload = {
    userId,
    role
  };

  const token = jwt.sign(
    payload,
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN
    }
  );

  return token;
};

export default generateToken;