import { getSupabaseClient } from '../supabase';
import { registerSchool } from './schools';

jest.mock('../supabase', () => ({
  getSupabaseClient: jest.fn(),
}));

describe('registerSchool', () => {
  it('creates a school through the registration RPC and returns its ID', async () => {
    const rpc = jest.fn().mockResolvedValue({ data: 'school-id', error: null });
    getSupabaseClient.mockReturnValue({ rpc });

    await expect(registerSchool('North School', 'admin@example.com')).resolves.toBe('school-id');
    expect(rpc).toHaveBeenCalledWith('register_school', {
      school_name_input: 'North School',
      admin_email_input: 'admin@example.com',
    });
  });

  it('surfaces registration failures', async () => {
    const error = new Error('registration failed');
    getSupabaseClient.mockReturnValue({
      rpc: jest.fn().mockResolvedValue({ data: null, error }),
    });

    await expect(registerSchool('North School', 'admin@example.com')).rejects.toBe(error);
  });
});
