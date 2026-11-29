import api from './api'; // your axios instance

export async function registerSchool(schoolName, adminEmail) {
  // This calls your Render backend, which inserts into Supabase safely
  const response = await api.post('/api/schools', { 
    name: schoolName, 
    adminEmail: adminEmail 
  });
  return response.data; // Returns the new school ID
}