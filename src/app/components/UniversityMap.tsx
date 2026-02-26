import React, { useEffect, useState, useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  type ReactFlowInstance,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { createFlowData } from '../utils/flowLayout';
import { UniversityMapNode } from './UniversityMapNode';
import { StudentListDialog } from './StudentListDialog';
import { StatsSidebar } from './StatsSidebar';
import { GlobalStudentDialog } from './GlobalStudentDialog';
import { useData } from '../context/DataContext';

const nodeTypes = {
  universityNode: UniversityMapNode,
};

type SectionFilter = 'all' | string;

export const UniversityMap: React.FC = () => {
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [globalDialog, setGlobalDialog] = useState<{
    isOpen: boolean;
    filter: { type: 'all' | 'voters' | 'category'; value?: string };
  }>({ isOpen: false, filter: { type: 'all' } });

  const { classes } = useData();
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');

  const sectionOptions = React.useMemo(() => {
    const set = new Set<string>();
    for (const c of classes) {
      if (c.category) set.add(c.category);
    }
    return Array.from(set).sort();
  }, [classes]);

  const handleNodeClick = useCallback((classId: string) => {
    setSelectedClassId(classId);
  }, []);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);

  useEffect(() => {
    const visibleClasses =
      sectionFilter === 'all'
        ? classes
        : classes.filter((c) => c.category === sectionFilter);

    const { nodes: newNodes, edges: newEdges } = createFlowData(visibleClasses, handleNodeClick);
    setNodes(newNodes);
    setEdges(newEdges);
  }, [classes, sectionFilter, handleNodeClick, setNodes, setEdges]);

  // Fit view when instance is ready and whenever nodes change (first load + filter change) so branches never appear collided
  useEffect(() => {
    if (reactFlowInstance && nodes.length > 0) {
      const id = requestAnimationFrame(() => {
        reactFlowInstance.fitView({
          padding: 0.25,
          duration: 200,
          includeHiddenNodes: false,
        });
      });
      return () => cancelAnimationFrame(id);
    }
  }, [reactFlowInstance, nodes]);

  const handleStatsClick = (filter: { type: 'all' | 'voters' | 'category'; value?: string }) => {
    setGlobalDialog({ isOpen: true, filter });
  };

  return (
    <div className="w-full flex flex-col md:flex-row min-h-0 h-[60vh] md:h-screen">
      <div className="flex-1 min-h-[50vh] md:min-h-0">
        <div className="relative w-full h-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            minZoom={0.1}
            maxZoom={1.5}
            defaultViewport={{ x: 0, y: 0, zoom: 0.6 }}
            onInit={setReactFlowInstance}
          >
            <Background color="#e5e7eb" gap={16} />
            <Controls />
          </ReactFlow>

          <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-10 bg-white/95 border rounded-lg shadow px-2 py-1.5 sm:px-3 sm:py-2 flex items-center gap-2">
            <span className="text-xs font-medium text-gray-600 hidden sm:inline">Section</span>
            <select
              className="text-xs sm:text-sm border rounded px-2 py-2 sm:py-1 bg-white min-h-[44px] sm:min-h-0"
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value as SectionFilter)}
            >
              <option value="all">All</option>
              {sectionOptions.map((section) => (
                <option key={section} value={section}>
                  {section}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <StatsSidebar onFilterClick={handleStatsClick} />

      {selectedClassId && (
        <StudentListDialog
          classId={selectedClassId}
          isOpen={!!selectedClassId}
          onClose={() => setSelectedClassId(null)}
        />
      )}

      <GlobalStudentDialog
        isOpen={globalDialog.isOpen}
        onClose={() => setGlobalDialog({ ...globalDialog, isOpen: false })}
        initialFilter={globalDialog.filter}
      />
    </div>
  );
};