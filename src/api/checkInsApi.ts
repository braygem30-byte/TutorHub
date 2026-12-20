
import { supabase } from '../lib/supabase';

export type CheckInRecord = {
  id: string;
  user_id: string;
  campus_name: string;
  latitude: number;
  longitude: number;
  distance_m: number;
  checked_in_at: string;
};

export async function saveCheckIn(
  latitude: number,
  longitude: number,
  distance: number
) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw new Error(userError.message);

  if (!user) {
    throw new Error('You must be logged in to check in.');
  }

  const { data, error } = await supabase
    .from('check_ins')
    .insert({
      user_id: user.id,
      campus_name: 'USTP Villanueva Campus',
      latitude,
      longitude,
      distance_m: distance,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  return data as CheckInRecord;
}

export async function getMyCheckIns(): Promise<CheckInRecord[]> {
  const { data, error } = await supabase
    .from('check_ins')
    .select('*')
    .order('checked_in_at', { ascending: false });

  if (error) throw new Error(error.message);

  return data as CheckInRecord[];
}
