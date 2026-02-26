import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { Student } from '../types';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Search, Filter, X, FileText, BookOpen, Tag, UserCheck, Vote, User, Smartphone } from 'lucide-react';

type SectionFilterValue = 'All' | string;
type VoteCategoryFilterValue = 'All' | 'None' | string;

export const DataPage: React.FC = () => {
  const { classes } = useData();
  const allStudents = useMemo(() => classes.flatMap(c => c.students), [classes]);

  const [searchQuery, setSearchQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState<SectionFilterValue>('All');
  const [majorFilter, setMajorFilter] = useState<string>('All');
  const [voteCategoryFilter, setVoteCategoryFilter] = useState<VoteCategoryFilterValue>('All');
  const [voterOnlyFilter, setVoterOnlyFilter] = useState(false);
  const [attendingOnlyFilter, setAttendingOnlyFilter] = useState(false);

  const availableSections = useMemo(() => {
    return [...new Set(allStudents.map((s) => s.category).filter(Boolean))].sort();
  }, [allStudents]);

  const availableMajors = useMemo(() => {
    if (sectionFilter === 'All') {
      return [...new Set(allStudents.map(s => s.major))].sort();
    }
    return [...new Set(allStudents.filter(s => s.category === sectionFilter).map(s => s.major))].sort();
  }, [allStudents, sectionFilter]);

  const availableVoteCategories = useMemo(() => {
    const set = new Set<string>();
    for (const s of allStudents) {
      if (s.voteCategory && s.voteCategory.trim()) {
        set.add(s.voteCategory);
      } else {
        set.add('None');
      }
    }
    const arr = Array.from(set);
    arr.sort((a, b) => {
      if (a === 'FPM') return -1;
      if (b === 'FPM') return 1;
      if (a === 'None') return 1;
      if (b === 'None') return -1;
      return a.localeCompare(b);
    });
    return arr;
  }, [allStudents]);

  // Keep major filter valid when section or data changes
  useEffect(() => {
    if (majorFilter !== 'All' && !availableMajors.includes(majorFilter)) {
      setMajorFilter('All');
    }
  }, [availableMajors, majorFilter]);

  // Filter students based on all criteria
  const filteredStudents = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();
    return allStudents.filter(student => {
      const matchesSearch = !search ||
        String(student.name).toLowerCase().includes(search) ||
        String(student.fileNumber).toLowerCase().includes(search) ||
        String(student.major).toLowerCase().includes(search);

      const matchesSection = sectionFilter === 'All' || student.category === sectionFilter;
      const matchesMajor = majorFilter === 'All' || student.major === majorFilter;

      let matchesVoteCategory = true;
      if (voteCategoryFilter !== 'All') {
        if (voteCategoryFilter === 'None') {
          matchesVoteCategory = !student.voteCategory;
        } else {
          matchesVoteCategory = student.voteCategory === voteCategoryFilter;
        }
      }

      const matchesVoterOnly = !voterOnlyFilter || student.isVoter === true;
      const matchesAttendingOnly = !attendingOnlyFilter || student.isAttending === true;

      return matchesSearch && matchesSection && matchesMajor && matchesVoteCategory && matchesVoterOnly && matchesAttendingOnly;
    });
  }, [allStudents, searchQuery, sectionFilter, majorFilter, voteCategoryFilter, voterOnlyFilter, attendingOnlyFilter]);

  const clearFilters = () => {
    setSearchQuery('');
    setSectionFilter('All');
    setMajorFilter('All');
    setVoteCategoryFilter('All');
    setVoterOnlyFilter(false);
    setAttendingOnlyFilter(false);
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
    <div className="flex flex-col md:flex-row w-full min-h-0">
      {/* Filter Sidebar - full width on mobile, fixed width on desktop */}
      <div className="w-full md:w-80 flex-shrink-0 bg-white md:border-r shadow-lg overflow-y-auto max-h-[45vh] md:max-h-none">
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filters
            </h2>
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </div>

          {/* Search */}
          <div className="space-y-2">
            <Label>Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Name, file number, or major..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Section Filter (dynamic from data) */}
          <div className="space-y-2">
            <Label>Section</Label>
            <Select
              value={sectionFilter}
              onValueChange={(value: SectionFilterValue) => {
                setSectionFilter(value);
                setMajorFilter('All');
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Sections" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Sections</SelectItem>
                {availableSections.map((section) => (
                  <SelectItem key={section} value={section}>
                    {section}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Major Filter */}
          <div className="space-y-2">
            <Label>Major/Class</Label>
            <Select value={majorFilter} onValueChange={setMajorFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Majors" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Majors</SelectItem>
                {availableMajors.map(major => (
                  <SelectItem key={major} value={major}>{major}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Vote Category Filter (dynamic from data) */}
          <div className="space-y-2">
            <Label>Vote Category</Label>
            <Select
              value={voteCategoryFilter}
              onValueChange={(value: VoteCategoryFilterValue) => setVoteCategoryFilter(value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Categories</SelectItem>
                {availableVoteCategories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat === 'None' ? 'No Category' : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Voter Only Toggle */}
          <div className="flex items-center justify-between p-3 border rounded-lg bg-purple-50">
            <Label className="cursor-pointer">Voters Only</Label>
            <input
              type="checkbox"
              checked={voterOnlyFilter}
              onChange={(e) => setVoterOnlyFilter(e.target.checked)}
              className="w-4 h-4 cursor-pointer"
            />
          </div>

          {/* Attending Only Toggle */}
          <div className="flex items-center justify-between p-3 border rounded-lg bg-green-50">
            <Label className="cursor-pointer">Attending Only</Label>
            <input
              type="checkbox"
              checked={attendingOnlyFilter}
              onChange={(e) => setAttendingOnlyFilter(e.target.checked)}
              className="w-4 h-4 cursor-pointer"
            />
          </div>

          {/* Results Count */}
          <div className="pt-4 border-t">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{filteredStudents.length}</div>
              <div className="text-sm text-gray-600">
                {filteredStudents.length === allStudents.length ? 'Students' : 'Filtered'} of {allStudents.length} total
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <div className="p-4 sm:p-6 bg-white border-b shrink-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">All Students Data</h1>
          <p className="text-xs sm:text-sm text-gray-600">Browse and filter all student records</p>
        </div>

        <div className="p-3 sm:p-6">
          <div className="space-y-3 max-w-6xl mx-auto">
            {filteredStudents.length === 0 ? (
              <div className="text-center py-20 text-gray-500">
                <User className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg">No students found</p>
                <p className="text-sm mt-2">Try adjusting your filters</p>
              </div>
            ) : (
              filteredStudents.map((student, index) => (
                <Card
                  key={`${student.fileNumber}-${student.category}-${student.major}-${index}`}
                  className="hover:shadow-md transition-shadow"
                >
                  <CardContent className="p-4">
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
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
