import { Node, Edge } from 'reactflow';
import { ClassNode } from '../types';

const getLevelRank = (name: string): number => {
  const lower = name.toLowerCase();

  if (lower.startsWith('1ère') || lower.startsWith('1ere') || lower.startsWith('1er ')) {
    return 1;
  }
  if (lower.startsWith('2ème') || lower.startsWith('2eme')) {
    return 2;
  }
  if (
    lower.startsWith('3ème') ||
    lower.startsWith('3eme') ||
    lower.startsWith('4ème') ||
    lower.startsWith('4eme')
  ) {
    return 3;
  }
  if (lower.startsWith('m1') || lower.startsWith('m2') || lower.startsWith('master')) {
    return 4;
  }

  return 5;
};

export const createFlowData = (classes: ClassNode[], onNodeClick?: (classId: string) => void) => {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Layout constants (tuned for clearer separation, no collision between sections)
  const ROOT_Y = 0;
  const FIRST_LEVEL_Y = 260; // distance from root row to first level
  const ROW_HEIGHT = 280; // vertical gap between level rows
  const H_GAP = 340; // horizontal gap between classes in the same row
  const MIN_SECTION_GAP = 200; // minimum horizontal gap between section trees

  const layoutSection = (
    sectionClasses: ClassNode[],
    rootId: string,
    rootX: number,
    label: string,
    category: string,
    strokeColor: string
  ) => {
    if (sectionClasses.length === 0) return;

    // Root node for the section
    nodes.push({
      id: rootId,
      type: 'universityNode',
      position: { x: rootX, y: ROOT_Y },
      data: {
        label,
        type: 'root',
        category,
      },
    });

    // Sort classes by level then name
    sectionClasses.sort((a, b) => {
      const ra = getLevelRank(a.name);
      const rb = getLevelRank(b.name);
      if (ra !== rb) return ra - rb;
      return a.name.localeCompare(b.name, 'fr');
    });

    // For each level, place all classes of that level on a single row under the root
    const levels = [1, 2, 3, 4, 5];
    let levelRowIndex = 0;

    for (const level of levels) {
      const group = sectionClasses.filter((c) => getLevelRank(c.name) === level);
      if (group.length === 0) continue;

      const y = FIRST_LEVEL_Y + levelRowIndex * ROW_HEIGHT;
      const count = group.length;

      if (count === 1) {
        // Single node centered under the root
        const classNode = group[0];
        nodes.push({
          id: classNode.id,
          type: 'universityNode',
          position: { x: rootX, y },
          data: {
            label: classNode.name,
            type: 'class',
            stats: classNode.stats,
            category: classNode.category,
            onClick: onNodeClick ? () => onNodeClick(classNode.id) : undefined,
          },
        });
        edges.push({
          id: `edge-${rootId}-${classNode.id}`,
          source: rootId,
          target: classNode.id,
          type: 'smoothstep',
          animated: true,
          style: { stroke: strokeColor, strokeWidth: 2 },
        });
      } else {
        const totalWidth = (count - 1) * H_GAP;
        const startX = rootX - totalWidth / 2;

        group.forEach((classNode, index) => {
          const x = startX + index * H_GAP;
          nodes.push({
            id: classNode.id,
            type: 'universityNode',
            position: { x, y },
            data: {
              label: classNode.name,
              type: 'class',
              stats: classNode.stats,
              category: classNode.category,
              onClick: onNodeClick ? () => onNodeClick(classNode.id) : undefined,
            },
          });
          edges.push({
            id: `edge-${rootId}-${classNode.id}`,
            source: rootId,
            target: classNode.id,
            type: 'smoothstep',
            animated: true,
            style: { stroke: strokeColor, strokeWidth: 2 },
          });
        });
      }

      levelRowIndex += 1;
    }
  };

  // Group classes by dynamic section/category
  const classesByCategory = new Map<string, ClassNode[]>();
  for (const cls of classes) {
    const key = cls.category || 'Other';
    if (!classesByCategory.has(key)) {
      classesByCategory.set(key, []);
    }
    classesByCategory.get(key)!.push(cls);
  }

  const categories = Array.from(classesByCategory.keys()).sort();
  const baseStrokeColors = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#ec4899', '#64748b'];

  // Compute each section's half-width (max row width / 2) so we can space roots without collision
  const sectionHalfWidths: number[] = [];
  for (const category of categories) {
    const sectionClasses = classesByCategory.get(category)!;
    if (sectionClasses.length === 0) {
      sectionHalfWidths.push(0);
      continue;
    }
    const byLevel = new Map<number, ClassNode[]>();
    for (const c of sectionClasses) {
      const r = getLevelRank(c.name);
      if (!byLevel.has(r)) byLevel.set(r, []);
      byLevel.get(r)!.push(c);
    }
    let maxRowCount = 0;
    for (const [, group] of byLevel) {
      if (group.length > maxRowCount) maxRowCount = group.length;
    }
    const rowWidth = maxRowCount <= 1 ? 0 : (maxRowCount - 1) * H_GAP;
    sectionHalfWidths.push(rowWidth / 2);
  }

  // Place section roots so branches never overlap: center[i+1] - center[i] >= halfWidth[i] + halfWidth[i+1] + MIN_SECTION_GAP
  const sectionCenters: number[] = [];
  let currentX = 0;
  for (let i = 0; i < categories.length; i++) {
    const half = sectionHalfWidths[i] ?? 0;
    if (i === 0) {
      sectionCenters.push(currentX);
      currentX += half;
    } else {
      const prevHalf = sectionHalfWidths[i - 1] ?? 0;
      currentX += prevHalf + MIN_SECTION_GAP + half;
      sectionCenters.push(currentX);
      currentX += half;
    }
  }

  // Center the whole layout around 0 so the graph is balanced
  const totalSpan =
    sectionCenters.length > 0
      ? (sectionCenters[sectionCenters.length - 1]! - sectionCenters[0]!) +
        (sectionHalfWidths[0] ?? 0) +
        (sectionHalfWidths[sectionHalfWidths.length - 1] ?? 0)
      : 0;
  const layoutStart = -totalSpan / 2 + (sectionHalfWidths[0] ?? 0);

  categories.forEach((category, index) => {
    const sectionClasses = classesByCategory.get(category)!;
    if (!sectionClasses.length) return;

    const rootId = `root-${category.toLowerCase().replace(/\s+/g, '-')}`;
    const rootX = layoutStart + (sectionCenters[index]! - sectionCenters[0]!);
    const strokeColor = baseStrokeColors[index % baseStrokeColors.length];

    layoutSection(sectionClasses, rootId, rootX, category, category, strokeColor);
  });

  return { nodes, edges };
};