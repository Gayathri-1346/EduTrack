import supabase from '../config/supabase.js';

/**
 * authMiddleware — Verifies the Supabase JWT token from the Authorization header.
 * Attaches the decoded user object to req.user on success.
 *
 * Usage: Apply to any route that requires authentication.
 * Header format:  Authorization: Bearer <access_token>
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided. Please log in.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Malformed authorization header.',
      });
    }

    // Verify the token with Supabase
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token. Please log in again.',
      });
    }

    // Attach user info from Supabase user_metadata to req.user
    req.user = {
      id: data.user.id,
      email: data.user.email,
      roll_no: data.user.user_metadata?.roll_no || null,
      name: data.user.user_metadata?.name || null,
      branch: data.user.user_metadata?.branch || null,
    };

    next();
  } catch (err) {
    console.error('[authMiddleware] Error verifying token:', err);
    return res.status(500).json({
      success: false,
      message: 'Authentication error. Please try again.',
    });
  }
};
