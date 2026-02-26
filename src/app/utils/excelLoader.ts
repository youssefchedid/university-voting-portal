import { Student, ClassNode, ClassStats } from '../types';

const env = (import.meta as unknown as { env?: Record<string, string> }).env ?? {};

// Option A: Google Sheets (recommended for hosted portal – no local file, no CORS).
// Set VITE_GOOGLE_SHEET_ID and VITE_GOOGLE_SHEETS_API_KEY in .env.
const GOOGLE_SHEET_ID = env.VITE_GOOGLE_SHEET_ID ?? '';
const GOOGLE_SHEETS_API_KEY = env.VITE_GOOGLE_SHEETS_API_KEY ?? '';
const GOOGLE_SHEET_RANGE = env.VITE_GOOGLE_SHEET_RANGE ?? 'Sheet1';

// Option B: Excel URL (e.g. public/students.xlsx or a URL that allows CORS).
const DEFAULT_EXCEL_URL = '/students.xlsx';
const EXCEL_URL = env.VITE_STUDENT_EXCEL_URL ?? DEFAULT_EXCEL_URL;

const TRUE_VALUES = new Set(['true', 'yes', 'y', '1']);
const FALSE_VALUES = new Set(['false', 'no', 'n', '0']);

function normalizeBoolean(value: unknown, defaultValue = false): boolean {
  if (value === null || value === undefined || value === '') return defaultValue;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') {
    if (value === 1) return true;
    if (value === 0) return false;
  }
  const str = String(value).trim().toLowerCase();
  if (TRUE_VALUES.has(str)) return true;
  if (FALSE_VALUES.has(str)) return false;
  return defaultValue;
}

// We still normalize booleans, but we no longer hard-code
// a fixed set of allowed *sections* (Category column) or
// vote lists (VoteCategory). Any non-empty string from Excel
// will be accepted and used dynamically.

export interface LoadedData {
  students: Student[];
  classes: ClassNode[];
}

function calculateStats(students: Student[]): ClassStats {
  const voters = students.filter((s) => s.isVoter);
  const attending = students.filter((s) => s.isAttending);
  const voterCategoryBreakdown: ClassStats['voterCategoryBreakdown'] = {};
  for (const v of voters) {
    const key = v.voteCategory && v.voteCategory.trim() ? v.voteCategory : 'None';
    voterCategoryBreakdown[key] = (voterCategoryBreakdown[key] ?? 0) + 1;
  }
  return {
    totalStudents: students.length,
    attendingPercentage:
      students.length > 0 ? Math.round((attending.length / students.length) * 100) : 0,
    totalVoters: voters.length,
    voterCategoryBreakdown,
  };
}

function buildClassesFromStudents(students: Student[]): ClassNode[] {
  const map = new Map<string, { category: Student['category']; major: string; students: Student[] }>();
  for (const student of students) {
    const key = `${student.category}::${student.major}`;
    if (!map.has(key)) {
      map.set(key, { category: student.category, major: student.major, students: [] });
    }
    map.get(key)!.students.push(student);
  }
  const classes: ClassNode[] = [];
  for (const [key, { category, major, students: classStudents }] of map.entries()) {
    const id = key.replace(/\s+/g, '-').toLowerCase().replace(/::/g, '-');
    classes.push({
      id,
      name: major,
      category,
      students: classStudents,
      stats: calculateStats(classStudents),
    });
  }
  return classes;
}

// Get cell value; Excel/Sheets may use different header keys (spaces, etc.)
function getCell(row: Record<string, unknown>, ...keys: string[]): string {
  for (const k of keys) {
    const v = row[k];
    if (v !== undefined && v !== null && v !== '') return String(v).trim();
  }
  return '';
}

function rowToStudent(
  fileNumber: string,
  name: string,
  major: string,
  categoryRaw: string,
  voteCategoryRaw: string,
  isVoterRaw: unknown,
  isAttendingRaw: unknown,
  mobileRaw: string
): Student | null {
  // Require basic identity + a non-empty Category, but do not restrict
  // Category or VoteCategory to fixed enums. This makes sections and
  // vote lists fully dynamic based on the sheet/DB.
  if (!fileNumber || !name || !major || !categoryRaw) return null;

  const voteCategory: Student['voteCategory'] =
    voteCategoryRaw && String(voteCategoryRaw).trim()
      ? String(voteCategoryRaw).trim()
      : undefined;

  const isVoter = normalizeBoolean(isVoterRaw, false);
  const isAttending = normalizeBoolean(isAttendingRaw, false);
  const mobile = mobileRaw && String(mobileRaw).trim() ? String(mobileRaw).trim() : undefined;

  return {
    fileNumber,
    name,
    major,
    category: categoryRaw,
    voteCategory,
    isVoter,
    isAttending,
    mobile,
  };
}

/** Load from Google Sheets API (no local file, works when hosted). */
async function loadFromGoogleSheets(): Promise<LoadedData> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(GOOGLE_SHEET_ID)}/values/${encodeURIComponent(GOOGLE_SHEET_RANGE)}?key=${encodeURIComponent(GOOGLE_SHEETS_API_KEY)}`;
  const response = await fetch(url);
  if (!response.ok) {
    const err = await response.text();
    throw new Error(
      `Google Sheets error (${response.status}). Check VITE_GOOGLE_SHEET_ID, VITE_GOOGLE_SHEETS_API_KEY, and that the sheet is shared. ${err.slice(0, 200)}`
    );
  }

  const data = (await response.json()) as { values?: string[][] };
  const grid = data.values;
  if (!grid || grid.length < 2) {
    throw new Error('Sheet is empty or has no data rows. First row must be headers.');
  }

  const headerRow = grid[0].map((c) => String(c ?? '').trim());
  const col = (name: string, alt?: string) => {
    const i = headerRow.indexOf(name);
    if (i >= 0) return i;
    if (alt) return headerRow.indexOf(alt);
    return -1;
  };
  const idxFileNumber = col('FileNumber', 'File Number');
  const idxName = col('Name');
  const idxMajor = col('Major');
  const idxCategory = col('Category');
  const idxVoteCategory = col('VoteCategory', 'Vote Category');
  const idxIsVoter = col('IsVoter', 'Is Voter');
  const idxIsAttending = col('IsAttending', 'Is Attending');
  const idxMobile = col('Mobile', 'Phone');

  if (idxFileNumber < 0 || idxName < 0 || idxMajor < 0 || idxCategory < 0) {
    throw new Error(
      'Sheet must have columns: FileNumber, Name, Major, Category (and optionally VoteCategory, IsVoter, IsAttending).'
    );
  }

  const get = (row: string[], i: number) => (i >= 0 && i < row.length ? String(row[i] ?? '').trim() : '');

  const students: Student[] = [];
  for (let r = 1; r < grid.length; r++) {
    const row = grid[r];
    const fileNumber = get(row, idxFileNumber);
    const name = get(row, idxName);
    const major = get(row, idxMajor);
    const categoryRaw = get(row, idxCategory);
    const voteCategoryRaw = get(row, idxVoteCategory);
    const isVoterRaw = idxIsVoter >= 0 ? row?.[idxIsVoter] : undefined;
    const isAttendingRaw = idxIsAttending >= 0 ? row?.[idxIsAttending] : undefined;
    const mobileRaw = get(row, idxMobile);

    const student = rowToStudent(
      fileNumber,
      name,
      major,
      categoryRaw,
      voteCategoryRaw,
      isVoterRaw,
      isAttendingRaw,
      mobileRaw
    );
    if (student) students.push(student);
  }

  const classes = buildClassesFromStudents(students);
  return { students, classes };
}

/** Load from Excel URL (local file or CORS-allowing URL). */
async function loadFromExcelUrl(): Promise<LoadedData> {
  const response = await fetch(EXCEL_URL);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch Excel (${response.status} ${response.statusText}). Use Google Sheets (see .env.example) or put students.xlsx in public folder.`
    );
  }

  const arrayBuffer = await response.arrayBuffer();
  const XLSX = await import('xlsx');
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new Error('Excel file has no sheets.');

  const worksheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '' }) as Record<string, unknown>[];

  const students: Student[] = [];
  for (const row of rows) {
    const fileNumber = getCell(row, 'FileNumber', 'File Number');
    const name = getCell(row, 'Name');
    const major = getCell(row, 'Major');
    const categoryRaw = getCell(row, 'Category');
    const voteCategoryRaw = getCell(row, 'VoteCategory', 'Vote Category');
    const isVoterRaw = row['IsVoter'] ?? row['Is Voter'];
    const isAttendingRaw = row['IsAttending'] ?? row['Is Attending'];
    const mobileRaw = getCell(row, 'Mobile', 'Phone');

    const student = rowToStudent(
      fileNumber,
      name,
      major,
      categoryRaw,
      voteCategoryRaw,
      isVoterRaw,
      isAttendingRaw,
      mobileRaw
    );
    if (student) students.push(student);
  }

  const classes = buildClassesFromStudents(students);
  return { students, classes };
}

export async function loadDataFromExcel(): Promise<LoadedData> {
  if (GOOGLE_SHEET_ID && GOOGLE_SHEETS_API_KEY) {
    return loadFromGoogleSheets();
  }
  return loadFromExcelUrl();
}
