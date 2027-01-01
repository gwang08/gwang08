export type Bar = { label: string; before: number; after: number; was: string; now: string };
export type Room = { scene: string; size: 'scene' | 'wide' | 'half' | 'race'; title?: string; text?: string; bars?: Bar[] };
export type Floor = { company: string; role: string; from: string; to: string; wall: string; rooms: Room[]; details: string[] };
export type CV = {
  name: string; sign: [string, string]; title: string; tagline: string[]; profile: string[]; floors: Floor[];
  foundation: { school: string; degree: string; from: string; to: string; stones: string[] };
  skills: { name: string; items: string }[];
  paper: { title: string; venue: string; url: string };
  links: { label: string; file: string; url: string }[];
};
/** Contributions per week over the last year, oldest first. */
export type Activity = { total: number; weeks: number[] };
