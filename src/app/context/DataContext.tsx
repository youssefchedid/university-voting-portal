import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Student, ClassNode } from '../types';
import { loadDataFromExcel } from '../utils/excelLoader';

export type DataLoadState = 'idle' | 'loading' | 'loaded' | 'error';

interface DataContextType {
  classes: ClassNode[];
  students: Student[];
  loadState: DataLoadState;
  loadError: string | null;
  lastUpdated: Date | null;
  reload: () => Promise<void>;
  getStudentsByClass: (classId: string) => Student[];
  findStudentByFileNumber: (fileNumber: string) => Student | undefined;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [classes, setClasses] = useState<ClassNode[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loadState, setLoadState] = useState<DataLoadState>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = React.useCallback(async (silent = false) => {
    if (!silent) {
      setLoadState('loading');
      setLoadError(null);
    }
    try {
      const { classes: loadedClasses, students: loadedStudents } = await loadDataFromExcel();
      setClasses(loadedClasses);
      setStudents(loadedStudents);
      setLoadState('loaded');
      setLastUpdated(new Date());
    } catch (error) {
      if (!silent) {
        const message = error instanceof Error ? error.message : String(error);
        setLoadError(message);
        setLoadState('error');
      }
      console.error('Failed to load data:', error);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const getStudentsByClass = (classId: string): Student[] => {
    const classNode = classes.find(c => c.id === classId);
    return classNode?.students || [];
  };

  const findStudentByFileNumber = (fileNumber: string): Student | undefined => {
    return students.find(s => s.fileNumber === fileNumber);
  };

  return (
    <DataContext.Provider
      value={{
        classes,
        students,
        loadState,
        loadError,
        lastUpdated,
        reload: () => load(false),
        getStudentsByClass,
        findStudentByFileNumber,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};