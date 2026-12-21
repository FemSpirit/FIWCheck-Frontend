import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface StudentProfil {
  userId: number | null;
  name: string;
  email: string;
  stupo: string;
  stupoGueltigAb?: number | null;
  stupoId?: number | null;
  vollzeit: boolean;
  aweVariante: string;
  studiumBeginn: string;
  studienberatung: boolean;
  studiendatenLocked: boolean;
}

//Nur die Attribute, die im Backend in der Datenbank gespeichert werden, werden hier definiert. Die Attribute "showPw", "showPasswordForm", "passwordErrorMessage" und "passwordSuccessMessage" sind nur für das Frontend relevant und werden daher nicht in dieser Schnittstelle definiert.
export interface Studieninformationen {
  stupo: string;
  vollzeit: boolean;
  aweVariante: string;
  studiumBeginn: string;
  //Studentenberatung: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  // Passend zu @RequestMapping("/api/user") in UserController.java
  private baseUrl = environment.apiUrl;
  private userURL = `${this.baseUrl}/api/user`;
  private profileURL = `${this.baseUrl}/api/studentprofil`;

  constructor(private http: HttpClient) {}
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
  
    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // Ruft das Profil des eingeloggten Users ab -> GET /api/studentprofil
  getProfil(): Observable<StudentProfil> {
    return this.http.get<StudentProfil>(this.profileURL,  { headers: this.getAuthHeaders() } );
  }

 // PATCH /api/user/{id} -> Name ändern
updateName(userId: number, name: string): Observable<any> {
  return this.http.patch<any>(`${this.userURL}/${userId}`,{ username: name },{ headers: this.getAuthHeaders() } );
}

  // PUT /api/studentprofil/studieninformationen -> Studiendaten speichern
  updateStudieninformationen(daten: Studieninformationen): Observable<StudentProfil> {
    return this.http.put<StudentProfil>(`${this.profileURL}/studieninformationen`, daten);
  }


  // DELETE /api/user/{id} -> Konto löschen
  deleteAccount(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.userURL}/${userId}`, { headers: this.getAuthHeaders() });
  }

  // Passwort ändern
  changePassword(userId: number, altesPasswort: string, neuesPasswort: string): Observable<void> {
    return this.http.put<void>(`${this.userURL}/${userId}/password`, {
      altesPasswort,
      neuesPasswort
    });
  }
}