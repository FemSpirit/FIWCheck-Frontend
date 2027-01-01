import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, BehaviorSubject} from 'rxjs';
import { User, RegisterRequest, LoginResponse } from './user';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  baseUrl = environment.apiUrl;
  user: User = {username: '', password: '', email: '', role: ''};
  userChange: Subject<User> = new Subject<User>();
  loggedIn = false;
  loggedInChange: Subject<boolean> = new Subject<boolean>();
private cachedToken: string | null = null;
  private cachedDecoded: { userId: number; role: string; exp: number } | null = null;

constructor(private http: HttpClient) {
    this.loggedInChange.subscribe((value) => {
      this.loggedIn = value;
    });
    this.userChange.subscribe((value) => {
      this.user = value;
    });

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const decoded = token ? this.decodeToken(token) : null;
      this.loggedIn = decoded !== null;
    }
  }

  private getDecodedToken(): { userId: number; role: string; exp: number } | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      this.cachedToken = null;
      this.cachedDecoded = null;
      return null;
    }

    if (token !== this.cachedToken) {
      this.cachedToken = token;
      this.cachedDecoded = this.decodeToken(token);
    }

    return this.cachedDecoded;
  }

  getAllUsers(): Observable<User[]>{
    return this.http.get<User[]>(this.baseUrl + '/api/user');
  }

  getOneUser(username: string): Observable<User>{
    return this.http.get<User>(this.baseUrl + '/api/user/' + username);
  }

  registerUser(user: RegisterRequest): Observable<any> 
  {
    return this.http.post(this.baseUrl + '/api/user/register', user);
  }

  loginUser(email: string, password: string): Observable<any>{
    return this.http.post<LoginResponse>(this.baseUrl + '/api/login', { email: email, password: password }, { observe: 'response' });
  }

  
// in der Klasse:
private profilNameSubject = new BehaviorSubject<string>('');
profilName$ = this.profilNameSubject.asObservable();

setProfilName(name: string): void {
  this.profilNameSubject.next(name);
}

// Lädt den Namen, falls noch keiner da ist (z. B. nach F5 auf einer anderen Seite)
ladeProfilName(): void {
  if (typeof window === 'undefined') return;          // SSR: kein localStorage
  if (this.profilNameSubject.value) return;
  if (!localStorage.getItem('token')) return;         // nicht eingeloggt
  this.getStudentprofil().subscribe({
    next: (daten) => this.profilNameSubject.next(daten.name ?? ''),
    error: () => {}
  });
}
// Dekodiert das JWT und prüft die enthaltenen Anmeldedaten
  private decodeToken(token: string) {
    try {
      // Liest die Benutzer-ID, Rolle und Ablaufzeit aus dem JWT aus
      const decoded = jwtDecode<{
        userId: number;
        role: string;
        exp: number;
      }>(token);
  // Prüft, ob das Token abgelaufen oder die Benutzer-ID ungültig ist
      if (
        !Number.isFinite(decoded.exp) ||
        decoded.exp * 1000 <= Date.now() ||
        !Number.isSafeInteger(decoded.userId) ||
        decoded.userId <= 0
      )
       {return null;}
  
      if (decoded.role !== 'student' &&
          decoded.role !== 'lecturer' &&
          decoded.role !== 'admin') {
        return null;
      }

      return decoded;
    } catch {
      return null;
    }
  }
// Verarbeitet die erfolgreiche Anmeldung anhand der Backend Antwort
  sureLogin(
    response: LoginResponse | null,
    email: string
  ): boolean {
  
    if (!response?.token || typeof window === 'undefined') {
      this.logout();
      return false;
    }
  
    const decoded = this.decodeToken(response.token);
    if (!decoded || decoded.role !== response.role) {
      this.logout();
      return false;
    }
  
    localStorage.setItem('token', response.token);
    localStorage.setItem('user_id', String(decoded.userId));
  // Aktualisiert den angemeldeten Benutzer und den Login-Status
    this.login({
      username: '',
      email: email,
      password: '',
      role: decoded.role
    });
  
    return true;
  }

// Gibt die Rolle des aktuell angemeldeten Benutzers zurück
  getRole(): string | null {
    return this.getDecodedToken()?.role ?? null;
  }

  // passende Dashboard-Route anhand der Benutzerrolle
  getRoute(): string {
    if (this.getRole() === 'student') {
      return '/gesch-startseite';
    }
  
    if (this.getRole() === 'lecturer') {
      return '/statistikprof';
    }
    if (this.getRole() === 'admin') {
    return '/admin';
  }

    return '/login';
  }

// Prüft anhand des gespeicherten JWT, ob der Benutzer angemeldet ist
  isLoggedin(): boolean {
    return this.getDecodedToken() !== null;
  }

  login(user: User): void {
    this.loggedIn = true;
    this.loggedInChange.next(this.loggedIn);
    this.user = user;
    this.userChange.next(this.user);
    console.log('login() : ', this.user);
  }

  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user_id');
    }
    this.loggedIn = false;
    this.loggedInChange.next(this.loggedIn);
    this.user = {username: '', password: '', email: '', role: ''};
    this.userChange.next(this.user);
    this.profilNameSubject.next('');

    // Gespeicherte Anmeldedaten entfernen
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
  }
  }

  // Prüft anhand des gespeicherten Tokens, ob die angemeldete Person studiert
  // Ohne Anmeldung oder mit abgelaufenem Token ist das Ergebnis false
  isStudent(): boolean {
    return this.getRole() === 'student';
  }

  // Prüft anhand des gespeicherten Tokens, ob die angemeldete Person Lehrende ist
  // Ohne Anmeldung oder mit abgelaufenem Token ist das Ergebnis false
  isLecturer(): boolean {
    return this.getRole() === 'lecturer';
  }

  isAdmin(): boolean {
  return this.getRole() === 'admin';
}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }
  
  getStudentprofil(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/studentprofil`, {
      headers: this.getAuthHeaders()
    });
  }
  
  updateStudieninformationen(daten: {
    stupoId: number;
    startsemester: string;
    aweVariante: number;
    vollzeit: boolean;
  }): Observable<any> {
    return this.http.put(`${this.baseUrl}/api/studentprofil/studieninformationen`, daten, {
      headers: this.getAuthHeaders()
    });
  }
}