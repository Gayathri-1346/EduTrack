import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { signUp, login, logout, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// ─── Rate Limiters ────────────────────────────────────────────────────────────
// Strict limiter for auth endpoints to prevent brute-force attacks
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 minutes
  max: 10,                     // max 10 requests per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
});

// ─── Public Routes ────────────────────────────────────────────────────────────

/**
 * @route   POST /api/auth/signup
 * @desc    Register a new student account
 * @access  Public
 * @body    { email, password, roll_no, name, branch, current_year }
 */
router.post('/signup', authLimiter, signUp);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate student, return JWT tokens
 * @access  Public
 * @body    { email, password }
 */
router.post('/login', authLimiter, login);

// ─── Protected Routes ─────────────────────────────────────────────────────────

/**
 * @route   POST /api/auth/logout
 * @desc    Logout and invalidate current session
 * @access  Private (requires Bearer token)
 */
router.post('/logout', protect, logout);

/**
 * @route   GET /api/auth/me
 * @desc    Get the currently authenticated student's profile
 * @access  Private (requires Bearer token)
 */
router.get('/me', protect, getMe);

export default router;
