import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { useData } from '../context/DataContext';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Search, User, FileText, BookOpen, Tag, UserCheck, X, Vote, Smartphone } from 'lucide-react';
import { Student } from '../types';
import { ScrollArea } from './ui/scroll-area';

interface GlobalStudentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  initialFilter: {
    type: 'all' | 'voters' | 'category';
    value?: string;
  };
}

export const GlobalStudentDialog: React.FC<GlobalStudentDialogProps> = ({
  isOpen,
  onClose,
  initialFilter,
}) => {
  const { classes } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  
  const allStudents = classes.flatMap(c => c.students);

  // Apply initial filter
  const getFilteredStudents = () => {
    let students = allStudents;

    // Apply type filter
    if (initialFilter.type === 'voters') {
      students = students.filter(s => s.isVoter);
    } else if (initialFilter.type === 'category' && initialFilter.value) {
      students = students.filter(s => s.voteCategory === initialFilter.value);
    }

    // Apply search filter
    if (searchQuery) {
      students = students.filter(student =>
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.fileNumber.includes(searchQuery) ||
        student.major.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return students;
  };

  const filteredStudents = getFilteredStudents();

  const getDialogTitle = () => {
    if (initialFilter.type === 'voters') {
      return 'All Eligible Voters';
    } else if (initialFilter.type === 'category' && initialFilter.value) {
      return `Students in Category: ${initialFilter.value}`;
    }
    return 'All Students';
  };

  const getCategoryBadgeColor = (category?: string) => {
    if (!category) return 'bg-gray-200 text-gray-700';
    const colors: Record<string, string> = {
      FPM: 'bg-blue-500 text-white',
      A: 'bg-green-500 text-white',
      B: 'bg-purple-500 text-white',
      C: 'bg-orange-500 text-white',
      D: 'bg-red-500 text-white',
    };
    return colors[category] || 'bg-gray-500 text-white';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl w-[95vw] sm:w-full max-h-[90dvh] h-[90dvh] sm:h-[90vh] flex flex-col p-0 overflow-hidden">
        {/* Fixed Header Section */}
        <div className="flex-shrink-0 p-4 sm:p-6 border-b bg-white">
          <DialogHeader>
            <div className="mb-3 sm:mb-4">
              <div>
                <DialogTitle className="text-lg sm:text-2xl">
                  {getDialogTitle()}
                </DialogTitle>
                <p className="text-sm text-gray-600 mt-1">
                  Showing {filteredStudents.length} student(s)
                </p>
              </div>
            </div>
          </DialogHeader>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search by name, file number, or major..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 min-h-[44px] sm:min-h-0"
            />
          </div>
        </div>

        {/* Scrollable Student List */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <ScrollArea className="h-full px-4 sm:px-6">
            <div className="space-y-3 py-4">
              {filteredStudents.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <User className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No students found</p>
                </div>
              ) : (
                filteredStudents.map((student, index) => (
                  <StudentCard
                    key={`${student.fileNumber}-${student.category}-${student.major}-${index}`}
                    student={student}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const StudentCard: React.FC<{ student: Student }> = ({ student }) => {
  const getCategoryBadgeColor = (category?: string) => {
    if (!category) return 'bg-gray-200 text-gray-700';
    const colors: Record<string, string> = {
      FPM: 'bg-blue-500 text-white',
      A: 'bg-green-500 text-white',
      B: 'bg-purple-500 text-white',
      C: 'bg-orange-500 text-white',
      D: 'bg-red-500 text-white',
    };
    return colors[category] || 'bg-gray-500 text-white';
  };

  return (
    <div className="p-4 border rounded-lg hover:shadow-md transition-shadow bg-white">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
              {student.name.charAt(0)}
            </div>
            <div>
              <div className="font-semibold text-lg">{student.name}</div>
              <div className="text-xs text-gray-500 space-y-0.5">
                <div className="flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  {student.fileNumber}
                </div>
                {student.mobile && (
                  <div className="flex items-center gap-1">
                    <Smartphone className="w-3 h-3" />
                    {student.mobile}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-sm">
            <div className="flex items-center gap-1 text-gray-600">
              <BookOpen className="w-4 h-4" />
              <span className="font-medium">Major:</span>
              <span>{student.major}</span>
            </div>
            <Badge variant="outline" className={student.category === 'MISPCE' ? 'border-blue-400 text-blue-700' : 'border-green-400 text-green-700'}>
              {student.category}
            </Badge>
          </div>
        </div>

        <div className="flex flex-col gap-2 items-end">
          {student.isVoter && (
            <Badge variant="outline" className="text-purple-600 border-purple-300">
              <Vote className="w-3 h-3 mr-1" />
              Voter
            </Badge>
          )}

          {student.voteCategory ? (
            <Badge className={getCategoryBadgeColor(student.voteCategory)}>
              <Tag className="w-3 h-3 mr-1" />
              {student.voteCategory}
            </Badge>
          ) : (
            <Badge variant="outline" className="text-gray-500">
              <Tag className="w-3 h-3 mr-1" />
              No Category
            </Badge>
          )}

          {student.isAttending && (
            <Badge variant="outline" className="text-green-600 border-green-300">
              <UserCheck className="w-3 h-3 mr-1" />
              Attending
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
};