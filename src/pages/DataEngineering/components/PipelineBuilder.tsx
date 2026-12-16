import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addEdge,
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  ArrowRightCircle,
  Award,
  CheckCircle2,
  Database,
  Download,
  Layers,
  Maximize2,
  RotateCcw,
  Save,
  ShieldCheck,
  Wand2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import {
  DEFAULT_WORKFLOW_EDGES,
  DEFAULT_WORKFLOW_NODES,
} from '@/src/mock-data/dataEngineering';
import type {
  PipelineNodeConfig,
  PipelineNodeKind,
  TransformationTemplate,
} from '@/src/types';
import { NodeConfigurationPanel } from './NodeConfigurationPanel';
import { PipelineNode, type PipelineFlowNode } from './PipelineNode';

interface PipelineBuilderProps {
  pendingTemplate: TransformationTemplate | null;
  onTemplateConsumed: () => void;
  onWorkflowSaved: (workflowName: string, nodeCount: number, edgeCount: number) => void;
}

const NODE_TYPES = {
  pipelineNode: PipelineNode,
};

const PALETTE_ITEMS: {
  kind: PipelineNodeKind;
  label: string;
  icon: typeof Database;
  defaults: Partial<PipelineNodeConfig>;
}[] = [
  {
    kind: 'source',
    label: 'Source',
    icon: Database,
    defaults: {
      label: 'New Source',
      subtitle: 'PostgreSQL / API',
      sourceName: 'Enterprise DB',
      sourceType: 'PostgreSQL',
      dataset: 'public.events',
      connectionRef: 'src-001',
    },
  },
  {
    kind: 'ingestion',
    label: 'Ingestion',
    icon: Download,
    defaults: {
      label: 'Data Ingestion',
      subtitle: 'CDC Stream',
      configOptions: 'batchSize=5000',
    },
  },
  {
    kind: 'bronze',
    label: 'Bronze Storage',
    icon: Layers,
    defaults: {
      label: 'Bronze Layer',
      subtitle: 'raw_dataset',
      layerName: 'Bronze',
      datasetName: 'raw_dataset',
      writeMode: 'Append',
    },
  },
  {
    kind: 'transformation',
    label: 'Data Transformation',
    icon: Wand2,
    defaults: {
      label: 'Transform Step',
      subtitle: 'Cleaning Operator',
      transformationType: 'Standardize Values',
      inputColumns: 'col_a, col_b',
      outputColumns: 'col_a_std',
      configOptions: 'trim=true',
    },
  },
  {
    kind: 'silver',
    label: 'Silver Storage',
    icon: ShieldCheck,
    defaults: {
      label: 'Silver Layer',
      subtitle: 'cleaned_dataset',
      layerName: 'Silver',
      datasetName: 'cleaned_dataset',
      writeMode: 'Merge / Upsert',
    },
  },
  {
    kind: 'validation',
    label: 'Data Validation',
    icon: CheckCircle2,
    defaults: {
      label: 'Data Validation',
      subtitle: 'Quality Gate',
      ruleSuite: 'Standard Trust Rules',
    },
  },
  {
    kind: 'gold',
    label: 'Gold Storage',
    icon: Award,
    defaults: {
      label: 'Gold Layer',
      subtitle: 'business_mart',
      layerName: 'Gold',
      datasetName: 'business_mart',
      writeMode: 'Overwrite',
    },
  },
  {
    kind: 'destination',
    label: 'Destination',
    icon: ArrowRightCircle,
    defaults: {
      label: 'Destination',
      subtitle: 'BI / ML Serving',
      destinationTarget: 'Analytics Warehouse',
    },
  },
];

function BuilderCanvas({
  pendingTemplate,
  onTemplateConsumed,
  onWorkflowSaved,
}: PipelineBuilderProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, zoomIn, zoomOut, fitView } = useReactFlow();

  const [workflowName, setWorkflowName] = useState(
    'Customer 360 Medallion Orchestration'
  );
  const [workflowDescription, setWorkflowDescription] = useState(
    'End-to-end Bronze ingestion, Silver cleaning & deduplication, and Gold Customer 360 aggregation.'
  );

  const [nodes, setNodes, onNodesChange] = useNodesState<PipelineFlowNode>(
    DEFAULT_WORKFLOW_NODES as PipelineFlowNode[]
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(
    DEFAULT_WORKFLOW_EDGES
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('n-4');

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  // Append transformation when user clicks "Add to Workflow" in Transformation Library
  useEffect(() => {
    if (!pendingTemplate) return;
    const newId = `n-${Date.now().toString().slice(-5)}`;
    const maxX = nodes.reduce((acc, n) => Math.max(acc, n.position.x), 200);
    const newNode: PipelineFlowNode = {
      id: newId,
      type: 'pipelineNode',
      position: { x: Math.min(maxX + 40, 1200), y: 290 },
      data: {
        label: pendingTemplate.name,
        nodeKind: 'transformation',
        subtitle: `${pendingTemplate.category} Operator`,
        transformationType: pendingTemplate.name,
        inputColumns: pendingTemplate.inputExample,
        outputColumns: pendingTemplate.outputExample,
        configOptions: pendingTemplate.defaultConfig,
      },
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(newId);
    onTemplateConsumed();
  }, [pendingTemplate, nodes, setNodes, onTemplateConsumed]);

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge(connection, eds));
    },
    [setEdges]
  );

  const addPaletteNode = useCallback(
    (kind: PipelineNodeKind, position?: { x: number; y: number }) => {
      const template = PALETTE_ITEMS.find((p) => p.kind === kind);
      if (!template) return;
      const id = `n-${Date.now().toString().slice(-5)}`;
      const fallbackPos = {
        x: 240 + (nodes.length % 5) * 60,
        y: 260 + (nodes.length % 3) * 50,
      };
      const newNode: PipelineFlowNode = {
        id,
        type: 'pipelineNode',
        position: position ?? fallbackPos,
        data: {
          label: template.defaults.label ?? template.label,
          nodeKind: kind,
          ...template.defaults,
        },
      };
      setNodes((prev) => [...prev, newNode]);
      setSelectedNodeId(id);
    },
    [nodes.length, setNodes]
  );

  const onDragStart = (
    event: React.DragEvent<HTMLButtonElement>,
    kind: PipelineNodeKind
  ) => {
    event.dataTransfer.setData('application/reactflow', kind);
    event.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const kind = event.dataTransfer.getData(
        'application/reactflow'
      ) as PipelineNodeKind;
      if (!kind) return;
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      addPaletteNode(kind, position);
    },
    [screenToFlowPosition, addPaletteNode]
  );

  const handleUpdateNode = (nodeId: string, patch: Partial<PipelineNodeConfig>) => {
    setNodes((prev) =>
      prev.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...patch } }
          : node
      )
    );
  };

  const handleDeleteNode = (nodeId: string) => {
    setNodes((prev) => prev.filter((node) => node.id !== nodeId));
    setEdges((prev) =>
      prev.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
    );
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(null);
    }
  };

  const handleResetWorkflow = () => {
    setWorkflowName('Customer 360 Medallion Orchestration');
    setWorkflowDescription(
      'End-to-end Bronze ingestion, Silver cleaning & deduplication, and Gold Customer 360 aggregation.'
    );
    setNodes(DEFAULT_WORKFLOW_NODES as PipelineFlowNode[]);
    setEdges(DEFAULT_WORKFLOW_EDGES);
    setSelectedNodeId('n-4');
    window.setTimeout(() => fitView({ padding: 0.15 }), 50);
  };

  const handleSaveWorkflow = () => {
    onWorkflowSaved(workflowName, nodes.length, edges.length);
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1 space-y-2 max-w-2xl">
            <CardTitle>Visual Pipeline Workflow Builder</CardTitle>
            <CardDescription>
              Drag nodes onto the canvas or click to insert, connect handles to define DAG edges, and edit node properties.
            </CardDescription>
            <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
              <Input
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                aria-label="Workflow name"
                placeholder="Workflow name"
                className="font-medium"
              />
              <Input
                value={workflowDescription}
                onChange={(e) => setWorkflowDescription(e.target.value)}
                aria-label="Workflow description"
                placeholder="Workflow description"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => zoomIn()}
              title="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Zoom In</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => zoomOut()}
              title="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Zoom Out</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fitView({ padding: 0.15 })}
              title="Fit workflow to screen"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Fit Screen</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleResetWorkflow}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
            <Button type="button" size="sm" onClick={handleSaveWorkflow}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Workflow</span>
            </Button>
          </div>
        </div>

        {/* Node Palette Strip */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40 p-2">
          <span className="px-1.5 text-[11px] font-medium text-[var(--text-muted)]">
            Drag or click to add:
          </span>
          {PALETTE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.kind}
                type="button"
                draggable
                onDragStart={(e) => onDragStart(e, item.kind)}
                onClick={() => addPaletteNode(item.kind)}
                className="inline-flex items-center gap-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] cursor-grab active:cursor-grabbing"
              >
                <Icon className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* React Flow Canvas */}
          <div
            ref={reactFlowWrapper}
            className="h-[460px] w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] lg:col-span-8 xl:col-span-9"
          >
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={NODE_TYPES}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDragOver={onDragOver}
              onDrop={onDrop}
              onNodeClick={(_, node) => setSelectedNodeId(node.id)}
              onPaneClick={() => setSelectedNodeId(null)}
              fitView
              fitViewOptions={{ padding: 0.15 }}
              deleteKeyCode={['Backspace', 'Delete']}
            >
              <Background color="var(--border-strong)" gap={20} size={1} />
              <Controls showInteractive={false} />
              <MiniMap
                pannable
                zoomable
                nodeColor="var(--accent-primary)"
                maskColor="rgba(15, 23, 42, 0.45)"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                }}
              />
            </ReactFlow>
          </div>

          {/* Selected Node Property Panel */}
          <div className="lg:col-span-4 xl:col-span-3">
            <NodeConfigurationPanel
              selectedNode={selectedNode}
              onUpdateNode={handleUpdateNode}
              onDeleteNode={handleDeleteNode}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function PipelineBuilder(props: PipelineBuilderProps) {
  return (
    <ReactFlowProvider>
      <BuilderCanvas {...props} />
    </ReactFlowProvider>
  );
}
