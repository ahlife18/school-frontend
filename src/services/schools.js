import { getSupabaseClient } from '../supabase';

export async function registerSchool(schoolName, adminEmail) {
  const { data, error } = await getSupabaseClient().rpc('register_school', {
    school_name_input: schoolName,
    admin_email_input: adminEmail,
  });

  if (error) {
    throw error;
  }
  if (!data) {
    throw new Error('Supabase did not return a school ID.');
  }

  return data;
}
