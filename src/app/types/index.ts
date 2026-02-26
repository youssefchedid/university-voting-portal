// Student data types based on Excel structure
export interface Student {
  fileNumber: string;
  name: string;
  major: string; // The class name: "2ème Bio", "3ème Math", "M1 Info", etc.
  /**
   * Section / category from the Excel "Category" column.
   * This is now fully dynamic: any non-empty value in the sheet/DB is accepted.
   */
  category: string;
  /**
   * Voting category / list from the Excel "VoteCategory" column.
   * Also fully dynamic: any string is allowed (FPM, A/B/C/D, or new lists).
   */
  voteCategory?: string;
  isVoter?: boolean; // Whether they are a voter
  isAttending?: boolean;
  /** Mobile number from the sheet "Mobile" column. */
  mobile?: string;
}

export interface ClassStats {
  totalStudents: number;
  attendingPercentage: number; // Percentage of attending students
  totalVoters: number;
  /**
   * Dynamic breakdown of voters by voteCategory.
   * Keys are voteCategory strings; use "None" for voters without a category.
   */
  voterCategoryBreakdown: Record<string, number>;
}

export interface UniversitySection {
  name: string;
  classes: ClassNode[];
}

export interface ClassNode {
  id: string;
  name: string;
  /** Section/category name (matches Student.category). */
  category: Student['category'];
  stats: ClassStats;
  students: Student[];
}