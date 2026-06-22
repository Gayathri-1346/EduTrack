import { getStudentDashboardData } from '../services/dashboardService.js';

/**
 * Controller to fetch student dashboard details.
 */
export const getDashboard = async (req, res) => {
  try {
    // If roll_no is in params, use it; otherwise fallback to logged-in user's roll_no
    const rollNo = req.params.roll_no || req.user?.roll_no;

    if (!rollNo) {
      return res.status(400).json({
        success: false,
        message: 'Student roll number is required.',
      });
    }

    const data = await getStudentDashboardData(rollNo);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: `Student with roll number ${rollNo} not found.`,
      });
    }

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (err) {
    console.error('[getDashboard Controller] Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard information.',
      error: err.message,
    });
  }
};
