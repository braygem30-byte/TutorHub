import { supabase } from '../lib/supabase';
import { Session } from '../types/tutoring';

export async function getSessions(): Promise<Session[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data as Session[];
}