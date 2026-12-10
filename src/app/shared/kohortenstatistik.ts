// Anzahl der Studierenden einer Kohorte, die ein Modul erfolgreich abgeschlossen haben
export interface ModulErgebnis {
  modulId: number;
  abgeschlossen: number;
}

// Die Statistik einer Kohorte (nur Summen und Durchschnitte, keine Einzeldaten)
export interface Kohortenstatistik {
  kohorteId: number;
  mittlererFortschritt: number;
  abgeschlosseneModule: number[];
  modulErgebnisse: ModulErgebnis[];
}