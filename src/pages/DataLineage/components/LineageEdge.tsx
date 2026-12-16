import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type Edge,
  type EdgeProps,
} from '@xyflow/react';
import type { LineageEdgeData } from '@/src/types';

export type LineageFlowEdge = Edge<LineageEdgeData, 'lineageEdge'>;

export function LineageEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  markerEnd,
}: EdgeProps<LineageFlowEdge>) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 12,
  });

  const strokeColor =
    data?.impactSeverity === 'Critical'
      ? 'var(--status-error)'
      : data?.impactSeverity === 'Warning'
      ? 'var(--status-warning)'
      : data?.highlighted
      ? 'var(--accent-primary)'
      : 'var(--border-strong)';

  const opacity = data?.dimmed ? 0.18 : data?.highlighted || data?.impactSeverity ? 1 : 0.72;
  const strokeWidth = data?.highlighted || data?.impactSeverity ? 2.4 : 1.5;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          stroke: strokeColor,
          strokeWidth,
          opacity,
          transition: 'opacity 150ms ease, stroke 150ms ease',
        }}
      />
      {data?.highlighted && data.relationLabel && (
        <EdgeLabelRenderer>
          <div
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            }}
            className="pointer-events-none absolute rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-primary)] shadow-sm"
          >
            {data.relationLabel}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
