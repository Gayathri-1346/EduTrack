import supabase from './config/supabase.js';

async function runTest() {
  console.log('Testing Supabase Connection...');
  try {
    // 1. Try to query students
    const { data, error } = await supabase.from('students').select('*').limit(1);
    if (error) {
      console.error('Error fetching students:', error);
    } else {
      console.log('Successfully fetched students:', data);
    }

    // 2. Try to signup a test user
    const testEmail = `test_${Date.now()}@example.com`;
    const testPassword = 'TestPassword123!';
    const testRollNo = `TEST_${Math.floor(Math.random() * 100000)}`;

    console.log(`Signing up test user: ${testEmail}`);
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        data: { roll_no: testRollNo, name: 'Test Student', branch: 'CSE' }
      }
    });

    if (authError) {
      console.error('Auth Sign Up Error:', authError);
      return;
    }

    console.log('Auth Sign Up Success. User ID:', authData.user.id);

    // 3. Try to insert into students table
    console.log(`Inserting student profile for roll_no: ${testRollNo}`);
    const { data: insertData, error: insertError } = await supabase.from('students').insert([
      {
        roll_no: testRollNo,
        name: 'Test Student',
        email: testEmail,
        branch: 'CSE',
        current_year: 1
      }
    ]).select();

    if (insertError) {
      console.error('Database Insertion Error:', insertError);
    } else {
      console.log('Database Insertion Success:', insertData);
    }
  } catch (err) {
    console.error('Unexpected error during test:', err);
  }
}

runTest();
