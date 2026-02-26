import React from 'react';
import { useData } from '../context/DataContext';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Users, Vote, Tag } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

interface StatsSidebarProps {
  onFilterClick: (filter: { type: 'all' | 'voters' | 'category'; value?: string }) => void;
}

export const StatsSidebar: React.FC<StatsSidebarProps> = ({ onFilterClick }) => {
  const { classes } = useData();
  const allStudents = classes.flatMap((c) => c.students);
  const totalStudents = allStudents.length;
  const totalVoters = allStudents.filter((s) => s.isVoter).length;

  // Dynamic vote-category counts based on Excel/DB data
  const voteCategoryCounts: Record<string, number> = {};
  for (const s of allStudents) {
    if (!s.voteCategory) continue;
    const key = s.voteCategory;
    voteCategoryCounts[key] = (voteCategoryCounts[key] ?? 0) + 1;
  }

  const sortedVoteCategories = Object.keys(voteCategoryCounts).sort((a, b) => {
    if (a === 'FPM') return -1;
    if (b === 'FPM') return 1;
    return a.localeCompare(b);
  });

  return (
    <div className="w-full md:w-80 flex-shrink-0 bg-white md:border-l shadow-lg flex flex-col max-h-[40vh] md:max-h-none md:h-full overflow-hidden">
      <div className="p-3 sm:p-4 border-b bg-gradient-to-r from-blue-50 to-purple-50 flex-shrink-0">
        <h2 className="text-base sm:text-lg font-bold text-gray-800">Overview Stats</h2>
        <p className="text-xs text-gray-600">Click to view details</p>
      </div>
      
      <ScrollArea className="flex-1 min-h-0 p-3 sm:p-4">
        <div className="space-y-3">
          {/* Total Students */}
          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-blue-400"
            onClick={() => onFilterClick({ type: 'all' })}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                Total Students
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{totalStudents}</div>
              <p className="text-xs text-gray-500 mt-1">All registered students</p>
            </CardContent>
          </Card>

          {/* Total Voters */}
          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-purple-400"
            onClick={() => onFilterClick({ type: 'voters' })}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Vote className="w-4 h-4 text-purple-600" />
                Eligible Voters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">{totalVoters}</div>
              <p className="text-xs text-gray-500 mt-1">
                {totalStudents > 0 ? Math.round((totalVoters / totalStudents) * 100) : 0}% of total students
              </p>
            </CardContent>
          </Card>

          {/* Vote Categories (dynamic from data) */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Tag className="w-4 h-4 text-gray-600" />
                Vote Categories
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {sortedVoteCategories.length === 0 && (
                <p className="text-xs text-gray-500">No vote categories found in data.</p>
              )}
              {sortedVoteCategories.map((key) => {
                const count = voteCategoryCounts[key];
                const label =
                  key === 'FPM'
                    ? 'FPM'
                    : `List ${key}`; // Prefix all other vote categories with "List"
                const baseColor =
                  key === 'FPM'
                    ? 'bg-blue-500 text-white'
                    : key === 'A'
                    ? 'bg-green-500 text-white'
                    : key === 'B'
                    ? 'bg-purple-500 text-white'
                    : key === 'C'
                    ? 'bg-orange-500 text-white'
                    : key === 'D'
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-500 text-white';
                const hoverBg =
                  key === 'FPM'
                    ? 'hover:bg-blue-50'
                    : key === 'A'
                    ? 'hover:bg-green-50'
                    : key === 'B'
                    ? 'hover:bg-purple-50'
                    : key === 'C'
                    ? 'hover:bg-orange-50'
                    : key === 'D'
                    ? 'hover:bg-red-50'
                    : 'hover:bg-slate-50';
                const countColor =
                  key === 'FPM'
                    ? 'text-blue-600'
                    : key === 'A'
                    ? 'text-green-600'
                    : key === 'B'
                    ? 'text-purple-600'
                    : key === 'C'
                    ? 'text-orange-600'
                    : key === 'D'
                    ? 'text-red-600'
                    : 'text-slate-700';

                return (
                  <div
                    key={key}
                    className={`flex items-center justify-between p-2 rounded cursor-pointer transition-colors ${hoverBg}`}
                    onClick={() => onFilterClick({ type: 'category', value: key })}
                  >
                    <div className="flex items-center gap-2">
                      <Badge className={baseColor}>{label}</Badge>
                    </div>
                    <span className={`font-bold ${countColor}`}>{count}</span>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  );
};
