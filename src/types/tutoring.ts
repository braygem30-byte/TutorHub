
export type Session = {
  id: string;
  subject: string;
  tutor: string;
  category: string;
  schedule: string;
  time: string;
  room: string;
  description: string;
};

export type Booking = {
  id: string;
  sessionId: string;
  studentName: string;
  status: 'pending' | 'confirmed' | 'cancelled';
};
