// Eine Kohorte ist eine Gruppe Studierender mit gleichem Studienbeginn
export interface Kohorte {
  id: number;
  bezeichnung: string;
  anzahlStudierende: number | null;
}