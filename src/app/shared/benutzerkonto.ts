export interface Benutzerkonto {
  userId: number;
  vorname: string;
  nachname: string;
  email: string;
  role: 'student' | 'lecturer';
  active: boolean;
}