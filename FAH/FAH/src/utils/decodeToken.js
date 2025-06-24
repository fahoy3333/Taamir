import jwtDecode from "jwt-decode"; // ✅ Ensure correct import

/**
 * Safely decodes a JWT token.
 * @param {string} token - The JWT token to decode.
 * @returns {object|null} - The decoded token or null if decoding fails.
 */
const decodeToken = (token) => {
  if (!token) return null;
  try {
    return jwtDecode(token); // ✅ Correct usage
  } catch (error) {
    console.error("❌ Failed to decode token:", error.message);
    return null;
  }
};

export default decodeToken;
