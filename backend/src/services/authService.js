
import bcrypt from "bcrypt";
import pool from "../db/pool.js";

const registerUser = async ({ name, email, password }) => {
  // 1. Check whether the email already exists
  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email]
  );

  if (existingUser.rows.length > 0) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  // 2. Hash the password
  const passwordHash = await bcrypt.hash(password, 12);

  // 3. Insert the new user
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, role, status, created_at`,
    [name, email, passwordHash]
  );

  // 4. Return the newly created user
  return result.rows[0];
};

export default registerUser;