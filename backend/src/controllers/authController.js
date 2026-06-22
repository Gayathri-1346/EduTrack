import supabase from '../config/supabase.js';

/**
 * Sign up a new student.
 * Creates a Supabase Auth user, then inserts the student profile.
 */
export const signUp = async (req, res) => {
  const { email, password, roll_no, name, branch, current_year } = req.body;

  // --- Validation ---
  if (!email || !password || !roll_no || !name || !branch || !current_year) {
    return res.status(400).json({
      success: false,
      message: 'All fields are required: email, password, roll_no, name, branch, current_year.',
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.',
    });
  }

  const year = Number(current_year);
  if (![1, 2, 3, 4].includes(year)) {
    return res.status(400).json({
      success: false,
      message: 'current_year must be between 1 and 4.',
    });
  }

  try {
    // Check if roll_no already exists in students table
    const { data: existingStudent } = await supabase
      .from('students')
      .select('roll_no')
      .eq('roll_no', roll_no)
      .maybeSingle();

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: 'A student with this roll number already exists.',
      });
    }

    // --- Create Supabase Auth user ---
    // Store all registration fields inside user_metadata as a backup
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { 
          roll_no, 
          name, 
          branch,
          current_year: year
        },
      },
    });

    if (authError) {
      // Handle known Supabase Auth errors
      if (authError.message.includes('already registered')) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email already exists.',
        });
      }
      return res.status(400).json({
        success: false,
        message: authError.message,
      });
    }

    // --- Insert student profile into students table ---
    const { error: insertError } = await supabase.from('students').insert([
      {
        roll_no,
        name,
        email,
        branch,
        current_year: year,
      },
    ]);

    if (insertError) {
      // Note: We do not call admin.deleteUser here because it requires a service role token
      // Instead, we return a 500 error but keep the user. The login endpoint's self-healing 
      // logic will restore/insert the profile row upon their first successful login.
      return res.status(500).json({
        success: false,
        message: 'Failed to create student database profile, but auth account was created. Please try logging in to trigger profile recovery.',
        error: insertError.message,
      });
    }

    return res.status(201).json({
      success: true,
      message:
        'Account created successfully. Please check your email to verify your account before logging in.',
      data: {
        user: {
          id: authData.user.id,
          email: authData.user.email,
          roll_no,
          name,
          branch,
          current_year: year,
        },
      },
    });
  } catch (err) {
    console.error('[signUp] Unexpected error:', err);
    return res.status(500).json({
      success: false,
      message: 'An unexpected error occurred. Please try again later.',
    });
  }
};

/**
 * Log in an existing student.
 * Authenticates via Supabase Auth, self-heals profile records if missing, and returns JWT tokens.
 */
export const login = async (req, res) => {
  const { email, password } = req.body;

  // --- Validation ---
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.',
    });
  }

  try {
    // --- Authenticate with Supabase Auth ---
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      if (
        authError.message.includes('Invalid login credentials') ||
        authError.message.includes('invalid_credentials')
      ) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.',
        });
      }

      if (authError.message.includes('Email not confirmed')) {
        return res.status(403).json({
          success: false,
          message: 'Please verify your email address before logging in.',
        });
      }

      return res.status(400).json({
        success: false,
        message: authError.message,
      });
    }

    // --- Fetch student profile from DB ---
    let { data: student, error: studentError } = await supabase
      .from('students')
      .select('roll_no, name, email, branch, current_year, cgpa')
      .eq('email', email)
      .maybeSingle();

    // --- Self-healing mechanism ---
    // If student database record is missing, reconstruct it using Auth metadata
    if (!student && !studentError) {
      const meta = authData.user?.user_metadata;
      if (meta && meta.roll_no) {
        console.log(`[Login] Reconstructing missing profile for student: ${meta.roll_no}`);
        const { error: insertError } = await supabase.from('students').insert([
          {
            roll_no: meta.roll_no,
            name: meta.name || 'Student',
            email: email,
            branch: meta.branch || 'CSE',
            current_year: Number(meta.current_year) || 1,
          },
        ]);

        if (!insertError) {
          // Re-fetch the newly created profile
          const { data: healedStudent } = await supabase
            .from('students')
            .select('roll_no, name, email, branch, current_year, cgpa')
            .eq('email', email)
            .maybeSingle();
          student = healedStudent;
        } else {
          console.error('[Login] Failed to heal student profile:', insertError.message);
          return res.status(500).json({
            success: false,
            message: 'Authentication succeeded, but student profile is missing and reconstruction failed.',
            error: insertError.message,
          });
        }
      }
    }

    if (studentError || !student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found. Please contact support.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
        expires_in: authData.session.expires_in,
        token_type: 'Bearer',
        user: {
          id: authData.user.id,
          email: authData.user.email,
          roll_no: student.roll_no,
          name: student.name,
          branch: student.branch,
          current_year: student.current_year,
          cgpa: student.cgpa,
        },
      },
    });
  } catch (err) {
    console.error('[login] Unexpected error:', err);
    return res.status(500).json({
      success: false,
      message: 'An unexpected error occurred. Please try again later.',
    });
  }
};

/**
 * Log out the current student.
 * Invalidates the active Supabase session.
 */
export const logout = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No authorization token provided.',
      });
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Logout failed. Please try again.',
        error: error.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (err) {
    console.error('[logout] Unexpected error:', err);
    return res.status(500).json({
      success: false,
      message: 'An unexpected error occurred.',
    });
  }
};

/**
 * Get the currently authenticated student's profile.
 */
export const getMe = async (req, res) => {
  try {
    const { roll_no, email, id } = req.user;

    const { data: student, error } = await supabase
      .from('students')
      .select('roll_no, name, email, branch, current_year, cgpa, created_at')
      .eq('roll_no', roll_no)
      .maybeSingle();

    if (error || !student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        id,
        ...student,
      },
    });
  } catch (err) {
    console.error('[getMe] Unexpected error:', err);
    return res.status(500).json({
      success: false,
      message: 'An unexpected error occurred.',
    });
  }
};
