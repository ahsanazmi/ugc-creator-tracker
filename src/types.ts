export type PitchStage =
  | 'Pitched'
  | 'Replied'
  | 'Negotiating'
  | 'Deal Confirmed'
  | 'Lost';

export interface Pitch {
  id: string;
  brand: string;
  contact: string;
  rate: number;
  date: string;
  stage: PitchStage;
}

export interface Deal {
  id: string;
  brand: string;
  videos: number;
  amount: number;
  delivery: string;
  usageDays: number;
  usageStart: string;
  status: string;
  paid: boolean;
}

export interface Profile {
  name: string;
  niche: string;
  rate: string;
  insta: string;
}

export interface TrackerData {
  pitches: Pitch[];
  deals: Deal[];
  profile: Profile;
}
