export interface User 
{
  username: string;
  email: string;
  password?: string;
  role: string;
}

// Daten für die Registrierung 
export interface RegisterRequest
{
  username: string;
  email: string;
  password: string;
  role: string;
  stupoId?: number;
  startsemester?: string;
  vollzeit?: boolean;
}
//interfaces für login request und jwt antwort

export interface LoginRequest
{
  email: string;
  password: string;
}
export interface LoginResponse
{
  token:string;
  role: string;
}