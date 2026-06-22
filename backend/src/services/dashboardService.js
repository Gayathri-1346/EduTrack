import supabase from '../config/supabase.js';

/**
 * Fetches dashboard details for a specific student.
 * @param {string} rollNo - Student's roll number
 */
export const getStudentDashboardData = async (rollNo) => {
  try {
    // 1. Fetch student info
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('roll_no, name, email, branch, current_year, cgpa')
      .eq('roll_no', rollNo)
      .maybeSingle();

    if (studentError) throw studentError;
    if (!student) return null;

    // 2. Fetch backlog summary
    const { data: backlogs, error: backlogError } = await supabase
      .from('backlogs')
      .select('status');

    let activeBacklogs = 0;
    let clearedBacklogs = 0;

    if (!backlogError && backlogs) {
      activeBacklogs = backlogs.filter(b => b.status === 'ACTIVE').length;
      clearedBacklogs = backlogs.filter(b => b.status === 'CLEARED').length;
    }

    // 3. Fetch recent results (limit to 5) joined with subjects
    const { data: results, error: resultsError } = await supabase
      .from('results')
      .select(`
        id,
        academic_year,
        semester,
        marks,
        grade,
        status,
        subjects (
          subject_code,
          subject_name,
          credits
        )
      `)
      .eq('roll_no', rollNo)
      .order('id', { ascending: false })
      .limit(5);

    // 4. Fetch recent mid marks (limit to 5)
    const { data: midMarks, error: midMarksError } = await supabase
      .from('mid_marks')
      .select(`
        id,
        academic_year,
        semester,
        mid1,
        mid2,
        subjects (
          subject_code,
          subject_name
        )
      `)
      .eq('roll_no', rollNo)
      .order('id', { ascending: false })
      .limit(5);

    // 5. Fetch recent notifications (limit to 5)
    const { data: notifications, error: notifError } = await supabase
      .from('notifications')
      .select('id, title, message, created_at')
      .or(`roll_no.eq.${rollNo},roll_no.is.null`)
      .order('created_at', { ascending: false })
      .limit(5);

    // 6. Fetch SGPA history from semesters table
    const { data: semesters, error: semError } = await supabase
      .from('semesters')
      .select('academic_year, semester, sgpa')
      .eq('roll_no', rollNo)
      .order('academic_year', { ascending: true })
      .order('semester', { ascending: true });

    return {
      student,
      stats: {
        activeBacklogs,
        clearedBacklogs,
        semestersCount: semesters ? semesters.length : 0,
        latestSgpa: semesters && semesters.length > 0 ? semesters[semesters.length - 1].sgpa : null
      },
      results: results || [],
      midMarks: midMarks || [],
      notifications: notifications || [],
      sgpaHistory: semesters || []
    };
  } catch (err) {
    console.error('Error in getStudentDashboardData:', err);
    throw err;
  }
};
