import React from 'react';
import { Handle, Position } from 'reactflow';
import { GraduationCap, Users, UserCheck, Vote } from 'lucide-react';
import { ClassStats } from '../types';

interface UniversityMapNodeProps {
  data: {
    label: string;
    type: 'root' | 'category' | 'class';
    category?: string;
    stats?: ClassStats;
    onClick?: () => void;
  };
}

export const UniversityMapNode: React.FC<UniversityMapNodeProps> = ({ data }) => {
  const { label, type, category, stats, onClick } = data;

  // Root node (University)
  if (type === 'root') {
    return (
      <div className="px-8 py-6 bg-gradient-to-br from-blue-600 to-purple-600 text-white rounded-2xl shadow-2xl border-4 border-white">
        <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-white" />
        <div className="flex items-center gap-3">
          <GraduationCap className="w-8 h-8" />
          <div>
            <div className="text-2xl font-bold">{label}</div>
            <div className="text-sm opacity-90">Voting Portal</div>
          </div>
        </div>
      </div>
    );
  }

  // Category node (section)
  if (type === 'category') {
    const bgColor =
      category === 'MISPCE'
        ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
        : category === 'CSVT'
        ? 'bg-gradient-to-br from-orange-500 to-red-600'
        : 'bg-gradient-to-br from-slate-500 to-slate-700';
    
    return (
      <div className={`px-6 py-4 ${bgColor} text-white rounded-xl shadow-xl border-2 border-white`}>
        <Handle type="target" position={Position.Top} className="w-2 h-2 bg-white" />
        <Handle type="source" position={Position.Bottom} className="w-2 h-2 bg-white" />
        <div className="text-center">
          <div className="text-xl font-bold">{label}</div>
          <div className="text-xs opacity-90 mt-1">Section</div>
        </div>
      </div>
    );
  }

  // Class node
  const categoryColor =
    category === 'MISPCE'
      ? 'from-emerald-50 to-teal-50 border-emerald-300 hover:border-emerald-500'
      : category === 'CSVT'
      ? 'from-orange-50 to-red-50 border-orange-300 hover:border-orange-500'
      : 'from-slate-50 to-slate-100 border-slate-300 hover:border-slate-500';

  return (
    <div 
      onClick={onClick}
      className={`px-5 py-3 bg-gradient-to-br ${categoryColor} rounded-lg shadow-lg border-2 cursor-pointer transition-all hover:scale-105 hover:shadow-xl min-w-[200px]`}
    >
      <Handle type="target" position={Position.Top} className="w-2 h-2 bg-gray-400" />
      
      <div className="space-y-2">
        <div className="font-bold text-gray-800 text-center border-b pb-2">
          {label}
        </div>
        
        {stats && (
          <div className="space-y-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3 text-blue-600" />
                <span className="text-gray-600">Total:</span>
              </div>
              <span className="font-semibold text-blue-700">{stats.totalStudents}</span>
            </div>
            
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <UserCheck className="w-3 h-3 text-green-600" />
                <span className="text-gray-600">Attending:</span>
              </div>
              <span className="font-semibold text-green-700">{stats.attendingPercentage}%</span>
            </div>
            
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <Vote className="w-3 h-3 text-purple-600" />
                <span className="text-gray-600">Voters:</span>
              </div>
              <span className="font-semibold text-purple-700">{stats.totalVoters}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};