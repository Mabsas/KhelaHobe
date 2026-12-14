import bcrypt from "bcrypt";
import pool from "../db/pool.js";
import generateToken from "../utils/jwtUtils.js";


//Registration

const registerUser = async ({
  name,
  email,
  phone,
  password,
  role,
  presentAddress,
  permanentAddress
}) => {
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
    `
    INSERT INTO users (
      name,
      email,
      phone,
      password_hash,
      role,
      present_address,
      permanent_address
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, name, email, phone, role,
              present_address, permanent_address,
              status, created_at
    `,
    [
      name.trim(),
      email.trim(),
      phone,
      passwordHash,
      role,
      role === "OWNER" ? presentAddress.trim() : null,
      role === "OWNER" ? permanentAddress.trim() : null
    ]
  );

  // 4. Return the newly created user
  return result.rows[0];
};


//Login
const loginUser = async ({ email, password }) => {
  // 1. Find the user by email
  const result = await pool.query(
    `SELECT id, name, email, password_hash, role, status
     FROM users
     WHERE email = $1`,
    [email]
  );

  // 2. Check whether the user exists
  if (result.rows.length === 0) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const user = result.rows[0];

  // 3. Check whether the account is active
  if (user.status !== "ACTIVE") {
    const error = new Error("Your account is not active");
    error.statusCode = 403;
    throw error;
  }

  // 4. Compare the entered password with the stored hash
  const isPasswordCorrect = await bcrypt.compare(
    password,
    user.password_hash
  );

  // 5. Reject incorrect passwords
  if (!isPasswordCorrect) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // Generate JWT token after successful password verification
  const token = generateToken({
    userId: user.id,
    role: user.role
  });

  // Return safe user information and token
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    },
    token
  };

};


//*Get current user profile*

const getCurrentUser = async (userId) => {
  // *1. Retrieve the user's profile from the database*

  const result = await pool.query(
    `SELECT id, name, email, phone, role, status, created_at, updated_at
FROM users
WHERE id = $1`,
    [userId]
  );

  // *2. Check whether the user exists*

  if (result.rows.length === 0) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  // *3. Return the user's profile*

  return result.rows[0];
};

//* Update current user's profile name


// Update current user's profile

const updateCurrentUserName = async (userId, name, phone) => {
  const result = await pool.query(
    `UPDATE users
     SET name = $1,
         phone = $2,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $3
     RETURNING id, name, email, phone, role, status, created_at, updated_at`,
    [name.trim(), phone || null, userId]
  );

  if (result.rows.length === 0) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};


//* Change current user's password

const changeCurrentUserPassword = async (
  userId,
  currentPassword,
  newPassword
) => {
  // 1. Retrieve the user's current password hash
  const result = await pool.query(
    `SELECT password_hash
     FROM users
     WHERE id = $1`,
    [userId]
  );

  if (result.rows.length === 0) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const user = result.rows[0];

  // 2. Compare the current password with the stored hash
  const isPasswordValid = await bcrypt.compare(
    currentPassword,
    user.password_hash
  );

  if (!isPasswordValid) {
    const error = new Error("Current password is incorrect");
    error.statusCode = 401;
    throw error;
  }

  // 3. Hash the new password
  const newPasswordHash = await bcrypt.hash(newPassword, 12);

  // 4. Update the password hash in the database
  await pool.query(
    `UPDATE users
     SET password_hash = $1
     WHERE id = $2`,
    [newPasswordHash, userId]
  );
};

// Change the authenticated user's email after confirming their password.
const updateCurrentUserEmail = async (userId, newEmail, currentPassword) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const userResult = await client.query(
      "SELECT password_hash FROM users WHERE id = $1 FOR UPDATE",
      [userId]
    );

    if (userResult.rows.length === 0) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      userResult.rows[0].password_hash
    );

    if (!passwordMatches) {
      const error = new Error("Current password is incorrect");
      error.statusCode = 401;
      throw error;
    }

    const normalizedEmail = newEmail.trim().toLowerCase();
    const duplicate = await client.query(
      "SELECT id FROM users WHERE LOWER(email) = $1 AND id <> $2",
      [normalizedEmail, userId]
    );

    if (duplicate.rows.length > 0) {
      const error = new Error("This email address is already in use");
      error.statusCode = 409;
      throw error;
    }

    const updated = await client.query(
      `UPDATE users
       SET email = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, name, email, phone, role, status, created_at, updated_at`,
      [normalizedEmail, userId]
    );

    await client.query("COMMIT");
    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505") {
      const conflict = new Error("This email address is already in use");
      conflict.statusCode = 409;
      throw conflict;
    }
    throw error;
  } finally {
    client.release();
  }
};

// *Deactivate current user account*

const deactivateCurrentUser = async (userId, currentPassword) => {
  // *1. Find the user by ID*

  const result = await pool.query(
    `
      SELECT id, password_hash, status
      FROM users
      WHERE id = $1
    `,
    [userId]
  );

  // *2. Check whether the user exists*

  if (result.rows.length === 0) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const user = result.rows[0];

  // *3. Make sure only ACTIVE accounts can self-deactivate*

  if (user.status !== "ACTIVE") {
    const error = new Error("Only active accounts can be deactivated");
    error.statusCode = 400;
    throw error;
  }

  // *4. Verify the current password*

  const isPasswordValid = await bcrypt.compare(
    currentPassword,
    user.password_hash
  );

  if (!isPasswordValid) {
    const error = new Error("Current password is incorrect");
    error.statusCode = 401;
    throw error;
  }

  // *5. Change account status to DEACTIVATED*

  const updateResult = await pool.query(
    `
      UPDATE users
      SET status = 'DEACTIVATED',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, name, email, role, status, created_at, updated_at
    `,
    [userId]
  );

  // *6. Return safe user information*

  return updateResult.rows[0];
};

// *Reactivate current user account*

const reactivateUser = async (email, password) => {
  // *1. Find the user by email*

  const result = await pool.query(
    `
      SELECT id, name, email, password_hash, role, status, created_at, updated_at
      FROM users
      WHERE email = $1
    `,
    [email]
  );

  // *2. Check whether the user exists*

  if (result.rows.length === 0) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const user = result.rows[0];

  // *3. Check whether the account is deactivated*

  if (user.status !== "DEACTIVATED") {
    const error = new Error("Only deactivated accounts can be reactivated");
    error.statusCode = 400;
    throw error;
  }

  // *4. Verify the password*

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // *5. Reactivate the account*

  const updateResult = await pool.query(
    `
      UPDATE users
      SET status = 'ACTIVE',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, name, email, role, status, created_at, updated_at
    `,
    [user.id]
  );

  // *6. Return safe user information*

  return updateResult.rows[0];
};
export {
  registerUser,
  loginUser,
  getCurrentUser,
  updateCurrentUserName,
  updateCurrentUserEmail,
  changeCurrentUserPassword,
  deactivateCurrentUser,
  reactivateUser
};