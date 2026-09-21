const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not configured");
}

const JWT_EXPIRES_IN = "1d";

export {
  JWT_SECRET,
  JWT_EXPIRES_IN
};