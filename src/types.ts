export type Grade = '8º ano' | '9º ano' | '1ª série' | '2ª série';

export interface Candidate {
  id: string;
  name: string;
  grade: Grade;
  number: string; // candidacy number (e.g. "01", "02")
  photo: string;  // base64 data URL
  votes: number;
}
