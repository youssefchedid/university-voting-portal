import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { useData } from '../context/DataContext';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Search, User, FileText, BookOpen, Tag, UserCheck, X, Filter, Vote, Smartphone } from 'lucide-react';
import { Student } from '../types';
import { ScrollArea } from './ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface StudentListDialogProps {
  classId: string;
  isOpen: boolean;
  onClose: () => void;
}

type VoteCategory = 'FPM' | 'A' | 'B' | 'C' | 'D' | 'None' | null;

export const StudentListDialog: React.FC<StudentListDialogProps> = ({
  classId,
  isOpen,
  onClose,
}) => {
  const { getStudentsByClass, classes } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<VoteCategory>(null);
  const [viewMode, setViewMode] = useState<'all' | 'voters'>('all');

  const classNode = classes.find(c => c.id === classId);
  const allStudents = getStudentsByClass(classId);
  const voters = allStudents.filter(s => s.isVoter);

  // Determine which students to show based on view mode
  const studentsToShow = viewMode === 'voters' ? voters : allStudents;

  // Filter students by search and category
  const filteredStudents = studentsToShow.filter(student => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.fileNumber.includes(searchQuery);
    
    let matchesCategory = true;
    if (selectedCategory !== null) {
      if (selectedCategory === 'None') {
        matchesCategory = !student.voteCategory;
      } else {
        matchesCategory = student.voteCategory === selectedCategory;
      }
    }
    
    return matchesSearch && matchesCategory;
  });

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

  const getCategoryButtonStyle = (category: VoteCategory) => {
    if (selectedCategory === category) {
      if (category === 'None') {
        return 'bg-gray-600 text-white border-gray-700';
      }
      const colors: Record<string, string> = {
        FPM: 'bg-blue-500 text-white border-blue-600',
        A: 'bg-green-500 text-white border-green-600',
        B: 'bg-purple-500 text-white border-purple-600',
        C: 'bg-orange-500 text-white border-orange-600',
        D: 'bg-red-500 text-white border-red-600',
      };
      return colors[category!] || '';
    }
    return 'bg-white border-gray-300 hover:bg-gray-50';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl w-[95vw] sm:w-full max-h-[90dvh] h-[90dvh] sm:h-[90vh] flex flex-col p-0 overflow-hidden">
        {/* Fixed Header Section */}
        <div className="flex-shrink-0 p-4 sm:p-6 border-b bg-white overflow-y-auto">
          <DialogHeader>
            <div className="mb-3 sm:mb-4">
              <DialogTitle className="text-lg sm:text-2xl">
                {classNode?.name} - Students
              </DialogTitle>
            </div>
            
            {classNode && (
              <div className="space-y-3">
                {/* Overall Stats */}
                <div className="flex gap-2 sm:gap-3 text-xs sm:text-sm flex-wrap">
                  <Badge variant="outline" className="text-blue-600 border-blue-300">
                    <User className="w-3 h-3 mr-1" />
                    Total: {classNode.stats.totalStudents}
                  </Badge>
                  <Badge variant="outline" className="text-green-600 border-green-300">
                    <UserCheck className="w-3 h-3 mr-1" />
                    Attending: {classNode.stats.attendingPercentage}%
                  </Badge>
                  <Badge variant="outline" className="text-purple-600 border-purple-300">
                    <Vote className="w-3 h-3 mr-1" />
                    Voters: {classNode.stats.totalVoters}
                  </Badge>
                </div>

                {/* Tabs for All vs Voters */}
                <Tabs value={viewMode} onValueChange={(val) => {
                  setViewMode(val as 'all' | 'voters');
                  setSelectedCategory(null); // Reset filter when switching tabs
                }}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="all">All Students ({allStudents.length})</TabsTrigger>
                    <TabsTrigger value="voters">Voters Only ({voters.length})</TabsTrigger>
                  </TabsList>
                </Tabs>

                {/* Category Breakdown - Only show when viewing voters */}
                {viewMode === 'voters' && (
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-gray-200">
                    <div className="flex items-center gap-2 mb-3">
                      <Filter className="w-4 h-4 text-gray-600" />
                      <span className="text-sm font-semibold text-gray-700">Filter Voters by Category</span>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedCategory(null)}
                        className={selectedCategory === null ? 'bg-gray-700 text-white border-gray-800' : 'bg-white'}
                      >
                        All ({voters.length})
                      </Button>

                      {Object.entries(classNode.stats.voterCategoryBreakdown).map(
                        ([categoryKey, count]) => (
                          <Button
                            key={categoryKey}
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedCategory(categoryKey)}
                            className={getCategoryButtonStyle(categoryKey)}
                          >
                            {categoryKey === 'None' ? 'No Category' : categoryKey} ({count})
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </DialogHeader>

          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search by name or file number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 min-h-[44px] sm:min-h-0"
            />
            {selectedCategory && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Badge className={selectedCategory === 'None' ? 'bg-gray-500' : getCategoryBadgeColor(selectedCategory)}>
                  Filtering: {selectedCategory}
                </Badge>
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Student List */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-6">
            <div className="space-y-3 py-4">
              {filteredStudents.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Filter className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No students found</p>
                  {selectedCategory && (
                    <p className="text-sm mt-2">Try a different category filter</p>
                  )}
                </div>
              ) : (
                filteredStudents.map((student) => (
                  <StudentCard key={student.fileNumber} student={student} />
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