// Die Statistik einer Kohorte (nur Summen und Durchschnitte, keine Einzeldaten)
export interface Kohortenstatistik {
  kohorteId: number;
  mittlererFortschritt: number;
  abgeschlosseneModule: number[];
}