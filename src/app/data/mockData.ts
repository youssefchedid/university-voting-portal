import { Student, ClassNode } from '../types';

// Mock student data generator
const generateMockStudents = (
  baseFileNum: number,
  count: number,
  major: string,
  category: 'MISPCE' | 'CSVT'
): Student[] => {
  const firstNames = ['Ahmed', 'Fatima', 'Mohamed', 'Amina', 'Youssef', 'Leila', 'Karim', 'Sara', 'Omar', 'Nadia'];
  const lastNames = ['Benali', 'Mansouri', 'Alami', 'Hassani', 'Benjelloun', 'Idrissi', 'Tazi', 'Ouazzani'];
  const voteCategories: Array<'FPM' | 'A' | 'B' | 'C' | 'D'> = ['FPM', 'A', 'B', 'C', 'D'];

  return Array.from({ length: count }, (_, i) => {
    const isVoter = Math.random() > 0.25; // 75% are voters
    const hasVoteCategory = Math.random() > 0.15; // 85% have a vote category assigned
    const isAttending = Math.random() > 0.15; // 85% attendance rate
    
    return {
      fileNumber: `${baseFileNum + i}`,
      name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
      major,
      category,
      voteCategory: hasVoteCategory ? voteCategories[Math.floor(Math.random() * voteCategories.length)] : undefined,
      isVoter,
      isAttending,
    };
  });
};

// Calculate stats from students
const calculateStats = (students: Student[]) => {
  const voters = students.filter((s) => s.isVoter);
  const attending = students.filter((s) => s.isAttending);

  const voterCategoryBreakdown: Record<string, number> = {};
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
};

// MISPCE Classes
const mispceClasses: ClassNode[] = [
  {
    id: 'mispce-1ere',
    name: '1ère MISPCE',
    category: 'MISPCE',
    students: generateMockStudents(10000, 45, '1ère MISPCE', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: {} },
  },
  {
    id: 'mispce-2-math',
    name: '2ème Math',
    category: 'MISPCE',
    students: generateMockStudents(20100, 38, '2ème Math', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: {} },
  },
  {
    id: 'mispce-2-info',
    name: '2ème Info',
    category: 'MISPCE',
    students: generateMockStudents(20200, 42, '2ème Info', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-2-physic',
    name: '2ème Physic',
    category: 'MISPCE',
    students: generateMockStudents(20300, 35, '2ème Physic', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-2-elec',
    name: '2ème Elec',
    category: 'MISPCE',
    students: generateMockStudents(20400, 40, '2ème Elec', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-3-math',
    name: '3ème Math',
    category: 'MISPCE',
    students: generateMockStudents(30100, 32, '3ème Math', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-3-info',
    name: '3ème Info',
    category: 'MISPCE',
    students: generateMockStudents(30200, 36, '3ème Info', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-3-physic',
    name: '3ème Physic',
    category: 'MISPCE',
    students: generateMockStudents(30300, 28, '3ème Physic', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-3-elec',
    name: '3ème Elec',
    category: 'MISPCE',
    students: generateMockStudents(30400, 30, '3ème Elec', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-3-stat',
    name: '3ème Stat',
    category: 'MISPCE',
    students: generateMockStudents(30500, 25, '3ème Stat', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-m1-math',
    name: 'M1 Math',
    category: 'MISPCE',
    students: generateMockStudents(40100, 22, 'M1 Math', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-m1-info',
    name: 'M1 Info',
    category: 'MISPCE',
    students: generateMockStudents(40200, 28, 'M1 Info', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-m1-stat',
    name: 'M1 Stat',
    category: 'MISPCE',
    students: generateMockStudents(40300, 18, 'M1 Stat', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-m1-elec',
    name: 'M1 Elec',
    category: 'MISPCE',
    students: generateMockStudents(40400, 20, 'M1 Elec', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'mispce-m1-phys',
    name: 'M1 Phys',
    category: 'MISPCE',
    students: generateMockStudents(40500, 19, 'M1 Phys', 'MISPCE'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
];

// CSVT Classes
const csvtClasses: ClassNode[] = [
  {
    id: 'csvt-1ere',
    name: '1ère CSVT',
    category: 'CSVT',
    students: generateMockStudents(50000, 48, '1ère CSVT', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-2-chem',
    name: '2ème Chem',
    category: 'CSVT',
    students: generateMockStudents(52100, 40, '2ème Chem', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-2-biochem',
    name: '2ème Biochem',
    category: 'CSVT',
    students: generateMockStudents(52200, 37, '2ème Biochem', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-2-bio',
    name: '2ème Bio',
    category: 'CSVT',
    students: generateMockStudents(52300, 44, '2ème Bio', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-3-chem',
    name: '3ème Chem',
    category: 'CSVT',
    students: generateMockStudents(53100, 33, '3ème Chem', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-3-biochem',
    name: '3ème Biochem',
    category: 'CSVT',
    students: generateMockStudents(53200, 31, '3ème Biochem', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-3-bio',
    name: '3ème Bio',
    category: 'CSVT',
    students: generateMockStudents(53300, 38, '3ème Bio', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-m1-biochem-general',
    name: 'M1 BioChem General',
    category: 'CSVT',
    students: generateMockStudents(54100, 24, 'M1 BioChem General', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-m1-bio-cellular',
    name: 'M1 Biology Cellular',
    category: 'CSVT',
    students: generateMockStudents(54200, 22, 'M1 Biology Cellular', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-m1-biodivercite',
    name: 'M1 Biodivercite',
    category: 'CSVT',
    students: generateMockStudents(54300, 20, 'M1 Biodivercite', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-m1-physchem',
    name: 'M1 PhysChem',
    category: 'CSVT',
    students: generateMockStudents(54400, 18, 'M1 PhysChem', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-m1-chem-env',
    name: 'M1 Chem Environmental',
    category: 'CSVT',
    students: generateMockStudents(54500, 21, 'M1 Chem Environmental', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-m1-petrochem',
    name: 'M1 PetroChem',
    category: 'CSVT',
    students: generateMockStudents(54600, 16, 'M1 PetroChem', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-m1-chem-organic',
    name: 'M1 ChemOrganic',
    category: 'CSVT',
    students: generateMockStudents(54700, 19, 'M1 ChemOrganic', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
  {
    id: 'csvt-m1-chem-analytic',
    name: 'M1 Chem Analytic',
    category: 'CSVT',
    students: generateMockStudents(54800, 17, 'M1 Chem Analytic', 'CSVT'),
    stats: { totalStudents: 0, attendingPercentage: 0, totalVoters: 0, voterCategoryBreakdown: { FPM: 0, A: 0, B: 0, C: 0, D: 0, None: 0 } },
  },
];

// Calculate stats for all classes
[...mispceClasses, ...csvtClasses].forEach(classNode => {
  classNode.stats = calculateStats(classNode.students);
});

export const allClasses = [...mispceClasses, ...csvtClasses];

export const getMISPCEClasses = () => mispceClasses;
export const getCSVTClasses = () => csvtClasses;
export const getAllStudents = () => allClasses.flatMap(c => c.students);