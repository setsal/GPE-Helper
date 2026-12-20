export interface ProblemItem {
  pid: string;
  name: string;
  subs: number;
  ACs: number;
  AcceptRate: number;
  onsite: number;
  access: number;
  LastAppearance?: string;
  Appearance?: number;
  rating?: number;
  favorite?: number;
  category: string[];
}

export interface ExamRecord {
  timestamp: number;
  examTime: string;
  examName: string;
  problems: ProblemItem[];
}

export type ExamMap = Record<string, ExamRecord>;

export interface ProblemSnapshotData {
  content: string;
}

export interface SnapshotSection {
  heading: string;
  html: string;
}

export interface SnapshotSample {
  input: string;
  output: string;
}

export interface ParsedSnapshotData {
  pid: string;
  title: string;
  sourceUrl: string;
  timeLimit: string;
  sections: SnapshotSection[];
  samples: SnapshotSample[];
  metadata: {
    source: string;
    keyword: string;
  };
}
